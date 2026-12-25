// Dibuja un tema a 4x con Chrome. Uso: node render.js <tema.js> <salida> [chrome]
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const T=require(path.resolve(process.argv[2])),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
const chrome=process.argv[4]||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const dirs=[path.join(__dirname,'fuentes'),'C:/Windows/Fonts'];
const ff=Object.entries(T.fuentes).map(([n,[a]])=>{const d=dirs.find(d=>fs.existsSync(path.join(d,a)));if(!d)throw Error('falta la fuente '+a);return `@font-face{font-family:${n};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(d,a)).toString('base64')})}`}).join('');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tema-'));
function hoja(n,h,svg,f){const c=5,r=Math.ceil(n/c);let s='';for(let i=0;i<n;i++)s+=`<svg style="position:absolute;left:${i%c*320}px;top:${Math.floor(i/c)*h}px" width="320" height="${h}" viewBox="0 0 320 ${h}">${svg(i)}</svg>`;
 const p=path.join(tmp,f+'.html');fs.writeFileSync(p,`<!doctype html><meta charset="utf-8"><style>${ff}body{margin:0;background:#000}</style>${s}`);
 execFileSync(chrome,['--headless=new','--disable-gpu','--hide-scrollbars','--user-data-dir='+path.join(tmp,'perfil-'+f),'--force-device-scale-factor=4',`--window-size=1600,${r*h}`,'--virtual-time-budget=4000','--screenshot='+path.join(out,f+'.png'),'file:///'+p.replace(/\\/g,'/')],{stdio:'ignore',timeout:120000})}
hoja(17,140,T.escena,'menus');hoja(30,170,T.boot,'boot');
fs.writeFileSync(path.join(out,'tema.json'),JSON.stringify({nombre:T.nombre,reserva:T.reserva,...T.colores}));
try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch(e){}
