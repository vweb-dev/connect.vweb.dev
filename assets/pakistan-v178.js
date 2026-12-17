'use strict';
(()=>{
 const $=id=>document.getElementById(id),form=$('fields'),sheet=$('sheet'),out=$('answer');
 const make=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e};
 const money=n=>'PKR '+n.toLocaleString('en-PK',{minimumFractionDigits:2,maximumFractionDigits:2});
 const today=new Date(),local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const value=id=>$(id).value.trim(),num=id=>Number(value(id));
 const docFields=[['business','Business name','text'],['client','Client','text'],['ref','Reference','text'],['date','Date','date',local(today)],['contact','Business address and contact','area']];
 const tools={
  bill:['Electricity','Electricity bill estimate','Use the blended unit rate from your bill. This simplified estimate does not determine tariff slabs or taxes.',[['units','Units consumed (kWh)'],['rate','Average PKR per unit'],['fixed','Fixed charges (PKR)','number',0],['tax','Taxes and adjustments (PKR)','number',0],['credit','Credits (PKR)','number',0]]],
  salary:['Salary','Take-home salary','Enter monthly amounts in PKR, including your actual payroll tax deduction. No tax brackets are assumed.',[['base','Basic salary'],['extra','Allowances','number',0],['tax','Tax withheld','number',0],['other','Other deductions','number',0]]],
  zakat:['Zakat','Zakat estimate','For eligible monetary wealth after a lunar year. Enter the current nisab and eligible deductions using guidance you follow. The default rate is 2.5%.', [['cash','Cash and savings (PKR)'],['assets','Other eligible assets (PKR)','number',0],['debts','Eligible deductions (PKR)','number',0],['nisab','Nisab threshold (PKR)'],['rate','Rate (%)','number',2.5]]],
  land:['Property','Property area converter','One kanal equals 20 marla. Confirm the square feet per marla with your housing society or land record.',[['size','Area'],['unit','From',['Marla','Kanal','Square feet','Square yards','Square metres']],['marla','Square feet per marla','number',272.25]]],
  words:['PKR words','Rupees in words','Enter up to 999,999,999.99 PKR. Uses lakh and crore.',[['amount','Amount in PKR']]],
  age:['Age','Age calculator','Age in completed calendar years and total calendar days as of your chosen date.',[['born','Date of birth','date'],['asof','Calculate on','date',local(today)]]],
  urdu:['Urdu','Urdu keyboard','Tap letters or type directly. Copy the result or save a UTF-8 text file.',[['urdu','اردو متن','area']]],
  invoice:['Invoice','Invoice','Enter PKR rates and quantities. Preview below and choose Save as PDF in the print dialog.',docFields],
  quote:['Quotation','Quotation','Prepare a PKR quotation. Include validity and payment terms in the notes.',docFields],
  card:['Business card','Business card','Preview your card below and download a 1050 × 600 PNG.',[['person','Full name','text'],['role','Job title','text'],['business','Company','text'],['phone','Phone','text'],['email','Email or website','text'],['theme','Color',['Teal','Navy','Plum']]]],
  cv:['CV','CV builder','Build a printable CV with your city, contact details and work history. Skip sensitive identity numbers.',[['person','Full name','text'],['role','Target role','text'],['contact','City, phone and email','text'],['skills','Skills and languages','text'],['summary','Profile','area'],['jobs','Work experience','area'],['study','Education and training','area']]]
 };
 let current='',serial=0;
 const drafts=new Map();
 const button=(text,action)=>{const b=make('button',text);b.type='button';b.onclick=action;return b};
 function field([id,label,type='number',initial=''],parent=form){
  const wrap=make('label',label),el=make(Array.isArray(type)?'select':type==='area'?'textarea':'input');
  if(Array.isArray(type))type.forEach(t=>el.add(new Option(t,t)));
  else if(type==='area'){wrap.className='wide';el.rows=id==='urdu'?6:3;el.maxLength=20000}
  else{
   el.type=type;
   if(type==='number'){
    el.required=true;el.min=['marla','nisab','rate'].includes(id)||id.startsWith('qty')?'0.01':'0';
    el.max=id==='rate'&&current==='zakat'?'100':id.startsWith('qty')?'10000':'999999999.99';
    el.step='0.01';
   }else if(type==='date')el.required=true;
   else el.maxLength=120;
  }
  if(initial!=='')el.value=initial;
  el.id=id;wrap.append(el);parent.append(wrap);return el;
 }
 function words(n){
  const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  if(n<20)return small[n];
  for(const [base,name] of [[10000000,'crore'],[100000,'lakh'],[1000,'thousand'],[100,'hundred']]){
   if(n>=base)return words(Math.floor(n/base))+' '+name+(n%base?' '+words(n%base):'');
  }
  return 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')[Math.floor(n/10)]+(n%10?' '+small[n%10]:'');
 }
 function calculate(){
  const n=num;
  if(current==='bill'){
   const energy=Math.round(n('units')*n('rate')*100)/100,net=Math.round((energy+n('fixed')+n('tax')-n('credit'))*100)/100;
   return (net<0?'Estimated credit':'Estimated bill')+' · '+money(Math.abs(net))+'\nEnergy · '+money(energy);
  }
  if(current==='salary'){
   const gross=n('base')+n('extra'),net=gross-n('tax')-n('other');
   return 'Monthly net · '+money(net)+'\nAnnual net at this rate · '+money(net*12);
  }
  if(current==='zakat'){
   const net=Math.max(0,Math.round((n('cash')+n('assets')-n('debts'))*100)/100);
   return (net<n('nisab')?'Below entered nisab · PKR 0':'Estimated Zakat · '+money(net*n('rate')/100))+'\nNet eligible wealth · '+money(net);
  }
  if(current==='land'){
   const scale={Marla:n('marla'),Kanal:n('marla')*20,'Square feet':1,'Square yards':9,'Square metres':1/0.09290304};
   const feet=n('size')*scale[value('unit')];
   return Object.entries(scale).map(([k,v])=>k+' · '+(feet/v).toLocaleString('en-PK',{maximumFractionDigits:5})).join('\n');
  }
  if(current==='words'){
   const total=Math.round(n('amount')*100),rs=Math.floor(total/100),p=total%100;
   const phrase=words(rs)+(rs===1?' rupee':' rupees')+(p?' and '+words(p)+(p===1?' paisa':' paisas'):'')+' only';
   return phrase[0].toUpperCase()+phrase.slice(1);
  }
  if(current==='age'){
   const a=value('born'),b=value('asof');
   if(a>b)return 'Choose an end date on or after the birth date.';
   return Number(b.slice(0,4))-Number(a.slice(0,4))-(b.slice(5)<a.slice(5)?1:0)+' years · '+(Date.parse(b)-Date.parse(a))/86400000+' days in total';
  }
  return '';
 }
 function line(){
  if($('items').children.length>=30){$('notice').textContent='Maximum 30 items.';return}
  const row=make('div');row.className='line';const id=++serial;
  field(['item'+id,'Description','text'],row).required=true;
  field(['qty'+id,'Qty','number',1],row);
  const price=field(['cost'+id,'Rate (PKR)'],row);price.max='100000000';
  const remove=button('×',()=>{if($('items').children.length>1){row.remove();render()}});
  remove.setAttribute('aria-label','Remove item');row.append(remove);$('items').append(row);render();
 }
 function invoice(){
  sheet.append(make('h2',tools[current][1]+' '+value('ref')),make('p',value('date')),make('h3',value('business')),make('p',value('contact')),make('p','To · '+value('client')));
  const table=make('table'),head=table.insertRow();
  for(const text of ['Item','Qty','Rate','PKR'])head.append(make('th',text));
  let sum=0;
  for(const row of $('items').children){
   const [desc,q,r]=row.querySelectorAll('input');
   const cost=Math.round(Math.round(Number(r.value)*100)*Math.round(Number(q.value)*100)/100);
   sum+=cost;
   const tr=table.insertRow();
   for(const v of [desc.value,q.value,r.value,(cost/100).toFixed(2)])tr.insertCell().textContent=v;
   row.querySelector('button').disabled=$('items').children.length===1;
  }
  sheet.append(table,make('h3','Total · '+money(sum/100)),make('p',value('notes')));
 }
 function card(){
  const canvas=make('canvas');canvas.width=1050;canvas.height=600;canvas.setAttribute('aria-label','Business card preview');
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=['#103a38','#132943','#3e213e'][$('theme').selectedIndex];ctx.fillRect(0,0,1050,600);
  ctx.fillStyle='#f2cc91';ctx.fillRect(65,350,920,4);
  for(const [key,y,size,color] of [['business',98,36,'#f2cc91'],['person',230,72,'white'],['role',300,36,'#c7e8df'],['phone',445,40,'white'],['email',515,38,'white']]){
   ctx.fillStyle=color;ctx.font='600 '+size+'px Arial';ctx.fillText(value(key),65,y,920);
  }
  sheet.append(canvas);
 }
 function render(){
  sheet.hidden=true;sheet.replaceChildren();out.textContent='';$('notice').textContent='';
  if(current==='invoice'||current==='quote'){
   invoice();sheet.hidden=false;
   if(!form.checkValidity())$('notice').textContent='Complete all item details before printing.';
  }else if(current==='cv'){
   sheet.hidden=false;sheet.append(make('h2',value('person')),make('strong',value('role')),make('p',value('contact')));
   for(const [k,t] of [['summary','Profile'],['jobs','Experience'],['study','Education'],['skills','Skills and languages']])if(value(k))sheet.append(make('h3',t),make('p',value(k)));
  }else if(current==='card'){sheet.hidden=false;card()}
  else if(form.checkValidity())out.textContent=calculate();
  else if([...form.elements].some(e=>e.validity.badInput||e.validity.rangeUnderflow||e.validity.rangeOverflow||e.validity.stepMismatch))$('notice').textContent='Check the allowed range and decimal places.';
 }
 function download(href,name){const a=make('a');a.href=href;a.download=name;a.click()}
 function keyboard(){
  const box=make('div');box.id='keys';const area=$('urdu');
  for(const ch of 'ا آ ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن ں و ؤ ہ ھ ء ی ئ ے ۓ ۔ ، ؟ ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹'.split(' ').concat(['Space','⌫'])){
   box.append(button(ch,()=>{
    const start=area.selectionStart,end=area.selectionEnd;
    const from=ch==='⌫'&&start===end?start-([...area.value.slice(0,start)].pop()?.length||0):start;
    area.setRangeText(ch==='Space'?' ':ch==='⌫'?'':ch,from,end,'end');area.focus({preventScroll:true});
   }));
  }
  form.append(box);
 }
 async function copy(){
  const el=current==='urdu'?$('urdu'):out;
  const text=el.value||el.textContent;if(!text)return;
  try{await navigator.clipboard.writeText(text);$('notice').textContent='Copied.'}
  catch{$('notice').textContent='Select the text and use Copy.'}
 }
 function open(id){
  if(id===current)return;
  if(current)drafts.set(current,[...form.childNodes]);
  current=id;
  const [,title,hint,fields]=tools[id];
  $('title').textContent=title;$('hint').textContent=hint;
  for(const b of $('picker').children)b.setAttribute('aria-pressed',String(b.dataset.tool===id));
  if(id==='land'||id==='zakat'){
   const source=make('a',id==='land'?'Punjab PHATA reference ↗':'Zakat guidance ↗');
   source.href=id==='land'?'https://phata.punjab.gov.pk/system/files?file=PHATA+Building+And+Zoning+Regulations%2C+2008.pdf#page=11':'https://www.islamic-relief.org.uk/giving/islamic-giving/zakat/zakat-rules/';
   source.target='_blank';source.rel='noopener noreferrer';
   $('hint').append(' ',source);
  }
  const actions=$('actions');actions.replaceChildren();form.replaceChildren();
  const bill=['invoice','quote'].includes(id);
  if(drafts.has(id))form.append(...drafts.get(id));
  else{
   fields.forEach(f=>field(f));
   if(id==='urdu')keyboard();
   if(id==='cv'||id==='card')$('person').required=true;
   if(bill){
    $('business').required=$('client').required=true;
    const items=make('div');items.id='items';form.append(items,button('+ Add item',line));
    field(['notes','Terms and notes','area']);line();
   }
  }
  if(bill||id==='cv')actions.append(button('Print / Save PDF',()=>{if(form.reportValidity())window.print()}));
  else if(id==='card')actions.append(button('Download PNG',()=>{if(form.reportValidity())download(sheet.querySelector('canvas').toDataURL(),'business-card.png')}));
  else{
   if(id!=='urdu')actions.append(button('Calculate',()=>{if(form.reportValidity())render()}));
   actions.append(button('Copy',copy));
   if(id==='urdu')actions.append(button('Save text',()=>{
    const url=URL.createObjectURL(new Blob([$('urdu').value],{type:'text/plain;charset=utf-8'}));download(url,'urdu.txt');setTimeout(()=>URL.revokeObjectURL(url),30000);
   }));
  }
  render();
 }
 form.oninput=render;form.onsubmit=e=>{e.preventDefault();render()};
 for(const [id,[label]] of Object.entries(tools)){
  const b=button(label,()=>{
    if(location.pathname.startsWith('/pakistan/')){
     history.replaceState(null,'','/pakistan/'+id);
     document.querySelector('.intro h1').textContent='Pakistan Tools';
     document.querySelector('.intro p').textContent='Your entries stay in this tab.';
     document.title='Pakistan Tools · VWEB.DEV Connect';
     open(id);
    }else location.hash=id;
   });b.dataset.tool=id;$('picker').append(b);
 }
 function route(){
  if(location.hash==='#tool-main'&&current)return;
  const id=(location.hash==='#tool-main'?'':location.hash.slice(1))||location.pathname.split('/')[2];
  if(location.hash&&location.pathname.startsWith('/pakistan/')){
   document.querySelector('.intro h1').textContent='Pakistan Tools';
   document.querySelector('.intro p').textContent='Your entries stay in this tab.';
   document.title='Pakistan Tools · VWEB.DEV Connect';
  }
  open(Object.hasOwn(tools,id)?id:'bill')}
 window.addEventListener('hashchange',route);route();
})();
