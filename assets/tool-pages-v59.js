'use strict';
/* Dedicated tool and course routes. All processing stays in the existing modules. */
(()=>{
 const root=document.documentElement,$=id=>document.getElementById(id);
 const homeTitle=document.title;
 const homeDescription=document.querySelector('meta[name="description"]')?.content||'';
 const homeOgTitle=document.querySelector('meta[property="og:title"]')?.content||'';
 const homeOgDescription=document.querySelector('meta[property="og:description"]')?.content||'';
 let tools=[];
 try{const value=JSON.parse($('connect-tool-route-catalog')?.textContent||'{}');tools=Array.isArray(value.tools)?value.tools:[];}catch{}
 const byPath=new Map(tools.map(t=>[t.path,t])),byId=new Map(tools.map(t=>[t.id,t]));
 const areas=new Set(['tools','convert','qr','ai','daily','pc','network']);
 const categories={tools:'Browser tools',convert:'File converters',qr:'QR Studio',ai:'AI Studio',daily:'Daily Desk',pc:'Windows & Office',network:'Internet utilities'};
 let courses=[];try{const x=JSON.parse($('hub-offline-catalog')?.textContent||'{}');courses=Array.isArray(x.courses)?x.courses.filter(c=>c&&typeof c.id==='string'&&typeof c.title==='string'):[];}catch{}
 const byCourse=new Map(courses.map(c=>['/academy/course/'+c.id,c]));
 const el=(tag,cls,content)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(content!=null)x.textContent=content;return x;};
 function path(){return '/'+location.pathname.split('/').filter(Boolean).join('/');}
 function ancestors(target,page){
  let node=target;
  while(node&&node!==page){node.classList.add('tool59-branch');node=node.parentElement;}
 }
 function clear(){
  for(const el of document.querySelectorAll('.tool59-hidden,.tool59-branch,.tool59-selected'))el.classList.remove('tool59-hidden','tool59-branch','tool59-selected');
  root.removeAttribute('data-connect-tool-route');root.removeAttribute('data-connect-tool-directory');root.removeAttribute('data-connect-course-route');
  const suite=document.getElementById('convert72-suite');const dir=document.getElementById('connect-tool59-directory');if(suite&&dir&&dir.contains(suite))document.getElementById('page-convert')?.prepend(suite);
  for(const id of ['connect-tool59-hero','connect-tool59-related','connect-tool59-directory'])$(id)?.remove();
  document.querySelectorAll('.tool59-related').forEach(n=>n.remove());
 }
 function relatedList(tool){
  const nav=el('nav','tool59-related');nav.id='connect-tool59-related';nav.setAttribute('aria-label','Related tools');
  nav.append(el('span','', 'Related tools'));
  const related=tools.filter(t=>t.group===tool.group&&t.id!==tool.id).slice(0,5);
  for(const other of related){const a=el('a','',other.title+' ↗');a.href=other.path;nav.append(a);}
  return nav;
 }
 function intro(page,{title,description,base,course=false}){
  let hero=$('connect-tool59-hero');
  if(!hero){hero=el('section','tool59-hero');hero.id='connect-tool59-hero';page.prepend(hero);}
  else{hero.replaceChildren();}
  const breadcrumbs=el('nav','tool59-breadcrumb');breadcrumbs.setAttribute('aria-label','Breadcrumb');
  const back=el('a','','Home');back.href='/';const category=el('a','',categories[base]||'Learn');category.href=course?'/academy':'/'+base;if(base==='tools')category.dataset.toolsNoSheet='true';
  breadcrumbs.append(back,el('span','', '›'),category,el('span','', '›'),el('span','',title));
  hero.append(breadcrumbs,el('div','overline',course?'YOUR FOCUSED CLASSROOM':'ONE TOOL · ONE WORKSPACE'),el('h1','',title),el('p','',description));
  return hero;
 }
 function suppressOtherTopLevel(page){
  for(const child of page.children){
   if(!child.classList.contains('tool59-branch')&&child.id!=='connect-tool59-hero'&&child.id!=='connect-tool59-related')child.classList.add('tool59-hidden');
  }
 }
 function applyTool(tool){
  root.dataset.connectToolRoute=tool.id;
  const page=$('page-'+tool.section);if(!page)return;
  page.hidden=false;
  intro(page,{title:tool.title,description:tool.description+'.',base:tool.section});
  let selected=null;
  if(tool.mode==='quick'){
   const candidate=$('qt-active-tool');
   window.dispatchEvent(new CustomEvent('connect:open-tool',{detail:{id:tool.target}}));
   const current=candidate?.querySelector('.tool-card');
   if(!current||current.dataset.toolsId!==tool.target){
    const fallbackSelectors={compress:'#image-file',password:'#password-output',text:'#text-content',units:'#conv-mode',csv:'#csv-content',json:'#hub-json-input',encode:'#hub-encode-input',hash:'#hub-hash-input',uuid:'#hub-uuid-output',qr:'.hub-qr-card',contrast:'.hub-contrast-card'};
    const source=$('hub-tools-source'),selector=fallbackSelectors[tool.target];
    const recovered=selector?source?.querySelector(selector)?.closest('.tool-card'):null;
    if(recovered&&candidate){candidate.replaceChildren(recovered);recovered.dataset.toolsId=tool.target;}
   }
   selected=candidate?.querySelector('.tool-card')?candidate:null;
  }else if(tool.mode==='tab'){
   const tab=$(tool.target);tab?.click();
   selected=$(tool.target.replace('-tab-','-pane-'));
   if(selected){
    selected.hidden=false;
    const all=selected.parentElement?.querySelectorAll('[role="tabpanel"]')||[];
    all.forEach(panel=>{if(panel!==selected)panel.hidden=true;});
    if(tab){tab.setAttribute('aria-selected','true');tab.classList.add('is-selected','active');}
   }
  }else if(tool.mode==='qr'){
   document.querySelector('[data-qr-type="'+tool.target+'"]')?.click();
   selected=page.querySelector('.qr-workbench');
  }else if(tool.mode==='office'){
   const pick=$(tool.target);if(pick){pick.value='office-account';pick.dispatchEvent(new Event('change',{bubbles:true}));}
   selected=pick?.closest('.hub-panel')||pick?.parentElement;
   $('office-activation-help')?.classList.add('tool59-branch');
  }else if(tool.mode==='expand'){
   selected=$(tool.target)?.closest('details')||$(tool.target);
   if(selected?.tagName==='DETAILS')selected.open=true;
  }else{
   selected=$(tool.target);
   if(tool.section==='daily')selected=selected?.closest('.daily-panel')||selected;
   if(tool.section==='pc')selected=selected?.closest('.hub-panel,.connect-mas-command,.ct54-office-help,.win-deep-dive,.hub-activation-scripts')||selected;
  }
  if(!selected){
   console.warn('Tool workspace not available:',tool.id);
   const hero=$('connect-tool59-hero');
   const warning=el('div','tool60-recovery');
   warning.setAttribute('role','status');
   warning.append(el('strong','','This tool did not finish loading.'));
   warning.append(el('p','','Try reloading this page. If it is still unavailable, choose another related tool.'));
   const retry=el('button','tool60-retry','↻ Reload tool');retry.type='button';retry.addEventListener('click',()=>location.reload());
   warning.append(retry);hero?.append(warning);
   suppressOtherTopLevel(page);
   const related=relatedList(tool);page.insertBefore(related,hero?.nextSibling||page.firstChild);
   return;
  }
  selected.hidden=false;
  let disclosure=selected.closest('details');while(disclosure){disclosure.open=true;disclosure=disclosure.parentElement?.closest('details');}
  selected.classList.add('tool59-selected');
  ancestors(selected,page);
  if(tool.section==='daily'){
   page.querySelectorAll('.daily-panel').forEach(panel=>{if(panel!==selected)panel.classList.add('tool59-hidden');});
   const extended=page.querySelector('.daily-extended');
   if(extended&&!extended.contains(selected))extended.classList.add('tool59-hidden');
  }
  if(tool.section==='tools'){
   page.querySelectorAll('.qt-library,.qt-bottom-links,.qt-workspace-footer,.qt-workspace-header').forEach(n=>n.classList.add('tool59-hidden'));
   const toolsControls=$('hub-tools-controls');toolsControls?.classList.add('tool59-branch');toolsControls && (toolsControls.hidden=false);
  }
  if(tool.section==='convert'){
   page.querySelector('.convert-rail')?.classList.add('tool59-hidden');
   page.querySelectorAll('.convert-panel').forEach(panel=>{if(panel!==selected)panel.classList.add('tool59-hidden');});
  }
  if(tool.section==='ai'){
   page.querySelector('.ai-tool-tabs')?.classList.add('tool59-hidden');
   page.querySelectorAll('[id^="ai-pane-"]').forEach(pane=>{if(pane!==selected)pane.classList.add('tool59-hidden');});
   page.querySelector('.puter-auth')?.classList.add('tool59-branch');
   page.querySelector('.puter-help')?.classList.add('tool59-branch');
   page.querySelector('.ai-info')?.classList.add('tool59-branch');
  }
  if(tool.section==='qr'){
   page.querySelector('.qr-type-tabs')?.classList.add('tool59-hidden');
   const form=$('qr-design'),steps=form?[...form.children].filter(x=>x.classList?.contains('qr-step')):[];
   const heading=$('qr-content')?.querySelector('h3');if(heading)heading.textContent='Enter the details';
   if(steps.length>2&&!form.querySelector('.tool59-qr-advanced')){
    const advanced=el('details','tool59-qr-advanced'),summary=el('summary','','Customize colors, patterns & logo');advanced.open=false;
    const body=el('div','tool59-qr-advanced-body');advanced.append(summary,body);
    steps[2].before(advanced);steps.slice(2).forEach(step=>body.append(step));
   }

  }
  suppressOtherTopLevel(page);
  const related=relatedList(tool);page.append(related);
  const hero=$('connect-tool59-hero');
  hero.dataset.group=tool.group;
  const badge=el('img','bench-icon');
  badge.alt='';badge.width=64;badge.height=64;badge.src='/assets/connect-visuals/'+tool.group+'.webp';
  hero.prepend(badge);
  const rail=el('div','bench-actions');
  const jump=el('button','','Start ↓');
  jump.type='button';jump.onclick=()=>{
   const candidates=[...selected.querySelectorAll('input,textarea,select,button')].filter(n=>!n.disabled&&n.getClientRects().length&&!n.closest('.tool62-workspace'));
   const field=candidates.find(n=>n.closest('#qr-content'))||candidates.find(n=>n.matches('textarea:not([readonly]),input:not([type=hidden]),select'))||candidates[0];
   (field||selected).scrollIntoView({block:'center'});
   field?.focus({preventScroll:true});
  };
  const help=el('button','','How to use');help.type='button';
  help.onclick=()=>{
   const guide=page.querySelector('.tool61-guide');
   if(guide){guide.open=true;guide.scrollIntoView({block:'center'});guide.querySelector('summary').focus({preventScroll:true})}
  };
  rail.append(jump,help);hero.append(rail);
  window.ConnectBench?.mount(hero);

  /* For PHP-served pages, intro/related already appeared server-side. We normalize
     them in the client so the same result appears after History API transitions. */
 }
 const bookmarkKey='connect.tools.bookmarks61';
 function readBookmarks(){
  try{
   const ids=JSON.parse(localStorage.getItem(bookmarkKey)||'[]');
   return Array.isArray(ids)?ids:[];
  }catch{return [];}
 }
 function toggleBookmark(tool){
  const ids=readBookmarks(),active=!ids.includes(tool.id);
  const next=active?[tool.id,...ids]:ids.filter(id=>id!==tool.id);
  try{localStorage.setItem(bookmarkKey,JSON.stringify(next));return active;}
  catch{return null;}
 }
 function refreshBookmarks(){
  $('connect-tool59-directory')?.dispatchEvent(new Event('refresh-bookmarks'));
 }
 window.addEventListener('storage',event=>{if(!event.key||event.key===bookmarkKey)refreshBookmarks();});
 window.addEventListener('pageshow',event=>{if(event.persisted)refreshBookmarks();});
 function directory(area){
  const page=$('page-'+area);if(!page)return;
  root.dataset.connectToolDirectory=area;
  const catalog=area==='tools'?tools:tools.filter(t=>t.section===area);
  if(!catalog.length)return;
  page.hidden=false;
  let block=$('connect-tool59-directory');
  if(!block){block=el('section','tool59-directory');block.id='connect-tool59-directory';page.prepend(block);}
  const title=area==='tools'?'Tool library':(categories[area]||'Tools');
  const pkDirectory=page.querySelector('.pk-directory');
  const leads={
   daily:'Organize tasks, take notes and focus on one thing at a time.',
   pc:'Find setup guides, licensing help and tools for your Windows PC.',
   network:'Check your connection and troubleshoot common network issues.',
   tools:'Search all tools or choose a category. Star a tool to keep it on this device.',
   convert:'Choose a format to start working with images, documents or media.',
   qr:'Create a code for a link, contact, Wi-Fi network or message.',
   ai:'Choose a creative tool or open Writing Desk for local editing.'
  };
  block.replaceChildren(el('div','overline','VWEB.DEV CONNECT'),el('h1','',title),el('p','',leads[area]));
  if(area!=='tools'){
   const art=el('img','directory-art');
   art.src='/assets/connect-visuals/'+area+'.webp';
   art.alt='';art.width=96;art.height=96;art.decoding='async';art.loading='lazy';
   block.prepend(art);
  }
  const names={quick:'Everyday',developer:'Developer',design:'Design',files:'Files & Media',qr:'QR Studio',ai:'AI Studio',daily:'Daily Desk',activation:'Activation',system:'Windows & Internet'};
  const groups=[...new Set(catalog.map(item=>item.group))];
  const params=new URLSearchParams(location.search);
  let selected=area==='tools'&&groups.includes(params.get('category'))?params.get('category'):'all';
  let savedOnly=params.get('saved')==='1',limit=12;
  const form=el('form','tool60-search');
  form.setAttribute('role','search');
  const input=el('input','tool60-search-input');
  input.type='search';input.id='tool60-search-input';input.autocomplete='off';
  input.placeholder='Search tools';input.maxLength=100;
  input.setAttribute('aria-label','Search '+title);
  input.value=(params.get('q')||'').slice(0,100);
  const saved=el('button','directory-saved');saved.type='button';
  const sort=el('select','directory-sort');sort.setAttribute('aria-label','Sort tools');
  sort.add(new Option('Default','default'));sort.add(new Option('Name A–Z','az'));sort.add(new Option('Name Z–A','za'));
  if(['az','za'].includes(params.get('sort')))sort.value=params.get('sort');
  form.append(input,saved,sort);
  if(area==='tools'||area==='daily'){
   const pk=el('a','button primary','Pakistan tools · PKR, Urdu & documents ↗');
   pk.href='/pakistan.html';block.append(pk);if(pkDirectory)block.after(pkDirectory);
  }
  if(area==='ai'){
   const desk=el('a','button primary','Open Writing Desk ↗');
   desk.href='/writing.html';
   block.append(desk,el('p','','Write, summarize and build resumes locally. No Puter sign-in required.'));
  }
  if(area==='convert'){const suite=$('convert72-suite');if(suite)block.append(suite);}
  const chips=el('div','tool60-filters');
  const picker=el('select','directory-category');picker.setAttribute('aria-label','Tool category');
  const summary=el('div','directory-summary');
  const status=el('span','tool60-result-count');status.setAttribute('role','status');
  const reset=el('button','directory-reset','Reset filters');reset.type='button';
  summary.append(status,reset);
  const grid=el('div','tool59-directory-grid');
  const more=el('button','tool60-load-more');more.type='button';
  block.append(form);
  const controls=el('div','directory-layout');
  const view=el('button');view.type='button';
  const mode=compact=>{
   block.classList.toggle('bench-list',compact);
   view.textContent=compact?'▦ Grid view':'☰ List view';
   view.setAttribute('aria-label',compact?'Show grid view':'Show list view');
  };
  try{mode(localStorage.getItem('connect.layout')==='list')}catch{mode(false)}
  view.onclick=()=>{
   mode(!block.classList.contains('bench-list'));
   try{localStorage.setItem('connect.layout',block.classList.contains('bench-list')?'list':'grid')}catch{}
  };
  controls.append(view);block.append(controls);
  const shortcuts=el('div','bench-suggestions');
  const prompts={tools:['Merge PDF','Compress image','WiFi','JSON'],daily:['Tasks','Timer','Currency'],convert:['Image','PDF','Audio','Video'],qr:['WiFi','Website','Contact'],ai:['Chat','Image','Video'],pc:['Windows','Office']};
  for(const text of prompts[area]||[]){
   const choice=el('button','',text);choice.type='button';
   choice.onclick=()=>{input.value=text;selected='all';savedOnly=false;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()};
   shortcuts.append(choice);
  }
  controls.prepend(shortcuts);

  if(area==='tools'){
   for(const key of ['all',...groups]){
    const label=key==='all'?'All categories':names[key];
    const button=el('button','tool60-chip',label);
    button.type='button';button.dataset.group=key;
    if(key!=='all')button.prepend(artwork(key));
    button.addEventListener('click',()=>{selected=key;filter();});
    chips.append(button);
    picker.add(new Option(label,key));
   }
   picker.addEventListener('change',()=>{selected=picker.value;filter();});
   block.append(chips,picker);
  }
  block.append(summary,grid,more);
  const illustrations={
   'text-studio':'practice','unit-converter':'convert','image-compressor':'files','csv-to-json':'excel',
   'color-contrast-checker':'design',image:'design',pdf:'files',audio:'convert',video:'play','qr-generator':'qr',
   website:'service-build',wifi:'network',contact:'account',event:'daily',designer:'design',chat:'ai',captions:'practice',
   tasks:'daily',notes:'files','focus-timer':'quick','currency-converter':'service-commerce','text-toolkit':'practice',
   'password-generator':'activation','notes-backup':'dashboard',dictionary:'academy','book-search':'academy',
   calculator:'excel','seo-snippet-checker':'developer','office-activation':'excel','license-diagnostics':'system',
   'winget-installer':'apps','windows-help':'pc','speed-test':'network'
  };
  function artwork(key){
   const art=el('img','category-art');
   art.src='/assets/connect-visuals/'+key+'.webp';
   art.alt='';art.width=36;art.height=36;art.decoding='async';art.loading='lazy';
   return art;
  }
  function filter(){
   const url=new URL(location.href);
   const values={q:input.value.trim(),category:selected==='all'?'':selected,sort:sort.value==='default'?'':sort.value,saved:savedOnly?'1':''};
   for(const [key,value] of Object.entries(values)){
    if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
   }
   limit=12;render();
   if(url.href!==location.href)history.replaceState(history.state,'',url);
  }
  function render(){
   const marks=readBookmarks();
   const count=catalog.filter(t=>marks.includes(t.id)).length;
   saved.textContent='★ Saved ('+count+')';saved.setAttribute('aria-pressed',String(savedOnly));
   picker.value=selected;
   for(const chip of chips.children)chip.setAttribute('aria-pressed',String(chip.dataset.group===selected));
   const normalize=value=>value.toLowerCase().replace(/[\W_]+/g,' ').trim();
   const words=normalize(input.value).split(' ').filter(Boolean);
   const aliases={qr:'qrcode scan barcode',files:'file converter',activation:'microsoft license',developer:'code developer'};
   const items=catalog.filter(t=>{
    if(savedOnly&&!marks.includes(t.id)||selected!=='all'&&t.group!==selected)return false;
    const terms={'pdf':'merge pdf split combine pages','image':'compress image resize photo jpg webp','image-compressor':'compress image photo size','wifi':'wifi wireless','focus-timer':'timer pomodoro','tasks':'tasks checklist','json-formatter':'pretty print json validate','currency-converter':'currency exchange rate'};
    const text=normalize([terms[t.slug],t.title,t.description,t.id,t.slug,t.section,t.path,t.group,names[t.group],aliases[t.group]].join(' '));
    return words.every(word=>text.includes(word));
   });
   if(sort.value!=='default')items.sort((a,b)=>a.title.localeCompare(b.title,'en')*(sort.value==='za'?-1:1));
   status.textContent=items.length===1?'1 tool':items.length+' tools';
   reset.hidden=!input.value&&!savedOnly&&selected==='all'&&sort.value==='default';
   grid.replaceChildren();
   for(const item of items.slice(0,limit)){
    const card=el('article','directory-card');
    const a=el('a','tool59-directory-item');a.href=item.path;
    const category=el('span','directory-label',names[item.group]);
    category.prepend(artwork(illustrations[item.slug]||item.group));
    a.append(category,el('strong','',item.title),el('small','',item.description),el('span','bench-open','Open tool ↗'));
    const star=el('button','directory-star');star.type='button';
    const marked=marks.includes(item.id);
    star.setAttribute('aria-pressed',String(marked));
    star.textContent=marked?'★':'☆';
    star.title=(marked?'Unsave ':'Save ')+item.title;
    star.setAttribute('aria-label','Save '+item.title);
    star.addEventListener('click',()=>{
     const active=toggleBookmark(item);
     if(active===null){status.textContent='Can’t save on this device. Check browser storage.';return;}
     const index=[...grid.children].indexOf(card);
     render();
     (grid.children[Math.min(index,grid.children.length-1)]?.querySelector('button')||saved).focus({preventScroll:true});
     status.textContent=item.title+(active?' saved on this device':' removed from saved tools');
    });
    card.append(a,star);grid.append(card);
   }
   if(!items.length)grid.append(el('p','tool60-empty',savedOnly&&!count?'No saved tools here yet. Turn off Saved and select a star to save a tool on this device.':'No matches. Try a different search or reset the filters.'));
   more.hidden=items.length<=limit;
   more.textContent='Show '+Math.min(12,Math.max(0,items.length-limit))+' more tools ↓';
  }
  form.addEventListener('submit',event=>{event.preventDefault();grid.querySelector('a')?.click();});
  reset.addEventListener('click',()=>{input.value='';selected='all';savedOnly=false;sort.value='default';filter();input.focus();});
  saved.addEventListener('click',()=>{savedOnly=!savedOnly;filter();});
  input.addEventListener('input',filter);
  sort.addEventListener('change',filter);
  more.addEventListener('click',()=>{
   const first=limit;limit+=12;render();grid.children[first]?.querySelector('a').focus();
  });
  block.addEventListener('refresh-bookmarks',render);
  render();
  for(const child of page.children){if(child!==block && child!==pkDirectory)child.classList.add('tool59-hidden');}
 }
 function applyCourse(course){
  const page=$('page-academy');if(!page)return;
  root.dataset.connectCourseRoute=course.id;
  page.hidden=false;
  intro(page,{title:course.title,description:(course.description||'Creator-led learning path.')+' Progress, notes and quizzes stay on this device.',base:'academy',course:true});
  window.dispatchEvent(new CustomEvent('connect:select-course',{detail:{id:course.id}}));
  window.dispatchEvent(new Event('connect:lms-classroom'));
  const classroom=$('lms-view-classroom');
  if(!classroom)return;
  classroom.hidden=false;classroom.classList.add('tool59-selected');
  ancestors(classroom,page);
  suppressOtherTopLevel(page);
 }
 function syncHead(title,description,current){
  const canonical=document.querySelector('link[rel="canonical"]');
  if(canonical)canonical.href=location.origin+current;
  if(title)document.title=title;
  const values={'meta[name="description"]':description,'meta[property="og:title"]':title,'meta[property="og:description"]':description,'meta[property="og:url"]':location.origin+current};
  for(const [selector,value] of Object.entries(values)){const tag=document.querySelector(selector);if(tag&&value)tag.setAttribute('content',value);}
 }
 function update(){
  const current=path();
  const requested=byPath.get(current),course=byCourse.get(current);
  const base=current.split('/')[1]||'';
  const legacyId=new URLSearchParams(location.search).get('tool');
  if(!requested&&legacyId&&byId.has(legacyId)&&current==='/'+byId.get(legacyId).section){
   const target=byId.get(legacyId);
   history.replaceState(null,'',target.path+location.hash);
   update();return;
  }
  clear();
  if(requested){
   const prefix=requested.section==='ai'?'AI Studio':(requested.section==='pc'?'Windows & Office Guide':'Online Tool');
   syncHead(requested.title+' — '+prefix+' | VWEB.DEV Connect',requested.description+'. Open a dedicated workspace on VWEB.DEV Connect.',current);
   applyTool(requested);
  }else if(course){
   syncHead(course.title+' — Free Course | VWEB.DEV Connect',course.description||'Creator-led learning path with local progress tracking.',current);
   applyCourse(course);
  }else if(areas.has(base)&&current==='/'+base){
   const canonical=document.querySelector('link[rel="canonical"]');
   if(!canonical||new URL(canonical.href,location.origin).pathname!==current)syncHead((categories[base]||'Tools')+' | VWEB.DEV Connect','Browse individual online tools and open a focused workspace.',current);
   directory(base);
  }else{
   // Restore the original page metadata after leaving a dedicated tool or course.
   if(current==='/'){
     document.title=homeTitle;
     for(const [selector,value] of [['meta[name="description"]',homeDescription],['meta[property="og:title"]',homeOgTitle],['meta[property="og:description"]',homeOgDescription]]){
       const tag=document.querySelector(selector);if(tag&&value)tag.setAttribute('content',value);
     }
   }
   const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=location.origin+current;
   const ogUrl=document.querySelector('meta[property="og:url"]');if(ogUrl)ogUrl.content=location.origin+current;
  }
 }
 const registry={tools,byId,readBookmarks,toggleBookmark,getPath:id=>byId.get(id)?.path||null,getByPath:p=>byPath.get(p)||null,update};
 window.ConnectToolRoutes=registry;
 window.addEventListener('popstate',update);
 window.addEventListener('hashchange',()=>{if(!location.hash||location.hash==='#')update();});
 update();
})();
