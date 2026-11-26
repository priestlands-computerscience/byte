const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { webcrypto } = require('node:crypto');

const root = path.join(__dirname, '..');
function appContext(){
  const elements=new Map(),events={};
  const makeElement=selector=>({selector,value:'',textContent:'',innerHTML:'',className:'',dataset:{},style:{setProperty(k,v){this[k]=v}},disabled:false,files:[],type:'text',listeners:{},classList:{values:{},toggle(k,v){this.values[k]=v}},addEventListener(type,fn){this.listeners[type]=fn},focus(){},setAttribute(){},removeAttribute(){},showModal(){},click(){},querySelector(){return{prepend(){}}},insertAdjacentHTML(){},append(){}});
  const el=selector=>{if(!elements.has(selector))elements.set(selector,makeElement(selector));return elements.get(selector)};
  const document={body:makeElement('body'),head:{append(){}},querySelector:el,querySelectorAll:()=>[],addEventListener:(type,fn)=>(events[type]??=[]).push(fn),createElement:tag=>makeElement(tag)};
  const storage=new Map();let downloaded;
  const context={console,document,location:{hash:'#home'},crypto:webcrypto,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},TextEncoder,TextDecoder,Blob,URL:{createObjectURL:b=>(downloaded=b,'blob:test'),revokeObjectURL(){}},URLSearchParams,atob,btoa,setTimeout:()=>0,setInterval:()=>1,clearInterval(){},navigator:{clipboard:{writeText:async()=>{}}},window:{addEventListener(){},confirm:()=>true,prompt:()=>'',matchMedia:()=>({matches:false,addEventListener(){}})}};
  Object.assign(context,context.window);context.window=context;vm.createContext(context);
  for(const file of ['learning-data.js','learning-lessons.js','games.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
  context.el=el;
  context.getDownloaded=()=>downloaded;
  context.getSaved=()=>storage.get('byte.progress.v1');
  context.click=(action,lesson)=>{const target={closest:s=>s==='[data-game-act]'?{dataset:{gameAct:action}}:s==='[data-action]'?{dataset:{action,lesson}}:null};for(const fn of events.click||[])fn({target})};
  return context;
}

test('original BYTE generator provides 8 subjects and 100 questions in each of its 3 difficulty bands',()=>{
  const c=appContext(),subjects=c.window.BYTE_SUBJECTS;
  assert.equal(subjects.length,8);
  assert.deepEqual(Array.from(subjects,x=>x.id),['binary','shifts','hex','python','data','logic','algorithms','networks']);
  for(const subject of subjects){
    const bank=c.window.BYTE_BUILD_BANK(subject);
    assert.equal(bank.length,300,subject.id);
    for(const year of [7,9,11])assert.equal(bank.filter(q=>q.year===year).length,100,`${subject.id}, source difficulty band ${year}`);
    for(const q of bank)assert.ok(q.prompt&&q.answer&&q.explanation&&q.difficulty&&q.topic);
  }
});

test('question topics and generator code match the original BYTE source',()=>{
  const original=fs.readFileSync(path.join(process.env.USERPROFILE,'Downloads','BYTE','script.js'),'utf8').split(/\r?\n/),imported=fs.readFileSync(path.join(root,'learning-data.js'),'utf8');
  assert.ok(imported.includes(original.slice(0,11).join('\n')));
  assert.ok(imported.includes(original.slice(78,164).join('\n')));
});

test('source duplicate behavior is measured, not silently deduplicated',()=>{
  const c=appContext(),make=vm.runInContext('BYTE_ORIGINAL_SOURCE.makeQuestions',c),expected={binary:0,shifts:86,hex:0,python:252,data:3,logic:258,algorithms:264,networks:282};
  for(const [subject,count] of Object.entries(expected)){let repeats=0;for(let level=0;level<3;level++){const items=make(subject,level,1234+level);repeats+=100-new Set(items.map(q=>q.q+'|'+q.a)).size}assert.equal(repeats,count,subject)}
});

test('question bank audit reports repeat draws and no missing source answers',()=>{
  const report=JSON.parse(execFileSync(process.execPath,[path.join(root,'question-bank-audit.cjs')],{encoding:'utf8'}));
  assert.equal(report.sourceSubjectCount,8);assert.equal(report.staticallyAuthoredQuestions,0);assert.equal(report.totalDraws,2400);assert.equal(report.totalUniquePromptAnswers,1255);assert.equal(report.totalExactDuplicateDraws,1145);assert.equal(report.missingAnswers,0);assert.equal(report.missingExplanations,0);
});

test('subject question pages expose the original source year bands',()=>{
  const c=appContext();
  for(const subject of c.window.BYTE_SUBJECTS){
    c.location.hash=`#subject/${subject.id}?year=7`;
    c.subjectPage(subject.id);
    assert.match(c.document.querySelector('#view').innerHTML,/Years 7 to 8/);
    c.location.hash=`#question/${subject.id}/0?year=9`;c.subjectQuestionPage(subject.id,0);
    assert.match(c.document.querySelector('#view').innerHTML,/Question 1 of 100/);
  }
  assert.doesNotMatch(fs.readFileSync(path.join(root,'index.html'),'utf8'),/href="#year\//);
});

test('five guided lessons include a worked example and save completion rewards',()=>{
  const c=appContext();assert.equal(c.window.BYTE_LESSONS.length,5);c.learnPage();assert.match(c.el('#view').innerHTML,/YEAR 7/);assert.match(c.el('#view').innerHTML,/YEAR 11/);
  const l=c.window.BYTE_LESSONS[0];c.lessonPage(l.id);assert.match(c.el('#view').innerHTML,/Worked example/);c.el('#lessonAnswer').value='wrong';c.click('checkLesson',l.id);assert.match(c.el('#lessonResult').innerHTML,/Not quite/);
  c.el('#lessonAnswer').value=l.answer;c.click('checkLesson',l.id);assert.match(c.el('#lessonResult').innerHTML,/Correct/);c.click('completeLesson',l.id);
  assert.deepEqual(Array.from(vm.runInContext('state.completedLessons',c)),[l.id]);assert.ok(vm.runInContext("state.achievements.includes('first-lesson')",c));assert.equal(vm.runInContext('state.xp',c),10);
});

test('original question answers are marked, explained and saved',()=>{
  const c=appContext(),subject=c.window.BYTE_SUBJECTS.find(s=>s.id==='python');
  c.subjectQuestionPage('python',0);const q=vm.runInContext('currentQuestion',c);c.el('#studentAnswer').value=q.answer;c.checkSubjectAnswer();
  assert.match(c.el('#answerResult').innerHTML,/Correct/);
  assert.equal(vm.runInContext('state.attempts.length',c),1);
  assert.equal(vm.runInContext('state.attempts[0].correct',c),true);
  c.subjectQuestionPage('python',1);const wrong=vm.runInContext('currentQuestion',c);c.el('#studentAnswer').value='wrong';c.checkSubjectAnswer();
  assert.match(c.el('#answerResult').innerHTML,/Not quite/);
  assert.doesNotMatch(c.el('#answerResult').innerHTML,new RegExp(wrong.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  assert.equal(vm.runInContext('state.mistakes.length',c),1);
  c.reviewPage();assert.match(c.el('#view').innerHTML,/Practise this question/);
  c.retryPage('mistakes',0);c.el('#retryAnswer').value=wrong.answer;c.submitRetryAnswer();assert.equal(vm.runInContext('state.mistakes.length',c),0);
  c.subjectQuestionPage('python',2);c.bookmarkCurrentQuestion();assert.equal(vm.runInContext('state.bookmarks.length',c),1);
});

test('practice retries errors, reveals progressive hints and respects attempt limits',()=>{
  const c=appContext();vm.runInContext("state.settings.maxAttempts=0;beginPractice('python',7,true)",c);
  const q=vm.runInContext('activePractice.questions[0]',c);c.el('#studentAnswer').value='wrong';c.checkPracticeAnswer();
  assert.equal(vm.runInContext('activePractice.index',c),0);assert.match(c.el('#view').innerHTML,/Not quite/);assert.match(c.el('#view').innerHTML,/Get a hint/);
  c.showPracticeHint();assert.match(c.el('#view').innerHTML,/Hint 1/);
  c.el('#studentAnswer').value=q.answer;c.checkPracticeAnswer();assert.equal(vm.runInContext('activePractice.solved.length',c),1);assert.ok(c.el('#view').innerHTML.includes(q.explanation));
  vm.runInContext("state.settings.maxAttempts=2;beginPractice('binary',7,true)",c);const limited=vm.runInContext('activePractice.questions[0]',c);
  c.el('#studentAnswer').value='wrong';c.checkPracticeAnswer();assert.ok(!c.el('#view').innerHTML.includes(`Answer: ${limited.answer}`));
  c.el('#studentAnswer').value='wrong';c.checkPracticeAnswer();assert.match(c.el('#view').innerHTML,/final try/);assert.match(c.el('#view').innerHTML,/Next question/);
});

test('practice randomisation is repeat-free, fixed order is reproducible, and skipped questions can return',()=>{
  const c=appContext(),shuffled=vm.runInContext('shuffleQuestions([1,2,3,4],()=>0)',c);assert.deepEqual(Array.from(shuffled),[2,3,4,1]);
  vm.runInContext("beginPractice('hex',9,true)",c);const first=vm.runInContext('activePractice.questions.map(q=>q.prompt)',c);assert.equal(new Set(first).size,first.length);
  vm.runInContext("beginPractice('hex',9,true)",c);assert.deepEqual(Array.from(vm.runInContext('activePractice.questions.map(q=>q.prompt)',c)),Array.from(first));
  c.skipPractice();assert.equal(vm.runInContext('activePractice.index',c),1);c.returnSkipped(0);assert.equal(vm.runInContext('activePractice.index',c),0);
  assert.match(c.el('#view').innerHTML,/Question 1 of 100/);
});

test('adaptive band steps down for low scores and up after consistent success',()=>{
  const c=appContext();vm.runInContext("state.attempts=Array.from({length:5},(_,i)=>({year:9,topic:'Python',correct:false,at:new Date().toISOString(),subject:'python',questionId:'python-y9-00'+(i+1),answer:'x'}))",c);assert.equal(c.adaptiveYear('python'),7);
  vm.runInContext("state.attempts=Array.from({length:5},(_,i)=>({year:9,topic:'Python',correct:true,at:new Date().toISOString(),subject:'python',questionId:'python-y9-00'+(i+1),answer:'x'}))",c);assert.equal(c.adaptiveYear('python'),11);
  c.subjectPage('python');assert.match(c.el('#view').innerHTML,/Suggested practice/);
});

test('number conversion and arithmetic remain usable',()=>{
  const c=appContext(),el=c.el,checks=[['b2d','1011','11'],['d2b','13','1101'],['b2h','11110000','F0'],['h2b','2A','101010'],['h2d','2A','42'],['d2h','255','FF']];
  for(const[mode,value,answer]of checks){el('#conversion').value=mode;el('#number').value=value;c.convert();assert.match(el('#conversionResult').innerHTML,new RegExp(answer))}
  el('#binaryA').value='1011';el('#binaryB').value='0011';el('#operation').value='add';el('#bits').value='8';c.arithmetic();assert.match(el('#arithmeticResult').innerHTML,/00001110/);
  el('#operation').value='sub';c.arithmetic();assert.match(el('#arithmeticResult').innerHTML,/00001000/);
});

test('all four games render and advance their saved progression',()=>{
  const c=appContext();c.window.gamesPage();const menu=c.el('#view').innerHTML;
  for(const id of ['tycoon','packet','debug','logic'])assert.ok(menu.includes(`game/${id}`));
  c.window.gamePage('tycoon');assert.match(c.el('#view').innerHTML,/data-game-act="restartTycoon"/);const cash=vm.runInContext('state.games.tycoon.cash',c);c.el('#tycoonAnswer').value='incorrect';c.click('answerTycoon');assert.equal(vm.runInContext('state.games.tycoon.cash',c),cash);const rightQ=c.window.tycoonQuestion;c.el('#tycoonAnswer').value=rightQ.answer;c.click('answerTycoon');assert.equal(vm.runInContext('state.games.tycoon.cash',c),cash+25);c.click('buyComputer');assert.equal(vm.runInContext('state.games.tycoon.computers',c),2);assert.match(c.el('#view').innerHTML,/Workstation installed/);c.click('restartTycoon');assert.equal(vm.runInContext('state.games.tycoon.computers',c),1);assert.equal(vm.runInContext('state.games.tycoon.cash',c),120);
  c.window.gamePage('packet');for(let i=0;i<c.window.packetPuzzle.length;i++){let attempts=0;while(c.window.packetPuzzle[i].rotation!==c.window.packetPuzzle[i].target&&attempts++<4)c.click(`rotatePacket:${i}`)}c.click('checkPacket');assert.equal(vm.runInContext('state.games.packet.wins',c),1);
  c.window.gamePage('debug');c.el('#debugFix').value='print("Hello")';c.click('checkDebug');assert.equal(vm.runInContext('state.games.debug.wins',c),1);
  c.window.gamePage('logic');c.el('#logicGate').value='OR';c.click('checkLogic');assert.equal(vm.runInContext('state.games.logic.wins',c),0);c.el('#logicGate').value='AND';c.click('checkLogic');assert.equal(vm.runInContext('state.games.logic.wins',c),1);
  assert.ok(vm.runInContext('state.xp',c)>=30);
});

test('timed quiz marks answers and saves its result',()=>{
  const c=appContext();c.el('#timedSubject').value='python';c.el('#timedYear').value='7';c.beginTimedQuiz();
  const q=vm.runInContext('activeTimed.questions[0]',c);c.el('#timedAnswer').value=q.answer;c.answerTimedQuestion();
  assert.equal(vm.runInContext('activeTimed.score',c),1);for(let i=0;i<9;i++){vm.runInContext('activeTimed.answered=true',c);c.nextTimedQuestion()}vm.runInContext('activeTimed.answered=true',c);c.nextTimedQuestion();assert.match(c.el('#view').innerHTML,/Submit quiz/);c.finishTimedQuiz();
  assert.equal(vm.runInContext('state.quizResults.length',c),1);assert.equal(vm.runInContext('state.quizResults[0].score',c),1);
});

test('untimed mixed quiz keeps wrong answers retryable and reviewable',()=>{
  const c=appContext();c.el('#timedSubject').value='mixed';c.el('#timedYear').value='7';c.el('#quizCount').value='5';c.el('#quizMode').value='untimed';c.beginTimedQuiz();
  assert.equal(vm.runInContext('activeTimed.total',c),5);assert.equal(vm.runInContext('activeTimed.timed',c),false);
  const q=vm.runInContext('activeTimed.questions[0]',c);c.el('#timedAnswer').value='wrong';c.answerTimedQuestion();assert.equal(vm.runInContext('activeTimed.answered',c),false);assert.equal(vm.runInContext('activeTimed.score',c),0);
  c.el('#timedAnswer').value=q.answer;c.answerTimedQuestion();assert.equal(vm.runInContext('activeTimed.answered',c),true);assert.equal(vm.runInContext('activeTimed.score',c),1);
  c.skipTimedQuestion();assert.equal(vm.runInContext('activeTimed.index',c),1);assert.match(c.el('#view').innerHTML,/Return to skipped question 1/);c.returnQuizQuestion(0);assert.equal(vm.runInContext('activeTimed.index',c),0);
});

test('dark theme, light theme, fonts, contrast and transparency settings apply',()=>{
  const c=appContext();
  vm.runInContext("state.settings.theme='dark';state.settings.fontFamily='dyslexia';state.settings.contrast=true;state.settings.transparency=true;applySettings()",c);
  assert.equal(c.document.body.classList.values['dark-mode'],true);assert.equal(c.document.body.classList.values['dyslexia-font'],true);assert.equal(c.document.body.classList.values.contrast,true);assert.equal(c.document.body.classList.values['reduced-transparency'],true);
  vm.runInContext("state.settings.theme='light';state.settings.fontFamily='serif';applySettings()",c);
  assert.equal(c.document.body.classList.values['dark-mode'],false);assert.equal(c.document.body.classList.values['serif-font'],true);
  for(const theme of ['dark','light','midnight','amoled','frosted','soft-grey','high-contrast','warm-paper','forest','lavender','custom']){vm.runInContext(`state.settings.theme='${theme}';applySettings()`,c);assert.equal(c.document.body.dataset.theme,theme)}
  vm.runInContext("state.settings.layout='compact';state.settings.largeButtons=true;state.settings.largeQuestion=true;state.settings.lineSpacing='spacious';state.settings.readingWidth='wide';state.settings.animation='off';state.settings.backgroundEffects=false;applySettings()",c);
  for(const cls of ['compact-layout','large-buttons','large-question','wide-spacing','wide-reading','no-motion','no-background-effects'])assert.equal(c.document.body.classList.values[cls],true);
  vm.runInContext("state.settings.theme='dark';applySettings()",c);c.el('#customAccent').value='#ffcc00';c.el('#customBackground').value='#ffffff';c.el('#customCard').value='solid';c.el('#customBorder').value='45';c.el('#customTransparency').value='92';c.el('#customBlur').value='8';c.el('#customCorner').value='12';c.previewCustomTheme();assert.equal(vm.runInContext('state.settings.theme',c),'dark');c.applyCustomTheme();assert.equal(vm.runInContext('state.settings.custom.accent',c),'#ffcc00');assert.equal(c.document.body.dataset.theme,'custom');
  vm.runInContext("state.settings.theme='amoled';state.settings.maxAttempts=3;persist()",c);const saved=JSON.parse(c.getSaved());assert.equal(saved.settings.theme,'amoled');assert.equal(saved.settings.maxAttempts,3);assert.equal(saved.settings.custom.corner,12);
  c.el('#resetAppearance').listeners.click();assert.equal(vm.runInContext('state.settings.theme',c),'dark');assert.equal(vm.runInContext('state.settings.custom.corner',c),6);
});

test('older version-3 preferences migrate with safe defaults',()=>{
  const c=appContext(),migrated=vm.runInContext("(()=>{const old=defaultState();delete old.completedLessons;old.settings={font:'normal',contrast:false,theme:'system',fontFamily:'sans',transparency:false,motion:false};return migrateState(old)})()",c);
  assert.deepEqual(Array.from(migrated.completedLessons),[]);assert.equal(migrated.settings.theme,'dark');assert.equal(migrated.settings.randomize,true);assert.equal(migrated.settings.maxAttempts,0);assert.equal(migrated.settings.custom.corner,6);assert.equal(c.validState(migrated),true);
});

test('encrypted save keeps practice, game and accessibility progress and rejects tampering',async()=>{
  const c=appContext(),el=c.el;
  vm.runInContext("state.attempts.push({year:7,topic:'Python',correct:true,at:new Date().toISOString(),subject:'python',questionId:'python-y7-001',answer:'ok'});const q=window.BYTE_BUILD_BANK('python')[0];state.bookmarks.push(snapshotQuestion(q));state.mistakes.push(snapshotQuestion(q));state.quizResults.push({subject:'python',year:7,score:8,total:10,at:new Date().toISOString()});state.completedLessons.push('y7-binary-place-values');state.achievements.push('first-lesson');state.games.tycoon.cash=520;state.games.packet.wins=2;state.settings.theme='light';state.xp=25;persist()",c);
  el('#exportPass').value='a-long-test-passphrase';await c.exportSave();const encoded=JSON.parse(await c.getDownloaded().text());
  assert.equal(encoded.format,'BYTE-SAVE');
  el('#importPass').value='wrong-password';el('#importFile').files=[{size:1000,text:async()=>JSON.stringify(encoded)}];await c.importSave();assert.match(el('#importStatus').textContent,/Could not verify/);
  const corrupt={...encoded,data:encoded.data.slice(0,-3)+'AAA'};el('#importPass').value='a-long-test-passphrase';el('#importFile').files=[{size:1000,text:async()=>JSON.stringify(corrupt)}];await c.importSave();assert.match(el('#importStatus').textContent,/Could not verify/);
  el('#importFile').files=[{size:1000,text:async()=>'{broken json'}];await c.importSave();assert.match(el('#importStatus').textContent,/valid JSON/);
  vm.runInContext('state=defaultState()',c);el('#importFile').files=[{size:1000,text:async()=>JSON.stringify(encoded)}];await c.importSave();
  assert.equal(vm.runInContext('state.games.tycoon.cash',c),520);assert.equal(vm.runInContext('state.games.packet.wins',c),2);assert.equal(vm.runInContext('state.settings.theme',c),'light');assert.equal(vm.runInContext('state.quizResults[0].score',c),8);assert.equal(vm.runInContext('state.bookmarks.length',c),1);assert.equal(vm.runInContext('state.mistakes.length',c),1);assert.deepEqual(Array.from(vm.runInContext('state.completedLessons',c)),['y7-binary-place-values']);
});

test('progress dashboard reports questions, lessons, achievements and subject progress',()=>{
  const c=appContext();c.dashboardPage();const html=c.el('#view').innerHTML;
  assert.match(html,/Questions attempted/);assert.match(html,/Lessons completed/);assert.match(html,/By subject/);assert.match(html,/Achievements/);
});



