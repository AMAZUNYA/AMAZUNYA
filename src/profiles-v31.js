// AMAZUNYA V3.1 — profils persistants et annuaire public, sans données fictives.
const esc=(x='')=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const websiteURL=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
export function createProfiles(client,notify){
  let user=null,profile=null,loading=false,directory=[],listLoading=false,listError='';
  const getProfile=()=>profile;
  async function loadProfile(){
    if(!client||!user)return;
    const id=user.id;loading=true;
    try{
      const {data,error}=await client.from('profiles').select('id,display_name,account_type,city,about,profession,website,is_public').eq('id',id).single();
      if(error)throw error;
      if(user?.id===id)profile=data;
    }catch(error){if(user?.id===id)notify('Profil : '+error.message)}
    finally{loading=false;refreshIf('profile')}
  }
  async function loadDirectory(){
    if(!client){listError='Supabase indisponible';refreshIf('pro');return;}
    if(listLoading)return;
    listLoading=true;listError='';refreshIf('pro');
    try{
      const {data,error}=await client.from('professional_directory').select('id,display_name,account_type,city,about,profession,website').order('display_name').limit(100);
      if(error)throw error;
      directory=data||[];
    }catch(error){listError=error.message||'Erreur réseau';}
    finally{listLoading=false;refreshIf('pro');refreshIf('home')}
  }
  let repaint=()=>{},currentPage=()=>'',searchQuery=()=>'',searchBox=()=>'',navigate=()=>{};
  function attach(opts){repaint=opts.repaint;currentPage=opts.page;searchQuery=opts.query;searchBox=opts.searchBox;navigate=opts.navigate;}
  function refreshIf(page){if(currentPage()===page)repaint()}
  function setUser(next){
    if(user?.id!==next?.id){user=next;profile=null;if(user)loadProfile();}
    else user=next;
  }
  function card(p){
    const u=websiteURL(p.website||'');
    return `<article class="content-card"><div class="card-top"><div class="card-avatar">✦</div><span class="card-tag">${p.account_type==='association'?'Association':'Professionnel'}</span></div><h3>${esc(p.display_name)}</h3><p>${esc(p.about||'Présentation à venir.')}</p><div class="meta"><span>⌖ ${esc(p.city||'Ville non renseignée')}</span><span>${esc(p.profession||'Activité à préciser')}</span></div><div class="card-bottom"><strong>Profil public</strong><button class="mini-btn" data-member-contact="${esc(p.id)}">Contacter →</button>${u?`<a class="mini-btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Site web ↗</a>`:''}</div></article>`;
  }
  function renderHomePreview(){
    if(listLoading)return '<div class="notice">Chargement des professionnels réels…</div>';
    if(listError)return '<div class="notice">Annuaire indisponible pour le moment.</div>';
    if(!directory.length)return '<div class="empty"><div class="emoji">✦</div><strong>Rejoignez les premiers professionnels AMAZUNYA</strong>Les profils apparaîtront ici après leur publication volontaire. <button class="secondary-btn" data-nav="profile">Créer mon profil →</button></div>';
    return '<div class="cards-grid">'+directory.slice(0,3).map(card).join('')+'</div>';
  }
  function renderDirectory(){
    const query=searchQuery().trim().toLowerCase();
    const filtered=directory.filter(p=>!query||[p.display_name,p.city,p.profession,p.about,p.account_type].join(' ').toLowerCase().includes(query));
    return `<div class="page-intro"><span class="section-eyebrow">AMAZUNYA PRO · V3.1</span><h1>Annuaire des professionnels</h1><p>Profils réels publiés avec l'accord de leurs propriétaires.</p></div><div class="toolbar">${searchBox('Rechercher une activité, un nom ou une ville…')}</div>${listLoading?'<div class="notice">Chargement des professionnels…</div>':listError?`<div class="notice" role="alert">Impossible de charger l'annuaire : ${esc(listError)} <button class="secondary-btn" data-v31-reload="directory">Réessayer</button></div>`:`<div class="cards-grid">${filtered.map(card).join('')}</div>${filtered.length?'':`<div class="empty"><div class="emoji">✦</div><strong>${query?'Aucun résultat':'Les premiers professionnels arrivent'}</strong>${query?'Essayez une autre recherche.':'L’annuaire affiche uniquement les profils rendus publics volontairement.'}</div>`}`}<div class="feature-band"><div><strong>Rejoindre le réseau AMAZUNYA Pro</strong><p>Complétez votre fiche et choisissez de la publier.</p></div><button class="secondary-btn" data-nav="profile">Créer mon profil →</button></div>`;
  }
  function renderProfile(){
    if(!user)return '<div class="page-intro"><span class="section-eyebrow">MON PROFIL AMAZUNYA</span><h1>Votre espace professionnel</h1><p>Connectez-vous pour créer votre profil réel.</p></div><section class="section-panel"><button class="primary-btn" data-nav="auth">Créer un compte / Se connecter →</button></section>';
    if(!profile)return '<div class="page-intro"><span class="section-eyebrow">AMAZUNYA V3.1</span><h1>Mon profil</h1><p>Chargement du profil…</p></div><section class="section-panel"><button class="secondary-btn" data-v31-reload="profile">Recharger mon profil</button></section>';
    const p=profile;
    const opt=(value,label)=>`<option value="${value}" ${p.account_type===value?'selected':''}>${label}</option>`;
    return `<div class="page-intro"><span class="section-eyebrow">AMAZUNYA V3.1 · PROFIL RÉEL</span><h1>Mon profil</h1><p>Informations enregistrées dans Supabase et modifiables depuis votre compte.</p></div><div class="profile-grid"><section class="section-panel"><div class="profile-card"><div class="big-avatar">AM</div><div><h2>${esc(p.display_name)}</h2><p>⌖ ${esc(p.city||'Ville à préciser')}</p></div></div><form id="v31-profile-form"><label class="field"><span>Nom affiché *</span><input name="display_name" value="${esc(p.display_name)}" minlength="2" maxlength="80" required></label><label class="field"><span>Type de compte</span><select name="account_type">${opt('particulier','Particulier')}${opt('professionnel','Professionnel')}${opt('association','Association')}</select></label><label class="field"><span>Activité / métier</span><input name="profession" maxlength="100" value="${esc(p.profession||'')}" placeholder="Ex. Artisanat, conseil, services"></label><label class="field"><span>Ville et pays</span><input name="city" maxlength="100" value="${esc(p.city||'')}" placeholder="Ex. Paris, France"></label><label class="field"><span>Présentation</span><textarea name="about" maxlength="500" placeholder="Vos services et votre activité">${esc(p.about||'')}</textarea></label><label class="field"><span>Site web public (facultatif)</span><input type="url" name="website" maxlength="200" value="${esc(p.website||'')}" placeholder="https://exemple.fr"></label><label class="publish-option"><input type="checkbox" name="is_public" ${p.is_public?'checked':''}><span>Publier mon profil dans l'annuaire (professionnels et associations seulement)</span></label><button class="primary-btn" type="submit">Enregistrer mon profil →</button><p id="v31-profile-feedback" role="status" aria-live="polite"></p></form></section><section class="section-panel"><span class="section-eyebrow">VISIBILITÉ</span><h2>${p.is_public?'Profil public':'Profil privé'}</h2><p class="auth-description">${p.is_public?'Votre nom affiché, activité, ville, présentation et site web sont accessibles dans l’annuaire.':'Votre fiche n’est pas publiée. Activez la case de publication pour la rendre visible.'}</p><div class="notice">Votre adresse e-mail et votre mot de passe ne sont jamais affichés dans l’annuaire. Décochez la case pour retirer la fiche.</div><button class="secondary-btn" data-nav="pro" style="margin-top:16px">Voir l’annuaire →</button></section></div>`;
  }
  async function submit(form){
    if(!user||!profile||!client)return;
    const f=new FormData(form),type=String(f.get('account_type')||'particulier');
    const publish=f.get('is_public')==='on',url=String(f.get('website')||'').trim();
    const feedback=form.querySelector('#v31-profile-feedback');
    if(publish&&type==='particulier'){feedback.textContent='La publication est réservée aux professionnels et associations.';return;}
    if(url&&!websiteURL(url)){feedback.textContent='Adresse web invalide : utilisez https:// ou http://.';return;}
    const values={display_name:String(f.get('display_name')||'').trim(),account_type:type,city:String(f.get('city')||'').trim(),about:String(f.get('about')||'').trim(),profession:String(f.get('profession')||'').trim(),website:url,is_public:publish};
    const button=form.querySelector('button[type="submit"]');
    button.disabled=true;button.textContent='Enregistrement…';
    try{
      const {data,error}=await client.from('profiles').update(values).eq('id',user.id).select('id,display_name,account_type,city,about,profession,website,is_public').single();
      if(error)throw error;
      profile=data;
      repaint();
      notify('Profil enregistré dans Supabase');
      loadDirectory();
    }catch(error){feedback.textContent='Erreur : '+(error.message||'Enregistrement impossible');}
    finally{button.disabled=false;button.textContent='Enregistrer mon profil →';}
  }
  return {attach,setUser,loadProfile,loadDirectory,renderDirectory,renderHomePreview,renderProfile,submit,getProfile};
}