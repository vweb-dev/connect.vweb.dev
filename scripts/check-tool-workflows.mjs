import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:process.env.QA_BROWSER});
try{
 const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:390,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(10000);
 const base=process.argv[2]||'http://127.0.0.1:4181/';
 async function go(path){
  await p.goto(base+path,{waitUntil:'domcontentloaded',timeout:90000});
  await p.waitForTimeout(400);
  console.log(path);
 }
 await go('tools');
 await p.getByText('Merge PDF',{exact:true}).first().click();
 assert(await p.locator('.directory-card a[href="/convert/pdf"]').count());
 await p.click('.directory-layout>button');
 await p.reload({waitUntil:'domcontentloaded',timeout:90000});
 await p.locator('.bench-list').waitFor();
 await go('tools/json-formatter');
 await p.fill('#hub-json-input','{"name":"VWEB"}');
 await p.click('.bench-editor button');
 assert.equal(await p.inputValue('#hub-json-input'),'');
 await p.getByText('Undo clear',{exact:true}).click();
 assert.equal(await p.inputValue('#hub-json-input'),'{"name":"VWEB"}');
 await p.click('.bench-focus-btn');
 await p.keyboard.press('Escape');
 await p.click('.bench-more summary');
 await p.locator('.bench-more .tool61-actions button').first().click();
 await p.click('.bench-more summary');
 await p.getByText('How to use',{exact:true}).first().click();
 assert(await p.locator('details.tool61-guide[open]').count());
 await go('qr/wifi');
 assert((await p.locator('.tool59-selected .qr-editor-card').boundingBox()).y<(await p.locator('.tool59-selected .qr-preview-card').boundingBox()).y);
 await go('pakistan.html');
 await p.click('[data-tool=salary]');
 await p.fill('#base','1000');
 await p.click('.bench-picker summary');await p.click('[data-tool=bill]');
 await p.click('.bench-picker summary');await p.click('[data-tool=salary]');
 assert.equal(await p.inputValue('#base'),'1000');
 assert.deepEqual(errors,[]);
 console.log('Interactions passed');
}finally{await b.close()}
