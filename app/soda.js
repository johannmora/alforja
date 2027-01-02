// Fuente de soda: completos, sándwiches, empanadas, chorrillana, salchipapas y lo que se toma. Sin interfaz. Se prueba con: node test.mjs
// Los gramos por centímetro y por sándwich son estimados, a partir de medidas de locales y marcas chilenas
import{EN,$d,$n}from'./idioma.js';
// Por 100 g: kcal, proteína, carbohidratos y grasas
const AL={pan:[259,9,48,3.5],frica:[285,8,52,5],marr:[270,9,56,1.2],molde:[265,9,49,3.5],vienesa:[271,12,4,23],veg:[190,16,9,10],vacuno:[216,27,0,12],lomo:[198,27,0,10],mechada:[220,28,2,11],ave:[165,31,0,3.6],papas:[301,3.4,38,15]};
// Ingredientes, del más al menos frecuente en una carta de 29 ases. [gramos por cm de largo, gramos en un sándwich de 13 cm, kcal, proteína, carbohidratos y grasas por 100 g]. La mayonesa depende de su tipo
export const ING={'Mayonesa':[1.6,26],'Tomate':[2.5,50,18,.9,3.9,.2],'Queso':[1.6,40,350,24,2,27],'Palta':[3.1,60,160,2,8.5,14.7],'Cheddar':[1.6,40,383,22,4,31],'Tocino':[.7,18,500,34,1,40],'Lechuga':[.8,15,17,1.2,2.9,.2],'Salsa BBQ':[1.2,25,168,.8,40,.6],'Cebolla caramelizada':[1.5,35,119,1.3,15,6],'Pepinillo':[1,20,20,.5,4,.2],'Champiñón':[1.8,40,70,3.5,4,4.5],'Aros de cebolla':[1.8,40,399,5,42,23.5],'Huevo':[2.4,50,192,13.6,.8,15],'Choclo':[1.5,35,96,3.4,18,1.5],'Aceitunas':[.7,15,145,1,4,14.5],'Porotos verdes':[1.6,40,35,1.9,7.9,.3],'Chucrut':[2,40,19,.9,4.3,.1],'Salsa americana':[1.6,30,60,.6,14,.3],'Cebolla morada':[1,20,40,1.1,9.3,.1],'Ají':[.6,10,40,2,8,.2],'Cebolla crispy':[.5,10,590,6,40,45],'Cebolla frita':[1.5,50,131,1.5,10,9.5],'Longaniza':[2,40,333,16,2,29],'Mostaza':[.6,10,62,3.7,5.8,3.3],'Ketchup':[.9,15,101,1,27,.1]};
export const MAY={Casera:[744,1,.5,82],Industrial:[678,1,2,74],Light:[297,1,8,29]},CANT={Poca:.6,Normal:1,Harta:1.6};
export const ESTI={'Italiano':['Tomate','Palta','Mayonesa'],'Completo':['Tomate','Mayonesa','Chucrut','Salsa americana'],'Dinámico':['Tomate','Palta','Mayonesa','Chucrut','Salsa americana'],'Barros Luco':['Queso'],'Palta':['Palta'],'Mayo':['Mayonesa'],'Chacarero':['Tomate','Mayonesa','Porotos verdes','Ají'],'Brasileño':['Palta','Queso'],'Americano':['Mayonesa','Cheddar','Tocino','Salsa BBQ'],'A lo pobre':['Mayonesa','Queso','Cebolla caramelizada','Huevo'],'Clásica':['Cebolla frita','Huevo'],'Con longaniza':['Cebolla frita','Huevo','Longaniza'],'Con queso':['Cebolla frita','Huevo','Queso'],'Con salsas':['Mayonesa','Ketchup'],'Con cheddar':['Cheddar','Tocino']};
const LAR={Normal:18,Grande:22,XL:26},ANC={Normal:13,Grande:15,XL:18},SAN=['Italiano','Barros Luco','Chacarero','Brasileño','Americano','A lo pobre','Completo','Dinámico'];
// pr es la carne, d el estilo que viene elegido y pa marca los platos de papas, que suelen compartirse. Su tamaño multiplica la porción
export const TIPO={Completo:{pr:'vienesa',cm:18,t:LAR,d:'Italiano',e:['Italiano','Completo','Dinámico','Americano'],pl:'completos'},As:{pr:'vacuno',cm:22,t:LAR,d:'Italiano',e:['Italiano','Americano','Barros Luco','A lo pobre','Dinámico','Completo'],pl:'ases'},Churrasco:{pr:'vacuno',cm:13,t:ANC,d:'Italiano',e:SAN,pl:'churrascos'},Lomito:{pr:'lomo',cm:13,t:ANC,d:'Italiano',e:SAN,pl:'lomitos'},
Mechada:{pr:'mechada',cm:13,t:ANC,d:'Barros Luco',e:['Barros Luco','Italiano','Chacarero','Brasileño','A lo pobre','Dinámico'],pl:'mechadas',f:1},Ave:{pr:'ave',cm:13,t:ANC,d:'Palta',e:['Palta','Mayo','Italiano','Barros Luco','Chacarero','Brasileño'],un:'sándwich de ave',pl:'sándwiches de ave'},Empanada:{pl:'empanadas',f:1},
Chorrillana:{pr:'vacuno',pa:1,t:{'Para 1':1,'Para 2':2,'Para 3':3,'Para 4':4},cm:'Para 2',d:'Clásica',e:['Clásica','Con longaniza','Con queso'],un:'una chorrillana',f:1},Salchipapas:{pr:'vienesa',pa:1,t:{Chica:.65,Mediana:1,Grande:1.6},cm:'Mediana',d:'Con salsas',e:['Con salsas','Con cheddar'],un:'unas salchipapas'}};
const LARGO={pan:3.9,vienesa:3.5,vacuno:4},SAND={frica:90,marr:100,molde:60,vacuno:100,lomo:140,mechada:120,ave:100},PLATO={Chorrillana:[130,88],Salchipapas:[200,60]};
// Vienesa: gramos frente a la común y sus valores. Lo que se come de un plato o de una porción compartida
export const VIE={Una:[1,'vienesa'],Doble:[2,'vienesa'],Gorda:[1.6,'vienesa'],Vegetariana:[1,'veg']},FRA={Entera:1,'La mitad':.5,'Un tercio':1/3,'Un cuarto':.25};
export const PAN={Frica:'frica',Marraqueta:'marr',Molde:'molde','Sin pan':''};
// Empanadas. Parte del peso que es masa y sus valores, con el aceite que absorbe, y los tamaños en gramos
export const MASA={'Horno':[.5,[299,8,50,7.5],{Chica:130,Normal:200,Grande:280}],'Frita':[.55,[347,7,46,15],{'Cóctel':40,Normal:115,Grande:180}],'Frita de hoja':[.55,[480,6,42,32],{'Cóctel':40,Normal:115,Grande:180}]};
// Rellenos. Los que llevan queso son mitad queso. El pino de mariscos lleva cebolla, choritos, almejas y machas
export const RELL={'Pino':[158,11,6,10],'Queso':[330,22,2,26],'Mechada queso':[258,22,2,18],'Pollo queso':[225,19,2,15.5],'Champiñón queso':[202,13,3,15.3],'Espinaca queso':[210,13,3.5,16],'Napolitana':[251,16,4,19],'Pastelera de choclo':[138,10.5,9.5,6.4],'Mariscos':[121,10,6.8,6],'Camarón queso':[228,18,4,15.5],'Ostión queso':[220,21,3.7,13.4],'Jaiba queso':[213,20.5,1,13.8],'Macha queso':[210,19,2.8,13.5],'Loco queso':[215,20.5,3,13.3],'Pulpo queso':[219,20.5,3,13.8],'Mariscos queso':[216,20,2.5,13.9]};
// Se eligen en dos grupos: los de un solo relleno y con qué viene el queso
export const SOLOS=['Pino','Queso','Mariscos','Napolitana','Pastelera de choclo'],CONQ=['Camarón queso','Ostión queso','Jaiba queso','Macha queso','Loco queso','Pulpo queso','Mariscos queso','Mechada queso','Pollo queso','Champiñón queso','Espinaca queso'];
// El pino y la pastelera parten de horno. El resto se vende sobre todo frito
export const masaDe=r=>/^(Pino|Pastelera|Napo)/.test(r)?'Horno':'Frita';
// Papas ya fritas en gramos. Lo que se toma: kcal, proteína y carbohidratos por 100 ml y cc de cada envase. En la cerveza y el vino casi todo es alcohol
export const PAPAS={Chicas:100,Medianas:170,Grandes:240,Familiares:450};
export const BEB={'Bebida':[42,0,10.5,{Vaso:200,Lata:350,Botella:500},'Lata'],'Bebida zero':[0,0,0,{Lata:350},'Lata'],'Cerveza':[43,.5,3.6,{'Schop 330':330,'Schop 550':550,'Botella 330':330,'Lata 350':350,'Lata 470':470},'Schop 550'],'Vino':[83,.1,2.6,{Copa:150},'Copa']};

