const $=id=>document.getElementById(id);
let install=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;$('installApp').hidden=false});
$('installApp').onclick=async()=>{if(!install)return;await install.prompt();install=null;$('installApp').hidden=true};
window.addEventListener('appinstalled',()=>{$('installApp').hidden=true});
function connection(){const state=navigator.onLine?'Online':'Offline';$('networkState').textContent=state;$('topNetwork').textContent=state;$('topNetwork').parentElement.toggleAttribute('data-offline',!navigator.onLine)}
window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller){await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',check);reject(Error('Reload online to activate offline mode'))},10000);function check(){if(navigator.serviceWorker.controller){clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',check);resolve()}}navigator.serviceWorker.addEventListener('controllerchange',check);check()})}$('offlineState').textContent='Offline assets ready';}).catch(e=>{$('offlineState').textContent='Offline setup unavailable: '+e.message})}else $('offlineState').textContent='Offline caching unsupported';
$('clearPasswords').onclick=()=>{document.querySelectorAll('input[type=password],input[data-secret]').forEach(e=>{e.value='';if(e.type==='text'&&e.dataset.secret)e.parentElement.querySelector('button.reveal')?.click();e.dispatchEvent(new Event('input'))});$('settingsStatus').textContent='Password inputs cleared. Active operations and downloaded files are not affected.'};
const links=[...document.querySelectorAll('nav a[data-route]')],pages=[...document.querySelectorAll('[data-page]')];
let active=null;
function route(){
 const requested=location.hash.slice(1), id=requested==='vault'?'encode':pages.some(p=>p.dataset.page===requested)?requested:'home';
 if(requested==='main-content'){const main=$('main-content');main.tabIndex=-1;main.focus();if(active!==null)return}
 if(active==='optical'&&id!==active){$('txStop').click();$('rxStop').click()}
 if(active==='pixelLink'&&id!==active)$('gridStop').click();
 for(const p of pages)p.hidden=p.dataset.page!==id;
 for(const a of links){if(a.dataset.route===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 $('routeLabel').textContent=links.find(a=>a.dataset.route===id)?.textContent.trim().replace(/^[^a-zA-Z]+/,'')||'Overview';
 document.title=(id==='home'?'':' '+$('routeLabel').textContent+' | ')+'PixelVault';
 if(active!==id){window.scrollTo(0,0);if(active!==null)pages.find(p=>p.dataset.page===id)?.querySelector('h1')?.focus({preventScroll:true})}
 active=id;
}
window.addEventListener('hashchange',route);route();
