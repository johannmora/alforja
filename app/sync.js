// Sincronización cifrada entre dos teléfonos, sin interfaz. El servicio solo ve identificadores opacos y texto cifrado.
const te=new TextEncoder(),td=new TextDecoder();
export const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const de=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const B=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
// Texto único para un mismo contenido, sin importar el orden de los campos
export const canon=v=>JSON.stringify(v??null,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const secreto=()=>b64(crypto.getRandomValues(new Uint8Array(16)));
// Del secreto de la invitación salen la casa, su clave de acceso y las llaves de cifrado. El secreto nunca se envía al servicio
export const llaves=async sec=>{const S=crypto.subtle,m=await S.importKey('raw',de(sec),'HKDF',false,['deriveBits']),d=(i,n)=>S.deriveBits({name:'HKDF',hash:'SHA-256',salt:te.encode('alforja'),info:te.encode(i)},m,n*8);
const aes=await S.importKey('raw',await d('datos',32),'AES-GCM',false,['encrypt','decrypt']),mac=await S.importKey('raw',await d('ids',32),{name:'HMAC',hash:'SHA-256'},false,['sign']);
return{c:b64(await d('casa',16)),k:b64(await d('acceso',32)),rid:async i=>b64((await S.sign('HMAC',mac,te.encode(i))).slice(0,16)),
cifra:async(r,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await S.encrypt({name:'AES-GCM',iv,additionalData:te.encode(r)},aes,te.encode(JSON.stringify(o)))),u=new Uint8Array(12+x.length);u.set(iv);u.set(x,12);return B(u)},
abre:async(r,t)=>{const u=de(t);return JSON.parse(td.decode(await S.decrypt({name:'AES-GCM',iv:u.slice(0,12),additionalData:te.encode(r)},aes,u.slice(12))))}}};

// y: estado guardado {s, me, n, base, pend, fresco}. proj(): registros que este teléfono quiere compartir, id -> {v, x}.
// mio(id): si este teléfono puede borrar ese registro. limpia(id, v): valida lo recibido, undefined si no sirve. aplica(l): lo lleva a la app
export const motor=({y,pide,proj,mio,limpia,aplica,guarda,ahora=Date.now})=>{let K,cola=null,otra=0;
const diff=()=>{const P=proj();for(const[id,{v,x}]of P){const h=canon(v);if(y.base[id]?.h===h)delete y.pend[id];else if(y.pend[id]?.h!==h)y.pend[id]={h,t:ahora(),x:x||0}}
for(const id in y.base)if(!P.has(id)&&mio(id)&&!['null','x'].includes(y.base[id].h)&&y.pend[id]?.h!=='null')y.pend[id]={h:'null',t:ahora(),x:Math.ceil((ahora()/864e5+90)/30)*30};
for(const id in y.pend)if(!P.has(id)&&(y.pend[id].h!=='null'||!mio(id)||!y.base[id]||y.base[id].h==='null'))delete y.pend[id]};
const vuelta=async nueva=>{K??=await llaves(y.s);for(let i=0;i<60;i++){if(!y.fresco)diff();
const env=y.fresco?[]:await Promise.all(Object.entries(y.pend).slice(0,40).map(async([id,p])=>{const r=await K.rid(id);return{id,h:p.h,w:{i:r,b:y.base[id]?.n||0,v:await K.cifra(r,{i:id,t:p.t,a:y.me,v:JSON.parse(p.h)}),x:p.x}}}));
const R=await pide({c:K.c,k:K.k,s:y.n,w:env.map(e=>e.w),...(nueva?{nueva:true}:{})});nueva=0;
if(R.n<y.n){y.n=0;y.base={};continue}
const L=await Promise.all(R.r.map(async f=>{const e=env.find(e=>e.w.i===f.i&&e.w.v===f.v);if(e)return{f,e};try{const o=await K.abre(f.i,f.v);return await K.rid(o.i)===f.i?{f,o}:{f}}catch{return{f}}}));
// Desde aquí no hay esperas hasta aplicar, para no pisar algo que la persona cambie mientras tanto
if(!y.fresco)diff();const ap=[];
for(const{f,e,o}of L){if(e){y.base[e.id]={n:f.n,h:e.h};if(y.pend[e.id]?.h===e.h)delete y.pend[e.id];continue}if(!o||(y.base[o.i]?.n||0)>=f.n)continue;
const v=limpia(o.i,o.v);if(v===undefined){y.base[o.i]={n:f.n,h:'x'};continue}const h=canon(v),p=y.pend[o.i],an=y.base[o.i]?.h;y.base[o.i]={n:f.n,h};
if(p?.h===h)delete y.pend[o.i];else if(!(p&&p.t>o.t)){delete y.pend[o.i];if(an!==h)ap.push({id:o.i,v,a:o.a})}}
y.n=R.n;const fr=y.fresco;if(!R.mas)y.fresco=false;if(ap.length)await aplica(ap,fr);await guarda();
if(R.mas||fr)continue;if(!Object.keys(y.pend).length||!R.r.length&&env.length)break}y.at=ahora();await guarda()};
return{diff,sync:nueva=>{if(cola){otra=1;return cola}return cola=(async()=>{try{do{otra=0;await vuelta(nueva);nueva=0}while(otra)}finally{cola=null}})()},llaves:async()=>K??=await llaves(y.s)}};
// Quiénes están en una casa, sin unirse. Devuelve [{id, n}]
export const quienes=async(sec,pide)=>{const K=await llaves(sec),l={};let n=0,R;do{R=await pide({c:K.c,k:K.k,s:n,w:[]});for(const f of R.r)try{const o=await K.abre(f.i,f.v);if(/^p:/.test(o.i))l[o.i.slice(2)]=o.v&&String(o.v.n||'').slice(0,30)}catch{}n=R.n}while(R.mas);return Object.entries(l).filter(x=>x[1]).map(([id,n])=>({id,n}))};
// Lo que identifica a una casa ante el servicio, sin la llave que abre su contenido
export const credencial=async sec=>{const{c,k}=await llaves(sec);return{c,k}};
export const borraCasa=async(sec,pide)=>{const K=await llaves(sec);await pide({c:K.c,k:K.k,s:0,w:[],borrar:true})};