/* Un plato: k tipo y n cuántos comió. Con pan: cm, i {ingrediente: cantidad}, m tipo de mayo, c cantidad de carne, v la vienesa si no es la común, pan y nom, el nombre que le puso la persona.
De papas: lo mismo con ta, el tamaño, en lugar de cm. Empanada: r relleno, ma masa y g gramos */
export const esPapa=c=>!!TIPO[c.k].pa,esLargo=c=>c.k==='Completo'||c.k==='As',conCm=c=>esLargo(c)||!esPapa(c)&&c.k!=='Empanada'&&c.pan==='Frica',ings=c=>Object.keys(ING).filter(x=>x!=='Longaniza'||esPapa(c));
export const plato=(k,e=TIPO[k].d)=>{const T=TIPO[k];return k==='Empanada'?{k,r:'Pino',ma:'Horno',g:200,n:1}:{k,...(T.pa?{ta:T.cm}:{cm:T.cm}),...(T.pa||k==='Completo'||k==='As'?{}:{pan:'Frica'}),i:Object.fromEntries(ESTI[e].map(x=>[x,'Normal'])),m:'Casera',c:'Normal',n:k==='Chorrillana'?.5:1}};
// Un plato para dos parte en la mitad, uno para tres en un tercio
export const parteDe=c=>c.k==='Chorrillana'?1/TIPO[c.k].t[c.ta]:1;
export const vacioS=()=>({t:'soda',l:'',L:[plato('Completo')],b:{}});
export const limite=c=>c.k==='Empanada'?[20,500]:[8,esLargo(c)?50:30],tamanos=c=>c.k==='Empanada'?MASA[c.ma][2]:TIPO[c.k].t;
export const mide=(c,v)=>{const[a,b]=limite(c);c[c.k==='Empanada'?'g':'cm']=Math.round(Math.max(a,Math.min(b,v))*2)/2};
// Gramos de cada parte. En el pan redondo crecen con la superficie
export const gramos=c=>{const P=TIPO[c.k].pr,q=x=>CANT[c.i[x]],V=VIE[c.v||'Una'];if(esPapa(c)){const f=TIPO[c.k].t[c.ta],[a,b]=PLATO[c.k];return[['papas',a*f],[P,b*f*CANT[c.c]],...Object.keys(c.i).map(x=>[x,ING[x][1]*f*q(x)])]}
if(esLargo(c))return[['pan',LARGO.pan*c.cm],c.k==='Completo'?[V[1],LARGO[P]*c.cm*V[0]]:[P,LARGO[P]*c.cm*CANT[c.c]],...Object.keys(c.i).map(x=>[x,ING[x][0]*c.cm*q(x)])];
const f=c.pan==='Frica'?(c.cm/13)**2:1,p=PAN[c.pan];return[[p||'pan',p?SAND[p]*f:0],[P,SAND[P]*f*CANT[c.c]],...Object.keys(c.i).map(x=>[x,ING[x][1]*f*q(x)])]};
const arma=(v,g)=>({k:v[0]*g/100,p:v[1]*g/100,c:v[2]*g/100,f:v[3]*g/100,g}),suma=l=>l.reduce((a,x)=>{for(const i in a)a[i]+=x[i];return a},{k:0,p:0,c:0,f:0,g:0});
export const valor=c=>{if(c.k==='Empanada'){const[z,M]=MASA[c.ma];return suma([arma(M,c.g*z*c.n),arma(RELL[c.r],c.g*(1-z)*c.n)])}return suma(gramos(c).map(([x,g])=>arma(x==='Mayonesa'?MAY[c.m]:AL[x]||ING[x].slice(2),g*c.n)))};
// Las papas fritas se cuentan por porciones de un tamaño o por los gramos que comió, nunca las dos a la vez
export const LIMP=[20,2000],pesoP=p=>p.g||PAPAS[p.t]*p.n,pesaP=(p,v)=>{p.n=1;p.g=Math.round(Math.max(LIMP[0],Math.min(LIMP[1],v))*2)/2};
export const papas=p=>arma(AL.papas,pesoP(p)),bebida=(x,t,n=1)=>{const v=BEB[x];return arma([v[0],v[1],v[2],0],v[3][t]*n)};
// Lo que suma cada línea, con el mismo redondeo que se ve en pantalla
export const lineas=o=>[...o.L.map(valor),...(o.p?[papas(o.p)]:[]),...Object.entries(o.b).map(([x,[t,n]])=>bebida(x,t,n))].map(x=>({...x,k:Math.round(x.k)}));
export const cuentaS=o=>suma(lineas(o)),rangoS=k=>{const d=k<300?10:50;return[.85,1.2].map(f=>Math.round(k*f/d)*d)};

