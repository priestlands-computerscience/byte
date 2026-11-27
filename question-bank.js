/* BYTE original question source. Copied from the user's BYTE/script.js. */
const BYTE_ORIGINAL_SOURCE = (() => {
const topics=[
 {id:'binary',name:'Binary basics & addition',icon:'01',desc:'Convert between binary and decimal, then practise adding binary numbers.'},
 {id:'shifts',name:'Binary shifts',icon:'⇆',desc:'Shift bits left and right and understand what happens to the value.'},
 {id:'hex',name:'Hexadecimal',icon:'16',desc:'Practise base 16 and convert between denary, binary and hexadecimal.'},
 {id:'python',name:'Python',icon:'Py',desc:'Read code, spot syntax mistakes, predict output and understand logic.'},
 {id:'data',name:'Data representation',icon:'▤',desc:'Bits, bytes, character sets, image and sound representation.'},
 {id:'logic',name:'Logic gates',icon:'AND',desc:'Boolean logic, truth tables and combining logic gates.'},
 {id:'algorithms',name:'Algorithms',icon:'ƒ',desc:'Sequence, selection, iteration, searching and tracing code.'},
 {id:'networks',name:'Networks & security',icon:'◎',desc:'Network hardware, protocols, threats and keeping systems secure.'}
];
const levels=['Beginner · Year 7–8','Intermediate · Year 9–10','Advanced · Year 11'];
function toBin(n){return n.toString(2)}
function toHex(n){return n.toString(16).toUpperCase()}
// Deterministic seeded PRNG (mulberry32). Same seed -> same sequence.
function createRng(seed){let t=seed>>>0;return function(){t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}}
function shuffle(arr,rng){for(let i=arr.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
// Build one validated question for a topic/level using rng for fresh values each attempt.
function genQuestion(id,level,rng){
 let a=1+Math.floor(rng()*[40,75,120][level]),b=1+Math.floor(rng()*[30,50,80][level]),q,ans,exp;
 if(id==='binary'){
  let mode=Math.floor(rng()*5);
  if(mode===0){q=`Convert ${a} from denary (decimal) to 8-bit binary.`;ans=toBin(a).padStart(8,'0');exp=`${a} in binary is ${ans}.`}
  else if(mode===1){let n=(a*3)%256;q=`Convert ${toBin(n).padStart(8,'0')} from binary to denary.`;ans=String(n);exp=`The place values add to ${n}.`}
  else if(mode===2){a=Math.min(127,a);b=Math.min(127,b);q=`Add these binary numbers:\n${toBin(a).padStart(8,'0')} + ${toBin(b).padStart(8,'0')}`;ans=toBin(a+b).padStart(8,'0');exp=`${a} + ${b} = ${a+b}, which is ${ans} in binary.`}
  else if(mode===3){let n=(a*5)%256;q=`What denary value does ${toBin(n).padStart(8,'0')} represent?`;ans=String(n);exp=`${n} is the denary value.`}
  else{let n=(a+b)%256;q=`Write ${n} as binary (8 bits).`;ans=toBin(n).padStart(8,'0');exp=`${n} = ${ans}.`}
 }else if(id==='shifts'){
  let n=1+Math.floor(rng()*[15,30,45][level]),bits=toBin(n).padStart(8,'0'),right=Math.floor(rng()*2)===1,steps=level===0?1:1+Math.floor(rng()*Math.min(2,level));
  let res=right?(n>>steps):(n<<steps)&255;
  q=`Shift ${bits} ${right?'right':'left'} by ${steps} bit${steps>1?'s':''}.\nGive the 8-bit result.`;ans=toBin(res).padStart(8,'0');exp=`A logical ${right?'right':'left'} shift by ${steps} gives ${ans}. Bits shifted out are lost.`
 }else if(id==='hex'){
  let mode=Math.floor(rng()*4),n=(a*7+b*3)%[64,128,256][level];
  if(mode===0){q=`Convert denary ${n} to hexadecimal.`;ans=toHex(n);exp=`${n} in hexadecimal is ${ans}.`}
  else if(mode===1){let h=toHex(n);q=`Convert hexadecimal ${h} to denary.`;ans=String(n);exp=`${h} = ${n} in denary.`}
  else if(mode===2){q=`Convert binary ${toBin(n).padStart(8,'0')} to hexadecimal.`;ans=toHex(n).padStart(2,'0');exp=`Split into nibbles: ${toBin(n).padStart(8,'0')} = ${ans}.`}
  else{let h=toHex(n).padStart(2,'0');q=`Convert hexadecimal ${h} to 8-bit binary.`;ans=toBin(n).padStart(8,'0');exp=`Each hex digit represents four bits, giving ${ans}.`}
 }else if(id==='logic'){
  let mode=Math.floor(rng()*4),x=Math.floor(rng()*2),y=Math.floor(rng()*2);
  if(mode===0){q=`A AND gate has inputs ${x} and ${y}. What is its output?`;ans=String(x&&y?1:0);exp='AND is 1 only when both inputs are 1.'}
  else if(mode===1){q=`A OR gate has inputs ${x} and ${y}. What is its output?`;ans=String(x||y?1:0);exp='OR is 1 when at least one input is 1.'}
  else if(mode===2){q=`A NOT gate has input ${x}. What is its output?`;ans=String(x?0:1);exp='NOT reverses the input: 0 becomes 1 and 1 becomes 0.'}
  else{q=`An XOR gate has inputs ${x} and ${y}. What is its output?`;ans=String(x!==y?1:0);exp='XOR is 1 when the two inputs are different.'}
 }else if(id==='data'){
  let mode=Math.floor(rng()*5),n=8+Math.floor(rng()*[80,160,240][level]);
  if(mode===0){q=`How many bits are in ${n} bytes?`;ans=String(n*8);exp='There are 8 bits in every byte.'}
  else if(mode===1){q=`How many bytes are in ${n*8} bits?`;ans=String(n);exp='Divide the number of bits by 8 to get bytes.'}
  else if(mode===2){let depth=[1,2,4,8][Math.floor(rng()*4)];q=`An image has 100 pixels and uses ${depth} bit${depth===1?'':'s'} per pixel. How many bits are needed for the raw pixel data?`;ans=String(100*depth);exp='Image size in bits = width × height × colour depth. Here there are 100 pixels.'}
  else if(mode===3){let rate=[10,20,40][level]*(1+Math.floor(rng()*3)),seconds=1+Math.floor(rng()*4);q=`Uncompressed mono sound is sampled at ${rate} samples per second for ${seconds} seconds, using 8 bits per sample. How many bits are stored?`;ans=String(rate*seconds*8);exp='Sound size in bits = sample rate × duration × bit depth × number of channels.'}
  else{q=`Which character encoding is designed to represent characters from many writing systems?`;ans='Unicode';exp='Unicode supports characters from a wide range of languages and symbol sets.'}
 }else if(id==='algorithms'){
  let mode=Math.floor(rng()*5),n=2+Math.floor(rng()*[8,8,8][level]);
  if(mode===0){q=`What is the name for running instructions one after another in order?`;ans='sequence';exp='Sequence means instructions run in order.'}
  else if(mode===1){q=`Which programming construct makes a decision using a condition?`;ans='selection';exp='Selection chooses which path to follow, often using if and else.'}
  else if(mode===2){q=`Which programming construct repeats instructions?`;ans='iteration';exp='Iteration means repetition, usually using a loop.'}
  else if(mode===3){q=`A linear search checks ${n} items and finds the target in the final position. How many items are checked?`;ans=String(n);exp='A linear search checks each item in order until it finds the target.'}
  else{q=`A binary search is only suitable when the list is what?`;ans='sorted';exp='Binary search relies on the items being in sorted order so it can discard half the list each step.'}
 }else if(id==='networks'){
  let items=[
   ['Which device connects different networks together?','router','A router forwards data between networks.'],
   ['What does DNS translate domain names into?','IP addresses','DNS looks up the IP address associated with a domain name.'],
   ['What type of network covers a small geographical area, such as a school?','LAN','A LAN is a local area network.'],
   ['What type of attack tries to trick someone into revealing private information?','phishing','Phishing messages impersonate trusted sources to steal information.'],
   ['Which protocol is commonly used to transfer web pages securely?','HTTPS','HTTPS is the secure, encrypted version of HTTP.'],
   ['What does a switch commonly connect within a local network?','devices','A switch forwards data between devices on the same LAN.']
  ][Math.floor(rng()*6)];q=items[0];ans=items[1];exp=items[2];
 }else{
  let templates=[
   [`What does print("Hi") display?`,'Hi','print displays the text inside the brackets.'],
   [`Which symbol is used for equality comparison in Python?`,'==','Use == to compare values. A single = assigns a value.'],
   [`What is the output of: print(3 + 4 * 2)`,'11','Multiplication happens before addition, so 3 + 8 = 11.'],
   [`Which keyword starts a conditional statement?`,'if','if starts a conditional statement.'],
   [`What data type is the value True?`,'bool','True is a Boolean value, with type bool.'],
   [`What does len("school") return?`,'6','There are six characters in school.'],
   [`Which loop is commonly used to repeat a known number of times?`,'for','A for loop iterates over a sequence or range.'],
   [`What is the first index of a Python list?`,'0','Python sequences use zero-based indexing.'],
   [`What does int("12") produce?`,'12','int converts the string "12" to the integer 12.'],
   [`What keyword sends a value back from a function?`,'return','return sends a result back to the code that called the function.']
  ];
  const beginnerNumber=1+Math.floor(rng()*12),beginnerOther=1+Math.floor(rng()*8),beginnerName=['Sam','Alex','Mia','Kai'][Math.floor(rng()*4)];
  const beginnerTemplates=[
   [`What does print("Hello") display?`,'Hello','print displays the text inside the quotation marks.'],
   [`What is the value of score after this line?\nscore = ${beginnerNumber}` ,String(beginnerNumber),'The assignment stores the number in the score variable.'],
   [`What is the output?\nprint(${beginnerNumber} + ${beginnerOther})`,String(beginnerNumber+beginnerOther),'The plus operator adds the two numbers.'],
   [`Which symbol starts a comment in Python?`,'#','A hash symbol starts a single-line comment.'],
   [`What data type is the value True?`,'bool','True is a Boolean value.'],
   [`What is the output?\nname = "${beginnerName}"\nprint(name)`,beginnerName,'The print statement displays the value stored in name.'],
   [`What is the output?\nprint(${beginnerNumber} * 2)`,String(beginnerNumber*2),'The multiplication operator doubles the number.'],
   [`Which command displays text on the screen?`,'print()','print() displays text or values.']
  ];
  const intermediateTemplates=[
   [`Which symbol checks whether two values are equal in Python?`,'==','Two equals signs compare values. A single equals sign assigns a value.'],
   [`What does len("cat") return?`,'3','The word cat contains three characters.'],
   [`Which keyword starts a decision in Python?`,'if','if begins a conditional statement.'],
   [`Which loop is useful for going through each item in a list?`,'for','A for loop visits items in a sequence.'],
   [`What is the first index in a Python list?`,'0','Python list indexes start at zero.']
  ];
  let pool=level===0?beginnerTemplates:level===1?intermediateTemplates:templates;
  let t=pool[Math.floor(rng()*pool.length)];q=t[0];ans=t[1];exp=t[2];
  if(level===1){let n=2+Math.floor(rng()*10);if(Math.floor(rng()*3)===0){q=`What is the output?\nx = ${n}\nif x > 5:\n    print("A")\nelse:\n    print("B")`;ans=n>5?'A':'B';exp='The condition checks whether x is greater than 5.'}else if(Math.floor(rng()*2)===1){q=`What is the output?\nfor i in range(${n}):\n    print(i, end=" ")`;ans=Array.from({length:n},(_,j)=>j).join(' ');exp=`range(${n}) produces 0 up to ${n-1}.`}else{q=`A list is: nums = [4, 7, 9]. What is nums[1]?`;ans='7';exp='List indexes start at zero, so nums[1] is the second item.'}}
  if(level===2){let n=2+Math.floor(rng()*8);if(Math.floor(rng()*3)===0){q=`What is the output?\ndef calc(x):\n    return x * 2 + 1\nprint(calc(${n}))`;ans=String(n*2+1);exp='The function doubles x, then adds one.'}else if(Math.floor(rng()*2)===1){q=`What is the output?\nvalues = [2, 4, 6]\nvalues.append(${n})\nprint(len(values))`;ans='4';exp='append adds one item, so the list has four items.'}else{q=`What is the output?\ntotal = 0\nfor n in range(1, ${n+1}):\n    total += n\nprint(total)`;ans=String(n*(n+1)/2);exp='The loop adds every integer from 1 to '+n+'.'}}
  }
 return {q,a:ans,e:exp};
}
// Build a set of 100 questions for a topic/level. Values are regenerated with a fresh
// seed (randon per attempt), and the order is shuffled. Duplicates are avoided where a
// topic has enough variance; fixed-pool topics (e.g. networks) cycle when exhausted,
// so the call always terminates and still returns a full set.
function makeQuestions(id,level,seed){
 if(seed===undefined)seed=(Math.random()*4294967295)>>>0;
 let rng=createRng(seed),arr=[],used=new Set();
 for(let i=0;i<100;i++){
  let item,key=null,tries=0;
  do{item=genQuestion(id,level,rng);key=item.q+'|'+item.a;tries++}while(used.has(key)&&tries<10);
  used.add(key);arr.push(item);
 }
 shuffle(arr,rng);
 return arr;
}
return {topics,levels,makeQuestions};
})();
const BYTE_SOURCE_SUBJECTS=BYTE_ORIGINAL_SOURCE.topics.map(t=>({id:t.id,name:t.name,desc:t.desc,focus:[[7,8,9,10,11].map(()=>t.name),[7,8,9,10,11].map(()=>t.desc)]}));
function BYTE_BUILD_BANK(subject,seed){
 const topic=typeof subject==='string'?subject:subject.id;
 const source=BYTE_ORIGINAL_SOURCE.topics.find(t=>t.id===topic);
 if(!source)return [];
 return [0,1,2].flatMap(level=>{
  const generated=BYTE_ORIGINAL_SOURCE.makeQuestions(topic,level,seed===undefined?undefined:(seed+level*2654435761)>>>0);
  const years=level===0?[7,8]:level===1?[9,10]:[11];
  return years.flatMap((year,yearIndex)=>{
   const slice=level===2?generated:generated.slice(yearIndex*50,(yearIndex+1)*50);
   return slice.map((q,i)=>{
    let hash=2166136261;for(const c of `${topic}|${year}|${q.q}|${q.a}`)hash=Math.imul(hash^c.charCodeAt(0),16777619);
    const label=year===7?'Introductory':year===8?'Foundation':year===9?'Developing':year===10?'Secure':'GCSE practice';
    return {id:`${topic}-y${year}-${(hash>>>0).toString(16).padStart(8,'0')}`,subject:topic,year,topic:source.name,difficulty:`${label} · Year ${year}`,type:'short',prompt:q.q,answer:q.a,explanation:q.e};
   });
  });
 });
}
window.BYTE_SUBJECTS=BYTE_SOURCE_SUBJECTS;
window.BYTE_BUILD_BANK=BYTE_BUILD_BANK;
