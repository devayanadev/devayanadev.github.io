// The website runs the program's own shows and character engine, compiled to WebAssembly.
import Lenis from'./lenis.js';
const $=s=>document.querySelector(s),cv=$('#screen'),g=cv.getContext('2d'),say=$('#answer'),box=$('#cmd'),SHOWS=['new-year','diya','yantra','ocean','fire','fractal'],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MATH={env:{sinf:Math.sin,cosf:Math.cos,expf:Math.exp,logf:Math.log,powf:Math.pow,atan2f:Math.atan2,asinf:Math.asin,sin:Math.sin,cos:Math.cos,exp:Math.exp}},{module:SHOWFILE,instance:{exports:E}}=await WebAssembly.instantiateStreaming(fetch('/shows.wasm'),MATH),F=(await WebAssembly.instantiate(SHOWFILE,MATH)).exports;
const PW=[1,2,4],PH=[2,2,8];let mode=1,show=0,words='',t0=0,W=0,H=0,dpr=1,media=null,seen=true;
const off=document.createElement('canvas'),og=off.getContext('2d',{willReadFrequently:true}),MONO='"Cascadia Mono",Consolas,"SF Mono",Menlo,"DejaVu Sans Mono",monospace';
const now=()=>window.CLOCK??performance.now()/1000,left=()=>{if(window.LEFT!==undefined)return window.LEFT;const d=new Date;return d.getMonth()==11&&d.getDate()==31?86400-d.getHours()*3600-d.getMinutes()*60-d.getSeconds():-1};
function size(){dpr=Math.min(devicePixelRatio||1,2);const w=cv.clientWidth,h=cv.clientHeight,cell=mode==2?Math.max(7,w/170):Math.max(5.5,w/210);cv.width=w*dpr;cv.height=h*dpr;W=Math.round(w/cell);H=Math.min(mode==2?64:130,Math.max(8,Math.round(h/cell/2)))}
// Devanagari: the built-in dot letters are English only, so the page writes these words with a real font into the same light, before it becomes characters
const SANSKRIT='नववर्षस्य शुभाशयाः',isDeva=s=>/[\u0900-\u097f]/.test(s),plate=document.createElement('canvas'),dg=plate.getContext('2d',{willReadFrequently:true});let plateKey='',plateData=null;
document.fonts.load('40px Yatra','न').then(()=>plateKey='');
function devaPlate(w,h,wide){const key=[words,w,h].join('|');if(key==plateKey)return plateData;plateKey=key;const S=4;plate.width=w*S;plate.height=h*S;const all=words.trim().split(/\s+/),two=all.length>1;let lines=[words.trim()];if(two){let best=1e9;for(let i=1;i<all.length;i++){const a=all.slice(0,i).join(' '),b=all.slice(i).join(' '),d=Math.abs(a.length-b.length);if(d<best){best=d;lines=[a,b]}}}
 dg.font='100px Yatra,serif';const W1=Math.max(...lines.map(l=>dg.measureText(l).width))/100,z=Math.min(h*S*(two?.34:.5),w*S*wide*.86/W1);dg.setTransform(1/wide,0,0,1,w*S/2,h*S*.52);dg.font=z+'px Yatra,serif';dg.textAlign='center';dg.textBaseline='middle';dg.fillStyle='#fff';lines.forEach((l,i)=>dg.fillText(l,0,(i-(lines.length-1)/2)*z*.92+z*.04));dg.setTransform(1,0,0,1,0,0);
 off.width=w;off.height=h;og.imageSmoothingEnabled=true;og.imageSmoothingQuality='high';og.clearRect(0,0,w,h);og.drawImage(plate,0,0,w,h);const d=og.getImageData(0,0,w,h).data;plateData=new Float32Array(w*h);for(let i=0;i<w*h;i++)plateData[i]=soft2((d[i*4+3]/255-.22)/.42);return plateData}
