const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'question-bank.js'),'utf8');
const context={window:{}};
vm.createContext(context);
vm.runInContext(source,context);
const build=vm.runInContext('BYTE_BUILD_BANK',context);
const report={sourceSubjectCount:context.window.BYTE_SUBJECTS.length,staticallyAuthoredQuestions:0,sourceSubjects:[],yearGroups:[7,8,9,10,11],totalDraws:0,totalUniquePromptAnswers:0,totalExactDuplicateDraws:0,missingAnswers:0,missingExplanations:0,seed:1234};
for(const subject of context.window.BYTE_SUBJECTS){
  const years=[];
  const bank=build(subject.id,report.seed);
  for(const year of report.yearGroups){
    const questions=bank.filter(q=>q.year===year);
    const unique=new Set(questions.map(q=>q.prompt+'|'+q.answer));
    years.push({year,draws:questions.length,uniquePromptAnswers:unique.size,duplicateDraws:questions.length-unique.size});
    report.totalDraws+=questions.length;
    report.totalUniquePromptAnswers+=unique.size;
    report.totalExactDuplicateDraws+=questions.length-unique.size;
    report.missingAnswers+=questions.filter(q=>!q.answer).length;
    report.missingExplanations+=questions.filter(q=>!q.explanation).length;
  }
  report.sourceSubjects.push({id:subject.id,name:subject.name,years});
}
process.stdout.write(JSON.stringify(report,null,2)+'\n');