/* ---------- ingredientes ---------- */
// El estilo que trae justo esos ingredientes. Una combinación propia no tiene
export const estilo=c=>{const a=Object.keys(c.i).sort().join();return TIPO[c.k].e.find(e=>[...ESTI[e]].sort().join()===a)},propia=c=>!!c.i&&!estilo(c)&&Object.keys(c.i).length>0;
// Un estilo con un ingrediente más o uno menos conserva su nombre: "italiano sin mayonesa". Devuelve [estilo, ingrediente, si sobra]
export const cerca=c=>{const a=Object.keys(c.i),R=[];for(const e of TIPO[c.k].e){const S=ESTI[e],q=S.filter(x=>!a.includes(x)),z=a.filter(x=>!S.includes(x));if(q.length+z.length===1&&(z.length||S.length>2))R.push([e,(z[0]||q[0]),z.length,S.length])}return R.sort((x,y)=>y[2]-x[2]||y[3]-x[3])[0]};
// El nombre vale mientras la combinación sea propia
export const nomDe=c=>propia(c)&&c.nom?.trim()||'';
// Combinaciones con nombre, de la más reciente a la más antigua. Vale la que la persona nombró (def). Cambiar un ingrediente de un pedido no cambia la guardada
export const conNombre=(L,k)=>{const v=new Map;for(const d of[1,0])for(const c of L){const n=c.k===k&&!!c.def==d&&nomDe(c),q=n&&n.toLowerCase();if(q&&!v.has(q))v.set(q,c)};return[...v.values()].slice(0,6)};

