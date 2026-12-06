// Display each native Blender frame intact. Live controls use the exact displayed camera and its depth.
const smooth = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;
const unit = a => { const l=Math.hypot(...a); return a.map(x=>x/l); };
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
function pose(route,p) {
  let i=route.findIndex((s,j)=>j>0 && p<=s.p)-1;
  if(i<0)i=route.length-2;
  const a=route[i],b=route[i+1],dt=b.p-a.p,t=Math.max(0,Math.min(1,(p-a.p)/dt)),s=smooth(t);
  const tangent=(j,k,n)=>[0,2,5,7].includes(j)?0:(route[j+1][k][n]-route[j-1][k][n])/(route[j+1].p-route[j-1].p);
  const at=k=>a[k].map((x,n)=>mix(x,b[k][n],s)+dt*((t*t*t-2*t*t+t)*tangent(i,k,n)+(t*t*t-t*t)*tangent(i+1,k,n)));
  const eye=at('eye'),aim=at('aim'),forward=unit(aim.map((x,n)=>x-eye[n]));
  const right=unit(cross(forward,[0,0,1])),up=cross(right,forward);
  return {eye,right,up,forward,lens:mix(a.focal_mm,b.focal_mm,s)};
}
const cameraGL=`
uniform vec3 eye, rightAxis, upAxis, forwardAxis;
uniform float lens;
vec4 projectWorld(vec3 w) {
 vec3 d=w-eye; float z=dot(d,forwardAxis);
 return vec4(dot(d,rightAxis)*lens/18.,dot(d,upAxis)*lens*1.77777778/18.,1.0009*z-.04002,z);
}`;
const fullVS=`#version 300 es
out vec2 tex;void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  tex=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const imageFS=`#version 300 es
precision highp float;precision highp usampler2D;
in vec2 tex;out vec4 color;uniform sampler2D photo;uniform usampler2D depthMap;uniform float depthUnit;
void main(){
  color=vec4(texture(photo,tex).rgb,1.);
  float z=max(.0201,float(texture(depthMap,tex).r)*depthUnit);
  gl_FragDepth=.5*(1.0009-.04002/z)+.5;
}`;
const actorVS=`#version 300 es
precision highp float;in vec3 pos,norm;in vec2 uv;out vec3 normal;out vec2 tc;
uniform int actor;uniform float angle,armAngle,armHeight,press;uniform vec3 discPivot,armPivot;
${cameraGL}
vec2 rot(vec2 v,float a){return vec2(cos(a)*v.x-sin(a)*v.y,sin(a)*v.x+cos(a)*v.y);}
void main(){vec3 w=pos,n=norm;
 if(actor<=2){w.xy=discPivot.xy+rot(w.xy-discPivot.xy,angle);n.xy=rot(n.xy,angle);}
 if(actor==4||actor==5){w.xy=armPivot.xy+rot(w.xy-armPivot.xy,armAngle);w.z+=armHeight;n.xy=rot(n.xy,armAngle);}
 if(actor==6)w.y+=press;
 normal=n;tc=uv;gl_Position=projectWorld(w);
 if(actor==7)gl_Position.z-=.00035*gl_Position.w;
}`;
const actorFS=`#version 300 es
precision highp float;precision highp int;in vec3 normal;in vec2 tc;out vec4 color;
uniform int actor;uniform float time,boot,hasImage,imageAspect,staticAmount;uniform sampler2D screenshot,labelArt;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 n=normalize(normal);float light=.68+.32*max(dot(n,normalize(vec3(-.5,-.4,.92))),0.);
 float r=length(tc),theta=atan(tc.y,tc.x);
 if(actor==7){
  if(boot<.17)discard;
  float a=staticAmount;float wave=pow(max(0.,sin(tc.y*22.+boot*21.)),12.);
  vec2 q=tc+vec2((wave-.25)*.009*a,0.);
  q=(q-.5)*vec2(max(1.,1.311864/imageAspect),max(1.,imageAspect/1.311864))+.5;
  float blur=.009*(1.-smoothstep(1.08,2.77,boot));vec3 picture=vec3(.055,.091,.095);
  if(hasImage>.5){
    if(any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1))))picture=vec3(.015,.02,.023);
    else {vec2 uv=vec2(q.x,1.-q.y);picture=(texture(screenshot,uv).rgb*2.+texture(screenshot,uv+vec2(blur,0)).rgb+
      texture(screenshot,uv-vec2(blur,0)).rgb+texture(screenshot,uv+vec2(0,blur)).rgb+texture(screenshot,uv-vec2(0,blur)).rgb)/6.;}
  }
  float lines=.5+.5*sin(tc.y*560.+boot*21.);
  float snow=hash(floor(tc*vec2(450,300))+floor(boot*24.));
  float gain=smoothstep(.9,2.57,boot);
  vec3 beam=vec3(.22,.50,.94)*(wave*.40+snow*.15)+vec3(.88,.95,1.)*lines*.25;
  color=vec4(picture*gain+beam*a,clamp(gain+a,0.,1.));return;
 }
 vec3 c;
 if(actor==0||actor==2){float glint=pow(abs(sin(theta+.20)),13.);
   float phase=r*12700.;float groove=.5+.5*sin(phase)*(1.-smoothstep(1.,3.14159,fwidth(phase)));c=vec3(.047,.045,.043)+vec3(.095,.08,.064)*glint*(.62+.38*groove);
   if(actor==2)c*=1.19;
 }else if(actor==1){c=texture(labelArt,vec2(.5+tc.x/.082,.5-tc.y/.082)).rgb;
 }else if(actor==3)c=vec3(.65,.59,.47);
 else if(actor==4)c=vec3(.47,.43,.35)+.24*pow(max(0.,n.z),3.);
 else if(actor==5)c=vec3(.18,.16,.125);
 else c=vec3(.60,.53,.41);
 color=vec4(c*light,1.);
}`;
function compile(gl,vs,fs){
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const U={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const n=gl.getActiveUniform(p,i).name;U[n]=gl.getUniformLocation(p,n);
  }return {p,U};
}
const kinds=['vinyl','label','groove','spindle','arm','cartridge','switch','glass'];
export class RoomRenderer {
  constructor(canvas,manifest,assets){
    this.canvas=canvas;this.m=manifest;this.assets=assets;
    const g=this.g=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
    if(!g)throw Error('Enable WebGL 2 to explore the room.');
    this.background=compile(g,fullVS,imageFS);this.actor=compile(g,actorVS,actorFS);
    this.empty=g.createVertexArray();this.views=new Map();this.loading=new Set();this.chunks=new Map();
    this.revision=0;this.availableViews=0;this.lastPose=null;this.displayedIndex=-1;
    this.desiredIndex=0;this.direction=1;this.queue=[];this.limit=20;
    this.stops=[0,.34,.79,1].map(p=>manifest.plates.findIndex(view=>view.p===p));
    this.picture=null;this.pictureAspect=1.311864;
    this.stub=this.texture();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([12,20,22,255]));
  }
  buffer(a){const g=this.g,b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW);return b;}
  texture(nearest=false){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
    for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.CLAMP_TO_EDGE);
    for(const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,p,nearest?g.NEAREST:g.LINEAR);return t;}
  bindTexture(i,t){const g=this.g;g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);}
  attribute(p,n,size,stride,offset){const g=this.g,loc=g.getAttribLocation(p,n);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,size,g.FLOAT,false,stride,offset);}
  async init(){
    const g=this.g,data=await this.assets.bytes('assets/actuators.bin');
    this.actorVA=g.createVertexArray();g.bindVertexArray(this.actorVA);this.buffer(new Float32Array(data));
    this.attribute(this.actor.p,'pos',3,32,0);this.attribute(this.actor.p,'norm',3,32,12);this.attribute(this.actor.p,'uv',2,32,24);
    g.bindVertexArray(null);
    const label=await this.assets.image('assets/label.jpg');this.label=this.texture();
    // Use the adjacent blank paper grain over the former wordmark on the record.
    const paper = document.createElement('canvas');
    paper.width = label.width;
    paper.height = label.height;
    const ink = paper.getContext('2d');
    ink.drawImage(label, 0, 0);
    ink.drawImage(label, 106, 97, 174, 18, 106, 66, 174, 32);
    g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,paper);
    g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
    await this.decode(0);this.prefetch(0);
    const queue=this.m.chunks.map((_,i)=>i);
    this.preloading=Promise.all(Array.from({length:2},async()=>{while(queue.length)await this.chunk(queue.shift());}));
    this.preloading.catch(e=>console.warn('Camera frames could not be cached',e));
  }
  chunk(i){
    if(!this.chunks.has(i)){
      const job=this.assets.bytes('assets/'+this.m.chunks[i]).then(bytes=>{
        this.availableViews+=this.m.plates.filter(frame=>frame.chunk===i).length;return bytes;
      }).catch(error=>{this.chunks.delete(i);throw error;});
      this.chunks.set(i,job);
    }
    return this.chunks.get(i);
  }
  async decode(i){
    const v=this.m.plates[i],buf=await this.chunk(v.chunk),[w,h]=this.m.grid;
    const bytes=new Uint8Array(buf,v.start,v.rgb),depthStart=v.start+v.rgb;
    const jpeg=new Blob([bytes],{type:'image/jpeg'});let img,url;
    if(typeof createImageBitmap==='function')img=await createImageBitmap(jpeg);
    else{url=URL.createObjectURL(jpeg);img=new Image();img.src=url;await img.decode();}
    const g=this.g;g.activeTexture(g.TEXTURE0);
    const photo=this.texture();g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img);
    g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
    img.close?.();if(url)URL.revokeObjectURL(url);
    const depth=this.texture(true);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
    const values=new Uint16Array(buf.slice(depthStart,depthStart+w*h*2));
    g.texImage2D(g.TEXTURE_2D,0,g.R16UI,w,h,0,g.RED_INTEGER,g.UNSIGNED_SHORT,values);
    this.views.set(i,{photo,depth,pose:pose(this.m.camera,v.p)});this.revision++;
    if(this.views.size>this.limit){
      const expendable=[...this.views.keys()].filter(k=>k!==this.displayedIndex&&!this.stops.includes(k)&&k!==i);
      const remove=expendable.sort((a,b)=>Math.abs(b-this.desiredIndex)-Math.abs(a-this.desiredIndex))[0];
      if(remove!==undefined){const old=this.views.get(remove);g.deleteTexture(old.photo);g.deleteTexture(old.depth);this.views.delete(remove);}
    }
  }
  prefetch(i){
    if(i!==this.desiredIndex)this.direction=Math.sign(i-this.desiredIndex);
    this.desiredIndex=i;
    const wanted=[i];
    for(let n=1;n<=7;n++){wanted.push(i+n*this.direction);if(n<=3)wanted.push(i-n*this.direction);}
    wanted.push(...this.stops);
    this.queue=[...new Set(wanted)].filter(k=>k>=0&&k<this.m.plates.length&&!this.views.has(k)&&!this.loading.has(k));
    this.pump();
  }
  pump(){
    while(this.loading.size<3&&this.queue.length){
      const i=this.queue.shift();this.loading.add(i);
      this.decode(i).catch(e=>console.warn('Unable to decode camera frame',i,e)).finally(()=>{this.loading.delete(i);this.pump();});
    }
  }
  nearest(p){
    const frames=this.m.plates;let lo=0,hi=frames.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(frames[mid].p<p)lo=mid+1;else hi=mid;}
    return lo>0&&p-frames[lo-1].p<frames[lo].p-p?lo-1:lo;
  }
  setImage(img){const g=this.g;if(this.picture)g.deleteTexture(this.picture);this.picture=this.texture();g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img);this.pictureAspect=img.naturalWidth/img.naturalHeight;}
  resize(){
    const c=this.canvas,pixelRatio=Math.min(devicePixelRatio,1.25);
    const w=Math.max(4,Math.round(c.clientWidth*pixelRatio)),h=Math.max(4,Math.round(c.clientHeight*pixelRatio));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  }
  cameraUniform(u,c){const g=this.g;g.uniform3fv(u.eye,c.eye);g.uniform3fv(u.rightAxis,c.right);g.uniform3fv(u.upAxis,c.up);g.uniform3fv(u.forwardAxis,c.forward);g.uniform1f(u.lens,c.lens);}
  draw(p,state){
    this.resize();const g=this.g,i=this.nearest(p);this.prefetch(i);
    const k=this.views.has(i)?i:[...this.views.keys()].reduce((a,b)=>Math.abs(this.m.plates[b].p-p)<Math.abs(this.m.plates[a].p-p)?b:a);
    const frame=this.views.get(k),c=frame.pose;this.lastPose=c;this.displayedIndex=k;
    g.viewport(0,0,this.canvas.width,this.canvas.height);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);
    g.depthMask(true);g.depthFunc(g.ALWAYS);g.useProgram(this.background.p);g.bindVertexArray(this.empty);
    const bg=this.background.U;this.bindTexture(0,frame.photo);this.bindTexture(1,frame.depth);
    g.uniform1i(bg.photo,0);g.uniform1i(bg.depthMap,1);g.uniform1f(bg.depthUnit,this.m.depthUnit);
    g.drawArrays(g.TRIANGLES,0,3);g.depthFunc(g.LESS);
    const {p:ap,U}=this.actor;g.useProgram(ap);this.cameraUniform(U,c);g.bindVertexArray(this.actorVA);
    g.uniform3fv(U.discPivot,this.m.pivots['Disc and label']);g.uniform3fv(U.armPivot,this.m.pivots.Tonearm);
    g.uniform1f(U.angle,state.angle);g.uniform1f(U.armAngle,state.armAngle);g.uniform1f(U.armHeight,state.armHeight);
    g.uniform1f(U.press,state.press);g.uniform1f(U.boot,state.boot);g.uniform1f(U.staticAmount,state.staticAmount);
    this.bindTexture(0,this.picture||this.stub);g.uniform1i(U.screenshot,0);g.uniform1f(U.hasImage,this.picture?1:0);g.uniform1f(U.imageAspect,this.pictureAspect);
    this.bindTexture(1,this.label);g.uniform1i(U.labelArt,1);
    g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
    for(const batch of this.m.batches){g.uniform1i(U.actor,kinds.indexOf(batch.kind));g.drawArrays(g.TRIANGLES,batch.start,batch.count);}
    g.disable(g.BLEND);g.bindVertexArray(null);
  }
  screenPoint(pos){
    const c=this.lastPose,d=pos.map((v,i)=>v-c.eye[i]),z=dot(c.forward,d);
    return [.5+dot(c.right,d)*c.lens/(36*z),.5-dot(c.up,d)*c.lens*16/(36*9*z)];
  }
}
