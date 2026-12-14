/* Animations communes Sport Impact Formation */
(function(){
  var doux=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fin=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var html=document.documentElement;

  if(doux)return;
  /* ---------- cartes 3D ---------- */
  if(fin){Array.prototype.forEach.call(document.querySelectorAll('.carte,.carte-photo,.porte,.theme,.formule,.chiffre,.fmt,.course,.tele,.handi'),function(c){
    c.classList.add('sif-3d');if(getComputedStyle(c).position==='static')c.style.position='relative';
    var rf=document.createElement('span');rf.className='sif-reflet';c.appendChild(rf);
    c.addEventListener('pointermove',function(e){var R=c.getBoundingClientRect(),x=(e.clientX-R.left)/R.width,y=(e.clientY-R.top)/R.height;
      c.classList.add('actif');c.style.transform='perspective(900px) rotateX('+((.5-y)*7)+'deg) rotateY('+((x-.5)*9)+'deg) translateY(-4px)';
      c.style.setProperty('--x',x*100+'%');c.style.setProperty('--y',y*100+'%')});
    c.addEventListener('pointerleave',function(){c.classList.remove('actif');c.style.transform=''});
  })}

})();

/* ---------- vidéo en grand (data-video) ---------- */
(function(){
  var liens=document.querySelectorAll('[data-video]');if(!liens.length)return;
  var m=document.createElement('div');m.className='sif-modale';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML='<div class="boite"><button class="x" type="button" aria-label="Fermer">×</button><video controls playsinline></video><p class="leg"></p></div>';
  document.documentElement.appendChild(m);var v=m.querySelector('video'),l=m.querySelector('.leg');
  function ferme(){m.classList.remove('ouv');v.pause();setTimeout(function(){v.removeAttribute('src');v.load()},300)}
  m.addEventListener('click',function(e){if(e.target===m||e.target.classList.contains('x'))ferme()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')ferme()});
  Array.prototype.forEach.call(liens,function(a){a.addEventListener('click',function(e){e.preventDefault();
    v.src=a.getAttribute('data-video');l.textContent=a.getAttribute('data-legende')||'';m.classList.add('ouv');try{v.play()}catch(x){}})});
})();
