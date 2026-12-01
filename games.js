/* BYTE Question Arcade: year-specific, question-driven games. */
(function(){
 const subjects=()=>window.BYTE_SUBJECTS||[];
 const names={mixed:'All subjects',binary:'Binary',shifts:'Binary shifts',hex:'Hexadecimal',python:'Python',data:'Data representation',logic:'Logic gates',algorithms:'Algorithms',networks:'Networks & security'};
 const modes={
  codebreaker:{title:'Codebreaker',tag:'CRACK THE CODE',desc:'Answer computing questions to reveal digits and crack the vault code.'},
  bughunt:{title:'Bug Hunt',tag:'FIND THE FIX',desc:'Earn debugging tools by answering questions. Clear five bugs to finish the level.'},
  boss:{title:'Boss Battle',tag:'DEFEAT THE FIREWALL',desc:'Correct answers damage the firewall. Wrong answers give you another attempt.'}
 };
 let session=null;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const shuffle=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const button=(label,action,cls)=>'<button type="button" class="'+(cls||'button')+'" data-arcade="'+action+'">'+label+'</button>';
 const stats=items=>'<div class="arcade-stats">'+items.map(x=>'<div class="arcade-stat"><strong>'+esc(x[1])+'</strong><span>'+esc(x[0])+'</span></div>').join('')+'</div>';
 const back='<a class="button" href="#games">← All games</a>';
 function shell(kicker,title,desc,body){wrap(kicker,title,desc,'<div class="question-arcade">'+body+'</div>');}
 function gamesPage(){
  shell('BYTE ARCADE','Learn by playing','Choose your year group first. Every game uses questions from the selected year, across the computing curriculum.', 
   '<section class="arcade-year-picker"><label for="arcadeYear">Your year group</label><select id="arcadeYear" class="arcade-select">'+[7,8,9,10,11].map(y=>'<option value="'+y+'">Year '+y+'</option>').join('')+'</select><label for="arcadeSubject">Question topics</label><select id="arcadeSubject" class="arcade-select"><option value="mixed">All subjects</option>'+subjects().map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('')+'</select></section><div class="arcade-grid">'+Object.entries(modes).map(([id,m])=>'<article class="panel arcade-card"><div class="arcade-game-mark mark-'+id+'" aria-hidden="true"><span>'+({codebreaker:'01',bughunt:'{ }',boss:'[!]'})[id]+'</span></div><p class="eyebrow">'+m.tag+'</p><h2>'+m.title+'</h2><p>'+m.desc+'</p><p class="muted arcade-card-meta">5 questions · Year-specific</p>'+button('Play '+m.title+' →','start:'+id,'button primary')+'</article>').join('')+'</div><p class="muted arcade-footnote">Wrong answers never reveal the solution. You can try again until you get the question right.</p>');
 }
 function createSession(mode,year,subject){
  const pool=subjects().filter(s=>subject==='mixed'||s.id===subject).flatMap(s=>window.BYTE_BUILD_BANK(s.id).filter(q=>q.year===year));
  session={mode,year,subject,questions:shuffle(pool).slice(0,5),index:0,score:0,attempts:0,completed:false,feedback:'',choices:[]};
  if(!session.questions.length){session=null;return gamesPage()}
  renderGame();
 }
 function current(){return session&&session.questions[session.index]}
 function distractors(q){
  const pool=window.BYTE_BUILD_BANK(q.subject).filter(x=>x.year===q.year&&x.id!==q.id).map(x=>x.answer);
  return shuffle([...new Set(pool.filter(x=>x.toLowerCase()!==q.answer.toLowerCase()))]).slice(0,3);
 }
 function makeChoices(q){return shuffle([q.answer,...distractors(q)]).slice(0,4)}
 function renderGame(message){
  if(!session)return gamesPage();
  const mode=modes[session.mode],q=current();
  if(session.completed){finish();return}
  if(!q){finish();return}
  if(!session.choices.length)session.choices=makeChoices(q);
  const progress=(session.index/5)*100;
  const body=back+'<div class="arcade-game-head"><div><p class="eyebrow">'+mode.tag+'</p><h2>'+mode.title+'</h2><p>Year '+session.year+' · '+(names[session.subject]||'All subjects')+'</p></div><div class="arcade-round">QUESTION '+(session.index+1)+' / 5</div></div>'+stats([['Score',session.score+'/5'],['Attempts',session.attempts],['Year group','Year '+session.year]])+'<div class="arcade-progress"><span style="width:'+progress+'%"></span></div><section class="panel arcade-question-card"><div class="arcade-question-meta"><span>'+esc(q.topic)+'</span><span>'+esc(q.difficulty)+'</span></div><h3>'+esc(q.prompt)+'</h3><p class="muted">Choose the best answer. You can retry if you get it wrong.</p><div class="arcade-options">'+session.choices.map((choice,i)=>button('<span class="arcade-option-key">'+String.fromCharCode(65+i)+'</span><span>'+esc(choice)+'</span>','answer:'+i,'arcade-option')).join('')+'</div><div class="arcade-feedback '+(session.feedback==='correct'?'is-correct':session.feedback==='wrong'?'is-wrong':'')+'" id="arcadeFeedback" aria-live="polite">'+(message||'Select an answer to continue.')+'</div></section>';
  shell('BYTE ARCADE',mode.title,'Question-driven computing games for Years 7–11.',body);
 }
 function finish(){
  const s=session;if(!s)return;
  if(!s.saved){state.quizResults.push({at:new Date().toISOString(),score:s.score,subject:s.subject,total:5,year:s.year});if(state.quizResults.length>500)state.quizResults=state.quizResults.slice(-500);recordActivity(s.score*5);persist();s.saved=true}
  s.completed=true;
  const mode=modes[s.mode];
  shell('BYTE ARCADE','Game complete',mode.title+' · Year '+s.year,back+'<section class="panel arcade-finish"><div class="arcade-finish-mark">'+(s.score>=4?'LEVEL CLEARED':'ROUND COMPLETE')+'</div><h2>'+s.score+' / 5 correct</h2><p>You answered '+s.attempts+' attempts across five questions.</p><p class="muted">Your answers and progress have been saved.</p>'+button('Play again','again','button primary')+' <a class="button" href="#games">Choose another game</a></section>');
 }
 function answer(index){
  const q=current();if(!q||session.completed)return;
  const chosen=session.choices[index];if(chosen===undefined)return;
  session.attempts++;
  if(chosen.trim().toLowerCase()===q.answer.trim().toLowerCase()){
   session.score++;session.feedback='correct';session.index++;session.choices=[];session.feedback='';renderGame('Correct! Well done.'); 
  }else{
   session.feedback='wrong';renderGame('Not quite. Try another answer. The solution is hidden.');
  }
 }
 function action(action){
  if(action.startsWith('start:')){const year=Number(document.querySelector('#arcadeYear')?.value||7),subject=document.querySelector('#arcadeSubject')?.value||'mixed';createSession(action.slice(6),year,subject);return}
  if(action.startsWith('answer:')){answer(Number(action.slice(7)));return}
  if(action==='again'){const s=session;if(s)createSession(s.mode,s.year,s.subject)}
 }
 document.addEventListener('click',e=>{const el=e.target.closest('[data-arcade]');if(el)action(el.dataset.arcade)});
 window.gamesPage=gamesPage;
 window.gamePage=gamesPage;
})();