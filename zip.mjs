// ZIP32 STORE writer; PNGs are already compressed. No external dependencies.
const te=new TextEncoder();
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=(c>>>8)^table[(c^b)&255];return (c^0xffffffff)>>>0}
export async function zipFiles(entries){
 if(!entries.length||entries.length>128)throw Error('Invalid ZIP entry count');
 const total=entries.reduce((n,e)=>n+e.blob.size,0);if(total>256*1024*1024)throw Error('ZIP exceeds 256 MiB');
 const local=[],central=[],seen=new Set();let offset=0,cdSize=0;
 for(const {name,blob} of entries){
  if(!/^[a-zA-Z0-9._-]+$/.test(name)||name==='.'||name==='..'||seen.has(name))throw Error('Invalid or duplicate ZIP filename');seen.add(name);
  const n=te.encode(name),size=blob.size,crc=crc32(new Uint8Array(await blob.arrayBuffer()));
  const l=new Uint8Array(30+n.length),v=new DataView(l.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,size,true);v.setUint32(22,size,true);v.setUint16(26,n.length,true);l.set(n,30);
  const c=new Uint8Array(46+n.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,crc,true);w.setUint32(20,size,true);w.setUint32(24,size,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);c.set(n,46);
  local.push(l,blob);central.push(c);offset+=l.length+size;cdSize+=c.length
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,cdSize,true);v.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'application/zip'})
}
