import {split,readPart,assemble,HEADER,MAX_PARTS} from './parts.mjs';
import {makeBundle,readBundle,MAX} from './bundle.mjs';
import {pack,unpack,capacity,embed,extract} from './codec.mjs';
import {zipFiles} from './zip.mjs';
const marker='PixelVault.bundle.v2',enc=new TextEncoder();
export function supported(){return typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'&&typeof OffscreenCanvas.prototype.convertToBlob==='function'}
async function image(file,flatten=false,readPixels=true){
 if(!file)throw Error('Select an image');if(file.size>128*1024*1024)throw Error('Image file exceeds 128 MiB');
 const b=await createImageBitmap(file);try{if(b.width*b.height>24000000)throw Error('Image exceeds 24 megapixels');if(!readPixels)return {capacity:Math.floor(b.width*b.height*3/8)};
 const c=new OffscreenCanvas(b.width,b.height),ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas unavailable');if(flatten){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)}ctx.drawImage(b,0,0);return {c,ctx,d:ctx.getImageData(0,0,c.width,c.height)}}finally{b.close()}
}
async function outputImage(file,packet){const {c,ctx,d}=await image(file,true);try{embed(d.data,packet);ctx.putImageData(d,0,0);return await c.convertToBlob({type:'image/png'})}finally{c.width=c.height=1}}
export async function run(op,args,progress=()=>{}){
 if(op==='zip')return zipFiles(args.items);
 if(op==='encode'){
 const {covers,fs,message,password,compress}=args;
 if(!covers.length||covers.length>MAX_PARTS)throw Error('Select 1–32 cover images');if(!password)throw Error('Password required');
 if(fs.length+(message?1:0)>128||fs.reduce((n,f)=>n+f.size,0)+enc.encode(message).length>MAX)throw Error('Selection exceeds bundle limits');
 const entries=[];if(message)entries.push({name:'message.txt',bytes:enc.encode(message),text:true});for(const f of fs)entries.push({name:f.name,bytes:new Uint8Array(await f.arrayBuffer())});
 progress('Compressing and encrypting…');const bundle=await makeBundle(entries,compress),packet=await pack(bundle.bytes,marker,password),caps=[];
 for(let i=0;i<covers.length;i++){progress('Checking cover '+(i+1)+' of '+covers.length);caps.push((await image(covers[i],false,false)).capacity)}
 if(covers.length===1)return {count:entries.length,images:[{blob:await outputImage(covers[0],packet),name:'pixelvault.png'}]};
 const parts=await split(packet,caps),images=[];let size=0;
 for(let i=0;i<parts.length;i++){progress('Generating image '+(i+1)+' of '+parts.length);const blob=await outputImage(covers[parts[i].cover],parts[i].bytes);size+=blob.size;if(size>256*1024*1024)throw Error('Generated images exceed 256 MiB; use smaller covers');images.push({blob,name:'pixelvault-part-'+String(i+1).padStart(2,'0')+'-of-'+parts.length+'.png'})}
 return {count:entries.length,images};
 }
 if(op==='decode'){
 const {files,password}=args;if(!files.length||files.length>MAX_PARTS*2)throw Error('Select 1–64 encoded images');if(!password)throw Error('Password required');
 const parts=[];let legacy=null,stored=0;
 for(let i=0;i<files.length;i++){progress('Reading image '+(i+1)+' of '+files.length);const {c,d}=await image(files[i]);try{const part=readPart(d.data);if(part){stored+=part.data.length;if(stored>2*(MAX+8192))throw Error('Selected parts exceed memory limit');parts.push(part)}else{if(files.length!==1)throw Error('Select only one legacy image or a single multipart set');legacy=extract(d.data)}}finally{c.width=c.height=1}}
 progress('Authenticating and decrypting…');const result=await unpack(legacy||await assemble(parts),password);
 const isBundle=result.name===marker&&result.bytes.length>=4&&String.fromCharCode(...result.bytes.slice(0,4))==='PXB2';return isBundle?await readBundle(result.bytes):[{...result,text:result.name==='message.txt'}];
 }
 throw Error('Unknown operation')
}
