{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,ar=root.lang==='ar',L=ar?1:0,t=(e,a)=>ar?a:e;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(still)root.classList.add('still');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,ease=p=>p*p*(3-2*p);
const wh=n=>`width="${SIZES[n][0]}" height="${SIZES[n][1]}"`,esc=s=>s.replace(/&/g,'&amp;');
const narrow=()=>innerWidth<=960||innerHeight>innerWidth;

/* language */
if(ar){$$('[data-ar]').forEach(e=>e.textContent=e.dataset.ar);document.title='أحمد قدري، تفضل بالجلوس'}
const lang=$('#lang');if(ar){lang.textContent='English';lang.lang='en'}
lang.onclick=()=>{const n=ar?'en':'ar';try{localStorage.setItem('lang',n)}catch(e){}
  history.scrollRestoration='manual';location.hash=n;location.reload()};

/* signature: ink outlines uncovered by centre-line strokes, one after another.
   A signature without outlines (d) is drawn directly with its strokes. */
function sign(el){
  const S=(ar&&SIGN.ar)||SIGN.en,[x,y,w,h]=S.box,id=el.dataset.sign,all=[];
  const line=(s,c)=>`<path d="${s.p}" fill="none" stroke="${c}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${s.l+2} ${s.l+s.w*2+9}"/>`;
  el.innerHTML=`<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${S.g.map((g,i)=>g.d
    ?`<mask id="${id}${i}" maskUnits="userSpaceOnUse" x="${x-200}" y="${y-200}" width="${w+400}" height="${h+400}">${g.s.map(s=>line(s,'#fff')).join('')}</mask><path d="${g.d}" fill="currentColor" mask="url(#${id}${i})"/>`
    :g.s.map(s=>line(s,'currentColor')).join('')).join('')}</svg>`;
  const T=gsap.timeline({paused:true}),st=S.g.flatMap(g=>g.s),sum=st.reduce((a,s)=>a+s.l,0),D=2.7;
  $$('[stroke-dasharray]',el).forEach((p,i)=>{const s=st[i],off=s.l+s.w+4;
    T.fromTo(p,{strokeDashoffset:off,visibility:'hidden'},{strokeDashoffset:0,visibility:'visible',duration:Math.max(.035,D*s.l/sum),ease:'none'})});
  if(still)T.progress(1);return T}
const heroSign=sign($('[data-sign=hero]')),quoteSign=sign($('[data-sign=quote]'));

/* motion setup */
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
let lenis=null;
if(!still){lenis=new Lenis({lerp:.11});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(x=>lenis.raf(x*1000));gsap.ticker.lagSmoothing(0)}
const go=y=>lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);
const topOf=e=>e.getBoundingClientRect().top+scrollY;
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();const id=a.getAttribute('href').slice(1);go(id==='top'?0:topOf($('#'+id))-(id==='about'?0:0))});

/* 1 walk in, sit down while the camera moves closer, then sign behind the shoulder */
{const v=$('#walk'),seat=$$('.seat,.front'),bits=$$('.role,.data dl div');let moved=false,done=false;
 const push=d=>{if(moved)return;moved=true;gsap.to(v,{scale:1/.78,duration:d,ease:'power2.inOut'})};
 const say=()=>{if(done)return;done=true;push(.01);gsap.set('.front',{visibility:'visible'});gsap.fromTo('.seat',{autoAlpha:0},{autoAlpha:1,duration:.3,onComplete:()=>{v.pause();v.style.visibility='hidden'}});heroSign.play();
  gsap.to(bits,{opacity:1,y:0,duration:.7,stagger:.09,delay:1.1,ease:'power3.out'})};
 if(still)gsap.set(seat,{visibility:'visible'});
 else{gsap.set(bits,{opacity:0,y:18});
  const watch=()=>{if(v.currentTime>2.1)push(2);if(v.currentTime>4.35||v.ended)say();else if(!done)requestAnimationFrame(watch)};
  const p=v.play();if(p)p.then(watch,say);else watch();
  v.onerror=say;setTimeout(()=>{if(v.currentTime<.05)say()},7000);setTimeout(say,12000)}}

