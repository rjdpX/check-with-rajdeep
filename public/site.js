(function(){
  // project accordion: one open at a time, first closed state
  var rows=[].slice.call(document.querySelectorAll('.row'));
  function setRow(r,open){r.classList.toggle('open',open);var b=r.querySelector('.rowbtn');b.setAttribute('aria-expanded',open);r.querySelector('.sign').textContent=open?'\u2013':'+';r.querySelector('.panel').hidden=!open;}
  rows.forEach(function(r){r.querySelector('.rowbtn').addEventListener('click',function(){var o=!r.classList.contains('open');rows.forEach(function(x){setRow(x,false)});setRow(r,o)})});
  if(rows[0])setRow(rows[0],true);


  // Just shipped: click a card to open its details
  var cards=[].slice.call(document.querySelectorAll('.lcard[data-ship]')),sds=[].slice.call(document.querySelectorAll('.sdp'));
  cards.forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();var p=document.getElementById('sd-'+c.getAttribute('data-ship')),open=p.hidden;
    sds.forEach(function(x){x.hidden=true});cards.forEach(function(x){x.classList.remove('on');x.setAttribute('aria-expanded','false');x.querySelector('.larrow').textContent='Details +'});
    if(open){p.hidden=false;c.classList.add('on');c.setAttribute('aria-expanded','true');c.querySelector('.larrow').textContent='Close \u2013';if(window.innerWidth<=820)p.scrollIntoView({behavior:'smooth',block:'start'})}})});

  // hero: slight scroll motion (headline lags, person sinks into the seam)
  var hero=document.querySelector('.hero1');
  if(hero&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
    var tt=hero.querySelector('.h-title'),ph=hero.querySelector('.h-photo'),tick=false;
    function hm(){tick=false;var y=Math.min(window.scrollY,hero.offsetHeight);
      tt.style.setProperty('--ty',(y*0.16).toFixed(1)+'px');tt.style.setProperty('--to',(1-y/hero.offsetHeight*0.6).toFixed(3));
      ph.style.setProperty('--py',(y*0.07).toFixed(1)+'px');}
    window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(hm)}},{passive:true});hm();
  }

  // section rail: a slim trajectory line with waypoints; the drone flies along it as you scroll
  var rail=document.getElementById('rail');
  if(!rail)return;
  var svg=document.getElementById('railsvg'),base=document.getElementById('railbase'),prog=document.getElementById('railprog'),
      nodesEl=document.getElementById('railnodes'),dr=document.getElementById('raildrone'),lab=document.getElementById('raillabel');
  var secs=[['top','Intro'],['research','Research'],['latest','Shipped'],['work','Work'],['experience','Experience'],['contact','Contact']]
    .map(function(a){return{el:document.getElementById(a[0]),name:a[1]}}).filter(function(s){return s.el});
  var H=400,CX=22,L=0,pts=[],nodeEls=[],fr=[];
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function layout(){
    var docH=document.documentElement.scrollHeight,vh=window.innerHeight,max=Math.max(1,docH-vh);
    H=Math.round(Math.min(460,Math.max(300,vh*0.58)));svg.setAttribute('height',H);svg.setAttribute('viewBox','0 0 60 '+H);
    fr=secs.map(function(s){return Math.min(1,(s.el.getBoundingClientRect().top+window.scrollY)/max)});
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
  function update(force){
    var max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight),p=Math.min(1,Math.max(0,window.scrollY/max));
    var target=lenAt(p);
    shown=reduce||force?target:shown+(target-shown)*.14;
    if(Math.abs(target-shown)<.3)shown=target;
    var pt=prog.getPointAtLength(shown),pt2=prog.getPointAtLength(Math.min(L,shown+2)),ang=Math.atan2(pt2.x-pt.x,pt2.y-pt.y)*-180/Math.PI*0.6;
    prog.style.strokeDashoffset=L-shown;
    dr.style.transform='translate('+(pt.x-19)+'px,'+(pt.y-11)+'px) rotate('+ang.toFixed(1)+'deg)';
    var vh=window.innerHeight,y=window.scrollY+vh*0.4,c=0;
    secs.forEach(function(s,i){if(s.el.getBoundingClientRect().top+window.scrollY<=y)c=i});
    if(c!==cur){cur=c;nodeEls.forEach(function(n,i){n.classList.toggle('on',i===c);n.classList.toggle('done',i<c)});lab.textContent=secs[c].name}
    if(!reduce&&Math.abs(target-shown)>0)requestAnimationFrame(function(){update()});
  }
  window.addEventListener('scroll',function(){update()},{passive:true});
  window.addEventListener('resize',layout);window.addEventListener('load',layout);
  layout();
})();
