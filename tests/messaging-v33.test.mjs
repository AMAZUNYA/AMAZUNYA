import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

// Le site n'utilise pas package.json/type:module : charger le module ES depuis son contenu.
const source = await readFile(new URL('../src/messaging-v33.js', import.meta.url), 'utf8');
const { createMessaging } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

const self = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
const conversationId = '33333333-3333-4333-8333-333333333333';

function setup({ initialThreads = [], messages = [], onInsert = null, profileName = 'Professionnel réel' } = {}) {
  let threads = initialThreads;
  let inserted = 0;
  let view = '';
  const routes = [];
  const notifications = [];
  const client = {
    from(table) {
      if (table === 'conversations') {
        return {
          select() {
            return { order() { return { limit: async () => ({ data: threads, error: null }) }; } };
          },
          insert(data) {
            inserted += 1;
            return {
              select() {
                return {
                  single: async () => {
                    if (onInsert) {
                      const result = onInsert(data, threads);
                      if (result.threads) threads = result.threads;
                      return result.response;
                    }
                    const row = { ...data, id: conversationId, created_at: new Date().toISOString() };
                    threads = [row, ...threads];
                    return { data: row, error: null };
                  }
                };
              }
            };
          }
        };
      }
      if (table === 'profiles') {
        return { select() { return { in: async () => ({ data: [{ id: other, display_name: profileName }], error: null }) }; } };
      }
      if (table === 'direct_messages') {
        return { select() { return { eq() { return { order() { return { limit: async () => ({ data: messages, error: null }) }; } }; } }; } };
      }
      throw new Error('Table inconnue : ' + table);
    }
  };
  const instance = createMessaging(client, text => notifications.push(text));
  instance.attach({
    repaint: () => { view = instance.render(); },
    page: () => 'messages',
    navigate: route => routes.push(route)
  });
  return { instance, routes, notifications, get view() { return view; }, get inserted() { return inserted; } };
}

test('la messagerie demande une connexion sans utilisateur', () => {
  const instance = createMessaging(null, () => {});
  assert.match(instance.render(), /Se connecter/);
});

test('un participant voit son correspondant et les messages HTML sont échappés', async () => {
  const thread = { id: conversationId, sender_id: self, recipient_id: other };
  const app = setup({
    initialThreads: [thread],
    messages: [{ id: 'm1', conversation_id: conversationId, sender_id: other, body: '<script>danger</script>' }]
  });
  app.instance.setUser({ id: self });
  await app.instance.loadThreads();
  await app.instance.loadMessages(conversationId);
  assert.match(app.view, /Professionnel réel/);
  assert.match(app.view, /&lt;script&gt;danger&lt;\/script&gt;/);
  assert.doesNotMatch(app.view, /<script>/);
  await app.instance.contact(other);
  assert.equal(app.inserted, 0, 'la conversation existante ne doit pas être dupliquée');
  assert.ok(app.routes.includes('messages'));
});

test('une création concurrente récupère la conversation unique après erreur 23505', async () => {
  const thread = { id: conversationId, sender_id: other, recipient_id: self };
  const app = setup({
    onInsert: () => ({
      threads: [thread],
      response: { data: null, error: { code: '23505', message: 'unique_violation' } }
    })
  });
  app.instance.setUser({ id: self });
  await app.instance.contact(other);
  assert.equal(app.inserted, 1);
  assert.ok(app.routes.includes('messages'));
  assert.equal(app.notifications.length, 0);
});

test('il est impossible de démarrer une conversation avec soi-même', async () => {
  const app = setup();
  app.instance.setUser({ id: self });
  await app.instance.contact(self);
  assert.equal(app.inserted, 0);
  assert.match(app.notifications.join(' '), /vous-même/);
});


test('le nom public HTML du correspondant est échappé dans la liste et la conversation', async () => {
  const thread = { id: conversationId, sender_id: self, recipient_id: other };
  const app = setup({
    initialThreads: [thread],
    profileName: '<img src=x onerror=alert(1)>',
    messages: []
  });
  app.instance.setUser({ id: self });
  await app.instance.loadThreads();
  await app.instance.loadMessages(conversationId);
  assert.match(app.view, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(app.view, /<img src=x onerror=/);
  assert.equal((app.view.match(/&lt;img src=x onerror=alert\(1\)&gt;/g) || []).length, 2);
});


test('la messagerie affiche les messages récents dans le bon ordre', async () => {
  const thread = { id: conversationId, sender_id: self, recipient_id: other };
  // L'API retourne les messages du plus récent au plus ancien.
  const app = setup({
    initialThreads: [thread],
    messages: [
      { id: 'm3', conversation_id: conversationId, sender_id: other, body: 'Message trois' },
      { id: 'm2', conversation_id: conversationId, sender_id: self, body: 'Message deux' },
      { id: 'm1', conversation_id: conversationId, sender_id: other, body: 'Message un' }
    ]
  });
  app.instance.setUser({ id: self });
  await app.instance.loadThreads();
  await app.instance.loadMessages(conversationId);
  assert.ok(app.view.indexOf('Message un') < app.view.indexOf('Message deux'));
  assert.ok(app.view.indexOf('Message deux') < app.view.indexOf('Message trois'));
});
