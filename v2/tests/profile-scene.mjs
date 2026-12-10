import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const label = process.argv[2] || 'current';
const base = process.env.TEST_URL || 'http://127.0.0.1:4322';
await mkdir('test-results/profile', {recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await page.addInitScript(()=>{
  window.__longTasks=[];
  new PerformanceObserver(l=>window.__longTasks.push(...l.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});
 });
 await cdp.send('Profiler.enable');await cdp.send('Profiler.start');
 await page.goto(`${base}/?scene=force&debug`);
 await page.waitForFunction(()=>window.__tlDebug?.texturesReady,null,{timeout:60000});
 const {profile}=await cdp.send('Profiler.stop');
 await writeFile(`test-results/profile/${label}.cpuprofile`,JSON.stringify(profile));
 const top=profile.nodes.filter(n=>n.hitCount).sort((a,b)=>b.hitCount-a.hitCount).slice(0,20).map(n=>({name:n.callFrame.functionName,hits:n.hitCount,url:n.callFrame.url.split('/').pop(),line:n.callFrame.lineNumber}));
 const init=await page.evaluate(()=>({longTasks:window.__longTasks,debug:window.__tlDebug,measures:performance.getEntriesByType('measure').map(e=>({name:e.name,ms:e.duration}))}));
 const motion=await page.evaluate(async()=>{
  const frames=[];let previous=performance.now();let y=0;const max=document.querySelector('[data-story]').scrollHeight-innerHeight;
  await new Promise(done=>{const start=performance.now();function tick(now){frames.push(now-previous);previous=now;y=Math.min(1,(now-start)/7000)*max;scrollTo(0,y);if(now-start<7000)requestAnimationFrame(tick);else done();}requestAnimationFrame(tick);});
  frames.sort((a,b)=>a-b);return {frames:frames.length,p50:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)],debug:window.__tlDebug};
 });
 const result={label,top,init,motion};await writeFile(`test-results/profile/${label}.json`,JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
} finally {await browser.close();}
