import { createClient } from "@supabase/supabase-js";
import { createHash, randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { createWorld, stepWorld, applyControls, ENGINE_VERSION, canonicalSnapshot } from "../engine/simulation.mjs";

const url=process.env.SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key)throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
const supabase=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const workerId=process.env.WORKER_ID||randomUUID();
const tickSeconds=Math.max(2,Number(process.env.TICK_SECONDS||5));
const pollMs=Math.max(500,Number(process.env.POLL_MS||1000));
let stopping=false;
for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>{stopping=true;console.log("Shutdown requested",signal);});
const hash=s=>createHash("sha256").update(s).digest("hex");

async function claim(){
 const {data,error}=await supabase.rpc("claim_world_tick",{p_worker_id:workerId});
 if(error)throw error;
 return Array.isArray(data)?data[0]||null:data||null;
}
async function processWorld(world){
 const token=world.lease_token;
 try{
  let state=world.state;
  // Null/empty state means first-ever generation. It is created once and then persisted.
  if(!state||!state.engineVersion)state=createWorld(Number.parseInt(hash(world.id).slice(0,8),16));
  state=applyControls(state,world.controls||{});
  if(!world.controls?.paused){
   const worldSpeed=Math.max(.25,Math.min(6,Number(world.controls?.speed||1)));
   state=stepWorld(state,Math.min(.5,tickSeconds/10*worldSpeed));
  }
  const serialized=canonicalSnapshot(state);
  const newEvents=(state.events||[]).filter(event=>Number(event.id)>(world.event_sequence||0));
  if(newEvents.length){
   const rows=newEvents.map(event=>({world_id:world.id,event_key:String(event.id),event_time:event.at,event_type:event.type,message:event.message,details:event.details||{}}));
   const {error:eventError}=await supabase.from("world_events").upsert(rows,{onConflict:"world_id,event_key",ignoreDuplicates:true});
   if(eventError)throw eventError;
  }
  const eventSequence=Math.max(world.event_sequence||0,...newEvents.map(event=>Number(event.id)||0));
  const now=new Date().toISOString();
  const {error}=await supabase.from("worlds").update({
   state,engine_version:ENGINE_VERSION,world_time:state.worldTime,tick_count:state.tick,
   state_checksum:hash(serialized),event_sequence:eventSequence,last_tick_at:now,next_tick_at:new Date(Date.now()+tickSeconds*1000).toISOString(),
   lease_token:null,lease_expires_at:null,updated_at:now
  }).eq("id",world.id).eq("lease_token",token);
  if(error)throw error;
  const {error:presenceError}=await supabase.from("world_presence").upsert({world_id:world.id,world_time:state.worldTime,tick_count:state.tick,engine_version:ENGINE_VERSION,updated_at:now},{onConflict:"world_id"});
  if(presenceError)throw presenceError;
 }catch(error){
  console.error("World tick failed",world.id,error);
  // Let the lease expire if we cannot safely complete; another worker can recover it.
  await supabase.from("worlds").update({lease_token:null,lease_expires_at:null,next_tick_at:new Date(Date.now()+3000).toISOString()})
   .eq("id",world.id).eq("lease_token",token);
 }
}
console.log("Nanofossil worker online",{workerId,tickSeconds,pollMs,engine:ENGINE_VERSION});
while(!stopping){
 try{const world=await claim();if(world)await processWorld(world);else await sleep(pollMs);}
 catch(error){console.error("Worker loop error",error);await sleep(Math.max(pollMs,2500));}
}
console.log("Nanofossil worker stopped cleanly.");
