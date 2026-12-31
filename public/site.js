(function(){
  // project accordion: one open at a time, first closed state
  var rows=[].slice.call(document.querySelectorAll('.row'));
  function setRow(r,open){r.classList.toggle('open',open);var b=r.querySelector('.rowbtn');b.setAttribute('aria-expanded',open);r.querySelector('.sign').textContent=open?'\u2013':'+';r.querySelector('.panel').hidden=!open;}
  rows.forEach(function(r){r.querySelector('.rowbtn').addEventListener('click',function(){var o=!r.classList.contains('open');rows.forEach(function(x){setRow(x,false)});setRow(r,o)})});
  if(rows[0])setRow(rows[0],true);


  // Just shipped: auto-playing slideshow, click for details
  var show=document.getElementById('show');
  if(show){
    var slides=[].slice.call(show.querySelectorAll('.slide')),tabs=[].slice.call(show.querySelectorAll('.stab')),n=slides.length,si=0,
        count=show.querySelector('.show-count'),sds=[].slice.call(document.querySelectorAll('.sdp')),more=[].slice.call(show.querySelectorAll('.s-more')),
        reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,hover=false,inview=false,detail=null;
    if(reduce)show.classList.add('static');
    var months=['Dec 2026','Nov 2026','Jun 2026'];
    function setPause(){show.classList.toggle('paused',hover||!inview||!!detail)}
    function showDetail(k){sds.forEach(function(x){x.hidden=x.id!=='sd-'+k});}
    function syncMore(){more.forEach(function(b){var on=detail&&b.getAttribute('data-ship')===detail;b.setAttribute('aria-expanded',on?'true':'false');b.querySelector('span').textContent=on?'Close':'Details';b.querySelector('i').textContent=on?'\u2013':'+'})}
    function go(i){
      i=(i+n)%n;if(i===si)return;var prev=slides[si];prev.classList.remove('on');prev.classList.add('out');setTimeout(function(){prev.classList.remove('out')},800);
      si=i;slides[si].classList.add('on');
      tabs.forEach(function(t,k){t.classList.remove('on');t.setAttribute('aria-selected',k===si?'true':'false')});void show.offsetWidth;tabs[si].classList.add('on');
      count.textContent='0'+(si+1)+' / 0'+n+' \u00b7 '+months[si].toUpperCase();
      if(detail){detail=slides[si].querySelector('.s-more').getAttribute('data-ship');showDetail(detail);syncMore()}
    }
    count.textContent='01 / 0'+n+' \u00b7 '+months[0].toUpperCase();
    tabs.forEach(function(t,k){t.addEventListener('click',function(){if(k===si){tabs[k].classList.remove('on');void show.offsetWidth;tabs[k].classList.add('on')}else go(k)});
      t.querySelector('.stab-bar i').addEventListener('animationend',function(){if(k===si&&!reduce)go(si+1)})});
    show.querySelector('.sprev').addEventListener('click',function(){go(si-1)});show.querySelector('.snext').addEventListener('click',function(){go(si+1)});
    more.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-ship');detail=(detail===k)?null:k;showDetail(detail||'');syncMore();setPause();
      if(detail){var d=document.getElementById('sd-'+detail);setTimeout(function(){var r=d.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)d.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})},60)}})});
    show.addEventListener('mouseenter',function(){hover=true;setPause()});show.addEventListener('mouseleave',function(){hover=false;setPause()});
    show.addEventListener('focusin',function(){hover=true;setPause()});show.addEventListener('focusout',function(){hover=false;setPause()});
    show.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(si+1);else if(e.key==='ArrowLeft')go(si-1)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&detail){detail=null;showDetail('');syncMore();setPause()}});
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){inview=es[0].isIntersecting;setPause()},{threshold:.35}).observe(show)}else{inview=true;setPause()}
  }

  // hero: slight scroll motion, eased so it glides instead of stepping with the wheel
  var hero=document.querySelector('.hero1');
  if(hero&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
    var tt=hero.querySelector('.h-title'),pimg=hero.querySelector('.h-photo img'),hy=0,hraf=0;
    function hframe(){hraf=0;var t=Math.min(window.scrollY,hero.offsetHeight);hy+=(t-hy)*0.1;if(Math.abs(t-hy)<0.15)hy=t;
      tt.style.transform='translate3d(0,'+(hy*0.16).toFixed(2)+'px,0)';pimg.style.transform='translate3d(0,'+(hy*0.07).toFixed(2)+'px,0)';
      if(hy!==t)hraf=requestAnimationFrame(hframe)}
    window.addEventListener('scroll',function(){if(!hraf)hraf=requestAnimationFrame(hframe)},{passive:true});
  }

  // section rail: a slim trajectory line with waypoints; the drone flies along it as you scroll
  var rail=document.getElementById('rail');
  if(!rail)return;
  var svg=document.getElementById('railsvg'),base=document.getElementById('railbase'),prog=document.getElementById('railprog'),
      nodesEl=document.getElementById('railnodes'),dr=document.getElementById('raildrone'),lab=document.getElementById('raillabel');
  var secs=[['top','Intro'],['research','Research'],['latest','Shipped'],['work','Work'],['experience','Experience'],['contact','Contact']]
    .map(function(a){return{el:document.getElementById(a[0]),name:a[1]}}).filter(function(s){return s.el});
  var H=400,CX=22,L=0,pts=[],nodeEls=[],fr=[],tops=[],rraf=0;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function layout(){
    var docH=document.documentElement.scrollHeight,vh=window.innerHeight,max=Math.max(1,docH-vh);
    H=Math.round(Math.min(460,Math.max(300,vh*0.58)));svg.setAttribute('height',H);svg.setAttribute('viewBox','0 0 60 '+H);
    tops=secs.map(function(s){return s.el.getBoundingClientRect().top+window.scrollY});fr=tops.map(function(t){return Math.min(1,t/max)});
    fr[0]=0;
    // gentle S-curve through the waypoints (alternating offsets), like a smoothed trajectory
    pts=fr.map(function(f,i){return[CX+(i%2?6:-6)*(i===0||i===secs.length-1?0:1),f*(H-16)+8]});
    var d='M'+pts[0][0]+' '+pts[0][1];
    for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],my=(a[1]+b[1])/2;d+=' C'+a[0]+' '+my.toFixed(1)+' '+b[0]+' '+my.toFixed(1)+' '+b[0]+' '+b[1].toFixed(1)}
    base.setAttribute('d',d);prog.setAttribute('d',d);L=prog.getTotalLength();prog.style.strokeDasharray=L;
    nodesEl.innerHTML='';nodeEls=secs.map(function(s,i){var a=document.createElement('a');a.href='#'+s.el.id;a.className='rn';a.setAttribute('aria-label',s.name);
      a.style.left=pts[i][0]+'px';a.style.top=pts[i][1]+'px';a.innerHTML='<i></i><b>'+s.name+'</b>';nodesEl.appendChild(a);return a});
    update(true);
  }
  var cur=-1,shown=0;
  function lenAt(p){ // fraction of scroll -> length along the path, piecewise between waypoints
    var k=0;while(k<fr.length-2&&p>fr[k+1])k++;
    var seg=Math.max(1e-6,fr[k+1]-fr[k]),t=Math.min(1,Math.max(0,(p-fr[k])/seg));
    return L*((k+t)/(fr.length-1));
  }
  function update(force){rraf=0;
    var max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight),p=Math.min(1,Math.max(0,window.scrollY/max));
    var target=lenAt(p);
    shown=reduce||force?target:shown+(target-shown)*.14;
    if(Math.abs(target-shown)<.3)shown=target;
    var pt=prog.getPointAtLength(shown),pt2=prog.getPointAtLength(Math.min(L,shown+2)),ang=Math.atan2(pt2.x-pt.x,pt2.y-pt.y)*-180/Math.PI*0.6;
    prog.style.strokeDashoffset=L-shown;
    dr.style.transform='translate('+(pt.x-19)+'px,'+(pt.y-11)+'px) rotate('+ang.toFixed(1)+'deg)';
    var vh=window.innerHeight,y=window.scrollY+vh*0.4,c=0;
    tops.forEach(function(t,i){if(t<=y)c=i});
    if(c!==cur){cur=c;nodeEls.forEach(function(n,i){n.classList.toggle('on',i===c);n.classList.toggle('done',i<c)});lab.textContent=secs[c].name}
    if(!reduce&&Math.abs(target-shown)>0&&!rraf)rraf=requestAnimationFrame(function(){update()});
  }
  window.addEventListener('scroll',function(){if(!rraf)rraf=requestAnimationFrame(function(){update()})},{passive:true});
  window.addEventListener('resize',layout);window.addEventListener('load',layout);
  layout();
})();
