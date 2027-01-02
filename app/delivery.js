// Pedimos delivery: qué trae cada comida, cuánto suma lo que comió la persona y cómo se guarda. Sin interfaz. Se prueba con: node test.mjs
import{CAD,ACO,GRU,TRO}from'./cadenas.js';
import{EN,$d}from'./idioma.js';
import{vacioS,cuentaS,nombreS,detalleS,cleanS,claveS}from'./soda.js';
// Sushi. [gramos por pieza, kcal, proteína, carbohidratos y grasas por 100 g]. Son pesos estimados
export const ENV={'Panko':[4.5,420,8,45,23,'#D9963A'],'Sésamo':[.9,570,18,23,50,'#EFE3C4'],'Tempura':[5,390,6,42,22,'#F0C661'],'Palta':[8,160,2,8.5,14.7,'#9BC25B'],'Salmón':[7,208,20,0,13,'#FF8A5C'],'Queso crema':[6,340,6,4,34,'#FFF9EA'],'Ciboulette':[.6,30,3,4,.7,'#4E9A47'],'Nori':[.3,35,6,5,.3,'#26352B'],'Atún':[7,130,28,0,1.3,'#C64A55'],'Masago':[1.5,100,12,5,4,'#FF6F3C']};
export const PRO={'Camarón apanado':[4.5,240,14,16,13,'#F2B28C'],'Camarón':[3.5,99,24,0,.3,'#FF9E85'],'Pollo':[4,165,31,0,3.6,'#E9C9A0'],'Pollo apanado':[4.5,250,18,14,13,'#C98A45'],'Salmón':[4,208,20,0,13,'#FF8A5C'],'Kanikama':[4,95,8,15,.5,'#FF6B5E'],'Atún':[4,130,28,0,1.3,'#C64A55'],'Champiñón':[4,60,3,5,3.5,'#A58B74'],'Palmito':[4,28,2.5,4.6,.6,'#F3EBCB'],'Carne':[4,215,27,0,12,'#8C4A36'],'Pulpo':[4,130,24,4,2,'#B0607F']};
export const BAS={'Queso crema':[3,340,6,4,34,'#FFF9EA'],'Palta':[3,160,2,8.5,14.7,'#9BC25B'],'Cebollín':[.7,30,2,7,.2,'#5DAE50'],'Pimentón':[1.5,30,1,6,.3,'#D8402F'],'Pepino':[2.5,15,.7,3,.1,'#BFE0A0']};
export const TOP={'Salsa teriyaki':[2,150,4,32,0],'Salsa acevichada':[4,450,1,6,47],'Ceviche o tartar':[8,120,14,4,5],'Papas o camote al hilo':[2,540,5,50,35]};
export const EXT={'Salsa soya':['cucharada',16,53,8,5,.6],'Salsa teriyaki':['cucharada',18,150,4,32,0],'Salsa acevichada':['cucharada',15,450,1,6,47],'Mayonesa spicy':['cucharada',15,560,1,5,60],'Salsa agridulce':['cucharada',18,160,.3,40,0],'Gyoza':['unidad',25,230,9,24,11],'Empanadita de queso':['unidad',25,330,10,30,19]};
const ARROZ=[14,150,2.5,33,.3];
// Lo más frecuente adentro según la envoltura, en 684 rolls de cinco cartas chilenas
const HAB={'Sésamo':['Queso crema','Palta','Cebollín'],'Salmón':['Queso crema','Palta'],'Masago':['Queso crema','Palta'],'Queso crema':['Palta','Cebollín'],'Atún':['Palta']};
export const base=r=>r.p.length?HAB[r.e]||['Queso crema','Cebollín']:[];
// Un roll: e envoltura, p rellenos, b lo que acompaña, t encima, n piezas que trae, m piezas que comió. auto: lo que acompaña sigue a la envoltura
export const nuevo=(e,medio=1)=>({e,p:[],b:[],t:[],n:10,m:medio?5:10,auto:1});
const partes=r=>[ARROZ,...(r.e==='Nori'?[]:[ENV.Nori]),ENV[r.e],...r.p.map(x=>{const v=[...PRO[x]];v[0]/=Math.max(1,r.p.length*.7);return v}),...r.b.map(x=>BAS[x]),...r.t.map(x=>TOP[x])];
const M=['k','p','c','f'],nada=()=>({k:0,p:0,c:0,f:0,g:0}),mas=(a,b)=>{for(const i in a)a[i]+=b[i]||0;return a},por=(v,q)=>Object.fromEntries(M.map((m,i)=>[m,(v[i]||0)*q]));
export const pieza=r=>partes(r).reduce((a,v)=>mas(a,{...por(v.slice(1),v[0]/100),g:v[0]}),nada());
export const extra=(n,q=1)=>{const v=EXT[n];return{...por(v.slice(2),q*v[1]/100),g:q*v[1]}};
// Pizza. [base de TRO, factor, proteína, carbohidratos y grasas en parte de las kcal]
export const VAR={'Pepperoni':[1,1,.17,.45,.38],'Queso':[0,1,.17,.5,.33],'Jamón':[0,1.05,.19,.48,.33],'Todas las carnes':[1,1.14,.17,.42,.41],'Suprema':[2,1,.18,.42,.4],'Vegetariana':[0,.97,.16,.53,.31],'Pollo BBQ':[1,1,.19,.48,.33],'Doble pepperoni':[1,1.12,.17,.41,.42],'Napolitana':[0,1.06,.18,.48,.34],'Italiana':[0,1.06,.17,.48,.35]};
export const TAM={Mediana:[.77,'30 cm'],Familiar:[1,'35 cm'],XL:[1.3,'40 cm']},MAS={Tradicional:1,Delgada:.83,'Borde de queso':1.13};
export const PEX={'Palito de ajo':['unidad',[110,3,16,4]],'Bebida con azúcar':['vaso de 200 cc',[84,0,21,0]]};
export const trozo=(o,v)=>{const[b,f,p,c,g]=VAR[v],k=Math.round(TRO[o.c][b]*f*TAM[o.tam][0]*MAS[o.masa]);return{k,p:k*p/4,c:k*c/4,f:k*g/9}};
// Hamburguesas y pollo frito
export const prods=c=>[...CAD[c],...ACO[c]],prod=(c,n)=>prods(c).find(q=>q[0]===n);

