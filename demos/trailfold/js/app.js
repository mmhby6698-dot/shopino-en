(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fa=n=>String(n);
const nf=n=>Math.round(n).toLocaleString('en-US');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)};
const rnd=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc=(a,b,t)=>{const A=hex(a),B=hex(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
const SEASON=['Spring · ascent to summer pasture','Summer · high pasture','Autumn · descent to winter valley','Winter · valley camp'];

/* ---------- hero landscape ---------- */
const PAL=[ // skyTop, skyBot, sun, r1..r5, mist
 ['#8fb3cf','#f6d9b8','#fff1c9','#9fb6a8','#7f9a72','#5e7d50','#3f5c3a','#263a26',.55],
 ['#7fb0d6','#f3dfae','#fff3b0','#c9b98f','#b09a62','#8d7a46','#62552f','#3b3320',.12],
 ['#5d5a86','#e79a6a','#ffd29a','#9b6d74','#a5532f','#7d3f2a','#542c22','#33201b',.45],
 ['#8a9bb0','#d9e0e6','#f4f6f8','#eef2f5','#cfd8df','#9eadb9','#6c7c8a','#3f4b57',.3]];
let ridges=[],sky=[],sun,mist,caravan,camp;
function ridgePath(i,w,h){const base=h*(.42+i*.1),amp=h*(.16-i*.022);let d=`M-20 ${h+20}L-20 ${base}`;
  for(let x=0;x<=w+40;x+=20){const y=base-amp*(.55*Math.sin(x/(260-i*30)+i*2.1)+.3*Math.sin(x/(97-i*9)+i)+.15*Math.sin(x/37+i*5))-(i<2?Math.max(0,Math.sin(x/420+i))*amp*.7:0);d+=`L${x} ${y.toFixed(1)}`}
  return d+`L${w+40} ${h+20}Z`}
function buildLand(){const svg=$('#land'),W=1600,H=900;
  svg.innerHTML=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop id="sk0" offset="0"/><stop id="sk1" offset=".75"/></linearGradient>
   <filter id="blur"><feGaussianBlur stdDeviation="28"/></filter></defs>
   <rect width="${W}" height="${H}" fill="url(#sk)"/><circle id="sun" cx="380" cy="300" r="70"/>
   ${[0,1,2,3,4].map(i=>`<path class="rg" d="${ridgePath(i,W,H)}"/>`).join('')}
   <g id="mist" filter="url(#blur)"><ellipse cx="500" cy="560" rx="700" ry="60" fill="#fff"/><ellipse cx="1250" cy="640" rx="600" ry="50" fill="#fff"/></g>
   <g id="caravan"></g><g id="camp"></g>`;
  sky=[$('#sk0'),$('#sk1')];sun=$('#sun');ridges=$$('.rg',svg);mist=$('#mist');caravan=$('#caravan');camp=$('#camp');
  // caravan: people, mules, sheep along front ridge
  let c='';for(let i=0;i<26;i++){const x=i*26+rnd(i)*10,y=rnd(i+3)*8;
    if(i%7===0)c+=`<g transform="translate(${x},${y-14})"><rect x="-2" y="0" width="4" height="16" rx="2"/><circle cx="0" cy="-4" r="4"/></g>`;
    else if(i%5===0)c+=`<g transform="translate(${x},${y-10})"><rect x="-9" y="0" width="18" height="9" rx="4"/><rect x="7" y="-6" width="4" height="9" rx="2"/><rect x="-7" y="8" width="2" height="6"/><rect x="5" y="8" width="2" height="6"/><rect x="-8" y="-6" width="12" height="7" rx="2" fill="#b4442a"/></g>`;
    else c+=`<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="${rnd(i+9)>.3?'#efe8da':'#3a2f28'}"/>`}
  caravan.innerHTML=`<g id="cv" fill="#1b1a22">${c}</g>`;
  let t='';[[260,0],[520,14],[760,-4]].forEach(([x,y])=>{t+=`<g transform="translate(${x},${y})"><path d="M-70 40 L-52 0 H52 L70 40Z" fill="#17140f"/><path d="M-52 0 L0 -12 L52 0" fill="#17140f"/><rect x="-14" y="16" width="28" height="24" fill="#ffb35a" opacity=".85"/></g>`});
  camp.innerHTML=t+`<circle cx="640" cy="40" r="10" fill="#ffb35a"/><circle cx="640" cy="40" r="36" fill="#ffb35a" opacity=".2"/>`;
  camp.setAttribute('transform','translate(380,760)');caravan.setAttribute("transform","translate(160,800) scale(1.35)");
  const hero=$('.hero'),dots=$$('.season-dots li'),ch=$$('#chapters p'),tag=$('#seasonTag');let last=-1,tick=false;
  const upd=()=>{tick=false;const r=hero.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-innerHeight));const s=p*3.2,i=Math.min(3,Math.floor(s)),k=Math.min(1,s-i),j=Math.min(3,i+1),A=PAL[i],B=PAL[j];
   sky[0].setAttribute('stop-color',mixc(A[0],B[0],k));sky[1].setAttribute('stop-color',mixc(A[1],B[1],k));sun.setAttribute('fill',mixc(A[2],B[2],k));
   sun.setAttribute('cy',300+Math.sin(p*Math.PI*2)*40);ridges.forEach((g,n)=>{g.setAttribute('fill',mixc(A[3+n],B[3+n],k));g.style.transform=`translateY(${(1-n/4)*p*-30}px)`});
   mist.setAttribute('opacity',A[8]+(B[8]-A[8])*k);
   const si=Math.round(s)>3?3:Math.round(s);const moving=si===0||si===2;caravan.style.opacity=moving?1:0;camp.style.opacity=moving?0:1;
   $('#cv').style.transform=`translateX(${(si===2?-1:1)*p*900}px)`;
   if(si!==last){last=si;dots.forEach((d,n)=>d.classList.toggle('on',n===si));ch.forEach((d,n)=>d.classList.toggle('on',n===si));tag.textContent=SEASON[si]}};
  caravan.style.transition=camp.style.transition='opacity .6s';
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd()}

/* ---------- route map ---------- */
const STOPS=[
 {n:'Lale Valley',k:'Winter valley',e:600,km:0,d:1,t:'Packing up: tents, waterskins and pots on the mules. Move before dawn.'},
 {n:'River ford',k:'River crossing',e:750,km:18,d:3,t:'The herd crosses the river — the most intense day. We cross by local boat.'},
 {n:'Oak Pass',k:'Oak woodland',e:1500,km:42,d:3,t:'Under ancient oaks — acorn bread and the first night under canvas.'},
 {n:'Snowy col',k:'Hardest day',e:2900,km:70,d:5,t:'Spring snow on the col; about 7 hours of steep walking.'},
 {n:'Yellow Peak springs',k:'Flower meadow',e:2500,km:88,d:2,t:'Springheads and fritillary meadows; a rest day for the herd.'},
 {n:'Chelgard high pasture',k:'Summer pasture',e:2350,km:100,d:1,t:'Pitching tents by the spring; the camp stays here until autumn.'}];
const DAYS=[1,2,3,5,6,7],FR=[0,.19,.38,.6,.8,1];
const MAPBG=['#e9e6c8','#efe0bd','#ecd6bf','#e6e8ea'];
const SDESC=['Spring drove: valley to high pasture','Summer: camp stays on the high pasture','Autumn drove: high pasture back to valley','Winter: camp stays in the valley'];
const rt={season:0,cur:0,anim:null,pos:0};let path,len,prog,marker;
function buildMap(){const svg=$('#map');
  let peaks='';for(let i=0;i<70;i++){const x=300+rnd(i)*470,y=40+rnd(i+50)*300;if(y>520-x*.62)continue;const s=10+rnd(i+90)*16;
    peaks+=`<g class="pk" transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><path d="M${-s} 0 L0 ${-s*1.1} L${s} 0" fill="none" stroke="#6b5a45" stroke-width="1.6" stroke-linejoin="round"/><path class="snow" d="M${-s*.3} ${-s*.78} L0 ${-s*1.1} L${s*.3} ${-s*.78}" fill="none" stroke="#fff" stroke-width="2.4"/></g>`}
  let trees='';for(let i=0;i<40;i++){const x=230+rnd(i+200)*260,y=230+rnd(i+300)*170;trees+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(4+rnd(i)*3).toFixed(1)}" fill="#7d8a52" opacity=".55"/>`}
  const D='M90 468 C150 450,190 420,215 392 S280 340,320 318 S410 280,450 250 S540 215,575 180 S650 120,712 74';
  svg.insertAdjacentHTML('beforeend',`<defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs>
   <g filter="url(#rough)">${trees}${peaks}
   <path d="M20 330 C120 350,170 400,215 392 S300 470,380 500 S520 520,600 530" fill="none" stroke="#5c8fb0" stroke-width="5" stroke-linecap="round"/>
   <text x="470" y="505" font-size="14" fill="#3e6f8f" font-weight="600">Alpine river</text></g>
   <text x="110" y="508" font-size="16" font-weight="700" fill="#1e2547">Winter valley</text><text x="752" y="112" font-size="16" font-weight="700" fill="#1e2547" text-anchor="middle">Summer pasture</text>
   <g transform="translate(60,60)" aria-hidden="true"><circle r="22" fill="none" stroke="#1e2547" stroke-width="1.2"/><path d="M0 -20 L5 0 L0 20 L-5 0Z" fill="#1e2547"/><text y="-27" font-size="12" text-anchor="middle" fill="#1e2547">N</text></g>
   <g transform="translate(600,505)"><path d="M0 0h120" stroke="#1e2547" stroke-width="2"/><path d="M0 -5v10M60 -4v8M120 -5v10" stroke="#1e2547" stroke-width="2"/><text x="60" y="22" font-size="12" text-anchor="middle" fill="#1e2547">15 km (illustrative)</text></g>
   <path id="rp" d="${D}" fill="none" stroke="#1e2547" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>
   <path id="rprog" d="${D}" fill="none" stroke="#b4442a" stroke-width="4.5" stroke-linecap="round"/>
   <g id="stopsG"></g>
   <g id="marker"><circle r="16" fill="#b4442a"/><circle r="16" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M-8 5 L-3 -5 L1 1 L4 -3 L9 5Z" fill="#fff"/></g>`);
  path=$('#rp');len=path.getTotalLength();prog=$('#rprog');prog.style.strokeDasharray=len;marker=$('#marker');
  const g=$('#stopsG');STOPS.forEach((s,i)=>{const p=path.getPointAtLength(FR[i]*len);const el=document.createElementNS(NS,'g');el.setAttribute('class','stop');el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',`Stage ${fa(i+1)}: ${s.n}`);
    const up=i%2===0,L=i===0?[p.x-20,p.y+5,'start']:[p.x,up?p.y-16:p.y+26,'middle'];el.innerHTML=`<circle cx="${p.x}" cy="${p.y}" r="8" fill="#fbf5e8" stroke="#1e2547" stroke-width="2.5"/><text x="${L[0]}" y="${L[1]}" text-anchor="${L[2]}" font-size="14" font-weight="700" fill="#1e2547" paint-order="stroke" stroke="#f3ead8" stroke-width="5">${s.n}</text>`;
    el.addEventListener('click',()=>goStop(i));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goStop(i)}});g.append(el)});
  const ol=$('#stopList');STOPS.forEach((s,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.innerHTML=`<span class="n">${fa(i+1)}</span><span>${s.n}</span><small>${nf(s.e)} m</small>`;b.onclick=()=>goStop(i);li.append(b);ol.append(li)});
  buildElev();
  $$('.seasons button').forEach(b=>b.onclick=()=>setSeason(+b.dataset.s));
  $('#play').onclick=play;setSeason(0)}
