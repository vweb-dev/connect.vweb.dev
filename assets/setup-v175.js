'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const money=new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0});
 const inputs=['pc','host','license','extras'].map($);
 function calculate(){
  const seats=Number($('seats').value);
  if($('diagram').childElementCount!==seats){
   $('diagram').replaceChildren();
   for(let i=1;i<=seats;i++){
    const monitor=document.createElement('span');monitor.textContent=i;$('diagram').append(monitor);
   }
   $('equipment').textContent='1 shared PC · '+seats+' displays · '+seats+' keyboards · '+seats+' mice';
  }
  const output=$('totals');
  if(inputs.some(input=>!input.validity.valid)){
   output.textContent='Enter all prices as whole amounts from 0 to 100,000,000 PKR.';return;
  }
  const [pc,host,license,extras]=inputs.map(input=>input.valueAsNumber);
  const separate=pc*seats,shared=host+license+extras,difference=separate-shared;
  const result=document.createElement('strong');
  result.textContent=difference===0?'Equal estimated costs':(difference>0?'Estimated savings · ':'Additional shared cost · ')+money.format(Math.abs(difference));
  output.replaceChildren('Separate PCs · '+money.format(separate),'Shared PC · '+money.format(shared),result);
 }
 $('estimate').onsubmit=e=>e.preventDefault();
 $('estimate').oninput=calculate;calculate();
 const checks=[...document.querySelectorAll('#steps input')],key='connect.setup.v175';
 function unavailable(){$('storage').textContent='Storage unavailable. Checklist changes last only until you leave this page.'}
 function refresh(){
  const selected=checks.filter(box=>box.checked).map(box=>box.value);
  $('count').textContent=selected.length+' of '+checks.length+' complete';
  $('progress').value=selected.length;
  $('reset').disabled=!selected.length;
  return selected;
 }
 function save(){
  const selected=refresh();
  try{localStorage.setItem(key,JSON.stringify(selected))}catch{unavailable()}
 }
 try{
  const selected=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(selected))for(const box of checks)box.checked=selected.includes(box.value);
 }catch{unavailable()}
 $('steps').onchange=save;refresh();
 $('reset').onclick=()=>{
  if(!confirm('Clear this setup checklist on this device?'))return;
  checks.forEach(box=>box.checked=false);save();
 };
 $('device').textContent='Browser report · '+screen.width+' × '+screen.height+' CSS pixels'+(navigator.hardwareConcurrency?' · '+navigator.hardwareConcurrency+' logical processors available':'')+'. This is not a compatibility test.';
 const tips={
  screen:'Check the cable and monitor input. Press Windows + P and select Extend. In Settings → System → Display, use Detect before assigning screens in ASTER.',
  input:'Identify each device one at a time. Check its workplace assignment in ASTER, save changes and test each keyboard and mouse separately.',
  slow:'Open Task Manager → Performance while all seats are busy. Compare CPU, memory, disk and GPU usage with a single seat before deciding on upgrades.',
  driver:'Start with Windows Update → Advanced options → Optional updates. For a missing driver, check the exact model on the manufacturer’s support site.'
 };
 $('issue').onchange=()=>$('advice').textContent=tips[$('issue').value];
 $('issue').onchange();
 async function compare(){
  const root=$('comparison');
  try{
   const response=await fetch('/data/connect-hub.json');
   if(!response.ok)throw Error();
   const apps=(await response.json()).apps.filter(a=>a.kind==='Windows App'&&/^https:\/\//.test(a.open))
    .sort((a,b)=>a.name.localeCompare(b.name));
   if(apps.length<2)throw Error();
   root.replaceChildren();
   for(const [index,id] of ['firefox','chrome'].entries()){
    const card=document.createElement('article'),label=document.createElement('label'),select=document.createElement('select');
    label.textContent='App '+(index+1);
    for(const app of apps)select.add(new Option(app.name,app.id));
    select.value=apps.some(a=>a.id===id)?id:apps[index].id;
    label.append(select);
    const summary=document.createElement('p'),pkg=document.createElement('code'),link=document.createElement('a');
    link.target='_blank';link.rel='noopener noreferrer';
    select.onchange=()=>{
     const app=apps.find(a=>a.id===select.value);
     summary.textContent=app.desc;pkg.textContent=app.winget?'WinGet · '+app.winget:'No package ID listed';
     link.href=app.open;link.textContent='Visit '+app.name+' ↗';
    };
    select.onchange();card.append(label,summary,pkg,link);root.append(card);
   }
  }catch{root.textContent='App comparison is unavailable. Try again when connected.'}
 }
 compare();
})();