const soft2=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function writeDeva(w,h,t,wide){const m=devaPlate(w,h,wide),p=new Uint8Array(E.memory.buffer,E.px_at(),w*h*3),glint=(t*.16%1)*1.5-.25;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const a=m[i];let near=a;if(!a){near=Math.max(m[i-1]||0,m[i+1]||0,m[i-w]||0,m[i+w]||0);if(!near)continue;for(let k=0;k<3;k++)p[i*3+k]*=1-.72*near;continue}const u=x/w,b=.84+.14*Math.sin(u*14-t*2.4)+.5*Math.exp(-(((u-glint)/.035)**2)),c=[252,222,150];for(let k=0;k<3;k++)p[i*3+k]=Math.min(255,p[i*3+k]*(1-a)*.4+c[k]*b*a)}}
function setWords(s,X=E){if(isDeva(s))s=' ';const m=new Uint8Array(X.memory.buffer,X.say_at(),64);m.fill(0);[...s.toUpperCase()].filter(c=>c>=' '&&c<='Z').slice(0,40).forEach((c,i)=>m[i]=c.charCodeAt(0))}
function paint(t){const w=W*PW[mode],h=H*PH[mode];
 if(media){const mw=media.videoWidth||media.naturalWidth,mh=media.videoHeight||media.naturalHeight;if(!mw)return;off.width=w;off.height=h;og.fillStyle='#000';og.fillRect(0,0,w,h);const cw=cv.width,ch=cv.height,s=Math.min(cw/mw,ch/mh);og.imageSmoothingQuality='high';og.drawImage(media,(cw-mw*s)/2*w/cw,(ch-mh*s)/2*h/ch,mw*s*w/cw,mh*s*h/ch);const d=og.getImageData(0,0,w,h).data,p=new Uint8Array(E.memory.buffer,E.px_at(),w*h*3);for(let i=0,j=0;i<d.length;i+=4){p[j++]=d[i];p[j++]=d[i+1];p[j++]=d[i+2]}}
 else E.frame(show,w,h,.5*PH[mode]/PW[mode],t,show==0&&!words?left():-1),show==0&&isDeva(words)&&writeDeva(w,h,t,.5*PH[mode]/PW[mode]);
 E.draw(mode,W,H);const c=new Uint8Array(E.memory.buffer,E.cells_at(),W*H*8);
 if(mode<2){off.width=w;off.height=h;const im=og.createImageData(w,h),d=im.data;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=8)for(let k=0;k<(mode?4:2);k++){const f=c[i]>>(mode?k:k*2)&1?1:4,o=((y*2+(mode?k>>1:k))*w+x*PW[mode]+(mode?k&1:0))*4;d[o]=c[i+f];d[o+1]=c[i+f+1];d[o+2]=c[i+f+2];d[o+3]=255}og.putImageData(im,0,0);g.imageSmoothingEnabled=false;g.drawImage(off,0,0,cv.width,cv.height)}
 else{g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);const a=cv.width/W,b=cv.height/H;g.font=`600 ${b*.86}px ${MONO}`;g.textAlign='center';g.textBaseline='middle';for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=8)if(c[i]>32){g.fillStyle=`rgb(${c[i+1]},${c[i+2]},${c[i+3]})`;g.fillText(String.fromCharCode(c[i]),(x+.5)*a,(y+.52)*b)}}}
let last=0;function loop(){requestAnimationFrame(loop);const n=now();if(window.CLOCK===undefined&&(!seen||document.hidden||n-last<.030))return;last=n;paint(calm&&!media?6.4:n-t0)}
function mark(){document.querySelectorAll('#keys [data-run]').forEach(b=>b.setAttribute('aria-pressed',!media&&b.dataset.run==SHOWS[show]));document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode==mode));const ny=show==0&&!media;$('#share').hidden=$('#sanskrit').hidden=!ny;$('#sanskrit').setAttribute('aria-pressed',ny&&words==SANSKRIT)}
function play(name,w=''){stopMedia();show=SHOWS.indexOf(name);words=w;setWords(w);t0=now()-(name=='fire'?0:.6);mark()}
function stopMedia(){if(media){media.pause?.();media.srcObject?.getTracks().forEach(t=>t.stop());if(media.src)URL.revokeObjectURL(media.src);media=null}}
function open(f){if(!f)return;stopMedia();const url=URL.createObjectURL(f);if(f.type.startsWith('video')){const v=document.createElement('video');Object.assign(v,{src:url,muted:true,loop:true,playsInline:true});v.onloadeddata=()=>v.play();v.onerror=()=>{say.textContent='This browser cannot open that video. The installed program can open more kinds.'};media=v}else{const i=new Image;i.onerror=()=>{say.textContent='That does not look like a picture or a video.'};i.src=url;media=i}
 box.value='ascii-anything '+(/\s/.test(f.name)?`"${f.name}"`:f.name);say.textContent='Playing your file. It stays on this device.';mark()}
