// People have their own pair of shaders. The skin follows up to four bones at
// each point, and the drawing on it (eyes, seams, stripes, embroidery, straps)
// is computed for every pixel in the pose of the pattern, so it stays sharp.
const bonesOf=tailor.names.length;
// Where the scissors go. A garment or a head of hair is a closed volume, and
// everything outside these lines is left out, so hems, collars, fringes and
// cuffs are exact at any distance. Written once for the shader and the canvas.
// p is a point of the pattern, q the same point seen from the head.
const scissors=`
float saw(float v){return abs(fract(v)-.5)*2.;}
// The lower edge of short hair seen from the side: a pointed sideburn, an arc
// over the ear and a slope down to the nape.
float temple(float z){
 if(z<.012)return .08+1.15*abs(z+.007);
 if(z<.072)return .139-19.*(z-.042)*(z-.042);
 return .034+2.6*max(0.,.108-z);
}
float front(float v){return .02+.056*smoothstep(.06,.44,v);}
float outside(float m,float x,float y,float z,float qx,float qy,float qz,float kind,float hem,float shoulder,float hair,float hat,float legs,float sleeves,float side){
 float u=abs(x);
 float v=y-1.015;
 float open=0.;
 if(kind==3.||kind==6.)open=1.;
 if(m==2.||m==3.||m==4.){
  float neck=1.-sqrt(x*x/.0056+(v-.507)*(v-.507)/.0036+(z+.02)*(z+.02)/.0056);
  if(m==3.){
   if(kind==4.||qy>.1)return -1.;
   float low=z<0.?.335+(u>.085?(u-.085)*1.9:(.085-u)*1.5):.43;
   return max(max(neck*.07,low-v),z<0.?front(v)+.003-u:-1.);
  }
  float cut=max(neck*.07,(m==4.?-.07:hem)-v);
  if(m==2.){
   float along=(u-shoulder)*${sin(tailor.size.spread).toFixed(5)}+(1.439-y)*${cos(tailor.size.spread).toFixed(5)};
   if(sleeves<.5&&u>shoulder-.012+.2*max(0.,1.4-y)&&(y>1.355||u>side))cut=max(cut,along-.2);
   if(open>.5&&z<.03)cut=max(cut,front(v)-u);
  }
  if(m==4.){
   // Of the plain shirt under an open one only the strip in the opening is seen.
   float lap=v>.44?u-.1:z<.03?u-front(v)-.045:1.;
   cut=max(cut,lap);
  }
  return cut;
 }
 if(m==5.){
  float tucked=y-1.06-max(hem,-.07);
  if(legs==2.)return max(tucked,.57+.02*x-y);
  if(legs==3.)return max(tucked,.565-y);
  return max(tucked,legs==1.?.115-y:.14-y);
 }
 if(m==8.)return hat==1.?.17-qy:hat==3.?.158+.02*qz-qy:-1.;
 if(m==0.&&qy<-.06){
  // Skin under sleeves and trousers.
  if(legs==2.&&y<.9&&y>.61)return 1.;
  float along=(u-shoulder)*${sin(tailor.size.spread).toFixed(5)}+(1.439-y)*${cos(tailor.size.spread).toFixed(5)};
  if(sleeves<.5&&y>1.05&&u>shoulder-.09&&along<.15)return 1.;
 }
 if(m==0.||m==10.){
  // The fine middle of the face takes the place of the coarse one.
  float inner=max(abs(qx)-.044,max(qz+.071,qy-.15));
  return m==0.?(qy>-.03?-.004-inner:-1.):inner;
 }
 if(m==11.){
  // The upper edge of a beard climbs from the lip to the sideburn.
  float w=abs(qx);
  float lip=1.-sqrt(qx*qx/.00066+(qy-.0455)*(qy-.0455)/.000085);
  return max(max(qy-(w<.046?.0795:.052+.62*(w-.026)),lip*.009),qz>.01?qy-.02-1.6*(qz-.01)>0.&&qz<.024?-1.:qz-.024:-1.);
 }
 if(m==1.){
  if(hair<0.)return -1.;
  float w=abs(qx);
  float cut=hat==1.?qy-.18:hat==2.?qy-.2:hat==3.?qy-.172:-1.;
  // A window for the face, negative inside, and the line of the nape.
  float face=1.;
  float nape=.03;
  // The hairline runs back over the temple before it comes down to the ear.
  float line=qz+.03+.75*max(0.,qy-.15);
  float ear=(sqrt((qz-.042)*(qz-.042)/.00068+(qy-.1)*(qy-.1)/.00115)-1.)*.026;
  if(hair==0.){face=min(max(line,qy-.215+.014*saw(qx*21.)-.12*qx),qy-temple(qz));nape=.034;}
  if(hair==1.){face=min(min(max(qz+.05-.014*saw(qy*15.),qy-.172-.022*saw(qx*13.+.2)+.12*qx),max(qy-.05-.03*saw(qz*21.+.35),qz-.014)),ear);nape=.024+.016*saw(qx*14.);}
  if(hair==2.){face=min(max(qz+.04,qy-.2-.012*saw(qx*17.)),max(qy-.09,qz-.03));nape=.05;}
  if(hair==3.){face=min(max(line,qy-.228+1.5*qx*qx),qy-temple(qz));nape=.05;}
  if(hair==4.){face=max(qz+.05-.1*(.17-qy),qy-.176+.004*saw(qx*26.));nape=-.03;}
  if(hair==5.){face=max(qz+.042-.1*(.2-qy),qy-.236+.72*abs(qx-.02));nape=-1.;}
  if(hair>5.){face=min(max(line+.012,qy-.226+1.9*qx*qx),qz<.075?qy-temple(qz)+.012:1.);nape=qz>.1?-1.:.045;}
  float gone=max(-face,nape-qy);
  return max(cut,gone);
 }
 return -1.;
}`;
const outside=Function('saw','smoothstep','abs','max','min','sqrt','fract','sin',scissors.replace(/float (\w+)\(([^)]*)\)\{/g,(_,n,a)=>'function '+n+'('+a.replace(/float /g,'')+'){').replace(/float (\w+)=/g,'let $1=')+'\nreturn outside')(null,(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)},abs,max,min,sqrt,x=>x-floor(x),sin);
const gone=(L,h,m,x,y,z)=>outside(m,x,y,z,x-h[12],y-h[13],z-h[14],L[0],L[14],L[7],L[12],L[13],L[1],L[10],L[15])>0;
const figureVS=`#version 300 es
layout(location=0) in vec3 corner;
layout(location=1) in vec4 side;
layout(location=2) in uvec4 bone;
layout(location=3) in vec4 share;
layout(location=4) in float cloth;
uniform vec4 pose[${bonesOf*3}];
uniform vec3 eye,ex,ey,ez,lx,ly,lz,shadowFrame;
uniform vec4 lens;
uniform float clipping;
out vec3 world,normal,rest,cut,lightP;
flat out float mat;
void main(){
 vec4 a=vec4(0),b=vec4(0),c=vec4(0);
 for(int i=0;i<4;i++){int k=int(bone[i])*3;a+=pose[k]*share[i];b+=pose[k+1]*share[i];c+=pose[k+2]*share[i];}
 vec4 p=vec4(corner,1.);world=vec3(dot(a,p),dot(b,p),dot(c,p));
 cut=side.xyz;normal=vec3(dot(a.xyz,side.xyz),dot(b.xyz,side.xyz),dot(c.xyz,side.xyz));
 rest=corner;mat=cloth;
 vec3 q=world+normalize(normal)*.012;
 lightP=vec3(dot(q,lx),dot(q,ly),-dot(q,lz))/60.;
 lightP.xy=(lightP.xy-shadowFrame.xy)*shadowFrame.z;
 vec3 v=world-eye;float d=dot(v,ez);
 gl_Position=vec4(vec2(dot(v,ex),dot(v,ey))*lens.xy+lens.zw*d,(1.+.002*clipping)*d-(2.+.002*clipping)*clipping,d);
}`;
const figureCast=`#version 300 es
layout(location=0) in vec3 corner;
layout(location=2) in uvec4 bone;
layout(location=3) in vec4 share;
layout(location=4) in float cloth;
out vec3 rest;flat out float mat;
uniform vec4 pose[${bonesOf*3}];
uniform vec3 lx,ly,lz,shadowFrame;
void main(){
 rest=corner;mat=cloth;
 vec4 a=vec4(0),b=vec4(0),c=vec4(0);
 for(int i=0;i<4;i++){int k=int(bone[i])*3;a+=pose[k]*share[i];b+=pose[k+1]*share[i];c+=pose[k+2]*share[i];}
 vec4 q=vec4(corner,1.);vec3 world=vec3(dot(a,q),dot(b,q),dot(c,q));
 vec3 p=vec3(dot(world,lx),dot(world,ly),-dot(world,lz))/60.;
 p.xy=(p.xy-shadowFrame.xy)*shadowFrame.z;
 gl_Position=vec4(p,1.);
}`;
const figureFS=cut=>`#version 300 es
precision highp float;
#define CUT ${cut?1:0}
in vec3 world,normal,rest,cut,lightP;
flat in float mat;
uniform highp sampler2DShadow shadowMap,walkerMap;
uniform vec3 shadowFrame,walkerFrame,lz,eye,player,head,gaze;
uniform vec3 dye[16];
uniform mat3 poise;
uniform float look[16];
uniform float walk,t,isHero;
${nightGLSL}
layout(location=0) out vec4 c;
layout(location=1) out vec4 facet;
// look: 0 upper pattern, 1 lower garment, 2 lids, 3 smile, 4 beard, 5 face,
// 6 bag, 7 shoulder, 8 ankle of the shoe, 9 glance, 10 long sleeves, 11 brows
${scissors}
float on(float d){float w=max(fwidth(d),.0004);return smoothstep(w,-w,d);}
float stroke(vec2 p,vec2 a,vec2 b,float w){vec2 v=b-a,q=p-a;return length(q-v*clamp(dot(q,v)/dot(v,v),0.,1.))-w;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){
 vec3 q=rest-head;
 if(outside(floor(mat+.5),rest.x,rest.y,rest.z,q.x,q.y,q.z,look[0],look[14],look[7],look[12],look[13],look[1],look[10],look[15])>0.)discard;
 vec3 n=normalize(normal),u=normalize(world);
 float d=distance(world,eye),within=dot(n,eye-world)<0.?1.:0.;
#if CUT
 vec3 ray=eye-player;
 float f=dot(world-player,ray)/dot(ray,ray),axis=length(world-player-ray*f);
 if(walk>.7&&length(world-player)>1.1&&f>.19&&(axis<1.04*max(.01,1.-f)+.17||d<1.14))discard;
#endif
 int m=int(mat+.5);if(m==10)m=0;
 vec3 col=dye[m],id=vec3(m&1,(m>>1)&1,(m>>2)&1);
 bool fuzz=false;
 float ink=1.,x=rest.x,y=rest.y,z=rest.z,ax=abs(x);
 float fx=abs(q.x);
 bool front=cut.z<-.05;
 if(m==0){
  bool face=q.y>-.03;
  if(face){
   ink=0.;
   vec3 rose=mix(dye[0],vec3(.86,.36,.33),.32);
   if(look[5]>1.5)col=mix(col,rose,on(length((vec2(fx,q.y)-vec2(.066,.084))/vec2(1.25,.8))-.017)*step(q.z,-.05));
   if(look[5]>.5&&look[5]<1.5&&q.z<-.06&&q.y<.115&&q.y>.066){vec2 g=floor(vec2(q.x,q.y)*92.),o=fract(vec2(q.x,q.y)*92.)-.5;if(hash(g)>.62&&fx<.072&&fx>.012)col=mix(col,dye[0]*vec3(.8,.62,.52),on((length(o)-.23)/92.));}
   if(look[4]>.5&&look[4]<1.5){float edge=q.y-.052-.62*max(0.,fx-.03);float lip=length(vec2(q.x/.03,(q.y-.05)/.014))-1.;if(q.z<.03)col=mix(col,mix(dye[0],dye[1],.34),on(edge)*(1.-on(lip*.012)));}
   if(q.z>.02&&abs(cut.x)>.35){vec2 k=vec2(q.z-.043,q.y-.106);float c0=abs(length(k/vec2(.0105,.0175))-1.)*.0105-.0012;col=mix(col,dye[0]*vec3(.72,.52,.47),on(max(c0,-k.x*.8-k.y*.35-.003)));}
   if(q.z<-.03&&front){
    float side=sign(q.x)*look[9];vec2 e=vec2(fx-.0485+side*.0,q.y-.122);
    float open=look[2];
    vec2 iris=e-vec2(sign(q.x)*look[9]*.006,0.);
    // A dark almond under a heavy upper lid, one spark of light.
    float shape=max(length(vec2(iris.x/.0126,iris.y/(.0164*open+.0008)))-1.,(e.y-.0108*open-.26*e.x)/.02);
    vec3 pupil=mix(dye[9],vec3(.05,.045,.06),on(length((iris-vec2(0.,.0005))/vec2(1.,1.15))-.0078));
    col=mix(col,pupil,on(shape*.0135));
    col=mix(col,vec3(.98),on(length(iris-vec2(-sign(q.x)*.0042,.0052*open))-.0027)*step(.5,open));
    vec3 line=mix(dye[1]*.6,vec3(.13,.09,.1),.6);
    float lid=.0118*open+.0028+.24*e.x-12.*(e.x-.001)*(e.x-.001);
    col=mix(col,line,on(max(abs(e.y-lid)-.0021-.05*max(0.,e.x),abs(e.x-.002)-.0195)));
    vec2 b=e-vec2(.002,.0385+look[11]);
    col=mix(col,mix(dye[1]*.8,vec3(.12,.1,.1),.25),on(max(abs(b.y+7.*b.x*b.x-.12*b.x)-.0036+.07*max(0.,b.x),abs(b.x)-.023)));
    vec3 soft=dye[0]*vec3(.7,.5,.45);
    col=mix(col,soft,on(stroke(q.xy,vec2(.0075,.0765),vec2(-.0035,.0745),.0011)));
    float smile=.0468+look[3]*(q.x*q.x*13.-.0012);
    vec3 lips=dye[0]*vec3(.84,.53,.5);float x2=q.x*q.x;
    // A bow above, a fuller curve below, a spark and a shadow under it.
    float above=q.y-smile-.0132*(1.-x2/.00054)*(1.-.26*exp(-x2/.000012)),below=smile-.0142*(1.-x2/.00043)-q.y;
    // Under a full beard everything around the lips belongs to the beard.
    if(look[4]>2.5&&q.y<.073&&fx<.038){col=dye[1];fuzz=min(max(above,smile-q.y),max(below,q.y-smile))>0.;if(fuzz){id=vec3(1,1,0);ink=1.;}}
    col=mix(col,lips*.93,.92*on(max(above,smile-q.y)));col=mix(col,lips*1.06,.8*on(max(below,q.y-smile)));
    col=mix(col,mix(lips,vec3(1.,.9,.86),.38),on(length((q.xy-vec2(-.0035,smile-.0062))/vec2(1.,.34))-.0062));
    col=mix(col,soft,.75*on(stroke(q.xy,vec2(-.0065,smile-.0182),vec2(.0065,smile-.0182),.0011)));
    col=mix(col,vec3(.36,.12,.13),on(max(abs(q.y-smile)-.0021+.034*max(0.,fx-.013),fx-.0245)));
   }
  }else if(look[1]>1.5&&y<look[8]+.13)col=mix(col,dye[13],on(y-look[8]-.105));
 }
 bool upper=(m==2||m==3||m==4)&&q.y<.1;
 if(upper){
  // Along the sleeve from the shoulder, or up the body.
  vec2 arm=vec2(${sin(tailor.size.spread).toFixed(5)},-${cos(tailor.size.spread).toFixed(5)}),r=vec2(ax,y)-vec2(look[7],1.439);
  float along=dot(r,arm);bool sleeve=ax>look[7]-.012+.2*max(0.,1.4-y)&&(y>1.355||ax>look[15])&&along>-.03;
  float s=sleeve?along:y,cuff=look[10]>.5?.5:.2;
  if(m==2){
   if(look[0]>.5&&look[0]<1.5)col=mix(col,dye[3],on(abs(fract(s*17.)-.5)/17.-.0125));
   if(look[0]>1.5&&look[0]<2.5&&front&&!sleeve){
    // The sunflower of the fields around the town.
    vec2 g=vec2(x,y-1.235);float a=atan(g.y,g.x),l=length(g);
    float petal=l-.046-.012*abs(cos(a*6.));
    col=mix(col,dye[3],on(petal));col=mix(col,dye[3]*vec3(.8,.62,.4),on(abs(petal+.012)-.0016)*on(petal));
    col=mix(col,vec3(.29,.18,.13),on(l-.0225));
   }
   if(look[0]>2.5&&look[0]<3.5||look[0]>5.5){
    // Placket, chest pocket and the turned-up cuff of a shirt.
    if(look[0]>5.5){float w=.036;vec2 g=abs(fract(vec2(atan(x,-z+.02)*.13,s)/w)-.5);vec3 k=dye[3];col=mix(col,mix(col,k,.62),on((.5-g.x-.17)*w));col=mix(col,mix(col,k,.62),on((.5-g.y-.17)*w));}
    if(front&&!sleeve){float p=max(abs(x-.098)-.03,abs(y-1.305)-.036);col=mix(col,col*.72,on(abs(p)-.0016));}
    col=mix(col,col*1.13,on(cuff-.036-along)*float(sleeve));
    col=mix(col,col*.72,on(abs(along-cuff+.036)-.0014)*float(sleeve));
   }
   if(look[0]>3.5&&look[0]<4.5){
    if(front&&!sleeve){float p=max(ax-.05-.3*max(0.,1.1-y)-.35*(1.13-y)*step(1.0,y),abs(y-1.06)-.07);col=mix(col,col*.74,on(abs(p)-.002));
     col=mix(col,dye[3],on(max(abs(ax-.03+.06*(1.4-y))-.0042,abs(y-1.355)-.065)));}
    col=mix(col,col*.84,on(.035-abs(along-.5)));
   }
   if(look[0]>4.5&&look[0]<5.5){
    // Cross-stitch: diamonds and small crosses on a grid of threads.
    float band=9.,v=0.;vec2 g;
    if(front&&!sleeve&&y>1.08){band=ax-.047;g=vec2(x,y);}
    else if(sleeve){float a=(z)*1.;band=min(abs(along-.045)-.03,abs(along-.47)-.03);g=vec2(a,along-.045);}
    vec2 h=floor(g/.0052),w=abs(mod(h,vec2(12.))-6.);v=w.x+w.y;
    bool red=v==6.||v==2.||v==0.,black=v==4.&&mod(h.x+h.y,2.)==0.||v>10.5;
    if(band<0.&&(red||black))col=red?vec3(.76,.16,.17):vec3(.15,.13,.16);
    col=mix(col,vec3(.76,.16,.17),on(abs(band)-.0022));
   }
   if(look[0]<2.5)col=mix(col,col*.86,on(abs(along-.186)-.0014)*float(sleeve));
  }
  if(m==4&&front)col=mix(col,col*.86,0.);
  // A strap is painted on whatever is worn under it.
  if(look[6]<.5){float k=dot(vec3(x+.092,y-1.5,0.),vec3(.8,.6,0.));if(!sleeve){float w=abs(k)-.0195;col=mix(col,dye[14],on(w));if(w<0.)id=vec3(1,0,1);if(front)col=mix(col,vec3(.93,.72,.36),on(max(abs(k)-.026,abs(dot(vec2(x+.092,y-1.5),vec2(.6,-.8))-.17)-.02))*(1.-on(max(abs(k)-.016,abs(dot(vec2(x+.092,y-1.5),vec2(.6,-.8))-.17)-.011))));}}
  else if(look[6]<1.5){float w=abs(ax-.088-.05*max(0.,1.4-y))-.0185;if(y>1.17||z>0.){col=mix(col,dye[14],on(w)*(z<.07?1.:0.));if(w<0.&&z<.07)id=vec3(1,0,1);}}
 }
 if(m==5){
  if(look[1]<1.5){float leg=ax-.098;
   col=mix(col,col*.78,on(max(abs(leg-.082-.2*max(0.,y-.55)*0.)-.0014,0.))*0.);
   if(front){col=mix(col,col*.74,on(max(ax-.0016,abs(y-.955)-.055)));float p=length(vec2(ax-.165,y-1.03)/vec2(1.,1.25))-.075;col=mix(col,col*.74,on(max(abs(p)-.0015,y-1.03)));}
   else if(z>.03){float p=max(abs(ax-.074)-.04,abs(y-.9)-.045);col=mix(col,col*.74,on(abs(p)-.0016));}
   if(look[1]<.5){float k=y-.2;col=mix(col,mix(col,vec3(.72,.82,.88),.42),on(k));col=mix(col,col*.72,on(abs(k)-.0014));}
  }else if(look[1]<2.5){col=mix(col,col*.78,on(abs(y-.59)-.0015));if(front)col=mix(col,col*.74,on(max(ax-.0016,abs(y-.955)-.055)));}
  else {col=mix(col,dye[3],on(abs(y-.59)-.007));}
 }
 if(m==6){
  float sole=y-.0365;col=mix(col,dye[12],on(sole));if(sole<0.)id=vec3(0,1,1);
  if(cut.z<.2&&z<-.03&&z>-.12&&y>.075){float k=abs(fract((z+.004)*42.)-.5)/42.;col=mix(col,dye[12],on(max(k-.0036,abs(abs(x)-.1-.0)-.021)));}
  col=mix(col,dye[15],on(max(abs(y-.082)-.011,abs(z-.02)-.026))*step(.5,abs(cut.x)));
 }
 if(m==7&&look[6]<.5){
  // The satchel: a flap with two straps and a small flag.
  vec3 k=rest-dye[10];vec2 g=vec2(dot(k,vec3(.983,-.139,-.12)),dot(k,vec3(.139,.99,.0)));
  if(cut.z>.35){
   col=mix(col,col*.72,on(abs(g.y+.052)-.0022));
   float strap=max(abs(abs(g.x)-.105)-.013,abs(g.y+.05)-.036);col=mix(col,vec3(.29,.21,.2),on(strap));col=mix(col,vec3(.95,.76,.36),on(max(abs(abs(g.x)-.105)-.017,abs(g.y+.052)-.012)));
   float flag=max(abs(g.x)-.047,abs(g.y-.002)-.029);col=mix(col,mix(vec3(1.,.8,.2),vec3(.16,.47,.76),step(.002,g.y)),on(flag));
  }
 }
 if(m==7&&look[6]>.5&&look[6]<1.5&&cut.z>.3){vec2 g=vec2(x,y-1.15);col=mix(col,col*.72,on(abs(max(abs(g.x)-.085,abs(g.y)-.058))-.002));col=mix(col,vec3(.95,.76,.36),on(max(abs(g.x)-.008,abs(g.y-.045)-.014)));}
 // The lining shows through a neckline or a sleeve.
 if(within>.5&&m!=0){col*=m==5&&look[1]>2.5?.84:.62;n=-n;}
 // Light in two flat tones. A face is lit as a whole, not nose by nose.
 // The light on a face follows a plain ball, not every bump of a nose or a lip.
 vec3 facing=n;
 if(m==0&&!fuzz&&q.y>-.03&&ax<.108)facing=normalize(n*.3+poise*normalize(q-vec3(0.,.125,.03))+gaze*.42+u*.2);
 else if(m==0&&q.y>-.03||m==1)facing=normalize(n+gaze*.55+u*.25);
 float nl=dot(facing,lz);
 vec3 uv=lightP*.5+.5;
 // Hair lies too close to the face to throw a shadow on it. A chin, a brim
 // or an arm stands far enough away.
 float shade=texture(shadowMap,vec3(uv.xy,uv.z-.0013));
 if(walk>.55&&length(world-player)<5.){
  vec2 k=(lightP.xy/shadowFrame.z+shadowFrame.xy-walkerFrame.xy)*walkerFrame.z;
  if(max(abs(k.x),abs(k.y))<.998){
   vec2 e=.8/vec2(textureSize(walkerMap,0));vec3 at=vec3(k*.5+.5,uv.z-(m==0&&q.y>-.004?.00125:.00042));
   shade=min(shade,.25*(texture(walkerMap,at+vec3(e.x,.4*e.y,0))+texture(walkerMap,at+vec3(-.4*e.x,e.y,0))+texture(walkerMap,at+vec3(-e.x,-.4*e.y,0))+texture(walkerMap,at+vec3(.4*e.x,-e.y,0))));
  }
 }
 shade=mix(shade,.5,still);
 // One clean border between light and shade, a pixel or two wide.
 float w=clamp(fwidth(nl),.004,.05);
 float sun=smoothstep(.02-w,.02+w,nl)*smoothstep(.36,.64,shade);
 float ambient=clamp(.62+.38*dot(n,u),.1,1.);
 vec3 lit=col*vec3(1.027,1.024,.976)+vec3(.013,.018,.013);
 vec3 dim=col*vec3(.70,.72,.775)+vec3(.03,.035,.043)*ambient;
 if(m==0&&!fuzz)dim=col*vec3(.78,.70,.72)+vec3(.02,.02,.03);
 vec3 v=mix(dim,lit,sun);
 float sat=smoothstep(.26,.64,max(col.r,max(col.b,col.g))-min(col.r,min(col.b,col.g)));
 v=mix(v,vec3(dot(v,vec3(.2126,.7152,.0722))),.12-.08*sat);
 v=mix(v*mix(shadeTint,sunTint,sun),haze,.39*walk*smoothstep(16.,48.,d));
 if(night>.0){
  // Faces and clothes take the lamp as one soft wash; the hero never gets lost.
  vec3 beam=lampLight(world,u,u);
  vec3 g=byNight(col,beam*mix(.72,1.,sun),sun,dot(n,u))+col*(.09+.11*isHero);
  v=mix(v,mix(g,vec3(.055,.10,.19),.42*walk*smoothstep(16.,48.,d)),night);
 }
 c=vec4(v,(228.+27.*.94)/255.);
 facet=vec4(id,ink);
}`;
const figureHole=`#version 300 es
precision highp float;
in vec3 rest;flat in float mat;
uniform vec3 head;uniform float look[16];
${scissors}
void main(){
 vec3 q=rest-head;
 if(outside(floor(mat+.5),rest.x,rest.y,rest.z,q.x,q.y,q.z,look[0],look[14],look[7],look[12],look[13],look[1],look[10],look[15])>0.)discard;
}`;
let figureKit=null;
function figurePrograms(){return figureKit||(figureKit={plain:program(figureVS,figureFS(false)),cut:program(figureVS,figureFS(true)),cast:program(figureCast,figureHole)})}
function shares(w,i){const b=[0,1,2,3].map(k=>Math.round(w[i+k]*255));b[0]=255-b[1]-b[2]-b[3];return b}
// The same points joined into fewer and larger triangles. Points of one colour
// inside a small cube become one; the outline stays, the count falls four times.
function thinned({p,m,i},cube=.05,plain=false){
 const lead=new Map(),as=new Uint32Array(m.length),out=[];
 for(let v=0;v<m.length;v++){
  // Glasses and the middle of the face keep their shape from afar.
  const c=plain?cube:m[v]===9?.019:m[v]===10||m[v]===0&&p[v*3+1]>1.55?.024:cube,k=(((floor(p[v*3]/c)+128)*512+floor(p[v*3+1]/c)+128)*512+floor(p[v*3+2]/c)+128)*16+m[v],a=lead.get(k);
  if(a===undefined){lead.set(k,v);as[v]=v}else as[v]=a
 }
 for(let t=0;t<i.length;t+=3){const a=as[i[t]],b=as[i[t+1]],c=as[i[t+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
 return out
}
function uploadFigure(b){
 const {p,n,m,b:bones,w,i}=b.figure,count=p.length/3,data=new ArrayBuffer(count*28),F=new Float32Array(data),I8=new Int8Array(data),U8=new Uint8Array(data);
 for(let v=0;v<count;v++){
  for(let k=0;k<3;k++){F[v*7+k]=p[v*3+k];I8[v*28+12+k]=Math.round(n[v*3+k]*127)}
  // The shares must add up exactly: the town is forty metres from its origin,
  // so one lost step in 255 would sink a point by a hand's breadth.
  U8.set(bones.slice(v*4,v*4+4),v*28+16);U8.set(shares(w,v*4),v*28+20);
  U8[v*28+24]=m[v]
 }
 if(!b.vao){b.vao=gl.createVertexArray();b.store=[gl.createBuffer(),gl.createBuffer()]}
 gl.bindVertexArray(b.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,b.store[0]);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.store[1]);
 // A third version for shadows and for the far end of the street.
 const light=b.owner?thinned(b.figure):[],mere=b.owner?thinned(b.figure,.062,true):[],all=i.length+light.length+mere.length,both=count>65535?new Uint32Array(all):new Uint16Array(all);both.set(i);both.set(light,i.length);both.set(mere,i.length+light.length);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,both,gl.STATIC_DRAW);b.type=count>65535?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;b.n=i.length;b.light=light.length;b.mere=mere.length;
 for(const k of [0,1,2,3,4])gl.enableVertexAttribArray(k);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,28,12);
 gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,28,16);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,28,20);
 gl.vertexAttribPointer(4,1,gl.UNSIGNED_BYTE,false,28,24);gl.bindVertexArray(null);b.stale=false;
 // Neighbours never change clothes: the pattern can go once the card has it.
 if(b.owner)for(const k of ['p','n','m','b','w','i'])b.figure[k]=null
}
// Three rows of a matrix for every bone, from the pattern to the street.
function bonesInto(b){
 const {figure}=b,j=b.joints(),out=b.bones||(b.bones=new Float32Array(bonesOf*12));
 for(let k=0;k<bonesOf;k++){
  const m=combined(j[tailor.names[k]],figure.back[k]);
  for(let r=0;r<3;r++){out[k*12+r*4]=m[r];out[k*12+r*4+1]=m[4+r];out[k*12+r*4+2]=m[8+r];out[k*12+r*4+3]=m[12+r]}
 }
 return out
}
function drawFigure(b,p,plain=true){
 if(b.stale||!b.vao)uploadFigure(b);
 gl.uniform4fv(p['pose[0]'],b.moved===time?b.bones:(b.moved=time,bonesInto(b)));
 const h=b.figure.joints.head;gl.uniform3f(p.head,h[12],h[13],h[14]);gl.uniform1fv(p['look[0]'],b.figure.look);
 if(plain){
  const g=b.joints().head,f=unit([g[8],g[9],g[10]]);gl.uniform3f(p.gaze,-f[0],-f[1],-f[2]);
  gl.uniformMatrix3fv(p.poise,false,[...unit(g.slice(0,3)),...unit(g.slice(4,7)),...f]);
  gl.uniform3fv(p['dye[0]'],b.figure.dye);gl.uniform1f(p.isHero,+!b.owner)
 }
 // Light from nine steps away; the shadow map can take it even closer.
 const away=b.light?b.owner.away||0:0,step=away>(plain?quality.near*1.7:4)?2:away>quality.near?1:0;
 gl.bindVertexArray(b.vao);gl.drawElements(gl.TRIANGLES,[b.n,b.light,b.mere][step],b.type,[0,b.n,b.n+b.light][step]*(b.type===gl.UNSIGNED_INT?4:2))
}

