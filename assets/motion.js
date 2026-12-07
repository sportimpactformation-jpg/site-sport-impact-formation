/* Sport Impact Formation : animations reprises de la maquette (GSAP + ScrollTrigger + Lenis).
   Voile de transition entre les pages, défilement fluide, titres mot à mot, photos qui se dévoilent,
   cartes en cascade, chiffres en chronomètre, bandeau qui accélère, en-tête qui se cache, barre de lecture. */
(function(){
var root=document.documentElement;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
var LOGO=($('.sif-logo img')||{}).src||'';
var lenis=null;
if('scrollRestoration' in history) history.scrollRestoration='manual';

/* ----- voile d'arrivée (posé tout de suite pour éviter un flash) ----- */
var cover=document.createElement('div'); cover.className='sif-cover'; cover.setAttribute('aria-hidden','true');
if(!reduce && window.gsap) document.body.appendChild(cover); else root.classList.add('sif-pret');
setTimeout(function(){ removeCover(); [].slice.call(document.querySelectorAll('.sif-wipe')).forEach(function(w){ if(!leaving) w.remove(); }); }, 6000);
var removeCover=function(){ if(cover.parentNode) cover.remove(); root.classList.add('sif-pret'); };

function makeWipe(){
  var w=document.createElement('div'); w.className='sif-wipe'; w.setAttribute('aria-hidden','true');
  w.innerHTML='<div class="sif-wipe__p sif-wipe__p--b"></div><div class="sif-wipe__p sif-wipe__p--a"></div><div class="sif-wipe__logo">'+(LOGO?'<img src="'+LOGO+'" alt="">':'')+'<b>Sport Impact Formation</b><span class="sif-wipe__line"><i></i></span></div>';
  document.body.appendChild(w); return w;
}
// première visite : logo, ligne d'arrivée qui se trace, puis le voile file vers la droite
function introLong(onReveal){
  return new Promise(function(res){
    var w=makeWipe(); gsap.set('.sif-wipe__p',{x:'0%',skewX:0}); removeCover();
    gsap.timeline({onComplete:function(){w.remove();res();}})
      .set('.sif-wipe__logo',{opacity:1})
      .from('.sif-wipe__logo img',{scale:.5,opacity:0,duration:.55,ease:'back.out(1.8)'})
      .from('.sif-wipe__logo b',{y:14,opacity:0,duration:.4,ease:'power3.out'},'-=.3')
      .to('.sif-wipe__line i',{scaleX:1,duration:.5,ease:'power2.inOut'},'-=.2')
      .to('.sif-wipe__logo',{opacity:0,scale:.92,duration:.25,ease:'power2.in'},'+=.1')
      .add(onReveal,'-=.1')
      .to('.sif-wipe__p--a',{x:'130%',skewX:-12,duration:.62,ease:'power3.inOut'},'-=.15')
      .to('.sif-wipe__p--b',{x:'130%',skewX:-12,duration:.62,ease:'power3.inOut'},'<.08');
  });
}
// arrivée depuis une autre page : la page est déjà couverte, le voile s'en va
function introShort(onReveal){
  return new Promise(function(res){
    var w=makeWipe(); gsap.set('.sif-wipe__p',{x:'0%',skewX:0}); gsap.set('.sif-wipe__logo',{opacity:1}); removeCover();
    gsap.timeline({onComplete:function(){w.remove();res();}})
      .to('.sif-wipe__logo',{opacity:0,scale:.92,duration:.22,ease:'power2.in'},.08)
      .add(onReveal,'-=.05')
      .to('.sif-wipe__p--a',{x:'130%',skewX:-12,duration:.55,ease:'power3.inOut'},'-=.1')
      .to('.sif-wipe__p--b',{x:'130%',skewX:-12,duration:.55,ease:'power3.inOut'},'<.07');
  });
}
// départ : le voile traverse l'écran de gauche à droite
var leaving=false;
function leave(url){
  if(leaving) return; leaving=true;
  try{sessionStorage.setItem('sif-nav','1')}catch(e){}
  if(reduce||!window.gsap){location.href=url;return;}
  var top=$('.sif-top'); if(top) top.classList.remove('ouvert'); document.body.classList.remove('sif-bloque');
  makeWipe();
  gsap.timeline({onComplete:function(){location.href=url;}})
    .to('.sif-wipe__p--b',{x:'0%',skewX:0,duration:.5,ease:'power3.inOut'})
    .to('.sif-wipe__p--a',{x:'0%',skewX:0,duration:.5,ease:'power3.inOut'},'<.07')
    .to('.sif-wipe__logo',{opacity:1,duration:.25,ease:'power2.out'},'-=.2')
    .to({},{duration:.1});
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a'); if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('download')||a.hasAttribute('data-video')) return;
  var href=a.getAttribute('href'); if(!href||/^(mailto|tel|javascript):/i.test(href)) return;
  var u; try{u=new URL(a.href,location.href)}catch(x){return}
  if(u.origin!==location.origin) return;
  var same=u.pathname.replace(/\.html$/,'')===location.pathname.replace(/\.html$/,'');
  if(same){
    if(u.hash){var t=document.getElementById(decodeURIComponent(u.hash.slice(1)));if(t){e.preventDefault();lenis?lenis.scrollTo(t,{offset:-80}):t.scrollIntoView({behavior:'smooth'});}}
    return;
  }
  e.preventDefault(); leave(u.href);
});
window.addEventListener('pageshow',function(e){ if(e.persisted){ leaving=false; $$('.sif-wipe').forEach(function(t){t.remove()}); removeCover(); } });

/* ----- outils ----- */
function splitWords(h){
  var walk=function(n){[].slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(p));return;}var w=document.createElement('span');w.className='sif-w';var i=document.createElement('span');i.textContent=p;w.appendChild(i);f.appendChild(w);});c.replaceWith(f);}
    else if(c.nodeType===1&&c.tagName!=='BR'&&c.tagName!=='SVG'&&!c.classList.contains('sif-w'))walk(c);
  });};
  walk(h); h.classList.add('sif-split'); h.classList.remove('rv'); h.classList.add('vu');
  return $$('.sif-w>span',h);
}
var take=function(els){els.forEach(function(e){e.classList.remove('rv');e.classList.add('vu','on');});return els;};

