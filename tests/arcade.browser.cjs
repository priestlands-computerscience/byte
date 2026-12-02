const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');
(async()=>{
 const root=path.join(__dirname,'..'),server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});let browser;
 try{
  await new Promise(r=>setTimeout(r,900));browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/#games');
  const answer=async()=>{const prompt=await page.locator('.arcade-question-prompt').textContent();const value=await page.evaluate(p=>window.BYTE_BUILD_BANK('binary').find(x=>x.year===10&&x.prompt===p)?.answer,prompt);await page.locator('#arcadeAnswer').fill(String(value));await page.locator('.arcade-answer-form button').click();await page.waitForTimeout(850)};
  await page.locator('[data-start="tycoon"]').click();
  await page.locator('[data-plot="0"]').click();await page.locator('[data-clear]').click();await answer();
  await page.locator('[data-build="0"]').click();
  if(!(await page.locator('.city-plot.occupied').count()))throw Error('Tycoon building did not persist');
  await answer();await answer();
  await page.locator('[data-plot="0"]').click();await page.locator('[data-upgrade]').click();await answer();
  await page.locator('[data-city-event]').click();
  await page.locator('[data-buy="0"]').click();
  await page.locator('[data-home]').click();await page.locator('[data-start="blaster"]').click();
  await page.locator('[data-launch]').click();
  for(const lane of [0,1,2]){await page.locator('[data-lane="'+lane+'"]').click();await answer()}
  if(await page.locator('.arcade-stats strong').nth(1).textContent()!=='2')throw Error('Packet Panic did not automatically advance to an endless next wave');
  await page.locator('[data-home]').click();await page.locator('[data-start="defence"]').click();
  for(let room=0;room<8;room++){await page.locator('[data-explore]').click();await answer();if(room<7)await page.locator('[data-next]').click()}
  if(!(await page.locator('.dungeon-room.cleared').count()))throw Error('Dungeon encounter did not clear');
  await page.locator('[data-next]').click();
  if(!/Floor 2/.test(await page.locator('.arcade-stats').textContent()))throw Error('Dungeon did not generate the next floor');
  await page.locator('[data-home]').click();await page.locator('[data-start="dungeon"]').click();
  for(let i=0;i<4;i++){await answer();await page.locator('[data-part="'+i+'"]').click();await page.locator('[data-cell="'+i+'"]').click()}
  await page.locator('[data-test]').click();
  if(!/Circuit online/.test(await page.locator('#gameFeedback').textContent()))throw Error('Circuit did not validate its connected path');
  await page.locator('[data-home]').click();
  if(await page.locator('[data-start]').count()!==4)throw Error('All games navigation did not return to game selection');
  if(errors.length)throw Error(errors.join(' | '));
  process.stdout.write('BYTE arcade gameplay checks passed: city building, packet defence, dungeon encounters, circuit construction and navigation.\n');
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{process.stderr.write(e.stack+'\n');process.exitCode=1});