(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fa=n=>String(n).replace(/\d/g,d=>'0123456789'[d]);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)};

/* ---------- audio (synthesised in browser; no audio files) ---------- */
let ctx=null,master,analyser,soundOn=false;
const bufCache=new Map();
function ensureCtx(){
  if(ctx)return ctx;
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return null;
  ctx=new AC();master=ctx.createGain();master.gain.value=.8;
  analyser=ctx.createAnalyser();analyser.fftSize=1024;
  master.connect(analyser);analyser.connect(ctx.destination);return ctx;
}
function ksBuffer(freq,bright,decay){
  const key=[freq.toFixed(1),bright,decay].join('|');if(bufCache.has(key))return bufCache.get(key);
  const sr=ctx.sampleRate,len=Math.floor(sr*2.2),N=Math.max(2,Math.round(sr/freq)),line=new Float32Array(N);
  for(let i=0;i<N;i++)line[i]=(Math.random()*2-1)*(1-(1-bright)*Math.sin(Math.PI*i/N)*.3);
  const b=ctx.createBuffer(1,len,sr),o=b.getChannelData(0);let p=0;
  for(let i=0;i<len;i++){const n=(p+1)%N;o[i]=line[p];line[p]=(line[p]+line[n])*.5*decay;p=n}
  // gentle fade
  for(let i=0;i<2000;i++)o[len-1-i]*=i/2000;
  bufCache.set(key,b);return b;
}
const INST={
  santur:{n:'Dulcimer',d:'Bright, crystalline tone — hammers dance on courses of wire and the sound scatters like rain.',art:'santur',kind:'ks',bright:.95,decay:.9985,oct:1,
    specs:[['Family','Plucked strings'],['Suggested wood','Walnut, maple'],['Voice feel','Bright, detailed']]},
  tar:{n:'Lute',d:'Warm and resonant through a thin soundboard — every vibration is felt in the hands.',art:'tar',kind:'ks',bright:.7,decay:.9975,oct:.5,
    specs:[['Family','Plucked strings'],['Suggested wood','Mulberry bowl, walnut neck'],['Voice feel','Warm, articulate']]},
  setar:{n:'Mandolin',d:'Intimate and close — the softest voice, the nearest. An instrument for solitude.',art:'setar',kind:'ks',bright:.45,decay:.997,oct:.5,
    specs:[['Family','Plucked strings'],['Suggested wood','Mulberry, walnut'],['Voice feel','Quiet, close']]},
  kaman:{n:'Fiddle',d:'A voice that speaks — the bow draws and holds a note like a breath.',art:'kaman',kind:'bow',bright:0,decay:0,oct:.5,
    specs:[['Family','Bowed strings'],['Suggested wood','Mulberry, walnut'],['Voice feel','Sustained, song-like']]}
};
const MODES={ // cents above tonic (approximate, for demo)
  shur:{root:293.66,c:[0,150,300,500,700,800,1000,1200],n:'Warm'},
  mahur:{root:261.63,c:[0,200,400,500,700,900,1100,1200],n:'Bright'},
  homayoun:{root:293.66,c:[0,150,400,500,700,800,1000,1200],n:'Dusk'}
};
let mode='shur',cur='santur';
const freqOf=(i,oct=1)=>MODES[mode].root*Math.pow(2,MODES[mode].c[i]/1200)*oct;
function play(i,instKey=cur,dur=1.4){
  if(!soundOn||!ensureCtx())return; if(ctx.state==='suspended')ctx.resume();
  const ins=INST[instKey],f=freqOf(i,ins.oct*(instKey==='santur'?2:1)),t=ctx.currentTime;
  const g=ctx.createGain();g.connect(master);
  if(ins.kind==='ks'){
    const s=ctx.createBufferSource();s.buffer=ksBuffer(f,ins.bright,ins.decay);
    g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+2.1);
    s.connect(g);s.start(t);s.stop(t+2.2);
  }else{
    const o=ctx.createOscillator(),o2=ctx.createOscillator(),lp=ctx.createBiquadFilter(),lfo=ctx.createOscillator(),lg=ctx.createGain();
    o.type='sawtooth';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f*2.003;
    lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(2200,t+.35);lp.Q.value=1.6;
    lfo.frequency.value=5.2;lg.gain.value=f*.006;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.18);g.gain.setValueAtTime(.32,t+dur-.2);g.gain.linearRampToValueAtTime(0,t+dur+.25);
    o.connect(lp);o2.connect(lp);lp.connect(g);[o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.4)});
  }
}
const sBtn=$('#soundBtn');
sBtn.addEventListener('click',()=>{
  soundOn=!soundOn;sBtn.setAttribute('aria-pressed',soundOn);$('#soundTxt').textContent=soundOn?'Sound on':'Sound off';
  if(soundOn){ensureCtx();ctx&&ctx.resume();play(0,'tar')}
});
function needSound(){if(!soundOn){toast('Turn on Sound in the header to hear audio.');return true}return false}

