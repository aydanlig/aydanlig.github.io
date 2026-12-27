// Live counters as a split-flap departure board: portraits (estimate 1,360 on 24.11.2026, +10/week), followers (data/followers.json), past events (js/termine.js)
(function(){
  var base=1360, t0=Date.UTC(2026,10,24), perMs=10/(7*864e5);
  var portraits=function(){return Math.floor(base+(Date.now()-t0)*perMs)};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tile(ch){return '<span class="u"><i>'+ch+'</i></span><span class="l"><i>'+ch+'</i></span>'}
  // flip one tile from its current character to `next`
  function flip(d,next){
    var prev=d.dataset.c||'';
    if(prev===next)return; d.dataset.c=next;
    if(reduce){d.innerHTML=tile(next);return}
    d.classList.remove('go');
    d.innerHTML='<span class="u"><i>'+next+'</i></span><span class="l"><i>'+prev+'</i></span><span class="fu"><i>'+prev+'</i></span><span class="fl"><i>'+next+'</i></span>';
    void d.offsetWidth; d.classList.add('go');
    setTimeout(function(){if(d.dataset.c===next)d.innerHTML=tile(next)},280);
  }
  // show a number: tiles match its length, blanks (not zeros) in front while counting up
  function show(el,v,len){
    var s=String(v), n=Math.max(len||0,s.length);
    while(el.children.length<n){var d=document.createElement('span');d.className='d';d.innerHTML=tile('');el.insertBefore(d,el.firstChild)}
    while(el.children.length>n)el.removeChild(el.firstChild);
    s=s.padStart(n,' ').replace(/ /g,'');
    var pad=n-s.length;
    [].forEach.call(el.children,function(d,i){flip(d,i<pad?'':s[i-pad])});
  }
  // count from the current value up (or down) to v
  function set(el,v){
    v=+v; if(isNaN(v))return;
    el.setAttribute('aria-label',v);
    var from=+el.dataset.v||0, len=String(v).length;
    el.dataset.v=v;
    if(reduce||from===v){show(el,v,len);return}
    var start=performance.now(), dur=from?900:2000, last=null;
    (function step(now){
      var p=Math.min(1,(now-start)/dur), e=1-Math.pow(1-p,4), cur=Math.round(from+(v-from)*e);
      if(cur!==last&&(!step.t||now-step.t>110||p===1)){show(el,cur,len);last=cur;step.t=now}
      if(p<1||last!==v)requestAnimationFrame(step);
    })(start);
  }
  // the right numbers are there from the start, without waiting for the animation
  function pastEvents(){var td=new Date().toISOString().slice(0,10);return window.TERMINE?window.TERMINE.filter(function(e){return e.date<td&&!e.cancelled&&!e.pending}).length:null}
  function init(el){
    var k=el.dataset.count, v=k==='portraits'?portraits():k==='events'?pastEvents():null;
    if(v===null)v=parseInt(el.textContent,10)||0;
    el.setAttribute('aria-label',v);el.dataset.v=v;
    el.innerHTML=String(v).split('').map(function(c){return '<span class="d" data-c="'+c+'">'+tile(c)+'</span>'}).join('');
  }
  function followers(f){fetch('/data/followers.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){f.forEach(function(el){set(el,j.total)});var p=j.platforms||{},b=document.querySelector('#sechs-jahre .ib');if(b){var en=b.dataset.en==='1';b.dataset.tip='Instagram '+p.instagram+' + YouTube '+p.youtube+' + Substack '+p.substack+(en?'. Updates automatically.':'. Aktualisiert sich automatisch.')}}).catch(function(){})}
  function start(){
    if(!reduce)box.querySelectorAll('[data-count]').forEach(function(el){el.dataset.v='0'});   // count up once
    document.querySelectorAll('[data-count="portraits"]').forEach(function(el){set(el,portraits());setInterval(function(){set(el,portraits())},60000)});
    var f=document.querySelectorAll('[data-count="followers"]');
    if(f.length){followers(f);setInterval(function(){followers(f)},120000)}
    var ev=document.querySelectorAll('[data-count="events"]'), n=pastEvents();
    if(n!==null)ev.forEach(function(el){set(el,n)});
  }
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#sechs-jahre .ib'))e.preventDefault()});
  var box=document.querySelector('.live-counters');
  if(!box)return;
  box.querySelectorAll('[data-count]').forEach(init);
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();start()}});io.observe(box)}else start();
})();
