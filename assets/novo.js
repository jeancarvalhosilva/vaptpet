/* Pedido guiado, topo que some e cenas */
(function(){
  var q=function(s,r){return (r||document).querySelector(s)},Z='https://wa.me/5543999511143?text=';

  /* cada botão abre o WhatsApp com a mensagem do lugar em que está */
  var M={'Lançamento':'Olá! Vim pelo site do VaptPet e quero começar os 30 dias grátis com a condição de lançamento.','FAQ preço':'Olá! Vim pelo site do VaptPet e quero entender como funciona a assinatura.','Rodapé':'Olá! Vim pelo site do VaptPet e quero tirar uma dúvida.'};
  document.querySelectorAll('.js-zap').forEach(function(a){var m=M[a.dataset.origem];if(m)a.href=Z+encodeURIComponent(m)});

  var cx=q('#pedido'),bolha=q('#bolha'),txt=q('#pd-msg'),zap=q('.js-zap',cx);
  function monta(ev){
    var o=q('[name=pd-onde]:checked',cx),d=q('[name=pd-dor]:checked',cx);
    txt.textContent='Olá! Vim pelo site do VaptPet e quero testar os 30 dias grátis no meu banho e tosa.';
    [[o,' Atendo ','.'],[d,' O que mais me atrapalha: ','.']].forEach(function(p){if(!p[0])return;var k=document.createElement('mark');k.textContent=p[0].value;txt.append(p[1],k,p[2])});
    zap.href=Z+encodeURIComponent(txt.textContent);
    if(ev){bolha.classList.remove('pula');void bolha.offsetWidth;bolha.classList.add('pula')}
  }
  cx.addEventListener('change',monta);monta();

  var topo=q('#topo'),menu=q('#abre-menu'),antes=scrollY;
  addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-antes)<8)return;topo.classList.toggle('sumiu',y>antes&&y>300&&menu.getAttribute('aria-expanded')!=='true');antes=y},{passive:true});

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(v){document.body.classList.toggle('no-pedido',v[0].isIntersecting)},{rootMargin:'-35% 0px -35% 0px'}).observe(cx);
    var ob=new IntersectionObserver(function(v){v.forEach(function(e){if(e.isIntersecting){e.target.classList.add('viu');ob.unobserve(e.target)}})},{threshold:.35});
    document.querySelectorAll('.pq li').forEach(function(l){ob.observe(l)});
  }
})();
