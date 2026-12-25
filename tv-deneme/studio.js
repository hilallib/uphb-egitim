const studio=(()=>{
 const key='studio-v1', fields=['title','author','url','genre','note','duration','summary']
 const genres=['Kısa film','Animasyon','Belgesel','Dizi bölümü','Deneysel']
 const stages=[['visual','Görsel tasarım','Karakterler ve mekânlar'],['motion','Canlandırma','Hareket ve kamera'],['finish','Kurgu ve ses','Montaj, altyazı ve ses']]
 for(const [key] of stages)fields.push(key,key+'Note')
 function durationOK(d){return !d.duration||(/^\d{1,3}:[0-5]\d$/.test(d.duration)&&/[1-9]/.test(d.duration))}
 function info(d){
  const rows=stages.filter(([key])=>d[key]?.trim()||d[key+'Note']?.trim())
  return (d.summary?.trim()?'<p>'+esc(d.summary)+'</p>':'')+
   (rows.length?`<details class="bs-credits"><summary>Yapım künyesi</summary><ol>${rows.map(([key,title])=>`<li><small>${title}</small><strong>${esc(d[key]||'')}</strong><p>${esc(d[key+'Note']||'')}</p></li>`).join('')}</ol></details>`:'')+
   (d.note?.trim()?'<p><strong>Yönetmen notu</strong><br>'+esc(d.note)+'</p>':'')
 }
 function cropPoster(image,apply){
  show(`<section class="st-crop"><h2>Afişi kadrajla</h2><p>Görseli sürükle veya ok tuşlarını kullan.</p>
  <canvas width="600" height="800" tabindex="0" aria-label="Afiş kadrajı, yön tuşlarıyla kaydır"></canvas>
  <label>Yakınlaştır<input type="range" min="1" max="3" value="1" step=".01"></label>
  <div class="actions"><button class="pill" id="cropCancel">Vazgeç</button><button class="pill primary" id="cropSave">Afişi kullan</button></div></section>`)
  const canvas=$('.st-crop canvas'),ctx=canvas.getContext('2d'),zoom=$('.st-crop input')
  const scale=Math.max(600/image.naturalWidth,800/image.naturalHeight)
  let x=0,y=0,drag
  function draw(){
   const w=image.naturalWidth*scale*zoom.value,h=image.naturalHeight*scale*zoom.value
   x=Math.min((w-600)/2,Math.max((600-w)/2,x))
   y=Math.min((h-800)/2,Math.max((800-h)/2,y))
   ctx.fillStyle='#101324';ctx.fillRect(0,0,600,800)
   ctx.drawImage(image,300-w/2+x,400-h/2+y,w,h)
  }
  zoom.oninput=draw
  canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{
   if(drag?.pointerId!==e.pointerId)return
   const ratio=600/canvas.getBoundingClientRect().width
   x+=(e.clientX-drag.clientX)*ratio;y+=(e.clientY-drag.clientY)*ratio
   drag=e;draw()
  }
  canvas.onkeydown=e=>{
   const delta={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key]
   if(delta){e.preventDefault();x+=delta[0];y+=delta[1];draw()}
  }
  $('#cropCancel').onclick=()=>modal.close()
  $('#cropSave').onclick=()=>{apply(canvas.toDataURL('image/jpeg',.86));modal.close()}
  draw()
 }
 function reviewLabel(d){
  return ({pending:'İnceleniyor · Deneme',changes:'Düzeltme istendi · Deneme',approved:'Onaylandı · Deneme'})[d.review]||'Özel taslak'
 }
 let editor=null
 function youtube(value){
  try{
   const u=new URL(value.trim())
   if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)return ''
   let id
   if(u.hostname==='youtu.be')id=u.pathname.slice(1).replace(/\/$/,'')
   else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){
    id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})\/?$/)?.[1]
   }
   return /^[\w-]{11}$/.test(id||'')?id:''
  }catch{return ''}
 }
 function drafts(){
  const data=read(key,null)
  if(Array.isArray(data))return data
  const old=read('draft',null)
  return old?[{...old,id:'original',genre:genres[0]}]:[]
 }
 function store(list){
  if(!save(key,list))return false
  try{localStorage.removeItem('uphbtv-demo-deniz-draft')}catch{}
  return true
 }
 function leave(){
  if(!editor)return true
  if(editor.busy){editor.status.textContent='Afiş hazırlanıyor…';return false}
  if(editor.dirty&&!editor.commit())return false
  clearTimeout(editor.timer);editor=null;return true
 }
 function art(d){
  const id=youtube(d.url)
  const cover=/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(d.poster||'')?d.poster:
    id&&byId(id)?img(byId(id)):'simgeler/kalp.svg'
  return '<img alt="" class="'+(cover.startsWith('simgeler')?'blank':'')+'" src="'+cover+'">'
 }
 function home(){
  if(!leave())return
  const list=drafts()
  main.innerHTML=`<section class="studio"><div class=eyebrow>Öğrenci sineması</div>
  <h1><span class="up-word up-studios"><span class="up-prefix">UP-</span>Studios</span></h1>
  <p class=definition>Film kartını hazırla. Seçkide yalnızca onaylı filmler yer alır.</p>
  <div class="startfilm"><div><h2>${list.length?'Yeni bir hikâye':'İlk filmin'}</h2>
  <p>Afişini seç, yapım künyeni ekle ve film kartını önizle.</p>
  <button class="pill primary" id=newFilm>＋ Taslak oluştur</button></div>
  <img alt="" src="simgeler/kalp.svg"></div>
  <p class=local>Deneme alanı · Taslaklar ve başvurular yalnızca bu cihazda kalır.</p><div class=bar><h2>Taslaklarım</h2><small>${list.length} film</small></div>
  <div id=drafts></div>${submissionList(list)}${festivalInvite()}
  <p class=local>Tarayıcı verilerini silersen taslakların da silinir. Film kartını cihazına indirebilirsin.</p></section>`
  $('#newFilm').onclick=()=>edit()
  for(const d of list){
   const button=document.createElement('button')
   button.className='row project'
   button.innerHTML=art(d)+'<span><small>'+esc(d.genre)+'</small><b>'+esc(d.title?.trim()||'İsimsiz film')+'</b><small>'+esc(d.author||'İmza ekle')+'</small></span><em>›</em>'
   button.onclick=()=>edit(d);$('#drafts').append(button)
  }
  if(!list.length)$('#drafts').innerHTML='<p>Yeni filmini eklediğinde burada göreceksin.</p>'
  scrollTo(0,0)
 }
 function edit(initial){
  const d=initial?{...initial}:{id:crypto.randomUUID?.()||String(Date.now()),genre:genres[0]}
  main.innerHTML=`<section class="studio"><button class=back>‹ &nbsp; Taslaklarım</button>
  <h2>${initial?'Filmi düzenle':'Film ekle'}</h2>
  ${d.feedback?'<aside class="st-feedback"><strong>Örnek yönetici notu</strong><p>'+esc(d.feedback)+'</p></aside>':''}
  <form id=filmform novalidate>
  <fieldset><legend>01　Film kartı</legend>
  <div class=posterline><div id=poster></div><div><label class="pill" for=photo>Afiş seç</label>
  <input id=photo type=file accept="image/jpeg,image/png,image/webp"><small>JPG, PNG veya WebP · 20 MB</small>
  <button type=button id=removePoster>Afişi kaldır</button></div></div>
  <label>Film adı<input name=title maxlength=100 placeholder="Filminin adı"></label>
  <label>Yönetmen imzası<input name=author maxlength=70 placeholder="Adın veya rumuzun"></label>
  <div class="st-pair"><label>Tür<select name=genre>${genres.map(g=>'<option>'+g+'</option>').join('')}</select></label>
  <label>Süre <small>dk:sn</small><input name=duration maxlength=6 placeholder="03:25" aria-describedby="stTime"></label></div>
  <small id="stTime" role="alert"></small>
  <label>Kısa özet<textarea name=summary maxlength=400 rows=2 placeholder="Filminde ne oluyor?"></textarea></label>
  <label>YouTube bağlantısı<input name=url inputmode=url autocomplete=off spellcheck=false placeholder="https://youtu.be/…" aria-describedby=urlInfo></label>
  <small id=urlInfo aria-live=polite></small>
  </fieldset>
  <details class="st-tools"><summary>02　Yapım künyesi</summary>
  <p class="local">Kullandığın uygulamaları ve her aşamada ne yaptığını yaz. Boş bıraktığın adımlar görünmez.</p>
  ${stages.map(([key,title,hint])=>`<fieldset><legend>${title}</legend><label>Uygulama veya model<input name="${key}" maxlength="90" placeholder="Kullandığın araçlar"></label>
  <label>Nasıl kullandın?<textarea name="${key}Note" rows="2" maxlength="300" placeholder="${hint}"></textarea></label></fieldset>`).join('')}
  </details>
  <label>Yönetmen notu<textarea name=note rows=3 maxlength=700 placeholder="Bu filmi neden yaptın?"></textarea></label>
  <div class=actions><button class="pill primary" id=preview type=button>▷ Önizle</button>
  <button class=pill type=submit>Kaydet ve çık</button></div>
  <p role=status></p><button id=deleteDraft type=button>Taslağı sil</button>
  </form></section>`
  scrollTo(0,0)
  const form=$('#filmform'),el=k=>form.elements.namedItem(k),status=$('form [role=status]')
  for(const k of fields)el(k).value=d[k]||''
  const session=editor={status,dirty:false,busy:false,commit}
  function paint(){
   $('#poster').innerHTML=art(d)
   $('#removePoster').hidden=!d.poster
   const ok=youtube(d.url)
   $('#urlInfo').textContent=!d.url?'Video veya Shorts bağlantısı ekleyebilirsin.':ok?'✓ Bağlantı biçimi geçerli.':'YouTube video bağlantısını kontrol et.'
   el('url').setAttribute('aria-invalid',String(!!d.url&&!ok))
  }
  function checkTime(){
   const valid=durationOK(d)
   el('duration').setAttribute('aria-invalid',String(!valid))
   $('#stTime').textContent=valid?'':'Süreyi dakika ve saniye olarak yaz. Örneğin 03:25.'
   return valid
  }
  el('duration').onblur=checkTime
  function commit(){
   clearTimeout(session.timer)
   if(session.busy||session!==editor)return false
   const list=drafts().filter(v=>v.id!==d.id)
   if(!store([d,...list])){status.textContent='Taslak kaydedilemedi. Afişi küçült veya tarayıcıda yer aç.';return false}
   session.dirty=false;status.textContent='Bu cihazda kaydedildi.'
   return true
  }
  function changed(){
   delete d.review
   session.dirty=true;clearTimeout(session.timer)
   status.textContent='Kaydediliyor…';session.timer=setTimeout(commit,450)
  }
  form.oninput=e=>{
   if(!fields.includes(e.target.name))return
   d[e.target.name]=e.target.value
   if(e.target.name==='url')paint()
   if(e.target.name==='duration'&&el('duration').getAttribute('aria-invalid')==='true')checkTime()
   changed()
  }
  $('.back').onclick=home
  form.onsubmit=e=>{e.preventDefault();if(commit())home()}
  $('#removePoster').onclick=()=>{delete d.poster;paint();changed()}
  $('#photo').onchange=async e=>{
   const file=e.target.files[0];if(!file||session.busy)return
   e.target.value='';session.busy=true;status.textContent='Afiş hazırlanıyor…'
   const src=URL.createObjectURL(file)
   try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20000000)throw Error()
    const image=new Image();image.src=src;await image.decode()
    if(session!==editor)return
    cropPoster(image,poster=>{if(session===editor){d.poster=poster;paint();changed()}})
    status.textContent=''
   }catch{status.textContent='Afiş açılamadı. 20 MB altında JPG, PNG veya WebP seç.'}
   finally{URL.revokeObjectURL(src);session.busy=false;if(session.dirty)session.timer=setTimeout(commit,450)}
  }
  $('#preview').onclick=()=>{
   if(!checkTime()){el('duration').focus();return}
   for(const [name,msg] of [['title','Film adını yaz.'],['author','Yönetmen imzasını ekle.'],['url','Geçerli bir YouTube bağlantısı ekle.']]){
    if(name==='url'?!youtube(d.url):!d[name]?.trim()){
     if(session.dirty)commit()
     status.textContent=msg;el(name).focus();return
    }
   }
   if(!commit())return
   show(`<div class="filmPreview"><div class="eyebrow"><span class="up-word up-studios"><span class="up-prefix">UP-</span>Studios</span> · Taslak</div>
    <div class="posterView">${art(d)}</div><small>${esc(d.genre)}${d.duration?' · '+esc(d.duration):''}</small>
    <h2>${esc(d.title)}</h2><b>Yönetmen · ${esc(d.author)}</b>${info(d)}
    <div class=actions><button id=downloadCard class="pill primary">Kartı indir · 9∶16</button><a class=pill target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=${youtube(d.url)}">YouTube’da kontrol et ↗</a></div><small id=cardInfo role=status></small>
    <p class=local>Taslak bu tarayıcıda kayıtlı. İndirilen kartta yalnızca afiş, tür, film adı ve imzan yer alır.</p></div>`)
   $("#downloadCard").onclick=()=>downloadCard(d)
  }
  $('#deleteDraft').onclick=()=>{
   if(session.busy)return
   show('<h2>Taslak silinsin mi?</h2><p>Film kartı ve afiş bu cihazdan kaldırılacak. YouTube’daki videon etkilenmez.</p><div class=actions><button id=cancelDelete class=pill>Vazgeç</button><button id=confirmDelete class=pill>Sil</button></div>')
   $('#cancelDelete').onclick=()=>modal.close()
   $('#confirmDelete').onclick=()=>{
    modal.close()
    if(!store(drafts().filter(v=>v.id!==d.id))){status.textContent='Taslak silinemedi.';return}
    clearTimeout(session.timer);editor=null;home()
   }
  }
  paint()
 }
 window.addEventListener('pagehide',()=>{if(editor?.dirty)editor.commit()})
 function review(index){
  const d=drafts()[index]
  if(!d)return
  const valid=d.title?.trim()&&d.author?.trim()&&youtube(d.url)&&durationOK(d)
  function change(next,feedback=''){
   const list=drafts(),current=list.find(v=>v.id===d.id)
   if(!current||JSON.stringify(current)!==JSON.stringify(d)){
    $('#stError').textContent='Taslak değişti. Kapatıp yeniden aç.';return
   }
   if(next)current.review=next
   else delete current.review
   if(feedback)current.feedback=feedback
   else delete current.feedback
   if(!store(list)){$('#stError').textContent='Kayıt için cihazında yer aç.';return}
   modal.close()
   if(page===3)home()
   else sosyal.refresh()
  }
  show(`<section class="st-review"><div class="eyebrow">Yerel deneme</div>
   <h2>${esc(d.title||'İsimsiz film')}</h2>
   <p>Bu deneme yalnızca bu cihazda kalır. Film yönetime gönderilmez, onay denemesi filmi yayımlamaz.</p>
   <div class="st-status">${reviewLabel(d)}</div>
   ${d.feedback?'<p><strong>Örnek yönetici notu</strong><br>'+esc(d.feedback)+'</p>':''}
   ${!valid?'<p>Film adını, imzanı, süreyi ve YouTube bağlantısını kontrol et.</p>':
    !d.review?'<button class="pill primary" id="stSend">Başvuruyu canlandır</button>':
    d.review==='pending'?`<details class="st-sim"><summary>Yönetici yanıtını dene</summary>
     <label>Örnek geri bildirim<textarea maxlength="500" rows="3" placeholder="Hangi değişiklik gerekiyor?"></textarea></label>
     <button class="pill" id="stFix">Düzeltme iste</button><button class="pill" id="stApprove">Onayı dene</button></details>`:
    d.review==='approved'?'<p>Gerçek yayında bu aşamadan sonra film seçkiye alınabilir.</p>':''}
   ${!valid||d.review==='changes'?'<button class="pill primary" id="stEdit">Taslağı düzenle</button>':''}
   ${d.review?'<button class="pill" id="stReset">Denemeyi sıfırla</button>':''}
   <p id="stError" role="status"></p></section>`)
  if($('#stSend'))$('#stSend').onclick=()=>change('pending')
  if($('#stReset'))$('#stReset').onclick=()=>change(null)
  if($('#stEdit'))$('#stEdit').onclick=()=>{modal.close();if(page!==3)go(3);edit(d)}
  if($('#stApprove'))$('#stApprove').onclick=()=>change('approved')
  if($('#stFix'))$('#stFix').onclick=()=>{
   const note=$('.st-sim textarea')
   if(!note.value.trim()){$('#stError').textContent='Düzeltme için kısa bir not yaz.';note.focus();return}
   change('changes',note.value.trim())
  }
 }
 return {home,leave,drafts,art,review,reviewLabel,info}
})()

