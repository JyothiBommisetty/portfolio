import {RoomRenderer} from './renderer.js';
const $=id=>document.getElementById(id), room=$('room'),canvas=$('view');
const packed=window.ASTRA_PACK||{},blobURLs=new Map();
function assetURL(path){
  if(!packed[path])return new URL(path,document.baseURI).href;
  if(!blobURLs.has(path)){
    const [mime,b64]=packed[path],raw=atob(b64),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    blobURLs.set(path,URL.createObjectURL(new Blob([bytes],{type:mime})));
  }return blobURLs.get(path);
}
const assets={bytes:async p=>{const r=await fetch(assetURL(p),{cache:p.endsWith('camera-captures.json')?'no-store':'default'});if(!r.ok)throw Error('Missing '+p);return r.arrayBuffer();},
  image:async p=>{const i=new Image();i.src=assetURL(p);await i.decode();return i;}};
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const readyFrames=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const baseURL=document.baseURI;
const configURL=new URL('../integration/portfolio.config.json',baseURL);
let config={portfolioScreenshot:null,portfolioUrl:null,handoffMode:'auto'},imageProblem=false,imageLoaded=false;
let renderer,manifest,music,muted=false,playing=false,everPlayed=false,cued=false,started=false;
let p=0,target=0,spin=0,speed=0,arm=0,armTarget=0,cueTime=-1,boot=-1,powered=false;
let phase='room',handoff=null,attempt=0,preparation=null,prepared=false,failure='',live=false,returnGuard=false;
let last=0,lastDraw='',gestureY=null,configGeneration=0,dirty=0,picturePromise=Promise.resolve();
let pausedByHide=false,pendingNavigation=false;
const state=()=>({progress:p,target,phase,started,playing,cued,muted,angle:spin,arm,boot,powered,prepared,live,failure,
  screenshotLoaded:imageLoaded,screenshotError:imageProblem,mediaTime:music?.currentTime||0,audioPaused:music?.paused??true,volume:music?.volume||0,
  cachedViews:renderer?.availableViews||0,viewCount:manifest?.plates.length||0,
  displayedFrame:renderer?.displayedIndex??-1,displayProgress:manifest?.plates[renderer?.displayedIndex]?.p??null});
