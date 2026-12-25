// SOLAR DAWN: amanece sobre las dunas. El sol sube con cada menú y lleva el icono encima.
const { menus, mix } = require('./menus'), { iconos, tiburon } = require('./iconos');
const BG='#fdf6ee', T='#7a2a0c', O='#8f3209';
exports.nombre='Solar Dawn';
exports.colores={priColor:O,secColor:'#8c1d4f',bgColor:BG,ledColor:'f09e3a',ledBright:45,ledEffect:1,ledEffectSpeed:3};
exports.reserva=[T,O,'#ffffff','#ffd27a'];
exports.fuentes={T:['Quicksand-Bold.ttf',700]};
const ic=iconos((x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#fff" stroke-width="1"/>`,'#ffffff');
const duna=(y,a,f,p)=>{let d=`M0 200V${y}`;for(let x=0;x<=320;x+=8)d+=`L${x} ${(y-a*Math.sin(x/f+p)-a*.4*Math.sin(x/f*2.3+p*2)).toFixed(1)}`;return d+'V200Z'};
function alba(u,t,H,suelo,sx,sy,r){const a=mix(mix('#ffd9b8','#ffe9c4',t),'#fff3da',t*.5),b=mix('#f9a35c','#ffd08a',t);
 return `<defs><linearGradient id="${u}c" x2="0" y2="1"><stop offset="0" stop-color="${BG}"/><stop offset=".45" stop-color="${a}"/><stop offset=".85" stop-color="${b}"/></linearGradient><linearGradient id="${u}s" x2="0" y2="1"><stop offset="0" stop-color="${mix('#ff9b45','#ffbe4d',t)}"/><stop offset="1" stop-color="${mix('#f0602c','#ff8f35',t)}"/></linearGradient>
 <radialGradient id="${u}h"><stop offset=".5" stop-color="#fff3c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></radialGradient></defs><rect width="320" height="${H}" fill="url(#${u}c)"/>
 <circle cx="${sx}" cy="${sy}" r="${r*1.75}" fill="url(#${u}h)"/><circle cx="${sx}" cy="${sy}" r="${r}" fill="url(#${u}s)"/>`}
const dunas=(s,t,k=1)=>`<path d="${duna(s,6*k,46,1.2)}" fill="${mix('#f2a566','#f7bd7e',t)}"/><path d="${duna(s+10,6*k,58,3.6)}" fill="${mix('#dd7b3d','#e8924f',t)}"/><path d="${duna(s+20,4*k,74,5.4)}" fill="${mix('#b9501f','#c9622b',t)}"/>`;
const nube=(x,y,w,o)=>`<path d="M${x} ${y}h${w}M${x+w*.3} ${y+5}h${w*.8}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${o}"/>`;
exports.escena=i=>{const [id,nom,sub]=menus[i],t=i/16,u='s'+i,sy=74-t*20,sx=250;
 let s=alba(u,t,140,100,sx,sy,48)+nube(170-t*30,20+t*4,24,.75)+nube(20+t*60,16,20,.6)+dunas(108,t);
 s+=`<g transform="translate(${sx-31} ${sy-34}) scale(.62)" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${ic[id]}</g>`;
 s+=`<text x="14" y="54" font-family="T" font-size="${nom.length>9?31:35}" fill="${T}">${nom}</text><text x="15" y="75" font-family="T" font-size="13.2" fill="#7d3513">${sub}</text>`;
 let g='';for(let j=0;j<17;j++){const x=18+j*17.7;g+=j===i?`<circle cx="${x}" cy="130" r="8" fill="#fff3c9" opacity=".4"/><circle cx="${x}" cy="130" r="5" fill="#fff"/>`:`<circle cx="${x}" cy="130" r="2.1" fill="#fff" opacity="${j<i?.95:.45}"/>`}
 return s+g};
exports.boot=f=>{const u='z'+f,e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},k=e(f/14),j=Math.max(0,Math.min(1,(f-7)/13)),d=e((f-20)/6);
 const x=-150+j*310,y=170-Math.sin(Math.min(1,j)*Math.PI/2)*104,a=-34*(1-j);
 return alba(u,k*.8,170,130,160,140-k*68,60)+`<g transform="translate(${x} ${y}) rotate(${a}) scale(-.8 .8) translate(-145 -82)"><path d="${tiburon}" fill="${T}"/><circle cx="58" cy="80" r="3.4" fill="#ffd27a"/></g>`+dunas(134,k*.8,.8)+
 `<g opacity="${d}"><text x="163" y="162" text-anchor="middle" font-family="T" font-size="34" letter-spacing="6" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">BRUCE</text></g>`};
