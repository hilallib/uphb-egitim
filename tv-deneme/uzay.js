// UP-HB gece sahnesi: uzaktaki yıldızlar, ışık yolları ve öndeki hologramlar.
(() => {
  const c=document.querySelector('#uzay'), ctx=c.getContext('2d');
  if(!ctx)return;
  const colors=['#00fff4','#df66bf','#6584ff'];
  const planes=[[.105,.206,98,-.21,0],[.87,.71,128,.19,1],[.79,.15,61,-.13,2],
    [.44,.846,72,.16,0],[.027,.61,44,-.32,1],[.965,.417,89,.25,2]];
  let w,h,mobile,stars,raf=0,prev=0,time=0,px=0,py=0,tx=0,ty=0;
  let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){
    const reset=w!==innerWidth;
    w=innerWidth;h=innerHeight;mobile=w<801;
    const d=Math.min(devicePixelRatio||1,mobile?1.2:1.6);
    c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);
    if(reset)stars=Array.from({length:Math.min(480,Math.round(w*.33))},(_,i)=>[
      Math.random(),Math.random(),Math.random(),Math.random()*6,i%9===0?colors[i%3+Math.floor(i/9)%3]:i%2?'#ccd6ff':'#fff6e5'
    ]);
    paint();
  }
  // UP-HB TV genel sahnesi. Çizgiler, yıldızlar ve paneller aynı saatle durur.
  function orbits(t){
    const small=w<=600, scale=small?1.65:1;
    ctx.save();
    ctx.translate(w*(1-scale)/2,0);
    ctx.scale(w*scale/1400,h/900);
    ctx.lineWidth=1/Math.max(.4,Math.sqrt(w*scale*h/1260000));
    ctx.lineCap='round';
    for(const [angle,a,b,color,duration] of [[-23,930,277,colors[0],24],[20,978,301,'#ef73cb',-31]]){
      const angleRad=angle*Math.PI/180;
      ctx.strokeStyle=color;
      ctx.globalAlpha=small?.14:.2;
      ctx.beginPath();ctx.ellipse(720,435,a,b,angleRad,0,2*Math.PI);ctx.stroke();
      const pos=t*2*Math.PI/duration+(angle<0?2.8:0);
      ctx.globalAlpha=small?.48:.68;
      ctx.beginPath();ctx.ellipse(720,435,a,b,angleRad,pos,pos+.36);ctx.stroke();
      ctx.beginPath();ctx.ellipse(720,435,a,b,angleRad,pos+.48,pos+.5);ctx.stroke();
    }
    ctx.restore();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    const t=time,sy=scrollY;
    orbits(t);
    for(const [u,v,z,f,color] of stars){
      const x=u*w+Math.sin(t*.35+f)*z*10+px*z*16;
      const y=((v*h-t*(2+7*z)-sy*.065*z+py*z*14)%(h+12)+h+12)%(h+12)-6;
      const r=.45+z*z*1.15;
      ctx.globalAlpha=(.22+.52*z)*(.76+.24*Math.sin(f+t*1.6));
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      if(z>.95){ctx.globalAlpha*=.4;ctx.fillRect(x-4,y-.45,8,.9);ctx.fillRect(x-.45,y-4,.9,8)}
    }
    for(let i=0;i<2;i++){
      const y=h*(.78+i*.17)+Math.sin(t*.17+i)*h*.075;
      const k=colors[i],p=(t*.075+i*.51)%1;
      const glow=ctx.createLinearGradient(0,0,w,0);
      glow.addColorStop(0,k+'33');glow.addColorStop(Math.max(0,p-.13),k+'44');glow.addColorStop(p,k+'cd');glow.addColorStop(Math.min(1,p+.13),k+'44');glow.addColorStop(1,k+'33');
      ctx.globalAlpha=.72;ctx.beginPath();ctx.moveTo(-5,y);
      ctx.bezierCurveTo(.34*w,y+(i?-.39:.39)*h,.68*w,y+(i?.27:-.28)*h,w+5,y-h*.13);
      ctx.strokeStyle=glow;ctx.lineWidth=1.1;ctx.stroke();
    }
    planes.forEach(([u,v,b,a,k],i)=>{
      if(mobile&&i===3)return;
      const s=b*(mobile?.5:Math.min(1.2,w/1250)),phase=t*.32+i*2;
      const x=w*u+Math.sin(phase)*s*.36+px*s*.32;
      const y=((h*v+Math.sin(phase*.8+i)*s*.26-sy*(.07+i*.012)+py*20+90)%(h+180)+h+180)%(h+180)-90;
      ctx.save();ctx.translate(x,y);ctx.rotate(a+.14*Math.sin(phase));
      ctx.transform(.86+.14*Math.cos(phase),.09*Math.cos(phase),.22*Math.sin(phase),1,0,0);
      const col=colors[k];ctx.strokeStyle=col;ctx.fillStyle=col;
      ctx.globalAlpha=.1;ctx.fillRect(-s/2,-s*.31,s,s*.62);
      ctx.shadowColor=col;ctx.shadowBlur=10;ctx.lineWidth=1.2;
      ctx.globalAlpha=.57+.18*Math.sin(phase);ctx.strokeRect(-s/2,-s*.31,s,s*.62);
      ctx.restore();
    });
    ctx.globalAlpha=1;
  }
  function loop(ms){
    raf=requestAnimationFrame(loop);
    if(ms-prev<32)return;
    time+=Math.min(64,ms-prev)/1000;prev=ms;
    px+=(tx-px)*.06;py+=(ty-py)*.06;paint();
  }
  function update(){
    cancelAnimationFrame(raf);
    if(!stopped&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  addEventListener('pointermove',e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5},{passive:true});
  addEventListener('resize',size);
  addEventListener('sinema-hareket',e=>{stopped=e.detail;update()});
  document.addEventListener('visibilitychange',update);
  size();update();
})();
