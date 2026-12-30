// Pruebas de la app en un navegador real. Uso: node test_pantallas.mjs [carpeta para guardar capturas]. PRUEBA=flujos corre solo esa
import assert from'node:assert';import fs from'node:fs';import http from'node:http';import{servidor}from'./servidor_sync.mjs';import{navegador,espera,SIEMBRA}from'./navegador.mjs';import{PASOS,REVISA,sigue}from'./recorrido.mjs';
// Cada prueba usa su propia dirección, con datos separados, y corren a la vez
const PT=+process.env.PUERTO||8797,url=h=>`http://${h}.localhost:${PT}/index.html?dev`,{s,env}=await servidor(PT),N=await navegador(),CAP=process.argv[2];if(CAP)fs.mkdirSync(CAP,{recursive:true});
const HOY="(await import('./lib.js')).today()",ventana2=`await new Promise(r=>{const f=document.createElement('iframe');f.id='w2';f.src='/index.html?dev';f.onload=()=>setTimeout(r,900);document.body.append(f)})`;
const hasta=async(f,m)=>{for(let i=0;i<60;i++){const v=await f();if(v)return v;await espera(100)}assert.fail(m)};
const nueva=async(h,o)=>{const a=await N.abre(url(h),o);await a.ev(SIEMBRA);await a.ir(url(h));return a};
const P={
async datos(){const U=url('datos'),a=await N.abre(U);await a.ev(SIEMBRA);await a.ir(U);const hoy=await a.ev(`return ${HOY}`),dia=()=>a.db('days',hoy),de=async m=>(await dia()).items.filter(x=>x.m===m&&x.ok).length;
// Dos ventanas: lo que registra una lo ve la otra, y ninguna borra lo de la otra
await a.ev(ventana2);await a.toca('[data-a=ya][data-m=onc]');await espera(500);
assert.equal(await a.ev(`return document.querySelector('#w2').contentDocument.querySelector('[data-a=noya][data-m=onc]')?1:0`),1,'la otra ventana se entera');
// Sin el aviso entre ventanas también se conservan los dos cambios
await a.ev(`const f=document.querySelector('#w2').contentWindow;f.addEventListener('storage',e=>e.stopImmediatePropagation(),true);window.addEventListener('storage',e=>e.stopImmediatePropagation(),true)`);
await a.ev(`document.querySelector('#w2').contentDocument.querySelector('[data-a=ya][data-m=cen]').click()`);await espera(400);assert(await de('onc')&&await de('cen'),'once y cena registradas');
// Deshacer quita solo lo suyo
await a.ev(`document.querySelector('#w2').contentDocument.querySelector('#toast button').click()`);await espera(400);assert(await de('onc'));assert.equal(await de('cen'),0,'deshacer quita solo la cena');
await a.ev(`document.querySelector('#w2').remove()`);await a.ir(U);
// Si no se puede guardar, la pantalla vuelve a lo que hay guardado
const antes=await a.texto();await a.ev(`window.pu=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){throw new DOMException('x','QuotaExceededError')}`);await a.toca('[data-a=ya][data-m=cen]');await espera(300);await a.ev(`IDBObjectStore.prototype.put=window.pu`);
assert.match(await a.aviso(),/No se pudo guardar|No queda espacio/);await a.toca('#nav [data-v=progreso]');await a.toca('#nav [data-v=hoy]');assert.equal(await a.texto(),antes,'la memoria vuelve atrás');a.err.length=0;
// Base cortada por el teléfono: se abre otra vez sola
await a.ev(`const o=IDBDatabase.prototype.transaction;let n=0;IDBDatabase.prototype.transaction=function(...x){if(!n++){this.close()}return o.apply(this,x)}`);await a.toca('[data-a=ya][data-m=cen]');await espera(300);assert(await de('cen'),'guarda después de reabrir');
// Dos toques casi simultáneos registran una vez
{const n=(await dia()).items.length;await a.toca('[data-a=noya][data-m=cen]');await espera(200);await a.ev(`const e=document.querySelector('[data-a=ya][data-m=cen]');e.click();e.click()`);await espera(400);assert.equal((await dia()).items.length,n,'un solo registro')}
assert.deepEqual(a.err,[])},

async flujos(){const U=url('flujos'),a=await nueva('flujos'),hoy=await a.ev(`return ${HOY}`),dia=()=>a.db('days',hoy),hay=q=>a.ev(`return!!document.querySelector(${JSON.stringify(q)})`),foco=()=>a.ev(`const e=document.activeElement;return e?.dataset?.fo||e?.dataset?.a||e?.dataset?.i||e?.id||''`);
// La pestaña Hoy vuelve a hoy desde cualquier día
await a.toca('.cab [data-a=dia][data-n="-1"]');await a.toca('.cab [data-a=dia][data-n="-1"]');assert(await hay('[data-a=hoy]'));await a.toca('#nav [data-v=semana]');await a.toca('#nav [data-v=hoy]');assert.match(await a.texto(),/^Hoy/);
// El foco queda en el mismo control después de registrar y al volver de una pantalla
await a.toca('[data-a=ya][data-m=onc]');assert.equal(await foco(),'ok-onc');await a.toca('#toast button');await a.toca('#app [data-v=meal][data-m=onc]');assert.match(await a.ev(`return document.querySelector('#pie').textContent`),/Ya lo comí/);await a.toca('#hoja [data-a=back]');await hasta(async()=>await foco()==='ir','vuelve al control');
// Registrar desde la comida vuelve a Hoy
await a.toca('#app [data-v=meal][data-m=onc]');await a.toca('#pie [data-a=ya]');await hasta(()=>hay('[data-a=noya][data-m=onc]'),'la once queda registrada');
// Agua, con deshacer
const w=(await dia()).w;await a.toca('.tri3 [data-a=ml]');assert.equal((await dia()).w,w+200);await a.toca('#toast button');await hasta(async()=>(await dia()).w===w,'deshace el agua');
// Los macros alternan entre gramos y porcentaje
await a.toca('[data-a=pct]');assert.match(await a.texto(),/%/);await a.toca('[data-a=pct]');
// Agregar con un toque suma la porción que se muestra
const n=(await dia()).items.length;await a.toca('#cap [data-a=anadir]');const fila=await a.ev(`return document.querySelector('#res .fi').innerText`);await a.toca('#res [data-a=add1]');await hasta(async()=>(await dia()).items.length===n+1,'agrega');const it=(await dia()).items.at(-1);assert(fila.includes(it.n)&&fila.includes(String(Math.round(it.k))),'kcal de la porción: '+fila);await a.toca('#toast button');await hasta(async()=>(await dia()).items.length===n,'deshace');
// La hoja de cantidad: número enfocado, más y menos, porciones y cierre con el gesto de volver
await a.toca('#res [data-a=pick]','Yogur');assert.equal(await foco(),'q');await a.toca('#hoja [data-a=qm1][data-n="1"]');assert.equal(await a.ev(`return document.querySelector('#hoja [data-i=q]').value`),'1,5');await a.toca('#hoja [data-a=uni][data-v="-1"]');assert.equal(await a.ev(`return document.querySelector('#hoja [data-i=q]').value`),'188');
await a.ev(`history.back()`);await hasta(()=>hay('#hoja [data-i=addq]'),'sigue en Agregar');
await a.toca('#res [data-a=pick]','Yogur');await a.pone('q','2');await a.toca('#hoja [data-a=qok]');await hasta(async()=>(await dia()).items.length===n+1,'agrega desde la hoja');assert.equal((await dia()).items.at(-1).g,250);
// Buscar no pierde lo escrito
await a.ir(U);await a.toca('#cap [data-a=anadir]');await a.pone('addq','marraq');assert.match(await a.texto(),/Marraqueta/);
// La hoja se cierra arrastrándola hacia abajo, tocando fuera y con Escape
const mouse=(type,x,y)=>a.c('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1}),abierta=()=>hay('body.conhoja');for(const f of[async()=>{const y=await a.ev(`return document.querySelector('#hoja').getBoundingClientRect().top+10`);await mouse('mousePressed',195,y);await mouse('mouseMoved',195,y+90);await mouse('mouseMoved',195,y+240);await mouse('mouseReleased',195,y+240)},()=>a.ev(`document.querySelector('#velo').click()`),()=>a.ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`)]){if(!await abierta())await a.toca('#app [data-v=meal]');await f();await hasta(async()=>!await abierta(),'cierra la hoja');await espera(200)}
// Peso en un toque desde Progreso, con deshacer
await a.ir(U);await a.toca('#nav [data-v=progreso]');await a.toca('#cap button');await a.ev(`const g=document.querySelector('.reg');g.dataset.u=1;g.scrollLeft+=36;await new Promise(r=>setTimeout(r,300))`);const kg0=(await a.db('weights',hoy)).kg;assert.equal(await a.ev(`return document.querySelector('[data-i=kg]').value`),String(Math.round(kg0*10+3)/10).replace('.',','),'la regla cambia el peso');await a.pone('kg','78,4');await a.toca('#hoja [data-a=kok]');await hasta(async()=>(await a.db('weights',hoy)).kg===78.4,'guarda el peso');await a.toca('#toast button');await hasta(async()=>(await a.db('weights',hoy)).kg!==78.4,'deshace el peso');
// Gráfico: cada día muestra su total, y la barra tocada se describe abajo
await a.toca('[data-a=gv]','Kcal');assert.equal(...await a.ev(`return[document.querySelectorAll('.vl').length,document.querySelectorAll('[data-a=barra]').length]`),'un total por barra');const dice=()=>a.ev(`return document.querySelector('#sc+small').textContent`),v0=await dice();await a.ev(`document.querySelectorAll('[data-a=barra]')[document.querySelectorAll('[data-a=barra]').length-3].dispatchEvent(new MouseEvent('click',{bubbles:true}))`);assert.notEqual(await dice(),v0);
// Ejercicio de la semana: suma, total del día y registro nuevo
await a.toca('[data-a=gv]','Ejercicio');assert.match(await a.texto(),/170 ?kcal quemadas en 7 días/);await a.toca('#cap button');await a.toca('#res .row','Trotar');await a.toca('#pie [data-a=exok]');await hasta(async()=>/2 sesiones/.test(await a.texto()),'suma la sesión');assert.equal(await a.ev(`return[...document.querySelectorAll('.vl')].at(-1).textContent`),await a.ev(`return document.querySelector('.res b').textContent`));
// Compras: marcar tacha en el lugar, suma al avance y pasa a Casa
await a.toca('#nav [data-v=alimentos]');await a.toca('[data-a=cs]','Compras');const casa=(await a.db('casa')).filter(x=>x.q>0).length;await a.toca('[data-a=lx]','Merluza');assert.match(await a.texto(),/1 de \d+/);assert.equal(await a.ev(`return document.querySelector('[data-a=lx][aria-checked=true] b').textContent`),'Merluza');await a.toca('[data-a=pasar]');await a.toca('#hoja button','Guardar en Casa');await hasta(async()=>(await a.db('casa')).filter(x=>x.q>0).length>casa,'pasa a Casa');
await a.toca('[data-a=cs]','Compras');await a.toca('#cap button');await a.pone('lq','Servilletas');await a.toca('#hoja [data-a=ladd]');await hasta(async()=>/Servilletas/.test(await a.texto()),'agrega a Compras');
// Cambiar la meta no cambia la meta de los días anteriores
await a.ir(U);await a.toca('.cab [data-a=dia][data-n="-1"]');assert.match(await a.texto(),/2\.100 meta/);await a.toca('.avb');await a.toca('[data-v=metas]');await a.pone('g.k','1800');await a.toca('[data-a=mok]');await a.ir(U);assert.match(await a.texto(),/1\.800 meta/);await a.toca('.cab [data-a=dia][data-n="-1"]');assert.match(await a.texto(),/2\.100 meta/);
// Fotos: se guardan, se cargan al mostrarse y se comparan
await a.ir(U);await a.toca('#nav [data-v=progreso]');for(const c of['#a33','#3a3']){await a.ev(`const k=document.createElement('canvas');k.width=600;k.height=800;const x=k.getContext('2d');x.fillStyle='${c}';x.fillRect(0,0,600,800);const b=await new Promise(r=>k.toBlob(r,'image/jpeg')),i=document.querySelector('[data-i=foto]'),d=new DataTransfer;d.items.add(new File([b],'f.jpg',{type:'image/jpeg'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))`);await hasta(async()=>/Foto guardada/.test(await a.aviso()),'guarda la foto');await a.ev(`document.querySelector('#toast').hidden=true`)}
const cargan=n=>hasta(()=>a.ev(`const l=[...document.querySelectorAll('#app .ph img,#hoja .cmp img,#hoja .full')];return l.length>=${n}&&l.every(i=>i.naturalWidth>0)`),'cargan '+n);await cargan(2);await a.toca('[data-v=comparar]');await cargan(2);await a.toca('#hoja [data-a=back]');await a.toca('#app [data-v=foto]');await cargan(1);
// Medianoche: la app pasa sola al día nuevo
await a.ir(U);await a.ev(`const D=Date,m=864e5;window.Date=class extends D{constructor(...x){x.length?super(...x):super(D.now()+m)}static now(){return D.now()+m}};document.dispatchEvent(new Event('visibilitychange'))`);await espera(300);assert.equal((await a.ev(`return document.querySelector('.cab small').textContent`)),await a.ev(`return new Date().toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'}).replace(',','')`));
assert.deepEqual(a.err,[])},

// Quitar lo planificado que no se comió, comer otra cosa y planificar una idea en otro día
async menu(){const U=url('menu'),a=await nueva('menu'),hoy=await a.ev(`return ${HOY}`),men=()=>a.db('menu',hoy),dia=()=>a.db('days',hoy),abre=m=>a.toca(`#app [data-v=meal][data-m=${m}]`),pide=async t=>{await a.toca('#hoja [data-a=quitacom]');await a.toca('dialog.pr .del',t)};
const m0=await men(),n0=(await dia()).items.length;await abre('onc');await pide('Solo para mí');await hasta(async()=>(await men()).yo.m.onc===null,'sale solo de mi menú');assert((await men()).m.onc,'sigue en el menú de la otra persona');assert(!/Té con pan/.test(await a.texto()));await a.toca('#toast button');await hasta(async()=>!('onc'in(await men()).yo.m),'deshace');
await abre('onc');await pide('Para los dos');await hasta(async()=>!(await men()).m.onc,'sale del menú de los dos');await a.toca('#toast button');await hasta(async()=>(await men()).m.onc?.pl===m0.m.onc.pl,'deshace para los dos');
// Lo registrado también se puede quitar
await abre('alm');await pide('Solo para mí');await hasta(async()=>!(await dia()).items.some(x=>x.m==='alm'),'quita el almuerzo registrado');await a.toca('#toast button');await hasta(async()=>(await dia()).items.length===n0,'vuelve el almuerzo');
// Comí otra cosa: el plato sale del menú recién al agregar algo
await abre('onc');await a.toca('#hoja [data-a=otracosa]');assert((await men()).m.onc&&!('onc'in(await men()).yo.m),'todavía no cambia');await a.toca('#res [data-a=add1]');await hasta(async()=>(await men()).yo.m.onc===null&&(await dia()).items.length===n0+1,'reemplaza');await a.toca('#toast button');await hasta(async()=>!('onc'in(await men()).yo.m)&&(await dia()).items.length===n0,'deshace las dos cosas');
// ¿Qué como? desde Semana, para otro día y otra comida
await a.ir(U);await a.toca('#nav [data-v=semana]');await a.toca('#app [data-a=sem][data-n="7"]');const k=await a.ev(`return document.querySelector('.dias [aria-pressed=true]').dataset.k`);await a.toca('#app [data-a=quecomo]');await a.toca('#hoja [data-a=idm][data-v=cen]');await a.toca('#hoja [data-a=idg][data-v="1"]');const pl=await a.ev(`return document.querySelector('#res [data-v=plato][data-pl]').dataset.pl`);await a.toca('#res [data-v=plato][data-pl]');await a.toca('#pie [data-a=dejar]');await hasta(async()=>(await a.db('menu',k)).m.cen?.pl===pl,'queda en el menú de ese día');await hasta(()=>a.ev(`return!document.body.classList.contains('conhoja')`),'vuelve a Semana');
// Leer boleta está a la vista en Casa y en Compras
await a.toca('#nav [data-v=alimentos]');for(const t of['En casa','Compras']){await a.toca('[data-a=cs]',t);await a.toca('#app [data-a=boleta]');assert.equal(await a.ev(`return document.querySelectorAll('#hoja .opc>*').length`),2);assert.equal(await a.ev(`return document.querySelectorAll('#hoja input[type=file]').length`),1);await a.toca('#hoja [data-a=back]');await hasta(()=>a.ev(`return!document.body.classList.contains('conhoja')`),'cierra')}
assert.deepEqual(a.err,[])},

// Versión nueva: avisa, se activa al aceptar y la app abre sin internet
async version(){const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'},A=new URL('../app/',import.meta.url);let v='uno';const s=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=new URL('.'+(u==='/'?'/index.html':u),A);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}const b=fs.readFileSync(f);r.writeHead(200,{'content-type':T[u.slice(u.lastIndexOf('.'))]||(u==='/'?'text/html':'application/octet-stream')});r.end(u==='/sw.js'?b.toString().replace('alforja-dev','alforja-'+v):b)});await new Promise(k=>s.listen(0,'127.0.0.1',k));
const U=`http://127.0.0.1:${s.address().port}/`,a=await N.abre(U),caj=async()=>(await a.ev('return caches.keys()')).join();await hasta(()=>a.ev('return!!navigator.serviceWorker.controller'),'queda guardada');assert.equal(await caj(),'alforja-uno');await a.ir(U);v='dos';await a.ev('await(await navigator.serviceWorker.getRegistration()).update()');await hasta(async()=>/versión nueva/.test(await a.aviso()),'avisa');
await a.toca('#toast button','Actualizar');await hasta(async()=>await caj().catch(()=>'')==='alforja-dos','se activa');await espera(400);s.close();s.closeAllConnections?.();await a.ir(U);assert.match(await a.texto(),/Alforja/);assert.deepEqual(a.err,[])},

async telefonos(){const inicia=async(h,nom)=>{const a=await N.abre(url(h));await a.pone('o.name',nom);await a.toca('[data-a=obnx]');await a.toca('[data-a=obnx]');await a.toca('[data-a=obop]');await espera(250);await a.toca('[data-a=obop][data-v=man]');await espera(250);await a.pone('o.k','2000');await a.toca('[data-a=obnx]');await a.toca('[data-a=obnx]');await hasta(async()=>/Tu primer día/.test(await a.texto()),'primer uso de '+nom);return a};
const[a,b]=await Promise.all([inicia('uno','Bruno'),inicia('dos','Dana')]);if(CAP)await a.foto(CAP+'/primer-dia.png');
await a.toca('#nav [data-v=semana]');await a.toca('[data-v=pareja]');await a.toca('[data-a=crear]');await hasta(()=>a.ev(`return!!document.querySelector('[data-a=invitar]')`),'crea la invitación');
const inv=await a.ev(`return new Promise(r=>{Object.defineProperty(navigator,'share',{value:async x=>r(x.text||x.url),configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async x=>r(x)},configurable:true});document.querySelector('[data-a=invitar]').click()})`);assert.match(inv,/P2\./);
await b.toca('#nav [data-v=semana]');await b.toca('[data-v=pareja]');await b.toca('[data-a=recibe]');await b.pone('rx',inv);await b.toca('[data-a=unir]');await hasta(async()=>/Conectado con Bruno/.test(await b.aviso()),'se conectan');
const mira=t=>t.ev(`document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,600))`);await mira(a);
// Lo que elige una persona aparece en el otro teléfono
await a.ir(url('uno'));await a.toca('#nav [data-v=semana]');await a.toca('#app [data-v=elegir][data-m=cen]');await a.toca('#res [data-a=elplato]');await espera(600);await hasta(async()=>{await mira(b);return(await b.db('menu')).some(x=>x.m.cen)},'llega el menú');await b.toca('#nav [data-v=semana]');const pl=(await a.db('menu')).find(x=>x.m.cen).m.cen.n;await hasta(async()=>(await b.texto()).includes(pl),'se ve en la semana del otro');
// Restaurar un respaldo termina la conexión en los dos
await a.toca('#nav [data-v=hoy]');const js=JSON.stringify(await a.ev(`return new Promise(r=>{const o=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(r);URL.createObjectURL=o;return'about:blank'};HTMLAnchorElement.prototype.click=()=>{};Object.defineProperty(navigator,'canShare',{value:()=>false,configurable:true});document.querySelector('.avb').click();setTimeout(()=>document.querySelector('[data-a=bk]').click(),300)})`));
await a.ev(`const i=document.querySelector('[data-i=rest]'),d=new DataTransfer;d.items.add(new File([${js}],'r.json',{type:'application/json'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))`);await hasta(()=>a.ev(`return!!document.querySelector('dialog.pr[open] .del')`),'pide confirmar');assert.match(await a.ev(`return document.querySelector('dialog.pr').textContent`),/terminará la conexión con Dana/);await a.ev(`document.querySelector('dialog.pr .del').click()`);
await hasta(async()=>/Respaldo restaurado/.test(await a.aviso()),'restaura');await hasta(async()=>{await mira(b);return!(await b.db('set','sync'))},'el otro teléfono se desconecta');assert((await a.db('menu')).some(x=>x.m.cen),'conserva el menú');
assert.deepEqual([...a.err,...b.err],[])}};
// Todas las pantallas sin textos cortados, desbordes, controles pequeños ni contraste bajo
const VISTAS=[['320',320],['360',360],['390',390],['1280',1280],['doble',390,'200%']];
for(const[h,w,letra]of VISTAS)P['pantallas '+h]=async()=>{const a=await nueva('v'+h,{w}),mal={};for(const[n,p]of Object.entries(PASOS)){await sigue(a,url('v'+h),p);if(letra){await a.ev(`document.documentElement.style.fontSize='${letra}'`);await espera(100)}const m=await a.ev(REVISA);if(m.length)mal[n]=m;if(CAP)await a.foto(`${CAP}/${h}-${n}.png`)}assert.deepEqual(mal,{});assert.deepEqual(a.err,[])};
let falla=0;try{await Promise.all(Object.entries(P).filter(([n])=>n.startsWith(process.env.PRUEBA||'')).map(async([n,f])=>{try{await f();console.log('Correcto',n)}catch(e){falla=1;console.error('FALLA',n,e.message.slice(0,1500))}}))}finally{s.close();env.DB.cierra();await N.cierra()}process.exitCode=falla
