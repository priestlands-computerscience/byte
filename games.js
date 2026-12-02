/* BYTE Arcade: four playable games built around binary skills. */
(function(){
 const subjects=()=>window.BYTE_SUBJECTS||[];
 const modes={
  tycoon:{title:'Binary Bit Tycoon',tag:'BUILD YOUR DATA EMPIRE',desc:'Mine bits, buy automated servers and grow a binary-powered tech company.',mark:'₿'},
  runner:{title:'Bit Runner',tag:'DODGE · COLLECT · CONVERT',desc:'Dash through the data stream, dodge corrupted files and collect binary data.',mark:'RUN'},
  tower:{title:'Binary Tower Defence',tag:'DEFEND THE PROCESSOR',desc:'Build defence towers, stop bug waves and solve binary locks to upgrade your grid.',mark:'DEF'},
  space:{title:'Space Bits',tag:'DEFEND THE NETWORK',desc:'Pilot your ship, blast incoming malware and collect binary power-ups.',mark:'✦'}
 };
 let game=null, loop=null;
 const $=s=>document.querySelector(s);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
 const shuffle=a=>a.slice().sort(()=>Math.random()-.5);
 const btn=(label,action,cls='button')=>'<button type="button" class="'+cls+'" data-arcade="'+action+'">'+label+'</button>';
 function stop(){if(loop){clearInterval(loop);loop=null}game=null}
 function shell(title,desc,body){wrap('BYTE ARCADE',title,desc,'<div class="byte-arcade">'+body+'</div>')}
 function home(){
  stop();
  shell('Choose your game','Four proper games. Binary is the core skill in every one. Choose a year group and jump in.',
   '<section class="arcade-config panel"><div><label for="arcadeYear">Year group</label><select id="arcadeYear" class="arcade-select">'+[7,8,9,10,11].map(y=>'<option value="'+y+'" '+(y===10?'selected':'')+'>Year '+y+'</option>').join('')+'</select></div><div><label for="arcadeTopic">Binary topic</label><select id="arcadeTopic" class="arcade-select"><option value="binary" selected>Binary basics &amp; addition</option><option value="shifts">Binary shifts</option></select></div></section><div class="arcade-grid">'+Object.entries(modes).map(([id,m])=>'<article class="panel arcade-card"><div class="arcade-game-mark mark-'+id+'">'+m.mark+'</div><p class="eyebrow">'+m.tag+'</p><h2>'+m.title+'</h2><p>'+m.desc+'</p><p class="muted">Year 7–11 · Binary questions</p>'+btn('Play game →','start:'+id,'button primary')+'</article>').join('')+'</div><p class="muted arcade-footnote">Binary is selected by default. Your chosen year controls the difficulty and questions.</p>');
 }
 function bankQuestion(){
  const topic=game.topic||'binary',pool=window.BYTE_BUILD_BANK(topic).filter(q=>q.year===game.year);
  return pool[rnd(0,Math.max(0,pool.length-1))]||window.BYTE_BUILD_BANK('binary').filter(q=>q.year===game.year)[0];
 }
 function questionOverlay(){
  const q=bankQuestion();if(!q)return;
  game.question=q;game.paused=true;
  const pool=window.BYTE_BUILD_BANK(q.subject).filter(x=>x.year===q.year&&x.id!==q.id).map(x=>x.answer).filter(x=>x!==q.answer);
  const choices=shuffle([...new Set([q.answer,...shuffle(pool).slice(0,3)])]).slice(0,4);
  game.choices=choices;
  $('#arcadeQuestion').innerHTML='<div class="arcade-question-shade"><section class="arcade-question-modal panel"><p class="eyebrow">BINARY CHECKPOINT · YEAR '+game.year+'</p><h2>'+esc(q.prompt)+'</h2><div class="arcade-choices">'+choices.map((v,i)=>btn('<b>'+String.fromCharCode(65+i)+'</b>'+esc(v),'check:'+i,'arcade-answer')).join('')+'</div><p class="muted" id="arcadeQFeedback">Get it right to earn a bonus and return to the game.</p></section></div>';
 }
 function challengeAnswer(i){
  if(!game?.paused)return;
  const q=game.question,chosen=game.choices[i];
  if(chosen===q.answer){
   game.paused=false;game.question=null;game.bonus=(game.bonus||0)+1;
   if(game.mode==='tycoon'){game.cash+=100+game.year*10;game.bits+=50}
   if(game.mode==='runner'){game.score+=150;game.shield=1}
   if(game.mode==='tower'){game.coins+=90;game.upgrades++}
   if(game.mode==='space'){game.score+=200;game.lives=Math.min(5,game.lives+1)}
   $('#arcadeQuestion').innerHTML='';
   draw();
  }else{
   $('#arcadeQFeedback').textContent='Not quite. Try another option. The answer stays hidden.';
   const el=$('#arcadeQuestion .arcade-answer:nth-child('+(i+1)+')');if(el)el.disabled=true;
  }
 }
 function start(mode){
  stop();game={mode,year:Number($('#arcadeYear')?.value||10),topic:$('#arcadeTopic')?.value||'binary',score:0,bonus:0,paused:false,over:false,question:null};
  if(mode==='tycoon')Object.assign(game,{cash:0,bits:0,miners:0,servers:0,rate:0,clicks:0});
  if(mode==='runner')Object.assign(game,{lane:1,obstacles:[],items:[],ticks:0,lives:3,shield:0,speed:4});
  if(mode==='tower')Object.assign(game,{coins:220,hp:10,towers:[],enemies:[],wave:1,ticks:0,upgrades:0,selected:false});
  if(mode==='space')Object.assign(game,{x:360,y:280,shots:[],enemies:[],ticks:0,lives:3,keys:{},fire:0});
  render();
  loop=setInterval(tick,50);
 }
 function hud(){
  const g=game;let a=[];
  if(g.mode==='tycoon')a=[['Credits',Math.floor(g.cash)],['Bits mined',Math.floor(g.bits)],['Miners',g.miners],['Per second',g.rate.toFixed(1)]];
  if(g.mode==='runner')a=[['Score',g.score],['Lives',g.lives],['Data',g.bonus],['Speed',g.speed.toFixed(1)]];
  if(g.mode==='tower')a=[['Processor HP',g.hp],['Credits',g.coins],['Wave',g.wave],['Upgrades',g.upgrades]];
  if(g.mode==='space')a=[['Score',g.score],['Lives',g.lives],['Wave',1+Math.floor(g.ticks/500)],['Binary boosts',g.bonus]];
  return '<div class="arcade-hud">'+a.map(x=>'<div><strong>'+esc(x[1])+'</strong><span>'+x[0]+'</span></div>').join('')+'</div>';
 }
 function render(){
  const g=game,m=modes[g.mode];
  let body='<div class="arcade-topline"><a class="button" href="#games">← All games</a><span>YEAR '+g.year+' · '+(g.topic==='shifts'?'BINARY SHIFTS':'BINARY BASICS')+'</span></div>'+hud()+'<div class="arcade-stage" id="arcadeStage">';
  if(g.mode==='tycoon')body+=tycoon();
  else if(g.mode==='runner')body+=runner();
  else if(g.mode==='tower')body+=tower();
  else body+=space();
  body+='</div><div id="arcadeQuestion"></div><div class="arcade-controls">'+controls()+'</div><p class="muted arcade-help">'+help()+'</p>';
  shell(m.title,m.desc,body);
  draw();
 }
 function tycoon(){
  return '<div class="tycoon-layout"><section class="panel tycoon-main"><div class="tycoon-server">▦</div><p class="eyebrow">YOUR FIRST DATA CENTRE</p><h2>Binary mining rig</h2><p>Click the rig to mine bits. Spend credits to automate production.</p>'+btn('⛏ Mine 10 bits','mine','button primary arcade-wide')+'<div class="tycoon-stats"><span>Manual clicks: <b id="tycoonClicks">0</b></span><span>Production: <b id="tycoonRate">0</b> bits/sec</span></div></section><section class="panel tycoon-shop"><p class="eyebrow">UPGRADE SHOP</p><h3>Hire a bit miner</h3><p>Automatically mines 1 bit every second.</p>'+btn('Buy miner · 50 credits','buy:miner','button arcade-wide')+'<h3>Build a server rack</h3><p>Boosts each miner by 2 bits per second.</p>'+btn('Buy server · 180 credits','buy:server','button arcade-wide')+'<h3>Binary contract</h3><p>Solve a binary problem for a big cash bonus.</p>'+btn('Take contract →','challenge','button primary arcade-wide')+'</section></div>';
 }
 function runner(){return '<div class="runner-wrap"><div class="runner-track" id="runnerTrack"><div class="runner-lanes"></div><div class="runner-player" id="runnerPlayer">▣</div><div id="runnerObjects"></div></div><div class="runner-instructions">Move between lanes. Avoid red corrupted files and collect green data blocks.</div></div>'}
 function tower(){
  return '<div class="tower-wrap"><div class="tower-board" id="towerBoard">'+Array.from({length:15},(_,i)=>'<button type="button" class="tower-cell" data-arcade="cell:'+i+'" aria-label="Build tower at grid cell '+(i+1)+'"></button>').join('')+'</div><aside class="panel tower-shop"><h3>Defence kit</h3><p>Place a tower for 70 credits. Towers automatically attack bugs in their row.</p>'+btn('Place basic tower · 70','tower:basic','button primary arcade-wide')+btn('Upgrade towers · 90','tower:upgrade','button arcade-wide')+btn('Binary firewall · 120','tower:firewall','button arcade-wide')+btn('Start next wave','wave','button arcade-wide')+'<p class="muted">Select a defence, then click a grid tile. Bugs travel from right to left.</p></aside></div><div class="tower-enemies" id="towerEnemies"></div>';
 }
 function space(){return '<div class="space-wrap"><canvas id="spaceCanvas" width="720" height="340" aria-label="Space Bits game field"></canvas><div class="space-hint">Move with A/D or ←/→. Hold SPACE to fire.</div></div>'}
 function controls(){
  if(game.mode==='runner')return btn('← Left','lane:-1')+btn('Jump / shield','jump')+btn('Right →','lane:1')+btn('Binary checkpoint','challenge','button primary');
  if(game.mode==='space')return btn('←','move:-1')+btn('FIRE','fire','button primary')+btn('→','move:1')+btn('Binary checkpoint','challenge');
  if(game.mode==='tower')return btn('Binary checkpoint','challenge','button primary')+btn('Pause / resume','pause');
  return btn('Binary challenge','challenge','button primary')+btn('Save progress','save');
 }
 function help(){
  return ({tycoon:'Build your company. More miners means faster production. Complete binary contracts for cash.',runner:'Three lanes, rising speed and a shield. Survive as long as you can.',tower:'Place towers in the grid, then launch waves. Towers fire automatically at enemies in the same row.',space:'Shoot the incoming malware. Avoid collisions and clear waves to score.'})[game.mode];
 }
 function draw(){
  if(!game)return;const g=game;
  const meter=$('.arcade-hud');if(meter)meter.innerHTML=hud().replace(/^<div class="arcade-hud">|<\/div>$/g,'');
  if(g.mode==='tycoon'){
   const e=$('#tycoonClicks');if(e)e.textContent=g.clicks;
   const r=$('#tycoonRate');if(r)r.textContent=g.rate.toFixed(1);
   const h=$('.arcade-hud');if(h)h.innerHTML=hud().replace(/^<div class="arcade-hud">|<\/div>$/g,'');
  }
  if(g.mode==='runner'){
   const p=$('#runnerPlayer');if(p)p.style.left=(16+g.lane*33.5)+'%';
   const layer=$('#runnerObjects');if(layer)layer.innerHTML=[...g.obstacles.map(o=>'<span class="runner-object danger" style="left:'+(16+o.lane*33.5)+'%;top:'+o.y+'px">✕</span>'),...g.items.map(o=>'<span class="runner-object reward" style="left:'+(16+o.lane*33.5)+'%;top:'+o.y+'px">01</span>')].join('');
  }
  if(g.mode==='tower'){
   const board=$('#towerBoard');if(board){[...board.children].forEach((c,i)=>{const t=g.towers.find(x=>x.cell===i);c.textContent=t?(t.type==='firewall'?'▥':t.level>1?'▣':'▪'):'';c.classList.toggle('has-tower',!!t);c.classList.toggle('is-selected',g.selected===i)});}
   const enemies=$('#towerEnemies');if(enemies)enemies.innerHTML=g.enemies.map(e=>'<span class="tower-bug" style="left:'+(e.x/5*100)+'%;top:'+(e.row*48+8)+'px">✹</span>').join('');
  }
  if(g.mode==='space')drawSpace();
 }
 function tick(){
  const g=game;if(!g||g.paused||g.over)return;
  g.ticks++;
  if(g.mode==='tycoon'){g.bits+=g.rate*.05;g.cash+=g.rate*.05*.15;draw();return}
  if(g.mode==='runner'){
   if(g.ticks%22===0){g.obstacles.push({lane:rnd(0,2),y:-30});if(Math.random()<.65)g.items.push({lane:rnd(0,2),y:-30})}
   g.obstacles.forEach(o=>o.y+=g.speed);g.items.forEach(o=>o.y+=g.speed);
   for(const o of g.obstacles.filter(o=>o.y>230&&o.y<280&&o.lane===g.lane)){
    if(g.shield){g.shield=0;o.y=400}else{g.lives--;o.y=400}
   }
   for(const o of g.items.filter(o=>o.y>230&&o.y<280&&o.lane===g.lane)){g.score+=25;o.y=400}
   g.obstacles=g.obstacles.filter(o=>o.y<360);g.items=g.items.filter(o=>o.y<360);
   g.score+=1;g.speed=Math.min(10,4+g.ticks/500);
   if(g.ticks%260===0)questionOverlay();
   if(g.lives<=0)endGame();draw();return;
  }
  if(g.mode==='tower'){
   if(g.ticks%24===0)g.enemies.push({row:rnd(0,2),x:5,hp:1});
   g.enemies.forEach(e=>{e.x-=.025;const tower=g.towers.find(t=>Math.floor(t.cell/5)===e.row&&t.type!=='empty');if(tower&&e.x<4.6){e.hp-=.012*tower.level*(tower.type==='firewall'?2:1);if(e.hp<=0){e.dead=true;g.coins+=8;g.score++}}if(e.x<0){e.dead=true;g.hp--}});
   g.enemies=g.enemies.filter(e=>!e.dead);
   if(g.hp<=0)endGame();draw();return;
  }
  if(g.mode==='space'){
   if(g.keys.left)g.x-=6;if(g.keys.right)g.x+=6;g.x=Math.max(20,Math.min(700,g.x));
   if(g.ticks%18===0)g.enemies.push({x:rnd(30,690),y:-20,v:1.5+g.ticks/900});
   if(g.fire>0)g.fire--;if(g.keys.fire&&g.fire===0){g.shots.push({x:g.x,y:g.y-15});g.fire=8}
   g.shots.forEach(s=>s.y-=8);g.enemies.forEach(e=>e.y+=e.v);
   g.shots.forEach(s=>g.enemies.forEach(e=>{if(!e.dead&&Math.abs(s.x-e.x)<19&&Math.abs(s.y-e.y)<20){e.dead=true;s.dead=true;g.score+=10}}));
   g.enemies.forEach(e=>{if(!e.dead&&Math.abs(e.x-g.x)<22&&Math.abs(e.y-g.y)<20){e.dead=true;g.lives--}else if(e.y>345){e.dead=true;g.score+=2}});
   g.shots=g.shots.filter(s=>s.y>0&&!s.dead);g.enemies=g.enemies.filter(e=>!e.dead);
   if(g.ticks%400===0)questionOverlay();if(g.lives<=0)endGame();drawSpace();return;
  }
 }
 function drawSpace(){
  const c=$('#spaceCanvas');if(!c)return;const x=c.getContext('2d'),g=game;
  x.clearRect(0,0,720,340);x.fillStyle='#071426';x.fillRect(0,0,720,340);
  x.fillStyle='#6b91ad';for(let i=0;i<45;i++){const sx=(i*83)%720,sy=(i*47+g.ticks*0.5)%340;x.fillRect(sx,sy,2,2)}
  x.fillStyle='#58d7ff';x.beginPath();x.moveTo(g.x,g.y-18);x.lineTo(g.x-15,g.y+15);x.lineTo(g.x+15,g.y+15);x.closePath();x.fill();
  x.fillStyle='#b9f7ff';g.shots.forEach(s=>x.fillRect(s.x-2,s.y,4,12));
  g.enemies.forEach(e=>{x.fillStyle='#ff687c';x.beginPath();x.arc(e.x,e.y,12,0,Math.PI*2);x.fill();x.fillStyle='#fff';x.fillRect(e.x-4,e.y-3,3,3);x.fillRect(e.x+3,e.y-3,3,3)});
 }
 function endGame(){
  if(!game||game.over)return;const g=game;g.over=true;if(loop){clearInterval(loop);loop=null}
  const score=g.mode==='tycoon'?Math.floor(g.cash):g.score;
  recordActivity(Math.max(5,Math.floor(score/20)));persist();
  const stage=$('#arcadeStage');if(stage)stage.innerHTML='<section class="panel arcade-finish"><p class="eyebrow">GAME OVER</p><h2>'+esc(modes[g.mode].title)+'</h2><p>Final score: <strong>'+score+'</strong></p><p>You completed '+g.bonus+' binary checkpoints.</p>'+btn('Play again','restart','button primary')+' <a class="button" href="#games">Choose another game</a></section>';
 }
 function act(a){
  if(!game){if(a.startsWith('start:'))start(a.slice(6));return}
  const g=game;
  if(a.startsWith('check:')){challengeAnswer(Number(a.split(':')[1]));return}
  if(a==='challenge'){if(!g.paused)questionOverlay();return}
  if(a==='restart'){start(g.mode);return}
  if(a==='pause'){g.paused=!g.paused;return}
  if(a==='mine'&&g.mode==='tycoon'){g.bits+=10;g.cash+=1.5;g.clicks++;draw();return}
  if(a.startsWith('buy:')&&g.mode==='tycoon'){
   const type=a.split(':')[1],cost=type==='miner'?50:180;if(g.cash<cost)return;
   g.cash-=cost;if(type==='miner'){g.miners++;g.rate+=1+g.servers*2}else{g.servers++;g.rate+=g.miners*2}draw();return;
  }
  if(a.startsWith('lane:')&&g.mode==='runner'){g.lane=Math.max(0,Math.min(2,g.lane+Number(a.split(':')[1])));draw();return}
  if(a==='jump'&&g.mode==='runner'){g.shield=1;return}
  if(a==='tower:upgrade'&&g.mode==='tower'){if(g.coins>=90){g.coins-=90;g.towers.forEach(t=>t.level++);g.upgrades++}draw();return}
  if(a.startsWith('tower:')&&g.mode==='tower'){g.selected=a.split(':')[1];return}
  if(a.startsWith('cell:')&&g.mode==='tower'){
   const cell=Number(a.split(':')[1]),type=g.selected||'basic';if(g.towers.some(t=>t.cell===cell))return;
   const cost=type==='firewall'?120:70;if(g.coins<cost)return;g.coins-=cost;g.towers.push({cell,type,level:1});g.selected=false;draw();return;
  }
  if(a==='wave'&&g.mode==='tower'){g.wave++;g.ticks=0;return}
  if(a.startsWith('move:')&&g.mode==='space'){g.x=Math.max(20,Math.min(700,g.x+Number(a.split(':')[1])*35));drawSpace();return}
  if(a==='fire'&&g.mode==='space'){g.shots.push({x:g.x,y:g.y-15});drawSpace();return}
  if(a==='save'){persist();return}
 }
 document.addEventListener('click',e=>{const el=e.target.closest('[data-arcade]');if(el)act(el.dataset.arcade)});
 document.addEventListener('keydown',e=>{if(!game)return;const k=e.key.toLowerCase();if(game.mode==='runner'&&(k==='arrowleft'||k==='a')){e.preventDefault();act('lane:-1')}if(game.mode==='runner'&&(k==='arrowright'||k==='d')){e.preventDefault();act('lane:1')}if(game.mode==='runner'&&k===' '){e.preventDefault();act('jump')}if(game.mode==='space'){if(k==='arrowleft'||k==='a')game.keys.left=true;if(k==='arrowright'||k==='d')game.keys.right=true;if(k===' ')game.keys.fire=true}});
 document.addEventListener('keyup',e=>{if(!game||game.mode!=='space')return;const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')game.keys.left=false;if(k==='arrowright'||k==='d')game.keys.right=false;if(k===' ')game.keys.fire=false});
 window.gamesPage=home;window.gamePage=home;
})();
