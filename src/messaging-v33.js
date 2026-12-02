// AMAZUNYA V3.3 — messagerie privée, authentification et RLS Supabase.
const esc=(x='')=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createMessaging(client,notify){
 let user=null,threads=[],publicNames={},currentId=null,messages=[],loading=false,loadingMessages=false,error='',sendBusy=false,contactBusy=false;
 let repaint=()=>{},page=()=>'',navigate=()=>{};
 function attach(opts){repaint=opts.repaint;page=opts.page;navigate=opts.navigate;}
 function refresh(){if(page()==='messages')repaint();}
 function setUser(next){
  const changed=user?.id!==next?.id;
  user=next;
  if(changed){threads=[];publicNames={};currentId=null;messages=[];error='';if(user)loadThreads();}
  refresh();
 }
 async function loadThreads(){
  if(!client||!user)return;
  loading=true;error='';refresh();
  const id=user.id;
  try{
   const {data,error:err}=await client.from('conversations').select('id,sender_id,recipient_id,created_at').order('created_at',{ascending:false}).limit(100);
   if(err)throw err;
   if(user?.id!==id)return;
   threads=data||[];
   const others=[...new Set(threads.map(t=>t.sender_id===id?t.recipient_id:t.sender_id))];
   if(others.length){
    const {data:profiles,error:profileError}=await client.from('profiles').select('id,display_name').in('id',others);
    if(!profileError&&user?.id===id)publicNames=Object.fromEntries((profiles||[]).map(p=>[p.id,p.display_name]));
   }
   if(currentId&&!threads.some(t=>t.id===currentId)){currentId=null;messages=[];}
   if(currentId)await loadMessages(currentId);
  }catch(err){if(user?.id===id)error=err.message||'Réseau indisponible';}
  finally{loading=false;refresh();}
 }
 async function loadMessages(conversationId){
  if(!user||!client||!threads.some(t=>t.id===conversationId))return;
  currentId=conversationId;loadingMessages=true;refresh();
  try{
   const {data,error:err}=await client.from('direct_messages').select('id,conversation_id,sender_id,body,created_at').eq('conversation_id',conversationId).order('created_at',{ascending:false}).limit(200);
   if(err)throw err;
   if(currentId===conversationId)messages=(data||[]).slice().reverse();
  }catch(err){notify('Messages : '+(err.message||'Chargement impossible'));}
  finally{loadingMessages=false;refresh();}
 }
 function title(t){
  const other=t.sender_id===user?.id?t.recipient_id:t.sender_id;
  return publicNames[other]||'Membre AMAZUNYA · '+other.slice(0,6);
 }
 async function contact(recipientId){
  if(!user){navigate('auth');notify('Connectez-vous pour contacter ce membre.');return;}
  if(recipientId===user.id){notify('Vous ne pouvez pas vous contacter vous-même.');return;}
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(recipientId)||contactBusy)return;
  contactBusy=true;
  try{
   // Réutiliser une conversation existante avant d'en créer une.
   if(!threads.length)await loadThreads();
   const existing=threads.find(t=>(t.sender_id===user.id&&t.recipient_id===recipientId)||(t.recipient_id===user.id&&t.sender_id===recipientId));
   if(existing){navigate('messages');await loadMessages(existing.id);return;}
   const {data,error:err}=await client.from('conversations').insert({sender_id:user.id,recipient_id:recipientId}).select('id,sender_id,recipient_id,created_at').single();
   if(err){
    // Deux membres peuvent contacter l'autre au même instant : reprendre la conversation existante.
    if(err.code==='23505'){
     await loadThreads();
     const found=threads.find(t=>(t.sender_id===user.id&&t.recipient_id===recipientId)||(t.recipient_id===user.id&&t.sender_id===recipientId));
     if(found){navigate('messages');await loadMessages(found.id);return;}
    }
    throw err;
   }
   threads.unshift(data);navigate('messages');await loadMessages(data.id);
  }catch(err){notify('Contact impossible : '+(err.message||'Une erreur est survenue'));}
  finally{contactBusy=false;}
 }
 async function send(form){
  if(!user||!currentId||sendBusy)return;
  const body=String(new FormData(form).get('body')||'').trim();
  if(body.length<1||body.length>2000)return;
  const targetId=currentId;
  const senderId=user.id;
  sendBusy=true;const btn=form.querySelector('button[type="submit"]');btn.disabled=true;
  try{
   const {error:err}=await client.from('direct_messages').insert({conversation_id:targetId,sender_id:senderId,body});
   if(err)throw err;
   if(user?.id===senderId&&currentId===targetId)await loadMessages(targetId);
  }catch(err){notify('Envoi impossible : '+(err.message||'Erreur'));}
  finally{sendBusy=false;btn.disabled=false;}
 }
 function render(){
  if(!user)return '<div class="page-intro"><span class="section-eyebrow">AMAZUNYA MESSAGES · V3.3</span><h1>Vos conversations</h1><p>Connectez-vous pour utiliser la messagerie privée.</p></div><section class="section-panel"><button class="primary-btn" data-nav="auth">Se connecter →</button></section>';
  const selected=threads.find(t=>t.id===currentId);
  return `<div class="page-intro"><span class="section-eyebrow">AMAZUNYA MESSAGES · V3.3</span><h1>Vos conversations</h1><p>Messages enregistrés dans Supabase, visibles uniquement par les participants. Pour commencer, contactez un professionnel ou l'auteur d'une annonce publique.</p></div><div class="message-layout"><div class="section-panel"><strong>Conversations</strong><button class="secondary-btn" data-msg-refresh="yes" style="margin:12px 0">Actualiser</button>${loading?'<p>Chargement…</p>':''}${error?`<p role="alert">${esc(error)}</p>`:''}<div class="conversation-list">${threads.map(t=>`<button class="conversation-entry ${t.id===currentId?'active':''}" data-msg-select="${t.id}"><strong>${esc(title(t))}</strong><span>Conversation privée</span></button>`).join('')}${threads.length?'':'<p class="auth-description">Aucune conversation pour le moment.</p>'}</div></div><div class="section-panel chat">${selected?`<div class="chat-title">Conversation privée <span style="font-size:11px;color:#a5bec1"> · ${esc(title(selected))}</span></div><div class="bubbles">${loadingMessages?'<p>Chargement des messages…</p>':messages.length?messages.map(m=>`<div class="bubble ${m.sender_id===user.id?'mine':''}">${esc(m.body)}</div>`).join(''):'<p class="auth-description">Aucun message. Commencez la conversation.</p>'}</div><form id="real-chat-form" class="chat-compose"><label class="sr-only" for="real-chat-input">Votre message</label><input id="real-chat-input" name="body" maxlength="2000" placeholder="Écrire un message…" required/><button class="primary-btn" type="submit">Envoyer</button></form>`:'<div class="empty"><div class="emoji">✉</div><strong>Choisissez une conversation</strong>Vous pouvez contacter un professionnel depuis l’annuaire.</div><button class="secondary-btn" data-nav="pro">Explorer les professionnels →</button>'}</div></div>`;
 }
 return {attach,setUser,loadThreads,loadMessages,contact,send,render};
}