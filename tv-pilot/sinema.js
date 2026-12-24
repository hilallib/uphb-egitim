// The viewer bundle includes this file before uygulama.js. No network writes.
function upLabel(name,color){
 return `<span class="sc-logo" style="--ink:${color}"><span>UP-</span>${name}</span>`
}
function submissionList(items){
 if(!items.length)return ''
 return `<section class="sc-review"><h2>Başvurularım</h2><p>Deneme alanı · Başvurular yalnızca bu cihazda kalır. Taslağı düzenlersen yeniden inceleme gerekir.</p>${items.map((d,i)=>`<div class="sc-entry">${studio.art(d)}<div><strong>${esc(d.title||'İsimsiz film')}</strong><small>${d.review?'Onay bekliyor · Deneme':'Özel taslak'}</small><button class="sc-action" onclick="studio.review(${i})">${d.review?'Geri çek':'Başvuruyu dene'} ↗</button></div></div>`).join('')}</section>`
}
function awardShelf(drafts){
 const awards=[['İlk filmim',drafts.some(d=>d.title?.trim()&&d.author?.trim()),'İmzalı bir film taslağı kaydet'],['İlk gösterim',false,'Onaylı ilk yayın'],['Haftanın yönetmeni',false,'Editör seçimi'],['İzleyici favorisi',false,'Festival oylaması'],['Academy seçkisi',false,'Jüri seçimi']]
 return `<h2>${upLabel('Ödüller','#ffbd76')}</h2><div class="rail sc-awards">${awards.map(([name,ok,hint])=>`<div class="sc-prize ${ok?'won':''}"><b>${ok?'✓ Kazandın':'Kilitli'}</b><strong>${name}</strong><small>${hint}</small></div>`).join('')}</div><p class="c-note">İlk filmim rozeti bu cihazdaki taslağına bağlı. Diğer ödüller yayın ve jüri sistemi açıldığında verilecek.</p>`
}
const collections=[
 ['Dünyayı Değiştiren Kadınlar','#ffacdc','Hypatia’dan Kassia’ya, kendi sesini duyuran kadınlar.',['Vjd43zhuL64','ABJpoMGSyXg','WjHmfGx0RVY','OEbWLKwDarg']],
 ['Bilimin Kırılma Anları','#85dfff','Teleskobun ucundan bir demircinin çekicine, keşiflerin peşinde.',['18TldbneYzw','LtMqodP2Cqo','_5gQwgjWR9w']],
 ['Sanatın Ardındaki Hikâyeler','#ffcf73','Bir tablo canlanır, bir karakter yazarının kapısını çalar.',['fqICAJ4u_c8','BpclsF0lNCk','lNb5n46vBlc','ny8cW2S9JK4']],
 ['Çocuklarla Birlikte İzle','#95efcb','Sofi, Uzay ve Hypatia’yla birlikte sorup keşfedin.',['5d3ilTWdih0','18TldbneYzw','mwqsRLoDr0w']],
 ['Beş Dakikada Yeni Bir Dünya','#cbacff','Kısa bir mola için bu filmlerden birini seç.',['Byv0f9APOGo','5LtnLDQ5g4I','L2Bjpo-H6_Y']]
]
const selection=i=>collections[i][3].map(byId).filter(Boolean)
function collectionShelf(){
 return `<section class="sc-set"><h2>${upLabel('Koleksiyonlar','#c6a5ff')}</h2><div class="rail sc-strip">${collections.map(([title,tone],i)=>{
 const list=selection(i)
 return `<button class="sc-card" style="--ink:${tone}" onclick="collection(${i})"><img loading="lazy" src="${img(list[0])}" alt=""><small>0${i+1}　/　${list.length} film</small><strong>${title}</strong><span>Seçkiyi aç　↗</span></button>`
 }).join('')}</div></section>`
}
function collection(i){
 window.tvTools?.visit(page,'collection',[i])
 const [name,color,about]=collections[i],list=selection(i)
 const next=list.find(x=>!watched[x.id])||list[0]
 show(`<section class="sc-sheet" style="--ink:${color}"><div class="sc-banner"><img src="${img(list[0])}" alt="">${upLabel('Koleksiyonlar','#c6a5ff')}<h2>${name}</h2></div>
 <p>${about}</p><button class="pill primary" onclick="film('${next.id}',true,false,null,true,${i})">▶　${positions[next.id]?'Devam et':next===list[0]?'İlk filmi izle':'Sıradakini izle'}</button>
 ${list.map((x,j)=>`<button class="row" onclick="film('${x.id}',false,false,null,false,${i})"><img src="${img(x)}" alt=""><span><small>0${j+1} · ${esc(names[x.n])}${watched[x.id]?' · İzlendi':''}</small><b>${esc(x.title)}</b>${meter(x)}</span><em>▷</em></button>`).join('')}</section>`)
}
function seasonBadge(x){
 const match=(x.tag+' '+x.title).match(/(?:^|\s)(?:([1-9]\d*)\.?\s*sezon|sezon\s*([1-9]\d*))(?:\s|$|[.,·])/i)
 return match&&Number(match[1]||match[2])>1&&publishedRecently(x)?'<small class="sc-season">Yeni sezon</small>':''
}
function playbackSkip(x,slot){
 const end=x.introEnd
 if(!Number.isFinite(end)||end<=0)return
 const button=document.createElement('button')
 button.className='sc-action';button.textContent='Jeneriği geç';button.hidden=true
 $('#alert').after(button)
 const valid=()=>slot===activeSlot&&currentId===x.id&&button.isConnected
 const update=()=>{
  if(!valid()){clearInterval(handle);return}
  button.hidden=!(player?.seekTo&&player.getPlayerState()===1&&player.getCurrentTime()<end&&player.getDuration()>end)
 }
 const handle=setInterval(update,400)
 button.onclick=()=>{if(valid()){player.seekTo(end,true);button.hidden=true}}
}
function historyShelf(){
 const ids=[...new Set([...Object.keys(positions).reverse(),...Object.keys(watched).reverse()])]
 const list=ids.map(byId).filter(Boolean)
 if(!list.length)return ''
 return `<div class=bar><h2>İzleme geçmişi</h2><button id="clear">Temizle</button></div>${['Yarım kalanlar','Bitirdiklerim'].map((title,i)=>{
 const part=list.filter(x=>i?watched[x.id]:positions[x.id])
 return part.length?`<h3>${title}</h3>${grid(part)}`:''
 }).join('')}`
}
// Festival is a device-only ballot using published originals, never student drafts.
const lineup=['18TldbneYzw','5LtnLDQ5g4I','BpclsF0lNCk']
function festivalInvite(){
 return `<button class="sc-ticket" onclick="festival()"><img loading="lazy" alt="" src="${poster(byId(lineup[2]))}"><span>${upLabel('Festival','#ff987c')}<strong>İlk gösterim</strong><small>3 kısa film · Deneme oylaması　↗</small></span></button>`
}
function festival(){
 window.tvTools?.visit(page,'festival')

 show(`<section class="sc-sheet sc-fest" style="--ink:#ff987c"><div class="sc-banner"><img src="${poster(byId(lineup[2]))}" alt="">${upLabel('Festival','#ff987c')}<h2>İlk gösterim</h2></div>
 <p>Üç filmden birini seç. Bu deneme oyu yalnızca bu cihazda saklanır. Seçimini değiştirmek için önce oyunu geri al.</p>
 <div class="sc-result"><span role="status" tabindex="-1"></span><button class="sc-undo" hidden>Oyumu geri al</button></div>
 ${lineup.map(id=>{const x=byId(id);return `<section class="sc-entry"><button class="sc-watch" onclick="film('${x.id}',true)" aria-label="${esc(x.title)} izle"><img src="${img(x)}" alt=""><span>▶</span></button><div><small>${esc(names[x.n])}</small><button class="sc-title" onclick="film('${x.id}')">${esc(x.title)}</button><button class="sc-action" onclick="voteFor('${id}')">Oy ver</button></div></section>`}).join('')}
 <h3>Öğrenci seçkisi</h3><p>Henüz onaylanmış öğrenci filmi yok. Seçkiyi yönetici onayından geçen filmlerle açacağız.</p></section>`)
 renderBallot()
}
function currentBallot(){
 const id=read('festival-originals-v1',null)
 return lineup.includes(id)?id:null
}
function renderBallot(){
 const sheet=document.querySelector('.sc-fest')
 if(!sheet)return
 const ballot=currentBallot()
 const status=sheet.querySelector('[role=status]')
 status.textContent=ballot?'Seçimin · '+byId(ballot).title:'Henüz oy vermedin.'
 const undo=sheet.querySelector('.sc-undo')
 undo.hidden=!ballot
 undo.onclick=()=>voteFor(null,ballot)
 sheet.querySelectorAll('.sc-action').forEach((btn,i)=>{
  const selected=ballot===lineup[i]
  btn.disabled=!!ballot
  btn.setAttribute('aria-pressed',String(selected))
  btn.textContent=selected?'✓ Oy verdin':ballot?'Seçilmedi':'Oy ver'
  btn.closest('.sc-entry').classList.toggle('sc-chosen',selected)
 })
}
function voteFor(id,previous){
 const sheet=document.querySelector('.sc-fest')
 if(!sheet)return
 const ballot=currentBallot()
 if(id===null ? !ballot||previous!==ballot : ballot||!lineup.includes(id))return renderBallot()
 if(!save('festival-originals-v1',id)){
  sheet.querySelector('[role=status]').textContent='Değişiklik kaydedilemedi. Tekrar dene.'
  return
 }
 renderBallot()
 sheet.querySelector('[role=status]').focus({preventScroll:true})
}
window.addEventListener('storage',e=>{
 if(e.key==='uphb-festival-originals-v1'||e.key===null)renderBallot()
})
