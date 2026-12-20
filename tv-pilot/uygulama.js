const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),article=$('article'),names=Object.keys(catalog)
const groups=Object.values(catalog),films=groups.flatMap((g,n)=>g.map(x=>Object.assign(x,{n}))),byId=id=>films.find(x=>x.id===id)
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const img=x=>x.added?'https://i.ytimg.com/vi/'+x.id+'/hqdefault.jpg':'medya/'+x.id+'.jpg',clip=x=>'medya/'+x.id+'.mp4'
function read(k,d){try{return JSON.parse(localStorage.getItem('uphbtv-pilot-'+k))??d}catch{return d}}
function save(k,d){try{localStorage.setItem('uphbtv-pilot-'+k,JSON.stringify(d));return true}catch{return false}}
let saved=read('saved',[]),paused=matchMedia('(prefers-reduced-motion: reduce)').matches,page=0,index=0,timer,player,positions=read('positions',{}),ticker
let currentId,watched=read('watched',{}),lengths=read('lengths',{})
const stamp=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function meter(x){
 const t=positions[x.id],d=lengths[x.id]
 if(watched[x.id])return '<small class="stamp">✓ İzlendi</small>'
 if(!t)return ''
 return (d?'<progress value="'+t+'" max="'+d+'"></progress>':'')+'<small class="stamp">'+stamp(t)+' kaldığın yer</small>'
}
function remember(){
 if(!currentId||!player?.getCurrentTime)return
 const t=Math.floor(player.getCurrentTime()),d=Math.floor(player.getDuration())
 if(!Number.isFinite(t)||t<1||player.getPlayerState()===0)return
 delete positions[currentId];positions[currentId]=t
 if(d>0)lengths[currentId]=d
 delete watched[currentId]
 save('positions',positions);save('lengths',lengths);save('watched',watched)
}
function forget(){
 positions={};watched={};lengths={}
 for(const key of ['positions','watched','lengths'])save(key,{})
 modal.close();go(2)
}
const paths=['M3 10 12 3l9 7v11h-6v-7H9v7H3Z','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-3 5-5 3 3-5Z','M5 3h14v18l-7-5-7 5Z','M3 7h18v14H3ZM3 7V3h18v4M9 3 6 7m9-4-3 4m8-4-3 4M12 11v6m-3-3h6']
$('nav').innerHTML=['Ana sayfa','UP-Verse','Listem','UP-Studios'].map((l,i)=>`<button onclick="go(${i})"><svg viewBox="0 0 24 24"><path d="${paths[i]}"/></svg><span class="up-label">${l.replace('UP-','<span class="up-prefix">UP-</span>')}</span></button>`).join('')
const btn=(label,action,primary=false)=>`<button class="pill ${primary?'primary':''}" onclick="${action}">${label}</button>`
const poster=x=>'medya/seri/'+groups[x.n][0].id+'.jpg'
const genre=['Dikey dizi','Kadın filozoflar','Mitoloji','Tarih','Masal','Felsefe','Edebiyat','Belgesel','Anime','Sanat']
const fresh=x=>x.added&&Date.now()-x.added<30*86400000&&!watched[x.id]
const badge='<span class="newRelease">Yeni bölüm</span>'
const themeAudio=new Audio()
let audible=false,hoverDelay,activeCard,cardMovie
function audioLabel(){
 const b=$('.hero .sound')
 if(!b)return
 b.setAttribute('aria-pressed',String(audible))
 b.title=b.ariaLabel=audible?'Jenerik sesini kapat':'Jenerik sesini aç'
 b.querySelector('path:last-child').setAttribute('d',audible?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')
}
function syncHero(reset=false){
 const h=$('.hero'),v=h?.querySelector('video')
 const visible=h&&!document.hidden&&!modal.open&&!paused&&navigator.onLine&&h.getBoundingClientRect().bottom>Math.min(240,h.offsetHeight*.5)
 if(!visible||activeCard){themeAudio.pause();v?.pause();return}
 if(v?.paused)v.play().catch(()=>{})
 if(!audible){themeAudio.pause();return}
 const src='medya/jenerik/'+featured[index].n+'.m4a'
 if(reset||themeAudio.getAttribute('src')!==src)themeAudio.src=src
 if(themeAudio.paused&&!themeAudio.ended)themeAudio.play().catch(e=>{
  if(e.name!=='AbortError'){audible=false;audioLabel()}
 })
}
function toggleSound(){
 audible=!audible
 audioLabel()
 syncHero(audible&&themeAudio.ended)
}
function stopCard(){
 clearTimeout(hoverDelay)
 if(!activeCard)return
 activeCard.classList.remove('watching')
 cardMovie.pause()
 cardMovie.removeAttribute('src')
 cardMovie.load()
 cardMovie.remove()
 activeCard=cardMovie=null
 syncHero()
}
function startCard(c){
 if(!c.isConnected||paused||document.hidden||modal.open||!navigator.onLine)return
 stopCard()
 activeCard=c
 syncHero()
 const v=cardMovie=document.createElement('video')
 v.muted=v.loop=v.playsInline=true
 v.src=c.dataset.preview
 const fail=()=>{if(v===cardMovie)stopCard()}
 v.onerror=fail
 v.onplaying=()=>{if(v===cardMovie)c.classList.add('watching')}
 c.querySelector('.poster,.still').append(v)
 v.play().catch(fail)
}
function queueCard(e){
 const c=e.target.closest('[data-preview]')
 if(!c||c.contains(e.relatedTarget)||paused||navigator.connection?.saveData)return
 stopCard()
 hoverDelay=setTimeout(()=>startCard(c),350)
}
main.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')queueCard(e)})
let keyboardNav=false
document.addEventListener('keydown',e=>{keyboardNav=e.key==='Tab'},true)
document.addEventListener('pointerdown',()=>{keyboardNav=false},true)
main.addEventListener('focusin',e=>{if(keyboardNav&&e.target.matches(':focus-visible'))queueCard(e)})
for(const event of ['pointerout','focusout'])main.addEventListener(event,e=>{
 const c=e.target.closest('[data-preview]')
 if(c&&!c.contains(e.relatedTarget)&&e.pointerType!=='touch')stopCard()
})
main.addEventListener('click',e=>{
 const icon=e.target.closest('.sample')
 if(!icon)return
 e.stopPropagation()
 const c=icon.closest('[data-preview]')
 if(activeCard===c)stopCard()
 else startCard(c)
},true)
document.addEventListener('scroll',()=>{
 stopCard()
 syncHero()
 if(matchMedia('(hover:hover)').matches){
  const c=main.querySelector('[data-preview]:hover')
  if(c&&!navigator.connection?.saveData)hoverDelay=setTimeout(()=>{if(c.matches(':hover'))startCard(c)},350)
 }
},true)
for(const event of ['visibilitychange','offline','online','pagehide','pageshow'])window.addEventListener(event,()=>{
 stopCard()
 if(event==='pagehide')themeAudio.pause()
 else syncHero()
})
function sampleFor(x,series){
 if(x.clip)return clip(x)
 if(series)return groups[x.n].some(y=>y.clip)?clip(groups[x.n].find(y=>y.clip)):x.n===1?'medya/jenerik/1.mp4':''
 return ''
}
const card=(x,isSeries=false)=>{
 const src=sampleFor(x,isSeries)
 const data=src?'data-preview="'+src+'"':''
 const hint=src?'<span class="sample" title="Sessiz önizlemeyi aç veya kapat"></span>':''
 if(isSeries)return `<button ${data} class="card collection art-${x.n}" onclick="series(${x.n})">
 <span class="poster">${hint}<img class="scene" loading="lazy" src="${poster(x)}" alt="">
 <img class="seal" src="simgeler/marka.svg" alt="">
 <b>${esc(names[x.n])}</b></span>
 ${groups[x.n].some(fresh)?badge:''}<small>${genre[x.n]} · ${groups[x.n].length} video</small></button>`
 return `<button ${data} class="card episode" onclick="film('${x.id}')"><span class=still>${hint}<img loading=lazy src="${img(x)}" alt=""></span><b>${esc(x.title)}</b>${fresh(x)?badge:''}<small>${esc(names[x.n])}</small>${meter(x)}</button>`
}
const grid=(arr,s=false,cls='grid')=>`<div class="${cls}">${arr.map(x=>card(x,s)).join('')}</div>`
const covers=[1,3,4,0,2,5,6,7,8,9].map(n=>groups[n][0])
const featured=[...new Set([0,1,4,3,2,...groups.keys()])]
 .filter(n=>groups[n]?.length)
 .map(n=>n===3?groups[n].at(-1):groups[n][0])
function hero(i){
 stopCard();themeAudio.pause()
 index=(i+featured.length)%featured.length
 const x=featured[index],h=$('.hero')
 h.className="hero art-"+x.n
 h.innerHTML=`<img alt="" src="${poster(x)}">${x.clip&&navigator.onLine&&!paused&&!modal.open?'<video autoplay muted loop playsinline src="'+clip(x)+'"></video>':''}
 ${!paused&&navigator.onLine?'<button class="sound" onclick="toggleSound()"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path/></svg></button>':''}
 <div class=copy><div class=eyebrow><span class="originalsLogo" aria-hidden="true"></span><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span></div><div class="originalNote">Hilal Baktaş imzalı özgün film ve diziler</div><h1>${esc(names[x.n])}</h1><p>${esc(x.tag.split(' · ')[0])} &nbsp;·&nbsp; ${esc(x.title)}</p><div class=actions>${btn('▶ &nbsp; İzle',"film('"+x.id+"',true)",true)}${btn('Seriyi keşfet &nbsp; →','series('+x.n+')')}</div></div>
 <div class=dots data-count="${String(index+1).padStart(2,'0')} / ${featured.length}">${featured.map((a,j)=>`<button aria-label="${esc(names[a.n])}" class="${index===j?'active':''}" onclick="hero(${j})"><span></span></button>`).join('')}</div>`
 audioLabel();syncHero(true)
 let start
 h.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null
 h.ontouchend=e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=start.clientX-end.clientX,dy=start.clientY-end.clientY
  start=null
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))hero(index+Math.sign(dx))
 }
 clearInterval(timer)
 timer=setInterval(()=>{if(!paused&&!document.hidden&&!modal.open&&h.getBoundingClientRect().bottom>140&&!activeCard&&(!h.contains(document.activeElement)||document.activeElement.matches(".sound:not(:focus-visible)")))hero(index+1)},9000)
}
const moods=['Biraz huzur','Sanatı keşfedeyim','Geçmişe gideyim','Hayal kurayım','Yeni bir şey öğreneyim']
function suggest(i){const list=films.filter(x=>[[0,9],[1,7,9],[2,3],[4,6],[5,8]][i].includes(x.n)&&!x.extra);film(list[Math.floor(Math.random()*list.length)].id)}
function go(n){
 if(!studio.leave())return
 stopCard();themeAudio.pause();page=n;clearInterval(timer);scrollTo(0,0)
 document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',n===j))
 if(n===0){
 const latest=films.filter(x=>x.added).reverse().sort((a,b)=>b.added-a.added).slice(0,12)
 const recent=Object.keys(positions).reverse().map(byId).filter(Boolean)
 main.innerHTML=`<section class=hero></section>${recent.length?'<h2>İzlemeye devam et</h2>'+grid(recent,false,'rail'):''}<div class=bar><h2><span class="up-word up-verse"><span class="up-prefix">UP-</span>Verse</span></h2><button onclick="go(1)">Tümü &nbsp;↗</button></div><p class="definition">Her dizinin dünyasını keşfet, bölümleri sırayla izle.</p>${grid(covers,true,'rail')}${latest.length?'<h2>Yeni Eklenenler</h2>'+grid(latest,false,'rail'):''}<button class="studioLink" onclick="go(3)"><span><strong><span class="up-word up-studios"><span class="up-prefix">UP-</span>Studios</span></strong>Öğrenci filmleri için afiş ve film kartı atölyesi</span><span aria-hidden="true">↗</span></button><h2>Bu akşam <i>ne izlesem?</i></h2><div class=rail>${moods.map((m,i)=>'<button class=chip onclick="suggest('+i+')">'+m+'</button>').join('')}</div>${[1,9,6,0].map(n=>'<h2>'+esc(names[n])+'</h2>'+grid([...groups[n].filter(x=>!x.extra),...groups[n].filter(x=>x.extra)],false,'rail')).join('')}`
 hero(index)
 }else if(n===1){
 main.innerHTML='<div class=eyebrow>' + groups.length + ' koleksiyon · ' + films.length + ' video</div><h1><span class="up-word up-verse"><span class="up-prefix">UP-</span>Verse</span></h1><p class="definition">Tüm serilerin bir araya geldiği koleksiyon. Bir evren seç, bölümlerini sırayla izle.</p><input type=search placeholder="Film, karakter veya seri ara" aria-label="Katalogda ara"><section>'+grid(covers,true)+'</section>'
 $('input').oninput=e=>{const q=e.target.value.trim().toLocaleLowerCase('tr'),hits=films.filter(x=>[names[x.n],x.title,x.desc,x.tag].join(' ').toLocaleLowerCase('tr').includes(q));$('section').innerHTML=q?hits.length?grid(hits):'Film bulunamadı.':grid(covers,true)}
 }else if(n===2){
 main.innerHTML='<h1>Listem</h1>'+(saved.length?grid(saved.map(byId).filter(Boolean)):'<p>Bir film seçip “Listeme ekle”ye dokun.</p>'+btn('<span><span class="up-prefix">UP-</span>Verse’ü keşfet</span>','go(1)',true))
 const history=[...Object.keys(positions).reverse(),...Object.keys(watched).reverse()].map(byId).filter(Boolean)
 if(history.length){
 main.insertAdjacentHTML('beforeend','<div class=bar><h2>İzleme geçmişi</h2><button id="clear">Temizle</button></div>'+grid(history))
 $('#clear').onclick=()=>show('<h2>Geçmiş silinsin mi?</h2><p>Bu cihazdaki izleme konumları ve izlenen bölüm işaretleri silinecek. Listen korunacak.</p>'+btn('Geçmişi sil','forget()',true)+' '+btn('Vazgeç','modal.close()'))
 }
 }else{
 studio.home()
 }
}
function stop(){remember();currentId=null;clearInterval(ticker);if(player?.destroy)player.destroy();player=null}
function show(html){stopCard();themeAudio.pause();stop();article.innerHTML=html;modal.showModal();modal.scrollTop=0;$('.hero video')?.pause()}
function series(n){
 const row=x=>`<button class=row onclick="film('${x.id}')"><img src="${img(x)}" alt=""><span><small>${esc(x.tag)}</small><b>${esc(x.title)}</b>${fresh(x)?badge:''}${meter(x)}</span><em>▷</em></button>`
 const g=groups[n],extras=g.filter(x=>x.extra)
 const resume=Object.keys(positions).reverse().map(byId).find(x=>x&&x.n===n&&!x.extra)
 const first=g[0]
 const target=resume||g.find(x=>!x.extra&&!watched[x.id])||first
 const label=resume?'▶ Devam et · '+stamp(positions[target.id]):target===first?'▶ İlk videoyu izle':'▶ Sıradaki bölüm'
 show(`<div class="seriesTop art-${n}"><img class="scene" src="${poster(g[0])}" alt=""><img class="seal" src="simgeler/marka.svg" alt="UP-HB TV"></div><div class=eyebrow><span class="up-word up-verse"><span class="up-prefix">UP-</span>Verse</span> · ${g.length} video</div><h2>${esc(names[n])}</h2>${btn(label,"film('"+target.id+"',true)",true)}${g.filter(x=>!x.extra).map(row).join('')}${extras.length?'<h3>Ekstralar</h3>'+extras.map(row).join(''):''}`)
}
function toggle(id){saved=saved.includes(id)?saved.filter(v=>v!==id):[id,...saved];$('#fav').textContent=save('saved',saved)?saved.includes(id)?'✓ Listemde':'+ Listeme ekle':'Kayıt yapılamadı';if(page===2)go(2)}
function film(id,play=false){
 const x=byId(id),g=groups[x.n].filter(y=>y.extra===x.extra),next=g[g.indexOf(x)+1],url='https://www.youtube.com/watch?v='+id
 if(!navigator.onLine)play=false
 if(play&&location.protocol==='file:'){window.open(url,'_blank','noopener');play=false}
 show(`<div id=screen>${play?'<div id=yt>Oynatıcı yükleniyor…</div>':x.clip&&navigator.onLine?'<video class=cover controls muted playsinline '+(paused?'':'autoplay')+' src="'+clip(x)+'"></video><small>Önizleme</small>':'<img class=cover alt="" src="'+img(x)+'">'}</div><div id=alert role=status></div><p><button onclick="series(${x.n})">‹ &nbsp; ${esc(names[x.n])}</button></p><small>${esc(x.tag)}</small><h2>${esc(x.title)}</h2><div class=actions>${play?'<a target=_blank rel=noopener href="'+url+'">YouTube’da aç ↗</a>':btn(positions[id]?'▶ Devam et':'▶ Filmi izle',"film('"+id+"',true)",true)}<button class=pill id=fav onclick="toggle('${id}')">${saved.includes(id)?'✓ Listemde':'+ Listeme ekle'}</button></div><p><a href="https://www.youtube.com/@hilal_baktas" target="_blank" rel="noopener">YouTube · @hilal_baktas ↗</a></p><small>Oynatıcı açıldığında YouTube’a bağlanırsın. <a href="https://policies.google.com/privacy?hl=tr" target="_blank" rel="noopener">Gizlilik ↗</a></small><p>${esc(x.desc)}</p>${next?btn('Sıradaki &nbsp; → &nbsp; '+esc(next.title),"film('"+next.id+"',true)") :''}`)
 if(!navigator.onLine){$('#alert').textContent='İzlemek için internete bağlanıp filmi tekrar aç.';return}
 if(!play)return
 currentId=id
 const fail=()=>{if(currentId===id&&$('#alert'))$('#alert').textContent='Oynatıcı açılamadı. YouTube’da aç bağlantısını deneyebilirsin.'}
 const slot=$('#yt')
 function init(){
 if(!slot.isConnected)return
 player=new YT.Player(slot,{width:'100%',height:300,videoId:id,playerVars:{playsinline:1,autoplay:0,start:positions[id]||0},events:{
 onReady:e=>{
 if(currentId!==id||player!==e.target)return
 const frame=e.target.getIframe()
 if(x.n===0)frame.classList.add('tall')
 ticker=setInterval(()=>{if(player?.getPlayerState?.()===1)remember()},2500)
 },
 onError:fail,
 onStateChange:e=>{
 if(currentId!==id||player!==e.target)return
 if(e.data===2)remember()
 if(e.data===0){
 currentId=null;delete positions[id];save('positions',positions)
 watched[id]=true;save('watched',watched)
 if(next)film(next.id,false)
 else series(x.n)
 }
 }
 }})
 }
 if(window.YT?.Player)init()
 else{window.onYouTubeIframeAPIReady=init;if(!$('#api')){const s=document.createElement('script');s.id='api';s.onerror=()=>{s.remove();fail()};s.src='https://www.youtube.com/iframe_api';document.head.append(s)}}
}
$('.close').onclick=()=>modal.close()
modal.onclose=()=>{stop();if(page===0||page===2){const y=scrollY;go(page);scrollTo(0,y)}article.innerHTML='';syncHero()}
$('#search').onclick=()=>{go(1);if(page===1)$('input').focus()}
function motion(){stopCard();document.body.classList.toggle("motionOff",paused);const b=$('#pause');b.textContent=paused?'▷':'Ⅱ';b.ariaLabel=paused?'Hareketi başlat':'Hareketi durdur';dispatchEvent(new CustomEvent('sinema-hareket',{detail:paused}));if($('.hero'))hero(index)}
$('#pause').onclick=()=>{paused=!paused;motion()}
motion();go(0)
