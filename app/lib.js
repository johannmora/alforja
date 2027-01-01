// Cálculos puros, sin interfaz. Se prueban con: node test.mjs
import{canon}from'./sync.js';
import{EN,LOC,IDI}from'./idioma.js';
import{cleanPed}from'./delivery.js';
const N0=new Intl.NumberFormat(LOC,{maximumFractionDigits:0,useGrouping:'always'}),n1=l=>new Intl.NumberFormat(l,{maximumFractionDigits:1,useGrouping:'always'}),N1=n1(LOC),NG=n1('es-CL');
export const f0=x=>N0.format(Math.round(x||0)+0),f1=x=>N1.format(x||0);
// Un número dentro de un texto que se guarda o se comparte va siempre con coma decimal
export const f1g=x=>NG.format(x||0);
export const num=s=>{s=String(s??'').replace(/\s/g,'');if(!s)return NaN;if(EN&&/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s))return Number(s.replace(/,/g,''));if(EN)return Number(s.replace(',','.'));if(/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');return Number(s.replace(',','.'))};
export const inp=x=>x==null||!isFinite(x)?'':String(+(+x).toFixed(2)).replace('.',EN?'.':',');
export const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,10);
export const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

// Fechas locales AAAA-MM-DD
export const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const day=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
export const today=()=>key(new Date());
export const add=(k,n)=>{const d=day(k);d.setDate(d.getDate()+n);return key(d)};
export const dow=k=>(day(k).getDay()+6)%7;
export const monday=k=>add(k,-dow(k));
export const diff=(a,b)=>Math.round((day(a)-day(b))/864e5);
export const isKey=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(day(k))===k;

// Macros
export const calc=(f,g)=>({k:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100});
export const sum=l=>l.reduce((a,x)=>({k:a.k+(x.k||0),p:a.p+(x.p||0),c:a.c+(x.c||0),f:a.f+(x.f||0)}),{k:0,p:0,c:0,f:0});
// Las metas anteriores quedan en hist, del día más antiguo al más nuevo. Cada una vale hasta el día h
export const goalFor=(s,k)=>{const{goals:g,wk}=s.hist?.find(x=>k<=x.h)||s,w=wk?.[dow(k)]||g.k,r=w/g.k;return{k:w,p:g.p*r,c:g.c*r,f:g.f*r}};
export const mealGoal=(s,m,k)=>{const t=s.meals.reduce((a,x)=>a+(x.pct||0),0);return t?goalFor(s,k).k*(m.pct||0)/t:0};
// Receta: valores por 100 g del plato terminado y porción
export const recipe=(ings,serv,cooked)=>{const t=sum(ings),raw=ings.reduce((a,x)=>a+x.g,0),w=cooked>0?cooked:raw;if(!w)return null;const z=100/w;return{k:t.k*z,p:t.p*z,c:t.c*z,f:t.f*z,w,por:[{n:'porción',g:w/(serv>0?serv:1)}]}};
// Mifflin-St Jeor. rate en kg por semana, negativo para bajar
export const suggest=({sex,age,h,kg,act,rate})=>{const bmr=10*kg+6.25*h-5*age+(sex==='h'?5:-161),tdee=bmr*act,min=Math.max(sex==='h'?1500:1200,bmr);let k=tdee+rate*7700/7;const low=k<min;if(low)k=min;k=Math.round(k/10)*10;
const p=Math.round(Math.min(1.8*kg,k*.35/4)),f=Math.round(k*.28/9),c=Math.round((k-p*4-f*9)/4);return{k,p,c,f,bmr:Math.round(bmr),tdee:Math.round(tdee),low}};
// Promedio de los registros de los 7 días que terminan en cada fecha
export const avg7=ws=>ws.map(w=>{const l=ws.filter(x=>diff(w.d,x.d)>=0&&diff(w.d,x.d)<7);return{d:w.d,kg:l.reduce((a,x)=>a+x.kg,0)/l.length}});

