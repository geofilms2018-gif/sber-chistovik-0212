// Стандартные контролы (как show.geohax.pro/sber) для группы видео: ведущее = макет [data-lead].
// Синхрон без перемоток во время показа; пауза/перемотка/кадр двигают все видео группы; петля — перезапуск всех на стыке.
document.querySelectorAll('[data-grp]').forEach(sec=>{
  const vs=[...sec.querySelectorAll('video')],L=sec.querySelector('[data-lead]'),FPS=+sec.dataset.fps||30,NF=+sec.dataset.nf||900,F=1/FPS;
  const ctl=sec.querySelector('.ctl');vs.forEach(v=>{v.loop=false;v.muted=true});
  const dur=()=>L.duration||NF/FPS;
  const set=s=>{s=Math.min(Math.max(0,s),dur()-0.001);vs.forEach(v=>{v.currentTime=s})};
  const play=()=>Promise.all(vs.map(v=>v.play())).catch(()=>{});
  const pause=()=>vs.forEach(v=>v.pause());
  const go=()=>{pause();set(0);play()};
  const step=d=>{pause();set(L.currentTime+d)};
  L.addEventListener('ended',()=>{if(!sec.stop)go()});
  vs.filter(v=>v!==L).forEach(v=>v.addEventListener('ended',()=>{if(!L.ended&&dur()-L.currentTime>0.2){v.currentTime=L.currentTime;if(!L.paused)v.play()}}));
  const tl=document.createElement('div');tl.className='tl';const r=document.createElement('input');r.type='range';r.min=0;r.max=NF-1;r.step=1;r.value=0;r.setAttribute('aria-label','Перемотка');
  const tm=document.createElement('span');tm.className='t';tl.append(r,tm);ctl.before(tl);
  let drag=false;r.addEventListener('input',()=>{drag=true;pause();set(r.value/FPS+0.001)});r.addEventListener('change',()=>{drag=false});
  const b=(t,f,ti)=>{const e=document.createElement('button');e.textContent=t;e.title=ti||t;e.onclick=f;ctl.appendChild(e);return e};
  b('⏯ Пауза',()=>{L.paused?(vs.forEach(v=>{v.currentTime=L.currentTime}),play()):pause()},'Пуск / пауза');
  b('⏮ С начала',go);b('◀ кадр',()=>step(-F));b('кадр ▶',()=>step(F));b('−1 с',()=>step(-1));b('+1 с',()=>step(1));
  const sl=b('0,5×',()=>{const k=L.playbackRate===1?0.5:1;vs.forEach(v=>v.playbackRate=k);sl.setAttribute('aria-pressed',k!==1)},'Скорость 0,5×');
  const st=sec.querySelector('.stage');
  b('⛶ Во весь экран',()=>{(st.requestFullscreen||st.webkitRequestFullscreen).call(st)});
  const upd=()=>{const f=Math.min(NF-1,Math.round(L.currentTime*FPS));if(!drag)r.value=f;tm.textContent=L.currentTime.toFixed(2)+' / '+dur().toFixed(2)+' с · кадр '+f;requestAnimationFrame(upd)};upd();
  sec.go=go;sec.ready=()=>Promise.all(vs.map(v=>new Promise(r=>v.readyState>3?r():v.addEventListener('canplaythrough',r,{once:true}))));
  sec.ready().then(go);
});
