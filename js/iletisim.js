(() => {
  const action = document.createElement('a')
  const subject = document.title.split(/ [·|] /)[0]
  const url = 'https://wa.me/905324363068?text=' + encodeURIComponent('Merhaba, ' + subject + ' hakkında bilgi almak istiyorum.')
  document.querySelectorAll('a[data-whatsapp]').forEach(a => a.href = url)
  action.href = url
  action.id = 'hb-contact'
  action.target = '_blank'
  action.rel = 'noopener noreferrer'
  action.setAttribute('aria-label','WhatsApp ile iletişim')
  action.innerHTML = `
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path fill="none" stroke="white" stroke-width="2" d="M5 22a12.6 12.6 0 1 1 4.8 5L3 29Z"/>
      <path fill="white" d="M10 9q1-1 2 0l1.8 4q.3.5-1.4 2c1.4 2.5 2.9 3.7 5.2 4.6l1.8-2q.4-.4 1 0l3.5 1.7c.6 4-3.4 5-6.8 3.5C10 20 5.5 12.4 10 9Z"/>
    </svg>`
  const style = document.createElement('style')
  style.textContent = `
  #hb-contact{position:fixed;right:25px;bottom:calc(24px + env(safe-area-inset-bottom));width:50px;height:50px;z-index:990;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 34% 22%,#32e695,#008859 75%);box-shadow:0 0 0 1px #baffecb0,0 0 24px #05ec9866,0 6px 22px #0009;transition:transform .35s}
  img.wa-academy{box-sizing:border-box;object-fit:contain;background:transparent;padding:0;width:26px;height:26px;flex:none;filter:drop-shadow(0 1px 1px #07072266)}
  #hb-contact svg{width:67%;height:67%}
  #hb-contact:before{content:'';position:absolute;inset:24% -19%;border:1px solid #93ffe78c;border-radius:50%;transform:rotate(-34deg);pointer-events:none}
  #hb-contact:is(:hover,:focus-visible,.moving){transform:translateY(-4px) scale(1.06)}
  #hb-contact:focus-visible{outline:2px solid white;outline-offset:5px}
  #hb-contact.academy{width:92px;height:98px;right:30px;bottom:36px;background:none;box-shadow:none}
  #hb-contact.academy:before{display:none}
  #hb-contact img{position:absolute;width:76%;height:auto;aspect-ratio:1;max-width:none;box-sizing:border-box;padding:0;object-fit:contain;background:transparent;filter:drop-shadow(0 1px 2px #07162e73);pointer-events:none}
  #hb-contact.academy svg{position:absolute;width:30px;height:30px;padding:4px;box-sizing:border-box;background:#008654;border-radius:50%;box-shadow:0 0 18px #32ffb788;bottom:1px;right:0;border:1px solid #ffffffa6}
  body:has(#ffcDugme) #hb-contact{bottom:124px}
  body:has(#ffcPanel:not([hidden]),#mobileMenu.open,.holo-lb.show,dialog[open]) #hb-contact{visibility:hidden}
  @media(max-width:860px){
    #hb-contact{width:44px;height:44px;right:18px}
    #hb-contact.academy{width:63px;height:68px;right:20px}
    #hb-contact.academy svg{width:22px;height:22px;right:-1px}
    body:has(.cerez) #hb-contact.academy{bottom:25px;height:62px}
  }
  /* Sağ alt köşeyi PDF eklentisine, Sophia'nın üstünü iletişime ayır. */
  @media(min-width:861px), (hover:hover) and (pointer:fine){
    #hb-contact{bottom:112px}
    #hb-contact.academy{bottom:112px}
    body:has(#ffcDugme) #hb-contact{bottom:204px}
  }
  @media(max-width:860px) and (hover:hover) and (pointer:fine){
    body:has(.cerez) #hb-contact{bottom:24px;right:108px}
    body:has(.cerez) #hb-contact.academy{bottom:28px;right:108px}
  }
  @media(max-width:860px){
    body:has(#ffcDugme) #hb-contact.academy{bottom:116px;right:20px}
    body:has(#ffcDugme) .cerez{bottom:210px}
  }
  @media(min-width:561px) and (max-width:860px){
    body:has(#ffcDugme) #hb-contact.academy{bottom:202px}
    body:has(#ffcDugme) .cerez{bottom:296px}
  }
  #hb-contact.academy:after{content:'';position:absolute;top:28%;left:10%;width:21%;aspect-ratio:1;background:white;clip-path:polygon(50% 0,56% 43%,100% 50%,56% 57%,50% 100%,44% 57%,0 50%,44% 43%);opacity:0;pointer-events:none}
  @keyframes hb-glint{0%,100%{opacity:0;transform:scale(.2) rotate(-20deg)}40%{opacity:1;transform:scale(1) rotate(10deg)}}
  @media(prefers-reduced-motion:no-preference){
    #hb-contact.academy:is(:hover,:focus-visible,.moving):after{animation:hb-glint 1.35s ease-in-out}
  }
  @media(prefers-reduced-motion:reduce){#hb-contact:is(:hover,:focus-visible,.moving){transform:none}}
  `
  document.head.append(style)
  document.body.append(action)
  let timer
  function reveal(){
    action.classList.add('moving')
    clearTimeout(timer)
    timer=setTimeout(()=>action.classList.remove('moving'),1500)
  }
  window.addEventListener('scroll',reveal,{passive:true})
  if(location.hash==='#basvuru'){
    document.getElementById('iletisim')?.scrollIntoView()
    reveal()
  }
  const academy = new Image()
  academy.alt = ''
  academy.onload = () => {
    action.classList.add('academy')
    action.prepend(academy)
  }
  academy.src = '/assets/logo.svg#svgView(viewBox(285,285,630,630))'
})()
