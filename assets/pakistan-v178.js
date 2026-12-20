'use strict';
(()=>{
 const $=id=>document.getElementById(id),form=$('fields'),sheet=$('sheet'),out=$('answer');
 const make=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e};
 const count=(n,label)=>n+' '+label+(n===1?'':'s');
 const money=n=>'PKR '+n.toLocaleString('en-PK',{minimumFractionDigits:2,maximumFractionDigits:2});
 const today=new Date(),local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const value=id=>$(id).value.trim(),num=id=>Number(value(id));
 const docFields=[['business','Business name','text'],['client','Client','text'],['ref','Reference','text'],['date','Date','date',local(today)],['contact','Business address and contact','area']];
 const tools={
  bill:['Electricity','Electricity bill estimate','Use your bill rate or the IESCO A-1 residential schedule for February 2026. Enter taxes and adjustments from your bill.',[['plan','Tariff basis',['Your bill rate','IESCO protected','IESCO unprotected','IESCO lifeline']],['usage','Consumption',['Units used','Meter readings']],['previous','Previous reading'],['present','Current reading'],['units','Units consumed (kWh)'],['loadKW','Sanctioned load (kW)','number',1],['rate','Average PKR per unit'],['fixed','Fixed charges (PKR)','number',0],['tax','Taxes & other fees (PKR)','number',0],['fpa','FPA / QTA (± PKR)','number',0],['arrears','Arrears (PKR)','number',0],['credit','Credits (PKR)','number',0]]],
  salary:['Salary','Take-home salary','Enter monthly amounts in PKR, including your actual payroll tax deduction. No tax brackets are assumed.',[['base','Basic salary'],['extra','Allowances','number',0],['tax','Tax withheld','number',0],['other','Other deductions','number',0]]],
  zakat:['Zakat','Zakat estimate','For eligible monetary wealth after a lunar year. Enter the current nisab and eligible deductions using guidance you follow. The default rate is 2.5%.', [['cash','Cash and savings (PKR)'],['assets','Other eligible assets (PKR)','number',0],['debts','Eligible deductions (PKR)','number',0],['nisab','Nisab threshold (PKR)'],['rate','Rate (%)','number',2.5]]],
  land:['Property','Property area converter','One kanal equals 20 marla. Confirm the square feet per marla with your housing society or land record.',[['size','Area'],['unit','From',['Marla','Kanal','Square feet','Square yards','Square metres','Acres','Hectares']],['marla','Square feet per marla','number',272.25]]],
  words:['PKR words','Rupees in words','Enter up to 999,999,999.99 PKR. Uses lakh and crore.',[['amount','Amount in PKR']]],
  age:['Age','Age calculator','Age in completed calendar years and total calendar days as of your chosen date.',[['born','Date of birth','date'],['asof','Calculate on','date',local(today)]]],
  urdu:['Urdu','Urdu keyboard','Tap letters or type directly. Copy the result or save a UTF-8 text file.',[['urdu','اردو متن','area']]],
  invoice:['Invoice','Invoice','Enter PKR rates and quantities. Preview below and choose Save as PDF in the print dialog.',docFields],
  quote:['Quotation','Quotation','Prepare a PKR quotation. Include validity and payment terms in the notes.',docFields],
  card:['Business card','Business card','Preview your card below and download a 1050 × 600 PNG.',[['person','Full name','text'],['role','Job title','text'],['business','Company','text'],['phone','Phone','text'],['email','Email or website','text'],['theme','Color',['Teal','Navy','Plum']]]],
  cv:['CV','CV builder','Build a printable CV with your city, contact details and work history. Skip sensitive identity numbers.',[['person','Full name','text'],['role','Target role','text'],['contact','City, phone and email','text'],['skills','Skills and languages','text'],['summary','Profile','area'],['jobs','Work experience','area'],['study','Education and training','area']]]
 };
 tools.bill[3].push(['days','Billing days','number',30]);
 tools.zakat[3].push(['metal','Eligible gold and silver value (PKR)','number',0]);
 tools.words[3].push(['format','Letter case',['Sentence','UPPERCASE','Title Case']]);
 tools.card[3].push(['layout','Layout',['Left aligned','Centered','Right aligned']]);
 tools.cv[3].push(['portfolio','Portfolio or profile link','text'],['projects','Projects and achievements','area'],['order','Show first',['Experience','Education']] );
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
    if(id==='days'){el.min=1;el.max=366;el.step=1}
   }else if(type==='date')el.required=id!=='deadline';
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
   const units=usedUnits(),plan=$('plan').selectedIndex;
   let energy=units*n('rate'),fixed=n('fixed'),basis=value('plan');
   // IESCO SRO 279(I)/2026, A-1 non-ToU. Only protected users get the preceding slab.
   if(plan===1){
    energy=Math.min(100,units)*10.54+Math.max(0,units-100)*13.01;
    fixed=n('loadKW')*(units<=100?200:300);
    basis+=units<=100?' • 10.54/kWh':' • first 100 at 10.54, rest at 13.01';
   }else if(plan===2){
    const rates=[[22.44,275],[28.91,300],[33.10,350],[36.46,400],[38.95,500],[40.22,675],[41.85,675],[47.20,675]];
    const [unit,kw]=rates[Math.min(7,Math.max(0,Math.ceil(units/100)-1))];
    energy=units*unit;fixed=n('loadKW')*kw;basis+=' • '+unit.toFixed(2)+'/kWh';
   }else if(plan===3){
    const unit=units<=50?3.95:7.74;
    energy=units*unit;basis+=' • '+unit.toFixed(2)+'/kWh';
   }
   const round=x=>Math.round((x+Number.EPSILON)*100)/100;
   energy=round(energy);fixed=round(fixed);
   const net=round(energy+fixed+n('tax')+n('fpa')+n('arrears')-n('credit'));
   return [(net<0?'Estimated credit':'Estimated bill')+' · '+money(Math.abs(net)),
    'Tariff · '+basis,'Consumption · '+units+' kWh','Energy · '+money(energy),
    'Fixed / minimum · '+money(fixed),'FPA / QTA · '+money(n('fpa')),
    'Taxes & fees · '+money(n('tax')),'Arrears · '+money(n('arrears')),
    'Credits · '+money(n('credit')),'Daily use · '+(units/n('days')).toFixed(2)+' kWh'].join('\n');
  }
  if(current==='salary'){
   const gross=n('base')+n('extra'),net=gross-n('tax')-n('other');
   return 'Monthly net · '+money(net)+'\nGross · '+money(gross)+'\nTotal deductions · '+money(n('tax')+n('other'))+'\nAnnual gross · '+money(gross*12)+'\nAnnual net at this rate · '+money(net*12);
  }
  if(current==='zakat'){
   const net=Math.max(0,Math.round((n('cash')+n('assets')+n('metal')-n('debts'))*100)/100);
   return (net<n('nisab')?'Below entered nisab · PKR 0':'Estimated Zakat · '+money(net*n('rate')/100))+'\nNet eligible wealth · '+money(net)+'\n'+(net<n('nisab')?'Short of nisab':net===n('nisab')?'At nisab':'Above nisab')+' · '+money(Math.abs(net-n('nisab')));
  }
  if(current==='land'){
   const scale={Marla:n('marla'),Kanal:n('marla')*20,'Square feet':1,'Square yards':9,'Square metres':1/0.09290304,Acres:43560,Hectares:10000/0.09290304};
   const feet=n('size')*scale[value('unit')];
   return Object.entries(scale).map(([k,v])=>k+' · '+(feet/v).toLocaleString('en-PK',{maximumFractionDigits:5})).join('\n');
  }
  if(current==='words'){
   const total=Math.round(n('amount')*100),rs=Math.floor(total/100),p=total%100;
   const phrase=words(rs)+(rs===1?' rupee':' rupees')+(p?' and '+words(p)+(p===1?' paisa':' paisas'):'')+' only';
   if(value('format')==='UPPERCASE')return phrase.toUpperCase();
   if(value('format')==='Title Case')return phrase.replace(/\b[a-z]/g,c=>c.toUpperCase());
   return phrase[0].toUpperCase()+phrase.slice(1);
  }
  if(current==='age'){
   const a=value('born'),b=value('asof');
   const [year,month,day]=a.split('-').map(Number);
   const [endYear,endMonth,endDay]=b.split('-').map(Number);
   const days=($('asof').valueAsNumber-$('born').valueAsNumber)/86400000;
   const years=endYear-year-Number(endMonth<month||(endMonth===month&&endDay<day));
   return count(years,'completed year')+' · '+count(days,'day')+' in total\n'+count(Math.floor(days/7),'week')+' and '+count(days%7,'day')+'\nBorn on '+$('born').valueAsDate.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'});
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
  const discount=Math.round(num('discount')*100);
  const paid=current==='invoice'?Math.round(num('paid')*100):0;
  $('discount').setCustomValidity(discount>sum?'Discount exceeds subtotal.':'');
  $('deadline').min=value('date');
  sheet.append(table,make('p','Subtotal · '+money(sum/100)));
  if(discount>sum){sheet.append(make('p','Discount exceeds subtotal.'));return}
  if(discount)sheet.append(make('p','Discount · '+money(discount/100)));
  sheet.append(make('h3','Total · '+money((sum-discount)/100)));
  if(paid){
   const balance=sum-discount-paid;
   sheet.append(make('p','Paid · '+money(paid/100)),make('strong',(balance<0?'Credit':'Balance due')+' · '+money(Math.abs(balance)/100)));
  }
  if(value('deadline'))sheet.append(make('p',(current==='invoice'?'Due by ':'Valid until ')+value('deadline')));
  sheet.append(make('p',value('notes')));
 }
 function card(){
  const canvas=make('canvas');canvas.width=1050;canvas.height=600;canvas.setAttribute('aria-label','Business card preview');
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=['#103a38','#132943','#3e213e'][$('theme').selectedIndex];ctx.fillRect(0,0,1050,600);
  const align=$('layout').selectedIndex;
  ctx.textAlign=['left','center','right'][align];
  ctx.fillStyle='#f2cc91';ctx.fillRect(65,350,920,4);
  for(const [key,y,size,color] of [['business',98,36,'#f2cc91'],['person',230,72,'white'],['role',300,36,'#c7e8df'],['phone',445,40,'white'],['email',515,38,'white']]){
   ctx.fillStyle=color;ctx.font='600 '+size+'px Arial';ctx.fillText(value(key),[65,525,985][align],y,920);
  }
  sheet.append(canvas);
 }
 function usedUnits(){
  return $('usage').selectedIndex?Math.round((num('present')-num('previous'))*100)/100:num('units');
 }
 function billInputs(){
  const plan=$('plan').selectedIndex,readings=$('usage').selectedIndex;
  const enabled={units:!readings,previous:readings,present:readings,rate:plan===0,fixed:plan===0||plan===3,loadKW:plan===1||plan===2};
  for(const [id,on] of Object.entries(enabled)){
   $(id).disabled=!on;$(id).parentElement.hidden=!on;
   $(id).setCustomValidity('');
  }
  $('fpa').min='-99999999';
  $('loadKW').min='0.01';$('loadKW').max='4.99';
  const units=usedUnits(),target=$(readings?'present':'units');
  let msg='';
  if(readings&&value('present')&&value('previous')&&units<0)msg='Current reading must be at least the previous reading.';
  if((plan===1&&units>200)||(plan===3&&units>100))msg='Usage exceeds this category. Check the tariff on your bill.';
  if(!$('loadKW').disabled&&num('loadKW')>=5)msg='For 5 kW or more, use your bill rate with a blended rate.';
  if(msg)target.setCustomValidity(msg);
  $('notice').textContent=msg||(!form.checkValidity()?'Enter consumption and the required tariff details to see your estimate.':'');
  return !msg;
 }
 function render(){
  if(current==='age'){
   $('asof').min=value('born');
   if($('asof').validity.rangeUnderflow){out.textContent='';$('notice').textContent='Choose an end date on or after the birth date.';return}
  }
  sheet.hidden=true;sheet.replaceChildren();out.textContent='';$('notice').textContent='';
  if(current==='bill'&&!billInputs())return;
  if(current==='invoice'||current==='quote'){
   invoice();sheet.hidden=false;
   if(!form.checkValidity())$('notice').textContent=$('deadline').validity.rangeUnderflow?'Choose a date on or after the document date.':'Complete required fields and check item amounts before printing.';
  }else if(current==='cv'){
   sheet.hidden=false;sheet.append(make('h2',value('person')),make('strong',value('role')),make('p',value('contact')));
   if(value('portfolio'))sheet.append(make('p',value('portfolio')));
   const sections=[['jobs','Experience'],['study','Education']];
   if(value('order')==='Education')sections.reverse();
   for(const [k,t] of [['summary','Profile'],...sections,['projects','Projects and achievements'],['skills','Skills and languages']])if(value(k))sheet.append(make('h3',t),make('p',value(k)));
  }else if(current==='card'){sheet.hidden=false;card()}
  else if(current==='urdu'){
   const text=value('urdu');
   out.textContent=count(text?text.split(/\s+/).length:0,'word')+' · '+count(Array.from($('urdu').value).length,'character');
  }
  else if(form.checkValidity())out.textContent=calculate();
  else if([...form.elements].some(e=>e.validity.badInput||e.validity.rangeUnderflow||e.validity.rangeOverflow||e.validity.stepMismatch))$('notice').textContent='Check the allowed range and decimal places.';
 }
 function download(href,name){const a=make('a');a.href=href;a.download=name;a.click()}
 function keyboard(){
  const box=make('div');box.id='keys';const area=$('urdu');area.dir='rtl';area.lang='ur';
  for(const ch of 'ا آ ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن ں و ؤ ہ ھ ء ی ئ ے ۓ ۔ ، ؟ ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹'.split(' ').concat(['Space','↵','⌫'])){
   box.append(button(ch,()=>{
    const start=area.selectionStart,end=area.selectionEnd;
    const from=ch==='⌫'&&start===end?start-([...area.value.slice(0,start)].pop()?.length||0):start;
    area.setRangeText(ch==='Space'?' ':ch==='↵'?'\n':ch==='⌫'?'':ch,from,end,'end');render();area.focus({preventScroll:true});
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
  if(id==='bill'){
   const source=make('a','IESCO tariff guide ↗');
   source.href='https://www.iesco.com.pk/index.php/tariff-guide';
   source.target='_blank';source.rel='noopener noreferrer';
   $('hint').append(' ',source);
   $('notice').setAttribute('aria-live','polite');
  }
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
   if(id==='land'){
    const presets=make('div');presets.className='wide pk-presets';
    for(const feet of [225,250,272.25])presets.append(button(feet+' sq ft',()=>{$('marla').value=feet;render()}));
    form.append(presets);
   }
   if(id==='cv'||id==='card')$('person').required=true;
   if(bill){
    $('business').required=$('client').required=true;
    const items=make('div');items.id='items';form.append(items,button('+ Add item',line));
    field(['discount','Discount (PKR)','number',0]);
    if(id==='invoice')field(['paid','Already paid (PKR)','number',0]);
    field(['deadline',id==='invoice'?'Payment due (optional)':'Valid until (optional)','date']);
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
 // The main directory keeps its picker. Direct tools use the sidebar or a mobile dialog.
 window.addEventListener('DOMContentLoaded',()=>{
  document.querySelector('.tool-links')?.remove();
  const picker=document.querySelector('.bench-picker');
  if(!picker||!location.pathname.startsWith('/pakistan/'))return;
  const dialog=make('dialog');dialog.id='pk-dialog';
  dialog.setAttribute('aria-label','Pakistan tools');
  const trigger=button('Tools',()=>{picker.open=true;dialog.showModal()});
  trigger.id='pk-switch';trigger.setAttribute('aria-haspopup','dialog');
  const close=button('Close',()=>dialog.close());
  picker.before(dialog);
  dialog.append(close,picker);
  picker.querySelector('summary').hidden=true;
  document.querySelector('.bench-special').append(trigger);
  $('picker').addEventListener('click',event=>{
   if(event.target.closest('button')&&dialog.open)dialog.close();
  });
  dialog.addEventListener('close',()=>trigger.focus({preventScroll:true}));
 },{once:true});

})();