function buildElev(){const svg=$('#elev');let pts=[];for(let x=0;x<=1;x+=.01){let i=0;while(i<FR.length-2&&x>FR[i+1])i++;const t=(x-FR[i])/(FR[i+1]-FR[i]),s=t*t*(3-2*t);const e=STOPS[i].e+(STOPS[i+1].e-STOPS[i].e)*s;pts.push([20+x*760,115-e/3200*100])}
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
  svg.innerHTML=`<path d="${d}L780 120L20 120Z" fill="#1e2547" opacity=".12"/><path d="${d}" fill="none" stroke="#1e2547" stroke-width="2"/>
  ${STOPS.map((s,i)=>`<text x="${20+FR[i]*760}" y="128" font-size="11" text-anchor="middle" fill="#555a73">${nf(s.e)}</text>`).join('')}
  <text x="780" y="14" font-size="12" fill="#555a73" text-anchor="start">Elevation (m, approx.)</text><line id="eline" x1="20" x2="20" y1="10" y2="118" stroke="#b4442a" stroke-width="2"/>`}
function setPos(f){rt.pos=f;const p=path.getPointAtLength(f*len);marker.setAttribute('transform',`translate(${p.x},${p.y})`);prog.style.strokeDashoffset=len*(1-f);
  const e=$('#eline');e.setAttribute('x1',20+f*760);e.setAttribute('x2',20+f*760)}
