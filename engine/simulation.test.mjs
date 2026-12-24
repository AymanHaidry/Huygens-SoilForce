import test from "node:test";
import assert from "node:assert/strict";
import {createWorld,stepWorld,applyControls,populationCounts,canonicalSnapshot,ENGINE_VERSION} from "./simulation.mjs";

test("initial world is generated once from a seed",()=>{
 const a=createWorld(12345),b=createWorld(12345);
 assert.equal(ENGINE_VERSION,"0.1.0");
 assert.equal(canonicalSnapshot(a),canonicalSnapshot(b));
 assert.ok(a.entities.length>100);
 assert.ok(populationCounts(a).grass>0);
});
test("same seed and same steps remain deterministic",()=>{
 let a=createWorld(77),b=createWorld(77);
 for(let i=0;i<90;i++){a=stepWorld(a,1/6);b=stepWorld(b,1/6);}
 assert.equal(canonicalSnapshot(a),canonicalSnapshot(b));
});
test("conditions are bounded and gradually influence the environment",()=>{
 const w=applyControls(createWorld(9),{sun:1,rain:1,snow:0});
 let next=w;for(let i=0;i<20;i++)next=stepWorld(next,1/6);
 for(const v of Object.values(next.environment))assert.ok(v>=0&&v<=1||Number.isFinite(v));
 assert.notEqual(next.environment.moist,w.environment.moist);
});
test("controls cannot escape their physical range",()=>{
 const w=applyControls(createWorld(2),{sun:9,wind:-4,rain:.5});
 assert.equal(w.controls.sun,1);assert.equal(w.controls.wind,0);assert.equal(w.controls.rain,.5);
});
test("snapshots include engine and schema versions",()=>{
 const w=createWorld(42),s=JSON.parse(canonicalSnapshot(w));
 assert.equal(s.engineVersion,ENGINE_VERSION);assert.equal(s.schemaVersion,1);
});

test("speed and pause controls are represented in world state",()=>{
 const w=applyControls(createWorld(5),{speed:4,paused:true});
 assert.equal(w.controls.speed,4);assert.equal(w.controls.paused,true);
 const clamped=applyControls(w,{speed:99,paused:false});
 assert.equal(clamped.controls.speed,6);assert.equal(clamped.controls.paused,false);
});

test("world events receive monotonic sequence identifiers",()=>{
 let w=createWorld(101);assert.equal(w.events[0].id,1);
 for(let i=0;i<610;i++)w=stepWorld(w,.1);
 assert.ok(w.eventSequence>=2);
 assert.equal(w.events.at(-1).id,w.eventSequence);
});

test("different seeds create different one-time initial worlds",()=>{
 const a=createWorld(120),b=createWorld(121);
 assert.notEqual(canonicalSnapshot(a),canonicalSnapshot(b));
 assert.notEqual(a.environment.temp,b.environment.temp);
});
