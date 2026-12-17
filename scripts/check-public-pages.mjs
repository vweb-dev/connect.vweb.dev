import fs from 'node:fs';
import assert from 'node:assert/strict';
const origin=process.argv[2]||'https://connect.vweb.dev';
const root='https://connect.vweb.dev';
const get=async path=>{
 const response=await fetch(origin+path,{signal:AbortSignal.timeout(30000)});
 assert.equal(response.status,200,path);
 return response.text();
};
const xml=await get('/sitemap.xml');
const paths=[...xml.matchAll(/<loc>https:\/\/connect\.vweb\.dev([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(paths.length,new Set(paths).size);
assert.equal(xml.trim().replaceAll('\r',''),fs.readFileSync('sitemap.xml','utf8').trim().replaceAll('\r',''));
const failures=[],images=new Set();
async function check(path){
 try{
  const html=await get(path);
  assert.equal(html.match(/rel="canonical"/g)?.length,1,'canonical count');
  assert.ok(html.includes('rel="canonical" href="'+root+path+'"'),'canonical URL');
  const image=html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(image?.startsWith(root+'/assets/'),'missing local OG image');
  images.add(image.slice(root.length));
  const schemas=[...html.matchAll(/type="application\/ld\+json">([^<]+)<\/script>/g)];
  assert.ok(schemas.length,'missing schema');
  for(const m of schemas)JSON.parse(m[1]);
 }catch(e){failures.push([path,e.message])}
}
for(let i=0;i<paths.length;i+=3)await Promise.all(paths.slice(i,i+3).map(check));
for(const path of images)assert.ok(fs.existsSync('.'+path),path);
console.log(paths.length,'sitemap pages,',images.size,'preview images, failures:',failures.length,failures.slice(0,6));
if(failures.length)process.exitCode=1;
