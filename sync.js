// Стандартные контролы (как show.geohax.pro/sber) для группы видео; ведущее = макет [data-lead].
// Мобильный (02.12 20:35, чёрный экран на телефоне): iOS Safari не грузит видео заранее и не шлёт canplaythrough →
// старт сразу (autoplay muted playsinline в HTML), постер-кадр, ожидание только loadeddata (≤4 с), запуск по первому касанию.
document.querySelectorAll('[data-grp]').forEach(sec=>{
  const vs=[...sec.querySelectorAll('video')],L=sec.querySelector('[data-lead]'),FPS=+sec.dataset.fps||30,NF=+sec.dataset.nf||900,F=1/FPS;
  const ctl=sec.querySelector('.ctl');
  vs.forEach(v=>{v.loop=false;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','')});
  const dur=()=>(isFinite(L.duration)&&L.duration)||NF/FPS;
  const set=s=>{s=Math.min(Math.max(0,s),dur()-0.001);vs.forEach(v=>{try{v.currentTime=s}catch(e){}})};
  const play=()=>Promise.all(vs.map(v=>v.play().catch(()=>{})));
  const pause=()=>vs.forEach(v=>v.pause());
  const go=()=>{pause();set(0);play()};
  const step=d=>{pause();set(L.currentTime+d)};
  L.addEventListener('ended',go);
  vs.filter(v=>v!==L).forEach(v=>v.addEventListener('ended',()=>{if(!L.ended&&dur()-L.currentTime>0.2){v.currentTime=L.currentTime;if(!L.paused)v.play().catch(()=>{})}}));
  const tl=document.createElement('div');tl.className='tl';const r=document.createElement('input');r.type='range';r.min=0;r.max=NF-1;r.step=1;r.value=0;r.setAttribute('aria-label','Перемотка');
  const tm=document.createElement('span');tm.className='t';tl.append(r,tm);ctl.before(tl);
  let drag=false;r.addEventListener('input',()=>{drag=true;pause();set(r.value/FPS+0.001)});r.addEventListener('change',()=>{drag=false});
  const b=(t,f,ti)=>{const e=document.createElement('button');e.textContent=t;e.title=ti||t;e.onclick=f;ctl.appendChild(e);return e};
  b('⏯ Пауза',()=>{L.paused?(vs.forEach(v=>{v.currentTime=L.currentTime}),play()):pause()},'Пуск / пауза');
  b('⏮ С начала',go);b('◀ кадр',()=>step(-F));b('кадр ▶',()=>step(F));b('−1 с',()=>step(-1));b('+1 с',()=>step(1));
  const sl=b('0,5×',()=>{const k=L.playbackRate===1?0.5:1;vs.forEach(v=>v.playbackRate=k);sl.setAttribute('aria-pressed',k!==1)},'Скорость 0,5×');
  const st=sec.querySelector('.stage');
  b('⛶ Во весь экран',()=>{const f=st.requestFullscreen||st.webkitRequestFullscreen;if(f)f.call(st);else if(L.webkitEnterFullscreen)L.webkitEnterFullscreen()});
  const upd=()=>{const f=Math.min(NF-1,Math.round(L.currentTime*FPS));if(!drag)r.value=f;tm.textContent=L.currentTime.toFixed(2)+' / '+dur().toFixed(2)+' с · кадр '+f;requestAnimationFrame(upd)};upd();
  const ld=v=>new Promise(r=>v.readyState>=2?r():v.addEventListener('loadeddata',r,{once:true}));
  Promise.race([Promise.all(vs.map(ld)),new Promise(r=>setTimeout(r,4000))]).then(go);
  sec.go=go;
});
// запасной старт: первое касание/клик по странице запускает всё, что стоит (iOS в режиме энергосбережения блокирует autoplay)
const kick=()=>{document.querySelectorAll('video').forEach(v=>{if(v.paused)v.play().catch(()=>{})});document.removeEventListener('touchstart',kick);document.removeEventListener('click',kick)};
document.addEventListener('touchstart',kick,{once:true,passive:true});document.addEventListener('click',kick,{once:true});
