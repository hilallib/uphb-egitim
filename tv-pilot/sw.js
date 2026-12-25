const prefix='uphbtv-'+self.registration.scope+'-'
const version=prefix+'30eda9ca4054'
const core=['./','index.html','stil.css','sinema.js','uygulama.js','mobil.js','sosyal.js','deneyim.js','simgeler/acilis.svg','font/Orbitron.ttf','demo/deniz.svg','demo/0.jpg','demo/1.jpg','studio.js','uzay.js','katalog.js','baslangic.js','yeniler.js','manifest.webmanifest','simgeler/marka.svg','simgeler/kalp.svg','simgeler/180.png','simgeler/192.png','simgeler/512.png','simgeler/mask.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(core.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const path=req.url.slice(self.registration.scope.length).split('?')[0]||'./'
 const poster=/^medya\/(?:seri\/)?(?:v_[\w-]{10}|[\w-]{11})\.jpg$/.test(path)
 const still=poster||/^medya\/(?:portre\/[a-z]+|sahne\/\d+)\.jpg$/.test(path)
 if(!still&&!core.includes(path))return
 e.respondWith((async()=>{
  const c=await caches.open(version),hit=await c.match(path)
  if(hit)return hit
  try{
   const res=await fetch(req)
   if(res.ok&&still){try{await c.put(path,res.clone())}catch{}}
   return res
  }catch{return still?c.match('simgeler/marka.svg'):Response.error()}
 })())
})
