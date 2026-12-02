/* BYTE Arcade: four distinct question-driven games. */
(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='byte.arcade.save.v4',OLD_KEY='byte.arcade.save.v3';
const topics={town:'binary',packet:'networks',circuit:'logic',dungeon:'algorithms'};
const games=[
{id:'town',name:'BYTE Borough',icon:'landmark',tag:'BINARY ADDITION TYCOON',desc:'Turn correct answers into cash, build a town and grow a thriving computing community.',goal:'Build a town with 8 buildings and reach Borough Level 5.'},
{id:'packet',name:'Packet Panic',icon:'radar',tag:'NETWORK DEFENCE',desc:'Inspect incoming packets, answer network questions and route threats into the correct security lane.',goal:'Clear increasingly difficult waves without losing your server shields.'},
{id:'circuit',name:'Circuit Forge',icon:'cpu',tag:'LOGIC PUZZLE',desc:'Earn logic components, then assemble the correct gates to complete increasingly complex circuits.',goal:'Complete circuit blueprints by choosing the right gate at each stage.'},
{id:'dungeon',name:'Dungeon of Logic',icon:'door-open',tag:'ALGORITHM ADVENTURE',desc:'Explore a shifting dungeon, unlock routes with computing knowledge and collect keys and treasure.',goal:'Find the three keys and reach the exit on each floor.'}
];
const fresh=()=>({
town:{coins:120,level:1,xp:0,buildings:[],totalBuilt:0,correct:0,streak:0,qIndex:0,challenge:null,notice:'Answer a binary question to work, build or upgrade.'},
packet:{credits:90,shields:5,wave:1,score:0,kills:0,combo:0,qIndex:0,challenge:null,packet:null,notice:'Scan the incoming traffic to reveal a packet.'},
circuit:{energy:5,stage:0,completed:0,chips:0,errors:0,qIndex:0,challenge:null,blueprint:[],notice:'Earn a component, then choose the gate that matches the blueprint.'},
dungeon:{health:5,gold:0,floor:1,steps:0,keys:0,keysFound:0,x:2,y:2,qIndex:0,challenge:null,door:null,notice:'Choose a door. Every route is locked behind a computing challenge.'}
});
let db={};try{db=JSON.parse(localStorage.getItem(KEY))||{}}catch{db={}}
let active='',year=10,tick=null;
function state(id){if(!db[id])db[id]=fresh()[id];const s=db[id];const d=fresh()[id];for(const k in d)if(!(k in s))s[k]=d[k];return s}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
function money(n){return '£'+Math.floor(n).toLocaleString('en-GB')}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function levelText(s){return Math.max(1,1+Math.floor((s.xp||0)/100))}
function shell(title,desc,html){
 const v=$('#view');if(!v)return;
 v.innerHTML='<section class="page byte-arcade byte-arcade-v4"><p class="eyebrow">BYTE ARCADE</p><h1 class="page-title">'+title+'</h1><p class="lead">'+desc+'</p>'+html+'</section>';
 if(window.lucide&&typeof window.lucide.createIcons==='function')window.lucide.createIcons({root:document});
}
function home(){
 active='';clearInterval(tick);tick=null;
 shell('Practice games','Four different games. Every meaningful move starts with a real BYTE computing question.','<div class="arcade-v4-grid">'+games.map(g=>'<article class="panel arcade-v4-card"><div class="arcade-v4-icon"><i data-lucide="'+g.icon+'" aria-hidden="true"></i></div><p class="eyebrow">'+g.tag+'</p><h2>'+g.name+'</h2><p>'+g.desc+'</p><p class="arcade-v4-goal"><strong>Goal</strong><br>'+g.goal+'</p><button class="button primary" data-start="'+g.id+'">Play '+g.name+' <span aria-hidden="true">→</span></button></article>').join('')+'</div><p class="muted arcade-v4-save">Progress saves automatically on this device. Your existing BYTE practice results are untouched.</p>');
}
function toolbar(s){
 return '<div class="arcade-v4-toolbar"><button class="button" data-home>← All games</button><label>Question level<select id="arcadeYear">'+[7,8,9,10,11].map(y=>'<option value="'+y+'" '+(y===year?'selected':'')+'>Year '+y+'</option>').join('')+'</select></label><span class="arcade-v4-save-label">SAVED LOCALLY</span></div>';
}
function hud(items){return '<div class="arcade-v4-hud">'+items.map(([v,l])=>'<div class="panel"><strong>'+esc(v)+'</strong><small>'+l+'</small></div>').join('')+'</div>'}
function question(id,kind){
 const s=state(id),bank=typeof window.BYTE_BUILD_BANK==='function'?window.BYTE_BUILD_BANK(topics[id]).filter(q=>q.year===year):[];
 if(!bank.length){s.notice='The question bank could not be loaded. Reload BYTE and try again.';return}
 const q=bank[(s.qIndex||0)%bank.length];s.qIndex=(s.qIndex||0)+1;s.challenge={kind,q};
 save();render();
}
function challengePanel(s,id){
 if(!s.challenge)return '';
 const q=s.challenge.q;
 return '<section class="panel arcade-v4-question"><div class="arcade-v4-question-head"><div><p class="eyebrow">COMPUTING CHECKPOINT · YEAR '+year+'</p><h2>'+esc(q.topic||'Computing')+'</h2></div><span class="arcade-v4-chip">QUESTION</span></div><p class="arcade-v4-prompt">'+esc(q.prompt).replace(/\n/g,'<br>')+'</p><form data-answer-form><label for="arcadeV4Answer">Your answer</label><input id="arcadeV4Answer" name="answer" autocomplete="off" spellcheck="false" placeholder="Type your answer…" required><div class="button-row"><button class="button primary" type="submit">Submit answer</button><button class="button" type="button" data-cancel>Cancel</button></div></form><p class="arcade-v4-feedback" id="arcadeV4Feedback" aria-live="polite">Correct answers move your game forward. Incorrect answers do not consume a question.</p></section>';
}
function norm(v){return String(v??'').trim().toLowerCase().normalize('NFKC').replace(/[\s,._]/g,'').replace(/[.!?;:]$/,'')}
function completeQuestion(){
 const s=state(active),ch=s.challenge;if(!ch)return;
 const input=$('#arcadeV4Answer'),feedback=$('#arcadeV4Feedback');if(!input)return;
 if(norm(input.value)!==norm(ch.q.answer)){
  if(feedback)feedback.textContent='Not quite. '+(ch.q.explanation||'Try another approach, then submit again.');
  input.select();return;
 }
 const kind=ch.kind;s.challenge=null;s.correct=(s.correct||0)+1;s.streak=(s.streak||0)+1;s.xp=(s.xp||0)+10;
 const reward=12+year*3+Math.min(20,(s.streak||1)*2);
 if(active==='town')townReward(s,kind,reward);
 if(active==='packet')packetReward(s,kind,reward);
 if(active==='circuit')circuitReward(s,kind,reward);
 if(active==='dungeon')dungeonReward(s,kind,reward);
 save();render();
}
function townReward(s,kind,reward){
 if(kind==='work'){const earned=35+year*7+Math.floor(s.buildings.length*4);s.coins+=earned;s.notice='Shift complete! You earned '+money(earned)+'.'}
 if(kind.startsWith('build:')){
  const index=+kind.split(':')[1],b=buildings[index],cost=b.cost+Math.floor(s.totalBuilt*12);
  if(s.coins<cost){s.notice='You passed the challenge, but need '+money(cost)+' to build '+b.name+'. Try a work shift.';return}
  s.coins-=cost;s.buildings.push({type:index,level:1});s.totalBuilt++;s.level=Math.max(s.level,1+Math.floor(s.totalBuilt/2));s.notice=b.name+' built! Your borough is growing.';
 }
 if(kind.startsWith('upgrade:')){
  const index=+kind.split(':')[1],b=s.buildings[index];if(!b)return;
  const cost=buildings[b.type].cost*b.level;
  if(s.coins<cost){s.notice='Correct answer! You need '+money(cost)+' to upgrade this building.';return}
  s.coins-=cost;b.level++;s.notice=buildings[b.type].name+' upgraded to level '+b.level+'.';
 }
}
const buildings=[
 {name:'Starter Home',icon:'🏠',cost:55,desc:'A small home that brings in steady income.'},
 {name:'Computer Lab',icon:'🖥️',cost:110,desc:'A place to build and test new ideas.'},
 {name:'School',icon:'🏫',cost:180,desc:'Educates the next generation of coders.'},
 {name:'Data Centre',icon:'🗄️',cost:280,desc:'Powers the borough and boosts its income.'},
 {name:'Innovation Hub',icon:'🔬',cost:420,desc:'Turns research into new opportunities.'},
 {name:'Sports Centre',icon:'🏟️',cost:560,desc:'Keeps the community thriving.'}
];
function townView(){
 const s=state('town'),plots=Array.from({length:12},(_,i)=>{const b=s.buildings[i];return '<button class="town-v4-plot '+(b?'occupied':'')+'" data-plot="'+i+'" '+(b?'':'disabled')+'>'+(b?'<span>'+buildings[b.type].icon+'</span><b>'+buildings[b.type].name+'</b><small>Level '+b.level+'</small>':'<span class="town-v4-empty">＋</span><small>Empty plot</small>')+'</button>'}).join('');
 const shop=buildings.map((b,i)=>'<button class="town-v4-buy" data-build="'+i+'"><span class="town-v4-building-icon">'+b.icon+'</span><span><b>'+b.name+'</b><small>'+b.desc+'</small></span><strong>'+money(b.cost+Math.floor(s.totalBuilt*12))+'</strong></button>').join('');
 const income=s.buildings.reduce((n,b)=>n+b.level*(8+b.type*2),0);
 return '<div class="arcade-v4-town-layout"><section class="panel arcade-v4-panel"><div class="arcade-v4-section-head"><div><p class="eyebrow">YOUR BOROUGH</p><h2>Town centre</h2></div><span class="arcade-v4-chip">'+s.buildings.length+'/12 PLOTS</span></div><div class="town-v4-board">'+plots+'</div><div class="arcade-v4-progress"><span style="width:'+Math.min(100,s.buildings.length/8*100)+'%"></span></div><p class="muted">Build 8 properties to complete the borough expansion goal.</p><div class="button-row"><button class="button primary" data-town-work>Work a shift · answer a question</button></div></section><aside class="panel arcade-v4-panel arcade-v4-shop"><h2>Building permits</h2>'+shop+'</aside></div><section class="panel arcade-v4-panel"><div class="arcade-v4-section-head"><h2>Town management</h2><span class="muted">Income: '+money(income)+'/tick</span></div><p class="muted">Select an existing building to upgrade it. Every upgrade increases passive income.</p><p class="arcade-v4-feedback" id="gameNotice" aria-live="polite">'+esc(s.notice)+'</p></section>';
}
function packetReward(s,kind,reward){
 if(kind!=='scan')return;
 s.credits+=reward;s.packet={lane:Math.floor(Math.random()*3),type:pick(['DNS request','HTTPS packet','Unknown payload','SMTP message']),risk:pick(['SAFE','SUSPICIOUS','MALICIOUS']),id:1000+Math.floor(Math.random()*9000)};
 s.notice='Packet decoded. Route it into the matching lane before the next wave.';
}
function packetView(){
 const s=state('packet'),p=s.packet;
 return '<div class="packet-v4-layout"><section class="panel arcade-v4-panel"><div class="arcade-v4-section-head"><div><p class="eyebrow">LIVE NETWORK TRAFFIC</p><h2>Inspection console</h2></div><span class="arcade-v4-chip">WAVE '+s.wave+'</span></div><div class="packet-v4-screen">'+(p?'<p class="eyebrow">INCOMING PACKET #'+p.id+'</p><div class="packet-v4-symbol">▰</div><h3>'+p.type+'</h3><p>Threat classification: <strong>'+p.risk+'</strong></p><p class="muted">Choose the lane that matches this packet classification.</p>':'<div class="packet-v4-idle"><i data-lucide="activity"></i><h3>Network is clear</h3><p>Answer a networking question to inspect the next packet.</p></div>')+'</div><div class="packet-v4-lanes"><button data-lane="SAFE" '+(!p?'disabled':'')+'><span>✓</span><b>SAFE</b><small>Allow through</small></button><button data-lane="SUSPICIOUS" '+(!p?'disabled':'')+'><span>!</span><b>SUSPICIOUS</b><small>Quarantine</small></button><button data-lane="MALICIOUS" '+(!p?'disabled':'')+'><span>×</span><b>MALICIOUS</b><small>Block packet</small></button></div><div class="button-row"><button class="button primary" data-packet-scan '+(p?'disabled':'')+'>Inspect next packet · answer a question</button><button class="button" data-packet-upgrade>Reinforce firewall · '+money(80+s.wave*30)+'</button></div><p class="arcade-v4-feedback" id="gameNotice" aria-live="polite">'+esc(s.notice)+'</p></section><aside class="panel arcade-v4-panel"><h2>Firewall status</h2><div class="packet-v4-shields">'+Array.from({length:5},(_,i)=>'<span class="'+(i<s.shields?'active':'')+'">◆</span>').join('')+'</div><p class="muted">Shields absorb incorrect classifications. Clear 5 packets to advance the wave.</p><div class="arcade-v4-progress"><span style="width:'+Math.min(100,(s.kills%5)/5*100)+'%"></span></div><p><strong>'+s.kills%5+'/5</strong> packets handled this wave</p><p class="muted">Each correct question earns credits. Correct routing builds your combo.</p></aside></div>';
}
function packetRoute(s,lane){
 const p=s.packet;if(!p)return;
 if(lane===p.risk){s.score+=100*s.combo+100;s.combo++;s.kills++;s.credits+=35+s.wave*5;s.notice='Correct route! '+p.risk+' packet handled. Combo ×'+s.combo+'.';}
 else{s.shields--;s.combo=0;s.notice='Wrong lane. The '+p.risk.toLowerCase()+' packet was routed incorrectly. Shield lost.'}
 s.packet=null;if(s.kills>0&&s.kills%5===0){s.wave++;s.notice+=' Wave '+s.wave+' incoming.'}
 if(s.shields<=0){s.shields=5;s.wave=1;s.kills=0;s.credits=Math.floor(s.credits*.7);s.notice='Firewall breached. You lost 30% of credits, but the server is back online.'}
}
function circuitReward(s,kind,reward){if(kind==='chip'){s.chips++;s.energy=Math.min(8,s.energy+1);s.notice='Logic component unlocked. Choose the gate required by the blueprint.'}}
const gates=[
 {id:'AND',label:'AND',symbol:'&',desc:'1 only when both inputs are 1.'},
 {id:'OR',label:'OR',symbol:'≥1',desc:'1 when at least one input is 1.'},
 {id:'XOR',label:'XOR',symbol:'=1',desc:'1 when the inputs are different.'},
 {id:'NOT',label:'NOT',symbol:'¬',desc:'Flips a single input.'}
];
function newBlueprint(){return Array.from({length:3},()=>pick(['AND','OR','XOR']))}
function circuitView(){
 const s=state('circuit');if(!s.blueprint.length)s.blueprint=newBlueprint();
 return '<div class="circuit-v4-layout"><section class="panel arcade-v4-panel"><div class="arcade-v4-section-head"><div><p class="eyebrow">ACTIVE BLUEPRINT</p><h2>Three-stage logic circuit</h2></div><span class="arcade-v4-chip">STAGE '+(s.stage+1)+'/3</span></div><div class="circuit-v4-board">'+s.blueprint.map((g,i)=>'<div class="circuit-v4-slot '+(i<s.stage?'complete':'')+'"><small>GATE '+(i+1)+'</small><strong>'+(i<s.stage?g:'?')+'</strong><span>'+(i<s.stage?'✓ CONNECTED':'Awaiting component')+'</span></div>').join('<div class="circuit-v4-wire">━━━━</div>')+'</div><div class="circuit-v4-gates">'+gates.map(g=>'<button data-gate="'+g.id+'" '+(!s.chips||s.stage>=3?'disabled':'')+'><strong>'+g.symbol+'</strong><b>'+g.label+'</b><small>'+g.desc+'</small></button>').join('')+'</div><div class="button-row"><button class="button primary" data-circuit-chip '+(s.chips?'disabled':'')+'>Earn a logic component · answer a question</button><button class="button" data-circuit-reset>Reset blueprint</button></div><p class="arcade-v4-feedback" id="gameNotice" aria-live="polite">'+esc(s.notice)+'</p></section><aside class="panel arcade-v4-panel"><h2>Workshop</h2><div class="circuit-v4-energy">'+Array.from({length:8},(_,i)=>'<span class="'+(i<s.energy?'active':'')+'">◆</span>').join('')+'</div><p class="muted">Energy: '+s.energy+'/8. Incorrect gate choices use one energy.</p><p><strong>'+s.completed+'</strong> circuits completed</p><p><strong>'+s.errors+'</strong> incorrect connections</p><p class="muted">Study each gate's truth behaviour, then connect the blueprint in order.</p></aside></div>';
}
function circuitChoose(s,gate){
 if(!s.chips||s.stage>=3)return;
 if(s.blueprint[s.stage]===gate){s.stage++;s.chips--;s.notice=gate+' gate connected correctly.';if(s.stage===3){s.completed++;s.stage=0;s.blueprint=newBlueprint();s.energy=Math.min(8,s.energy+2);s.notice='Circuit complete! New blueprint loaded.'}}
 else{s.energy--;s.errors++;s.notice='That gate does not match this stage. Review the gate behaviour and try again.';if(s.energy<=0){s.energy=5;s.stage=0;s.chips=0;s.notice='Workshop overheated. Circuit reset and energy restored.'}}
}
function dungeonReward(s,kind,reward){if(kind.startsWith('door:')){s.door=kind.split(':')[1];s.notice='Door unlocked. Choose your route.'}}
function dungeonView(){
 const s=state('dungeon'),dirs=[['north','↑','North'],['west','←','West'],['east','→','East'],['south','↓','South']];
 const map=Array.from({length:5},(_,y)=>Array.from({length:5},(_,x)=>{const here=x===s.x&&y===s.y,seen=(s.visited||[]).some(p=>p===x+','+y);return '<span class="dungeon-v4-cell '+(here?'here':seen?'seen':'')+'">'+(here?'🧙':seen?'·':'?')+'</span>'}).join('')).join('');
 const doors=dirs.map(([id,icon,label])=>'<button data-dungeon-door="'+id+'"><strong>'+icon+'</strong><span>'+label+'</span></button>').join('');
 return '<div class="dungeon-v4-layout"><section class="panel arcade-v4-panel"><div class="arcade-v4-section-head"><div><p class="eyebrow">FLOOR '+s.floor+'</p><h2>The forgotten archive</h2></div><span class="arcade-v4-chip">'+s.keys+'/3 KEYS</span></div><div class="dungeon-v4-map">'+map+'</div><div class="dungeon-v4-room"><span>'+(s.door?'🚪':'🗝️')+'</span><div><b>'+(s.door?'Door unlocked':'Choose your next room')+'</b><small>'+(s.door?'Your route is open. Pick a direction to travel.':'Answer an algorithm question to unlock a route.')+'</small></div></div><div class="dungeon-v4-doors">'+doors+'</div><p class="arcade-v4-feedback" id="gameNotice" aria-live="polite">'+esc(s.notice)+'</p></section><aside class="panel arcade-v4-panel"><h2>Adventurer</h2><div class="dungeon-v4-health">'+Array.from({length:5},(_,i)=>'<span class="'+(i<s.health?'active':'')+'">♥</span>').join('')+'</div><p><strong>'+money(s.gold)+'</strong> treasure</p><p><strong>'+s.keysFound+'</strong> keys collected</p><p><strong>'+s.steps+'</strong> rooms explored</p><p class="muted">Find 3 keys to reveal the floor exit. Every third room contains a guardian.</p><div class="button-row"><button class="button primary" data-dungeon-unlock '+(s.door?'disabled':'')+'>Unlock a door · answer a question</button></div></aside></div>';
}
function dungeonTravel(s,dir){
 const delta={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]}[dir];if(!delta)return;
 const nx=Math.max(0,Math.min(4,s.x+delta[0])),ny=Math.max(0,Math.min(4,s.y+delta[1]));
 if(nx===s.x&&ny===s.y){s.notice='A sealed wall blocks that direction. Choose another door.';s.door=null;return}
 s.x=nx;s.y=ny;s.steps++;s.visited=s.visited||[];s.visited.push(nx+','+ny);
 if(s.steps%3===0){s.health--;s.notice='A guardian ambush! You lost one heart, but found a cache of '+money(35+s.floor*12)+'.';s.gold+=35+s.floor*12}
 else if(Math.random()<.45){s.gold+=20+s.floor*8;s.notice='You found a treasure chest! +'+money(20+s.floor*8)}
 else{s.notice='You explored a quiet room. The archive grows darker.'}
 if(s.steps%5===0&&s.keys<3){s.keys++;s.keysFound++;s.gold+=50;s.notice='A hidden key found! '+s.keys+'/3 keys collected.'}
 s.door=null;
 if(s.health<=0){s.health=5;s.gold=Math.floor(s.gold*.65);s.steps=0;s.x=2;s.y=2;s.keys=0;s.notice='The guardian defeated you. You return to the entrance with 35% of your treasure lost.'}
 if(s.keys>=3){s.floor++;s.keys=0;s.steps=0;s.x=2;s.y=2;s.visited=[];s.health=Math.min(5,s.health+1);s.gold+=150;s.notice='Floor cleared! You found the exit and earned a 150 gold bonus.'}
}
function render(){
 if(!active){home();return}
 const g=games.find(x=>x.id===active),s=state(active);
 let stats='',body='';
 if(active==='town'){stats=hud([[money(s.coins),'Town funds'],[s.buildings.length+'/12','Buildings'],[money(s.buildings.reduce((n,b)=>n+b.level*(8+b.type*2),0))+'/tick','Income'],['Level '+s.level,'Borough level']]);body=townView()}
 if(active==='packet'){stats=hud([[money(s.credits),'Firewall credits'],[s.shields+'/5','Shields'],['Wave '+s.wave,'Current wave'],[s.score,'Score']]);body=packetView()}
 if(active==='circuit'){stats=hud([[s.energy+'/8','Energy'],[s.chips,'Components'],[s.completed,'Circuits'],['Stage '+(s.stage+1), 'Blueprint']]);body=circuitView()}
 if(active==='dungeon'){stats=hud([[s.health+'/5','Health'],[money(s.gold),'Treasure'],['Floor '+s.floor,'Depth'],[s.keys+'/3','Keys']]);body=dungeonView()}
 shell(g.name,g.desc,toolbar(s)+stats+challengePanel(s,active)+body);
}
function start(id){active=id;year=10;const s=state(id);s.challenge=null;render();clearInterval(tick);if(id==='town'){tick=setInterval(()=>{if(active!=='town')return;const p=state('town'),income=p.buildings.reduce((n,b)=>n+b.level*(8+b.type*2),0);if(income){p.coins+=income;save();const el=$$('.arcade-v4-hud strong')[0];if(el)el.textContent=money(p.coins)}} ,3000)}}
function renderNotice(s){const el=$('#gameNotice');if(el)el.textContent=s.notice}
function boot(){home()}
document.addEventListener('change',e=>{if(e.target?.id==='arcadeYear'){year=Math.max(7,Math.min(11,+e.target.value||10));const s=state(active);s.challenge=null;render()}});
document.addEventListener('submit',e=>{if(!e.target.matches('[data-answer-form]'))return;e.preventDefault();completeQuestion()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-home')){home();return}
 if(b.dataset.start){start(b.dataset.start);return}
 if(b.hasAttribute('data-cancel')){const s=state(active);s.challenge=null;save();render();return}
 if(!active)return;
 const s=state(active);
 if(b.hasAttribute('data-town-work')){question('town','work');return}
 if(b.dataset.build!==undefined){const i=+b.dataset.build;if(s.buildings.length>=12){s.notice='All 12 plots are occupied. Upgrade your existing buildings.';renderNotice(s);return}question('town','build:'+i);return}
 if(b.dataset.plot!==undefined){const i=+b.dataset.plot,building=s.buildings[i];if(building)question('town','upgrade:'+i);return}
 if(b.hasAttribute('data-packet-scan')){question('packet','scan');return}
 if(b.dataset.lane){packetRoute(s,b.dataset.lane);save();render();return}
 if(b.hasAttribute('data-packet-upgrade')){const cost=80+s.wave*30;if(s.credits<cost){s.notice='Not enough credits for the firewall reinforcement.'}else{s.credits-=cost;s.shields=Math.min(5,s.shields+1);s.notice='Firewall reinforced. One shield restored.'}save();render();return}
 if(b.hasAttribute('data-circuit-chip')){question('circuit','chip');return}
 if(b.dataset.gate){circuitChoose(s,b.dataset.gate);save();render();return}
 if(b.hasAttribute('data-circuit-reset')){s.stage=0;s.chips=0;s.blueprint=newBlueprint();s.notice='New blueprint generated.';save();render();return}
 if(b.hasAttribute('data-dungeon-unlock')){question('dungeon','door');return}
 if(b.dataset.dungeonDoor){if(!s.door){s.notice='Answer a question to unlock a route first.';renderNotice(s);return}dungeonTravel(s,b.dataset.dungeonDoor);save();render();return}
});
window.BYTE_ARCADE_HOME=boot;window.gamesPage=boot;window.gamePage=boot;
})();
