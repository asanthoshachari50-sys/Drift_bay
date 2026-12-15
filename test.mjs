import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from './dist/server/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_board.sql','utf8'));
const DB={prepare(sql){
 const stmt=db.prepare(sql);
 let values=[];
 return {bind(...args){values=args;return this},first:()=>stmt.get(...values),all:()=>({results:stmt.all(...values)})}
}};
const origin='https://test.invalid';
let checks=0;
async function call(path,body,status=200,user='a',from=origin){
 const headers={origin:from,'content-type':'application/json'};
 if(user)headers['oai-authenticated-user-id']=user;
 const response=await worker.fetch(new Request(origin+'/api/'+path,{method:body?'POST':'GET',headers,body:body&&JSON.stringify(body)}),{DB});
 const value=await response.json();
 assert.equal(response.status,status,JSON.stringify({path,value,expected:status,actual:response.status}));checks++;
 return value
}
const start=(name,user,status=200)=>call('start',{name},status,user);
const age=(ms=20000)=>db.prepare('UPDATE runs SET started=started-?').run(ms);
const run=(id,ticks=0,moves=[])=>({id,ticks,moves});
assert.deepEqual((await call('board',null,200,'')).rows,[]);
await call('start',{name:'Nila'},401,'');
await call('finish',run('x'.repeat(36),175),401,'');
assert.equal(db.prepare('SELECT count(*) AS n FROM runs').get().n,0);
assert.equal(db.prepare('SELECT count(*) AS n FROM leaders').get().n,0);
await call('start',{name:'Nila'},403,'a','https://elsewhere.invalid');
for(const name of ['',{},'Guest','gUeSt','a'.repeat(21),'!','<>','a\u202eb','x'.repeat(300)])await start(name,'a',400);
const {id}=await start('Nila','a');
await start('Nila','a',429);
await call('finish',run(id,170),409,'b');
await call('finish',run(id,170),409);
age();
for(const data of [{...run(id,170),score:500},run(id,0),run(id,1.5),run(id,54001),run(id,170,[[1,2]]),run(id,170,[[2,1],[1,1]]),run(id,170,Array(21).fill([1,1]))])await call('finish',data,400);
const base=run(id,175);
assert.deepEqual(await call('finish',base),{rank:1,best:84});
await call('finish',base,409);
await start('NILA','b',409);
const tie=await start('Arun','b');age();
await call('finish',run(tie.id,base.ticks),200,'b');
const high=await start('కిరణ్','c');age();
const top=await call('finish',run(high.id,317,[[0,-1]]),200,'c');
assert(top.best>84);
const {rows}=await call('board',null,200,'');
assert.deepEqual(rows.map(r=>r.rank),[1,2,2]);
assert.deepEqual(rows.map(r=>r.name),['కిరణ్','Arun','Nila']);
assert.deepEqual(Object.keys(rows[0]),['name','best','rank']);
const lower=await start('కిరణ్','c');age();
assert.deepEqual(await call('finish',run(lower.id,base.ticks),200,'c'),top);
const expired=await start('Nila','a');age(1900000);
await call('finish',run(expired.id,base.ticks),409);
const invalid=await start('Nila','a');age();
await call('finish',run(invalid.id,base.ticks+1),422);
assert.deepEqual((await call('board')).rows,rows);
// A returning player improves their record and immediately moves up the public board.
const improvement=await start('Nila','a');age();
const improved=await call('finish',run(improvement.id,317,[[0,-1]]));
assert(improved.best>84);
const after=(await call('board',null,200,'')).rows;
assert.equal(after.find(r=>r.name==='Nila').best,improved.best);
assert.equal(after.find(r=>r.name==='Nila').rank,1);
assert.equal(after.filter(r=>r.name==='Nila').length,1);
assert.equal(after.find(r=>r.name==='Arun').rank,3);
console.log('Ordering, ties and personal-best improvement passed');
for(const nickname of ['Two','Three','Four','Five','Six']){
 if(nickname==='Six'){await start(nickname,'a',409);continue}
 const item=await start(nickname,'a');age();
 await call('finish',run(item.id,317,[[110,'down']]),200)
}
const race=await start('Nila','a');age();
const concurrent=await Promise.allSettled([0,1].map(()=>call('finish',run(race.id,175))));
assert.equal(concurrent.filter(r=>r.status==='fulfilled').length,1);
assert(concurrent.find(r=>r.status==='rejected').reason.message.includes('"actual":409'));
assert.equal((await call('board')).rows.length,7);
console.log(checks,'successful checks. Profile cap, shield replay and concurrent duplicate checks passed');

