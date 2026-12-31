// Servicio de sincronización de Alforja. Guarda registros cifrados en el teléfono: aquí no se puede leer su contenido.
// Requiere una base D1 con el nombre DB. Crea sus tablas la primera vez.
const ORIG='https://appassets.androidplatform.net',B64=/^[\w-]+$/;
const TABLAS=['CREATE TABLE IF NOT EXISTS casas(id TEXT PRIMARY KEY,tok TEXT NOT NULL,seq INTEGER NOT NULL DEFAULT 0,dia INTEGER NOT NULL DEFAULT 0)',
'CREATE TABLE IF NOT EXISTS regs(casa TEXT NOT NULL,id TEXT NOT NULL,n INTEGER NOT NULL,v TEXT NOT NULL,x INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(casa,id))',
'CREATE INDEX IF NOT EXISTS regs_n ON regs(casa,n)'];
// Una casa guarda hasta 4.000 registros y 10 MB. Después de 180 días sin uso, su cupo queda libre
const PAG=300,MAX_REGS=4000,MAX_BYTES=1e7,MAX_CUERPO=1500000,OLVIDO=180;
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const txt=(x,a,b)=>typeof x==='string'&&x.length>=a&&x.length<=b&&B64.test(x),ent=x=>Number.isSafeInteger(x)&&x>=0;

export const atiende=async(o,db,max=50)=>{
if(!o||!txt(o.c,20,30)||!txt(o.k,40,50)||!ent(o.s)||!Array.isArray(o.w)||o.w.length>60||!o.w.every(w=>w&&txt(w.i,20,30)&&ent(w.b)&&txt(w.v,20,60000)&&ent(w.x)))return[400,{e:'formato'}];
const tok=await sha(o.k),dia=Math.floor(Date.now()/864e5);
let casa=await db.prepare('SELECT tok,seq,dia FROM casas WHERE id=?1').bind(o.c).first();
if(!casa){if(!o.nueva)return[404,{e:'casa'}];await db.batch([db.prepare('DELETE FROM regs WHERE casa IN (SELECT id FROM casas WHERE dia<?1)').bind(dia-OLVIDO),db.prepare('DELETE FROM casas WHERE dia<?1').bind(dia-OLVIDO)]);const{t}=await db.prepare('SELECT COUNT(*) AS t FROM casas').first();if(t>=max)return[403,{e:'lleno'}];await db.prepare('INSERT OR IGNORE INTO casas(id,tok,seq,dia) VALUES(?1,?2,0,?3)').bind(o.c,tok,dia).run();casa=await db.prepare('SELECT tok,seq,dia FROM casas WHERE id=?1').bind(o.c).first()}
if(casa.tok!==tok)return[404,{e:'casa'}];
if(o.borrar){await db.batch([db.prepare('DELETE FROM regs WHERE casa=?1').bind(o.c),db.prepare('DELETE FROM casas WHERE id=?1').bind(o.c)]);return[200,{n:0,r:[],mas:false}]}
if(!o.w.length&&o.s===casa.seq&&casa.dia===dia)return[200,{n:casa.seq,r:[],mas:false}];
const q=[];
if(casa.dia!==dia)q.push(db.prepare('DELETE FROM regs WHERE casa=?1 AND x>0 AND x<?2').bind(o.c,dia),db.prepare('UPDATE casas SET dia=?2 WHERE id=?1').bind(o.c,dia));
if(o.w.length){const{t,b}=await db.prepare('SELECT COUNT(*) AS t,COALESCE(SUM(LENGTH(v)),0) AS b FROM regs WHERE casa=?1').bind(o.c).first();if(t+o.w.length>MAX_REGS||b+o.w.reduce((a,w)=>a+w.v.length,0)>MAX_BYTES)return[413,{e:'lleno'}];
// Un registro solo se reemplaza si quien escribe ya vio la última versión. Si no, recibe la que hay y decide
for(const w of o.w)q.push(db.prepare('UPDATE casas SET seq=seq+1 WHERE id=?1').bind(o.c),db.prepare('INSERT INTO regs(casa,id,n,v,x) SELECT ?1,?2,seq,?3,?4 FROM casas WHERE id=?1 ON CONFLICT(casa,id) DO UPDATE SET n=excluded.n,v=excluded.v,x=excluded.x WHERE regs.n=?5').bind(o.c,w.i,w.v,w.x,w.b))}
q.push(db.prepare('SELECT id AS i,n,v FROM regs WHERE casa=?1 AND n>?2 ORDER BY n LIMIT '+(PAG+1)).bind(o.c,o.s),db.prepare('SELECT seq FROM casas WHERE id=?1').bind(o.c));
const r=await db.batch(q),f=r.at(-2).results,mas=f.length>PAG;if(mas)f.pop();return[200,{n:mas?f.at(-1).n:r.at(-1).results[0].seq,r:f,mas}]};

