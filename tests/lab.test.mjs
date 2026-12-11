import test from 'node:test';
import assert from 'node:assert/strict';
import {inspect,compare,visualize} from '../lab.mjs';
const a=new Uint8ClampedArray([10,21,30,255,11,20,31,255]);
test('histograms and capacity',()=>{const s=inspect(a);assert.equal(s.pixels,2);assert.equal(s.hist[0][10],1);assert.deepEqual(s.ones,[.5,.5,.5]);assert.equal(s.capacity,0)});
test('identical image metrics',()=>{const m=compare(a,a,2,1);assert.equal(m.mse,0);assert.equal(m.psnr,Infinity);assert.ok(Math.abs(m.ssim-1)<1e-12);assert.equal(m.changed,0)});
test('single channel delta',()=>{const b=a.slice();b[0]++;const m=compare(a,b,2,1);assert.equal(m.mse,1/6);assert.equal(m.max,1);assert.equal(m.changedPercent,50);assert.ok(m.ssim<=1)});
test('channel and bit plane visualization',()=>{assert.deepEqual([...visualize(a,'red')],[10,10,10,255,11,11,11,255]);assert.deepEqual([...visualize(a,'lsb')],[0,255,0,255,255,0,255,255])});
test('invalid dimensions rejected',()=>assert.throws(()=>compare(a,a,1,1),/dimensions/));
