const BYTE_ORIGINAL_SOURCE = (() => {
const topics = [
  {id:'binary',name:'Binary basics & addition',icon:'01',desc:'Build confidence with binary place values, conversion and addition.',focus:['Four-bit place values and binary numbers from 0 to 15.','Eight-bit numbers, denary conversion and simple binary addition.','Eight-bit conversion, addition, overflow and binary shifts.','GCSE number representation, hexadecimal links and two’s complement.','GCSE exam-style binary calculations, shifts and signed integers.']},
  {id:'shifts',name:'Binary shifts',icon:'⇆',desc:'Understand how shifting binary digits changes a number.',focus:['Doubling and halving small numbers; visual place-value patterns.','Introductory one-place shifts using four-bit patterns.','Left and right shifts using eight-bit values.','Logical shifts, overflow and links to multiplication and division.','GCSE shift questions with worked calculations and edge cases.']},
  {id:'hex',name:'Hexadecimal',icon:'16',desc:'Learn how hexadecimal relates to binary and denary.',focus:['Number bases and place value; hexadecimal is not assumed.','Why base 16 is useful; recognise hexadecimal digits A to F.','Convert between denary, binary and hexadecimal using nibbles.','Use hexadecimal in memory addresses, colour codes and data.','GCSE conversions and applied hexadecimal questions.']},
  {id:'python',name:'Python',icon:'Py',desc:'Read code, predict output and build programming skills.',focus:['print(), simple variables, strings and arithmetic.','Input, variables, selection and simple counted loops.','Selection, iteration, lists, Boolean conditions and functions.','Procedures, parameters, arrays/lists, validation and testing.','GCSE trace tables, modular code, data structures and debugging.']},
  {id:'data',name:'Data representation',icon:'▤',desc:'Explore bits, bytes, text, images, sound and file sizes.',focus:['Bits, simple bytes language, file types and tiny pixel patterns.','Bits and bytes, character encoding and basic image pixels.','ASCII, Unicode, image resolution, colour depth and sound basics.','Image/sound file-size calculations, compression and storage units.','GCSE representation, metadata, compression and calculation questions.']},
  {id:'logic',name:'Logic gates',icon:'AND',desc:'Understand Boolean logic, gates and truth tables.',focus:['Simple AND, OR and NOT gate ideas with 0 and 1 inputs.','Complete small truth tables and understand gate symbols.','AND, OR, NOT and XOR truth tables and combined logic.','Boolean expressions, NAND/NOR and multi-gate circuits.','GCSE truth tables, Boolean expressions and circuit evaluation.']},
  {id:'algorithms',name:'Algorithms',icon:'ƒ',desc:'Practise sequencing, selection, iteration, searching and sorting.',focus:['Step-by-step instructions, sequence and simple debugging.','Flowcharts, selection, repetition and tracing short algorithms.','Decomposition, abstraction, linear search and simple sorting.','Binary search, bubble/merge sort, trace tables and efficiency.','GCSE algorithm design, trace tables, validation and evaluation.']},
  {id:'networks',name:'Networks & security',icon:'◎',desc:'Learn how networks work and how to keep data secure.',focus:['What networks are, LANs, internet use and strong passwords.','Routers, switches, wired/wireless links and basic protocols.','IP/MAC addresses, DNS, HTTP/HTTPS, threats and protection.','Network layers, packet switching, encryption and cyber threats.','GCSE network architecture, protocols, security and scenario questions.']}
];
const levels=['Year 7 foundation','Year 8 developing','Year 9 secure','Year 10 GCSE','Year 11 GCSE exam practice'];
const names=['Ava','Noah','Mia','Leo','Sam','Zara','Kai','Amir','Ella','Theo'];
function rngFor(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let x=t;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(16).padStart(8,'0')}
function binary(n,width){return n.toString(2).padStart(width,'0')}
function hex(n){return n.toString(16).toUpperCase()}
function item(q,a,e){return {q,a:String(a),e}}
function generate(id,year,r,i){
 const n=()=>1+Math.floor(r()*Math.min(240,year*17+12));
 const a=n(),b=n(),name=names[i%names.length],v=i+1;
 if(id==='binary'){
  if(year===7){
   const x=(i*7+3)%16,y=(i*5+1)%8;
   if(i%3===0)return item('Convert '+x+' denary to a four-bit binary number.',binary(x,4),x+' is made from the four place values 8, 4, 2 and 1.');
   if(i%3===1)return item('What denary value is represented by '+binary(x,4)+'?',x,'Add the place values where the digit is 1.');
   return item('Add these four-bit binary numbers: '+binary(y,4)+' + '+binary((i*3+2)%8,4)+'.',binary(y+(i*3+2)%8,4), 'Add the denary values, then convert the total back to four-bit binary.');
  }
  const width=8,x=year===8?(i*13+9)%256:year===9?(i*29+17)%256:(i*47+31)%256,y=(i*11+5)%Math.max(2,Math.min(128,year*7));
  if(year===8)return i%2?item('Convert the eight-bit number '+binary(x,8)+' to denary.',x,'Use the place values 128, 64, 32, 16, 8, 4, 2 and 1.'):item('Write '+x+' in denary as an eight-bit binary number.',binary(x,8),'An eight-bit number has eight binary digits.');
  if(year===9)return i%3===0?item('Add '+binary(x,8)+' and '+binary(y,8)+' as eight-bit binary numbers.',binary(x+y,9), 'Convert each value, add them, then convert the total. The ninth digit shows a carry beyond eight bits.'):i%3===1?item('Convert '+binary(x,8)+' from binary to denary.',x,'Add the place values for every 1 bit.'):item('What is the eight-bit binary representation of denary '+x+'?',binary(x,8),'Use the eight place values from 128 down to 1.');
  if(year===10)return i%3===0?item('Convert denary '+x+' to hexadecimal.',hex(x), 'Divide into groups of four bits, or divide by 16.'):i%3===1?item('What is '+binary(x,8)+' in denary?',x,'Add the place values represented by 1 bits.'):item('Represent denary '+(i%2?-(1+(x%127)):x%128)+' as an eight-bit two’s complement number.',binary(i%2?256-(1+(x%127)):x%128,8),'For a negative value, invert the positive bits and add 1.');
  return i%4===0?item('An eight-bit unsigned value is '+binary(x,8)+'. What is its denary value?',x,'Add the active binary place values.'):i%4===1?item('Convert hexadecimal '+hex(x)+' to eight-bit binary.',binary(x,8),'Each hexadecimal digit corresponds to four binary bits.'):i%4===2?item('Calculate '+binary(x,8)+' + '+binary(y,8)+' and give the nine-bit result.',binary(x+y,9),'Add the denary values and convert the result to nine bits.'):item('What is the result of shifting '+binary(x,8)+' left by one place, keeping eight bits?',binary((x*2)&255,8),'A left shift by one place doubles the value; any bit shifted beyond the width is lost.');
 }
 if(id==='shifts'){
  if(year===7)return item('If '+a+' is doubled, what is the answer? (This is the idea behind a left shift.)',a*2,'Doubling a value is the basic idea behind shifting left.');
  const width=year===8?4:8,x=year===8?(i*3+2)%16:(i*17+11)%256,steps=year>=10?1+(i%3):1;
  if(year===8)return i%2?item('What is '+x+' doubled?',x*2,'Doubling is the arithmetic idea represented by a one-place left shift.'):item('What is '+x+' halved using whole-number division?',Math.floor(x/2),'Halving is the arithmetic idea represented by a one-place right shift.');
  return i%2?item('Shift '+binary(x,width)+' left by '+steps+' bit(s). Give the '+width+'-bit result.',binary((x<<steps)&((1<<width)-1),width),'A left shift moves bits towards the most significant end; bits shifted out are lost.'):item('Shift '+binary(x,width)+' right by '+steps+' bit(s). Give the '+width+'-bit result.',binary(x>>>steps,width),'A logical right shift moves bits towards the least significant end and fills with zeroes.');
 }
 if(id==='hex'){
  if(year===7)return i%2?item('How many different digits are used in the denary number system?',10,'Denary uses the ten digits 0 to 9.'):item('What is the value of the 1 in the tens column of '+(10+(i%9))+'?',10,'The tens column represents groups of ten.');
  if(year===8)return i%2?item('How many different symbols are used in hexadecimal?',16,'Hexadecimal is base 16.'):item('Which hexadecimal digit represents the denary value '+(10+i%6)+'?',String.fromCharCode(65+i%6),'A, B, C, D, E and F represent 10 to 15.');
  const x=year===9?(i*23+19)%256:(i*41+37)%4096;
  if(i%3===0)return item('Convert denary '+x+' to hexadecimal.',hex(x),'Repeatedly divide by 16, or convert each four-bit group.');
  if(i%3===1)return item('Convert hexadecimal '+hex(x)+' to denary.',x,'Multiply each digit by its place value in base 16.');
  return item('Convert binary '+binary(x,year===9?8:12)+' to hexadecimal.',hex(x),'Split the binary number into groups of four bits.');
 }
 if(id==='python'){
  const x=1+(i*7)%20,y=1+(i*5)%12;
  if(year===7){const mode=i%5;if(mode===0)return item('What does print("'+name+'") display?',name,'print() displays the text inside the quotation marks.');if(mode===1)return item('What value is stored in score after this line?\nscore = '+x,x,'The equals sign assigns a value to a variable.');if(mode===2)return item('What is the output of print('+x+' + '+y+')?',x+y,'The plus operator adds the two numbers.');if(mode===3)return item('Which Python command displays a message on the screen?','print()','print() displays text or values.');return item('What data type is the text "'+name+'"?','string','Text values are strings in Python.');}
  if(year===8){if(i%4===0)return item('What is the output?\nname = "'+name+'"\nprint(name)',name,'The variable stores a string, and print displays it.');if(i%4===1)return item('What is the output?\nnumber = '+x+'\nprint(number * 2)',x*2,'The multiplication operator doubles the value.');if(i%4===2)return item('What keyword begins a decision in Python?','if','if starts a selection statement.');return item('How many times does range('+x+') repeat a for loop?',x,'range(x) produces x values, starting at zero.');}
  if(year===9){if(i%4===0)return item('What is the output?\nvalues = [2, 4, '+x+']\nprint(values[2])',x,'List indexes start at zero, so index 2 is the third item.');if(i%4===1)return item('What is the output?\nscore = '+x+'\nif score >= 10:\n    print("Pass")\nelse:\n    print("Retry")',x>=10?'Pass':'Retry','Evaluate the condition before choosing the branch.');if(i%4===2)return item('What is the output?\ntotal = 0\nfor n in range(1, '+(y+1)+'):\n    total += n\nprint(total)',y*(y+1)/2,'The loop adds every integer from 1 to '+y+'.');return item('Which keyword sends a result back from a function?','return','return sends a value to the code that called the function.');}
  if(year===10)return i%3===0?item('What is the output?\ndef calculate(value):\n    return value * 3\nprint(calculate('+x+'))',x*3,'The function receives a parameter and returns three times its value.'):i%3===1?item('A list contains '+x+' values. What is the index of its final item?',x-1,'Python list indexes start at zero.'):item('Which data structure stores multiple values in an ordered sequence?','list','A list stores an ordered collection of values.');
  return i%3===0?item('Trace this code. What is printed?\ntotal = 0\nfor value in range(1, '+(x+1)+'):\n    total += value\nprint(total)',x*(x+1)/2,'Trace each loop iteration and update total.'):i%3===1?item('A function has parameters x and y. What is the value returned by x + y when x='+x+' and y='+y+'?',x+y,'Substitute the argument values into the expression.'):item('Which test checks that a value is within an allowed inclusive range?','range check','A range check validates that a value is between a minimum and maximum.');
 }
 if(id==='data'){
  if(year===7)return i%3===0?item('How many bits are in one byte?',8,'One byte contains eight bits.'):i%3===1?item('A simple image uses one bit per pixel. How many bits are needed for '+(i+4)+' pixels?',i+4,'Multiply the number of pixels by the bits per pixel.'):item('Which is usually larger: a kilobyte or a byte?','kilobyte','A kilobyte contains many bytes.');
  if(year===8)return i%3===0?item('How many bits are in '+(x)+' bytes?',x*8,'Multiply the number of bytes by eight.'):i%3===1?item('An image is 4 pixels wide and '+(1+i%4)+' pixels high. How many pixels does it contain?',4*(1+i%4),'Multiply width by height.'):item('Which character encoding is commonly used for basic English letters and symbols?','ASCII','ASCII assigns numeric codes to characters.');
  if(year===9)return i%3===0?item('An image is '+(4+i%7)+' pixels wide and '+(3+i%5)+' pixels high. At 8 bits per pixel, how many bits are needed?',(4+i%7)*(3+i%5)*8,'Image size in bits = width × height × colour depth.'):i%3===1?item('What is the purpose of Unicode?', 'represent characters from many writing systems','Unicode supports characters from many languages and symbol sets.'):item('Sound is sampled '+(8000+i*100)+' times per second for 2 seconds at 8 bits per sample. How many bits are stored?',(8000+i*100)*2*8,'Sound size = sample rate × duration × bit depth × channels.');
  const samples=8000+i*250,seconds=2+i%5,depth=year===10?16:24;
  return i%3===0?item('A sound recording uses '+samples+' samples per second for '+seconds+' seconds at '+depth+' bits per sample. Calculate its size in bits.',samples*seconds*depth,'Multiply sample rate, duration and bit depth.'):i%3===1?item('An image is '+(64+i)+' by 32 pixels with 24-bit colour. How many bits are required?',(64+i)*32*24,'Multiply width, height and colour depth.'):item('Which compression method can discard some original data to reduce file size?','lossy','Lossy compression removes some data permanently.');
 }
 if(id==='logic'){
  const x=i%2,y=Math.floor(i/2)%2,gate=['AND','OR','XOR','NAND'][Math.floor(i/4)%4];
  if(year===7)return i%3===0?item('An AND gate has inputs '+x+' and '+y+'. What is its output?',x&&y?1:0,'AND outputs 1 only when both inputs are 1.'):i%3===1?item('A NOT gate has input '+x+'. What is its output?',x?0:1,'NOT reverses 0 and 1.'):item('An OR gate has inputs '+x+' and '+y+'. What is its output?',x||y?1:0,'OR outputs 1 when at least one input is 1.');
  if(year===8)return i%2?item('Complete this OR gate row: input A = '+x+', input B = '+y+'. Output?',x||y?1:0,'OR is true when one or both inputs are 1.'):item('Complete this AND gate row: input A = '+x+', input B = '+y+'. Output?',x&&y?1:0,'AND is true only when both inputs are 1.');
  if(year===9)return item('A '+gate+' gate has inputs '+x+' and '+y+'. What is its output?',gate==='AND'?(x&y):gate==='OR'?(x|y):gate==='XOR'?(x^y):1-(x&y),'Use the truth table for the named gate.');
  return i%2?item('Evaluate the Boolean expression (A AND B) OR NOT C when A='+x+', B='+y+' and C='+(i%2)+'.',((x&y)|(!(i%2)))?1:0,'Evaluate NOT first, then AND, then OR.'):item('A circuit uses '+gate+' with inputs '+x+' and '+y+'. What is the output?',gate==='AND'?(x&y):gate==='OR'?(x|y):gate==='XOR'?(x^y):1-(x&y),'Apply the truth table for the gate.');
 }
 if(id==='algorithms'){
  if(year===7)return i%4===0?item('What is the name for instructions carried out one after another?','sequence','Sequence means instructions happen in order.'):i%4===1?item('What should an algorithm contain so that a computer can follow it?','clear instructions','Instructions must be precise and unambiguous.'):i%4===2?item('What is debugging?', 'finding and fixing errors','Debugging is the process of finding and correcting errors.'):item('What is the first step in making a simple sandwich algorithm?', 'gather the ingredients','An algorithm is an ordered set of steps.');
  if(year===8)return i%3===0?item('Which flowchart shape represents a decision?', 'diamond','A diamond represents a decision or condition.'):i%3===1?item('Which programming construct repeats instructions?', 'iteration','Iteration means repetition using a loop.'):item('A sequence starts at '+x+' and adds 2 three times. What is the final value?',x+6,'Add two on each of the three repetitions.');
  if(year===9)return i%3===0?item('A linear search checks '+(i+2)+' items before finding the target at the end. How many items are checked?',i+2,'A linear search checks items in order.'):i%3===1?item('What must be true of a list before using binary search?','sorted','Binary search repeatedly halves a sorted list.'):item('What is decomposition in computational thinking?','breaking a problem into smaller parts','Decomposition makes a complex problem easier to solve.');
  if(year===10)return i%3===0?item('A binary search starts with '+(32+i)+' sorted items. After one comparison, how many items remain at most?',Math.ceil((32+i)/2),'Binary search discards approximately half the remaining items each step.'):i%3===1?item('Which sorting algorithm repeatedly compares adjacent items and swaps them when out of order?','bubble sort','Bubble sort compares neighbouring values.'):item('What is abstraction?', 'removing unnecessary detail','Abstraction focuses on the important details of a problem.');
  return i%3===0?item('A linear search checks '+(i+10)+' values and finds the target on the final check. How many comparisons are made?',i+10,'The target is found at the end, so every preceding item is checked.'):i%3===1?item('Which search algorithm repeatedly halves a sorted list?', 'binary search','Binary search needs sorted data and halves the search area each step.'):item('Which algorithm is commonly used to combine two sorted lists into one sorted list?','merge sort','Merge sort divides data, sorts the parts and merges them.');
 }
 if(id==='networks'){
  const devices=['router','switch','wireless access point','network interface card'];
  if(year===7)return i%4===0?item('What is a network that connects computers in one school called?','LAN','A local area network connects devices in a limited area.'):i%4===1?item('Which device connects a home or school network to the internet?','router','A router forwards data between networks.'):i%4===2?item('Which is safer: a long, unique password or your first name?','a long, unique password','Long, unique passwords are harder to guess.'):item('What does Wi-Fi allow devices to do?', 'connect to a network wirelessly','Wi-Fi provides wireless network connectivity.');
  if(year===8)return i%4===0?item('Which device forwards data to the correct device on a local network?','switch','A switch forwards frames within a LAN.'):i%4===1?item('What does LAN stand for?','local area network','LAN means local area network.'):i%4===2?item('Which type of connection uses radio waves rather than a cable?','wireless','Wireless networks transmit data using radio signals.'):item('Which protocol is used to load web pages?', 'HTTP','HTTP is a protocol used to transfer web pages.');
  if(year===9)return i%4===0?item('What does DNS translate a domain name into?','IP address','DNS looks up the IP address for a domain name.'):i%4===1?item('Which protocol encrypts web traffic between a browser and a website?','HTTPS','HTTPS uses encryption to protect web traffic.'):i%4===2?item('What type of attack uses fake messages to trick people into sharing information?','phishing','Phishing impersonates trusted organisations or people.'):item('What is the purpose of an IP address?','identify a device on a network','IP addresses identify devices so data can be routed.');
  return i%4===0?item('Which network device forwards packets between different networks?','router','Routers forward packets using network addresses.'):i%4===1?item('What is packet switching?', 'splitting data into packets sent across a network','Packets can travel independently and be reassembled at the destination.'):i%4===2?item('Which security technique makes readable data unreadable without a key?','encryption','Encryption protects confidentiality by transforming data.'):item('What does a firewall do?','filters network traffic using security rules','A firewall allows or blocks traffic according to rules.');
 }
 return item('What is '+v+'?',v,'Review the example and check your working.');
}
function makeQuestions(id,level,seed){
 const year=Math.max(7,Math.min(11,level===0?7:level===1?9:level===2?11:Number(level)||7));
 const r=rngFor(seed===undefined?0xB17E+year:seed),count=100,arr=[];
 for(let i=0;i<count;i++)arr.push(generate(id,year,r,i));
 return arr;
}
return {topics,levels,makeQuestions,generate};
})();
const BYTE_SOURCE_SUBJECTS=BYTE_ORIGINAL_SOURCE.topics.map(t=>({id:t.id,name:t.name,desc:t.desc,focus:[[7,8,9,10,11].map(()=>t.name),t.focus]}));
function BYTE_BUILD_BANK(subject,seed){
 const topic=typeof subject==='string'?subject:subject.id,source=BYTE_ORIGINAL_SOURCE.topics.find(t=>t.id===topic);
 if(!source)return [];
 const years=[7,8,9,10,11],result=[];
 for(const year of years){
  const count=year===11?100:50,r=rngFor(seed===undefined?hash(topic+'|'+year).split('').reduce((n,c)=>Math.imul(n,33)+c.charCodeAt(0),5381)>>>0:(seed+year*2654435761)>>>0);
  for(let i=0;i<count;i++){
   const q=BYTE_ORIGINAL_SOURCE.generate(topic,year,r,i),id=topic+'-y'+year+'-'+hash(topic+'|'+year+'|'+q.q+'|'+q.a);
   const label=['Introductory','Foundation','Developing','GCSE','GCSE exam practice'][year-7];
   result.push({id,subject:topic,year,topic:source.name,difficulty:label+' · Year '+year,type:'short',prompt:q.q,answer:q.a,explanation:q.e});
  }
 }
 return result;
}
window.BYTE_SUBJECTS=BYTE_SOURCE_SUBJECTS;
window.BYTE_BUILD_BANK=BYTE_BUILD_BANK;
