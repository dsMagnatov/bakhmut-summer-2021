// Run from the project directory with Node.js, after build.py. Independent of
// tests.cjs, so both can run at the same time.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const el=()=>({style:{},classList:{toggle(){},remove(){},add(){}},addEventListener(){},getContext:()=>null,getBoundingClientRect:()=>({})}),known={};
const town=script.slice(0,script.indexOf('const gl=board'))+'let W=1280,H=800,cam;const quality={detail:27,shadeDetail:12,lod:1};'+script.slice(script.indexOf('const milk='),script.indexOf('// The town is built on the device.'));
vm.runInNewContext(town+`
city();
{
 // Nothing hangs in the air: fill the town with cells of a quarter unit, join
 // the ones that touch, and every group has to reach down to the ground.
 const v=.24,ids=new Map(),up=[],low=[],spot=[],find=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)up[a]=b};
 const cell=(x,y,z)=>{const k=((floor(x/v)+300)*700+floor(y/v)+300)*700+floor(z/v)+300;let i=ids.get(k);if(i===undefined){i=up.length;ids.set(k,i);up.push(i);low.push(Infinity);spot.push(null)}return i};
 for(const {data:a} of staticBatches)for(let i=0;i<a.length;i+=18){
  const ax=a[i],ay=a[i+1],az=a[i+2],bx=a[i+6]-ax,by=a[i+7]-ay,bz=a[i+8]-az,cx=a[i+12]-ax,cy=a[i+13]-ay,cz=a[i+14]-az;
  const n=Math.ceil(max(Math.hypot(bx,by,bz),Math.hypot(cx,cy,cz),Math.hypot(bx-cx,by-cy,bz-cz))/(v*.85))+1;let first=-1;
  for(let p=0;p<=n;p++)for(let q=0;q<=n-p;q++){
   const x=ax+(bx*p+cx*q)/n,y=ay+(by*p+cy*q)/n,z=az+(bz*p+cz*q)/n,c=cell(x,y,z),h=Math.hypot(x,y,z)-R;
   if(h<low[c]){low[c]=h;spot[c]=[x,y,z]}if(first<0)first=c;else join(first,c)
  }
 }
 const near=[];for(let a=0;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)if(a*9+b*3+c>0)near.push((a*700+b)*700+c);
 for(const [k,i] of ids)for(const d of near){const j=ids.get(k+d);if(j!==undefined)join(i,j)}
 const groups=new Map();for(let i=0;i<up.length;i++){const r=find(i),g=groups.get(r);if(!g||low[i]<g.h)groups.set(r,{h:low[i],p:spot[i]})}
 const loose=[...groups.values()].filter(g=>g.h>.6).map(({h,p})=>[R*atan2(p[0],p[1]),R*Math.asin(p[2]/len(p)),h].map(q=>q.toFixed(1)).join());
 assert.equal(loose.length,0,'Hanging in the air at '+loose.join(' | '));
 console.log('PASS: nothing hangs in the air in',up.length,'cells')
}
`,{assert,console,document:{querySelector:s=>known[s]||(known[s]=el()),body:el()},window:{addEventListener(){}},innerWidth:1280,innerHeight:800,matchMedia:()=>({matches:false})});
