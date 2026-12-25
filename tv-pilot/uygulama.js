const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),article=$('article'),names=Object.keys(catalog)
const groups=Object.values(catalog),films=groups.flatMap((g,n)=>g.map(x=>Object.assign(x,{n}))),byId=id=>films.find(x=>x.id===libraryId(id))
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
// The public build prefixes leading underscores in filenames only.
const mediaPrefix='v'
const mediaName=x=>x.asset.startsWith('_')?mediaPrefix+x.asset:x.asset
const coverRoot='https://raw.githubusercontent.com/hilallib/uphbtv-pilot-egitim/tv-katalog/kapaklar/'
document.addEventListener('error',e=>{
 const el=e.target
 if(el instanceof HTMLImageElement&&el.src.startsWith(coverRoot))el.src='simgeler/marka.svg'
},true)
const img=x=>x.added&&!x.bundled?coverRoot+x.asset+'.jpg':'medya/'+mediaName(x)+'.jpg',clip=x=>'medya/'+mediaName(x)+'.mp4'
function read(k,d){try{return JSON.parse(localStorage.getItem('uphbtv-pilot-'+k))??d}catch{return d}}
function save(k,d){try{localStorage.setItem('uphbtv-pilot-'+k,JSON.stringify(d));return true}catch{return false}}
let saved=read('saved',[]),paused=matchMedia('(prefers-reduced-motion: reduce)').matches,page=0,index=0,timer,player,positions=read('positions',{}),ticker
let currentId,watched=read('watched',{}),lengths=read('lengths',{})
// Idempotent migration. Keep unavailable titles for later feed merges.
saved=[...new Set(saved.map(libraryId))]
save('saved',saved)
for(const [key,values] of Object.entries({positions,watched,lengths})){
 const entries=Object.entries(values)
 for(const [id] of entries)delete values[id]
 for(const [id,value] of entries)values[libraryId(id)]=value
 save(key,values)
}
const stamp=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function meter(x){
 const t=positions[x.id],d=lengths[x.id]
 if(watched[x.id])return '<small class="stamp">✓ İzlendi</small>'
 if(!t)return ''
 return (d?'<progress value="'+t+'" max="'+d+'"></progress>':'')+'<small class="stamp">'+stamp(t)+' kaldığın yer</small>'
}
function updateWatchClock(){
 const clock=$('.watch-playing~.watch-resume span')
 if(!clock||!currentId||!player?.getCurrentTime)return
 const t=Math.floor(player.getCurrentTime()),d=Math.floor(player.getDuration?.())
 if(!Number.isFinite(t)||t<0)return
 clock.textContent=stamp(t)+(Number.isFinite(d)&&d>0?' / '+stamp(d):'')
}
function remember(){
 if(!currentId||!player?.getCurrentTime||!player.getDuration||!player.getPlayerState)return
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
const poster=x=>'medya/seri/'+mediaName(groups[x.n][0])+'.jpg'
const genre=['Dikey dizi','Kadın filozoflar','Mitoloji','Tarih','Masal','Felsefe','Edebiyat','Belgesel','Anime','Sanat','Bilim tarihi']
const publishedRecently=x=>Number.isFinite(x.published)&&x.published<=Date.now()&&Date.now()-x.published<30*86400000
const newReleases=()=>films.filter(publishedRecently).sort((a,b)=>b.published-a.published).slice(0,12)
const fresh=x=>publishedRecently(x)&&!watched[x.id]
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
 const h=$('.hero'),v=h?.querySelector('.hero-media:not(.past) video')
 const visible=h&&!document.querySelector("#intro.fx-replay:not([hidden])")&&!document.hidden&&!modal.open&&!paused&&navigator.onLine&&h.getBoundingClientRect().bottom>Math.min(240,h.offsetHeight*.5)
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
 ${groups[x.n].map(seasonBadge).find(Boolean)||(groups[x.n].some(fresh)?badge:'')}<small>${genre[x.n]} · ${groups[x.n].length} video</small></button>`
 return `<button ${data} class="card episode" onclick="film('${x.id}')"><span class=still>${hint}<img loading=lazy src="${img(x)}" alt=""></span><b>${esc(x.title)}</b>${seasonBadge(x)||(fresh(x)?badge:'')}<small>${esc(names[x.n])}</small>${meter(x)}</button>`
}
const grid=(arr,s=false,cls='grid')=>`<div class="${cls}">${arr.map(x=>card(x,s)).join('')}</div>`
const covers=[10,1,3,4,0,2,5,6,7,8,9].map(n=>groups[n][0])
const featured=[...new Set([10,0,1,4,3,2,...groups.keys()])]
 .filter(n=>groups[n]?.length)
 .map(n=>n===3?groups[n].at(-1):groups[n][0])
// Keep the outgoing frame under the incoming one until the new media is ready.
function heroMedia(h,x){
 const moving=!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const previous=h.querySelector('.hero-media:not(.past)')
 previous?.querySelector('video')?.pause()
 previous?.classList.add('past')
 for(const el of [...h.children]){
  if(!moving||!el.matches('.hero-media')||el.classList.contains('waiting'))el.remove()
 }
 const layer=document.createElement('div')
 layer.className='hero-media art-'+x.n
 layer.setAttribute('aria-hidden','true')
 const blend=moving&&h.children.length>0
 if(blend)layer.classList.add('waiting')
 const cover=new Image()
 cover.alt=''
 const reveal=()=>{
  if(!layer.classList.contains('waiting'))return
  layer.classList.remove('waiting')
  const fade=layer.animate([{opacity:0},{opacity:1}],{duration:460,easing:'ease-in-out'})
  fade.onfinish=()=>{
   if(!layer.isConnected)return
   while(layer.previousElementSibling)layer.previousElementSibling.remove()
  }
 }
 cover.onload=cover.onerror=reveal
 cover.src=poster(x)
 layer.append(cover)
 if(x.clip&&navigator.onLine&&!paused&&!modal.open&&!navigator.connection?.saveData){
  const video=document.createElement('video')
  video.muted=video.autoplay=video.loop=video.playsInline=true
  video.onplaying=()=>{
   if(layer.classList.contains('past'))return
   video.classList.add('ready')
   reveal()
  }
  video.onerror=()=>video.remove()
  video.src=clip(x)
  layer.append(video)
 }
 h.append(layer)
}
function hero(i){
 stopCard();themeAudio.pause()
 index=(i+featured.length)%featured.length
 const x=featured[index],h=$('.hero')
 h.className="hero art-"+x.n
 h.setAttribute('aria-label','Öne çıkan diziler. Sol taraf önceki, sağ taraf sonraki dizi.')
 heroMedia(h,x)
 h.insertAdjacentHTML('beforeend',`
 ${!paused&&navigator.onLine?'<button class="sound" onclick="toggleSound()"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path/></svg></button>':''}
 <div class=copy><div class=eyebrow><span class="originalsLogo" aria-hidden="true"></span><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span></div><div class="originalNote">Hilal Baktaş imzalı özgün film ve diziler</div><h1>${esc(names[x.n])}</h1><p>${esc(x.tag.split(' · ')[0])} &nbsp;·&nbsp; ${esc(x.title)}</p><div class=actions>${btn(positions[x.id]?'▶ Devam et':'▶ &nbsp; İzle',"film('"+x.id+"',true)",true)}${btn('Seriyi keşfet &nbsp; →','series('+x.n+')')}</div></div>
 <div class=dots data-count="${String(index+1).padStart(2,'0')} / ${featured.length}">${featured.map((a,j)=>`<button aria-label="${esc(names[a.n])}" aria-current="${index===j}" class="${index===j?'active':''}" onclick="hero(${j})"><span></span></button>`).join('')}</div>`)
 audioLabel();syncHero(true)
 h.onclick=e=>{
  if(e.defaultPrevented||!h.contains(e.target)||e.target.closest('button,a,.dots'))return
  const rect=h.getBoundingClientRect()
  hero(index+(e.clientX<rect.left+rect.width/2?-1:1))
 }
 h.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  hero(index+(e.key==='ArrowLeft'?-1:1))
  h.querySelector('.dots .active').focus({preventScroll:true})
 }
 let start
 h.ontouchcancel=()=>{start=null}
 h.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null
 h.ontouchend=e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=start.clientX-end.clientX,dy=start.clientY-end.clientY
  start=null
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){
   if(e.cancelable)e.preventDefault()
   hero(index+Math.sign(dx))
  }
 }
 clearInterval(timer)
 timer=setInterval(()=>{if(!paused&&!document.hidden&&!modal.open&&h.getBoundingClientRect().bottom>140&&!activeCard&&(!h.contains(document.activeElement)||document.activeElement.matches(".sound:not(:focus-visible)")))hero(index+1)},9000)
}
const moods=['Biraz huzur','Sanatı keşfedeyim','Geçmişe gideyim','Hayal kurayım','Yeni bir şey öğreneyim','Biraz felsefe','Beni şaşırt']
let lastSuggestion
function suggest(i){
 const choices=[[0,9],[1,7,9],[2,3],[4,6],[5,8,10],[1,5],null][i]
 const pool=films.filter(x=>(!choices||choices.includes(x.n))&&!x.extra&&x.id!==lastSuggestion)
 const unseen=pool.filter(x=>!watched[x.id]),list=unseen.length?unseen:pool
 if(list.length){lastSuggestion=list[Math.floor(Math.random()*list.length)].id;film(lastSuggestion)}
}
function go(n){
 if(!studio.leave())return
 if(!modal.open)window.tvTools?.visit(n)
 stopCard();themeAudio.pause();page=n;clearInterval(timer);scrollTo(0,0)
 document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',n===j))
 if(n===0){
 const latest=newReleases()
 const recent=Object.keys(positions).reverse().map(byId).filter(Boolean)
 main.innerHTML=`<section class=hero></section>${recent.length?'<h2>İzlemeye devam et</h2>'+grid(recent,false,'rail'):''}<div class=bar><h2><span class="up-word up-verse"><span class="up-prefix">UP-</span>Verse</span></h2><button onclick="go(1)">Tümü &nbsp;↗</button></div><p class="definition">Her dizinin dünyasını keşfet, bölümleri sırayla izle.</p>${grid(covers,true,'rail')}${collectionShelf()}${weeklyShelf()}${latest.length?'<h2>Yeni Eklenenler</h2>'+grid(latest,false,'rail'):''}${festivalInvite()}${castRail(cast)}${backstageShelf()}<button class="studioLink"  onclick="go(3)"><span><strong><span class="up-word up-studios"><span class="up-prefix">UP-</span>Studios</span></strong>Öğrenci filmleri için afiş ve film kartı atölyesi</span><span aria-hidden="true">↗</span></button><h2>${upLabel('Keşfet','#a5efbb')}</h2><p>Bu akşam ne izlesem?</p><div class=rail>${moods.map((m,i)=>'<button class=chip onclick="suggest('+i+')">'+m+'</button>').join('')}</div>${[10,1,9,6,0].map(n=>'<h2>'+esc(names[n])+'</h2>'+grid([...groups[n].filter(x=>!x.extra),...groups[n].filter(x=>x.extra)],false,'rail')).join('')}`
 hero(index)
 }else if(n===1){
 main.innerHTML='<div class=eyebrow>' + groups.length + ' seri · ' + films.length + ' video</div><h1><span class="up-word up-verse"><span class="up-prefix">UP-</span>Verse</span></h1><p class="definition">Karakterlerin yer aldığı dizileri keşfet.</p><input type=search enterkeyhint="search" placeholder="Dizi, karakter veya bölüm ara" aria-label="Katalogda ara"><section id="verse-results"></section>'
 $('input').oninput=e=>searchVerse(e.target.value)
 searchVerse('')
 }else if(n===2){
 main.innerHTML='<h1>Listem</h1>'+(saved.length?grid(saved.map(byId).filter(Boolean)):'<p>Film kartında “Listeme ekle”ye dokun.</p>'+btn('Dizileri keşfet','go(1)'))
 main.insertAdjacentHTML('beforeend',castRail(stars.map(k=>cast.find(c=>c.key===k)).filter(Boolean),'Favori karakterler'))
 const shelf=historyShelf()
 if(shelf){
 main.insertAdjacentHTML('beforeend',shelf)
 $('#clear').onclick=()=>show('<h2>Geçmiş silinsin mi?</h2><p>Bu cihazdaki izleme konumları ve izlenen bölüm işaretleri silinecek. Listen korunacak.</p>'+btn('Geçmişi sil','forget()',true)+' '+btn('Vazgeç','modal.close()'))
 }
 }else{
 studio.home()
 }
}
let activeSlot=null,loadTimer,clockTimer
function stop(){clearInterval(clockTimer);clearTimeout(loadTimer);activeSlot=null;window.tvTools?.cancelNext();remember();currentId=null;clearInterval(ticker);if(player?.destroy)player.destroy();player=null}
function show(html){stopCard();themeAudio.pause();stop();article.innerHTML=html;modal.showModal();modal.scrollTop=0;$('.hero-media:not(.past) video')?.pause()}
const worlds=[
 ['#ffde65','Bodrum · Dikey dizi','Saat 04.07. Bodrum’da bir avluda, müzik kutusu valsin son notasından hemen önce susar. Hilde, eksik notanın peşine düşer.','Hilde'],
 ['#efb4ff','Kadın filozoflar','Hypatia’dan Sor Juana’ya, kadın filozoflar kendi çağlarının sorularıyla karşımıza çıkıyor. Bir düşünceyi savunmanın bedeli neydi?','Konuklar'],
 ['#91dfff','Yaratılış öyküleri','Yunan mitlerinde önce Khaos vardı. Kuzeyde ise iki dünya arasında uçsuz bucaksız bir boşluk. Aynı sorunun peşinde iki anlatıya yolculuk.','Kökenler',[['Yunan anlatısı',0],['İskandinav anlatısı',1]]],
 ['#ffbe82','Tarihe tanıklık','Paris’te ışıklar sönüyor. Perdedeki işçiler birden yürümeye başlıyor. Tarihin yön değiştirdiği anlara, kalabalığın içinden bak.','Sinema',[['Paris’te ilk gösterim',0],['Pera’da sinema',10]]],
 ['#ffb9b0','İstanbul masalları','Pera’ya kar yağarken küçük bir kız kibrit yakıyor. Bildiğin masallar İstanbul’un sokaklarında yeniden başlıyor.','İstanbul',[['Karlı bir akşam',0],['Boğaz’da bir kule',4]]],
 ['#94eadc','Çocuklar için felsefe','Sofi elinde feneriyle Antik Milet’e varıyor. Thales’ten Platon’a, sorduğu her soru yeni bir yol aydınlatıyor.','Sofi'],
 ['#ffbf88','Evden hikâyeler','Karakterlerimin hikâyeleri üzerinde çalışırken bir bakıyorum, bilgisayardan çıkıp evime gelmişler. Biri kahvemi içiyor, diğeri eski dosyalarını arıyor. Bu evde hikâyeyi kim yazıyor?','Konuklar'],
 ['#ffb6e4','Müzik ve felsefe','Bir kuş kemiğinden çıkan sesle bir demircinin çekici arasında nasıl bir bağ var? Sesin müziğe dönüştüğü anların izini sür.','Dinleme',[['İlk çalgının peşinde',1],['Ritmin matematiği',2],['Müziğin felsefesi',0]]],
 ['#adcbff','Kodlama · Anime','Bir kermes, bir ramen standı ve tarif bekleyen Robot Şef. Hypatia’nın mutfakta başlayan işi algoritmalardan Python’a uzanıyor.','Hypatia'],
 ['#aee6b9','Sanat tarihi','Mona Lisa’nın bakışını takip et, sonra Yıldızlı Gece’nin göğüne çık. Her tablonun çerçevesi başka bir sahneye açılıyor.','Konuklar'],
 ['#83dbff','Bilim tarihi','11 yaşındaki Uzay, bilim tarihini değiştiren anlara tanıklık ediyor. İlk durağı Galileo’nun teleskobu. İngilizce seslendirme, Türkçe altyazı.','Gözlem defteri',[['Ay’ın yüzeyinde hangi ayrıntıları görebiliyorsun?',0]]]
]
const visitors=[
 ['Hilde',[0],1],['Hypatia',[1,8],0],['Sofi',[5],0],['İnci Küpeli Kız',[9],2],['Sor Juana',[1],13],['Uzay',[10],0]
]
const visitorFor=x=>visitors.find(([name])=>x.n===6&&x.tag.split(' · ').includes('Konuk: '+name))
const visits=n=>groups[6].filter(x=>visitorFor(x)?.[1].includes(n))
const seriesLink=n=>`<button class="world-link" onclick="series(${n})">${esc(names[n])} <span>↗</span></button>`
const cast=[
 ['hilde','#ffe083','Eksik notanın peşinde','Hilde, Bodrum’da bir müzik kutusunun sırrını arıyor. Yazarın evindeyse çok daha acil bir işi var. Yarım kalmış hikâyesini çöp sepetinden kurtarmalı.'],
 ['hypatia','#ff9cd4','Sayıların dili','FelseFemina’da İskenderiyeli düşünürle tanış. Sıfırdan Bire’de aynı adı taşıyan genç Hypatia, Robot Şef’e ramen yapmayı öğretiyor. Yazarın Masası’nda ise montajın yetişme ihtimalini hesaplıyor.'],
 ['sofi','#6deee1','Fenerli gezgin','Sofi fenerini alıp Thales, Platon ve Aristoteles’in izini sürüyor. Yazarın evine geldiğinde de soruları bitmiyor. Kahve neden bu kadar yavaş?'],
 ['inci','#a8cfff','Tek bir bakış','Tabloların İçine’de omzunun üzerinden bize bakıyor. Yazarın evinde ise kusursuz bir kapak fotoğrafı için tek bir pozun yettiğini gösteriyor.'],
 ['juana','#e0b4ff','Mutfağı okuyan şair','Sor Juana Inés de la Cruz’un kitaplarla kurduğu bağ FelseFemina’dan yazarın mutfağına uzanıyor. Karnıyarık hazırlığı, öğrenmenin yolları üzerine bir sohbete dönüşüyor.'],
 ['uzay','#86deff','Gökyüzünün izinde','Uzay 11 yaşında. Bir gece Galileo’nun yanına gidip teleskoptan Ay’a bakıyor. Gördüğü gölgeler ona yepyeni bir soru sorduruyor. Ay’ın yüzeyi gerçekten dümdüz mü?']
].map(([key,color,tag,bio],i)=>({key,color,tag,bio,i,name:visitors[i][0],home:visitors[i][1],src:'medya/portre/'+key}))
let stars=read('favorite-characters',[])
const inCast=(c,x)=>visitorFor(x)===visitors[c.i]||c.home.includes(x.n)&&
 (x.n===1||x.n===9?x.title.startsWith(c.name):x.n===10||!x.added||x.title.includes(c.name))
const roles=c=>[...c.home,6].flatMap(n=>groups[n].filter(x=>inCast(c,x)))
function starButton(c){
 return `<button class="cast-heart" data-star="${c.key}" aria-label="${c.name} favorisi" aria-pressed="${stars.includes(c.key)}" onclick="toggleStar(${c.i})"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 6 6-1 12 6c6-7 14 0 9 6Z"/></svg></button>`
}
function toggleStar(i){
 const {key}=cast[i],next=stars.includes(key)?stars.filter(k=>k!==key):[key,...stars]
 if(!save('favorite-characters',next)){alert('Favori bu cihaza kaydedilemedi.');return}
 stars=next
 document.querySelectorAll('[data-star="'+key+'"]').forEach(b=>b.setAttribute('aria-pressed',String(stars.includes(key))))
 if(page===2&&!modal.open)go(2)
}
function castRail(items,title=upLabel('Karakterler','#86deff')){
 if(!items.length)return ''
 return `<div class="cast-head"><h2>${title}</h2><small>${items.length}</small></div><div class="rail cast-rail">${items.map(c=>`
 <div class="cast-tile" style="--tone:${c.color}">
 <button class="card cast-open" data-preview="${c.src}.mp4" onclick="character(${c.i})">
 <span class="poster"><img class="scene" src="${c.src}.jpg" alt=""><span class="sample" title="Sessiz önizleme"></span>
 <span class="cast-name">${c.name}</span></span>
 <small>${new Set(roles(c).map(x=>x.n)).size} dizi · ${roles(c).length} video</small></button>${starButton(c)}</div>`).join('')}</div>`
}
function character(i){
 window.tvTools?.visit(page,'character',[i])
 const c=cast[i]
 const parts=[...c.home,6].map(n=>{
  const items=groups[n].filter(x=>inCast(c,x))
  if(!items.length)return ''
  return `<div class="cast-part">${seriesLink(n)}${items.map(x=>`<button class="row" onclick="film('${x.id}',false,false,${i})"><img src="${img(x)}" alt=""><span><small>${esc(x.tag)}</small><b>${esc(x.title)}</b>${meter(x)}</span><em>▷</em></button>`).join('')}</div>`
 }).join('')
 show(`<div class="cast-profile" style="--gold:${c.color}">
 <div class="cast-cover"><img src="${c.src}.jpg" alt="">
 ${paused||!navigator.onLine||navigator.connection?.saveData?'':'<video muted autoplay loop playsinline src="'+c.src+'.mp4"></video>'}
 <div class="cast-title"><div class="eyebrow"><span class="up-word up-verse"><span class="up-prefix">UP-</span>Verse</span></div><h2>${c.name}</h2><strong>${c.tag}</strong></div>${starButton(c)}</div>
 <p>${c.bio}</p><div class="cast-head"><h3>Yer aldığı yapımlar</h3><small>${roles(c).length} video</small></div>${parts}
 <h3>Diğer karakterler</h3><div class="cast-friends">${cast.filter(o=>o!==c).map(o=>`<button onclick="character(${o.i})"><img src="${o.src}.jpg" alt="">${o.name}</button>`).join('')}</div></div>`)
 window.tvTools?.characterActions(c)
 const v=$('.cast-cover video')
 if(v){v.onplaying=()=>v.classList.add('playing');v.onerror=()=>v.remove()}
}
function searchVerse(value){
 stopCard()
 const fold=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const q=fold(value.trim())
 const words=q.split(/\s+/)
 const matches=text=>{const key=fold(text);return words.every(word=>key.includes(word))}
 const people=cast.filter(c=>matches(c.name))
 const seriesHits=q?covers.filter(x=>matches(names[x.n])):[]
 const results=q?films.filter(x=>matches([names[x.n],x.title,x.desc,x.tag].join(' '))||people.some(c=>inCast(c,x))):covers
 const root=$('#verse-results')
 if(q&&!people.length&&!results.length&&!seriesHits.length){
  root.innerHTML='<div class="verse-empty"><p role="status">Eşleşme yok. Daha kısa bir ad dene.</p><button class="pill">Aramayı temizle</button></div>'
  root.querySelector('button').onclick=()=>{
   const field=$('main input[type=search]')
   field.value=''
   searchVerse('')
   field.focus()
  }
  return
 }
 root.innerHTML=castRail(people)+(q?'':collectionShelf()+festivalInvite())+
  (seriesHits.length?'<h2>Diziler</h2>'+grid(seriesHits,true,'rail'):'')+
  (results.length?'<h2>'+(q?'Yapımlar':'Diziler')+'</h2>'+grid(results,!q):'')

}
// Production excerpts linked by permanent episode ID.
const backstage=[
 ['up-77438a3395124412a168032438c1d045','Ekrandan salona','Kurgu',5,[
  [4,'Çerçeveden ilk adım','Gözünü dizüstü bilgisayardan ayırma. Kamera sabit dururken İnci Küpeli Kız tablonun sınırını aşıyor.'],
  [5,'Bir anda oda boyunda','Arkadaki kitaplığı ölçü olarak kullan. Kız büyürken raflar aynı yerde kalıyor. Kurguda bu iki geçiş planı 1,3 kat hızlandırıldı.'],
  [6,'İlk poz','Yeni açıya geçerken ilk 0,8 saniyelik bekleme kesildi. Şimdi Hilal’in bakışının bizi nasıl konuğa yönelttiğine dikkat et.']
 ]],
 ['up-1cc4fbd836174167804e997fa732aa1d','Çizimden çamlığa','Storyboard',2,[
  [1,'Önce bütün sayfa','Solda Hilde’nin farklı açılardan çizimleri, sağda sahnelerin sırası var. Sonraki iki planda feneri ve kirpiyi takip et.'],
  [2,'Kirpiye yol ver','Hilde kadrajın ortasında bekliyor. Kirpi soldan sağa yürürken kamera onu izlemiyor. Bu küçük duraklama sahnenin ritmini değiştiriyor.'],
  [3,'Feneri yana kaydır','Hilde diz çökünce biz de taşların hizasına yaklaşıyoruz. Işık taşların üzerinden geçerken gölgelerin nasıl uzadığını izle.']
 ]],
 ['up-6abd70727ee54e6085fbef996004a552','Fenerin açtığı yol','Geçiş',14,[
  [13,'Suyun başında','Sofi’nin bakışıyla musluktan akan su arasında gidip gel. Loş odada ilk ışık kaynağı fener.'],
  [14,'Işığın izini sür','Fenerin sıcak tonu bir sarmala dönüşüp bütün kadrajı kaplıyor. Mekân değişmeden hemen önce bakışımız ışığa kilitleniyor.'],
  [15,'Milet’te gün doğumu','Aynı sıcak ton bu kez denizdeki güneş yansımasında. Sofi’nin elindeki fener iki dünyayı birbirine bağlıyor.']
 ]],
 ['up-f9fb9c010710469fa3e4c30dfefd6182','Işığın anlattığı hayat','Işık',8,[
  [7,'Pencereden sayfaya','Kütüphanedeki gün ışığı kitabın açık sayfalarına düşüyor. Juana’nın bakışını takip ettiğinde önce hangi ayrıntıyı görüyorsun?'],
  [8,'Okurken, yazarken','Geniş ve aydınlık kitaplık yerini karanlık bir masaya bırakıyor. Mumun ışığı yüzü ve yazan eli aynı karede tutuyor.'],
  [9,'Mutfakta başka bir ışık','Alev bu kez ocağın içinde. Kadrajın önündeki bakır kapla arkadaki tabloyu birlikte görmek için sahneyi durdur.']
 ]],
 ['up-bc15689a736747bd907bd1060a900d6e','Aynı meydan, iki zaman','Kadraj',11,[
  [10,'Bugünden başla','Anlatıcı kamerayı kol mesafesinde tutuyor. Arkasındaki yeşil ağaçları ve yüzünün kadrajdaki yerini aklında tut.'],
  [11,'Kışa kes','Bir önceki planla karşılaştır. Yüz hâlâ yakın, ama giysiler ve arka plan değişti. Karla kaplı meydan bizi 1849’a taşıyor.'],
  [12,'Kalabalığın arasına gir','Boş alanın yerini omuzlar ve yüzler alıyor. Anlatıcıya olan mesafemiz pek değişmese de meydanın içinde sıkıştığımızı hissediyoruz.']
 ]],
 ['up-b2ec5d32c4ca46f8994e4b47386b09b8','Uzay’ın gözünden Ay','Bakış açısı',17,[
  [16,'Önce çatıyı tanı','Uzay önde, Galileo teleskobun yanında. Borunun çizgisini gökyüzüne doğru takip et. Bir sonraki planda nereye bakacağını şimdiden biliyorsun.'],
  [17,'Merceğin arkasına geç','Kadrajın kenarları kararıyor. Ay’ın aydınlık yüzüyle gölgenin buluştuğu yerdeki pürüzlere bak. Artık teleskobun başında sen varsın.'],
  [18,'Yeniden göz göze','Uzay’ın yüzü bu kez kadrajı dolduruyor. Ay’dan hemen sonra gelen bu ifadeyi nasıl okuyorsun?']
 ]],
 ['up-f8eda90b341e4147a343232ae9f78240','Bir pencerede dört mevsim','Zaman',20,[
  [19,'Pozu bulmak','Lisa dönerken ellerine bak. Sandalyenin kolu ve üst üste gelen eller portredeki tanıdık duruşu nasıl kuruyor?'],
  [20,'Pencereyi izle','Leonardo’nun tuvali aynı yerde kalıyor. Şimdi gözünü pencereye çevir. Dışarıdaki kar ve yeşeren dallar, atölyede geçen ayları birkaç saniyeye sığdırıyor.'],
  [21,'Atölyeden yola','Önce ahşap sandığı kapatan eli, sonra uzaklaşan arabayı görüyoruz. Bir ayrıntıdan geniş plana geçince tablonun yolculuğu başlıyor.']
 ]],
 ['up-b208955cbbe344599f2df95241002fcc','Bakışın izinde','Alan derinliği',22,[
  [22,'Önce anlatıcı','Hilal’in yüzü net, arkadaki demirciler bulanık. Ocağın alevi belirince gözün bir an için nereye kayıyor?'],
  [23,'Kadrajı ikiye böl','Hilal solda, Pisagor sağda. Asılı ağırlıkları ve onlara uzanan eli takip et. İki kişinin aynı karede olması anlatımla deneyi yan yana getiriyor.'],
  [24,'Sıra telde','Yüzler geride kalıyor. Ön plandaki parmakla telin altındaki küçük köprüye bak. Deneyin hangi ayrıntısını görmen gerektiğini bu kez netlik belirliyor.']
 ]]
].map(([id,title,craft,cover,steps],i)=>({x:byId(id),title,craft,cover,steps,i}))
// Monday 00:00 in Türkiye. Keep this rotation independent of YouTube feed order.
const spotlightWeeks=[
 ['77438a3395124412a168032438c1d045','inci',0,'Bir kitap kapağı için 47 deneme. Sonra İnci Küpeli Kız ekrandan çıkıyor.'],
 ['1cc4fbd836174167804e997fa732aa1d','hilde',1,'Gün ağarırken Hilde, müzik kutusunun altındaki koordinatı izliyor.'],
 ['6abd70727ee54e6085fbef996004a552','sofi',2,'Sofi’nin mutfakta sorduğu bir soru onu Thales’in yanına götürüyor.'],
 ['f9fb9c010710469fa3e4c30dfefd6182','juana',3,'Bir kütüphane, bir mutfak ve öğrenmekten vazgeçmeyen bir şair.'],
 ['eba9caedb418412894fdf0a6565adf1e','hypatia',4,'Montajın yetişme ihtimali yüzde on iki. Peki kahveyi kim içti?'],
 ['bc686697a06c4a87829374c386f239e7','hilde',1,'Bodrum’da saat 04.07. Bir müzik kutusu valsin son notasından önce susuyor.'],
 ['d474c0d1c9814ce79bbd49a232af2d3b','inci',0,'Yazarın evine konuk olmadan önce, İnci Küpeli Kız’la kendi tablosunda tanış.'],
 ['84b33b2409f64f51a099fced5450b8af','sofi',2,'Derse beş dakika var. Sofi’nin ise kahveden pijamaya kadar her şey hakkında bir sorusu var.'],
 ['65356b515bf74679b3d967dc694ae31c','hypatia',4,'Hypatia’nın ilk işi Robot Şef’e ramen yapmayı öğretmek. Tarifin hangi adımı eksik?'],
 ['cefbedf734234587b8ff32f1824d7b96','juana',3,'Hilal patlıcanla uğraşırken Sor Juana mutfağı bir dersliğe çeviriyor.']
]
const editorIds=['0e90dc92e9914ec8bc201afd7b9ae856','218797781bc445f1ab4f253430b1f8f0','4ac52bb7d0674c679d6a376b66f6725d','8c9d7a4be9be4f6a9f0ec430c3acbe2d']
function spotlightWeek(now=Date.now()){
 const count=spotlightWeeks.length
 return ((Math.floor((now-Date.UTC(2026,11,20,21))/604800000)%count)+count)%count
}
function weeklyShelf(week=spotlightWeek()){
 const [id,key,scene,summary]=spotlightWeeks[week]
 const movie=byId('up-'+id),person=cast.find(c=>c.key===key),story=backstage[scene]
 if(!movie||!person||!story?.x)return ''
 const picks=editorIds.map(id=>byId('up-'+id)).filter(Boolean)
 return `<section class="spot" data-week="${week}">
 <div class="spot-head"><h2 class="up-word up-spotlight"><span class="up-prefix">UP-</span>Spotlight</h2><small>Bu hafta</small></div>
 <div class="spot-feature">
 <img src="${person.src}.jpg" alt="" loading="lazy">
 <div><small>Haftanın filmi</small><h3>${esc(movie.title)}</h3>
 <b>${esc(names[movie.n])}</b><p>${summary}</p>
 <button onclick="film('${movie.id}',true)">▶　${positions[movie.id]?'Devam et':'İzle'}</button>
 <button class="spot-more" onclick="film('${movie.id}')">Detaylar</button></div></div>
 <div class="spot-pair">
 <button onclick="character(${person.i})"><img src="${person.src}.jpg" alt="" loading="lazy"><span><small>Haftanın karakteri</small><b>${person.name}</b></span><i>↗</i></button>
 <button onclick="behind(${story.i})"><img src="medya/sahne/${story.cover}.jpg" alt="" loading="lazy"><span><small>Kamera arkası · ${esc(names[story.x.n])}</small><b>${story.title}</b></span><i>↗</i></button>
 </div>
 <details><summary>Editörün seçkisi <span>${picks.length} film</span></summary><div class="spot-picks">${picks.map(x=>`<button onclick="film('${x.id}')"><img loading="lazy" src="${poster(x)}" alt=""><span><small>${esc(names[x.n])}</small><b>${esc(x.title)}</b></span><i>▷</i></button>`).join('')}</div></details>
 </section>`
}
function updateSpotlight(){
 const spot=$('.spot')
 if(!document.hidden&&!modal.open&&spot&&Number(spot.dataset.week)!==spotlightWeek())spot.outerHTML=weeklyShelf()
}
document.addEventListener('visibilitychange',updateSpotlight)
setInterval(updateSpotlight,60000)
const backBrand='<span class="up-word up-backstage"><span class="up-prefix">UP-</span>Backstage</span>'
// Episode-level production notes, keyed independently of carousel order.
const productionNotes={
 'up-77438a3395124412a168032438c1d045':[
  ['Hareket','Seedance','İnci Küpeli Kız’ın ekrandan salona geçtiği planlar canlandırıldı.'],
  ['Ses','ElevenLabs','Hilal’in sesi, konuşma anlarına göre görüntüyle eşleştirildi.'],
  ['Kurgu','FFmpeg','Geçiş planları hızlandırıldı. Poz anları için deklanşör sesi üretildi.']],
 'up-1cc4fbd836174167804e997fa732aa1d':[
  ['Çizim','Storyboard','Hilde’nin farklı açıları ve sahnelerin sırası aynı sayfada toplandı.'],
  ['Hareket','Google Flow','Sahne çizimleri ayrı ayrı canlandırıldı.'],
  ['Kurgu','Python ve FFmpeg','Klipler dikey kurguda birleştirildi. Anlatıcı altyazıları ve kapanış eklendi.']],
 'up-6abd70727ee54e6085fbef996004a552':[
  ['Planlama','Storyboard','Mutfaktan Milet’e geçiş için iki mekânı birbirine bağlayan fener seçildi.'],
  ['Geçiş','Işık eşleştirmesi','Fenerin sarısı, sarmalın ve gün doğumunun sıcak tonlarıyla eşleştirildi.'],
  ['Backstage','FFmpeg','Üç kısa plan, ışığın değişimini ayrı ayrı izleyebilmen için sessiz hazırlandı.']],
 'up-f9fb9c010710469fa3e4c30dfefd6182':[
  ['Referans','Codex','Sor Juana’nın görünümünü sahneler arasında korumak için beş karakter kartı hazırlandı.'],
  ['Görsel','Codex','Bölüm için 15 sahne karesi üretildi. Pencere, mum ve ocak ayrı ışık kaynakları olarak işlendi.'],
  ['Hareket planı','Google Flow ve Veo','Her kare için kamera hareketini ve karakterin mimiklerini tarif eden ayrı bir komut hazırlandı.']],
 'up-bc15689a736747bd907bd1060a900d6e':[
  ['Hazırlık','Kadraj eşleştirmesi','Bugünün ve 1849’un meydanı için anlatıcının yüzü benzer ölçekte tutuldu.'],
  ['Hareket planı','Google Flow ve Veo','Dikey kareler için kar, kalabalık ve kamera hareketleri sahne sahne tarif edildi.'],
  ['Kurgu','Python ve FFmpeg','Ham kurgu 1,25 kat hızlandırıldı. Altyazılar ve kapanış kartı eklendi.']],
 'up-b2ec5d32c4ca46f8994e4b47386b09b8':[
  ['Referans','Higgsfield','Uzay’ın yüz ve kostüm kartları, Galileo’nun bulunduğu çatı sahnesinde birlikte kullanıldı.'],
  ['Canlandırma','Seedance 2.5','Higgsfield’da altı klip üretildi. Uzay’ın İngilizce konuşması görüntüyle birlikte oluşturuldu.'],
  ['Kurgu','Python ve FFmpeg','Klipler birleştirildi. Türkçe altyazılar ve kapanış eklendi. Burada ilk ve üçüncü klibin taslaklarını görüyorsun.']],
 'up-f8eda90b341e4147a343232ae9f78240':[
  ['Araştırma','Louvre ve müze arşivleri','Özgün portre ve dönem kaynakları incelendi. Lisa ile Leonardo’ya kurmaca diyalog yazılmadı.'],
  ['Görsel plan','Storyboard','Dokuz canlandırma karesi ve finaldeki özgün tablo tek panoda sıralandı.'],
  ['Backstage','FFmpeg','Poz, mevsim geçişi ve sandık sahneleri arşivdeki üç ayrı klipten sessiz olarak hazırlandı.']],
 'up-b208955cbbe344599f2df95241002fcc':[
  ['Planlama','Storyboard','23 kare hazırlandı. Konuşma anları için altı yakın plan da bu karelere dahil edildi.'],
  ['Canlandırma','Google Flow','Hilal, sahneleri ayrı ayrı canlandırdı ve klipleri birleştirerek ilk kurguyu oluşturdu.'],
  ['Son kurgu','Altyazı ve ses','44 satır altyazı eklendi. Çekiç ve tel seslerinin duyulması için bu anlarda müzik kapatıldı.']]
}
function productionCard(id){
 const notes=productionNotes[id]
 if(!notes)return ''
 return `<details class="bs-credits"><summary>Yapım künyesi</summary><ol>${notes.map(([stage,tool,description])=>
  `<li><small>${esc(stage)}</small><strong>${esc(tool)}</strong><p>${esc(description)}</p></li>`).join('')}</ol></details>`
}
function backstageShelf(){
 const shelf=[...backstage.slice(5),...backstage.slice(0,5)]
 return `<div class="bs-heading"><h2>${backBrand}</h2><small>Kamera arkası</small></div>
 <div class="rail bs-rail">${shelf.filter(b=>b.x).map(b=>`<button class="bs-card" onclick="behind(${b.i})">
 <span class="bs-art"><img loading="lazy" src="medya/sahne/${b.cover}.jpg" alt=""><span>${b.craft}</span><b>${b.title}</b></span>
 <small>${esc(names[b.x.n])}</small></button>`).join('')}</div>`
}
function backstageLink(b,origin){
 return b?`<button class="bs-link" onclick="behind(${b.i},'${origin}')"><img src="medya/sahne/${b.cover}.jpg" alt=""><span>${backBrand}<strong>${b.title}</strong></span><em>↗</em></button>`:''
}
function behind(i,origin='home'){
 const {x,title,craft,steps}=backstage[i]
 const fromSeries=origin==='series'
 show(`<div class="bs-page"><div class="bs-label">${backBrand}</div>
 <button class="bs-back">‹　${esc(names[x.n])} · ${esc(x.title)}</button>
 <h2>${title}</h2>
 ${productionCard(x.id)}
 <div class="bs-stage"></div>
 <div class="bs-shots" role="group" aria-label="Planlar">${steps.map(([num,name],k)=>`<button aria-label="${k+1}. plan · ${name}"><img src="medya/sahne/${num}.jpg" alt=""><b>0${k+1}</b></button>`).join('')}</div>
 <div class="bs-text" aria-live="polite"></div>
 <div class="bs-nav"><button class="pill">‹　Önceki</button><button class="pill">Sonraki plan　›</button></div>
 <button class="bs-watch" onclick="film('${x.id}',true)">▶　Bölümü izle</button></div>`)
 const credits=article.querySelector('.bs-credits')
 if(credits)credits.ontoggle=()=>{if(credits.open)stage.querySelector('video')?.pause()}
 const stage=$('.bs-stage'),buttons=[...article.querySelectorAll('.bs-shots button')]
 const [prev,next]=article.querySelectorAll('.bs-nav button')
 $('.bs-back').onclick=()=>fromSeries?series(x.n):film(x.id)
 let current=0
 function shot(k,manual=false){
  current=k
  const [num,name,note]=steps[k]
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)))
  prev.disabled=k===0
  next.textContent=k===steps.length-1?'Baştan izle ↻':'Sonraki plan　›'
  $('.bs-text').innerHTML=`<small>${craft}　·　0${k+1} / 03</small><h3>${name}</h3><p>${note}</p>`
  const src='medya/sahne/'+num
  stage.innerHTML=`<video playsinline muted preload="none" poster="${src}.jpg" aria-label="${name}"></video><button class="bs-play">▶ Oynat</button>`
  const v=stage.querySelector('video'),play=stage.querySelector('button')
  v.src=src+'.mp4'
  v.onplaying=()=>play.textContent='Ⅱ Duraklat'
  v.onpause=()=>play.textContent=v.ended?'↻ Tekrar':'▶ Oynat'
  v.onerror=()=>{play.textContent='Tekrar dene';play.onclick=()=>{v.load();run()}}
  function run(){v.play().catch(()=>{if(!v.error)play.textContent='▶ Oynat'})}
  play.onclick=()=>v.paused?run():v.pause()
  v.onclick=()=>play.click()
  if(navigator.onLine&&!paused&&(manual||!navigator.connection?.saveData))run()
 }
 buttons.forEach((b,k)=>b.onclick=()=>shot(k,true))
 prev.onclick=()=>shot(Math.max(0,current-1),true)
 next.onclick=()=>shot((current+1)%steps.length,true)
 shot(0)
}
function series(n,tab=0){
 const g=groups[n],episodes=g.filter(x=>!x.extra),extras=g.filter(x=>x.extra)
 const [color,kind,story,section,guide]=worlds[n]
 const resume=Object.keys(positions).reverse().map(byId).find(x=>x&&x.n===n&&!x.extra)
 const first=episodes[0],target=resume||episodes.find(x=>!watched[x.id])||first
 const label=resume?'▶ Devam et · '+stamp(positions[target.id]):target===first?'▶ İlk bölümü izle':'▶ Sıradaki bölüm'
 const row=(x,origin=false)=>`<button class=row onclick="film('${x.id}',false,${origin})"><img loading="lazy" src="${img(x)}" alt=""><span><small>${esc(x.tag)}</small><b>${esc(x.title)}</b>${seasonBadge(x)||(fresh(x)?badge:'')}${meter(x)}</span><em>▷</em></button>`
 const rows=items=>items.map(x=>row(x)).join('')
 const tabs=['Bölümler'],panels=[rows(episodes)]
 if(extras.length){tabs.push(n===0?'Kısa filmler':'Tanıtım');panels.push(rows(extras))}
 tabs.push(section)
 if(n===6){
  panels.push('<h3>Evime Gelen Karakterler</h3>'+visitors.filter(v=>episodes.some(x=>visitorFor(x)===v)).map(v=>{
   const [name,home]=v
   return `<section class="visitor"><div class="h-person"><button class="cast-guest" onclick="character(${visitors.indexOf(v)})" aria-label="${name} karakter profili"><img src="${cast[visitors.indexOf(v)].src}.jpg" alt=""></button><div><h3><button onclick="character(${visitors.indexOf(v)})">${name} ↗</button></h3>${home.map(seriesLink).join('')}</div></div>${rows(episodes.filter(x=>visitorFor(x)===v))}</section>`
  }).join(''))
 }else if(guide){
  panels.push(guide.map(([heading,i])=>g[i]?'<h3>'+heading+'</h3>'+row(g[i]):'').join(''))
 }else{
  const bio=n===0?'<div class="h-person"><img src="'+img(g[1])+'" alt=""><div><h3>Hilde</h3><p>Bir müzik kutusu, bir koordinat ve cevap bekleyen sorular. Hilde’nin yolu Kumbahçe sokaklarından çamlığa uzanıyor.</p></div></div>':''
  panels.push(bio+'<h3>Yazarın Masası’nda '+(n===1?'Hypatia ve Sor Juana':n===9?'İnci Küpeli Kız':section)+'</h3>'+visits(n).map(x=>row(x,n)).join('')+seriesLink(6))
 }
 const src=sampleFor(first,true)
 show(`<div class="world" style="--gold:${color}" data-world="${n}">
 <div class="h-view"><img src="${poster(first)}" alt="">
 ${src&&!paused&&navigator.onLine&&!navigator.connection?.saveData?'<video autoplay muted playsinline loop src="'+src+'"></video>':''}
 <img class="h-seal" src="simgeler/marka.svg" alt="UP-HB TV">
 <div class="h-caption"><div class="eyebrow"><span class="up-word up-originals"><span class="up-prefix">UP-</span>Originals</span></div>
 <h2>${esc(names[n].replaceAll("'",'’'))}</h2>
 <div class="h-info">${kind}　·　${episodes.length} bölüm</div></div></div>
 <div class="h-body"><div class="h-actions">${btn(label,"film('"+target.id+"',true)",true)}
 <button class="pill" id="h-intro">♫　Jenerik</button></div>
 <p>${story}</p>
 ${n===6&&$('#creatorsNav')?'<button data-person class="author-link"><img src="simgeler/kalp.svg" alt="">Yaratıcı ve yönetmen · Hilal Baktaş ↗</button>':''}
 ${backstageLink(backstage.find(b=>b.x?.n===n),'series')}
 <div class="h-tabs" role="group" aria-label="Dizi içeriği">${tabs.map(t=>'<button>'+t+'</button>').join('')}</div>
 <div class="h-panel"></div></div></div>`)
 // A background sync can finish after the viewer has opened the series.
 const world=article.querySelector('.world')
 world.refreshEpisodes=()=>{
  if(!world.isConnected||!modal.open)return
  const current=g.filter(x=>!x.extra)
  if(current.length===episodes.length)return
  const added=current.slice(episodes.length)
  episodes.push(...added)
  const more=rows(added)
  panels[0]+=more
  if(selected===0)world.querySelector('.h-panel').insertAdjacentHTML('beforeend',more)
  world.querySelector('.h-info').textContent=kind+'　·　'+episodes.length+' bölüm'
 }
 const buttons=article.querySelectorAll('.h-tabs button')
 let selected=0
 buttons.forEach((button,i)=>button.onclick=()=>{
  selected=i
  window.tvTools?.visit(page,'series',[n,i])
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  $('.h-panel').innerHTML=panels[i]
 })
 buttons[tab===-1?buttons.length-1:tab].click()
 if(tab)buttons[selected].scrollIntoView({block:'nearest'})
 $('#h-intro').onclick=()=>{
  show(`<div class="h-reel"><video controls playsinline src="medya/jenerik/${n}.mp4"></video><button class="pill">‹ Diziye dön</button><button class="pill sc-skip">Jeneriği geç ▷</button></div>`)
  const v=$('.h-reel video')
  $('.h-reel button').onclick=()=>series(n,selected)
  $('.sc-skip').onclick=()=>film(target.id,true)
  v.onended=()=>{if(modal.open&&v.isConnected)series(n,selected)}
  v.onerror=()=>v.insertAdjacentHTML('afterend','<p>Jenerik için internet bağlantını kontrol et.</p>')
  v.play().catch(()=>{})
 }
}
function toggle(id){saved=saved.includes(id)?saved.filter(v=>v!==id):[id,...saved];$('#fav').textContent=save('saved',saved)?saved.includes(id)?'✓ Listemde':'+ Listeme ekle':'Kayıt yapılamadı';if(page===2)go(2)}
function watchControls(x,items,play,open){
 const index=items.indexOf(x),screen=$('#screen')
 const bar=document.createElement('div')
 bar.className='watch-bar'
 if(items.length>1&&index>=0){
  const group=document.createElement('div')
  group.className='watch-steps'
  const step=(target,label,arrow)=>{
   const button=document.createElement('button')
   button.type='button'
   button.textContent=arrow<0?'‹ '+label:label+' ›'
   button.disabled=!target
   if(target){
    button.title=target.title
    button.setAttribute('aria-label',label+' · '+target.title)
    button.onclick=()=>open(target,true)
   }
   group.append(button)
  }
  step(items[index-1],'Önceki',-1)
  const count=document.createElement('small')
  count.textContent=(index+1)+' / '+items.length
  group.append(count)
  step(items[index+1],'Sonraki',1)
  bar.append(group)
 }
 if(play&&document.fullscreenEnabled){
  const full=document.createElement('button')
  full.className='watch-full';full.setAttribute('aria-label','Tam ekran')
  full.title='Tam ekran'
  full.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>'
  full.disabled=true
  full.onclick=async()=>{
   const media=screen.querySelector('iframe,video')
   if(!media)return
   try{await media.requestFullscreen()}
   catch{if(screen.isConnected)$('#alert').textContent='Tam ekran için videonun kendi tam ekran düğmesini kullan.'}
  }
  bar.append(full)
 }
 if(bar.children.length){
  if(play)screen.after(bar)
  else $('#fav').parentElement.after(bar)
 }
 const t=positions[x.id]
 if(t||play){
  const resume=document.createElement('div')
  resume.className='watch-resume'
  resume.innerHTML='<span>'+stamp(t||0)+(lengths[x.id]?' / '+stamp(lengths[x.id]):'')+'</span><button>↺ Baştan izle</button>'
  resume.querySelector('button').onclick=()=>{
   if(!navigator.onLine){window.tvTools?.retry(x);return}
   stop()
   delete positions[x.id];save('positions',positions)
   open(x,true)
  }
  if(play)bar.isConnected?bar.after(resume):screen.after(resume)
  else $('#fav').parentElement.before(resume)
 }
}
function film(id,play=false,guest=false,person=null,auto=play,queue=null){
 id=libraryId(id)
 window.tvTools?.visit(page,'film',[id,false,guest,person,false,queue])
 const x=byId(id),g=queue!==null?selection(queue):person!==null?roles(cast[person]):guest!==false?visits(guest):groups[x.n].filter(y=>y.extra===x.extra),next=g[g.indexOf(x)+1],isFile=x.source.kind==='file',url=isFile?x.source.url:'https://www.youtube.com/watch?v='+x.source.videoId
 const open=(item,start)=>film(item.id,start,guest,person,start,queue)
 const parentSeries=guest!==false?guest:x.n,tab=guest!==false?-1:x.extra?1:0
 if(!navigator.onLine)play=false
 if(play&&location.protocol==='file:'){window.open(url,'_blank','noopener');play=false}
 show(`<div id=screen>${play?'<div id=yt>Oynatıcı yükleniyor…</div>':x.clip&&navigator.onLine?'<video class=cover controls muted playsinline poster="'+img(x)+'" '+(paused||navigator.connection?.saveData?'preload="none"':'autoplay')+' src="'+clip(x)+'"></video><small>Önizleme</small>':'<img class=cover alt="" src="'+img(x)+'">'}</div><div id=alert role=status></div><p class="film-back"><button onclick="${queue!==null?'collection('+queue+')':person!==null?'character('+person+')':'series('+parentSeries+','+tab+')'}">‹ &nbsp; ${esc(queue!==null?collections[queue][0]:person!==null?cast[person].name:names[parentSeries])}</button></p><small>${esc(x.tag)}</small><h2>${esc(x.title)}</h2><div class=actions>${play?isFile?'':'<a target=_blank rel=noopener href="'+url+'">YouTube’da aç ↗</a>':btn(positions[id]?'▶ Devam et':'▶ Filmi izle',"film('"+id+"',true,"+guest+","+person+",true,"+queue+")",true)}<button class=pill id=fav onclick="toggle('${id}')">${saved.includes(id)?'✓ Listemde':'+ Listeme ekle'}</button></div>${isFile?'':'<p><a href="https://www.youtube.com/@hilal_baktas" target="_blank" rel="noopener">YouTube · @hilal_baktas ↗</a></p><small>Oynatıcı açılınca YouTube ve Google hizmetlerine bağlanırsın. <a href="https://policies.google.com/privacy?hl=tr" target="_blank" rel="noopener">Gizlilik ↗</a></small>'}<p>${esc(x.desc)}</p>`)
 watchControls(x,g,play,open)
 window.tvTools?.filmActions(x,play,()=>open(x,true))
 if(person===null)for(const c of cast.filter(c=>inCast(c,x)))article.insertAdjacentHTML('beforeend',`<button class="author-link cast-shortcut" onclick="character(${c.i})"><img src="${c.src}.jpg" alt="">${c.name} · Karakteri keşfet ↗</button>`)
 article.insertAdjacentHTML('beforeend',backstageLink(backstage.find(b=>b.x===x),'film'))
 const visitor=visitorFor(x)
 if(visitor)article.insertAdjacentHTML('beforeend','<h3>Bu bölümün konuğu · '+visitor[0]+'</h3>'+visitor[1].map(seriesLink).join(''))
 if(!navigator.onLine){window.tvTools?window.tvTools.retry(x):$('#alert').textContent='İzlemek için internete bağlanıp filmi tekrar aç.';return}
 if(!play)return
 currentId=id
 const slot=activeSlot=$('#yt')
 slot.apiFailed=fail
 $('#screen').classList.add('watch-playing')
 const valid=()=>currentId===id&&slot===activeSlot&&modal.open
 function ready(){
  if(!valid())return
  clearTimeout(loadTimer)
  clearInterval(clockTimer)
  clockTimer=setInterval(updateWatchClock,1000)
  const full=$('.watch-full')
  if(full)full.disabled=false
  const msg=$('#alert')
  if(msg?.dataset.slow&&navigator.onLine){msg.replaceChildren();delete msg.dataset.slow}
 }
 function fail(error){
  if(!valid())return
  clearTimeout(loadTimer)
  remember()
  clearInterval(clockTimer)
  const panel=$('#screen')
  panel.classList.add('watch-failed')
  if(!panel.querySelector('.watch-fallback')){
   const picture=document.createElement('img')
   picture.src=img(x);picture.alt=x.title;picture.className='watch-fallback'
   panel.append(picture)
  }
  if(window.tvTools)window.tvTools.retry(x,error?.data)
  else $('#alert').textContent='Oynatıcı açılamadı. Lütfen tekrar dene.'
 }
 loadTimer=setTimeout(()=>{
  if(!valid()||!navigator.onLine)return
  if(!window.YT?.Player&&$('#api'))$('#api').dataset.failed='1'
  $('#alert').dataset.slow='1'
  window.tvTools?.retry(x,'slow')
 },12000)
 function finished(){
 if(!valid())return
 clearTimeout(loadTimer)
 currentId=null;delete positions[id];save('positions',positions)
 watched[id]=true;save('watched',watched)
 if(next&&window.tvTools?.autoNext()&&(queue!==null||next.n===x.n&&next.extra===x.extra)){
  const again=()=>film(next.id,true,guest,person,true,queue)
  window.tvTools.countdown(next,again,()=>film(next.id,false,guest,person,false,queue))
 }else if(next)film(next.id,false,guest,person,false,queue)
 else if(queue!==null)collection(queue)
 else if(person!==null)character(person)
 else series(parentSeries,tab)
 }
 playbackSkip(x,slot)
 if(isFile){
  const v=document.createElement('video')
  v.className='cover';v.controls=v.playsInline=true
  v.setAttribute('aria-label',x.title)
  player={seekTo:t=>{v.currentTime=t},getCurrentTime:()=>v.currentTime,getDuration:()=>v.duration,
   getPlayerState:()=>v.ended?0:v.paused?2:1,
   destroy(){v.onpause=v.onended=v.onerror=v.onloadedmetadata=null;v.pause();v.removeAttribute('src');v.load()}}
  v.onloadedmetadata=()=>{ready();if(positions[id]&&positions[id]<v.duration)v.currentTime=positions[id]}
  v.onpause=()=>{remember();updateWatchClock()}
  v.onended=finished
  v.onerror=fail
  slot.replaceWith(v);v.src=url;if(auto)v.play().catch(()=>{})
  ticker=setInterval(()=>{if(!v.paused)remember()},2500)
  return
 }
 function init(){
 if(!valid()||!slot.isConnected)return
 player=new YT.Player(slot,{host:'https://www.youtube-nocookie.com',width:'100%',height:300,videoId:x.source.videoId,playerVars:{playsinline:1,fs:1,autoplay:auto?1:0,start:positions[id]||0},events:{
 onReady:e=>{
 if(currentId!==id||player!==e.target)return
 ready()
 const frame=e.target.getIframe()
 if(x.n===0)frame.classList.add('tall')
 ticker=setInterval(()=>{if(player?.getPlayerState?.()===1)remember()},2500)
 },
 onError:fail,
 onStateChange:e=>{
 if(currentId!==id||player!==e.target)return
 if(e.data===1&&navigator.onLine){
  $('#screen').classList.remove('watch-failed')
  $('.watch-fallback')?.remove()
  $('#alert').replaceChildren()
  clearTimeout(loadTimer)
 }
 if(e.data===2){remember();updateWatchClock()}
 if(e.data===0)finished()
 }
 }})
 }
 if(window.YT?.Player)init()
 else{window.onYouTubeIframeAPIReady=init;if($('#api')?.dataset.failed)$('#api').remove();if(!$('#api')){const s=document.createElement('script');s.id='api';s.onerror=()=>{s.remove();activeSlot?.apiFailed?.()};s.src='https://www.youtube.com/iframe_api';document.head.append(s)}}
}
$('.close').onclick=()=>modal.close()
modal.onclose=()=>{if(modal.open)return;window.tvTools?.closed();stop();if(page===0||page===2){const y=scrollY;go(page);scrollTo(0,y)}article.innerHTML='';syncHero()}
$('#search').onclick=()=>{go(1);if(page===1)$('input').focus()}
function motion(){stopCard();document.body.classList.toggle("motionOff",paused);const b=$('#pause');b.textContent=paused?'▷':'Ⅱ';b.ariaLabel=paused?'Hareketi başlat':'Hareketi durdur';dispatchEvent(new CustomEvent('sinema-hareket',{detail:paused}));if($('.hero'))hero(index)}
$('#pause').onclick=()=>{paused=!paused;motion()}
motion();go(0)
