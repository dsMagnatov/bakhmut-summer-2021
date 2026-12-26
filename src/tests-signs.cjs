// Every inscription of the town has its background right behind all its letters.
// Rays go through the outlines of the letters: what they meet behind the middle
// they have to meet behind the edges too. Run from the root of the project.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const el=()=>({style:{},classList:{toggle(){},remove(){},add(){}},addEventListener(){},getContext:()=>null,getBoundingClientRect:()=>({})}),st={};
const src=script.slice(0,script.indexOf('const gl=board'))+'let W=1280,H=800,cam;const quality={detail:27,shadeDetail:12,lod:1};'+script.slice(script.indexOf('const milk='),script.indexOf('// The town is built on the device.'));
vm.runInNewContext(src+`
const texts=[];let part={tris:[]},self=0,three=[];const parts=[part];
{
 const vertex0=vertex,write0=write,picture0=picture,finish0=finish;
 vertex=(p,c)=>{three.push(transform(base,p),c);if(three.length===6){part.tris.push({a:three[0],b:three[2],c:three[4],k:three[1],own:self});three=[]}return vertex0(p,c)};
 const watch=(str,flat,fn)=>{const was=self,b=base,from=part.tris.length,t={str,flat,part,x:unit(b.slice(0,3)),y:unit(b.slice(4,7)),z:unit(b.slice(8,11))};texts.push(t);self=texts.length;const r=fn();t.ink=part.tris.slice(from).filter(q=>q.own===self);self=was;return r};
 write=(str,...r)=>watch(str,true,()=>write0(str,...r));
 picture=(...r)=>{const a=picture0(...r),text=a.text;a.text=(c,f,str,...q)=>watch(str,false,()=>text(c,f,str,...q));return a};
 finish=(pose,...r)=>{const b=finish0(pose,...r);part.moves=!!pose;part={tris:[]};parts.push(part);return b}
}
city();walker.build();figure();visitors();
const cell=1.5,box3=(p,q)=>[0,1,2].map(i=>floor(q(p.a[i],p.b[i],p.c[i])/cell));
const net=list=>{const m=new Map();for(const t of list){const n=cross(sub(t.b,t.a),sub(t.c,t.a)),l=len(n);if(l<1e-9)continue;t.n=mul(n,1/l);const u=box3(t,min),v=box3(t,max);if((v[0]-u[0]+1)*(v[1]-u[1]+1)*(v[2]-u[2]+1)>600)continue;for(let x=u[0];x<=v[0];x++)for(let y=u[1];y<=v[1];y++)for(let z=u[2];z<=v[2];z++){const k=x+','+y+','+z;m.has(k)?m.get(k).push(t):m.set(k,[t])}}return m};
const town=net(parts.filter(p=>!p.moves).flatMap(p=>p.tris)),nets=new Map(),netOf=p=>p.moves?nets.get(p)||nets.set(p,net(p.tris)).get(p):town;
const behind=(m,p,d,far,own)=>{
 let best=far,hit=null;const seen=new Set();
 for(let s=0;s<=far+cell;s+=cell/2){const list=m.get(add(p,mul(d,min(s,far))).map(v=>floor(v/cell)).join());if(!list||seen.has(list))continue;seen.add(list);
  for(const t of list){if(t.own===own)continue;const f=dot(t.n,d);if(f>-1e-4)continue;const q=dot(sub(t.a,p),t.n)/f;if(q<0||q>=best)continue;const h=add(p,mul(d,q)),i=(u,v)=>dot(cross(sub(v,u),sub(h,u)),t.n)>=-1e-7;if(i(t.a,t.b)&&i(t.b,t.c)&&i(t.c,t.a)){best=q;hit=t}}}
 return hit&&{q:best,k:hit.k}
};
const bad=[];let read=0;
for(const [id,t] of texts.entries()){
 // Letters painted on a mural are a part of the picture.
 if(!t.ink.length||t.ink[0].k[0]>=3.5&&t.ink[0].k[0]<6)continue;
 const pts=t.ink.flatMap(q=>[q.a,q.b,q.c]),X=pts.map(p=>dot(p,t.x)),Y=pts.map(p=>dot(p,t.y)),x0=min(...X),x1=max(...X),y0=min(...Y),y1=max(...Y),h=y1-y0,every=Math.ceil(pts.length/140);
 const hits=pts.filter((p,i)=>i%every===0||X[i]<x0+.02*h||X[i]>x1-.02*h||Y[i]<y0+.03*h||Y[i]>y1-.03*h).slice(0,900).map(p=>behind(netOf(t.part),add(p,mul(t.z,.003)),mul(t.z,-1),.8,id+1));
 const none=hits.filter(q=>!q).length/hits.length;if(none>.5)continue;read++;
 const name=q=>q.k.map(v=>v.toFixed(2)).join(),votes=new Map();for(const q of hits)if(q)votes.set(name(q),(votes.get(name(q))||0)+1);
 const main=[...votes].sort((a,b)=>b[1]-a[1])[0][0],same=hits.filter(q=>q&&name(q)===main),depth=same.map(q=>q.q).sort((a,b)=>a-b)[same.length>>1];
 // On a poster the ground may change its colour, but never end.
 const off=hits.filter(q=>!q||abs(q.q-depth)>.14||t.flat&&name(q)!==main).length/hits.length;
 if(off>.03)bad.push(t.str+' '+(off*100).toFixed(0)+'%')
}
report(read,[...new Set(bad)]);
`,{console,report(read,bad){
 // The tank of kvass is round and has hoops, the name of the cinema stands on the roof edge.
 const fine=/^(КВАС|КІНОТЕАТР|ПЕРЕМОГА|о) /;assert.ok(read>200,'Too few inscriptions '+read);assert.deepEqual(bad.filter(t=>!fine.test(t)),[],'Lettering leaves its board');
 console.log('PASS:',read,'inscriptions stay on their boards')
},sessionStorage:{getItem(){return 1},setItem(){}},document:{querySelector:s=>st[s]||(st[s]=el()),body:el()},window:{addEventListener(){}},innerWidth:1280,innerHeight:800,matchMedia:()=>({matches:false})});

