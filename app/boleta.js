// Lectura de boletas de supermercado, sin interfaz ni dependencias. Todo ocurre en el teléfono. Se prueba con: node test.mjs
import{fold}from'./lib.js';
import{adivina,pesoDe,PROD}from'./casa.js';
import{valid}from'./scan.js';

/* ---------- texto de un PDF ---------- */
const fallo=c=>Object.assign(Error(c),{cod:c}),MAXB=1.5e7,lat=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return s},byt=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
// Lo que sigue al bloque comprimido se ignora: varios emisores dejan un salto de línea que el navegador rechaza
const infla=async b=>{const d=new DecompressionStream('deflate'),w=d.writable.getWriter(),r=d.readable.getReader(),l=[];w.write(b).catch(()=>{});w.close().catch(()=>{});let n=0;try{for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>MAXB)throw fallo('grande');l.push(value)}}catch(e){if(e.cod)throw e}const o=new Uint8Array(n);let i=0;for(const x of l){o.set(x,i);i+=x.length}return o};
const a85=s=>{const o=[];let t=[];s=s.replace(/^\s*<~/,'').split('~>')[0];for(const c of s){if(/\s/.test(c))continue;if(c==='z'&&!t.length){o.push(0,0,0,0);continue}t.push(c.charCodeAt(0)-33);if(t.length===5){const n=t.reduce((a,x)=>a*85+x,0);o.push(n/2**24&255,n/65536&255,n/256&255,n&255);t=[]}}if(t.length>1){const k=t.length;while(t.length<5)t.push(84);const n=t.reduce((a,x)=>a*85+x,0);o.push(...[n/2**24&255,n/65536&255,n/256&255].slice(0,k-1))}return Uint8Array.from(o)};
// Lector de los valores de un PDF. Nombres como '/N', textos como {t}, referencias como {r} y operadores como {op}
const lector=(s,i=0)=>{const esp=/[\0\t\n\f\r ]/,fin=/[\0\t\n\f\r ()<>\[\]{}\/%]/;
const salta=()=>{for(;i<s.length;i++){if(s[i]==='%'){while(i<s.length&&s[i]!=='\n'&&s[i]!=='\r')i++}else if(!esp.test(s[i]))return}};
const lee=(ref=1)=>{salta();if(i>=s.length)return;const c=s[i];
if(c==='/'){let j=++i;while(i<s.length&&!fin.test(s[i]))i++;return'/'+s.slice(j,i).replace(/#([\da-f]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)))}
if(c==='('){let n=1,o='';for(i++;i<s.length;i++){let d=s[i];if(d==='\\'){d=s[++i];const m=/^[0-7]{1,3}/.exec(s.slice(i,i+3));if(m){o+=String.fromCharCode(parseInt(m[0],8)&255);i+=m[0].length-1}else if(d==='\r'||d==='\n'){if(d==='\r'&&s[i+1]==='\n')i++}else o+=({n:'\n',r:'\r',t:'\t',b:'\b',f:'\f'})[d]??d;continue}if(d==='(')n++;if(d===')'&&!--n){i++;break}o+=d}return{t:o}}
if(c==='<'&&s[i+1]==='<'){i+=2;const o=Object.create(null);for(;;){salta();if(i>=s.length)return o;if(s[i]==='>'){i+=2;return o}const k=lee();if(typeof k!=='string'||k[0]!=='/')continue;o[k.slice(1)]=lee()}}
if(c==='<'){const j=s.indexOf('>',i);let h=s.slice(i+1,j<0?s.length:j).replace(/\s/g,'');i=j<0?s.length:j+1;if(h.length%2)h+='0';return{t:(h.match(/../g)||[]).map(x=>String.fromCharCode(parseInt(x,16))).join('')}}
if(c==='['){i++;const l=[];for(;;){salta();if(i>=s.length)return l;if(s[i]===']'){i++;return l}l.push(lee(ref))}}
if(/[)>\]{}]/.test(c)){i++;return{op:c}}
const j=i;while(i<s.length&&!fin.test(s[i]))i++;const w=s.slice(j,i);
if(/^[+-]?[\d.]+$/.test(w)){if(ref&&/^\d+$/.test(w)){const m=/^\s+\d+\s+R(?![A-Za-z])/.exec(s.slice(i,i+24));if(m){i+=m[0].length;return{r:+w}}}return parseFloat(w)||0}
return w==='true'||w==='false'||w==='null'?null:{op:w}};
return{lee,get i(){return i},set i(v){i=v}}};

