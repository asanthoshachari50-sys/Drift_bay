// Deployment requires the Sites trusted identity gateway and a DB binding.
/*NAME*/
function replay(courseSeed,moves,ticks){
 const {sin,cos,min,max,abs}=Math,clamp=(a,x,b)=>max(a,min(x,b));
 const noop=()=>{},label=noop,cue=noop,bump=noop,spray=noop,splashSound=noop,gateSound=noop,note=noop;
 const range=1,reduced=true,display={},places=[],playing=true,screenPoint=()=>[0,0];
 let stage=0,age=0,distance=0,x=0,aim=0,points=0,sparks=[];
 /*RULES*/
 resetRun();
 let j=0;
 for(let i=0;i<ticks;i++){
  while(j<moves.length&&moves[j][0]===i)applyMove(moves[j++][1]);
  const score=runStep(1/60);
  if(score)return i+1===ticks&&j===moves.length?score:0
 }
 return 0
}
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(data,status=200)=>Response.json(data,{status,headers});
const reject=(status,error='Run rejected')=>json({error},status);
async function parse(req,max){
 if(!req.body||Number(req.headers.get('content-length'))>max)return null;
 const reader=req.body.getReader(),bytes=new Uint8Array(max);
 let n=0;
 for(;;){
  const {value,done}=await reader.read();
  if(done)break;
  if(n+value.length>max){await reader.cancel();return null}
  bytes.set(value,n);n+=value.length
 }
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)))}catch{return null}
}
async function handle(req,{DB}){
 const {pathname:path,origin}=new URL(req.url);
 if(req.method==='GET'){
  if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...headers,'Content-Type':'text/html; charset=utf-8',
   'Content-Security-Policy':"default-src 'self'; script-src 'self' 'sha256-"+HASH+"'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'"}});
  if(path==='/react-18.3.1.js')return new Response(REACT,{headers:{...headers,'Content-Type':'text/javascript'}});
  const asset=Object.hasOwn(SEO_ASSETS,path)?SEO_ASSETS[path]:null;
  if(asset)return new Response(asset.binary?Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0)):asset.body,
   {headers:{...headers,'Content-Type':asset.type,'Content-Security-Policy':"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"}})
 }
 if(!['/api/board','/api/start','/api/finish'].includes(path))return reject(404);
 if(path==='/api/board'){
  if(req.method!=='GET')return reject(405);
  const {results}=await DB.prepare('SELECT name,best FROM leaders ORDER BY best DESC,handle LIMIT 100').all();
  let rank=0;
  return json({rows:results.map(({name,best},i)=>{
   if(!i||results[i-1].best!==best)rank=i+1;
   return {name,best,rank}
  })})
 }
 const browser=req.headers.get('x-bay-player');
 let owner=req.headers.get('oai-authenticated-user-id');
 if(browser){
  if(!/^[0-9a-f]{64}$/.test(browser))return reject(401);
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(browser));
  owner='player:'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
 }
 if(!owner)return reject(401,'Choose a named player for rankings');
 if(req.method!=='POST')return reject(405);
 if(req.headers.get('origin')!==origin)return reject(403);
 if(req.headers.get('content-type')!=='application/json')return reject(415);
 const start=path==='/api/start',body=await parse(req,start?256:100000);
 if(!body||Array.isArray(body)||typeof body!=='object')return reject(400);
 const now=Date.now();
 if(start){
  const name=nickname(body.name),key=name.toLowerCase();
  if(!name||key==='guest'||Object.keys(body).length!==1)return reject(400,'Pick another nickname');
  const taken=await DB.prepare('SELECT owner FROM leaders WHERE handle=?').bind(key).first();
  if(!taken){
   const {n}=await DB.prepare('SELECT count(*) AS n FROM leaders WHERE owner=?').bind(owner).first();
   if(Number(n)>=5)return reject(409,'Five names already ranked. Use one of your previous names')
  }
  if(taken&&taken.owner!==owner)return reject(409,'Name taken. Pick another nickname');
  const id=crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0];
  const row=await DB.prepare(`INSERT INTO runs(owner,id,name,seed,started) VALUES(?,?,?,?,?)
   ON CONFLICT(owner) DO UPDATE SET id=excluded.id,name=excluded.name,seed=excluded.seed,started=excluded.started,used=0
   WHERE runs.started<=excluded.started-1000 RETURNING id`).bind(owner,id,name,seed,now).first();
  return row?json({id,seed}):reject(429,'Try again in a second')
 }
 const {moves,ticks,id}=body;
 if(Object.keys(body).length!==3||typeof id!=='string'||id.length!==36||!Number.isInteger(ticks)||ticks<1||ticks>54000||!Array.isArray(moves)||moves.length>6000)return reject(400);
 let last=-1;
 for(let i=0;i<moves.length;i++){
  const m=moves[i];
  if(!Array.isArray(m)||m.length!==2||!Number.isInteger(m[0])||m[0]<0||m[0]<last||m[0]>=ticks||
     ![-1,1,'up','down'].includes(m[1])||(i>=20&&m[0]-moves[i-20][0]<60))return reject(400);
  last=m[0]
 }
 // One atomic claim per run, scoped to the signed-in player.
 const run=await DB.prepare(`UPDATE runs SET used=1 WHERE owner=? AND id=? AND used=0
   AND started BETWEEN ? AND ? RETURNING seed,name`).bind(owner,id,now-1800000,now-Math.floor(ticks*1000/60)+150).first();
 if(!run)return reject(409);
 const score=replay(run.seed,moves,ticks);
 if(!score)return reject(422);
 const key=run.name.toLowerCase();
 const saved=await DB.prepare(`INSERT INTO leaders(handle,name,owner,best)
  SELECT ?,?,?,? WHERE (SELECT count(*) FROM leaders WHERE owner=?)<5 OR EXISTS(SELECT 1 FROM leaders WHERE handle=? AND owner=?)
  ON CONFLICT(handle) DO UPDATE SET best=max(leaders.best,excluded.best)
  WHERE leaders.owner=excluded.owner RETURNING best`).bind(key,run.name,owner,score,owner,key,owner).first();
 if(!saved)return reject(409,'Nickname unavailable or five profiles already ranked');
 const {rank}=await DB.prepare('SELECT count(*)+1 AS rank FROM leaders WHERE best>?').bind(saved.best).first();
 return json({rank,best:saved.best})
}
export default {async fetch(req,env){
 try{return await handle(req,env)}catch{return reject(503,'Board unavailable')}
}};
