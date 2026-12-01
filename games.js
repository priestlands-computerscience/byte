/* BYTE Arcade: four playable, keyboard-accessible mini-games. */
(function(){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const num=n=>Math.floor(n).toLocaleString('en-GB');
 const info={
  tycoon:{title:'BYTE City Tycoon',tag:'BUILD A TECH BUSINESS',desc:'Serve customers, earn money and invest in equipment to grow your own computer shop.'},
  dungeon:{title:'Dungeon of Logic',tag:'TURN-BASED DUNGEON',desc:'Choose your moves carefully. Attack, defend and heal to survive increasingly difficult monsters.'},
  space:{title:'Galactic Rescue',tag:'GRID EXPLORATION',desc:'Navigate the sector, collect energy and reach the stranded crew before your fuel runs out.'},
  racing:{title:'Neon Circuit',tag:'ARCADE RACING',desc:'Steer between lanes, dodge barriers and survive as the track gets faster.'}
 };
 const key={tycoon:'tycoon',dungeon:'debug',space:'packet',racing:'logic'};
 const session=window.byteArcade||(window.byteArcade={});
 const get=id=>state.games[key[id]];
 const save=()=>persist();
 const btn=(label,action,cls='button')=>`<button type="button" class="${cls}" data-arcade="${action}">${label}</button>`;
 const stats=items=>`<div class="arcade-stats">${items.map(([k,v])=>`<div class="arcade-stat"><strong>${esc(v)}</strong><span>${esc(k)}</span></div>`).join('')}</div>`;
 const panel=(title,body)=>`<section class="panel arcade-panel"><h2>${title}</h2>${body}</section>`;
 const back='<a class="button" href="#games">← All games</a>';
 function frame(id,title,desc,body){wrap('BYTE ARCADE',title,desc,`${back}<div class="arcade-game" data-game="${id}">${body}</div>`)}
 function gamesPage(){
  wrap('BYTE ARCADE','Choose a game','Four playable mini-games. Each has real controls, rules and progress saved with your BYTE profile.',`<div class="arcade-grid">${Object.entries(info).map(([id,x])=>`<article class="panel arcade-card"><div class="arcade-symbol arcade-symbol-${id}" aria-hidden="true"><span></span></div><p class="eyebrow">${x.tag}</p><h2>${x.title}</h2><p>${x.desc}</p><p class="arcade-progress">${id==='tycoon'?'£'+num(get(id).cash)+' cash':id==='dungeon'?get(id).wins+' victories':id==='space'?get(id).wins+' crews rescued':get(id).wins+' races won'}</p><a class="button primary" href="#game/${id}">Play game →</a></article>`).join('')}</div><p class="muted arcade-footnote">Progress is saved automatically. Game sessions reset when you leave a game.</p>`);
 }
 function tycoonPage(message=''){
  const g=get('tycoon'),income=g.computers*3+g.servers*12+g.staff*5+g.research*2;
  const costs=[50+g.computers*35,180+g.servers*100,120+g.staff*75,250+g.research*150];
  frame('tycoon',info.tycoon.title,info.tycoon.desc,`${stats([['Cash','£'+num(g.cash)],['Income per collection','£'+num(income*5)],['Workstations',g.computers],['Business level',g.level]])}
   <div class="tycoon-office"><div class="office-header"><span>BYTE COMPUTERS</span><span>OPEN FOR BUSINESS</span></div><div class="office-floor"><div class="office-counter"><i></i><b>REPAIR & SUPPORT</b></div><div class="office-monitor"><i></i><span>BYTE OS</span></div><div class="office-chair"></div></div><div class="office-status">CUSTOMER SERVICE DESK <span>● ONLINE</span></div></div>
   <div class="arcade-two-col">${panel('Run the shop',`<p>Serve customers manually to earn cash. Collect your accumulated business income whenever you like.</p><div class="tycoon-actions">${btn('Serve a customer · +£15','serve','button primary')}${btn('Collect income','collect','button')}</div><p class="muted">Current income rate: £${num(income)} per collection.</p><div class="upgrade-row"><div><strong>Workstation</strong><small>+£3 income per collection</small></div><b>£${num(costs[0])}</b>${btn('Buy','computer','button small')}</div><div class="upgrade-row"><div><strong>Server rack</strong><small>+£12 income per collection</small></div><b>£${num(costs[1])}</b>${btn('Buy','server','button small')}</div><div class="upgrade-row"><div><strong>Staff member</strong><small>+£5 income per collection</small></div><b>£${num(costs[2])}</b>${btn('Hire','staff','button small')}</div><div class="upgrade-row"><div><strong>Research lab</strong><small>+£2 income per collection</small></div><b>£${num(costs[3])}</b>${btn('Build','research','button small')}</div>`)}${panel('Business milestones',`<p>Reach each milestone to level up your business.</p><div class="milestone-track"><span style="width:${Math.min(100,(g.computers+g.servers+g.staff+g.research)%12/12*100)}%"></span></div><p>${g.computers+g.servers+g.staff+g.research} total upgrades · ${g.level} business level</p><p class="arcade-reward">Best cash balance: £${num(g.best)}</p>`)}</div><div class="result-box" id="arcadeFeedback" aria-live="polite">${esc(message||'Tip: buy servers for the biggest income boost.')}</div>`);
 }
 const monsters=[['Cave slime',42,8],['Binary bat',58,11],['Hex golem',76,14],['Python wyrm',98,17]];
 function newDungeon(){const g=get('dungeon');return {hp:100,maxHp:100,monsterHp:monsters[Math.min(3,Math.floor(g.wins/3))][1],potions:3,guard:false,turn:1,log:'A monster blocks your path. Choose your move.',monster:monsters[Math.min(3,Math.floor(g.wins/3))]}}
 function dungeonPage(message=''){
  const g=get('dungeon'),d=session.dungeon||(session.dungeon=newDungeon()),m=d.monster;
  frame('dungeon',info.dungeon.title,info.dungeon.desc,`${stats([['Victories',g.wins],['Dungeon floor',g.level],['Health',d.hp+'/'+d.maxHp],['Potions',d.potions]])}
   <div class="dungeon-arena-real"><div class="dungeon-combatant"><div class="combat-avatar hero-avatar"><span>PLAYER</span></div><strong>BYTE ADVENTURER</strong><div class="health-track"><span style="width:${d.hp/d.maxHp*100}%"></span></div><small>${d.hp} / ${d.maxHp} HP</small></div><div class="combat-vs">VS</div><div class="dungeon-combatant"><div class="combat-avatar monster-avatar"><span>${esc(m[0].toUpperCase())}</span></div><strong>${esc(m[0])}</strong><div class="health-track monster-health"><span style="width:${Math.max(0,d.monsterHp/m[1]*100)}%"></span></div><small>${Math.max(0,d.monsterHp)} / ${m[1]} HP</small></div></div>
   ${panel('Your turn',`<p>Choose one action. The monster attacks after your move unless it is defeated.</p><div class="dungeon-actions">${btn('Attack · deal 18 damage','attack','button primary')}${btn('Heavy strike · deal 30 damage','heavy','button')}${btn('Defend · reduce next hit','defend','button')}${btn('Use potion · restore 30 HP','heal','button')}</div><div class="result-box" id="arcadeFeedback" aria-live="polite">${esc(message||d.log)}</div>`)}
   <div class="button-row">${btn('Restart battle','restartDungeon','button small')}${btn('Retreat to arcade','retreat','button small')}</div>`);
 }
 function newSpace(){
  const grid=Array.from({length:7},()=>Array(7).fill(''));
  let obstacles=0;while(obstacles<9){const x=1+Math.floor(Math.random()*5),y=Math.floor(Math.random()*6);if((x===0&&y===0)||(x===6&&y===6)||grid[y][x])continue;grid[y][x]='rock';obstacles++}
  let ex,ey;do{ex=Math.floor(Math.random()*7);ey=Math.floor(Math.random()*7)}while(grid[ey][ex]||ex===0&&ey===0);
  grid[ey][ex]='energy';let cx,cy;do{cx=Math.floor(Math.random()*7);cy=Math.floor(Math.random()*7)}while(grid[cy][cx]||cx===0&&cy===0||cx===ex&&cy===ey);
  grid[cy][cx]='crew';return {x:0,y:0,fuel:28,score:0,grid,crew:false,log:'Find the crew. Collect energy to refill your fuel.'};
 }
 function spacePage(message=''){
  const g=get('space'),p=session.space||(session.space=newSpace());
  const cells=p.grid.map((row,y)=>row.map((v,x)=>{const here=x===p.x&&y===p.y;const label=here?'YOU':v==='rock'?'ASTEROID':v==='energy'?'ENERGY':v==='crew'?'CREW':'·';return `<div class="space-cell ${here?'is-player':''} ${v||''}" aria-label="${label}">${label}</div>`}).join('')).join('');
  frame('space',info.space.title,info.space.desc,`${stats([['Rescues',g.wins],['Sector',g.level],['Fuel',p.fuel],['Energy collected',p.score]])}
   ${panel('Rescue sector',`<p>Move with the arrow keys or the controls below. Avoid asteroids. Collect energy cells to refuel, then reach the crew.</p><div class="space-grid" role="grid" aria-label="Space sector map">${cells}</div><div class="space-controls"><span></span>${btn('↑','move:0:-1','button')}${btn('Refuel','refuel','button small')} ${btn('←','move:-1:0','button')}${btn('↓','move:0:1','button')}${btn('→','move:1:0','button')}</div><div class="result-box" id="arcadeFeedback" aria-live="polite">${esc(message||p.log)}</div><div class="button-row">${btn('New sector','newSpace','button small')}${btn('Return to arcade','retreat','button small')}</div>`)}
  `);
 }
 function newRace(){return {lane:1,turn:0,distance:0,score:0,crashes:0,over:false,obstacles:[],log:'Use left and right to change lanes. Accelerate to cover distance.'}}
 function racingPage(message=''){
  const g=get('racing'),r=session.racing||(session.racing=newRace()),lanes=[0,1,2].map(l=>`<div class="race-lane">${r.obstacles.filter(o=>o.lane===l&&o.turn>=r.turn-2).map(o=>`<span class="race-obstacle" style="--ahead:${Math.max(0,3-(o.turn-r.turn))*24}%">BARRIER</span>`).join('')}${r.lane===l?'<span class="race-player">BYTE</span>':''}</div>`).join('');
  frame('racing',info.racing.title,info.racing.desc,`${stats([['Best distance',g.best+' m'],['Races completed',g.wins],['Distance',r.distance+' m'],['Crashes',r.crashes]])}
   ${panel('Circuit',`<div class="race-hud"><span>NEON CIRCUIT</span><span>SECTOR ${Math.floor(r.distance/100)+1}</span></div><div class="race-track-real">${lanes}</div><p>Steer to an empty lane. Accelerate to move forward. Barriers appear ahead.</p><div class="race-actions">${btn('← Left','lane:-1','button')}${btn('Accelerate','accelerate','button primary')}${btn('Right →','lane:1','button')}</div><div class="result-box" id="arcadeFeedback" aria-live="polite">${esc(message||r.log)}</div><div class="button-row">${btn('Restart race','restartRace','button small')}${btn('Return to arcade','retreat','button small')}</div>`)}
  `);
 }
 function gamePage(id){if(id==='tycoon')return tycoonPage();if(id==='dungeon')return dungeonPage();if(id==='space')return spacePage();if(id==='racing')return racingPage();gamesPage()}
 function spend(cost){const g=get('tycoon');if(g.cash<cost)return false;g.cash-=cost;return true}
 function tycoonAction(act){
  const g=get('tycoon'),costs={computer:50+g.computers*35,server:180+g.servers*100,staff:120+g.staff*75,research:250+g.research*150};
  if(act==='serve'){g.cash+=15;g.best=Math.max(g.best,g.cash);save();return tycoonPage('Customer served. +£15.')}
  if(act==='collect'){const income=(g.computers*3+g.servers*12+g.staff*5+g.research*2)*5;g.cash+=income;g.best=Math.max(g.best,g.cash);g.lastAt=Date.now();save();return tycoonPage('Collected £'+num(income)+'.')}
  const field={computer:'computers',server:'servers',staff:'staff',research:'research'}[act];if(!field)return;
  if(!spend(costs[act]))return tycoonPage('Not enough cash. Serve customers or collect income first.');
  g[field]++;g.level=Math.min(100,1+Math.floor((g.computers+g.servers+g.staff+g.research)/3));g.best=Math.max(g.best,g.cash);save();tycoonPage('Purchase complete. Your shop is more productive.');
 }
 function dungeonAction(act){
  const d=session.dungeon||(session.dungeon=newDungeon()),g=get('dungeon');if(d.hp<=0||d.monsterHp<=0)return;
  let damage=0,log='';
  if(act==='attack'){damage=18;log='You strike the monster for 18 damage.'}
  else if(act==='heavy'){damage=30;log='Heavy strike! You deal 30 damage.'}
  else if(act==='defend'){d.guard=true;log='You brace for the next attack.'}
  else if(act==='heal'){if(!d.potions)return dungeonPage('No potions remain.');if(d.hp===d.maxHp)return dungeonPage('Your health is already full.');d.potions--;d.hp=Math.min(d.maxHp,d.hp+30);log='Potion used. You restored 30 health.'}
  d.monsterHp=Math.max(0,d.monsterHp-damage);
  if(d.monsterHp<=0){g.wins++;g.level=Math.min(100,1+Math.floor(g.wins/3));g.best=Math.max(g.best,g.wins);state.xp+=15;save();session.dungeon=newDungeon();return dungeonPage('Victory! You defeated '+d.monster[0]+'. A tougher monster approaches.')}
  const incoming=d.monster[2];const actual=d.guard?Math.ceil(incoming*.25):incoming;d.hp=Math.max(0,d.hp-actual);d.guard=false;d.turn++;d.log=log+' '+d.monster[0]+' hits you for '+actual+' damage.';
  if(d.hp<=0){d.log+=' You were defeated. Restart the battle to try again.';return dungeonPage(d.log)}
  return dungeonPage(d.log);
 }
 function moveSpace(dx,dy){
  const p=session.space||(session.space=newSpace());if(p.crew||p.fuel<=0)return spacePage('The mission has ended. Start a new sector.');
  const x=p.x+dx,y=p.y+dy;if(x<0||x>6||y<0||y>6)return spacePage('You cannot leave the sector grid.');
  if(p.grid[y][x]==='rock')return spacePage('An asteroid blocks that route. Try another direction.');
  p.x=x;p.y=y;p.fuel--;let cell=p.grid[y][x],message='Sector scanned. Keep moving.';
  if(cell==='energy'){p.fuel=Math.min(35,p.fuel+9);p.score++;p.grid[y][x]='';message='Energy cell collected. Fuel restored.'}
  if(cell==='crew'){p.crew=true;const g=get('space');g.wins++;g.level=Math.min(100,1+Math.floor(g.wins/3));g.best=Math.max(g.best,g.wins);state.xp+=15;save();message='Crew rescued! Mission complete.'}
  if(p.fuel===0&&!p.crew)message='Out of fuel. Start a new sector to try again.';
  p.log=message;return spacePage(message);
 }
 function raceAction(act){
  const r=session.racing||(session.racing=newRace()),g=get('racing');if(r.over)return racingPage('Race over. Restart to try again.');
  if(act.startsWith('lane:')){r.lane=Math.max(0,Math.min(2,r.lane+Number(act.split(':')[1])));r.log='Lane changed.';return racingPage(r.log)}
  if(act!=='accelerate')return;
  r.turn++;r.distance+=10;r.score+=1;
  const obstacle={turn:r.turn+1,lane:Math.floor(Math.random()*3)};r.obstacles.push(obstacle);
  const hit=r.obstacles.some(o=>o.turn===r.turn&&o.lane===r.lane);
  if(hit){r.crashes++;r.over=true;g.wins++;g.best=Math.max(g.best,r.distance);save();return racingPage('Crash! You hit a barrier at '+r.distance+' metres. Restart for another run.')}
  r.obstacles=r.obstacles.filter(o=>o.turn>=r.turn-1);r.log='Clear! '+r.distance+' metres covered.';g.best=Math.max(g.best,r.distance);save();return racingPage(r.log);
 }
 function action(act){
  if(act==='retreat'){location.hash='#games';return}
  if(act==='restartDungeon'){session.dungeon=newDungeon();return dungeonPage('New battle started.')}
  if(act==='newSpace'){session.space=newSpace();return spacePage()}
  if(act==='restartRace'){session.racing=newRace();return racingPage('New race started.')}
  if(location.hash.startsWith('#game/tycoon'))return tycoonAction(act);
  if(location.hash.startsWith('#game/dungeon'))return dungeonAction(act);
  if(location.hash.startsWith('#game/space')){if(act.startsWith('move:')){const [,dx,dy]=act.split(':').map(Number);return moveSpace(dx,dy)}if(act==='refuel'){const p=session.space||(session.space=newSpace());return spacePage('Energy cells are collected by moving onto them.')}} 
  if(location.hash.startsWith('#game/racing'))return raceAction(act);
 }
 document.addEventListener('click',e=>{const el=e.target.closest('[data-arcade]');if(el)action(el.dataset.arcade)});
 document.addEventListener('keydown',e=>{if(!location.hash.startsWith('#game/space'))return;const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(keys[e.key]){e.preventDefault();moveSpace(...keys[e.key])}});
 window.gamesPage=gamesPage;window.gamePage=gamePage;
})();