export const mismosI=(a,b)=>{const t=c=>JSON.stringify(Object.entries(c.i).sort((x,y)=>x[0]<y[0]?-1:1));return t(a)===t(b)};

/* ---------- textos ---------- */
const min=s=>s.toLowerCase().replace('bbq','BBQ'),may=s=>s?s[0].toUpperCase()+s.slice(1):'',dec=n=>String(n).replace('.',EN?'.':','),une=l=>l.length>1?l.slice(0,-1).join(', ')+(EN?' and ':' y ')+l.at(-1):l[0]||'';
// "harta palta", "poco tocino", "hartos aros de cebolla"
const FEM=/^(Mayonesa|Palta|Lechuga|Salsa|Cebolla|Mostaza|Aceitunas)/,PLU=/^(Aros|Porotos|Aceitunas)/;
export const conCant=(x,q,m)=>{const n=x==='Mayonesa'?EN?`${min($d(m))} mayo`:`mayonesa ${m.toLowerCase()}`:min($d(x));return q==='Normal'?n:EN?`${q==='Harta'?'extra':'light'} ${n}`:`${q==='Harta'?'hart':'poc'}${FEM.test(x)?'a':'o'}${PLU.test(x)?'s':''} ${n}`};
// Con más de cuatro ingredientes nombra los tres que lo distinguen y cuenta el resto
const corta=c=>{const l=Object.keys(c.i).sort((a,b)=>/^(May|Tom)/.test(a)-/^(May|Tom)/.test(b)),t=l.map(x=>min($d(x)));return t.length>4?t.slice(0,3).join(', ')+(EN?` and ${t.length-3} more`:` y ${t.length-3} más`):une(t)};
const MA={Horno:['al horno','al horno'],Frita:['frita','fritas'],'Frita de hoja':['frita de hoja','fritas de hoja']},FR=Object.entries(FRA),fra=n=>FR.find(x=>x[1]===n&&n<1)?.[0].toLowerCase(),VT={Doble:'doble vienesa',Gorda:'vienesa gorda',Vegetariana:'vienesa vegetariana'};
// Con nombre propio, el del estilo o el del estilo más cercano
const delE=c=>nomDe(c)?'':estilo(c)||cerca(c)?.[0]||'';
const sufijo=(c,P)=>{const e=delE(c),k=c.k;return nomDe(c)?' '+nomDe(c):!e||/^(Clásica|Con salsas)$/.test(e)?'':e==='Barros Luco'?k==='Mechada'?' luco':' Barros Luco':/^(A lo|Con |Palta|Mayo)/.test(e)?' '+e.toLowerCase():e==='Completo'&&k==='Completo'?' tradicional'+(P?'es':''):' '+(TIPO[k].f?e.toLowerCase().replace(/o$/,'a'):e.toLowerCase())+(P?'s':'')};
const rel=r=>(r==='Napolitana'?'':'de ')+r.toLowerCase();
// Nombre que se guarda, siempre en español. Se traduce al mostrarlo
export const nombreP=c=>c.k==='Empanada'?`Empanada ${rel(c.r)} ${MA[c.ma][0]}`:c.k+sufijo(c);
const envase=(x,t)=>[t.replace(/ \d+/,''),BEB[x][3][t]];
// "2 schops de 550 cc", "cerveza en lata de 350 cc", "copa de vino"
const trago=(x,t,n)=>{const[w,cc]=envase(x,t),s=n>1?'s':'',N=n>1?n+' ':'';if(EN)return x==='Bebida zero'?`${N}diet soda${s}`:x==='Vino'?`${N}glass${n>1?'es':''} of wine`:`${n>1?n+' × ':''}${x==='Cerveza'?'beer':'regular soda'} (${min($d(w))}, ${cc} ml)`;
return N+(x==='Bebida zero'?`bebida${s} zero`:x==='Vino'?`copa${s} de vino`:x==='Bebida'?w==='Vaso'?`vaso${s} de bebida con azúcar`:`bebida${s} con azúcar${w==='Lata'?'':' de 500 cc'}`:w==='Schop'?`schop${s} de ${cc} cc`:`cerveza${s} en ${w.toLowerCase()} de ${cc} cc`)};
export const nombreS=o=>o.l||(o.L.length>1?'Fuente de soda':o.L.length?nombreP(o.L[0]):o.p?'Papas fritas':Object.keys(o.b).length===1?Object.keys(o.b)[0]:'Para tomar');
const medida=c=>c.k==='Empanada'?`${dec(c.g)} g`:c.k==='Chorrillana'?min($d(c.ta)):c.k==='Salchipapas'?EN?`${min($d(c.ta))} size`:`porción ${min(c.ta)}`:conCm(c)?`${dec(c.cm)} cm`:c.pan==='Sin pan'?EN?'no bread':'sin pan':EN?`on ${min($d(c.pan))}`:`en ${c.pan==='Molde'?'pan de molde':'marraqueta'}`;
const agrega=(c,det)=>{if(nomDe(c)&&!det||estilo(c))return'';const z=!nomDe(c)&&cerca(c);return z?`${z[2]?EN?'with':'con':EN?'without':'sin'} ${min($d(z[1]))}`:Object.keys(c.i).length?`${EN?'with':'con'} ${corta(c)}`:EN?'plain':''};
// "2 completos italianos de 20 cm", "la mitad de una chorrillana para 2"
export const frase=c=>{const P=c.n>1,h=fra(c.n),T=TIPO[c.k],F=c.k==='Empanada',solo=!F&&!Object.keys(c.i).length,z=F?'':agrega(c),vt=VT[c.v]?`, ${min($d(VT[c.v]))}`:'';
if(EN)return`${P?dec(c.n)+' × ':h?`${{.5:'half',[1/3]:'a third',.25:'a quarter'}[c.n]} of ${/^[aeiou]/i.test($d(c.k))?'an':'a'} `:''}${nomDe(c)?nombreP(c):$n(nombreP(c))}${z?(solo?', ':' ')+z:''}${vt} (${medida(c)})`;
const su=F?` ${rel(c.r)} ${MA[c.ma][+P]}`:sufijo(c,P)+(solo?c.k==='Ave'&&!P?' solo':P?T.f?' solas':' solos':T.f?' sola':' solo':z?' '+z:''),me=F?'':conCm(c)?`${vt?vt+',':''} de ${medida(c)}`:c.k==='Chorrillana'?` ${medida(c)}`:`${vt}, ${medida(c)}`;
if(T.pa)return may((h?`${h} de ${T.un}`:c.k.toLowerCase())+su.replace(/^ solo$/,' solas')+me);
const b=P?T.pl:h&&T.un||c.k.toLowerCase();return may(`${P?dec(c.n)+' ':c.n===.5?T.f?'media ':'medio ':h?`${h} de `:''}${b}${su}${me}`)};
const lado=o=>[o.p?EN?`${o.p.n===1?'':o.p.n<1?{.5:'half of the ',[1/3]:'a third of the ',.25:'a quarter of the '}[o.p.n]:dec(o.p.n)+' × '}${o.p.g?`french fries (${dec(o.p.g)} g)`:`${min($d(o.p.t))} french fries`}`:`${o.p.n===1?'':o.p.n<1?fra(o.p.n)+' de unas ':dec(o.p.n)+' porciones de '}papas fritas ${o.p.g?`de ${dec(o.p.g)} g`:o.p.t.toLowerCase()}`:'',...Object.entries(o.b).map(([x,[t,n]])=>trago(x,t,n))].filter(Boolean);
// Lo que comió, en una frase. El nombre del plato no se repite
export const detalleS=o=>{const c=o.L[0],A=lado(o),F=c?.k==='Empanada';if(o.L.length!==1||o.l)return may(une([...o.L.map((x,i)=>i&&!EN?frase(x)[0].toLowerCase()+frase(x).slice(1):frase(x)),...A]));
const ca=!F&&estilo(c)?Object.keys(c.i).filter(x=>c.i[x]!=='Normal').map(x=>conCant(x,c.i[x],c.m)):[],ag=F?'':ca.length?une(ca):agrega(c,1).replace(!nomDe(c)&&cerca(c)?'':/^(con|with) /,''),t=[c.n===1?'':c.n<1?EN?{.5:'half',[1/3]:'a third',.25:'a quarter'}[c.n]:fra(c.n):`${dec(c.n)} ${EN?'units':'unidades'}`,ag||(F||Object.keys(c.i).length?'':'sin agregados'),VT[c.v]?min($d(VT[c.v])):'',F?`${medida(c)}${c.n>1?EN?' each':' cada una':''}`:medida(c)].filter(Boolean).join(', ');
return may(t)+(A.length?`. ${EN?'With':'Con'} ${une(A)}`:'')};

