const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
export const MAX=64*1024*1024;
const MAGIC='PXB2';
export async function makeBundle(entries,compress=true){
 if(!entries.length||entries.length>128)throw Error('Choose 1–128 entries');
 let size=0;const meta=entries.map(e=>{if(typeof e.name!=='string'||!e.name||te.encode(e.name).length>4096)throw Error('Invalid filename');size+=e.bytes.length;return {name:e.name,size:e.bytes.length,text:!!e.text}});
 const h=te.encode(JSON.stringify(meta));if(size+h.length+8>MAX)throw Error('Bundle exceeds 64 MiB');
 const raw=new Uint8Array(4+h.length+size);new DataView(raw.buffer).setUint32(0,h.length);raw.set(h,4);let p=4+h.length;for(const e of entries){raw.set(e.bytes,p);p+=e.bytes.length}
 let body=raw,flag=0;if(compress&&typeof CompressionStream!=='undefined'){const c=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());if(c.length<raw.length){body=c;flag=1}}
 const out=new Uint8Array(9+body.length);out.set(te.encode(MAGIC));out[4]=flag;new DataView(out.buffer).setUint32(5,raw.length);out.set(body,9);return {bytes:out,compressed:!!flag,original:size}
}
export async function readBundle(bytes){
 if(bytes.length<9||String.fromCharCode(...bytes.slice(0,4))!==MAGIC)throw Error('Invalid bundle');
 const len=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(5);if(len>MAX||len<4||bytes[4]>1)throw Error('Invalid bundle size');
 let raw=bytes.slice(9);if(bytes[4]){if(typeof DecompressionStream==='undefined')throw Error('Browser does not support gzip recovery');const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();const out=new Uint8Array(len);let pos=0;try{while(true){const {done,value}=await reader.read();if(done)break;if(pos+value.length>len)throw Error('Expanded bundle exceeds declared size');out.set(value,pos);pos+=value.length}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}if(pos!==len)throw Error('Truncated bundle');raw=out}
 if(raw.length!==len)throw Error('Invalid bundle length');const n=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(0);if(n>raw.length-4)throw Error('Invalid manifest');const meta=JSON.parse(td.decode(raw.slice(4,4+n)));if(!Array.isArray(meta)||!meta.length||meta.length>128)throw Error('Invalid entry list');let p=4+n;const entries=meta.map(e=>{if(!e||typeof e.name!=='string'||!e.name||te.encode(e.name).length>4096||!Number.isSafeInteger(e.size)||e.size<0||e.size>raw.length-p)throw Error('Invalid entry');const data=raw.slice(p,p+e.size);p+=e.size;return {name:e.name,bytes:data,text:e.text===true}});if(p!==raw.length)throw Error('Unexpected trailing bytes');return entries
}
