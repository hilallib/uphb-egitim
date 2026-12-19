let promptEvent
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
window.addEventListener('appinstalled',()=>{promptEvent=null;$('#install').hidden=true})
$('#install').onclick=async()=>{
 if(promptEvent){const event=promptEvent;promptEvent=null;await event.prompt();return}
 show(`<img id="install-logo" alt="UP-HB TV" src="simgeler/marka.svg"><h2>Ana ekrana ekle</h2>
 ${location.protocol==='file:'||['127.0.0.1','localhost'].includes(location.hostname)?'<p id="alert">Bu önizleme yalnızca bu bilgisayarda çalışıyor. Telefona kurulum için uygulamanın HTTPS adresi gerekiyor.</p>':''}
 <h3>Android</h3><p>Chrome’da sağ üstte ⋮ menüsüne dokun. “Ana ekrana ekle”yi seç, ardından yüklemeyi onayla.</p><h3>iPhone</h3><p>Safari’de Paylaş menüsünü aç ve “Ana Ekrana Ekle”yi seç.</p>

 <small>Listeler ve izleme geçmişi bu cihazda saklanır. Videolar internet bağlantısı gerektirir.</small>`)
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Çevrimdışı mod kurulamadı',e))
function connection(){ $('#offline').hidden=navigator.onLine }
connection()
addEventListener('online',connection)
addEventListener('offline',connection)
addEventListener('pagehide',remember)
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