/* ---------- buscar ---------- */
// Reconoce lo que la persona escribe en Agregar: "chacarero", "empanada ostión", "schop". Devuelve el pedido que se abre, o nada
const sin=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),PAL={Completo:'completo completos hotdog vienesa',As:'as ases',Churrasco:'churrasco churrascos steak',Lomito:'lomito lomitos lomo',Mechada:'mechada mechadas',Ave:'ave',Empanada:'empanada empanadas empanadita empanaditas',Chorrillana:'chorrillana chorrillanas',Salchipapas:'salchipapa salchipapas'},EST={Completo:'italiano italianos dinamico dinamicos',Churrasco:'chacarero chacareros barros luco brasileno brasilenos'},TOMA={'Bebida zero':'zero light diet',Cerveza:'cerveza cervezas schop chela beer',Vino:'vino wine',Bebida:'bebida bebidas coca cola fanta sprite pepsi bilz gaseosa soda'};
export const lee=s=>{const W=sin(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(con|del|una|los|las|para|sin|and|the|with)$/.test(w)||w==='as'),es=(w,l)=>l.split(' ').some(p=>w.length>2&&w.length>=Math.min(4,p.length-1)?p.startsWith(w):p===w),de=T=>Object.keys(T).find(k=>W.some(w=>es(w,T[k])));
// Manda el plato que escribió. El estilo solo decide cuando no nombró ninguno
const k=Object.keys(PAL).sort((a,b)=>(b==='Empanada')-(a==='Empanada')).find(k=>W.some(w=>es(w,PAL[k])))||de(EST),mejor=(L,f)=>L.map(x=>[x,W.filter(w=>sin(f(x)).split(/[^a-z]+/).some(p=>p.startsWith(w.replace(/(.{4,}?)e?s$/,'$1').replace(/(.{4,})[ao]$/,'$1')))).length]).sort((a,b)=>b[1]-a[1]).find(x=>x[1])?.[0],o={...vacioS(),L:[]};
if(k){const c=plato(k);if(k==='Empanada'){c.r=mejor([...SOLOS,...CONQ],x=>x+' '+$d(x))||c.r;c.ma=W.some(w=>/^frit|^fried/.test(w))?'Frita':W.some(w=>/^horn|^bake/.test(w))?'Horno':masaDe(c.r);c.g=MASA[c.ma][2].Normal}else{const e=mejor(TIPO[k].e.filter(x=>x!==k),x=>x);if(e)Object.assign(c,plato(k,e))}return{...o,L:[c]}}
if(/\b(papas? f|papas$|fries|french f)/.test(sin(s)))return{...o,p:{t:'Medianas',n:1}};
const b=de(TOMA);return b?{...o,b:{[b]:[BEB[b][4],1]}}:null};

