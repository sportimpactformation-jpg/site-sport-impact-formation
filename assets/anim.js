/* Animations communes Sport Impact Formation */
(function(){
  var doux=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fin=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var html=document.documentElement;
  var vt=('onpagereveal' in window)||(CSS&&CSS.supports&&CSS.supports('view-transition-name: a'));
  if(vt&&('onpageswap' in window))html.classList.add('sif-vt');

  /* ---------- rideau entre les pages (si pas de transition native) ---------- */
  var logo=(document.querySelector('.sif-logo img')||{}).src||'';
  var r=document.createElement('div');r.className='sif-rideau';r.setAttribute('aria-hidden','true');
  r.innerHTML=logo?'<img alt="" src="'+logo+'">':'';document.body.appendChild(r);
  function interne(a){
    if(!a||a.target==='_blank'||a.hasAttribute('download'))return false;
    var h=a.getAttribute('href')||'';
    if(!h||h.charAt(0)==='#'||/^(mailto|tel|javascript):/i.test(h))return false;
    try{var u=new URL(a.href,location.href);return u.origin===location.origin&&!(u.pathname===location.pathname&&u.hash)}catch(e){return false}
  }
  if(!html.classList.contains('sif-vt')&&!doux){
    document.addEventListener('click',function(e){
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;
      var a=e.target.closest&&e.target.closest('a[href]');if(!interne(a))return;
      e.preventDefault();var dest=a.href;r.classList.remove('part');r.classList.add('monte');
      setTimeout(function(){location.href=dest},380);
    });
    window.addEventListener('pageshow',function(){r.classList.remove('monte','part')});
  }

  /* ---------- barre de lecture ---------- */
  var b=document.createElement('div');b.className='sif-progres';document.body.appendChild(b);
  var raf=0;function prog(){raf=0;var h=document.documentElement.scrollHeight-innerHeight;b.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'}
  addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(prog)},{passive:true});prog();

  /* ---------- parallaxe du bandeau ---------- */
  var fond=document.querySelector('.pg-hero .fond');
  if(fond&&!doux){addEventListener('scroll',function(){var y=Math.min(scrollY,700);fond.style.transform='translateY('+(y*.25)+'px) scale(1.08)'},{passive:true})}

  if(doux)return;

  /* ---------- titres mot à mot ---------- */
  var h1=document.querySelector('.pg-hero h1');
  if(h1){var i=0;(function decoupe(n){Array.prototype.slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){
          if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return}
          var s=document.createElement('span');s.className='m';s.style.animationDelay=(.08+i++*.07)+'s';s.textContent=t;f.appendChild(s)});
        n.replaceChild(f,c)}else if(c.nodeType===1)decoupe(c)})})(h1);h1.classList.add('sif-mots')}

  /* ---------- compteurs ---------- */
  function format(n){return n.toLocaleString('fr-FR').replace(/ /g,' ')}
  var cps=[];Array.prototype.forEach.call(document.querySelectorAll('[data-compte],.chiffre b,.compteur'),function(el){
    var t=el.textContent.trim(),m=t.match(/^([^0-9]*)([0-9][0-9\s  .]*)(.*)$/);if(!m)return;
    var v=parseInt(m[2].replace(/[^0-9]/g,''),10);if(!v||v<3)return;
    cps.push({el:el,av:m[1],v:v,ap:m[3]});el.textContent=m[1]+'0'+m[3];
  });
  if(cps.length&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
      var c=cps.filter(function(x){return x.el===e.target})[0];var t0=performance.now(),d=1600;
      (function pas(t){var p=Math.min(1,(t-t0)/d),q=1-Math.pow(1-p,3);c.el.textContent=c.av+format(Math.round(c.v*q))+c.ap;if(p<1)requestAnimationFrame(pas)})(t0)})},{threshold:.5});
    cps.forEach(function(c){io.observe(c.el)});
  }else cps.forEach(function(c){c.el.textContent=c.av+format(c.v)+c.ap});

  /* ---------- cartes 3D ---------- */
  if(fin){Array.prototype.forEach.call(document.querySelectorAll('.carte,.carte-photo,.porte,.theme,.formule,.chiffre,.fmt,.course,.tele,.handi'),function(c){
    c.classList.add('sif-3d');if(getComputedStyle(c).position==='static')c.style.position='relative';
    var rf=document.createElement('span');rf.className='sif-reflet';c.appendChild(rf);
    c.addEventListener('pointermove',function(e){var R=c.getBoundingClientRect(),x=(e.clientX-R.left)/R.width,y=(e.clientY-R.top)/R.height;
      c.classList.add('actif');c.style.transform='perspective(900px) rotateX('+((.5-y)*7)+'deg) rotateY('+((x-.5)*9)+'deg) translateY(-4px)';
      c.style.setProperty('--x',x*100+'%');c.style.setProperty('--y',y*100+'%')});
    c.addEventListener('pointerleave',function(){c.classList.remove('actif');c.style.transform=''});
  })}

  /* ---------- boutons aimantés ---------- */
  if(fin){Array.prototype.forEach.call(document.querySelectorAll('.btn,.sif-cta'),function(bt){bt.classList.add('sif-aimant');
    bt.addEventListener('pointermove',function(e){var R=bt.getBoundingClientRect();bt.style.transform='translate('+((e.clientX-R.left-R.width/2)*.18)+'px,'+((e.clientY-R.top-R.height/2)*.25)+'px)'});
    bt.addEventListener('pointerleave',function(){bt.style.transform=''})})}
})();

/* ---------- vidéo en grand (data-video) ---------- */
(function(){
  var liens=document.querySelectorAll('[data-video]');if(!liens.length)return;
  var m=document.createElement('div');m.className='sif-modale';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML='<div class="boite"><button class="x" type="button" aria-label="Fermer">×</button><video controls playsinline></video><p class="leg"></p></div>';
  document.body.appendChild(m);var v=m.querySelector('video'),l=m.querySelector('.leg');
  function ferme(){m.classList.remove('ouv');v.pause();setTimeout(function(){v.removeAttribute('src');v.load()},300)}
  m.addEventListener('click',function(e){if(e.target===m||e.target.classList.contains('x'))ferme()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')ferme()});
  Array.prototype.forEach.call(liens,function(a){a.addEventListener('click',function(e){e.preventDefault();
    v.src=a.getAttribute('data-video');l.textContent=a.getAttribute('data-legende')||'';m.classList.add('ouv');try{v.play()}catch(x){}})});
})();