// A person among the moving things. The canvas renderer has no shaders, so
// there the skin is bent here and the colours are taken once for each facet.
const softened=()=>typeof soft!=='undefined'&&!!soft;
function person(figure,joints,owner=null){
 return {figure,joints,owner,mid:[0,1,0],lo:[-.6,-.1,-.6],hi:[.6,2.1,.6],extent:[.6,1.1,.6],radius:1.3,horizon:9,moved:-1,stale:true,pose:()=>joints().waist?rootOf(joints().waist):I}
}
function rootOf(m){return m}
function bent(b){
 const {p,b:bones,w}=b.figure,B=bonesInto(b),n=p.length/3,out=b.points&&b.points.length===p.length?b.points:(b.points=new Float32Array(p.length));
 for(let v=0;v<n;v++){
  const x=p[v*3],y=p[v*3+1],z=p[v*3+2];let X=0,Y=0,Q=0;
  for(let k=0;k<4;k++){
   const s=w[v*4+k];if(!s)continue;const o=bones[v*4+k]*12;
   X+=s*(B[o]*x+B[o+1]*y+B[o+2]*z+B[o+3]);Y+=s*(B[o+4]*x+B[o+5]*y+B[o+6]*z+B[o+7]);Q+=s*(B[o+8]*x+B[o+9]*y+B[o+10]*z+B[o+11])
  }
  out[v*3]=X;out[v*3+1]=Y;out[v*3+2]=Q
 }
 return out
}
function facetTone(figure,m,x,y,z){
 if(m===10)m=0;const D=figure.dye,L=figure.look,c=k=>[D[k*3],D[k*3+1],D[k*3+2]],h=figure.joints.head,qx=x-h[12],qy=y-h[13],qz=z-h[14];
 if(m===0&&qz<-.07&&abs(abs(qx)-.05)<.016&&abs(qy-.122)<.016)return [.12,.1,.11];
 if(m===0&&qz<-.07&&abs(abs(qx)-.05)<.025&&abs(qy-.163)<.007)return c(1);
 if(m===2&&L[0]===1&&(y*17)%1<.45)return c(3);
 if(m===2&&L[0]===5&&z<0&&abs(x)<.045&&y>1.08)return (floor(y*60)+floor(x*60))%2?[.76,.16,.17]:c(2);
 if([2,3,4].includes(m)&&qy<.1&&L[6]===0&&abs((x+.092)*.8+(y-1.5)*.6)<.022&&abs(x)<L[7])return c(14);
 if(m===6&&y<.036)return c(12);
 if(m===5&&L[1]===0&&y<.2)return c(5).map(v=>v*.6+.32);
 return c(m)
}
function softPerson(b){
 const f=b.figure,q=bent(b);
 if(!b.data||b.stale){
  const list=[];for(let t=0;t<f.i.length;t+=3){const [i,j,k]=[f.i[t],f.i[t+1],f.i[t+2]],c=[0,1,2].map(e=>(f.p[i*3+e]+f.p[j*3+e]+f.p[k*3+e])/3);if(!gone(f.look,f.joints.head,f.m[i],...c))list.push(i,j,k)}
  b.shown=list;const n=list.length;
  b.data=new Float32Array(n*6);b.steps=null;b.stale=false;
  for(let t=0;t<n;t+=3){
   const [i,j,k]=[list[t],list[t+1],list[t+2]],m=f.m[i],c=facetTone(f,m,...[0,1,2].map(e=>(f.p[i*3+e]+f.p[j*3+e]+f.p[k*3+e])/3));
   for(let v=0;v<3;v++)for(let e=0;e<3;e++)b.data[(t+v)*6+3+e]=c[e]
  }
 }
 for(let t=0,n=b.shown.length;t<n;t++){const v=b.shown[t]*3;b.data[t*6]=q[v];b.data[t*6+1]=q[v+1];b.data[t*6+2]=q[v+2]}
}
