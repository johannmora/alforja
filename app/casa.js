// Comida casa y compras, sin interfaz. Se prueba con: node test.mjs
import{CAT,fold,f0,f1}from'./lib.js';
import{EN,$u}from'./idioma.js';
export const SECC=['Carnes y pescados','Refrigerados','Verduras y frutas','Panadería','Despensa','Otros'];

// Productos que se compran para las comidas de la app. La clave no se cambia, porque identifica el stock ya guardado.
// clave|nombre|sección|unidad|gramos por unidad|formato|nombre del formato|alimentos que lo usan y cuánto se compra por cada gramo comido|cómo se reconoce en una etiqueta
const T=`pollo|Pechuga de pollo|0|g||1000|bandeja|Pechuga de pollo cocida 1.38;Pechuga de pollo cruda 1|pechuga.*pollo|pollo.*pechuga|filetitos? de pollo
pavo|Pechuga de pavo|0|g||500|bandeja|Pechuga de pavo cocida 1.38|pechuga.*pavo(?!.*(jamon|laminad))
posta|Posta de vacuno|0|g||500|bandeja|Posta de vacuno magra cocida 1.4|\\bposta\\b
molida|Carne molida|0|g||500|bandeja|Carne molida 10 % grasa cocida 1.35|carne molida
cerdo|Lomo de cerdo|0|g||500|trozo|Lomo de cerdo cocido 1.38|lomo.*cerdo
salmon|Salmón|0|g||500|bolsa|Salmón cocido 1.2|filete.*salmon|^salmon$
merluza|Merluza|0|g||500|bolsa|Merluza cocida 1.25|merluza
huevo|Huevos|1|g|50|600|bandeja|Huevo entero 1;Clara de huevo 1.515|\\bhuevos?\\b(?!.*(chocolate|pascua))
jamon|Jamón de pavo|1|g||250|paquete|Jamón de pavo 1|jamon.*pavo
quesillo|Quesillo|1|g||320|unidad|Quesillo 1|quesillo
gauda|Queso gauda|1|g||250|paquete|Queso gauda 1|gauda
lentera|Leche entera|1|ml||1000|caja|Leche entera 1|leche.*entera(?!.*polvo)
ldesc|Leche descremada|1|ml||1000|caja|Leche descremada 1|leche(?!.*semi).*descremada(?!.*polvo)
yogur|Yogur griego|1|g|110|110|pote|Yogur griego natural sin azúcar 1|yogh?urt?.*griego|griego.*yogh?urt?
mantequilla|Mantequilla|1|g||250|pan|Mantequilla 1|^mantequilla(?!.*mani)
papa|Papas|2|g||||Papa cocida 1.15|^papas?$
camote|Camotes|2|g||||Camote cocido 1.15|^camotes?$
platano|Plátanos|2|g|120|||Plátano 1|^platanos?$
manzana|Manzanas|2|g|180|||Manzana 1|^manzanas?( (roja|verde|fuji))?$
naranja|Naranjas|2|g|150|||Naranja 1|^naranjas?$
pera|Peras|2|g|170|||Pera 1|^peras?$
durazno|Duraznos|2|g|150|||Durazno 1|^duraznos?$
frutilla|Frutillas|2|g||||Frutillas 1|^frutillas?$
arandano|Arándanos|2|g||||Arándanos 1|^arandanos?$
uva|Uvas|2|g||||Uvas 1|^uvas?$
palta|Paltas|2|g|150|||Palta 1|^paltas?( hass)?$
tomate|Tomates|2|g|120|||Tomate 1|^tomates?$
lechuga|Lechuga|2|g|300|||Lechuga 1|^lechugas?$
zanahoria|Zanahorias|2|g|70|||Zanahoria 1|^zanahorias?$
brocoli|Brócoli|2|g||||Brócoli cocido 1.15|^brocoli$
cebolla|Cebollas|2|g|110|||Cebolla 1|^cebollas?$
zapallo|Zapallo|2|g||||Zapallo cocido 1.25|^zapallo$
choclo|Choclo desgranado|2|g||500|bolsa|Choclo cocido 1|choclo(?!.*crema)
arveja|Arvejas|2|g||500|bolsa|Arvejas cocidas 1|^arvejas?
pverde|Porotos verdes|2|g||500|bolsa|Porotos verdes cocidos 1.1|porotos? verdes?
repollo|Repollo|2|g||||Repollo 1|^repollo$
pepino|Pepinos|2|g|200|||Pepino 1|^pepinos?$
betarraga|Betarragas|2|g|80|||Betarraga cocida 1.1|^betarragas?$
espinaca|Espinacas|2|g||500|bolsa|Espinaca cocida 1.3|^espinacas?
marraqueta|Marraquetas|3|g|100|||Marraqueta 1|marraqueta
molde|Pan de molde integral|3|g|30|600|bolsa|Pan de molde integral 1|pan.*molde.*integral|pan.*integral.*molde
tortilla|Tortillas de trigo|3|g|45|360|paquete|Tortilla de trigo 1|tortillas?.*trigo
queque|Queque|3|g||400|unidad|Queque casero 1|^queque
arroz|Arroz|4|g||1000|paquete|Arroz blanco cocido .36|^arroz(?!.*(leche|inflado|integral))
fideos|Fideos|4|g||400|paquete|Fideos cocidos .44|^(fideos?|spaghetti|espagueti|tallarin(es)?|corbatas?)\\b
quinoa|Quinoa|4|g||400|bolsa|Quinoa cocida .33|^quinoa
mote|Mote|4|g||500|bolsa|Mote cocido .4|^mote\\b
lenteja|Lentejas|4|g||1000|bolsa|Lentejas cocidas .34|^lentejas?
poroto|Porotos|4|g||1000|bolsa|Porotos cocidos .38|^porotos?(?! verde)
garbanzo|Garbanzos|4|g||1000|bolsa|Garbanzos cocidos .44|^garbanzos?
avena|Avena|4|g||500|bolsa|Avena en hojuelas 1|^avena(?!.*(bebida|galleta))
atun|Atún al agua|4|g|110|110|lata|Atún al agua escurrido 1|atun.*agua
jurel|Jurel en conserva|4|g||300|lata|Jurel en conserva escurrido 1|^jurel
salsa|Salsa de tomate|4|g||200|sobre|Salsa de tomate 1|salsa.*tomate
aceite|Aceite de oliva|4|ml||500|botella|Aceite de oliva 1|aceite.*oliva
mayonesa|Mayonesa|4|g||400|frasco|Mayonesa 1|^mayonesa
mani|Mantequilla de maní|4|g||350|frasco|Mantequilla de maní 1|mantequilla.*mani|crema.*mani
almendra|Almendras|4|g||100|bolsa|Almendras 1|^almendras?(?!.*(bebida|leche))
nuez|Nueces|4|g||100|bolsa|Nueces 1|^nuez|^nueces
miel|Miel|4|g||500|frasco|Miel 1|^miel\\b
azucar|Azúcar|4|g||1000|bolsa|Azúcar 1|^azucar
mermelada|Mermelada|4|g||250|bolsa|Mermelada 1|^mermelada
te|Té|4|g|2|40|caja|Té o infusión sin azúcar .01|^te\\b
whey|Proteína en polvo|4|g||900|tarro|Proteína de suero en polvo 1|whey|proteina.*(polvo|suero)`;
export const PROD=T.split('\n').map(l=>{const[id,n,c,u,pz,fm,fl,q,...re]=l.split('|');return{id,n,c:+c,u,...(pz?{pz:+pz}:{}),...(fm?{fm:+fm,fl}:{}),al:{},usa:q.split(';').map(x=>{const i=x.lastIndexOf(' ');return[x.slice(0,i),+x.slice(i+1)]}),re:new RegExp(re.join('|'))}});
const PID=Object.fromEntries(PROD.map(p=>[p.id,p])),USA=new Map(PROD.flatMap(p=>p.usa.map(([n,z])=>[n,[p.id,z]])));
for(const x of CAT)if(!USA.has(x.n))throw Error('Alimento sin producto: '+x.n);
const info=({n,c,u,pz,fm,fl})=>({n,c,u,...(pz?{pz}:{}),...(fm?{fm,fl}:{}),al:{}});
export const deBase=id=>PID[id]?info(PID[id]):null;
export const deAlimento=n=>USA.get(n)?.[0]||'';
// Alimento con que se come un producto conocido, y cuánto producto se gasta por cada gramo
export const seCome=id=>PID[id]?.usa[0]||null;
export const slug=(n,b)=>{const s=fold(n+' '+(b||'')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,56);return s?'n-'+s:''};
// Producto conocido al que corresponde el nombre de una etiqueta, o vacío si no es claro
export const adivina=n=>{const s=fold(n).replace(/\s+/g,' ').trim();return/galleta|bebida|helado|sopa|snack|papilla|postre|barra|cereal|harina|chips|sabor/.test(s)?'':PROD.find(p=>p.re.test(s))?.id||''};
export const porNombre=n=>{const s=fold(n).trim(),q=s.replace(/s$/,'');return PROD.find(p=>[fold(p.n),fold(p.n).replace(/s$/,'')].some(x=>x===s||x===q))?.id||''};

