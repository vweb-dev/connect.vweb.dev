'use strict';
(() => {
 const byId=id=>document.getElementById(id);
 const grid=document.querySelector('.launch-grid');
 const panel=byId('desk-settings');
 if(!grid||!panel)return;
 const key='connect.desk.v1';
 const links=new Map([...grid.children].map(a=>[a.pathname,a]));
 const groups=new Map();
 for(const id of ['.hub-journey-grid','#hub-continue','#hub-home-studios','#hub-home-apps','#hub-home-courses']){
  const body=document.querySelector('#page-home '+id);
  if(!body||!body.previousElementSibling?.matches('.hub-home-heading'))continue;
  const nodes=[body.previousElementSibling,body];
  if(body.nextElementSibling?.matches('.hub-home-banner'))nodes.push(body.nextElementSibling);
  groups.set(id,nodes);
 }
 const anchor=document.createComment('Home collections');
 groups.values().next().value?.[0].before(anchor);
 const tools=document.querySelector('#cx135-quick .desk-tools');
 const choices=[...tools.querySelectorAll('a')];
 const defaults=()=>({pins:[],name:'',order:[...links.keys()],sections:[...groups.keys()],hidden:[],sites:[],theme:'dark'});
 function safeSite(value){
  try{
   const u=new URL(value);
   return u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=500;
  }catch{return false}
 }
 function normalize(input){
  const p=defaults();
  if(!input)return p;
  for(const field of ['order','sections']){
   if(Array.isArray(input[field]))p[field]=[...new Set([...input[field].filter(x=>p[field].includes(x)),...p[field]])];
  }
  if(Array.isArray(input.pins))p.pins=choices.map(a=>a.pathname).filter(path=>input.pins.includes(path));
  if(Array.isArray(input.hidden))p.hidden=[...links.keys(),...groups.keys()].filter(x=>input.hidden.includes(x));
  if(p.order.every(x=>p.hidden.includes(x)))p.hidden=p.hidden.filter(x=>x!==p.order[0]);
  if(typeof input.name==='string')p.name=input.name.slice(0,32);
  if(['light','system'].includes(input.theme))p.theme=input.theme;
  if(Array.isArray(input.sites))p.sites=input.sites.filter(s=>typeof s==='string'&&safeSite(s)).slice(0,12);
  return p;
 }
 let prefs=defaults();
 try{prefs=normalize(JSON.parse(localStorage.getItem(key)))}catch{}
 const light=matchMedia('(prefers-color-scheme: light)');
 function theme(){
  document.documentElement.classList.toggle('desk-light',prefs.theme==='light'||(prefs.theme==='system'&&light.matches));
 }
 light.addEventListener('change',theme);
 function clock(){
  const now=new Date(),hour=now.getHours();
  byId('desk-greeting').textContent='Good '+(hour<12?'morning':hour<18?'afternoon':'evening')+(prefs.name?', '+prefs.name:'');
  byId('desk-clock').textContent=now.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 }
 setInterval(clock,30000);
 function save(next,output){
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{output.textContent='Could not save. Check browser storage permissions.';return false}
  prefs=next;output.textContent='';apply();return true;
 }
 function button(text,label,action){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=action;return b;
 }
 const launcher=byId('desk-launch');
 const title=document.createElement('h2');
 title.textContent='My shortcuts';
 const customize=button('Customize home','Customize home',()=>byId('desk-edit').click());
 const suggestion=document.createElement('a');
 const workspace=tools.cloneNode(false);
 launcher.append(title,customize,suggestion,workspace);
 const status=document.createElement('span');
 status.setAttribute('role','status');
 tools.after(status);
 function renderTools(){
  const sorted=choices.slice().sort((a,b)=>Number(prefs.pins.includes(b.pathname))-Number(prefs.pins.includes(a.pathname)));
  for(const host of [tools,workspace]){
   host.replaceChildren();
   for(const link of sorted){
    const path=link.pathname,pinned=prefs.pins.includes(path);
    const row=document.createElement('div');
    const pin=button(pinned?'★':'☆','Pin '+link.textContent,()=>{
     const pins=pinned?prefs.pins.filter(x=>x!==path):[...prefs.pins,path];
     if(!save({...prefs,pins},host===tools?status:byId('desk-status')))return;
     host.querySelector('button[data-path="'+path+'"]').focus({preventScroll:true});
    });
    pin.dataset.path=path;
    pin.title=pinned?'Unpin':'Pin to front';
    pin.setAttribute('aria-pressed',String(pinned));
    row.append(link.cloneNode(true),pin);host.append(row);
   }
  }
  recommend();
 }
 function recommend(){
  const next=choices.find(a=>prefs.pins.includes(a.pathname));
  const pending=document.querySelectorAll('#daily-task-list input[type=checkbox]:not(:checked)').length;
  suggestion.href=pending?'/daily/tasks':next?.pathname||'/academy';
  suggestion.textContent=pending?'Review open tasks →':next?'Open '+next.textContent+' →':'Explore learning paths →';
 }
 function apply(){
  theme();clock();
  renderTools();
  for(const id of prefs.order){
   const link=links.get(id);link.hidden=prefs.hidden.includes(id);grid.append(link);
  }
  let last=anchor;
  for(const id of prefs.sections)for(const node of groups.get(id)){
   node.classList.toggle('desk-off',prefs.hidden.includes(id));last.after(node);last=node;
  }
  const list=byId('desk-sites');list.replaceChildren();
  if(!prefs.sites.length)list.textContent='Save a website here to open it from this device.';
  for(const url of prefs.sites){
   const row=document.createElement('div'),a=document.createElement('a');
   a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=url.slice(8).replace(/\/$/,'');a.title=url;
   row.append(a,button('×','Remove '+url,()=>save({...prefs,sites:prefs.sites.filter(x=>x!==url)},byId('desk-status'))));list.append(row);
  }
 }
 byId('desk-add').onsubmit=e=>{
  e.preventDefault();const field=byId('desk-url'),out=byId('desk-status');
  if(!safeSite(field.value)){out.textContent='Enter an HTTPS address without a username or password.';return}
  const url=new URL(field.value).href;
  if(prefs.sites.includes(url)){out.textContent='Already saved.';return}
  if(prefs.sites.length>=12){out.textContent='Remove a website before adding another.';return}
  if(save({...prefs,sites:[...prefs.sites,url]},out))field.value='';
 };
 let draft;
 function draw(field){
  const root=byId('desk-'+field);root.replaceChildren();
  const ids=draft[field];
  function move(from,to){
   if(from===to||to<0||to>=ids.length)return;
   ids.splice(to,0,ids.splice(from,1)[0]);draw(field);root.children[to].querySelector('input').focus();
  }
  ids.forEach((id,i)=>{
   const title=links.get(id)?.textContent.trim()||groups.get(id)[0].querySelector('h2').textContent;
   const row=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input');
   check.type='checkbox';check.checked=!draft.hidden.includes(id);
   check.onchange=()=>{draft.hidden=draft.hidden.filter(x=>x!==id);if(!check.checked)draft.hidden.push(id)};
   label.append(check,title);
   const up=button('↑','Move '+title+' up',()=>move(i,i-1)),down=button('↓','Move '+title+' down',()=>move(i,i+1));
   up.disabled=i===0;down.disabled=i===ids.length-1;
   row.draggable=true;row.ondragstart=e=>e.dataTransfer.setData('application/x-connect-'+field,String(i));
   row.ondragover=e=>e.preventDefault();
   row.ondrop=e=>{e.preventDefault();const index=e.dataTransfer.getData('application/x-connect-'+field);if(/^\d+$/.test(index))move(Number(index),i)};
   row.append(label,up,down);root.append(row);
  });
 }
 function edit(value){
  draft=normalize(value);
  byId('desk-name').value=draft.name;byId('desk-theme').value=draft.theme;
  byId('desk-error').textContent='';draw('order');draw('sections');
 }
 byId('desk-edit').onclick=()=>{edit(prefs);panel.showModal();panel.scrollTop=0};
 byId('desk-cancel').onclick=()=>panel.close();
 byId('desk-reset').onclick=()=>edit({...defaults(),pins:prefs.pins,sites:prefs.sites});
 byId('desk-form').onsubmit=e=>{
  e.preventDefault();const out=byId('desk-error');
  if(draft.order.every(id=>draft.hidden.includes(id))){out.textContent='Keep at least one shortcut visible.';return}
  draft.name=byId('desk-name').value.trim();draft.theme=byId('desk-theme').value;
  if(save(draft,out))panel.close();
 };
 function summary(){
  recommend();
  const checks=[...document.querySelectorAll('#daily-task-list input[type=checkbox]')];
  byId('desk-tasks').textContent=checks.length?checks.filter(c=>!c.checked).length+' open tasks':'Add a task';
  byId('desk-focus').textContent='Focus · '+byId('daily-timer').textContent;
  byId('desk-note').textContent=byId('daily-note').value?'Open saved note':'Write a note';
 }
 for(const id of ['daily-task-list','daily-timer'])new MutationObserver(summary).observe(byId(id),{childList:true,subtree:true});
 byId('daily-note').addEventListener('input',summary);
 summary();apply();
})();