// Transcribe la foto de una boleta. Solo atiende a teléfonos con una casa vigente. La imagen no se guarda. El tope diario cuida la cuota gratis de la cuenta
const MODELO='@cf/google/gemma-4-26b-a4b-it',FOTOS=40,IDEAS=40;
const PIDE='Transcribe esta boleta de supermercado chilena. Copia cada línea impresa, de arriba hacia abajo, una por línea, con sus códigos, cantidades, pesos y precios tal como aparecen. Deja dos espacios entre el nombre y el precio. No traduzcas, no resumas, no corrijas abreviaturas y no agregues comentarios. Si algo no se lee, omite esa línea. Si la imagen no es una boleta, responde solo NADA.';
export const leeFoto=async(o,env,dia=Math.floor(Date.now()/864e5))=>{if(typeof o?.f!=='string'||o.f.length>MAX_CUERPO||!/^data:image\/jpeg;base64,[\w+/]{100,}={0,2}$/.test(o.f)||!txt(o.c,20,30)||!txt(o.k,40,50))return[400,{e:'formato'}];if(!env.AI)return[503,{e:'ia'}];
const[c,t]=await conIA(o,env,'uso',+env.MAX_FOTOS||FOTOS,dia,{messages:[{role:'user',content:[{type:'text',text:PIDE},{type:'image_url',image_url:{url:o.f}}]}],max_tokens:3000,temperature:0});return c===200?[200,{t:t.slice(0,2e4)}]:[c,t]};

