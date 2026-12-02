// AMAZUNYA V3.2 — petites annonces réelles, sans paiement.
const escapeText=(input='')=>String(input??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>value===null||value===undefined?'Prix sur demande':new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(Number(value));
export function createMarketplace(client,notify){
  let user=null,publicItems=[],myItems=[],loading=false,ownerLoading=false,error='',ownerError='',editId=null,kindFilter='tout',loaded=false;
  let repaint=()=>{},page=()=>'',query=()=>'',searchBox=()=>'',navigate=()=>{};
  const refresh=()=>{if(page()==='market')repaint()};
  function attach(opts){repaint=opts.repaint;page=opts.page;query=opts.query;searchBox=opts.searchBox;navigate=opts.navigate}
  function setUser(next){if(user?.id!==next?.id){user=next;myItems=[];editId=null;ownerError='';if(user)loadMine();}else user=next;refresh()}
  async function loadPublic(){
    if(!client){error='Connexion Supabase indisponible';loaded=true;refresh();return;}
    if(loading)return;
    loading=true;error='';refresh();
    try{
      const {data,error:err}=await client.from('listings').select('id,owner_id,kind,title,description,city,price_eur,created_at').eq('status','publiee').order('created_at',{ascending:false}).limit(100);
      if(err)throw err;publicItems=data||[];loaded=true;
    }catch(err){error=String(err.message||'Réseau indisponible')}
    finally{loading=false;refresh();if(page()==='home')repaint()}
  }
  async function loadMine(){
    if(!client||!user)return;
    const owner=user.id;ownerLoading=true;ownerError='';refresh();
    try{
      const {data,error:err}=await client.from('listings').select('id,kind,title,description,city,price_eur,status,created_at').eq('owner_id',owner).order('created_at',{ascending:false}).limit(100);
      if(err)throw err;if(user?.id===owner)myItems=data||[];
    }catch(err){if(user?.id===owner)ownerError=String(err.message||'Chargement impossible')}
    finally{ownerLoading=false;refresh()}
  }
  const card=p=>`<article class="content-card"><div class="card-top"><div class="card-avatar">${p.kind==='service'?'🛠':'🛍️'}</div><span class="card-tag">${p.kind==='service'?'Service':'Produit'}</span></div><h3>${escapeText(p.title)}</h3><p>${escapeText(p.description)}</p><div class="meta"><span>⌖ ${escapeText(p.city||'Non précisé')}</span></div><div class="card-bottom"><strong>${escapeText(money(p.price_eur))}</strong><button class="mini-btn" data-member-contact="${escapeText(p.owner_id)}">Contacter →</button></div></article>`;
  function form(){
    if(!user)return '<div class="notice">Pour publier une annonce, créez un compte ou connectez-vous. <button class="secondary-btn" data-nav="auth">Se connecter →</button></div>';
    const editing=myItems.find(x=>x.id===editId);
    const v=(key)=>escapeText(editing?.[key]??'');
    const option=(val,label)=>`<option value="${val}" ${editing?.kind===val?'selected':''}>${label}</option>`;
    return `<section class="section-panel"><h2>${editing?'Modifier mon annonce':'Déposer une annonce'}</h2><p class="auth-description">Les annonces sont visibles publiquement seulement lorsque vous les publiez. Aucun paiement n'est traité sur AMAZUNYA.</p><form id="listing-form"><label class="field"><span>Type d'annonce</span><select name="kind">${option('produit','Produit')}${option('service','Service')}</select></label><label class="field"><span>Titre *</span><input name="title" minlength="4" maxlength="100" required value="${v('title')}" placeholder="Ex. Création de sites web"></label><label class="field"><span>Description *</span><textarea name="description" minlength="15" maxlength="1200" required placeholder="Détaillez votre annonce">${v('description')}</textarea></label><label class="field"><span>Ville et pays</span><input name="city" maxlength="100" value="${v('city')}" placeholder="Ex. Marseille, France"></label><label class="field"><span>Prix en euros (facultatif)</span><input name="price_eur" type="number" step="0.01" min="0" max="10000000" value="${v('price_eur')}" placeholder="Laissez vide pour prix sur demande"></label><label class="publish-option"><input name="published" type="checkbox" ${editing?.status==='publiee'?'checked':''}><span>Publier cette annonce dans la marketplace. Sinon, conserver en brouillon.</span></label><button class="primary-btn" type="submit">${editing?'Enregistrer les modifications':'Enregistrer l’annonce'} →</button>${editing?'<button class="secondary-btn" type="button" data-listing-cancel="yes">Annuler la modification</button>':''}<p id="listing-feedback" role="status" aria-live="polite"></p></form></section>`;
  }
  function mine(){
    if(!user)return '';
    return `<section class="section-panel"><h2>Mes annonces</h2>${ownerLoading?'<p>Chargement…</p>':ownerError?`<p role="alert">${escapeText(ownerError)}</p>`:myItems.length?myItems.map(x=>`<div class="listing-row"><div><strong>${escapeText(x.title)}</strong><small>${x.status==='publiee'?'Publiée':'Brouillon'} · ${x.kind==='service'?'Service':'Produit'}</small></div><div class="listing-actions"><button class="secondary-btn" data-listing-edit="${x.id}">Modifier</button><button class="secondary-btn" data-listing-delete="${x.id}">Supprimer</button></div></div>`).join(''):'<p>Vous n’avez pas encore créé d’annonce.</p>'}</section>`;
  }
  function renderHomePreview(){
    if(loading)return '<div class="notice">Chargement des annonces réelles…</div>';
    if(error)return '<div class="notice">Les annonces sont temporairement indisponibles.</div>';
    if(!publicItems.length)return '<div class="empty"><div class="emoji">◇</div><strong>La marketplace ouvre ses portes</strong>Les premières annonces apparaîtront ici après leur publication par les membres. <button class="secondary-btn" data-nav="market">Déposer une annonce →</button></div>';
    return '<div class="cards-grid">'+publicItems.slice(0,3).map(card).join('')+'</div>';
  }
  function renderMarket(){
    const term=query().trim().toLocaleLowerCase('fr');
    const filtered=publicItems.filter(x=>(kindFilter==='tout'||x.kind===kindFilter)&&(!term||[x.title,x.description,x.city,x.kind].join(' ').toLocaleLowerCase('fr').includes(term)));
    const controls=['tout','produit','service'].map(k=>`<button class="filter-chip ${kindFilter===k?'active':''}" data-listing-kind="${k}">${k==='tout'?'Tout':k==='produit'?'Produits':'Services'}</button>`).join('');
    return `<div class="page-intro"><span class="section-eyebrow">AMAZUNYA MARKET · V3.2</span><h1>Produits et services</h1><p>Consultez les annonces publiées par les membres et créez les vôtres. Aucun paiement ou réservation n'est proposé.</p></div><div class="toolbar">${searchBox('Rechercher une annonce ou une ville…')}${controls}</div>${loading?'<div class="notice">Chargement des annonces…</div>':error?`<div class="notice" role="alert">Impossible de charger les annonces : ${escapeText(error)} <button class="secondary-btn" data-listing-refresh="yes">Réessayer</button></div>`:`<div class="cards-grid">${filtered.map(card).join('')}</div>${filtered.length?'':`<div class="empty"><div class="emoji">◇</div><strong>${term?'Aucune annonce correspondante':'Les premières annonces arrivent'}</strong>${term?'Essayez une autre recherche.':'Publiez un produit ou un service pour démarrer la marketplace.'}</div>`}`}<div class="market-management">${form()}${mine()}</div>`;
  }
  function setKind(kind){if(!['tout','produit','service'].includes(kind))return;kindFilter=kind;refresh()}
  function cancelEdit(){editId=null;refresh()}
  function edit(id){if(!myItems.some(x=>x.id===id))return;editId=id;refresh();document.querySelector('#listing-form')?.scrollIntoView({behavior:'smooth',block:'start'})}
  async function submit(formNode){
    if(!client||!user)return;
    const data=new FormData(formNode);const priceRaw=String(data.get('price_eur')??'').trim();
    const values={kind:String(data.get('kind')||''),title:String(data.get('title')||'').trim(),description:String(data.get('description')||'').trim(),city:String(data.get('city')||'').trim(),price_eur:priceRaw===''?null:Number(priceRaw),status:data.get('published')==='on'?'publiee':'brouillon'};
    if(!['produit','service'].includes(values.kind)||values.title.length<4||values.description.length<15||!Number.isFinite(values.price_eur??0)){formNode.querySelector('#listing-feedback').textContent='Veuillez vérifier les champs de l’annonce.';return;}
    const btn=formNode.querySelector('button[type="submit"]');btn.disabled=true;btn.textContent='Enregistrement…';
    try{
      const op=editId?client.from('listings').update(values).eq('id',editId).eq('owner_id',user.id):client.from('listings').insert({...values,owner_id:user.id});
      const {error:err}=await op.select('id').single();if(err)throw err;
      editId=null;notify('Annonce enregistrée dans Supabase');await Promise.all([loadMine(),loadPublic()]);
    }catch(err){const el=formNode.querySelector('#listing-feedback');if(el)el.textContent='Erreur : '+String(err.message||'Impossible d’enregistrer')}
    finally{btn.disabled=false;btn.textContent='Enregistrer l’annonce →'}
  }
  async function remove(id){
    if(!client||!user||!myItems.some(x=>x.id===id))return;
    if(!confirm('Supprimer définitivement cette annonce ?'))return;
    const {error:err}=await client.from('listings').delete().eq('id',id).eq('owner_id',user.id);
    if(err){notify('Suppression impossible : '+err.message);return;}
    if(editId===id)editId=null;
    notify('Annonce supprimée');await Promise.all([loadMine(),loadPublic()]);
  }
  return {attach,setUser,loadPublic,loadMine,renderMarket,renderHomePreview,setKind,cancelEdit,edit,submit,remove};
}