const GLI={space:' ',period:'.',comma:',',colon:':',hyphen:'-',slash:'/',dollar:'$',percent:'%',parenleft:'(',parenright:')',asterisk:'*',plus:'+',equal:'=',ampersand:'&',at:'@',aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',ntilde:'ñ',Aacute:'Á',Eacute:'É',Iacute:'Í',Oacute:'Ó',Uacute:'Ú',Ntilde:'Ñ',udieresis:'ü',degree:'°',zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9'};
const u16=t=>{let o='';for(let i=0;i+1<t.length;i+=2)o+=String.fromCharCode(t.charCodeAt(i)<<8|t.charCodeAt(i+1));return o},nro=t=>[...t].reduce((a,c)=>a*256+c.charCodeAt(0),0);
const cmap=s=>{const M=new Map,L=lector(s);let p=[];for(let x;(x=L.lee(0))!==undefined;){if(x?.op){if(x.op==='endbfchar')for(let i=0;i+1<p.length;i+=2)M.set(nro(p[i].t||''),u16(p[i+1]?.t||''));if(x.op==='endbfrange')for(let i=0;i+2<p.length;i+=3){const a=nro(p[i].t||''),b=Math.min(nro(p[i+1].t||''),a+65535),d=p[i+2];for(let c=a;c<=b;c++){if(Array.isArray(d))M.set(c,u16(d[c-a]?.t||''));else{const z=u16(d.t||'');M.set(c,z.slice(0,-1)+String.fromCharCode(z.charCodeAt(z.length-1)+c-a))}}}p=[]}else p.push(x)}return M};
const por=(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5]];

