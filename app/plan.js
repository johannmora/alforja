// Menú y porciones para una o dos personas, sin interfaz. Se prueba con: node test.mjs
import{CAT,calc,sum,cleanFood}from'./lib.js';
import{EN,$u,$c,$n}from'./idioma.js';
// Pasos de una preparación
const pasos=l=>(Array.isArray(l)?l:[]).filter(x=>typeof x==='string'&&x.trim()).slice(0,8).map(x=>x.trim().slice(0,240));
const POR=Object.fromEntries(CAT.map(x=>[x.n,x]));

// Comidas caseras. Los ids salen de la posición: agregar solo al final.
// Formato: nombre|cuándo|ingredientes. Los gramos son una porción de referencia.
//   p: la proteína, se calcula por persona. c: el acompañamiento, se calcula por persona. =: cantidad fija.
//   Sin letra: sube o baja junto con el resto del plato. /n: de cuánto en cuánto se redondea.
//   onc+ marca una once contundente, para los días sin cena.
export const PLATOS=`Avena con plátano|des|Avena en hojuelas 50/10;Leche descremada 200/50;Plátano 120/60
Avena con frutillas y nueces|des|Avena en hojuelas 50/10;Leche descremada 200/50;Frutillas =100;Nueces 10/5
Yogur griego con avena y arándanos|des|Yogur griego natural sin azúcar 165/55;Avena en hojuelas 40/10;Arándanos =75
Pan con huevo revuelto|des,onc|Marraqueta 50/50;Huevo entero 100/50;Aceite de oliva =3;Té o infusión sin azúcar =200
Pan integral con quesillo y tomate|des,onc|Pan de molde integral 60/30;Quesillo 60/30;Tomate =60;Té o infusión sin azúcar =200
Pan integral con palta y huevo|des|Pan de molde integral 60/30;Palta 50/10;Huevo entero 50/50;Té o infusión sin azúcar =200
Pan con jamón de pavo y leche|des|Marraqueta 50/50;Jamón de pavo 40/20;Leche descremada 200/50
Batido de plátano y proteína|des,col|Leche descremada 200/50;Plátano 60/60;Proteína de suero en polvo =30
Manzana|col|Manzana =180
Plátano con mantequilla de maní|col|Plátano =120;Mantequilla de maní 16/4
Yogur griego con almendras|col|Yogur griego natural sin azúcar =110;Almendras 15/5
Yogur griego con frutillas|col|Yogur griego natural sin azúcar 110/55;Frutillas =100
Puñado de almendras y una naranja|col|Naranja =150;Almendras 15/5
Pera con quesillo|col|Pera =170;Quesillo 60/30
Huevos duros|col|Huevo entero 100/50
Pan integral con jamón de pavo|col|Pan de molde integral 30/30;Jamón de pavo 40/20
Té con pan tostado y palta|onc|Té o infusión sin azúcar =200;Marraqueta 50/50;Palta 40/10
Té con pan tostado y mermelada|onc|Té o infusión sin azúcar =200;Marraqueta 50/50;Mermelada 20/10
Té con pan tostado y queso|onc|Té o infusión sin azúcar =200;Marraqueta 50/50;Queso gauda 25/25
Té con un trozo de queque|onc|Té o infusión sin azúcar =200;Queque casero 60/10
Once con huevo, jamón y palta|onc+|Té o infusión sin azúcar =200;Marraqueta 100/50;Huevo entero 100/50;Jamón de pavo 40/20;Palta 50/10
Once con pan, atún y tomate|onc+|Té o infusión sin azúcar =200;Marraqueta 100/50;Atún al agua escurrido 110/55;Mayonesa 10/5;Tomate =100
Once con pan, pollo y palta|onc+|Té o infusión sin azúcar =200;Marraqueta 100/50;Pechuga de pollo cocida 90/10;Palta 50/10;Tomate =60
Pollo con arroz y ensalada|alm,cen|Pechuga de pollo cocida p130;Arroz blanco cocido c180;Lechuga =40;Tomate =100;Aceite de oliva =5
Pollo con papas y porotos verdes|alm,cen|Pechuga de pollo cocida p130;Papa cocida c220;Porotos verdes cocidos =100;Aceite de oliva =5
Pollo con quinoa y brócoli|alm,cen|Pechuga de pollo cocida p130;Quinoa cocida c180;Brócoli cocido =100;Aceite de oliva =5
Pavo con mote y ensalada|alm,cen|Pechuga de pavo cocida p130;Mote cocido c180;Tomate =100;Pepino =60;Aceite de oliva =5
Carne con papas y ensalada|alm,cen|Posta de vacuno magra cocida p130;Papa cocida c220;Lechuga =40;Tomate =100;Aceite de oliva =5
Carne con arroz y ensalada de repollo|alm,cen|Posta de vacuno magra cocida p130;Arroz blanco cocido c180;Repollo =70;Zanahoria =40;Aceite de oliva =5
Fideos con carne molida y salsa|alm,cen|Carne molida 10 % grasa cocida p110;Fideos cocidos c200;Salsa de tomate =100
Cerdo con puré rústico y ensalada|alm,cen|Lomo de cerdo cocido p130;Papa cocida c220;Lechuga =40;Tomate =100;Aceite de oliva =5
Merluza con papas y ensalada|alm,cen|Merluza cocida p160;Papa cocida c220;Lechuga =40;Tomate =100;Aceite de oliva =8
Merluza con arroz y ensalada|alm,cen|Merluza cocida p160;Arroz blanco cocido c180;Lechuga =40;Tomate =100;Aceite de oliva =8
Salmón con papas y espinaca|alm,cen|Salmón cocido p130;Papa cocida c220;Espinaca cocida =100
Fideos con atún y tomate|alm,cen|Atún al agua escurrido p110/55;Fideos cocidos c200;Salsa de tomate =80;Aceite de oliva =5
Ensalada de atún, papas y porotos verdes|alm,cen|Atún al agua escurrido p110/55;Papa cocida c200;Porotos verdes cocidos =100;Tomate =100;Aceite de oliva =8
Jurel con arroz y ensalada de cebolla|alm,cen|Jurel en conserva escurrido p120;Arroz blanco cocido c180;Tomate =100;Cebolla =30
Garbanzos con pollo y verduras|alm,cen|Pechuga de pollo cocida p100;Garbanzos cocidos c160;Tomate =100;Espinaca cocida =60;Aceite de oliva =5
Lentejas guisadas con arroz y huevo|alm,cen|Lentejas cocidas 220/10;Arroz blanco cocido 60/10;Zanahoria 30/5;Zapallo cocido 50/10;Aceite de oliva =5;Huevo entero 50/50
Porotos con zapallo y fideos|alm,cen|Porotos cocidos 220/10;Fideos cocidos 60/10;Zapallo cocido 80/10;Cebolla 20/5;Aceite de oliva =5
Tortilla de verduras con papas|alm,cen|Huevo entero p150/50;Papa cocida c180;Espinaca cocida =100;Cebolla =30;Aceite de oliva =5
Tacos de pollo con palta|alm,cen|Pechuga de pollo cocida p120;Tortilla de trigo c90/45;Tomate =80;Lechuga =30;Palta =40
Cazuela de pollo|alm|Pechuga de pollo cocida p130;Papa cocida c150;Choclo cocido =80;Zapallo cocido =100;Arroz blanco cocido =40;Zanahoria =30`.split('\n').map((l,i)=>{const[n,t,q]=l.split('|');return{id:'h'+i,n,t:t.split(','),ings:q.split(';').map(x=>{const m=x.match(/^(.+) ([pc=]?)(\d+)(?:\/(\d+))?$/),f=POR[m?.[1]];if(!f)throw Error('Ingrediente desconocido: '+x);return{f,r:m[2],g:+m[3],s:+m[4]||(m[2]==='c'?10:5)}})}});