// chronomètre : chaque chiffre est une colonne qui roule jusqu'à sa valeur
function odometer(el){
  var t=el.textContent.trim(), m=t.match(/^([^0-9]*)([0-9][0-9\s  .]*)(.*)$/); if(!m) return null;
  var v=parseInt(m[2].replace(/[^0-9]/g,''),10); if(isNaN(v)) return null;
  var final=m[1]+(v>=1000?v.toLocaleString('fr-FR').replace(/[\s  ]/g,' '):String(v))+m[3];
  el.textContent=''; el.classList.add('odo');
  var cols=[];
  [].slice.call(final).forEach(function(ch){
    if(/\d/.test(ch)){
      var c=document.createElement('span');c.className='odo__d';
      var ph=document.createElement('span');ph.className='odo__ph';ph.textContent=ch;c.appendChild(ph);
      var s=document.createElement('span');s.className='odo__s';
      s.innerHTML='012345678901234567890123456789'.split('').map(function(d){return '<i>'+d+'</i>'}).join('');
      c.appendChild(s);el.appendChild(c);cols.push({s:s,d:+ch});
    } else {var o=document.createElement('span');o.className='odo__c';o.textContent=ch;el.appendChild(o);}
  });
  var n=cols.length;
  return function(){cols.forEach(function(c,k){gsap.fromTo(c.s,{yPercent:0},{yPercent:-(20+c.d)*(100/30),duration:1.3+(n-k)*.22,ease:'power3.out'});});};
}