export const pdfTexto=async b=>{const s=lat(b);if(s.slice(0,1024).indexOf('%PDF-')<0)throw fallo('nopdf');if(/\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(s))throw fallo('clave');
const O=new Map,S=new Map,re=/(\d+)\s+\d+\s+obj\b/g;for(let m;m=re.exec(s);){const L=lector(s,re.lastIndex),v=L.lee();let f=L.i;const z=/^\s*stream(\r\n|\n|\r)/.exec(s.slice(f,f+40));if(z){const a=f+z[0].length;let e=typeof v?.Length==='number'&&/^\s*endstream/.test(s.slice(a+v.Length,a+v.Length+14))?a+v.Length:s.indexOf('endstream',a);if(e<0)e=s.length;S.set(+m[1],[a,e]);f=e}else S.delete(+m[1]);O.set(+m[1],v);re.lastIndex=Math.max(f,re.lastIndex)}
const V=x=>{for(let n=0;x&&x.r!==undefined&&n<9;n++)x=O.get(x.r);return x};
const flujo=async n=>{const r=S.get(n),d=O.get(n);if(!r)return null;let x=b.subarray(...r);for(const f of[V(d.Filter)].flat().filter(Boolean).map(V)){if(f==='/FlateDecode'||f==='/Fl')x=await infla(x);else if(f==='/ASCII85Decode'||f==='/A85')x=a85(lat(x));else return null}return x};
for(const[n,d]of[...O])if(d?.Type==='/ObjStm'){const x=await flujo(n);if(!x)continue;const t=lat(x),L=lector(t),N=V(d.N)||0,q=[];for(let i=0;i<N;i++)q.push([L.lee(0),L.lee(0)]);for(const[id,o]of q)if(!O.has(id))O.set(id,lector(t,V(d.First)+o).lee())}
const F=new Map,fuente=async ref=>{const k=ref?.r??ref;if(F.has(k))return F.get(k);const f=V(ref)||{},t0=f.Subtype==='/Type0',M=f.ToUnicode?.r!==undefined?cmap(lat(await flujo(f.ToUnicode.r)||new Uint8Array)):null,W=new Map;let dw=500;
if(t0){const d=V(V(f.DescendantFonts)?.[0])||{},w=V(d.W)||[];dw=V(d.DW)??1000;for(let i=0;i<w.length;){const a=V(w[i]),c=V(w[i+1]);if(Array.isArray(c)){c.forEach((x,j)=>W.set(a+j,V(x)));i+=2}else{for(let j=a;j<=c&&j<a+65536;j++)W.set(j,V(w[i+2]));i+=3}}}else(V(f.Widths)||[]).forEach((x,j)=>W.set((V(f.FirstChar)||0)+j,V(x)));
const D=new Map;let c=0;for(const x of V(V(f.Encoding)?.Differences)||[])if(typeof x==='number')c=x;else if(typeof x==='string'){const g=x.slice(1);D.set(c++,GLI[g]??(g.length===1?g:/^uni[\dA-F]{4}$/i.test(g)?String.fromCharCode(parseInt(g.slice(3),16)):''))}
const esc=f.Subtype==='/Type3'?(V(f.FontMatrix)?.[0]||.001):.001,win=new TextDecoder('windows-1252'),o={de:t=>{const l=[];for(let i=0;i<t.length;i+=t0?2:1){const k=t0?t.charCodeAt(i)<<8|t.charCodeAt(i+1):t.charCodeAt(i);l.push([M?.get(k)??(t0?'':D.get(k)??win.decode(Uint8Array.of(k))),(W.get(k)??dw)*esc,!t0&&k===32])}return l}};F.set(k,o);return o};
const G=[];let pag=0;
const corre=async(t,R,ctm,hondo)=>{const L=lector(t),pila=[],font=V(R?.Font)||{},xo=V(R?.XObject)||{};let a=[],g={m:ctm,f:null,z:1,c:0,w:0,h:1,l:0,r:0},tm=[1,0,0,1,0,0],tl=tm;
const pon=(l,adj)=>{for(const x of l)if(typeof x==='number')tm=por([1,0,0,1,-x/1000*g.z*g.h,0],tm);else if(x?.t!==undefined&&g.f)for(const[ch,w,sp]of g.f.de(x.t)){const M=por([g.z*g.h,0,0,g.z,0,g.r],por(tm,g.m)),dx=(w*g.z+g.c+(sp?g.w:0))*g.h;if(ch.trim()&&Math.abs(M[1])<Math.abs(M[0])*.2)G.push({p:pag,x:M[4],y:M[5],w:w*M[0],z:Math.abs(M[3])||1,ch});tm=por([1,0,0,1,dx,0],tm)}},sig=(x,y)=>{tl=por([1,0,0,1,x,y],tl);tm=tl};
for(let x;(x=L.lee(0))!==undefined;){if(!x?.op){a.push(x);continue}const o=x.op,n=a.map(v=>typeof v==='number'?v:0);
if(o==='q')pila.push({...g});else if(o==='Q')g=pila.pop()||g;else if(o==='cm')g.m=por(n,g.m);else if(o==='BT')tm=tl=[1,0,0,1,0,0];else if(o==='Tf'){g.z=n[1];g.f=font[String(a[0]).slice(1)]?await fuente(font[String(a[0]).slice(1)]):null}else if(o==='Tm')tm=tl=n.slice(0,6);else if(o==='Td')sig(n[0],n[1]);else if(o==='TD'){g.l=-n[1];sig(n[0],n[1])}else if(o==='T*')sig(0,-g.l);else if(o==='TL')g.l=n[0];else if(o==='Tc')g.c=n[0];else if(o==='Tw')g.w=n[0];else if(o==='Tz')g.h=n[0]/100;else if(o==='Ts')g.r=n[0];else if(o==='Tj')pon(a);else if(o==='TJ')pon(a[0]||[]);else if(o==="'"){sig(0,-g.l);pon(a)}else if(o==='"'){g.w=n[0];g.c=n[1];sig(0,-g.l);pon([a[2]])}
else if(o==='BI'){const j=/\sEI(?=\s)/g;j.lastIndex=L.i;L.i=j.exec(t)?j.lastIndex:t.length}
else if(o==='Do'&&hondo<6){const r=xo[String(a[0]).slice(1)],d=V(r);if(d?.Subtype==='/Form'){const y=await flujo(r.r);if(y)await corre(lat(y),V(d.Resources)||R,por((V(d.Matrix)||[1,0,0,1,0,0]).map(V),g.m),hondo+1)}}a=[]}};
const pgs=[],vis=new Set,baja=(r,R)=>{const d=V(r);if(!d||vis.has(d)||pgs.length>30)return;vis.add(d);const q=V(d.Resources)||R;if(d.Kids)for(const k of V(d.Kids)||[])baja(k,q);else pgs.push([d,q])};
const cat=[...O.values()].filter(d=>d?.Type==='/Catalog').at(-1);if(cat)baja(cat.Pages);if(!pgs.length)for(const d of O.values())if(d?.Type==='/Page')pgs.push([d,V(d.Resources)]);
for(const[d,R]of pgs){pag++;const c=V(d.Contents),l=Array.isArray(c)?c:[d.Contents];let t='';for(const r of l){const x=r?.r!==undefined&&await flujo(r.r);if(x)t+=lat(x)+'\n'}await corre(t,R,[1,0,0,1,0,0],0)}
// De letras sueltas a líneas: misma altura, de izquierda a derecha, con espacio donde hay un hueco
G.sort((p,q)=>p.p-q.p||q.y-p.y);const fil=[];for(const c of G){const f=fil.at(-1);if(f&&f.p===c.p&&Math.abs(f.y-c.y)<Math.min(f.z,c.z)*.45)f.l.push(c);else fil.push({p:c.p,y:c.y,z:c.z,l:[c]})}
return fil.map(f=>{let o='',e=null;for(const c of f.l.sort((p,q)=>p.x-q.x)){if(e!==null){const h=(c.x-e)/c.z;o+=h>1.2?'  ':h>.17?' ':''}o+=c.ch;e=c.x+c.w}return o}).join('\n')};

