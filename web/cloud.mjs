import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const $=id=>document.getElementById(id);
const cfg=window.NANOFOSSIL_CONFIG||{};
const configured=Boolean(cfg.supabaseUrl&&cfg.supabasePublishableKey);
const params=new URLSearchParams(location.search);
const companionToken=params.get("companion");
const vialToken=params.get("vial");
let supabase=null,session=null,world=null,authMode="signin",controlTimer=null,worldChannel=null,worldPollTimer=null,lastStateFetch=0,stateFetchBusy=false;
const setStatus=(title,message,connected=false)=>{
 $("cloudTitle").textContent=title;$("cloudStatus").textContent=message;
 $("cloudTitle").closest(".cloud-panel").classList.toggle("connected",connected);
};
const setButtons=enabled=>["vialCapture","vialGallery","companionCreate","companionRevoke"].forEach(id=>$(id).disabled=!enabled);
function showDialog(id){const d=$(id);if(!d.open)d.showModal();}
function closeDialog(id){const d=$(id);if(d.open)d.close();}
function bytesHex(bytes){return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");}
async function sha256(value){return bytesHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));}
async function ensureWorld(){
 const {data,error}=await supabase.from("worlds").select("id,owner_id,state,controls,world_time,tick_count,engine_version,updated_at").eq("owner_id",session.user.id).maybeSingle();
 if(error)throw error;
 if(data){world=data;return;}
 const {data:created,error:createError}=await supabase.from("worlds").insert({owner_id:session.user.id,controls:{sun:.68,cloud:.25,rain:.32,wind:.16,snow:0}}).select("id,owner_id,state,controls,world_time,tick_count,engine_version,updated_at").single();
 if(createError){if(createError.code==='23505'){const retry=await supabase.from('worlds').select('id,owner_id,state,controls,world_time,tick_count,engine_version,updated_at').eq('owner_id',session.user.id).single();if(retry.error)throw retry.error;world=retry.data;return;}throw createError;}world=created;
}
function renderWorldStatus(){
 if(!world)return;
 const state=world.state||{},count=Array.isArray(state.entities)?state.entities.length:0;
 if(count&&window.Nanofossil)window.Nanofossil.setRemoteState(state);setStatus("WORLD SYNCED","Cloud worker · tick "+(world.tick_count||0)+" · "+(count?count+" organisms":"initial generation pending")+" · "+(world.engine_version||"awaiting engine"),true);
}
async function loadSession(next){
 session=next;
 if(!session){world=null;if(worldChannel)supabase.removeChannel(worldChannel);worldChannel=null;if(worldPollTimer)clearInterval(worldPollTimer);worldPollTimer=null;if(window.Nanofossil)window.Nanofossil.setLocalPreview();setButtons(false);$("accountOpen").hidden=false;$("accountSignOut").hidden=true;setStatus("YOUR WORLD, ACROSS DEVICES","Sign in to create and sync your one world.");return;}
 $("accountOpen").hidden=true;$("accountSignOut").hidden=false;
 try{await ensureWorld();setButtons(true);renderWorldStatus();subscribeWorld();}
 catch(error){setButtons(false);setStatus("DATABASE NOT READY",error.message);console.error(error);}
}
async function refreshWorldState(){
 if(!world||stateFetchBusy||Date.now()-lastStateFetch<8000)return;
 stateFetchBusy=true;lastStateFetch=Date.now();
 const {data,error}=await supabase.from("worlds").select("id,owner_id,state,controls,world_time,tick_count,engine_version,updated_at").eq("id",world.id).single();
 stateFetchBusy=false;
 if(error){console.error("World refresh failed",error);return;}
 world=data;renderWorldStatus();
}
function subscribeWorld(){
 if(worldChannel)supabase.removeChannel(worldChannel);
 if(worldPollTimer)clearInterval(worldPollTimer);
 worldChannel=supabase.channel("world-"+world.id).on("postgres_changes",{event:"*",schema:"public",table:"world_presence",filter:"world_id=eq."+world.id},()=>{refreshWorldState();}).subscribe();
 worldPollTimer=setInterval(refreshWorldState,15000);
}
async function syncControls(){
 if(!world||!supabase)return;
 const controls=window.Nanofossil?.getControls?.()||{};
 const {error}=await supabase.from("worlds").update({controls}).eq("id",world.id);
 if(error)setStatus("CONTROL SYNC PAUSED",error.message);
}
function bindWeather(){
 for(const key of ["sun","cloud","rain","wind","snow"]){const el=$(key);if(!el)continue;el.addEventListener("input",()=>{
  clearTimeout(controlTimer);controlTimer=setTimeout(syncControls,700);
 });}
 window.addEventListener("nanofossil:controls",()=>{clearTimeout(controlTimer);controlTimer=setTimeout(syncControls,250);});
}
$("accountOpen").addEventListener("click",()=>showDialog("accountDialog"));
$("accountMode").addEventListener("click",()=>{
 authMode=authMode==="signin"?"signup":"signin";
 const signingIn=authMode==="signin";
 $("accountSubmit").textContent=signingIn?"Sign in":"Create account";
 $("accountMode").textContent=signingIn?"Create account":"I already have an account";
 $("accountPassword").autocomplete=signingIn?"current-password":"new-password";
 $("accountHeaderMode").textContent=signingIn?"WELCOME BACK":"A NEW WORLD BEGINS";
 $("accountHeading").textContent=signingIn?"One world. Wherever you are.":"Begin your own living world.";
 $("accountCopy").textContent=signingIn?"Sign in to return to your living world and keep it synced across devices.":"Create an account to preserve one living world across your devices.";
});
$("accountForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!supabase)return;
 $("accountMessage").textContent="Working…";
 const email=$("accountEmail").value.trim(),password=$("accountPassword").value;
 const result=authMode==="signin"?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password});
 if(result.error){$("accountMessage").textContent=result.error.message;return;}
 if(authMode==="signup"&&!result.data.session){$("accountMessage").textContent="Check your email to confirm your account, then sign in.";return;}
 $("accountMessage").textContent="Account ready.";closeDialog("accountDialog");
});
$("accountSignOut").addEventListener("click",async()=>{await supabase.auth.signOut();});
$("vialCapture").addEventListener("click",()=>showDialog("vialDialog"));
$("vialForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!world)return;
 $("vialMessage").textContent="Sealing a consistent server snapshot…";
 const {data,error}=await supabase.rpc("create_vial_from_world",{
  p_world_id:world.id,p_title:$("vialTitle").value.trim(),
  p_description:$("vialDescription").value.trim(),p_is_public:$("vialPublic").checked
 });
 if(error){$("vialMessage").textContent=error.message;return;}
 const vial=Array.isArray(data)?data[0]:data;
 $("vialMessage").textContent="Vial sealed · SHA-256 "+(vial?.checksum_sha256||"verified");
 $("vialTitle").value="";$("vialDescription").value="";await loadVials();setTimeout(()=>closeDialog("vialDialog"),1200);
});
async function loadVials(){
 const {data,error}=await supabase.from("vials").select("id,title,description,engine_version,checksum_sha256,is_public,created_at").eq("owner_id",session.user.id).order("created_at",{ascending:false});
 if(error){$("vialList").textContent=error.message;return;}
 $("vialList").replaceChildren();
 if(!data?.length){$("vialList").textContent="No Vials yet. Seal a moment from your living world.";return;}
 for(const v of data){
  const card=document.createElement("article");card.className="vial-card";
  const title=document.createElement("strong");title.textContent=v.title;
  const note=document.createElement("p");note.textContent=v.description||"A moment preserved in deep time.";
  const meta=document.createElement("small");meta.textContent=new Date(v.created_at).toLocaleString()+" · "+v.engine_version+" · "+(v.is_public?"PUBLIC":"PRIVATE")+" · SHA-256 "+v.checksum_sha256;
  const actions=document.createElement("div");actions.className="dialog-actions";
  const exportButton=document.createElement("button");exportButton.type="button";exportButton.textContent="Export archive";
  exportButton.addEventListener("click",async()=>{
   const {data:full,error}=await supabase.from("vials").select("snapshot,asset_manifest").eq("id",v.id).single();
   if(error){exportButton.textContent="Load failed";exportButton.disabled=false;return;}
   const archive={format:"nanofossil-vial",formatVersion:1,id:v.id,title:v.title,description:v.description,
    createdAt:v.created_at,engineVersion:v.engine_version,assetManifest:full.asset_manifest,
    checksumSha256:v.checksum_sha256,snapshot:full.snapshot};
   const blob=new Blob([JSON.stringify(archive,null,2)],{type:"application/json"});
   const href=URL.createObjectURL(blob),a=document.createElement("a");a.href=href;a.download="nanofossil-vial-"+v.id+".json";a.click();setTimeout(()=>URL.revokeObjectURL(href),1500);exportButton.disabled=false;exportButton.textContent="Export archive";
  });
  actions.append(exportButton);
  const verifyButton=document.createElement("button");verifyButton.type="button";verifyButton.textContent="Verify checksum";
  verifyButton.addEventListener("click",async()=>{
   verifyButton.disabled=true;verifyButton.textContent="Verifying…";
   const result=await supabase.rpc("verify_vial_checksum",{p_vial_id:v.id});
   verifyButton.textContent=result.error?"Verify failed":(result.data?"Checksum valid":"Checksum mismatch");verifyButton.disabled=false;
  });actions.append(verifyButton);
  if(v.is_public){const share=document.createElement("button");share.type="button";share.textContent="Copy public link";share.addEventListener("click",async()=>{
   const url=new URL(location.href);url.search="";url.searchParams.set("vial",v.id);
   try{await navigator.clipboard.writeText(url.toString());share.textContent="Link copied";}catch{prompt("Copy public Vial link",url.toString());}
  });actions.append(share);}
  card.append(title,note,meta,actions);$("vialList").append(card);
 }
}
$("vialGallery").addEventListener("click",async()=>{await loadVials();showDialog("archiveDialog");});
$("companionRevoke").addEventListener("click",async()=>{
 if(!world)return;
 const {data,error}=await supabase.rpc("revoke_companion_link",{p_world_id:world.id});
 if(error){setStatus("REVOCATION FAILED",error.message);return;}
 setStatus("COMPANION LINK REVOKED","The previous public link no longer opens this world.",true);
});
$("companionCreate").addEventListener("click",async()=>{
 const bytes=crypto.getRandomValues(new Uint8Array(32)),token=bytesHex(bytes),tokenHash=await sha256(token);
 const {error}=await supabase.rpc("create_companion_link",{p_world_id:world.id,p_token_hash:tokenHash});
 if(error){setStatus("SHARING UNAVAILABLE",error.message);return;}
 $("companionRevoke").disabled=false;
 const url=new URL(location.href);url.search="";url.searchParams.set("companion",token);
 try{await navigator.clipboard.writeText(url.toString());setStatus("COMPANION LINK COPIED","Public · read-only · revocable. Anyone with the link can view.",true);}
 catch{prompt("Copy your read-only companion link",url.toString());}
});
async function vialMode(){
 setButtons(false);$("accountOpen").hidden=true;
 const {data,error}=await supabase.from("vials").select("id,title,description,engine_version,created_at,snapshot,checksum_sha256,asset_manifest").eq("id",vialToken).eq("is_public",true).maybeSingle();
 if(error||!data){setStatus("VIAL UNAVAILABLE","This archive is private or the link is invalid.");return;}
 const {data:verified,error:verifyError}=await supabase.rpc("verify_vial_checksum",{p_vial_id:vialToken});
 if(verifyError||verified!==true){setStatus("VIAL INTEGRITY CHECK FAILED","The archive could not be verified.");return;}
 const state=data.snapshot?.state;
 if(!state||!window.Nanofossil){setStatus("VIAL FORMAT UNAVAILABLE","This archive requires a compatible Nanofossil renderer.");return;}
 window.Nanofossil.setRemoteState(state);
 setStatus("VIAL · SEALED",""+data.title+" · frozen at "+new Date(data.created_at).toLocaleString()+" · "+data.engine_version,true);
}
async function companionMode(){
 setButtons(false);$("accountOpen").hidden=true;
 setStatus("OPENING COMPANION","Verifying public read-only link…");
 const refresh=async()=>{
  const {data,error}=await supabase.rpc("read_companion_world",{p_token:companionToken});
  if(error||!data){setStatus("COMPANION UNAVAILABLE","This link is invalid or has been revoked.");return false;}
  const s=data.state||{},entities=s.entities||[];if(window.Nanofossil)window.Nanofossil.setRemoteState(s);
  const counts={};for(const a of entities)counts[a.species]=(counts[a.species]||0)+1;
  setStatus("COMPANION · LIVE VIEW","Tick "+data.tick_count+" · "+entities.length+" organisms · "+(Object.entries(counts).map(([k,v])=>k+" "+v).join(" · ")||"generation pending"),true);
  $("accountOpen").hidden=true;return true;
 };
 if(await refresh())setInterval(refresh,10000);
}
async function start(){
 if(!configured){setButtons(false);setStatus("LOCAL PREVIEW","Add your Supabase URL and publishable key in web/config.js to enable accounts, cloud sync and Vials.");return;}
 try{
  supabase=createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  bindWeather();
  if(vialToken){await vialMode();return;}
  if(companionToken){await companionMode();return;}
  const {data}=await supabase.auth.getSession();await loadSession(data.session);
  supabase.auth.onAuthStateChange((_event,next)=>{queueMicrotask(()=>loadSession(next));});
 }catch(error){setStatus("CLOUD INITIALISATION FAILED",error.message);console.error(error);}
}
start();