// Validación de lo que llega desde afuera
const str=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const nn=(x,max)=>typeof x==='number'&&isFinite(x)&&x>=0&&x<=max;
// Nombre de una porción sin el 1 inicial: "1 vaso" y "un vaso" quedan como vaso
export const pn=n=>String(n??'').trim().replace(/^(1|una?)\s+(?=\p{L})/iu,'');
export const cleanFood=o=>{if(!o||typeof o!=='object')return null;const n=str(o.n,80);if(!n||!nn(o.k,950)||![o.p,o.c,o.f].every(x=>nn(x,101)))return null;
const r={n,b:str(o.b,60),u:o.u==='ml'?'ml':'g',k:o.k,p:o.p,c:o.c,f:o.f,por:(Array.isArray(o.por)?o.por:[]).map(x=>({n:pn(str(x?.n,30)),g:x?.g})).filter(x=>x.n&&nn(x.g,1e4)&&x.g>0).slice(0,12)};
const code=str(o.code,14);if(/^\d{8,14}$/.test(code))r.code=code;return r};
export const cleanItem=o=>{if(!o||typeof o!=='object')return null;const n=str(o.n,80);if(!n||!nn(o.g,2e4)||!o.g||!nn(o.k,3e4)||![o.p,o.c,o.f].every(x=>nn(x,5e3)))return null;const pd=o.pd&&cleanPed(o.pd);return{n,b:str(o.b,60),u:o.u==='ml'?'ml':'g',g:o.g,k:o.k,p:o.p,c:o.c,f:o.f,q:str(o.q,40),...(pd?{pd}:{})}};

// Compartir: el contenido viaja dentro del enlace, después del #
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const r2=x=>+(+x).toFixed(2);
const itA=x=>[x.n,x.b||'',x.u==='ml'?1:0,r2(x.g),r2(x.k),r2(x.p),r2(x.c),r2(x.f),x.q||''],aIt=a=>Array.isArray(a)?{n:a[0],b:a[1],u:a[2]?'ml':'g',g:a[3],k:a[4],p:a[5],c:a[6],f:a[7],q:a[8]}:null;
export const encode=(t,o)=>'P1.'+b64(JSON.stringify(t==='c'?['c',o.n,o.items.map(itA)]:['f',o.n,o.b||'',o.u==='ml'?1:0,r2(o.k),r2(o.p),r2(o.c),r2(o.f),o.por.map(x=>[x.n,r2(x.g)]),o.code||'',o.rec?[o.rec.serv,r2(o.rec.cooked||0),o.rec.ings.map(itA)]:0]));
export const decode=text=>{try{const m=String(text).match(/P1\.([A-Za-z0-9_-]{8,60000})/);if(!m)return null;const a=JSON.parse(un(m[1]));
const its=l=>{if(!Array.isArray(l)||!l.length||l.length>60)return null;const r=l.map(aIt).map(cleanItem);return r.includes(null)?null:r};
if(a[0]==='c'){const n=str(a[1],80),items=its(a[2]);return n&&items?{t:'c',o:{n,items}}:null}
if(a[0]!=='f')return null;const o=cleanFood({n:a[1],b:a[2],u:a[3]?'ml':'g',k:a[4],p:a[5],c:a[6],f:a[7],por:(a[8]||[]).map(x=>({n:x[0],g:x[1]})),code:a[9]});if(!o)return null;
if(a[10]){const ings=its(a[10][2]),serv=a[10][0],cooked=a[10][1];if(!ings||!nn(serv,100)||!serv||!nn(cooked,1e5))return null;const z=recipe(ings,serv,cooked);Object.assign(o,{k:z.k,p:z.p,c:z.c,f:z.f,por:z.por,rec:{ings,serv,cooked}})}return{t:'f',o}}catch{return null}};

// Open Food Facts a alimento propio. miss lista los valores que el producto no informa
export const fromOFF=p=>{const m=p.nutriments||{},v=x=>{const y=Number(m[x+'_100g']);return m[x+'_100g']!=null&&m[x+'_100g']!==''&&isFinite(y)&&y>=0?+y.toFixed(2):null};
let k=v('energy-kcal');if(k==null&&v('energy')!=null)k=Math.round(v('energy')/4.184);const b=Array.isArray(p.brands)?p.brands[0]:String(p.brands||'').split(',')[0];const sq=Number(p.serving_quantity);
return{n:str(p['product_name_'+IDI]||p.product_name||'',80),b:str(b||'',60),u:/^(ml|l|cl)$/i.test(p.product_quantity_unit||'')?'ml':'g',k,p:v('proteins'),c:v('carbohydrates'),f:v('fat'),por:sq>0&&sq<2000?[{n:'porción',g:sq}]:[],code:String(p.code||'')}};