/* ---------- de texto a productos ---------- */
const ABR=[[/\blch\b|\blech\b/,'leche'],[/\bdesc(rem)?\b|\bdesnat\w*/,'descremada'],[/\bsemidesc\w*|\bsemi desc\w*/,'semidescremada'],[/\bent\b/,'entera'],[/\byog(h|hu|hur|urt)?\b/,'yogurt'],[/\bgrie\b/,'griego'],[/\bqso\b/,'queso'],[/\bmant\b/,'mantequilla'],[/\bace?i?t?\b/,'aceite'],[/\boliv\b/,'oliva'],[/\bpech\b|\bpechu\b/,'pechuga'],[/\bpolo\b|\bpll?o\b/,'pollo'],[/\bmol\b/,'molida'],[/\bcne\b|\bcarn\b/,'carne'],[/\bjam\b/,'jamon'],[/\bintegr?\b/,'integral'],[/\bsals\b/,'salsa'],[/\btom\b/,'tomate'],[/\bspagh?et+i?\b/,'spaghetti'],[/\bazuc\b/,'azucar'],[/\bmerm\b/,'mermelada'],[/\bzana?h?\b/,'zanahoria'],[/\bporot\b/,'poroto'],[/\bhna\b/,'harina'],[/\bbroccoli\b/,'brocoli']];
const PROC=/\b(salsa|jugo|nectar|pure|pulpa|triturad|conserva|deshidrat|congelad|mermelada|bebida|snack|frit|chips|polvo|sopa|colado|compota|lata|ketchup|cherry|galleta|yogh?urt|leche|helado|agua|sabor|te|vinagre|torta|kuchen|empanada|pie|dulce)/;
const OTRO=/deterg|\breut\b|durabag|^lav\b|\bcloro\b|lavaloza|lava loza|shampoo|\bshamp\b|acondicionador|\bjabon|papel (hig|alum|mant)|\bhigienic|toalla|servillet|\bbolsas? (de )?(basura|reutil|camiset|ecol|papel|compra)|\bpanal|desodor|dental|dentifric|cepillo|limpia ?(piso|vidrio|bano|dor)|limpiador|desinfect|suavizante|esponja|ampolleta|\bpilas?\b|alimento (perro|gato)|(perro|gato|dog|cat) (adulto|chow|cachorro)|arena sanit|cigarr|despacho|\benvio\b|propina|donacion|aporte|\bservicio|insecticida|\bvelas?\b|afeitar|algodon/;
const FIN=/^(sub[ .-]*tot\w*|total|monto|neto|i\.?v\.?a|exento|vuelto|efectivo|tarjeta|debito|credito|redcompra|a pagar|forma de pago|medio de pago|pago)\b/,NADA=/descuento|\bdc?s?c?to\b|\bofertas?\b|precio antes|\bcanje\b|ahorr|promo(cion)?\b|cupon|\bpuntos\b|\br\.?u\.?t\b|folio|\bfecha\b|\bgiro\b|\bcajer|telefono|www\.|https?:|boleta electronica|casa matriz|sucursal|vendedor|\bs\.?i\.?i\.?\b|resolucion|\bcliente\b|\bpedido\b|\bpagina\b/;
const plata=t=>{const m=/^\$?\s*(-?)\s*\$?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)(?:,\d{1,2})?\s*(-?)$/.exec(t.trim());return m?(m[1]||m[3]?-1:1)*+m[2].replace(/[.,]/g,''):NaN},can=t=>+t.replace(',','.'),P='-?\\$?\\s?-?\\d{1,3}(?:[.,]\\d{3})+-?|-?\\$?\\s?-?\\d{2,7}-?',CN='\\d{1,3}(?:[.,]\\d{1,3})?',UN='kgs?|kilos?|un|und|unid|unidad(?:es)?|u|pza|c\\/u';
// Los códigos que parten con 2 los inventa cada local y llevan el peso adentro
const ean=c=>{const z=c.replace(/^0+(?=\d{12,13}$|\d{8}$)/,'');return valid(z)&&!/^2\d{12}$/.test(z)?z:''};
const casi=(q,p,t)=>Math.abs(q*p-t)<=Math.max(2,t*.004);
export const conoce=(n,kg)=>{let s=fold(n).replace(/[^a-z0-9%,. ]+/g,' ');for(const[a,b]of ABR)s=s.replace(a,b);s=s.replace(/\s+/g,' ').trim();if(/\bsemi\w* ?descremad|\bzapallo i/.test(s))return'';const a=adivina(s);if(a)return a;
// Frutas y verduras: en la boleta el nombre trae variedad, malla o kilo
const w=s.match(/^[a-z]+/)?.[0]||'',p=w.length>2&&!PROC.test(s.slice(w.length))&&PROD.find(p=>p.c===2&&fold(p.n).split(' ')[0].replace(/e?s?$/,'')===w.replace(/e?s?$/,''));return p?p.id:''};
const tam=(n,id)=>{const s=fold(n),w=pesoDe(n);if(w?.g||id!=='huevo')return w;const m=/(?:x\s*|\b)(6|10|12|15|18|20|24|30)\s*(?:u|un|und|unid\w*|huevos)?\b/.exec(s);return m?{un:+m[1]}:w};
const lindo=n=>{const s=n.replace(/[*_|]+/g,' ').replace(/\s+/g,' ').trim(),t=s===s.toUpperCase()?s.toLowerCase():s;return(t.charAt(0).toUpperCase()+t.slice(1)).slice(0,80)};

