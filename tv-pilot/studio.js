const studio=(()=>{
 const key='studio-v1', fields=['title','author','url','genre','note']
 const genres=['Kısa film','Animasyon','Belgesel','Dizi bölümü','Deneysel']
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
  try{localStorage.removeItem('uphbtv-pilot-draft')}catch{}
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
  <p class=definition>Öğrencilerin kendi film kartlarını hazırladığı atölye. Seçkiye yalnızca yönetici onaylı filmler alınır.</p>
  <div class="startfilm"><div><h2>${list.length?'Yeni bir hikâye':'İlk filmin'}</h2>
  <p>Afişini seç, yönetmen notunu yaz ve film kartını önizle.</p>
  <button class="pill primary" id=newFilm>＋ Taslak oluştur</button></div>
  <img alt="" src="simgeler/kalp.svg"></div>
  <p class=local>Başvurular yakında açılacak. Taslağın bu cihazda kalır, yönetime gönderilmez.</p><div class=bar><h2>Taslaklarım</h2><small>${list.length} film</small></div>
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
  <form id=filmform novalidate>
  <div class=posterline><div id=poster></div><div><label class="pill" for=photo>Afiş seç</label>
  <input id=photo type=file accept="image/jpeg,image/png,image/webp"><small>JPG, PNG veya WebP</small>
  <button type=button id=removePoster>Afişi kaldır</button></div></div>
  <label>Film adı<input name=title maxlength=100 placeholder="Filminin adı"></label>
  <label>Yönetmen imzası<input name=author maxlength=70 placeholder="Adın veya rumuzun"></label>
  <label>Tür<select name=genre>${genres.map(g=>'<option>'+g+'</option>').join('')}</select></label>
  <label>YouTube bağlantısı<input name=url inputmode=url autocomplete=off spellcheck=false placeholder="https://youtu.be/…" aria-describedby=urlInfo></label>
  <small id=urlInfo aria-live=polite></small>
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
    const scale=Math.min(1,800/Math.max(image.width,image.height)),canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale))
    const context=canvas.getContext('2d')
    context.drawImage(image,0,0,canvas.width,canvas.height)
    d.poster=canvas.toDataURL('image/jpeg',.83);paint();changed()
   }catch{status.textContent='Afiş açılamadı. 20 MB altında JPG, PNG veya WebP seç.'}
   finally{URL.revokeObjectURL(src);session.busy=false}
  }
  $('#preview').onclick=()=>{
   for(const [name,msg] of [['title','Film adını yaz.'],['author','Yönetmen imzasını ekle.'],['url','Geçerli bir YouTube bağlantısı ekle.']]){
    if(name==='url'?!youtube(d.url):!d[name]?.trim()){
     if(session.dirty)commit()
     status.textContent=msg;el(name).focus();return
    }
   }
   if(!commit())return
   show(`<div class="filmPreview"><div class="eyebrow"><span class="up-word up-studios"><span class="up-prefix">UP-</span>Studios</span> · Taslak</div>
    <div class="posterView">${art(d)}</div><small>${esc(d.genre)}</small>
    <h2>${esc(d.title)}</h2><b>Yönetmen · ${esc(d.author)}</b><p>${esc(d.note||'')}</p>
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
  const list=drafts(),d=list[index]
  if(!d)return
  if(d.review)delete d.review
  else{
   if(!d.title?.trim()||!d.author?.trim()||!youtube(d.url)){alert('Film adı, yönetmen imzası ve geçerli bir YouTube bağlantısı ekle.');return}
   d.review='pending'
  }
  if(!store(list)){alert('Cihazda yer açılamadı.');return}
  if(page===3)home()
  else sosyal.refresh()
 }
 return {home,leave,drafts,art,review}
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
