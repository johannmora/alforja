// Capturas de docs/img con datos inventados. Uso: node web/capturas.mjs [carpeta], o node web/capturas.mjs docs/img/en en para las del README en inglés
import{fileURLToPath}from'node:url';import fs from'node:fs';import{servidor}from'./servidor_sync.mjs';import{navegador,espera,SIEMBRA,CAMARA}from'./navegador.mjs';
const OUT=process.argv[2]||fileURLToPath(new URL('../docs/img/',import.meta.url)),U='http://capturas.localhost:8794/index.html?dev',{s,env}=await servidor(8794),ING=process.argv[3]==='en',N=await navegador(ING?'en-US':'es-CL'),X=x=>ING?{Macros:'Macros',Ejercicio:'Exercise',Mes:'Month',Semana:'Week',Compras:'Shopping',Lechuga:'Lettuce',Merluza:'Hake','Porotos verdes':'Green beans'}[x]:x,LISTA=ING?/To save/:/Para guardar/,LISTO=ING?/added/:/agregado/;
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
try{const a=await N.abre(U),foto=async n=>{await a.ev(`document.activeElement?.blur?.();document.querySelector('#toast').hidden=true`);await espera(150);await a.foto(`${OUT}/${n}.png`)};await a.ev(SIEMBRA);
await a.ev(`const d=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),t=d.transaction(['set','days','casa','menu','foods'],'readwrite'),hoy=new Date();const S=s=>t.objectStore(s);S('casa').clear();S('foods').clear();const g=S('set').get('main');g.onsuccess=()=>S('set').put({...g.result,par:{n:'Ana',k:1500,p:90}});const k=[hoy.getFullYear(),String(hoy.getMonth()+1).padStart(2,'0'),String(hoy.getDate()).padStart(2,'0')].join('-'),q=S('days').get(k);q.onsuccess=()=>S('days').put({...q.result,items:q.result.items.filter(x=>x.m==='col')});await new Promise(r=>t.oncomplete=r);d.close()`);
await a.ir(U);await a.toca('[data-a=ya][data-m=des]');await espera(300);await a.toca('[data-a=ya][data-m=alm]');await espera(300);await foto('today');await a.toca('#app [data-v=meal][data-m=cen]');await a.toca('[data-a=quecomo]');await foto('ideas');
await a.ir(U);await a.toca('#cap [data-a=anadir]');await a.toca('#hoja [data-a=deli]');await foto('delivery');await a.toca('[data-a=ped][data-t=sushi]');for(const v of['Panko','Panko','Sésamo','Salmón'])await a.toca(`[data-a=rolmas][data-v="${v}"]`);await foto('delivery-sushi');
await a.ir(U);await a.toca('#cap [data-a=anadir]');await a.toca('#hoja [data-a=deli]');await a.toca('[data-a=ped][data-t=soda]');await foto('soda');await a.toca('[data-a=sotipo][data-v=Chorrillana]');await foto('soda-chorrillana');
await a.ir(U);await a.ev(`const L=await import('./lib.js'),d=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),t=d.transaction('days','readwrite'),s=t.objectStore('days'),hoy=L.today();[['Caminar rápido',45,190],['Trotar',30,280],['Bicicleta',40,300],['Caminar rápido',60,254]].forEach(([n,min,k],i)=>{const g=s.get(L.add(hoy,-[1,2,4,5][i]));g.onsuccess=()=>{const v=g.result;if(v)s.put({...v,ex:[{id:'e'+i,n,min,k}]})}});await new Promise(r=>t.oncomplete=r);d.close()`);await a.ir(U);await a.toca('#nav [data-v=progreso]');await foto('weight');await a.toca('[data-a=gv]',X('Macros'));await foto('protein');await a.toca('[data-a=gv]',X('Ejercicio'));await foto('exercise');
await a.toca('#nav [data-v=semana]');await foto('week');await a.toca('[data-a=sv]');await foto('by-meal');await a.toca('[data-a=sv]',X('Mes'));await foto('month');await a.toca('[data-a=sv]',X('Semana'));
// La foto de una boleta necesita una invitación creada
await a.toca('[data-v=pareja]');await a.toca('[data-a=crear]');for(let i=0;i<30&&!await a.ev(`return!!document.querySelector('[data-a=invitar]')`);i++)await espera(100);
await a.ir(U);await a.toca('#nav [data-v=alimentos]');await a.toca('#app [data-a=boleta]');const b64=fs.readFileSync(fileURLToPath(new URL('../docs/img/receipt-photo.png',import.meta.url))).toString('base64');
await a.ev(`const b=new Blob([Uint8Array.from(atob('${b64}'),c=>c.charCodeAt(0))],{type:'image/png'}),i=document.querySelector('[data-i=bol]'),d=new DataTransfer;d.items.add(new File([b],'b.png',{type:'image/png'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))`);
for(let i=0;i<60&&!lee;i++)await espera(100);await foto('receipt-reading');lee();for(let i=0;i<60&&!LISTA.test(await a.texto());i++)await espera(100);for(let i=0;i<60&&/780290/.test(await a.texto());i++)await espera(100);await foto('receipt-result');for(let i=0;i<30&&LISTA.test(await a.texto());i++){await a.ev(`document.querySelector('[data-a=carok]')?.click()`);await espera(300)}await foto('home');
await a.toca('[data-a=cs]',X('Compras'));for(const x of['Lechuga','Merluza','Porotos verdes'])await a.toca('[data-a=lx]',X(x)).catch(()=>{});await foto('shopping');
await a.toca('#nav [data-v=semana]');await a.ev(`document.querySelectorAll('[data-a=wd]')[3]?.click()`);await a.toca('[data-a=sv]').catch(()=>{});if(!await a.ev(`return!!document.querySelector('[data-a=wd]')`))await a.toca('[data-a=sv]');await a.ev(`document.querySelectorAll('[data-a=wd]')[3].click()`);await espera(150);await a.toca('#app [data-v=plato][data-m=alm]');await foto('dish');
await a.ir(U);await a.ev(`navigator.mediaDevices.getUserMedia=${CAMARA}`);await a.toca('#nav [data-v=alimentos]');await a.toca('#cap [data-a=cargar]:nth-child(2)');for(let i=0;i<80&&!LISTO.test(await a.texto());i++)await espera(100);await foto('scanner');console.log((await a.texto()).slice(0,160),a.err)
// Instalación en cada teléfono, invitación y conexión. El README en inglés no las usa
if(!ING){const inst=async(n,userAgent,js='')=>{const b=await N.abre(U.replace('capturas',n));await b.c('Emulation.setUserAgentOverride',{userAgent});await b.ir(U.replace('capturas',n));if(js)await b.ev(js);await espera(300);await b.foto(`${OUT}/install-${n}.png`)};
await inst('iphone','Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1');await inst('android','Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',`dispatchEvent(new Event('beforeinstallprompt'))`);
const b=await N.abre(U.replace('capturas','invita'));await b.ev(SIEMBRA);await b.ir(U.replace('capturas','invita'));await b.ev(`const d=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),t=d.transaction('set','readwrite'),S=t.objectStore('set'),g=S.get('main');g.onsuccess=()=>{const{par,...x}=g.result;S.put(x)};await new Promise(r=>t.oncomplete=r);d.close()`);await b.ir(U.replace('capturas','invita'));await b.toca('#nav [data-v=semana]');await b.ev(`document.querySelector('#app [data-v=pareja]').scrollIntoView({block:'center'})`);await espera(400);await b.foto(`${OUT}/add-person.png`);await b.toca('#app [data-v=pareja]');await b.toca('[data-a=crear]');for(let i=0;i<50&&!await b.ev(`return!!document.querySelector('[data-a=invitar]')`);i++)await espera(100);await espera(400);await b.foto(`${OUT}/invite.png`);
const c=await N.abre(U.replace('capturas','recibe'));await c.ev(SIEMBRA);await c.ir(U.replace('capturas','recibe'));await c.toca('#nav [data-v=semana]');await c.toca('#app [data-v=pareja]');await c.toca('[data-a=recibe]');await c.pone('rx','Conectemos Alforja. Abre este enlace, o copia el mensaje y pégalo en Plan, Agregar persona:\nhttps://mi-proyecto.pages.dev/#r=P2.EjemploDeInvitacion123');await espera(400);await c.ev(`document.activeElement?.blur?.()`);await c.foto(`${OUT}/join.png`)}
}finally{s.close();env.DB.cierra();await N.cierra()}