// Propone preparaciones con los alimentos de una casa. Recibe nombres, cantidades y, si vienen, las kcal y macros que faltan para esa comida. No los guarda. Las kcal las calcula el teléfono
const COM={des:'el desayuno',col:'un snack liviano entre comidas',alm:'el almuerzo',onc:'la once, que es la comida chilena de la tarde con té y pan',cen:'la cena'},lin=(x,n)=>typeof x==='string'?x.replace(/\s+/g,' ').trim().slice(0,n):'';
// Si no hay aceite en Casa, el pedido lo dice. De lo contrario el modelo lo anota igual y esa preparación se descarta
const PREP=(m,l,no,t,ac=l.some(x=>/(?<!\b(en|al|con|sin) )\baceites?\b/.test(llano(x[0]))))=>`Eres cocinero en una casa chilena. Propón 4 preparaciones distintas para ${COM[m]}, para una persona, usando solo estos alimentos que hay en casa:
${l.map(x=>`- ${x[0]}: ${Math.round(x[1])} ${x[2]}`).join('\n')}

Reglas:
- Usa solo alimentos de la lista, con el nombre exacto de la lista. También puedes usar agua, té, sal y condimentos secos, que no se anotan.
- Todo alimento que nombres en los pasos tiene que estar en ALIMENTOS${ac?', también el aceite':''}.
${ac?'':'- En esta casa no hay aceite. No lo uses ni lo nombres. Cocina en sartén antiadherente, al horno o hervido.\n'}- Las cantidades van en gramos o ml, nunca en unidades, y son del alimento tal como aparece en la lista (ya cocido si dice cocido). Un huevo pesa 50.
${t?`- Cada preparación debe acercarse a ${t[0]} kcal, con ${t[1]} g de proteína, ${t[2]} g de carbohidratos y ${t[3]} g de grasas en total. Elige los alimentos y las cantidades para eso, primero por las kcal y la proteína.\n${ac?'- El aceite va solo en preparaciones saladas. Nunca va con avena, yogur, leche ni fruta.\n':''}`:''}- Porciones normales para una persona. De 1 a 7 alimentos por preparación. No es obligatorio usar todo.
- Comidas caseras chilenas, que combinen bien y sean propias de ${COM[m]}.
- Nombre corto en español de Chile, sin adjetivos de propaganda.
- De 2 a 5 pasos breves, en imperativo de tú (corta, muele, cocina, sirve). Si el alimento dice cocido, parte por cocerlo.${no.length?`\n- No repitas estas: ${no.join('; ')}.`:''}
Escribe cada preparación así, sin nada antes ni después:
NOMBRE: nombre
ALIMENTOS: nombre exacto = cantidad; nombre exacto = cantidad
PASOS: paso | paso | paso`;
// El mismo pedido para quien usa la app en inglés
const COME={des:'breakfast',col:'a light snack between meals',alm:'lunch',onc:'tea, the Chilean evening meal of tea and bread',cen:'dinner'};
const PREPE=(m,l,no,t,ac=l.some(x=>/(?<!\b(in|with|without|no) (\w+ )?)\boils?\b/.test(llano(x[0]))))=>`You are a home cook. Suggest 4 different dishes for ${COME[m]}, for one person, using only these foods available at home:
${l.map(x=>`- ${x[0]}: ${Math.round(x[1])} ${x[2]}`).join('\n')}

Rules:
- Use only foods from the list, with the exact name from the list. You may also use water, tea, salt and dried seasonings, which are not written down.
- Every food you name in the steps must be in FOODS${ac?', including oil':''}.
${ac?'':'- There is no oil in this home. Do not use it or name it. Cook in a non-stick pan, in the oven or boiled.\n'}- Quantities are in grams or ml, never in units, and refer to the food as it appears in the list (already cooked if it says cooked). One egg weighs 50.
${t?`- Each dish should come close to ${t[0]} kcal, with ${t[1]} g of protein, ${t[2]} g of carbs and ${t[3]} g of fat in total. Choose the foods and quantities for that, kcal and protein first.\n${ac?'- Oil goes only in savory dishes. Never with oats, yogurt, milk or fruit.\n':''}`:''}- Normal portions for one person. From 1 to 7 foods per dish. You do not have to use everything.
- Simple home cooking, with foods that go well together and suit ${COME[m]}.
- Short name in English, with no advertising adjectives.
- From 2 to 5 short steps, in the imperative (cut, mash, cook, serve). If the food says cooked or boiled, start by cooking it.${no.length?`\n- Do not repeat these: ${no.join('; ')}.`:''}
Write each dish like this, with nothing before or after:
NAME: name
FOODS: exact name = quantity; exact name = quantity
STEPS: step | step | step`;
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
// Lo que el modelo puede usar sin que esté en la lista. Si lo anota con cantidad, se ignora
const LIBRE=/^(sal|agua|te|pimienta|oregano|comino|merken|aji de color|paprika|canela|laurel|tomillo|romero|curcuma|condimentos|especias)( (de mar|fina|caliente|hervida|negra|molida|secos?))*$/,LIBRE_EN=/^((sea|fine|hot|boiling|black|ground|dried|dry) )*(salt|water|tea|pepper|oregano|cumin|merken|paprika|cinnamon|bay lea(f|ves)|thyme|rosemary|turmeric|seasonings?|spices?|herbs?)( powder)?$/;
// Lee la respuesta. Descarta la preparación que use algo que no está en la lista
const leePrep=(t,l,en)=>{const[KN,KA,KP]=en?['NAME','FOODS','STEPS']:['NOMBRE','ALIMENTOS','PASOS'],LI=en?LIBRE_EN:LIBRE,N=l.map(x=>llano(x[0])),campo=(b,k)=>lin(b.match(new RegExp('(?:^|\\n)[\\s*#-]*'+k+'[\\s*]*:[\\s*]*([^\\n]+)','i'))?.[1],2e3);
return t.split(new RegExp(`\\n(?=[\\s*#\\d.-]*${KN})`,'i')).map(b=>{b=b.replace(new RegExp(`^[\\s*#\\d.-]+(?=${KN})`,'i'),'');const n=lin(campo(b,KN).replace(/\*/g,''),80),i=campo(b,KA).split(';').filter(x=>x.trim()).map(x=>{const m=x.match(/^(.+?)\s*[=:]\s*(\d+(?:[.,]\d+)?)\s*(?:g|gr|ml)?\.?\s*$/i);const j=m?N.indexOf(llano(m[1])):-1;return m?j<0&&LI.test(llano(m[1]))?null:[j+1,+m[2].replace(',','.')]:N.includes(llano(x.split(/[=:]/)[0]))?[0,0]:null}).filter(Boolean),p=campo(b,KP).split('|').map(x=>lin(x,240)).filter(Boolean);return{n,i,p}}).filter(x=>x.n&&x.p.length&&x.i.length&&x.i.length<13&&x.i.every(([j,g])=>j>0&&g>0)).slice(0,5)};
export const propone=async(o,env,dia=Math.floor(Date.now()/864e5))=>{const l=Array.isArray(o?.l)&&o.l.length<=60?o.l.map(x=>Array.isArray(x)&&lin(x[0],80)&&x[1]>0&&x[1]<=1e6?[lin(x[0],80),x[1],x[2]==='ml'?'ml':'g']:null):[];if(!Object.hasOwn(COM,o?.m)||l.length<2||l.includes(null)||!txt(o.c,20,30)||!txt(o.k,40,50))return[400,{e:'formato'}];if(!env.AI)return[503,{e:'ia'}];
const en=o.i==='en',no=(Array.isArray(o.no)?o.no:[]).slice(-12).map(x=>lin(x,80)).filter(Boolean),me=Array.isArray(o.t)&&o.t.length===4&&o.t.every(x=>Number.isFinite(x)&&x>=0&&x<=1e4)?o.t.map(Math.round):null,[c,t]=await conIA(o,env,'uso_ideas',+env.MAX_IDEAS||IDEAS,dia,{messages:[{role:'user',content:(en?PREPE:PREP)(o.m,l,no,me)}],max_tokens:1800,temperature:.7});if(c!==200)return[c,t];
const r=leePrep(t,l,en);return r.length?[200,{r}]:[502,{e:'ia'}]};