/* Un pedido: t comida, h cuándo se registró y lo que se comió.
hamb y pollo: c cadena, B {producto:[versión, cantidad]}. pizza: c cadena, l local, tam, masa, Z [[variedad, trozos]], y extras. sushi: l local, L rolls, x extras */
export const vacio=(t,c)=>t==='soda'?vacioS():t==='sushi'?{t,l:'',L:[],x:{'Salsa soya':1}}:t==='pizza'?{t,c:c||Object.keys(TRO)[0],l:'',tam:'Familiar',masa:'Tradicional',Z:[],y:{}}:{t,c:c||GRU[t][0],B:{}};
// La suma usa los mismos redondeos que se ven en cada línea
export const cuenta=o=>{if(o.t==='soda')return cuentaS(o);const a=nada(),r=x=>mas(a,{...x,k:Math.round(x.k)});
if(o.t==='sushi'){for(const x of o.L){const z=pieza(x);r({k:z.k*x.m,p:z.p*x.m,c:z.c*x.m,f:z.f*x.m,g:z.g*x.m})}let e=nada();for(const[n,q]of Object.entries(o.x))e=mas(e,extra(n,q));r(e);return a}
if(o.t==='pizza'){for(const[v,m]of o.Z){const z=trozo(o,v);r({k:z.k*m,p:z.p*m,c:z.c*m,f:z.f*m})}for(const[n,q]of Object.entries(o.y))r(por(PEX[n][1],q))}
else for(const[n,[v,q]]of Object.entries(o.B))r(por(prod(o.c,n)[3][v],q));
// Sin peso conocido, se guarda uno aproximado a 250 kcal por 100 g
a.g=Math.round(a.k/2.5);return a};
// Entre cuánto y cuánto puede ir el sushi, por el arroz y los rellenos de cada local
export const rango=o=>{const x=Object.entries(o.x).reduce((a,[n,q])=>a+extra(n,q).k,0),r=cuenta(o).k-x,z=f=>Math.round((r*f+x)/50)*50;return[z(.82),z(1.2)]};
export const piezas=o=>o.L.reduce((a,r)=>a+r.n,0),comidas=o=>o.L.reduce((a,r)=>a+r.m,0),trozos=o=>o.Z.reduce((a,z)=>a+z[1],0);

/* ---------- textos ---------- */
const may=s=>s?s[0].toUpperCase()+s.slice(1):'',min=s=>s.toLowerCase().replace(/\b(bbq|xl)\b/g,x=>x.toUpperCase()),une=l=>l.length>1?l.slice(0,-1).join(', ')+(EN?' and ':' y ')+l.at(-1):l[0]||'',dec=n=>String(n).replace('.',EN?'.':',');
export const lista=l=>may(une(l.map(x=>min($d(x)))));
export const nombre=o=>o.t==='soda'?nombreS(o):o.t==='sushi'?o.l||'Sushi':o.t==='pizza'?(o.c==='Otra'?o.l:o.c)||'Pizza':o.c;
const linea=(c,n,v,q)=>{const{u,r}=prod(c,n)[4]||{};
if(EN)return(u?`${q} ${$d(u[q===1?0:1])}`:(q>1?q+' × ':'')+(r?min($d(n)):$d(n)))+(v?` (${min($d(v))})`:'');
const b=v&&min(v),w=b&&q>1&&!r?b.replace(/(ple|ble|ico|ano)$/,'$1s'):b;return(u?`${q} ${u[q===1?0:1]}`:r?(q>1?`${q} porciones de `:'')+(/^[A-Z][a-z]+[A-Z]/.test(n)?n:min(n)):(q>1?q+' ':'')+n)+(w?(/^\d/.test(w)?' de ':' ')+w:'')};
// Lo que comió, en una frase
export const detalle=o=>{if(o.t==='soda')return detalleS(o);if(o.t==='sushi'){const m=comidas(o),n=piezas(o);return`${EN?`${dec(m)} of ${n} pieces`:`${dec(m)} de ${n} piezas`}. ${lista([...new Set(o.L.map(r=>r.e))])}`}
if(o.t==='pizza'){const n=trozos(o),y=Object.entries(o.y).map(([x,q])=>EN?`${q} ${min($d(x))}${q>1?'s':''}`:`${q} ${min(x).replace(/^\S+/,w=>q>1?w+'s':w)}`);return[n?`${EN?`${n} ${min($d(o.tam))} ${n===1?'slice':'slices'}`:`${n} ${n===1?'trozo':'trozos'} de ${min(o.tam)}`}. ${lista(o.Z.map(z=>z[0]))}`:'',y.length?may(une(y)):''].filter(Boolean).join('. ')}
return may(une(Object.entries(o.B).map(([n,[v,q]])=>linea(o.c,n,v,q))))};
export const receta=r=>lista([...r.p,...r.b,...r.t]);

