// Spherical world, two-pass ink shading and a directional depth map.
const board=document.querySelector('#view');
const phone=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<610;
const gl=board.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
const soft=gl?null:rasterizer();
const vert=`#version 300 es
layout(location=0) in vec3 corner;
layout(location=1) in vec4 tone;
uniform mat4 model;
uniform vec3 cellAt,cellSpan;
uniform vec3 eye,ex,ey,ez,lx,ly,lz;
uniform vec4 lens;
uniform vec3 shadowFrame;
uniform float clipping;
out vec3 paint,world,lightP;
out vec4 nib;
flat out float moving;
void main(){
 vec3 pos=cellAt+corner*cellSpan;
 world=(model*vec4(pos,1.)).xyz;
 // The fourth byte marks plaster, leaves, milk glass, wall paint and roofs.
 paint=tone.rgb*1.275;
 int mark=int(tone.a*255.+.5);
 if(mark==1)paint.b+=2.;else if(mark==2)paint.g+=2.;else if(mark==3)paint.r+=2.;else if(mark==4)paint.r+=4.;else if(mark==5)paint.r=-paint.r;else if(mark==6)paint.g+=4.;else if(mark==7)paint.b+=4.;else if(mark==8)paint.r+=6.;
 lightP=vec3(dot(world,lx),dot(world,ly),-dot(world,lz))/60.;
 lightP.xy=(lightP.xy-shadowFrame.xy)*shadowFrame.z;
 // Static vertices are in town coordinates. The moving parts of people
 // use joint-local coordinates, so their ink travels with their clothes.
 nib=vec4(${penAxes.map(a=>'dot(pos,vec3('+a.join(',')+'))').join(',')});
 moving=step(.001,dot(model[3].xyz,model[3].xyz));
 vec3 v=world-eye;
 float d=dot(v,ez);
 gl_Position=vec4(vec2(dot(v,ex),dot(v,ey))*lens.xy+lens.zw*d,(1.+.002*clipping)*d-(2.+.002*clipping)*clipping,d);
}`;
// Shadows need nothing but a position.
const castVS=`#version 300 es
layout(location=0) in vec3 corner;
uniform mat4 model;
uniform vec3 cellAt,cellSpan,lx,ly,lz,shadowFrame;
void main(){
 vec3 world=(model*vec4(cellAt+corner*cellSpan,1.)).xyz;
 vec3 p=vec3(dot(world,lx),dot(world,ly),-dot(world,lz))/60.;
 p.xy=(p.xy-shadowFrame.xy)*shadowFrame.z;
 gl_Position=vec4(p,1.);
}`;
// After dark. All street lamps, shop fronts and garlands are painted once into
// a map of the globe, so a pixel looks its light up instead of asking every
// lamp. Only torches and headlights move and are counted one by one.
const nightGLSL=`
uniform float night;
// Colours of the sun, of the shade and of the distance at this hour.
uniform vec3 sunTint,shadeTint,haze;
uniform sampler2D lampMap;
uniform vec4 beamAt[3],beamTo[3];
uniform vec3 beamTint[3];
uniform int beams;
// How far the shadows of the moon are left out, a saving for weak devices.
uniform float still;
vec3 lampLight(vec3 w,vec3 n,vec3 u){
 // The globe is unfolded like an octahedron with the square in the middle.
 vec3 q=w+n*.24;q/=abs(q.x)+abs(q.y)+abs(q.z);
 vec2 g=q.y>=0.?q.xz:(1.-abs(q.zx))*vec2(q.x<0.?-1.:1.,q.z<0.?-1.:1.);
 vec3 m=textureLod(lampMap,g*.5+.5,0.).rgb;
 float h=length(w)-40.;
 m*=smoothstep(8.,2.4,h)*(dot(n,u)>.45?smoothstep(5.,3.6,h):1.);
 for(int i=0;i<beams;i++){
  vec3 d=w-beamAt[i].xyz;float l=dot(d,d);if(l>beamAt[i].w*beamAt[i].w)continue;
  l=sqrt(l);
  m+=beamTint[i]*max(0.,1.-l/beamAt[i].w)*smoothstep(beamTo[i].w,beamTo[i].w+.09,dot(d,beamTo[i].xyz)/max(l,.01))*(.4+.6*max(0.,-dot(n,d)/max(l,.01)));
 }
 // Light falls in flat steps, like three washes of the same paint.
 float i=max(m.r,max(m.g,m.b)),s=.27*smoothstep(.05,.09,i)+.33*smoothstep(.22,.28,i)+.40*smoothstep(.5,.58,i);
 return m/max(i,.001)*s;
}
vec3 byNight(vec3 a,vec3 light,float moon,float up){
 return a*mix(vec3(.16,.215,.37),vec3(.25,.335,.53),moon)*(.84+.16*up)+vec3(.008,.014,.036)+a*light;
}
`;
// Two switches keep the common case light. CUT opens a view through whatever
// stands between the camera and the hero, RICH adds plaster grain and leaf flecks.
const frag=(cut,rich)=>`#version 300 es
precision highp float;
#define CUT ${cut?1:0}
#define RICH ${rich?1:0}
in vec3 paint,world,lightP;
in vec4 nib;
flat in float moving;
uniform highp sampler2DShadow shadowMap,walkerMap;
uniform vec3 shadowFrame,walkerFrame;
uniform vec3 lz,eye,player;
uniform float walk,t;
${nightGLSL}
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
#if CUT
 if(paint.r<-.09 && d<1.25)discard;
 vec3 ray=eye-player;
 float f=dot(world-player,ray)/dot(ray,ray);
 float nearAxis=length(world-player-ray*f);
 if(walk>.7 && length(world-player)>1.1 && f>.19 && length(world)>40.32 && (nearAxis<1.04*max(.01,1.-f)+.17 || d<1.14))discard;
#endif
 // Painted crowns stay flat. Only a shadow from well above them counts.
 bool pool=paint.g>3.9,crown=paint.g>1.9&&!pool,shine=paint.r>5.9,mural=paint.r>3.9&&!shine,glass=paint.r>1.9&&!mural&&!shine,window=paint.b>3.9;
 vec3 uv=lightP*.5+.5;if(crown)uv.z-=.013;
 // Layers of a wall painting lie closer together than a shadow texel.
 if(mural)uv.z-=.0022;
 float nl=dot(n,lz);
 // A small map and a low sun need more room, or the ground shades itself.
 float coarse=1024./float(textureSize(shadowMap,0).x);
 bool moonless=still>=1.;
 float shade=moonless?.42:texture(shadowMap,vec3(uv.xy,uv.z-(.00063+.00131*(1.-abs(nl)))*max(1.,coarse*min(1.6,.62/max(.2,abs(nl))))));
 // Reproject the little figure's live silhouette in the cached city light.
 if(!moonless && walk>.55 && length(world-player)<5.0){
   vec2 q=(lightP.xy/shadowFrame.z+shadowFrame.xy-walkerFrame.xy)*walkerFrame.z;
   if(max(abs(q.x),abs(q.y))<.998){
     float bias=.00014+.00023*(1.-abs(nl));
     float actor=texture(walkerMap,vec3(q*.5+.5,uv.z-bias));
     shade=min(shade,actor);
   }
 }
 shade=mix(shade,.42,still);
 float ambient=clamp(.62+.38*dot(n,u),.1,1.);
 // Walls that barely face the sun fall into flat shade. This also keeps the
 // coarse steps of the shadow map off them.
 float key=mural?smoothstep(.15,.22,nl):smoothstep(.05,.115,nl);
 float sun=crown?smoothstep(.055,.95,shade):key*smoothstep(.055,.95,shade);
 vec3 albedo=abs(paint);
 if(glass){albedo.r-=2.;sun=1.;}
 if(mural)albedo.r-=4.;
 if(shine)albedo.r-=6.;
 if(window)albedo.b-=4.;
 if(pool)albedo.g-=4.;
 if(crown){
   // Two octaves of leaf-sized noise cut the edge between light and shade.
   // Small flecks repeat it inside each patch and dissolve with distance.
   float lit=paint.g-2.,near=1.-smoothstep(13.,34.,d);
   if(near>0.)lit+=near*(.42*(renderPatch(world*2.9)-.5)+.26*(renderPatch(world*7.7)-.5));
#if RICH
   float fleck=renderPatch(world*vec3(5.3,6.1,5.7)+17.);
   lit+=near*.5*(smoothstep(.2,.17,fleck)*step(lit,.5)-smoothstep(.8,.83,fleck)*step(.5,lit));
#endif
   float soft=clamp(fwidth(lit)*.8,.008,.2);
   albedo.g=.47+.44*paint.r;
   albedo*=mix(vec3(.62,.71,.8),vec3(1),smoothstep(.5-soft,.5+soft,lit));
 }
 bool plaster=paint.b>1.9&&!window;
 if(plaster||mural){
   if(plaster)albedo.b-=2.;
#if RICH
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
#endif
 }
 bool leaves=!mural&&!window&&!shine&&albedo.g>albedo.r*1.17 && albedo.g>albedo.b*1.07;
 float localLight=crown||glass?1.:leaves?mix(.66,1.,smoothstep(-.25,.16,dot(n,u))):(.95+.05*clamp(nl*1.35,0.,1.));
 vec3 lit=albedo*vec3(1.027,1.024,.976)*localLight+vec3(.013,.018,.013);
 vec3 dim=albedo*vec3(.632,.675,.733)+vec3(.034,.039,.047)*ambient;
 vec3 v=mix(dim,lit,sun);
 if(night<1.){
 if(leaves)v=mix(v,vec3(.24,.64,.51),crown?.1:.24);
 if(!plaster && paint.b>paint.r*1.55 && paint.g>.67 && length(world)<40.085){
   float q=sin(world.x*4.+sin(world.z*9.+t)*.8+t*1.6)+cos(world.z*13.-world.y*7.-t*2.);
   v+=.12*smoothstep(1.56,1.83,q)*(1.-smoothstep(12.,30.,d));
 }
 if(pool){
   // Still water shows flat pieces of the sky. They slide past as the walker
   // moves, and rings run out from the feet.
   vec3 e=(world-eye)/d,up=reflect(e,u);
   float slope=max(dot(up,u),.09);
   vec3 far=(world+up*(8.5/slope))*.13;
   float cloud=.68*renderPatch(far)+.32*renderPatch(far*2.7+9.);
   vec3 sky=mix(vec3(.38,.75,.74),vec3(.56,.86,.80),smoothstep(.75,.2,slope));
   sky=mix(sky,vec3(.74,.93,.87),smoothstep(.485,.5,cloud));
   sky=mix(sky,vec3(.90,.98,.93),smoothstep(.575,.59,cloud));
   v=mix(v,sky*mix(.8,1.,sun),mix(.42,.88,smoothstep(.95,.35,slope)));
   vec3 foot=world-player;foot-=u*dot(foot,u);
   float q=length(foot),ring=sin(q*21.-t*7.);
   v+=.13*smoothstep(.72,.86,ring)*smoothstep(1.05,.25,q)*walk;
 }
 float saturation=smoothstep(.26,.64,max(albedo.r,max(albedo.b,albedo.g))-min(albedo.r,min(albedo.b,albedo.g)));
 v=mix(v,vec3(dot(v,vec3(.2126,.7152,.0722))),.17-.11*saturation);
 v=mix(v*mix(shadeTint,sunTint,sun),haze,.39*walk*smoothstep(16.,48.,d));
 }
 if(night>.004){
   vec3 beam=lampLight(world,n,u),g=byNight(albedo,beam,sun,dot(n,u));
   if(crown)g=byNight(albedo,beam*.8,smoothstep(.3,.7,paint.g-2.),1.);
   if(!plaster&&!window&&paint.b>paint.r*1.55&&paint.g>.67&&length(world)<40.085){
     // The river keeps the lamps of the embankment in broken strokes.
     float q=sin(world.x*4.+sin(world.z*9.+t)*.8+t*1.6)+cos(world.z*13.-world.y*7.-t*2.);
     g=vec3(.035,.085,.17)+beam*vec3(.5,.42,.3)*.55+(vec3(.10,.15,.22)+beam*.9)*smoothstep(1.2,1.7,q)*(1.-smoothstep(14.,34.,d));
   }
   if(pool)g=vec3(.04,.08,.17)+beam*vec3(.62,.52,.36)+.10*smoothstep(.72,.9,sin(length(world-player)*21.-t*7.))*smoothstep(1.05,.25,length(world-player))*walk;
   if(glass)g=vec3(1.,.93,.74);
   // A lit room: the curtain, the lamp and whoever stands at the window.
   if(window)g=mix(vec3(.86,.50,.20),vec3(1.,.87,.56),smoothstep(.3,.86,dot(albedo,vec3(.36,.4,.24))))*mix(vec3(1.),albedo*1.5,.22);
   if(shine)g=albedo*1.06+.03;
   if(!glass&&!shine)g=mix(g,vec3(.055,.10,.19),(window?.15:.42)*walk*smoothstep(16.,48.,d));
   // Rooms and signs light up before the street is quite dark.
   v=mix(v+albedo*beam*night*.9,g,window||shine||glass?smoothstep(0.,.45,night):night);
 }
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
 facet=crown||glass||mural||shine?vec4(.5,.5,.5,0):vec4(n*.5+.5,1.);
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
uniform float walk,pixel,clipping,blur,night;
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
 // A halo in front of the sky is a colour with a share of its own.
 if(center.a<.125){float g=max(center.r,max(center.g,center.b));fc=night>.0&&g>.004?vec4(center.rgb/g,min(1.,g)):vec4(0);return;}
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
 vec3 graphite=vec3(.093,.114,.143)*mix(1.,.24,night);
 // Without multisampling a little of the four neighbours rounds off the steps.
 if(blur>0.&&sky<.01)col=mix(col,(L.rgb+R.rgb+T.rgb+B.rgb)*.25,blur*clamp(max(dark,pale)*5.,0.,1.));
 fc=vec4(mix(col,min(col,graphite+.05*col),ink),cover);
}`;
// Compiling is begun for all programs at once, the driver works on them in the
// background. Asking for the result waits for it, so that comes later.
function begun(a,b){
 const p=gl.createProgram(),shaders=[[a,gl.VERTEX_SHADER],[b,gl.FRAGMENT_SHADER]].map(([s,type])=>{const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);gl.attachShader(p,sh);return sh});
 gl.linkProgram(p);return {p,shaders}
}
function finished({p,shaders}){
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(shaders.map(s=>gl.getShaderInfoLog(s)).join('')+gl.getProgramInfoLog(p));
 const loc={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const name=gl.getActiveUniform(p,i).name;loc[name]=gl.getUniformLocation(p,name)
 }
 return {p,...loc}
}
const program=(a,b)=>finished(begun(a,b)),drafts={};
const draft=(key,a,b)=>drafts[key]||(drafts[key]=begun(a,b()));
const painters={};
const paintDraft=(cut,rich)=>draft('paint'+cut+rich,vert,()=>frag(cut,rich));
function painter(cut,rich){const k=(cut?2:0)+(rich?1:0);return painters[k]||(painters[k]=finished(paintDraft(!!cut,!!rich)))}
// No shader may be built in the middle of the first walk.
function* prepareShaders(){
 if(!gl)return;
 const rich=!!quality.rich,first=[paintDraft(false,rich),paintDraft(true,rich),...figureDrafts(),badgeDraft()];glowDraft();paintDraft(false,!rich);paintDraft(true,!rich);yield;
 const ext=gl.getExtension('KHR_parallel_shader_compile'),from=Date.now();
 if(ext)while(Date.now()-from<9000&&!first.every(d=>gl.getProgramParameter(d.p,ext.COMPLETION_STATUS_KHR)))yield;
 painter(false,rich);yield;painter(true,rich);yield;figurePrograms();badgeProgram=badgeProgram||finished(badgeDraft())
}
// The name of the graphics card, where the browser tells it.
function cardName(){
 try{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch{return ''}
}
const shadow=gl&&program(castVS,'#version 300 es\nprecision mediump float;void main(){}'),post=gl&&program(screenVS,screenFS);
const tex=gl?.TEXTURE_2D,fb=gl?.FRAMEBUFFER;
function target(width,height,depth,compare=false,slot=0){
 const t=gl.createTexture();gl.bindTexture(tex,t);
 gl.texImage2D(tex,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
 for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,key,depth&&!compare?gl.NEAREST:gl.LINEAR);
 for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,key,gl.CLAMP_TO_EDGE);
 if(compare)gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.framebufferTexture2D(fb,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0+slot,tex,t,0);return t
}
// Levels of quality, best first. The game starts from a guess, or from the
// level that ran smoothly last time, and then follows the measured frame time.
// density: device pixels to a CSS pixel, area: most pixels, lod: the thinnest
// triangle in pixels, burst: triangles a frame may spend on shadows.
const levels=[
 {crowd:18,near:10,density:2.25,area:3.0e6,msaa:4,shade:2048,detail:27,shadeDetail:12,lod:.8,burst:110000,turn:.8,rich:true,sky:1.5e6},
 {crowd:15,near:8,density:2.2,area:1.75e6,msaa:4,shade:1536,detail:20,shadeDetail:9,lod:1,burst:60000,turn:1,rich:true,sky:9e5},
 {crowd:12,near:6.5,density:1.8,area:1.2e6,msaa:4,shade:1024,detail:17,shadeDetail:6,lod:1.2,burst:45000,turn:1.3,rich:true,sky:6e5},
 {crowd:10,near:5,density:1.5,area:8.2e5,msaa:2,shade:1024,detail:14,shadeDetail:0,lod:1.6,burst:34000,turn:1.8,rich:false,sky:4.5e5},
 {crowd:8,near:4,density:1.25,area:5.6e5,msaa:0,shade:1024,detail:11,shadeDetail:0,lod:2.1,burst:28000,turn:2.4,rich:false,sky:3.5e5},
 {crowd:6,near:3,density:1,area:3.8e5,msaa:0,shade:768,detail:8,shadeDetail:0,lod:2.8,burst:22000,turn:3.2,rich:false,sky:2.6e5},
 {crowd:5,near:2.6,density:.8,area:2.5e5,msaa:0,shade:512,detail:6,shadeDetail:0,lod:3.6,burst:15000,turn:5,rich:false,sky:1.8e5}
];
let tier=phone?1:0,quality=levels[tier];
const walkerRes=phone?512:768,walkerFbo=gl?.createFramebuffer();
// Static walls are drawn into one depth map over several frames. When the map
// is complete it is copied, people and cars are added, and the copy is used.
const shade={fbo:gl?.createFramebuffer(),liveFbo:gl?.createFramebuffer(),tex:null,live:null,size:0,job:null,now:null,pulse:-1};
let walkerTex;
function depthOnlyTarget(f,size){
 gl.bindFramebuffer(fb,f);const t=target(size,size,true,true);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return t
}
function sizeShade(){
 if(!gl||shade.size===quality.shade)return;
 if(shade.tex){gl.deleteTexture(shade.tex);gl.deleteTexture(shade.live)}
 shade.size=quality.shade;shade.tex=depthOnlyTarget(shade.fbo,shade.size);shade.live=depthOnlyTarget(shade.liveFbo,shade.size);
 shade.job=shade.now=null
}
if(gl)walkerTex=depthOnlyTarget(walkerFbo,walkerRes);
const mainFbo=gl?.createFramebuffer();
let imageTex,zTex,foldTex,W,H,pixel;
let multiFbo=null,multiColor=null,multiFold=null,multiDepth=null,samples=0;
function chooseSamples(most=4){
 if(!gl||!most)return 0;
 const list=format=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[]);
 const depth=list(gl.DEPTH_COMPONENT24);
 return max(0,...list(gl.RGBA8).filter(v=>(v===4||v===2)&&v<=most&&depth.includes(v)))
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
function viewScale(area,ratio,mobile,cpu,q){
 if(cpu)return min(1.28,sqrt((mobile?355000:612000)/area))*(q.density<1.5?.86:1);
 // A dense screen may use more than its share of CSS pixels, a plain one gets
 // a little supersampling as long as the budget lasts.
 return min(q.density,max(q.density<1.6?1:1.35,ratio),sqrt(q.area/area))
}
function resize(){
 const size=board.getBoundingClientRect(),area=max(1,size.width*size.height);
 const scale=viewScale(area,devicePixelRatio,phone,soft,quality);
 const w=max(1,Math.round(size.width*scale)),h=max(1,Math.round(size.height*scale));
 const n=soft?0:chooseSamples(quality.msaa);
 if(w===W&&h===H&&n===samples)return;
 W=board.width=w;H=board.height=h;pixel=max(1,scale);samples=n;
 if(soft){soft.size();return}
 releaseMulti();
 gl.bindFramebuffer(fb,mainFbo);
 if(imageTex)for(const t of [imageTex,zTex,foldTex])gl.deleteTexture(t);
 imageTex=target(W,H,false);foldTex=target(W,H,false,false,1);zTex=target(W,H,true);
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 allocateMulti();
 gl.bindFramebuffer(fb,null)
}
// Follow the frame time. Two bad windows in a row lower the level, a long calm
// stretch raises it again. A level that failed is not tried a second time.
// The first level is meant for computers. A phone would only run hot on it.
const pace={list:[],calm:0,bad:0,floor:phone?1:0,since:0,goal:1/60,before:0};
function setTier(n){
 tier=clamp(n,0,levels.length-1);quality=levels[tier];pace.list.length=0;pace.since=time;
 try{localStorage.setItem('bakhmut-quality',tier)}catch{}
 sizeShade();W=0;resize()
}
function adapt(dt){
 if(dt<=0||dt>.6||time-pace.since<.7)return;
 pace.list.push(dt);pace.sum=(pace.list.length>1?pace.sum:0)+dt;
 // A slow device must not wait for 45 slow frames: guests do not stay for long.
 if(pace.list.length<45&&(pace.list.length<15||pace.sum<1.1))return;
 const q=pace.list.splice(0).sort((a,b)=>a-b),at=k=>q[floor(k*q.length)],mid=at(.5),slow=at(.81);
 // A saving mode may hold the display at 30 frames. Then a lower level gives
 // nothing back, so return to the better picture and accept the slower beat.
 if(pace.before&&mid>.03&&abs(mid-pace.before)<.0016&&at(.19)>.0315&&at(.9)<.0352&&pace.goal<.02){pace.goal=1/30;setTier(max(0,tier-2));pace.before=0;return}
 const late=slow>pace.goal*1.32,awful=mid>pace.goal*2.1,hopeless=mid>pace.goal*4;
 if(late){
  pace.calm=0;pace.bad++;
  if((pace.bad>1||awful)&&tier<levels.length-1){
   if(tier===pace.raised){
    // Do not stumble over the same step on the next visit.
    pace.floor=tier+1;try{localStorage.setItem('bakhmut-floor',pace.floor+':'+Math.round(Date.now()/864e5))}catch{}
   }
   pace.before=mid;pace.bad=0;setTier(tier+(hopeless?3:awful?2:1))
  }
 }else{
  pace.bad=0;pace.before=0;
  if(slow<pace.goal*1.12)pace.calm++;
  if(pace.calm>=14&&tier>pace.floor){pace.calm=0;setTier(tier-1);pace.raised=tier}
 }
}
function upload(b,{vertices,index,lo,span}){
 b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,12,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,12,8);
 b.type=index.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;b.n=index.length;b.lo=lo;b.span=span
}
// One cell at a time, so that a caller can show progress in between.
function* sendToGPU(){
 if(soft){partition();resize();return}
 gl.disable(gl.DITHER);
 for(const b of dynamicBatches){
  if(b.figure){uploadFigure(b);continue}
  bounds(b);const a=b.data;upload(b,pack(i=>({a,j:i*18}),0,a.length/18));b.data=null
 }
 const cells=[];
 for(const {order,start,end,fine,steps} of cellsOf(staticBatches)){
  const b={pose:()=>I,fine,steps},p=pack(order,start,end);
  upload(b,p);b.mid=p.lo.map((v,k)=>v+p.span[k]/2);b.extent=p.span.map(v=>v/2);b.radius=len(b.extent);
  b.horizon=sqrt(max(0,p.outer-R*R));
  cells.push(b);yield cells.length
 }
 staticBatches.length=0;staticBatches.push(...cells);
 gl.bindVertexArray(null);sizeShade();resize()
}
function initGPU(){for(const _ of sendToGPU());}
function batch(b,p,m=b.pose(),n=b.n){
 gl.uniformMatrix4fv(p.model,false,m);gl.uniform3fv(p.cellAt,b.lo);gl.uniform3fv(p.cellSpan,b.span);
 gl.bindVertexArray(b.vao);gl.drawElements(gl.TRIANGLES,n,b.type,0)
}
function bindTexture(p,loc,i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(tex,t);gl.uniform1i(p[loc],i)}
let cam;
function sunFrame(p,job){gl.uniform3fv(p.shadowFrame,job.region);gl.uniform3fv(p.lx,job.lx);gl.uniform3fv(p.ly,job.ly);gl.uniform3fv(p.lz,job.sun)}
function planShade(sun,walk){
 const lx=unit(cross(abs(sun[2])<.87?Z:Y,sun)),ly=cross(sun,lx),focus=walk?1.76:1,size=shade.size;
 const offset=axis=>walk?Math.round(dot(axis,player.n)*R/60*size*focus*.5)*2/(size*focus):0;
 const job={sun,lx,ly,walk,up:player.n,centre:mul(player.n,R),region:[offset(lx),offset(ly),focus],at:0};
 // Triangles thinner than a texel of the map leave no shadow.
 const least=190/focus/size;let g=0;while(g<4&&slimness[g]>least)g++;job.group=g;
 job.list=staticBatches.filter(b=>sunVisible(b,job));return job
}
// On a weak device shadows fade out at dusk and come back at dawn. Meanwhile
// the light goes round in the dark for free.
const stillness=()=>quality.rich||!shade.now?0:smooth((dusk.level-.3)/.3);
function castShadows(time){
 const {sun,walk}=cam,close=walk>.98,now=shade.now;
 const resting=stillness()>=1;
 if(resting&&dusk.clock<dayParts.dawn)return;
 if(!shade.job){
  const turned=now?Math.acos(min(1,dot(sun,now.sun)))*57.3:180;
  if(turned>quality.turn||now.walk!==close)shade.job=planShade(sun,close)
 }
 const job=shade.job;gl.enable(gl.DEPTH_TEST);gl.useProgram(shadow.p);
 if(job){
  // A leap across the town cannot wait for the map to fill up.
  let left=resting?quality.burst:!now||dot(job.up,now.up)<.985||now.walk!==close?Infinity:quality.burst*3;
  gl.bindFramebuffer(fb,shade.fbo);gl.viewport(0,0,shade.size,shade.size);
  if(!job.at)gl.clear(gl.DEPTH_BUFFER_BIT);
  sunFrame(shadow,job);
  while(job.at<job.list.length&&left>0){const b=job.list[job.at++],n=b.steps[b.fine?4:job.group];if(n)batch(b,shadow,I,n);left-=n}
  if(job.at<job.list.length)return;
  shade.now=job;shade.job=null;shade.pulse=-1
 }
 if(resting)return;
 // Add whatever moves to a copy of the finished map a few times a second.
 if(time-shade.pulse<.09&&shade.pulse>=0&&time>=shade.pulse)return;
 shade.pulse=time;
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,shade.fbo);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,shade.liveFbo);
 gl.blitFramebuffer(0,0,shade.size,shade.size,0,0,shade.size,shade.size,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 gl.bindFramebuffer(fb,shade.liveFbo);gl.viewport(0,0,shade.size,shade.size);sunFrame(shadow,shade.now);
 for(const b of dynamicBatches)if(!b.figure&&!b.fine&&(!b.owner||b.owner.active))batch(b,shadow);
 const cast=figurePrograms().cast;gl.useProgram(cast.p);sunFrame(cast,shade.now);
 for(const b of dynamicBatches)if(b.figure&&b.owner&&b.owner.active)drawFigure(b,cast,false)
}
// Does the open lane between the camera and the hero touch this cell?
function crossesView(b,centre,eye){
 for(let i=0;i<=4;i++){
  const t=i/4;let gap=0;
  for(let k=0;k<3;k++){const q=abs(centre[k]+(eye[k]-centre[k])*t-b.mid[k])-b.extent[k];if(q>0)gap+=q*q}
  if(gap<2.6)return true
 }
 return false
}
function render(time){
 if(gl&&!dusk.map)blankLamps();
 residents.prepare(cam);scenes.prepare(cam);
 if(soft){soft.paint();drawBadges(cam,0);return}
 const {eye,ex,ey,ez,lens,walk}=cam;
 castShadows(time);
 // Updating the entire globe every animation frame is too costly on phones.
 // Only the hero casts into this small, moving depth target.
 const center=mul(player.n,R+1.02+player.floor+player.jump);
 const light=shade.now,actorWindow=[dot(center,light.lx)/60,dot(center,light.ly)/60,37.5];
 if(walk>.55){
   const cast=figurePrograms().cast;gl.useProgram(cast.p);sunFrame(cast,light);gl.uniform3fv(cast.shadowFrame,actorWindow);
   gl.bindFramebuffer(fb,walkerFbo);gl.viewport(0,0,walkerRes,walkerRes);
   gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
   for(const b of walker.parts)drawFigure(b,cast,false)
 }
 gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,W,H);
 gl.bindFramebuffer(fb,multiFbo||mainFbo);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const clip=.14+4.8*(1-walk);
 const start=p=>{
  gl.useProgram(p.p);sunFrame(p,light);
  gl.uniform3fv(p.eye,eye);gl.uniform3fv(p.player,center);gl.uniform3fv(p.walkerFrame,actorWindow);
  gl.uniform3fv(p.ex,ex);gl.uniform3fv(p.ey,ey);gl.uniform3fv(p.ez,ez);gl.uniform4fv(p.lens,lens);
  gl.uniform1f(p.clipping,clip);gl.uniform1f(p.t,time);gl.uniform1f(p.walk,walk);
  bindTexture(p,'shadowMap',0,shade.live);bindTexture(p,'walkerMap',1,walkerTex);
  gl.uniform3fv(p.sunTint,dusk.sunTint);gl.uniform3fv(p.shadeTint,dusk.shadeTint);gl.uniform3fv(p.haze,dusk.haze);
  if(dusk.map){gl.uniform1f(p.night,dusk.level);gl.uniform1f(p.still,stillness());gl.uniform1i(p.beams,dusk.level?dusk.beams:0);bindTexture(p,'lampMap',3,dusk.map);if(dusk.level&&dusk.beams){gl.uniform4fv(p['beamAt[0]'],dusk.beamAt);gl.uniform4fv(p['beamTo[0]'],dusk.beamTo);gl.uniform3fv(p['beamTint[0]'],dusk.beamTint)}}
  return p
 };
 // Near cells first: they hide much of what is behind them, and the depth test
 // then skips those pixels. Only cells by the camera pay for the open view.
 const seen=[];
 for(const b of staticBatches)if(inFrame(b,I)){b.away=Math.hypot(b.mid[0]-eye[0],b.mid[1]-eye[1],b.mid[2]-eye[2])-b.radius;b.open=walk>.7&&crossesView(b,center,eye);seen.push(b)}
 seen.sort((a,b)=>a.away-b.away);
 let p=start(painter(true,quality.rich));
 for(const b of seen)if(b.open)batch(b,p,I,drawCount(b));
 p=start(painter(false,quality.rich));const passing=[],people=[];
 for(const b of dynamicBatches){
   if(b.owner&&!b.owner.shown)continue;
   if(b.figure){people.push(b);continue}
   const m=b.pose();if(!inFrame(b,m))continue;
   // A passer-by right behind the hero must not fill the picture.
   if(b.owner&&walk>.7&&len(sub(transform(m,b.mid),eye))<4)passing.push([b,m]);else batch(b,p,m)
 }
 for(const b of seen)if(!b.open){const n=drawCount(b);if(n)batch(b,p,I,n)}
 if(passing.length){p=start(painter(true,quality.rich));for(const [b,m] of passing)batch(b,p,m)}
 // The globe is seen from too far away for a hero who stands on it.
 const close=b=>b.owner&&walk>.7&&len(sub(b.joints().chest.slice(12,15),eye))<4,kit=figurePrograms();
 if(people.some(b=>!close(b))){p=start(kit.plain);for(const b of people)if(!close(b))drawFigure(b,p)}
 if(people.some(close)){p=start(kit.cut);for(const b of people)if(close(b))drawFigure(b,p)}
 if(dusk.level>.02)drawGlows(cam,clip);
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
 gl.uniform1f(post.clipping,clip);gl.uniform1f(post.walk,walk);gl.uniform1f(post.night,dusk.level);gl.uniform1f(post.pixel,pixel);gl.uniform1f(post.blur,samples?0:.55);gl.drawArrays(gl.TRIANGLES,0,3);
 drawBadges(cam,clip)
}
