// From a cut to the bytes for the graphics card. Nothing here touches the
// screen: together with geometry.js and figure.js it also runs in a worker.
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
function packed(figure,neighbour){
 const {p,n,m,b:bones,w,i}=figure,count=p.length/3,data=new ArrayBuffer(count*28),F=new Float32Array(data),I8=new Int8Array(data),U8=new Uint8Array(data);
 for(let v=0;v<count;v++){
  for(let k=0;k<3;k++){F[v*7+k]=p[v*3+k];I8[v*28+12+k]=Math.round(n[v*3+k]*127)}
  // The shares must add up exactly: the town is forty metres from its origin,
  // so one lost step in 255 would sink a point by a hand's breadth.
  U8.set(bones.slice(v*4,v*4+4),v*28+16);U8.set(shares(w,v*4),v*28+20);
  U8[v*28+24]=m[v]
 }
 // A second and a third version for shadows and for the far end of the street.
 const light=neighbour?thinned(figure):[],mere=neighbour?thinned(figure,.062,true):[],all=i.length+light.length+mere.length,wide=count>65535,index=wide?new Uint32Array(all):new Uint16Array(all);
 index.set(i);index.set(light,i.length);index.set(mere,i.length+light.length);
 return {data,index,wide,n:i.length,light:light.length,mere:mere.length}
}
// The other side of the workshop in residents.js.
function sewingRoom(port){
 port.onmessage=({data:{id,spec,grain}})=>{
  const {p,n,m,b,w,i,...rest}=tailored(spec,grain),q=packed({p,n,m,b,w,i},true);
  port.postMessage({id,figure:{...rest,packed:q}},[q.data,q.index.buffer])
 }
}
