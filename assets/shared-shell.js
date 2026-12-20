'use strict';
(()=>{
 const layout=window.connectLayout;
 if(!layout)return;
 const main=document.querySelector('main');
 const old=document.querySelector('body > header');
 const name=document.body.dataset.workspace;
 const host=document.createElement('connect-workspace');
 const root=host.attachShadow({mode:'open'});
 const get=selector=>root.querySelector(selector);
 root.innerHTML='<link rel="stylesheet" href="/assets/shared-shell.css?v=193"><link rel="stylesheet" href="/assets/connect-v187.css"><div class="shell">'+layout.side+
 '<div class="workspace">'+layout.top+layout.mobile+'<div class="crumb"><a href="/">Connect</a><span>›</span><strong></strong></div><slot></slot>'+
 '<link rel="stylesheet" href="/assets/connect-brand-promos-v77.css">'+
 (layout.services||'')+layout.footer+'</div></div>'+layout.tabs+
 '<dialog aria-label="Explore Connect"><form method="dialog"><input type="search" placeholder="Search Connect" aria-label="Search Connect"><button aria-label="Close">×</button></form><nav class="results"></nav></dialog>';
 get('.crumb strong').textContent=name;
 for(const link of old.querySelectorAll('a'))if(link.pathname!=='/')get('.crumb').append(link);
 get('#mobile-app-brand').hidden=true;
 get('#mobile-app-screen-name').hidden=false;
 get('#mobile-app-title').textContent=name;
 get('#mobile-app-category').textContent='CONNECT / '+(document.body.classList.contains('cx-policy')?'ABOUT':'TOOLS');
 const back=get('#mobile-app-back');
 back.hidden=false;
 back.onclick=()=>{
  if(document.referrer && new URL(document.referrer).origin===location.origin && history.length>1)history.back();
  else location.assign('/');
 };
 get('[data-mobile-tab="'+(document.body.classList.contains('cx-policy')?'more':'studios')+'"]').setAttribute('aria-current','page');
 const side=get('.side .nav');
 const extra=document.createElement('div');
 extra.innerHTML=layout.tools+layout.pk;
 for(const link of extra.querySelectorAll('.desk-tools a')){
  if(link.pathname==='/pakistan.html')continue;
  const copy=link.cloneNode(true);
  copy.prepend('◇ ');
  side.append(copy);
 }
 const key=location.pathname.split('/')[1].split('.')[0];
 const current=get('.side a[href="/'+key+'.html"]');
 current?.setAttribute('aria-current','page');
 const modal=get('dialog'),input=get('input'),results=get('.results');
 const links=new Map();
 for(const a of [...side.querySelectorAll('a'),...root.querySelectorAll('.nav a'),...extra.querySelectorAll('a[data-hint]')]){
  if(a.origin===location.origin)links.set(a.pathname,a);
 }
 function render(){
  results.replaceChildren();
  for(const [path,a] of links){
   if(!(a.textContent+' '+(a.dataset.hint||'')).toLowerCase().includes(input.value.trim().toLowerCase()))continue;
   const link=document.createElement('a');
   link.href=path;link.textContent=a.textContent.trim();results.append(link);
  }
  if(!results.childElementCount)results.textContent='No matches. Try a different search.';
 }
 function openMenu(){
  input.value='';render();modal.showModal();input.focus();
 }
 input.oninput=render;
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();results.firstElementChild?.click()}};
 for(const id of ['mobile-app-search','mobile-app-open-menu','mobile-more','mobile-menu-toggle','connect-desktop-explore','hub-command-open']){
  const b=get('#'+id);b.onclick=openMenu;b.removeAttribute('aria-controls');b.removeAttribute('aria-expanded');
 }
 get('#connect-desktop-tools').onclick=()=>location.assign('/tools');
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openMenu()}
 });
 old.replaceWith(host);host.append(main);
})();