/* 2 quote: words arrive, the pen signs, then its line runs on to the next scene */
{const q=$('blockquote'),sg=$('.quote .sign'),box=$('.quote'),p=$('.trail path');let len=0,tr;
 const draw=()=>{const b=box.getBoundingClientRect(),s=sg.getBoundingClientRect(),W=b.width,H=b.height,d=1;
   const x=s.left+s.width*.987-b.left,y=s.top+s.height*.482-b.top,e=W*.96,m=W*.2;
   p.setAttribute('d',`M${x} ${y}C${x+d*W*.16} ${y-20} ${e} ${y+H*.02} ${e-d*W*.05} ${mix(y,H,.3)}S${m+d*W*.1} ${mix(y,H,.36)} ${m} ${mix(y,H,.62)}S${W*.5-d*W*.06} ${mix(y,H,.8)} ${W*.5} ${H+40}`);
   len=p.getTotalLength();p.style.strokeDasharray=len;if(tr)p.style.strokeDashoffset=len*(1-tr.progress);else p.style.strokeDashoffset=still?0:len};
 draw();
 if(!still){
  q.innerHTML=q.textContent.split(' ').map(w=>`<span style="display:inline-block">${w}</span>`).join(' ');
  gsap.from('blockquote span',{y:60,opacity:0,rotation:()=>gsap.utils.random(-7,7),duration:.9,stagger:.05,ease:'power3.out',scrollTrigger:{trigger:q,start:'top 78%'}});
  ScrollTrigger.create({trigger:sg,start:'top 82%',once:true,onEnter:()=>quoteSign.play()});
  tr=ScrollTrigger.create({trigger:sg,start:'center 62%',endTrigger:box,end:'bottom 92%',scrub:true,onUpdate:s=>p.style.strokeDashoffset=len*(1-s.progress)});
 }
 ScrollTrigger.addEventListener('refresh',draw)}

/* 3 ribbon */
const FILL='ineos-dune edu-1 rsgt-f3 food-2 hunt-1 travel-1 adl-5 sport-1 darin-8 auto-5 rsgt-p1 food-7 wed-6 darin-1 edu-3 oli-2 auto-8 travel-4 hunt-4 adl-1 darin-10 food-1 booth-2 edu-5'.split(' ');
const deck=$('.deck'),cards=[];
{for(let i=0;i<31;i++)cards.push(FILL[i%FILL.length]);
 deck.innerHTML=cards.map(n=>`<div><img src="img/${n}.webp" ${wh(n)} alt="" loading="lazy"></div>`).join('')}
const live=[]; /* scenes drawn each frame only while they are on screen */
const scene=(sel,fn)=>{const s={p:0,on:false};ScrollTrigger.create({trigger:sel,start:'top bottom',end:'bottom top',onToggle:x=>s.on=x.isActive});
  ScrollTrigger.create({trigger:sel,start:'top top',end:'bottom bottom',onUpdate:x=>s.p=x.progress,onRefresh:x=>s.p=x.progress});live.push(()=>s.on&&fn(s.p,root.clientWidth,innerHeight))};
