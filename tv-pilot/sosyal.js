// Yalnız tasarım önizlemesi. Mutasyonlar bu tarayıcının ayrı deneme alanında tutulur.
const sosyal=(()=>{
 const key='creators-v1'
 let state=read(key,{likes:[],follow:false,profile:null}),tab='kesfet'
 state.likes=[...new Set(state.likes.map(libraryId))]
 save(key,state)
 const oldGo=go,oldFilm=film
 const portrait=()=>state.profile?.photo?.match(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)?'<img class="c-avatar" alt="" src="'+state.profile.photo+'">':'<img class="c-avatar c-hat" src="simgeler/kalp.svg" alt="UP-HB TV">'
 const icon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21 3 12C-2 6 6-1 12 6c6-7 14 0 9 6Z"/></svg>'
 const heart=id=>'<button class="c-heart" data-heart="'+id+'" aria-pressed="'+state.likes.includes(id)+'" aria-label="'+(state.likes.includes(id)?'Beğeniyi kaldır':'Beğen')+'">'+icon+'</button>'
 const follow=()=>'<button class="pill c-follow" data-follow aria-pressed="'+state.follow+'">'+(state.follow?'✓ Takiptesin':'＋ Takip et')+'</button>'
 const saveState=next=>{
  if(!save(key,next)){alert('Değişiklikler kaydedilemedi. Tarayıcıda yeterli alan olmayabilir.');return false}
  state=next;return true
 }
 const creator=()=>'<button class="c-name" data-person><img class="c-hat" src="simgeler/kalp.svg" alt="">Hilal Baktaş <span>↗</span></button>'
 function works(arr){
  return '<div class="c-works">'+arr.map(x=>'<div><button class="c-film" onclick="film(\''+x.id+'\')"><img loading="lazy" src="'+img(x)+'" alt=""><small>'+esc(names[x.n])+'</small><b>'+esc(x.title)+'</b></button>'+heart(x.id)+'</div>').join('')+'</div>'
 }
 const localFollow=()=>'<div class=c-local>'+follow()+'<small>Yalnızca bu tarayıcıda</small></div>'
 const spotlight=()=>'<div class="c-feature"><img class="c-cover" src="'+poster(groups[6][0])+'" alt=""><div class="c-feature-text"><span class="eyebrow"><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span></span><h2>Hilal Baktaş <span class="sc-seal" aria-label="UP-HB TV resmî yönetmen profili">✓ UP-HB TV</span></h2><p>'+groups.length+' seri　·　'+films.length+' video</p><div class=actions>'+localFollow()+'<button class=pill data-person>Profili gör ↗</button></div></div></div>'
 const roles=['Yönetmen','Senarist','Animatör','Kurgucu','Yapımcı','Ses tasarımcısı','Görüntü yönetmeni','İzleyici']
 const validImage=s=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s||'')
 const hat='<img class="c-avatar c-hat" src="simgeler/kalp.svg" alt="UP-HB TV">'
 const badges=list=>'<div class="c-badges">'+list.map(t=>t==='UP-Originals'?'<span><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span></span>':'<span>'+esc(t)+'</span>').join('')+'</div>'
 let shelf='series',returnTab='kesfet'
 function shelfHTML(){
  if(shelf==='films')return works(films.filter(x=>!x.extra))
  if(shelf==='backstage')return backstageShelf()
  if(shelf==='people')return castRail(cast,'Karakterler')
  if(shelf==='picks')return works([groups[6][0],groups[0][0],groups[1][0],groups[5][0],groups[9][2],groups[8][0]])
  return grid(covers,true)
 }
 function director(){
  const hero=groups[6][0]
  const sections=[['series','Diziler'],['films','Filmografi'],['picks','Seçki'],['people','Karakterler'],['backstage','Kamera arkası']]
  return `<button class="c-back" data-tab="${returnTab}">‹ Yönetmenlere dön</button>
   <div class="c-profile c-director">
    <div class="c-banner"><img src="${poster(hero)}" alt="">
    ${!paused&&navigator.onLine&&!navigator.connection?.saveData?'<video muted autoplay playsinline loop src="'+clip(hero)+'"></video>':''}
    <button onclick="series(6)">Yazarın Masası ↗</button></div>
    <div class="c-identity">${hat}${localFollow()}</div>
    <div class="c-details"><h2>Hilal Baktaş <span class="sc-seal" aria-label="UP-HB TV resmî yönetmen profili">✓ UP-HB TV</span></h2>
    ${badges(['Yönetmen','Senarist','UP-Originals'])}
    <p>Yazdığım karakterler bazen ekranı aşıp evime geliyor. Hilde eski bir dosyayı arıyor, Sofi sorularıyla peşimi bırakmıyor. Yazarın Masası’nda onlarla aynı hikâyenin içindeyim.</p>
    <div class="c-numbers"><span><b>${groups.length}</b> dizi</span><span><b>${films.length}</b> video</span><span><b>${cast.length}</b> karakter profili</span></div></div></div>
    <div class="c-tabs c-shelf">${sections.map(([k,t])=>'<button data-shelf="'+k+'" aria-pressed="'+(shelf===k)+'">'+t+'</button>').join('')}</div><div id="c-shelf">${shelfHTML()}</div>`
 }
 function personal(preview=false){
  const p=state.profile
  const drafts=studio.drafts()
  const chosen=(p?.films||[]).map(id=>drafts.find(d=>d.id===id)).filter(Boolean)
  const photo=validImage(p?.cover)?'<img src="'+p.cover+'" alt="">':''
  return `${preview?'<button class="c-back" data-tab="ben">‹ Profilime dön</button>':''}
   <section class="c-profile c-me">
    <div class="c-banner">${photo}<span>${preview?'Portfolyo önizlemesi':'Yalnızca bu cihazda'}</span></div>
    <div class="c-identity">${portrait()}${preview?'':'<button class="pill" data-edit>'+(p?'Profili düzenle':'Profil oluştur')+'</button>'}</div>
    <div class="c-details"><h2>${esc(p?.name||'Profilini oluştur')}</h2>
    ${badges(p?.roles?.length?p.roles:p?['İzleyici']:[])}
    <p>${esc(p?.bio||(p?'':'Adını ya da rumuzunu seç. Hikâyeni anlat ve filmlerini bir araya getir.'))}</p>
    ${preview?'':'<div class=c-stats><button data-tab="takip">'+Number(state.follow)+' takip edilen</button><button data-followers>Takipçilerim ↗</button><span>'+state.likes.length+' beğeni</span></div>'}</div>
   </section>
   <div class="c-portfolio-title"><h2>Portfolyo</h2>${p&&!preview?'<button data-tab="preview">Önizle ↗</button>':''}</div>
   ${chosen.length?chosen.map((d,i)=>`<button class="row c-draft" data-project="${i}">${studio.art(d)}<span><small>${esc(d.genre||'Film')} · ${d.review?'Onay bekliyor · Deneme':'Taslak'}</small><b>${esc(d.title||'İsimsiz film')}</b></span><em>↗</em></button>`).join(''):'<p>'+(preview?'Henüz bir film seçilmedi.':drafts.length?'Profili düzenlerken göstermek istediğin film taslaklarını seçebilirsin.':'İlk film kartını UP-Studios’ta hazırla.')+'</p>'}
   ${preview?'':'<button class="c-studio-go" onclick="go(3)">UP-Studios · Film atölyesine git ↗</button>'}
   <p class="c-note">Bu seçki yalnızca senin ekranında görünür. Taslaklar yönetime gönderilmez. Katalogda yayın için yönetici onayı gerekir.</p>
   ${preview?'':submissionList(drafts)+awardShelf(drafts)}
   ${preview?'':'<h2>Beğendiklerim</h2>'+(state.likes.length?works(state.likes.map(byId).filter(Boolean)):'<p>Filmlerde kalbe dokunduğunda burada görünecekler.</p>')}`
 }
 function project(i){
  const drafts=studio.drafts()
  const d=state.profile.films.map(id=>drafts.find(v=>v.id===id)).filter(Boolean)[i]
  if(!d)return
  show(`<div class="c-draft-detail">${studio.art(d)}<small>${esc(d.genre||'Film')} · ${d.review?"Onay bekliyor · Deneme":"Özel taslak"}</small><h2>${esc(d.title||'İsimsiz film')}</h2><b>${esc(d.author||state.profile.name)}</b><p>${esc(d.note||'')}</p></div>`)
 }
 function render(){
  const tabs=[['kesfet','Keşfet'],['takip','Takip ettiklerim'],['ben','Profilim']]
  let content=''
  if(tab==='kesfet')content=spotlight()+'<h2>Filmlerden bir seçki</h2>'+works(covers)
  if(tab==='takip')content=state.follow?spotlight()+'<h2>Takip ettiğin yönetmenden</h2>'+works(covers):'<div class=c-empty><h2>Kimleri takip ediyorsun?</h2><p>Takip ettiğin yönetmenlerin filmlerini burada bulabilirsin.</p><button class=pill data-tab="kesfet">Yönetmenleri keşfet →</button></div>'
  if(tab==='yonetmen')content=director()
  if(tab==='ben'||tab==='preview')content=personal(tab==='preview')
  if(tab==='ben'&&window.tvTools)content=window.tvTools.accountBar()+content
  main.innerHTML='<section class=creators><div class="c-top"><h1><span class="up-word up-creators"><span class="up-prefix">UP-</span>Creators</span></h1><small>Pilot</small></div><p>Yönetmenleri keşfet, takip et ve sevdiğin filmleri beğen.</p><div class="c-tabs">'+tabs.map(([id,t])=>'<button data-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+t+'</button>').join('')+'</div>'+content+'<p class=c-note>Profil ve beğeniler bu tarayıcıda saklanır. YouTube hesabını etkilemez.</p></section>'
 }
 function openTab(t='kesfet'){
  if(!studio.leave())return
  window.tvTools?.visit(4,'tab',[],t)
  stopCard();themeAudio.pause();clearInterval(timer);page=4;tab=t
  document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',j===4))
  render();scrollTo(0,0)
 }
 async function readImage(file,w,h){
  if(file.size>10000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
  const src=await createImageBitmap(file)
  try{
   const canvas=document.createElement('canvas'),scale=Math.max(w/src.width,h/src.height)
   canvas.width=w;canvas.height=h
   canvas.getContext('2d').drawImage(src,(w-src.width*scale)/2,(h-src.height*scale)/2,src.width*scale,src.height*scale)
   return canvas.toDataURL('image/jpeg',.84)
  }finally{src.close()}
 }
 function edit(){
  const p=state.profile,drafts=studio.drafts()
  const input=(id,title)=>`<label class="c-file">${title}<input name="${id}" type=file accept="image/png,image/jpeg,image/webp"></label>`
  show(`<form class="c-editor"><h2>Profilim</h2><p>Profilin yalnızca bu tarayıcıda görünür. Tarayıcı verilerini silersen profilin de silinir.</p>
   <div class="c-editor-preview"><div class="c-banner">${validImage(p?.cover)?'<img src="'+p.cover+'" alt="">':''}</div>${portrait()}</div>
   <div class="c-files">${input('photo','Fotoğraf seç')}${input('cover','Kapak seç')}</div>
   <div class="c-remove"><button type="button" data-remove="photo" ${p?.photo?'':'hidden'}>Fotoğrafı kaldır</button><button type="button" data-remove="cover" ${p?.cover?'':'hidden'}>Kapağı kaldır</button></div>
   <label>Adın veya rumuzun<input name=signature required maxlength=50 value="${esc(p?.name||'')}"></label>
   <fieldset><legend>Uzmanlık alanların</legend>${roles.map(t=>`<label><input type=checkbox name=role value="${t}" ${p?.roles?.includes(t)?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>
   <label>Kendinden bahset<textarea name=bio rows=3 maxlength=200>${esc(p?.bio||'')}</textarea></label>
   <fieldset><legend>Portfolyomdaki taslaklar</legend>${drafts.length?drafts.map((d,i)=>`<label><input type=checkbox name=project value="${i}" ${p?.films?.includes(d.id)?'checked':''}><span>${esc(d.title||'İsimsiz film')}</span></label>`).join(''):'<p>UP-Studios’ta hazırladığın filmleri buradan seçebilirsin.</p>'}</fieldset>
   <p role=status></p><button class="pill primary">Kaydet</button></form>`)
  const form=$('.c-editor'),status=form.querySelector('[role=status]')
  const images={photo:p?.photo||'',cover:p?.cover||''}
  const jobs={}
  for(const field of ['photo','cover']){
   const input=form.elements[field]
   const remove=form.querySelector('[data-remove="'+field+'"]')
   remove.onclick=()=>{
    delete jobs[field];input.value='';images[field]='';remove.hidden=true
    if(field==='photo')form.querySelector('.c-avatar').outerHTML=hat
    else form.querySelector('.c-banner').replaceChildren()
   }
   input.onchange=()=>{
    const file=input.files[0]
    if(!file)return
    const job=field==='photo'?readImage(file,256,256):readImage(file,960,480)
    jobs[field]=job
    status.textContent=''
    job.then(src=>{
     if(jobs[field]!==job)return
     images[field]=src;remove.hidden=false
     if(field==='photo')form.querySelector('.c-avatar').outerHTML='<img class="c-avatar" src="'+src+'" alt="">'
     else form.querySelector('.c-banner').innerHTML='<img src="'+src+'" alt="">'
    }).catch(()=>{
     if(jobs[field]!==job)return
     input.value='';delete jobs[field];status.textContent='En fazla 10 MB boyutunda JPG, PNG veya WebP seç.'
    })
   }
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   const fields=new FormData(form),name=fields.get('signature').trim(),bio=fields.get('bio').trim()
   if(!name){status.textContent='Adını veya rumuzunu yaz.';return}
   try{await Promise.all(Object.values(jobs))}catch{return}
   const profile={name,bio,...images,roles:fields.getAll('role'),films:fields.getAll('project').map(i=>drafts[i].id)}
   if(modal.open&&form.isConnected&&saveState({...state,profile})){modal.close();render();scrollTo(0,0)}
  }
 }
 $('nav').insertAdjacentHTML('beforeend','<button id="creatorsNav" aria-label="UP-Creators"><img class="nav-hat" src="simgeler/kalp.svg" alt=""><span class="up-label"><span class="up-prefix">UP-</span>Creators</span></button>')
 $('#creatorsNav').onclick=()=>openTab()
 go=function(n){
  oldGo(n)
  if(n===1&&!$('.c-goto'))$('main input')?.insertAdjacentHTML('beforebegin','<button class="c-goto" data-tab="kesfet"><span class="up-word up-creators"><span class="up-prefix">UP-</span>Creators</span> · Yönetmenleri keşfet ↗</button>')
 }
 film=function(id,play=false,guest=false,person=null,auto=play,queue=null){
  id=libraryId(id)
  oldFilm(id,play,guest,person,auto,queue)
  if($('#fav'))$('#fav').parentElement.insertAdjacentHTML('afterend','<div class=c-person>'+creator()+heart(id)+'</div>')
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.shelf){
   stopCard();shelf=b.dataset.shelf
   document.querySelectorAll('[data-shelf]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
   $('#c-shelf').innerHTML=shelfHTML()
  }
  if(b.hasAttribute('data-project'))project(Number(b.dataset.project))
  if(b.dataset.tab)openTab(b.dataset.tab)
  if(b.hasAttribute('data-followers'))show('<section class="sc-sheet"><h2>Takipçilerim</h2><p>Bu profil yalnızca bu cihazda. Üyelik açıldığında seni takip eden yönetmenler ve izleyiciler burada görünecek.</p></section>')
  if(b.hasAttribute('data-edit'))edit()
  if(b.hasAttribute('data-person')){returnTab=page===4&&tab==='takip'?'takip':'kesfet';shelf='series';if(modal.open)modal.close();openTab('yonetmen')}
  if(b.hasAttribute('data-follow')&&saveState({...state,follow:!state.follow})){
   if(tab==='yonetmen')b.outerHTML=follow()
   else render()
  }
  const id=b.dataset.heart
  if(id&&saveState({...state,likes:state.likes.includes(id)?state.likes.filter(v=>v!==id):[id,...state.likes]})){
   document.querySelectorAll('[data-heart="'+id+'"]').forEach(el=>{el.setAttribute('aria-pressed',state.likes.includes(id));el.setAttribute('aria-label',state.likes.includes(id)?'Beğeniyi kaldır':'Beğen')})
   if(page===4&&tab==='ben')render()
  }
 })
 document.addEventListener('sinema-hareket',()=>{
  if(page===4&&tab==='yonetmen')render()
 })
 if(location.hash==='#creators')openTab()
 return {openTab,refresh:render}
})()
