import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const root='http://127.0.0.1:8000/';
async function cover(page){return Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=320;c.height=240;const ctx=c.getContext('2d');ctx.fillStyle='#886633';ctx.fillRect(0,0,320,240);return c.toDataURL('image/png').split(',')[1]}),'base64')}
test('dashboard routes, transfer tabs and password controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(root);
 await expect(page.locator('[data-page=home]')).toBeVisible();
 await page.locator('.tile-encode').click();await expect(page.locator('[data-page=encode]')).toBeVisible();await expect(page.locator('[data-page=decode]')).toBeHidden();
 await page.locator('#pw').fill('unique test passphrase');await page.locator('#pw').locator('..').getByRole('button',{name:'Show password'}).click();await expect(page.locator('#pw')).toHaveAttribute('type','text');
 await page.locator('nav [data-route=settings]').click();await page.locator('#clearPasswords').click();await expect(page.locator('#pw')).toHaveValue('');
 await page.locator('nav [data-route=optical]').click();await page.locator('[data-page=optical]').getByRole('button',{name:'Receive',exact:true}).click();await expect(page.locator('#rxStart')).toBeVisible();await expect(page.locator('#txStart')).toBeHidden();expect(errors).toEqual([]);
});
test('PNG encode, wrong password, authenticated recovery and ZIP',async({page})=>{
 await page.goto(root+'#encode');const png=await cover(page);await page.locator('#cover').setInputFiles({name:'cover.png',mimeType:'image/png',buffer:png});await page.locator('#message').fill('PixelVault browser round trip');await page.locator('#pw').fill('test password');
 await page.locator('#encode').click();await expect(page.locator('#generated a')).toHaveCount(1,{timeout:30000});
 const download=page.waitForEvent('download');await page.locator('#generated a').click();const d=await download;const bytes=await readFile(await d.path());
 const zipped=page.waitForEvent('download');await page.locator('#zipAll').click();expect((await zipped).suggestedFilename()).toBe('pixelvault-images.zip');
 await page.locator('nav [data-route=decode]').click();await page.locator('#encoded').setInputFiles({name:'encoded.png',mimeType:'image/png',buffer:bytes});await page.locator('#dpw').fill('wrong');await page.locator('#decode').click();await expect(page.locator('#decStatus')).toContainText('Wrong password',{timeout:30000});await page.locator('#dpw').fill('test password');await page.locator('#decode').click();await expect(page.locator('#recovered pre')).toHaveText('PixelVault browser round trip',{timeout:30000});
});
test('offline dashboard and local QR libraries @emulated-offline',async({page,context})=>{
 await page.goto(root+'#settings');await expect(page.locator('#offlineState')).toHaveText('Offline assets ready',{timeout:30000});await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))});
 await context.setOffline(true);await page.goto(root+'index.html?offline-check=1#settings');await expect(page.locator('[data-page=settings]')).toBeVisible();await page.locator('nav [data-route=optical]').click();await page.locator('#txText').fill('offline test');await page.locator('#txPw').fill('test password');await page.locator('#txStart').click();await expect(page.locator('#qr')).toBeVisible({timeout:30000});await page.locator('#txStop').click();
});
test('mobile layout has no horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(root);await expect(page.locator('.tile-encode')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await page.locator('.tile-encode').click();await expect(page.locator('#cover')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('offline cache contains every runtime asset',async({page})=>{await page.goto(root+'#settings');await expect(page.locator('#offlineState')).toHaveText('Offline assets ready',{timeout:30000});const result=await page.evaluate(async()=>{const keys=await caches.keys(),key=keys.find(k=>k.startsWith('pixelvault-'));if(!key)return {missing:['cache']};const c=await caches.open(key),urls=[...document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=manifest]')].map(e=>e.src||e.href);urls.push(new URL('./',location.href).href,new URL('index.html',location.href).href,new URL('vendor/qrcode.js',location.href).href,new URL('vendor/jsQR.js',location.href).href,new URL('vault-worker.mjs',location.href).href);const missing=[];for(const u of urls)if(!(await c.match(u)))missing.push(u);return {missing}});expect(result.missing).toEqual([])});

test('offline QR generation in already loaded workspace',async({page,context})=>{await page.goto(root+'#settings');await expect(page.locator('#offlineState')).toHaveText('Offline assets ready',{timeout:30000});await context.setOffline(true);await page.locator('nav [data-route=optical]').click();await page.locator('#txText').fill('offline in-session test');await page.locator('#txPw').fill('test password');await page.locator('#txStart').click();await expect(page.locator('#qr')).toBeVisible({timeout:30000});await page.locator('#txStop').click()});
test('capture real dashboard and mobile screenshots',async({page},testInfo)=>{await page.setViewportSize({width:1440,height:1000});await page.goto(root);await expect(page.locator('.tile-encode')).toBeVisible();await page.screenshot({path:testInfo.outputPath('dashboard-desktop.png'),fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:testInfo.outputPath('dashboard-mobile.png'),fullPage:true});await page.locator('.tile-encode').click();await expect(page.locator('#cover')).toBeVisible();await page.screenshot({path:testInfo.outputPath('encode-mobile.png'),fullPage:true})});

test('offline startup after actual origin shutdown',async({page,context})=>{
 const port=8127,base='http://127.0.0.1:'+port+'/';
 const server=spawn('python3',['-u','-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});
 try{
  await expect.poll(async()=>{try{return (await fetch(base)).status}catch{return 0}},{timeout:10000}).toBe(200);
  await page.goto(base+'#settings');await expect(page.locator('#offlineState')).toHaveText('Offline assets ready',{timeout:30000});
  const exited=once(server,'exit');server.kill();await exited;
  await expect.poll(async()=>{try{await fetch(base);return false}catch{return true}}).toBe(true);
  const fresh=await context.newPage();await fresh.goto(base+'index.html?actual-outage=1#settings');await expect(fresh.locator('[data-page=settings]')).toBeVisible();await fresh.locator('nav [data-route=optical]').click();await fresh.locator('#txText').fill('actual outage');await fresh.locator('#txPw').fill('test password');await fresh.locator('#txStart').click();await expect(fresh.locator('#qr')).toBeVisible({timeout:30000});await fresh.locator('#txStop').click();await fresh.close();
 }finally{if(server.exitCode===null&&!server.killed)server.kill()}
});
