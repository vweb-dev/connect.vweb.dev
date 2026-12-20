'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const make=(tag,cls,text)=>{
  const node=document.createElement(tag);
  node.className=cls;
  if(text)node.textContent=text;
  if(tag==='button')node.type='button';
  return node;
 };
 const root=document.documentElement;
 function addJump(container){
  const skip=make('button','bench-jump','Jump to results ↓');
  const results=container.querySelector('#review,#totals,#result,#preview174');
  if(!results)return;
  skip.onclick=()=>{
   const target=results.hidden?container.querySelector('#art174'):results;
   target?.scrollIntoView({block:'center'});
   if(target){if(!target.hasAttribute('tabindex')&&!target.matches('input,textarea'))target.tabIndex=-1;target.focus({preventScroll:true})}
  };
  if(results.id==='preview174'){
   const sync=()=>{skip.textContent=results.hidden?'Choose image ↓':'Preview image ↓'};
   new MutationObserver(sync).observe(results,{attributes:true,attributeFilter:['hidden']});sync();
  }else if(results.id==='review')skip.textContent='Review brief ↓';
  else if(results.id==='totals')skip.textContent='Compare costs ↓';
  container.querySelector('.bench-special').prepend(skip);
 }
 let previous;
 function focusMode(on){
  root.classList.toggle('bench-focus',on);
  if(on){
   previous=document.activeElement;
   exit.hidden=false;
   exit.focus({preventScroll:true});
   const panel=document.querySelector('.tool59-selected,connect-workspace #work,connect-workspace .desk,connect-workspace main');
   panel?.scrollIntoView({block:'start'});
  }else{
   exit.hidden=true;
   if(previous?.isConnected)previous.focus();
  }
 }
 const exit=make('button','bench-exit','Exit focus · Esc');
 exit.hidden=true;exit.onclick=()=>focusMode(false);document.body.append(exit);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!exit.hidden&&!document.querySelector('dialog[open]'))focusMode(false);
 });
 window.addEventListener('popstate',()=>{if(!exit.hidden)focusMode(false)});
 function focusButton(){
  const el=make('button','bench-focus-btn','Focus');
  el.title='Hide extra navigation while you work';el.onclick=()=>focusMode(true);return el;
 }
 function mount(hero){
  const rail=hero?.querySelector('.bench-actions');
  if(!rail||rail.querySelector('.bench-focus-btn'))return;
  rail.append(focusButton());
  const active=hero.parentElement.querySelector('.tool59-selected');
  const editor=active?.querySelector('#hub-json-input,#hub-encode-input,#hub-hash-input,#csv-content,#text-content');
  if(editor&&!editor.parentElement.querySelector('.bench-editor')){
   const tools=make('div','bench-editor');
   const info=make('span','bench-count');
   const erase=make('button','','Clear');
   const restore=make('button','','Undo clear');
   let last='';
   restore.hidden=true;
   const update=()=>{
    const length=editor.value.length;
    const lines=editor.value.split('\n').length;
    info.textContent=length.toLocaleString()+(length===1?' character':' characters')+' · '+lines+(lines===1?' line':' lines');
    erase.disabled=!length;
    if(length){last='';restore.hidden=true}
   };
   const write=value=>{
    editor.value=value;editor.dispatchEvent(new Event('input',{bubbles:true}));editor.focus();
   };
   erase.onclick=()=>{last=editor.value;restore.hidden=false;write('')};
   restore.onclick=()=>write(last);
   editor.addEventListener('input',update);
   tools.append(info,erase,restore);editor.after(tools);update();
   const output=editor.parentElement.querySelector('textarea[readonly],#csv-result');
   if(output){
    editor.parentElement.classList.add('bench-pair');
    editor.classList.add('bench-source');output.classList.add('bench-result');
    const label=editor.parentElement.querySelector('label[for="'+output.id+'"]')||make('label','','Result');
    if(!label.isConnected){label.htmlFor=output.id;output.before(label)}
    label.classList.add('bench-caption');
   }
  }
  if(active?.matches('.qr-workbench')){
   const view=make('button','','Preview ↓');
   view.onclick=()=>active.querySelector('.qr-preview-card')?.scrollIntoView({block:'start'});
   rail.append(view);
  }
  let catalog=[];
  try{
   const data=JSON.parse($('connect-tool-route-catalog')?.textContent||'{}');
   if(Array.isArray(data.tools))catalog=data.tools;
  }catch{/* Keep the active tool usable without navigation data. */}
  const current=catalog.find(t=>t.path===location.pathname);
  if(current){
   const peers=catalog.filter(t=>t.section===current.section&&t.path!==current.path);
   if(peers.length){
    const nav=make('nav','bench-related');
    nav.setAttribute('aria-label','Related tools');
    for(const tool of peers){
     const link=make('a','',tool.title);
     link.href=tool.path;
     nav.append(link);
    }
    hero.append(nav);
   }
  }
  const more=make('details','bench-more');
  more.append(make('summary','','Save & share'));
  rail.append(more);
  if(active?.matches('.qr-workbench'))more.append(rail.children[1]);
  const collect=()=>{
   const favorite=hero.querySelector(':scope > #connect30-favorite-current');
   if(favorite)more.append(favorite);
   const toolbar=hero.querySelector(':scope > .tool61-toolbar');
   if(toolbar){
    const notice=toolbar.querySelector('.tool61-privacy');
    if(notice)hero.append(notice);
    more.append(toolbar);
    const example=Array.from(toolbar.querySelectorAll('button')).find(b=>b.textContent.includes('Try example'));
    const editorBar=active?.querySelector('.bench-editor');
    if(example&&editorBar){
     editorBar.querySelector('.bench-try')?.remove();
     const sample=make('button','bench-try','Try example');
     sample.onclick=()=>example.click();
     editorBar.append(sample);
    }
   }
   for(const n of hero.querySelectorAll(':scope > .tool61-privacy:not(:last-child)'))n.remove();
  };
  const page=hero.parentElement;
  for(const id of ['c31-tools','c31-qr']){
   const promo=$(id);if(promo?.parentElement===page)page.append(promo);
  }
  collect();
  new MutationObserver(collect).observe(hero,{childList:true});
 }
 window.ConnectBench={mount};
 function specialist(){
  const main=document.querySelector('connect-workspace main');
  if(!main)return;
  const bar=make('div','bench-actions bench-special');
  const copy=make('button','','Copy link');
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(location.href);copy.textContent='Link copied'}
   catch{copy.textContent='Use browser share'}
   setTimeout(()=>copy.textContent='Copy link',2000);
  };
  bar.append(focusButton(),copy);
  const list=$('picker')||$('modes');
  if(list){
   const panel=make('details','bench-picker');
   const toggle=make('summary','','Choose tool');
   const filter=main.querySelector('.pk-filter');
   list.before(panel);panel.append(toggle);
   if(filter)panel.append(filter);
   panel.append(list);
   const label=()=>{toggle.textContent=(list.querySelector('[aria-pressed=true],.active')?.textContent||'Tools')+' · Switch tool'};
   list.addEventListener('click',e=>{
    if(!e.target.closest('button'))return;
    panel.open=false;
    toggle.focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
   });
   new MutationObserver(label).observe(list,{subtree:true,attributes:true,attributeFilter:['aria-pressed','class'],childList:true});
   panel.open=location.pathname.endsWith('.html')&&!location.hash;
   label();
   panel.before(bar);
  }else main.prepend(bar);
  addJump(main);
  if($('answer')){
   const answer=$('answer');
   const side=make('div','bench-output');
   answer.before(side);side.append(answer,$('actions'),$('notice'));
   const breakdown=make('div','bench-breakdown');
   breakdown.setAttribute('aria-hidden','true');
   answer.after(breakdown);
   const render=()=>{
    const lines=answer.textContent.split('\n');
    const show=lines.length>1&&lines.every(line=>line.includes(' · '));
    answer.classList.toggle('bench-readable',show);
    breakdown.replaceChildren();
    if(!show)return;
    for(const line of lines){
     const [key,...values]=line.split(' · ');
     const row=make('div','bench-line');
     row.append(make('span','',key),make('strong','',values.join(' · ')));
     breakdown.append(row);
    }
   };
   new MutationObserver(render).observe(answer,{childList:true,subtree:true,characterData:true});
   render();
   const sheet=$('sheet');
   if(sheet){
    const preview=make('button','bench-preview','View preview ↓');
    preview.onclick=()=>sheet.scrollIntoView({block:'start'});
    const sync=()=>{
     preview.hidden=sheet.hidden;
     if(!sheet.hidden&&sheet.parentNode!==side)side.prepend(sheet);
     if(sheet.hidden&&sheet.parentNode===side)$('work').after(sheet);
    };
    new MutationObserver(sync).observe(sheet,{attributes:true,attributeFilter:['hidden']});
    // The print stylesheet expects a direct child of main.
    window.addEventListener('beforeprint',()=>{if(!sheet.hidden)$('work').after(sheet)});
    window.addEventListener('afterprint',sync);
    sync();bar.prepend(preview);
   }
  }
  if($('input')&&$('result')){
   const count=make('span','bench-count');
   const result=$('result');
   result.after(count);
   const update=()=>{count.textContent=result.value.length+' characters'};
   main.addEventListener('input',update);
   main.addEventListener('click',()=>requestAnimationFrame(update));
   update();
  }
  for(const id of ['art174','file174','file']){
   const file=$(id);if(file?.type!=='file')continue;
   const zone=make('div','bench-drop','Drop a file here or choose a file above');
   file.closest('label').after(zone);
   zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')};
   zone.ondragleave=()=>zone.classList.remove('over');
   zone.ondrop=e=>{
    e.preventDefault();zone.classList.remove('over');
    const data=e.dataTransfer.files;
    if(data.length!==1){zone.textContent='Choose one file at a time.';return}
    file.files=data;file.dispatchEvent(new Event('change',{bubbles:true}));
   };
   file.addEventListener('change',()=>{if(file.files[0])zone.textContent=file.files[0].name+' · '+Math.ceil(file.files[0].size/1024)+' KB'});
  }
 }
 function initialize(){mount($('connect-tool59-hero'));specialist()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
