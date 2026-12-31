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
console.log('Inglés correcto');