// Receta o comida guardada: es una sola preparación y sube o baja completa
export const deReceta=f=>({id:'r:'+f.id,n:f.n,t:[],ings:[{f,r:'',g:f.por[0].g,s:5}]});
// Alimentos que se sirven por unidad o media unidad, como huevos y pan
const PASO={};PLATOS.forEach(p=>p.ings.forEach(x=>{if(x.s>=25)PASO[x.f.n]=x.s}));
export const deCombo=c=>({id:'c:'+c.id,n:c.n,t:[],ings:c.items.map(x=>{const z=100/x.g;return{f:{n:x.n,b:x.b,u:x.u,k:x.k*z,p:x.p*z,c:x.c*z,f:x.f*z,...(x.fid?{fid:x.fid}:{})},r:x.fid==='delivery'?'=':'',g:x.g,s:PASO[x.n]&&x.g%PASO[x.n]===0?PASO[x.n]:x.g<20?1:5}})});

// Preparación que propone la inteligencia artificial, con los alimentos de l: [{f, g}], g lo que hay. No pasa si usa algo que no está en l o si sus pasos nombran un alimento que no lleva
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),VAGAS=/^(pechuga|lomo|posta|molida|magra|cocid|crud|enter|blanc|natural|azucar|agua|escurrid|conserva|descremad|semidescremad|oliva|hojuelas|griego|molde|integral|salsa|verdes|polvo|suero|casero|clara|grasa|unidad|marca|light|seco|laminad|rallad|picad|molid|fresc|congelad)/,
// Lo mismo para los nombres y pasos en inglés
VAGE=/^(breast|loin|round|ground|lean|cooked|boiled|raw|whole|white|natural|plain|sugar|water|drained|canned|skim|low|semi|olive|rolled|roll|greek|sliced|wheat|sauce|green|black|sweet|powder|whey|protein|homemade|pound|fat|unit|brand|light|dry|dried|flour|grated|chopped|minced|fresh|frozen|free|and|with|without|for|the|in|no)$/,DOBE=/^(mix|mixture|paste|cream|tortilla|puree|mash|soup|salad|toast|smoothie|broth|batter)$/,
uno=w=>w.replace(/ies$/,'y').replace(/(o|x|ch|sh|ss)es$/,'$1').replace(/([^s])s$/,'$1'),simple=s=>EN?llano(s).replace(/yoghurt/g,'yogurt').replace(/[a-zñ]+/g,uno):llano(s).replace(/yogurt/g,'yogur'),
// También son un verbo o un plato (mezcla, pasa por la sartén, tortilla de papa): no bastan para saber que se usa el alimento
DOBLES=/^(mezcla|mix|pasa|crema|tortilla|pure|sopa|ensalada|tostada|batido|caldo)s?$/;
const claves=n=>{if(EN){const t=simple($n(n)),p=t.split(/[^a-zñ]+/).filter(w=>w.length>2&&!VAGE.test(w)&&(w!=='oil'||!/\b(in|with|without|no) (\w+ )?oil/.test(t))),u=p.filter(w=>!DOBE.test(w));return u.length?u:p}const p=llano(n).replace(/yogurt/g,'yogur').split(/[^a-zñ]+/).filter((w,i)=>w.length>3&&!VAGAS.test(w)&&(w!=='aceite'||!i)),u=p.filter(w=>!DOBLES.test(w)).map(w=>w.replace(/e?s$/,''));return u.length?u.includes('quesillo')?[...u,'queso']:u:p};
// Qué tan lejos queda un plato de lo que falta para esa comida. Pesan más las kcal y la proteína que falta
export const lejos=(m,t)=>2*Math.abs(m.k-t.k)/Math.max(100,t.k)+(m.p<t.p?1.5:.3)*Math.abs(m.p-t.p)/Math.max(15,t.p)+.5*Math.abs(m.c-t.c)/Math.max(20,t.c)+.5*Math.abs(m.f-t.f)/Math.max(10,t.f);
// Mueve cada cantidad entre 0,6 y 1,6 veces la propuesta, sin pasar de lo que hay, para acercar el plato a esa meta
const cuadra=(ings,t,hay)=>{const o=ings.map(x=>x.g);for(let n=0;n<200;n++){let e=lejos(aporte(ings),t)-1e-6,q=null;ings.forEach((x,i)=>{for(const g of[x.g-x.s,x.g+x.s]){if(g<Math.max(x.s,o[i]*.6)||g>Math.min(600,hay[i],o[i]*1.6))continue;const y=lejos(aporte(ings.map((z,j)=>j===i?{...z,g}:z)),t);if(y<e){e=y;q=[i,g]}}});if(!q)break;ings[q[0]]={...ings[q[0]],g:q[1]}}return ings};
export const dePropuesta=(r,l,meta)=>{const n=String(r?.n||'').trim().slice(0,80),t=new Map;for(const[j,g]of Array.isArray(r?.i)?r.i:[]){if(!l[j-1]||!(g>0)||t.has(j))return null;t.set(j,g)}
const pa=pasos(r?.p),dice=simple([n,...pa].join(' ')),usa=[...t.keys()].map(j=>claves(l[j-1].f.n)).flat(),resto=[...t.keys()].reduce((s,j)=>s.replaceAll(simple($n(l[j-1].f.n)),' '),dice);
// Un chorrito de aceite que solo está en los pasos se anota, para que sus kcal cuenten. Cualquier otro alimento sin anotar descarta la preparación
for(const[j,x]of l.entries()){if(t.has(j+1))continue;const w=claves(x.f.n).find(w=>!usa.includes(w)&&new RegExp(`\\b${w}(e?s)?\\b`).test(resto));if(w===(EN?'oil':'aceite')){t.set(j+1,5);usa.push(w)}else if(w)return null}
const ings=[...t].map(([j,g])=>{const{f,g:hay}=l[j-1],s=PASO[f.n]<=hay?PASO[f.n]:Math.min(g,hay)<20?1:5;return{f:cleanFood(f),r:'',g:Math.min(600,Math.max(s,Math[g>=hay?'floor':'round'](Math.min(g,hay)/s)*s)),s,mx:Math.floor(hay*100)/100}});if(meta)cuadra(ings,meta,[...t.keys()].map(j=>l[j-1].g));const k=aporte(ings).k,min=x=>l.reduce((s,y)=>s.replaceAll($n(y.f.n),$n(y.f.n).toLowerCase()),x).replace(/^\p{L}/u,c=>c.toUpperCase());return n&&pa.length&&ings.length&&k>=30&&k<=1800?{n,ings,pa:pa.map(min)}:null};

