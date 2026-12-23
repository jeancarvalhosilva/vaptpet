/* rodapé: luz nos cartões e animações com Motion */
(function(){
  var M=window.Motion,anda=M&&!matchMedia('(prefers-reduced-motion: reduce)').matches,q=function(s,r){return (r||document).querySelector(s)},qs=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  qs('.pe .lz').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')},{passive:true})});
  var A=M&&M.animate,mola={type:'spring',stiffness:220,damping:19},ve=function(s,f,o){var e=typeof s==='string'?q(s):s;if(e)M.inView(e,f,Object.assign({amount:.6},o))};
  if(anda&&q('.f-t')){
    var l=q('.f-l'),tr=qs('i',l),v=[];l.style.opacity=0;
    ve('.f-t',function(){v=[A(l,{opacity:[0,1]},{duration:.1,delay:.15}),A(l,{x:[innerWidth*.4,0],skewX:[16,0]},{type:'spring',stiffness:95,damping:15,delay:.15}),A(tr,{scaleX:[.3,2.6,1],opacity:[0,1,.9]},{duration:1.5,times:[0,.4,1],delay:M.stagger(.06,{startDelay:.15})})];return function(){v.forEach(function(c){c.stop()});l.style.opacity=0}});
  }
  if(anda&&q('.f-p')){
    var P=q('.f-p'),cam=q('.cam2',P),rs=q('.ras2',P),car=q('.car',P),q2=q('.q2',P),T=cam.getTotalLength(),on=false,volta=null;
    var poe=function(v){var a=cam.getPointAtLength(v*T);car.style.left=a.x/5.2+'%';car.style.top=a.y/2.5+'%';rs.style.strokeDasharray=v*T+' '+(T+20)};
    var viaja=function(){if(!on||document.hidden){volta=setTimeout(viaja,600);return}
      A(q('.q1',P),{scale:[1,.88,1]},{duration:.4});A(car,{scale:[.2,1],opacity:[0,1]},{duration:.4,delay:.2});poe(.06);
      A(.06,innerWidth<600?.84:.94,{duration:2.1,delay:.45,ease:[.5,0,.2,1],onUpdate:poe,onComplete:function(){A(car,{scale:.2,opacity:0},{duration:.25});A(q2,{scale:[1,1.22,1]},{type:'spring',stiffness:300,damping:9});A(q('.onda2',P),{scale:[.6,2],opacity:[.9,0]},{duration:1});A(rs,{opacity:[1,0]},{duration:.7,delay:.8,onComplete:function(){rs.style.strokeDasharray='0 999';rs.style.opacity=1}});volta=setTimeout(viaja,2600)}})};
    new IntersectionObserver(function(e){on=e[0].isIntersecting},{threshold:.4}).observe(P);viaja();
  }
})();
