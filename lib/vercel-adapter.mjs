
import { randomBytes, createHash } from 'node:crypto';
import worker from './ranked-worker.mjs';

let pool, ready;
const schema=`CREATE TABLE IF NOT EXISTS runs (owner TEXT PRIMARY KEY NOT NULL,id TEXT NOT NULL,name TEXT NOT NULL,seed BIGINT NOT NULL,started BIGINT NOT NULL,used INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS leaders (handle TEXT PRIMARY KEY NOT NULL,name TEXT NOT NULL,owner TEXT NOT NULL,best INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS leaders_points ON leaders(best DESC,handle);
CREATE INDEX IF NOT EXISTS leaders_owner ON leaders(owner);`;
async function database(){
 if(!process.env.DATABASE_URL)throw Error('Database not configured');
 const {default:pg}=await import('pg');
 pool??=new pg.Pool({connectionString:process.env.DATABASE_URL,max:2,connectionTimeoutMillis:4500,idleTimeoutMillis:10000});
 ready??=(async()=>{
  const client=await pool.connect();
  try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(918271104)');await client.query(schema);await client.query('COMMIT')}
  catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}
  finally{client.release()}
 })().catch(e=>{ready=undefined;throw e});
 await ready;
 return {prepare(sql){
  let index=0;
  const query=sql.replace(/\?/g,()=>'$'+(++index)).replace('max(leaders.best,excluded.best)','GREATEST(leaders.best,excluded.best)');
  let args=[];
  const execute=async()=>{const {rows}=await pool.query(query,args);return rows.map(row=>{for(const k of ['seed','rank','started'])if(typeof row[k]==='string')row[k]=Number(row[k]);return row})};
  return {bind(...values){args=values;return this},first:async()=>(await execute())[0],all:async()=>({results:await execute()})}
 }};
}
const cookieName='__Host-drift-pilot';
function cookieValue(header){
 const value=(header||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 return /^[A-Za-z0-9_-]{43}$/.test(value||'')?value:null
}
function fail(res,status,error){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.status(status).json({error})}
export async function handler(req,res,action){
 try{
  if(action==='board'&&req.method!=='GET'||action!=='board'&&req.method!=='POST')return fail(res,405,'Method not allowed');
  const host=req.headers.host;
  if(typeof host!=='string'||!/^([a-zA-Z0-9.-]+)(?::[0-9]+)?$/.test(host))return fail(res,400,'Invalid host');
  const origin='https://'+host;
  const headers=new Headers();
  let body,player;
  if(action!=='board'){
   if(req.headers.origin!==origin)return fail(res,403,'Invalid origin');
   if(String(req.headers['content-type']).split(';')[0].trim()!=='application/json')return fail(res,415,'JSON required');
   const limit=action==='start'?256:100000;
   if(Number(req.headers['content-length'])>limit)return fail(res,413,'Request too large');
   body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
   if(typeof body!=='string'||Buffer.byteLength(body)>limit)return fail(res,400,'Invalid request');
   let token=cookieValue(req.headers.cookie);
   if(!token&&action==='finish')return fail(res,401,'No ranked player session');
   if(!token){
    token=randomBytes(32).toString('base64url');
    res.setHeader('Set-Cookie',cookieName+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000')
   }
   player=createHash('sha256').update('bay-relay-v1:'+token).digest('hex');
   headers.set('oai-authenticated-user-id','vercel:'+createHash('sha256').update(token).digest('hex'));
   headers.set('origin',origin);headers.set('content-type','application/json')
  }
  // Use one shared board across public deployments. Postgres is an explicit alternate deployment.
  if(process.env.BAY_BOARD!=='postgres'){
   const target='https://drift-bay.fernyartichoke16.chatgpt.site';
   const relayHeaders=player?{'content-type':'application/json',origin:target,'x-bay-player':player}:{};
   const result=await fetch(target+'/api/'+action,{method:req.method,headers:relayHeaders,body,redirect:'error',signal:AbortSignal.timeout(9500)});
   if(!result.headers.get('content-type')?.includes('application/json'))return fail(res,502,'Leaderboard temporarily unavailable');
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   return res.status(result.status).json(await result.json())
  }
  const response=await worker.fetch(new Request(origin+'/api/'+action,{method:req.method,headers,body}),{DB:await database()});
  for(const [k,v] of response.headers)res.setHeader(k,v);
  res.status(response.status).send(await response.text())
 }catch{return fail(res,503,'Global leaderboard unavailable')}
}
