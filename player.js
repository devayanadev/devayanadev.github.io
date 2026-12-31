// ASCII Anything in the browser. SPDX-License-Identifier: Apache-2.0
// https://github.com/devayanadev/ascii-anything
const $=id=>document.getElementById(id),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ASCII Anything, the browser version: the drawing styles of src/aa.c, plus a soft tint behind the letters */
const tv=$('tv'),tg=tv.getContext('2d'),grab=document.createElement('canvas'),gg=grab.getContext('2d',{willReadFrequently:true}),note=$('note'),NOTE=note.textContent;
const PW={half:1,quad:2,ascii:4},PH={half:2,quad:2,ascii:8},RAMP=" .`:-~=+*coaP#%@",QUADS=" ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";
let most=170,slow=0,style='quad',cols=0,rows=0,source=null,playing=false,seen=false,text=[],busy=false;
/* the opening film: NASA's 4K camera on the space station, public domain */
const film=document.createElement('video'),FILM='earth-in-4k.mp4';Object.assign(film,{muted:true,loop:true,playsInline:true,preload:'none',src:'/earth.mp4'});film.addEventListener('loadeddata',()=>tvStart());

function fit(){const w=tv.clientWidth;if(!w)return;const d=Math.min(devicePixelRatio,2);cols=Math.max(56,style==='ascii'?Math.min(most,w/6|0):Math.min(240,w/3.6|0));rows=Math.round(cols*9/32);
 tv.width=Math.round(w*d);tv.height=Math.round(w*d*9/16)}
function paint(ms){
 const pw=PW[style],ph=PH[style],w=cols*pw,h=rows*ph;grab.width=w;grab.height=h;gg.fillStyle='#000';gg.fillRect(0,0,w,h);
 const el=source?source.el:film,sw=el.videoWidth||el.naturalWidth,sh=el.videoHeight||el.naturalHeight;if(!sw||el.readyState<2)return;
 const f=Math.min(16/sw,9/sh),dw=sw*f/16*w,dh=sh*f/9*h;gg.imageSmoothingQuality='high';
 if(source&&source.mirror){gg.translate(w,0);gg.scale(-1,1)}gg.drawImage(el,(w-dw)/2,(h-dh)/2,dw,dh);
 const p=gg.getImageData(0,0,w,h).data,CW=tv.width/cols,CH=tv.height/rows;text=[];
 tg.fillStyle='#010610';tg.fillRect(0,0,tv.width,tv.height);
 if(style==='ascii'){tg.font=`${CH*.98}px ui-monospace,"Cascadia Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace`;tg.textAlign='center';tg.textBaseline='middle';const L=new Float32Array(32);
  for(let y=0;y<rows;y++){let row='';for(let x=0;x<cols;x++){let r=0,g=0,b=0,tot=0;
   for(let j=0;j<8;j++)for(let i=0;i<4;i++){const o=((y*8+j)*w+x*4+i)*4;r+=p[o];g+=p[o+1];b+=p[o+2];tot+=L[j*4+i]=(p[o]*54+p[o+1]*183+p[o+2]*19)/256}
   let gx=0,gy=0;for(let j=0;j<8;j++)gx+=L[j*4+2]+L[j*4+3]-L[j*4]-L[j*4+1];for(let i=0;i<4;i++)for(let j=0;j<4;j++)gy+=L[(j+4)*4+i]-L[j*4+i];
   const mean=tot/32,ax=Math.abs(gx),ay=Math.abs(gy),ch=ax+ay>768?(ax>2*ay?'|':ay>2*ax?'-':(gx>0)===(gy>0)?'/':'\\'):RAMP[mean*15/255|0];row+=ch;tg.fillStyle=`rgb(${r*.0145|0},${g*.0145|0},${b*.0145|0})`;tg.fillRect(Math.floor(x*CW),Math.floor(y*CH),Math.ceil(CW)+1,Math.ceil(CH)+1);if(ch===' ')continue;
   const top=Math.max(r,g,b)||1,k=(70+185*Math.sqrt(mean/255))/top;tg.fillStyle=`rgb(${r*k|0},${g*k|0},${b*k|0})`;tg.fillText(ch,(x+.5)*CW,(y+.52)*CH)}
   text.push(row)}
 }else{const im=gg.createImageData(w,h),D=im.data,O=[0,4,w*4,w*4+4];   /* two colours per cell, painted a quarter (or half) at a time */
  for(let y=0;y<rows;y++){let row='';for(let x=0;x<cols;x++){const at=(y*2*w+x*pw)*4,q=pw===2?O.map(o=>at+o):[at,at,at+w*4,at+w*4];let best=3;
   const F=[p[q[0]],p[q[0]+1],p[q[0]+2]],B=[p[q[2]],p[q[2]+1],p[q[2]+2]];
   if(pw===2){let bs=-1;for(let m=1;m<=8;m++){let s=0;const n=m===8||!(m&m-1)?1:m===7?3:2;
     for(let k=0;k<3;k++){let a=0,c=0;for(let i=0;i<4;i++){const v=p[q[i]+k];if(m>>i&1)a+=v;else c+=v}s+=a*a/n+c*c/(4-n)}if(s>bs){bs=s;best=m}}
    const n=best===8||!(best&best-1)?1:best===7?3:2;for(let k=0;k<3;k++){let a=0,c=0;for(let i=0;i<4;i++){const v=p[q[i]+k];if(best>>i&1)a+=v;else c+=v}F[k]=a/n;B[k]=c/(4-n)}}
   row+=QUADS[best];for(let i=0;i<4;i++){const C=best>>i&1?F:B,o=q[i];D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255}}
   text.push(row)}
  gg.setTransform(1,0,0,1,0,0);gg.putImageData(im,0,0);tg.imageSmoothingEnabled=false;tg.drawImage(grab,0,0,tv.width,tv.height)}
}
let lastT=0;function loop(ms){if(!seen||hidden()||document.hidden){playing=false;film.pause();return}if(ms-lastT>32){lastT=ms;const a=performance.now();paint(ms);slow=slow*.9+(performance.now()-a)*.1;if(style==='ascii'&&slow>26&&most>80){most=cols*.85|0;slow=12;fit()}}requestAnimationFrame(loop)}
const hidden=()=>root.classList.contains('wait');
function tvStart(){if(hidden())return;fit();if(!cols||!seen)return;if(!source&&film.preload==='none'){film.preload='auto';film.load()}
 if(calm&&!(source&&source.moves)){if(!source&&film.readyState>1&&!film.currentTime){film.onseeked=()=>paint();film.currentTime=3}else paint();return}
 if(!source)film.play().catch(()=>{});else film.pause();if(!playing&&seen){playing=true;requestAnimationFrame(loop)}}