function card(i){rt.cur=i;const s=STOPS[i],sp=rt.season,rev=sp===2,day=rev?8-DAYS[i]:DAYS[i];
  $$('#stopList button').forEach((b,n)=>b.toggleAttribute('aria-current',n===i)||b.setAttribute('aria-current','step'));$$('#stopList button').forEach((b,n)=>n===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  const still=sp===1||sp===3;
  $('#stopCard').innerHTML=`<div class="meta"><span>Stage <b>${fa(i+1)}</b> of ${fa(STOPS.length)}</span>${still?'':`<span>Day <b>${fa(day)}</b></span>`}<span>Elev. <b>${nf(s.e)}</b> m</span><span>From valley <b>${nf(s.km)}</b> km</span></div>
   <h3>${s.n} <small style="font-size:.6em;color:#cfc6b4">· ${s.k}</small></h3><p>${still&&i===(sp===1?5:0)?(sp===1?'Summer: tents are up, fresh milk and butter — best for a short, calm stay.':'Winter: mild valley air, lambing season and long night stories.'):s.t}</p>
   <p>Difficulty this day: <span class="diff" aria-label="${fa(s.d)} of 5">${[1,2,3,4,5].map(n=>`<i class="${n<=s.d?'on':''}"></i>`).join('')}</span></p>`}
function setSeason(s){stop();rt.season=s;$$('.seasons button').forEach(b=>b.setAttribute('aria-checked',+b.dataset.s===s));$('#map').style.setProperty('--mapbg',MAPBG[s]);
  $$('#map .snow').forEach(e=>e.style.opacity=s===1?0:s===3?1:.7);$('#dir').textContent=SDESC[s];
  const start=s===0||s===3?0:1;const i=start?5:0;setPos(start);card(i);$('#play').disabled=s===1||s===3;$('#play').textContent=s===1||s===3?'Camp is settled':'▶ Set off'}
function stop(){if(rt.anim){cancelAnimationFrame(rt.anim);rt.anim=null}}
function goStop(i){stop();setPos(FR[i]);card(i)}
function play(){stop();const rev=rt.season===2;let from=rev?1:0,to=rev?0:1;
  if(reduce){let i=rev?5:0;const step=()=>{goStop(i);i+=rev?-1:1;if(i>=0&&i<6)rt.anim=setTimeout(step,900)};step();return}
  const T=10000,t0=performance.now();let lastI=-1;
  const f=t=>{const k=clamp((t-t0)/T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,pos=from+(to-from)*e;setPos(pos);
   let ni=0;FR.forEach((fr,n)=>{if(rev?pos<=fr+.002:pos>=fr-.002)ni=rev?Math.min(ni===0?n:ni,n):n});if(rev){ni=FR.findIndex(fr=>pos<=fr+.002)}
   if(ni!==lastI){lastI=ni;card(ni)}if(k<1)rt.anim=requestAnimationFrame(f);else{rt.anim=null;toast(rev?'The herd reached the winter valley':'The herd reached summer pasture')}};
  rt.anim=requestAnimationFrame(f)}

/* ---------- panorama + fire ---------- */
function buildPano(){const svg=$('#panoSvg'),W=2400,H=600;let st='';for(let i=0;i<160;i++)st+=`<circle cx="${(rnd(i)*W).toFixed(0)}" cy="${(rnd(i+500)*300).toFixed(0)}" r="${(rnd(i+900)*1.6+.4).toFixed(1)}" fill="#fff" opacity="${(.4+rnd(i+40)*.6).toFixed(2)}"/>`;
  let m=`M0 ${H}L0 330`;for(let x=0;x<=W;x+=30)m+=`L${x} ${(330-80*Math.sin(x/300)-40*Math.sin(x/90+1)-25*Math.sin(x/41)).toFixed(0)}`;m+=`L${W} ${H}Z`;
  const tent=(x,y,s,l)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120 70 L-95 0 H95 L120 70Z" fill="#07070c"/><path d="M-95 0 L0 -22 L95 0" fill="#07070c"/><path d="M-40 70V0M40 70V0" stroke="#22202a" stroke-width="3"/>${l?'<rect x="-22" y="30" width="44" height="40" fill="#ff9d3d" opacity=".9"/>':''}</g>`;
  const person=(x,y,f)=>`<g transform="translate(${x},${y}) scale(${f},1)" fill="#050508"><circle cy="-38" r="9"/><path d="M-12 0 Q-14 -30 0 -30 Q14 -30 12 0Z"/></g>`;
  let sheep='';for(let i=0;i<22;i++)sheep+=`<ellipse cx="${(1650+rnd(i+70)*500).toFixed(0)}" cy="${(520+rnd(i+80)*40).toFixed(0)}" rx="16" ry="11" fill="#0b0b12"/>`;
  svg.innerHTML=`<defs><linearGradient id="ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090c1d"/><stop offset=".7" stop-color="#1b2350"/><stop offset="1" stop-color="#2a2c55"/></linearGradient>
   <radialGradient id="glow"><stop offset="0" stop-color="#ffb35a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient></defs>
   <rect width="${W}" height="${H}" fill="url(#ns)"/>${st}<circle cx="1850" cy="110" r="34" fill="#f4efd8"/><circle cx="1838" cy="102" r="34" fill="#0d1126" opacity=".85"/>
   <path d="${m}" fill="#0f1330"/><rect y="470" width="${W}" height="130" fill="#0a0c1c"/>
   <ellipse cx="1200" cy="520" rx="360" ry="140" fill="url(#glow)"/>
   ${tent(380,430,1.2,true)}${tent(760,450,1,false)}${tent(1560,440,1.15,true)}${tent(2150,455,.9,false)}
   ${person(1080,545,1)}${person(1130,555,1)}${person(1290,550,-1)}${person(1330,540,-1)}
   <path d="M1180 545 l40 0 l-8 8 h-24Z" fill="#2a1a10"/>${sheep}`;
  const pano=$('#pano'),cv=$('#fire'),c=cv.getContext('2d');let off=0,max=0,scale=1,drag=null,last=performance.now(),idle=0;
  const size=()=>{const r=pano.getBoundingClientRect();scale=r.height/H;const w=W*scale;max=Math.max(0,w-r.width);svg.style.width=w+'px';const d=Math.min(devicePixelRatio||1,2);cv.width=r.width*d;cv.height=r.height*d;c.setTransform(d,0,0,d,0,0);off=clamp(off||-(1200*scale-r.width/2),-max,0);apply()};
  const apply=()=>{off=clamp(off,-max,0);svg.style.transform=`translateX(${off}px)`};svg.style.left='0';
  pano.addEventListener('pointerdown',e=>{drag={x:e.clientX,o:off};pano.setPointerCapture(e.pointerId)});
  pano.addEventListener('pointermove',e=>{if(drag){off=drag.o+(e.clientX-drag.x);apply();idle=0}});
  ['pointerup','pointercancel'].forEach(ev=>pano.addEventListener(ev,()=>drag=null));
  pano.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){off+=60;apply();e.preventDefault()}if(e.key==='ArrowRight'){off-=60;apply();e.preventDefault()}});
  addEventListener('resize',size);size();
  const parts=[];let vis=false;new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(pano);
  const loop=t=>{const dt=Math.min(50,t-last);last=t;if(vis){const r=pano.getBoundingClientRect();c.clearRect(0,0,r.width,r.height);
    if(!drag&&!reduce){idle+=dt;if(idle>2500){off-=dt*.012;if(off<=-max)off=0;apply()}}
    const fx=off+1200*scale,fy=548*scale;
    if(!reduce)for(let i=0;i<3;i++)parts.push({x:fx+(Math.random()-.5)*26*scale,y:fy,vx:(Math.random()-.5)*.3,vy:-(.6+Math.random()*1.2),l:1});
    c.globalCompositeOperation='lighter';
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*dt*.06;p.y+=p.vy*dt*.06;p.l-=dt*.0012;if(p.l<=0){parts.splice(i,1);continue}
      c.fillStyle=`rgba(255,${(120+p.l*110)|0},${(40*p.l)|0},${p.l*.55})`;c.beginPath();c.arc(p.x,p.y,(3+p.l*9)*scale*1.6,0,7);c.fill()}
    if(reduce){c.fillStyle='rgba(255,160,60,.8)';c.beginPath();c.arc(fx,fy-10*scale,14*scale,0,7);c.fill()}
    c.globalCompositeOperation='source-over'}requestAnimationFrame(loop)};requestAnimationFrame(loop)}

