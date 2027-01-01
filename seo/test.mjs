import assert from 'node:assert/strict';
import {readFileSync as read, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {routes,questions,developer,credit,url} from './content.mjs';

const text = file => read(file,'utf8');
let validated=0;
function validate(verification) {
 const allCanonicals=[];
 for (const route of routes) {
  const file=route.path==='/'?'public/index.html':'public'+route.path+'.html';
  const html=text(file);
  const head=html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
  assert(head,'Explicit head missing: '+file);
  assert.equal((head.match(/<title>/g)||[]).length,1);
  assert(head.includes('<title>'+route.title+'</title>'));
  assert(head.includes('<meta name="description" content="'+route.description+'">'));
  assert(head.includes('<meta name="author" content="'+developer+'">'));
  assert(head.includes('<meta name="robots" content="index, follow, max-image-preview:large">'));
  assert(!/noindex|nofollow/i.test(head));
  const canonical=head.match(/<link rel="canonical" href="([^"]+)">/g);
  assert.deepEqual(canonical,['<link rel="canonical" href="'+url(route.path)+'">']);
  allCanonicals.push(url(route.path));
  for(const tag of ['og:title','og:description','og:url','og:image','og:image:width','og:image:height','og:image:alt','twitter:card','twitter:image','twitter:image:alt']) assert(head.includes(tag), tag+' missing');
  assert(head.includes('href="/favicon.ico"')&&head.includes('href="/favicon.svg"'));
  if(verification)assert(head.includes('name="google-site-verification" content="'+verification+'"'));
  else assert(!head.includes('name="google-site-verification"'));
  const graph=JSON.parse(head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(graph['@context'],'https://schema.org');
  const game=graph['@graph'].find(node=>node['@type']==='VideoGame');
  const website=graph['@graph'].find(node=>node['@type']==='WebSite');
  const person=graph['@graph'].find(node=>node['@type']==='Person');
  assert.equal(person.name,developer);
  assert.equal(person.url,url('/developer'));
  assert.equal(game.name,'Drift Bay');
  assert.equal(game.url,url('/'));
  for(const node of [game,website]) {
   assert.equal(node.author['@id'],person['@id']);
   assert.equal(node.creator['@id'],person['@id']);
  }
  assert(!JSON.stringify(graph).match(/aggregateRating|"review"|award|downloadCount/));
  const body=html.slice(html.indexOf('<body>'));
  assert(body.includes(credit));
  assert.equal((body.match(/<h1[ >]/g)||[]).length,1);
  for(const other of routes.slice(1)) assert(body.includes('href="'+other.path+'"'),file+' link to '+other.path+' missing');
  if(route.path==='/'){
   assert(body.includes('Pilot a tugboat, dodge hazards, collect stars and chase your best score.'));
   const gameFile=body.match(/<script defer src="\/(assets\/game\/[a-f0-9]{20}\.js)"><\/script>/)?.[1];
   assert(gameFile&&existsSync('public/'+gameFile));
   const code=text('public/'+gameFile);
   assert(gameFile.includes(createHash('sha256').update(code).digest('hex').slice(0,20)));
   assert.equal(code,text('index.html').match(/<script>([\s\S]*?)<\/script>/)[1]);
   assert(body.indexOf('<script defer src="/react-18.3.1.js">')<body.indexOf('<script defer src="/'+gameFile+'">'));
  }else{
   assert(!body.includes('<script')&&!body.includes('<canvas'));
   assert(body.includes('href="/"'));
  }
  if(route.path==='/faq'){
   const faq=graph['@graph'].find(n=>n['@type']==='FAQPage');
   assert.equal(faq.mainEntity.length,questions.length);
   for(const [question,answer] of questions){
    assert(body.includes(question)&&body.includes(answer));
    assert(faq.mainEntity.some(x=>x.name===question&&x.acceptedAnswer.text===answer));
   }
  }
  validated++;
 }
 const sitemap=text('public/sitemap.xml');
 assert(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
 assert(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
 assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),allCanonicals);
 assert.equal(new Set(allCanonicals).size,5);
 const robots=text('public/robots.txt');
 assert(robots.includes('User-agent: *\nAllow: /\nDisallow: /api/\n'));
 assert(robots.includes('Sitemap: '+url('/sitemap.xml')));
 assert(!/^Disallow:\s*\/\s*$/m.test(robots));
 for(const f of ['favicon.svg','favicon.ico','social-preview.jpg','seo.css','react-18.3.1.js'])assert(read('public/'+f).length>0);
 const image=read('public/social-preview.jpg');
 assert.equal(image.readUInt16BE(0),0xffd8);
 // Read JPEG Start of Frame to ensure social metadata matches the actual image.
 let dimensions;
 for(let i=2;i+8<image.length;){
  assert.equal(image[i],0xff,'Invalid JPEG marker'); const marker=image[i+1], len=image.readUInt16BE(i+2);
  if([0xc0,0xc1,0xc2].includes(marker)){dimensions=[image.readUInt16BE(i+7),image.readUInt16BE(i+5)];break}
  if(marker===0xda||len<2)break;i+=2+len;
 }
 assert.deepEqual(dimensions,[1200,630]);
 const icon=read('public/favicon.ico');
 assert.equal(icon.readUInt16LE(2),1);
 assert(Array.from({length:icon.readUInt16LE(4)},(_,i)=>[icon[6+i*16],icon[7+i*16]]).some(([w,h])=>w===48&&h===48));
 const vercel=JSON.parse(text('vercel.json'));
 assert.equal(vercel.cleanUrls,true);assert.equal(vercel.trailingSlash,false);
 assert.equal(vercel.outputDirectory,'public');
 assert(!JSON.stringify(vercel).includes('noindex'));
}
const configured=(process.env.GOOGLE_SITE_VERIFICATION||'').trim();
const escaped=configured.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
validate(escaped);
try {
 const token='seo-test"&<>\u0027';
 const build=spawnSync(process.execPath,['build.mjs'],{env:{...process.env,GOOGLE_SITE_VERIFICATION:token},encoding:'utf8'});
 assert.equal(build.status,0,build.stderr);
 validate('seo-test&quot;&amp;&lt;&gt;&#39;');
} finally {
 const restore=spawnSync(process.execPath,['build.mjs'],{env:process.env,encoding:'utf8'});
 assert.equal(restore.status,0,restore.stderr);
}
const worker=(await import('../dist/server/index.js')).default;
for (const route of routes) {
 const response=await worker.fetch(new Request('https://test.invalid'+route.path),{});
 assert.equal(response.status,200);
 assert(response.headers.get('content-type').includes('text/html'));
 const html=await response.text();
 assert(html.includes(route.title)&&html.includes(credit));
}
for(const [file,type] of [['robots.txt','text/plain'],['sitemap.xml','application/xml'],['social-preview.jpg','image/jpeg'],['favicon.ico','image/x-icon'],['favicon.svg','image/svg+xml'],['seo.css','text/css']]){
 const response=await worker.fetch(new Request('https://test.invalid/'+file),{});
 assert.equal(response.status,200);
 assert(response.headers.get('content-type').startsWith(type));
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),read('public/'+file));
}
assert.equal((await worker.fetch(new Request('https://test.invalid/nonexistent-seo-page'),{})).status,404);
console.log('SEO checks passed: '+validated+' HTML page validations (normal and escaped verification token), sitemap, robots, canonical/JSON-LD, social image/favicon, deferred bundles, 11 worker routes and missing-page 404.');
