/* VaptPet: comportamento do site v3. Sem bibliotecas. */
(function(){
  var $=function(id){return document.getElementById(id)}, todos=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches, raiz=document.documentElement;

  /* topo da página: a Mel passa uma vez pelas etapas e para; tocar numa etapa assume o controle */
  var efeitos=[
    ['Mel, amanhã às 09:00','Horário marcado com nome, WhatsApp e pet. Mais nada.'],
    ['Vera confirmou','A mensagem foi pronta e o horário entrou na agenda do celular dela.'],
    ['Foto de entrada','Nó atrás da orelha anotado na chegada. Está tudo registrado.'],
    ['Mãos no pet','Tosa preferida e cuidados à vista. O celular pode esperar.'],
    ['“A Mel está prontinha!”','Aviso montado no seu WhatsApp. Você só toca em enviar.'],
    ['R$ 85,00 no Pix','Valor certo no QR Code, e o banho de 15 dias já marcado.']
  ];
  var banho=$('banho'),ef=$('efeito'),bts=todos('#etapas button'),et=0,rel=null;
  function etapa(i){
    et=i;banho.dataset.e=i;bts.forEach(function(b,k){b.setAttribute('aria-pressed',k===i);b.classList.toggle('foi',k<i)});
    ef.firstElementChild.textContent=efeitos[i][0];ef.lastElementChild.textContent=efeitos[i][1];
    ef.classList.remove('muda');void ef.offsetWidth;ef.classList.add('muda');
  }
  bts.forEach(function(b,i){b.addEventListener('click',function(){clearInterval(rel);ef.setAttribute('aria-live','polite');etapa(i)})});
  if(reduz)etapa(4);
  else if('IntersectionObserver' in window){
    var ioB=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;ioB.disconnect();rel=setInterval(function(){etapa(et+1);if(et===5)clearInterval(rel)},2600)},{threshold:.35});ioB.observe(banho);
  }

  /* índice das dores acompanha a leitura */
  var links=todos('#indice a'),dores=links.map(function(a){return $(a.hash.slice(1))});
  function indice(){var at=0;dores.forEach(function(d,i){if(d.getBoundingClientRect().top<innerHeight*.45)at=i});links.forEach(function(a,i){i===at?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})}

  /* linha do dia */
  var fita=$('fita');function anda(s){fita.scrollBy({left:s*fita.firstElementChild.offsetWidth,behavior:reduz?'auto':'smooth'})}
  $('ant').addEventListener('click',function(){anda(-1)});$('prox').addEventListener('click',function(){anda(1)});
  fita.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();anda(e.key==='ArrowRight'?1:-1)}});

  /* barra do celular e voltar ao topo */
  var barra=$('barra'),her=$('hero'),btn=her.querySelector('.btn'),tb=$('topo-btn'),tp=$('topo-prog'),marcado=false;
  function rolar(){
    marcado=false;var y=scrollY,max=raiz.scrollHeight-innerHeight,on=btn.getBoundingClientRect().bottom<0&&y<max-280;
    barra.classList.toggle('on',on);document.body.classList.toggle('com-barra',on&&getComputedStyle(barra).display!=='none');
    tb.classList.toggle('on',y>innerHeight*.5);tp.style.strokeDashoffset=(150.8*(1-(max>0?Math.min(y/max,1):0))).toFixed(1);indice();
  }
  addEventListener('scroll',function(){if(!marcado){marcado=true;requestAnimationFrame(rolar)}},{passive:true});addEventListener('resize',rolar);rolar();
  tb.addEventListener('click',function(){scrollTo({top:0,behavior:reduz?'auto':'smooth'});document.querySelector('.marca').focus({preventScroll:true})});

  /* claro e escuro */
  var novo=$('funcoes');
  todos('[data-modo]').forEach(function(b){b.addEventListener('click',function(){
    novo.classList.toggle('claro',b.dataset.modo==='claro');todos('[data-modo]').forEach(function(o){o.setAttribute('aria-pressed',o===b)});
  })});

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
