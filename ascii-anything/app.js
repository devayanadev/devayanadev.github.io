// The website runs the program's own shows and character engine, compiled to WebAssembly.
import Lenis from'./lenis.js';
const $=s=>document.querySelector(s),cv=$('#screen'),g=cv.getContext('2d'),say=$('#answer'),box=$('#cmd'),SHOWS=['new-year','diya','yantra','ocean','fire','fractal'],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MATH={env:{sinf:Math.sin,cosf:Math.cos,expf:Math.exp,logf:Math.log,powf:Math.pow,atan2f:Math.atan2,asinf:Math.asin,sin:Math.sin,cos:Math.cos,exp:Math.exp}},{module:SHOWFILE,instance:{exports:E}}=await WebAssembly.instantiateStreaming(fetch('/shows.wasm'),MATH),F=(await WebAssembly.instantiate(SHOWFILE,MATH)).exports;
const PW=[1,2,4],PH=[2,2,8];let mode=1,show=0,words='',t0=0,W=0,H=0,dpr=1,media=null,seen=true;
const off=document.createElement('canvas'),og=off.getContext('2d',{willReadFrequently:true}),MONO='"Cascadia Mono",Consolas,"SF Mono",Menlo,"DejaVu Sans Mono",monospace';
const now=()=>window.CLOCK??performance.now()/1000,left=()=>{if(window.LEFT!==undefined)return window.LEFT;const d=new Date;return d.getMonth()==11&&d.getDate()==31?86400-d.getHours()*3600-d.getMinutes()*60-d.getSeconds():-1};
function size(){dpr=Math.min(devicePixelRatio||1,2);const w=cv.clientWidth,h=cv.clientHeight,cell=mode==2?Math.max(7,w/170):Math.max(5.5,w/210);cv.width=w*dpr;cv.height=h*dpr;W=Math.round(w/cell);H=Math.min(mode==2?64:130,Math.max(8,Math.round(h/cell/2)))}
function setWords(s,X=E){const m=new Uint8Array(X.memory.buffer,X.say_at(),64);m.fill(0);[...s.toUpperCase()].filter(c=>c>=' '&&c<='Z').slice(0,40).forEach((c,i)=>m[i]=c.charCodeAt(0))}
function paint(t){const w=W*PW[mode],h=H*PH[mode];
 if(media){const mw=media.videoWidth||media.naturalWidth,mh=media.videoHeight||media.naturalHeight;if(!mw)return;off.width=w;off.height=h;og.fillStyle='#000';og.fillRect(0,0,w,h);const cw=cv.width,ch=cv.height,s=Math.min(cw/mw,ch/mh);og.imageSmoothingQuality='high';og.drawImage(media,(cw-mw*s)/2*w/cw,(ch-mh*s)/2*h/ch,mw*s*w/cw,mh*s*h/ch);const d=og.getImageData(0,0,w,h).data,p=new Uint8Array(E.memory.buffer,E.px_at(),w*h*3);for(let i=0,j=0;i<d.length;i+=4){p[j++]=d[i];p[j++]=d[i+1];p[j++]=d[i+2]}}
 else E.frame(show,w,h,.5*PH[mode]/PW[mode],t,show==0&&!words?left():-1);
 E.draw(mode,W,H);const c=new Uint8Array(E.memory.buffer,E.cells_at(),W*H*8);
 if(mode<2){off.width=w;off.height=h;const im=og.createImageData(w,h),d=im.data;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=8)for(let k=0;k<(mode?4:2);k++){const f=c[i]>>(mode?k:k*2)&1?1:4,o=((y*2+(mode?k>>1:k))*w+x*PW[mode]+(mode?k&1:0))*4;d[o]=c[i+f];d[o+1]=c[i+f+1];d[o+2]=c[i+f+2];d[o+3]=255}og.putImageData(im,0,0);g.imageSmoothingEnabled=false;g.drawImage(off,0,0,cv.width,cv.height)}
 else{g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);const a=cv.width/W,b=cv.height/H;g.font=`600 ${b*.86}px ${MONO}`;g.textAlign='center';g.textBaseline='middle';for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=8)if(c[i]>32){g.fillStyle=`rgb(${c[i+1]},${c[i+2]},${c[i+3]})`;g.fillText(String.fromCharCode(c[i]),(x+.5)*a,(y+.52)*b)}}}
