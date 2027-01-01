// Cadenas de comida para Pedimos delivery. Es el único archivo con nombres de marcas: cambiarlo o dejarlo con nombres genéricos no afecta al resto de la app.
// Los nombres solo identifican lo que comió la persona. Sin logos, colores ni fotos de las cadenas.
// Los valores salen de las tablas oficiales de las cadenas, de USDA y del cálculo por ingredientes
// Producto: [nombre, descripción, dibujo, {versión:[kcal, proteína, carbohidratos, grasas]}, opciones]. El dibujo es una lista de capas o el nombre de un acompañamiento
// Capas: c carne, C carne grande, q queso, t tocino, a aros, p pollo, l lechuga, m tomate, g palta, s salsa, b pan
// Opciones: q cantidad del primer toque, i versión inicial, u nombre de una y de varias unidades, r se pide por porciones
const papas=(v,i=0)=>['Papas fritas','','papas',v,{r:1,i}],aros=(v,i=0)=>['Aros de cebolla','','aros',v,{r:1,i}],nug=(n,v)=>[n,'','nug',v,{r:1}];
const BEB=['Bebida con azúcar','Lata de 350 cc','vaso',{'':[147,0,37,0]},{u:['bebida con azúcar','bebidas con azúcar']}],EMP=['Empanada de queso','Cada una','emp',{'':[82,2.5,7.5,4.8]},{u:['empanada de queso','empanadas de queso']}],SAL=['Salsa','1 cucharada','salsa',{BBQ:[50,1,8.5,1.2],Mayonesa:[96,0,1.1,9.6]},{u:['cucharada de salsa','cucharadas de salsa']}];
const SW={'Clásico':0,Italiano:0,Deluxe:0,'Crispy BBQ':0},ver=(...l)=>Object.fromEntries(Object.keys(SW).map((k,i)=>[k,l[i]])),pre=(n,s,p,v,q,d='Cada una',i='presa')=>[n,d,i,{'':v},{q,u:[s,p]}];
export const GRU={hamb:['Burger King',"McDonald's","Wendy's"],pollo:['KFC','Chicken Factory']};
export const CAD={
'Burger King':[
['Stacker Rodeo XL','Tocino, cheddar, aros de cebolla y BBQ','asCqt',{Simple:[894,39,65,52],Doble:[1204,62,66,75]}],
['Long Rodeo','Aros de cebolla, cheddar y BBQ','asccq',{'':[614,31,56,30]}],
['Rodeo King','Aros de cebolla, cheddar y BBQ','asCq',{Simple:[698,34,65,32],Doble:[1008,58,66,55]}],
['Stacker','Carne de 2 oz, tocino y cheddar','scqt',{Simple:[418,19,30,24],Doble:[568,30,31,36],Triple:[728,41,32,47],'Cuádruple':[888,52,33,58]}],
['Stacker XL','Carne grande, tocino y cheddar','sCqt',{Doble:[1084,61,49,71],Triple:[1394,84,50,94]}],
['Whopper','Lechuga, tomate, cebolla y mayonesa','lmsC',{Simple:[710,34,57,42],Doble:[980,56,57,62]}],
['King de Pollo Italiano','Pollo apanado, palta, tomate y mayonesa','gmsp',{'':[640,25,57,35]}],
['Cheeseburger','Queso, pepinillos y kétchup','scq',{Simple:[300,16,30,14],Doble:[460,27,31,25]}]],
"McDonald's":[
['Big Mac','Dos carnes, queso, lechuga y salsa','lscqbc',{'':[562,27,49,30]}],
['McNífica','Carne, queso, lechuga, tomate y mayonesa','lmsqC',{'':[577,31,40,32]}],
['Cuarto de Libra con Queso','Carne, queso, cebolla y kétchup','sCq',{Simple:[580,32,37,33],Doble:[845,53,38,54]}],
['Triple con queso','Tres carnes y queso','scqcqcq',{'':[590,34,36,36]}],
['McPollo Italiano','Pollo apanado, palta y tomate','gmsp',{'':[491,18,47,27]}],
['McPollo','Pollo apanado, lechuga y mayonesa','lsp',{'':[358,14,37,17]}]],
"Wendy's":[
["Dave's",'Carne de 4 oz, cheddar y verduras','lmsCq',{Simple:[560,31,37,34],Doble:[810,50,37,52]}],
['Baconator','Dos carnes de 4 oz, tocino y cheddar','stCqCq',{'':[890,59,36,58]}],
['Crispy BBQ Bacon','Tocino, cebolla crispy, cheddar y BBQ','asCqt',{Simple:[603,35,49,32],Doble:[853,54,49,50]}],
['Cheddar Melt','Cheddar, salsa de queso y pepinillos','sqCq',{Simple:[550,37,37,31],Doble:[800,56,37,49]}]],
KFC:[
pre('Strips','strip','strips',[121,9.5,5,7],3,'Tiras de pechuga, cada una','tiras'),
pre('Alitas picantes','alita picante','alitas picantes',[83,5.5,4.5,5],4,'Cada una','ala'),
pre('Trutro corto','trutro corto','trutros cortos',[154,13,6,8.5],1,'Presa crispy','trutro'),
pre('Trutro largo','trutro largo','trutros largos',[350,23,16,21],1,'Presa crispy'),
pre('Pechuga','pechuga','pechugas',[391,29,17.6,22.8],1,'Presa crispy'),
pre('Costilla','costilla','costillas',[298,21.2,13.1,17.8],1,'Presa crispy'),
['Sándwich','Filete crispy en pan','lsp',ver([648,29,56,33],[720,31,61,39],[748,35,57,41],[795,32,71,42]),{u:['sándwich','sándwiches']}],
['Twister','Strips en tortilla','twi',ver([568,26,46,31],[639,27,51,37],[668,31,46,40],[715,28,61,40])],
['Pop corn','Trocitos de pollo','pop',{Regular:[172,11,8.5,10],Mediano:[344,22,17,21]},{r:1}]],
'Chicken Factory':[
pre('Tenders','tender','tenders',[127,9,8,6.5],4,'Cada uno','tiras'),
pre('Fillets','fillet','fillets',[129,9.5,6.5,7],4,'Filetillos, cada uno','tiras'),
pre('Wings','wing','wings',[83,5.5,4.5,5],4,'Cada una','ala'),
pre('Pechuga apanada','pechuga apanada','pechugas apanadas',[271,20.2,12.2,15.8],2),
nug('Nuggets',{'8 unidades':[393,20,19,26],'16 unidades':[786,41,38,52]}),
['Chicken pop','Trocitos de pollo, 1 porción','pop',{'':[368,23.2,18.6,22.3]},{r:1}],
pre('Cuarto asado','cuarto de pollo asado','cuartos de pollo asado',[318,34,0,20],1,'Pollo a las brasas, sin apanar','asado')]};
export const ACO={
'Burger King':[papas({Chicas:[300,4,40,13],Medianas:[370,5,50,17],Grandes:[440,6,60,20]},1),aros({Chicos:[230,3,31,11],Medianos:[290,4,39,13],Grandes:[430,5,57,20]},1),nug('Nuggets',{'5 unidades':[260,13,16,16]}),EMP,BEB],
"McDonald's":[papas({Medianas:[339,5,38,19],Grandes:[374,5,42,20]}),nug('McNuggets',{'4 unidades':[150,10,8,8.5],'6 unidades':[224,16,12,13],'10 unidades':[374,26,20,21]}),BEB],
"Wendy's":[papas({Medianas:[352,4.5,46,16]}),EMP,BEB],
KFC:[papas({Medianas:[309,4.5,45,12],Grandes:[407,6,59,16]}),EMP,SAL,BEB],
'Chicken Factory':[['Papas fritas','Porción individual','papas',{'':[365,4,48,17]},{r:1}],aros({'6 unidades':[160,1.5,17,10]}),EMP,SAL,BEB]};
// De dónde salen los valores de cada cadena
export const NOTA={KFC:'Presas según la tabla de KFC Chile, con pesos de referencia.','Chicken Factory':'Valores de referencia de productos parecidos.'};
// Kcal de un trozo de 1/8 de pizza familiar de 35 cm con masa tradicional: queso, pepperoni y carnes con verduras. Otra es cualquier local
export const TRO={"Papa John's":[304,338,367],Melt:[285,313,332],'Little Caesars':[236,246,279],"Domino's":[278,308,368],'Under Pizza':[285,313,332],'Pizza Pizza':[285,313,332],Otra:[285,313,332]};
