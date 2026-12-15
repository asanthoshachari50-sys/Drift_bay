import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=read('index.html','utf8').replace('<html lang="en">','<html lang="en" data-ranked>');
const js=html.split('<script>')[1].split('</script>')[0];
const hash=createHash('sha256').update(js).digest('base64');
// Compile the very same physics, course and scoring rules as the browser.
// No client-provided code ever enters the verifier.
function section(start,end){
 const a=js.indexOf(start),b=js.indexOf(end,a);
 if(a<0||b<=a)throw Error('Missing engine section '+start);
 return js.slice(a,b)
}
const rules=[
 section('let speed=1','function gateSound'),
 section('function surf(dt)',' foamClock+=dt;')+'}',
 section('let lane=0','// Local profiles'),
 section('function courseRandom','function nickname'),
 section('function resetRun','function markers'),
 section('function addRow','function moveRun'),
 section('function applyMove','function label'),
 section('function runStep',' if(!lives){')+'return lives?0:total;}'
].join('\n');
const source=read('server.mjs','utf8').replace('/*RULES*/',()=>rules)
 .replace('/*NAME*/',()=>section('function nickname','function localRanks'));
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const HTML='+JSON.stringify(html)+',REACT='+JSON.stringify(read('react-18.3.1.js','utf8'))+',HASH='+JSON.stringify(hash)+';\n'+source);