// Pide algo al modelo por una casa vigente, dentro del tope diario de su tabla. Devuelve [200, texto] o el error
const conIA=async(o,env,tabla,max,dia,q)=>{if((await env.DB.prepare('SELECT tok FROM casas WHERE id=?1').bind(o.c).first())?.tok!==await sha(o.k))return[404,{e:'casa'}];
await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ${tabla}(dia INTEGER PRIMARY KEY,n INTEGER NOT NULL)`).run();const u=await env.DB.prepare(`INSERT INTO ${tabla}(dia,n) VALUES(?1,1) ON CONFLICT(dia) DO UPDATE SET n=n+1 WHERE n<?2 RETURNING n`).bind(dia,max).first();if(!u)return[429,{e:'cuota'}];
let r;try{r=await env.AI.run(MODELO,{...q,chat_template_kwargs:{enable_thinking:false}})}catch(e){const m=String(e?.message||e);return[/4006|neurons|allocation/i.test(m)?429:502,{e:/4006|neurons|allocation/i.test(m)?'cuota':'ia'}]}
const t=r?.response??r?.choices?.[0]?.message?.content;return typeof t==='string'?[200,t.replace(/```\w*/g,'').trim()]:[502,{e:'ia'}]};

const json=(c,o,h)=>new Response(JSON.stringify(o),{status:c,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
export default{async fetch(req,env){const u=new URL(req.url);if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
const og=req.headers.get('Origin'),h=og===ORIG?{'Access-Control-Allow-Origin':ORIG,Vary:'Origin'}:{};
const foto={'/api/b':leeFoto,'/api/p':propone}[u.pathname];if(!foto&&u.pathname!=='/api/s')return json(404,{e:'ruta'},h);
if(og&&og!==ORIG&&og!==u.origin)return json(403,{e:'origen'});
if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...h,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
if(req.method!=='POST')return json(405,{e:'metodo'},h);if(!env.DB)return json(503,{e:'base'},h);
let o;try{if(+(req.headers.get('Content-Length')||0)>MAX_CUERPO)return json(413,{e:'grande'},h);const t=await req.text();if(t.length>MAX_CUERPO)return json(413,{e:'grande'},h);o=JSON.parse(t)}catch{return json(400,{e:'formato'},h)}
if(foto){try{const[c,r]=await foto(o,env);return json(c,r,h)}catch(e){return/no such table: casas/i.test(String(e?.message)+String(e?.cause?.message))?json(404,{e:'casa'},h):json(500,{e:'servicio'},h)}}
const max=+env.MAX_CASAS||50;
try{const[c,r]=await atiende(o,env.DB,max);return json(c,r,h)}catch(e){if(/no such table/i.test(String(e?.message)+String(e?.cause?.message)))try{await env.DB.batch(TABLAS.map(t=>env.DB.prepare(t)));const[c,r]=await atiende(o,env.DB,max);return json(c,r,h)}catch{}
return json(500,{e:'servicio'},h)}}};
