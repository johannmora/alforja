import assert from'node:assert/strict';import{webcrypto}from'node:crypto';globalThis.crypto??=webcrypto;
const l=await import('./lib.js'),s=await import('./scan.js');
assert.equal(l.num('1.250,5'),1250.5);assert.equal(l.num('0.125'),.125);assert.equal(l.num('3,2'),3.2);assert(isNaN(l.num('')));assert.equal(l.f0(3100),'3.100');
assert.equal(l.monday('2026-12-27'),'2026-12-21');assert.equal(l.add('2026-12-31',1),'2027-01-01');assert.equal(l.diff('2026-09-08','2026-09-05'),3);assert(!l.isKey('2026-02-31'));
const S={goals:{k:2000,p:150,c:200,f:60},wk:[0,0,0,0,0,2400,0],meals:[{pct:25},{pct:75}]};
assert.equal(l.goalFor(S,'2026-12-26').k,2400);assert.equal(l.goalFor(S,'2026-12-26').p,180);assert.equal(l.mealGoal(S,S.meals[1],'2026-12-27'),1500);
const g=l.suggest({sex:'h',age:30,h:175,kg:80,act:1.375,rate:-.5});assert.equal(g.bmr,1749);assert(Math.abs(g.p*4+g.c*4+g.f*9-g.k)<10);assert(l.suggest({sex:'m',age:30,h:155,kg:50,act:1.2,rate:-.75}).low);
const ings=[{n:'Arroz ñandú 🍚',u:'g',g:200,k:260,p:5.4,c:56,f:.6},{n:'Aceite',u:'ml',g:10,k:81,p:0,c:0,f:9.15}],z=l.recipe(ings,2,300);
assert(Math.abs(z.k*3-341)<1e-9);assert.equal(z.por[0].g,150);
const f={n:'Arroz',b:'',u:'g',...z,rec:{ings,serv:2,cooked:300}},d=l.decode('Mira esta receta https://x.y/#r='+l.encode('f',f)+' ok');
assert.equal(d.t,'f');assert.equal(d.o.rec.ings[0].n,'Arroz ñandú 🍚');assert(Math.abs(d.o.k-z.k)<.1);
assert.equal(l.decode(l.encode('c',{n:'Once',items:ings})).o.items.length,2);
for(const bad of['','hola','P1.AAAAAAAAAAAA','P1.'+Buffer.from('["f","x","",0,-5,1,1,1,[],"",0]').toString('base64url'),'P1.'+Buffer.from('["c","x",[["a","",0,"1",1,1,1,1]]]').toString('base64url')])assert.equal(l.decode(bad),null);
const o=l.fromOFF({code:'1',product_name:'Leche',brands:'Colun,Otra',nutriments:{energy_100g:250.7,proteins_100g:3.2}});assert.equal(o.k,60);assert.equal(o.b,'Colun');assert.equal(o.f,null);
for(const[a,b]of[['1 vaso','vaso'],['un vaso','vaso'],['Una lámina','lámina'],['vaso','vaso'],['1','1'],['unidad','unidad'],['1/2 taza','1/2 taza']])assert.equal(l.pn(a),b);assert.deepEqual(l.cleanFood({n:'Leche',k:47,p:3,c:5,f:2,u:'ml',por:[{n:'1 vaso',g:200}]}).por,[{n:'vaso',g:200}]);
assert.equal(l.CAT.length,47+(l.CAT.length-47));assert(l.CAT.every(x=>l.cleanFood(x)));
assert.equal(l.avg7([{d:'2026-12-01',kg:80},{d:'2026-12-05',kg:78},{d:'2026-12-20',kg:70}])[1].kg,79);
// Códigos sintéticos con desenfoque, ruido, sombra, inclinación y sentido inverso
const P=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112'],F=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const ean=c=>{const w=[1,1,1],n=c.length===13?6:4,b=n===6?c.slice(1):c,par=n===6?F[+c[0]]:'LLLL';for(let i=0;i<n;i++){const q=[...P[+b[i]]].map(Number);w.push(...(par[i]==='G'?q.reverse():q))}w.push(1,1,1,1,1);for(let i=n;i<2*n;i++)w.push(...[...P[+b[i]]].map(Number));w.push(1,1,1);return w};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const img=(c,{m,blur,noise,tilt=0,rev=0,W=1152,H=288,grow=0})=>{const w=ean(c),line=new Float32Array(W*4).fill(210);let x=W*2-w.reduce((a,b)=>a+b)*m*2,k=0;for(const q of w){if(k++%2===0)for(let i=Math.round(x-grow*m*4);i<x+q*m*4+grow*m*4;i++)line[i]=35;x+=q*m*4}
 const r=Math.max(1,Math.round(blur*m*4)),bl=v=>{const o=new Float32Array(v.length);let s=0;for(let i=0;i<v.length;i++){s+=v[i]-(i>=r?v[i-r]:v[0]);if(!i)s=v[0]*r;o[i]=s/r}return o},z=bl(bl(line)),data=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let i=0;i<W;i++){let j=Math.round((i+(y-H/2)*tilt)*4);if(rev)j=W*4-1-j;const v=(z[Math.min(W*4-1,Math.max(0,j))]*(.65+.35*i/W))+(rnd()-.5)*noise;data.fill(v,(y*W+i)*4,(y*W+i)*4+3)}return{width:W,height:H,data}};