/* ---------- hero strings ---------- */
const cv=$('#strings'),cx=cv.getContext('2d'),keysEl=$('#keys');
let W=0,H=0,dpr=1;const strs=[];const NS=8;
function mkKeys(){keysEl.innerHTML='';for(let i=0;i<NS;i++){const b=document.createElement('button');b.type='button';b.textContent=fa(i+1);b.setAttribute('aria-label','String '+fa(i+1));b.addEventListener('click',()=>pluck(i,1));keysEl.appendChild(b)}}
mkKeys();
for(let i=0;i<NS;i++)strs.push({a:0,w:10+i*1.3,ph:0,pos:.5});
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
const sy=i=>H*(.16+.68*i/(NS-1));
function pluck(i,amp,pos=.5){
  const s=strs[i];s.a=Math.min(amp,1)*(H/NS)*.42;s.pos=pos;s.ph=0;
  const b=keysEl.children[i];b.classList.add('on');setTimeout(()=>b.classList.remove('on'),220);
  play(i,cur==='kaman'?'tar':cur);
}
let last=null;
cv.addEventListener('pointerdown',e=>{last=null;hit(e,true);if(!soundOn)needSound()});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)hit(e,false)});
cv.addEventListener('pointerleave',()=>last=null);
function hit(e,tap){
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=e.clientY-r.top;
  if(last!==null){
    for(let i=0;i<NS;i++){const l=sy(i);if((last-l)*(y-l)<0)pluck(i,.7,x)}
  }
  if(tap){let b=0,bd=1e9;for(let i=0;i<NS;i++){const d=Math.abs(sy(i)-y);if(d<bd){bd=d;b=i}}if(bd<H/NS*.6)pluck(b,.9,x)}
  last=y;
}
let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
let T=0;
function draw(){
  requestAnimationFrame(draw);if(!vis)return;T+=1/60;
  cx.clearRect(0,0,W,H);cx.lineCap='round';
  for(let i=0;i<NS;i++){
    const s=strs[i],y0=sy(i);s.ph+=s.w/60;s.a*=.985;if(s.a<.05)s.a=0;
    const amp=s.a*Math.cos(s.ph),hot=s.a>0;
    cx.beginPath();
    const x0=W*.02,x1=W*.98,n=48;
    for(let k=0;k<=n;k++){
      const u=k/n,x=x0+(x1-x0)*u;
      // triangular pluck shape peaked at s.pos
      const sh=u<s.pos?u/s.pos:(1-u)/(1-s.pos);
      const y=y0+amp*Math.sin(Math.PI*u)*.6+amp*.4*sh;
      k?cx.lineTo(x,y):cx.moveTo(x,y);
    }
    cx.strokeStyle=hot?'#e8b872':'rgba(201,151,79,'+(.28+.04*(i%3))+')';cx.lineWidth=hot?1.8:1.1;cx.stroke();
    cx.fillStyle='rgba(201,151,79,.7)';cx.beginPath();cx.arc(W*.02,y0,3,0,7);cx.arc(W*.98,y0,3,0,7);cx.fill();
  }
}
if(!reduce)draw();else{cx.strokeStyle='rgba(201,151,79,.4)';for(let i=0;i<NS;i++){cx.beginPath();cx.moveTo(W*.02,sy(i));cx.lineTo(W*.98,sy(i));cx.stroke()}}
$$('.modes button').forEach(b=>b.addEventListener('click',()=>{
  $$('.modes button').forEach(x=>x.setAttribute('aria-checked',x===b));mode=b.dataset.mode;
  [0,2,4,7].forEach((n,k)=>setTimeout(()=>pluck(n,.8),k*130));
}));

