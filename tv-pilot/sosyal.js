// Yalnız tasarım önizlemesi. Mutasyonlar bu tarayıcının ayrı deneme alanında tutulur.
const sosyal=(()=>{
 const key='creators-v1'
 let state=read(key,{likes:[],follow:false,profile:null}),tab='kesfet'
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
  return '<div class="c-works">'+arr.map(x=>'<div><button class="c-film" onclick="film(\''+x.id+'\')"><img loading="lazy" src="'+(x.added?img(x):poster(x))+'" alt=""><small>'+esc(names[x.n])+'</small><b>'+esc(x.title)+'</b></button>'+heart(x.id)+'</div>').join('')+'</div>'
 }
 const spotlight=()=>'<div class="c-feature"><img class="c-cover" src="'+poster(groups[0][0])+'" alt=""><div class="c-feature-text"><span class="eyebrow"><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span></span><h2>Hilal Baktaş</h2><p>'+groups.length+' seri　·　'+films.length+' video</p><div class=actions>'+follow()+'<button class=pill data-person>Profili gör ↗</button></div></div></div>'
 function render(){
  const p=state.profile
  const tabs=[['kesfet','Keşfet'],['takip','Takip ettiklerim'],['ben','Profilim']]
  let content=''
  if(tab==='kesfet')content=spotlight()+'<h2>Filmlerden bir seçki</h2>'+works(covers)
  if(tab==='takip')content=state.follow?spotlight()+'<h2>Takip ettiğin yönetmenden</h2>'+works(covers):'<div class=c-empty><h2>Kimleri takip ediyorsun?</h2><p>Takip ettiğin yönetmenlerin filmlerini burada bulabilirsin.</p><button class=pill data-tab="kesfet">Yönetmenleri keşfet →</button></div>'
  if(tab==='yonetmen')content='<button class=c-back data-tab="kesfet">‹ Yönetmenlere dön</button><div class="c-person">'+creator()+follow()+'</div><p><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span> · '+groups.length+' seri · '+films.length+' video</p><h2>Yapımları</h2>'+grid(covers,true)
  if(tab==='ben')content='<section class="c-me">'+portrait()+'<div><h2>'+esc(p?.name||'Profilini oluştur')+'</h2><p>'+esc(p?.bio||(p?'İzleyici':'İsmini veya rumuzunu seç.'))+'</p><button class="pill" data-edit>'+(p?'Profili düzenle':'Profil oluştur')+'</button></div></section><div class=c-stats><button data-tab="takip">'+Number(state.follow)+' takip</button><span>'+state.likes.length+' beğeni</span></div><h2>Beğendiklerim</h2>'+(state.likes.length?works(state.likes.map(byId).filter(Boolean)):'<p>Filmlerde kalbe dokunduğunda burada görünecekler.</p>')
  main.innerHTML='<section class=creators><div class="c-top"><h1><span class="up-word up-creators"><span class="up-prefix">UP-</span>Creators</span></h1><small>Pilot</small></div><p>Yönetmenleri keşfet, takip et ve sevdiğin filmleri beğen.</p><div class="c-tabs">'+tabs.map(([id,t])=>'<button data-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+t+'</button>').join('')+'</div>'+content+'<p class=c-note>Profil, takip ve beğeniler yalnızca bu tarayıcıda saklanır. YouTube hesabını etkilemez.</p></section>'
 }
 function openTab(t='kesfet'){
  if(!studio.leave())return
  stopCard();themeAudio.pause();clearInterval(timer);page=4;tab=t
  document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',j===4))
  render();scrollTo(0,0)
 }
 function edit(){
  const p=state.profile
  show('<form class="c-editor"><h2>Profilim</h2><p>Profilin yalnızca bu tarayıcıda görünür. Tarayıcı verilerini silersen profilin de silinir.</p><label>Profil fotoğrafı<input type=file name=photo accept="image/png,image/jpeg,image/webp"></label><label>Adın veya rumuzun<input name=signature required maxlength=50 value="'+esc(p?.name||'')+'"></label><label>Kendinden bahset<textarea name=bio rows=3 maxlength=200>'+esc(p?.bio||'')+'</textarea></label><p role=status></p><button class="pill primary">Kaydet</button></form>')
  const form=$('.c-editor')
  form.onsubmit=async e=>{
   e.preventDefault()
   const fields=new FormData(form),name=fields.get('signature').trim(),bio=fields.get('bio').trim(),file=fields.get('photo')
   if(!name){form.querySelector('[role=status]').textContent='Adını veya rumuzunu yaz.';return}
   let photo=p?.photo||''
   try{
    if(file.size){
     if(file.size>10000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
     const source=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(source.width,source.height)
     c.width=c.height=256
     c.getContext('2d').drawImage(source,(source.width-s)/2,(source.height-s)/2,s,s,0,0,256,256)
     source.close();photo=c.toDataURL('image/jpeg',.82)
    }
    if(modal.open&&form.isConnected&&saveState({...state,profile:{name,bio,photo}})){modal.close();render()}
   }catch{form.querySelector('[role=status]').textContent='En fazla 10 MB boyutunda JPG, PNG veya WebP seç.'}
  }
 }
 $('nav').insertAdjacentHTML('beforeend','<button id="creatorsNav" aria-label="UP-Creators"><img class="nav-hat" src="simgeler/kalp.svg" alt=""><span class="up-label"><span class="up-prefix">UP-</span>Creators</span></button>')
 $('#creatorsNav').onclick=()=>openTab()
 go=function(n){
  oldGo(n)
  if(n===1&&!$('.c-goto'))$('main input')?.insertAdjacentHTML('beforebegin','<button class="c-goto" data-tab="kesfet"><span class="up-word up-creators"><span class="up-prefix">UP-</span>Creators</span> · Yönetmenleri keşfet ↗</button>')
 }
 film=function(id,play=false){
  oldFilm(id,play)
  if($('#fav'))$('#fav').parentElement.insertAdjacentHTML('afterend','<div class=c-person>'+creator()+heart(id)+'</div>')
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.tab)openTab(b.dataset.tab)
  if(b.hasAttribute('data-edit'))edit()
  if(b.hasAttribute('data-person')){if(modal.open)modal.close();openTab('yonetmen')}
  if(b.hasAttribute('data-follow')&&saveState({...state,follow:!state.follow}))render()
  const id=b.dataset.heart
  if(id&&saveState({...state,likes:state.likes.includes(id)?state.likes.filter(v=>v!==id):[id,...state.likes]})){
   document.querySelectorAll('[data-heart="'+id+'"]').forEach(el=>{el.setAttribute('aria-pressed',state.likes.includes(id));el.setAttribute('aria-label',state.likes.includes(id)?'Beğeniyi kaldır':'Beğen')})
   if(page===4&&tab==='ben')render()
  }
 })
 if(location.hash==='#creators')openTab()
 return {openTab}
})()
