/* VaptPet: comportamento do site. Sem bibliotecas. */
(function(){
  var $=function(id){return document.getElementById(id)};
  var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches, raiz=document.documentElement;

  /* barra do celular e voltar ao topo */
  var topo=$('topo'),barra=$('barra'),her=$('hero'),btn=her.querySelector('.btn'),tb=$('topo-btn'),tp=$('topo-prog'),marcado=false;
  function rolar(){
    marcado=false;var y=scrollY,max=raiz.scrollHeight-innerHeight,on=btn.getBoundingClientRect().bottom<0&&y<max-280;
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
  if(!reduz&&'IntersectionObserver' in window){
    cena('cena1',[[0,0,1500],[1,0,450],[2,0,900],[2,1,380],[2,2,380],[2,3,800],[2,4,1100],[2,5,1300],[2,6,1300],[2,7,3600]]);
    cena('cena2',[[0,0,900],[1,0,850],[2,0,1100],[3,0,850],[4,0,1100],[5,0,800],[6,0,1300],[7,0,3800]]);
  }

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
