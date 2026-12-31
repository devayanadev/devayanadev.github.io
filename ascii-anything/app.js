// The website runs the program's own shows and character engine, compiled to WebAssembly.
const $=s=>document.querySelector(s),cv=$('#screen'),g=cv.getContext('2d'),say=$('#answer'),box=$('#cmd'),SHOWS=['new-year','diya','yantra','ocean','fire','fractal'],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {instance:{exports:E}}=await WebAssembly.instantiateStreaming(fetch('/shows.wasm'),{env:{sinf:Math.sin,cosf:Math.cos,expf:Math.exp,logf:Math.log,powf:Math.pow,atan2f:Math.atan2,asinf:Math.asin,sin:Math.sin,cos:Math.cos,exp:Math.exp}});
const PW=[1,2,4],PH=[2,2,8];let mode=1,show=0,words='',t0=0,W=0,H=0,dpr=1,media=null,seen=true;
const off=document.createElement('canvas'),og=off.getContext('2d',{willReadFrequently:true}),MONO='"Cascadia Mono",Consolas,"SF Mono",Menlo,"DejaVu Sans Mono",monospace';
const now=()=>window.CLOCK??performance.now()/1000,left=()=>{if(window.LEFT!==undefined)return window.LEFT;const d=new Date;return d.getMonth()==11&&d.getDate()==31?86400-d.getHours()*3600-d.getMinutes()*60-d.getSeconds():-1};
function size(){dpr=Math.min(devicePixelRatio||1,2);const w=cv.clientWidth,h=cv.clientHeight,cell=mode==2?Math.max(7,w/170):Math.max(5.5,w/210);cv.width=w*dpr;cv.height=h*dpr;W=Math.round(w/cell);H=Math.min(mode==2?64:130,Math.max(8,Math.round(h/cell/2)))}
function setWords(s){const m=new Uint8Array(E.memory.buffer,E.say_at(),64);m.fill(0);[...s.toUpperCase()].filter(c=>c>=' '&&c<='Z').slice(0,40).forEach((c,i)=>m[i]=c.charCodeAt(0))}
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
document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{clearTimeout(tt);box.value='ascii-anything '+b.dataset.run+(b.dataset.words?` "${b.dataset.words}"`:'')+(mode==2?' -m ascii':'');run(box.value);if(b.closest('.try')){scrollTo({top:0,behavior:calm?'auto':'smooth'})}});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;size();mark()});
$('#file').onchange=e=>open(e.target.files[0]);addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();open(e.dataTransfer.files[0]);scrollTo(0,0)});
const copy=async(t,b,done='Copied')=>{const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent=done}catch{b.textContent='Select it and copy'}setTimeout(()=>b.textContent=o,1600)};
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy($('#'+b.dataset.copy).textContent,b));
$('#share').onclick=e=>{const w=words||'HAPPY NEW YEAR';copy(location.origin+'/?say='+encodeURIComponent(w).replace(/%20/g,'+'),e.target,'Link copied')};
const win=/win/i.test(navigator.userAgentData?.platform||navigator.platform);document.documentElement.classList.add(win?'win':'nix');
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);addEventListener('resize',size);size();
const q=new URLSearchParams(location.search).get('say')?.slice(0,40),d=new Date,ny=d.getMonth()==11&&d.getDate()>24||d.getMonth()==0&&d.getDate()<8;if(q){box.value=`ascii-anything new-year "${q.replace(/"/g,'')}"`;play('new-year',q)}else if(ny)play('new-year');else{box.value='ascii-anything yantra';play('yantra')}
window.app={run,play,paint,setMode:m=>{mode=m;size();mark()},at:t=>{t0=t}};loop();