let last=0;function loop(){requestAnimationFrame(loop);const n=now();if(window.CLOCK===undefined&&(!seen||document.hidden||n-last<.030))return;last=n;paint(calm&&!media?6.4:n-t0)}
function mark(){document.querySelectorAll('#keys [data-run]').forEach(b=>b.setAttribute('aria-pressed',!media&&b.dataset.run==SHOWS[show]));document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode==mode));$('#share').hidden=show!=0||!!media}
function play(name,w=''){stopMedia();show=SHOWS.indexOf(name);words=w;setWords(w);t0=now()-(name=='fire'?0:.6);mark()}
function stopMedia(){if(media){media.pause?.();media.srcObject?.getTracks().forEach(t=>t.stop());if(media.src)URL.revokeObjectURL(media.src);media=null}}
function open(f){if(!f)return;stopMedia();const url=URL.createObjectURL(f);if(f.type.startsWith('video')){const v=document.createElement('video');Object.assign(v,{src:url,muted:true,loop:true,playsInline:true});v.onloadeddata=()=>v.play();v.onerror=()=>{say.textContent='This browser cannot open that video. The installed program can open more kinds.'};media=v}else{const i=new Image;i.onerror=()=>{say.textContent='That does not look like a picture or a video.'};i.src=url;media=i}
 box.value='ascii-anything '+(/\s/.test(f.name)?`"${f.name}"`:f.name);say.textContent='Playing your file. It stays on this device.';mark()}
function run(line){const a=(line.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(x=>x.replace(/^["']|["']$/g,''));if(/^(\.\/)?ascii-anything(\.exe)?$/i.test(a[0]||''))a.shift();
 for(let i;(i=a.indexOf('-m'))>=0;){const m=['half','quad','ascii'].indexOf(a[i+1]);if(m>=0){mode=m;size()}a.splice(i,2)}const c=(a[0]||'').toLowerCase();say.textContent='';
 if(SHOWS.includes(c)){const w=c=='new-year'?a.slice(1).join(' '):'';play(c,w);if([...w].some(x=>x>'~'))say.textContent='Only English letters, numbers and signs can be written so far.'}
 else if(!c||c=='help'||c=='--help')say.textContent='Try: '+SHOWS.join(', ')+'. Or new-year "YOUR WORDS". Add -m ascii for letters.';
 else if(c=='tour'||c=='--demo'){tour()}
 else if(/\.\w{2,4}$/.test(c))$('#file').click();
 else say.textContent=`No show is called “${a[0]}”. Try ${SHOWS.slice(1).join(', ')}.`;mark()}
let tt;function tour(i=0){clearTimeout(tt);if(i>=SHOWS.length)return;play(SHOWS[i]);box.value='ascii-anything tour';tt=setTimeout(()=>tour(i+1),7000)}
$('#line').onsubmit=e=>{e.preventDefault();clearTimeout(tt);run(box.value)};
document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{clearTimeout(tt);box.value='ascii-anything '+b.dataset.run+(b.dataset.words?` "${b.dataset.words}"`:'')+(mode==2?' -m ascii':'');run(box.value);if(b.closest('.goes')){glide(0)}});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;size();mark()});
$('#file').onchange=e=>open(e.target.files[0]);addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();open(e.dataTransfer.files[0]);scrollTo(0,0)});
const copy=async(t,b,done='Copied')=>{const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent=done}catch{b.textContent='Select it and copy'}setTimeout(()=>b.textContent=o,1600)};
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy($('#'+b.dataset.copy).textContent,b));
$('#share').onclick=e=>{const w=words||'HAPPY NEW YEAR';copy(location.origin+'/?say='+encodeURIComponent(w).replace(/%20/g,'+'),e.target,'Link copied')};
// Install: the visitor's own system is already chosen
const tabs=[...document.querySelectorAll('[role=tab]')],pick=(t,f)=>{tabs.forEach(b=>{const on=b==t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=!on});f&&t.focus()};
tabs.forEach((b,i)=>{b.onclick=()=>pick(b);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],1)}}});pick(/win/i.test(navigator.userAgentData?.platform||navigator.platform)?tabs[0]:tabs[1]);
// The story: one painting gives way to the next as the page moves
const story=$('#story'),shots=[...document.querySelectorAll('.shot')],soft=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
let at=null,due=0;function tell(){const b=story.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight*1.5){at=null;return}const want=Math.max(0,Math.min(1,-b.top/(b.height-innerHeight)))*(shots.length-1);at=at==null||calm?want:at+(want-at)*.12;if(Math.abs(want-at)>.001&&!due)due=requestAnimationFrame(()=>{due=0;tell()});const p=at;shots.forEach((s,i)=>{const o=i==0?1:soft((p-i+.62)/.34),d=p-i;s.style.opacity=o;s.style.visibility=o>0&&d<1.1?'visible':'hidden';const c=s.lastElementChild,k=soft(1-(Math.abs(d)-.2)/.16);c.style.opacity=i==shots.length-1&&d>0?1:k;if(!calm)s.querySelector('img').style.transform=`scale(${1.07-.05*Math.max(-1,Math.min(1,d))})`})}
addEventListener('scroll',()=>{if(!due)due=requestAnimationFrame(()=>{due=0;tell()})},{passive:true});addEventListener('resize',tell);tell();
// Small live copies of the shows, drawn by the same engine. One is refreshed at a time, and only when it can be seen.
const minis=[...document.querySelectorAll('canvas[data-show]')].map(c=>({c,x:c.getContext('2d'),show:+c.dataset.show,on:false}));
const eye=new IntersectionObserver(l=>l.forEach(e=>{const m=minis.find(m=>m.c==e.target);m.on=e.isIntersecting;if(m.on&&!m.drawn)mini(m)}),{rootMargin:'160px'});
const po=document.createElement('canvas'),pg=po.getContext('2d');
function mini(m){const cw=m.c.clientWidth,ch=m.c.clientHeight;if(!cw)return;const w=m.show?96:128,h=Math.max(8,Math.round(w*ch/cw/2)),pw=w*2,ph=h*2,X=Math.min(devicePixelRatio||1,2);if(m.c.width!=Math.round(cw*X)){m.c.width=Math.round(cw*X);m.c.height=Math.round(ch*X)}
 if(m.show==0)setWords($('#words').value||'HAPPY NEW YEAR',F);const t=calm?6.4:now()+m.show*3+4;if(m.show==4&&!m.drawn)for(let i=0;i<24;i++)F.frame(4,pw,ph,.5,t-4+i*.16,-1);F.frame(m.show,pw,ph,.5,t,-1);F.draw(1,w,h);
 const c=new Uint8Array(F.memory.buffer,F.cells_at(),w*h*8);po.width=pw;po.height=ph;const im=pg.createImageData(pw,ph),d=im.data;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=8)for(let k=0;k<4;k++){const f=c[i]>>k&1?1:4,o=((y*2+(k>>1))*pw+x*2+(k&1))*4;d[o]=c[i+f];d[o+1]=c[i+f+1];d[o+2]=c[i+f+2];d[o+3]=255}pg.putImageData(im,0,0);m.x.imageSmoothingEnabled=false;m.x.drawImage(po,0,0,m.c.width,m.c.height);m.drawn=1}
