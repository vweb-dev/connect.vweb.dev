import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.QA_BROWSER});
try{
 const page=await browser.newPage({serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(10000);
 await page.goto((process.argv[2]||'http://127.0.0.1:4181/')+'pakistan.html',{waitUntil:'domcontentloaded',timeout:90000});
 for(const width of [360,1366]){
  await page.setViewportSize({width,height:840});
  async function run(id,fields,expected,selector='#answer'){
   if(await page.locator('.bench-picker:not([open])').count())await page.click('.bench-picker summary');
   await page.click('[data-tool="'+id+'"]');
   await page.waitForSelector('[data-tool="'+id+'"][aria-pressed=true]',{state:'attached'});
   await page.locator('#work #title').waitFor();
   for(const [key,val] of Object.entries(fields)){
    const field=page.locator('#'+key);
    if(await field.evaluate(e=>e.tagName==='SELECT'))await field.selectOption(val);
    else await field.fill(String(val));
   }
   if(expected)assert.match(await page.innerText(selector),expected,id);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
   console.log(width,id);
  }
  await run('bill',{plan:'Your bill rate',usage:'Units used',fpa:0,units:150,rate:30,days:30},/Daily use · 5.00/);
  await page.selectOption('#plan',{label:'IESCO protected'});
  await page.fill('#loadKW','2');
  assert.match(await page.innerText('#answer'),/Estimated bill · PKR 2,304.50/);
  await page.fill('#units','201');
  assert.equal(await page.innerText('#answer'),'');
  await page.selectOption('#plan',{label:'IESCO unprotected'});
  assert.match(await page.innerText('#answer'),/Estimated bill · PKR 7,353.10/);
  await page.selectOption('#usage',{label:'Meter readings'});
  await page.fill('#previous','1000');
  await page.fill('#present','990');
  assert.equal(await page.innerText('#answer'),'');
  await page.fill('#present','1050');
  await page.selectOption('#plan',{label:'IESCO lifeline'});
  await page.fill('#fpa','-10');
  assert.match(await page.innerText('#answer'),/Estimated bill · PKR 187.50/);
  await run('salary',{base:50000,tax:500,other:500},/Monthly net · PKR 49,000/);
  await run('zakat',{cash:1000,metal:3000,nisab:4000},/Estimated Zakat · PKR 100/);
  await run('land',{size:1,unit:'Acres'},/Square feet · 43,560/);
  await run('words',{amount:100001.25,format:'UPPERCASE'},/ONE LAKH ONE RUPEE/);
  await run('age',{born:'2024-02-29',asof:'2024-03-07'},/1 week and 0 days/);
  await run('urdu',{urdu:'پاکستان زندہ باد'},/3 words/);
  const doc={business:'Sample',client:'Test',discount:10,date:'2026-01-01',deadline:'2026-01-10'};
  await run('invoice',{...doc,item1:'Design',cost1:100,paid:60},/Balance due · PKR 30/,'#sheet');
  await run('quote',{...doc,item2:'Design',cost2:100},/Valid until 2026-01-10/,'#sheet');
  await page.fill('#deadline','2025-12-01');
  assert(!await page.locator('#fields').evaluate(f=>f.checkValidity()));
  await run('card',{person:'Sample',layout:'Centered'});
  assert.equal(await page.locator('canvas').count(),1);
  await run('cv',{person:'Sample',study:'School',jobs:'Work',order:'Education',projects:'App'},/Education[\s\S]*Experience[\s\S]*Projects/,'#sheet');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
