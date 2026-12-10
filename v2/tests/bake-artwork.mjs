import { chromium } from '@playwright/test';
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const browser=await chromium.launch();
try {
 const page=await browser.newPage();
 await page.route('**/__bake__/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html></html>'}));
 await page.goto('http://127.0.0.1:4321/__bake__/');
 const data=await page.evaluate(async()=>{
  const {buildArtwork}=await import('/scripts/artwork-source.ts');
  const {MeshStandardMaterial,LineBasicMaterial,BufferGeometry,Float32BufferAttribute}=await import('/node_modules/three/build/three.module.js');
  const colors=['#64745A','#F47A3C','#242424'];
  const materials=Object.fromEntries(colors.map(c=>[c,new MeshStandardMaterial({color:c})]));
  const art=await buildArtwork('/assets/brand/twin-lakes-tlwc-monogram.svg',materials,new LineBasicMaterial(),new LineBasicMaterial());
  const edgePositions=art.edges.flatMap(e=>Array.from(e.geometry.attributes.position.array));
  const outlines=[];
  for(const line of art.outlines){const a=line.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3){outlines.push(...a.slice(i,i+3),...a.slice((i+3)%a.length,(i+3)%a.length+3));}}
  const geometry=a=>new BufferGeometry().setAttribute('position',new Float32BufferAttribute(a,3)).toJSON();
  return {height:art.height,meshes:art.meshes.map(m=>({fill:colors.find(c=>materials[c]===m.material),geometry:m.geometry.toJSON()})),edges:geometry(edgePositions),outlines:geometry(outlines)};
 });
 await mkdir('public/assets/scene',{recursive:true});
 // Batch the four charcoal glyphs without changing any triangle or normal.
 const merged=[];
 for(const fill of ['#64745A','#F47A3C','#242424']) {
   const matching=data.meshes.filter(m=>m.fill===fill);
   const geometry=structuredClone(matching[0].geometry);
   for(const name of Object.keys(geometry.data.attributes)) geometry.data.attributes[name].array=matching.flatMap(m=>m.geometry.data.attributes[name].array);
   merged.push({fill,geometry});
 }
 data.meshes=merged;
 const chunks=[];let offset=0;
 const pack=(values,Type)=>{const array=new Type(values);const entry={offset,count:array.length};chunks.push(Buffer.from(array.buffer));offset+=array.byteLength;return entry;};
 const packGeometry=json=>{
   const attrs=json.data.attributes;const result={};
   if(attrs.normal){
     const pos=[],norm=[],indices=[],seen=new Map();
     for(let i=0;i<attrs.position.array.length;i+=3){
       const p=attrs.position.array.slice(i,i+3),n=attrs.normal.array.slice(i,i+3),key=[...p,...n].join(',');
       let index=seen.get(key);if(index===undefined){index=pos.length/3;seen.set(key,index);pos.push(...p);norm.push(...n);}indices.push(index);
     }
     result.position=pack(pos,Float32Array);result.normal=pack(norm,Float32Array);result.index=pack(indices,Uint32Array);
   }else result.position=pack(attrs.position.array,Float32Array);
   return result;
 };
 const manifest={height:data.height,meshes:data.meshes.map(m=>({fill:m.fill,geometry:packGeometry(m.geometry)})),edges:packGeometry(data.edges),outlines:packGeometry(data.outlines)};
 const compressed=gzipSync(Buffer.concat(chunks),{level:9});
 await writeFile('public/assets/scene/monogram-geometry.bin',compressed);
 manifest.sourceSHA256=createHash('sha256').update(await readFile('public/assets/brand/twin-lakes-tlwc-monogram.svg')).digest('hex');
 manifest.payloadSHA256=createHash('sha256').update(compressed).digest('hex');
 manifest.threeVersion=JSON.parse(await readFile('node_modules/three/package.json','utf8')).version;
 await writeFile('public/assets/scene/monogram-geometry.json',JSON.stringify(manifest));
 console.log('Exact indexed SVG geometry, gzip bytes:',compressed.length);
}finally{await browser.close();}
