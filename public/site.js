(function(){
  // project accordion: one open at a time, first closed state
  var rows=[].slice.call(document.querySelectorAll('.row'));
  function setRow(r,open){r.classList.toggle('open',open);var b=r.querySelector('.rowbtn');b.setAttribute('aria-expanded',open);r.querySelector('.sign').textContent=open?'\u2013':'+';r.querySelector('.panel').hidden=!open;}
  rows.forEach(function(r){r.querySelector('.rowbtn').addEventListener('click',function(){var o=!r.classList.contains('open');rows.forEach(function(x){setRow(x,false)});setRow(r,o)})});
  if(rows[0])setRow(rows[0],true);

  // drone: starts behind the portrait, then zig-zags down the page as you scroll
  var d=document.getElementById('drone'),ph=document.getElementById('portrait');
  if(!d||!ph)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var x=0,y=0,vx=0,inited=false,lastS=window.scrollY;
  function box(){var r=(document.getElementById('card')||ph).getBoundingClientRect();return{cx:r.left+r.width*0.5+window.scrollX,cy:r.top+r.height*0.18+window.scrollY}}
  function tri(t){t=t%1;return t<.5?t*4-1:3-t*4} // triangle wave -1..1
  function target(){
    var b=box(),s=window.scrollY,vw=document.documentElement.clientWidth,vh=window.innerHeight;
    if(reduce)return{x:b.cx,y:b.cy};
    var k=Math.min(1,s/260);                      // 0 at top: hidden behind photo
    var amp=Math.min(vw*0.36,520)*k;
    var zig=tri(s/(vh*1.1))*amp;                  // one full zig-zag per ~1.1 screens
    var ty=Math.max(b.cy,s+vh*0.52);
    return{x:b.cx+(1-k)*0+zig*1 - (b.cx - vw/2)*k, y:b.cy+(ty-b.cy)*k};
  }
  function frame(){
    var t=target(),w=d.offsetWidth,h=d.offsetHeight;
    var nx=t.x-w/2,ny=t.y-h/2;
    if(!inited){x=nx;y=ny;inited=true;d.classList.add('on')}
    var px=x;x+=(nx-x)*.09;y+=(ny-y)*.09;vx=x-px;
    var tilt=Math.max(-14,Math.min(14,vx*1.6));
    d.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+tilt.toFixed(2)+'deg)';
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize',function(){inited=false});
  requestAnimationFrame(frame);
})();
