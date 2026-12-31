// Abre la app en Chrome o Edge sin ventana para las pruebas. CHROME indica otra ruta del navegador
import{spawn}from'node:child_process';import fs from'node:fs';import os from'node:os';import path from'node:path';
const RUTAS=[process.env.CHROME,'/usr/bin/google-chrome','/usr/bin/chromium','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
export const espera=ms=>new Promise(r=>setTimeout(r,ms));
// idi: el idioma del teléfono
export const navegador=async(idi='es-CL')=>{const exe=RUTAS.find(x=>x&&fs.existsSync(x));if(!exe)throw Error('No encontré Chrome ni Edge. Indica su ruta en CHROME');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'alforja-')),p=spawn(exe,['--headless=new','--remote-debugging-pipe','--no-first-run','--lang='+idi,'--accept-lang='+idi,'--disable-extensions','--disable-gpu',...(process.env.CI?['--no-sandbox']:[]),'--user-data-dir='+ud,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='';const W=new Map,oye=new Set;p.stdio[4].on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id){const[a,b]=W.get(m.id);W.delete(m.id);m.error?b(Error(JSON.stringify(m.error))):a(m.result)}else oye.forEach(f=>f(m))}});
const manda=(method,params={},sessionId)=>new Promise((a,b)=>{const id=++n;W.set(id,[a,b]);p.stdio[3].write(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})})+'\0')});
const abre=async(url,{w=390,h=844}={})=>{const{targetId}=await manda('Target.createTarget',{url:'about:blank'}),{sessionId:s}=await manda('Target.attachToTarget',{targetId,flatten:true}),c=(m,q)=>manda(m,q,s),err=[];
oye.add(m=>{if(m.sessionId!==s)return;if(m.method==='Runtime.exceptionThrown')err.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')err.push(m.params.args.map(a=>a.description||a.value).join(' '))});
await c('Runtime.enable');await c('Page.enable');await c('Emulation.setFocusEmulationEnabled',{enabled:true});
const T={c,err,mide:(w,h=844)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true}),tema:v=>c('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:v},{name:'prefers-reduced-motion',value:'reduce'}]}),
ev:async x=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value},
ir:async u=>{await c('Page.navigate',{url:u});for(let i=0;i<60;i++){await espera(100);if(await T.ev(`return document.readyState==='complete'&&!!document.querySelector('#app')?.children.length`).catch(()=>0))break}await espera(150)},
toca:async(q,t='')=>{let ok;for(let i=0;i<30&&!ok;i++){if(i)await espera(100);ok=await T.ev(`const e=[...document.querySelectorAll(${JSON.stringify(q)})].find(e=>!e.closest('[inert]')&&e.textContent.includes(${JSON.stringify(t)}));if(!e)return 0;e.focus();e.click();return 1`)}if(!ok)throw Error(`No encontré ${q} ${t} en: ${(await T.texto()).slice(0,300)}`);await espera(170);
// Una pregunta tapa la pantalla hasta que termina de cerrarse
for(let i=0;i<50&&await T.ev(`return!!document.querySelector('dialog[data-x]')`);i++)await espera(60)},
pone:async(i,v)=>{for(let n=0;n<30&&!await T.ev(`return!!document.querySelector('[data-i="${i}"]')`);n++)await espera(100);await T.ev(`const e=document.querySelector('[data-i="${i}"]');e.value=${JSON.stringify(v)};for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))`);await espera(60)},
texto:()=>T.ev(`return document.querySelector(document.body.classList.contains('conhoja')?'#hoja':'#app').innerText.replace(/\\s+/g,' ')`),aviso:()=>T.ev(`const e=document.querySelector('#toast');return e.hidden?'':e.innerText`),
db:(s,k)=>T.ev(`const o=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),q=o.transaction('${s}').objectStore('${s}')${k?`.get('${k}')`:'.getAll()'};return new Promise(r=>q.onsuccess=()=>{o.close();r(q.result)})`),
foto:async f=>fs.writeFileSync(f,Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'))};
await T.mide(w,h);await T.tema('dark');await T.ir(url);return T};
return{abre,cierra:async()=>{try{await manda('Browser.close')}catch{}p.kill();await espera(300);try{fs.rmSync(ud,{recursive:true,maxRetries:9,retryDelay:200,force:true,maxRetries:5,retryDelay:200})}catch{}}}};
// Paquete de arroz con su código de barras, en lugar de la cámara
export const CAMARA=`async()=>{const c=document.createElement('canvas');c.width=1280;c.height=960;const x=c.getContext('2d'),L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'],d='7802900000028',inv=s=>s.replace(/./g,b=>1-b),R=n=>inv(L[n]),G=n=>[...R(n)].reverse().join('');let b='101';for(let i=1;i<7;i++)b+=P[d[0]][i-1]==='L'?L[d[i]]:G(d[i]);b+='01010';for(let i=7;i<13;i++)b+=R(d[i]);b+='101';
const p=()=>{x.fillStyle='#8f8c86';x.fillRect(0,0,1280,960);x.fillStyle='#e6e1d3';x.fillRect(220,0,840,960);x.fillStyle='#5b4a33';x.textAlign='center';x.font='bold 120px sans-serif';x.fillText('ARROZ',640,190);x.font='48px sans-serif';x.fillText('Grado 1, 1 kg',640,270);x.fillStyle='#fff';x.fillRect(360,330,560,330);x.fillStyle='#111';[...b].forEach((v,i)=>v==='1'&&x.fillRect(403+i*5,360,5,230));x.font='40px sans-serif';x.fillText(d,640,640)};p();setInterval(p,60);return c.captureStream(20)}`;
// Persona, días, pesos y menú de ejemplo
export const SIEMBRA=`const L=await import('./lib.js'),P=(await import('./plan.js')).PLATOS,d=await new Promise(r=>{const q=indexedDB.open('alforja');q.onsuccess=()=>r(q.result)}),t=d.transaction(['days','weights','menu','set','foods','casa'],'readwrite'),S=s=>t.objectStore(s);
S('set').put({id:'main',goals:{k:2100,p:131,c:236,f:70},wk:Array(7).fill(0),meals:L.MEALS,water:2000,ready:true,ob:true,name:'Bruno',par:{n:"D'Angelo",k:1500,p:90}});
const it=(pl,m,z,i)=>P.find(p=>p.id===pl).ings.map((x,j)=>{const g=Math.round(x.g*z);return{id:m+i+j,m,ok:true,n:x.f.n,b:'',u:x.f.u,g,q:g+' '+x.f.u,...L.calc(x.f,g)}});
const A=['h23','h31','h38','h29','h42'],C=['h35','h24','h31','h41','h33'],D=['h0','h3','h5'],O=['h16','h20','h22'];
for(let i=1;i<45;i++)S('days').put({d:L.add(L.today(),-i),w:1750,ex:[],items:[...it(D[i%3],'des',1,i),...it(A[i%5],'alm',1.15+(i%4)*.1,i),...it(O[i%3],'onc',1,i),...it(C[(i+2)%5],'cen',1+(i%3)*.12,i)]});
S('days').put({d:L.today(),w:1250,ex:[{id:'e1',n:'Caminar rápido',min:40,k:170}],items:[...it('h0','des',1,0),...it('h23','alm',1.15,0),...it('h8','col',1,0)]});
for(let i=0;i<60;i++)S('weights').put({d:L.add(L.today(),-i),kg:Math.round((79.2+i*.045+Math.sin(i*1.7)*.35)*10)/10});
const W=[['h0','h23','h16','h31'],['h3','h38','h17','h24'],['h0','h27','h16','h35'],['h5','h42','h18','h33'],['h3','h29','h16','h31'],['h4','h30','h19','h41'],['h5','h39','h20','h40']],K=['des','alm','onc','cen'],m0=L.monday(L.today());
const h0=(new Date(L.today()+'T12:00').getDay()+6)%7;
// Hoy lleva siempre la misma fila, para que las pruebas no cambien según el día de la semana
for(let i=0;i<14;i++){const k=L.add(m0,i);S('menu').put({d:k,t:'dos',yo:{m:{}},m:Object.fromEntries(K.map((m,j)=>{const p=P.find(x=>x.id===W[(i-h0+9)%7][j]);return[m,{id:'s'+i+m,pl:p.id,n:p.n}]}))})}
const F=(id,n,o)=>S('foods').put({id,n,b:'',u:'g',k:110,p:8,c:12,f:3,por:[],at:Date.now(),use:1,...o});F('f1','Yogur de la casa',{por:[{n:'pote',g:125}],lq:1,lu:0});F('f2','Mezcla de frutos secos con pasas y semillas',{b:'Marca de ejemplo',k:560,p:16,c:30,f:42});
const I=(n,g,k,p,c,f)=>({n,b:'',u:'g',g,k,p,c,f,q:''});F('r1','Charquicán de la casa',{por:[{n:'porción',g:380}],k:100,p:7,c:11,f:3,rec:{ings:[I('Papa cocida',800,696,15,160,1),I('Posta de vacuno magra cocida',400,740,116,0,28)],serv:4,cooked:0}});
const Q=(id,n,c,q,o)=>S('casa').put({id,n,c,q,u:'g',al:{},d:L.add(L.today(),-1),...o});Q('pollo','Pechuga de pollo',0,1000,{fm:1000,fl:'bandeja'});Q('arroz','Arroz',4,1000,{fm:1000,fl:'bolsa'});Q('huevo','Huevos',1,600,{pz:50,fm:600,fl:'bandeja'});Q('palta','Paltas',2,150,{pz:150});
await new Promise(r=>t.oncomplete=r);d.close()`;
