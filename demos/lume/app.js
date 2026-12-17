const fa=n=>Number(n).toLocaleString('en-US');
const T=n=>'€'+fa(Math.round(n));
const $=s=>document.querySelector(s);
const WA='https://wa.me/33490000000?text=';
const fD=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'});

const pieces=[
 ['kase','041','Lilac bowl pair','16 cm, white glaze + hand motif',98,'Two white bowls with purple flower motif on the rim'],
 ['mug','038','Smoke mug','300 ml, gas-kiln glaze',58,'Dark ceramic mugs with glossy glaze and wavy rim'],
 ['goldan','029','Tall raw vase','32 cm, unglazed bisque',86,'Tall raw cream vases on a wooden shelf'],
 ['pair','044','Two table vases','14 & 18 cm, matte glaze',102,'Two small mustard and cream vases with flowers'],
 ['sorkh','033','Copper-red jars','Set of three, glossy red',168,'Small jars with copper-red glaze, top view on wood'],
 ['cones','046','Cone incense holders','9 cm, two-tone drip glaze',32,'Small ceramic cones with white and red glaze'],
 ['sefid','031','Coastal white set','Three vessels, matte white',118,'White ceramic vessels with wavy rims on a table'],
 ['boshghab','027','Color-run plates','22 cm, one glaze each',48,'Row of colorful ceramic plates on wall shelves']
];
const sold=new Set(['029']);
$('#rail').innerHTML=pieces.map(([img,no,n,sp,p,alt])=>`<li class="${sold.has(no)?'sold':''}"><img src="img/${img}.webp" width="700" height="875" loading="lazy" alt="${alt}">
<p class="no">Piece no. ${no}</p><h3>${n}</h3><p class="sp">${sp}</p>
<div class="pr"><span>${T(p)}</span>${sold.has(no)?'<em>Sold</em>':`<a class="btn-s" href="${WA+encodeURIComponent('Hi — I would like piece no. '+no+' ('+n+'). (demo)')}" target="_blank" rel="noopener">I want it</a>`}</div></li>`).join('');
document.querySelectorAll('.arr').forEach(b=>b.addEventListener('click',()=>{const r=$('#rail');r.scrollBy({left:+b.dataset.d*r.clientWidth*.8,behavior:'smooth'})}));

const forms={
 kase:{n:'Bowl',sizes:[['Small','14 cm',62],['Medium','18 cm',78],['Large','24 cm',108]],
  svg:(g,i)=>`<path d="M30 80C35 170 90 212 150 212S265 170 270 80Z" fill="${g}"/><rect x="108" y="206" width="84" height="18" rx="5" fill="#c99a76"/><ellipse cx="150" cy="80" rx="120" ry="26" fill="${g}"/><ellipse cx="150" cy="82" rx="108" ry="20" fill="${i}"/><path d="M60 92c10 30 30 60 60 76" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round"/>`},
 mug:{n:'Mug',sizes:[['Regular','250 ml',52],['Large','350 ml',62]],
  svg:(g,i)=>`<path d="M212 96c62-6 62 86 0 80" stroke="${g}" stroke-width="20" fill="none"/><path d="M82 60V198q0 18 18 18H200q18 0 18-18V60Z" fill="${g}"/><rect x="92" y="210" width="116" height="14" rx="5" fill="#c99a76"/><ellipse cx="150" cy="60" rx="68" ry="14" fill="${g}"/><ellipse cx="150" cy="61" rx="60" ry="10" fill="${i}"/><path d="M100 80v100" stroke="#fff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>`},
 goldan:{n:'Vase',sizes:[['Table','20 cm',92],['Floor','30 cm',142]],
  svg:(g,i)=>`<path d="M122 40h56l-4 32c74 36 74 128 14 150H112C52 200 52 108 126 72Z" fill="${g}"/><rect x="112" y="214" width="76" height="14" rx="5" fill="#c99a76"/><ellipse cx="150" cy="40" rx="29" ry="7" fill="${g}"/><ellipse cx="150" cy="41" rx="22" ry="5" fill="${i}"/><path d="M96 120c-6 30 2 60 20 80" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round"/>`},
 boshghab:{n:'Plate',sizes:[['Side','20 cm',48],['Dinner','27 cm',68]],
  svg:(g,i)=>`<rect x="100" y="178" width="100" height="16" rx="5" fill="#c99a76"/><ellipse cx="150" cy="150" rx="136" ry="46" fill="${g}"/><ellipse cx="150" cy="146" rx="96" ry="29" fill="${i}"/><path d="M48 140c20-20 60-28 90-30" stroke="#fff" stroke-opacity=".3" stroke-width="6" fill="none" stroke-linecap="round"/>`}
};
const glazes=[['tq','Provence turquoise','#1e8c8c',0],['lj','Deep cobalt','#24408c',8],['cr','Matte cream','#e6dccb',0],['qh','Burnt umber','#5a2e1a',4],['zt','Olive green','#6b7a3a',4],['sh','Glossy milk white','#f7f4ee',0],['ms','Copper red','#9c3a26',12]];
const inners=[['same','Match exterior'],['white','Milk white'],['tq','Turquoise']];
const st={f:'kase',s:1,g:'tq',i:'white'};
function btns(el,items,key,lab){el.innerHTML=items.map(([v,l,x])=>`<button type="button" class="opt" data-${key}="${v}" aria-pressed="${st[key]==v}">${l}${x?`<small>${x}</small>`:''}</button>`).join('')}
function draw(){const F=forms[st.f];if(st.s>=F.sizes.length)st.s=F.sizes.length-1;
 btns($('#forms'),Object.entries(forms).map(([k,v])=>[k,v.n]),'f');
 btns($('#sizes'),F.sizes.map((s,k)=>[k,s[0],s[1]]),'s');
 $('#glazes').innerHTML=glazes.map(([k,n,c,p])=>`<button type="button" class="swatch" data-g="${k}" aria-pressed="${st.g===k}"><i style="background:${c}"></i><span>${n}${p?`<br><small>+${T(p)}</small>`:''}</span></button>`).join('');
 btns($('#inners'),inners,'i');
 const G=glazes.find(x=>x[0]===st.g);const ic=st.i==='same'?G[2]:st.i==='white'?'#f7f4ee':'#1e8c8c';
 $('#pieceSvg').innerHTML=F.svg(G[2],ic);
 const sz=F.sizes[st.s];const ini=$('#initials').checked;
 const price=sz[2]+G[3]+(ini?12:0);
 $('#gName').textContent=`${F.n} · ${sz[0]} · ${G[1]}`;
 $('#gNote').textContent=`${sz[1]}, interior ${inners.find(x=>x[0]===st.i)[1]}${ini?', with initials under the foot':''}. The foot stays unglazed so it will not slip.`;
 const r=new Date();r.setDate(r.getDate()+18);$('#gReady').textContent=fD.format(r);
 $('#gPrice').textContent=T(price);
 $('#gWa').href=WA+encodeURIComponent(`Hi — glaze builder order (demo):\n${F.n} ${sz[0]} (${sz[1]})\nGlaze: ${G[1]}, interior: ${inners.find(x=>x[0]===st.i)[1]}${ini?'\nInitials: yes':''}\nPrice: ${T(price)}`);}