// Comidas que se repiten. dias: [{d, items}] de una misma comida, del más reciente al más antiguo.
// Dos días son la misma comida si comparten al menos el 60 % de los alimentos. Devuelve el día más reciente de cada grupo y cuántos días suma
const clave=x=>(x.n+'|'+(x.b||'')).toLowerCase();
export const habituales=dias=>{const G=[];for(const{d,items}of dias){const s=new Set(items.map(clave));if(!s.size)continue;const g=G.find(g=>{const c=[...s].filter(x=>g.s.has(x)).length;return c/(s.size+g.s.size-c)>=.6});g?g.n++:G.push({d,s,n:1})}return G.filter(g=>g.n>1).sort((a,b)=>b.n-a.n).map(({d,n})=>({d,n}))};
export const mismos=(a,b)=>{const s=new Set(a.map(clave)),t=new Set(b.map(clave));return s.size===t.size&&[...s].every(x=>t.has(x))};
// Lo habitual se propone en la cantidad que la persona suele comer
export const fija=pl=>pl?.hab?{...pl,ings:pl.ings.map(x=>({...x,r:'='}))}:pl;

const lim=(x,a,b)=>Math.min(b,Math.max(a,x)),red=(g,s,min=s)=>Math.max(min,Math.round(g/s)*s);
export const aporte=l=>sum(l.map(x=>calc(x.f,x.g)));
export const esPrincipal=pl=>pl.ings.some(x=>x.r==='p');
// Topes de una porción servida, para no proponer platos que nadie comería
const MIN_P=50,MAX_P=250,MIN_C=50,MAX_C=350;
const tope=x=>x.mx?Math.max(Math.min(x.s,x.mx),Math.floor(x.mx/x.s+1e-9)*x.s):1/0;
const escala=(pl,k)=>{const fijo=aporte(pl.ings.filter(x=>x.r==='=')).k,v=aporte(pl.ings.filter(x=>x.r!=='=')).k,z=v?lim((k-fijo)/v,.5,2):1;return pl.ings.map(x=>({f:x.f,g:x.r==='='?x.g:Math.min(tope(x),red(x.g*z,x.s))}))};
const resuelve=(pl,k,p)=>{const P=pl.ings.find(x=>x.r==='p'),C=pl.ings.find(x=>x.r==='c'),F=aporte(pl.ings.filter(x=>x.r==='=')),K=k-F.k,Q=p-F.p,a=[P.f.k/100,P.f.p/100],b=[C.f.k/100,C.f.p/100],D=a[0]*b[1]-b[0]*a[1];
const mp=Math.max(MIN_P,P.g*.6);let x=lim(D?(K*b[1]-b[0]*Q)/D:P.g,mp,MAX_P),y=(K-x*a[0])/b[0];if(y<MIN_C){y=MIN_C;x=lim((K-y*b[0])/a[0],mp,x)}
x=red(x,P.s);y=lim((K-x*a[0])/b[0],MIN_C,Math.min(MAX_C,C.g*2));y=red(y,C.s);return pl.ings.map(i=>({f:i.f,g:i===P?x:i===C?y:i.g}))};