if(!still){
 scene('.ribbon',(p,W,H)=>{
  const nr=narrow(),cw=nr?Math.min(W*.36,H*.24):Math.min(W*.155,H*.33);deck.style.setProperty('--cw',cw+'px');
  const gap=cw*.42,d=ar?-1:1,time=performance.now()/2600;
  cards.forEach((n,i)=>{
   const u=(i-15)*gap+mix(W*.5+18*gap,-(W*.1+12*gap),p),ph=u/(W*(nr?.9:.36))+time*.35;
   const x=u*d,y=Math.sin(ph)*H*.16+H*.03,z=Math.cos(ph*1.1)*cw*.9-80,ry=(-52+18*Math.cos(ph))*d,rz=Math.cos(ph)*13*d;
   deck.children[i].style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`})});
}

/* 4 work: an endless slider. The middle card is open, its neighbours wait closed. */
const ALL=PROJECTS.length-1;
{const rail=$('.rail'),N=ALL,d=ar?-1:1,S={x:0};
 rail.innerHTML=PROJECTS.slice(0,N).map((p,i)=>`<button type="button" class="card" data-i="${i}"><span class="pic"><img src="img/${p.card[0]}.webp" ${wh(p.card[0])} style="object-position:${p.card[1]}" alt="" loading="lazy" draggable="false"></span><span class="shut"><i>${p.k[L]}</i><b>${p.n[L]}</b></span><span class="full"><i>${p.k[L]}</i><b>${p.n[L]}</b><span>${p.s[L]}</span><em>${t('View project','شاهد المشروع')}</em></span></button>`).join('');
 const el=$$('.card',rail);let A,C,G=14,on=-1;
 const mod=(v,n)=>((v%n)+n)%n;
 const paint=()=>{const W=rail.clientWidth,half=N/2,front=mod(Math.round(S.x),N);
  el.forEach((e,i)=>{const k=mod(i-S.x+half,N)-half,b=Math.abs(k),o=clamp(1-b),w=C+(A-C)*o,x=Math.sign(k)*(Math.min(b,1)*((A+C)/2+G)+Math.max(b-1,0)*(C+G));
   const seen=Math.abs(x)-w/2<W/2+40;e.style.visibility=seen?'visible':'hidden';if(!seen)return;
   e.style.width=w+'px';e.style.setProperty('--o',o.toFixed(3));e.style.transform=`translateX(${(W/2+x*d-w/2).toFixed(1)}px)`});
  if(front!==on){on=front;el.forEach((e,i)=>{const y=i===on;e.classList.toggle('on',y);e.tabIndex=y?0:-1;e.setAttribute('aria-label',PROJECTS[i].n[L]+(y?t(', view project','، شاهد المشروع'):''))})}};
 const size=()=>{const W=rail.clientWidth,nr=narrow();A=nr?Math.min(W*.76,440):clamp(W*.325,380,560);C=nr?Math.min(W*.56,320):clamp(W*.178,200,310);rail.style.setProperty('--a',A+'px');rail.style.setProperty('--c',C+'px');paint()};
 const slide=(x,dur=.85)=>gsap.to(S,{x,duration:still?0:dur,ease:'power3.out',overwrite:true,onUpdate:paint,onComplete:paint});
 let goal=0;const step=n=>{goal=Math.round(goal)+n;slide(goal)};
 $('.prev').onclick=()=>step(-1);$('.fwd').onclick=()=>step(1);
 $('.prev').setAttribute('aria-label',t('Previous project','المشروع السابق'));$('.fwd').setAttribute('aria-label',t('Next project','المشروع التالي'));
 $('.prev').textContent=ar?'→':'←';$('.fwd').textContent=ar?'←':'→';
 rail.onkeydown=e=>{const s=e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0;if(s){e.preventDefault();step(s);el[mod(goal,N)].focus({preventScroll:true})}};
 let g=null,dragged=false;
 rail.onpointerdown=e=>{if(e.button)return;dragged=false;g={x:e.clientX,s:S.x,l:e.clientX,t:e.timeStamp,v:0}};
 rail.addEventListener('pointermove',e=>{if(!g)return;const m=e.clientX-g.x;if(!dragged){if(Math.abs(m)<7)return;dragged=true;gsap.killTweensOf(S);g.s=S.x;g.x=e.clientX;rail.setPointerCapture(e.pointerId);rail.classList.add('drag');return}
  g.v=mix(g.v,(e.clientX-g.l)/Math.max(1,e.timeStamp-g.t),.4);g.l=e.clientX;g.t=e.timeStamp;S.x=g.s-m*d/((A+C)/2+G);paint()});
 const drop=()=>{if(!g)return;if(dragged){const throwIt=-g.v*d*190/((A+C)/2+G);goal=Math.round(S.x+clamp(throwIt,-2,2));slide(goal,.7)}g=null;rail.classList.remove('drag')};
 rail.onpointerup=rail.onpointercancel=drop;
 rail.addEventListener('click',e=>{if(dragged){dragged=false;return}const c=e.target.closest('.card');if(!c)return;const i=+c.dataset.i;
  if(i===mod(goal,N))open(i);else step(mod(i-goal+N/2,N)-N/2|0)});
 rail.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.2){e.preventDefault();e.stopPropagation();if(!rail.w){rail.w=1;step(Math.sign(e.deltaX)*d);setTimeout(()=>rail.w=0,420)}}},{passive:false});
 size();ScrollTrigger.addEventListener('refresh',size);addEventListener('resize',size);
 if(!still){gsap.from('.work .head>*',{y:40,opacity:0,duration:.9,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'.work',start:'top 65%'}});
  S.x=-2.4;goal=0;paint();ScrollTrigger.create({trigger:rail,start:'top 82%',once:true,onEnter:()=>slide(0,1.5)})}}

/* 5 helix: posts pass behind and in front of the headline */
const spin=$('.spin'),HX=PROJECTS[ALL].img.slice(0,30);
if(!still){spin.insertAdjacentHTML('beforeend',HX.map((n,i)=>`<button type="button" tabindex="-1" data-v="${i}" aria-label="${t('Post','منشور')} ${i+1}"><img src="img/${n}.webp" ${wh(n)} alt="" loading="lazy"></button>`).join(''));
 const hs=$$('button',spin);
 scene('.helix',(p,W,H)=>{const nr=narrow(),pw=nr?Math.min(W*.27,H*.17):Math.min(W*.115,H*.25),R=nr?W*.42:Math.min(W*.36,H*.72),st=H*(nr?.075:.095),time=performance.now()/14000;spin.style.setProperty('--pw',pw+'px');
  hs.forEach((e,i)=>{const a=i*.72+p*9+time*(ar?-1:1),y=(i-14.5)*st+mix(H*1.75,-H*1.75,p),zc=Math.cos(a),vis=Math.abs(y)<H*.75;e.style.visibility=vis?'visible':'hidden';if(!vis)return;
   let ry=a*180/Math.PI%360;if(zc<0)ry+=180;
   e.style.transform=`translate3d(${(Math.sin(a)*R).toFixed(1)}px,${(y+Math.sin(a)*24).toFixed(1)}px,${(zc*R*.8).toFixed(1)}px) rotateY(${(ry*1).toFixed(1)}deg) rotateZ(-5deg)`})});
 hs.forEach((b,i)=>{b.onclick=()=>zoom(HX,i)})}
$('#posts').onclick=()=>open(ALL);

/* clients: every logo gets the same optical area inside an even, ruled wall */
$('.clients ul').innerHTML=LOGOS.map((n,i)=>{const [a,b]=SIZES['c-'+n],r=a/b,h=Math.min(1.12,1/Math.sqrt(r)*1.02);return`<li><img src="img/c-${n}.webp" ${wh('c-'+n)} alt="${esc(LOGO_ALT[i])}" loading="lazy" style="--w:${(h*r).toFixed(3)}"></li>`}).join('');
if(!still)gsap.from('.clients li img',{opacity:0,y:16,duration:.7,stagger:{each:.03,from:'start'},ease:'power2.out',clearProps:'opacity,transform',scrollTrigger:{trigger:'.clients ul',start:'top 80%'}});

/* project sheet and picture viewer */
const sheet=$('#sheet'),view=$('#view'),big=$('#view>img');let group=[],at=0,now=0;
const picsOf=p=>(p.sets?p.sets.flatMap(s=>s[1]):p.img).filter(n=>!VID.includes(n));
const movie=(n,l)=>`<video controls playsinline preload="none" poster="img/${n}.webp" ${wh(n)} src="film/${n}.mp4" aria-label="${l}"></video>`;
function wall(p,names){const pics=picsOf(p),W=innerWidth,tall=names.every(n=>SIZES[n][1]/SIZES[n][0]>1.5),most=p===PROJECTS[ALL]||tall?(W<600?2:4):W<600?1:W<1100?2:names.length===4?4:3,k=Math.min(most,names.length);
 const cols=Array.from({length:k},()=>({h:0,a:[]}));names.forEach(n=>{const m=cols.reduce((a,b)=>b.h<a.h-.01?b:a);m.a.push(n);m.h+=SIZES[n][1]/SIZES[n][0]});
 return`<div class="cols" style="max-width:${k/most*100}%">${cols.map(c=>`<div>${c.a.map(n=>VID.includes(n)?movie(n,p.n[L]):`<button type="button" data-z="${pics.indexOf(n)}"><img src="img/${n}.webp" ${wh(n)} alt="${p.n[L]} ${pics.indexOf(n)+1}" loading="lazy"></button>`).join('')}</div>`).join('')}</div>`}
function open(i){now=i;const p=PROJECTS[i],nx=PROJECTS[(i+1)%ALL];
 $('.in',sheet).innerHTML=`<h2 id="st">${p.n[L]}</h2><div class="lead"><b>${esc(p.who[L])}</b><p>${p.p[L]}</p></div>${p.film?`<div class="film">${movie(p.film,p.n[L])}</div>`:''}${p.sets?p.sets.map(s=>`<h3>${s[0][L]}</h3>${wall(p,s[1])}`).join(''):wall(p,p.img)}<button type="button" class="next"><span>${t('Next: ','التالي: ')}${nx.n[L]}</span><span aria-hidden="true">${ar?'←':'→'}</span></button>`;
 if(!sheet.open){sheet.showModal();lenis&&lenis.stop();root.style.overflow='hidden';if(!still)gsap.fromTo(sheet,{clipPath:'circle(0% at 50% 60%)'},{clipPath:'circle(120% at 50% 60%)',duration:.8,ease:'power3.inOut',clearProps:'clipPath'})}
 sheet.scrollTop=0;if(!still)gsap.from('#sheet h2,.lead,.cols',{y:50,opacity:0,duration:.7,stagger:.07,delay:.25,ease:'power3.out'})}
sheet.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
sheet.onclick=e=>{const z=e.target.closest('[data-z]');if(z)zoom(picsOf(PROJECTS[now]),+z.dataset.z);else if(e.target.closest('.next'))open((now+1)%ALL);else if(e.target.closest('.x'))sheet.close()};
const free=()=>{if(!sheet.open&&!view.open){root.style.overflow='';lenis&&lenis.start()}};sheet.onclose=()=>{$$('video',sheet).forEach(v=>v.pause());free()};
/* one video at a time */
sheet.addEventListener('play',e=>$$('video',sheet).forEach(v=>v!==e.target&&v.pause()),true);
view.onclose=free;
const put=i=>{at=(i+group.length)%group.length;const n=group[at];big.width=SIZES[n][0];big.height=SIZES[n][1];big.src=`img/${n}.webp`;big.alt=`${at+1} / ${group.length}`};
function zoom(g,i){group=g;put(i);view.showModal();lenis&&lenis.stop();root.style.overflow='hidden'}
$('.pv').onclick=()=>put(at-1);$('.nx').onclick=()=>put(at+1);view.onclick=e=>{if(e.target===view||e.target.closest('.x'))view.close()};
view.onkeydown=e=>{if(e.key==='ArrowRight')put(at+1);if(e.key==='ArrowLeft')put(at-1)};

if(!still)gsap.ticker.add(()=>live.forEach(f=>f()));
document.fonts&&document.fonts.ready.then(()=>ScrollTrigger.refresh());addEventListener('load',()=>ScrollTrigger.refresh());
}