// Devuelve [{n,cod,q,g,w,id,otro}]: q envases, g gramos si se vendió por peso, w lo que trae cada envase, otro si no es comida
// Con `foto` tolera precios corridos de línea o ilegibles: el texto viene de una imagen
export const leeBoleta=(txt,foto)=>{let suelto='',cab=null,ini=0;const R=[],rl=new RegExp(`^(${CN})\\s*(${UN})?\\s*[x*]\\s*(\\d{1,3} \\d{3}|${P})\\s+(.*[a-z]{3}.*?)\\s+(${P})$`,'i'),rk=new RegExp(`^x\\s*(${CN})\\s*(?:kgs?|kilos?)$`,'i'),rb=new RegExp(`^(\\d{8,14})\\s+(${CN})\\s+(${P})\\s+(${P})$`),rq=new RegExp(`^(${CN})\\s*(${UN})?\\s*[x*@]\\s*(${P})\\s*(?:\\/?\\s*(?:${UN}))?(?:\\s*=?\\s+(${P}))?$`,'i'),rx=new RegExp(`^(.*?)\\s+(${CN})\\s*(${UN})?\\s*[x*@]\\s*(${P})\\s*(?:\\/?\\s*(?:${UN}))?(?:\\s*=?\\s+(${P}))?$`,'i'),rc=new RegExp(`^(.*?)\\s+(${CN})\\s*(${UN})?\\s+(${P})\\s+(${P})$`,'i'),r1=new RegExp(`^(.*?)\\s+(${P})(?:\\s+[A-Z])?$`);
for(const l0 of String(txt).slice(0,2e5).split(/\r?\n/)){const l=l0.replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim().replace(/^c[oó]d(?:igo)?\s*[:.]?\s*(?=\d{6})/i,''),s=fold(l);if(!l)continue;if(/^\d{8,14}$/.test(s)){const z=s;suelto=ean(z);ini=1;continue}// El total puede venir con un número o un signo delante
const fin=/^\d{8,14}\s/.test(s)?s:s.replace(/^[^a-z]+/,'');if(FIN.test(fin)){if(R.some(x=>x.t==='p'&&x.tot>0))break;continue}let m;
// Britt y otros: código, cantidad, precio y total en una línea y el nombre en la siguiente
if((m=rb.exec(l))&&casi(can(m[2]),plata(m[3]),plata(m[4]))){cab={cod:ean(m[1]),q:can(m[2]),p:plata(m[3]),tot:plata(m[4])};ini=1;continue}
if(cab&&/[a-z]{3}/i.test(l)){R.push({t:'p',n:l,kg:false,...cab});cab=null;continue}
// Lider: "x 0,245 KG" va debajo del producto
if(m=rk.exec(l)){const x=R.at(-1);if(x?.t==='p'&&isNaN(x.q)){x.q=can(m[1]);x.kg=true}continue}
if(m=rq.exec(l)){R.push({t:'q',q:can(m[1]),kg:/^k/i.test(m[2]||''),p:plata(m[3]),tot:m[4]?plata(m[4]):NaN});continue}if(NADA.test(s)||/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{1,2}:\d\d\b|^caja\b/.test(s))continue;
let x={t:'p',n:l,q:NaN,kg:false,p:NaN,tot:NaN};if((m=rl.exec(l))&&(casi(can(m[1]),plata(m[3].replace(' ','.')),plata(m[5]))||foto&&/\d[. ]\d{3}$/.test(m[3])))x={...x,n:m[4],q:can(m[1]),kg:/^k/i.test(m[2]||''),p:plata(m[3].replace(' ','.')),tot:plata(m[5])};else if((m=rx.exec(l))&&/[a-z]{3}/i.test(m[1]))x={...x,n:m[1],q:can(m[2]),kg:/^k/i.test(m[3]||''),p:plata(m[4]),tot:m[5]?plata(m[5]):plata(m[4])*can(m[2])};else if((m=rc.exec(l))&&/[a-z]{3}/i.test(m[1])&&casi(can(m[2]),plata(m[4]),plata(m[5])))x={...x,n:m[1],q:can(m[2]),kg:/^k/i.test(m[3]||''),p:plata(m[4]),tot:plata(m[5])};else if(m=r1.exec(l)){if(!ini&&/^(0\d|\d{4})/.test(m[2])&&!/^\d{8}/.test(l))continue;x.n=m[1];x.tot=plata(m[2])}
let c='';x.n=x.n.replace(/(^|\s)(\d{4,14})(?=\s|$)/,(z,a,d)=>c||d.length<8&&a?z:(c=d,' ')).replace(/^\s*\d{1,3}\s+(?=[A-Za-z]{3})/,y=>c?'':y).replace(/\s*\$?\s*(\d+[.,]\d{3}\s*kg)?\s*$/i,(z,k)=>{if(k&&isNaN(x.q)){x.q=can(k.replace(/\s*kg/i,''));x.kg=true}return k||/\$/.test(z)?'':z}).trim();x.cod=ean(c);if(c)ini=1;if(/^sub[ .-]*tot/.test(fold(x.n)))continue;if(/[a-záéíóúñ]{3}/i.test(x.n)){if(suelto&&!c)x.cod=suelto;suelto='';if(foto&&isNaN(x.tot)&&(x.cod||conoce(x.n,x.kg)||tam(x.n)))x.sin=1;R.push(x)}}
// La línea "2 x 990" va antes o después del producto según el supermercado: decide la cuenta
const cen=foto&&/cencosud|jumbo|santa isabel/i.test(txt);
R.forEach((r,i)=>{if(r.t!=='q')return;const v=(cen&&R[i+1]?[R[i+1]]:[R[i-1],R[i+1]]).filter(x=>x?.t==='p'&&isNaN(x.q)),t=r.q*r.p,x=v.find(x=>x.tot>0&&casi(r.q,r.p,x.tot))||(r.tot>0?v.find(x=>isNaN(x.tot)):0);if(x){x.q=r.q;x.kg=r.kg;x.p=r.p;if(isNaN(x.tot))x.tot=r.tot||t}else r.pend=1});
// Con el precio corrido la cuenta no calza: sigue el orden de las demás líneas de la boleta. Jumbo y Santa Isabel ponen la cantidad antes del producto
if(foto){let a=0;R.forEach((r,i)=>{if(r.t==='q'&&!r.pend)a+=R[i-1]?.q===r.q&&R[i-1]?.p===r.p?1:-1});if(cen||!a&&R[0]?.t==='q')a=-1;R.forEach((r,i)=>{if(!r.pend)return;const v=[R[i-1],R[i+1]].map(x=>x?.t==='p'&&isNaN(x.q)&&(x.tot>0||x.sin)?x:null),x=a<0?v[1]||v[0]:v[0]||v[1];if(x){x.q=r.q;x.kg=r.kg;x.p=r.p;x.tot=r.q*r.p}})}
const out=[];for(const x of R){if(x.t!=='p')continue;if(x.sin&&isNaN(x.tot))x.tot=1;if(isNaN(x.tot)||x.tot===0)continue;const q=x.q>0?x.q:1,kg=x.kg||q%1>0,id=conoce(x.n,kg),n=lindo(x.n),e=out.find(o=>(x.cod?o.cod===x.cod:o.n===n)&&!!o.g===kg);
if(x.tot<0&&(e||!foto)){if(e){if(kg)e.g-=Math.round(q*1000);else e.q-=q}continue}
if(e){if(kg)e.g+=Math.round(q*1000);else e.q+=q;continue}out.push({n,cod:x.cod,q:kg?1:q,g:kg?Math.round(q*1000):0,w:kg?null:tam(x.n,id),id,otro:!id&&OTRO.test(fold(x.n))})}
return out.filter(o=>o.q>0&&(o.g>0||!o.g)).slice(0,150)};
// Huella para avisar si la misma boleta se carga dos veces
export const huella=t=>{let h=5381;for(const c of t.replace(/\s+/g,''))h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)+t.replace(/\s+/g,'').length.toString(36)};
