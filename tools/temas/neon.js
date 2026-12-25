// CYBERPUNK NEON: letreros de tubo encendidos sobre una ciudad mojada.
const { menus, rng } = require('./menus'), { iconos, tiburon, agallas } = require('./iconos');
const BG='#05060a', C='#00e5ff', M='#ff2a9d';
exports.nombre='Cyberpunk Neon';
exports.colores={priColor:C,secColor:'#ff4fb0',bgColor:BG,ledColor:'00e5ff',ledBright:60,ledEffect:1,ledEffectSpeed:4};
exports.reserva=[C,M,'#e8fdff','#ffd9ee'];
exports.fuentes={T:['Teko-SemiBold.ttf',600],C:['bahnschrift.ttf',400]};
const ic=iconos((x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${M}"/>`,M);
const defs=u=>`<defs><filter id="${u}g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter><filter id="${u}h" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4"/></filter>
 <linearGradient id="${u}c" x2="0" y2="1"><stop offset="0" stop-color="${BG}"/><stop offset=".55" stop-color="#160a34"/><stop offset="1" stop-color="#5b1160"/></linearGradient><linearGradient id="${u}a" x2="0" y2="1"><stop offset="0" stop-color="#1b0b36"/><stop offset="1" stop-color="${BG}"/></linearGradient></defs>`;
function ciudad(u,H,suelo,luz=1){let s=defs(u)+`<rect width="320" height="${H}" fill="url(#${u}c)"/>`;
 for(const [sem,al,col,v] of [[3,58,'#24103f',.35],[12,38,'#0d0a1f',.95]]){const r=rng(sem);let x=-6,q=0;while(x<322){const w=13+r()*20,h=10+al*r()*(.55+.45*Math.abs(x-120)/200),y=suelo-h;s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}"/>`;if(q++%3===0)s+=`<path d="M${x+w/2} ${y}v-7" stroke="${col}" stroke-width="1.4"/>`;
  for(let b=y+4;b<suelo-4;b+=5)for(let a=x+3;a<x+w-3;a+=4.5)if(r()<.27)s+=`<rect x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="1.8" height="2" fill="${r()<.55?C:r()<.6?M:'#ffd36b'}" opacity="${v*luz*(.4+.6*r())}"/>`;x+=w+r()*3}}
 s+=`<rect y="${suelo}" width="320" height="${H-suelo}" fill="url(#${u}a)"/><path d="M0 ${suelo}H320" stroke="${M}" stroke-width="1" opacity=".55"/>`;return s}
const tubo=(u,d,w,o=1)=>`<g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"><g filter="url(#${u}g)" stroke-width="${w*2.6}" opacity=".75">${d}</g><g filter="url(#${u}h)" stroke-width="${w*1.5}" opacity=".9">${d}</g><g stroke-width="${w}">${d}</g><g stroke-width="${w*.36}" opacity=".85">${d.replace(/ stroke="[^"]*"/g,'').replace(/<(path|circle)/g,'<$1 stroke="#f2feff"')}</g></g>`;
exports.escena=i=>{const [id,nom,sub]=menus[i],u='n'+i;
 let s=ciudad(u,140,104)+`<rect width="320" height="10" fill="${BG}" opacity=".55"/>`;
 const d=`<g stroke="${C}">${ic[id]}</g>`;
 s+=`<g transform="translate(208 14) scale(.84)">${tubo(u,d,5.4)}</g>`;
 s+=`<g transform="translate(208 194) scale(.84 -.84)" opacity=".2" filter="url(#${u}h)" fill="none" stroke-width="6">${d}</g>`;
 const z=nom.length>9?42:47;
 s+=`<g font-family="T" font-size="${z}"><text x="16" y="54" fill="${M}" filter="url(#${u}g)" opacity=".9">${nom}</text><text x="12.2" y="54" fill="${C}" opacity=".9">${nom}</text><text x="15.8" y="54" fill="${M}" opacity=".95">${nom}</text><text x="14" y="54" fill="#fff">${nom}</text></g>
 <text x="15" y="75" font-family="C" font-size="13.5" fill="#d5f8ff" stroke="${BG}" stroke-width="3.4" stroke-opacity=".75" paint-order="stroke">${sub}</text>`;
 let g='';for(let j=0;j<17;j++){const x=15+j*17.2,a=j===i;if(a)g+=`<path d="M${x} 129h18l-4 7h-18z" fill="${M}" filter="url(#${u}h)"/>`;g+=`<path d="M${x+(a?0:1)} ${a?127:130}h${a?17:13}l-${a?5:3} ${a?9:5}h-${a?17:13}z" fill="${a?M:C}" opacity="${a?1:j<i?.8:.28}"/>`}
 return s+g};
exports.boot=f=>{const u='m'+f,p=[0,0,0,.7,.1,.0,.9,.25,.8,1][f]??1,q=f<14?0:[.8,.1,.6,0,1][f-14]??1,k=Math.min(1,(f+1)/6);
 let s=ciudad(u,170,128,k);
 const d=`<path d="${tiburon}" stroke="${C}"/><path d="${agallas}" stroke="${C}"/><circle cx="58" cy="80" r="4" stroke="${M}"/>`;
 s+=`<g transform="translate(15 -22)"><path d="${tiburon}" fill="${BG}" opacity=".72"/><g fill="none" stroke="#27405a" stroke-width="2.6" stroke-linejoin="round"><path d="${tiburon}"/><path d="${agallas}"/></g>${p?tubo(u,d,3,p):''}</g>`;
 if(p)s+=`<ellipse cx="160" cy="142" rx="110" ry="6" fill="${C}" opacity="${.3*p}" filter="url(#${u}g)"/>`;
 const t=(c,x,o,e='')=>`<text x="${160+x}" y="160" text-anchor="middle" font-family="T" font-size="48" letter-spacing="6" fill="${c}" opacity="${o}" ${e}>BRUCE</text>`;
 return s+(q?t(M,2,q,`filter="url(#${u}g)"`)+t(C,1,q)+t(M,5,q)+t('#ffffff',3,q):'')};
