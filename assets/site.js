/* VaptPet: comportamento do site v3 (sem dependências além do Lenis, usado só com mouse). */
(function(){
  var $=function(id){return document.getElementById(id)}, todos=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches, mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var raiz=document.documentElement;

  raiz.classList.add('js');

  /* rolagem com inércia: só com mouse; no toque, a rolagem do próprio aparelho é melhor */
  var lenis=null;
  if(mouse&&!reduz&&window.Lenis){
    lenis=new Lenis({lerp:.11,anchors:{offset:-76}});
    (function q(t){lenis.raf(t);requestAnimationFrame(q)})(performance.now());
  }

  /* títulos: cada palavra sobe de trás de uma máscara, linha por linha */
  function fatiar(h){
    h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());
    var tw=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),nos=[],n;while(n=tw.nextNode())nos.push(n);
    nos.forEach(function(no){
      var f=document.createDocumentFragment();
      no.textContent.split(/(\s+)/).forEach(function(p){
        if(!p.trim()){if(p)f.append(' ');return}
        var a=document.createElement('span'),b=document.createElement('span');a.className='m';b.textContent=p;a.append(b);f.append(a);
      });no.replaceWith(f);
    });
    var l=-1,y=null;todos('.m',h).forEach(function(m){var t=m.offsetTop;if(y===null||Math.abs(t-y)>8){l++;y=t}m.style.setProperty('--l',l)});
  }
  var rv=todos('.rv'),ob=todos('.ob');
  if(reduz||!('IntersectionObserver' in window)){rv.concat(ob).forEach(function(e){e.classList.add('on')})}
  else (document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){
    rv.forEach(fatiar);
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -14% 0px'});
    requestAnimationFrame(function(){requestAnimationFrame(function(){rv.concat(ob).forEach(function(e){io.observe(e)})})});
  });

  /* pelagem do topo: o pente passa uma vez sozinho e depois é do visitante */
  var pelo=$('pelo'),pente=pelo.querySelector('.pente'),P=null;
  var base={gap:5,len:92,w:1.35,cell:26,max:30000};
  function mistura(o){var r={},k;for(k in base)r[k]=base[k];for(k in o)r[k]=o[k];return r}
  function hero(){
    var W=0,H=0,sujo=false,auto=null,ult=null,ang=0,cv=pelo.querySelector('canvas');
    try{P=window.Pelagem&&Pelagem(cv,mistura({ang:1.2}))}catch(e){P=null}
    if(!P){pelo.style.background='#8E5426 url(assets/pelagem.jpg) center/cover';pelo.querySelector('figcaption').hidden=true;pelo.style.cursor='auto';return}
    function esc(){return Math.max(.74,Math.min(1.12,W/680))}
    function raio(){return 112*(W<560?.72:1)}
    function medir(){
      var r=pelo.getBoundingClientRect();if(Math.abs(r.width-W)<2&&Math.abs(r.height-H)<2)return;
      W=r.width;H=r.height;P.size(W,H,Math.min(devicePixelRatio||1,1.75),esc());pinta();
    }
    function pinta(){if(sujo)return;sujo=true;requestAnimationFrame(function(){sujo=false;P.draw()})}
    function passa(x,y,f){
      if(ult){var dx=x-ult[0],dy=y-ult[1],d=Math.hypot(dx,dy);
        if(d<2.5)return;
        var alvo=Math.atan2(dy,dx),dif=Math.atan2(Math.sin(alvo-ang),Math.cos(alvo-ang));ang+=dif*Math.min(1,d/46);
        var n=Math.ceil(d/22);for(var i=1;i<=n;i++)P.comb(ult[0]+dx*i/n,ult[1]+dy*i/n,dx,dy,raio(),f);
        pinta();
      }
      ult=[x,y];pente.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(ang*57.2958-90).toFixed(1)+'deg)';
    }
    function rota(t){ /* desce em curva, da direita para a esquerda */
      return [W*(.86-(W<560?.4:.6)*t+.1*Math.sin(t*5.2)),H*(-.06+.86*t)];
    }
    medir();
    new ResizeObserver(medir).observe(pelo);
    ang=1.9;pente.classList.add('on');
    if(reduz){for(var i=0;i<=60;i++){var q=rota(i/60);passa(q[0],q[1],.55)}}
    else{var ini=null,q0=rota(0);passa(q0[0],q0[1],0);
      auto=function(t){if(!auto)return;if(ini===null)ini=t;var k=Math.min(1,(t-ini)/2300),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,p=rota(e);passa(p[0],p[1],.5);if(k<1)requestAnimationFrame(auto);else auto=null};
      setTimeout(function(){auto&&requestAnimationFrame(auto)},500);}
    function pos(e){var r=pelo.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    pelo.addEventListener('pointerdown',function(e){auto=null;ult=null;var p=pos(e);passa(p[0],p[1],0)});
    pelo.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){auto=null;ult=null}});
    pelo.addEventListener('pointermove',function(e){auto=null;(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(c){var p=pos(c);passa(p[0],p[1],.6)})});
    /* se o aparelho descartar a tela WebGL, fica a imagem pronta */
    cv.addEventListener('webglcontextlost',function(){cv.hidden=true;pelo.style.background='url(assets/pelagem.jpg) center/cover'});
  }
  (window.requestIdleCallback||function(f){setTimeout(f,60)})(hero,{timeout:400});

  /* demais pelagens: uma única tela WebGL desenha cada uma e copia o resultado */
  var forja=null,telaF=null,fotos=todos('[data-pelo]');
  function revelar(el,i){
    try{
      if(!forja){telaF=document.createElement('canvas');forja=window.Pelagem&&Pelagem(telaF,mistura({keep:1,max:26000,comb:.7,ang:1.25}))}
      if(!forja)return;
      var c=document.createElement('canvas');el.append(c);
      var w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,1.5);if(!w||!h){c.remove();return}
      forja.coat(el.dataset.pelo);forja.reset(el.dataset.pelo==='branco'?.45:.62,1.05+i*.22);
      forja.size(w,h,d,Math.max(.8,Math.min(1.7,Math.sqrt(w*h)/560)));
      forja.comb(w*.55,h*.45,-.35,1,Math.max(w,h)*.5,.8);forja.draw();
      c.width=telaF.width;c.height=telaF.height;c.getContext('2d').drawImage(telaF,0,0);
    }catch(e){}
  }
  if('IntersectionObserver' in window){
    var iof=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){iof.unobserve(e.target);revelar(e.target,fotos.indexOf(e.target))}})},{rootMargin:'700px 0px'});
    fotos.forEach(function(f){iof.observe(f)});
  }

  /* relógio do dia */
  var rel=$('relogio'),passos=todos('#linha li'),hora='Véspera';
  function bate(){
    if(!rel.offsetParent)return;
    var m=innerHeight*.56,at=passos[0];passos.forEach(function(l){var t=l.getBoundingClientRect().top;l.classList.toggle('ja',t<m);if(t<m)at=l});
    at.classList.add('ja');var h=at.dataset.h;if(h===hora)return;
    var a=hora.length===5?hora:'',tx=h.length>5;hora=h;rel.classList.toggle('txt',tx);
    rel.innerHTML=(tx?[h]:h.split('')).map(function(c,i){return '<span><b'+(c!==a[i]&&!reduz?' class="vira" style="animation-delay:'+i*45+'ms"':'')+'>'+c+'</b></span>'}).join('');
  }

  /* topo, barra do celular, voltar ao topo, profundidade das fotos */
  var h=$('topo'),barra=$('barra'),her=$('hero'),tb=$('topo-btn'),tp=$('topo-prog'),ant=0,marcado=false;
  function rolar(){
    marcado=false;var y=scrollY,max=raiz.scrollHeight-innerHeight;
    if(Math.abs(y-ant)>6){h.classList.toggle('some',y>ant&&y>400);ant=y}
    var on=y>her.offsetTop+her.offsetHeight-80&&y<max-280;barra.classList.toggle('on',on);
    document.body.classList.toggle('com-barra',on&&getComputedStyle(barra).display!=='none');
    tb.classList.toggle('on',y>innerHeight*.5);tp.style.strokeDashoffset=(150.8*(1-(max>0?Math.min(y/max,1):0))).toFixed(1);
    bate();
    if(!reduz)fotos.forEach(function(f){var c=f.firstElementChild;if(!c)return;var r=f.getBoundingClientRect();if(r.bottom<-100||r.top>innerHeight+100)return;
      c.style.transform='translateY('+(((r.top+r.height/2)/innerHeight-.5)*-5).toFixed(2)+'%)'});
  }
  addEventListener('scroll',function(){if(!marcado){marcado=true;requestAnimationFrame(rolar)}},{passive:true});addEventListener('resize',rolar);rolar();
  tb.addEventListener('click',function(){lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:reduz?'auto':'smooth'});document.querySelector('.marca').focus({preventScroll:true})});

  /* botões com leve atração do ponteiro */
  if(mouse&&!reduz)todos('.btn').forEach(function(b){
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.12).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.18).toFixed(1)+'px'});
    b.addEventListener('pointerleave',function(){b.style.translate=''});
  });

  /* claro e escuro */
  var novo=$('novidades');
  todos('[data-modo]').forEach(function(b){b.addEventListener('click',function(){
    novo.classList.toggle('claro',b.dataset.modo==='claro');todos('[data-modo]').forEach(function(o){o.setAttribute('aria-pressed',o===b)});
  })});

  /* nomes de exemplo */
  var nomes=['Espaço Patinhas','Banho & Tosa da Vera','Van do Totó','Pet Spa Aurora','Seu banho e tosa'],ni=0,alvo=$('nomes');
  if(!reduz)setInterval(function(){if(document.hidden)return;ni=(ni+1)%nomes.length;alvo.textContent=nomes[ni];alvo.classList.remove('vira');void alvo.offsetWidth;alvo.classList.add('vira')},2600);

  /* indicação */
  var msg='Olha esse app feito só pra banho e tosa: agenda organizada, aviso pro tutor no WhatsApp e Pix na hora, tudo pelo celular. Lembrei de você! 🐾 https://vaptpet.com.br/?utm_source=indicacao&utm_medium=whatsapp';
  $('compartilhar-zap').href='https://wa.me/?text='+encodeURIComponent(msg);
  $('copiar').addEventListener('click',function(){
    var lnk='https://vaptpet.com.br/?utm_source=indicacao&utm_medium=link',ok=function(){$('copiado').textContent='Link copiado! Agora é só colar na conversa.'},falha=function(){$('copiado').textContent=lnk};
    if(navigator.clipboard)navigator.clipboard.writeText(lnk).then(ok,falha);else falha();
  });

  /* aviso de cookies */
  var ck=$('cookies'),visto=false;try{visto=localStorage.getItem('vp-cookies')==='1'}catch(e){}
  if(!visto)ck.classList.add('on');
  $('cookies-ok').addEventListener('click',function(){ck.classList.remove('on');try{localStorage.setItem('vp-cookies','1')}catch(e){}});

  /* Meta Pixel: contatos por botão (data-origem) */
  document.addEventListener('click',function(ev){
    var a=ev.target.closest&&ev.target.closest('a,button');if(!a||typeof fbq!=='function')return;
    if(a.id==='compartilhar-zap'||a.id==='copiar'){fbq('trackCustom','Indicacao',{canal:a.id==='copiar'?'link':'whatsapp'});return}
    if(a.classList.contains('js-zap'))fbq('track','Lead',{content_name:'WhatsApp - '+(a.dataset.origem||'site')});
  });
})();
