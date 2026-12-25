// Dibuja las escenas del tema Abismo a 4x. Uso: node render.js <salida>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const out = process.argv[2]; const S = 4, W = 320, H = 140;
const BG = '#02080f', M = '#5df5d0', A = '#ffb03a';
const items = [
 ['wifi','WiFi','redes · captura · defensa',0],
 ['ble','Bluetooth','escáner · rastreadores',40],
 ['rf','Sub-GHz','copiar · espectro · CC1101',200],
 ['nrf','NRF24','espectro de 2,4 GHz',450],
 ['ir','Infrarrojo','mandos · leer · enviar',700],
 ['rfid','RFID / NFC','leer · guardar · emular',1000],
 ['gps','GPS','recorrido · mapa de redes',1500],
 ['ethernet','Ethernet','equipos de la red',2100],
 ['fm','Radio FM','emitir · espectro',2800],
 ['lora','LoRa','chat de largo alcance',3500],
 ['files','Archivos','SD · interna · WebUI',4000],
 ['interpreter','Scripts','programas en JavaScript',4900],
 ['clock','Reloj','hora · temporizador',5800],
 ['connect','Conectar','enviar · recibir',6900],
 ['wire','Cables','UART · I2C · SPI · JTAG',8100],
 ['others','Otros','QR · micrófono · USB',9400],
 ['config','Ajustes','pantalla · sonido · sistema',10935],
];
// Cada icono: trazos color menta y una sola luz ámbar (el señuelo).
const L = (x,y,r=5.5)=>`<g class="a"><circle cx="${x}" cy="${y}" r="${r*2.6}" fill="${A}" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r*1.7}" fill="${A}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${A}"/><circle cx="${x}" cy="${y}" r="${r*.45}" fill="#fff1d0"/></g>`;
const P = (d,x='')=>`<path d="${d}" ${x}/>`;
const icons = {
 wifi: P('M12 42a54 54 0 0 1 76 0M25 56a35 35 0 0 1 50 0M38 69a17 17 0 0 1 24 0')+L(50,83),
 ble: P('M28 32L70 68L49 88V12L70 32L28 68')+L(86,50,5),
 rf: P('M50 34V90M34 90H66M34 17a24 24 0 0 0 0 26M66 17a24 24 0 0 1 0 26M21 7a42 42 0 0 0 0 46M79 7a42 42 0 0 1 0 46')+L(50,30),
 nrf: P('M12 88H88M18 74V62M31 74V46M57 74V38M70 74V54M83 74V65')+`<path d="M44 74V20" stroke="${A}"/>`+L(44,16,5),
 ir: P('M22 40h28a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6h-28a6 6 0 0 1-6-6v-40a6 6 0 0 1 6-6zM29 56h.1M43 56h.1M29 68h.1M43 68h.1M29 80h.1M43 80h.1M54 14a26 26 0 0 1 26 24M54 0a40 40 0 0 1 40 38')+L(48,28),
 rfid: P('M16 20h68a6 6 0 0 1 6 6v48a6 6 0 0 1-6 6h-68a6 6 0 0 1-6-6v-48a6 6 0 0 1 6-6zM46 40a15 15 0 0 1 0 20M57 34a24 24 0 0 1 0 32M68 28a33 33 0 0 1 0 44')+L(29,50,6),
 gps: P('M50 78C34 58 25 48 25 35a25 25 0 0 1 50 0C75 48 66 58 50 78zM30 74c-10 2-16 5-16 9 0 6 16 10 36 10s36-4 36-10c0-4-6-7-16-9')+L(50,35,7),
 ethernet: P('M14 24h72v60h-72zM30 84v-20h10v-10h20v10h10v20M34 24v14M45 24v14M56 24v14M67 24v14')+L(78,14,4.5),
 fm: P('M14 38h72a4 4 0 0 1 4 4v42a4 4 0 0 1-4 4h-72a4 4 0 0 1-4-4v-42a4 4 0 0 1 4-4zM26 38L70 12M56 52h22M56 64h22M56 76h22')+`<circle cx="32" cy="63" r="13"/>`+L(74,10,5),
 lora: P('M8 50c5-34 13-34 18 0s12 34 17 0 9-34 13 0 7 34 10 0 5-30 7 0 4 26 6 0')+L(88,50,6),
 files: P('M10 80V24a5 5 0 0 1 5-5h22l9 11h39a5 5 0 0 1 5 5v45a5 5 0 0 1-5 5h-70a5 5 0 0 1-5-5zM10 46h80')+L(74,66,5.5),
 interpreter: P('M36 14c-13 0-13 8-13 18s0 14-11 18c11 4 11 8 11 18s0 18 13 18M64 14c13 0 13 8 13 18s0 14 11 18c-11 4-11 8-11 18s0 18-13 18')+L(50,50,7),
 clock: `<circle cx="50" cy="50" r="39"/>`+P('M50 50L66 62M50 50V28M50 11v5M50 84v5M11 50h5M84 50h5')+L(50,24,5),
 connect: P('M10 22h24a4 4 0 0 1 4 4v48a4 4 0 0 1-4 4h-24a4 4 0 0 1-4-4v-48a4 4 0 0 1 4-4zM66 22h24a4 4 0 0 1 4 4v48a4 4 0 0 1-4 4h-24a4 4 0 0 1-4-4v-48a4 4 0 0 1 4-4zM18 66h8M74 66h8M44 38h12M44 62h12')+L(50,50,5.5),
 wire: P('M22 8v24c0 14 12 12 12 26v10M44 8v60M78 8v20c0 16-12 14-12 30v10M26 68h48v22h-48zM42 80h.1M58 80h.1')+`<path d="M55 68V38" stroke="${A}"/>`+L(55,32,5),
 others: P('M14 14h28v28h-28zM58 58h28v28h-28zM28 58l15 27h-30z')+`<circle cx="72" cy="28" r="15"/>`+L(72,28,6),
 config: P('M12 24h32M64 24h24M12 50h8M40 50h48M12 76h42M74 76h14')+`<circle cx="54" cy="24" r="9"/><circle cx="64" cy="76" r="9"/>`+L(30,50,7),
};
function rng(s){return()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;let t=s^s>>>13;t=Math.imul(t,3266489917);return((t^t>>>16)>>>0)/4294967296}}
const lerp=(a,b,t)=>a+(b-a)*t; const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join()})`;
function scene(i){
 const [id,name,sub,depth]=items[i], t=i/16, r=rng(i*77+5); let bg='';
 const stops=[[14,92,104],[9,52,88],[10,28,62],[9,14,34]]; const k=t*3, a=Math.min(2,Math.floor(k));
 const water=mix(stops[a],stops[a+1],k-a);
 bg+=`<defs><radialGradient id="w" gradientUnits="userSpaceOnUse" cx="78" cy="66" r="235"><stop offset="0" stop-color="${water}"/><stop offset=".45" stop-color="${water}" stop-opacity=".55"/><stop offset="1" stop-color="${water}" stop-opacity="0"/></radialGradient>
 <linearGradient id="top" x2="0" y2="1"><stop offset="0" stop-color="${BG}"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></linearGradient>
 <linearGradient id="ray" x2="0" y2="1"><stop offset="0" stop-color="#9ffbe8" stop-opacity="${.30*(1-t*3.2)}"/><stop offset="1" stop-color="#9ffbe8" stop-opacity="0"/></linearGradient></defs>
 <rect width="320" height="140" fill="${BG}"/><rect width="320" height="140" fill="url(#w)"/>`;
 if(t<.3) for(let j=0;j<6;j++){const x=20+j*52+r()*24,w=6+r()*16;bg+=`<path d="M${x} 0h${w}l${-34+w} 125h${-w*2.2}z" fill="url(#ray)"/>`}
 for(let j=0;j<34;j++){const x=r()*320,y=14+r()*122,s=.5+r()*.9;bg+=`<circle cx="${x}" cy="${y}" r="${s}" fill="${r()<.12&&t>.4?A:'#a8f5ea'}" opacity="${.15+r()*.35}"/>`}
 if(t>.8){const h=(t-.8)/.2*26+4;let d=`M0 140V${140-h*.7}`;for(let x=0;x<=320;x+=16)d+=`L${x} ${140-h*(.45+.55*r())}`;bg+=`<path d="${d}V140z" fill="#050d1a"/><path d="${d}" fill="none" stroke="#1d3f5c" stroke-width="1"/>`}
 bg+=`<rect width="320" height="14" fill="url(#top)"/>`;
 // Profundímetro: una marca por menú, sirve de barra de posición
 let g='';for(let j=0;j<17;j++){const y=10+j*7.5;g+=j===i?'':`<path d="M${j%4?308:303} ${y}H313" stroke="${M}" stroke-width="1.3" opacity="${j<i?.75:.32}"/>`}
 const y=10+i*7.5; g+=`<path d="M297 ${y}H313" stroke="${A}" stroke-width="2.4"/><circle cx="295" cy="${y}" r="7" fill="${A}" opacity=".2"/><circle cx="295" cy="${y}" r="3.2" fill="${A}"/>`;
 const d=depth.toString().replace(/\B(?=(\d{3})+$)/g,'.'); 
 return bg+`<g transform="translate(20 20)" fill="none" stroke="${M}" stroke-linecap="round" stroke-linejoin="round">
  <g stroke-width="13" opacity=".10">${icons[id].replace(/<g class="a">.*?<\/g>/g,'')}</g><g stroke-width="5.4">${icons[id].replace(/<g class="a">/g,'<g class="a" stroke="none">')}</g></g>
  <text x="138" y="66" font-size="${name.length>9?34:38}" font-weight="700" fill="#eafff9">${name}</text>
  <text x="139" y="86" font-size="14" font-weight="500" fill="#9fdcd4">${sub}</text>
  <text x="139" y="114" font-size="19" font-weight="600" fill="${A}">${depth?'−':''}${d} m</text>`+g;
}
// Arranque: barrido de sonar que descubre al tiburón
const shark = 'M20 86C32 74 58 65 92 61C102 58 116 44 134 32C132 44 134 54 142 60C172 63 202 70 226 77C238 68 252 50 270 40C264 56 257 70 252 82C257 92 262 102 262 114C250 106 238 97 226 91C214 95 204 97 196 98L186 107L184 100C172 103 160 104 150 105C146 113 138 124 124 133C126 122 126 114 124 107C116 107 108 107 102 106C94 116 80 128 62 135C70 124 76 114 78 103C60 100 44 96 32 92C38 92 46 91 52 88C42 89 28 89 20 86Z';
function boot(f){
 const N=30, T=f/(N-1); const cx=160, cy=78; const e=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),2.2);
 const R=e(f/17)*215; const lit=Math.max(0,Math.min(1,(f-13)/8)); const ping=f<3?f/3:1;
 let rings=''; for(const [o,op] of [[0,.95],[4,.75],[8,.5]]){const q=(f-o)/17; if(q>0&&q<1)rings+=`<circle cx="${cx}" cy="${cy}" r="${e(q)*215}" fill="none" stroke="${M}" stroke-width="${o?1.6:2.6}" opacity="${op*(1-q)}"/>`}
 let grid='';for(const r of [35,75,115,155])grid+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#12384a" stroke-width="1"/>`;grid+=`<path d="M0 ${cy}H320M${cx} 0V170" stroke="#12384a" stroke-width="1"/>`;
 return `<defs><clipPath id="c"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#1c8f8b"/><stop offset=".62" stop-color="#0b4a5c"/><stop offset="1" stop-color="#06263a"/></linearGradient></defs>
 <rect width="320" height="170" fill="${BG}"/><g opacity="${1-lit*.65}">${grid}</g>
 <g clip-path="url(#c)"><g transform="translate(15 -16)"><path d="${shark}" fill="url(#s)" stroke="${M}" stroke-width="2.4" stroke-linejoin="round"/>
 <path d="M88 74c-3 6-3 12 0 18M96 73c-3 6-3 13 0 20M104 72c-3 7-3 14 0 21" fill="none" stroke="${M}" stroke-width="1.8" stroke-linecap="round"/>
 <circle cx="58" cy="80" r="8" fill="${A}" opacity="${.3*lit}"/><circle cx="58" cy="80" r="3.4" fill="${A}"/></g></g>${rings}
 ${f<13?`<circle cx="${cx}" cy="${cy}" r="${5*ping}" fill="${A}"/><circle cx="${cx}" cy="${cy}" r="${11*ping}" fill="${A}" opacity=".25"/>`:''}
 <g opacity="${lit}"><text x="160" y="157" text-anchor="middle" font-size="40" font-weight="700" letter-spacing="${14-6*lit}" fill="#eafff9">BRUCE</text></g>`;
}
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:320,height:170},deviceScaleFactor:S});
 const ff=[500,600,700].map(w=>`@font-face{font-family:S;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,`saira-condensed-latin-${w}-normal.woff2`)).toString('base64')})}`).join('');
 const shot=async(svg,h,f)=>{await pg.setContent(`<style>${ff}body{margin:0}svg{display:block;font-family:S}</style><svg width="320" height="${h}" viewBox="0 0 320 ${h}">${svg}</svg>`);await pg.evaluate(()=>document.fonts.ready);await pg.screenshot({path:path.join(out,f),clip:{x:0,y:0,width:320,height:h}})};
 for(let i=0;i<17;i++) await shot(scene(i),140,`${items[i][0]}.png`);
 for(let f=0;f<30;f++) await shot(boot(f),170,`boot_${String(f).padStart(2,'0')}.png`);
 await b.close();
})();
