// Bake the exact existing RoomEnvironment + PMREM offline, with no runtime lighting change.
import { chromium } from '@playwright/test';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage();await page.route('**/__bake__/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'}));await page.goto('http://127.0.0.1:4321/__bake__/');
 const result=await page.evaluate(async()=>{
  const {WebGLRenderer,PMREMGenerator}=await import('/node_modules/three/build/three.module.js');
  const {RoomEnvironment}=await import('/node_modules/three/examples/jsm/environments/RoomEnvironment.js');
  const renderer=new WebGLRenderer();const pmrem=new PMREMGenerator(renderer);const room=new RoomEnvironment();
  const rt=pmrem.fromScene(room,0.04);
  const {DataUtils}=await import('/node_modules/three/build/three.module.js');
  const gl=renderer.getContext();const chunks=[];const levels=[];
  for(let lod=0;lod<rt.texture.mipmaps.length;lod++) {
    const size=rt.width>>lod;levels.push(size);
    for(let face=0;face<6;face++) {
      renderer.setRenderTarget(rt,face,lod);
      const floats=new Float32Array(size*size*4);
      gl.readPixels(0,0,size,size,gl.RGBA,gl.FLOAT,floats);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Environment readback failed');
      chunks.push(Uint16Array.from(floats, v=>DataUtils.toHalfFloat(v)));
    }
  }
  const bytes=new Uint8Array(chunks.reduce((sum,c)=>sum+c.byteLength,0));let offset=0;
  for(const c of chunks){bytes.set(new Uint8Array(c.buffer),offset);offset+=c.byteLength;}
  let binary='';for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
  const result={levels,mapping:rt.texture.mapping,type:rt.texture.type,format:rt.texture.format,colorSpace:rt.texture.colorSpace,flipY:rt.texture.flipY,base64:btoa(binary)};
  rt.dispose();room.dispose();pmrem.dispose();renderer.dispose();return result;
 });
 await mkdir('public/assets/scene',{recursive:true});
 const {base64,...metadata}=result;
 const raw=Buffer.from(base64,'base64');
 const values=new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2);
 const count=values.length/4, encoded=new Uint8Array(count*2);let previous=0;
 for(let i=0;i<count;i++) {
  const v=values[i*4];
  if(v!==values[i*4+1]||v!==values[i*4+2]||values[i*4+3]!==15360)throw Error('Environment is no longer grayscale with opaque alpha');
  const delta=(v-previous)&65535;previous=v;encoded[i]=delta&255;encoded[i+count]=delta>>8;
 }
 await writeFile('public/assets/scene/studio-environment.bin',gzipSync(encoded,{level:9}));
 metadata.threeVersion=JSON.parse(await readFile('node_modules/three/package.json','utf8')).version;
 metadata.payloadSHA256=createHash('sha256').update(await readFile('public/assets/scene/studio-environment.bin')).digest('hex');
 await writeFile('public/assets/scene/studio-environment.json',JSON.stringify(metadata));
 console.log(metadata,Buffer.from(base64,'base64').byteLength);
}finally{await browser.close();}