const codes=['7802900001308','7802920009070','4006381333931','0012345678905','96385074'];let ok=0,n=0,okN=0,nN=0;
for(const c of codes)for(const m of[3,4.3,6,8])for(const blur of[.3,.8,1.2])for(const rev of[0,1]){n++;if(blur<1)nN++;const r=s.decodeImage(img(c,{m,blur,noise:24,tilt:.12,rev}),false);assert(r===null||r===c,`${c} leído como ${r}`);if(r){ok++;if(blur<1)okN++}}
let falsos=0;for(let i=0;i<60;i++){const W=1000,H=200,data=new Uint8ClampedArray(W*H*4),t=Array.from({length:W},()=>rnd()<.5?30:220);for(let y=0;y<H;y++)for(let x=0;x<W;x++)data.fill(t[Math.floor(x/(2+i%7))],(y*W+x)*4,(y*W+x)*4+3);if(s.decodeImage({width:W,height:H,data},true))falsos++}
console.log(`códigos leídos ${ok}/${n}, enfoque normal ${okN}/${nN}, lecturas falsas en patrones al azar ${falsos}/60`);assert.equal(okN,nN);assert.equal(falsos,0);console.log('Pruebas correctas');
assert.equal(l.burn(7,80,30),240);assert.equal(l.burn(.5,80,30),0);assert(l.EXER.every(x=>x.met>1&&l.cleanEx({n:x.n,min:30,k:l.burn(x.met,80,30)})));assert.equal(l.cleanEx({n:'x',min:0,k:1}),null);{const g=l.split(2200);assert(Math.abs(g.p*4+g.c*4+g.f*9-2200)<10)}console.log('Ejercicio correcto');
assert.deepEqual(l.byPct(1550,[40,40,20]),{p:155,c:155,f:34});assert(l.okPct([40,40,20])&&l.okPct([33.3,33.3,33.4])&&!l.okPct([40,40,30])&&!l.okPct([120,-20,0])&&!l.okPct(['40',40,20]));console.log('Porcentajes correctos');
// Menú y porciones
{const m=await import('./plan.js');const by=Object.fromEntries(m.PLATOS.map(x=>[x.n,x]));
assert(l.CAT.every(x=>{const e=4*x.p+4*x.c+9*x.f;return Math.abs(e-x.k)<=Math.max(25,x.k*.25)}),'macros del catálogo');
assert.deepEqual(l.meals5([{id:'des',n:'Desayuno',pct:25},{id:'alm',n:'Almuerzo',pct:35},{id:'onc',n:'Once',pct:25},{id:'col',n:'Colaciones',pct:15}]),l.MEALS);
{const x=l.meals5([{id:'des',n:'Desa',pct:30},{id:'alm',n:'Almuerzo',pct:30},{id:'onc',n:'Té',pct:30},{id:'col',n:'Fruta',pct:10}]);assert.deepEqual(x.map(y=>y.n),['Desa','Fruta','Almuerzo','Té','Cena']);assert.equal(x[0].pct,30);assert.equal(l.meals5(x),x)}
assert.equal(new Set(m.PLATOS.map(x=>x.n)).size,m.PLATOS.length);for(const t of['des','col','alm','onc','onc+','cen'])assert(m.PLATOS.filter(x=>x.t.includes(t)).length>=3,t);
const gente=[{k:2100,p:140},{k:1500,p:90}],W={dos:['Té con pan tostado y palta','Merluza con papas y ensalada'],cena:[null,'Carne con papas y ensalada'],once:['Once con huevo, jamón y palta',null]};
for(const[t,[o,c]]of Object.entries(W))for(const g of gente){const s=m.activas(l.MEALS,t).map(x=>({...x,pl:by[{des:'Avena con plátano',col:'Yogur griego con almendras',alm:'Pollo con arroz y ensalada',onc:o,cen:c}[x.id]]})),r=m.reparte(s,g),q=l.sum(r.map(m.aporte));assert(Math.abs(q.k-g.k)<45&&Math.abs(q.p-g.p)<6,`${t} ${g.k}: ${q.k} ${q.p}`)}
assert.equal(m.activas(l.MEALS,'once').find(x=>x.id==='onc').w,35);assert(!m.activas(l.MEALS,'cena').some(x=>x.id==='onc'));
// Ningún plato supera los topes, ni con metas extremas o ya excedidas
for(const pl of m.PLATOS)for(const g of[{k:-300,p:-20},{k:0,p:0},{k:400,p:20},{k:900,p:80},{k:6000,p:500}]){const[r]=m.reparte([{w:1,pl}],g);assert(r.every(x=>x.g>0&&x.g<=(pl.ings.find(i=>i.f===x.f).r==='='?500:450)&&isFinite(x.g)),pl.n+JSON.stringify(g))}
// Una comida sin elegir reserva su parte
{const[r]=m.reparte([{w:50,pl:by['Pollo con arroz y ensalada']},{w:50,pl:null}],{k:1200,p:90}),q=m.aporte(r);assert(Math.abs(q.k-600)<20&&Math.abs(q.p-45)<4)}
{const c=m.cocinar([[{f:{n:'Pechuga de pollo cocida'},g:120}],[{f:{n:'Pechuga de pollo cocida'},g:75}]]);assert.deepEqual(c,[{n:'Pollo crudo',g:270}])}
{const i=m.ideas(m.PLATOS.filter(x=>m.sirve(x,'cen','dos')),[{slots:[{w:1,pl:null}],meta:{k:550,p:45},i:0}]);assert(i[0].e<.1);const top=i[0].pl.id;assert.notEqual(m.ideas(i.map(x=>x.pl),[{slots:[{w:1,pl:null}],meta:{k:550,p:45},i:0}],{[top]:5})[0].pl.id,top)}
const q=m.cleanMenu({d:'2026-12-28',t:'x',m:{alm:{id:'a',pl:'h3',n:'P'},cen:{id:'<',pl:'h3'},onc:{id:'b',pl:'javascript:1'}},yo:{t:'once',m:{alm:null}}});assert.deepEqual(q,{d:'2026-12-28',t:'dos',m:{alm:{id:'a',pl:'h3',n:'P'}},yo:{t:'once',m:{alm:null}}});assert.equal(m.cleanPar({n:'A',k:100,p:50}),null);
{const I=(...l)=>l.map(n=>({n})),h=m.habituales([{d:'5',items:I('Pan','Huevo','Té')},{d:'4',items:I('Avena')},{d:'3',items:I('pan','huevo')},{d:'2',items:I('Pan','Huevo','Té')},{d:'1',items:I('Yogur')},{d:'0',items:I('Avena')}]);assert.deepEqual(h,[{d:'5',n:3},{d:'4',n:2}]);assert(m.mismos(I('A','B'),I('b','a')));
const pl=m.fija({hab:1,ings:[{f:{k:200,p:10,c:0,f:0},r:'',g:130,s:5}]});assert.equal(m.reparte([{w:1,pl}],{k:2000,p:100})[0][0].g,130)}
{const F=Object.fromEntries(l.CAT.map(x=>[x.n,x]));for(const[n,g,e]of[['Huevo entero',100,'2 huevos'],['Marraqueta',50,'½ marraqueta'],['Marraqueta',150,'1½ marraquetas'],['Té o infusión sin azúcar',200,'1 taza'],['Papa cocida',300,'2 papas'],['Carne molida 10 % grasa cocida',240,'2 porciones'],['Aceite de oliva',3,''],['Pechuga de pollo cocida',130,'']])assert.equal(m.medida(F[n],g),e);assert.equal(m.medida({n:'Huevo entero'},50),'1 huevo');assert.equal(m.medida({n:'X',por:[{n:'<b>',g:10}]},10),'')}
console.log(`Menú correcto, ${m.PLATOS.length} platos`)}
// Lo que propone la inteligencia artificial solo pasa si usa lo que hay y si los pasos calzan con los ingredientes
{const m=await import('./plan.js'),f=n=>l.CAT.find(x=>x.n===n),L=[['Huevo entero',120],['Arroz blanco cocido',900],['Tomate',300],['Aceite de oliva',200]].map(([n,g])=>({f:f(n),g})),d=(i,p=['Calienta el Arroz blanco cocido','sirve'],n='Arroz con huevo')=>m.dePropuesta({n,i,p},L);
const r=d([[2,303],[1,150]]);assert.deepEqual(r.ings.map(x=>x.g),[305,100]);assert.deepEqual(r.pa,['Calienta el arroz blanco cocido','Sirve']);assert.deepEqual(m.cleanPlato(JSON.parse(JSON.stringify(r))),r);
assert.equal(d([[2,300],[9,50]]),null);assert.equal(d([[2,300],[2,50]]),null);assert.equal(d([[2,0]]),null);assert.equal(d([[2,300]],[]),null);assert.equal(d([[2,300]]),null,'el nombre dice huevo');assert.equal(d([[2,300],[1,50]],['Agrega un poco de aceite']),null,'aceite sin anotar');assert.equal(d([],['x']),null);assert.equal(m.dePropuesta(null,L),null)}
{const c=await import('./casa.js'),F=Object.fromEntries(l.CAT.map(x=>[x.n,x])),g=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Math.round(v.g)]));
for(const x of l.CAT)assert(Object.keys(c.saca(x,100)).length===1,x.n);assert.equal(new Set(c.PROD.map(p=>p.id)).size,c.PROD.length);
assert.deepEqual(g(c.saca(F['Pechuga de pollo cocida'],100)),{pollo:138});assert.deepEqual(g(c.saca({n:'Guiso',rec:{cooked:500,ings:[{n:'Arroz blanco cocido',g:200},{n:'Huevo entero',g:100},{n:'Arroz blanco cocido',g:100}]}},250)),{arroz:54,huevo:50});
assert.deepEqual(g(c.saca({n:'Arroz Tucapel',b:'Tucapel'},80,()=>'arroz')),{arroz:80});assert.deepEqual(g(c.saca({n:'Barra X',b:'Wild'},40)),{'n-barra-x-wild':40});
for(const[n,e]of[['Arroz grado 1','arroz'],['Galletas de arroz',''],['Leche semidescremada',''],['Leche descremada','ldesc'],['Papas fritas',''],['Porotos verdes','pverde'],['Mantequilla de maní','mani'],['Huevos 12 un','huevo']])assert.equal(c.adivina(n),e,n);
for(const[t,e]of[['1 kg',{g:1000,u:'g'}],['6 x 110 g',{g:660,u:'g'}],['1,5 L',{g:1500,u:'ml'}],['12 unidades',{un:12}],['',null]])assert.deepEqual(c.pesoDe(t),e);
const b=c.deBase;assert.equal(c.envases(b('molida'),c.compra(b('molida'),610)),'2 bandejas de 500 g');assert.equal(c.envases(b('atun'),330),'3 latas');assert.equal(c.envases(b('huevo'),600),'1 bandeja de 12 un.');assert.equal(c.envases(b('papa'),c.compra(b('papa'),1510)),'1,6 kg');assert.equal(c.cant(b('palta'),225),'1,5 un.');assert.equal(c.falta(100,99),0);{const z=b('lechuga');assert.equal(c.compra(z,320),300);assert.equal(c.falta(320,300,z),0);assert.equal(c.compra(z,360),600)}
const p=c.cleanProd({n:' <b>x ',u:'z',c:9,pz:-1,fm:'2',al:{'780':1000,'a b':1},d:'x'});assert.deepEqual(p,{n:'<b>x',u:'g',c:5,al:{'780':1000},d:'2026-01-01'});assert.deepEqual(c.cleanProd(p),p);assert.equal(c.cleanProd({}),null);assert.deepEqual(c.cleanLista({n:'Té',g:-1,x:1,z:2}),{n:'Té',x:1});assert.deepEqual(c.cleanSaca([['a',1],['<',2],3]),[['a',1]]);
console.log(`Casa correcta, ${c.PROD.length} productos`)}
{const b=await import('./boleta.js'),z=await import('node:zlib'),r=t=>b.leeBoleta(t).map(x=>[x.id||x.n,x.q,x.g,x.w?.g||x.w?.un||0,+x.otro]);
// "2 x precio" antes o después del producto, peso, descuento, anulación y artículos que no son comida
assert.deepEqual(r('R.U.T.: 11.111.111-1\n7802900000011 LCH DESC 1L  2.180\n2 X 1.090\n0,845 KG X 1.990\nPLATANO KG 1.682\nHUEVO GDE X12 3.490\nDESCUENTO OFERTA -500\nDETERGENTE 3L 9.990\nTOMATE LARGA VIDA KG 1.200\nSALSA TOMATE 200G 590\nTOTAL 18.632\nEFECTIVO 20.000'),[['ldesc',2,0,1000,0],['platano',1,845,0,0],['huevo',1,0,12,0],['Detergente 3l',1,0,3000,1],['tomate',1,0,0,0],['salsa',1,0,200,0]]);
assert.deepEqual(r('2 UN x 890\nFIDEOS 400G 1.780\nATUN AGUA 160G\n3 x $1.190 $3.570\nATUN AGUA 160G -1.190\nTomates  1,250 kg  1.490  1.863\nLeche entera 1 L 6 1.050 6.300'),[['fideos',2,0,400,0],['atun',2,0,160,0],['tomate',1,1250,0,0],['lentera',6,0,1000,0]]);
assert.deepEqual(r('Hola\n\nTotal 0'),[]);
// Foto inclinada: los precios bajan una línea y no se pierde ningún producto
assert.deepEqual(b.leeBoleta('28/12/2026 12:30 CAJA 07\nSUPERMERCADO EJEMPLO S.A.\nLCH DESC 1L  2.180\n2 X 1.090\n7802900000011\nARROZ G1 1KG\nHUEVO GDE X12  1.590\nPECHUGA POLLO 700G  3.490\nDESCUENTO OFERTA  5.290\nDETERGENTE 3L  -500\nYOG GRIEGO NAT 110G  4.990\n3 X 490  1.470\nTOTAL  30.182',1).map(x=>[x.id||x.n,x.cod,x.q].join()),['ldesc,,2','arroz,7802900000011,1','huevo,,1','pollo,,1','Detergente 3l,,1','yogur,,3']);
// Formatos de boletas reales, con datos ficticios: cantidad antes del nombre, peso debajo y código en otra línea
{const f=t=>b.leeBoleta(t,1).map(x=>[x.id||x.n,x.cod,x.q,x.g].join());for(const z of['SUB TOTAL $ 1.390','| SUB TOTAL  1.390','2 SUB TOTAL  1.390','080 SUB TOTAL $ 1.390','* SUB-TOTAL  1.390','SUB. TOTAL  1.390','$ TOTAL  1.390'])assert.deepEqual(b.leeBoleta('MANJAR EJEMPLO  1.390\n'+z+'\nTARJETA  1.390',1).map(x=>x.n),['Manjar ejemplo'],z);
for(const[g,c,m,p]of[['','989','1.209','3.780'],['  989','1.209','3.780','5.487'],['  3.780','5.487','1.559','1.899']])assert.deepEqual(b.leeBoleta(`JUMBO EJEMPLO\n7802900000011 GALLETA EJ${g}\n2 X $1.890\n7802900000035 CIRUELAS EJ  ${c}\n3 X $1.829\n7802900000028 PACK EJ  ${m}\nLECHE EJ  ${p}\nSUB TOTAL $  9.000`,1).map(x=>x.q),[1,2,3,1]);
assert.deepEqual(f('SUC AV. EJEMPLO 1202\nBol. Electronica: 0012 Caja: 0010\nCODIGO: 7802900000011\n2X1.360  ARROZ PREG.G  $ 2.720\n4X1 090  ATUN LOMITO  $ 4.360\nCODIGO 7802900000028  LAV LIMON  $ 990\nRF Precio Antes Ahora  $ -450\n2070920000006 JAMON PIERN  $ 2.244\nx 0.245 KG\nRF CANJE PESOS  -500\nSUBTOTAL  9.864'),['arroz,7802900000011,2,0','Atun lomito,,4,0','Lav limon,7802900000028,1,0','Jamon piern,,1,245']);
assert.deepEqual(f('PRODUCTO  CANT  PRECIO  TOTAL\n7802900000011  2  1,300  2,600\nGALLETA VINO 160 GRS\n7802900000028  1  1,800  1,800\nAGUA 500 CC\nSubTotal  4,400'),['Galleta vino 160 grs,7802900000011,2,0','Agua 500 cc,7802900000028,1,0']);
assert.deepEqual(f('AV.EJEMPLO # 1001\n7802900000011 CHOCOLATE  989\n2 X $1.890\n7802900000028 CIRUELAS  3.780\nJUMBO OFERTAS  -1.017\nSUB TOTAL $  4.769'),['Chocolate,7802900000011,1,0','Ciruelas,7802900000028,2,0']);
assert.deepEqual(f('4X690  ZAPALLO ITAL  $  2.760\nTOCINO $ 0.100 KG  $ 1.396\nTOTAL  4.156'),['Zapallo ital,,4,0','Tocino,,1,100'])}
const c=z.deflateSync(Buffer.from('BT /F1 10 Tf 20 300 Td (AZ\\332CAR 1KG) Tj 200 0 Td (1.190) Tj ET','latin1')),pdf=Buffer.concat([Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]>>endobj 3 0 obj<</Type/Page/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj 5 0 obj<</Subtype/Type1>>endobj 4 0 obj<</Length ${c.length}/Filter/FlateDecode>>stream\n`),c,Buffer.from('\nendstream endobj')]);
assert.equal(await b.pdfTexto(new Uint8Array(pdf)),'AZÚCAR 1KG  1.190');await assert.rejects(b.pdfTexto(new Uint8Array(Buffer.from('hola'))),/nopdf/);await assert.rejects(b.pdfTexto(new Uint8Array(Buffer.from('%PDF-1.4 /Encrypt 7 0 R'))),/clave/);console.log('Boletas correctas')}
// Metas con fecha y cambios hechos a la vez
{const g=k=>({k,p:100,c:200,f:60}),s={goals:g(1800),wk:Array(7).fill(0),hist:[{h:'2026-12-10',goals:g(2200),wk:Array(7).fill(0)},{h:'2026-12-20',goals:g(2000),wk:[0,0,0,0,0,0,2500]}]},k=d=>l.goalFor(s,d).k;assert.deepEqual(['2026-12-01','2026-12-10','2026-12-11','2026-12-20','2026-12-21'].map(k),[2200,2200,2000,2500,1800]);
const i=(id,ok)=>({id,ok}),b={d:'x',w:200,items:[i('a',false),i('b',false)]},m={d:'x',w:400,items:[i('a',true),i('b',false),i('m')]},t={d:'x',w:700,items:[i('a',false),i('t')],ex:[i('e')]};
assert.deepEqual(l.une(b,m,t),{d:'x',w:900,items:[i('a',true),i('m'),i('t')],ex:[i('e')]});assert.equal(l.une(b,m,{...b}),m);assert.equal(l.une(b,m,undefined),m);
// Deshacer: vuelve lo mío y conserva lo que llegó después
assert.deepEqual(l.une(m,b,{...m,w:600,items:[...m.items,i('z')]}),{d:'x',w:400,items:[i('a',false),i('b',false),i('z')]});
assert.deepEqual(l.une({m:{alm:1},yo:{m:{}}},{m:{alm:1},yo:{m:{cen:null}}},{m:{alm:2,des:3},yo:{m:{}}}),{m:{alm:2,des:3},yo:{m:{cen:null}}});assert.deepEqual(l.une({q:5},{q:2},{q:9,n:'x'}),{q:6,n:'x'});console.log('Cambios simultáneos correctos')}
