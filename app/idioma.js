// Idioma de la app. Se prueba con: node test.mjs
// El español es el idioma base: los nombres de alimentos, platos y productos se guardan y se comparten en español, y se traducen al mostrarlos.
// Así dos teléfonos en idiomas distintos entienden los mismos datos. Lo que la persona escribió se muestra tal cual.
import{TEXTOS,NOMBRES,UNIDADES,CUENTA,PEDIDOS}from'./en.js';
const CL='alforja-idioma',guardado=()=>{try{return localStorage.getItem(CL)}catch{return null}};
// Parte en el idioma del teléfono. La elección hecha en Perfil queda en este teléfono y no se comparte
export const elegido=()=>['es','en'].includes(guardado())?guardado():'';
export const IDI=typeof document==='undefined'?globalThis.IDIOMA||'es':elegido()||(/^es\b/i.test(navigator.language||'es')?'es':'en');
export const guardaIdi=v=>{try{localStorage.setItem(CL,v);return true}catch{return false}};
export const EN=IDI==='en',LOC=EN?'en-US':'es-CL';

const pares=t=>t.trim().split('\n').map(l=>l.replaceAll('¶','\n').split('|')),TX=new Map(EN?pares(TEXTOS):[]),NB=new Map(EN?pares(NOMBRES):[]);
for(const[a,b]of[...NB]){const c=a.toLowerCase();if(!NB.has(c))NB.set(c,b.toLowerCase())}
// De vuelta al español, para que "Tomatoes" escrito a mano sea el mismo producto que "Tomates". Si dos nombres se traducen igual, vale el primero
const AT=new Map;for(const[a,b]of NB)if(!AT.has(b.toLowerCase()))AT.set(b.toLowerCase(),a);
const COMA=[...NB.keys()].filter(n=>n.includes(', '));
const UN=new Map(pares(UNIDADES).map(([k,...v])=>[k,v])),CU=new Map(pares(CUENTA).map(([k,...v])=>[k,v])),mult=w=>/(x|ch|sh|ss)$/.test(w)?w+'es':/\ds?$|s$/.test(w)?w:/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+'s',cuan=([a,b],q)=>q===1?a:b||a.replace(/^(.*?)(?=$| of | \()/,mult);
// Nombre para mostrar. También traduce varios nombres juntos: "Manzana, nueces y miel"
export const $n=s=>{if(!EN||typeof s!=='string'||!s)return s;const x=NB.get(s)||UN.get(s)?.[0];if(x)return x;if(s.includes(' + '))return s.split(' + ').map($n).join(' + ');if(!/, | y /.test(s))return s;
let t=s;COMA.forEach((n,i)=>t=t.replaceAll(n,`\u0002${i}\u0002`));const uno=p=>/^\u0002\d+\u0002$/.test(p)?NB.get(COMA[+p.slice(1,-1)]):NB.get(p),l=t.split(', ').map(p=>{const v=uno(p);if(v)return v;const q=p.split(' y ').map(uno);return q.length>1&&q.every(Boolean)?q.join(' and '):p});
return l.join(', ').replace(/\u0002(\d+)\u0002/g,(_,i)=>COMA[i])};
// Un nombre en los dos idiomas, para buscarlo de cualquiera de las dos formas
export const $b=s=>EN&&$n(s)!==s?s+' '+$n(s):s;
// Nombre para guardar
export const $g=s=>{if(!EN||typeof s!=='string')return s;const t=s.trim();return NB.has(t)?t:AT.get(t.toLowerCase())||s};

// Lo que se elige en Pedimos delivery. Va aparte de los alimentos para no mezclar sus nombres
const PD=new Map(EN?pares(PEDIDOS):[]);
export const $d=s=>PD.get(s)??s;

// Medidas caseras en inglés: 1 cup, 2 cups. Una que escribió la persona solo cambia a plural
export const UNID=[...UN.keys()];
export const $u=(n,q=1)=>!EN?n:cuan(UN.get(n)||[n],q);
// La unidad de un alimento es su nombre: 2 eggs, 1 apple
export const $c=(n,q=1)=>cuan(CU.get(n)||(NB.has(n)?[$n(n).toLowerCase()]:['unit']),q);

// Separa una frase con datos en textos y etiquetas. fn recibe cada texto, con {} en el lugar de cada dato, y devuelve su traducción
const D0='\u0001';
export const trozos=(s,fn)=>{const cambia=x=>{const m=x.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!/\p{L}/u.test(m[2].replace(/\u0001\d+\u0001/g,'')))return x;const d=[],k=m[2].replace(/\u0001\d+\u0001/g,y=>(d.push(y),'{}')).replace(/\s+/g,' ');let r=fn(k);if(r==null)return x;let i=0;r=r.replace(/\{(\d?)\}/g,(_,n)=>d[n?n-1:i++].replace(/\u0001$/,'n'+D0));return m[1]+r+m[3]};
s=s.replace(/((?:aria-label|placeholder|title|alt)=")([^"]*)/g,(_,a,b)=>a+cambia(b));if(!/[<>]/.test(s)&&/="/.test(s))return s;
const i=s.indexOf('>'),j=s.indexOf('<'),ini=i>=0&&(j<0||i<j)&&/="|^"|^ |^\u0001/.test(s.slice(0,i))?i+1:0;
return s.slice(0,ini)+s.slice(ini).replace(/<[^>]*(>|$)|[^<]+/g,x=>x[0]==='<'?x:cambia(x))};
export const junta=s=>s.reduce((a,x,i)=>a+D0+(i-1)+D0+x);
const VI=new Map,arma=c=>{let p=VI.get(c);if(!p){const s=typeof c==='string'?c:junta(c);p=trozos(s,k=>{const v=TX.get(k);if(v===undefined&&globalThis.FALTAN)globalThis.FALTAN.add(k);return v}).split(D0);VI.set(c,p)}return p};
// Texto de la interfaz. Se usa como $t('Guardar') o como $t`Quedan ${n} g`. En español devuelve lo mismo que recibe
export const $t=(s,...v)=>{if(!EN)return typeof s==='string'?s:s.reduce((a,x,i)=>a+v[i-1]+x);const p=arma(s);if(p.length===1)return p[0];let r='';for(let i=0;i<p.length;i++)r+=i%2?p[i].endsWith('n')?$n(v[parseInt(p[i])]):v[+p[i]]:p[i];return r};
