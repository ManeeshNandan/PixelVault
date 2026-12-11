import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {pack,unpack} from '../codec.mjs';
const python=(code,input)=>{const p=spawnSync('python3',['-c','import sys;sys.path.insert(0,"python");import pixelvault as pv;'+code],{input});assert.equal(p.status,0,p.stderr.toString());return p.stdout};
test('Python packet decoded by JavaScript',async()=>{const packet=python('sys.stdout.buffer.write(pv.pack(b"hello","sample.txt","test-password"))');const r=await unpack(new Uint8Array(packet),'test-password');assert.equal(r.name,'sample.txt');assert.equal(new TextDecoder().decode(r.bytes),'hello')});
test('JavaScript packet decoded by Python',async()=>{const p=await pack(new TextEncoder().encode('hello'),'sample.txt','test-password');assert.equal(python('name,data=pv.unpack(sys.stdin.buffer.read(),"test-password");assert name=="sample.txt";sys.stdout.buffer.write(data)',p).toString(),'hello')});
