import test from 'node:test';
import assert from 'node:assert/strict';
import {crc32,zipFiles} from '../zip.mjs';
test('standard CRC32',()=>assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926));
test('ZIP local and central records match payload',async()=>{const bytes=new Uint8Array(await (await zipFiles([{name:'a.png',blob:new Blob(['abc'])},{name:'b.png',blob:new Blob(['defg'])}])).arrayBuffer());const v=new DataView(bytes.buffer);assert.equal(v.getUint32(0,true),0x04034b50);assert.equal(v.getUint32(14,true),crc32(new TextEncoder().encode('abc')));assert.equal(v.getUint32(18,true),3);assert.equal(new TextDecoder().decode(bytes.slice(35,38)),'abc');const end=bytes.length-22;assert.equal(v.getUint32(end,true),0x06054b50);assert.equal(v.getUint16(end+10,true),2);const cd=v.getUint32(end+16,true);assert.equal(v.getUint32(cd,true),0x02014b50);assert.equal(v.getUint32(cd+51+42,true),38)});
test('reject unsafe and duplicate filenames',async()=>{const blob=new Blob(['x']);await assert.rejects(zipFiles([{name:'../a',blob}]),/Invalid/);await assert.rejects(zipFiles([{name:'a',blob},{name:'a',blob}]),/duplicate/);await assert.rejects(zipFiles([]),/count/)});
