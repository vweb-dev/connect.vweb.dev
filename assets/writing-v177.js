'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const input=$('input'),result=$('result'),drafts=new Map();
 const prompts={
  'Business proposal':'Draft a concise proposal with objectives, deliverables, timeline and open questions. Use only the facts below.',
  'Product description':'Write a product description with benefits, specifications and a clear next step. Avoid unsupported claims.',
  'Social post':'Write three short social posts for the audience below with a distinct opening and one call to action each.',
  'Study guide':'Turn these notes into a study guide with key concepts and five practice questions. Put answers at the end.',
  'Meeting notes':'Extract decisions, action items, owners and deadlines. Mark missing details as unknown.',
  'Customer support':'Draft a courteous reply acknowledging the issue, explaining next steps and asking for any missing information.',
  'Interview prep':'Create five interview questions for this role and a brief outline for each answer.',
  'Translate to Urdu':'Translate the text into natural Urdu in Urdu script. Preserve names, dates and numbers.',
  'Translate to English':'Translate the Urdu text into natural English. Preserve names, dates and numbers.'
 };
 const phrases=[
  ['Hello','السلام علیکم'],['Thank you','شکریہ'],['How are you?','آپ کیسے ہیں؟'],['Good morning','صبح بخیر'],
  ['Please send the details','براہ کرم تفصیلات بھیجیں'],['What is the price?','قیمت کیا ہے؟'],['Yes','جی ہاں'],['No','نہیں'],
  ['Welcome','خوش آمدید'],['Goodbye','خدا حافظ'],['Please call me','براہ کرم مجھے فون کریں'],['Thank you for your help','آپ کی مدد کا شکریہ']
 ];
 const modes={
  write:['Write','Writing assistant','Organize one idea per line into a short outline, paragraphs or a checklist.','Create draft','Notes',['Format',['Outline','Paragraphs','Checklist']],['Title','Optional heading']],
  grammar:['Grammar','Grammar & cleanup','Basic English rules fix spacing, common contractions and repeated words. Review the edits.','Clean up text','English text'],
  resume:['Resume','Resume builder','Format your own experience. Include dates, outcomes and skills.','Build resume','Experience and education',['Name','Full name'],['Role','Job title'],['Contact','Email or phone'],['Skills','Skills, separated by commas']],
  email:['Email','Email generator','Turn a message into a ready-to-edit email with a subject, greeting and sign-off.','Draft email','Message',['Tone',['Professional','Friendly','Formal']],['Recipient','Recipient name'],['Subject','Subject line'],['Sender','Your name']],
  prompts:['Prompts','Prompt library','Choose a reusable instruction and add context. Copy the result into a model of your choice.','Build prompt','Optional context',['Template',Object.keys(prompts)]],
  code:['Code','Code assistant','Create a focused programming prompt. On supported devices, ask the local model directly. Code is never executed.','Build code prompt','Code or problem',['Task',['Explain','Review for bugs','Write unit tests for','Refactor']],['Language','Language or framework']],
  summary:['Summary','Document summarizer','Rank sentences by recurring terms and keep the selected sentences in their original order.','Extract key sentences','Text or document',['Sentences',['3','5','8']]],
  translate:['Translate','Urdu ↔ English','Try “Thank you” or “شکریہ”. Offline mode covers 12 common phrases. For other text, create a translation prompt.','Look up or build prompt','Text to translate',['Direction',['English → Urdu','Urdu → English']]]
 };
 let mode='',revision=0,token=0,notice;
 function status(message){
  clearTimeout(notice);$('status').textContent=message;
  notice=setTimeout(()=>$('status').textContent='',7000);
 }
 function field(name){return $('f-'+name)?.value.trim()||''}
 function words(){
  const count=(input.value.match(/\S+/g)||[]).length;
  $('words').textContent=count+' word'+(count===1?'':'s');
 }
 function show(value,method){
  result.value=value;$('method').textContent=method;
  if(matchMedia('(max-width:900px)').matches)result.closest('section').scrollIntoView({block:'start'});
 }
 function select(next){
  if(mode===next)return;
  if(mode)drafts.set(mode,{text:input.value,out:result.value,method:$('method').textContent,fields:modes[mode].slice(5).map(([key])=>field(key))});
  mode=next;revision++;status('');
  const prev=drafts.get(mode);
  const [,title,hint,action,caption,...fields]=modes[mode];
  $('heading').textContent=title;$('hint').textContent=hint;$('caption').textContent=caption;$('run').textContent=action;
  $('fields').replaceChildren();
  fields.forEach(([name,options],i)=>{
   const label=document.createElement('label');label.textContent=name;
   const el=document.createElement(Array.isArray(options)?'select':'input');el.id='f-'+name;
   if(Array.isArray(options))for(const item of options)el.add(new Option(item,item));
   else{el.placeholder=options;el.maxLength=240;el.dir='auto'}
   if(prev)el.value=prev.fields[i];
   label.append(el);$('fields').append(label);
  });
  input.value=prev?.text||'';result.value=prev?.out||'';$('method').textContent=prev?.method||'';
  input.spellcheck=mode!=='code';input.required=mode!=='prompts';
  for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  words();availability();
 }
 function summary(text){
  const sentences=text.match(/[^.!?۔؟\n]+[.!?۔؟]*/gu)?.map(x=>x.trim()).filter(Boolean)||[];
  const stop=new Set('the this that from with have has are was were you your for and but not its into can will they their'.split(' '));
  const counts=new Map(),rows=sentences.map((sentence,i)=>{
   const keys=new Set((sentence.toLowerCase().match(/[\p{L}\p{M}\d]+/gu)||[]).filter(x=>x.length>2&&!stop.has(x)));
   for(const k of keys)counts.set(k,(counts.get(k)||0)+1);
   return {sentence,i,keys};
  });
  for(const r of rows)r.score=[...r.keys].reduce((n,k)=>n+counts.get(k)-1,0)/Math.sqrt(r.keys.size||1);
  return rows.sort((a,b)=>b.score-a.score).slice(0,Number(field('Sentences'))).sort((a,b)=>a.i-b.i).map(r=>r.sentence).join('\n\n')||text;
 }
 function basic(){
  const t=input.value.trim();
  if(!t&&mode!=='prompts')return status('Enter some text first.');
  switch(mode){
   case 'write':{
    const format=field('Format');
    const lines=t.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    const body=lines.map((line,i)=>format==='Outline'?(i+1)+'. '+line:format==='Checklist'?'☐ '+line:line).join(format==='Paragraphs'?'\n\n':'\n');
    return show([field('Title'),body].filter(Boolean).join('\n\n'),'Formatted');
   }
   case 'grammar':{
    const cleaned=t.replace(/[ \t]+/g,' ').replace(/ +([,.;?!])/g,'$1').replace(/\b(the|a|an|to|of|is|and)(?: +\1)+\b/gi,'$1').replace(/\bi\b/g,'I').replace(/\b(don|doesn|isn|aren|didn|couldn|wouldn|shouldn)t\b/gi,"$1't").replace(/(^|[.!?]\s+|\n)([a-z])/g,(_,s,c)=>s+c.toUpperCase());
    return show(cleaned,cleaned===t?'No basic changes':'Rule-based edits');
   }
   case 'resume':return show([[field('Name'),field('Role'),field('Contact')].filter(Boolean).join('\n'),'EXPERIENCE & EDUCATION\n'+t,field('Skills')?'SKILLS\n'+field('Skills'):''].filter(Boolean).join('\n\n'),'Plain text');
   case 'email':{
    const [hello,bye]={Formal:['Dear','Yours sincerely'],Friendly:['Hi','Thanks'],Professional:['Hello','Best regards']}[field('Tone')];
    return show('Subject: '+(field('Subject')||t.split('\n')[0].slice(0,70))+'\n\n'+hello+' '+(field('Recipient')||(hello==='Dear'?'Team':'there'))+',\n\n'+t+'\n\n'+bye+',\n'+(field('Sender')||'[Your name]'),'Template');
   }
   case 'summary':return show(summary(t),'Extractive');
   case 'translate':{
    const src=field('Direction').startsWith('English')?0:1;
    const pair=phrases.find(p=>p[src].toLowerCase()===t.toLowerCase());
    if(pair)return show(pair[1-src],'Phrasebook');
    status('Phrase not found. This is a prompt for a translator.');
    return show(prompts[src?'Translate to English':'Translate to Urdu']+'\n\n'+t,'Prompt only');
   }
   default:return show(instruction(),'Prompt only');
  }
 }
 function instruction(){
  const steps={write:'Write a polished draft using the selected format.',grammar:'Correct English grammar and spelling. Return the revised text only.',resume:'Create a clear resume without inventing facts.',email:'Draft a concise email including a subject.',summary:'Summarize the source in the requested number of sentences.',code:field('Task')+' the following code or problem. State assumptions.',prompts:prompts[field('Template')]};
  const context=modes[mode].slice(5).filter(([k])=>!['Task','Template'].includes(k)&&field(k)).map(([k])=>k+' = '+field(k));
  return [steps[mode],...context,input.value.trim()].filter(Boolean).join('\n\n');
 }
 function engine(){
  const translate=mode==='translate',en=field('Direction').startsWith('English');
  return {api:translate?window.Translator:window.LanguageModel,options:translate?{sourceLanguage:en?'en':'ur',targetLanguage:en?'ur':'en'}:{},translate};
 }
 async function availability(){
  const check=++token,{api,options,translate}=engine();
  $('generate').hidden=true;
  $('support').textContent='Basic tools are ready. Checking on-device features…';
  const timeout=setTimeout(()=>{
   if(check===token)$('support').textContent='Model check delayed. You can continue using the basic tools.';
  },3000);
  let ok=false;
  try{ok=await api?.availability(options)==='available'}catch{}
  clearTimeout(timeout);
  if(check!==token)return;
  $('support').textContent=ok?'Ready on this device. Review generated content for errors.':'No compatible local '+(translate?'translation pair':'AI model')+' ready. Basic tools work without a model.';
  $('generate').textContent=translate?'Translate on device':'Use on-device AI';
  $('generate').hidden=!ok;
 }
 $('generate').onclick=async()=>{
  if(!input.value.trim()&&mode!=='prompts')return status('Enter some text first.');
  const {api,options,translate}=engine(),id=++revision,text=translate?input.value.trim():instruction();
  let session;
  $('generate').disabled=true;status('Working on this device…');
  try{
   session=await api.create(options);
   const answer=translate?await session.translate(text):await session.prompt(text);
   if(id===revision){show(answer,translate?'Local translation':'Local AI');status('')}
  }catch{if(id===revision)status('Could not process this text. Try a shorter input or use the basic tool.')}
  finally{session?.destroy?.();$('generate').disabled=false}
 };
 $('compose').onsubmit=e=>{e.preventDefault();revision++;basic()};
 $('compose').oninput=e=>{revision++;words();if(e.target.id==='f-Direction'){result.value='';$('method').textContent='';availability()}};
 result.oninput=()=>revision++;
 $('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  if(!/\.(txt|md)$/i.test(file.name)||file.size>200000)return status('Choose a .txt or .md file up to 200 KB.');
  const id=++revision;
  try{
   const text=await file.text();if(id!==revision)return;
   if(text.length>50000||text.includes('\0'))return status('Choose plain text up to 50,000 characters.');
   if(input.value&&!confirm('Replace the current input with this file?'))return;
   input.value=text;words();
  }catch{status('Could not read that file.')}
 };
 $('copy').onclick=async()=>{
  if(!result.value)return status('Create a result first.');
  try{await navigator.clipboard.writeText(result.value);status('Copied.')}catch{result.select();status('Use your device’s Copy command.')}
 };
 $('save').onclick=()=>{
  if(!result.value)return status('Create a result first.');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([result.value],{type:'text/plain;charset=utf-8'}));a.download='connect-'+mode+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 $('clear').onclick=()=>{
  if(!confirm('Clear the input and result for this tool?'))return;
  const old=mode;drafts.delete(old);mode='';select(old);
 };
 for(const [key,[label]] of Object.entries(modes)){
  const b=document.createElement('button');b.dataset.mode=key;b.textContent=label;b.onclick=()=>{
   select(key);
   if(location.pathname.startsWith('/writing/')){
    document.querySelector('.intro h1').textContent='Writing Desk';
    document.querySelector('.intro p').textContent='Your text stays in this tab.';
    document.title='Writing Desk · VWEB.DEV Connect';
    history.replaceState(null,'','/writing/'+key);
   }
  };$('modes').append(b);
 }
 const requested=location.pathname.split('/')[2];
 select(Object.hasOwn(modes,requested)?requested:'write');
})();