/* ---------- guardar ---------- */
const ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,str=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'',de=(l,T)=>[...new Set(Array.isArray(l)?l:[])].filter(x=>Object.hasOwn(T,x)),cant=(x,T,n)=>Object.fromEntries(Object.entries(x&&typeof x==='object'?x:{}).filter(([k,q])=>Object.hasOwn(T,k)&&ent(q,1,n)));
// Deja solo lo que la app conoce. Devuelve null si no queda nada que mostrar
export const cleanPed=o=>{if(!o||typeof o!=='object')return null;const h=ent(o.h,0,1e15)?{h:o.h}:{};
if(o.t==='soda'){const p=cleanS(o);return p&&{...p,...h}}
if(o.t==='sushi'){const L=(Array.isArray(o.L)?o.L:[]).slice(0,12).filter(r=>r&&Object.hasOwn(ENV,r.e)&&ent(r.n,1,20)&&typeof r.m==='number'&&r.m>=0&&r.m<=r.n&&Number.isInteger(r.m*2)).map(r=>({e:r.e,p:de(r.p,PRO),b:de(r.b,BAS),t:de(r.t,TOP),n:r.n,m:r.m}));return L.length?{t:'sushi',l:str(o.l,40),L,x:cant(o.x,EXT,20),...h}:null}
if(o.t==='pizza'){if(!Object.hasOwn(TRO,o.c)||!Object.hasOwn(TAM,o.tam)||!Object.hasOwn(MAS,o.masa))return null;const Z=(Array.isArray(o.Z)?o.Z:[]).filter(z=>Array.isArray(z)&&Object.hasOwn(VAR,z[0])&&ent(z[1],1,16)).slice(0,10).map(z=>[z[0],z[1]]),y=cant(o.y,PEX,12);return Z.length||Object.keys(y).length?{t:'pizza',c:o.c,l:str(o.l,40),tam:o.tam,masa:o.masa,Z,y,...h}:null}
if(!Object.hasOwn(GRU,o.t)||!GRU[o.t].includes(o.c))return null;const B={};for(const[n,v]of Object.entries(o.B&&typeof o.B==='object'?o.B:{})){const q=prod(o.c,n);if(q&&Array.isArray(v)&&Object.hasOwn(q[3],v[0])&&ent(v[1],1,20))B[n]=[v[0],v[1]]}return Object.keys(B).length?{t:o.t,c:o.c,B,...h}:null};
// Dos pedidos son el mismo si traen lo mismo. En el sushi no cuenta cuántas piezas comió la persona
export const clavePed=o=>{const ord=x=>Object.entries(x).sort((a,b)=>a[0]<b[0]?-1:1);return JSON.stringify(o.t==='soda'?claveS(o):o.t==='sushi'?[o.t,o.l.toLowerCase(),o.L.map(r=>[r.e,[...r.p].sort(),[...r.b].sort(),[...r.t].sort(),r.n])]:o.t==='pizza'?[o.t,o.c,o.l.toLowerCase(),o.tam,o.masa,[...o.Z].sort(),ord(o.y)]:[o.t,o.c,ord(o.B)])};
// El alimento que queda en el día
export const registro=(o,h=Date.now())=>{const p=cleanPed({...o,h}),v=cuenta(p),r1=x=>Math.round(x*10)/10,n=p.t==='sushi'?comidas(p):p.t==='pizza'?trozos(p):0,u=p.t==='sushi'?'pieza':'trozo';return{n:nombre(p),b:'',u:'g',fid:'delivery',g:Math.max(1,Math.round(v.g)),k:v.k,p:r1(v.p),c:r1(v.c),f:r1(v.f),q:n?`${String(n).replace('.',',')} ${u}${n===1?'':'s'}`:'',pd:p}};
