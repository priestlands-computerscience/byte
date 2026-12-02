const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');
(async()=>{
 const root=path.join(__dirname,'..'),server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});let browser;
 try{
  await new Promise(r=>setTimeout(r,900));browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/#games');await page.locator('[data-start="factory"]').click();
  await page.locator('[data-up="0"]').click();for(let i=0;i<7;i++)await page.locator('[data-produce]').click();await page.locator('[data-deliver]').click();
  await page.locator('[data-home]').click();await page.locator('[data-start="farm"]').click();
  await page.locator('[data-plant="0"]').click();await page.locator('[data-day]').click();await page.locator('[data-day]').click();await page.locator('[data-day]').click();await page.locator('[data-harvest="0"]').click();
  await page.locator('[data-home]').click();await page.locator('[data-start="defence"]').click();
  await page.locator('[data-wave]').click();await page.locator('[data-pulse]').click();await page.locator('[data-up="0"]').click();
  await page.locator('[data-home]').click();await page.locator('[data-start="space"]').click();
  await page.locator('[data-mine="0"]').click();await page.locator('[data-sell]').click();await page.locator('[data-up="0"]').click();
  await page.locator('[data-home]').click();await page.locator('[data-start="factory"]').click();await page.locator('[data-home]').click();
  if(await page.locator('[data-start]').count()!==4)throw Error('All games navigation did not return to game selection');
  if(errors.length)throw Error(errors.join(' | '));
  process.stdout.write('BYTE arcade gameplay checks passed: production, farming, tower defence, mining, upgrades and navigation.\\n');
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{process.stderr.write(e.stack+'\\n');process.exitCode=1});
