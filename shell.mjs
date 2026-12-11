const $=id=>document.getElementById(id);
let install=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;$('installApp').hidden=false});
$('installApp').onclick=async()=>{if(!install)return;await install.prompt();install=null;$('installApp').hidden=true};
window.addEventListener('appinstalled',()=>{$('installApp').hidden=true});
function connection(){$('networkState').textContent=navigator.onLine?'Online':'Offline'}
window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async()=>{await navigator.serviceWorker.ready;$('offlineState').textContent='Offline assets ready';}).catch(e=>{$('offlineState').textContent='Offline setup unavailable: '+e.message})}else $('offlineState').textContent='Offline caching unsupported';
$('clearPasswords').onclick=()=>{document.querySelectorAll('input[type=password]').forEach(e=>e.value='');$('settingsStatus').textContent='Password inputs cleared. Active operations and downloaded files are not affected.'};
const links=[...document.querySelectorAll('nav a')];function mark(){for(const a of links){if(a.hash===location.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}window.addEventListener('hashchange',mark);mark();
