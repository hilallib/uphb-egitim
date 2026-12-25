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
 const directorBio='Yazdığım karakterler bazen ekranı aşıp evime geliyor. Hilde eski bir dosyayı arıyor, Sofi sorularıyla peşimi bırakmıyor. Yazarın Masası’nda onlarla aynı hikâyenin içindeyim.'
 const cardButton=owner=>`<button class="c-card-link" data-creator-card="${owner}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 10v10h14V10M12 15V3M7 8l5-5 5 5"/></svg>Profil kartı</button>`
 const align=p=>Math.min(100,Math.max(0,Number(p?.alignment??32)||0))
 function filmList(){
  const movies=films.filter(x=>!x.extra)
  return '<label class="c-filter">Filmografi<select aria-label="Diziye göre filtrele"><option value="">Tüm diziler · '+movies.length+'</option>'+names.map((name,n)=>'<option value="'+n+'">'+esc(name)+'</option>').join('')+'</select></label><div class="c-filtered">'+works(movies)+'</div>'
 }
 async function creatorCard(official){
  const p=official?{name:'Hilal Baktaş',roles:['Yönetmen','Senarist'],bio:directorBio}:state.profile
  if(!p)return
  show(`<section class="cc-sheet"><h2>Profil kartı</h2>
   <canvas width="1080" height="1920" aria-label="Profil kartı önizlemesi"></canvas>
   <div role="status">Kart hazırlanıyor…</div>
   <div class="actions"><button class="pill primary" disabled data-cc-save>Kartı indir</button><button class="pill" hidden data-cc-send>Paylaş ↗</button></div>
   <p>${official?'1080 × 1920 · Instagram hikâyesi için hazır.':'Kartta yalnızca burada gördüğün profil bilgileri yer alır. Taslaklar ve başvuru notları eklenmez.'}</p></section>`)
  const box=$('.cc-sheet'),canvas=box.querySelector('canvas'),g=canvas.getContext('2d')
  const saveButton=box.querySelector('[data-cc-save]'),send=box.querySelector('[data-cc-send]'),msg=box.querySelector('[role=status]')
  const blue='#1698fa',pink='#ff94d1'
  const load=async src=>{
   if(!src)return null
   const im=new Image();im.src=src
   try{await im.decode();return im}catch{return null}
  }
  const fit=(im,x,y,w,h,focus=50)=>{
   if(!im)return
   const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight)
   const sw=w/scale,sh=h/scale
   g.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)*focus/100,sw,sh,x,y,w,h)
  }
  const label=(str,x,y,font,color='#fff')=>{g.fillStyle=color;g.font=font;g.fillText(str,x,y)}
  function block(str,y,max,min,count,family,color,bottom=Infinity){
   let lines=[]
   for(let size=max;size>=min;size-=2){
    g.font=size+'px '+family;lines=['']
    for(const word of str.trim().split(/\s+/)){
     if(lines.at(-1)&&g.measureText(lines.at(-1)+' '+word).width>918)lines.push('')
     if(lines.at(-1))lines[lines.length-1]+=' '
     for(const c of word){
      if(g.measureText(lines.at(-1)+c).width>918)lines.push('')
      lines[lines.length-1]+=c
     }
    }
    if(size>min&&(lines.length>count||y+(lines.length-1)*size*1.23>bottom))continue
    count=Math.max(1,Math.min(count,1+Math.floor((bottom-y)/(size*1.23))))
    if(lines.length>count)lines[count-1]=lines[count-1].slice(0,-2)+'…'
    g.fillStyle=color
    for(const line of lines.slice(0,count)){g.fillText(line,80,y,920);y+=size*1.23}
    return y
   }
  }
  try{
   const picks=official?[10,0,1]:[]
   const [cover,face,logo,...art]=await Promise.all([
    load(official?poster(groups[6][0]):validImage(p.cover)?p.cover:null),
    load(validImage(p.photo)?p.photo:'simgeler/kalp.svg'),load('simgeler/marka.svg'),
    ...picks.map(n=>load(poster(groups[n][0]))),document.fonts.load('750 54px Orbitron')
   ])
   if(!box.isConnected)return
   if(!face||!logo||((official||validImage(p.cover))&&!cover)||picks.some((_,i)=>!art[i]))throw Error()
   const bg=g.createLinearGradient(0,0,860,1920)
   bg.addColorStop(0,'#14477c');bg.addColorStop(.34,'#58234e');bg.addColorStop(.59,'#110f21');bg.addColorStop(1,'#070912')
   g.fillStyle=bg;g.fillRect(0,0,1080,1920)
   for(let i=0;i<175;i++){g.fillStyle='#fff7';g.fillRect(i*307%1080,i*i*103%1920,3,3)}
   for(let i=0;i<12;i++){
    g.strokeStyle='#88bdff35';g.lineWidth=2;g.beginPath()
    g.ellipse(545,cover?1540:520,810,190+24*i,-.45,0,Math.PI*2);g.stroke()
   }
   const shift=official?0:(p.name.length<21&&(p.roles||[]).length<4&&(p.bio||'').length<100?260:56)
   fit(cover,0,0,1080,940+shift,official?27:align(p))
   g.save();g.translate(0,shift)
   const shade=g.createLinearGradient(0,-shift,0,940)
   shade.addColorStop(0,'#040514df');shade.addColorStop(.41,'#06061400');shade.addColorStop(.79,'#110f21ce');shade.addColorStop(1,'#110f21')
   g.fillStyle=shade;g.fillRect(0,-shift,1080,941+shift)
   const fade=g.createLinearGradient(0,940,0,1260)
   fade.addColorStop(0,'#110f21');fade.addColorStop(1,'#110f2100')
   g.fillStyle=fade;g.fillRect(0,940,1080,320)
   g.restore()
   label('UP-',80,166,'750 54px Orbitron',blue)
   label('Creators',80+g.measureText('UP-').width,166,'750 54px Orbitron',pink)
   g.drawImage(logo,852,79,148,143)
   g.save();g.translate(0,shift)
   g.save();g.beginPath();g.arc(204,744,124,0,Math.PI*2);g.fillStyle='#090b18';g.fill();g.clip()
   if(validImage(p.photo))fit(face,80,620,248,248)
   else g.drawImage(face,130,647,150,189)
   g.restore();g.strokeStyle=pink;g.lineWidth=3;g.stroke()
   const y=block(p.name,994,108,50,2,'Georgia','#fff9f3')
   const rolesEnd=block((p.roles?.length?p.roles:['İzleyici']).join('   ·   '),Math.max(1060,y-32),42,26,2,'system-ui',pink)
   if(p.bio)block(p.bio,rolesEnd+36,official?40:48,28,shift>100?5:6,'system-ui','#f2edf7',official?1370:1710-shift)
   g.restore()
   if(official){
    picks.forEach((n,i)=>{
     const x=80+316*i
     g.save();g.beginPath();g.roundRect(x,1420,288,264,20);g.clip()
     fit(art[i],x,1420,288,264,28);g.restore()
     g.fillStyle='#fff';g.font='600 25px system-ui';g.fillText(names[n],x,1728,288)
    })
   }
   g.fillStyle='#ffbde56b'
   for(let i=0;i<31;i++)g.fillRect(80+i*30,1782,16,10)
   label('UP-HB TV',80,1852,'700 28px Orbitron','#b2d9ff')
   if(official)label('@uphb.tv',861,1852,'500 32px system-ui','#f2ebff')
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94))
   if(!blob||!box.isConnected)throw Error()
   const file=new File([blob],'UP-Creators.jpg',{type:'image/jpeg'})
   msg.textContent='';saveButton.disabled=false
   saveButton.onclick=()=>{
    const a=document.createElement('a')
    a.download=file.name;a.href=URL.createObjectURL(file);a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   }
   const data={files:[file]}
   if(navigator.share&&navigator.canShare?.(data)){
    send.hidden=false
    send.onclick=async()=>{try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')msg.textContent='Kartı indirip paylaşabilirsin.'}}
   }
  }catch{msg.textContent='Kart hazırlanamadı. Bağlantını kontrol edip tekrar dene.'}
 }
 const examples=[
  {name:'Ayın Peşinde',note:'Bir yelkenli, ay ışığının suya çizdiği yolu takip ediyor.',craft:'Su yüzeyini kısa yatay çizgilerle kurdum. Tekne ilerlerken ayın yansıması yerinde kalıyor.'},
  {name:'Günün İlk Uçuşu',note:'Vadinin üstünde bir balon yükselirken ilk kuş sürüsü güneşi geçiyor.',craft:'Öndeki ve arkadaki dağları farklı hızlarda kaydırdım. Balon yükselirken vadinin derinliği böyle ortaya çıkıyor.'}
 ]
 const demoKey='ornek-deniz-v1'
 let demo=read(demoKey,{following:false,liked:[]})
 const guestPortrait='<img src="demo/deniz.svg" class="c-avatar" alt="">'
 const guestFollow=()=>`<button class="pill c-follow" data-d-follow aria-pressed="${demo.following}">${demo.following?'✓ Takiptesin':'＋ Takip et'}</button>`
 const guestLike=i=>`<button class="c-heart" data-d-like="${i}" aria-pressed="${demo.liked.includes(i)}" aria-label="${demo.liked.includes(i)?'Beğeniyi kaldır':'Beğen'} · ${examples[i].name}">${icon}</button>`
 const guestTile=()=>`<div class="den-row"><button data-deniz>${guestPortrait}<span><b>Deniz Işık</b><small>Örnek profil · 2 film</small></span></button>${guestFollow()}</div>`
 const guestWorks=(ids=[0,1])=>`<div class="den-grid">${ids.map(i=>`<div><button class="den-film" data-d-film="${i}"><img src="demo/${i}.jpg" alt=""><span>▶　0:08</span><b>${examples[i].name}</b><small>Deniz Işık · Örnek</small></button>${guestLike(i)}</div>`).join('')}</div>`
 demo.liked=examples.map((_,i)=>i).filter(i=>demo.liked?.includes(i))
 let denReturn='kesfet'
 function guestPage(){
  return `<button class="c-back" data-tab="${denReturn}">‹　${denReturn==='ben'?'Profilime dön':denReturn==='takip'?'Takip ettiklerime dön':'Keşfete dön'}</button>
   <section class="c-profile c-director den-profile">
   <div class="c-banner"><img src="demo/0.jpg" alt=""><span>Örnek profil</span></div>
   <div class="c-identity">${guestPortrait}${guestFollow()}</div>
   <div class="c-details"><h2>Deniz Işık</h2>
   ${badges(['Animatör','Yönetmen'])}
   <p>Gün doğmadan önceki renkleri topluyorum. Kısa animasyonlarımda rüzgârı bir yelkenin kıvrımından ya da bir balonun salınışından anlatmayı seviyorum.</p>
   <div class="c-numbers"><span><b>2</b> kısa film</span><span><b data-d-count>${12+Number(demo.following)}</b> takipçi</span><span><b>1</b> takip edilen</span></div>
   </div></section>
   <div class="c-portfolio-title"><h2>Portfolyo</h2><small>Animasyon</small></div>
   ${guestWorks()}
   <p class="c-note">Deniz kurgusal bir yönetmen. Sayılar örnektir. Takip ve beğenilerin bu denemede kalır.</p>
   <button class="c-back" data-d-reset>Deniz ile etkileşimleri sıfırla</button>`
 }
 function guestFilm(i){
  const x=examples[i]
  show(`<section class="den-detail"><div class="eyebrow">Örnek film　·　0:08</div>
  <video src="demo/${i}.mp4" poster="demo/${i}.jpg" controls playsinline muted preload="metadata" aria-label="${x.name}"></video>
  <div class="den-title"><h2>${x.name}</h2>${guestLike(i)}</div>
  <button class="den-name" data-deniz>${guestPortrait}Deniz Işık　↗</button><p>${x.note}</p>
  <details class="bs-credits"><summary>Yapım künyesi</summary><ol><li><small>Örnek yönetmen notu</small><p>${x.craft}</p></li><li><small>Animasyon</small><strong>Canvas ve FFmpeg</strong><p>Bu pilot için çizildi. 24 kare/sn · Sessiz.</p></li></ol></details>
  <button class="pill" data-d-film="${1-i}">${examples[1-i].name}　›</button></section>`)
  if(!paused&&!navigator.connection?.saveData)$('.den-detail video').play().catch(()=>{})
 }
 function demoClick(b){
  if(b.hasAttribute('data-deniz')){
   if(modal.open)modal.close()
   if(tab!=='deniz'){denReturn=tab;openTab('deniz')}
   else scrollTo(0,0)
   return
  }
  if(b.dataset.dFilm!==undefined){guestFilm(Number(b.dataset.dFilm));return}
  const update=next=>{
   if(!save(demoKey,next))return false
   demo=next;return true
  }
  if(b.hasAttribute('data-d-reset')){
   if(update({following:false,liked:[]})){render();scrollTo(0,0)}
  }else if(b.hasAttribute('data-d-follow')){
   if(!update({...demo,following:!demo.following}))return
   if(tab==='takip'&&!modal.open)render()
   else{
    document.querySelectorAll('[data-d-follow]').forEach(el=>el.outerHTML=guestFollow())
    if($('[data-d-count]'))$('[data-d-count]').textContent=12+Number(demo.following)
    if(tab==='ben')render()
   }
  }else if(b.dataset.dLike!==undefined){
   const i=Number(b.dataset.dLike)
   if(!update({...demo,liked:demo.liked.includes(i)?demo.liked.filter(n=>n!==i):[i,...demo.liked]}))return
   document.querySelectorAll('[data-d-like="'+i+'"]').forEach(el=>el.outerHTML=guestLike(i))
   if(tab==='ben')render()
  }
 }
 function shelfHTML(){
  if(shelf==='films')return filmList()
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
    <p>${directorBio}</p>
    ${cardButton("official")}<div class="c-numbers"><span><b>${groups.length}</b> dizi</span><span><b>${films.length}</b> video</span><span><b>${cast.length}</b> karakter profili</span></div></div></div>
    <div class="c-tabs c-shelf">${sections.map(([k,t])=>'<button data-shelf="'+k+'" aria-pressed="'+(shelf===k)+'">'+t+'</button>').join('')}</div><div id="c-shelf">${shelfHTML()}</div>`
 }
 function personal(preview=false){
  const p=state.profile
  const drafts=studio.drafts()
  const chosen=(p?.films||[]).map(id=>drafts.find(d=>d.id===id)).filter(Boolean)
  const photo=validImage(p?.cover)?'<img src="'+p.cover+'" alt="">':''
  return `${preview?'<button class="c-back" data-tab="ben">‹ Profilime dön</button>':''}
   <section class="c-profile c-me">
    <div class="c-banner" style="--align:${align(p)}%">${photo}<span>${preview?'Portfolyo önizlemesi':'Yalnızca bu cihazda'}</span></div>
    <div class="c-identity">${portrait()}${preview?'':'<button class="pill" data-edit>'+(p?'Profili düzenle':'Profil oluştur')+'</button>'}</div>
    <div class="c-details"><h2>${esc(p?.name||'Profilini oluştur')}</h2>
    ${badges(p?.roles?.length?p.roles:p?['İzleyici']:[])}
    <p>${esc(p?.bio||(p?'':'Adını ya da rumuzunu seç. Hikâyeni anlat ve filmlerini bir araya getir.'))}</p>
    ${p?cardButton("mine"):''}
    ${preview?'':'<div class=c-stats><button data-tab="takip">'+(Number(state.follow)+Number(demo.following))+' takip edilen</button><button data-followers>1 takipçi · Örnek ↗</button><button data-liked>'+(state.likes.length+demo.liked.length)+' beğeni ↓</button></div>'}</div>
   </section>
   ${!preview&&window.tvTools?window.tvTools.accountBar():''}
   <div class="c-portfolio-title"><h2>Portfolyo</h2>${p&&!preview?'<button data-tab="preview">Önizle ↗</button>':''}</div>
   ${chosen.length?chosen.map((d,i)=>`<button class="row c-draft" data-project="${i}">${studio.art(d)}<span><small>${esc(d.genre||'Film')}${d.duration?' · '+esc(d.duration):''}${preview?'':' · '+studio.reviewLabel(d)}</small><b>${esc(d.title||'İsimsiz film')}</b></span><em>↗</em></button>`).join(''):'<p>'+(preview?'Henüz bir film seçilmedi.':drafts.length?'Profili düzenlerken göstermek istediğin film taslaklarını seçebilirsin.':'İlk film kartını UP-Studios’ta hazırla.')+'</p>'}
   ${preview?'':'<button class="c-studio-go" onclick="go(3)">UP-Studios · Film atölyesine git ↗</button>'}
   <p class="c-note">Bu seçki yalnızca senin ekranında görünür. Taslaklar yönetime gönderilmez. Katalogda yayın için yönetici onayı gerekir.</p>
   ${preview?'':submissionList(drafts)+awardShelf(drafts)}
   ${preview?'':'<h2 id=c-liked tabindex="-1">Beğendiklerim</h2>'+(demo.liked.length?guestWorks(demo.liked):'')+(state.likes.length?works(state.likes.map(byId).filter(Boolean)):demo.liked.length?'':'<p>Filmlerde kalbe dokunduğunda burada görünecekler.</p>')}`
 }
 function project(i){
  const drafts=studio.drafts()
  const d=state.profile.films.map(id=>drafts.find(v=>v.id===id)).filter(Boolean)[i]
  if(!d)return
  show(`<div class="c-draft-detail">${studio.art(d)}<small>${esc(d.genre||'Film')}${tab==='preview'?'':' · '+studio.reviewLabel(d)}${d.duration?' · '+esc(d.duration):''}</small><h2>${esc(d.title||'İsimsiz film')}</h2><b>${esc(d.author||state.profile.name)}</b>${studio.info(d)}</div>`)
 }
 function render(){
  const tabs=[['kesfet','Keşfet'],['takip','Takip ettiklerim'],['ben','Profilim']]
  let content=''
  if(tab==='kesfet')content=spotlight()+guestTile()+'<h2>Filmlerden bir seçki</h2>'+works(covers)
  if(tab==='takip')content=state.follow?spotlight()+'<h2>Takip ettiğin yönetmenden</h2>'+works(covers):'<div class=c-empty><h2>Kimleri takip ediyorsun?</h2><p>Takip ettiğin yönetmenlerin filmlerini burada bulabilirsin.</p><button class=pill data-tab="kesfet">Yönetmenleri keşfet →</button></div>'
  if(tab==='takip'&&demo.following)content=guestTile()+guestWorks()+(state.follow?content:'')
  if(tab==='deniz')content=guestPage()
  if(tab==='yonetmen')content=director()
  if(tab==='ben'||tab==='preview')content=personal(tab==='preview')
  
  main.innerHTML='<section class=creators><div class="c-top"><h1><span class="up-word up-creators"><span class="up-prefix">UP-</span>Creators</span></h1><small>Pilot</small></div><p>Yönetmenleri takip et, filmleri beğen.</p><div class="c-tabs">'+tabs.map(([id,t])=>'<button data-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+t+'</button>').join('')+'</div>'+content+'<p class=c-note>Profil ve beğeniler bu tarayıcıda saklanır. YouTube hesabını etkilemez.</p></section>'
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
   <div class="c-editor-preview"><div class="c-banner" style="--align:${align(p)}%">${validImage(p?.cover)?'<img src="'+p.cover+'" alt="">':''}</div>${portrait()}</div>
   <div class="c-files">${input('photo','Fotoğraf seç')}${input('cover','Kapak seç')}</div>
   <div class="c-remove"><button type="button" data-remove="photo" ${p?.photo?'':'hidden'}>Fotoğrafı kaldır</button><button type="button" data-remove="cover" ${p?.cover?'':'hidden'}>Kapağı kaldır</button></div>
   <label class="c-align" ${validImage(p?.cover)?'':'hidden'}>Kapağı hizala<input name="alignment" type="range" min="0" max="100" value="${align(p)}"></label>
   <label>Adın veya rumuzun<input name=signature required maxlength=50 value="${esc(p?.name||'')}"></label>
   <fieldset><legend>Uzmanlık alanların</legend>${roles.map(t=>`<label><input type=checkbox name=role value="${t}" ${p?.roles?.includes(t)?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>
   <label>Kendinden bahset<textarea name=bio rows=3 maxlength=200>${esc(p?.bio||'')}</textarea></label>
   <fieldset><legend>Portfolyomdaki taslaklar</legend>${drafts.length?drafts.map((d,i)=>`<label><input type=checkbox name=project value="${i}" ${p?.films?.includes(d.id)?'checked':''}><span>${esc(d.title||'İsimsiz film')}</span></label>`).join(''):'<p>UP-Studios’ta hazırladığın filmleri buradan seçebilirsin.</p>'}</fieldset>
   <p role=status></p><button class="pill primary">Kaydet</button></form>`)
  const form=$('.c-editor'),status=form.querySelector('[role=status]')
  const position=form.elements.alignment
  position.oninput=()=>form.querySelector('.c-banner').style.setProperty('--align',position.value+'%')
  const images={photo:p?.photo||'',cover:p?.cover||''}
  const jobs={}
  for(const field of ['photo','cover']){
   const input=form.elements[field]
   const remove=form.querySelector('[data-remove="'+field+'"]')
   remove.onclick=()=>{
    delete jobs[field];input.value='';images[field]='';remove.hidden=true
    if(field==='photo')form.querySelector('.c-avatar').outerHTML=hat
    else {form.querySelector('.c-banner').replaceChildren();position.parentElement.hidden=true}
   }
   input.onchange=()=>{
    const file=input.files[0]
    if(!file)return
    const job=field==='photo'?readImage(file,320,320):readImage(file,1080,810)
    jobs[field]=job
    status.textContent=''
    job.then(src=>{
     if(jobs[field]!==job)return
     images[field]=src;remove.hidden=false
     if(field==='photo')form.querySelector('.c-avatar').outerHTML='<img class="c-avatar" src="'+src+'" alt="">'
     else {position.parentElement.hidden=false;position.value='50';position.oninput();form.querySelector('.c-banner').innerHTML='<img src="'+src+'" alt="">'}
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
   const profile={name,bio,alignment:Number(position.value),...images,roles:fields.getAll('role'),films:fields.getAll('project').map(i=>drafts[i].id)}
   if(modal.open&&form.isConnected&&saveState({...state,profile})){modal.close();render();scrollTo(0,0)}
  }
 }
 $('nav').insertAdjacentHTML('beforeend','<button id="creatorsNav" aria-label="UP-Creators"><img class="nav-hat" src="simgeler/kalp.svg" alt=""><span class="up-label"><span class="up-prefix">UP-</span>Creators</span></button>')
 $('#creatorsNav').onclick=()=>openTab()
 go=function(n){
  oldGo(n)
  if(n===1&&!$('.c-goto'))$('#verse-results')?.insertAdjacentHTML('afterend','<button class="c-goto" data-tab="kesfet"><span class="up-word up-creators"><span class="up-prefix">UP-</span>Creators</span> · Yönetmenleri keşfet ↗</button>')
 }
 film=function(id,play=false,guest=false,person=null,auto=play,queue=null){
  id=libraryId(id)
  oldFilm(id,play,guest,person,auto,queue)
  if($('#fav'))$('#fav').parentElement.insertAdjacentHTML('afterend','<div class=c-person>'+creator()+heart(id)+'</div>')
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  demoClick(b)
  if(b.dataset.creatorCard)creatorCard(b.dataset.creatorCard==='official')
  if(b.hasAttribute('data-liked')){
   const target=$('#c-liked')
   target.focus({preventScroll:true});target.scrollIntoView({block:'center'})
  }
  if(b.dataset.shelf){
   stopCard();shelf=b.dataset.shelf
   document.querySelectorAll('[data-shelf]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
   $('#c-shelf').innerHTML=shelfHTML()
   const filter=$('.c-filter select')
   if(filter)filter.onchange=()=>{
    const list=filter.value===''?films:groups[Number(filter.value)]
    $('.c-filtered').innerHTML=works(list.filter(x=>!x.extra))
   }
  }
  if(b.hasAttribute('data-project'))project(Number(b.dataset.project))
  if(b.dataset.tab)openTab(b.dataset.tab)
  if(b.hasAttribute('data-followers'))show('<section class="sc-sheet"><h2>Takipçilerim</h2><p>Bu denemede Deniz seni takip ediyor.</p>'+guestTile()+'</section>')
  if(b.hasAttribute('data-edit'))edit()
  if(b.hasAttribute('data-person')){returnTab=page===4&&tab==='takip'?'takip':'kesfet';shelf='series';if(modal.open)modal.close();openTab('yonetmen')}
  if(b.hasAttribute('data-follow')&&saveState({...state,follow:!state.follow})){
   if(tab==='yonetmen')b.outerHTML=follow()
   else render()
  }
  const id=b.dataset.heart
  if(id&&saveState({...state,likes:state.likes.includes(id)?state.likes.filter(v=>v!==id):[id,...state.likes]})){
   document.querySelectorAll('[data-heart="'+id+'"]').forEach(el=>{el.setAttribute('aria-pressed',state.likes.includes(id));el.setAttribute('aria-label',state.likes.includes(id)?'Beğeniyi kaldır':'Beğen')})
   if(page===4&&tab==='ben'){const y=scrollY;render();scrollTo(0,y)}
  }
 })
 document.addEventListener('sinema-hareket',()=>{
  if(page===4&&tab==='yonetmen')render()
 })
 if(location.hash==='#creators')openTab()
 if(location.hash==='#creators/deniz')openTab('deniz')
 return {openTab,refresh:render}
})()
