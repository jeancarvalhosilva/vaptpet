/* VaptPet: comportamento do site. Animações com Motion (assets/motion.min.js). */
(function(){
  var $=function(id){return document.getElementById(id)};
  var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches, raiz=document.documentElement;

  /* barra do celular e voltar ao topo */
  var acoes=[].slice.call(document.querySelectorAll('main .btn.js-zap')),topo=$('topo'),barra=$('barra'),her=$('hero'),btn=her.querySelector('.btn'),tb=$('topo-btn'),tp=$('topo-prog'),marcado=false;
  function rolar(){
    marcado=false;var y=scrollY,max=raiz.scrollHeight-innerHeight,on=btn.getBoundingClientRect().bottom<0&&y<max-280&&!acoes.some(function(b){var r=b.getBoundingClientRect();return r.top<innerHeight-20&&r.bottom>64});
    barra.classList.toggle('on',on);document.body.classList.toggle('com-barra',on&&getComputedStyle(barra).display!=='none');
    tb.classList.toggle('on',y>innerHeight*.5);tp.style.strokeDashoffset=(150.8*(1-(max>0?Math.min(y/max,1):0))).toFixed(1);topo.classList.toggle('rolou',y>8);
  }
  addEventListener('scroll',function(){if(!marcado){marcado=true;requestAnimationFrame(rolar)}},{passive:true});addEventListener('resize',rolar);rolar();
  tb.addEventListener('click',function(){scrollTo({top:0,behavior:reduz?'auto':'smooth'});document.querySelector('.marca').focus({preventScroll:true})});

  /* animações: cada passo é [fase, classes, duração]; o CSS faz o movimento.
     Rodam só na tela e param no botão; com "reduzir movimento", fica o quadro final do HTML */
  function cena(id,passos){
    var el=$(id),btn=el.parentNode.querySelector('.pausa'),base=el.className.replace(/ f\d/g,''),i=0,t=null,visto=false,parado=false;
    function mostra(){var p=passos[i];el.dataset.p=p[0];for(var c=base,k=1;k<=p[1];k++)c+=' f'+k;el.className=c}
    function anda(){clearTimeout(t);if(!visto||parado)return;t=setTimeout(function(){i=(i+1)%passos.length;mostra();anda()},passos[i][2])}
    mostra();
    new IntersectionObserver(function(e){visto=e[0].isIntersecting;anda()},{threshold:.35}).observe(el);
    btn.addEventListener('click',function(){parado=!parado;btn.setAttribute('aria-pressed',parado);btn.setAttribute('aria-label',btn.getAttribute('aria-label').replace(parado?'Pausar':'Continuar',parado?'Continuar':'Pausar'));anda()});
  }
  if(!reduz&&'IntersectionObserver' in window)
    cena('cena2',[[0,0,900],[1,0,850],[2,0,1100],[3,0,850],[4,0,1100],[5,0,800],[6,0,1300],[7,0,3800]]);

  /* Motion (antigo Framer Motion). Sem a biblioteca, ou com "reduzir movimento", a página fica no quadro final */
  var M=window.Motion,mola={type:'spring',stiffness:240,damping:22},q=function(s,r){return (r||document).querySelector(s)},qs=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  function roteiro(el,btn,preparar,passos){
    var visto=false,parado=false;
    btn.addEventListener('click',function(){parado=!parado;btn.setAttribute('aria-pressed',parado);btn.setAttribute('aria-label',btn.getAttribute('aria-label').replace(parado?'Pausar':'Continuar',parado?'Continuar':'Pausar'))});
    new IntersectionObserver(function(e){visto=e[0].isIntersecting},{threshold:.2}).observe(el);
    function dorme(ms){return new Promise(function(r){setTimeout(r,ms)})}
    async function pausa(ms){await dorme(ms);while(!visto||parado||document.hidden)await dorme(160)}
    preparar();
    (async function(){for(;;){await pausa(250);await passos(pausa);preparar(true);await pausa(550)}})();
  }
  var some=function(e){M.animate(e,{opacity:0,y:-10},{duration:.35})},
      entra=function(e,x,y){return M.animate(e,{opacity:[0,1],x:[x||0,0],y:[y||0,0],scale:[.9,1]},mola)};
  if(M&&!reduz){
    /* abertura: um toque, o aviso se monta, o tutor responde, o Pix entra */
    var h0=$('palco0'),a0=q('.av0',h0),a1=q('.av1',h0),a2=q('.av2',h0),a3=q('.av3',h0),campos=qs('i',a1),env=q('small',a1),pago=q('em',a3),valor=$('valor');
    M.animate(q('.moldura',h0),{scale:[.95,1]},{duration:1,ease:[.2,.75,.15,1]});
    roteiro(h0,q('.pausa',h0),function(sai){
      if(sai)[a1,a2,a3].forEach(some);else [a0,a1,a2,a3].forEach(function(e){e.style.opacity=0});
    },async function(pausa){
      campos.forEach(function(c){c.style.color='transparent';c.style.background='rgba(13,26,36,.12)'});env.style.opacity=0;pago.style.opacity=0;valor.textContent='R$ 0,00';
      entra(a0,0,26);await pausa(1300);
      a0.classList.add('toque');M.animate(a0,{scale:[1,.93,1]},{duration:.35});await pausa(520);a0.classList.remove('toque');some(a0);
      entra(a1,-40,0);await pausa(650);
      for(var c of campos){M.animate(c,{backgroundColor:['rgba(13,26,36,.12)','#FBE3A8'],scale:[.8,1.08,1]},{duration:.45});c.style.color='';await pausa(340)}
      await pausa(250);M.animate(env,{opacity:1},{duration:.4});await pausa(900);
      entra(a2,30,14);await pausa(1300);
      entra(a3,40,20);M.animate(0,85,{duration:1,ease:'easeOut',onUpdate:function(v){valor.textContent='R$ '+v.toFixed(2).replace('.',',')}});await pausa(1250);
      M.animate(pago,{opacity:[0,1],scale:[.3,1]},{type:'spring',stiffness:420,damping:14});await pausa(3800);
    });

    /* ficha do pet: os vidros pousam sobre a foto */
    var c1=$('cena1'),ks=qs('.vidro',c1);
    roteiro(c1,q('.pausa',c1.parentNode),function(sai){sai?ks.forEach(some):ks.forEach(function(e){e.style.opacity=0})},
      async function(pausa){for(var k=0;k<ks.length;k++){entra(ks[k],k===0?-24:k<4?34:0,k===4?34:0);if(k===1)M.animate(ks[1],{rotate:[0,-2.5,2.5,-1.5,0]},{duration:.5,delay:.35});await pausa(k===1?1100:620)}await pausa(3600)});

    /* profundidade ao rolar */
    [['.hero-f img',26],['.c1 img',22],['.com>img',46]].forEach(function(p){var e=q(p[0]);M.scroll(M.animate(e,{y:[-p[1],p[1]]},{ease:'linear'}),{target:e.parentNode,offset:['start end','end start']})});

    /* blocos entram em sequência; só o que ainda não foi visto */
    [['.lista>li',''],['.pn-l>div','.pn-l'],['.fs>div','.fs'],['.seg>div','.seg'],['.faq details','.faq']].forEach(function(g){
      var its=qs(g[0]).filter(function(e){return e.getBoundingClientRect().top>innerHeight});if(!its.length)return;
      its.forEach(function(e){e.style.opacity=0});
      var mostra=function(l){M.animate(l,{opacity:[0,1],y:[26,0]},{type:'spring',stiffness:120,damping:20,delay:M.stagger(.08)})};
      if(g[1])M.inView(g[1],function(){mostra(its)},{amount:.15});else its.forEach(function(e){M.inView(e,function(){mostra([e])},{amount:.25})});
    });

    /* exemplos da lista: cada um encena a função que explica. Rodam ao entrar na tela e voltam ao início ao sair */
    var S={type:'spring',stiffness:320,damping:18},SM={type:'spring',stiffness:170,damping:20};
    var at=function(t,o){var r={},k;for(k in o)r[k]=o[k];r.delay=t;return r};
    var conta=function(e,de,ate,t,dur,f){e.textContent=f(de);return M.animate(de,ate,{duration:dur,delay:t,ease:'easeOut',onUpdate:function(v){e.textContent=f(Math.round(v))}})};
    var reais=function(v){return 'R$ '+v},A=M.animate;
    var ARTE={
      lembrete:function(e){return [A(e,{opacity:[0,1],x:[60,0]},at(.1,SM)),A(e,{rotate:[0,-2.5,2.5,-1.5,1,0]},{duration:.6,delay:.75})]},
      mensagem:function(e){var p=q('.pts',e),t=q('.tx',e);return [A(e,{opacity:[0,1],scale:[.8,1]},at(.1,S)),A(p,{opacity:[0,1,1,0]},{duration:1.2,delay:.2,times:[0,.1,.9,1]}),A(qs('i',p),{y:[0,-6,0]},{duration:.45,repeat:1,delay:M.stagger(.12,{startDelay:.3})}),A(t,{opacity:[0,1],y:[8,0]},{duration:.35,delay:1.4})]},
      pix:function(e){var r=q('.qr',e);return [A(q('svg',r),{clipPath:['inset(0% 0% 100% 0%)','inset(0% 0% 0% 0%)']},{duration:.9,delay:.15,ease:'easeInOut'}),A(q('i',r),{y:[0,r.offsetHeight],opacity:[1,1,0]},{duration:.95,delay:.15,ease:'easeInOut'}),conta(q('b',e),0,85,.5,.8,reais),A(q('em',e),{opacity:[0,1],scale:[.2,1]},at(1.55,{type:'spring',stiffness:420,damping:13}))]},
      alerta:function(e){var t=qs('span',e);return [A(t,{opacity:[0,1],scale:[.6,1],y:[16,0]},{type:'spring',stiffness:320,damping:18,delay:M.stagger(.16,{startDelay:.1})}),A(t[0],{x:[0,-7,7,-5,5,0]},{duration:.5,delay:.95})]},
      foto:function(e){var c=q('.cam',e);return [A(q('img',c),{scale:[1.25,1]},{duration:.8,delay:.1,ease:'easeOut'}),A(q('u',c),{opacity:[0,1,1,0],scale:[1.25,1,1,.94]},{duration:1.1,delay:.1,times:[0,.35,.8,1]}),A(q('i',c),{opacity:[0,1,0]},{duration:.45,delay:1.05,times:[0,.2,1]}),A(q('.leg',e),{opacity:[0,1],x:[-14,0]},at(1.35,SM))]},
      agenda:function(e){var b=qs('.dia>span',e),g=q('b',e);return [A(q('.dt-ag',e),{opacity:[0,1],x:[-14,0]},at(.05,SM)),A(qs('.hs-ag span',e),{opacity:[0,1],y:[6,0]},{duration:.3,delay:M.stagger(.17,{startDelay:.25})}),A(b,{opacity:[0,1],scaleX:[.2,1]},{type:'spring',stiffness:200,damping:22,delay:M.stagger(.17,{startDelay:.1})}),A(g,{opacity:[0,1],y:[-46,0],scale:[1.12,1]},at(1.35,{type:'spring',stiffness:260,damping:17}))]},
      caixa:function(e){return [conta(q('b',e),0,940,.1,1.3,reais),A(qs('i u',e),{scaleX:[0,1]},{duration:.45,ease:'easeOut',delay:M.stagger(.38,{startDelay:.15})}),A(qs('small span',e),{opacity:[0,1],y:[8,0]},{duration:.3,delay:M.stagger(.38,{startDelay:.4})})]},
      sumidos:function(e){var l=qs('div',e),n=qs('n',e),f=function(v){return ''+v};return [A(l,{opacity:[0,1],x:[-28,0]},{type:'spring',stiffness:170,damping:20,delay:M.stagger(.2,{startDelay:.1})}),conta(n[0],1,74,.35,1.1,f),conta(n[1],1,68,.55,1.1,f),A(qs('.ch',e),{opacity:[0,1],scale:[.2,1]},{type:'spring',stiffness:420,damping:13,delay:M.stagger(.18,{startDelay:1.75})})]}
    };
    /* começa quando o exemplo já subiu bem na tela; só volta ao início depois de sair dela por completo */
    var pecas=qs('[data-arte]').map(function(e){e.style.visibility='hidden';e.closest('li').classList.add('espera');return {e:e,c:[],foi:false}}),armado=false;
    function encena(){
      armado=false;pecas.forEach(function(p){
        var r=p.e.getBoundingClientRect(),meio=r.top+r.height/2;
        if(!p.foi&&meio<innerHeight*.76&&r.bottom>70){p.foi=true;p.e.style.visibility='';p.e.closest('li').classList.remove('espera');p.c=ARTE[p.e.dataset.arte](p.e);if(!/lembrete|mensagem/.test(p.e.dataset.arte))p.c.push(A(p.e,{opacity:[0,1],y:[22,0],scale:[.95,1]},SM))}
        else if(p.foi&&(r.bottom<-60||r.top>innerHeight+60)){p.foi=false;p.c.forEach(function(k){k.complete&&k.complete()});p.e.style.visibility='hidden';p.e.closest('li').classList.add('espera')}
      })}
    addEventListener('scroll',function(){if(!armado){armado=true;requestAnimationFrame(encena)}},{passive:true});addEventListener('resize',encena);encena();

    /* 30 dias: um passo de cada vez, sempre na ordem; o fio leva ao próximo e o último chama o botão */
    var fila=0,vez=0,passo=[];
    if(q('.passos').getBoundingClientRect().top>=innerHeight)qs('.passos li').forEach(function(li,k){
      var n=q('.n',li),tx=q('div',li),fio=q('.fio',li);n.style.opacity=tx.style.opacity=0;if(fio)fio.style.transform=getComputedStyle(fio).width==='2px'?'scaleY(0)':'scaleX(0)';
      passo[k]=function(){
        var ag=performance.now(),ini=Math.max(ag,fila),d=(ini-ag)/1000;fila=ini+650;
        M.animate(n,{opacity:[0,1],scale:[.3,1]},{type:'spring',stiffness:300,damping:15,delay:d});
        M.animate(tx,{opacity:[0,1],x:[26,0]},{type:'spring',stiffness:150,damping:21,delay:d+.12});
        if(fio)M.animate(fio,getComputedStyle(fio).width==='2px'?{scaleY:[0,1]}:{scaleX:[0,1]},{duration:.45,ease:'easeInOut',delay:d+.35});
        if(k===3)M.animate('#comecar .btn',{scale:[1,1.05,1]},{duration:.6,delay:d+.9});
      };
      M.inView(li,function(){while(vez<=k)passo[vez++]()},{amount:.45});
    });

    /* "mão molhada": gotas pingam do título e cada número encena o que promete, uma vez */
    M.inView('.molhada',function(){qs('.molhada i').forEach(function(g,k){M.animate(g,{opacity:[0,1,1,0],y:[0,4,64,70],scale:[.3,1,1,.5]},{duration:1.25,delay:.35+k*.42,times:[0,.35,.9,1],ease:['easeOut','easeIn','linear']})})},{amount:1});
    qs('.nums li').forEach(function(li,k){
      if(li.getBoundingClientRect().top<innerHeight)return;li.style.opacity=0;
      M.inView(li,function(){
        var d=.12+(k%2)*.18,A=M.animate;A(li,{opacity:[0,1],y:[24,0]},{type:'spring',stiffness:130,damping:20,delay:d});d+=.35;
        if(k===0)A(qs('.mi-c u',li),{scaleX:[0,1]},{duration:.4,ease:'easeOut',delay:M.stagger(.32,{startDelay:d})});
        if(k===1){A(q('.mi-t i',li),{scale:[1,.78,1.08,1]},{duration:.6,delay:d+.3});A(q('.mi-t u',li),{opacity:[0,.9,0],scale:[.8,1,2.1]},{duration:.9,delay:d+.45})}
        if(k===2){A(q('.mi-e u',li),{scaleX:[0,1]},{duration:1.2,ease:'linear',delay:d});A(qs('.mi-e i',li),{scale:[0,1.35,1]},{duration:.4,delay:M.stagger(.22,{startDelay:d})})}
        if(k===3)A(q('.mi-p i',li),{rotate:[-9,-9,6,0],scaleX:[1.22,1.22,.1,1],borderRadius:['2px','2px','2px','7px'],backgroundColor:['#DCE5EC','#DCE5EC','#DCE5EC','#1B4565']},{duration:1.2,delay:d+.15,times:[0,.45,.7,1]});
      },{amount:.6});
    });

    /* brilho no botão de teste: na chegada e a cada tanto, sem insistir */
    M.animate('.btn-2 .luz',{x:[-90,520]},{duration:1.3,delay:1.6,repeat:3,repeatDelay:5,ease:'easeInOut'});

    /* botões e cartões respondem ao toque */
    M.hover('.btn,.carr a',function(e){M.animate(e,{scale:1.025},{type:'spring',stiffness:400,damping:20});return function(){M.animate(e,{scale:1},{type:'spring',stiffness:400,damping:20})}});
    M.press('.btn,.carr a,.setas button',function(e){M.animate(e,{scale:.96},{duration:.12});return function(){M.animate(e,{scale:1},{type:'spring',stiffness:420,damping:16})}});
  }

  /* agenda de exemplo: sempre o próximo dia útil, para nunca parecer velha */
  (function(){var d=new Date();do{d.setDate(d.getDate()+1)}while(d.getDay()===0);var t=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][d.getDay()];$('dt-ag').textContent=t+', '+d.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})})();

  /* painel: troca de período e detalhe por barra (dados de exemplo; ticket médio de R$ 85) */
  var dias=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],inteiro=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  var sem=function(v,i){return 'Sem. '+(i+1)};
  var PN={7:{v:[6,8,7,10,11,14,0],e:dias,n:inteiro,un:'dia',cresc:'12% a mais que nos 7 dias anteriores',tic:'Era R$ 81',fal:3,fal2:'Eram 6%'},
    30:{v:[50,54,57,59],un:'semana',cresc:'9% a mais que nos 30 dias anteriores',tic:'Era R$ 82',fal:4,fal2:'Eram 6%'},
    90:{v:[44,45,46,46,47,47,48,49,49,50,51,52,52],un:'semana',cresc:'15% a mais que nos 90 dias anteriores',tic:'Era R$ 79',fal:5,fal2:'Eram 8%'}};
  var real=function(n){return 'R$ '+Math.round(n).toLocaleString('pt-BR')},fatAtual=4760;
  function painel(per,anima){
    var d=PN[per],tot=d.v.reduce(function(a,b){return a+b},0),max=Math.max.apply(null,d.v),bars=$('bars');
    todosPer.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.per===String(per))});
    var ix=[7,30,90].indexOf(per),pil=$('pil');if(M&&!reduz)M.animate(pil,{x:ix*100+'%'},{type:'spring',stiffness:340,damping:30});else pil.style.transform='translateX('+ix*100+'%)';
    var alvo=tot*85;if(anima&&M&&!reduz)M.animate(fatAtual,alvo,{duration:.7,ease:'easeOut',onUpdate:function(v){$('k-fat').textContent=real(v)}});else $('k-fat').textContent=real(alvo);fatAtual=alvo;
    $('k-fat2').textContent=d.cresc;$('k-tic2').textContent=d.tic;$('k-fal').textContent=d.fal+'%';$('k-fal2').textContent=d.fal2;$('g-tit').textContent=tot+' atendimentos, por '+d.un;
    bars.textContent='';$('eixo').textContent='';
    var texto=function(i){var v=d.v[i];return (d.n?d.n[i]:'Semana '+(i+1))+': '+(v?v+' pets, '+real(v*85):'fechado')};
    d.v.forEach(function(v,i){
      var b=document.createElement('button'),f=document.createElement('i'),e=document.createElement('span');b.type='button';f.style.height=v/max*100+'%';b.append(f);b.setAttribute('aria-label',texto(i));
      b.addEventListener('click',function(){escolhe(i)});b.addEventListener('pointerenter',function(ev){if(ev.pointerType==='mouse')escolhe(i)});bars.append(b);
      e.textContent=d.e?d.e[i]:d.v.length>5&&i&&i<d.v.length-1?'':sem(v,i);$('eixo').append(e);
    });
    function escolhe(i){$('g-det').textContent=texto(i);[].forEach.call(bars.children,function(b,k){b.setAttribute('aria-pressed',k===i)})}
    escolhe(d.v.lastIndexOf(max));
    if(anima&&M&&!reduz)M.animate('#bars i',{scaleY:[0,1]},{type:'spring',stiffness:170,damping:20,delay:M.stagger(.035)});
  }
  var todosPer=[].slice.call(document.querySelectorAll('[data-per]'));
  todosPer.forEach(function(b){b.addEventListener('click',function(){assumiu();painel(+b.dataset.per,true)})});
  painel(7,false);
  /* demonstração: ao chegar aqui, as abas trocam sozinhas até o visitante tocar no painel (no máximo 3 voltas) */
  var pn=$('pn'),dono=false,relP=null,barP=null,trocas=0,sobre=false;
  function assumiu(){dono=true;clearTimeout(relP);barP&&barP.stop();q0('#pil i').style.opacity=0;$('g-det').setAttribute('aria-live','polite')}
  function q0(s){return document.querySelector(s)}
  if(M&&!reduz){
    $('g-det').setAttribute('aria-live','off');
    var espera=3000,proxima=function(){
      if(dono)return;if(trocas>=9){q0('#pil i').style.opacity=0;return}
      barP=M.animate('#pil i',{scaleX:[0,1]},{duration:espera/1000,ease:'linear'});
      relP=setTimeout(function(){
        if(sobre||document.hidden)return proxima();
        var k=[7,30,90][(++trocas)%3],b=todosPer[trocas%3];b.classList.remove('toque');void b.offsetWidth;b.classList.add('toque');
        painel(k,true);proxima();
      },espera);
    };
    pn.addEventListener('pointerdown',assumiu);pn.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))assumiu()});
    pn.addEventListener('pointerenter',function(e){sobre=e.pointerType==='mouse'});pn.addEventListener('pointerleave',function(){sobre=false});
    M.inView('.kpi',function(){
      if(dono)return;trocas=0;painel(7,true);proxima();
      M.animate('#dica-p svg',{y:[0,-5,0],scale:[1,1.18,1]},{duration:.7,repeat:3,repeatDelay:.8,delay:.6});
      return function(){clearTimeout(relP);barP&&barP.stop()};
    },{amount:.5});
  }

  /* logo: ao carregar, chega correndo com o mesmo rastro colorido do slogan */
  if(M&&!reduz){(function(){
    var lg=q0('.marca'),corre=function(){
      var r=lg.getBoundingClientRect(),n=q0('.topo nav').getBoundingClientRect(),de=innerWidth>980?Math.min(n.left-r.right-20,320):n.right-r.right-6;
      M.animate(lg,{opacity:[0,1]},{duration:.12,delay:.15});
      M.animate(lg,{x:[de,0],skewX:[16,0]},{type:'spring',stiffness:150,damping:18,delay:.15});
      [].forEach.call(lg.querySelectorAll('i'),function(e,k){M.animate(e,{opacity:[0,1,1,0],scaleX:[.2,1.25,1,0]},{duration:.95,times:[0,.25,.6,1],delay:.18+k*.06})});
    };
    (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(corre);
  })()}else q0('.marca').style.opacity='';

  /* slogan: uma palavra de cada vez, na mesma linha; "VaptPet!" entra correndo, com os traços do logo */
  if(M&&!reduz){
    var sl=$('slogan'),pal=qs(':scope>span',sl),tr=qs('i',sl),slc=[];
    var some0=function(){pal.forEach(function(e){e.style.opacity=0})};some0();
    M.inView(sl,function(){
      var A=M.animate,m={type:'spring',stiffness:300,damping:19};
      slc=[A(pal[0],{opacity:[0,1],y:[30,0],scale:[.86,1]},Object.assign({delay:.25},m)),A(pal[1],{opacity:[0,1],y:[30,0],scale:[.86,1]},Object.assign({delay:1.15},m)),
        A(pal[2],{opacity:[0,1]},{duration:.12,delay:2.05}),A(pal[2],{x:[innerWidth*.45,0],skewX:[16,0]},{type:'spring',stiffness:230,damping:20,delay:2.05}),
        A(tr,{opacity:[0,1,0],scaleX:[.2,1.25,0]},{duration:.75,delay:M.stagger(.05,{startDelay:2.08})})];
      return function(){slc.forEach(function(k){k.stop&&k.stop()});some0()};
    },{amount:.9});
  }

  /* carrossel das redes: esteira lenta e sem fim. Cópias só visuais; para com o toque e volta sozinha */
  (function(){
    var carr=$('carr'),orig=[].slice.call(carr.children),btn=$('r-pausa'),pos=0,ant=null,visivel=false,parado=reduz,livre=0,puxa=null;
    for(var k=0;k<2;k++)orig.forEach(function(li){var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.querySelector('a').tabIndex=-1;carr.append(c)});
    var volta=function(){return carr.children[orig.length].offsetLeft-carr.children[0].offsetLeft},passo=function(){return carr.children[1].offsetLeft-carr.children[0].offsetLeft};
    var ajusta=function(){var L=volta();while(pos>=L*2)pos-=L;while(pos<L*.5)pos+=L};
    pos=volta()-Math.max(20,(innerWidth-1072)/2);ajusta();carr.scrollLeft=pos;
    if(reduz)btn.hidden=true;
    function quadro(t){
      if(!visivel){ant=null;return}
      if(ant!==null&&!parado&&!puxa&&t>livre){pos+=Math.min(t-ant,60)*.03;ajusta();carr.scrollLeft=pos}
      ant=t;requestAnimationFrame(quadro);
    }
    new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!visivel){visivel=true;requestAnimationFrame(quadro)}visivel=v}).observe(carr);
    function segura(ms){livre=performance.now()+ms}
    ['pointerdown','touchstart','touchmove','wheel'].forEach(function(n){carr.addEventListener(n,function(){segura(2600)},{passive:true})});
    carr.addEventListener('scroll',function(){if(performance.now()<livre&&!puxa){pos=carr.scrollLeft;if(Math.abs(livre-performance.now())<1200)segura(1200)}},{passive:true});
    carr.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')livre=Infinity});carr.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){pos=carr.scrollLeft;segura(500)}});
    carr.addEventListener('focusin',function(){livre=Infinity});carr.addEventListener('focusout',function(){pos=carr.scrollLeft;segura(500)});
    function gira(s){
      pos=carr.scrollLeft;ajusta();var de=pos,ate=pos+s*passo();puxa&&puxa.stop&&puxa.stop();
      if(!M||reduz){pos=ate;ajusta();carr.scrollLeft=pos;return}
      puxa=M.animate(de,ate,{duration:.6,ease:[.2,.75,.15,1],onUpdate:function(v){carr.scrollLeft=v},onComplete:function(){pos=ate;ajusta();carr.scrollLeft=pos;puxa=null;segura(1500)}});
    }
    $('r-ant').addEventListener('click',function(){gira(-1)});$('r-prox').addEventListener('click',function(){gira(1)});
    btn.addEventListener('click',function(){parado=!parado;btn.setAttribute('aria-pressed',parado);btn.setAttribute('aria-label',parado?'Continuar carrossel':'Pausar carrossel')});
  })();

  /* indicação */
  var msg='Olha esse app feito só pra banho e tosa: agenda organizada, aviso pro tutor no WhatsApp e Pix na hora, tudo pelo celular. Lembrei de você! 🐾 https://vaptpet.com.br/?utm_source=indicacao&utm_medium=whatsapp';
  [].forEach.call(document.querySelectorAll('.js-ind'),function(a){a.href='https://wa.me/?text='+encodeURIComponent(msg)});
  [].forEach.call(document.querySelectorAll('.js-cop'),function(b){var t=b.querySelector('span'),volta;b.addEventListener('click',function(){
    var lnk='https://vaptpet.com.br/?utm_source=indicacao&utm_medium=link',diz=function(x,ok){clearTimeout(volta);b.classList.toggle('foi',ok);t.textContent=x;volta=setTimeout(function(){b.classList.remove('foi');t.textContent='Copiar link'},2400)},ok=function(){diz('Link copiado!',true)},falha=function(){diz('Não deu para copiar',false)};
    if(navigator.clipboard)navigator.clipboard.writeText(lnk).then(ok,falha);else falha();
  })});

  /* menu do celular */
  var bm=$('abre-menu'),menu=$('menu');
  function abreMenu(on){menu.classList.toggle('aberto',on);bm.setAttribute('aria-expanded',on);bm.setAttribute('aria-label',on?'Fechar menu':'Menu')}
  bm.addEventListener('click',function(){abreMenu(bm.getAttribute('aria-expanded')!=='true')});
  menu.addEventListener('click',function(e){if(e.target.closest('a')&&menu.classList.contains('aberto')){abreMenu(false);setTimeout(function(){bm.focus({preventScroll:true})},0)}});
  document.addEventListener('click',function(e){if(!e.target.closest('#topo')&&menu.classList.contains('aberto')){abreMenu(false);if(document.activeElement===document.body)bm.focus({preventScroll:true})}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('aberto')){abreMenu(false);bm.focus()}});
  topo.addEventListener('focusout',function(e){if(e.relatedTarget&&!e.relatedTarget.closest('#topo'))abreMenu(false)});

  /* Meta Pixel: contatos por botão (data-origem), só com consentimento (assets/consentimento.js) */
  document.addEventListener('click',function(ev){
    var a=ev.target.closest&&ev.target.closest('a,button');if(!a||!window.vpMede)return;
    var cop=a.classList.contains('js-cop');if(cop||a.classList.contains('js-ind')){vpMede('trackCustom','Indicacao',{canal:cop?'link':'whatsapp'});return}
    if(a.classList.contains('js-zap'))vpMede('track','Lead',{content_name:'WhatsApp - '+(a.dataset.origem||'site')});
  });
})();
