// Spherical world, two-pass ink shading and a directional depth map.
const board=document.querySelector('#view');
const phone=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<610;
const gl=board.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
const soft=gl?null:rasterizer();
const vert=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 color;
uniform mat4 model;
uniform vec3 eye,ex,ey,ez,lx,ly,lz;
uniform vec4 lens;
uniform vec3 shadowFrame;
uniform float clipping;
uniform bool depthOnly;
out vec3 paint,world,lightP;
out vec4 nib;
flat out float moving;
void main(){
 world=(model*vec4(pos,1.)).xyz;
 paint=color;
 lightP=vec3(dot(world,lx),dot(world,ly),-dot(world,lz))/60.;
 lightP.xy=(lightP.xy-shadowFrame.xy)*shadowFrame.z;
 if(depthOnly){gl_Position=vec4(lightP,1.);return;}
 // Static vertices are in town coordinates. The moving parts of people
 // use joint-local coordinates, so their ink travels with their clothes.
 nib=vec4(${penAxes.map(a=>'dot(pos,vec3('+a.join(',')+'))').join(',')});
 moving=step(.001,dot(model[3].xyz,model[3].xyz));
 vec3 v=world-eye;
 float d=dot(v,ez);
 gl_Position=vec4(vec2(dot(v,ex),dot(v,ey))*lens.xy+lens.zw*d,(1.+.002*clipping)*d-(2.+.002*clipping)*clipping,d);
}`;
const frag=`#version 300 es
precision highp float;
in vec3 paint,world,lightP;
in vec4 nib;
flat in float moving;
uniform highp sampler2DShadow shadowMap,walkerMap;
uniform vec3 shadowFrame,walkerFrame;
uniform vec3 lz,eye,player;
uniform float walk,t;
layout(location=0) out vec4 c;
layout(location=1) out vec4 facet;
// Value noise in world space stays still during camera turns. Fade fine
// aggregate outside reading distance to avoid shimmer on small screens.
float grit(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yxz+33.33);
 return fract((p.x+p.y)*p.z);
}
float renderPatch(vec3 p){
 vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
 return mix(mix(mix(grit(a),grit(a+x),b.x),mix(grit(a+y),grit(a+x+y),b.x),b.y),
            mix(mix(grit(a+z),grit(a+x+z),b.x),mix(grit(a+y+z),grit(a+x+y+z),b.x),b.y),b.z);
}
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec3 u=normalize(world);
 float d=distance(world,eye);
 if(paint.r<-.09 && d<1.25)discard;
 vec3 ray=eye-player;
 float f=dot(world-player,ray)/dot(ray,ray);
 float nearAxis=length(world-player-ray*f);
 if(paint.g>=0. && walk>.7 && length(world-player)>1.1 && f>.19 && length(world)>40.32 && (nearAxis<1.04*max(.01,1.-f)+.17 || d<1.14))discard;
 // Painted crowns stay flat. Only a shadow from well above them counts.
 bool crown=paint.g>1.9,mural=paint.r>3.9,glass=paint.r>1.9&&!mural;
 vec3 uv=lightP*.5+.5;if(crown)uv.z-=.013;
 // Layers of a wall painting lie closer together than a shadow texel.
 if(mural)uv.z-=.0022;
 float nl=dot(n,lz);
 float shade=texture(shadowMap,vec3(uv.xy,uv.z-.00063-.00131*(1.-abs(nl))));
 // Reproject the little figure's live silhouette in the cached city light.
 if(walk>.55 && length(world-player)<5.0){
   vec2 q=(lightP.xy/shadowFrame.z+shadowFrame.xy-walkerFrame.xy)*walkerFrame.z;
   if(max(abs(q.x),abs(q.y))<.998){
     float bias=.00014+.00023*(1.-abs(nl));
     float actor=texture(walkerMap,vec3(q*.5+.5,uv.z-bias));
     shade=min(shade,actor);
   }
 }
 float ambient=clamp(.62+.38*dot(n,u),.1,1.);
 // Walls that barely face the sun fall into flat shade. This also keeps the
 // coarse steps of the shadow map off them.
 float key=mural?smoothstep(.15,.22,nl):smoothstep(.05,.115,nl);
 float sun=crown?smoothstep(.055,.95,shade):key*smoothstep(.055,.95,shade);
 vec3 albedo=abs(paint);
 if(glass){albedo.r-=2.;sun=1.;}
 if(mural)albedo.r-=4.;
 if(crown){
   // Two octaves of leaf-sized noise cut the edge between light and shade.
   // Small flecks repeat it inside each patch and dissolve with distance.
   float lit=paint.g-2.,near=1.-smoothstep(13.,34.,d);
   float big=renderPatch(world*2.9),small=renderPatch(world*7.7);
   lit+=near*(.42*(big-.5)+.26*(small-.5));
   float fleck=renderPatch(world*vec3(5.3,6.1,5.7)+17.);
   lit+=near*.5*(smoothstep(.2,.17,fleck)*step(lit,.5)-smoothstep(.8,.83,fleck)*step(.5,lit));
   float soft=clamp(fwidth(lit)*.8,.008,.2);
   albedo.g=.47+.44*paint.r;
   albedo*=mix(vec3(.62,.71,.8),vec3(1),smoothstep(.5-soft,.5+soft,lit));
 }
 bool plaster=paint.b>1.9;
 if(plaster||mural){
   if(plaster)albedo.b-=2.;
   if(d<25.){
     float blotch=renderPatch(world*1.49);
     float chips=grit(floor(world*14.));
     float grain=grit(floor(world*38.));
     float chalk=smoothstep(.575,.64,blotch*.82+chips*.18);
     float pepper=step(.93,grain)-step(grain,.08);
     float fade=1.-smoothstep(8.,23.,d);
     albedo*=1.+(.055*(blotch-.56)+.025*chalk-.009)*fade;
     albedo+=((chips-.5)*.021+pepper*.012)*(1.-smoothstep(4.,13.,d));
   }
 }
 bool leaves=!mural&&albedo.g>albedo.r*1.17 && albedo.g>albedo.b*1.07;
 float localLight=crown||glass?1.:leaves?mix(.66,1.,smoothstep(-.25,.16,dot(n,u))):(.95+.05*clamp(nl*1.35,0.,1.));
 vec3 lit=albedo*vec3(1.027,1.024,.976)*localLight+vec3(.013,.018,.013);
 vec3 dim=albedo*vec3(.632,.675,.733)+vec3(.034,.039,.047)*ambient;
 vec3 v=mix(dim,lit,sun);
 if(leaves)v=mix(v,vec3(.24,.64,.51),crown?.1:.24);
 if(!plaster && paint.b>paint.r*1.55 && paint.g>.67 && length(world)<40.085){
   float q=sin(world.x*4.+sin(world.z*9.+t)*.8+t*1.6)+cos(world.z*13.-world.y*7.-t*2.);
   v+=.12*smoothstep(1.56,1.83,q)*(1.-smoothstep(12.,30.,d));
 }
 float saturation=smoothstep(.26,.64,max(albedo.r,max(albedo.b,albedo.g))-min(albedo.r,min(albedo.b,albedo.g)));
 v=mix(v,vec3(dot(v,vec3(.2126,.7152,.0722))),.17-.11*saturation);
 v=mix(v,vec3(.58,.77,.74),.39*walk*smoothstep(16.,48.,d));
 // Vary load along the surface, from a light taper to a complete pen
 // lift. A smaller range on articulated models holds the silhouette.
 // Suppress the finest variation along receding kerbs and paving.
 float footprint=length(fwidth(nib.xyz));
 float load=.88;
 if(walk>.0 && d<25.){
   float flick=sin(nib.w)*(1.-smoothstep(.54,1.55,footprint));
   float bend=sin(nib.z+.46*flick);
   float pull=sin(nib.x+.62*bend)+.68*sin(nib.y)+.31*bend+.14*flick;
   float stroke=smoothstep(-1.04,-.36,pull)*(.89+.11*bend);
   float visible=(1.-smoothstep(10.,25.,d))*(1.-smoothstep(1.1,3.1,footprint));
   load=mix(.88,stroke,(1.-.65*moving)*walk*visible);
 }
 // RGBA8, with zero-alpha clear. The top 27 steps within the opaque
 // range can carry pressure without changing the resolved MSAA coverage.
 c=vec4(v,(228.+27.*load)/255.);
 // Folds of hard surfaces are drawn from this second image. Leaves opt out.
 facet=crown||glass||mural?vec4(.5,.5,.5,0):vec4(n*.5+.5,1.);
}`;
const screenVS=`#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const screenFS=`#version 300 es
precision highp float;
uniform highp sampler2D imageTex;
uniform highp sampler2D zTex;
uniform sampler2D foldTex;
uniform float walk,pixel,clipping;
in vec2 uv;
out vec4 fc;
// The resolved alpha encodes geometric coverage and ink pressure separately.
// Never move the sample coordinates of the drawing, including at silhouettes.
float depthAt(vec2 p){
 return (1.+.001*clipping)*clipping/(1.+.001*clipping-texture(zTex,p).r);
}
float lightness(vec3 c){return dot(c,vec3(.275,.58,.145));}
void main(){
 vec4 center=texture(imageTex,uv);
 if(center.a<.125){fc=vec4(0);return;}
 vec2 dp=1./vec2(textureSize(imageTex,0));
 // One, two or four equal-weight samples. Even a full pen lift is
 // above 7/8 alpha. Nearest quarter recovers coverage independently.
 float cover=floor(4.*center.a+.5)*.25;
 float load=clamp((255.*center.a/cover-228.)/27.,0.,1.);
 vec3 col=center.rgb/cover;
 float value=lightness(col);
 float d=depthAt(uv);
 // Opposed depth taps cancel the slope of a wall or road. Bound individual
 // differences so a distant background cannot stamp a fat band on a thin rail.
 float width=clamp(pixel*1.08,1.,2.6);
 vec2 dx=vec2(dp.x,0)*width,dy=vec2(0,dp.y)*width;
 float tol=max(.024,d*.011);
 vec4 z=vec4(depthAt(uv-dx),depthAt(uv+dx),depthAt(uv-dy),depthAt(uv+dy));
 vec4 diag=vec4(depthAt(uv-dx-dy),depthAt(uv+dx+dy),depthAt(uv-dx+dy),depthAt(uv+dx-dy));
 vec4 k=clamp((z-d)/tol,-1.,1.);
 vec4 m=clamp((diag-d)/(tol*1.4142),-1.,1.);
 vec2 slope=max(vec2(0),k.xz+k.yw);
 vec2 corners=max(vec2(0),m.xz+m.yw);
 float edge=dot(slope,vec2(.65))+dot(corners,vec2(.27));
 float contour=smoothstep(.34,1.23,edge);
 // A finer, lighter line follows boundaries of flat materials. Put it on
 // the darker side of lettering so strokes and gaps stay legible.
 // Bring the colour taps in as the nib lifts. Keep depth taps fixed
 // so the discrete depth test cannot skip between neighbouring texels.
 float reach=mix(.49,.86,load);
 dx*=reach;dy*=reach;
 vec4 L=texture(imageTex,uv-dx),R=texture(imageTex,uv+dx);
 vec4 T=texture(imageTex,uv+dy),B=texture(imageTex,uv-dy);
 vec4 l=vec4(lightness(L.rgb),lightness(R.rgb),lightness(T.rgb),lightness(B.rgb));
 vec4 nearby=min(vec4(1.),vec4(L.a,R.a,T.a,B.a)*(255./228.));
 vec4 delta=l-value*nearby;
 float dark=max(max(delta.x,delta.y),max(delta.z,delta.w));
 float pale=max(max(-delta.x,-delta.y),max(-delta.z,-delta.w));
 // Colour and coverage keep tiny coplanar joints from flashing on
 // glancing light. Only a fully resolved silhouette gets the darkest line.
 contour*=.78+.22*smoothstep(.014,.116,max(dark,pale));
 float seam=.86*smoothstep(.055,.21,dark)+.24*smoothstep(.128,.44,pale);
 // Corners of walls, sills and cornices. Half-length differences reach .71
 // at a right angle, while the sides of round posts and domes stay below .5.
 vec3 fx=texture(foldTex,uv-dx).rgb-texture(foldTex,uv+dx).rgb,fy=texture(foldTex,uv-dy).rgb-texture(foldTex,uv+dy).rgb;
 float fold=smoothstep(.5,.66,max(length(fx),length(fy)))*mix(.3,.84*(1.-smoothstep(9.,34.,d)),walk);
 seam=max(seam,fold)*texture(foldTex,uv).a;
 float sky=1.-min(min(nearby.x,nearby.y),min(nearby.z,nearby.w));
 if(sky>.0||cover<.999)contour=max(sky,1.-cover);
 // As the pen runs dry the softer shoulders vanish before the core.
 // Keep a hairline against the sky to separate the town from the clouds.
 float body=max(contour,seam);
 float pressure=mix(load,.22+.78*load,sky);
 float ink=body*smoothstep(.0,1.,pressure+.16*(body-.55));
 ink*=mix(.88,1.,walk)*(1.-walk*.63*smoothstep(12.,38.,d));
 vec3 graphite=vec3(.093,.114,.143);
 fc=vec4(mix(col,min(col,graphite+.05*col),ink),cover);
}`;
function program(a,b){
 const p=gl.createProgram();
 for(let [s,type] of [[a,gl.VERTEX_SHADER],[b,gl.FRAGMENT_SHADER]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const loc={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const name=gl.getActiveUniform(p,i).name;loc[name]=gl.getUniformLocation(p,name)
 }
 return {p,...loc}
}
const scene=gl&&program(vert,frag),shadow=gl&&program(vert,'#version 300 es\nprecision highp float;void main(){}'),post=gl&&program(screenVS,screenFS);
const tex=gl?.TEXTURE_2D,fb=gl?.FRAMEBUFFER;
function target(width,height,depth,compare=false,slot=0){
 const t=gl.createTexture();gl.bindTexture(tex,t);
 gl.texImage2D(tex,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
 for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,key,depth&&!compare?gl.NEAREST:gl.LINEAR);
 for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,key,gl.CLAMP_TO_EDGE);
 if(compare)gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.framebufferTexture2D(fb,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0+slot,tex,t,0);return t
}
const res=phone?1024:2048,sunFbo=gl?.createFramebuffer();
const walkerRes=phone?160:224,walkerFbo=gl?.createFramebuffer();
let sunTex,walkerTex;
if(gl){
 gl.bindFramebuffer(fb,walkerFbo);walkerTex=target(walkerRes,walkerRes,true,true);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 gl.bindFramebuffer(fb,sunFbo);sunTex=target(res,res,true,true);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
}
const mainFbo=gl?.createFramebuffer();
let imageTex,zTex,foldTex,W,H,pixel;
let multiFbo=null,multiColor=null,multiFold=null,multiDepth=null,samples=0;
function chooseSamples(){
 if(!gl)return 0;
 const list=format=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[]);
 const depth=list(gl.DEPTH_COMPONENT24);
 return max(0,...list(gl.RGBA8).filter(v=>(v===4||v===2)&&depth.includes(v)))
}
function releaseMulti(){
 if(!multiFbo)return;
 for(const b of [multiColor,multiFold,multiDepth])gl.deleteRenderbuffer(b);
 gl.deleteFramebuffer(multiFbo);multiColor=multiFold=multiDepth=multiFbo=null
}
function allocateMulti(){
 if(!samples)return;
 multiFbo=gl.createFramebuffer();
 gl.bindFramebuffer(fb,multiFbo);
 function storage(format,attachment){
   const buffer=gl.createRenderbuffer();
   gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);
   gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,format,W,H);
   gl.framebufferRenderbuffer(fb,attachment,gl.RENDERBUFFER,buffer);
   return buffer
 }
 multiColor=storage(gl.RGBA8,gl.COLOR_ATTACHMENT0);multiFold=storage(gl.RGBA8,gl.COLOR_ATTACHMENT1);
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 multiDepth=storage(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
 gl.bindRenderbuffer(gl.RENDERBUFFER,null);
 if(gl.checkFramebufferStatus(fb)!==gl.FRAMEBUFFER_COMPLETE){
   releaseMulti();samples=0
 }
}
let quality=1,elapsedFrames=0,totalFrameTime=0,lastAdapt=-2;
function viewScale(area,ratio,mobile,cpu,level){
 if(cpu)return min(1.28,sqrt((mobile?355000:612000)/area))*max(.86,level);
 const budget=mobile?1950000:3020000;
 const density=min(mobile?2.4:2.25,max(mobile?1.65:1.35,ratio),sqrt(budget/area));
 return density*max(.74,level)
}
function resize(){
 const size=board.getBoundingClientRect(),area=max(1,size.width*size.height);
 const scale=viewScale(area,devicePixelRatio,phone,soft,quality);
 const w=max(1,Math.round(size.width*scale)),h=max(1,Math.round(size.height*scale));
 if(w===W&&h===H)return;
 W=board.width=w;H=board.height=h;pixel=max(1,scale);
 if(soft){soft.size();return}
 releaseMulti();
 gl.bindFramebuffer(fb,mainFbo);
 if(imageTex)for(const t of [imageTex,zTex,foldTex])gl.deleteTexture(t);
 imageTex=target(W,H,false);foldTex=target(W,H,false,false,1);zTex=target(W,H,true);
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 allocateMulti();
 gl.bindFramebuffer(fb,null)
}
function adapt(dt){
 if(dt>.18||dt<=0||!mode||blend<1||time-lastAdapt<3.6)return;
 totalFrameTime+=dt;elapsedFrames++;
 if(totalFrameTime<1.65)return;
 const avg=totalFrameTime/elapsedFrames;
 let next=quality;
 if(avg>.039)next=max(soft?.86:.74,quality-.13);
 else if(avg<.021&&quality<1)next=min(1,quality+.13);
 totalFrameTime=elapsedFrames=0;
 if(next!==quality){quality=next;lastAdapt=time;resize()}
}
function initGPU(){
 partition();
 if(soft){resize();return}
 samples=chooseSamples();gl.disable(gl.DITHER);
 for(const b of [...staticBatches,...dynamicBatches]){
  b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao);
  const data=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,data);gl.bufferData(gl.ARRAY_BUFFER,b.data,gl.STATIC_DRAW);
  for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
  b.n=b.data.length/6;b.data=null
 }
 gl.bindVertexArray(null);resize();
}
function batch(b,p,m=b.pose()){gl.uniformMatrix4fv(p.model,false,m);gl.bindVertexArray(b.vao);gl.drawArrays(gl.TRIANGLES,0,b.n)}
function bindTexture(p,loc,i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(tex,t);gl.uniform1i(p[loc],i)}
let lastSun=null,lastShade=-10,cam,lightX,lightY;
function render(time){
 residents.prepare(cam);
 if(soft){soft.paint();return}
 const {eye,ex,ey,ez,lens,sun,walk}=cam;
 if(!lastSun||time-lastShade>.2||(dot(sun,lastSun)<.997&&(!phone||time-lastShade>.076))){lastSun=sun;lastShade=time;
   const lx=unit(cross(abs(sun[2])<.87?Z:Y,sun)),ly=cross(sun,lx);
   lightX=lx;lightY=ly;
   const focus=phone&&walk>.98?1.74:1;
   const offset=axis=>focus>1?Math.round(dot(axis,player.n)*R/60*res*focus*.5)*2/(res*focus):0;
   const shadowWindow=[offset(lx),offset(ly),focus];
   for(let p of [shadow,scene]){
     gl.useProgram(p.p);gl.uniform3fv(p.shadowFrame,shadowWindow);gl.uniform1i(p.depthOnly,p===shadow?1:0);gl.uniform3fv(p.lx,lx);gl.uniform3fv(p.ly,ly);gl.uniform3fv(p.lz,sun)
   }
   gl.useProgram(shadow.p);gl.viewport(0,0,res,res);gl.enable(gl.DEPTH_TEST);
   gl.bindFramebuffer(fb,sunFbo);gl.clear(gl.DEPTH_BUFFER_BIT);
   for(const b of staticBatches)if(sunVisible(b,lx,ly,shadowWindow))batch(b,shadow);
   for(const b of dynamicBatches)if(!walker.parts.includes(b)&&(!b.owner||b.owner.active))batch(b,shadow);
 }
 // Updating the entire globe every animation frame is too costly on phones.
 // Only the hero casts into this small, moving depth target.
 const center=mul(player.n,R+1.02+player.floor+player.jump);
 const actorWindow=[dot(center,lightX)/60,dot(center,lightY)/60,37.5];
 if(walk>.55){
   gl.useProgram(shadow.p);gl.uniform3fv(shadow.shadowFrame,actorWindow);
   gl.bindFramebuffer(fb,walkerFbo);gl.viewport(0,0,walkerRes,walkerRes);
   gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
   for(const b of walker.parts)batch(b,shadow)
 }
 gl.useProgram(scene.p);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,W,H);
 gl.bindFramebuffer(fb,multiFbo||mainFbo);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3fv(scene.eye,eye);gl.uniform3fv(scene.player,center);gl.uniform3fv(scene.walkerFrame,actorWindow);
 gl.uniform3fv(scene.ex,ex);gl.uniform3fv(scene.ey,ey);gl.uniform3fv(scene.ez,ez);gl.uniform4fv(scene.lens,lens);
 const clip=.14+4.8*(1-walk);gl.uniform1f(scene.clipping,clip);gl.uniform1f(scene.t,time);gl.uniform1f(scene.walk,walk);
 bindTexture(scene,'shadowMap',0,sunTex);bindTexture(scene,'walkerMap',1,walkerTex);
 for(const b of staticBatches)if(inFrame(b,I))batch(b,scene,I);
 for(const b of dynamicBatches){
   if(b.owner&&!b.owner.shown)continue;
   const m=b.pose();if(inFrame(b,m))batch(b,scene,m)
 }
 if(multiFbo){
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,multiFbo);
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,mainFbo);
   gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);
   gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
   gl.readBuffer(gl.COLOR_ATTACHMENT1);gl.drawBuffers([gl.NONE,gl.COLOR_ATTACHMENT1]);
   gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.DEPTH_ATTACHMENT])
 }
 gl.bindFramebuffer(fb,null);gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post.p);
 bindTexture(post,'imageTex',0,imageTex);bindTexture(post,'zTex',1,zTex);bindTexture(post,'foldTex',2,foldTex);
 gl.uniform1f(post.clipping,clip);gl.uniform1f(post.walk,walk);gl.uniform1f(post.pixel,pixel);gl.drawArrays(gl.TRIANGLES,0,3)
}