// Yerel kart çıktısı. Bağlantı, video kimliği ve yönetmen notu görsele eklenmez.
async function downloadCard(d){
 const control=$('#downloadCard'),message=$('#cardInfo')
 control.disabled=true
 try{
  const c=document.createElement('canvas')
  c.width=1080;c.height=1920
  const g=c.getContext('2d')
  const bg=g.createRadialGradient(740,680,40,540,800,1130)
  bg.addColorStop(0,'#563d77');bg.addColorStop(.72,'#19152e');bg.addColorStop(1,'#080812')
  g.fillStyle=bg;g.fillRect(0,0,1080,1920)
  for(let i=0;i<112;i++){
   const x=(i*397)%1080,y=(i*i*73+39)%1920
   g.fillStyle=['#ffffff88','#f3bcff88','#3df8ff66'][i%3]
   g.beginPath();g.arc(x,y,i%4===1?2:1,0,Math.PI*2);g.fill()
  }
  g.textAlign='center';g.fillStyle='#67bcff';g.font='750 42px Orbitron, system-ui'
  g.save()
  g.textAlign='left'
  const left=540-g.measureText('UP-Studios').width/2
  g.fillStyle='#1698fa';g.fillText('UP-',left,175)
  g.fillStyle='#67bcff';g.fillText('Studios',left+g.measureText('UP-').width,175);g.restore()
  g.strokeStyle='#d6baff77';g.lineWidth=2
  g.beginPath();g.moveTo(110,161);g.lineTo(355,161);g.moveTo(725,161);g.lineTo(970,161);g.stroke()
  const poster=$('.posterView img')
  if(!poster.classList.contains('blank')&&!poster.src.startsWith('file:')){
   await poster.decode()
   const ratio=Math.min(920/poster.naturalWidth,1040/poster.naturalHeight)
   const w=poster.naturalWidth*ratio,h=poster.naturalHeight*ratio
   g.save();g.shadowColor='#05041199';g.shadowBlur=64
   g.drawImage(poster,540-w/2,780-h/2,w,h);g.restore()
  }else{
   g.strokeStyle='#d6baffaa'
   for(let i=0;i<6;i++){g.beginPath();g.ellipse(540,760,405,220,i*.55,0,Math.PI*2);g.stroke()}
   g.fillStyle='#ffde19';g.beginPath();g.moveTo(475,654);g.lineTo(660,760);g.lineTo(475,866);g.fill()
  }
  g.fillStyle='#e6c8ff';g.font='bold 32px system-ui'
  g.fillText(d.genre.toLocaleUpperCase('tr'),540,1380)
  function textBlock(str,size,min,font,top,lines){
   let rows
   for(;size>=min;size-=2){
    g.font=size+'px '+font;rows=['']
    for(const word of str.trim().split(/\s+/)){
     let row=rows.at(-1)
     if(row&&g.measureText(row+' '+word).width>920){rows.push('');row=''}
     if(row)rows[rows.length-1]+=' '
     for(const ch of word){
      if(g.measureText(rows.at(-1)+ch).width>920)rows.push('')
      rows[rows.length-1]+=ch
     }
    }
    if(rows.length<=lines)break
   }
   rows.forEach((line,i)=>g.fillText(line,540,top+size*(1+i*1.14),920))
   return top+rows.length*size*1.14
  }
  g.fillStyle='white'
  const end=textBlock(d.title,90,26,'Georgia,serif',1405,3)
  g.fillStyle='#e9dff7'
  textBlock('Yönetmen · '+d.author,40,20,'system-ui',end+30,2)
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.94))
  if(!blob)throw Error()
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='UP-Studios-'+d.title.replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,48)+'.jpg'
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  message.textContent='Kart hazır. Bağlantı ve yönetmen notu görsele eklenmedi.'
 }catch{message.textContent='Kart hazırlanamadı. Afişi cihazdan tekrar seçip dene.'}
 finally{control.disabled=false}
}
