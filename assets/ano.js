/* ano do rodapé: o HTML traz 2027 e vira sozinho a cada ano novo */
document.querySelectorAll('[data-ano]').forEach(function(e){e.textContent=Math.max(+e.textContent,new Date().getFullYear())});
