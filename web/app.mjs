import {createWorld,stepWorld,applyControls,populationCounts,ENGINE_VERSION} from "../engine/simulation.mjs";
const $=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d");
const W=canvas.width,H=canvas.height,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const WEATHER={sun:["Sunlight",68],cloud:["Cloud cover",25],rain:["Rainfall",32],wind:["Wind",16],snow:["Snowfall",0]};
$("weather").innerHTML=Object.entries(WEATHER).map(([key,[label,value]])=>'<label>'+label+' <input type="range" id="'+key+'" min="0" max="100" value="'+value+'"></label>').join("");
let world=createWorld(Date.now()),remote=false,paused=false,speed=1,last=0,acc=0,lastDraw=0,lastEventId=0,lastHistoryLength=-1;
const notify=message=>{const n=$("notification");$("message").textContent=message;n.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.classList.remove("show"),4200);};
const setControl=(key,value)=>{const el=$(key);if(el)el.value=Math.round(value*100);};
function controlsFromUI(){const c={};for(const k of Object.keys(WEATHER))c[k]=Number($(k).value)/100;return c;}
function groundY(x){const u=(x-560)/390;return 530+u*47+Math.sin(x*.008)*15+Math.sin(x*.021)*7;}
function waterY(){return 625-world.environment.water*145;}
function drawBottle(){
 const g=ctx.createLinearGradient(0,80,0,670);g.addColorStop(0,"#243b38");g.addColorStop(.48,"#36534a");g.addColorStop(1,"#142a28");
 ctx.fillStyle="#101a1b";ctx.fillRect(0,0,W,H);
 ctx.save();
 ctx.beginPath();ctx.moveTo(492,84);ctx.lineTo(492,214);ctx.quadraticCurveTo(492,246,455,260);ctx.lineTo(244,292);ctx.quadraticCurveTo(170,305,170,382);ctx.lineTo(170,525);ctx.quadraticCurveTo(170,626,270,626);ctx.lineTo(850,626);ctx.quadraticCurveTo(950,626,950,525);ctx.lineTo(950,382);ctx.quadraticCurveTo(950,305,876,292);ctx.lineTo(665,260);ctx.quadraticCurveTo(628,246,628,214);ctx.lineTo(628,84);ctx.closePath();ctx.clip();
 ctx.fillStyle=g;ctx.fillRect(160,90,800,570);
 const sun=world.environment.light;
 const glow=ctx.createRadialGradient(780,230,5,780,230,360);glow.addColorStop(0,"rgba(255,218,153,"+(.15+sun*.25)+")");glow.addColorStop(1,"rgba(255,218,153,0)");ctx.fillStyle=glow;ctx.fillRect(170,100,780,550);
 for(let i=0;i<7;i++){const x=260+i*100+Math.sin(world.worldTime*.08+i)*18;ctx.fillStyle="rgba(255,220,166,"+(.018+sun*.025)+")";ctx.beginPath();ctx.moveTo(775,205);ctx.lineTo(792,205);ctx.lineTo(x+55,620);ctx.lineTo(x-55,620);ctx.fill();}
 // Cloud veil, rainfall and snowfall are rendered from the same live controls as the ecology.
 for(let i=0;i<Math.ceil(world.controls.cloud*8);i++){const x=220+(i*123+world.worldTime*1.2)%650,y=245+(i%3)*19;const c=ctx.createRadialGradient(x,y,2,x,y,72);c.addColorStop(0,"rgba(220,229,207,.12)");c.addColorStop(1,"rgba(220,229,207,0)");ctx.fillStyle=c;ctx.fillRect(x-80,y-45,160,90);}
 if(world.controls.rain>.05){ctx.strokeStyle="rgba(215,231,222,"+(.08+world.controls.rain*.22)+")";ctx.lineWidth=1;for(let i=0;i<world.controls.rain*120;i++){const x=190+(i*79)%740,y=230+(i*43+world.worldTime*42)%350;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+world.controls.wind*5,y+8);ctx.stroke();}}
 if(world.controls.snow>.03){ctx.fillStyle="#f6f4e8bb";for(let i=0;i<world.controls.snow*120;i++){const x=190+(i*97+Math.sin(world.worldTime+i)*12)%740,y=220+(i*53+world.worldTime*16)%390;ctx.beginPath();ctx.arc(x,y,1.3,0,TAU);ctx.fill();}}
 // Water body with a soft surface and underwater light.
 const wy=waterY();const wg=ctx.createLinearGradient(0,wy,0,650);wg.addColorStop(0,"rgba(160,205,190,.55)");wg.addColorStop(.12,"rgba(67,137,130,.55)");wg.addColorStop(1,"rgba(20,62,68,.92)");
 ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(170,wy);for(let x=170;x<=950;x+=8)ctx.lineTo(x,wy+Math.sin(x*.025+world.worldTime*1.2)*2.2);ctx.lineTo(950,660);ctx.lineTo(170,660);ctx.closePath();ctx.fill();
 ctx.strokeStyle="rgba(224,238,213,.3)";ctx.lineWidth=1.2;ctx.beginPath();for(let x=180;x<950;x+=7){const y=wy+Math.sin(x*.025+world.worldTime*1.2)*2; x===180?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
 // Soil bank and deep strata.
 ctx.beginPath();ctx.moveTo(165,groundY(165));for(let x=165;x<=955;x+=5)ctx.lineTo(x,groundY(x));ctx.lineTo(955,660);ctx.lineTo(165,660);ctx.closePath();
 const soil=ctx.createLinearGradient(0,groundY(400),0,660);soil.addColorStop(0,"#8e7655");soil.addColorStop(.35,"#655441");soil.addColorStop(1,"#2b3430");ctx.fillStyle=soil;ctx.fill();
 ctx.strokeStyle="#c3a77b55";ctx.lineWidth=2;ctx.beginPath();for(let x=165;x<=955;x+=5){const y=groundY(x);x===165?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
 // Suspended pollen and tiny drifting particles.
 for(let i=0;i<48;i++){const x=210+(i*137+world.worldTime*(2+i%3))%690,y=235+(i*71)%270+Math.sin(world.worldTime*.35+i)*8;ctx.fillStyle="rgba(241,221,168,"+(.12+.16*Math.sin(world.worldTime*.3+i)**2)+")";ctx.beginPath();ctx.arc(x,y,1+(i%3)*.35,0,TAU);ctx.fill();}
 ctx.restore();
 // Glass body edge, neck and reflections.
 ctx.strokeStyle="rgba(220,239,220,.52)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(400,100);ctx.lineTo(400,150);ctx.bezierCurveTo(290,160,205,185,190,280);ctx.lineTo(166,570);ctx.quadraticCurveTo(160,650,242,656);ctx.lineTo(878,656);ctx.quadraticCurveTo(960,650,954,570);ctx.lineTo(930,280);ctx.bezierCurveTo(915,185,830,160,720,150);ctx.lineTo(720,100);ctx.stroke();
 ctx.strokeStyle="rgba(235,244,222,.24)";ctx.lineWidth=12;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(192,398);ctx.quadraticCurveTo(180,510,224,574);ctx.stroke();
 ctx.strokeStyle="rgba(235,244,222,.2)";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(930,405);ctx.quadraticCurveTo(944,510,907,570);ctx.stroke();
 ctx.strokeStyle="rgba(235,244,222,.28)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(492,84);ctx.lineTo(492,214);ctx.quadraticCurveTo(492,246,455,260);ctx.moveTo(628,84);ctx.lineTo(628,214);ctx.quadraticCurveTo(628,246,665,260);ctx.stroke();
 ctx.strokeStyle="#dbe8d477";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(483,75,154,17,7);ctx.stroke();
}
function drawPlant(p){
 const x=190+p.x*735,y=groundY(x),size=4+p.traits.size*7;
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(world.worldTime*.6+x*.02)*world.controls.wind*.08);
 if(p.species==="moss"){ctx.fillStyle="#6f966a";for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(i*3-6,-2,4,2.2,0,0,TAU);ctx.fill();}}
 else if(p.species==="shrub"){ctx.strokeStyle="#718d5d";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-size*2.5);ctx.stroke();for(let i=0;i<7;i++){const a=i*2.4;ctx.fillStyle=i%2?"#77996b":"#9eb17b";ctx.beginPath();ctx.ellipse(Math.cos(a)*size*.8,-size*(.5+i%3)*.65,size*.65,size*.32,a,0,TAU);ctx.fill();}}
 else {const h=size*(p.species==="reed"?2.7:2);ctx.strokeStyle=p.species==="reed"?"#789b72":"#6e9662";ctx.lineWidth=p.species==="reed"?2.3:1.8;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-2,-h*.5,Math.sin(world.worldTime*.7+p.x*30)*3,-h);ctx.stroke();for(let i=0;i<4;i++){const side=i%2?1:-1;ctx.fillStyle=i%2?"#9db67b":"#628d63";ctx.beginPath();ctx.ellipse(side*(4+i%2*2),-h*(.25+i*.17),size*.75,2.3,side*.45,0,TAU);ctx.fill();}if(p.species==="reed"){ctx.fillStyle="#c4b18a";ctx.beginPath();ctx.ellipse(0,-h-2,2.5,6,0,0,TAU);ctx.fill();}}
 ctx.restore();
}
function drawAnimal(a){
 const x=190+a.x*735,water=["minnow","pike"].includes(a.species),y=water?waterY()+18+(a.species==="pike"?18:Math.sin(world.worldTime*2+a.age)*12):groundY(x)-5;
 const scale=clamp(a.traits.size,.65,1.5);
 ctx.save();ctx.translate(x,y);if(a.species==="minnow"||a.species==="pike"){
  const k=scale*(a.species==="pike"?1.25:.72),c=a.species==="pike"?"#8d9c78":"#b8c5a0";ctx.scale(k,1);
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-20,-7);ctx.lineTo(-18,7);ctx.closePath();ctx.fill();ctx.beginPath();ctx.ellipse(0,0,12,5,0,0,TAU);ctx.fill();ctx.fillStyle="#24312d";ctx.beginPath();ctx.arc(7,-1,1.2,0,TAU);ctx.fill();
 }else{
  const colors={snail:"#c4a47b",grazer:"#d2c69b",beetle:"#657a58"},c=colors[a.species]||"#b5ad8b";
  ctx.fillStyle="#0003";ctx.beginPath();ctx.ellipse(0,3,12*scale,3,0,0,TAU);ctx.fill();
  if(a.species==="snail"){ctx.strokeStyle="#d4bd8d";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-10,-12,0,-13);ctx.quadraticCurveTo(12,-12,8,0);ctx.stroke();ctx.fillStyle="#8e785e";ctx.beginPath();ctx.arc(0,-7,6,0,TAU);ctx.fill();ctx.strokeStyle="#d2bb8f";ctx.beginPath();ctx.arc(0,-7,3,0,TAU);ctx.stroke();}
  else{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,-4,10*scale,5*scale,0,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(9*scale,-7*scale,4*scale,0,TAU);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.5;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*5,-1);ctx.lineTo(i*6,5);ctx.stroke();}}
 }
 if(a.health<.35){ctx.globalAlpha=.45;}
 ctx.restore();
}
function drawHistory(){
 const chart=$("historyChart");if(!chart)return;const g=chart.getContext("2d"),w=chart.width,h=chart.height;g.clearRect(0,0,w,h);
 const points=world.history||[];g.strokeStyle="rgba(220,235,218,.09)";g.lineWidth=1;
 for(let i=1;i<4;i++){const y=i*h/4;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
 if(points.length<2){g.fillStyle="#9eafa3";g.font="12px Manrope";g.fillText("Population history will form as the world ages.",18,28);return;}
 const series=[
  {color:"#9fc58d",value:c=>(c.grass||0)+(c.reed||0)+(c.shrub||0)+(c.moss||0)},
  {color:"#d9c58d",value:c=>(c.snail||0)+(c.grazer||0)},
  {color:"#d58e77",value:c=>(c.beetle||0)+(c.pike||0)},
  {color:"#8fc8d0",value:c=>c.minnow||0}
 ];
 const max=Math.max(10,...points.map(p=>Math.max(...series.map(s=>s.value(p.counts||{})))));
 for(const s of series){g.beginPath();g.strokeStyle=s.color;g.lineWidth=2;points.forEach((p,i)=>{const x=18+i*(w-36)/(points.length-1),y=h-10-s.value(p.counts||{})/max*(h-24);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();}
}
function draw(){
 ctx.clearRect(0,0,W,H);drawBottle();
 const flora=world.entities.filter(a=>["grass","reed","shrub","moss"].includes(a.species));
 const fauna=world.entities.filter(a=>!["grass","reed","shrub","moss"].includes(a.species));
 for(const p of flora)drawPlant(p);
 for(const a of fauna)drawAnimal(a);
 const night=Math.max(0,-Math.sin(world.worldTime/65));if(night>.05){ctx.fillStyle="rgba(10,17,35,"+(night*.14)+")";ctx.fillRect(160,70,800,600);}
}
function updateStats(){
 const c=populationCounts(world),flora=(c.grass||0)+(c.reed||0)+(c.shrub||0)+(c.moss||0),grazers=(c.snail||0)+(c.grazer||0),hunters=(c.beetle||0)+(c.pike||0),fish=c.minnow||0;
 const set=(id,value,sub)=>{$(id).textContent=value;$(id+"s").textContent=sub;};
 set("plants",flora,(c.shrub||0)+" shrubs · "+(c.moss||0)+" moss");
 set("grazers",grazers,(c.snail||0)+" snails · "+(c.grazer||0)+" grazers");
 set("hunters",hunters,(c.beetle||0)+" beetles · "+(c.pike||0)+" pike");
 set("fishn",fish,"small fish");set("piken",c.pike||0,"aquatic predators");
 set("gen",Math.max(1,...world.entities.map(a=>a.gen||1)),"highest lineage generation");
 set("elapsed",world.worldTime.toFixed(1),Math.floor(world.worldTime)+" simulated days");
 set("water",Math.round(world.environment.temp)+"°C",Math.round(world.environment.moist*100)+"% soil moisture · "+Math.round(world.environment.water*100)+"% water");$("historyMeta").textContent=(world.history||[]).length+" observations · "+(world.events||[]).length+" recent events";
}
function frame(now){
 if(!last)last=now;const delta=Math.min(.08,(now-last)/1000);last=now;
 if(!paused&&!remote){
  acc+=delta*speed;let steps=0;
  while(acc>=.1&&steps<5){
   world=stepWorld(world,.1);acc-=.1;steps++;
   // One engine step is 0.1 simulated day. Reflect each committed state change immediately.
   updateStats();
   const historyLength=(world.history||[]).length;
   if(historyLength!==lastHistoryLength){drawHistory();lastHistoryLength=historyLength;}
  }
 }
 if(now-lastDraw>33){draw();lastDraw=now;}
 requestAnimationFrame(frame);
}
for(const key of Object.keys(WEATHER))$(key).addEventListener("input",()=>{world=applyControls(world,controlsFromUI());updateStats();});
$("pause").addEventListener("click",()=>{paused=!paused;$("pause").textContent=paused?"▶":"Ⅱ";window.dispatchEvent(new CustomEvent("nanofossil:controls"));notify(remote?(paused?"The living world is paused.":"The living world is moving again."):paused?"The preview is paused.":"The preview is moving again.");});
$("speed").addEventListener("click",()=>{speed=speed===1?2:speed===2?4:speed===4?6:1;$("speed").textContent=speed+"×";window.dispatchEvent(new CustomEvent("nanofossil:controls"));});
$("reset").addEventListener("click",()=>{if(remote){notify("Your cloud world is generated once and cannot be regenerated.");return;}world=createWorld(Date.now());updateStats();drawHistory();lastHistoryLength=(world.history||[]).length;notify("A new local preview world has begun.");});
window.Nanofossil={
 engineVersion:ENGINE_VERSION,
 setRemoteState(state,meta={}){if(!state||!Array.isArray(state.entities))return;world=structuredClone(state);remote=true;
  const latest=(world.events||[]).at(-1);if(latest&&latest.id>lastEventId&&lastEventId>0)notify(latest.message);if(latest)lastEventId=latest.id||lastEventId;
  paused=Boolean(world.controls?.paused);speed=Number(world.controls?.speed||1);$("pause").textContent=paused?"▶":"Ⅱ";$("speed").textContent=speed+"×";for(const k of Object.keys(WEATHER))if(world.controls?.[k]!==undefined)setControl(k,world.controls[k]);updateStats();drawHistory();lastHistoryLength=(world.history||[]).length;if(meta.message)notify(meta.message);},
 setLocalPreview(){remote=false;world=createWorld(Date.now());updateStats();drawHistory();lastHistoryLength=(world.history||[]).length;},
 setSpeed(value){speed=value;},
 getWorldState(){return structuredClone(world);},
 getControls(){return {...controlsFromUI(),speed,paused};}
};
updateStats();requestAnimationFrame(frame);
setTimeout(()=>$("intro").classList.add("done"),6000);
notify("A world is taking shape. Change the weather, and watch life respond.");