/* ---------- ambient sound ---------- */
let ac=null,master;
function startSound(){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.0;master.connect(ac.destination);master.gain.linearRampToValueAtTime(.5,ac.currentTime+1.5);
  const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.5}
  const n=ac.createBufferSource();n.buffer=buf;n.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=500;f.Q.value=.7;const g=ac.createGain();g.gain.value=.5;
  const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.12;lg.gain.value=.35;lfo.connect(lg);lg.connect(g.gain);const lf2=ac.createGain();lf2.gain.value=300;lfo.connect(lf2);lf2.connect(f.frequency);
  n.connect(f);f.connect(g);g.connect(master);n.start();lfo.start();
  const bell=()=>{if(!ac||ac.state!=='running')return;const t=ac.currentTime,base=900+Math.random()*700;[1,1.52,2.3].forEach((m,i)=>{const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=base*m;og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.05/(i+1),t+.01);og.gain.exponentialRampToValueAtTime(.0001,t+1.2);o.connect(og);og.connect(master);o.start(t);o.stop(t+1.3)});
    bell.t=setTimeout(bell,(Math.random()<.5?400:1600)+Math.random()*3500)};bell()}
function buildSound(){const b=$('#sound');b.onclick=async()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);
  if(on){if(!ac)startSound();else{await ac.resume();master.gain.linearRampToValueAtTime(.5,ac.currentTime+1)}toast('Wind and herd bells on')}else if(ac){master.gain.linearRampToValueAtTime(0,ac.currentTime+.4);setTimeout(()=>ac.suspend(),450)}}}

