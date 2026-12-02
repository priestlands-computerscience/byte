/* BYTE Arcade redesign: binary operations are the controls, not quiz interruptions. */
(function () {
'use strict';

const YEARS = {
  7:{width:4,max:15,assist:true,interval:1500,topics:['binary']},
  8:{width:8,max:255,assist:true,interval:1350,topics:['binary','shifts']},
  9:{width:8,max:255,assist:true,interval:1200,topics:['binary','shifts']},
  10:{width:8,max:255,assist:false,interval:1050,topics:['binary','shifts']},
  11:{width:8,max:255,assist:false,interval:900,topics:['binary','shifts']}
};
const GAMES = {
  tycoon:{title:'Overflow',mark:'OVERFLOW',desc:'Defend five lanes by building the exact binary value on your cannon.'},
  blaster:{title:'Carry Chain',mark:'CARRY CHAIN',desc:'Operate a ripple-carry adder one column at a time to fulfil factory orders.'},
  defence:{title:'Shift Sprint',mark:'SHIFT SPRINT',desc:'Run through value gates by changing your live binary register.'},
  dungeon:{title:'Bit Heist',mark:'BIT HEIST',desc:'Sneak through a vault and build binary values on pressure plates to open locks.'}
};
const SAVE_KEY='byte.arcade.v2';
const $=s=>document.querySelector(s);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const binary=(n,w)=>Math.max(0,n).toString(2).padStart(w,'0').slice(-w);
const bits=n=>n.toString(2).replace(/0/g,'').length;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let game=null, raf=0, lastFrame=0, bankByYear={};

function readSave(){
  try { const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}'); return s&&typeof s==='object'?s:{}; }
  catch { return {}; }
}
let saved=readSave();
function writeSave(){
  try { localStorage.setItem(SAVE_KEY,JSON.stringify(saved)); } catch {}
}
function bestKey(){return game.id+':'+game.year}
function updateBest(score){
  const k=bestKey();saved.best=saved.best||{};saved.best[k]=Math.max(Number(saved.best[k])||0,score);writeSave();
}
function bestScore(id,year){return Number(saved.best?.[id+':'+year])||0}
function rng(seed){
  let t=seed>>>0;
  return ()=>{t+=0x6D2B79F5;let x=t;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296};
}
function seededValue(){return (Date.now()^Math.floor(Math.random()*0xffffffff))>>>0}
function makeBank(year,topic){
  if(!window.BYTE_BUILD_BANK) return [];
  const key=year+':'+topic;
  if(!bankByYear[key]) bankByYear[key]=window.BYTE_BUILD_BANK(topic,20261202+year).filter(q=>q&&typeof q.id==='string'&&q.subject===topic&&q.year===year&&typeof q.prompt==='string'&&q.prompt.trim()&&typeof q.answer==='string'&&q.answer.trim()&&typeof q.explanation==='string'&&q.explanation.trim());
  return bankByYear[key];
}
function makeChallenge(year,topic,random){
  const bank=makeBank(year,topic);
  const width=YEARS[year].width, max=YEARS[year].max;
  const source=bank.length?bank[Math.floor(random()*bank.length)]:null;
  const a=Math.floor(random()*(max+1));
  const b=Math.floor(random()*(Math.min(max-a,Math.floor(max/2))+1));
  return {width,max,a,b,sourceId:source?.id||null,sourcePrompt:source?.prompt||null};
}
function recordCorrect(){
  if(typeof recordActivity==='function')recordActivity(5);
  if(typeof persist==='function')persist();
}
function button(label,action,cls='button'){return '<button type="button" class="'+cls+'" data-arcade="'+action+'">'+label+'</button>'}
function shell(title,desc,body){
  wrap('BYTE ARCADE',esc(title),esc(desc),'<div class="byte-arcade-v2">'+body+'</div>');
  drawHud();
}
function home(){
  stop();
  const body='<section class="arcade-config panel"><div><label for="arcadeYear">Year group</label><select id="arcadeYear" class="arcade-select">'+[7,8,9,10,11].map(y=>'<option value="'+y+'" '+(y===10?'selected':'')+'>Year '+y+'</option>').join('')+'</select></div><div><label for="arcadeTopic">Topic</label><select id="arcadeTopic" class="arcade-select"><option value="binary">Binary basics and addition</option><option value="shifts">Binary shifts</option></select></div></section><div class="arcade-grid">'+Object.entries(GAMES).map(([id,g])=>'<article class="panel arcade-card"><div class="arcade-game-mark mark-'+id+'">'+g.mark+'</div><p class="eyebrow">BINARY ARCADE</p><h2>'+g.title+'</h2><p>'+g.desc+'</p><p class="arcade-card-meta">Personal best: '+bestScore(id,10)+'</p>'+button('Play game →','start:'+id,'button primary')+'</article>').join('')+'</div><p class="muted">Your year group changes register width, challenge complexity and assistance. Progress is saved on this device.</p>';
  shell('Four games. Four different challenges.','Choose a year group and play with binary, not through a separate quiz.',body);
  $('#arcadeYear')?.addEventListener('change',()=>{const option=$('#arcadeTopic option[value="shifts"]');if(option){option.disabled=+$('#arcadeYear').value===7;if(option.disabled)$('#arcadeTopic').value='binary'}});
  if(+$('#arcadeYear')?.value===7){const option=$('#arcadeTopic option[value="shifts"]');if(option)option.disabled=true}
}
function base(id){
  const year=clamp(Number($('#arcadeYear')?.value)||10,7,11),topic=$('#arcadeTopic')?.value==='shifts'?'shifts':'binary';
  game={id,year,topic,width:YEARS[year].width,max:YEARS[year].max,score:0,combo:0,correct:0,wrong:0,elapsed:0,paused:false,over:false,seed:seededValue(),random:null,sourceCount:makeBank(year,topic).length};
  game.random=rng(game.seed);
}
function start(id){
  stop();if(!GAMES[id])return;
  base(id);
  if(id==='tycoon')initOverflow();
  if(id==='blaster')initCarry();
  if(id==='defence')initSprint();
  if(id==='dungeon')initHeist();
  render();
  if(id==='blaster')renderCarry();
  lastFrame=0;raf=requestAnimationFrame(loop);
}
function stop(){
  if(raf)cancelAnimationFrame(raf);
  raf=0;lastFrame=0;game=null;
}
function loop(ts){
  if(!game||game.paused||game.over){raf=0;return}
  if(!lastFrame)lastFrame=ts;
  const dt=Math.min(.05,(ts-lastFrame)/1000);lastFrame=ts;
  game.elapsed+=dt;
  update(dt);
  raf=requestAnimationFrame(loop);
}
function pause(){
  if(!game||game.over)return;
  game.paused=!game.paused;
  if(game.paused){if(raf)cancelAnimationFrame(raf);raf=0;const p=$('#arcadePause');if(p)p.textContent='Resume'}
  else {lastFrame=0;raf=requestAnimationFrame(loop);const p=$('#arcadePause');if(p)p.textContent='Pause'}
}
function finish(won){
  if(!game||game.over)return;
  game.over=true;game.won=won;game.paused=true;
  updateBest(game.score);
  const title=won?'RUN COMPLETE':'RUN OVER';
  const content='<section class="panel arcade-finish"><p class="eyebrow">'+title+'</p><h2>'+GAMES[game.id].title+'</h2><div class="arcade-result-score">'+game.score+'</div><p>'+game.correct+' successful binary actions · '+game.wrong+' mistakes</p><p>Personal best: '+bestScore(game.id,game.year)+'</p>'+button('Play again','restart','button primary')+' <a class="button" href="#games">All games</a></section>';
  const stage=$('#arcadeStage');if(stage)stage.innerHTML=content;
  if(raf)cancelAnimationFrame(raf);raf=0;
}
function hud(){
  return '<div class="arcade-hud"><div><strong>'+game.score+'</strong><span>Score</span></div><div><strong>'+game.combo+'</strong><span>Combo</span></div><div><strong>'+game.correct+'</strong><span>Correct actions</span></div><div><strong>'+Math.max(0,Math.ceil((game.id==='tycoon'?game.core:game.id==='blaster'?game.heat:game.id==='defence'?game.lives:game.health)))+'</strong><span>'+({tycoon:'Core',blaster:'Heat',defence:'Lives',dungeon:'Health'}[game.id])+'</span></div></div>';
}
function drawHud(){const old=$('.arcade-hud');if(old&&game)old.outerHTML=hud()}
function render(){
  const controls='<div class="arcade-topline"><a class="button" href="#games">← Games</a><span>YEAR '+game.year+' · '+game.width+'-BIT REGISTER</span></div>'+hud()+'<div id="arcadeStage" class="arcade-stage"></div><p id="arcadeMessage" class="arcade-message" aria-live="polite">Build the right value to play.</p><div class="arcade-controls">'+'<button id="arcadePause" type="button" class="button" data-arcade="pause">Pause</button> '+button('Restart','restart','button')+' '+button('Help','help','button')+'</div>';
  shell(GAMES[game.id].title,GAMES[game.id].desc,controls);
  if(game.id==='tycoon')renderOverflow();
  if(game.id==='blaster')renderCarry();
  if(game.id==='defence')renderSprint();
  if(game.id==='dungeon')renderHeist();
}
function message(s){const el=$('#arcadeMessage');if(el)el.textContent=s}
function bitButtons(value,width,actionPrefix,labels=true){
  return '<div class="bit-register">'+Array.from({length:width},(_,i)=>{const place=2**(width-1-i),on=(value&place)!==0;return '<button type="button" class="bit-switch '+(on?'is-on':'')+'" data-arcade="'+actionPrefix+i+'" aria-label="Toggle '+place+'" aria-pressed="'+on+'"><small>'+(labels?place:'')+'</small><b>'+(on?'1':'0')+'</b></button>'}).join('')+'</div>';
}

/* OVERFLOW: five-lane defence. The register is the weapon. */
function initOverflow(){
  game.register=0;game.lane=2;game.core=5;game.charge=4;game.packets=[];game.spawn=0;game.wave=1;game.shots=0;game.flips=0;game.lastFired=0;
  spawnPacket();
}
function spawnPacket(){
  const v=Math.floor(game.random()*(game.max+1));
  const lane=Math.floor(game.random()*5);
  game.packets.push({id:game.shots+game.packets.length+game.elapsed, value:v,lane,y:0,display:game.random()<.5?'denary':'binary'});
}
function renderOverflow(){
  const lanes=Array.from({length:5},(_,i)=>'<div class="overflow-lane '+(i===game.lane?'selected':'')+'" data-arcade="lane:'+i+'"><span class="lane-label">'+String.fromCharCode(65+i)+'</span></div>').join('');
  $('#arcadeStage').innerHTML='<div class="overflow-panel panel"><div class="overflow-info"><strong>CORE DEFENCE</strong><span>Register: <b id="overflowValue">'+binary(game.register,game.width)+'</b> = '+game.register+'</span><span>Charge <b id="overflowCharge">'+game.charge+'</b>/4</span></div><div class="overflow-field"><div class="overflow-lanes">'+lanes+'</div><div id="overflowPackets">'+packetHtml()+'</div><div class="overflow-cannon">▲</div></div><div class="overflow-switches">'+bitButtons(game.register,game.width,'obit:')+'</div><div class="overflow-actions">'+button('← Lane','olane:-1')+button('FIRE · SPACE','ofire','button primary')+button('Lane →','olane:1')+'</div><p class="muted">Toggle bits with 1–8 or tap. Select a lane with A/D or arrows. Fire when the register matches the packet.</p></div>';
}
function packetHtml(){
  return (game?.packets||[]).map(p=>'<div class="overflow-packet" style="left:'+(10+p.lane*20)+'%;top:'+p.y+'%" title="Packet">'+(p.display==='binary'?binary(p.value,game.width):p.value)+'</div>').join('');
}
function updateOverflow(dt){
  game.spawn+=dt;
  const interval=Math.max(.45,YEARS[game.year].interval/1000-Math.min(0.45,game.wave*.04));
  if(game.spawn>=interval&&game.packets.length<7){game.spawn=0;spawnPacket()}
  for(const p of game.packets)p.y+=dt*(7+game.wave*1.3);
  const leaked=game.packets.filter(p=>p.y>=91);
  if(leaked.length){game.core-=leaked.length;game.packets=game.packets.filter(p=>p.y<91);game.combo=0;message('A packet reached the core. Protect the lanes.')}
  if(game.core<=0){finish(false);return}
  if(game.correct>0&&game.correct%12===0&&game.correct!==game.lastWave){game.wave++;game.lastWave=game.correct;message('Wave '+game.wave+'! Packets are moving faster.')}
  renderOverflowLive();
}
function renderOverflowLive(){
  const p=$('#overflowPackets');if(p)p.innerHTML=packetHtml();
  const v=$('#overflowValue');if(v)v.textContent=binary(game.register,game.width)+' = '+game.register;
  const c=$('#overflowCharge');if(c)c.textContent=game.charge;
  document.querySelectorAll('.overflow-lane').forEach((el,i)=>el.classList.toggle('selected',i===game.lane));
}
function toggleOverflowBit(i){
  const place=2**(game.width-1-i);game.register^=place;game.flips++;
  renderOverflowLive();document.querySelectorAll('.overflow-switch').forEach(()=>{});
  renderBitSwitches();
}
function renderBitSwitches(){
  const el=$('.overflow-switches');if(el)el.innerHTML=bitButtons(game.register,game.width,'obit:');
}
function fireOverflow(){
  if(game.charge<=0){message('No charge. Wait for it to recharge.');return}
  game.charge--;game.shots++;
  const target=game.packets.filter(p=>p.lane===game.lane).sort((a,b)=>b.y-a.y)[0];
  if(target&&target.value===game.register){
    game.packets=game.packets.filter(p=>p!==target);game.score+=100+Math.min(100,game.combo*10)+Math.max(0,40-game.flips*8);game.combo++;game.correct++;game.charge=Math.min(4,game.charge+2);game.flips=0;recordCorrect();message('Direct hit! '+binary(target.value,game.width)+' = '+target.value+'.');
  }else{
    game.wrong++;game.combo=0;game.flips=0;message(target?'Miss. '+binary(target.value,game.width)+' = '+target.value+'. Change your register.':'No packet in that lane. Pick a target first.');
  }
  renderOverflow();drawHud();
}
function updateOverflowCharge(){game.charge=Math.min(4,game.charge+1)}
function updateOverflow(dt){game.chargeClock=(game.chargeClock||0)+dt;if(game.chargeClock>=3){game.chargeClock=0;updateOverflowCharge()}updateOverflowFrame(dt)}
function updateOverflowFrame(dt){
  game.spawn+=dt;const interval=Math.max(.48,YEARS[game.year].interval/1000-Math.min(.45,game.wave*.04));
  if(game.spawn>=interval&&game.packets.length<7){game.spawn=0;spawnPacket()}
  for(const p of game.packets)p.y+=dt*(7+game.wave*1.3);
  const before=game.packets.length;game.packets=game.packets.filter(p=>p.y<91);
  if(before!==game.packets.length){game.core-=before-game.packets.length;game.combo=0;message('A packet reached the core.')}
  if(game.core<=0){finish(false);return}
  if(game.correct&&game.correct%12===0&&game.correct!==game.lastWave){game.wave++;game.lastWave=game.correct;message('Wave '+game.wave+'! Speed increased.')}
  renderOverflowLive();drawHud();
}

/* CARRY CHAIN: physical ripple-carry adder, committed column by column. */
function initCarry(){
  const c=makeChallenge(game.year,'binary',game.random);
  game.a=c.a;game.b=c.b;game.width=game.year===7?4:8;game.max=(2**game.width)-1;
  game.column=game.width-1;game.carryIn=0;game.sumBits=Array(game.width).fill(null);game.carryBits=Array(game.width).fill(null);game.heat=0;game.orders=0;game.missedOrders=0;game.deadline=35;game.orderTarget=game.a+game.b;game.orderMax=game.max;
}
function carryHtml(){
  const cols=Array.from({length:game.width},(_,i)=>{const col=game.width-1-i;return '<div class="adder-column '+(col===game.column?'active':'')+'"><small>'+2**i+'</small><b>'+((game.a>>i)&1)+' + '+((game.b>>i)&1)+'</b><span>Carry in: '+(col===game.width-1?0:game.carryBits[col+1]??'?')+'</span><button type="button" data-arcade="csum:'+col+'" class="adder-choice '+(game.sumBits[col]===null?'':'chosen')+'">SUM '+(game.sumBits[col]??'—')+'</button><button type="button" data-arcade="ccarry:'+col+'" class="adder-choice '+(game.carryBits[col]===null?'':'chosen')+'">CARRY '+(game.carryBits[col]??'—')+'</button></div>'}).join('');
  return '<div class="carry-panel panel"><div class="carry-order"><div><span class="eyebrow">ACTIVE ORDER</span><h2>'+binary(game.a,game.width)+' + '+binary(game.b,game.width)+'</h2><p>Complete the adder from the least significant bit on the right.</p></div><div class="carry-deadline"><b>'+Math.ceil(game.deadline)+'</b><small>seconds</small></div></div><div class="adder-columns">'+cols+'</div><div class="carry-summary"><span>Current carry-in: '+game.carryIn+'</span><span>Heat: '+Math.round(game.heat)+'%</span><span>Result: '+game.sumBits.map(v=>v??'·').reverse().join('')+'</span></div><div class="carry-controls">'+button('Commit column','ccommit','button primary')+' '+button('Reset working','creset')+'</div><p class="muted">Choose SUM and CARRY for the highlighted column. For 0+0, choose sum 0 carry 0. For 1+1, choose sum 0 carry 1.</p></div>';
}
function renderCarry(){if($('#arcadeStage'))$('#arcadeStage').innerHTML=carryHtml()}
function carryExpected(col){
  const cin=col===game.width-1?0:game.carryBits[col+1];
  return ((game.a>>col)&1)+((game.b>>col)&1)+(cin||0);
}
function commitCarry(){
  const col=game.column,expected=carryExpected(col);
  if(game.sumBits[col]===null||game.carryBits[col]===null){message('Set both the SUM and CARRY lamps before committing.');return}
  const sum=expected&1,carry=expected>=2?1:0;
  if(game.sumBits[col]!==sum||game.carryBits[col]!==carry){
    game.heat=Math.min(100,game.heat+18);game.wrong++;game.combo=0;game.sumBits[col]=null;game.carryBits[col]=null;message('Spark! '+((game.a>>col)&1)+' + '+((game.b>>col)&1)+' + '+(col===game.width-1?0:game.carryBits[col+1]||0)+' gives SUM '+sum+', CARRY '+carry+'. Try this column again.');renderCarry();return;
  }
  game.score+=20+game.combo*3;game.combo++;game.correct++;game.column--;
  recordCorrect();
  if(game.column<0){
    const result=game.sumBits.reduce((n,v,i)=>n+(v||0)*2**i,0);
    if(result!==game.orderTarget){message('Adder validation failed. Reset this order.');game.column=game.width-1;game.sumBits.fill(null);game.carryBits.fill(null);renderCarry();return}
    game.score+=100;game.orders++;game.deadline=35;game.heat=Math.max(0,game.heat-20);
    if(game.orders>=5){finish(true);return}
    const c=makeChallenge(game.year,'binary',game.random);game.a=c.a;game.b=c.b;game.orderTarget=game.a+game.b;game.column=game.width-1;game.sumBits=Array(game.width).fill(null);game.carryBits=Array(game.width).fill(null);game.carryIn=0;message('Order dispatched. New order on the belt!');
  }else message('Column correct. Carry ripple moves left.');
  renderCarry();drawHud();
}
function updateCarry(dt){
  game.deadline-=dt*(game.heat>=100?2:1);game.heat=Math.max(0,game.heat-dt*1.4);
  if(game.deadline<=0){game.wrong++;game.missedOrders++;game.combo=0;if(game.missedOrders>=3){finish(false);return}game.deadline=35;const next=makeChallenge(game.year,'binary',game.random);game.a=next.a;game.b=next.b;game.orderTarget=game.a+game.b;game.column=game.width-1;game.sumBits.fill(null);game.carryBits.fill(null);message('Order expired. New order loaded.')}
  const d=$('.carry-deadline b');if(d)d.textContent=Math.ceil(game.deadline);
  const h=$('.carry-summary');if(h)h.children[1].textContent='Heat: '+Math.round(game.heat)+'%';
}

/* SHIFT SPRINT: choose lanes and manipulate a live register to clear gates. */
function initSprint(){
  game.register=Math.floor(game.random()*(game.max+1));game.selectedBit=0;game.lane=1;game.lives=3;game.distance=0;game.gate=makeGate();game.gateTimer=8;game.gates=0;game.speed=1;
}
function makeGate(){
  const target=Math.floor(game.random()*(game.max+1));
  return {target,lane:Math.floor(game.random()*3),kind:game.year>=9&&game.random()<.3?'mask':'exact',mask:game.year>=9?Math.max(1,Math.floor(game.random()*game.max)):0};
}
function renderSprint(){
  $('#arcadeStage').innerHTML='<div class="sprint-panel panel"><div class="sprint-track"><div class="sprint-lanes">'+[0,1,2].map(i=>'<button type="button" class="sprint-lane '+(i===game.lane?'active':'')+'" data-arcade="slane:'+i+'"><span>LANE '+(i+1)+'</span></button>').join('')+'</div><div class="sprint-gate" id="sprintGate">TARGET '+binary(game.gate.target,game.width)+'<small>Lane '+(game.gate.lane+1)+'</small></div><div class="sprint-runner" id="sprintRunner">◆</div></div><div class="sprint-register"><p>LIVE REGISTER · <b id="sprintValue">'+binary(game.register,game.width)+' = '+game.register+'</b></p>'+bitButtons(game.register,game.width,'sbit:')+'</div><div class="sprint-actions">'+(game.year>=8?button('SHIFT LEFT ×2','sshift:left')+button('SHIFT RIGHT ÷2','sshift:right'):'')+button('Run gate','scross','button primary')+'</div><p class="muted">Choose the target lane, then flip bits or shift your register before the gate arrives. Left shift drops the highest bit if it overflows.</p></div>';
}
function renderSprintLive(){
  const v=$('#sprintValue');if(v)v.textContent=binary(game.register,game.width)+' = '+game.register;
  document.querySelectorAll('.sprint-lane').forEach((el,i)=>el.classList.toggle('active',i===game.lane));
  const gate=$('#sprintGate');if(gate)gate.innerHTML='TARGET '+binary(game.gate.target,game.width)+'<small>Lane '+(game.gate.lane+1)+' · '+Math.ceil(game.gateTimer)+'s</small>';
  const b=$('.sprint-register .bit-register');if(b)b.outerHTML=bitButtons(game.register,game.width,'sbit:');
}
function crossGate(){
  const ok=game.lane===game.gate.lane&&(game.gate.kind==='mask'?(game.register&game.gate.mask)===(game.gate.target&game.gate.mask):game.register===game.gate.target);
  if(ok){game.score+=100+game.combo*15;game.combo++;game.correct++;game.gates++;recordCorrect();message('Gate cleared! '+binary(game.register,game.width)+' = '+game.register+'.')}
  else{game.lives--;game.wrong++;game.combo=0;message('Gate missed. Target was '+binary(game.gate.target,game.width)+' in lane '+(game.gate.lane+1)+'.')}
  if(game.lives<=0){finish(false);return}
  game.gate=makeGate();game.gateTimer=Math.max(3.5,8-game.gates*.18);game.speed+=.08;
  if(game.gates>=15){finish(true);return}
  renderSprint();drawHud();
}
function updateSprint(dt){
  game.distance+=dt*game.speed*12;game.gateTimer-=dt;
  if(game.gateTimer<=0)crossGate();
  const p=$('#sprintRunner');if(p)p.style.left=(16+game.lane*34)+'%';
  const t=$('#sprintGate');if(t)t.style.transform='translateY('+((8-game.gateTimer)/8*130)+'px)';
}

/* BIT HEIST: navigate a deterministic vault and physically toggle floor plates. */
function initHeist(){
  game.health=3;game.x=1;game.y=1;game.moves=0;game.loot=0;game.room=1;game.register=0;game.lockTarget=9;game.lockOpen=false;game.guardPath=[[5,1],[6,1],[7,1],[7,2],[7,3],[7,4],[6,4],[5,4]];game.guardIndex=0;game.guardTimer=0;game.map=[
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,5,1,0,1],
    [1,0,1,3,0,0,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,0,0,0,1,2,1],
    [1,1,1,1,1,1,1,1,1]
  ];
  game.lockTarget=game.year===7?9:game.year===8?37:173;
}
function renderHeist(){
  const guard=game.guardPath[game.guardIndex];const map=game.map.map((row,y)=>row.map((v,x)=>'<button type="button" class="heist-tile '+(v===1?'wall':v===2?'exit':v===3?'lock':'floor')+(guard[0]===x&&guard[1]===y?' guard':'')+'" data-arcade="hmove:'+x+':'+y+'" '+(v===1?'disabled':'')+'>'+(x===game.x&&y===game.y?'●':guard[0]===x&&guard[1]===y?'G':v===2?'EXIT':v===3?(game.lockOpen?'OPEN':'LOCK'):v===5?'LOOT':'')+'</button>').join('')).join('');
  $('#arcadeStage').innerHTML='<div class="heist-layout"><div class="heist-map">'+map+'</div><aside class="panel heist-side"><p class="eyebrow">VAULT LOCK</p><h2>Build '+game.lockTarget+'</h2><p>Toggle the floor plates to make the target value. Move with WASD or tap a tile.</p><div class="heist-value" id="heistValue">'+binary(game.register,game.width)+' = '+game.register+'</div>'+bitButtons(game.register,game.width,'hbit:')+button('Unlock door','hunlock','button primary arcade-wide')+'<p class="muted">Each plate represents a place value. Set the correct bits to open the lock.</p></aside></div>';
}
function renderHeistLive(){
  const v=$('#heistValue');if(v)v.textContent=binary(game.register,game.width)+' = '+game.register;
  const b=$('.heist-side .bit-register');if(b)b.outerHTML=bitButtons(game.register,game.width,'hbit:');
}
function moveHeist(x,y){
  if(Math.abs(x-game.x)+Math.abs(y-game.y)!==1){message('Move one tile at a time.');return}
  const tile=game.map[y]?.[x];if(tile===undefined||tile===1)return;
  if(tile===3&&!game.lockOpen){game.x=x;game.y=y;message('The lock is waiting. Build the target with the bit controls.');renderHeist();return}
  if(tile===5){game.loot+=100;game.score+=100;game.map[y][x]=0;game.x=x;game.y=y;message('Vault data collected. +100 points.');renderHeist();drawHud();return}
  if(tile===2){if(game.lockOpen){game.score+=game.loot+200;game.correct++;finish(true)}else message('The exit is sealed. Open the lock first.');return}
  game.x=x;game.y=y;game.moves++;renderHeist();
}
function unlockHeist(){
  if(game.x!==3||game.y!==3){message('Move onto the locked door before operating its keypad.');return}
  if(game.register!==game.lockTarget){game.wrong++;game.combo=0;message('Lock rejected '+binary(game.register,game.width)+'. Target: '+binary(game.lockTarget,game.width)+'. Keep adjusting the plates.');return}
  game.lockOpen=true;game.combo++;game.correct++;game.score+=150;game.loot+=50;recordCorrect();message('Lock open. The exit route is clear.');renderHeist();drawHud();
}
function updateHeist(dt){game.guardTimer+=dt;if(game.guardTimer>=2.1){game.guardTimer=0;game.guardIndex=(game.guardIndex+1)%game.guardPath.length;const guard=game.guardPath[game.guardIndex];if(guard[0]===game.x&&guard[1]===game.y){game.health--;game.combo=0;game.x=1;game.y=1;message('The guard caught you. You escaped back to the entrance, but lost a health point.');if(game.health<=0){finish(false);return}}renderHeist();drawHud()}}

/* Shared update and input routing. */
function update(dt){
  if(game.id==='tycoon')updateOverflow(dt);
  if(game.id==='blaster')updateCarry(dt);
  if(game.id==='defence')updateSprint(dt);
  if(game.id==='dungeon')updateHeist(dt);
}
function act(a){
  if(!game){if(a.startsWith('start:'))start(a.slice(6));return}
  if(a==='pause'){pause();return}
  if(a==='restart'){start(game.id);return}
  if(a==='help'){message(({tycoon:'Toggle the place-value switches to match a packet. Select its lane and fire.',blaster:'For each column, choose the SUM and CARRY bits, then commit from right to left.',defence:'Select the correct lane and change your register to match the gate before time runs out.',dungeon:'Move around the vault. Toggle the bit plates until the register equals the lock target.'})[game.id]);return}
  if(a.startsWith('obit:')){toggleOverflowBit(+a.split(':')[1]);return}
  if(a.startsWith('lane:')){game.lane=clamp(+a.split(':')[1],0,4);renderOverflowLive();return}
  if(a.startsWith('olane:')){game.lane=clamp(game.lane+(+a.split(':')[1]),0,4);renderOverflowLive();return}
  if(a==='ofire'){fireOverflow();return}
  if(a.startsWith('csum:')){const i=+a.split(':')[1];game.sumBits[i]=game.sumBits[i]===null?0:1-game.sumBits[i];renderCarry();return}
  if(a.startsWith('ccarry:')){const i=+a.split(':')[1];game.carryBits[i]=game.carryBits[i]===null?0:1-game.carryBits[i];renderCarry();return}
  if(a==='ccommit'){commitCarry();return}
  if(a==='creset'){game.sumBits.fill(null);game.carryBits.fill(null);game.column=game.width-1;renderCarry();message('Working reset. Start from the rightmost column.');return}
  if(a.startsWith('slane:')){game.lane=clamp(+a.split(':')[1],0,2);renderSprintLive();return}
  if(a.startsWith('sbit:')){const i=+a.split(':')[1];game.register^=2**(game.width-1-i);renderSprintLive();return}
  if(a.startsWith('sshift:')){if(game.year<8)return;const old=game.register;if(a.endsWith('left'))game.register=(old*2)&game.max;else game.register=Math.floor(old/2);message(a.endsWith('left')&&old*2>game.max?'Left shift. The highest bit was lost.':'Register shifted.');renderSprintLive();return}
  
  if(a==='scross'){crossGate();return}
  if(a.startsWith('hmove:')){const p=a.split(':');moveHeist(+p[1],+p[2]);return}
  if(a.startsWith('hbit:')){const i=+a.split(':')[1];game.register^=2**(game.width-1-i);renderHeistLive();return}
  if(a==='hunlock'){unlockHeist();return}
  
}
function keydown(e){
  if(!game||game.over)return;
  const k=e.key.toLowerCase();
  if(k==='escape'||k==='p'){e.preventDefault();pause();return}
  if(game.paused)return;
  if(game.id==='tycoon'){
    if(k>='1'&&k<='8'){e.preventDefault();const i=+k-1;if(i<game.width)toggleOverflowBit(i)}
    if(k===' '){e.preventDefault();fireOverflow()}
    if(k==='arrowleft'||k==='a'){e.preventDefault();game.lane=clamp(game.lane-1,0,4);renderOverflowLive()}
    if(k==='arrowright'||k==='d'){e.preventDefault();game.lane=clamp(game.lane+1,0,4);renderOverflowLive()}
  }
  if(game.id==='blaster'){
    if(k==='arrowleft'||k==='a'){e.preventDefault();game.column=clamp(game.column-1,0,game.width-1);renderCarry()}
    if(k==='arrowright'||k==='d'){e.preventDefault();game.column=clamp(game.column+1,0,game.width-1);renderCarry()}
    if(k==='s'){e.preventDefault();act('csum:'+game.column)}
    if(k==='c'){e.preventDefault();act('ccarry:'+game.column)}
    if(k==='enter'||k===' '){e.preventDefault();commitCarry()}
  }
  if(game.id==='defence'){
    if(k==='arrowleft'||k==='a')game.lane=clamp(game.lane-1,0,2);
    if(k==='arrowright'||k==='d')game.lane=clamp(game.lane+1,0,2);
    if(k>='1'&&k<='8'){const i=+k-1;if(i<game.width)act('sbit:'+i)}
    if(game.year>=8){if(k==='q')act('sshift:left');if(k==='e')act('sshift:right')}
    if(k===' '){e.preventDefault();crossGate()}renderSprintLive();
  }
  if(game.id==='dungeon'){
    const d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];
    if(d){e.preventDefault();moveHeist(game.x+d[0],game.y+d[1])}
    if(k>='1'&&k<='8'){const i=+k-1;if(i<game.width)act('hbit:'+i)}
    if(k==='enter')unlockHeist();
  }
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-arcade]');if(el&&!el.disabled)act(el.dataset.arcade)});
document.addEventListener('keydown',keydown);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!game.paused)pause()});
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#game/'))stop()});
window.gamesPage=home;
window.gamePage=id=>{
  if(!GAMES[id]){home();return}
  home();
  const year=$('#arcadeYear'),topic=$('#arcadeTopic');
  start(id);
};
window.BYTE_ARCADE_TESTS={
  binary,makeChallenge,
  fromBinary:value=>/^[01]+$/.test(String(value))?parseInt(value,2):NaN,
  validateAddition:(a,b,width,expected)=>Number.isInteger(a)&&Number.isInteger(b)&&Number.isInteger(expected)&&a>=0&&b>=0&&a<2**width&&b<2**width&&a+b===expected,
  createChallenge:(year,topic,seed)=>makeChallenge(year,topic,rng(seed)),
  shiftLeft:(n,width)=>(n*2)&((2**width)-1),
  shiftRight:n=>Math.floor(n/2),
  yearConfig:YEARS
};
})();