// Arşiv içindeki bölüm geçişlerinden bağımsız olarak geldiği sayfaya dön.
if (document.referrer) {
  const source = new URL(document.referrer);
  if (source.origin === location.origin && source.pathname !== location.pathname) {
    const link = document.getElementById('cinema-return');
    link.href = source.href;
    link.setAttribute('aria-label', 'Geldiğin sayfaya geri dön');
  }
}
const $=id=>document.getElementById(id);
const series=['sifirdan-bire','tarihte-o-an','muzigin-icine','sofinin-soru-isigi','hildenin-yolculugu','yazarin-masasi','mitoloji-evreni','evvel-zaman','another-room-istanbul'];
const clean=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
let all=[],list=[],current,missing=0;
async function loadSeries(id){
 const url=id+'.html',resp=await fetch(url);
 if(!resp.ok)throw Error(id);
 const doc=document.createElement('template');doc.innerHTML=await resp.text();
 const name=doc.content.querySelector('title').textContent.split(' · ')[0];
 const entries=Array.from(doc.content.querySelectorAll('article.mi-ep')).map(ep=>({
 name,url,number:ep.querySelector('small')?.textContent.match(/[0-9]+/)?.[0],title:ep.querySelector('h3').textContent,desc:ep.querySelector('p')?.textContent||ep.querySelector('small').textContent,
 img:ep.querySelector('.mi-img img').getAttribute('src'),link:ep.querySelector('.mi-img').getAttribute('href')
 }));
 if(!entries.length)throw Error(id);
 return entries;
}
const moods=[
 ['Tüm filmler',[]],['Geçmişe gideyim',['tarihte-o-an','muzigin-icine','mitoloji-evreni']],
 ['Sanatı keşfedeyim',['kitler','muzigin-icine','yazarin-masasi']],
 ['Biraz huzur',['another-room-istanbul','hildenin-yolculugu','kitler']],
 ['Yeni bir şey öğreneyim',['sifirdan-bire','sofinin-soru-isigi','muzigin-icine']],
 ['Hayal kurayım',['evvel-zaman','mitoloji-evreni','yazarin-masasi','hildenin-yolculugu']]
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mood=0,paused=reduced,elapsed=0,reel=[],hoverVideo=null,hoverTimer,featured,manual=false;
function clipFor(x){return previews[new URL(x.link).searchParams.get('v')]||''}
function backdrop(v){
 const c=document.createElement('canvas');c.width=54;c.height=96;c.className='wash';c.setAttribute('aria-hidden','true');
 const ctx=c.getContext('2d');
 function paint(){
   if(!v.isConnected||v.paused)return;
   ctx.drawImage(v,0,0,54,96);
   if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(paint);else requestAnimationFrame(paint)
 }
 v.before(c);paint()
}
function video(key){
 const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('aria-hidden','true');
 v.classList.toggle('narrow',verticalClips.has(key));v.src='yz-film/onizleme/'+key+'.mp4';return v
}
function play(v){v?.play().catch(()=>{})}
function pauseUI(){
 window.dispatchEvent(new CustomEvent('sinema-hareket',{detail:paused}));
 $('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Otomatik geçişleri başlat':'Hareketi durdur');
 if(paused){featured?.pause();stopHover()}else play(featured)
}
function choose(x,scroll=false){
 if(!x)return;
 current=x;elapsed=0;$('timer').style.setProperty('--progress','0%');$('feature').hidden=false;
 $('title').textContent=x.title;$('title').classList.toggle('long',x.title.length>28);
 $('series').textContent=x.name;$('series').href=x.url;
 $('desc').textContent=x.clip==='kule'?'Bir baba, kızını bir kehanetten korumak için denizin ortasına bir kule yaptırır. Yıllar sonra iskeleye bir sepet üzüm bırakılır.':x.desc;
 $('watch').href=x.link;$('heroLink').href=x.link;$('heroLink').setAttribute('aria-label',x.title+' · YouTube’da izle');
 $('feature').classList.toggle('portrait',verticalClips.has(x.clip));$('visit').href=x.kit||x.url;$('visit').textContent=x.kit?'Kite git ↗':'Seriye git ↗';
 const index=reel.indexOf(x);$('position').textContent=index<0?'Seçimin':String(index+1).padStart(2,'0')+' / '+String(reel.length).padStart(2,'0');
 const img=new Image();img.alt='';img.src=x.img;img.onload=()=>img.classList.toggle('narrow',img.naturalWidth<img.naturalHeight);
 featured?.pause();featured=null;$('back').replaceChildren(img);
 if(x.clip){
 const v=video(x.clip);featured=v;if(x.clip==='kule')v.classList.add('tower');v.onloadedmetadata=()=>v.classList.toggle('narrow',v.videoHeight>v.videoWidth);
 v.onplaying=()=>{if(v!==featured)return;v.classList.add('playing');if(v.classList.contains('narrow')){v.parentElement.querySelector('.wash')?.remove();backdrop(v)}};$('back').append(v);if(!paused)play(v)
 }
 if(!reduced)$('copy').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:580});
 document.querySelectorAll('.card').forEach(b=>b.setAttribute('aria-current',String(b.dataset.link===x.link)));
 if(scroll){$('feature').focus({preventScroll:true});$('feature').scrollIntoView({behavior:reduced?'instant':'smooth'})}
}
function stopHover(){clearTimeout(hoverTimer);if(hoverVideo){hoverVideo.pause();hoverVideo.parentElement?.querySelector('.wash')?.remove();hoverVideo.remove();hoverVideo.removeAttribute('src');hoverVideo.load();hoverVideo=null}}
function card(x){
 const b=document.createElement('a'),f=document.createElement('figure'),img=new Image(),title=document.createElement('b');
 b.className='card';b.dataset.link=x.link;img.loading='lazy';img.alt='';
 img.onload=()=>{
   if(img.naturalHeight<=img.naturalWidth)return;
   img.classList.add('coverTall');
   f.style.setProperty('--cover','url("'+img.src+'")');
 };
 img.src=x.img;title.textContent=x.title;f.append(img);b.append(f,title);
 b.href=x.link;b.target='_blank';b.rel='noopener noreferrer';b.setAttribute('aria-label',x.title+' · YouTube’da izle');b.onclick=stopHover;
 if(x.clip){
 const tag=document.createElement('i');tag.textContent=x.clip.startsWith('sahne')?'▶ Görsel tanıtım':'▶ Önizleme';f.append(tag);
 const preview=()=>{stopHover();if(paused||reduced)return;hoverTimer=setTimeout(()=>{const v=video(x.clip);hoverVideo=v;v.onplaying=()=>{if(v!==hoverVideo)return;f.insertBefore(v,tag);if(v.classList.contains('narrow'))backdrop(v)};play(v)},230)};
 b.onmouseenter=preview;b.onfocus=()=>{if(b.matches(':focus-visible'))preview()};b.onmouseleave=stopHover;b.onblur=stopHover
 }
 return b
}
function row(items){
 const h=document.createElement('div'),title=document.createElement('h3'),n=document.createElement('small'),s=document.createElement('div');
 h.className='heading';s.className='shelf';title.textContent=items[0].name;n.textContent=items.length+' video';h.append(title,n);
 for(const dir of [-1,1]){
 const b=document.createElement('button');b.textContent=dir===1?'›':'‹';b.setAttribute('aria-label',items[0].name+(dir===1?' ileri':' geri'));
 b.onclick=()=>{const max=s.scrollWidth-s.clientWidth;let pos=s.scrollLeft+dir*s.clientWidth*.72;if(dir>0&&s.scrollLeft>=max-2)pos=0;if(dir<0&&s.scrollLeft<=2)pos=max;s.scrollTo({left:pos,behavior:reduced?'instant':'smooth'})};
 h.append(b)
 }
 s.append(...items.map(card));$('gallery').append(h,s);
 requestAnimationFrame(()=>{if(s.scrollWidth<=s.clientWidth+2)h.querySelectorAll('button').forEach(b=>b.hidden=true)})
}
function filter(){
 stopHover();manual=false;
 const terms=clean($('q').value).trim().split(/\s+/);
 const ids=moods[mood][1],order=ids.length?ids:['evvel-zaman','kitler','tarihte-o-an','sofinin-soru-isigi','muzigin-icine','mitoloji-evreni','sifirdan-bire','hildenin-yolculugu','yazarin-masasi','another-room-istanbul'];
 const groups=order.map(id=>all.filter(x=>x.url===id+'.html'&&(!$('filter').value||$('filter').value===x.name)&&terms.every(t=>x.search.includes(t)))).filter(g=>g.length);
 list=groups.flat();$('gallery').replaceChildren();groups.forEach(row);
 $('count').textContent=(list.length?groups.length+' seri · '+list.length+' video':'Eşleşme bulunamadı. Başka bir kelime dene.')+(missing?' · '+missing+' seri yüklenemedi.':'');
 $('random').disabled=!list.length;
 if(!list.length){manual=true;reel=[];return}
 const picks=groups.map(g=>g.find(x=>x.clip==='kit06')||g.find(x=>x.clip)||g[0]);
 reel=groups.length===1?list:ids.length?picks:picks.filter(x=>x.clip&&!verticalClips.has(x.clip)&&!x.clip.startsWith('sahne'));
 if(!reel.length)reel=picks;
 choose(reel[0]);
}
function step(d){if(!reel.length)return;manual=false;const i=reel.indexOf(current);choose(reel[i<0?(d>0?0:reel.length-1):(i+d+reel.length)%reel.length])}
function setMood(i){
 mood=i;Array.from($('moods').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
async function start(){
 const sets=await Promise.all(series.map(id=>loadSeries(id).catch(()=>{missing++;return []})));
 sets.push((window.KITLER||[]).filter(k=>k.youtube).map(k=>({number:k.no,name:'Tabloların İçine',url:'kitler.html',kit:k.sayfa,title:k.ad,desc:k.ressam+' · '+k.yil,img:'kitler/medya/'+String(k.no).padStart(2,'0')+'-youtube.jpg',link:'https://www.youtube.com/watch?v='+k.youtube})));
 all=sets.flat();all.forEach(x=>{x.search=clean([x.name,x.title,x.desc].join(' '));x.clip=clipFor(x)});
 for(const name of new Set(all.map(x=>x.name)))$('filter').add(new Option(name,name));
 moods.forEach(([label],i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{setMood(i);$('filter').value='';$('q').value='';filter();$('feature').scrollIntoView({behavior:reduced?'instant':'smooth'})};$('moods').append(b)
 });
 $('filter').onchange=()=>{setMood(0);filter()};$('q').oninput=filter;
 $('search').onclick=()=>setTimeout(()=>$('q').focus(),50);
 $('random').onclick=()=>{const choices=list.filter(x=>x!==current);manual=true;choose(choices[Math.floor(Math.random()*choices.length)]||list[0],true)};
 $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
 $('pause').onclick=()=>{paused=!paused;manual=false;pauseUI()};
 setMood(0);filter();pauseUI();
 setInterval(()=>{
 const off=document.hidden||$('feature').hidden||$('feature').getBoundingClientRect().bottom<0;
 if(off){featured?.pause();if(featured)delete featured.dataset.retry;return}
 if(paused)return;
 if(featured?.paused&&!featured.error&&!featured.dataset.retry){featured.dataset.retry='1';play(featured)}
 if(manual||reel.length<2||$('copy').matches(':hover,:focus-within'))return;
 elapsed+=100;$('timer').style.setProperty('--progress',elapsed/90+'%');if(elapsed>=9000)step(1)
 },100)
}
start()