/* ----- en-tête de page ----- */
function heroIntro(){
  var hero=$('.fd-hero')||$('.pg-hero')||$('.e-hero')||$('section.hero')||$('.vue.on .bandeau');
  if(!hero) return;
  var h1=$('h1',hero)||$('.d',hero);
  var tl=gsap.timeline({defaults:{ease:'expo.out'}});
  if(h1){var w=splitWords(h1); tl.from(w,{yPercent:120,duration:1,stagger:.06});}
  var rest=$$('.eyebrow,p,.sous,.ctas,.bts,.btn,.tag,.puce,.h-sous',hero).filter(function(e){return !h1||!h1.contains(e)}).filter(function(e,i,a){return !a.some(function(o){return o!==e&&o.contains(e)})});
  if(rest.length) tl.from(rest,{y:30,opacity:0,duration:.9,stagger:.07,clearProps:'transform,opacity'},'<.25');
  var bg=$('.fond,.por,.e-vid,.bg-img',hero);
  if(bg){ tl.from(bg,{scale:1.18,duration:1.8,ease:'expo.out'},0);
    if(getComputedStyle(bg).position!=='fixed') gsap.to(bg,{yPercent:14,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}}); }
  if(h1) gsap.to(h1,{yPercent:-14,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
  var ph=$('.h-photo',hero); if(ph) gsap.from(ph,{y:120,opacity:0,duration:1.2,ease:'expo.out',delay:.15});
}

/* ----- au défilement ----- */
function scrollFx(){
  // titres découpés mot à mot
  $$('main h2, body > section h2, .vue.on h2, .fd h2').filter(function(h){return !h.closest('.fd-hero,.pg-hero,.hero,.e-hero')}).forEach(function(h){
    var words=splitWords(h);
    gsap.from(words,{yPercent:115,duration:1,ease:'expo.out',stagger:.045,scrollTrigger:{trigger:h,start:'top 90%'}});
  });
  // photos qui se dévoilent
  $$('.carte-photo,.auth-ph,.r-visu .photo,.duo .ph,.golf2-ph,.fd-tph,.ins-media .r-visu,.fondateur .pp,.presse .pr-papier,.theme').forEach(function(c){
    if(c.closest('.fd-hero,.pg-hero')) return;
    c.classList.add('sif-clip'); c.classList.remove('rv'); c.classList.add('vu');
    gsap.to(c,{clipPath:'inset(0% 0 0 0)',duration:1.2,ease:'expo.inOut',scrollTrigger:{trigger:c,start:'top 90%'},onComplete:function(){c.style.clipPath='none';}});
    var im=$('img',c); if(im) gsap.from(im,{scale:1.3,duration:1.8,ease:'expo.out',scrollTrigger:{trigger:c,start:'top 90%'}});
  });
  // cartes en cascade
  $$('.portes,.eq-grid,.fmts,.cartes,.formules,.courses,.offres4,.ins-axes,.etapes,.chiffres,.fd-chif,.golf2,.presse,.faq-liste,.panneau').forEach(function(g){
    var it=take([].slice.call(g.children).filter(function(x){return !x.classList.contains('sif-clip')}));
    if(!it.length) return;
    gsap.from(it,{y:70,opacity:0,duration:1,ease:'expo.out',stagger:.12,clearProps:'transform,opacity',scrollTrigger:{trigger:g,start:'top 88%'}});
  });
  // chiffres : les cartes arrivent, les chiffres roulent, le reflet passe
  $$('.chiffres,.fd-chif').forEach(function(box){
    var cards=[].slice.call(box.children);
    var runs=$$('b',box).map(odometer).filter(Boolean);
    cards.forEach(function(c){c.classList.add('sif-stat')});
    ScrollTrigger.create({trigger:box,start:'top 88%',once:true,onEnter:function(){
      runs.forEach(function(run,k){setTimeout(run,150+k*140)});
      cards.forEach(function(s,k){setTimeout(function(){s.classList.add('is-in')},400+k*140)});
    }});
  });
  $$('[data-compte],.compteur').forEach(function(el){var run=odometer(el);if(run)ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:run});});
  // vidéos : lecture seulement quand elles sont visibles
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){var v=en.target;if(en.isIntersecting){v.play&&v.play().catch(function(){});}else v.pause&&v.pause();});},{threshold:.25});
    $$('video[autoplay],video[muted]').forEach(function(v){io.observe(v)});
  }
  // bloc vidéo / reportage
  $$('.tele,.handi').forEach(function(b){
    b.classList.remove('rv'); b.classList.add('vu');
    gsap.from(b,{scale:.85,opacity:0,duration:1.3,ease:'expo.out',clearProps:'transform,opacity',scrollTrigger:{trigger:b,start:'top 85%'}});
    var p=$('.lecture,.play',b); if(p) gsap.from(p,{scale:0,duration:.8,ease:'back.out(2.4)',delay:.5,scrollTrigger:{trigger:b,start:'top 85%'}});
  });
  // bulles de la carte du fondateur
  var bul=$$('.fd-bulle'); if(bul.length) gsap.from(bul,{scale:0,duration:.9,ease:'back.out(2)',stagger:.12,scrollTrigger:{trigger:'.fd-carte',start:'top 80%'}});
  var pins=$$('.fd-pin'); if(pins.length) gsap.from(pins,{y:-50,opacity:0,duration:.8,ease:'bounce.out',stagger:.07,delay:.4,scrollTrigger:{trigger:'.fd-carte',start:'top 80%'}});
  // bandeaux qui accélèrent avec la vitesse de défilement
  $$('.piste').forEach(function(p){
    var an=p.getAnimations&&p.getAnimations()[0]; if(!an) return;
    ScrollTrigger.create({start:0,end:'max',onUpdate:function(s){an.playbackRate=1+Math.min(Math.abs(s.getVelocity())/450,5);clearTimeout(p.__t);p.__t=setTimeout(function(){an.playbackRate=1;},180);}});
  });
  // appels à l'action
  $$('.appel .btn,.contact .btn,.devis .btn,.faq-cta .btn,.fd-aussi a').forEach(function(b){
    gsap.from(b,{scale:.6,opacity:0,duration:1,ease:'back.out(2)',clearProps:'transform,opacity',scrollTrigger:{trigger:b,start:'top 92%'}});
  });
  // apparitions génériques (ce qui n'a pas sa propre scène)
  $$('.rv').filter(function(e){return !e.closest('.fd-hero,.pg-hero,.hero,.e-hero')}).forEach(function(e){
    e.classList.remove('rv'); e.classList.add('vu','on');
    gsap.from(e,{y:36,opacity:0,duration:1,ease:'expo.out',clearProps:'transform,opacity',scrollTrigger:{trigger:e,start:'top 92%'}});
  });
  if(location.hash){var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)setTimeout(function(){lenis?lenis.scrollTo(t,{offset:-80}):t.scrollIntoView();},300);}
}