function run(line){const a=(line.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(x=>x.replace(/^["']|["']$/g,''));if(/^(\.\/)?ascii-anything(\.exe)?$/i.test(a[0]||''))a.shift();
 for(let i;(i=a.indexOf('-m'))>=0;){const m=['half','quad','ascii'].indexOf(a[i+1]);if(m>=0){mode=m;size()}a.splice(i,2)}const c=(a[0]||'').toLowerCase();say.textContent='';
 if(SHOWS.includes(c)){const w=c=='new-year'?a.slice(1).join(' '):'';play(c,w);if(isDeva(w))say.textContent='Written by this page. The installed program writes English letters for now.';else if([...w].some(x=>x>'~'))say.textContent='Only English and Devanagari letters can be written so far.'}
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
$('#sanskrit').onclick=()=>{clearTimeout(tt);box.value='ascii-anything new-year'+(words==SANSKRIT?'':` "${SANSKRIT}"`)+(mode==2?' -m ascii':'');run(box.value)};
$('#share').onclick=e=>{const w=words||'HAPPY NEW YEAR';copy(location.origin+'/?say='+encodeURIComponent(w).replace(/%20/g,'+'),e.target,'Link copied')};
// Install: the visitor's own system is already chosen
const tabs=[...document.querySelectorAll('[role=tab]')],pick=(t,f)=>{tabs.forEach(b=>{const on=b==t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=!on});f&&t.focus()};
tabs.forEach((b,i)=>{b.onclick=()=>pick(b);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],1)}}});pick(/win/i.test(navigator.userAgentData?.platform||navigator.platform)?tabs[0]:tabs[1]);
// The walk: scrolling moves a camera through one living painting, and ends inside its glowing cloth.
const road=$('#journey'),shots=[...document.querySelectorAll('.shot')],caps=[...document.querySelectorAll('.cap')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b})),inside=$('#inside'),veil=$('#words-of-it'),soft=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},AT=[0,.25,.42,.58,.72,.86];
let live=null,P=0,before=0,tired=0,insideOn=0;
const gate=()=>calm?0:innerHeight*2.6;   // the scroll spent opening the film
const want=()=>{const b=road.getBoundingClientRect();return{near:b.top<innerHeight*1.2&&b.bottom>0,p:Math.max(0,Math.min(1,(-b.top-gate())/($('#story').offsetHeight-gate())))}};
function walk(ms){requestAnimationFrame(walk);const{near,p}=want(),dt=Math.min(.1,(ms-before)/1000);before=ms;if(!near||document.hidden)return;const d=p-P;P=calm||Math.abs(d)>.3?p:P+d*(1-Math.exp(-dt*4.6));
 insideOn=soft((P-.93)/.06);inside.style.opacity=insideOn;open1((window.CLOCK??ms/1000)*1000);let say=0;
 for(const c of caps){const o=soft((P-c.a)/.022)*soft((c.b-P)/.022);say=Math.max(say,o);c.e.style.opacity=o;c.e.style.transform=calm?'':`translateY(${(P-(c.a+c.b)/2)*-340}px)`}veil.style.setProperty('--say',say);
 if(live){if(insideOn<1){live.words.rect=[-.1,-.1,innerWidth<innerHeight?1:.46,.42];live.words.k=.55*say;live.draw(window.CLOCK??ms/1000,P);if(live.q<.53&&live.slow>44&&!live.fixed&&++tired>90){live=null;document.documentElement.classList.remove('live')}}}
 else shots.forEach((s,i)=>s.style.opacity=i?soft((P-AT[i]+.09)/.06):1)}
