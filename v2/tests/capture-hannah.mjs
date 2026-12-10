import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('test-results/hannah-captures',{recursive:true});
await mkdir('public/assets/work/local',{recursive:true});
const browser=await chromium.launch();
try {
 for(const [name,width,height,dpr] of [['desktop',1440,900,2],['mobile',390,845,3]]) {
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:name==='mobile',hasTouch:name==='mobile'});
  const response=await page.goto('https://hannahkeownhomes.com/',{waitUntil:'networkidle',timeout:60000});
  if(response.status()!==200)throw Error(`Hannah site ${response.status()}`);
  await page.evaluate(()=>document.fonts.ready);
  await page.locator('img').evaluateAll(images=>Promise.all(images.filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{}))));
  await page.waitForTimeout(1200);
  const png=await page.screenshot({path:`test-results/hannah-captures/${name}@${dpr}x.png`});
  console.log(name,await page.title(),await page.locator('h1').allTextContents());
  await sharp(png).resize({width:name==='desktop'?1920:780}).webp({quality:92,effort:6}).toFile(`public/assets/work/local/hannah-keown-homes-${name}.webp`);
  if(name==='desktop')await sharp(png).resize({width:960}).webp({quality:88}).toFile('public/assets/work/local/hannah-keown-homes-desktop-960.webp');
  await writeFile(`test-results/hannah-captures/${name}.json`,JSON.stringify({url:page.url(),captured:'2026-12-10',viewport:{width,height},deviceScaleFactor:dpr,title:await page.title()},null,2));
  await page.close();
 }
}finally{await browser.close();}