// Reparte lo que queda del día entre las comidas pendientes de una persona.
// slots: [{w, pl}], con w el peso de la comida y pl el plato, o null si aún no se elige y hay que reservarle espacio.
export const reparte=(slots,meta)=>{const W=slots.reduce((a,s)=>a+s.w,0)||1,K=Math.max(0,meta.k),Q=Math.max(0,meta.p),out=slots.map(()=>null);let k=K,p=Q;
slots.forEach((s,i)=>{if(!s.pl){k-=K*s.w/W;p-=Q*s.w/W}else if(!esPrincipal(s.pl)){out[i]=escala(s.pl,K*s.w/W);const m=aporte(out[i]);k-=m.k;p-=m.p}});
let w=slots.reduce((a,s)=>a+(s.pl&&esPrincipal(s.pl)?s.w:0),0);
slots.forEach((s,i)=>{if(!s.pl||!esPrincipal(s.pl))return;const z=s.w/(w||1);out[i]=resuelve(s.pl,k*z,p*z);const m=aporte(out[i]);k-=m.k;p-=m.p;w-=s.w});
// Si los topes dejaron kcal sin asignar, se suman a las comidas livianas
if(k>30)slots.forEach((s,i)=>{if(!s.pl||esPrincipal(s.pl)||k<=30)return;const a=aporte(out[i]).k,n=escala(s.pl,a+k),b=aporte(n).k;if(b>a&&b-a<=k+30){out[i]=n;k-=b-a}});return out};

