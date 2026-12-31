// Toca la app como una persona, al azar pero con semilla fija, y después de cada paso revisa lo que siempre debe cumplirse:
// las filas de Hoy suman lo mismo que Plan, Ya lo comí registra lo que se muestra, Deshacer vuelve al estado previo y Casa no pierde ni gana productos
// El historial del navegador se imita porque Chrome limita cuántos avances acepta por segundo
import{simple}from'./casos.mjs';
export const azar=(sem,N,dos)=>{const siembra=simple({js:`${dos?`S('set').put({id:'main',goals:{k:2000,p:120,c:240,f:62},wk:Array(7).fill(0),meals:L.MEALS,water:2000,ready:true,ob:true,name:'Ana',par:{n:'Beto',k:1500,p:90}});`:''}
const W=['h0','h23','h16','h31'],K=['des','alm','onc','cen'];for(let i=-2;i<4;i++)S('menu').put({d:L.add(H,i),t:'dos',yo:{m:{}},m:Object.fromEntries(K.map((m,j)=>[m,{id:'s'+(i+2)+m,pl:W[j],n:'p'}]))});
S('foods').put({id:'r1',n:'Cazuela',b:'',u:'g',k:100,p:7,c:11,f:3,por:[{n:'porción',g:400}],at:1,use:0,rec:{ings:[{n:'Papa cocida',b:'',u:'g',g:800,k:696,p:15,c:160,f:1,q:''}],serv:2,cooked:0}});
S('foods').put({id:'f1',n:'Yogur Prueba',b:'Marca',u:'g',k:60,p:4,c:8,f:1,por:[{n:'pote',g:125}],at:2,use:0});S('combos').put({id:'c1',n:'Pan con palta',items:[{n:'Marraqueta',b:'',u:'g',g:100,k:270,p:9,c:56,f:1,q:'1 unidad'},{n:'Palta',b:'',u:'g',g:50,k:80,p:1,c:4,f:7,q:''}]});
const Q=(id,n,c,q,o)=>S('casa').put({id,n,c,q,u:'g',al:{},d:L.add(H,-9),...o});Q('pollo','Pechuga de pollo',0,1000,{fm:1000,fl:'bandeja'});Q('arroz','Arroz',4,300);Q('papa','Papas',2,700);Q('palta','Palta',2,300,{pz:150});Q('huevo','Huevos',1,600,{pz:50});`});
const js=`const HP=[{n:0}];history.pushState=x=>{HP.push(x)};history.go=n=>setTimeout(()=>{HP.length=Math.max(1,HP.length+n);dispatchEvent(new PopStateEvent('popstate',{state:HP.at(-1)}))},0);
let s=${sem}*7919;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},de=l=>l[Math.floor(rnd()*l.length)],zz=ms=>new Promise(r=>setTimeout(r,ms));
const quieto=async()=>{await zz(6);for(let i=0;i<400&&(ocup.size||__T.yendo||document.querySelector('dialog[data-x]'));i++){if(document.querySelector('dialog.pr:not([data-x])'))break;await zz(5)}await zz(4)};
const vis=q=>[...document.querySelectorAll(q)].filter(e=>!e.closest('[inert]')&&!e.disabled),cli=async(q,t='')=>{const e=vis(q).find(e=>e.textContent.includes(t));if(!e)return 0;e.click();await quieto();return 1};
const cierra=async()=>{for(let i=0;i<5&&document.querySelector('dialog.pr');i++)await cli('dialog.pr button','Cancelar');if(stack.length){back(stack.length);await quieto()}};
const dlg=async()=>{const l=vis('dialog.pr button').filter(b=>b.dataset.n!=null);if(!l.length)return;const b=de(l);log+=' ['+b.textContent.slice(0,28)+']';b.click();await quieto();if(document.querySelector('dialog.pr:not([data-x])'))await dlg()};
let log='';const INI=structuredClone({days:D.days,menu:D.menu,casa:D.casa});const mes=()=>de(D.set.meals).id,abre=async m=>{const e=vis('#app [data-v=meal]').find(x=>x.dataset.m===m);e.click();await quieto()};
const AC={
circulo:async m=>{const e=vis('#app [data-m='+m+'][data-fo]').find(x=>['ya','noya'].includes(x.dataset.a));if(!e)return 0;log+=' '+e.dataset.a;e.click();await quieto()},
yaHoja:async m=>{await abre(m);return cli('#pie [data-a=ya]')},
mas:async m=>{await abre(m);await cli('#hoja [data-a=anadir]');const e=de(vis('#res [data-a=add1]'));log+=' '+(e.getAttribute('aria-label')||'').slice(8,34);e.click();await quieto()},
otra:async m=>{await abre(m);if(!await cli('#hoja [data-a=otracosa]'))return 0;const e=de(vis('#res [data-a=add1]'));log+=' '+(e.getAttribute('aria-label')||'').slice(8,34);e.click();await quieto()},
quitar:async m=>{await abre(m);if(!await cli('#hoja [data-a=quitacom]'))return 0;await dlg()},
cantidad:async m=>{await abre(m);const e=de(vis('#hoja [data-a=editar]'));if(!e)return 0;e.click();await quieto();await cli('#hoja [data-a=qm1][data-n="'+de([1,-1])+'"]');return cli('#hoja [data-a=qok]')},
borraUno:async m=>{await abre(m);const e=de(vis('#hoja [data-a=editar]'));if(!e)return 0;e.click();await quieto();return cli('#hoja [data-a=qdel]')},
uno:async m=>{await abre(m);const e=de(vis('#hoja [data-a=ok]'));if(!e)return 0;e.click();await quieto()},
ayer:async m=>{await abre(m);return cli('#hoja [data-a=copayer]')},
afuera:async m=>{await abre(m);return cli('#hoja [data-a=afuera]')},
ideaDeja:async m=>{await abre(m);if(!await cli('#hoja [data-a=quecomo]'))return 0;const e=de(vis('#res [data-v=plato],#hoja [data-v=plato]'));if(!e)return 0;log+=' '+e.textContent.slice(0,24);e.click();await quieto();return cli('#pie [data-a='+de(['dejar','reg'])+']')},
platoReg:async m=>{await abre(m);if(!await cli('#hoja [data-v=plato]'))return 0;const e=de(vis('#pie button'));if(!e)return 0;log+=' '+e.textContent.slice(0,24);e.click();await quieto()},
platoQuita:async m=>{await abre(m);if(!await cli('#hoja [data-v=plato]'))return 0;if(!await cli('#hoja [data-a=quitar]'))return 0;await dlg()},
elige:async m=>{A.tab({v:'semana'});await quieto();const K=add(monday(today()),Math.floor(rnd()*7));S.wd=K;S.wk=monday(K);S.sv='d';render();go('elegir',{k:K,m});await quieto();const e=de(vis('#res [data-a=elplato]'));if(!e)return 0;log+=' '+K+' '+e.textContent.slice(0,20);e.click();await quieto()},
borrar:async()=>{A.tab({v:'semana'});await quieto();if(!await cli('#app [data-a=borrar]'))return 0;await dlg()},
};
const lim=()=>{const q=(o,f)=>JSON.stringify(Object.keys(o).sort().map(k=>f(o[k])).filter(Boolean));const it=x=>[x.id,x.m,!!x.ok,x.n,x.g,Math.round(x.k),x.pl||'',(x.s||[]).filter(y=>y[1]).sort().join(),!!x.me,!!x.so].join('|');return{dias:q(D.days,d=>(d.items||[]).length||d.ex?.length||d.w?[d.d,d.w||0,__T.items(d.d).map(it).sort(),(d.ex||[]).length]:0),menu:q(D.menu,x=>{const f=o=>Object.entries(o).filter(([,v])=>v!==undefined).map(([m,s])=>m+(s?s.id+s.pl+(s.su?JSON.stringify(s.su):''):'-')).sort(),y=[f(x.m),f(x.yo.m),x.ex||0];return y[0].length||y[1].length||y[2]?[x.d,...y]:0}),casa:q(D.casa,p=>p.id+tot(p.id).toFixed(1))}};
const V={},viola=(i,d)=>{const c=i;(V[c]??={n:0,ej:[]}).n++;if(V[c].ej.length<4)V[c].ej.push(d)};
const X0=Object.fromEntries(Object.keys(D.casa).map(i=>[i,tot(i)+(usado()[i]||0)]));
const revisa=(k,h)=>{const p=plan(k,0),H=D.set.meals.map(m=>comida(k,m.id)),t=' tras: '+h,tk=Math.round(p.tot.k);
for(const a of p.l){const its=items(k).filter(x=>x.m===a.id&&x.ok);if(!isFutK(k)&&its.length&&!a.s?.ad&&p.pend.includes(a))viola('comida hecha reserva kcal',a.id+t);if(a.r&&a.r.some(x=>!(x.g>0)||!isFinite(x.g)))viola('porción no válida',a.id+t)}
const sh=H.reduce((s,c)=>s+c.v.k,0),su=sum(used(k)).k;if(Math.abs(sh-p.tot.k)>2)viola('filas de Hoy no suman lo del Plan',k+' filas '+Math.round(sh)+' plan '+tk+t);
if(![sh,su,p.tot.k,p.net.k].every(isFinite))viola('NaN',t);
const ids=(D.days[k]?.items||[]).map(x=>x.id);if(new Set(ids).size!==ids.length)viola('ids repetidos',t);
for(const x of D.days[k]?.items||[]){if(!(x.k>=0&&x.g>0))viola('alimento negativo o NaN',x.n+t);if(!x.ok&&x.s?.length)viola('descuenta sin comer',x.n+t);if(x.pl){const o=p.l.find(a=>a.s?.id===x.pl);if(o&&o.id!==x.m)viola('alimento de un plato en otra comida',t)}}
for(const c of H)if(!c.txt&&c.v.k>0||c.txt&&c.pend===false&&!c.f&&!c.si.length)viola('fila con texto y sin nada comido ni pendiente',k+' '+c.m.id+' '+c.txt+t);
for(const i in X0){if(tot(i)<-.05)viola('stock negativo',i+tot(i)+t);const z=tot(i)+(usado()[i]||0);if(!${dos}&&Math.abs(z-X0[i])>.2)viola('stock no conserva',i+' '+z+' de '+X0[i]+t)}};
const isFutK=k=>k>today(),h5=[];let n=0,saltos=0;const cuenta={};
const PE=[...Object.keys(AC),'circulo','circulo','circulo','yaHoja','yaHoja','mas','mas','otra','otra','uno','cantidad','platoReg'];const T0=performance.now();while(n<${N}&&performance.now()-T0<40000){n++;await cierra();if(n%30===1&&n>1){const Z=structuredClone(INI);await escribe([...Object.keys(D.days).filter(k=>!Z.days[k]).map(k=>['days',k]),...Object.entries(Z.days).map(([k,o])=>['days',k,o]),...Object.entries(Z.menu).map(([k,o])=>['menu',k,o]),...Object.entries(Z.casa).map(([k,o])=>['casa',k,o])]);h5.length=0;h5.push('INICIO')}if(S.tab!=='hoy'){A.tab({v:'hoy'})}const k=add(today(),de([0,0,0,0,0,-1,1]));S.date=k;S.tab='hoy';S.yo=${dos?`de([0,1])`:0};render();const m=mes(),ac=de(PE);const an=lim(),pa=comida(k,m),kp=plan(k,0);log=ac+' '+(k===today()?'':k>today()?'mañana ':'ayer ')+m+(S.yo?' yo':'');document.querySelector('#toast').hidden=true;
let r;try{r=await AC[ac](m)}catch(e){viola('excepción',log+' '+e.message+' tab '+S.tab+' pila '+stack.map(x=>x.v)+' ina '+!!document.querySelector('#app').closest('[inert]')+' '+document.querySelector('#app').inert+' '+S.sv+' n '+document.querySelectorAll('#app [data-v=meal]').length);r=0}if(r===0){saltos++;continue}cuenta[ac]=(cuenta[ac]||0)+1;const K=S.date;h5.push(log);if(h5.length>6)h5.shift();const h=h5.join(' > ');
if((ac==='yaHoja'||log.includes(' ya'))&&!isFutK(k)){const c=comida(k,m);if(Math.abs(c.v.k-pa.v.k)>3)viola('Ya lo comí cambia las kcal mostradas',Math.round(pa.v.k)+' > '+Math.round(c.v.k)+' tras: '+h);const q=plan(k,0);if(pa.men&&Math.abs(q.tot.k-kp.tot.k)>60&&Math.abs(q.tot.k-q.goal.k)>Math.abs(kp.tot.k-kp.goal.k)+30)viola('marcar mueve el total del día',Math.round(kp.tot.k)+' > '+Math.round(q.tot.k)+' tras: '+h)}
const de2=lim();
for(const q of[k,today()])revisa(q,h);
const b=vis('#toast button')[0],tx=document.querySelector('#toast').innerText;if(b&&!document.querySelector('#toast').hidden&&b.textContent==='Deshacer'&&rnd()<.4){b.click();await zz(60);await quieto();const d=lim();for(const x in d)if(d[x]!==an[x])viola('Deshacer no vuelve al estado previo ('+x+')',h+' | '+tx.replace(/\\s+/g,' ').slice(0,60)+dif(an[x],d[x]));h5.push('DESHACER');revisa(k,h5.join(' > '))}}
function dif(p,q){const f=t=>JSON.parse(t).map(x=>JSON.stringify(x)),P=f(p),Q=f(q),z=(A,B)=>A.filter(x=>!B.includes(x)).map(x=>{const y=JSON.parse(x);return y[0]+': '+(Array.isArray(y[2])?y[2].map(t=>String(t).replace(/^[\\w-]{36}\\|/,'')).join('  '):x)}).join(' / ');return'\\n        antes '+z(P,Q)+'\\n        ahora '+z(Q,P)}
const L1=lim();await cierra();await load();const L2=lim();for(const x in L1)if(L1[x]!==L2[x])viola('memoria distinta de lo guardado ('+x+')',dif(L1[x],L2[x]));
return{n,saltos,cuenta,V}`;
return{siembra,js}};