// Los ids salen de la posición: agregar alimentos solo al final
export const CAT=`Arroz blanco cocido|g|130|2.7|28|0.3|taza:160
Fideos cocidos|g|158|5.8|31|0.9|taza:140
Quinoa cocida|g|120|4.4|21|1.9|taza:185
Avena en hojuelas|g|380|13|67|7|cucharada:10
Marraqueta|g|270|9|56|1|unidad:100;media:50
Pan de molde integral|g|250|12|43|3.5|rebanada:30
Papa cocida|g|87|1.9|20|0.1|unidad mediana:150
Camote cocido|g|90|2|21|0.2|unidad mediana:150
Lentejas cocidas|g|116|9|20|0.4|taza:200
Porotos cocidos|g|127|8.7|23|0.5|taza:175
Garbanzos cocidos|g|164|8.9|27|2.6|taza:165
Choclo cocido|g|96|3.4|21|1.5|taza:165
Pechuga de pollo cocida|g|165|31|0|3.6|filete:150
Pechuga de pollo cruda|g|120|22.5|0|2.6|filete:200
Posta de vacuno magra cocida|g|185|29|0|7|trozo:150
Carne molida 10 % grasa cocida|g|217|26|0|12|porción:120
Lomo de cerdo cocido|g|190|28|0|8|trozo:150
Salmón cocido|g|206|22|0|12|filete:150
Merluza cocida|g|100|21|0|1.4|filete:130
Atún al agua escurrido|g|116|26|0|0.8|lata:110
Huevo entero|g|143|12.6|0.7|9.5|unidad:50
Clara de huevo|g|52|10.9|0.7|0.2|unidad:33
Jamón de pavo|g|105|17|3|2.5|lámina:20
Quesillo|g|98|11|3.4|4.3|trozo:60
Queso gauda|g|356|25|2.2|27|lámina:25
Leche entera|ml|61|3.2|4.8|3.3|vaso:200
Leche descremada|ml|35|3.4|5|0.1|vaso:200
Yogur griego natural sin azúcar|g|59|10|3.6|0.4|pote:110
Proteína de suero en polvo|g|390|78|8|6|medida:30
Plátano|g|89|1.1|23|0.3|unidad:120
Manzana|g|52|0.3|14|0.2|unidad:180
Naranja|g|47|0.9|12|0.1|unidad:150
Frutillas|g|32|0.7|7.7|0.3|taza:150
Arándanos|g|57|0.7|14.5|0.3|taza:148
Uvas|g|69|0.7|18|0.2|taza:150
Palta|g|160|2|8.5|14.7|media:75;unidad:150
Tomate|g|18|0.9|3.9|0.2|unidad:120
Lechuga|g|15|1.4|2.9|0.2|taza:40
Zanahoria|g|41|0.9|9.6|0.2|unidad:70
Brócoli cocido|g|35|2.4|7.2|0.4|taza:155
Aceite de oliva|ml|810|0|0|91.5|cucharada:15;cucharadita:5
Mantequilla|g|717|0.9|0.1|81|cucharadita:5
Mayonesa|g|680|1|1.5|75|cucharada:15
Mantequilla de maní|g|588|25|20|50|cucharada:16
Almendras|g|579|21|21.6|50|puñado:30
Nueces|g|654|15|14|65|puñado:30
Miel|g|304|0.3|82|0|cucharada:21
Azúcar|g|387|0|100|0|cucharadita:4
Té o infusión sin azúcar|ml|1|0|0.2|0|taza:200
Queque casero|g|380|6|52|16|trozo:60
Mermelada|g|250|0.4|62|0.1|cucharadita:10
Cebolla|g|40|1.1|9.3|0.1|unidad:110
Zapallo cocido|g|30|0.9|7|0.2|trozo:100
Arvejas cocidas|g|84|5.4|15.6|0.2|taza:160
Porotos verdes cocidos|g|35|1.9|7.9|0.3|taza:125
Repollo|g|25|1.3|5.8|0.1|taza:70
Pepino|g|15|0.7|3.6|0.1|unidad:200
Betarraga cocida|g|44|1.7|10|0.2|unidad:80
Espinaca cocida|g|23|3|3.8|0.3|taza:180
Salsa de tomate|g|35|1.5|7|0.3|taza:240
Mote cocido|g|130|4.5|27|0.6|taza:160
Pechuga de pavo cocida|g|147|30|0|2.1|filete:150
Jurel en conserva escurrido|g|156|23|0|6.3|taza:150
Tortilla de trigo|g|310|8|52|8|unidad:45
Pera|g|57|0.4|15|0.1|unidad:170
Durazno|g|39|0.9|9.5|0.3|unidad:150`.split('\n').map((l,i)=>{const[n,u,k,p,c,f,q]=l.split('|');return{id:'cat'+i,cat:1,n,b:'',u,k:+k,p:+p,c:+c,f:+f,por:q.split(';').map(x=>{const[a,g]=x.split(':');return{n:a,g:+g}})}});