// Comidas activas del día. t: 'dos' once y cena, 'once' solo once, 'cena' solo cena. El peso de la que se omite pasa a la otra
export const activas=(meals,t)=>{const w=id=>meals.find(m=>m.id===id)?.pct||0,no=t==='once'?'cen':t==='cena'?'onc':'';return meals.filter(m=>m.id!==no).map(m=>({id:m.id,w:Math.max(1,m.pct+(no&&m.id===(no==='cen'?'onc':'cen')?w(no):0))}))};
export const sirve=(pl,m,t)=>pl.t.includes(m==='onc'&&t==='once'?'onc+':m);

// Ordena platos para una comida. gente: [{slots, meta, i}], i es la posición de la comida en slots. visto: veces que cada plato aparece cerca
export const ideas=(platos,gente,visto={})=>platos.map(pl=>{let e=(visto[pl.id]||0)*.12;const por=gente.map(g=>{const s=g.slots.map((x,j)=>j===g.i?{...x,pl}:x),W=s.reduce((a,x)=>a+x.w,0)||1,r=reparte(s,g.meta);let k=0,p=0;s.forEach((x,j)=>{const m=r[j]?aporte(r[j]):{k:g.meta.k*x.w/W,p:g.meta.p*x.w/W};k+=m.k;p+=m.p});
const B=Math.max(300,g.meta.k*s[g.i].w/W);e+=Math.abs(k-Math.max(0,g.meta.k))/B+.6*Math.max(0,g.meta.p-p)/Math.max(20,g.meta.p);return r[g.i]});return{pl,por,e}}).sort((a,b)=>a.e-b.e);

// De cocido a lo que se saca del paquete. Rendimientos aproximados
export const CRUDO={'Pechuga de pollo cocida':['Pollo crudo',1.38],'Pechuga de pavo cocida':['Pavo crudo',1.38],'Posta de vacuno magra cocida':['Posta cruda',1.4],'Carne molida 10 % grasa cocida':['Carne molida cruda',1.35],'Lomo de cerdo cocido':['Lomo de cerdo crudo',1.38],'Merluza cocida':['Merluza cruda',1.25],'Salmón cocido':['Salmón crudo',1.2],'Arroz blanco cocido':['Arroz seco',.36],'Fideos cocidos':['Fideos secos',.44],'Quinoa cocida':['Quinoa seca',.33],'Mote cocido':['Mote seco',.4],'Lentejas cocidas':['Lentejas secas',.34],'Porotos cocidos':['Porotos secos',.38],'Garbanzos cocidos':['Garbanzos secos',.44],'Papa cocida':['Papas crudas y peladas',1]};
export const cocinar=platos=>{const t={};platos.flat().forEach(x=>{const c=CRUDO[x.f.n];if(c)t[c[0]]=(t[c[0]]||0)+x.g*c[1]});return Object.entries(t).map(([n,g])=>({n,g:Math.ceil(g/10-1e-9)*10}))};

