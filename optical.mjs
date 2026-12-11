export const CHUNK=240, MAX_BYTES=256*1024, MAX_FRAMES=Math.ceil(MAX_BYTES/CHUNK);
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const hash=async b=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',b)));
const b64=b=>btoa(String.fromCharCode(...b));
export async function frames(packet){if(!packet.length||packet.length>MAX_BYTES)throw Error('Optical packet exceeds 256 KiB');const id=hex(crypto.getRandomValues(new Uint8Array(8))),digest=await hash(packet),count=Math.ceil(packet.length/CHUNK);return Array.from({length:count},(_,i)=>['PV4',id,i,count,digest,b64(packet.slice(i*CHUNK,(i+1)*CHUNK))].join(':'))}
export class Receiver{
 constructor(){this.reset()}
 reset(){this.id=null;this.count=0;this.digest=null;this.parts=new Map()}
 accept(text){if(typeof text!=='string'||text.length>500||!text.startsWith('PV4:'))return false;const fields=text.split(':');if(fields.length!==6)throw Error('Invalid frame');const [,id,ix,ct,digest,data]=fields;if(!/^[0-9a-f]{16}$/.test(id)||!/^[0-9a-f]{64}$/.test(digest)||!/^\d{1,4}$/.test(ix)||!/^\d{1,4}$/.test(ct)||! /^[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error('Invalid frame');const index=Number(ix),count=Number(ct);if(count<1||count>MAX_FRAMES||index>=count)throw Error('Invalid frame index');const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));if(!bytes.length||bytes.length>CHUNK||(index<count-1&&bytes.length!==CHUNK)||index*CHUNK+bytes.length>MAX_BYTES)throw Error('Invalid frame size');if(this.id&&(id!==this.id||digest!==this.digest||count!==this.count))throw Error('Different transfer detected; reset first');this.id=id;this.count=count;this.digest=digest;const old=this.parts.get(index);if(old){if(old.length!==bytes.length||!old.every((v,i)=>v===bytes[i]))throw Error('Conflicting frame');return false}this.parts.set(index,bytes);return true}
 get complete(){return this.count>0&&this.parts.size===this.count}
 async packet(){if(!this.complete)throw Error('Transfer incomplete');const out=new Uint8Array([...this.parts.values()].reduce((n,p)=>n+p.length,0));let pos=0;for(let i=0;i<this.count;i++){const p=this.parts.get(i);out.set(p,pos);pos+=p.length}if(await hash(out)!==this.digest)throw Error('Transfer checksum mismatch');return out}
}
