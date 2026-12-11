import {capacity,read} from './codec.mjs';
export const HEADER=64, LIMIT=64*1024*1024+8192, MAX_PARTS=32;
const magic=new TextEncoder().encode('PXS3');
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const digest=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b));
export async function split(packet,capacities){
 if(!packet.length||packet.length>LIMIT||!capacities.length||capacities.length>MAX_PARTS)throw Error('Invalid transfer size');
 const usable=capacities.map(n=>Math.max(0,n-HEADER));
 if(usable.reduce((a,b)=>a+b,0)<packet.length)throw Error('Insufficient combined image capacity');
 const chunks=[];let p=0;
 for(let i=0;i<usable.length&&p<packet.length;i++){const n=Math.min(usable[i],packet.length-p);if(n){chunks.push({cover:i,data:packet.slice(p,p+n)});p+=n}}
 const id=crypto.getRandomValues(new Uint8Array(16)),hash=await digest(packet);
 return chunks.map(({cover,data},i)=>{const bytes=new Uint8Array(HEADER+data.length),v=new DataView(bytes.buffer);bytes.set(magic);bytes.set(id,4);v.setUint16(20,i);v.setUint16(22,chunks.length);v.setUint32(24,packet.length);v.setUint32(28,data.length);bytes.set(hash,32);bytes.set(data,HEADER);return {cover,bytes}})
}
export function readPart(rgba){
 const first=read(rgba,4);if(!eq(first,magic))return null;
 const h=read(rgba,HEADER),v=new DataView(h.buffer),index=v.getUint16(20),count=v.getUint16(22),total=v.getUint32(24),n=v.getUint32(28);
 if(!count||count>MAX_PARTS||index>=count||!total||total>LIMIT||!n||n>total||n>capacity(rgba)-HEADER)throw Error('Invalid image part');
 return {id:h.slice(4,20),index,count,total,hash:h.slice(32,64),data:read(rgba,HEADER+n).slice(HEADER)}
}
export async function assemble(parts){
 if(!parts.length||parts.length>MAX_PARTS*2)throw Error('Invalid image selection');
 const base=parts[0],map=new Map();let length=0;
 for(const p of parts){if(!p||!eq(p.id,base.id)||!eq(p.hash,base.hash)||p.count!==base.count||p.total!==base.total)throw Error('Images belong to different sets');const old=map.get(p.index);if(old){if(!eq(old,p.data))throw Error('Conflicting duplicate part');continue}map.set(p.index,p.data);length+=p.data.length;if(length>base.total)throw Error('Invalid combined length')}
 const missing=Array.from({length:base.count},(_,i)=>i).filter(i=>!map.has(i));if(missing.length)throw Error('Missing image parts: '+missing.map(i=>i+1).join(', '));
 if(length!==base.total)throw Error('Invalid combined length');const out=new Uint8Array(length);let pos=0;for(let i=0;i<base.count;i++){out.set(map.get(i),pos);pos+=map.get(i).length}if(!eq(await digest(out),base.hash))throw Error('Image set corrupted');return out
}
