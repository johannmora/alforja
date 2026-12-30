// Capturas de docs/img con datos inventados. Uso: node web/capturas.mjs [carpeta]
import{fileURLToPath}from'node:url';import fs from'node:fs';import{servidor}from'./servidor_sync.mjs';import{navegador,espera,SIEMBRA}from'./navegador.mjs';
const OUT=process.argv[2]||fileURLToPath(new URL('../docs/img/',import.meta.url)),U='http://capturas.localhost:8794/index.html?dev',{s,env}=await servidor(8794),N=await navegador();
const BOLETA=`SUPERMERCADO EJEMPLO S.A.
RUT 11.111.111-1
BOLETA ELECTRONICA N 0123456
28/12/2026 12:30 CAJA 07
7802900000011
LCH DESC EJEMPLO 1L 2.180
2 X 1.090
0,845 KG X 1.990
PLATANO KG 1.682
7802900000028
ARROZ G1 EJEMPLO 1KG 1.590
HUEVO GDE COLOR X12 3.490
PECHUGA POLLO DESH 700G 5.290
DESCUENTO OFERTA -500
DETERGENTE EJEMPLO 3L 9.990
PALTA HASS MALLA 1KG 4.990
YOG GRIEGO NAT 110G 1.470
3 X 490
TOTAL 30.182
EFECTIVO 31.000`;let lee;env.AI={run:()=>new Promise(r=>lee=()=>r({response:BOLETA}))};
// Paquete de arroz con su código de barras, en lugar de la cámara
const CAMARA=`navigator.mediaDevices.getUserMedia=async()=>{const c=document.createElement('canvas');c.width=1280;c.height=960;const x=c.getContext('2d'),L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'],d='7802900000028',inv=s=>s.replace(/./g,b=>1-b),R=n=>inv(L[n]),G=n=>[...R(n)].reverse().join('');let b='101';for(let i=1;i<7;i++)b+=P[d[0]][i-1]==='L'?L[d[i]]:G(d[i]);b+='01010';for(let i=7;i<13;i++)b+=R(d[i]);b+='101';
const p=()=>{x.fillStyle='#8f8c86';x.fillRect(0,0,1280,960);x.fillStyle='#e6e1d3';x.fillRect(220,0,840,960);x.fillStyle='#5b4a33';x.textAlign='center';x.font='bold 120px sans-serif';x.fillText('ARROZ',640,190);x.font='48px sans-serif';x.fillText('Grado 1, 1 kg',640,270);x.fillStyle='#fff';x.fillRect(360,330,560,330);x.fillStyle='#111';[...b].forEach((v,i)=>v==='1'&&x.fillRect(403+i*5,360,5,230));x.font='40px sans-serif';x.fillText(d,640,640)};p();setInterval(p,60);return c.captureStream(20)}`;
try{const a=await N.abre(U),foto=async n=>{await a.ev(`document.activeElement?.blur?.();document.querySelector('#toast').hidden=true`);await espera(150);await a.foto(`${OUT}/${n}.png`)};await a.ev(SIEMBRA);
await a.ev(`const d=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),t=d.transaction(['set','days','casa','menu','foods'],'readwrite'),hoy=new Date();const S=s=>t.objectStore(s);S('casa').clear();S('foods').clear();const g=S('set').get('main');g.onsuccess=()=>S('set').put({...g.result,par:{n:'Ana',k:1500,p:90}});const k=[hoy.getFullYear(),String(hoy.getMonth()+1).padStart(2,'0'),String(hoy.getDate()).padStart(2,'0')].join('-'),q=S('days').get(k);q.onsuccess=()=>S('days').put({...q.result,items:q.result.items.filter(x=>x.m==='col')});await new Promise(r=>t.oncomplete=r);d.close()`);
await a.ir(U);await a.toca('[data-a=ya][data-m=des]');await espera(300);await a.toca('[data-a=ya][data-m=alm]');await espera(300);await foto('today');await a.toca('#app [data-v=meal][data-m=cen]');await a.toca('[data-a=quecomo]');await foto('ideas');
await a.ir(U);await a.ev(`const L=await import('./lib.js'),d=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),t=d.transaction('days','readwrite'),s=t.objectStore('days'),hoy=L.today();[['Caminar rápido',45,190],['Trotar',30,280],['Bicicleta',40,300],['Caminar rápido',60,254]].forEach(([n,min,k],i)=>{const g=s.get(L.add(hoy,-[1,2,4,5][i]));g.onsuccess=()=>{const v=g.result;if(v)s.put({...v,ex:[{id:'e'+i,n,min,k}]})}});await new Promise(r=>t.oncomplete=r);d.close()`);await a.ir(U);await a.toca('#nav [data-v=progreso]');await foto('weight');await a.toca('[data-a=gv]','Macros');await foto('protein');await a.toca('[data-a=gv]','Ejercicio');await foto('exercise');
await a.toca('#nav [data-v=semana]');await foto('week');await a.toca('[data-a=sv]');await foto('by-meal');await a.toca('[data-a=sv]','Mes');await foto('month');await a.toca('[data-a=sv]','Semana');
// La foto de una boleta necesita una invitación creada
await a.toca('[data-v=pareja]');await a.toca('[data-a=crear]');for(let i=0;i<30&&!await a.ev(`return!!document.querySelector('[data-a=invitar]')`);i++)await espera(100);
await a.ir(U);await a.toca('#nav [data-v=alimentos]');await a.toca('#app [data-a=boleta]');const b64=fs.readFileSync(fileURLToPath(new URL('../docs/img/receipt-photo.png',import.meta.url))).toString('base64');
await a.ev(`const b=new Blob([Uint8Array.from(atob('${b64}'),c=>c.charCodeAt(0))],{type:'image/png'}),i=document.querySelector('[data-i=bol]'),d=new DataTransfer;d.items.add(new File([b],'b.png',{type:'image/png'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))`);
for(let i=0;i<60&&!lee;i++)await espera(100);await foto('receipt-reading');lee();for(let i=0;i<60&&!/Para guardar/.test(await a.texto());i++)await espera(100);for(let i=0;i<60&&/780290/.test(await a.texto());i++)await espera(100);await foto('receipt-result');for(let i=0;i<30&&/Para guardar/.test(await a.texto());i++){await a.ev(`document.querySelector('[data-a=carok]')?.click()`);await espera(300)}await foto('home');
await a.toca('[data-a=cs]','Compras');for(const x of['Lechuga','Merluza','Porotos verdes'])await a.toca('[data-a=lx]',x).catch(()=>{});await foto('shopping');
await a.toca('#nav [data-v=semana]');await a.ev(`document.querySelectorAll('[data-a=wd]')[3]?.click()`);await a.toca('[data-a=sv]').catch(()=>{});if(!await a.ev(`return!!document.querySelector('[data-a=wd]')`))await a.toca('[data-a=sv]');await a.ev(`document.querySelectorAll('[data-a=wd]')[3].click()`);await espera(150);await a.toca('#app [data-v=plato][data-m=alm]');await foto('dish');
await a.ir(U);await a.ev(CAMARA);await a.toca('#nav [data-v=alimentos]');await a.toca('#cap [data-a=cargar]:nth-child(2)');for(let i=0;i<80&&!/agregado/.test(await a.texto());i++)await espera(100);await foto('scanner');console.log((await a.texto()).slice(0,160),a.err)
}finally{s.close();env.DB.cierra();await N.cierra()}
