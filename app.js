(() => {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduce.matches;
let scheduled = false;
const nav = document.querySelector('.nav');
const menu = document.querySelector('.menu-toggle');
const reveals = document.querySelectorAll('.reveal');
if (!reduce.matches) document.body.classList.add('js-motion');
const observer = new IntersectionObserver(entries => entries.forEach(e => {if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.1});
reveals.forEach((el,i)=>{el.style.transitionDelay = (el.parentElement?.classList.contains('gallery-grid') ? (i%3)*65 : 0)+'ms';observer.observe(el)});
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');nav.classList.toggle('is-open',open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')}});
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
let lenis=null;
function syncSmoothScroll(){
 lenis?.destroy();lenis=null;
 if(!paused&&!reduce.matches&&finePointer.matches&&window.Lenis&&!navigator.connection?.saveData){
  lenis=new window.Lenis({autoRaf:true,lerp:0.11,smoothWheel:true,syncTouch:false,wheelMultiplier:0.95,anchors:{offset:-90,duration:1.05},prevent:node=>node.tagName==='TEXTAREA'||node.hasAttribute?.('data-lenis-prevent')});
 }
}
finePointer.addEventListener('change',syncSmoothScroll);
addEventListener('pagehide',()=>{lenis?.destroy();lenis=null});
addEventListener('pageshow',syncSmoothScroll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)lenis?.stop();else if(!document.querySelector('.lightbox')?.open)lenis?.start()});
const motionButton=document.getElementById('motion-toggle');
function applyMotion(){document.body.classList.toggle('motion-paused',paused);motionButton.textContent=paused?'Play animations':'Pause animations';motionButton.setAttribute('aria-pressed',String(paused));syncSmoothScroll()}
applyMotion();
motionButton.addEventListener('click',()=>{paused=!paused;applyMotion();requestUpdate()});
reduce.addEventListener('change',()=>{paused=reduce.matches;applyMotion()});
const progress=document.querySelector('.scroll-progress');
const parallax=Array.from(document.querySelectorAll('[data-parallax]')).map(el=>({el,section:el.parentElement,top:0,bottom:0,active:false}));
const nativeProgress=CSS.supports('animation-timeline: scroll()');
let maxScroll=1,viewport=innerHeight;
const activeObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{const item=parallax.find(p=>p.section===entry.target);if(item){item.active=entry.isIntersecting;item.el.classList.toggle('parallax-active',entry.isIntersecting)}});requestUpdate()},{rootMargin:'100px'});
parallax.forEach(item=>activeObserver.observe(item.section));
function measure(){
 const position=scrollY;viewport=innerHeight;maxScroll=Math.max(1,document.documentElement.scrollHeight-viewport);
 // Read layout together, outside the per-scroll rendering path.
 parallax.forEach(item=>{const rect=item.section.getBoundingClientRect();item.top=rect.top+position;item.bottom=item.top+rect.height});
 requestUpdate();
}
function update(){
 scheduled=false;const position=scrollY;
 if(!nativeProgress)progress.style.transform='scaleX('+Math.max(0,Math.min(1,position/maxScroll))+')';
 const animate=!paused&&!reduce.matches&&innerWidth>760;
 parallax.forEach(item=>{if(animate&&item.active){const shift=Math.max(-80,Math.min(80,(position-item.top)*0.055));item.el.style.transform='translate3d(0,'+shift+'px,0)'}else if(!animate)item.el.style.transform=''});
}
function requestUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
const resizeObserver=new ResizeObserver(measure);
resizeObserver.observe(document.body);
addEventListener('scroll',requestUpdate,{passive:true});
addEventListener('resize',measure,{passive:true});
document.fonts?.ready.then(measure);
measure();
const image=document.getElementById('program-photo');
const photoSources=Array.from(document.querySelectorAll('.gallery-item img')).map(i=>({src:i.src,srcset:i.srcset,alt:i.alt}));
const trainingPhotos=[photoSources[1],photoSources[4],photoSources[2],photoSources[3]];
document.querySelectorAll('.program-trigger').forEach(trigger=>trigger.addEventListener('click',()=>{const index=Number(trigger.dataset.program);document.querySelectorAll('.program').forEach((program,i)=>{const active=i===index;program.classList.toggle('active',active);const button=program.querySelector('button');button.setAttribute('aria-expanded',String(active));button.querySelector('.expand').textContent=active?'−':'+';program.querySelector('.program-detail').hidden=!active});image.src=trainingPhotos[index].src;image.srcset=trainingPhotos[index].srcset;image.sizes='(max-width: 760px) 100vw, 42vw';image.alt=trainingPhotos[index].alt}));
const form=document.getElementById('enquiry');
document.querySelectorAll('.enquire-program').forEach(a=>a.addEventListener('click',()=>{form.elements.discipline.value=a.dataset.choice}));
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const name=String(data.get('name')||'').trim();if(!name){form.elements.name.setCustomValidity('Please enter your name.');form.elements.name.reportValidity();return}form.elements.name.setCustomValidity('');const msg='Hi Iron Eagle! I would like to enquire about training.\n\nName: '+name+'\nPhone: '+String(data.get('phone')).trim()+'\nInterested in: '+data.get('discipline')+(String(data.get('goal')||'').trim()?'\nMy goal: '+String(data.get('goal')).trim():'')+'\n\nPlease share current batch timings, fees and how to get started.';const url='https://wa.me/918420615219?text='+encodeURIComponent(msg);const opened=window.open(url,'_blank','noopener,noreferrer');const status=document.getElementById('form-status');status.hidden=false;status.replaceChildren();status.append('Your enquiry is ready. ');const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Continue in WhatsApp';a.style.textDecoration='underline';status.append(a)});
form.elements.name.addEventListener('input',()=>form.elements.name.setCustomValidity(''));
const lightbox=document.querySelector('.lightbox');let selected=0;let previousFocus;
function renderPhoto(){document.getElementById('lightbox-image').src=photoSources[selected].src;document.getElementById('lightbox-image').srcset=photoSources[selected].srcset;document.getElementById('lightbox-image').sizes='90vw';document.getElementById('lightbox-image').alt=photoSources[selected].alt;document.getElementById('lightbox-caption').textContent=photoSources[selected].alt}
document.querySelectorAll('.gallery-item').forEach((b,i)=>b.addEventListener('click',()=>{selected=i;previousFocus=b;renderPhoto();lenis?.stop();lightbox.showModal();document.body.classList.add('modal-open')}));
document.querySelector('.lightbox-close').addEventListener('click',()=>lightbox.close());
document.querySelector('.lightbox-prev').addEventListener('click',()=>{selected=(selected+photoSources.length-1)%photoSources.length;renderPhoto()});
document.querySelector('.lightbox-next').addEventListener('click',()=>{selected=(selected+1)%photoSources.length;renderPhoto()});
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){selected=(selected+1)%photoSources.length;renderPhoto()}if(e.key==='ArrowLeft'){selected=(selected+photoSources.length-1)%photoSources.length;renderPhoto()}});
lightbox.addEventListener('close',()=>{document.body.classList.remove('modal-open');lenis?.start();previousFocus?.focus()});
document.getElementById('year').textContent=new Date().getFullYear();
})();