minis.forEach(m=>eye.observe(m.c));let turn=0,lastMini=0;function wall(n){requestAnimationFrame(wall);if(calm||document.hidden||n-lastMini<30)return;const l=minis.filter(m=>m.on);if(l.length){lastMini=n;mini(l[turn++%l.length])}}requestAnimationFrame(wall);
$('#words').oninput=()=>{$('#same').textContent=`ascii-anything new-year "${$('#words').value.replace(/"/g,'')}"`;mini(minis[0])};
$('#big').onclick=()=>{clearTimeout(tt);box.value=$('#same').textContent;run(box.value);glide(0)};
$('#send').onclick=e=>copy(location.origin+'/?say='+encodeURIComponent($('#words').value||'HAPPY NEW YEAR').replace(/%20/g,'+'),e.target,'Link copied');
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);addEventListener('resize',size);size();
const q=new URLSearchParams(location.search).get('say')?.slice(0,40),d=new Date,ny=d.getMonth()==11&&d.getDate()>24||d.getMonth()==0&&d.getDate()<8;if(q){box.value=`ascii-anything new-year "${q.replace(/"/g,'')}"`;play('new-year',q)}else if(ny)play('new-year');else{box.value='ascii-anything yantra';play('yantra')}
// Wheel scrolling glides; touch keeps the phone's own feel
const lenis=calm?null:new Lenis({autoRaf:true,lerp:.085,anchors:{duration:1.6}});function glide(y){lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y)}
// Things arrive once, when they are first seen
if(!calm){const come=[...document.querySelectorAll('main>section:not(#story) h2,#install .lead,.term,.glass,#write>div:last-child,.card,#yours li,tbody tr,details,.say p')],near=new IntersectionObserver(l=>{let k=0;l.filter(e=>e.isIntersecting).forEach(e=>{e.target.style.transitionDelay=Math.min(k++*70,350)+'ms';e.target.classList.add('here');near.unobserve(e.target);e.target.addEventListener('transitionend',()=>e.target.style.transitionDelay='',{once:true})})},{rootMargin:'0px 0px -8% 0px'});come.forEach(e=>{if(e.getBoundingClientRect().top>innerHeight*.9){e.classList.add('come');near.observe(e)}})}
window.app={run,play,paint,setMode:m=>{mode=m;size();mark()},at:t=>{t0=t}};loop();
