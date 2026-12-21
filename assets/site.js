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
