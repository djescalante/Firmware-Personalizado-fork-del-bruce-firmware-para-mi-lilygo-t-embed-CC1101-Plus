// VIGILIA: una noche en los Andes, de las 18:00 a las 06:00. Cada menú es una constelación.
const { menus, rng, mix } = require('./menus');
const BG='#0b0820', CREMA='#ffe9c9', ORO='#ffc861', CORAL='#ff7a5c';
exports.nombre='Vigilia';
exports.colores={priColor:'#ffd9a0',secColor:CORAL,bgColor:BG,ledColor:'ff7a3c',ledBright:35,ledEffect:1,ledEffectSpeed:2};
exports.reserva=[ORO,'#fff6e6','#fffaf0',CREMA,'#b8862f'];
exports.fuentes={T:['constanb.ttf',700],C:['Candarab.ttf',700]};
// t, cielo alto, medio, horizonte
const CIELO=[[0,'#241447','#8a2f6c','#ff9a4d'],[.13,'#170f3a','#5a2268','#e85a55'],[.27,'#0d0a2b','#28164f','#7c2f6e'],
 [.42,'#080820','#131640','#33296b'],[.6,'#060820','#0d1838','#1f3d66'],[.76,'#080c28','#143052','#2f7688'],
 [.88,'#141a4c','#4a4d8c','#ee8f86'],[1,'#2a2b68','#c4708f','#ffd58c']];
