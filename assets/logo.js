/* o logo chega correndo (site.js); se algo falhar, aparece sozinho. Arquivo próprio porque a CSP não aceita script embutido */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){var lg=document.querySelector('.marca');lg.style.opacity=0;setTimeout(function(){lg.style.opacity=''},3000)}
