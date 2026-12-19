'use strict';
(() => {
 const labels = {
  bill:['Money','electricity bill bijli بجلی بل'],
  salary:['Money','salary pay tankhwa tankhwah تنخواہ'],
  zakat:['Money','zakat zakaat زکوٰۃ زکات'],
  words:['Money','amount to words rupees pkr رقم روپے'],
  land:['Everyday','land marla kanal zameen plot زمین مرلہ کنال'],
  age:['Everyday','age birthday umar عمر'],
  urdu:['Everyday','urdu keyboard typing اردو'],
  invoice:['Business','invoice receipt رسید انوائس'],
  quote:['Business','quotation estimate quote کوٹیشن'],
  card:['Business','visiting business card کارڈ'],
  cv:['Business','cv resume job سی وی']
 };
 function setup(grid){
  const entries=Array.from(grid.children,el=>{
   const id=el.dataset.tool || el.pathname.split('/').pop();
   const art={bill:'quick',salary:'excel',zakat:'offers',words:'files',land:'home',age:'daily',urdu:'practice',invoice:'service-commerce',quote:'convert',card:'design',cv:'account'};
   if(Object.hasOwn(art,id)){
    const image=document.createElement('img');
    image.src='/assets/connect-visuals/'+art[id]+'.webp';
    image.alt='';image.className='pk-art';image.loading='lazy';
    el.prepend(image);
   }
   const [category,terms]=labels[id] || ['Other',''];
   return {el,category,text:(el.textContent+' '+terms).toLowerCase()};
  });
  if(!entries.length)return;
  const controls=document.createElement('div');
  controls.className='pk-filter';
  controls.innerHTML='<input type="search" dir="auto" aria-label="Search Pakistan tools" placeholder="Search tools · bijli, اردو"><select aria-label="Pakistan tool category"><option value="">All categories</option><option>Money</option><option>Everyday</option><option>Business</option></select><button type="button">Clear</button><output aria-live="polite"></output>';
  const [query,category,clear,status]=controls.children;
  function filter(){
   const terms=query.value.toLowerCase().trim().split(/\s+/);
   let count=0;
   for(const item of entries){
    item.el.hidden=Boolean(category.value && category.value!==item.category)||!terms.every(term=>item.text.includes(term));
    if(!item.el.hidden)count++;
   }
   grid.classList.toggle('pk-filtered',count!==entries.length);
   status.textContent=!count?'No tools found. Clear filters or try another word.':count===entries.length?'':count+' of '+entries.length+' tools';
  }
  query.oninput=category.onchange=filter;
  clear.onclick=()=>{query.value=category.value='';filter();query.focus()};
  grid.before(controls);
 }
 document.querySelectorAll('.pk-directory > div, #picker[data-pk-picker]').forEach(setup);
})();
