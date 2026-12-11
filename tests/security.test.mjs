import test from 'node:test';
import assert from 'node:assert/strict';
import {fingerprint,signRecord,verifyRecord,splitSecret,recoverSecret,watermark,readWatermark} from '../security.mjs';
const sample=new TextEncoder().encode('PixelVault test');
test('SHA256 fingerprint',async()=>assert.equal(await fingerprint(new Uint8Array()),'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'));
test('signed record and changed file',async()=>{const r=await signRecord(sample,'Test');const v=await verifyRecord(sample,r);assert.ok(v.signature&&v.matches);assert.equal((await verifyRecord(new Uint8Array([1]),r)).matches,false);r.owner='Changed';assert.equal((await verifyRecord(sample,r)).signature,false)});
test('threshold reconstruction from unordered shares',async()=>{const s=await splitSecret(sample,3,5);assert.deepEqual(await recoverSecret([s[4],s[1],s[3]]),sample);await assert.rejects(recoverSecret([s[0],s[1]]),/Need 3/);await assert.rejects(recoverSecret([s[0],s[0],s[2]]),/duplicate/)});
test('mixed and damaged shares',async()=>{const a=await splitSecret(sample,2,3),b=await splitSecret(sample,2,3);await assert.rejects(recoverSecret([a[0],b[1]]),/mixed/);a[0][56]^=1;await assert.rejects(recoverSecret([a[0],a[1]]),/integrity/)});
test('watermark roundtrip and isolated bit error',()=>{const pixels=new Uint8ClampedArray(8000).fill(128);watermark(pixels,'owner');pixels[2]^=1;assert.equal(readWatermark(pixels),'owner');assert.throws(()=>watermark(new Uint8Array(20),'owner'),/small/)});