/* ----- démarrage ----- */
var ready=new Promise(function(r){ if(document.readyState==='complete') r(); else window.addEventListener('load',r); setTimeout(r,2500); });
ready.then(function(){
  if(reduce||!(window.gsap&&window.ScrollTrigger)){root.classList.add('sif-sans-anim');removeCover();return;}
  gsap.registerPlugin(ScrollTrigger);
  if(!location.hash) scrollTo(0,0);
  if(false&&window.Lenis){
    lenis=new Lenis({duration:1.1,smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)}); gsap.ticker.lagSmoothing(0);
    window.__lenis=lenis;
  }
  // barre de lecture
  var pr=$('.sif-progres'); if(!pr){pr=document.createElement('div');pr.className='sif-progres';document.body.appendChild(pr);}
  gsap.to(pr,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.2}});
  // en-tête qui se cache, bouton collant sur mobile
  var header=$('.sif-top'), last=0;
  var sticky=document.createElement('div'); sticky.className='sif-collant';
  if(!/\/contact/.test(location.pathname)){sticky.innerHTML='<a href="/contact">Nous contacter <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>'; document.body.appendChild(sticky);}
  var fin=$('.sif-pied');
  ScrollTrigger.create({start:0,end:'max',onUpdate:function(s){
    var y=s.scroll();
    if(header){header.classList.toggle('is-scrolled',y>40);header.classList.toggle('is-hidden',y>last&&y>500&&!header.classList.contains('ouvert'));}
    var ft=fin?fin.getBoundingClientRect().top:Infinity;
    sticky.classList.toggle('is-on',y>innerHeight*.8&&ft>innerHeight);
    last=y;
  }});
  var fromNav=false,seen=false;
  try{fromNav=sessionStorage.getItem('sif-nav')==='1';seen=sessionStorage.getItem('sif-seen')==='1';sessionStorage.removeItem('sif-nav');sessionStorage.setItem('sif-seen','1');}catch(e){}
  var reveal=function(){ heroIntro(); setTimeout(scrollFx,120); };
  (!seen&&!fromNav?introLong(reveal):introShort(reveal)).then(function(){
    ScrollTrigger.refresh();
    $$('img').forEach(function(i){if(!i.complete)i.addEventListener('load',function(){ScrollTrigger.refresh()},{once:true});});
  });
});
})();
