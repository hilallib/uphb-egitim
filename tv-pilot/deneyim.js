// Viewer-only features. No credentials, reports or personal data are transmitted.
window.tvTools=(()=>{
 const key='experience-v1'
 const prefs={next:false,news:true,sound:true,lang:'tr',seen:[],blocked:false,...read(key,{})}
 const persist=()=>save(key,prefs)
 const t=(tr,en)=>prefs.lang==='en'?en:tr
 const action=(a,label,kind='')=>`<button class="fx-btn ${kind}" data-fx="${a}">${label}</button>`
 const status=msg=>{const el=$('.fx-status');if(el)el.textContent=msg}
 const sheet=(label,title,body)=>show(`<section class="fx"><small class="fx-over">${label}</small><h2>${title}</h2>${body}<p class="fx-status" role="status"></p></section>`)
 const bell='<path d="M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3zM10 21h4"/>'
 const settingsIcon='<circle cx="12" cy="12" r="8"/><path d="M8 10h8M8 14h8M10 8v4m4 0v4"/>'
 const topButton=(a,label,d)=>`<button data-fx="${a}" aria-label="${label}"><svg viewBox="0 0 24 24">${d}</svg></button>`
 $('#search').insertAdjacentHTML('afterend',topButton('news','Bildirimler',bell)+topButton('settings','Ayarlar',settingsIcon))
 // Mechanical shutter, intermittent film pull and the return of the claw.
 // Motor starts with the logo, ribbon starts at 820 ms in Tasarim/acilis.css.
 function projector(rate){
  const a=new Float32Array(Math.ceil(rate*4.05))
  let seed=7129
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
  const wave=p=>Math.sin(p*2*Math.PI)
  function knock(at,gain,pitch,decay){
   const start=Math.round(at*rate)
   let mid=0,bass=0
   for(let j=0;j<rate*.11&&start+j<a.length;j++){
    const t=j/rate,w=rand()
    mid+=.52*(w-mid);bass+=.084*(mid-bass)
    const hit=(mid-bass)*Math.exp(-t/(decay*.53))
    const ring=(.21*wave(t*pitch)+.12*wave(t*pitch*2.63)+.09*wave(t*pitch*4.29)+.75*bass)*Math.exp(-t/decay)
    a[start+j]+=gain*(hit+ring)*Math.min(1,j/6)
   }
  }
  knock(.045,.53,238,.018)
  knock(.079,.34,415,.012)
  let motor=0,air=0,low=0
  for(let j=0;j<a.length;j++){
   const t=j/rate,x=Math.max(0,t-.045)
   const speed=(1-.64*Math.exp(-x*10))*Math.exp(-Math.max(0,t-3.36)*4)
   motor+=speed*48/rate
   const amp=(1-Math.exp(-x*18))*Math.exp(-Math.max(0,t-3.36)*7)
   air+=.32*(rand()-air);low+=.062*(air-low)
   a[j]+=amp*(.044*wave(motor*2)+.034*wave(motor*4)+.015*wave(motor*9)+.19*low+.05*air)*(.88+.12*wave(motor/2))
  }
  for(let t=.16,n=0;t<3.57;n++){
   const speed=1-.42*Math.exp(-n*.5)-Math.max(0,t-3.21)*1.36
   const level=(.34+.042*rand())*(n%4===0?1.24:1)*Math.min(1,(3.66-t)*3)
   knock(t,level,465+rand()*38,.008)
   knock(t+.011/speed,level*.54,1060+rand()*82,.005)
   knock(t+.026/speed,level*.45,294+rand()*15,.009)
   t+=(1+.022*rand())/(24*speed)
  }
  knock(3.61,.31,244,.019)
  knock(3.644,.16,590,.012)
  for(let j=0;j<a.length;j++){
   a[j]=.83*Math.tanh(1.48*(a[j]+.14*(a[j-Math.round(.031*rate)]||0)+.08*(a[j-Math.round(.057*rate)]||0)))
  }
  return a
 }
 let machine
 const intro=$('#intro')

 let introSoundStarted=false
 function silence(){
  const ac=machine
  machine=null
  if(ac&&ac.state!=='closed')ac.close().catch(()=>{})
 }
 function endIntro(){
  intro.hidden=true
  silence()
  syncHero()
 }
 function sound(){
  silence()
  introSoundStarted=false
  try{
   const ac=machine=new AudioContext()
   const release=()=>{if(machine===ac)silence()}
   const pcm=projector(ac.sampleRate),buf=ac.createBuffer(1,pcm.length,ac.sampleRate)
   buf.copyToChannel(pcm,0)
   const src=ac.createBufferSource()
   src.buffer=buf;src.connect(ac.destination)
   src.onended=release
   // Keep pending audio available until endIntro, even on slow device startup.
   ac.resume().then(()=>{
    if(machine!==ac||ac.state!=='running')return
    introSoundStarted=true
    src.start()
    setTimeout(release,4300)
   }).catch(release)
  }catch{status(t('Bu tarayıcıda ses başlatılamadı.','Sound unavailable.'))}
 }
 function replay(){
  if(modal.open)modal.close()
  themeAudio.pause()
  intro.hidden=false
  intro.style.animation='none'
  intro.classList.remove('fx-replay')
  void intro.offsetWidth
  intro.querySelector('img').src='simgeler/acilis.svg?play='+Date.now()
  intro.classList.add('fx-replay')
  intro.style.animation=''
  sound()
 }
 intro.addEventListener('click',()=>{
  if(!intro.hidden&&prefs.sound&&!introSoundStarted&&window.AudioContext)replay()
  else if(!intro.hidden)endIntro()
 })
 intro.addEventListener('animationend',e=>{if(e.target===intro)endIntro()})
 window.addEventListener('pagehide',endIntro)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!intro.hidden)endIntro()})
 if(paused||prefs.motion===false||location.hash)intro.hidden=true
 else if(prefs.sound&&window.AudioContext)sound()
 const accountBar=()=>'<div class="fx-account">'+action('login',t('Üyelik','Account'))+action('settings',t('Ayarlar','Settings'))+'</div>'
 function login(){
  sheet('UP-HB TV · '+t('Önizleme','Preview'),t('Kendi profilin','Your profile'),`
   <div class="fx-login"><img src="simgeler/marka.svg" alt="UP-HB TV"></div>
   <p>${t('Film izlemek için üye olman gerekmiyor. Profilin, listen ve beğenilerin bu cihazda kalır.','Watch without signing in. Your profile, list and likes stay on this device.')}</p>
   ${action('google',t('Google ile devam et · Deneme','Continue with Google · Demo'),'light')}
   ${action('guest',t('Misafir olarak izle','Watch as a guest'))}
   <p class="fx-note">${t('Google girişi tasarım denemesidir. Hesap bağlantısı kurulmaz.','Google sign-in preview only. No account is connected.')}</p>`)
 }
 function google(){
  sheet(t('Üyelik denemesi','Account preview'),t('Profilini hazırla','Set up your profile'),`<p>${t('Gerçek giriş etkinleştirildiğinde Google hesabınla oturum açabileceksin. Şimdi yalnızca cihazındaki profili düzenleyebilirsin.','Google sign-in is not connected. You can edit a local profile now.')}</p>${action('profile',t('Profilime git','Open my profile'),'accent')}${action('login',t('Geri','Back'))}`)
 }
 function settings(){
  const toggle=(k,tr,en,on)=>`<label class="fx-switch">${t(tr,en)}<input type="checkbox" data-pref="${k}" ${on?'checked':''}></label>`
  sheet('UP-HB TV',t('Ayarlar','Settings'),`
   ${action('profile',t('Profilim','My profile'))}${action('login',t('Üyelik önizlemesi','Account preview'))}
   <h3>${t('İzleme','Playback')}</h3>
   ${toggle('next','Sonraki bölümü otomatik oynat','Autoplay next episode',prefs.next)}
   ${toggle('motion','Hareketli önizlemeler','Motion previews',!paused)}
   ${toggle('sound','Projektör sesi','Projector sound',prefs.sound)}
   <p class="fx-note">${t('Projektör sesi açıkken tarayıcı otomatik sesi engellerse açılış sırasında logoya dokun.','If projector sound is on and autoplay is blocked, tap the logo during the intro.')}</p>
   ${action('replay',t('▶　Projektörlü açılışı dene','▶　Try projector intro'))}
   <h3>${t('Bildirimler ve gizlilik','Notifications and privacy')}</h3>
   ${toggle('news','Uygulama içi bildirimler','In-app notifications',prefs.news)}
   ${action('blocked',t('Engellenenler · Deneme','Blocked accounts · Demo')+'　'+Number(prefs.blocked))}
   ${action('moderate',t('Engelle · Deneme','Block · Demo'))}
   ${action('history',t('İzleme geçmişini temizle','Clear watch history'))}
   <label class="fx-lang">${t('Menü dili · Deneme','Menu language · Preview')}<select id="fx-lang"><option value="tr">Türkçe</option><option value="en">English</option></select></label>
   <p class="fx-note">${t('Dil seçimi alt menü ve yeni işlem ekranları için geçerli.','Language applies to navigation and the new action screens. Film details remain in Turkish.')}</p>`)
  $('#fx-lang').value=prefs.lang
  $('#fx-lang').onchange=e=>{prefs.lang=e.target.value;persist();labels();settings()}
 }
 function labels(){
  const nav=document.querySelectorAll('nav button')
  for(const [i,tr,en] of [[0,'Ana sayfa','Home'],[2,'Listem','My list']]){
   const label=nav[i].querySelector('.up-label')
   if(label)label.textContent=t(tr,en)
  }
  $('header [data-fx=news]').ariaLabel=t('Bildirimler','Notifications')
  $('header [data-fx=settings]').ariaLabel=t('Ayarlar','Settings')
 }
 labels()
 if(prefs.motion===false&&!paused){paused=true;motion();$('#intro').hidden=true}
 $('#pause').addEventListener('click',()=>{prefs.motion=!paused;persist()})
 function entries(){
  const w=spotlightWeeks[spotlightWeek()],film=byId('up-'+w[0])
  return [...(film?[{x:film,key:'week-'+Math.floor((Date.now()-Date.UTC(2026,11,20,21))/604800000),label:t('Haftanın filmi','Film of the week')}]:[]),
  ...newReleases().map(x=>({x,key:x.id,label:t('Yeni bölüm','New episode')}))]
 }
 function badge(){
  $('header [data-fx=news]').classList.toggle('unread',prefs.news&&entries().some(v=>!prefs.seen.includes(v.key)))
 }
 function news(){
  const rows=entries()
  sheet('UP-HB TV',t('Bildirimler','Notifications'),prefs.news?
   action('seen',t('Tümünü okundu işaretle','Mark all as read'))+rows.map(({x,key,label},i)=>`<button class="row fx-news ${prefs.seen.includes(key)?'':'fresh'}" data-news="${i}"><img src="${img(x)}" alt=""><span><small>${label} · ${esc(names[x.n])}</small><b>${esc(x.title)}</b></span></button>`).join(''):
   action('settings',t('Bildirimleri ayarlardan aç','Enable notifications in settings')))
  article.querySelectorAll('[data-news]').forEach(b=>b.onclick=()=>{const v=rows[b.dataset.news];prefs.seen=[...new Set([...prefs.seen,v.key])];persist();badge();film(v.x.id)})
 }
 badge();setInterval(badge,60000)
 let timerId=null,reportTarget=null
 function cancelNext(){clearInterval(timerId);timerId=null}
 function countdown(next,start,cancel){
  cancelNext()
  let secs=6
  sheet(t('Sıradaki bölüm','Up next'),esc(next.title),`<img class="fx-next" src="${img(next)}" alt=""><p id="fx-time"></p>${action('playNow',t('Şimdi izle','Play now'),'accent')}${action('hold',t('Otomatik oynatmayı iptal et','Cancel autoplay'))}`)
  const run=()=>{cancelNext();start()}
  const tick=()=>{$('#fx-time').textContent=t(secs+' saniye sonra başlayacak','Starts in '+secs+' seconds')}
  tick()
  $('[data-fx=playNow]').onclick=run
  $('[data-fx=hold]').onclick=()=>{cancelNext();cancel()}
  timerId=setInterval(()=>{
   if(!modal.open||!$('#fx-time'))return cancelNext()
   if(document.hidden)return
   if(--secs<=0)run();else tick()
  },1000)
 }
 window.addEventListener('offline',()=>{
  if(!modal.open||!$('#screen')||!reportTarget)return
  remember()
  retry(reportTarget)
 })
 window.addEventListener('online',()=>{
  const el=$('#alert[data-offline]')
  if(!el)return
  el.replaceChildren()
  delete el.dataset.offline
  if(currentId&&player&&[1,2,3].includes(player.getPlayerState?.()))return
  if(currentId)retry(reportTarget,'back')
 })
 function retry(x,reason){
  const alert=$('#alert')
  if(!alert||x!==reportTarget)return
  const offline=!navigator.onLine
  const text=offline?t('Bağlantı kesildi. İnternet geldiğinde yeniden deneyebilirsin.','You are offline. Reconnect and try again.'):
   reason==='back'?t('Bağlantı geri geldi. İzlemeye devam edebilirsin.','Back online. Resume when ready.'):
   reason==='slow'?t('Video beklenenden uzun sürede yükleniyor.','Loading is taking longer than expected.'):
   reason===100?t('Bu video kaldırılmış veya gizli olabilir.','This video may be private or removed.'):
   [101,150,153].includes(reason)?t('Bu video uygulamada açılamadı. YouTube’da izlemeyi deneyebilirsin.','This video cannot play here. Try YouTube.'):
   t('Video yüklenemedi. Lütfen tekrar dene.','Video unavailable. Please try again.')
  alert.toggleAttribute('data-offline',offline)
  const external=!offline&&reason!=='back'&&x.source.kind==='youtube'
  alert.innerHTML='<p>'+text+'</p><div>'+action('retry',reason==='back'?t('Devam et','Resume'):t('Tekrar dene','Retry'))+
   (external?'<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+encodeURIComponent(x.source.videoId)+'&amp;t='+(Number(positions[x.id])||0)+'s">'+t('YouTube’da aç ↗','Open YouTube ↗')+'</a>':'')+'</div>'
  alert.querySelector('button').onclick=()=>retryFilm()
 }
 function report(){
  sheet(t('Yerel deneme','Local preview'),t('İçeriği bildir','Report content'),`<p>${esc(reportTarget.title)}</p><form id="fx-report"><select required aria-label="Neden"><option value="">${t('Bildirimin nedeni','Choose a reason')}</option><option>${t('Uygunsuz içerik','Inappropriate content')}</option><option>${t('Telif hakkı','Copyright')}</option><option>${t('Yanıltıcı bilgi','Misleading information')}</option><option>${t('Diğer','Other')}</option></select><textarea maxlength="400" placeholder="${t('Açıklama (isteğe bağlı)','Optional details')}"></textarea><button class="fx-btn accent">${t('Bildirimi önizle','Preview report')}</button></form><p class="fx-note">${t('Bu denemede yazdıkların kaydedilmez veya gönderilmez.','Nothing is saved or sent.')}</p>`)
  $('#fx-report').onsubmit=e=>{
   e.preventDefault()
   sheet(t('Gönderilmedi','Not sent'),t('Bildirim önizlemesi','Report preview'),'<p>'+esc(reportTarget.title)+'</p><b>'+esc(e.target.querySelector('select').value)+'</b><p>'+esc(e.target.querySelector('textarea').value)+'</p>'+action('returnFilm',t('Filme dön','Back to film')))
  }
 }
 function blocked(demo=false){
  const active=prefs.blocked
  sheet(t('Yerel deneme','Local demo'),t('Engellenenler · Deneme','Blocked accounts · Demo'),active||demo?
   '<p>'+t('Örnek yönetmen · Deneme hesabı','Sample director · Demo account')+'</p>'+action('block',active?t('Engeli kaldır','Unblock'):t('Örnek hesabı engelle','Block demo account'))+'<p class="fx-note">'+t('Yalnızca bu deneme hesabını etkiler.','Only affects this demo account.')+'</p>':
   '<p>'+t('Engellenen hesap yok.','No blocked accounts.')+'</p>')
 }
 let retryFilm
 function filmActions(x,play,reopen){
  retryFilm=reopen||(()=>film(x.id,true))
  reportTarget=x
  $('#fav').parentElement.insertAdjacentHTML('afterend','<div class="fx-inline">'+action('shareFilm',t('↗ Paylaş','↗ Share'))+action('report',t('İçeriği bildir · Deneme','Report content · Demo'))+'</div>')
 }
 let sharedPerson
 function characterActions(c){
  sharedPerson=c
  $('.cast-profile p').insertAdjacentHTML('afterend',action('sharePerson',t('↗ Karakteri paylaş','↗ Share character')))
 }
 const loadImage=src=>new Promise((ok,fail)=>{const i=new Image();if(src.startsWith(coverRoot))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=fail;i.src=src})
 async function share(item,isPerson){
  const title=isPerson?item.name:item.title
  const subtitle=isPerson?'UP-Verse':names[item.n]
  const local=['localhost','127.0.0.1'].includes(location.hostname)
  const link=new URL('./',location.href)
  link.hash=(isPerson?'character/':'film/')+(isPerson?item.key:item.id)
  const url=local&&!isPerson&&item.source.kind==='youtube'?'https://www.youtube.com/watch?v='+item.source.videoId:link.href
  const privateLink=local&&url===link.href
  sheet('UP-HB TV',t('Paylaş','Share'),`<div class="fx-share"><canvas width="1080" height="1920"></canvas><div><b>${esc(title)}</b><p>${esc(subtitle)}</p>
  ${privateLink?'<p class="fx-note">'+t('Karakter bağlantısı yalnızca bu bilgisayarda açılır.','Character link works only on this computer.')+'</p>':''}
  ${action('copy',t('Bağlantıyı kopyala','Copy link'))}
  <a id="fx-download" hidden class="fx-btn" download="UP-HB-TV.png">${t('Afişi indir','Save poster')}</a>
  ${navigator.share&&!privateLink?action('send',t('Paylaş…','Share…'),'accent'):''}
  ${action('return',t('Geri','Back'))}</div></div>`)
  const canvas=$('.fx-share canvas'),download=$('#fx-download')
  $('[data-fx=return]').onclick=()=>isPerson?character(item.i):film(item.id)
  $('[data-fx=copy]').onclick=async()=>{
   try{await navigator.clipboard.writeText(url);status(t('Bağlantı kopyalandı.','Link copied.'))}
   catch{const input=document.createElement('input');input.readOnly=true;input.value=url;$('.fx-status').replaceChildren(input);input.select()}
  }
  let file
  const send=$('[data-fx=send]')
  if(send)send.onclick=async()=>{
   const data={title,text:title+' · '+subtitle,url}
   if(file&&navigator.canShare?.({files:[file]}))data.files=[file]
   try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')status(t('Afişi indirip bağlantıyı kopyalayabilirsin.','Save the poster and copy the link.'))}
  }
  try{
   const [art,logo]=await Promise.all([loadImage(isPerson?item.src+'.jpg':item.added?img(item):poster(item)).catch(()=>loadImage('simgeler/marka.svg')),loadImage('simgeler/marka.svg')])
   if(!canvas.isConnected)return
   const g=canvas.getContext('2d'),w=1080,h=1920
   const scale=Math.max(w/art.width,1420/art.height)
   g.fillStyle='#090918';g.fillRect(0,0,w,h)
   g.drawImage(art,(w-art.width*scale)/2,(1420-art.height*scale)/2,art.width*scale,art.height*scale)
   const grad=g.createLinearGradient(0,0,0,h)
   for(const [p,c] of [[0,'#060615b0'],[.24,'#09091800'],[.47,'#09091822'],[.73,'#090918'],[1,'#0a0a18']])grad.addColorStop(p,c)
   g.fillStyle=grad;g.fillRect(0,0,w,h);g.drawImage(logo,68,74,196,190)
   g.fillStyle='#76f4ee';g.font='bold 44px system-ui';g.fillText(subtitle,74,1270,920)
   let size=118,lines
   do{
    g.font=size+'px Georgia';lines=['']
    for(const word of title.split(' ')){
     const line=(lines.at(-1)+' '+word).trim()
     if(lines.at(-1)&&g.measureText(line).width>924)lines.push(word)
     else lines[lines.length-1]=line
    }
    if(lines.length*size*1.08<370||size<=40)break
    size-=4
   }while(true)
   g.fillStyle='white';lines.forEach((line,i)=>g.fillText(line,70,1310+size*(1+i*1.08),924))
   g.font='bold 38px system-ui';g.fillStyle='#ffda48';g.fillText(isPerson?'UP-HB TV   /   UP-Verse':'▶   UP-HB TV',74,1780)
   g.font='32px system-ui';g.fillStyle='#ece9ff'
   g.fillText(privateLink?'@uphb.tv':url.replace('https://',''),74,1840,920)
   download.href=canvas.toDataURL('image/png');download.hidden=false
   canvas.toBlob(blob=>{if(blob)file=new File([blob],'UP-HB-TV.png',{type:'image/png'})})
  }catch{canvas.hidden=true;if(download.isConnected)status(t('Kapak yüklenemedi. Bağlantıyı kullanabilirsin.','Poster unavailable. Use the link.'))}
 }
 const commands={settings,login,google,news,replay,report,blocked:()=>blocked(),moderate:()=>blocked(true),
  block:()=>{prefs.blocked=!prefs.blocked;persist();blocked(true)},
  guest:()=>{modal.close();go(0)},profile:()=>{modal.close();sosyal.openTab('ben')},
  seen:()=>{prefs.seen=entries().map(v=>v.key);persist();badge();news()},
  history:()=>sheet(t('Geçmiş','History'),t('Geçmiş silinsin mi?','Clear history?'),'<p>'+t('Bu cihazdaki izleme konumların silinir. Listen korunur.','Saved progress will be cleared. Your list is kept.')+'</p>'+action('clear',t('Geçmişi sil','Clear history'))+action('settings',t('Vazgeç','Cancel'))),
  clear:forget,shareFilm:()=>share(reportTarget,false),returnFilm:()=>film(reportTarget.id),sharePerson:()=>share(sharedPerson,true)}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-fx]')
  if(b&&Object.hasOwn(commands,b.dataset.fx))commands[b.dataset.fx]()
 })
 document.addEventListener('change',e=>{
  const k=e.target.dataset.pref
  if(!k)return
  prefs[k]=e.target.checked
  if(k==='motion'){paused=!prefs[k];motion()}
  if(k==='sound'){if(prefs.sound)sound();else silence()}
  if(!persist())status(t('Ayarlar kaydedilemedi.','Unable to save.'))
  badge()
 })
 // Store navigation coordinates only. Drafts and watch positions stay in their own stores.
 const cleanUrl=()=>location.pathname+location.search
 const tabState=(page,tab='kesfet')=>({tv:1,page,tab,kind:'tab',args:[],depth:0})
 let route=tabState(page),restoring=false
 function visit(n,kind='tab',args=[],tab=route.tab){
  if(restoring||location.protocol==='file:')return
  const same=route.page===n&&route.kind===kind&&route.tab===tab
  if(same&&args[0]===route.args[0]&&JSON.stringify(args)===JSON.stringify(route.args))return
  const replace=same&&kind==='series'&&args[0]===route.args[0]
  const next={...tabState(n,tab),kind,args,depth:kind==='tab'?0:route.depth+Number(!replace)}
  history[replace?'replaceState':'pushState'](next,'',cleanUrl())
  route=next
 }
 function closed(){
  if(restoring||route.kind==='tab')return
  const count=route.depth
  route=tabState(page,route.tab)
  if(count)history.go(-count)
  else history.replaceState(route,'',cleanUrl())
 }
 function restore(next){
  if(!studio.leave()){
   history.pushState(route,'',cleanUrl())
   return
  }
  restoring=true
  try{
   if(modal.open){stop();modal.close()}
   const changeTab=page!==next.page||next.tab!==route.tab
   route=next
   if(changeTab||page===3){
    if(next.page!==4)go(next.page)
    else sosyal.openTab(next.tab)
   }
   if(next.kind==='collection')collection(...next.args)
   if(next.kind==='festival')festival()
   if(next.kind==='series')series(...next.args)
   if(next.kind==='character')character(...next.args)
   if(next.kind==='film'&&byId(next.args[0]))film(...next.args)
  }finally{restoring=false}
 }
 function deepLink(){
  if(location.protocol==='file:')return
  const [kind,id]=location.hash.slice(1).split('/')
  if(kind==='creators'){
   const target=id==='deniz'?'deniz':'kesfet'
   route=tabState(4,target)
   history.replaceState(route,'',target==='deniz'?location.href:cleanUrl())
   if(page!==4||target==='deniz'&&!$('.den-profile'))sosyal.openTab(target)
   return
  }
  if(kind!=='film'&&kind!=='character'){
   history.replaceState(route,'',location.href)
   return
  }
  const item=kind==='film'?byId(id):cast.find(c=>c.key===id)
  if(!item){
   history.replaceState(route,'',cleanUrl())
   sheet('UP-HB TV',t('İçerik bulunamadı','Content not found'),action('guest',t('Ana sayfa','Home')))
   return
  }
  const next={...tabState(page,route.tab),kind,args:kind==='film'?[item.id,false,false,null]:[item.i]}
  history.replaceState(next,'',location.href)
  restore(next)
 }
 window.addEventListener('popstate',event=>{
  if(event.state?.tv===1)restore(event.state)
  else deepLink()
 })
 window.addEventListener('hashchange',()=>{if(!history.state?.tv)deepLink()})
 setTimeout(deepLink,0)
 return {visit,closed,filmActions,characterActions,accountBar,autoNext:()=>prefs.next,countdown,cancelNext,retry,settings,login,news,replay,blocked}
})()
