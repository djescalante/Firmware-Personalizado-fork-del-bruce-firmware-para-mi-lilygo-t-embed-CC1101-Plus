// BLUEPRINT: cada menú es una lámina de un juego de planos, con cotas, ejes y cajetín.
const { menus } = require('./menus'), { iconos, tiburon, agallas } = require('./iconos');
const BG='#0a1e33', L='#dbebfa', A='#ffc24b', G='#5f93c4';
exports.nombre='Blueprint';
exports.colores={priColor:L,secColor:A,bgColor:BG,ledColor:'3c8cff',ledBright:40,ledEffect:1,ledEffectSpeed:2};
exports.reserva=[A,L,'#ffffff',G];
exports.fuentes={T:['bahnschrift.ttf',400]};
const ic=iconos((x,y,r)=>`<g stroke="none"><circle cx="${x}" cy="${y}" r="${r}" fill="${A}"/></g><circle cx="${x}" cy="${y}" r="${r*1.9}" stroke="${A}" stroke-width="1.2"/>`,A);
const hoja=(id,H)=>{let s=`<defs><radialGradient id="${id}r" cx=".7" cy=".42" r=".75"><stop offset="0" stop-color="#15508a"/><stop offset=".6" stop-color="#0e3358"/><stop offset="1" stop-color="${BG}"/></radialGradient></defs><rect width="320" height="${H}" fill="url(#${id}r)"/>`;
 for(let x=0;x<=320;x+=8)s+=`<path d="M${x} 0V${H}" stroke="#8cc4ff" stroke-width=".5" opacity="${x%40?.10:.26}"/>`;for(let y=4;y<=H;y+=8)s+=`<path d="M0 ${y}H320" stroke="#8cc4ff" stroke-width=".5" opacity="${(y-4)%40?.10:.26}"/>`;return s};
const flecha=(x,y,dx,dy)=>`<path d="M${x} ${y}l${dx*6-dy*2} ${dy*6-dx*2}l${dy*4} ${dx*4}Z" fill="${A}" stroke="none"/>`;
exports.escena=i=>{const [id,nom,sub]=menus[i],u='p'+i,n=String(i+1).padStart(2,'0');
 let s=hoja(u,140)+`<rect width="320" height="6" fill="${BG}" opacity=".6"/>`;
 // Dibujo con ejes, círculo de construcción y cotas
 s+=`<g fill="none" stroke="${G}" stroke-width="1"><circle cx="246" cy="56" r="47" stroke-dasharray="3 3" opacity=".75"/><path d="M190 56H302M246 6V106" stroke-dasharray="9 3 2 3" opacity=".8"/></g>
 <g fill="none" stroke="${L}" stroke-linecap="round" stroke-linejoin="round" transform="translate(208 18) scale(.76)" stroke-width="3.6">${ic[id]}</g>
 <g fill="none" stroke="${A}" stroke-width="1"><path d="M208 100V116M284 100V116M208 112H284M300 18V94M292 18H304M292 94H304" /></g>${flecha(208,112,1,0)}${flecha(284,112,-1,0)}${flecha(300,18,0,1)}${flecha(300,94,0,-1)}`;
 // Título y cajetín
 s+=`<text x="14" y="52" font-family="T" font-weight="700" font-size="${nom.length>9?32:36}" fill="#fff">${nom}</text><path d="M15 60H${nom.length>7?168:120}" stroke="${A}" stroke-width="2.4"/><text x="14" y="78" font-family="T" font-size="13.5" fill="#c3ddf5">${sub}</text>
 <path d="M14 98H132V130H14ZM62 98V130" fill="${BG}" fill-opacity=".72" stroke="${L}" stroke-width="1.2"/><text x="38" y="121" text-anchor="middle" font-family="T" font-weight="700" font-size="21" fill="${A}">${n}</text><text x="70" y="112" font-family="T" font-size="11.5" fill="${L}">lámina</text><text x="70" y="125" font-family="T" font-size="11.5" fill="${L}">${n} de 17</text>`;
 // Regla: una división por lámina
 let g=`<path d="M146 130H306" stroke="${L}" stroke-width="1.2"/>`;for(let j=0;j<17;j++){const x=146+j*10;g+=`<path d="M${x} 130v${j%4?-4:-7}" stroke="${L}" stroke-width="1.2" opacity="${j<=i?1:.5}"/>`}const x=146+i*10;
 return s+g+`<path d="M${x} 129l-5 -9h10Z" fill="${A}"/>`};
exports.boot=f=>{const e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},a=e(f/5),b=e((f-3)/14),c=e((f-15)/5),d=e((f-19)/6);
 return hoja('q'+f,170)+`<rect width="320" height="170" fill="${BG}" opacity="${1-a}"/>
 <g fill="none" stroke="${G}" stroke-dasharray="9 3 2 3" opacity="${a}"><path d="M0 66H${320*a}M162 0V${170*a}"/></g>
 <g transform="translate(15 -20)" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${tiburon}" fill="#8cc4ff" fill-opacity="${.16*c}" stroke="${L}" stroke-width="2.4" pathLength="100" stroke-dasharray="${100*b} 200" ${b?'':'opacity="0"'}/>
 <path d="${agallas}" stroke="${L}" stroke-width="1.8" opacity="${c}"/><circle cx="58" cy="80" r="3.6" fill="${A}" opacity="${c}"/><circle cx="58" cy="80" r="8" stroke="${A}" stroke-width="1.2" opacity="${c}"/></g>
 <g opacity="${c}" fill="none" stroke="${A}" stroke-width="1"><path d="M35 70V126M285 98V126M35 121H285"/>${flecha(35,121,1,0)}${flecha(285,121,-1,0)}</g>
 <g opacity="${d}"><rect x="96" y="128" width="128" height="34" fill="${BG}" stroke="${L}" stroke-width="1.4"/><text x="162" y="156" text-anchor="middle" font-family="T" font-weight="700" font-size="30" letter-spacing="4" fill="#fff">BRUCE</text></g>`};