/* ---------- quiz ---------- */
const TRIPS=[{n:'High-pasture overnight',days:'3 days',stay:'Host tent or nearby guesthouse',season:'Jul–Sep',d:1,w:'Short walks beside summer pasture — ideal first experience.'},
  {n:'One stage with the drove',days:'5 days',stay:'3 nights tent, 1 night guesthouse',season:'May or Oct',d:3,w:'Two days with the herd, about 4 hours walking per day.'},
  {n:'Full drove',days:'9 days',stay:'Double-wall tent; no showers',season:'Early May or Oct',d:5,w:'Valley to high pasture — 6–7 hours with a pack each day.'}];
function quiz(){const v=k=>+new FormData($('#qForm')).get(k);const d=v('d'),f=v('f'),s=v('s');let i=d===0||f===0?0:(d===2&&f===2?2:1);const t=TRIPS[i];let warn='';
  if(d===2&&f<2)warn='A full drove needs ~6 hours of walking a day — we suggest a lighter trip for now.';
  else if(d>0&&f===0)warn='With under 2 hours of walking, joining the drove is exhausting — a high-pasture stay fits better.';
  if(i===2&&s===0)warn+=(warn?' ':'')+'On a full drove there is no guesthouse — nights are in tents.';
  $('#qRes').innerHTML=`<p class="kicker">Our suggestion</p><h3>${t.n}</h3><p>${t.w}</p><dl><div><dt>Duration</dt><dd>${t.days}</dd></div><div><dt>Stay</dt><dd>${t.stay}</dd></div><div><dt>Best season</dt><dd>${t.season}</dd></div>
  <div><dt>Difficulty</dt><dd><span class="diff" aria-label="${fa(t.d)} of 5">${[1,2,3,4,5].map(n=>`<i class="${n<=t.d?'on':''}"></i>`).join('')}</span></dd></div></dl>${warn?`<p class="warn">${warn}</p>`:''}<a class="btn" href="#dates">See demo dates</a>`}

