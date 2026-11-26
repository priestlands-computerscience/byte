const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'learning-data.js'),'utf8');
const context={window:{}};
vm.createContext(context);
vm.runInContext(source,context);
const make=vm.runInContext('BYTE_ORIGINAL_SOURCE.makeQuestions',context);
const report={sourceSubjectCount:context.window.BYTE_SUBJECTS.length,staticallyAuthoredQuestions:0,sourceSubjects:[],totalDraws:0,totalUniquePromptAnswers:0,totalExactDuplicateDraws:0,missingAnswers:0,missingExplanations:0,seed:1234};
for(const subject of context.window.BYTE_SUBJECTS){
  const bands=[];
  for(let level=0;level<3;level++){
    const questions=make(subject.id,level,report.seed+level),unique=new Set(questions.map(q=>q.q+'|'+q.a)),templates=new Set(questions.map(q=>q.q.replace(/\b(?:0b[01]+|0x[0-9A-F]+|[01]{4,}|[0-9]+|[A-F0-9]{2,})\b/g,'#').toLowerCase().replace(/\s+/g,' ').trim()));
    bands.push({yearBand:['Years 7–8','Years 9–10','Year 11'][level],draws:questions.length,uniquePromptAnswers:unique.size,duplicateDraws:questions.length-unique.size,distinctPromptTemplates:templates.size});
    report.totalDraws+=questions.length;report.totalUniquePromptAnswers+=unique.size;report.totalExactDuplicateDraws+=questions.length-unique.size;
    report.missingAnswers+=questions.filter(q=>!q.a).length;report.missingExplanations+=questions.filter(q=>!q.e).length;
  }
  report.sourceSubjects.push({id:subject.id,name:subject.name,bands});
}
process.stdout.write(JSON.stringify(report,null,2)+'\n');
