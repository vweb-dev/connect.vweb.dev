'use strict';
if('serviceWorker' in navigator){
 window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}),{once:true});
}
const offlineNotice=document.createElement('p');
offlineNotice.className='tool-offline';
offlineNotice.setAttribute('role','status');
document.querySelector('main').prepend(offlineNotice);
function showConnection(){
 offlineNotice.hidden=navigator.onLine;
 offlineNotice.textContent=navigator.onLine?'':'Offline · Local tools are available. External links and some features, including PDF export in Creative Tools, may need a connection.';
}
window.addEventListener('online',showConnection);
window.addEventListener('offline',showConnection);
showConnection();
