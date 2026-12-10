import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
await mkdir('test-results/review',{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const [width,height] of [[1440,900],[390,844]]) {
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shots=[];
  for(const t of [0,1.65,2.92,3.55,4.7]) {
   await page.goto(`http://127.0.0.1:4321/prototype/monogram/?scene=force&debug&t=${t}`);
   await page.waitForFunction(()=>window.__tlDebug?.texturesReady,null,{timeout:30000});
   await page.locator('[data-stage]').scrollIntoViewIfNeeded();await page.waitForTimeout(250);
   const path=`test-results/review/${width}-${t}.png`;
   await page.screenshot({path});shots.push(await sharp(path).resize({width:width===1440?720:390}).toBuffer());
  }
  const thumbWidth=width===1440?720:390,thumbHeight=width===1440?450:844;
  await sharp({create:{width:thumbWidth*shots.length,height:thumbHeight,channels:4,background:'#242424'}}).composite(shots.map((input,i)=>({input,left:i*thumbWidth,top:0}))).png().toFile(`test-results/review/${width}-strip.png`);
  console.log(width,errors);await page.close();
 }
}finally{await browser.close();}
