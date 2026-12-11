export const SIDE=48, CHUNK=480, GROUP=4, LIMIT=256*1024, HEADER=64;
export const COLORS=[[0,0,0],[255,255,255],[0,229,255],[255,0,160]];
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const hash=async a=>new Uint8Array(await crypto.subtle.digest('SHA-256',a));
function crc(a){let c=0xffffffff;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
export async function createFrames(packet){
 if(!packet.length||packet.length>LIMIT)throw Error('Grid packet must be 1–256 KiB');
 const count=Math.ceil(packet.length/CHUNK),id=crypto.getRandomValues(new Uint8Array(8)),digest=await hash(packet),out=[];
 function frame(index,parity,data){const a=new Uint8Array(HEADER+CHUNK),v=new DataView(a.buffer);a.set([80,86,71,53]);a.set(id,4);v.setUint16(12,index);v.setUint16(14,count);v.setUint32(16,packet.length);a.set(digest,20);a[52]=parity?1:0;a.set(data,HEADER);v.setUint32(56,crc(a));return a}
 for(let g=0;g<Math.ceil(count/GROUP);g++){const parity=new Uint8Array(CHUNK);for(let i=g*GROUP;i<Math.min(count,(g+1)*GROUP);i++){const data=packet.slice(i*CHUNK,(i+1)*CHUNK);for(let j=0;j<data.length;j++)parity[j]^=data[j];out.push(frame(i,false,data))}out.push(frame(g,true,parity))}
 return out
}
export function toCells(a){if(a.length!==HEADER+CHUNK)throw Error('Invalid frame length');const cells=new Uint8Array(SIDE*SIDE);for(let i=0;i<a.length*4;i++)cells[i]=(a[i>>2]>>(6-2*(i%4)))&3;return cells}
export function fromCells(cells){if(cells.length!==SIDE*SIDE)throw Error('Invalid grid size');const a=new Uint8Array(HEADER+CHUNK);for(let i=0;i<a.length*4;i++){if(cells[i]>3)throw Error('Invalid colour');a[i>>2]|=cells[i]<<(6-2*(i%4))}return a}
export function parse(a){if(a.length!==HEADER+CHUNK||!equal(a.slice(0,4),[80,86,71,53]))throw Error('Not a PixelVault colour grid');const copy=a.slice(),v=new DataView(copy.buffer),expected=v.getUint32(56);v.setUint32(56,0);if(crc(copy)!==expected)throw Error('Frame checksum mismatch');const index=v.getUint16(12),count=v.getUint16(14),total=v.getUint32(16),parity=a[52];if(!total||total>LIMIT||count!==Math.ceil(total/CHUNK)||parity>1||index>=(parity?Math.ceil(count/GROUP):count))throw Error('Invalid frame header');return {id:a.slice(4,12),index,count,total,digest:a.slice(20,52),parity:!!parity,data:a.slice(HEADER)}}
export class GridReceiver{
 constructor(){this.reset()}
 reset(){this.base=null;this.data=new Map();this.parity=new Map();this.repaired=0}
 accept(bytes){const p=parse(bytes);if(this.base&&(!equal(p.id,this.base.id)||!equal(p.digest,this.base.digest)||p.total!==this.base.total))throw Error('Different grid transfer; reset first');this.base=p;const map=p.parity?this.parity:this.data;const old=map.get(p.index);if(old&&!equal(old,p.data))throw Error('Conflicting frame');map.set(p.index,p.data);for(const [g,parity] of this.parity){const missing=[];for(let i=g*GROUP;i<Math.min(p.count,(g+1)*GROUP);i++)if(!this.data.has(i))missing.push(i);if(missing.length===1){const recovered=parity.slice();for(let i=g*GROUP;i<Math.min(p.count,(g+1)*GROUP);i++){if(i===missing[0])continue;const d=this.data.get(i);for(let j=0;j<CHUNK;j++)recovered[j]^=d[j]}this.data.set(missing[0],recovered);this.repaired++}}}
 get complete(){return !!this.base&&this.data.size===this.base.count}
 async packet(){if(!this.complete)throw Error('Missing grid frames');const out=new Uint8Array(this.base.total);for(let i=0;i<this.base.count;i++)out.set(this.data.get(i).slice(0,Math.min(CHUNK,out.length-i*CHUNK)),i*CHUNK);if(!equal(await hash(out),this.base.digest))throw Error('Packet integrity check failed');return out}
}
export function paint(canvas,frame){const cells=toCells(frame),scale=10;canvas.width=canvas.height=SIDE*scale;const ctx=canvas.getContext('2d');for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++){ctx.fillStyle='rgb('+COLORS[cells[y*SIDE+x]].join(',')+')';ctx.fillRect(x*scale,y*scale,scale,scale)}}
export function sample(image){const {data,width,height}=image;if(width<SIDE||height<SIDE)throw Error('Grid image too small');const cells=new Uint8Array(SIDE*SIDE);for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++){const px=Math.floor((x+.5)*width/SIDE),py=Math.floor((y+.5)*height/SIDE),off=(py*width+px)*4;let best=Infinity;for(let k=0;k<4;k++){const d=COLORS[k].reduce((n,v,j)=>n+(v-data[off+j])**2,0);if(d<best){best=d;cells[y*SIDE+x]=k}}}return fromCells(cells)}
