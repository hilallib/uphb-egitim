// Keep asset names and legacy storage aliases separate from playback and library IDs.
const libraryIds=new Map()
function libraryItem(item){
 const asset=item.id
 const id=/^up-[a-f0-9]{32}$/.test(item.contentId)?item.contentId:'import-'+asset
 libraryIds.set(asset,id)
 return {...item,id,asset,source:item.source||{kind:'youtube',videoId:asset}}
}
for(const [name,items] of Object.entries(catalog))catalog[name]=items.map(libraryItem)
const libraryId=id=>libraryIds.get(id)||id
// The bundled catalog remains usable offline. Only merge known series and valid video IDs.
const updates=(()=>{
 const displayTitle=x=>{
  const title=x.title.replace(/\s*#shorts\b/gi,'').trim()
  if(x.series==='Yazarın Masası')return title.replace(/\s*\|\s*Yazarın Masası\s*·\s*Bölüm\s*\d+$/u,'')||title
  const parts=title.split(/\s+\|\s+/)
  if(parts.length>1 && parts.at(-1).replace(/\s*#?\d+$/,'').trim()===x.series)parts.pop()
  return (parts.join(' | ')||x.title).slice(0,200)
 }
 const source='https://raw.githubusercontent.com/hilallib/uphb-egitim/tv-katalog/bolumler.json'
 const key='uphbtv-releases-v1'
 function merge(list){
  if(!Array.isArray(list))return false
  const known=new Set(Object.values(catalog).flat().map(x=>x.asset))
  let changed=false
  for(const x of list){
   if(!x||typeof x.id!=='string'||!/^[a-zA-Z0-9_-]{11}$/.test(x.id)||known.has(x.id)||
    typeof x.series!=='string'||!Object.hasOwn(catalog,x.series)||typeof x.title!=='string'||
    !x.title.trim()||/another[\W_]*r{0,1}oom/i.test(x.title)||!Number.isFinite(Date.parse(x.added)))continue
   const n=Object.keys(catalog).indexOf(x.series)
   const published=Date.parse(x.published)
   const episode=x.title.match(/\|\s*Bilimin O Anı\s*#?(\d{1,3})\s*$/i)
   const desk=x.series==='Yazarın Masası'&&x.title.match(/·\s*Bölüm\s*(\d+)$/u)
   const label=desk?desk[1]+'. Bölüm':x.series==='Bilimin O Anı'&&Number(episode?.[1])?Number(episode[1])+'. Bölüm':'YouTube'
   const item={n,id:x.id,title:displayTitle(x),published,bundled:list===window.initialReleases,
    tag:Number.isFinite(published)?label+' · '+new Date(published).toLocaleDateString('tr-TR'):'YouTube',desc:'',extra:false,clip:false,added:Date.parse(x.added)}
   if(Object.values(catalog).some(g=>g.some(y=>y.id===x.contentId)))continue
   catalog[x.series].push(libraryItem({...item,contentId:x.contentId}))
   known.add(x.id);changed=true
  }
  return changed
 }
 merge(window.initialReleases)
 try{merge(JSON.parse(localStorage.getItem(key)))}catch{}
 let last=0
 async function refresh(){
  if(!navigator.onLine||document.hidden||Date.now()-last<60000)return
  last=Date.now()
  try{
   const res=await fetch(source,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache'})
   if(!res.ok)return
   const list=await res.json()
   if(!merge(list))return
   try{localStorage.setItem(key,JSON.stringify(list))}catch{}
   films.splice(0,films.length,...groups.flat())
   const world=document.querySelector('dialog[open] .world[data-world]')
   if(world)world.refreshEpisodes?.()
   if(page===0&&!modal.open&&scrollY<50)go(0)
   else if(page===1&&!modal.open&&!$('input')?.value&&scrollY<50)go(1)
  }catch{/* Preserve the last successful catalog when offline. */}
 }
 addEventListener('load',refresh)
 addEventListener('online',()=>{last=0;refresh()})
 document.addEventListener('visibilitychange',refresh)
 setInterval(refresh,30*60*1000)
 return {refresh}
})()
