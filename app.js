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
const motionButton=document.getElementById('motion-toggle');
function applyMotion(){document.body.classList.toggle('motion-paused',paused);motionButton.textContent=paused?'Play animations':'Pause animations';motionButton.setAttribute('aria-pressed',String(paused))}
applyMotion();
motionButton.addEventListener('click',()=>{paused=!paused;applyMotion();requestUpdate()});
reduce.addEventListener('change',()=>{paused=reduce.matches;applyMotion()});
const progress=document.querySelector('.scroll-progress');
const parallax=document.querySelectorAll('[data-parallax]');
function update(){scheduled=false;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,max))+')';if(!paused&&!reduce.matches&&innerWidth>760){parallax.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)el.style.transform='translateY('+(-r.top*.08)+'px)'})}}
function requestUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
addEventListener('scroll',requestUpdate,{passive:true});addEventListener('resize',requestUpdate);requestUpdate();
const image=document.getElementById('program-photo');
const photoSources=Array.from(document.querySelectorAll('.gallery-item img')).map(i=>({src:i.src,alt:i.alt}));
const trainingPhotos=[photoSources[1],photoSources[4],photoSources[2],photoSources[3]];
document.querySelectorAll('.program-trigger').forEach(trigger=>trigger.addEventListener('click',()=>{const index=Number(trigger.dataset.program);document.querySelectorAll('.program').forEach((program,i)=>{const active=i===index;program.classList.toggle('active',active);const button=program.querySelector('button');button.setAttribute('aria-expanded',String(active));button.querySelector('.expand').textContent=active?'−':'+';program.querySelector('.program-detail').hidden=!active});image.src=trainingPhotos[index].src;image.alt=trainingPhotos[index].alt}));
const form=document.getElementById('enquiry');
document.querySelectorAll('.enquire-program').forEach(a=>a.addEventListener('click',()=>{form.elements.discipline.value=a.dataset.choice}));
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const name=String(data.get('name')||'').trim();if(!name){form.elements.name.setCustomValidity('Please enter your name.');form.elements.name.reportValidity();return}form.elements.name.setCustomValidity('');const msg='Hi Iron Eagle! I would like to enquire about training.\n\nName: '+name+'\nPhone: '+String(data.get('phone')).trim()+'\nInterested in: '+data.get('discipline')+(String(data.get('goal')||'').trim()?'\nMy goal: '+String(data.get('goal')).trim():'')+'\n\nPlease share current batch timings, fees and how to get started.';const url='https://wa.me/918420615219?text='+encodeURIComponent(msg);const opened=window.open(url,'_blank','noopener,noreferrer');const status=document.getElementById('form-status');status.hidden=false;status.replaceChildren();status.append('Your enquiry is ready. ');const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Continue in WhatsApp';a.style.textDecoration='underline';status.append(a)});
form.elements.name.addEventListener('input',()=>form.elements.name.setCustomValidity(''));
const lightbox=document.querySelector('.lightbox');let selected=0;let previousFocus;
function renderPhoto(){document.getElementById('lightbox-image').src=photoSources[selected].src;document.getElementById('lightbox-image').alt=photoSources[selected].alt;document.getElementById('lightbox-caption').textContent=photoSources[selected].alt}
document.querySelectorAll('.gallery-item').forEach((b,i)=>b.addEventListener('click',()=>{selected=i;previousFocus=b;renderPhoto();lightbox.showModal();document.body.classList.add('modal-open')}));
document.querySelector('.lightbox-close').addEventListener('click',()=>lightbox.close());
document.querySelector('.lightbox-prev').addEventListener('click',()=>{selected=(selected+photoSources.length-1)%photoSources.length;renderPhoto()});
document.querySelector('.lightbox-next').addEventListener('click',()=>{selected=(selected+1)%photoSources.length;renderPhoto()});
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){selected=(selected+1)%photoSources.length;renderPhoto()}if(e.key==='ArrowLeft'){selected=(selected+photoSources.length-1)%photoSources.length;renderPhoto()}});
lightbox.addEventListener('close',()=>{document.body.classList.remove('modal-open');previousFocus?.focus()});
document.getElementById('year').textContent=new Date().getFullYear();
})();