// Gramos en medida casera (2 huevos, ½ taza), solo si calza con enteros o medios. Si no, devuelve vacío y se muestran los gramos
const plural=w=>/ón$/.test(w)?w.slice(0,-2)+'ones':/[aeiouáéíóú]$/i.test(w)?w+'s':w+'es';
export const medida=(f,g)=>{for(const p of[...(f.por||[]),...(POR[f.n]?.por||[])]){if(!(p.g>1)||p.n==='media'||!/^[a-záéíóúñü ]+$/i.test(p.n))continue;const q=Math.round(g/p.g*2)/2;if(q<.5||q>12||Math.abs(q*p.g-g)>g*.05)continue;if(EN){const e=Math.floor(q);return`${e||''}${q%1?'½':''} ${/^unidad/.test(p.n)?$c(f.n,q>1?2:1):$u(p.n,q>1?2:1)}`}const n=p.n.replace(/^unidad( mediana)?/,f.n.split(/[ ,]/)[0].toLowerCase()),e=Math.floor(q);return`${e||''}${q%1?'½':''} ${q>1?n.split(' ').map(plural).join(' '):n}`}return''};

// Validación del menú que llega en un respaldo
const id=x=>typeof x==='string'&&/^[\w-]{1,64}$/.test(x),ref=x=>typeof x==='string'&&/^(h\d{1,3}|[rcx]:[\w-]{1,64}|u:\d{4}-\d\d-\d\d:[\w-]{1,20})$/.test(x),TT=['dos','once','cena'],nn=(x,m)=>typeof x==='number'&&x>=0&&x<=m;
// Contenido de un plato que viene de otro teléfono. a es quien lo come seguido, para mantener su cantidad
export const cleanPlato=x=>{if(!x||typeof x!=='object'||!Array.isArray(x.ings)||!x.ings.length||x.ings.length>60)return null;const n=String(x.n||'').trim().slice(0,80),ings=x.ings.map(i=>{const f=cleanFood(i?.f);return f&&nn(i.g,2e4)&&i.g>0?{f,g:Math.round(i.g*100)/100,s:nn(i.s,500)&&i.s>0?i.s:5,r:/^[a-z=]{0,3}$/.test(i.r)?i.r:'',...(nn(i.mx,2e4)&&i.mx>0?{mx:i.mx}:{})}:null});return!n||ings.includes(null)?null:{n,ings,...(id(x.a)?{a:x.a}:{}),...(pasos(x.pa).length?{pa:pasos(x.pa)}:{})}};
// ad: el plato se eligió cuando esa comida ya tenía algo comido, así que se suma en vez de darse por reemplazado
export const cleanSlot=s=>{if(!s||!id(s.id)||!ref(s.pl))return null;const x=cleanPlato(s.x);return{id:s.id,pl:s.pl,n:String(s.n||'').slice(0,80),...(x?{x}:{}),...(s.ad?{ad:1}:{})}};
const slot=s=>cleanSlot(s)?{...cleanSlot(s),...(s.su&&nn(s.su.k,1e4)&&nn(s.su.p,1e3)?{su:{k:s.su.k,p:s.su.p}}:{})}:null;
const lista=(o,nulos)=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,12).map(([k,v])=>[k,v===null&&nulos?null:slot(v)||undefined]).filter(([k,v])=>id(k)&&v!==undefined));
export const cleanMenu=x=>({d:x.d,t:TT.includes(x.t)?x.t:'dos',m:lista(x.m),yo:{...(TT.includes(x.yo?.t)?{t:x.yo.t}:{}),m:lista(x.yo?.m,true)},...(x.ex&&nn(x.ex.k,1e4)&&nn(x.ex.p,1e3)?{ex:{k:x.ex.k,p:x.ex.p}}:{})});
export const cleanPar=p=>p&&typeof p.n==='string'&&p.n.trim()&&nn(p.k,1e4)&&p.k>=500&&nn(p.p,500)?{n:p.n.trim().slice(0,30),k:p.k,p:p.p,...(Array.isArray(p.g)&&p.g.length===7&&p.g.every(x=>x&&nn(x.k,1e4)&&nn(x.p,2e3))?{g:p.g.map(x=>({k:x.k,p:x.p}))}:{})}:null;
export const TARDE=TT;
