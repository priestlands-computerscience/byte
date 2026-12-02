const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');

(async()=>{
  const root=path.join(__dirname,'..');
  const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
  let browser;
  try{
    await new Promise(resolve=>setTimeout(resolve,1200));
    browser=await chromium.launch({headless:true,args:['--no-sandbox']});
    const page=await browser.newPage({viewport:{width:1366,height:900}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
    const base='http://127.0.0.1:8765/';
    async function start(id,year=10){
      await page.goto(base+'#home');
      await page.goto(base+'#games');
      await page.locator('#arcadeYear').selectOption(String(year));
      await page.locator('[data-arcade="start:'+id+'"]').click();
      await page.locator('#arcadeStage').waitFor();
    }

    await start('tycoon',7);
    if(await page.locator('.overflow-field').count()!==1)throw Error('Overflow did not render');
    await page.locator('[data-arcade="obit:0"]').click();
    await page.locator('[data-arcade="lane:2"]').click();
    await page.locator('[data-arcade="ofire"]').click();
    await page.locator('#arcadePause').click();
    await page.locator('#arcadePause').click();
    await page.locator('[data-arcade="restart"]').click();

    await start('blaster',10);
    if(await page.locator('.adder-column').count()!==8)throw Error('Carry Chain did not render eight columns');
    for(let n=0;n<8;n++){
      const active=page.locator('.adder-column.active');
      const col=Number((await active.locator('[data-arcade^="csum:"]').getAttribute('data-arcade')).split(':')[1]);
      const pair=(await active.locator('b').textContent()).match(/(\d)\s*\+\s*(\d)/);
      const carryText=await active.locator('span').textContent();
      const carryIn=Number((carryText.match(/(\d+|\?)/)||[])[1]||0);
      const total=Number(pair[1])+Number(pair[2])+carryIn;
      const sum=total&1,carry=total>=2?1:0;
      for(let i=0;i<sum+1;i++)await page.locator('[data-arcade="csum:'+col+'"]').click();
      for(let i=0;i<carry+1;i++)await page.locator('[data-arcade="ccarry:'+col+'"]').click();
      await page.locator('[data-arcade="ccommit"]').click();
    }

    await start('defence',10);
    if(await page.locator('.sprint-track').count()!==1)throw Error('Shift Sprint did not render');
    const laneText=await page.locator('#sprintGate small').textContent();
    const lane=Number((laneText.match(/Lane\s+(\d+)/)||[])[1])-1;
    await page.locator('[data-arcade="slane:'+lane+'"]').click();
    const target=(await page.locator('#sprintGate').textContent()).match(/TARGET\s+([01]+)/)[1];
    let current=(await page.locator('#sprintValue').textContent()).match(/^([01]+)/)[1];
    for(let i=0;i<target.length;i++)if(target[i]!==current[i])await page.locator('[data-arcade="sbit:'+i+'"]').click();
    await page.locator('[data-arcade="scross"]').click();

    await start('dungeon',7);
    for(const [x,y] of [[1,2],[1,3],[1,4],[2,4],[3,4],[3,3]])await page.locator('[data-arcade="hmove:'+x+':'+y+'"]').click();
    const lock=Number((await page.locator('.heist-side h2').textContent()).match(/\d+/)[0]);
    const width=4;
    const bits=lock.toString(2).padStart(width,'0');
    for(let i=0;i<width;i++)if(bits[i]==='1')await page.locator('[data-arcade="hbit:'+i+'"]').click();
    await page.locator('[data-arcade="hunlock"]').click();
    for(const [x,y] of [[4,3],[5,3],[5,4],[5,5],[6,5],[7,5]])await page.locator('[data-arcade="hmove:'+x+':'+y+'"]').click();

    if(errors.length)throw Error('Browser console errors: '+errors.join(' | '));
    process.stdout.write('Browser gameplay checks passed: Overflow, Carry Chain, Shift Sprint and Bit Heist.\\n');
  }finally{
    if(browser)await browser.close();
    server.kill();
  }
})().catch(error=>{process.stderr.write(error.stack+'\\n');process.exitCode=1});
