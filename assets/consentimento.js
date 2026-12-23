/* Consentimento de cookies (LGPD). O Pixel da Meta só é baixado depois de "Aceitar".
   A escolha fica em localStorage "vp-cookies": "sim" ou "nao". O "1" do aviso antigo ("Entendi") não vale como aceite.
   Qualquer [data-cookies] reabre o aviso com a escolha atual. */
(function(){
  var ID='1717336383432759',CHAVE='vp-cookies',carregado=false,aviso=null,voltar=null,atual=null;
  try{atual=localStorage.getItem(CHAVE)}catch(e){}
  if(atual!=='sim'&&atual!=='nao')atual=null;

  function carrega(){
    if(carregado){window.fbq('consent','grant');return}
    carregado=true;
    var n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
    var s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(s);
    window.fbq('init',ID);window.fbq('track','PageView');
  }
  function desliga(){
    if(carregado)window.fbq('consent','revoke');
    /* apaga os cookies que o Pixel já tenha gravado */
    ['_fbp','_fbc'].forEach(function(n){['','; domain='+location.hostname,'; domain=.'+location.hostname.replace(/^www\./,'')].forEach(function(d){
      document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+d})});
  }
  /* única porta para eventos: sem "sim", nada é enviado */
  window.vpMede=function(tipo,evento,dados){if(atual==='sim'&&carregado)try{window.fbq(tipo,evento,dados)}catch(e){}};

  function fecha(){aviso.classList.remove('on');if(voltar)voltar.focus();voltar=null}
  function decide(v){atual=v;try{localStorage.setItem(CHAVE,v)}catch(e){}if(v==='sim')carrega();else desliga();fecha()}
  function abre(quem){
    voltar=quem||null;
    aviso.querySelector('.hoje').textContent=atual==='sim'?' Hoje: aceitos.':atual==='nao'?' Hoje: recusados.':'';
    aviso.classList.add('on');if(quem)aviso.querySelector('p').focus();
  }
  aviso=document.createElement('section');aviso.className='cookies';aviso.id='cookies';aviso.setAttribute('aria-label','Aviso de cookies');
  aviso.innerHTML='<p tabindex="-1">Com a sua permissão, usamos o Pixel da Meta para medir visitas e anúncios. Os dados vão para a Meta, inclusive fora do Brasil.<b class="hoje"></b> <a href="/privacidade/">Política de privacidade</a></p><div class="ck-b"><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Aceitar</button></div>';
  document.body.appendChild(aviso);
  aviso.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(b)decide(b.dataset.v)});
  document.querySelectorAll('[data-cookies]').forEach(function(b){b.addEventListener('click',function(){abre(b)})});
  if(atual==='sim')carrega();else if(!atual)abre();
})();
