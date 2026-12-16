'use strict';
(()=>{
 const root=document.getElementById('learning176');
 if(!root)return;
 const key='connect.study.days.v1';
 const make=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(cls)el.className=cls;
  return el;
 };
 // Use calendar dates instead of elapsed hours across daylight-saving changes.
 function dateKey(offset=0){
  const d=new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 }
 function read(){
  try{
   const days=JSON.parse(localStorage.getItem(key)||'[]');
   return new Set(Array.isArray(days)?days.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)):[]);
  }catch{return new Set()}
 }
 let days=read(),unsaved=false;
 window.addEventListener('connect:study-day',()=>{
  days=new Set([...read(),...days,dateKey()].sort().slice(-3660));
  try{localStorage.setItem(key,JSON.stringify([...days]));unsaved=false}catch{unsaved=true}
  render();
 });
 function week(){
  let streak=0;
  const start=days.has(dateKey())?0:-1;
  while(days.has(dateKey(start-streak)))streak++;
  const card=make('div',undefined,'learn-week');
  card.append(make('small','LAST 7 DAYS'),make('h2',streak+' day'+(streak===1?'':'s')+' in a row'));
  const row=make('div',undefined,'learn-days');
  for(let i=-6;i<=0;i++){
   const date=dateKey(i),active=days.has(date);
   const cell=make('span',new Date(date+'T12:00:00').toLocaleDateString('en',{weekday:'short'}));
   const mark=make('b',active?'✓':Number(date.slice(-2)));
   cell.append(mark);cell.classList.toggle('studied',active);
   cell.setAttribute('aria-label',date+(active?' studied':' no activity'));
   row.append(cell);
  }
  card.append(row,make('p',unsaved?'Activity could not be saved on this device.':'Complete a lesson or submit a quiz to mark today. Activity is tracked from this update onward.'));
  return {card,streak};
 }
 function certificate(course,count){
  const dialog=document.getElementById('award176');
  const field=dialog.querySelector('input');
  field.value='';
  try{const name=JSON.parse(localStorage.getItem('connect.desk.v1'))?.name;if(typeof name==='string')field.value=name.slice(0,48)}catch{}
  dialog.querySelector('p').textContent=course.title+' · '+count+' lessons';
  dialog.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const name=field.value.trim();
   if(!name){field.focus();return}
   const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1200;
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#10212c';ctx.fillRect(0,0,1800,1200);
   ctx.strokeStyle='#e5bf80';ctx.lineWidth=4;ctx.strokeRect(40,40,1720,1120);
   ctx.lineWidth=1;ctx.strokeRect(56,56,1688,1088);
   ctx.textAlign='center';
   function line(text,y,size,color){
    ctx.fillStyle=color;ctx.font='600 '+size+'px Arial, sans-serif';ctx.fillText(text,900,y,1540);
   }
   line('VWEB.DEV  /  CONNECT ACADEMY',168,36,'#efca8f');
   line('Certificate of Completion',330,94,'#f7f9f6');
   line(name,510,84,'#98ead5');
   line('has marked all '+count+' lessons complete in',614,38,'#d1dce3');
   line(course.title,750,62,'#f7f9f6');
   line('Generated '+new Date().toLocaleDateString(undefined,{dateStyle:'long'}),927,32,'#efca8f');
   line('Self-reported learning record · Not an accredited certificate or instructor verification',1060,28,'#d1dce3');
   const link=make('a');link.download='connect-'+course.id+'-completion.png';link.href=canvas.toDataURL('image/png');link.click();dialog.close();
  };
  dialog.querySelector('button[type=button]').onclick=()=>dialog.close();
  dialog.showModal();
 }
 function render(){
  const s=window.ConnectLMS?.snapshot();if(!s?.courses?.length)return;
  const {card,streak}=week();
  const chart=make('div',undefined,'learn-chart');
  chart.append(make('small','COURSE PROGRESS'),make('h2','Your learning paths'));
  let lessons=0,finished=0,mastered=0;
  for(const course of s.courses){
   const total=window.ConnectLMS.flat(course).length;
   if(!total)continue;
   const raw=s.completed?.[course.id];
   const done=new Set((Array.isArray(raw)?raw:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<total));
   lessons+=done.size;
   const quizzes=course.modules.filter((_,index)=>{
    const q=s.assessments?.[course.id]?.[index];return q?.total>0&&q.score===q.total;
   }).length;
   mastered+=quizzes;
   const row=make('div',undefined,'learn-row');
   const info=make('div');
   const title=make('a',course.title);title.href='/academy/course/'+encodeURIComponent(course.id);
   const meter=make('progress');meter.max=total;meter.value=done.size;meter.setAttribute('aria-label',course.title);
   info.append(title,meter,make('span',done.size+'/'+total+' lessons · '+quizzes+(quizzes===1?' quiz passed':' quizzes passed')));
   row.append(info);
   if(done.size===total){
    finished++;
    const award=make('button','Certificate ↓');award.type='button';
    award.setAttribute('aria-label','Certificate for '+course.title);award.onclick=()=>certificate(course,total);
    row.append(award);
   }else row.append(make('strong',Math.round(done.size*100/total)+'%'));
   chart.append(row);
  }
  const badges=make('div',undefined,'learn-badges');
  for(const [name,earned] of [['First lesson',lessons>0],['10 lessons',lessons>=10],['Perfect quiz',mastered>0],['3-day streak',streak>=3],['Course complete',finished>0]]){
   const badge=make('span',(earned?'✓ ':'○ ')+name);
   badge.classList.toggle('earned',earned);badges.append(badge);
  }
  card.append(make('h3','Milestones'),badges);
  chart.append(make('p','Mark every lesson complete to download a personal, non-accredited certificate.'));
  root.replaceChildren(card,chart);
 }
 window.addEventListener('connect:lms-changed',render);
 window.addEventListener('storage',e=>{if(e.key===key){days=read();render()}});
 let today=dateKey();
 setInterval(()=>{if(today!==dateKey()){today=dateKey();render()}},60000);
 render();
})();