$('.g-form').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const [k,v]=Object.entries(b.dataset)[0];st[k]=k==='s'?+v:v;draw();const nb=document.querySelector(`.g-form [data-${k}="${v}"]`);nb&&nb.focus();});
$('#initials').addEventListener('change',draw);
draw();

const pat={2:['17:00–20:00','Beginner',85],4:['10:00–13:00','Beginner',85],5:['10:00–13:00','Continuing',95]};
const ses=[];for(let i=1;ses.length<6&&i<30;i++){const d=new Date();d.setDate(d.getDate()+i);const p=pat[d.getDay()];if(p){const left=(d.getDate()*5+d.getDay())%7;ses.push({d,t:p[0],lv:p[1],pr:p[2],left:Math.min(6,left)})}}
let pick=null,ppl=1;
function cl(){$('#clBody').innerHTML=ses.map((s,k)=>`<tr><td><b>${fD.format(s.d)}</b></td><td>${s.t}</td><td>${s.lv}</td><td><span class="seats" aria-hidden="true">${Array.from({length:6},(_,j)=>`<i class="${j<s.left?'':'t'}"></i>`).join('')}</span>${s.left?fa(s.left)+' left':'Full'}</td><td><button type="button" data-k="${k}" aria-pressed="${pick===k}" ${s.left?'':'disabled'}>${pick===k?'Selected':'Select'}</button></td></tr>`).join('');
 const s=ses[pick];if(s&&ppl>s.left)ppl=s.left;
 $('#pN').textContent=fa(ppl);
 $('#clPick').textContent=s?`${fD.format(s.d)}, ${s.t}, ${s.lv}`:'No session selected yet.';
 $('#clPrice').textContent=s?T(s.pr*ppl):'—';
 $('#clWa').setAttribute('aria-disabled',!s);
 $('#pPlus').disabled=!s||ppl>=s.left;$('#pMinus').disabled=ppl<=1;
 if(s)$('#clWa').href=WA+encodeURIComponent(`Hi — wheel class booking (demo):\n${fD.format(s.d)}, ${s.t}, ${s.lv}\nGuests: ${fa(ppl)}\nTotal: ${T(s.pr*ppl)}`);}
$('#clBody').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;pick=+b.dataset.k;cl();document.querySelector(`#clBody button[data-k="${pick}"]`).focus();});
$('#pPlus').addEventListener('click',()=>{ppl++;cl()});$('#pMinus').addEventListener('click',()=>{ppl=Math.max(1,ppl-1);cl()});
cl();

const bu=document.querySelector('.burger'),nav=$('#nav');
bu.addEventListener('click',()=>{const o=nav.classList.toggle('open');bu.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');bu.setAttribute('aria-expanded',false)}});