// The opening title: a black page fills with code, becomes an old film, and clears into the painting
const opening=$('#opening'),title=$('#title'),film=$('#film');let A=null,L=null;if(calm)film.classList.add('gone');
function compose(g,w,h){const top=film.getBoundingClientRect();if(live)g.drawImage($('#walk'),0,0,w,h);else{const im=shots[0].querySelector('img'),k=Math.max(w/im.naturalWidth,h/im.naturalHeight);im.naturalWidth&&g.drawImage(im,(w-im.naturalWidth*k)/2,(h-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k)}const b=title.getBoundingClientRect();g.globalAlpha=+opening.style.opacity;g.drawImage(title,b.left-top.left,b.top-top.top,b.width,b.height);g.globalAlpha=1}
if(!document.documentElement.classList.contains('early'))import('./alive.js').then(async m=>{await document.fonts.load('40px title','A');const put=()=>m.lettering(title,['ASCII','Anything'],innerWidth<innerHeight?innerWidth*.185:Math.min(innerWidth*.098,innerHeight*.2),{font:'title',align:'center',thin:.040});put();addEventListener('resize',put);if(calm)return;L=m.alive(film,compose);if(!L)throw Error('no WebGL');A=m}).catch(()=>{film.classList.add('gone');opening.classList.add('done')});
function open1(ms){if(document.documentElement.classList.contains('early'))return;const top=road.getBoundingClientRect().top,o=1-soft((P-.022)/.05);opening.style.opacity=o;opening.style.visibility=o>0?'visible':'hidden';opening.style.transform=calm?'':`scale(${1+Math.pow(Math.max(0,P)/.05,2)*.9})`;if(calm){opening.classList.add('done');return}if(!A)return;
 // static until they scroll: then the code types, the light arrives, and the painting clears
 const u=Math.max(0,Math.min(1,-top/gate()));opening.classList.toggle('done',u>.8);if(u>=1){film.classList.add('gone');return}film.classList.remove('gone');L.S.eye=innerWidth<innerHeight?[.5,.32]:[.155,.235];film.classList.add('on');A.opening(L.S,window.FILMT??.5+u*5.2,.66);L.draw(ms/1000)}
requestAnimationFrame(walk);
const wake=async()=>{if(document.documentElement.classList.contains('early')||live||calm||navigator.connection?.saveData)return;try{const t=document.createElement('canvas').getContext('webgl2');if(!t)return;t.getExtension('WEBGL_lose_context')?.loseContext();const[m]=await Promise.all([import('./walk.js'),document.fonts.load('40px Yatra','अक'),document.fonts.load('40px Yatra','Aa')]);const l=m.start($('#walk'),undefined,{keep:1});l.draw(0,P);live=window.walker=l;document.documentElement.classList.add('live')}catch(e){console.warn('The still paintings are shown instead:',e.message)}};
addEventListener('scroll',wake,{once:true,passive:true});setTimeout(wake,2500);
// Small live copies of the shows, drawn by the same engine. One is refreshed at a time, and only when it can be seen.
const minis=[...document.querySelectorAll('canvas[data-show]')].map(c=>({c,x:c.getContext('2d'),show:+c.dataset.show,on:false,letters:'letters'in c.dataset}));
const eye=new IntersectionObserver(l=>l.forEach(e=>{const m=minis.find(m=>m.c==e.target);m.on=e.isIntersecting;if(m.on&&!m.drawn)mini(m)}),{rootMargin:'160px'});
const po=document.createElement('canvas'),pg=po.getContext('2d');
function letters(m){const X=Math.min(devicePixelRatio||1,1.5),W0=m.c.clientWidth,H0=m.c.clientHeight,w=W0>H0?132:46,h=Math.max(8,Math.round(w*H0/W0/2));if(m.c.width!=Math.round(W0*X)){m.c.width=Math.round(W0*X);m.c.height=Math.round(H0*X)}
 F.frame(m.show,w*4,h*8,1,now(),-1);F.draw(2,w,h);const c=new Uint8Array(F.memory.buffer,F.cells_at(),w*h*8),x=m.x,a=m.c.width/w,b=m.c.height/h;x.fillStyle='#0a0503';x.fillRect(0,0,m.c.width,m.c.height);x.font=`600 ${b*.8}px ${MONO}`;x.textAlign='center';x.textBaseline='middle';for(let y=0,i=0;y<h;y++)for(let k=0;k<w;k++,i+=8)if(c[i]>32){x.fillStyle=`rgb(${c[i+1]},${c[i+2]},${c[i+3]})`;x.fillText(String.fromCharCode(c[i]),(k+.5)*a,(y+.52)*b)}m.drawn=1}
function mini(m){if(m.letters){if(insideOn>0)letters(m);return}const cw=m.c.clientWidth,ch=m.c.clientHeight;if(!cw)return;const w=m.show?96:128,h=Math.max(8,Math.round(w*ch/cw/2)),pw=w*2,ph=h*2,X=Math.min(devicePixelRatio||1,2);if(m.c.width!=Math.round(cw*X)){m.c.width=Math.round(cw*X);m.c.height=Math.round(ch*X)}
 if(m.show==0)setWords($('#words').value||'HAPPY NEW YEAR',F);const t=calm?6.4:now()+m.show*3+4;if(m.show==4&&!m.drawn)for(let i=0;i<24;i++)F.frame(4,pw,ph,.5,t-4+i*.16,-1);F.frame(m.show,pw,ph,.5,t,-1);F.draw(1,w,h);
 const c=new Uint8Array(F.memory.buffer,F.cells_at(),w*h*8);po.width=pw;po.height=ph;const im=pg.createImageData(pw,ph),d=im.data;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=8)for(let k=0;k<4;k++){const f=c[i]>>k&1?1:4,o=((y*2+(k>>1))*pw+x*2+(k&1))*4;d[o]=c[i+f];d[o+1]=c[i+f+1];d[o+2]=c[i+f+2];d[o+3]=255}pg.putImageData(im,0,0);m.x.imageSmoothingEnabled=false;m.x.drawImage(po,0,0,m.c.width,m.c.height);m.drawn=1}