// Productos y cantidad que se sacan de la casa al comer g gramos de un alimento. busca(f) devuelve el producto al que está asociado un alimento propio.
// Una receta se abre en sus ingredientes. Junta los repetidos
export const saca=(f,g,busca=()=>'',N={})=>{const pon=(id,n,u,g)=>{if(!id||!(g>0))return;N[id]?N[id].g+=g:N[id]={g,n,u}};
if(f.rec?.ings?.length){const w=f.rec.cooked>0?f.rec.cooked:f.rec.ings.reduce((a,x)=>a+x.g,0);for(const x of f.rec.ings)if(w>0)saca({...x,rec:null},x.g*g/w,busca,N);return N}
const p=busca(f);if(p){pon(p,f.n,f.u,g);return N}
const b=USA.get(f.n);if(b)pon(b[0],PID[b[0]].n,PID[b[0]].u,g*b[1]);else pon(slug(f.n,f.b),f.n,f.u,g);return N};

const mult=/[aeiouáéíóú]$/i,plu=(w,n)=>EN?$u(w,n):n===1?w:mult.test(w)?w+'s':w.replace(/ón$/,'on')+'es';
// Cantidad para leer: unidades si se cuenta por unidad, kilos o litros desde 1.000
export const cant=(p,g)=>p.pz?`${f1(Math.round(g/p.pz*2)/2)} ${EN?Math.round(g/p.pz*2)===2?'pc':'pcs':'un.'}`:g>=1000?`${f1(g/1000)} ${p.u==='ml'?'L':'kg'}`:`${f0(g)} ${p.u}`;
export const formato=(p,g=p.fm)=>EN?`${p.pz&&g===p.pz?'':cant(p,g)+' '}${$u(p.fl||'paquete')}`:`${p.fl||'paquete'}${p.pz&&g===p.pz?'':' de '+cant(p,g)}`;
// Lo mismo, en envases cuando calza: 2 bandejas de 500 g
export const envases=(p,g)=>{const n=p.fm&&p.fl?g/p.fm:0;return n>=1&&Math.abs(n-Math.round(n))<.01?`${f0(n)} ${plu(p.fl,Math.round(n))}${p.pz===p.fm?'':(EN?' of ':' de ')+cant(p,p.fm)}`:cant(p,g)};
// Cuánto comprar para cubrir lo que falta, según cómo se vende
export const compra=(p,g)=>{const m=p.fm||p.pz||(g===1?1000:100);return Math.max(1,Math.ceil(g/m-(p.pz&&!p.fl?.15:.03)))*m};
export const falta=(g,hay,p)=>g-hay>Math.max(2,g*.03,p?.pz&&!p.fl?p.pz*.15:0)?g-hay:0;