// Ejercicio: intensidad en MET. Se descuenta 1 MET, que es el gasto en reposo ya incluido en la meta
export const burn=(met,kg,min)=>Math.max(0,(met-1)*kg*min/60);
export const EXER=`Caminar|3.5
Caminar rápido|4.3
Trotar|7
Correr a 8 km/h|8.3
Correr a 10 km/h|9.8
Bicicleta, ritmo suave|6.8
Bicicleta, ritmo intenso|8
Bicicleta estática|6.8
Pesas|3.5
Pesas, intenso|6
Entrenamiento funcional|8
Elíptica|5
Remo en máquina|7
Escaladora|9
Saltar la cuerda|11.8
Natación|5.8
Yoga|2.5
Pilates|3
Baile|5
Baile aeróbico|7.3
Fútbol|7
Básquetbol|6.5
Tenis|7.3
Trekking|6
Aseo de la casa|3.3`.split('\n').map(l=>{const[n,m]=l.split('|');return{n,met:+m}});
export const cleanEx=o=>{if(!o||typeof o!=='object')return null;const n=str(o.n,60);return n&&nn(o.min,1440)&&o.min>0&&nn(o.k,1e4)?{n,min:o.min,k:o.k}:null};
// Reparto de las kcal en % de proteína, carbos y grasas. Los gramos salen de 4, 4 y 9 kcal por gramo
export const byPct=(k,[p,c,f])=>({p:Math.round(k*p/400),c:Math.round(k*c/400),f:Math.round(k*f/900)});
export const okPct=v=>Array.isArray(v)&&v.length===3&&v.every(x=>nn(x,100))&&Math.abs(v[0]+v[1]+v[2]-100)<.01;
// Macros de partida cuando la persona ya sabe sus kcal
export const split=k=>({k,p:Math.round(k*.25/4),c:Math.round(k*.45/4),f:Math.round(k*.3/9)});

// Las cinco comidas. Pasa los ajustes de la versión 1.0, que tenía cuatro, sin tocar los nombres ni porcentajes propios
export const MEALS=[{id:'des',n:'Desayuno',pct:20},{id:'col',n:'Snack',pct:10},{id:'alm',n:'Almuerzo',pct:35},{id:'onc',n:'Once',pct:15},{id:'cen',n:'Cena',pct:20}];
export const meals5=l=>{if(l.some(m=>m.id==='cen'))return l;const v={des:['Desayuno',25],alm:['Almuerzo',35],onc:['Once',25],col:['Colaciones',15]},same=l.every(m=>v[m.id]?.[1]===m.pct);
return MEALS.map(b=>{const m=l.find(x=>x.id===b.id);return m?{...m,n:m.id==='col'&&m.n==='Colaciones'?'Snack':m.n,pct:same?b.pct:m.pct}:{...b}})};

// Junta dos cambios hechos a la vez sobre un mismo registro. b: como estaba, m: como lo dejo yo, t: como está ahora.
// Lo que no cambié queda como está ahora. El agua y las cantidades suman la diferencia y las listas se juntan por id.
// Con b y m al revés sirve para deshacer: quita solo lo que hizo ese cambio
const eq=(a,b)=>canon(a)===canon(b),porId=(b,m,t)=>{const B=new Map(b.map(x=>[x.id,x])),T=new Map(t.map(x=>[x.id,x])),M=new Set(m.map(x=>x.id)),mio=x=>!B.has(x.id)||!eq(B.get(x.id),x);return[...m.filter(x=>T.has(x.id)||mio(x)).map(x=>mio(x)?x:T.get(x.id)),...t.filter(x=>!M.has(x.id)&&!B.has(x.id))]};
export const une=(b,m,t)=>{if(!m||!t||eq(b,t))return m;b||={};const r={...t};for(const k of new Set([...Object.keys(b),...Object.keys(m)])){if(k in b===k in m&&eq(b[k],m[k]))continue;const v=m[k],n=t[k];
if((k==='w'||k==='q')&&typeof v==='number'&&typeof n==='number')r[k]=Math.round((n+v-(b[k]||0))*100)/100;else if(Array.isArray(v)&&Array.isArray(n)&&(k==='items'||k==='ex'))r[k]=porId(b[k]||[],v,n);else if((k==='m'||k==='yo')&&v&&n)r[k]=une(b[k]||{},v,n);else if(v===undefined)delete r[k];else r[k]=v}return r};
