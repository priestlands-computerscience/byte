/* BYTE arcade: four themed games powered by the real BYTE question bank. */
(function(){
  const SUBJECTS=[{id:'binary',name:'Binary'},{id:'hex',name:'Hexadecimal'},{id:'python',name:'Python'}];
  const YEARS=[7,8,9,10,11];
  const GAME_INFO={
    tycoon:{title:'BYTE City Tycoon',tag:'BUILD YOUR TECH EMPIRE',desc:'Start with a tiny computer shop. Answer customer challenges, earn cash, hire staff and grow a tech empire.',icon:'🏙️'},
    dungeon:{title:'Dungeon of Logic',tag:'QUEST · FIGHT · LOOT',desc:'Explore a dungeon, battle monsters and collect loot. Correct answers power your attacks.',icon:'⚔️'},
    space:{title:'Galactic Rescue',tag:'EXPLORE THE STARS',desc:'Repair your ship, rescue stranded crews and unlock new sectors across the galaxy.',icon:'🚀'},
    racing:{title:'Neon Racing Manager',tag:'BUILD · TUNE · RACE',desc:'Build a racing team, upgrade your car and take on increasingly difficult circuits.',icon:'🏁'}
  };
  const gameKey={tycoon:'tycoon',dungeon:'debug',space:'packet',racing:'logic'};
  const stateFor=id=>state.games[gameKey[id]];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=n=>Math.floor(n).toLocaleString('en-GB');
  function settings(id){const s=window.byteGameSettings?.[id]||{};return {subject:SUBJECTS.some(x=>x.id===s.subject)?s.subject:'binary',year:YEARS.includes(+s.year)?+s.year:7}}
  function saveSettings(id,field,value){window.byteGameSettings=window.byteGameSettings||{};window.byteGameSettings[id]={...settings(id),[field]:value}}
  function stats(items){return `<div class="arcade-stats">${items.map(([n,v])=>`<div class="arcade-stat"><strong>${esc(v)}</strong><span>${esc(n)}</span></div>`).join('')}</div>`}
  function card(title,body,cls=''){return `<section class="panel arcade-panel ${cls}"><h2>${title}</h2>${body}</section>`}
  function linkGames(){return `<a class="button" href="#games">← All games</a>`}
  function gameCard(id){const info=GAME_INFO[id],g=stateFor(id);let detail='';
    if(id==='tycoon')detail=`£${number(g.cash)} cash · ${g.computers} computers · Level ${g.level}`;
    if(id==='dungeon')detail=`${g.wins} monsters defeated · Level ${g.level}`;
    if(id==='space')detail=`${g.wins} rescues · Sector ${g.level}`;
    if(id==='racing')detail=`${g.wins} races won · League ${g.level}`;
    return `<article class="panel arcade-card"><div class="arcade-card-icon">${info.icon}</div><p class="eyebrow">${info.tag}</p><h2>${info.title}</h2><p>${info.desc}</p><p class="arcade-progress">${detail}</p><a class="button primary" href="#game/${id}">Play now <span aria-hidden="true">→</span></a></article>`;
  }
  function gamesPage(){wrap('BYTE ARCADE','Pick your game','Four proper game modes. Every game lets you practise Python, binary or hexadecimal, and choose your year group.',`<div class="arcade-grid">${Object.keys(GAME_INFO).map(gameCard).join('')}</div><p class="muted arcade-footnote">Your game progress is saved with your BYTE progress on this device.</p>`)}
  function currentQuestion(id){const s=settings(id),key=id+'Question',cached=window[key];if(cached&&cached.subject===s.subject&&cached.year===s.year)return cached;const subject=window.BYTE_SUBJECTS.find(x=>x.id===s.subject);let bank=window.BYTE_BUILD_BANK(subject).filter(q=>q.year===s.year);if(!bank.length)bank=window.BYTE_BUILD_BANK(subject).filter(q=>q.year===7);const q=bank[Math.floor(Math.random()*bank.length)];window[key]=q;return q}
  function questionPanel(id,message=''){const s=settings(id),q=currentQuestion(id);return `<section class="panel arcade-question"><div class="arcade-question-top"><span class="eyebrow">CHALLENGE · ${esc(SUBJECTS.find(x=>x.id===s.subject).name.toUpperCase())}</span><span class="tag">YEAR ${s.year}</span></div><h2>${esc(q.prompt)}</h2><label for="arcadeAnswer">Your answer</label><input id="arcadeAnswer" autocomplete="off" spellcheck="false" placeholder="Type your answer…"><div class="button-row"><button class="button primary" data-arcade="answer">Submit answer</button><button class="button" data-arcade="skip">Skip question</button></div><div class="result-box" id="arcadeFeedback" aria-live="polite">${message||'Get it right to earn rewards and make progress.'}</div></section>`}
  function controls(id){const s=settings(id);return `<div class="arcade-controls"><div class="field"><label for="arcadeSubject">Question subject</label><select id="arcadeSubject" data-arcade-setting="subject">${SUBJECTS.map(x=>`<option value="${x.id}" ${s.subject===x.id?'selected':''}>${x.name}</option>`).join('')}</select></div><div class="field"><label for="arcadeYear">Year group</label><select id="arcadeYear" data-arcade-setting="year">${YEARS.map(y=>`<option value="${y}" ${s.year===y?'selected':''}>Year ${y}</option>`).join('')}</select></div></div>`}
  function page(id,title,subtitle,content){wrap('BYTE ARCADE',title,subtitle,`${linkGames()}${content}`)}
  function tycoonPage(message=''){
    const g=state.games.tycoon,income=g.computers*3+g.servers*12+g.staff*5+g.research*2;
    page('tycoon','BYTE City Tycoon','Turn a tiny computer shop into the biggest tech business in town.',`${controls('tycoon')}${stats([['Cash',`£${number(g.cash)}`],['Income / minute',`£${number(income)}`],['Computers',g.computers],['Level',g.level]])}<div class="tycoon-scene"><div class="tycoon-skyline">🏢　🏬　🏙️　🏢　🏦</div><div class="tycoon-shop"><span>🖥️</span><div><strong>BYTE COMPUTERS</strong><small>Your tech empire starts here</small></div><span>💻</span></div><div class="tycoon-street">🚶　🚲　🚗　🚶　🚕</div></div><div class="arcade-two-col">${card('Grow your business',`<p>Buy equipment and staff to increase your passive income.</p><div class="upgrade-row"><div><strong>Workstation</strong><small>+£3/min income</small></div><b>£${number(50+g.computers*35)}</b><button class="button small" data-arcade="buyComputer">Buy</button></div><div class="upgrade-row"><div><strong>Server rack</strong><small>+£12/min income</small></div><b>£${number(180+g.servers*100)}</b><button class="button small" data-arcade="buyServer">Buy</button></div><div class="upgrade-row"><div><strong>Staff member</strong><small>+£5/min income</small></div><b>£${number(120+g.staff*75)}</b><button class="button small" data-arcade="hire">Hire</button></div><div class="upgrade-row"><div><strong>Research lab</strong><small>+£2/min and unlocks levels</small></div><b>£${number(250+g.research*150)}</b><button class="button small" data-arcade="research">Build</button></div><button class="button primary" data-arcade="collect">Collect business income</button>`)}${card('Customer challenge',`<p>Customers bring tricky questions. Solve one to earn a cash bonus.</p><p class="arcade-reward">Correct answer: +£${25+g.level*10} and +10 XP</p>${questionPanel('tycoon',message)}`)}</div>`)
  }
  function dungeonPage(message=''){
    const g=state.games.debug,level=g.level,hp=Math.max(1,100-(g.wins%5)*12),monster=['Cave slime','Binary bat','Hex golem','Python wyrm'][(level-1)%4];
    page('dungeon','Dungeon of Logic','Defeat monsters, find treasure and descend deeper into the dungeon.',`${controls('dungeon')}${stats([['Monsters defeated',g.wins],['Dungeon floor',level],['Best streak',g.best]])}<div class="dungeon-arena"><div class="dungeon-hero"><span>🧙</span><strong>YOU</strong><small>Logic adventurer</small></div><div class="dungeon-vs">VS</div><div class="dungeon-monster"><span>${['🟢','🦇','🗿','🐉'][(level-1)%4]}</span><strong>${monster}</strong><small>Floor ${level}</small></div></div><div class="health-track"><span style="width:${hp}%"></span></div><p class="muted">Monster health · ${hp}%</p>${card('Battle challenge',`<p>Answer correctly to land a hit and collect gold. Wrong answers let the monster strike back.</p>${questionPanel('dungeon',message)}`)}`)
  }
  function spacePage(message=''){
    const g=state.games.packet,sector=g.level,progress=(g.wins%5)*20;
    page('space','Galactic Rescue','Pilot your ship through dangerous sectors and bring stranded crews home.',`${controls('space')}${stats([['Crews rescued',g.wins],['Sector',sector],['Ship upgrades',g.rotations.length]])}<div class="space-scene"><div class="space-stars">✦　·　　 ✧　　·　✦　　 ·</div><div class="space-planet">🪐</div><div class="space-ship">🚀</div><div class="space-crew">🧑‍🚀　🧑‍🚀</div><div class="space-sector">SECTOR ${String(sector).padStart(2,'0')} · RESCUE PROGRESS ${progress}%</div></div><div class="arcade-two-col">${card('Ship systems',`<div class="upgrade-row"><div><strong>Engine boost</strong><small>Faster sector travel</small></div><button class="button small" data-arcade="engine">Upgrade</button></div><div class="upgrade-row"><div><strong>Shield module</strong><small>Protect your crew</small></div><button class="button small" data-arcade="shield">Upgrade</button></div><p class="muted">Upgrades: ${g.rotations.length} · Each successful rescue earns a module.</p>`)}${card('Rescue mission',`<p>Repair your ship systems by solving a computer science challenge.</p>${questionPanel('space',message)}`)}</div>`)
  }
  function racingPage(message=''){
    const g=state.games.logic,league=g.level,carSpeed=1+Math.floor(g.wins/3),handling=1+(g.wins%4);
    page('racing','Neon Racing Manager','Build your team, tune your car and win your way through the racing leagues.',`${controls('racing')}${stats([['Races won',g.wins],['League',league],['Car rating',`${carSpeed*10+handling*5} OVR`]])}<div class="race-scene"><div class="race-lights">🔴　🟡　🟢</div><div class="race-car">🏎️💨</div><div class="race-track"></div><div class="race-label">NEON CIRCUIT · ${['ROOKIE','AMATEUR','PRO','ELITE','LEGEND'][(league-1)%5]}</div></div><div class="arcade-two-col">${card('Garage',`<div class="upgrade-row"><div><strong>Engine tune</strong><small>Improve top speed</small></div><button class="button small" data-arcade="engine">Tune</button></div><div class="upgrade-row"><div><strong>Tyre setup</strong><small>Improve cornering</small></div><button class="button small" data-arcade="tyres">Upgrade</button></div><div class="upgrade-row"><div><strong>Hire race engineer</strong><small>Improve race strategy</small></div><button class="button small" data-arcade="engineer">Hire</button></div>`)}${card('Race weekend',`<p>Get the team ready with a quick-fire challenge. Correct answers earn a performance boost.</p>${questionPanel('racing',message)}<button class="button primary" data-arcade="race">Start race</button><div class="result-box" id="raceResult" aria-live="polite">Win races to climb the leagues.</div>`)}</div>`)
  }
  function gamePage(id){if(id==='tycoon')return tycoonPage();if(id==='dungeon')return dungeonPage();if(id==='space')return spacePage();if(id==='racing')return racingPage();gamesPage()}
  function nextQuestion(id){delete window[id+'Question'];return currentQuestion(id)}
  function recordCorrect(id){const g=stateFor(id);if(id==='tycoon'){const reward=25+g.level*10;g.cash+=reward;g.best=Math.max(g.best,g.cash);g.level=Math.max(1,1+Math.floor((g.computers+g.servers+g.staff+g.research)/3));}
    else {g.wins++;g.best=Math.max(g.best,g.wins);g.level=Math.max(1,1+Math.floor(g.wins/5));if(id==='space')g.rotations=(g.rotations||[]).concat([g.wins%4]).slice(-12)}
    state.xp+=10;persist();nextQuestion(id);
  }
  function answer(id){const q=currentQuestion(id),input=document.querySelector('#arcadeAnswer'),given=(input?.value||'').trim().replace(/\s+/g,' ').toLowerCase();if(!given)return gamePageWithMessage(id,'Enter an answer first.');const expected=String(q.answer).trim().replace(/\s+/g,' ').toLowerCase();if(given===expected){recordCorrect(id);return gamePageWithMessage(id,`Correct! ${q.explanation} You earned a reward and 10 XP.`)}return gamePageWithMessage(id,`Not quite. ${q.explanation} Try again, or skip this challenge.`)}
  function gamePageWithMessage(id,message){if(id==='tycoon')return tycoonPage(message);if(id==='dungeon')return dungeonPage(message);if(id==='space')return spacePage(message);return racingPage(message)}
  function skip(id){nextQuestion(id);gamePageWithMessage(id,'A fresh challenge is ready.')}
  function spendTycoon(field,cost,amount=1){const g=state.games.tycoon;if(g.cash<cost)return tycoonPage('Not enough cash yet. Complete a customer challenge or collect your income.');g.cash-=cost;g[field]+=amount;g.level=Math.max(1,1+Math.floor((g.computers+g.servers+g.staff+g.research)/3));persist();tycoonPage('Purchase complete. Your business is growing.')}
  function action(id,act){const g=stateFor(id);
    if(act==='answer')return answer(id);if(act==='skip')return skip(id);
    if(id==='tycoon'){
      if(act==='buyComputer')return spendTycoon('computers',50+g.computers*35);
      if(act==='buyServer')return spendTycoon('servers',180+g.servers*100);
      if(act==='hire')return spendTycoon('staff',120+g.staff*75);
      if(act==='research')return spendTycoon('research',250+g.research*150);
      if(act==='collect'){const income=(g.computers*3+g.servers*12+g.staff*5+g.research*2)*5;g.cash+=income;persist();return tycoonPage(`Collected £${number(income)} from your business.`)}
    }
    if(id==='dungeon'&&act==='answer')return answer(id);
    if(id==='space'&&(act==='engine'||act==='shield')){g.rotations=(g.rotations||[]).concat([act==='engine'?1:2]).slice(-12);persist();return spacePage(`${act==='engine'?'Engine':'Shield'} module installed.`)}
    if(id==='racing'&&(act==='engine'||act==='tyres'||act==='engineer')){g.best=Math.min(1000000,g.best+1);persist();return racingPage(`${act==='engine'?'Engine tuned':act==='tyres'?'Tyres upgraded':'Race engineer hired'}. Ready to race.`)}
    if(id==='racing'&&act==='race'){const score=(g.wins+g.best+Math.floor(Math.random()*5))%4;if(score>=1){g.wins++;g.level=Math.max(g.level,1+Math.floor(g.wins/4));state.xp+=20;persist();return racingPage(`🏆 You won the race! ${score===3?'A perfect drive!':'Great driving.'} +20 XP.`)}return racingPage('You finished outside the podium. Upgrade your car and try again.')}
  }
  document.addEventListener('change',e=>{const field=e.target.dataset.arcadeSetting;if(!field)return;const id=location.hash.slice(1).split('/')[1];if(!GAME_INFO[id])return;saveSettings(id,field,field==='year'?+e.target.value:e.target.value);delete window[id+'Question'];gamePage(id)});
  document.addEventListener('click',e=>{const el=e.target.closest('[data-arcade]');if(!el)return;const id=location.hash.slice(1).split('/')[1];if(!GAME_INFO[id])return;action(id,el.dataset.arcade)});
  window.gamesPage=gamesPage;window.gamePage=gamePage;
})();
