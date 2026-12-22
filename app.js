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
{let f=0;for(let i=0;i<31;i++){const k=(i-9)/2,isP=k>=0&&k<7&&k%1===0;cards.push(isP?{p:k,n:PROJECTS[k].card}:{n:FILL[f++%FILL.length]})}
 deck.innerHTML=cards.map(c=>c.p!==undefined?`<button type="button" data-p="${c.p}" aria-label="${PROJECTS[c.p].n[L]}"><img src="img/${c.n}.webp" ${wh(c.n)} alt="" loading="lazy"></button>`
   :`<button type="button" disabled tabindex="-1" aria-hidden="true"><img src="img/${c.n}.webp" ${wh(c.n)} alt="" loading="lazy"></button>`).join('');
 cards.forEach((c,i)=>{c.e=deck.children[i];c.h=0})}
const live=[]; /* scenes drawn each frame only while they are on screen */
const scene=(sel,fn)=>{const s={p:0,on:false};ScrollTrigger.create({trigger:sel,start:'top bottom',end:'bottom top',onToggle:x=>s.on=x.isActive});
  ScrollTrigger.create({trigger:sel,start:'top top',end:'bottom bottom',onUpdate:x=>s.p=x.progress,onRefresh:x=>s.p=x.progress});live.push(()=>s.on&&fn(s.p,root.clientWidth,innerHeight))};