// The three modules that sew clothes in a worker need nothing from the others.
{
 const module=name=>script.split('//@'+name+'\n')[1].split('\n//@')[0],port={postMessage(m,moved){port.sent=m;port.moved=moved}};
 vm.runInNewContext(['geometry','figure','sewing'].map(module).join('\n')+'\nsewingRoom(port);port.onmessage({data:{id:7,spec:{...plainHero,style:2,hat:4},grain:2.5}})',{port});
 const {id,figure:{packed:q,joints,dye,p}}=port.sent;assert.equal(id,7);assert.equal(p,undefined);assert.equal(port.moved.length,2);
 assert.ok(joints.head&&dye.length===48&&q.n>9000&&q.light>0&&q.mere>0&&q.mere<q.light&&q.index.length===q.n+q.light+q.mere&&q.data.byteLength%28===0);
 assert.ok(q.index.every(i=>i<q.data.byteLength/28));
 const weak=/Intel(?!.*Arc)|UHD|Iris|HD Graphics|SwiftShader|llvmpipe|Basic Render/i;assert.ok(script.includes(String(weak)));
 for(const n of ['ANGLE (Intel Inc., Intel(R) Iris(TM) Plus Graphics 645, OpenGL 4.1)','ANGLE (Intel, ANGLE Metal Renderer: Intel(R) UHD Graphics 617)'])assert.ok(weak.test(n));
 for(const n of ['Apple M1','ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)','ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics)','AMD Radeon Pro 5500M'])assert.ok(!weak.test(n),n);
 console.log('PASS: clothes are sewn in a worker,',q.n/3|0,'triangles; graphics cards told apart')
}