new IntersectionObserver(e=>{seen=e[0].isIntersecting;tvStart()}).observe(tv);addEventListener('resize',tvStart);document.addEventListener('visibilitychange',tvStart);
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{style=b.dataset.m;slow=0;document.querySelectorAll('.seg button').forEach(o=>o.setAttribute('aria-pressed',o===b));tvStart()});
function drop(){if(!source)return;if(source.stream)source.stream.getTracks().forEach(t=>t.stop());if(source.url)URL.revokeObjectURL(source.url);source=null;$('cam').textContent='Use camera'}
function show(s,name){drop();source=s;$('cmd').textContent='$ ascii-anything '+name;tv.setAttribute('aria-label',name+' drawn with text characters');note.textContent=NOTE;if(s.stream)$('cam').textContent='Stop camera';tvStart()}
function back(){drop();$('cmd').textContent='$ ascii-anything '+FILM;tv.setAttribute('aria-label','Earth seen from the space station, drawn with text characters');tvStart()}
async function use(file){if(!file)return;const url=URL.createObjectURL(file),video=file.type.startsWith('video/'),el=document.createElement(video?'video':'img');
 try{if(video){Object.assign(el,{muted:true,loop:true,playsInline:true,src:url});await el.play()}else{el.src=url;await el.decode()}show({el,url,moves:video},file.name)}
 catch{URL.revokeObjectURL(url);note.textContent='This browser can’t open that file. Try a JPG, PNG or MP4.'}}
$('file').onchange=e=>{use(e.target.files[0]);e.target.value=''};
const box=$('term');box.ondragover=e=>{e.preventDefault();box.classList.add('over')};box.ondragleave=()=>box.classList.remove('over');box.ondrop=e=>{e.preventDefault();box.classList.remove('over');use(e.dataTransfer.files[0])};
$('cam').onclick=async()=>{if(source&&source.stream)return back();if(busy)return;busy=true;
 try{const stream=await navigator.mediaDevices.getUserMedia({video:{width:640}}),el=document.createElement('video');Object.assign(el,{muted:true,playsInline:true,srcObject:stream});await el.play();show({el,stream,mirror:true,moves:true},'camera')}
 catch{note.textContent='The camera didn’t open. Allow it in your browser’s site settings, then try again.'}busy=false};
async function copy(b,t){const was=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Couldn’t copy'}setTimeout(()=>b.textContent=was,1800)}
$('copy').onclick=e=>copy(e.currentTarget,text.join('\n'));document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b,$(b.dataset.copy).textContent));
