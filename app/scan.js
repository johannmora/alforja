// Lector EAN-13, UPC-A y EAN-8 sin dependencias. Safari de iPhone no trae uno propio.
const L=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112'].map(s=>[...s].map(Number)),G=L.map(a=>[...a].reverse());
const FIRST=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
export const valid=s=>/^(\d{8}|\d{12,13})$/.test(s)&&[...s].reverse().reduce((a,c,i)=>a+c*(i%2?3:1),0)%10===0;

const digit=(r,i,mod,grow,dark,sets)=>{
  let best=9,second=9,out=null;
  for(let s=0;s<sets.length;s++)for(let d=0;d<10;d++){
    let e=0;for(let j=0;j<4;j++){const w=r[i+j]/mod+((j%2===0)===dark?-grow:grow);e+=Math.abs(w-sets[s][d][j])}
    if(e<best){second=best;best=e;out=[d,s]}else if(e<second)second=e}
  return best<1.7&&second-best>.15?[...out,best]:null};

const tryAt=(r,i,n)=>{ // i apunta a la primera barra; n dígitos por lado
  const end=6+5+n*8;if(i+end>r.length)return null;
  let tot=0;for(let j=0;j<end;j++)tot+=r[i+j];
  const mod=tot/(n*14+11),q=mod*3.5;
  if(mod<1||r[i-1]<q||(i+end<r.length&&r[i+end]<q))return null;
  const mid=i+3+n*4,bars=[i,i+2,mid+1,mid+3,i+end-3,i+end-1],sp=[i+1,mid,mid+2,mid+4,i+end-2];
  const av=l=>l.reduce((a,x)=>a+r[x],0)/l.length/mod,grow=(av(bars)-av(sp))/2;
  if(Math.abs(grow)>.6||[...bars].some(x=>Math.abs(r[x]/mod-grow-1)>.6)||sp.some(x=>Math.abs(r[x]/mod+grow-1)>.6))return null;
  let s='',par='',err=0;
  for(let d=0;d<n;d++){const x=digit(r,i+3+d*4,mod,grow,false,n===6?[L,G]:[L]);if(!x)return null;s+=x[0];par+='LG'[x[1]];err+=x[2]}
  for(let d=0;d<n;d++){const x=digit(r,mid+5+d*4,mod,grow,true,[L]);if(!x)return null;s+=x[0];err+=x[2]}
  if(err/(2*n)>.95)return null;
  if(n===6){const f=FIRST.indexOf(par);if(f<0)return null;s=f+s}
  return valid(s)?s:null};

// v: luminancia de una línea. Devuelve el código o null
const lineOnce=v=>{
  const n=v.length,win=Math.max(12,Math.round(n/24)),pre=new Float64Array(n+1);
  for(let i=0;i<n;i++)pre[i+1]=pre[i]+v[i];
  const d=new Float32Array(n);
  for(let i=0;i<n;i++){const a=Math.max(0,i-win),b=Math.min(n,i+win+1);let lo=255,hi=0;for(let j=a;j<b;j+=2){if(v[j]<lo)lo=v[j];if(v[j]>hi)hi=v[j]}
    d[i]=hi-lo<24?8:v[i]-((lo+hi)/2*.6+(pre[b]-pre[a])/(b-a)*.4)}
  for(const rev of[0,1]){
    const g=rev?d.slice().reverse():d,r=[];let last=0,dark=g[0]<0;if(dark)r.push(0);
    for(let i=1;i<n;i++)if(g[i]<0!==dark){const x=i-1+g[i-1]/((g[i-1]-g[i])||1);r.push(x-last);last=x;dark=!dark}
    r.push(n-last);
    for(let i=1;i<r.length;i+=2){const c=tryAt(r,i,6)||tryAt(r,i,4);if(c)return c}}
  return null};

// Segundo intento con realce, para etiquetas algo desenfocadas
const sharp=(v,s)=>v.map((x,i)=>Math.max(0,Math.min(255,x+1.1*(2*x-v[Math.max(0,i-s)]-v[Math.min(v.length-1,i+s)]))));
export const decodeLine=v=>lineOnce(v)||lineOnce(sharp(v,3))||lineOnce(sharp(v,6));

// img: ImageData. Prueba líneas horizontales y, si vert, también verticales
export const decodeImage=(img,vert)=>{
  const{width:w,height:h,data:p}=img,seen={},N=17;
  const run=(len,cross,at)=>{for(let k=0;k<N;k++){const o=k%2?-(k+1)/2:k/2,c=Math.round(cross/2+o*cross/(N+3)),v=new Float32Array(len);
    for(let i=0;i<len;i++){let s=0;for(let j=-1;j<2;j++){const a=at(i,Math.min(cross-1,Math.max(0,c+j)));s+=p[a]*.3+p[a+1]*.59+p[a+2]*.11}v[i]=s/3}
    const x=decodeLine(v);if(x&&(seen[x]=(seen[x]||0)+1)>=2)return x}return null};
  return run(w,h,(i,c)=>(c*w+i)*4)||(vert?run(h,w,(i,c)=>(i*w+c)*4):null)};

// Cámara. Devuelve {stop, torch}
export const camera=async(video,onCode)=>{
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
  let live=true,timer;const track=stream.getVideoTracks()[0],stop=()=>{live=false;clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());video.srcObject=null};
  try{video.srcObject=stream;await video.play()}catch(e){stop();throw e}
  let native=null;try{if('BarcodeDetector'in window&&(await BarcodeDetector.getSupportedFormats()).includes('ean_13'))native=new BarcodeDetector({formats:['ean_13','ean_8','upc_a']})}catch{}
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});let last='',n=0,visto='',t0=0;
  const tick=async()=>{if(!live)return;let c=null;try{
      if(video.videoWidth&&!document.hidden){
        if(native)c=(await native.detect(video)).map(x=>x.rawValue).find(valid)||null;
        else{const W=video.videoWidth,H=video.videoHeight,w=Math.round(W*.9),h=Math.round(H*.4);cv.width=w;cv.height=h;cx.drawImage(video,(W-w)/2,(H-h)/2,w,h,0,0,w,h);c=decodeImage(cx.getImageData(0,0,w,h),n++%3===2)}}
    }catch{native=null}
    if(!live)return;
    // Si onCode devuelve true sigue leyendo. El mismo código vale de nuevo cuando sale de la cámara
    if(c&&c===visto){t0=Date.now();last=''}
    else if(c&&c===last){if(onCode(c)!==true){stop();return}visto=c;t0=Date.now();last=''}
    else if(c)last=c;
    if(visto&&!c&&Date.now()-t0>900)visto='';timer=setTimeout(tick,c?40:130)};
  tick();
  return{stop,torch:track.getCapabilities?.().torch?on=>track.applyConstraints({advanced:[{torch:on}]}):null}};