// Exercise the deployed adapter with independent browser cookies against in-memory SQLite.
const {handler}=await import('./lib/vercel-adapter.mjs');
const nativeFetch=globalThis.fetch, oldBoard=process.env.BAY_BOARD;
delete process.env.BAY_BOARD;
globalThis.fetch=async(url,options)=>{
 const request=new Request(url,options);
 assert.equal(request.headers.get('cookie'),null);
 assert.equal(request.headers.get('oai-authenticated-user-id'),null);
 return worker.fetch(request,{DB})
};
async function client(action,body,cookie='',expected=200){
 const req={method:body?'POST':'GET',body,headers:{cookie,host:'driftbay.vercel.app',origin:'https://driftbay.vercel.app','content-type':'application/json'}};
 const res={setHeader(k,v){if(k==='Set-Cookie')this.cookie=v.split(';')[0]},status(code){this.code=code;return this},json(data){this.data=data}};
 await handler(req,res,action);
 assert.equal(res.code,expected);return res
}
try{
 const one=await client('start',{name:'North'});
 const two=await client('start',{name:'South'});
 assert(one.cookie&&two.cookie&&one.cookie!==two.cookie);
 age();
 await client('finish',run(one.data.id,175),two.cookie,409);
 await client('finish',run(one.data.id,175),one.cookie);
 await client('finish',run(two.data.id,317,[[0,-1]]),two.cookie);
 const publicBoard=await client('board');
 assert(!publicBoard.cookie);
 const byName=n=>publicBoard.data.rows.find(r=>r.name===n);
 assert(byName('North').rank>byName('South').rank);
 assert(!byName('Guest'));
 await client('start',{name:'North'},two.cookie,409);
 console.log('Two independent browsers and public standings passed')
}finally{
 globalThis.fetch=nativeFetch;
 if(oldBoard)process.env.BAY_BOARD=oldBoard
}

// Drive the compiled game at 60 Hz, then verify the recorded controls independently.
const compiled=readFileSync('lib/ranked-worker.mjs','utf8');
const engine=compiled.slice(compiled.indexOf('function replay('),compiled.indexOf('const headers='));
const replay=Function(engine+';return replay')();
const drive=Function('courseSeed','strategy','assert',engine.slice(engine.indexOf('{')+1,engine.indexOf(' let j=0;'))+`
 const moves=[];
 let last=-100,hunts=0,bends=0,attempted=false;
 for(let i=0;i<6000;i++){
  const row=rows.find(r=>!r.passed);
  const eta=(row.at-distance-.12)/(speed*1.54);
  function act(a){moves.push([i,a]);applyMove(a)}
  const target=(!hunts&&row.hunt&&strategy!=='avoid')?-1:row.safe;
  if(i<5400){
   if(!row.jump&&lane!==target&&eta<.86&&i-last>=10){
    act(Math.sign(target-lane));last=i
   }
   if(row.jump&&eta<=.43&&flight<0)act('up');
   if(!attempted&&row.hunt&&eta<=.43){
    attempted=true;
    if(strategy==='vault')act('up');
    if(strategy==='shield')act('down')
   }
  }
  const score=runStep(1/60);
  if(row.passed){
   if(row.hunt){
    hunts++;
    if(hunts===1&&strategy==='vault')assert.equal(feedback,'Shark vault  +200');
    if(hunts===1&&strategy==='shield')assert.equal(feedback,'Shield save!')
   }
   if(row.turn)bends++
  }
  if(score)return {score,moves,ticks:i+1,hunts,bends,cause:display.cause}
 }
 throw Error('Expected eventual collision')
`);
for(const seed of [1,18,99,372,271828,4294967295]){
 for(const strategy of ['avoid','vault','shield','hit']){
  const result=drive(seed,strategy,assert);
  if(strategy==='hit')assert.equal(result.cause,'Shark encounter');
  else assert(result.ticks>=5400&&result.hunts>=5&&result.bends>=10,JSON.stringify([seed,strategy,result.ticks,result.cause]));
  assert.equal(replay(seed,result.moves,result.ticks),result.score)
 }
}
console.log('24 seeded shark, bend, shield and replay simulations passed');
const source=readFileSync('index.html','utf8');
const draw=Function('paint','range','d','assert',`
 const {PI,sin,cos,min,max}=Math,clamp=(l,x,h)=>max(l,min(h,x));
 const spacing=.81,clock=1.7,distance=21,reduced=false,tokens=[];
 const rows=[{at:distance+d,blocked:[-1,1],fins:[-1,1]},
  {at:distance+d+7,turn:true,safe:1,blocked:[-1,0],fins:[]}];
 let count=0;
 function face3(c,pts){assert(pts.flat().every(Number.isFinite));count++}
 function screenPoint(u,y,z){return [u/(4+z),y/(4+z)]}
 function poly(c,...pts){assert(pts.every(Number.isFinite));count++}
 ${source.slice(source.indexOf('function course(){'),source.indexOf('function glowLights'))}
 course();assert(count>(d>7?100:270));
`);
for(const gl of [true,false])for(const width of [.78,1.35,4.5])for(const depth of [.2,3,9])draw(gl,width,depth,assert);
console.log('18 shark and turn geometry checks passed');
