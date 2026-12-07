/* Sport Impact Formation · menu, sous-menu, apparitions */
(function(){
  var top=document.querySelector('.sif-top');
  if(top){
    var bg=top.querySelector('.sif-burger');
    bg&&bg.addEventListener('click',function(){
      var o=top.classList.toggle('ouvert');
      bg.setAttribute('aria-expanded',o?'true':'false');
      document.body.classList.toggle('sif-bloque',o);
    });
    Array.prototype.forEach.call(top.querySelectorAll('.sif-sub>button'),function(b){
      b.addEventListener('click',function(){
        var p=b.parentNode,o=p.classList.toggle('ouv');b.setAttribute('aria-expanded',o?'true':'false');
      });
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){top.classList.remove('ouvert');document.body.classList.remove('sif-bloque')}});
  }
  /* apparitions des pages construites */
  var rv=document.querySelectorAll('.pg .rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{threshold:.12});
    Array.prototype.forEach.call(rv,function(el){io.observe(el)});
  }
  setTimeout(function(){Array.prototype.forEach.call(rv,function(el){el.classList.add('vu')})},5000);
})();