minis.forEach(m=>eye.observe(m.c));let turn=0,lastMini=0;function wall(n){requestAnimationFrame(wall);if(calm||document.hidden||n-lastMini<30)return;const l=minis.filter(m=>m.on);if(l.length){lastMini=n;mini(l[turn++%l.length])}}requestAnimationFrame(wall);
$('#words').oninput=()=>{$('#same').textContent=`ascii-anything new-year "${$('#words').value.replace(/"/g,'')}"`;mini(minis[0])};
$('#big').onclick=()=>{clearTimeout(tt);box.value=$('#same').textContent;run(box.value);glide(0)};
$('#send').onclick=e=>copy(location.origin+'/?say='+encodeURIComponent($('#words').value||'HAPPY NEW YEAR').replace(/%20/g,'+'),e.target,'Link copied');
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);addEventListener('resize',size);size();
const q=new URLSearchParams(location.search).get('say')?.slice(0,40),d=new Date,ny=d.getMonth()==11&&d.getDate()>24||d.getMonth()==0&&d.getDate()<8;if(q){box.value=`ascii-anything new-year "${q.replace(/"/g,'')}"`;play('new-year',q)}else{
 // One quiet flame to begin with. The command is typed in front of the visitor once the line appears.
 const line='ascii-anything diya';box.value=line;play('diya');
 addEventListener('dv-line',()=>{if(document.activeElement===box||box.value!==line)return;let i=0;box.value='';(function type(){if(document.activeElement===box)return;box.value=line.slice(0,++i);if(i<line.length)setTimeout(type,90)})()},{once:true})}
// Wheel scrolling glides; touch keeps the phone's own feel
const lenis=calm?null:new Lenis({autoRaf:true,lerp:.085,anchors:{duration:1.2}});function glide(y){lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y)}
// Things arrive once, when they are first seen
if(!calm){const come=[...document.querySelectorAll('main section h2,#install .lead,.term,.glass,#write>div:last-child,.card,#yours li,tbody tr,details,.say p')],near=new IntersectionObserver(l=>{let k=0;l.filter(e=>e.isIntersecting).forEach(e=>{e.target.style.transitionDelay=Math.min(k++*70,350)+'ms';e.target.classList.add('here');near.unobserve(e.target);e.target.addEventListener('transitionend',()=>e.target.style.transitionDelay='',{once:true})})},{rootMargin:'0px 0px -8% 0px'});come.forEach(e=>{if(e.getBoundingClientRect().top>innerHeight*.9){e.classList.add('come');near.observe(e)}})}
window.app={run,play,paint,setMode:m=>{mode=m;size();mark()},at:t=>{t0=t}};loop();