// Peso que informa una etiqueta: 1 kg, 6 x 110 g, 900 ml, 12 unidades
export const pesoDe=t=>{const s=fold(t).replace(/,/g,'.'),m=s.match(/(?:(\d+)\s*(?:x|un\.?\s*x|unidades de)\s*)?(\d+(?:\.\d+)?)\s*(kg|kilos?|k|grs?|g|ml|cc|litros?|lts?|l)\b/);if(m){const z=/^k/.test(m[3])||/^l/.test(m[3])?1000:1,g=(+m[1]||1)*m[2]*z;return g>0&&g<=5e4?{g,u:/^(ml|cc|l)/.test(m[3])?'ml':'g'}:null}const q=s.match(/(\d+)\s*(un\b|unid|huevos)/);return q&&+q[1]?{un:+q[1]}:null};

// Validación de lo que llega de otro teléfono o de un respaldo
const nn=(x,a,b)=>typeof x==='number'&&isFinite(x)&&x>=a&&x<=b,txt=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',fecha=x=>/^\d{4}-\d\d-\d\d$/.test(x||'')?x:'';
export const cleanProd=o=>{const n=txt(o?.n,80);if(!n)return null;const al=Object.fromEntries(Object.entries(o.al&&typeof o.al==='object'?o.al:{}).filter(([k,v])=>/^[\w-]{1,64}$/.test(k)&&nn(v,0,1e5)).slice(0,40));return{n,u:o.u==='ml'?'ml':'g',c:SECC[o.c]&&Number.isInteger(o.c)?o.c:5,...(nn(o.pz,.01,1e4)?{pz:o.pz}:{}),...(nn(o.fm,.01,1e5)?{fm:o.fm,fl:txt(o.fl,20)}:{}),al,d:fecha(o.d)||'2026-01-01'}};
export const cleanLista=o=>{const n=txt(o?.n,80);return n?{n,...(nn(o.g,.01,1e6)?{g:o.g}:{}),...(o.x?{x:1}:{}),...(o.m?{m:1}:{}),...(o.no?{no:1}:{}),...(fecha(o.h)?{h:o.h}:{})}:null};
export const cleanSaca=l=>Array.isArray(l)?l.filter(x=>Array.isArray(x)&&/^[\w-]{1,64}$/.test(x[0])&&nn(x[1],0,1e5)).slice(0,60).map(x=>[x[0],x[1]]):null;
