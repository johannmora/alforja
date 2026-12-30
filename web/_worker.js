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
const MODELO='@cf/google/gemma-4-26b-a4b-it',FOTOS=40;
const PIDE='Transcribe esta boleta de supermercado chilena. Copia cada línea impresa, de arriba hacia abajo, una por línea, con sus códigos, cantidades, pesos y precios tal como aparecen. Deja dos espacios entre el nombre y el precio. No traduzcas, no resumas, no corrijas abreviaturas y no agregues comentarios. Si algo no se lee, omite esa línea. Si la imagen no es una boleta, responde solo NADA.';
export const leeFoto=async(o,env,dia=Math.floor(Date.now()/864e5))=>{if(typeof o?.f!=='string'||o.f.length>MAX_CUERPO||!/^data:image\/jpeg;base64,[\w+/]{100,}={0,2}$/.test(o.f)||!txt(o.c,20,30)||!txt(o.k,40,50))return[400,{e:'formato'}];if(!env.AI)return[503,{e:'ia'}];
if((await env.DB.prepare('SELECT tok FROM casas WHERE id=?1').bind(o.c).first())?.tok!==await sha(o.k))return[404,{e:'casa'}];
await env.DB.prepare('CREATE TABLE IF NOT EXISTS uso(dia INTEGER PRIMARY KEY,n INTEGER NOT NULL)').run();const u=await env.DB.prepare('INSERT INTO uso(dia,n) VALUES(?1,1) ON CONFLICT(dia) DO UPDATE SET n=n+1 WHERE n<?2 RETURNING n').bind(dia,+env.MAX_FOTOS||FOTOS).first();if(!u)return[429,{e:'cuota'}];
let r;try{r=await env.AI.run(MODELO,{messages:[{role:'user',content:[{type:'text',text:PIDE},{type:'image_url',image_url:{url:o.f}}]}],max_tokens:3000,temperature:0,chat_template_kwargs:{enable_thinking:false}})}catch(e){const m=String(e?.message||e);return[/4006|neurons|allocation/i.test(m)?429:502,{e:/4006|neurons|allocation/i.test(m)?'cuota':'ia'}]}
const t=r?.response??r?.choices?.[0]?.message?.content;if(typeof t!=='string')return[502,{e:'ia'}];return[200,{t:t.replace(/```\w*/g,'').trim().slice(0,2e4)}]};

const json=(c,o,h)=>new Response(JSON.stringify(o),{status:c,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
export default{async fetch(req,env){const u=new URL(req.url);if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
const og=req.headers.get('Origin'),h=og===ORIG?{'Access-Control-Allow-Origin':ORIG,Vary:'Origin'}:{};
const foto=u.pathname==='/api/b';if(!foto&&u.pathname!=='/api/s')return json(404,{e:'ruta'},h);
if(og&&og!==ORIG&&og!==u.origin)return json(403,{e:'origen'});
if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...h,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
if(req.method!=='POST')return json(405,{e:'metodo'},h);if(!env.DB)return json(503,{e:'base'},h);
let o;try{if(+(req.headers.get('Content-Length')||0)>MAX_CUERPO)return json(413,{e:'grande'},h);const t=await req.text();if(t.length>MAX_CUERPO)return json(413,{e:'grande'},h);o=JSON.parse(t)}catch{return json(400,{e:'formato'},h)}
if(foto){try{const[c,r]=await leeFoto(o,env);return json(c,r,h)}catch(e){return/no such table: casas/i.test(String(e?.message)+String(e?.cause?.message))?json(404,{e:'casa'},h):json(500,{e:'servicio'},h)}}
const max=+env.MAX_CASAS||50;
try{const[c,r]=await atiende(o,env.DB,max);return json(c,r,h)}catch(e){if(/no such table/i.test(String(e?.message)+String(e?.cause?.message)))try{await env.DB.batch(TABLAS.map(t=>env.DB.prepare(t)));const[c,r]=await atiende(o,env.DB,max);return json(c,r,h)}catch{}
return json(500,{e:'servicio'},h)}}};