function cleanURL(value){
  if(!value)return null;
  const u=new URL(value,configURL);if(!['https:','http:'].includes(u.protocol))throw Error('Use an HTTP or HTTPS portfolio URL.');return u.href;
}
async function configure(values){
  if(live)throw Error('Return to the CRT before changing the destination.');
  const token=++configGeneration;cancelPreparation();
  config={...config,...values};config.portfolioUrl=cleanURL(config.portfolioUrl);
  let str=config.portfolioScreenshot;
  imageLoaded=false;imageProblem=false;renderer.picture=null;$('coverImage').removeAttribute('src');
  if(!str){dirty++;return;}
  picturePromise=(async()=>{
    const i=new Image();i.crossOrigin='anonymous';
    i.src=new URL(str,configURL).href;try{
      await i.decode();if(token!==configGeneration)return;
      renderer.setImage(i);$('coverImage').src=i.src;await $('coverImage').decode();imageLoaded=true;
    }catch(e){if(token===configGeneration)imageProblem=true;}
    finally{dirty++;}
  })();await picturePromise;
}
function stopAudio(){if(music&&!music.paused)music.pause();}
function beginMusic(){
  if(!music||!playing)return;
  music.muted=muted;const pr=music.play();if(pr)pr.catch(()=>{if(playing){$('playback').textContent='Resume music';}});
}
function playGate(){
  if(!started||live||Math.abs(p-.34)>.0015||cued||cueTime>=0)return;
  everPlayed=true;playing=true;armTarget=1;cueTime=0;music.currentTime=0;
  // Unlock the media element during the click. Gain rises when the stylus lands.
  music.volume=0;beginMusic();dirty++;syncUI();
}
function toggleMusic(){
  if(!everPlayed)return;
  if(playing&&!music.paused){playing=false;stopAudio();}else{playing=true;beginMusic();}
  dirty++;syncUI();
}
function cancelPreparation(){
  attempt++;handoff?.abort();handoff=null;
  if(preparation?.frame)preparation.frame.remove();
  if(preparation?.cancel)preparation.cancel();
  preparation=null;prepared=false;failure='';pendingNavigation=false;
  $('recovery').hidden=true;
}
async function prepareSite(){
  if(!config.portfolioUrl||preparation||live)return;
  const id=++attempt,controller=handoff=new AbortController(),signal=controller.signal;
  const url=config.portfolioUrl,host=window.AstraPortfolioHost;
  const stage=preparation={};let timer;
  try{
    if(host?.preparePortfolio&&config.handoffMode!=='frame'){
      const mount=Promise.resolve(host.preparePortfolio(url,signal));
      const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('The website has not confirmed its first view.')),15000);});
      let result;
      try{result=await Promise.race([mount,timeout]);}catch(error){mount.then(late=>late?.cancel?.(),()=>{});throw error;}finally{clearTimeout(timer);}
      if(signal.aborted){result?.cancel?.();return;}
      if(!result||!(result.element instanceof HTMLElement)||!result.element.isConnected)throw Error('Portfolio did not mount.');
      Object.assign(stage,result);
      await document.fonts.ready;
      await Promise.all([...result.element.querySelectorAll('img')].filter(im=>{const r=im.getBoundingClientRect();return r.top<innerHeight&&r.bottom>=0;}).map(im=>im.decode().catch(()=>{})));
      await readyFrames();
    }else{
      const frame=document.createElement('iframe');stage.frame=frame;frame.title='Portfolio website';
      frame.tabIndex=-1;frame.inert=true;
      const origin=new URL(url).origin;
      await new Promise((resolve,reject)=>{
        const off=()=>{window.removeEventListener('message',onMessage);clearTimeout(timer);};
        const nonce=crypto.randomUUID?.()||String(Math.random()).slice(2);
        const onMessage=e=>{
          if(e.source!==frame.contentWindow||e.origin!==origin||e.data?.type!=='astra:portfolio-ready'||e.data?.nonce!==nonce)return;
          off();resolve();
        };
        window.addEventListener('message',onMessage);
        signal.addEventListener('abort',()=>{off();reject(Error('Cancelled'));},{once:true});
        frame.addEventListener('load',()=>frame.contentWindow.postMessage({type:'astra:prepare',nonce},origin));
        timer=setTimeout(()=>{off();reject(Error('The website has not confirmed its first view.'));},15000);
        frame.src=url;$('destination').append(frame);
      });await readyFrames();
    }
    if(id!==attempt||signal.aborted)return;prepared=true;dirty++;
  }catch(e){if(id===attempt&&!signal.aborted){failure=e.message;dirty++;}}
}
function powerGate(){
  if(!started||live||Math.abs(p-.79)>.0015||boot>=0)return;
  boot=0;powered=false;prepareSite();dirty++;syncUI();
}
function retreatPower(){
  if(boot>=0){boot=-1;powered=false;cancelPreparation();}
}
function move(delta){
  if(!started||live||phase==='leaving'||!Number.isFinite(delta)||!delta)return;
  if(delta<0&&p>=.79&&preparation&&!live){cancelPreparation();returnGuard=true;}
  if(delta>0){returnGuard=false;if(powered&&!preparation)prepareSite();}
  const max=!cued?.34:!powered?.79:1;
  target=clamp(target+delta,0,max);
  if(delta<0&&target<.77){retreatPower();}
  if(delta<0&&target<.32&&(cued||cueTime>=0)){
    cued=false;cueTime=-1;armTarget=0;playing=false;stopAudio();music.currentTime=0;everPlayed=false;
  }
  dirty++;
}
function returnToRoom(){
  if(!live&&phase!=='leaving')return;
  cancelPreparation();live=false;room.hidden=false;room.classList.remove('leaving');
  $('destination').replaceChildren();p=target=.79;boot=3.25;powered=true;cued=true;
  playing=false;stopAudio();returnGuard=true;phase='powered';dirty++;
  window.AstraPortfolioHost?.returnToRoom?.();room.focus({preventScroll:true});syncUI();
}
async function commit(){
  if(live||phase==='leaving'||!prepared||returnGuard||p<.9999)return;
  phase='leaving';const id=attempt,stage=preparation;
  try{
    await stage.activate?.();
    if(id!==attempt)return;
    await readyFrames();if(id!==attempt)return;
    if(stage.frame){stage.frame.inert=false;stage.frame.tabIndex=0;}
    room.classList.add('leaving');
    await new Promise(r=>setTimeout(r,reduce.matches?0:285));if(id!==attempt)return;
    live=true;phase='live';room.hidden=true;stopAudio();playing=false;
    try{if(!history.state?.astraLive)history.pushState({...history.state,astraLive:true},'');}catch{}
    (stage.frame||stage.element)?.focus?.({preventScroll:true});
  }catch(e){room.classList.remove('leaving');phase='end';failure=e.message;prepared=false;}
  syncUI();
}
function syncUI(){
  const displayed=manifest?.plates[renderer?.displayedIndex]?.p;
  const vinyl=Math.abs(p-.34)<.0015&&displayed===.34&&!everPlayed,crt=Math.abs(p-.79)<.0015&&displayed===.79&&boot<0;
  const hot=$('hotspot');hot.hidden=!started||live||(!vinyl&&!crt);
  if(!hot.hidden&&renderer.lastPose){
    const xy=renderer.screenPoint(vinyl?[-1.653,-.69,.765]:[.215,-.502,.852]);
    const stage=canvas.getBoundingClientRect();
    const pad=hot.offsetWidth/2+8, vpad=hot.offsetHeight/2+8;
    hot.style.left=(clamp(stage.left+stage.width*xy[0],pad,innerWidth-pad)-stage.left)+'px';
    hot.style.top=(clamp(stage.top+stage.height*xy[1],vpad,innerHeight-vpad)-stage.top)+'px';
    $('hottext').textContent=vinyl?'Play record':'Power on';hot.querySelector('.hotglyph').textContent=vinyl?'▶':'⏻';
  }
  $('soundControls').hidden=!everPlayed||live||p>.98;
  $('playback').textContent=playing&&!music?.paused?'Pause music':'Resume music';
  $('mute').textContent=muted?'Unmute':'Mute';$('mute').setAttribute('aria-pressed',String(muted));
  $('recovery').hidden=!(failure&&p>=.9999&&!live);
  document.getElementById('instruction').hidden = !started || live || target > 0 || p > 0;
  const fade=powered?ease((p-.935)/.065):0;
  if(fade&&imageLoaded&&renderer.lastPose){
    const r=canvas.getBoundingClientRect(), im=$('coverImage'), aspect=renderer.pictureAspect;
    const halfW=Math.min(.1935,.1475*aspect), halfH=halfW/aspect;
    const a=renderer.screenPoint([.05-halfW,-.501,1.031+halfH]), b=renderer.screenPoint([.05+halfW,-.501,1.031-halfH]);
    const w=Math.min(innerWidth,innerHeight*aspect),h=w/aspect;
    const blend=(s,t)=>s+(t-s)*fade;
    Object.assign(im.style,{position:'absolute',left:blend(r.left+r.width*a[0],(innerWidth-w)/2)+'px',top:blend(r.top+r.height*a[1],(innerHeight-h)/2)+'px',
      width:blend(r.width*(b[0]-a[0]),w)+'px',height:blend(r.height*(b[1]-a[1]),h)+'px'});
  }
  $('takeover').style.opacity=String(fade);
}
function tick(ms){
  requestAnimationFrame(tick);const dt=last?Math.max(0,(ms-last)/1000):0;last=ms;
  if(!started||live||document.hidden)return;
  const d=target-p;p+=reduce.matches?d:clamp(d*(1-Math.exp(-dt/.133)),-.24*dt,.24*dt);
  if(Math.abs(target-p)<.00012)p=target;
  if(cueTime>=0){cueTime+=dt;if(cueTime>=.85)cued=true;}
  if(playing&&cueTime>=0)music.volume=.68*ease((cueTime-.70)/.24);
  const desired=playing?1:0;
  const ramp=desired>speed?.65:.35, accelerating=Math.min(dt,Math.abs(desired-speed)*ramp),previousSpeed=speed;
  speed+=clamp(desired-speed,-dt/ramp,dt/ramp);
  spin-=200*Math.PI/180*((previousSpeed+speed)*.5*accelerating+speed*(dt-accelerating));
  arm+=clamp(armTarget-arm,-dt/.60,dt/.85);
  if(boot>=0){boot=Math.min(3.26,boot+dt*(reduce.matches?3:1));if(boot>=3.25)powered=true;}
  if(phase!=='leaving'){
    phase=p>=.9999?'end':boot>=0?(powered?'powered':'startup'):everPlayed?(cued?'explore':'cueing'):'room';
  }
  const noise=reduce.matches?0:ease((boot-.17)/.12)*(1-ease((boot-.70)/1.95))*(.82+.18*Math.sin(boot*33));
  const playerInShot=p<.55;
  const drawable=[p,playerInShot?spin%6.283:0,playerInShot?arm:0,boot,dirty,renderer.revision,canvas.clientWidth,canvas.clientHeight].join('/');
  if(drawable!==lastDraw){
    renderer.draw(p,{angle:spin,armAngle:-.254*ease((arm-.14)/.62),armHeight:.0045*ease(arm/.19)*(1-ease((arm-.75)/.25))-.003*ease((arm-.75)/.25),
      press:.002*ease(boot/.075)*(1-ease((boot-.075)/.105)),boot,staticAmount:noise});
    syncUI();lastDraw=drawable;
  }
  if(p>=.9999&&prepared&&!returnGuard&&phase!=='leaving')commit();
}
$('hotspot').onclick=()=>p<.5?playGate():powerGate();
$('playback').onclick=toggleMusic;$('mute').onclick=()=>{muted=!muted;music.muted=muted;dirty++;syncUI();};
$('retry').onclick=()=>{cancelPreparation();prepareSite();dirty++;};
$('direct').onclick=()=>{if(config.portfolioUrl){pendingNavigation=true;try{sessionStorage.setItem('astraReturn','1');}catch{}location.assign(config.portfolioUrl);}};
room.addEventListener('wheel',e=>{if(!live){e.preventDefault();move(clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)*.00034,-.20,.20));}},{passive:false});
room.addEventListener('touchstart',e=>{gestureY=e.touches[0].clientY;},{passive:true});
room.addEventListener('touchmove',e=>{if(gestureY===null||live)return;const y=e.touches[0].clientY;move((gestureY-y)/Math.max(380,innerHeight)*.58);gestureY=y;e.preventDefault();},{passive:false});
room.addEventListener('touchend',()=>gestureY=null);
window.addEventListener('keydown',e=>{
  if(live||e.altKey||e.ctrlKey||e.metaKey)return;
  if(['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();move((e.key.includes('Up')?-1:1)*.08);}
});
window.addEventListener('popstate',returnToRoom);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){pausedByHide=playing;stopAudio();}else if(pausedByHide&&playing){beginMusic();pausedByHide=false;}});
window.addEventListener('pageshow',()=>{if(started&&pendingNavigation){live=true;returnToRoom();}});
async function startRoom(){
  if(started)return;
  manifest=JSON.parse(new TextDecoder().decode(await assets.bytes('assets/camera-captures.json')));
  renderer=new RoomRenderer(canvas,manifest,assets);
  music=new Audio(assetURL('assets/garden-side-a.wav'));music.preload='auto';music.loop=true;
  await renderer.init();
  let values=window.ASTRA_CONFIG||config;
  if(location.protocol!=='file:')try{const res=await fetch(configURL,{cache:'no-store'});if(res.ok)values=await res.json();}catch{}
  await configure(values);started=true;
  try{if(sessionStorage.getItem('astraReturn')==='1'){sessionStorage.removeItem('astraReturn');cued=true;powered=true;boot=3.25;p=target=.79;returnGuard=true;}}catch{}
  requestAnimationFrame(tick);window.dispatchEvent(new Event('astra:room-ready'));
}
let startPromise;
window.AstraRoom={startRoom:()=>startPromise||(startPromise=startRoom()),configure,state,
  returnToRoom:()=>{if(live&&history.state?.astraLive)history.back();else returnToRoom();}};
if(!window.ASTRA_DEFER_START)window.AstraRoom.startRoom().catch(e=>{$('instruction').textContent=e.message;document.getElementById('instruction').hidden=false;console.error(e);});
