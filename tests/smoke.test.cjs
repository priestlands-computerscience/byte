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
  const deviceKeys=new Map();
  const indexedDB={open(){
    const req={};
    queueMicrotask(()=>{
      const db={
        objectStoreNames:{contains:()=>true},
        createObjectStore(){},
        close(){},
        transaction(){
          const tx={oncomplete:null,onerror:null,onabort:null};
          tx.objectStore=()=>({
            get(key){const r={};queueMicrotask(()=>{r.result=deviceKeys.get(key);r.onsuccess?.()});return r},
            put(value,key){deviceKeys.set(key,value);const r={};queueMicrotask(()=>tx.oncomplete?.());return{}}
          });
          return tx;
        }
      };
      req.result=db;req.onsuccess?.();
    });
    return req;
  }};
  const context={console,document,location:{hash:'#home'},crypto:webcrypto,indexedDB,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},TextEncoder,TextDecoder,Blob,URL:{createObjectURL:b=>(downloaded=b,'blob:test'),revokeObjectURL(){}},URLSearchParams,atob,btoa,setTimeout:()=>0,setInterval:()=>1,clearInterval(){},navigator:{clipboard:{writeText:async()=>{}}},window:{addEventListener(){},confirm:()=>true,prompt:()=>'',matchMedia:()=>({matches:false,addEventListener(){}})}};
  Object.assign(context,context.window);context.window=context;vm.createContext(context);
  for(const file of ['question-bank.js','games.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
  context.el=el;
  context.getDownloaded=()=>downloaded;
  context.getSaved=()=>storage.get('byte.progress.v1');
  context.change=(field,value)=>{const target={dataset:{arcadeSetting:field},value};for(const fn of events.change||[])fn({target})};
  context.click=(action,lesson)=>{const target={closest:s=>s==='[data-arcade]'?{dataset:{arcade:action}}:s==='[data-game-act]'?{dataset:{gameAct:action}}:s==='[data-action]'?{dataset:{action,lesson}}:null};for(const fn of events.click||[])fn({target})};
  return context;
}

test('BYTE builds 100 question entries for every subject and year group',()=>{
  const c=appContext(),subjects=c.window.BYTE_SUBJECTS;
  assert.equal(subjects.length,13);
  assert.deepEqual(Array.from(subjects,x=>x.id),['binary','shifts','hex','python','data','logic','algorithms','networks','systems','storage','security','databases','impacts']);
  for(const subject of subjects){
    const bank=c.window.BYTE_BUILD_BANK(subject);
    assert.equal(bank.length,500,subject.id);
    for(const year of [7,8,9,10,11]){
      const questions=bank.filter(q=>q.year===year);
      assert.equal(questions.length,100,`${subject.id}, Year ${year}`);
      assert.equal(new Set(questions.map(q=>q.id)).size,100,`${subject.id}, Year ${year} IDs`);
      assert.ok(questions.every(q=>q.prompt&&q.answer&&q.explanation&&q.difficulty&&q.topic));
    }
  }
});

test('question source retains all BYTE practice subjects',()=>{
  const imported=fs.readFileSync(path.join(root,'question-bank.js'),'utf8');
  for(const id of ['binary','shifts','hex','python','data','logic','algorithms','networks','systems','storage','security','databases','impacts'])assert.ok(imported.includes(`id:'${id}'`));
  assert.match(imported,/function BYTE_BUILD_BANK/);
});

test('source duplicate behavior is measured without inventing extra questions',()=>{
  const c=appContext(),make=vm.runInContext('BYTE_ORIGINAL_SOURCE.makeQuestions',c);
  for(const subject of c.window.BYTE_SUBJECTS){
    for(let level=0;level<3;level++){
      const items=make(subject.id,level,1234+level);
      assert.equal(items.length,100);
      assert.ok(items.every(q=>q.q&&q.a&&q.e));
      assert.ok(new Set(items.map(q=>q.q+'|'+q.a)).size>0);
    }
  }
});

test('question bank audit reports repeat draws and no missing source answers',()=>{
  const report=JSON.parse(execFileSync(process.execPath,[path.join(root,'question-bank-audit.cjs')],{encoding:'utf8'}));
  assert.equal(report.sourceSubjectCount,13);assert.equal(report.staticallyAuthoredQuestions,0);assert.equal(report.totalDraws,6500);assert.ok(report.totalUniquePromptAnswers>1300);assert.deepEqual(report.yearGroups,[7,8,9,10,11]);assert.equal(report.totalExactDuplicateDraws,report.totalDraws-report.totalUniquePromptAnswers);assert.equal(report.missingAnswers,0);assert.equal(report.missingExplanations,0);
});

test('subject question pages expose five separate year groups',()=>{
  const c=appContext();
  for(const subject of c.window.BYTE_SUBJECTS){
    c.location.hash=`#subject/${subject.id}?year=7`;
    c.subjectPage(subject.id);
    assert.match(c.document.querySelector('#view').innerHTML,/Year 7/);assert.match(c.document.querySelector('#view').innerHTML,/Year 8/);assert.match(c.document.querySelector('#view').innerHTML,/Year 9/);assert.match(c.document.querySelector('#view').innerHTML,/Year 10/);assert.match(c.document.querySelector('#view').innerHTML,/Year 11/);
    c.location.hash=`#question/${subject.id}/0?year=9`;c.subjectQuestionPage(subject.id,0);
    assert.match(c.document.querySelector('#view').innerHTML,/Question 1 of (?:[1-9][0-9]?|100)/);
  }
  assert.doesNotMatch(fs.readFileSync(path.join(root,'index.html'),'utf8'),/href="#year\//);
});

test('Practice replaces Learn and lesson pages are removed',()=>{
  const c=appContext(),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(html,/href="#practice" data-route="practice"><i class="nav-icon" data-lucide="book-open-check"/);
  assert.equal((html.match(/class="nav-icon" data-lucide=/g)||[]).length,9);
  assert.ok(html.includes('lucide@0.468.0/dist/umd/lucide.min.js'));
  assert.doesNotMatch(html,/href="#learn"|>Learn</);
  assert.doesNotMatch(html,/learning-lessons\.js/);
  c.location.hash='#practice';c.route();assert.match(c.el('#view').innerHTML,/Choose a subject/);
  c.location.hash='#lesson/y7-binary-place-values';c.route();assert.doesNotMatch(c.el('#view').innerHTML,/Worked example/);
  assert.ok(!fs.existsSync(path.join(root,'learning-lessons.js')));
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
  vm.runInContext("beginPractice('hex',9,true)",c);const first=vm.runInContext('activePractice.questions.map(q=>q.prompt)',c);assert.ok(first.length>0);
  vm.runInContext("beginPractice('hex',9,true)",c);assert.deepEqual(Array.from(vm.runInContext('activePractice.questions.map(q=>q.prompt)',c)),Array.from(first));
  c.skipPractice();assert.equal(vm.runInContext('activePractice.index',c),1);c.returnSkipped(0);assert.equal(vm.runInContext('activePractice.index',c),0);
  assert.match(c.el('#view').innerHTML,/Question 1 of 50/);
});

test('adaptive band steps down for low scores and up after consistent success',()=>{
  const c=appContext();vm.runInContext("state.attempts=Array.from({length:5},(_,i)=>({year:9,topic:'Python',correct:false,at:new Date().toISOString(),subject:'python',questionId:'python-y9-00'+(i+1),answer:'x'}))",c);assert.equal(c.adaptiveYear('python'),8);
  vm.runInContext("state.attempts=Array.from({length:5},(_,i)=>({year:9,topic:'Python',correct:true,at:new Date().toISOString(),subject:'python',questionId:'python-y9-00'+(i+1),answer:'x'}))",c);assert.equal(c.adaptiveYear('python'),10);
  c.subjectPage('python');assert.match(c.el('#view').innerHTML,/Suggested year practice/);
});

test('number conversion and arithmetic remain usable',()=>{
  const c=appContext(),el=c.el,checks=[['b2d','1011','11'],['d2b','13','1101'],['b2h','11110000','F0'],['h2b','2A','101010'],['h2d','2A','42'],['d2h','255','FF']];
  for(const[mode,value,answer]of checks){el('#conversion').value=mode;el('#number').value=value;c.convert();assert.match(el('#conversionResult').innerHTML,new RegExp(answer))}
  el('#binaryA').value='1011';el('#binaryB').value='0011';el('#operation').value='add';el('#bits').value='8';c.arithmetic();assert.match(el('#arithmeticResult').innerHTML,/00001110/);
  el('#operation').value='sub';c.arithmetic();assert.match(el('#arithmeticResult').innerHTML,/00001000/);
});

test('four distinct arcade games integrate binary questions with gameplay',()=>{
 const games=fs.readFileSync(path.join(root,'games.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
 for(const title of ['Byte City Tycoon','Binary Blaster','Firewall Defence','Binary Dungeon'])assert.ok(games.includes(title));
 assert.match(games,/value="binary" selected>Binary basics/);
 assert.match(games,/value="shifts">Binary shifts/);
 assert.match(games,/BYTE_BUILD_BANK\(g\.topic\)/);
 assert.match(games,/filter\(q=>q\.year===g\.year\)/);
 assert.match(games,/function ask\(kind\)/);
 assert.match(games,/function answer\(i\)/);
 assert.match(games,/function tick\(\)/);
 assert.match(games,/function move\(dx,dy\)/);
 assert.match(games,/function spawnTargets\(\)/);
 assert.match(games,/function makeMap\(\)/);
 assert.match(games,/function tycoon\(\)/);
 assert.match(games,/function blaster\(\)/);
 assert.match(games,/function defence\(\)/);
 assert.match(games,/function dungeon\(\)/);
 assert.match(css,/\.tycoon-city/);
 assert.match(css,/\.blaster-field/);
 assert.match(css,/\.defence-board/);
 assert.match(css,/\.dungeon-map/);
 assert.doesNotMatch(games,/All subjects|Python|Hexadecimal/);
});

test('timed quiz marks answers and saves its result',()=>{
  const c=appContext();c.el('#timedSubject').value='python';c.el('#timedYear').value='7';c.beginTimedQuiz();
  const q=vm.runInContext('activeTimed.questions[0]',c);c.el('#timedAnswer').value=q.answer;c.answerTimedQuestion();
  assert.equal(vm.runInContext('activeTimed.score',c),1);for(let i=0;i<9;i++){vm.runInContext('activeTimed.answered=true',c);c.nextTimedQuestion()}vm.runInContext('activeTimed.answered=true',c);c.nextTimedQuestion();assert.match(c.el('#view').innerHTML,/Submit quiz/);c.finishTimedQuiz();
  assert.equal(vm.runInContext('state.quizResults.length',c),1);assert.equal(vm.runInContext('state.quizResults[0].score',c),1);
});

test('timed quiz selects only questions for the chosen exact year',()=>{
  const c=appContext();c.el('#timedSubject').value='hex';c.el('#timedYear').value='10';c.el('#quizCount').value='5';c.el('#quizMode').value='untimed';c.beginTimedQuiz();
  const years=Array.from(vm.runInContext('activeTimed.questions.map(q=>q.year)',c));
  assert.ok(years.length>0);assert.ok(years.every(year=>year===10));
  assert.match(c.el('#view').innerHTML,/Year 10/);
});

test('untimed mixed quiz keeps wrong answers retryable and reviewable',()=>{
  const c=appContext();c.el('#timedSubject').value='mixed';c.el('#timedYear').value='7';c.el('#quizCount').value='5';c.el('#quizMode').value='untimed';c.beginTimedQuiz();
  assert.equal(vm.runInContext('activeTimed.total',c),5);assert.equal(vm.runInContext('activeTimed.timed',c),false);
  const q=vm.runInContext('activeTimed.questions[0]',c);c.el('#timedAnswer').value='wrong';c.answerTimedQuestion();assert.equal(vm.runInContext('activeTimed.answered',c),false);assert.equal(vm.runInContext('activeTimed.score',c),0);
  c.el('#timedAnswer').value=q.answer;c.answerTimedQuestion();assert.equal(vm.runInContext('activeTimed.answered',c),true);assert.equal(vm.runInContext('activeTimed.score',c),1);
  c.skipTimedQuestion();assert.equal(vm.runInContext('activeTimed.index',c),1);assert.match(c.el('#view').innerHTML,/Return to skipped question 1/);c.returnQuizQuestion(0);assert.equal(vm.runInContext('activeTimed.index',c),0);
});


test('practice session restarts when switching between random and fixed order',()=>{
  const c=appContext();
  c.location.hash='#practice/python?year=7';c.practicePage('python');
  assert.equal(vm.runInContext('activePractice.fixed',c),false);
  c.location.hash='#practice/python?year=7&fixed=1';c.practicePage('python');
  assert.equal(vm.runInContext('activePractice.fixed',c),true);
});

test('direct question pages use unique questions and wrap indexes safely',()=>{
  const c=appContext();
  c.location.hash='#question/python/999?year=7';c.subjectQuestionPage('python',999);
  const length=vm.runInContext('activeBank.length',c),index=vm.runInContext('questionIndex',c);
  assert.ok(length>0);assert.ok(index>=0&&index<length);
  assert.equal(length,100);
});

test('custom colour controls apply live and persist a custom palette',()=>{
  const c=appContext();
  c.el('#customAccent').value='#ff6600';
  c.el('#customBackground').value='#182030';
  c.el('#customCard').value='solid';
  c.el('#customBorder').value='55';
  c.el('#customTransparency').value='90';
  c.el('#customBlur').value='8';
  c.el('#customCorner').value='12';
  vm.runInContext('applyCustomTheme()',c);
  assert.equal(c.document.body.dataset.theme,'custom');
  assert.equal(c.document.body.style['--custom-accent'],'#ff6600');
  assert.equal(c.document.body.style['--custom-canvas'],'#182030');
  assert.equal(vm.runInContext('state.settings.custom.card',c),'solid');
  assert.equal(vm.runInContext('state.settings.custom.border',c),55);
  assert.equal(JSON.parse(c.getSaved()).settings.theme,'custom');
});

test('Python syntax highlighting preserves quoted strings and escapes HTML',()=>{
  const c=appContext();
  c.el('#pythonCode').value='name = "BYTE"\nprint(name) # comment\nx = 42';
  vm.runInContext('updateEditorHighlight()',c);
  const output=c.el('#codeHighlight').innerHTML;
  assert.match(output,/tok-string/);
  assert.match(output,/tok-comment/);
  assert.match(output,/tok-number/);
  c.el('#pythonCode').value='<script>alert(1)</script>';
  vm.runInContext('updateEditorHighlight()',c);
  assert.doesNotMatch(c.el('#codeHighlight').innerHTML,/<script>/);
  assert.match(c.el('#codeHighlight').innerHTML,/&lt;script&gt;/);
});

test('Python editor challenge remains active after an unsuccessful run',async()=>{
  const c=appContext();
  c.loadPyodide=async()=>{let stdout=()=>{};return{setStdout:options=>{stdout=options.batched},setStderr(){},setStdin(){},runPythonAsync:async()=>stdout('Not the expected output')}};
  c.el('#pythonCode').value='print("not done")';
  vm.runInContext("activeChallenge='1'",c);
  await vm.runInContext('runPython()',c);
  assert.equal(vm.runInContext('activeChallenge',c),'1');
});




test('attempt history stays within the save validator limit',()=>{
  const c=appContext();
  vm.runInContext("state.attempts=Array.from({length:20000},()=>({year:7,topic:'Python',correct:true,at:new Date().toISOString()}));const q=window.BYTE_BUILD_BANK('python')[0];saveQuestionAttempt(q,'wrong',false)",c);
  assert.equal(vm.runInContext('state.attempts.length',c),20000);
  assert.match(vm.runInContext('state.attempts.at(-1).questionId',c),/^python-y7-[a-f0-9]{8}$/);
  assert.equal(vm.runInContext('validState(state)',c),true);
});

test('fresh installs are not mistaken for having progress during save import',()=>{
  const c=appContext();
  assert.equal(vm.runInContext('hasLocalProgress()',c),false);
  vm.runInContext('state.games.packet.wins=1',c);
  assert.equal(vm.runInContext('hasLocalProgress()',c),true);
});

test('experience points cannot exceed the save validator limit',()=>{
  const c=appContext();
  vm.runInContext('state.xp=9999999;recordActivity(50)',c);
  assert.equal(vm.runInContext('state.xp',c),10000000);
  assert.equal(vm.runInContext('validState(state)',c),true);
});

test('all primary routes render without runtime exceptions',()=>{
  const c=appContext();
  const routes=['#home','#practice','#practice/binary?year=7','#subject/hex?year=8','#question/hex/0?year=8','#timed','#review','#progress','#saves','#games','#game/tycoon','#game/dungeon','#game/space','#game/racing','#tools/binary','#tools/python','#retry/mistakes/0'];
  for(const route of routes){
    c.location.hash=route;
    assert.doesNotThrow(()=>c.route(),route);
    assert.ok(c.el('#view').innerHTML.length>0,route);
  }
});

test('reset appearance leaves practice preferences unchanged',()=>{
  const c=appContext();
  vm.runInContext("state.settings.maxAttempts=3;state.settings.randomize=false;state.settings.theme='forest';state.settings.font='largest'",c);
  c.el('#resetAppearance').listeners.click();
  assert.equal(vm.runInContext('state.settings.theme',c),'dark');
  assert.equal(vm.runInContext('state.settings.font',c),'normal');
  assert.equal(vm.runInContext('state.settings.maxAttempts',c),3);
  assert.equal(vm.runInContext('state.settings.randomize',c),false);
});

test('direct question page exposes a working random-question action',()=>{
  const c=appContext();c.subjectQuestionPage('hex',0);
  assert.match(c.el('#view').innerHTML,/data-action="randomQuestion"/);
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

test('save files export as readable JSON and restore progress across profiles',async()=>{
  const source=appContext();
  vm.runInContext("state.attempts.push({year:7,topic:'Python',correct:true,at:new Date().toISOString(),subject:'python',questionId:'python-y7-00000001',answer:'ok'});state.games.tycoon.cash=520;state.games.packet.wins=2;state.settings.theme='light';state.xp=25;persist()",source);
  await source.exportSave();const encoded=JSON.parse(await source.getDownloaded().text());
  assert.equal(encoded.format,'BYTE-SAVE');assert.equal(encoded.version,4);assert.equal(encoded.payload.xp,25);assert.equal(encoded.payload.games.tycoon.cash,520);
  const target=appContext();target.el('#importFile').files=[{size:1000,text:async()=>JSON.stringify(encoded)}];await target.importSave();
  assert.equal(vm.runInContext('state.games.tycoon.cash',target),520);assert.equal(vm.runInContext('state.games.packet.wins',target),2);assert.equal(vm.runInContext('state.settings.theme',target),'light');assert.equal(vm.runInContext('state.xp',target),25);
});
test('save import rejects invalid files without changing existing progress',async()=>{
  const c=appContext();vm.runInContext('state.xp=123',c);
  c.el('#importFile').files=[{size:1000,text:async()=>'{broken json'}];await c.importSave();
  assert.match(c.el('#importStatus').textContent,/valid JSON/);assert.equal(vm.runInContext('state.xp',c),123);
});

test('progress dashboard reports practice, games, achievements and subject progress',()=>{
  const c=appContext();c.dashboardPage();const html=c.el('#view').innerHTML;
  assert.match(html,/Questions attempted/);assert.match(html,/Game challenges cleared/);assert.match(html,/By subject/);assert.match(html,/Achievements/);
});





test('subject search uses a responsive custom search field', () => {
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(app, /class="subject-search"[\s\S]*?class="search-control"[\s\S]*?data-lucide="search"/);
  assert.match(css, /\.subject-search\s*\{/);
  assert.match(css, /\.search-control\s*\{/);
  assert.match(css, /input\[type=search\][\s\S]*?width:100%/);
});

test('text inputs and labels use consistent full-width stacked layout', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /label:not\(\.check-label\):not\(\.choice\)[\s\S]*?display:block/);
  assert.match(css, /input\[type=search\][\s\S]*?width:100%/);
});

test('Year 7 binary questions and lesson content stay within four-bit foundations',()=>{
  const c=appContext();
  const questions=c.window.BYTE_BUILD_BANK('binary',123).filter(q=>q.year===7);
  assert.ok(questions.length>0);
  assert.ok(questions.every(q=>!/(eight-bit|8-bit|128, 64, 32)/i.test(q.prompt)));
  const lesson=fs.readFileSync(path.join(root,'learning-lessons.js'),'utf8');
  assert.match(lesson,/four-bit number/);
  assert.match(lesson,/place values from left to right are 8, 4, 2 and 1/);
});
test('all thirteen subject generators execute for every year without missing explanations',()=>{
  const c=appContext();
  for(const subject of c.window.BYTE_SUBJECTS){
    const bank=c.window.BYTE_BUILD_BANK(subject.id,123);
    for(const year of [7,8,9,10,11]){
      const questions=bank.filter(q=>q.year===year);
      assert.ok(questions.length>0,subject.id+' Year '+year);
      assert.ok(questions.every(q=>q.prompt&&q.answer!==undefined&&q.explanation),subject.id+' Year '+year);
    }
  }
});

test('font selector offers the original default and multiple font families',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
  assert.match(html,/<option value="sans">DM Sans \(original\)<\/option>/);
  for(const family of ['jetbrains','inter','roboto','open-sans','lato','montserrat','poppins','nunito','source-sans','ibm-plex','ubuntu','atkinson','comic-neue','merriweather','roboto-slab','fira-code','source-code'])assert.ok(html.includes('value="'+family+'"'),family);
  assert.match(css,/body\[data-font-family="sans"\]\{font-family:'DM Sans'/);
  assert.doesNotMatch(css,/body,body \*\:not\(svg\):not\(svg \*\)\{font-family:'JetBrains Mono'/);
});
test('Python runner captures stdout, accepts input and preserves challenge state on failure',()=>{
  const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
  assert.match(app,/runtime\.setStdout\(\{batched:line=>outputLines\.push\(String\(line\)\)\}\)/);
  assert.match(app,/runtime\.setStdin\(\{stdin:/);
  assert.match(app,/outputLines\.join\('\\n'\)/);
  assert.match(app,/setTimeout\(\(\)=>finish\(Error\('Python took too long to load/);
  assert.match(app,/script\.addEventListener\('error'/);
});

test('incorrect practice, subject, timed and review answers never reveal solutions',()=>{
  const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
  const practice=app.slice(app.indexOf('function checkPracticeAnswer()'),app.indexOf('function showPracticeHint()'));
  const subject=app.slice(app.indexOf('function checkSubjectAnswer()'),app.indexOf('function timedPage()'));
  const retry=app.slice(app.indexOf('function submitRetryAnswer()'),app.indexOf('function checkSubjectAnswer()'));
  const timed=app.slice(app.indexOf('function answerTimedQuestion()'),app.indexOf('function nextTimedQuestion()'));
  for(const handler of [practice,subject,retry,timed]){
    assert.doesNotMatch(handler,/q\.answer|r\.q\.answer|Correct answer:|Answer:/i);
    assert.match(handler,/Not quite/);
  }
  assert.match(practice,/Try again/);
  assert.match(retry,/Try again/);
  assert.match(timed,/Try again/);
});
test('wrong answers cannot exhaust attempts or lock practice questions',()=>{
  const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
  const practice=app.slice(app.indexOf('function renderPractice('),app.indexOf('function checkPracticeAnswer()'));
  const check=app.slice(app.indexOf('function checkPracticeAnswer()'),app.indexOf('function showPracticeHint()'));
  const timed=app.slice(app.indexOf('function answerTimedQuestion()'),app.indexOf('function nextTimedQuestion()'));
  assert.doesNotMatch(practice,/state\.settings\.maxAttempts|locked\?btn/);
  assert.doesNotMatch(check,/maxAttempts|exhausted/);
  assert.doesNotMatch(timed,/maxAttempts|exhausted/);
});


test('BYTE arcade exposes four rebuilt binary-first games and preserves the existing routes',()=>{
 const games=fs.readFileSync(path.join(root,'games.js'),'utf8');
 for(const title of ['Overflow','Carry Chain','Shift Sprint','Bit Heist'])assert.ok(games.includes(title),title);
 for(const id of ['tycoon','blaster','defence','dungeon'])assert.ok(games.includes(id),id);
 assert.match(games,/window\.gamesPage=home/);
 assert.match(games,/window\.gamePage=id/);
 assert.match(games,/window\.BYTE_ARCADE_TESTS/);
});

test('arcade binary engine uses bounded year-specific registers and deterministic seeded challenges',()=>{
 const games=fs.readFileSync(path.join(root,'games.js'),'utf8');
 assert.match(games,/7:\{width:4,max:15/);
 assert.match(games,/8:\{width:8,max:255/);
 assert.match(games,/function rng\(seed\)/);
 assert.match(games,/function makeChallenge\(year,topic,random\)/);
 assert.match(games,/function binary\(n,w\)/);
 assert.match(games,/function bits\(n\)/);
 assert.match(games,/shiftLeft:\(n,width\)=>\(n\*2\)&/);
 assert.match(games,/shiftRight:n=>Math\.floor\(n\/2\)/);
});

test('arcade games use direct gameplay actions rather than modal quiz interruptions',()=>{
 const games=fs.readFileSync(path.join(root,'games.js'),'utf8');
 for(const action of ['ofire','ccommit','scross','hunlock'])assert.ok(games.includes(action),action);
 assert.match(games,/function fireOverflow\(\)/);
 assert.match(games,/function commitCarry\(\)/);
 assert.match(games,/function crossGate\(\)/);
 assert.match(games,/function unlockHeist\(\)/);
 assert.doesNotMatch(games,/arcadeQuestionModal|function ask\(/);
});

test('arcade input, lifecycle, activity and personal-best persistence are wired',()=>{
 const games=fs.readFileSync(path.join(root,'games.js'),'utf8');
 assert.match(games,/addEventListener\('click'/);
 assert.match(games,/addEventListener\('keydown'/);
 assert.match(games,/addEventListener\('visibilitychange'/);
 assert.match(games,/recordActivity\(5\)/);
 assert.match(games,/persist\(\)/);
 assert.match(games,/byte\.arcade\.v2/);
 assert.match(games,/function updateBest\(score\)/);
 assert.match(games,/function pause\(\)/);
 assert.match(games,/function finish\(won\)/);
});

test('arcade stylesheet is scoped and includes responsive game layouts',()=>{
 const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
 assert.match(css,/\.byte-arcade-v2\s*\{/);
 for(const selector of ['.overflow-field','.adder-columns','.sprint-track','.heist-map','.bit-switch'])assert.ok(css.includes(selector),selector);
 assert.match(css,/@media\(max-width:720px\)[\s\S]*?\.byte-arcade-v2/);
});


test('arcade binary arithmetic and seeded challenges are correct and bounded',()=>{
 const source=fs.readFileSync(path.join(root,'games.js'),'utf8');
 const context={
  window:{BYTE_BUILD_BANK:()=>[] ,addEventListener:()=>{}},
  document:{addEventListener:()=>{},hidden:false},
  localStorage:{getItem:()=>null,setItem:()=>{}},
  location:{hash:'#games'},
  requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},
  Math,Date,Number,JSON,console
 };
 vm.createContext(context);
 vm.runInContext(source,context);
 const api=context.window.BYTE_ARCADE_TESTS;
 assert.equal(api.binary(13,4),'1101');
 assert.equal(api.fromBinary('1101'),13);
 assert.ok(Number.isNaN(api.fromBinary('1201')));
 assert.equal(api.shiftLeft(9,4),2);
 assert.equal(api.shiftRight(9),4);
 assert.equal(api.validateAddition(7,8,4,15),true);
 assert.equal(api.validateAddition(7,8,4,14),false);
 for(const year of [7,8,9,10,11]){
  const a=api.createChallenge(year,'binary',12345);
  const b=api.createChallenge(year,'binary',12345);
  assert.equal(a.a,b.a);
  assert.equal(a.b,b.b);
  assert.ok(a.a>=0&&a.a<=api.yearConfig[year].max);
  assert.ok(a.b>=0&&a.b<=api.yearConfig[year].max-a.a);
 }
});
