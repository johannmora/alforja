// La app en inglés. Va aparte porque el idioma se fija al cargar. Uso: node test_en.mjs
import assert from'node:assert/strict';globalThis.IDIOMA='en';const l=await import('./lib.js'),m=await import('./plan.js'),{$n}=await import('./idioma.js');
const f=n=>l.CAT.find(x=>x.n===n),o=n=>({n,k:200,p:5,c:20,f:5}),L=['Huevo entero','Arroz blanco cocido','Tomate','Aceite de oliva','Crema de leche Light','Quesillo','Atún al agua escurrido','Lechuga','Papa cocida','Camote cocido','Mantequilla de maní','Avena','Tuna in oil','Frutillas'].map(n=>({f:f(n)||o(n),g:300}));
const s=new Set(l.CAT.map(x=>$n(x.n)));assert.equal(s.size,l.CAT.length);
const e=(i,p,n='Rice')=>m.dePropuesta({n,i,p},L);
const a=e([[2,150],[1,100]],['Heat the Cooked white rice','fry the eggs','serve'],'Rice with eggs');assert(a);assert.deepEqual(a.pa,['Heat the cooked white rice','Fry the eggs','Serve']);
assert.equal(e([[2,150]],['Heat the rice'],'Rice with egg'),null);assert.equal(e([[2,150]],['Add the tomatoes']),null);assert.equal(e([[2,150]],['Add strawberries']),null);
assert.deepEqual(e([[2,150]],['Fry in a little oil']).ings.map(x=>x.f.n).at(-1),'Aceite de oliva');
assert(e([[2,150]],['Boil the water and cook','Mix until it is creamy']));assert(e([[10,150]],['Boil the sweet potato'],'Sweet potato'));assert.equal(e([[2,150]],['Add tuna']),null);
assert(e([[11,20],[12,40]],['Mix the oats and peanut butter'],'Oats with peanut butter'));

assert.equal(l.num('1,234.5'),1234.5);assert.equal(l.num('1.5'),1.5);assert.equal(l.f1(1234.56),'1,234.6');assert.equal(l.f1g(2.5),'2,5');assert.equal(l.inp(1.25),'1.25');
const{$g,$t,$u}=await import('./idioma.js');for(const x of l.CAT)assert.equal($g($n(x.n)),x.n);assert.equal($g('tomatoes'),'Tomates');assert.equal($n('Mi receta de la casa'),'Mi receta de la casa');assert.equal($t('Guardar'),'Save');assert.equal($u('taza',2),'cups');assert.equal(m.medida({n:'Huevo entero'},100),'2 eggs');
// Delivery: cada nombre tiene traducción, salvo los propios
{const d=await import('./delivery.js'),c=await import('./cadenas.js'),{PEDIDOS}=await import('./en.js'),T=new Set(PEDIDOS.trim().split('\n').map(x=>x.split('|')[0])),S=new Set(['Valores de referencia.','Otra',...Object.values(c.NOTA),...Object.values(d.PEX).map(x=>x[0])]),P=new Set("Stacker Rodeo XL,Long Rodeo,Rodeo King,Stacker,Stacker XL,Whopper,King de Pollo Italiano,Cheeseburger,Big Mac,McNífica,McPollo Italiano,McPollo,Dave's,Baconator,Crispy BBQ Bacon,Cheddar Melt,Strips,strip,strips,Deluxe,Crispy BBQ,Twister,Pop corn,Tenders,tender,tenders,Fillets,fillet,fillets,Wings,wing,wings,Nuggets,Chicken pop,McNuggets,BBQ,Panko,Tempura,Nori,Masago,Gyoza,Pepperoni,XL".split(','));
for(const x of Object.keys(c.CAD))for(const[n,e,,v,o]of d.prods(x))[n,e,...Object.keys(v),...(o?.u||[])].forEach(z=>z&&S.add(z));for(const t of[d.ENV,d.PRO,d.BAS,d.TOP,d.EXT,d.VAR,d.TAM,d.MAS,d.PEX])Object.keys(t).forEach(z=>S.add(z));
assert.deepEqual([...S].filter(x=>!T.has(x)&&!P.has(x)),[]);assert.deepEqual([...T].filter(x=>!S.has(x)),[]);
assert.equal(d.detalle({t:'hamb',c:'Burger King',B:{'Stacker Rodeo XL':['Doble',1],'Papas fritas':['Medianas',2],'Bebida con azúcar':['',2]}}),'Stacker Rodeo XL (double), 2 × french fries (medium) and 2 regular sodas');assert.equal(d.registro({t:'sushi',l:'',L:[{...d.nuevo('Panko'),p:['Pollo'],m:4.5}],x:{}}).q,'4,5 piezas')}
console.log('Inglés correcto');