/* ---------- dates ---------- */
const DEP=[{w:'2–10 May 2027',n:'Full spring drove',cap:6,left:0},{w:'12–16 May 2027',n:'One stage with the drove',cap:6,left:2},{w:'18–20 July 2027',n:'High-pasture overnight',cap:8,left:5}];
function buildDates(){const box=$('#cards');DEP.forEach(o=>{const a=document.createElement('article');a.className='card';
  a.innerHTML=`<span class="when">${o.w}</span><h3>${o.n}</h3><div class="cap" role="img" aria-label="${fa(o.cap-o.left)} of ${fa(o.cap)} spots filled"><i style="width:${(o.cap-o.left)/o.cap*100}%"></i></div>
  <small>${o.left?`${fa(o.left)} spots left of ${fa(o.cap)} (demo)`:'Full (demo)'} · Price not shown in demo</small>`;
  const b=document.createElement('button');b.className='btn'+(o.left?'':' ghost');b.type='button';b.textContent=o.left?'Request booking':'Waitlist';b.onclick=()=>{$('#bTrip').textContent=`${o.n} · ${o.w}`;$('#book').showModal()};a.append(b);box.append(a)});
  $('#book').addEventListener('close',()=>{if($('#book').returnValue==='ok')toast('Demo saved — nothing was sent')})}

buildLand();buildMap();buildPano();buildSound();$('#qForm').addEventListener('change',quiz);quiz();buildDates();
})();