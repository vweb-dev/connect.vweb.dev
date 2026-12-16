import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),routes=JSON.parse(read('data/tool-routes.json')).tools,sw=read('sw.js');
test('all route identifiers and canonical destinations are unique',()=> {
 assert.equal(new Set(routes.map(x=>x.id)).size,routes.length);
 assert.equal(new Set(routes.map(x=>x.path)).size,routes.length);
 for(const x of routes){assert.match(x.path,/^\/[a-z0-9-]+\/[a-z0-9-]+$/);assert.ok(x.title&&x.target&&x.section,x.id)}
});
test('conversion suite and QR workspace are installed',()=>{
 for(const id of ['convert72-suite','c72-unit-category','c72-data-mode','c72-encoding-mode','c72-base-from','c72-text-mode','qr-design','qr-reset'])assert.ok(html.includes('id="'+id+'"'),id);
 for(const p of ['assets/conversion-suite-v72.js','assets/qr-studio.js','assets/connect-release-v80.js'])assert.ok(existsSync(new URL('../'+p,import.meta.url)),p);
});
test('speed test uses the confirmed FAST widget and a comparison to Ookla',()=>{
 assert.match(html,/href="https:\/\/fast\.com\/"/);
 assert.match(html,/href="https:\/\/www\.speedtest\.net\/"/);
 assert.doesNotMatch(html,/src="https:\/\/speed\.speedtestcustom\.com\//);
});
test('service advertisements have local illustrations and brand attribution',()=>{
 assert.equal((html.match(/class="connect-ad-card"/g)||[]).length,4);
 assert.equal((html.match(/class="connect-ad-illustration"/g)||[]).length,4);
 assert.match(html,/Powered by/);
 assert.ok(html.includes('src="/assets/connect-visuals/brand.webp" alt="VWEB.DEV"'));
});
test('PWA precache only references committed assets',()=>{
 const items=sw.match(/const APP=\[([\s\S]*?)\];/)?.[1];
 assert.ok(items);
 for(const match of items.matchAll(/'([^']+)'/g)){const url=match[1];if(url==='/'||url==='/index.html')continue;assert.ok(existsSync(new URL('..'+url,import.meta.url)),url)}
 assert.doesNotMatch(items,/librespeed/);
});

test('service cards use distinct, offline-ready decorative images',()=>{
 const images=[...html.matchAll(/<img class="connect-ad-illustration" src="([^"]+)"[^>]*>/g)];
 assert.deepEqual(images.map(m=>m[1]),['design','build','commerce','automation'].map(name=>'/assets/connect-visuals/service-'+name+'.webp'));
 for(const [tag,path] of images){
  assert.match(tag,/alt=""/);
  assert.match(tag,/loading="lazy"/);
  assert.ok(sw.includes(path),path);
 }
});
test('release scripts do not inject duplicate discovery searches into unrelated pages',()=>{
 const release=read('assets/connect-release-v80.js');
 assert.doesNotMatch(release,/createElement\('input'\).*type='search'/);
 assert.ok(!release.includes('root.querySelectorAll(\'a[href],article\')'));
});
test('PWA install survives an individual optional cache fetch failure',()=>{
 assert.match(sw,/Promise\.all\(APP\.slice\(i,i\+6\)\.map/);
 assert.match(sw,/Offline cache skipped/);
 assert.match(sw,/vweb-connect-static-v\d+/);
});

test('all stylesheet and script references are present in repository',()=>{
 const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))(?:\?[^"]*)?"/g)].map(x=>x[1]);
 assert.ok(assets.length>=30,'Expected published local assets');
 for(const item of assets)assert.ok(existsSync(new URL('..'+item,import.meta.url)),item);
});
test('service cards keep outbound destinations and descriptive copy',()=>{
 const cards=html.match(/<a class="connect-ad-card"[\s\S]*?<\/a>/g)||[];
 assert.equal(cards.length,4);
 for(const card of cards){assert.match(card,/href="https:\/\/vweb\.dev\/"/);assert.match(card,/<strong>[^<]+<\/strong>/)}
});

test('Connect 2.1 recent tools and presets are linked',()=>{assert.match(html,/assets\/connect21-journey\.js/);assert.match(html,/assets\/connect21-journey\.css/);const journey=read('assets/connect21-journey.js');assert.match(journey,/connect21-recent/);assert.match(journey,/convert-image-format/)});

test('Connect 3.0 workspace and QR presets are available with no paid API',()=>{
 assert.match(html,/assets\/connect30-workspace\.js/);
 assert.match(html,/assets\/connect30-workspace\.css/);
 const workspace=read('assets/connect30-workspace.js');
 assert.match(workspace,/connect30-favorites/);
 assert.match(workspace,/hub-command-open/);
 assert.match(workspace,/data-qr-type/);
 assert.doesNotMatch(workspace,/\bfetch\(/);
});

test('Connect 3.0 conversion result export is registered',()=>{
 assert.match(html,/assets\/connect30-export\.js/);
 assert.match(html,/assets\/connect30-experience\.css/);
 const exportCode=read('assets/connect30-export.js');
 assert.match(exportCode,/connect30-export-bar/);
 assert.match(exportCode,/URL\.createObjectURL/);
 assert.match(sw,/connect30-export\.js/);
});
