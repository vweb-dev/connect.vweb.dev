import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),app=read('assets/app.js'),hub=read('assets/hub.js'),
 style=read('assets/style.css'),worker=read('sw.js'),catalog=JSON.parse(read('data/connect-hub.json'));
test('all 14 active routes remain navigable with unique DOM IDs',()=>{
 const pages=[...html.matchAll(/\bid="page-([\w-]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(pages).size,16);
 for(const page of pages)assert.ok(app.includes("'"+page+"'"),page+' missing in router');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,'duplicate DOM IDs');
});
test('contextual navigation retains accessible keyboard route focus',()=>{
 for(const id of ['hub-context','hub-context-label','hub-context-actions'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(app,/function renderContext\(key\)/);
 assert.match(app,/function route\(focusHeading\)/);
 assert.match(app,/heading\.focus\(\{preventScroll:true\}\)/);
 assert.match(style,/\.hub-context-location/);
});
test('home journeys and counters map to verified catalog',()=>{
 for(const id of ['hub-count-studios','hub-count-apps','hub-count-courses','hub-count-tools'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(catalog.studios.length>=7&&catalog.apps.length>=70&&catalog.courses.length>=5);
 assert.match(hub,/hub-count-apps/);
 assert.match(hub,/quickToolIndex\.length/);
 assert.match(html,/class="hub-journey-grid"/);
 assert.match(html,/href="\/convert"/);
});
test('search can open specific local tools from homepage and command palette',()=>{
 assert.match(hub,/const quickToolIndex=\[/);
 for(const id of ['password','text','units','csv','json','encode','hash','uuid','qr','contrast'])
  assert.ok(hub.includes("tool:'"+id+"'"),id);
 assert.match(hub,/function openIndexedResult\(item\)/);
 assert.match(hub,/new CustomEvent\('connect:open-tool'/);
 assert.match(hub,/window\.addEventListener\('connect:open-tool'/);
 assert.match(hub,/openIndexedResult\(item\)/);
});
test('app directory layouts and WinGet selection remain first-party operations',()=>{
 for(const id of ['hub-app-view-grid','hub-app-view-list','hub-winget-selected-list'])
  assert.ok(html.includes('id="'+id+'"'));
 assert.match(hub,/appLayout==='list'/);
 assert.match(hub,/hub-winget-picked-chip/);
 assert.match(hub,/selectedWinget\.delete\(id\)/);
 assert.match(style,/\.hub-app-grid\.is-list/);
 assert.doesNotMatch(hub,/child_process|execSync|spawnSync/);
});
test('site shell and PWA cache use consistent current revision',()=>{
 assert.match(worker,/vweb-connect-static-v\d+/);
 for(const asset of ['app.js','hub.js'])
  assert.match(html,new RegExp('/assets/'+asset+'\\?v=[^\\"]+'),asset);
 assert.match(html,/\/assets\/converter\.js\?v=[^\"]+/);
 assert.ok(html.includes('/assets/style.css?v=159'));
 assert.match(html,/id="hub-offline-catalog"/);
 assert.match(hub,/restoreStaticCatalog/);
});

test('local workspace supports pinned quick tools without breaking old exports',()=>{
 assert.match(hub,/pinnedTools:Array\.isArray\(p\.pinnedTools\)/);
 assert.match(hub,/state\.pinnedTools=Array\.isArray\(p\.pinnedTools\)/);
 assert.match(hub,/id="hub-data-export"|vweb-connect-workspace/);
 assert.match(hub,/connect:pins-changed/);
 assert.match(hub,/function refreshPins/);
 assert.match(hub,/renderDashboard\(\)/);
 assert.match(html,/id="qt-pin-tool"/);
 assert.match(style,/#qt-pin-tool\[aria-pressed=true\]/);
});

test('removed media pages have no navigation links or broken routes',()=>{
 assert.ok(!html.includes('href="#watch"')&&!html.includes('href="#discover"'));
 assert.ok(!html.includes('id="page-watch"')&&!html.includes('id="page-discover"'));
 assert.match(app,/key='home';history\.replaceState\(null,'','#home'\)/);
});

test('QR studio is an independent route with complete navigation',()=>{
 assert.ok(html.includes('id="page-qr"'));
 assert.ok(html.includes('href="/qr"'));
 assert.ok(read('assets/app.js').includes("'qr'"));
 assert.ok(read('assets/hub.js').includes("destination:'#qr'"));
});

test('shared workspace saves only Hub-owned fields and dashboard includes recent apps',()=>{
 assert.match(hub,/const HUB_STATE_KEYS=\[/);
 assert.match(hub,/for\(const field of HUB_STATE_KEYS\)latest\[field\]=state\[field\]/);
 assert.match(hub,/localStorage\.setItem\(STORAGE,JSON\.stringify\(latest\)\)/);
 assert.match(hub,/recentAppIds\.forEach\(id=>/);
 assert.match(hub,/\/apps\?app=/);
});

test('dashboard reports valid progress and resumes courses through LMS',()=>{
 assert.match(hub,/const validCompleted=course=>/);
 assert.match(hub,/new Set\(entries\.filter\(n=>Number\.isInteger\(n\)/);
 assert.match(hub,/hub-course-progress-track/);
 assert.match(hub,/aria-valuenow/);
 assert.match(hub,/window\.ConnectLMS\?\.open\(course\.id\)/);
});

test('ArtCraft Studio and Craft Apps directory are distinct, synchronized entries',()=>{
 const studio=catalog.apps.find(app=>app.id==='artcraft');
 const crafts=catalog.apps.find(app=>app.id==='artcraft-craft-apps');
 assert.equal(studio?.open,'https://app.getartcraft.com/');
 assert.equal(crafts?.open,'https://getartcraft.com/apps');
 assert.match(crafts.desc,/alpha or in development/);
 const embedded=JSON.parse(html.split('id="hub-offline-catalog">')[1].split('</script>')[0]);
 for(const entry of [studio,crafts])assert.deepEqual(embedded.apps.find(app=>app.id===entry.id),entry);
 assert.match(worker,/vweb-connect-static-v192/);
});

test('v156 task-first homepage remains responsive and navigable',()=>{
 assert.match(style,/Connect visual refresh v156/);
 assert.match(style,/#page-home>\.hub-hero\{order:-2\}/);
 assert.match(style,/@media\(max-width:800px\)/);
 assert.match(style,/@media\(max-width:520px\)/);
 assert.match(style,/prefers-reduced-motion:reduce/);
 assert.match(html,/id="hub-global-form"/);
});

test('v157 global design remains scoped to core views and preserves list mode',()=>{
 assert.match(style,/Connect v157: shared visual foundation/);
 for(const page of ['page-apps','page-studios','page-convert','page-tools','page-qr','page-ai','page-academy','page-dashboard'])assert.ok(style.includes('#'+page),page);
 assert.match(style,/#page-apps \.hub-app-grid:not\(\.is-list\)/);
 assert.match(style,/#page-dashboard \.hub-dashboard-progress/);
 assert.match(style,/prefers-reduced-motion:reduce/);
 assert.match(html,/\/assets\/style\.css\?v=159/);
});

test('v158 mobile navigation supports accessible modal dismissal',()=>{
 const mobile=read('assets/mobile-app.js'),mobileCss=read('assets/mobile-app.css');
 assert.match(mobile,/event\.key==='Escape'\)\{event\.preventDefault\(\);closeSheet\(\)/);
 assert.match(mobile,/panel\.contains\(document\.activeElement\)/);
 assert.match(mobile,/panel\.setAttribute\('aria-label',sheetNames\[id\]\)/);
 assert.match(mobileCss,/v158: compact, accessible navigation dock/);
 assert.match(mobileCss,/env\(safe-area-inset-bottom\)/);
 assert.match(mobileCss,/prefers-reduced-motion:reduce/);
 assert.ok(html.includes('/assets/mobile-app.css?v=158'));
 assert.ok(html.includes('/assets/mobile-app.js?v=158'));
});

test('v159 Converter Studios preview, progress and accessible output behavior',()=>{
 const converter=read('assets/converter.js');
 assert.match(converter,/convert159-progress/);
 assert.match(converter,/convert159-result-preview/);
 assert.match(converter,/aria-live/);
 assert.match(converter,/aria-busy/);
 assert.match(converter,/Download '\+filename/);
 assert.match(style,/v159 Convert Studios/);
 assert.match(html,/\/assets\/converter\.js\?v=159/);
 assert.match(html,/\/assets\/style\.css\?v=159/);
});

test('v160 Academy counts unique valid lessons and resumes unfinished work',()=>{
 const lms=read('assets/lms.js'),lmsCss=read('assets/lms.css');
 assert.match(lms,/const done=new Set\(valid\)\.size/);
 assert.match(lms,/const resumeIndex=\(s,c\)=>/);
 assert.match(lms,/resumeIndex\(s,c\)/);
 assert.match(lms,/search\.split\(\/\\s\+\/\)\.every/);
 assert.match(lms,/lms-catalog-count'\)\.setAttribute\('aria-live','polite'\)/);
 assert.match(lmsCss,/v160 Academy: accessible course discovery/);
 assert.match(html,/\/assets\/lms\.js\?v=176/);
 assert.match(html,/\/assets\/lms\.css\?v=160/);
});

test('v161 Typing and Mouse practice completion and timing checks',()=>{
 const typing=read('assets/connect-typing-course.js');
 const mouse=read('assets/connect-mouse-course.js');
 assert.match(typing,/const passed=s=>lessons\.reduce/);
 assert.match(mouse,/const passed=s=>lessons\.reduce/);
 assert.match(typing,/Number\(s\[i\]\.accuracy\)>=90/);
 assert.match(mouse,/Number\(s\[i\]\.accuracy\)>=90/);
 assert.match(typing,/Best: /);
 assert.match(mouse,/function startSession\(\)/);
 assert.match(mouse,/function miss\(\).*startSession\(\)/);
 assert.match(mouse,/const latest=\{accuracy,seconds:/);
 assert.match(html,/\/assets\/connect-typing-course\.js\?v=161/);
 assert.match(html,/\/assets\/connect-mouse-course\.js\?v=161/);
});

test('v162 premium Academy reading ignores out-of-order API responses',()=>{
 const source=read('assets/academy-studio-v3.js');
 const css=read('assets/academy-studio-v3.css');
 assert.match(source,/let dictionaryQuery=0,bookQuery=0/);
 assert.match(source,/const queryId=\+\+dictionaryQuery/);
 assert.match(source,/const queryId=\+\+bookQuery/);
 assert.ok((source.match(/queryId!==dictionaryQuery/g)||[]).length>=4);
 assert.ok((source.match(/queryId!==bookQuery/g)||[]).length>=3);
 assert.match(css,/Premium Web v162/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(html,/\/assets\/academy-studio-v3\.js\?v=162/);
 assert.match(html,/\/assets\/academy-studio-v3\.css\?v=162/);
});

test('v164 Apps search shortcut follows visible SPA route',()=>{
 const apps=read('assets/apps-studio-v56.js');
 assert.match(apps,/document\.getElementById\('page-apps'\)\?\.hidden!==false/);
 assert.match(apps,/event\.preventDefault\(\);event\.stopPropagation\(\);\$\('hub-app-search'\)\.focus\(\)/);
 assert.match(html,/\/assets\/apps-studio-v56\.js\?v=164/);
});


test('v164 local artwork preserves accessible decorative image markup',()=>{
 for(const name of ['home','apps','studios','academy']){
  const src='/assets/connect-visuals/'+name+'.webp';
  const tag=html.match(/<img\b[^>]*>/g).find(t=>t.includes('connect-v164-art')&&t.includes(src));
  assert.ok(tag?.includes('alt=""') && tag.includes('width="960" height="720"'),name);
  assert.ok(tag.includes(name==='home'?'loading="eager"':'loading="lazy"'),name);
  assert.ok(worker.includes('/assets/connect-visuals/'+name+'.webp'));
 }
 const css='/assets/connect-visuals/visuals-v164.css';
 assert.ok(html.includes('href="'+css+'"') && worker.includes(css));
 assert.ok(html.includes('connect-v164-title'));
 assert.ok(html.includes('connect-v164-academy'));
});

test('v166 section, course and category artwork is available offline',()=>{
 const names='network qr convert ai pc daily play offers community dashboard account offline windows11 canva python htmlcss excel practice quick developer design files activation system'.split(' ');
 for(const name of names){
  const path='/assets/connect-visuals/'+name+'.webp';
  assert.ok(worker.includes(path),path);
  assert.equal(readFileSync(new URL('..'+path,import.meta.url)).toString('ascii',8,12),'WEBP');
 }
 const css='/assets/connect-visuals/sections-v166.css';
 assert.ok(html.includes(css)&&worker.includes(css));
});

test('v167 homepage has one responsive shortcut grid and cached styles',()=>{
 const grid=html.match(/<div class="launch-grid">([\s\S]*?)<\/div>/)?.[1];
 assert.ok(grid);
 const routes=[...grid.matchAll(/href="\/([\w-]+)"/g)].map(m=>m[1]);
 assert.equal(routes.length,10);
 assert.equal(new Set(routes).size,10);
 for(const route of routes)assert.ok(html.includes('id="page-'+route+'"'));
 for(const [,src] of grid.matchAll(/src="([^"]+)"/g))assert.ok(worker.includes(src));
 const css='/assets/workspace-v167.css';
 assert.ok(html.includes(css)&&worker.includes(css));
 assert.match(read(css.slice(1)),/prefers-reduced-motion:no-preference/);
});

test('ASTER Multiseat uses local cached artwork and links to trial and pricing',()=>{
 const section=html.match(/<section [^>]*id="aster-multiseat"[\s\S]*?<\/section>/)?.[0];
 assert.ok(section);
 const image='/assets/connect-visuals/aster.webp';
 assert.ok(section.includes(image)&&worker.includes(image));
 for(const path of ['en#download','en/pricing']){
  assert.ok(section.includes('href="https://asterofficial.com/'+path+'" target="_blank" rel="noopener noreferrer"'));
 }
});

test('Personalized workspace links open individual Daily Desk tools',()=>{
 const routes=JSON.parse(read('data/tool-routes.json')).tools;
 for(const [id,tool] of [['tasks','daily-tasks'],['note','daily-notes'],['focus','daily-timer']]){
  const route=routes.find(entry=>entry.id===tool);
  assert.ok(html.includes('href="'+route.path+'" id="desk-'+id+'"'));
 }
});
test('Home customization and local branding are available offline',()=>{
 for(const file of ['desk-v173.js','desk-v173.css','connect-visuals/brand.webp']){
  assert.ok(worker.includes('/assets/'+file));
  assert.ok(html.includes('/assets/'+file));
 }
});

test('Creative tools and Windows setup are reachable and use versioned local assets',()=>{
 for(const [page,version] of [['studio',174],['setup',175]]){
  const markup=read(page+'.html');
  assert.ok(html.includes('/'+page+'.html'));
  for(const ext of ['js','css']){
   const file='assets/'+page+'-v'+version+'.'+ext;
   assert.ok(markup.includes('/'+file)&&worker.includes('/'+file)&&read(file).length>0);
  }
 }
 const setup=read('setup.html');
 for(const path of ['/windows/winget-installer','/windows/windows-help']){
  assert.ok(setup.includes(path)&&JSON.parse(read('data/tool-routes.json')).tools.some(t=>t.path===path));
 }
 assert.equal(setup.match(/type="checkbox"/g).length,7);
});

test('Writing Desk keeps drafts local and only offers ready on-device models',()=>{
 const page=read('writing.html'),js=read('assets/writing-v177.js');
 assert.ok(page.includes("connect-src 'none'")&&page.includes("form-action 'none'"));
 assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|puter\./);
 assert.ok(js.includes("availability(options)==='available'"));
 assert.ok(read('assets/tool-pages-v59.js').includes('/writing.html'));
 for(const ext of ['js','css'])assert.ok(worker.includes('/assets/writing-v177.'+ext));
});

test('Pakistan tools use local assets and keep entries out of storage and network requests',()=>{
 const page=read('pakistan.html'),js=read('assets/pakistan-v178.js');
 assert.ok(html.includes('href="/pakistan.html"'));
 assert.ok(page.includes("connect-src 'none'")&&page.includes("form-action 'none'"));
 assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|innerHTML/);
 for(const ext of ['js','css'])assert.ok(worker.includes('/assets/pakistan-v178.'+ext));
});

test('Public tool directory, offline navigation and sitemap use the same paths',()=>{
 const catalog=JSON.parse(read('data/public-tools.json')),xml=read('sitemap.xml');
 const paths=[...xml.matchAll(/<loc>https:\/\/connect\.vweb\.dev([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.equal(new Set(paths).size,paths.length);
 for(const area of ['studio','setup','pakistan','writing','project']){
  assert.ok(paths.includes('/'+area+'.html'));
  const source=read(area+'.html');
  assert.ok(source.includes('rel="canonical"')&&source.includes('property="og:image"'));
  for(const m of source.matchAll(/(?:src|href)="(\/assets\/[^"?]+)(?:\?[^"]*)?"/g)){
   assert.ok(worker.includes(m[1]),m[1]);
   assert.ok(read(m[1].slice(1)).length>0);
  }
  for(const slug of Object.keys(catalog[area]||{})){
   const path='/'+area+'/'+slug;
   assert.ok(paths.includes(path)&&source.includes('href="'+path+'"')&&worker.includes('"'+path+'"'),path);
  }
 }
 assert.ok(!paths.includes('/account')&&!paths.includes('/dashboard'));
});

test('specialist pages use the current Connect navigation',async()=>{
 const {spawnSync}=await import('node:child_process');
 const result=spawnSync(process.execPath,['scripts/shared-shell.mjs','--check'],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 for(const name of ['pakistan','writing','studio','setup','project']){
  assert.ok(read(name+'.html').includes('/assets/shared-shell.js'));
 }
});

test('Connect design system reaches all public, policy and admin templates',()=>{
 for(const page of ['index.html','privacy.html','terms.html','studio.html','setup.html','pakistan.html','writing.html','project.html','admin/index.php','admin/operations.php','admin/media.php']){
  assert.equal(read(page).split('/assets/connect-v187.css').length,2,page);
 }
 for(const asset of ['connect-v187.css','experience-v187.js']){
  assert.ok(read('sw.js').includes('/assets/'+asset));
 }
 assert.ok(read('assets/connect-v187.css').includes('prefers-reduced-motion:reduce'));
});

test('the tool workbench is available on all tool entry templates and in the offline cache',()=>{
 for(const asset of ['bench-v191.css','bench-v191.js']){
  for(const name of ['index','studio','setup','writing','pakistan','project']){
   assert.ok(read(name+'.html').includes('/assets/'+asset),name);
  }
  assert.ok(read('sw.js').includes('/assets/'+asset));
 }
});