if(!still){
 scene('.ribbon',(p,W,H)=>{
  const nr=narrow(),cw=nr?Math.min(W*.36,H*.24):Math.min(W*.155,H*.33);deck.style.setProperty('--cw',cw+'px');
  const gap=cw*.42,run=clamp(p/.6),d=ar?-1:1,time=performance.now()/2600;
  cards.forEach((c,i)=>{
   const u=(i-15)*gap+mix(W*.5+18*gap,0,run),ph=u/(W*(nr?.9:.36))+time*.35;
   let x=u*d,y=Math.sin(ph)*H*.16+H*.07,z=Math.cos(ph*1.1)*cw*.9-80,ry=(-52+18*Math.cos(ph))*d,rz=Math.cos(ph)*13*d,rx=0,s=1;
   if(c.p!==undefined){const q=ease(clamp((p-.58-c.p*.012)/.2)),k=c.p-3;
     const sp=nr?W*.115:Math.min(cw*.72,W*.115);
     x=mix(x,k*sp*d,q);y=mix(y,k*k*(nr?cw*.035:cw*.045)+H*(nr?.02:.09)-c.h*cw*.16,q);z=mix(z,c.p*4+c.h*40,q);ry=mix(ry,0,q);rz=mix(rz,k*(nr?5:5.5)*d*(1-c.h*.6),q);s=mix(1,nr?1:1.22,q)
   }else{const q=ease(clamp((p-.56-Math.abs(i-15)*.006)/.22));y+=q*H*1.15;rz+=q*40*(i%2?1:-1)}
   c.e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(3)})`});
 });
 gsap.fromTo('.ribbon h2',{opacity:0,y:30},{opacity:1,y:0,ease:'none',scrollTrigger:{trigger:'.ribbon',start:()=>`top+=${innerHeight*2.6*.62} top`,end:()=>`top+=${innerHeight*2.6*.74} top`,scrub:true}});
}
/* the name tag that follows the cursor */
const tag=$('.tag'),tx=gsap.quickTo(tag,'x',{duration:.25,ease:'power3'}),ty=gsap.quickTo(tag,'y',{duration:.25,ease:'power3'});
const named=(e,p)=>{tag.textContent=p.n[L];tag.style.background=p.c;tag.style.opacity=1};
addEventListener('pointermove',e=>{tx(e.clientX+14);ty(e.clientY+16)},{passive:true});
cards.filter(c=>c.p!==undefined).forEach(c=>{
 c.e.onpointerenter=e=>{named(e,PROJECTS[c.p]);gsap.to(c,{h:1,duration:.35,ease:'power3.out'})};
 c.e.onpointerleave=()=>{tag.style.opacity=0;gsap.to(c,{h:0,duration:.5,ease:'power3.out'})};
 c.e.onfocus=()=>gsap.to(c,{h:1,duration:.35});c.e.onblur=()=>gsap.to(c,{h:0,duration:.35});
 c.e.onclick=()=>open(c.p)});

/* 4 stage: one blob, seven shapes */
const SHAPES=[[.92,.74,.96,.8,.95,.72,.9,.84],[.78,.98,.8,.95,.76,.98,.82,.93],[.97,.9,.72,.92,.98,.9,.7,.9],[.7,.93,.98,.93,.7,.93,.98,.93],[.94,.8,.86,.98,.84,.78,.98,.86],[.88,.89,.88,.9,.88,.89,.9,.88],[.98,.7,.98,.7,.98,.7,.98,.7]];
const blob=$('.blob path'),B={r:[...SHAPES[0]],c:PROJECTS[0].c};
const drawBlob=()=>{const T=still?0:performance.now()/1000,P=B.r.map((r,i)=>{const a=i*Math.PI/4+.25,q=(r+Math.sin(T*.9+i*1.7)*.014)*495;return[500+Math.cos(a)*q,500+Math.sin(a)*q]}),n=8;
 let d=`M${P[0]}`;for(let i=0;i<n;i++){const a=P[(i+7)%n],b=P[i],c=P[(i+1)%n],e=P[(i+2)%n],k=.185;d+=`C${b[0]+(c[0]-a[0])*k} ${b[1]+(c[1]-a[1])*k} ${c[0]-(e[0]-b[0])*k} ${c[1]-(e[1]-b[1])*k} ${c}`}
 blob.setAttribute('d',d);blob.setAttribute('fill',B.c)};
$('.list').innerHTML=PROJECTS.map((p,i)=>`<li><button type="button" data-i="${i}" style="--c:${p.c}" aria-label="${p.n[L]}">${p.n[L]}</button></li>`).join('');
$('.cuts').innerHTML=PROJECTS.map(p=>{const [n,w,x,b]=p.cut,e=p.extra;
 return `<figure>${p.chips.map((c,j)=>`<img class="chip" src="img/${c}.webp" ${wh(c)} alt="" loading="lazy" style="${j?'right:5%;bottom:13%':'left:4%;top:17%'}">`).join('')}<img class="main" src="img/${n}.webp" ${wh(n)} alt="${p.n[L]}" loading="lazy" data-w="${w}" data-b="${b}">${e?`<img class="main fly" src="img/${e[0]}.webp" ${wh(e[0])} alt="" loading="lazy" data-w="${e[1]}" data-x="${e[2]}" data-b="${e[3]}">`:''}</figure>`}).join('');
const figs=$$('.cuts figure'),lis=$$('.list button');let cur=-1;
/* sizes are shares of the blob, so a cut-out always sits on its shape */
const fit=()=>{const S=$('.blob').getBoundingClientRect().width||600,H=innerHeight;$$('.cuts .main').forEach(m=>{const [a,b]=SIZES[m.getAttribute('src').slice(4,-5)];let w=S*m.dataset.w/100;const max=H*(narrow()?.5:.84);if(w*b/a>max)w=max*a/b;
  m.style.width=w+'px';m.style.height=w*b/a+'px';m.style.marginLeft=-w/2+S*(m.dataset.x||0)/100+'px';m.style.bottom=(m.dataset.b<0?m.dataset.b/100*w*b/a:S*m.dataset.b/100-(narrow()?H*.02:0))+'px'})};
function pick(i){if(i===cur)return;const old=cur,p=PROJECTS[i],dir=i>old?1:-1;cur=i;
 lis.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-current',j===i)});
 $('.info h3').textContent=p.n[L];$('.info p').textContent=p.s[L];
 if(still||old<0){figs.forEach((f,j)=>f.style.visibility=j===i?'visible':'hidden');B.r=[...SHAPES[i]];B.c=p.c;drawBlob();return}
 gsap.to(B,{c:p.c,duration:.6,overwrite:'auto'});gsap.to(B.r,{endArray:SHAPES[i],duration:1.3,ease:'elastic.out(1,.55)',overwrite:true});
 figs.forEach((f,j)=>{gsap.killTweensOf([f,...f.children]);if(j!==old&&j!==i)gsap.set(f,{visibility:'hidden'})});
 const O=figs[old],N=figs[i];
 gsap.to(O.children,{y:-dir*innerHeight*.9,rotation:-dir*10,duration:.55,stagger:.03,ease:'power3.in',onComplete:()=>{if(cur!==old)gsap.set(O,{visibility:'hidden'})}});
 gsap.set(N,{visibility:'visible'});
 gsap.fromTo(N.children,{y:dir*innerHeight*.95,rotation:dir*14},{y:0,rotation:0,duration:.95,stagger:.06,delay:.18,ease:'back.out(1.25)'});
 gsap.fromTo('.info',{opacity:0,y:14},{opacity:1,y:0,duration:.5,overwrite:true})}
fit();pick(0);ScrollTrigger.addEventListener('refresh',fit);
if(still)lis.forEach((b,i)=>b.onclick=()=>pick(i));
else{const st=ScrollTrigger.create({trigger:'.stage',start:'top top',end:'bottom bottom',onUpdate:s=>pick(Math.min(6,Math.floor(s.progress*7))),onRefresh:s=>pick(Math.min(6,Math.floor(s.progress*7)))});
 lis.forEach((b,i)=>b.onclick=()=>go(st.start+(st.end-st.start)*(i+.5)/7));scene('.stage',drawBlob);
 const mv=gsap.quickTo('.cuts','x',{duration:.9,ease:'power3'});$('.stage').addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mv((e.clientX/innerWidth-.5)*-34)})}
$('.info .pill').onclick=()=>open(cur);

/* 5 helix: posts pass behind and in front of the headline */
const spin=$('.spin'),HX=PROJECTS[6].img.slice(0,30);
if(!still){spin.insertAdjacentHTML('beforeend',HX.map((n,i)=>`<button type="button" tabindex="-1" data-v="${i}" aria-label="${t('Post','منشور')} ${i+1}"><img src="img/${n}.webp" ${wh(n)} alt="" loading="lazy"></button>`).join(''));
 const hs=$$('button',spin);
 scene('.helix',(p,W,H)=>{const nr=narrow(),pw=nr?Math.min(W*.27,H*.17):Math.min(W*.115,H*.25),R=nr?W*.42:Math.min(W*.36,H*.72),st=H*(nr?.075:.095),time=performance.now()/14000;spin.style.setProperty('--pw',pw+'px');
  hs.forEach((e,i)=>{const a=i*.72+p*9+time*(ar?-1:1),y=(i-14.5)*st+mix(H*1.75,-H*1.75,p),zc=Math.cos(a),vis=Math.abs(y)<H*.75;e.style.visibility=vis?'visible':'hidden';if(!vis)return;
   let ry=a*180/Math.PI%360;if(zc<0)ry+=180;
   e.style.transform=`translate3d(${(Math.sin(a)*R).toFixed(1)}px,${(y+Math.sin(a)*24).toFixed(1)}px,${(zc*R*.8).toFixed(1)}px) rotateY(${(ry*1).toFixed(1)}deg) rotateZ(-5deg)`})});
 hs.forEach((b,i)=>{b.onclick=()=>zoom(HX,i)})}
$('#posts').onclick=()=>open(6);

/* logos: real weight, drag and throw */
{const box=$('.pit .box');box.innerHTML=LOGOS.map((n,i)=>`<div><img ${wh('c-'+n)} src="img/c-${n}.webp" alt="${esc(LOGO_ALT[i])}" draggable="false"></div>`).join('');
 const el=$$('div',box);let eng,bodies=[],walls=[],run=false,W,H;
 const build=()=>{const M=Matter;W=box.clientWidth;H=box.clientHeight;const k=clamp(Math.sqrt(W*H/900000),.52,1.12);
  if(eng)M.Composite.clear(eng.world);eng=M.Engine.create();eng.gravity.y=1;
  bodies=el.map((e,i)=>{const [a,b]=SIZES['c-'+LOGOS[i]],r=a/b,ih=(r<1.4?82:r>3.6?34:50)*k,iw=ih*r,w=iw+(r<1.4?ih*.95:56*k),h=r<1.4?w:ih+44*k;
   e.style.width=w+'px';e.style.height=h+'px';e.firstChild.style.width=iw+'px';e.firstChild.style.height=ih+'px';
   const o={restitution:.32,friction:.35,frictionAir:.012,density:.001};
   const c=M.Bodies.rectangle(W*(.12+.76*((i*.618)%1)),-120-i*85*k,w,h,{...o,chamfer:{radius:Math.min(w,h)/2-1}});M.Body.setAngle(c,((i*37)%60-30)/100);c.W=w;c.H=h;return c});
  const w={isStatic:true};walls=[M.Bodies.rectangle(W/2,H+50,W*3,100,w),M.Bodies.rectangle(-50,-1500,100,H*2+6000,w),M.Bodies.rectangle(W+50,-1500,100,H*2+6000,w)];
  M.Composite.add(eng.world,[...bodies,...walls])};
 const tick=()=>{if(!run)return;Matter.Engine.update(eng,1000/60);bodies.forEach((b,i)=>{if(b.position.y>H+200){Matter.Body.setPosition(b,{x:W/2,y:-100});Matter.Body.setVelocity(b,{x:0,y:0})}
   el[i].style.transform=`translate(${b.position.x-b.W/2}px,${b.position.y-b.H/2}px) rotate(${b.angle}rad)`})};
 if(still||!window.Matter)$('.pit h2').textContent=t('Brands and teams I have worked with.','علامات وفرق عملت معها.'),box.classList.add('flat'),el.forEach((e,i)=>{const [a,b]=SIZES['c-'+LOGOS[i]],h=a/b<1.4?72:36;e.style.padding='16px 26px';e.firstChild.style.cssText=`height:${h}px;width:${h*a/b}px`});
 else{build();el.forEach(e=>e.style.transform='translate(0,-900px)');let lw=innerWidth;
  gsap.ticker.add(tick);ScrollTrigger.create({trigger:box,start:'top 75%',end:'bottom top',onToggle:s=>run=s.isActive});
  addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;build()}});
  let c=null;const at=e=>{const r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  el.forEach((e,i)=>{e.onpointerdown=v=>{const p=at(v),b=bodies[i];e.setPointerCapture(v.pointerId);c=Matter.Constraint.create({pointA:p,bodyB:b,pointB:{x:p.x-b.position.x,y:p.y-b.position.y},stiffness:.12,damping:.1,length:0});Matter.Composite.add(eng.world,c)};
   e.onpointermove=v=>{if(c)c.pointA=at(v)};
   e.onpointerup=e.onpointercancel=()=>{if(c){Matter.Composite.remove(eng.world,c);c=null}}})}}

/* project sheet and picture viewer */
const sheet=$('#sheet'),view=$('#view'),big=$('#view>img');let group=[],at=0,now=0;
function open(i){now=i;const p=PROJECTS[i],nx=PROJECTS[(i+1)%7],c=innerWidth<600?1:innerWidth<1100?2:3,k=i===6?(innerWidth<600?2:4):c;
 const cols=Array.from({length:k},()=>({h:0,a:[]}));p.img.forEach((n,j)=>{const m=cols.reduce((a,b)=>b.h<a.h-.01?b:a);m.a.push(j);m.h+=SIZES[n][1]/SIZES[n][0]});
 sheet.style.setProperty('--c',p.c);
 $('.in',sheet).innerHTML=`<h2 id="st">${p.n[L]}</h2><div class="lead"><b>${esc(p.who[L])}</b><p>${p.p[L]}</p></div><div class="cols">${cols.map(c=>`<div>${c.a.map(j=>`<button type="button" data-z="${j}"><img src="img/${p.img[j]}.webp" ${wh(p.img[j])} alt="${p.n[L]} ${j+1}" loading="lazy"></button>`).join('')}</div>`).join('')}</div><button type="button" class="next"><span>${t('Next: ','التالي: ')}${nx.n[L]}</span><span aria-hidden="true">${ar?'←':'→'}</span></button>`;
 tag.style.opacity=0;if(!sheet.open){sheet.showModal();lenis&&lenis.stop();root.style.overflow='hidden';if(!still)gsap.fromTo(sheet,{clipPath:'circle(0% at 50% 60%)'},{clipPath:'circle(120% at 50% 60%)',duration:.8,ease:'power3.inOut',clearProps:'clipPath'})}
 sheet.scrollTop=0;if(!still)gsap.from('#sheet h2,.lead,.cols',{y:50,opacity:0,duration:.7,stagger:.07,delay:.25,ease:'power3.out'})}
sheet.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
sheet.onclick=e=>{const z=e.target.closest('[data-z]');if(z)zoom(PROJECTS[now].img,+z.dataset.z);else if(e.target.closest('.next'))open((now+1)%7);else if(e.target.closest('.x'))sheet.close()};
const free=()=>{if(!sheet.open&&!view.open){root.style.overflow='';lenis&&lenis.start()}};sheet.onclose=free;view.onclose=free;
const put=i=>{at=(i+group.length)%group.length;const n=group[at];big.width=SIZES[n][0];big.height=SIZES[n][1];big.src=`img/${n}.webp`;big.alt=`${at+1} / ${group.length}`};
function zoom(g,i){group=g;put(i);view.showModal();lenis&&lenis.stop();root.style.overflow='hidden'}
$('.pv').onclick=()=>put(at-1);$('.nx').onclick=()=>put(at+1);view.onclick=e=>{if(e.target===view||e.target.closest('.x'))view.close()};
view.onkeydown=e=>{if(e.key==='ArrowRight')put(at+1);if(e.key==='ArrowLeft')put(at-1)};

if(!still)gsap.ticker.add(()=>live.forEach(f=>f()));
document.fonts&&document.fonts.ready.then(()=>ScrollTrigger.refresh());addEventListener('load',()=>ScrollTrigger.refresh());
}