/* ---------- guardar ---------- */
const tiene=(T,x)=>typeof x==='string'&&Object.hasOwn(T,x),medio=(x,a,b)=>typeof x==='number'&&x>=a&&x<=b&&Number.isInteger(x*2),cuanto=(x,b)=>FR.some(f=>f[1]===x)||medio(x,1,b);
const cleanP=c=>{if(!c||typeof c!=='object'||!tiene(TIPO,c.k)||!cuanto(c.n,20))return null;const pa=esPapa(c);
if(c.k==='Empanada')return tiene(MASA,c.ma)&&tiene(RELL,c.r)&&medio(c.g,20,500)?{k:c.k,r:c.r,ma:c.ma,g:c.g,n:c.n}:null;
if(pa?!tiene(TIPO[c.k].t,c.ta):!medio(c.cm,...limite(c))||!esLargo(c)&&!tiene(PAN,c.pan))return null;const i=Object.fromEntries(Object.entries(c.i&&typeof c.i==='object'?c.i:{}).filter(([x,q])=>tiene(ING,x)&&tiene(CANT,q))),r={k:c.k,...(pa?{ta:c.ta}:{cm:c.cm}),...(pa||esLargo(c)?{}:{pan:c.pan}),i,m:tiene(MAY,c.m)?c.m:'Casera',c:tiene(CANT,c.c)?c.c:'Normal',...(c.k==='Completo'&&tiene(VT,c.v)?{v:c.v}:{}),n:c.n},nom=typeof c.nom==='string'?c.nom.trim().slice(0,24):'';
return nom&&propia(r)?{...r,nom,...(c.def?{def:1}:{})}:r};
// Vale un registro sin plato si trae papas o algo para tomar
export const cleanS=o=>{const L=(Array.isArray(o.L)?o.L:[]).slice(0,12).map(cleanP).filter(Boolean),p=o.p&&tiene(PAPAS,o.p.t)&&cuanto(o.p.n,10)?medio(o.p.g,...LIMP)?{t:o.p.t,n:1,g:o.p.g}:{t:o.p.t,n:o.p.n}:0,b=Object.fromEntries(Object.entries(o.b&&typeof o.b==='object'?o.b:{}).filter(([x,v])=>tiene(BEB,x)&&Array.isArray(v)&&tiene(BEB[x][3],v[0])&&Number.isInteger(v[1])&&v[1]>0&&v[1]<=10).map(([x,v])=>[x,[v[0],v[1]]]));
return L.length||p||Object.keys(b).length?{t:'soda',l:typeof o.l==='string'?o.l.trim().slice(0,40):'',L,...(p?{p}:{}),b}:null};
const ord=x=>Object.entries(x).sort((a,b)=>a[0]<b[0]?-1:1);
export const claveS=o=>[o.t,o.l.toLowerCase(),o.L.map(c=>c.k==='Empanada'?[c.k,c.r,c.ma,c.g,c.n]:[c.k,c.cm||c.ta,c.pan||'',ord(c.i),c.i.Mayonesa?c.m:'',c.c,c.v||'',c.n]),o.p?o.p.g?[o.p.g]:[o.p.t,o.p.n]:0,ord(o.b)];
