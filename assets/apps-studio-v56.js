'use strict';
/* Self-sufficient official Apps Directory. Keeps functioning if the wider catalog module fails. */
(()=>{
 const $=id=>document.getElementById(id),host=$('hub-app-library'),embedded=$('hub-offline-catalog');
 if(!host||!embedded)return;
 let apps=[];
 try{const data=JSON.parse(embedded.textContent||'{}');apps=Array.isArray(data.apps)?data.apps.filter(a=>a&&typeof a.name==='string'&&typeof a.open==='string'&&/^https:\/\/[^/\s]+/i.test(a.open)):[];}catch(e){}
 if(!apps.length)return; // preserve all server-rendered app cards
 window.__connectAppsStudio=true;
 const refs=['hub-app-search','hub-app-kind','hub-app-sort','hub-app-categories','hub-app-count','hub-app-more','hub-app-view-grid','hub-app-view-list','hub-app-reset'];
 if(refs.some(id=>!$(id)))return;
 const key='vweb.connect20.v1',featured=['powertoys','7zip','vscode','vlc','gimp','firefox','brave','obsidian','excalidraw','localsend','it-tools','vert','filee','artcraft'];
 const params=new URLSearchParams(location.search);
 let category=params.get('category')||'All',kind=params.get('kind')||'All',sort=params.get('sort')||'featured',search=(params.get('q')||'').trim().toLowerCase().slice(0,120),limit=24,layout='grid';
 const linkedApp=apps.find(a=>a.id===params.get('app'));
 if(linkedApp){search=linkedApp.name.toLowerCase();category='All';kind='All';sort='featured';}
 const validKinds=['All','Web App','Windows App'];
 if(!validKinds.includes(kind))kind='All';
 if(!['featured','az','za'].includes(sort))sort='featured';
 function syncURL(){
  if(location.pathname!=='/apps')return;
  const url=new URL(location.href);
  for(const field of ['q','category','kind','sort','app'])url.searchParams.delete(field);
  if(search)url.searchParams.set('q',search);
  if(category!=='All')url.searchParams.set('category',category);
  if(kind!=='All')url.searchParams.set('kind',kind);
  if(sort!=='featured')url.searchParams.set('sort',sort);
  history.replaceState(history.state,'',url.pathname+url.search+url.hash);
 }
 async function copyLink(url,button){
  try{
   await navigator.clipboard.writeText(url);
   button.textContent='Copied ✓';
  }catch(_){
   button.textContent='Copy unavailable';
  }
 }
 const elt=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!=null)el.textContent=String(value);return el;};
 const stored=()=>{try{const value=JSON.parse(localStorage.getItem(key)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}};
 const favoriteIds=()=>{const favs=stored().favorites;return Array.isArray(favs)?favs.filter(v=>typeof v==='string'):[];};
 // Local-only usage history. No browsing history leaves this device.
 const recentIds=()=>{const ids=stored().recentApps;const valid=new Set(apps.map(app=>app.id));return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'&&valid.has(id)))].slice(0,24):[];};
 function recordOpen(id){
  const data=stored();
  data.recentApps=[id,...recentIds().filter(previous=>previous!==id)].slice(0,24);
  try{localStorage.setItem(key,JSON.stringify(data));}catch{}
  if(category==='Recently opened')render();
 }
 try{const saved=stored().appDirectoryLayout;if(saved==='list'||saved==='grid')layout=saved;}catch{}
 function toggleFavorite(app){const data=stored(),favs=favoriteIds();data.favorites=favs.includes(app.id)?favs.filter(id=>id!==app.id):[...favs,app.id].slice(-150);try{localStorage.setItem(key,JSON.stringify(data));}catch{};render();window.dispatchEvent(new CustomEvent('connect:apps-favorites-changed'));}
 function card(app){
  const el=elt('article','hub-app-card app56-card');el.dataset.appId=app.id;
  el.append(elt('div','hub-app-mark',app.initial||'◧'),elt('h3','',app.name),elt('p','',app.desc||'Explore the official publisher website.'));
  const meta=elt('div','hub-app-meta');meta.append(elt('span','hub-pill',app.category||'Software'),elt('span','hub-pill',app.kind||'App'));el.append(meta);
  const footer=elt('div','hub-app-footer'),link=elt('a','hub-card-link',app.kind==='Windows App'?'Official download ↗':'Open official app ↗');
  link.href=app.open;link.target='_blank';link.rel='noopener noreferrer';link.addEventListener('click',()=>recordOpen(app.id));footer.append(link);
  const share=elt('button','hub-app-share','Copy link');share.type='button';
  share.setAttribute('aria-label','Copy Connect link for '+app.name);
  share.addEventListener('click',()=>copyLink(new URL('/apps?app='+encodeURIComponent(app.id),location.origin).href,share));
  footer.append(share);
  if(app.winget&&/^[-.\w+]+$/.test(app.winget)){
   const command='winget install --id '+app.winget+' --exact --source winget';
   const btn=elt('button','hub-app-winget','⌘ WinGet');btn.type='button';btn.title='Copy WinGet command';btn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(command);btn.textContent='Copied ✓';}catch{btn.textContent='Clipboard unavailable';}});footer.append(btn);
  }
  const favorite=favoriteIds().includes(app.id),save=elt('button','hub-fav',favorite?'♥':'♡');save.type='button';save.setAttribute('aria-pressed',String(favorite));save.setAttribute('aria-label',(favorite?'Remove saved app: ':'Save app: ')+app.name);
  save.addEventListener('click',()=>toggleFavorite(app));footer.append(save);el.append(footer);return el;
 }
 const categories=['All',...new Set(apps.map(a=>a.category).filter(Boolean)),'Saved','Recently opened'];
 if(!categories.includes(category))category='All';
 const saveState=()=>{syncURL();render();};

 function render(){
  const favs=favoriteIds();
  // Multi-word searches match terms anywhere across title, category and tags.
  // Example: "AI video" finds ArtCraft without requiring adjacent words.
  const terms=search.split(/\s+/).filter(Boolean);
  const filtered=apps.filter(a=>{
   if(category!=='All'&&(category==='Saved'?!favs.includes(a.id):category==='Recently opened'?!recentIds().includes(a.id):a.category!==category))return false;
   if(kind!=='All'&&a.kind!==kind)return false;
   const haystack=[a.name,a.desc,a.category,a.kind,...(Array.isArray(a.tags)?a.tags:[])].join(' ').toLowerCase();
   return terms.every(term=>haystack.includes(term));
  });
  filtered.sort((a,b)=>{if(sort==='az')return a.name.localeCompare(b.name);if(sort==='za')return b.name.localeCompare(a.name);if(category==='Recently opened')return recentIds().indexOf(a.id)-recentIds().indexOf(b.id);const aa=featured.indexOf(a.id),bb=featured.indexOf(b.id);return (aa<0?999:aa)-(bb<0?999:bb)||a.name.localeCompare(b.name);});
  const clear=$('hub-app-clear-history');if(clear)clear.hidden=!recentIds().length;
  const show=filtered.slice(0,limit),fragment=document.createDocumentFragment();show.forEach(app=>fragment.append(card(app)));
  if(!show.length)fragment.append(elt('p','hub-muted',category==='Recently opened'&&!recentIds().length?'No recently opened apps yet. Open an app from the directory to see it here.':apps.length?'No matching apps. Reset your filters to see all software.':'App catalog is temporarily unavailable.'));
  host.replaceChildren(fragment);host.classList.toggle('is-list',layout==='list');
  const filters=$('hub-app-categories');filters.replaceChildren();
  for(const c of categories){const count=c==='Saved'?favs.length:c==='Recently opened'?recentIds().length:c==='All'?apps.length:apps.filter(app=>app.category===c).length;const button=elt('button','hub-chip'+(category===c?' selected':''),c+' ('+count+')');button.type='button';button.setAttribute('aria-pressed',String(category===c));button.addEventListener('click',()=>{category=c;limit=24;saveState();});filters.append(button);}
  $('hub-app-count').setAttribute('role','status');$('hub-app-count').setAttribute('aria-live','polite');$('hub-app-count').textContent='Showing '+show.length+' of '+filtered.length+' apps · '+apps.length+' listed';
  const more=$('hub-app-more');more.hidden=show.length===filtered.length;more.textContent='Show '+Math.min(24,filtered.length-show.length)+' more apps ↓';
  for(const mode of ['grid','list'])$('hub-app-view-'+mode).setAttribute('aria-pressed',String(mode===layout));
 }
 function reset(){category='All';kind='All';sort='featured';search='';limit=24;$('hub-app-search').value='';$('hub-app-kind').value='All';$('hub-app-sort').value='featured';saveState();}
 $('hub-app-search').addEventListener('input',event=>{search=event.target.value.trim().toLowerCase().slice(0,120);limit=24;saveState();});
 $('hub-app-kind').addEventListener('change',event=>{kind=event.target.value;limit=24;saveState();});
 $('hub-app-sort').addEventListener('change',event=>{sort=event.target.value;saveState();});
 $('hub-app-reset').addEventListener('click',reset);
 $('hub-app-more').addEventListener('click',()=>{limit+=24;render();});
 for(const mode of ['grid','list'])$('hub-app-view-'+mode).addEventListener('click',()=>{layout=mode;const state=stored();state.appDirectoryLayout=layout;try{localStorage.setItem(key,JSON.stringify(state));}catch{}render();});
 document.querySelectorAll('[data-app-shortcut]').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.appShortcut;kind='All';search='';limit=24;$('hub-app-search').value='';$('hub-app-kind').value='All';saveState();}));
 window.addEventListener('storage',event=>{if(event.key===key)render();});
 window.addEventListener('connect:apps-open-category',event=>{category=categories.includes(event.detail?.category)?event.detail.category:'All';search='';limit=24;saveState();});
 $('hub-app-search').value=search;
 $('hub-app-kind').value=kind;
 $('hub-app-sort').value=sort;
 const controls=$('hub-app-search').closest('.hub-app-controls')||$('hub-app-search').parentElement;
 if(controls){
  const copy=elt('button','hub-app-copy-directory','Copy filtered link');copy.id='hub-app-copy-directory';
  copy.type='button';copy.setAttribute('aria-label','Copy current app directory filters');
  copy.addEventListener('click',()=>copyLink(location.href,copy));
  controls.append(copy);
  const clear=elt('button','hub-app-clear-history','Clear recent history');clear.id='hub-app-clear-history';clear.type='button';clear.setAttribute('aria-label','Clear locally saved recently opened apps');clear.hidden=!recentIds().length;
  clear.addEventListener('click',()=>{const data=stored();data.recentApps=[];try{localStorage.setItem(key,JSON.stringify(data));}catch{}clear.hidden=true;render();});controls.append(clear);
 }
 document.addEventListener('keydown',event=>{
  if(event.key!=='/'||event.ctrlKey||event.metaKey||event.altKey||document.getElementById('page-apps')?.hidden!==false)return;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')||document.activeElement?.isContentEditable)return;
  // Keep the global command palette from taking focus on the Apps page.
  event.preventDefault();event.stopPropagation();$('hub-app-search').focus();
 },true);
 window.ConnectApps={render,apps,categories,recentIds,chooseCategory:(value)=>{category=categories.includes(value)?value:'All';search='';limit=24;saveState();}};
 render();
})();