function cielo(t){let i=0;while(i<CIELO.length-2&&t>CIELO[i+1][0])i++;const a=CIELO[i],b=CIELO[i+1],k=(t-a[0])/(b[0]-a[0]);return [1,2,3].map(j=>mix(a[j],b[j],k))}
const arc=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const q=(a+(b-a)*i/n)*Math.PI/180;return [cx+r*Math.cos(q),cy+r*Math.sin(q)]});
// Trazos de cada constelación en una caja de 100x100; la última entrada es la estrella guía.
const X={
 wifi:[[arc(50,82,64,-138,-42,5),arc(50,82,43,-138,-42,4),arc(50,82,22,-138,-42,2)],[50,82]],
 ble:[[[[26,30],[72,68],[50,90],[50,10],[72,32],[26,70]]],[50,50]],
 rf:[[[[30,92],[50,34],[70,92]],[[38,69],[62,69]],arc(50,30,22,-50,50,2),arc(50,30,22,130,230,2),arc(50,30,40,-48,48,3),arc(50,30,40,132,228,3)],[50,30]],
 nrf:[[[[28,28],[72,28],[72,72],[28,72],[28,28]],[[40,28],[40,12]],[[60,28],[60,12]],[[40,72],[40,88]],[[60,72],[60,88]],[[28,40],[12,40]],[[28,60],[12,60]],[[72,40],[88,40]],[[72,60],[88,60]]],[50,50]],
 ir:[[[[8,50],[30,50]],[[30,26],[30,74],[62,50],[30,26]],[[62,26],[62,74]],[[72,40],[92,24]],[[74,54],[94,54]]],[62,50]],
 rfid:[[[[10,22],[72,22],[72,80],[10,80],[10,22]],arc(38,51,16,-55,55,2),arc(38,51,46,-42,42,4),arc(38,51,58,-38,38,4)],[34,51]],
 gps:[[[...arc(50,38,28,150,390,7),[50,92],arc(50,38,28,150,150,1)[0]]],[50,38]],
 ethernet:[[[[50,14],[50,42]],[[18,66],[18,42],[82,42],[82,66]],[[50,42],[50,66]],[[8,66],[28,66],[28,86],[8,86],[8,66]],[[40,66],[60,66],[60,86],[40,86],[40,66]],[[72,66],[92,66],[92,86],[72,86],[72,66]]],[50,14]],
 fm:[[[[10,38],[90,38],[90,88],[10,88],[10,38]],[[24,38],[72,8]],arc(33,63,14,0,360,6),[[60,54],[78,54]],[[60,72],[78,72]]],[72,8]],
 lora:[[[[4,50],[14,18],[28,82],[42,18],[56,82],[68,30],[78,66],[86,44],[94,50]]],[42,18]],
 files:[[[[8,82],[8,20],[38,20],[48,34],[92,34],[92,82],[8,82]],[[8,48],[92,48]]],[72,66]],
 interpreter:[[[[34,20],[8,50],[34,80]],[[66,20],[92,50],[66,80]],[[58,12],[42,88]]],[42,88]],
 clock:[[arc(50,50,42,-90,270,12),[[50,20],[50,50],[72,62]]],[50,50]],
 connect:[[arc(26,66,20,-45,315,6),arc(76,30,18,135,495,6),[[40,52],[63,43]]],[52,47]],
 wire:[[[[6,20],[26,20],[38,50],[62,50],[74,80],[94,80]],[[6,50],[20,50],[32,80],[54,80]],[[46,20],[68,20],[80,50],[94,50]]],[62,50]],
 others:[[[[50,6],[61,38],[94,38],[67,58],[78,90],[50,71],[22,90],[33,58],[6,38],[39,38],[50,6]]],[50,6]],
 config:[[[[6,24],[94,24]],[[6,52],[94,52]],[[6,80],[94,80]],arc(66,24,9,0,360,4),arc(30,52,9,0,360,4),arc(74,80,9,0,360,4)],[30,52]],
};
const P=p=>'M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
const astro=(x,y,r,c,o=1)=>`<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r*3}" fill="${c}" opacity=".13"/><circle cx="${x}" cy="${y}" r="${r*1.8}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/></g>`;
const guia=(x,y,k=1)=>`<g><circle cx="${x}" cy="${y}" r="${13*k}" fill="${ORO}" opacity=".16"/><circle cx="${x}" cy="${y}" r="${8*k}" fill="${ORO}" opacity=".3"/><path d="M${x} ${y-13*k}L${x+2.4*k} ${y-2.4*k}L${x+13*k} ${y}L${x+2.4*k} ${y+2.4*k}L${x} ${y+13*k}L${x-2.4*k} ${y+2.4*k}L${x-13*k} ${y}L${x-2.4*k} ${y-2.4*k}Z" fill="${ORO}"/><circle cx="${x}" cy="${y}" r="${3.8*k}" fill="#fff6dc"/></g>`;
function figura(tr,g){let s='',v={};for(const p of tr){s+=`<path d="${P(p)}" stroke="${CREMA}" stroke-width="7" opacity=".09"/><path d="${P(p)}" stroke="${CREMA}" stroke-width="2.3" opacity=".82"/>`}
 for(const p of tr)p.forEach(q=>v[q.map(Math.round)]=q);let e='';Object.values(v).forEach((q,i)=>{if(Math.hypot(q[0]-g[0],q[1]-g[1])>6)e+=astro(q[0],q[1],i%3?2.5:3.3,CREMA)});return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>${e}${guia(g[0],g[1])}`}
function sierra(sem,base,alto,paso,w=320){const r=rng(sem);let d=`M0 200V${base}`,y=base;for(let x=0;x<=w+paso;x+=paso){y=base-alto*(.25+.75*r());d+=`L${(x+paso*(r()-.5)*.5).toFixed(1)} ${y.toFixed(1)}`}return d+`L${w+20} 200Z`}
// Paisaje: cielo, estrellas, Vía Láctea, volcán nevado, sierra y pueblo. H = alto; "suelo" es la línea del horizonte.
function paisaje(id,t,H,suelo,est=1,vx=180){
 const [a,m,h]=cielo(t), r=rng(91), osc=Math.min(1,Math.max(0,Math.min((t-.02)/.2,(1.02-t)/.16)))*est, n=Math.sin(Math.PI*t);
 let s=`<defs><linearGradient id="${id}c" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".52" stop-color="${m}"/><stop offset=".86" stop-color="${h}"/></linearGradient>
 <linearGradient id="${id}t" x2="0" y2="1"><stop offset="0" stop-color="${BG}"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></linearGradient>
 <linearGradient id="${id}n" x2="1" y2=".35"><stop offset="0" stop-color="${mix(h,'#ffffff',.55)}"/><stop offset="1" stop-color="${mix(m,'#ffffff',.18)}"/></linearGradient>
 <filter id="${id}b" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
 <rect width="320" height="${H}" fill="url(#${id}c)"/>`;
 const v=Math.max(0,n*1.5-.75)*est; if(v>0)s+=`<g filter="url(#${id}b)" opacity="${v}"><path d="M-10 ${suelo-6}L330 -14" stroke="#7f8ff0" stroke-width="34" opacity=".34"/><path d="M-10 ${suelo-2}L330 -8" stroke="#f0b8e0" stroke-width="10" opacity=".4"/></g>`;
 for(let i=0;i<120;i++){const x=r()*320,y=r()*(suelo-4),z=.35+r()*r()*1.05,o=(.25+r()*.75)*osc;if(o>.03)s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${z.toFixed(2)}" fill="${i%7?'#e8ecff':'#ffd9a8'}" opacity="${o.toFixed(2)}"/>`}
 const l=mix(h,BG,.42), k=mix(h,BG,.68);
 s+=`<path d="${sierra(5,suelo+6,20,22)}" fill="${l}"/>`;
 const cy=suelo-20; // volcán
 s+=`<path d="M${vx-74} ${suelo+16}Q${vx-28} ${suelo+2} ${vx-9} ${cy}Q${vx} ${cy+3} ${vx+9} ${cy}Q${vx+30} ${suelo+2} ${vx+78} ${suelo+16}Z" fill="${mix(h,BG,.55)}"/>
 <path d="M${vx-9} ${cy}Q${vx} ${cy+3} ${vx+9} ${cy}L${vx+20} ${cy+14}L${vx+13} ${cy+12}L${vx+9} ${cy+19}L${vx+3} ${cy+12}L${vx-3} ${cy+17}L${vx-8} ${cy+11}L${vx-14} ${cy+17}L${vx-19} ${cy+13}Z" fill="url(#${id}n)"/>`;
 s+=`<path d="${sierra(23,suelo+16,17,31)}" fill="${k}"/><path d="${sierra(8,suelo+23,9,40)}" fill="${mix(h,BG,.88)}"/><rect y="${suelo+22}" width="320" height="80" fill="${mix(h,BG,.88)}"/>`;
 const q=rng(44), luz=t<.55?1-t*1.1:t>.85?.7:.35; for(let i=0;i<26;i++){const x=18+q()*150,y=suelo+18+q()*5; if(q()<luz)s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="1.5" height="1.5" fill="${ORO}" opacity=".9"/><circle cx="${x+.7}" cy="${y+.7}" r="2.6" fill="${ORO}" opacity=".16"/>`}
 return s}
exports.escena=i=>{
 const [id,nom,sub]=menus[i], t=i/16, u='e'+i, min=1080+i*45, hora=String(Math.floor(min/60)%24).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
 let s=paisaje(u,t,140,100);
 s+=`<rect width="320" height="18" fill="url(#${u}t)"/>`;
 if(i===5||i===10)s+=`<defs><linearGradient id="${u}f" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M186 10L150 26" stroke="url(#${u}f)" stroke-width="1.6" stroke-linecap="round"/>`;
 s+=`<g transform="translate(200 8) scale(.94)">${figura(...X[id])}</g>`;
 s+=`<g paint-order="stroke" stroke="${mix(cielo(t)[1],BG,.55)}" stroke-width="3" stroke-opacity=".55" stroke-linejoin="round"><text x="14" y="55" font-family="T" style="font-variant-numeric:lining-nums" font-size="${nom.length>9?32:36}" fill="#fff6e6">${nom}</text><text x="15" y="75" font-family="C" font-size="14.5" fill="#ffe3c4">${sub}</text></g>`;
 // La noche: 17 marcas y una luna que avanza
 let g=`<text x="14" y="135" font-family="C" font-size="14" fill="${ORO}">${hora}</text>`;for(let j=0;j<17;j++){const x=62+j*15;if(j!==i)g+=`<circle cx="${x}" cy="130" r="${j%4?1.2:2}" fill="${CREMA}" opacity="${j<i?.85:.35}"/>`}
 const x=62+i*15;g+=`<circle cx="${x}" cy="130" r="9" fill="${ORO}" opacity=".2"/><circle cx="${x}" cy="130" r="5" fill="${ORO}"/><circle cx="${x+2.2}" cy="128.8" r="3.9" fill="${mix(cielo(t)[2],BG,.8)}"/>`;
 return s+g};
// Arranque: anochece, salen las estrellas y se traza el tiburón
const T=[[20,86],[58,66],[92,61],[134,32],[142,60],[190,67],[226,77],[270,40],[252,82],[262,114],[226,91],[196,98],[186,107],[150,105],[124,133],[124,107],[102,106],[62,135],[78,103],[32,92],[20,86]].map(([x,y])=>[x*.92+27,y*.92-19]);
exports.boot=f=>{
 const k=Math.min(1,f/9), t=.12+.33*k*k*(3-2*k), av=Math.max(0,Math.min(1,(f-7)/14)), n=T.length-1, q=av*n, lit=Math.max(0,Math.min(1,(f-20)/6));
 let s=paisaje('b'+f,t,170,132,Math.min(1,f/8),262), tr=T.slice(0,Math.floor(q)+1); if(q<n&&av>0){const a=T[Math.floor(q)],b=T[Math.floor(q)+1],z=q%1;tr.push([a[0]+(b[0]-a[0])*z,a[1]+(b[1]-a[1])*z])}
 if(lit)s+=`<path d="${P(T)}Z" fill="#8fa0ff" opacity="${.17*lit}"/>`;
 if(av>0)s+=`<path d="${P(tr)}" fill="none" stroke="${CREMA}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`;
 T.slice(0,n).forEach((p,i)=>{const o=Math.max(0,Math.min(1,(f-2-i*.25)/3));if(o)s+=astro(p[0].toFixed(1),p[1].toFixed(1),i%3?2:2.8,CREMA,o)});
 if(q>3||f>10)s+=guia(66,54,.55+.25*lit);
 return s+`<g opacity="${lit}"><text x="${160+(8-4*lit)/2}" y="153" text-anchor="middle" font-family="T" font-size="34" letter-spacing="${8-4*lit}" fill="#fff6e6" stroke="${BG}" stroke-width="4" stroke-opacity=".6" paint-order="stroke">BRUCE</text></g>`};