/* ---------- instruments ---------- */
const ART={
  santur:'<svg viewBox="0 0 200 200"><path d="M30 150 L170 150 L140 55 L60 55Z" fill="#4a321f" stroke="#c9974f" stroke-width="2"/><g stroke="#e8dcc4" stroke-width=".8" opacity=".9">'+Array.from({length:12},(_,i)=>`<path d="M${64+i*2.2-0} 60 L${44+i*9} 148"/>`).join('')+'</g><rect x="68" y="92" width="64" height="5" rx="2" fill="#efe6d6"/><rect x="52" y="122" width="96" height="5" rx="2" fill="#efe6d6"/><circle cx="78" cy="75" r="4" fill="#c9974f"/><circle cx="122" cy="75" r="4" fill="#c9974f"/></svg>',
  tar:'<svg viewBox="0 0 200 200"><rect x="94" y="8" width="12" height="90" rx="3" fill="#2b1c12" stroke="#c9974f"/><path d="M100 90c-24 0-38 14-38 32 0 8 3 14 9 19-10 8-14 18-14 28 0 20 20 30 43 30s43-10 43-30c0-10-4-20-14-28 6-5 9-11 9-19 0-18-14-32-38-32z" fill="#4a321f" stroke="#c9974f" stroke-width="2"/><path d="M100 100c-18 0-30 10-30 24 0 7 3 12 8 16-9 7-12 15-12 23 0 15 15 23 34 23s34-8 34-23c0-8-3-16-12-23 5-4 8-9 8-16 0-14-12-24-30-24z" fill="#d9c7a3" opacity=".9"/><path d="M98 12V150M102 12V150" stroke="#fff" stroke-width=".8"/><rect x="88" y="150" width="24" height="5" fill="#14100d"/></svg>',
  setar:'<svg viewBox="0 0 200 200"><rect x="96" y="6" width="8" height="110" rx="3" fill="#2b1c12" stroke="#c9974f"/><ellipse cx="100" cy="150" rx="42" ry="44" fill="#4a321f" stroke="#c9974f" stroke-width="2"/><ellipse cx="100" cy="150" rx="30" ry="32" fill="#d9c7a3" opacity=".85"/><path d="M97 10V150M103 10V150" stroke="#fff" stroke-width=".8"/><rect x="90" y="150" width="20" height="4" fill="#14100d"/></svg>',
  kaman:'<svg viewBox="0 0 200 200"><rect x="96" y="6" width="8" height="82" rx="3" fill="#2b1c12" stroke="#c9974f"/><circle cx="100" cy="128" r="38" fill="#4a321f" stroke="#c9974f" stroke-width="2"/><circle cx="100" cy="128" r="26" fill="#d9c7a3" opacity=".85"/><path d="M98 10L98 190" stroke="#fff" stroke-width=".8"/><rect x="92" y="136" width="16" height="4" fill="#14100d"/><path d="M40 60L170 180" stroke="#c9974f" stroke-width="2"/><path d="M40 60 Q100 120 170 180" fill="none" stroke="#efe6d6" stroke-width=".7"/></svg>'
};
const tabs=$('#instTabs');
Object.keys(INST).forEach(k=>{const b=document.createElement('button');b.role='tab';b.id='t-'+k;b.textContent=INST[k].n;b.addEventListener('click',()=>setInst(k));tabs.appendChild(b)});
tabs.setAttribute('role','tablist');
function setInst(k){
  cur=k;const I=INST[k];
  $$('#instTabs button').forEach(b=>b.setAttribute('aria-selected',b.id==='t-'+k));
  $('#instName').textContent=I.n;$('#instDesc').textContent=I.d;
  $('#instArt').innerHTML=ART[I.art];
  $('#instSpecs').innerHTML=I.specs.map(s=>`<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('');
}
setInst('santur');
function ping(){const a=$('#instArt');a.classList.remove('pl');void a.offsetWidth;a.classList.add('pl')}
$('#playNote').addEventListener('click',()=>{if(needSound())return;ping();play(4,cur,1.6)});
$('#playPhrase').addEventListener('click',()=>{
  if(needSound())return;const seq=[0,2,3,4,3,2,1,0];ping();
  seq.forEach((n,i)=>setTimeout(()=>play(n,cur,.55),i*(cur==='kaman'?520:340)));
});
/* oscilloscope */
const sc=$('#scope'),sx=sc.getContext('2d');let sd=null;
function scLoop(){
  requestAnimationFrame(scLoop);
  const w=sc.clientWidth,h=sc.clientHeight;if(sc.width!==w*dpr){sc.width=w*dpr;sc.height=h*dpr;sx.setTransform(dpr,0,0,dpr,0,0)}
  sx.clearRect(0,0,w,h);sx.strokeStyle='#c9974f';sx.lineWidth=1.5;sx.beginPath();
  if(analyser){sd=sd||new Uint8Array(analyser.fftSize);analyser.getByteTimeDomainData(sd)}
  for(let i=0;i<256;i++){const v=sd?(sd[i*2]-128)/128:0,x=w*i/255,y=h/2+v*h*.45;i?sx.lineTo(x,y):sx.moveTo(x,y)}
  sx.stroke();
}
if(!reduce)scLoop();

/* ---------- anatomy ---------- */
const PARTS={
  head:{n:'Pegbox & pegs',t:'Where the strings are tuned. Usually harder wood so pitch holds.',dx:0,dy:-60},
  neck:{n:'Neck & frets',t:'Built from tough woods like walnut; frets mark the notes.',dx:0,dy:-25},
  bowl:{n:'Bowl',t:'The resonant chamber — often one-piece mulberry. Shape and thickness color the voice.',dx:0,dy:40},
  skin:{n:'Soundboard skin',t:'A thin membrane over the bowl that moves air. Its tension shapes the tone.',dx:130,dy:40},
  bridge:{n:'Bridge & strings',t:'The bridge carries vibration into the soundboard skin; the slightest shift changes the voice.',dx:-130,dy:0}
};
const partsEl=$('#parts'),info=$('#partInfo'),rng=$('#explode');
Object.entries(PARTS).forEach(([k,p])=>{const b=document.createElement('button');b.type='button';b.textContent=p.n;b.dataset.k=k;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>selPart(k));partsEl.appendChild(b)});
function selPart(k){
  $$('.parts button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
  $$('.layer').forEach(l=>l.classList.toggle('sel',l.dataset.k===k));
  info.innerHTML=`<h4>${PARTS[k].n}</h4><p>${PARTS[k].t}</p>`;
}
$$('.layer').forEach(l=>l.addEventListener('click',()=>selPart(l.dataset.k)));
function explode(){const v=rng.value/100;$$('.layer').forEach(l=>{const p=PARTS[l.dataset.k];l.style.transform=`translate(${p.dx*v}px,${p.dy*v}px)`})}
rng.addEventListener('input',explode);
selPart('bowl');
if(!reduce){let a=0;const io=new IntersectionObserver(e=>{if(e[0].isIntersecting&&!a){a=1;let t=0;const s=()=>{t+=.02;rng.value=Math.round(100*Math.min(t,1)*(2-Math.min(t,1))*.55);explode();if(t<1)requestAnimationFrame(s)};s()}},{threshold:.25});io.observe($('#anatSvg'))}
// transforms on SVG groups via CSS need px in user units
$$('.layer').forEach(l=>l.style.transformBox='view-box');

/* ---------- quiz ---------- */
const Q=[
  {q:'What mood of music do you love?',o:[['Quiet and inward','setar'],['Energetic and bright','santur'],['Deep and traditional','tar'],['Song-like and expressive','kaman']]},
  {q:'Your experience level?',o:[['Beginner','setar'],['A few months of practice','tar'],['Seasoned player','santur'],['Looking for a new challenge','kaman']]}
];
const REC={santur:['Dulcimer','For a bright, detailed voice — fast hammers and cascading notes feel wonderful.'],tar:['Lute','For someone who wants a deep, articulate plucked voice and long practice sessions.'],setar:['Mandolin','Intimate and close — perfect when you want to play quietly for yourself.'],kaman:['Fiddle','When you want a singing, bowed line that feels like a conversation.']}
let qi=0,score={};
const quiz=$('#quiz');
function renderQ(){
  if(qi>=Q.length){
    const best=Object.entries(score).sort((a,b)=>b[1]-a[1])[0][0];
    quiz.innerHTML=`<div class="res"><span class="qn">Demo suggestion</span><div class="big">${REC[best][0]}</div><p>${REC[best][1]}</p><button class="btn" id="goHear">Hear this instrument</button><button class="btn ghost" id="again" style="justify-self:start">Again</button></div>`;
    $('#goHear').onclick=()=>{setInst(best);$('#voices').scrollIntoView({behavior:reduce?'auto':'smooth'})};
    $('#again').onclick=()=>{qi=0;score={};renderQ()};return;
  }
  const q=Q[qi];
  quiz.innerHTML=`<span class="qn">Question ${fa(qi+1)} of ${fa(Q.length)}</span><h3>${q.q}</h3><div class="opts">${q.o.map((o,i)=>`<button data-k="${o[1]}">${o[0]}</button>`).join('')}</div>`;
  $$('.opts button',quiz).forEach(b=>b.onclick=()=>{score[b.dataset.k]=(score[b.dataset.k]||0)+1;qi++;renderQ()});
}
renderQ();

/* ---------- form + reveal ---------- */
$('#orderForm').addEventListener('submit',e=>{e.preventDefault();const n=e.target.name.value.trim();if(!n){e.target.name.focus();toast('Enter a name (demo).');return}
  $('#formNote').textContent='Demo: request for +n+ was not sent — this site is a sample only.';toast('Demo — nothing was sent.')});
$$('section:not(.hero) .sec-head,.steps li,.quiz,.inst').forEach(el=>el.classList.add('reveal'));
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io2.unobserve(e.target)}}),{threshold:0,rootMargin:"0px 0px -4% 0px"});
$$('.reveal').forEach(el=>io2.observe(el));
})();
