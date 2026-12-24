// Nanofossil deterministic ecology engine. No DOM, network, or renderer dependencies.
export const ENGINE_VERSION = "0.1.0";
export const SPECIES = Object.freeze({
  grass:   { kind:"flora", niche:"land", growth:0.018, food:1, tolerance:{temp:18,moist:.55,water:0} },
  reed:    { kind:"flora", niche:"shore",growth:0.013, food:1.2,tolerance:{temp:17,moist:.8,water:.45} },
  shrub:   { kind:"flora", niche:"land", growth:0.006, food:2,tolerance:{temp:20,moist:.45,water:0} },
  moss:    { kind:"flora", niche:"land", growth:0.022, food:.4,tolerance:{temp:12,moist:.9,water:0} },
  snail:   { kind:"fauna", niche:"shore",diet:["grass","reed","moss"], metabolism:.012, fecundity:.0015, tolerance:{temp:16,moist:.8,water:.25} },
  grazer:  { kind:"fauna", niche:"land",diet:["grass","shrub","reed"], metabolism:.02, fecundity:.001,tolerance:{temp:19,moist:.55,water:0} },
  beetle:  { kind:"fauna", niche:"land",diet:["snail"], metabolism:.017,fecundity:.0008,tolerance:{temp:21,moist:.5,water:0} },
  minnow:  { kind:"fauna", niche:"water",diet:["reed"], metabolism:.018,fecundity:.001,tolerance:{temp:17,moist:.9,water:.65} },
  pike:    { kind:"fauna", niche:"water",diet:["minnow"], metabolism:.028,fecundity:.00035,tolerance:{temp:16,moist:.9,water:.75} }
});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const id=(s,n)=>s+"-"+n.toString(36);
function rng(state){let x=state>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return [(x>>>0)/4294967296,x>>>0];}
function draw(state){const [v,next]=rng(state);return [v,next];}
function pick(state,list){const [v,next]=draw(state);return [list[Math.floor(v*list.length)],next];}
function habitatAt(x,env){
  const shore=clamp(1-Math.abs(x-.5)*2.4,0,1);
  return {land:1-shore*.8,shore,water:clamp((env.water-.25)*2,0,1)*shore};
}
function suitability(species,env,x){
  const s=SPECIES[species],h=habitatAt(x,env),t=s.tolerance;
  const temp=clamp(1-Math.abs(env.temp-t.temp)/24,0,1);
  const moist=clamp(1-Math.abs(env.moist-t.moist)/.9,0,1);
  const water=s.niche==="water"?h.water:s.niche==="shore"?h.shore:h.land;
  return temp*.35+moist*.25+water*.4;
}
function creature(species,n,x,state){
  let r;[r,state]=draw(state);
  const base={grass:[.7,1.4],reed:[.7,1.3],shrub:[.7,1.4],moss:[.7,1.2]}[species]||[.8,1.2];
  let size;[size,state]=draw(state);
  return [{id:id(species,n),species,x:clamp(x,0,1),energy:species in SPECIES&&SPECIES[species].kind==="flora"?1:.65,
    age:0,gen:1,traits:{size:base[0]+size*(base[1]-base[0]),efficiency:.8+r*.4,tolerance:r*2-1},health:1},state];
}
export function createWorld(seed=Date.now(),options={}){
  let state=(Number(seed)>>>0)||0x9e3779b9;const entities=[];let serial=0;
  const initial={grass:70,reed:20,shrub:18,moss:32,snail:12,grazer:9,beetle:5,minnow:12,pike:2};
  for(const [species,baseCount] of Object.entries(initial)){
    let variation;[variation,state]=draw(state);
    const count=Math.max(1,Math.round(baseCount*(.76+variation*.48)));
    for(let i=0;i<count;i++){
      let x;[x,state]=draw(state);let e;[e,state]=creature(species,++serial,x,state);entities.push(e);
    }
  }
  let temp,moist,water,light;
  [temp,state]=draw(state);[moist,state]=draw(state);[water,state]=draw(state);[light,state]=draw(state);
  return {schemaVersion:1,engineVersion:ENGINE_VERSION,seed:Number(seed)>>>0,rngState:state,serial,worldTime:0,tick:0,
    environment:{temp:14+temp*9,moist:.36+moist*.38,water:.32+water*.4,light:.42+light*.48},controls:{sun:.68,cloud:.25,rain:.32,wind:.16,snow:0,speed:1,paused:false},
    entities,history:[],eventSequence:1,events:[{id:1,at:0,type:"genesis",message:"A sealed world begins."}]};
}
function event(world,type,message){world.eventSequence=(world.eventSequence||0)+1;world.events.push({id:world.eventSequence,at:world.worldTime,type,message});if(world.events.length>500)world.events.shift();}
function mutate(traits,state){
  let v;[v,state]=draw(state);const delta=(v-.5)*.12;
  return [{size:clamp(traits.size+delta,.55,1.65),efficiency:clamp(traits.efficiency+delta*.5,.55,1.5),tolerance:clamp(traits.tolerance+delta*8,-3,3)},state];
}
function addOffspring(world,parent){
  let x;[x,world.rngState]=draw(world.rngState);
  const species=parent.species;const [traits,next]=mutate(parent.traits,world.rngState);world.rngState=next;
  world.serial++;
  world.entities.push({id:id(species,world.serial),species,x:clamp(parent.x+(x-.5)*.12,0,1),energy:.48,age:0,gen:parent.gen+1,traits,health:1});
}
export function stepWorld(world,dt=1/6){
  const w=structuredClone(world);dt=clamp(Number(dt)||0,0,.5);if(!dt)return w;
  const c=w.controls,e=w.environment;
  const targetTemp=7+24*c.sun*(1-.42*c.cloud)-22*c.snow-3*c.wind;
  e.temp+=(targetTemp-e.temp)*Math.min(1,dt*.035);
  const targetWater=clamp(.35+c.rain*.5+c.cloud*.12-c.sun*.22-c.wind*.1,0,1);
  e.water+=(targetWater-e.water)*Math.min(1,dt*.018);
  const targetMoist=clamp(c.rain*.52+e.water*.35+c.cloud*.18-c.sun*.12-c.wind*.08,0,1);
  e.moist+=(targetMoist-e.moist)*Math.min(1,dt*.025);
  e.light=clamp(c.sun*(1-c.cloud*.62),0,1);
  const flora=w.entities.filter(a=>SPECIES[a.species].kind==="flora");
  const fauna=w.entities.filter(a=>SPECIES[a.species].kind==="fauna");
  for(const p of flora){
    const spec=SPECIES[p.species],fit=suitability(p.species,e,p.x);
    p.energy=clamp(p.energy+spec.growth*fit*e.light*dt*10,.0,2.2);
    p.age+=dt;
    if(p.energy>1.45&&w.entities.length<1800){p.energy-=.5;addOffspring(w,p);}
  }
  // Herbivores consume nearby plants. Local depletion naturally creates grazing pressure.
  const livingFauna=w.entities.filter(a=>SPECIES[a.species].kind==="fauna");
  for(const a of livingFauna){
    const spec=SPECIES[a.species],fit=suitability(a.species,e,a.x);
    a.age+=dt;a.energy-=spec.metabolism*dt*(1.2-fit)*4;
    const diet=spec.diet||[];
    if(diet.length){
      let target=null,best=Infinity;
      for(const p of w.entities){if(!diet.includes(p.species)||p.energy<.08)continue;
        const d=Math.abs(p.x-a.x);if(d<best){best=d;target=p;}}
      if(target&&best<.16){const bite=Math.min(target.energy,.055*dt*10*a.traits.efficiency);target.energy-=bite;a.energy+=bite*(a.species==="pike"?2.4:1.6);}
    }
    // Gentle movement toward viable habitat; no direct biome switching.
    let direction=0;const left=suitability(a.species,e,clamp(a.x-.035,0,1)),right=suitability(a.species,e,clamp(a.x+.035,0,1));
    if(right>left+.025)direction=1;else if(left>right+.025)direction=-1;
    let noise;[noise,w.rngState]=draw(w.rngState);
    a.x=clamp(a.x+(direction*.012+(noise-.5)*.006)*dt*6,0,1);
    const stress=1-fit;
    a.health=clamp(a.health-dt*(stress*.012+(a.energy<.12?.018:0)),0,1);
    a.energy=clamp(a.energy,0,1.8);
    if(a.energy>.95&&fit>.55&&w.entities.length<1800){
      let roll;[roll,w.rngState]=draw(w.rngState);
      if(roll<spec.fecundity*dt*100){a.energy-=.32;addOffspring(w,a);}
    }
  }
  // Predators reduce prey abundance; starvation feeds back into predator numbers.
  for(const predator of w.entities.filter(a=>["beetle","pike"].includes(a.species))){
    const preySpecies=SPECIES[predator.species].diet;
    const prey=w.entities.find(a=>preySpecies.includes(a.species)&&Math.abs(a.x-predator.x)<.045);
    if(prey){w.entities.splice(w.entities.indexOf(prey),1);predator.energy=clamp(predator.energy+.34,0,1.8);}
  }
  const before=w.entities.length;
  w.entities=w.entities.filter(a=>a.health>.03&&(SPECIES[a.species].kind==="flora"?a.energy>.015:a.energy>.025)&&a.age<500);
  if(before-w.entities.length>8)event(w,"decline","A population is under pressure; the food web is thinning.");
  if(w.tick%120===0){
    const counts=populationCounts(w);
    w.history.push({tick:w.tick,time:w.worldTime,counts});
    if(w.history.length>720)w.history.shift();
  }
  w.tick++;w.worldTime+=dt;
  if(w.tick%600===0)event(w,"season","The garden has completed another seasonal cycle.");
  return w;
}
export function populationCounts(world){
  const out={};for(const a of world.entities)out[a.species]=(out[a.species]||0)+1;return out;
}
export function canonicalSnapshot(world){
  return JSON.stringify({schemaVersion:world.schemaVersion,engineVersion:world.engineVersion,seed:world.seed,rngState:world.rngState,
    serial:world.serial,worldTime:world.worldTime,tick:world.tick,eventSequence:world.eventSequence,environment:world.environment,controls:world.controls,
    entities:[...world.entities].sort((a,b)=>a.id.localeCompare(b.id)),history:world.history,events:world.events});
}
export function applyControls(world,patch){
  const next=structuredClone(world);
  for(const k of ["sun","cloud","rain","wind","snow"])if(Number.isFinite(patch[k]))next.controls[k]=clamp(patch[k],0,1);
  if(Number.isFinite(patch.speed))next.controls.speed=clamp(patch.speed,.25,6);
  if(typeof patch.paused==="boolean")next.controls.paused=patch.paused;
  return next;
}
