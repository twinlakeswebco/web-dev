import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const hash=b=>createHash('sha256').update(b).digest('hex');
const version=JSON.parse(await readFile('node_modules/three/package.json','utf8')).version;
for(const name of ['studio-environment','monogram-geometry']) {
 const meta=JSON.parse(await readFile(`public/assets/scene/${name}.json`,'utf8'));
 const payload=await readFile(`public/assets/scene/${name}.bin`);
 assert.equal(meta.threeVersion,version,'Rebake scene assets after upgrading Three.js');
 assert.equal(meta.payloadSHA256,hash(payload),`${name}: payload/manifest mismatch`);
 const bytes=gunzipSync(payload);
 if(name==='studio-environment') assert.equal(bytes.length,1048320);
 else {
  assert.equal(meta.sourceSHA256,hash(await readFile('public/assets/brand/twin-lakes-tlwc-monogram.svg')),'Rebake artwork after changing the official SVG');
  for(const packed of [...meta.meshes.map(m=>m.geometry),meta.edges,meta.outlines]) {
   for(const [name,{offset,count}] of Object.entries(packed)) {
    assert.equal(offset%4,0);assert.ok(offset+count*4<=bytes.length);
    const array=name==='index'?new Uint32Array(bytes.buffer,bytes.byteOffset+offset,count):new Float32Array(bytes.buffer,bytes.byteOffset+offset,count);
    assert.ok(Array.from(array).every(Number.isFinite));
    if(name==='index') assert.ok(Math.max(...array)<packed.position.count/3);
   }
  }
 }
}
const map=JSON.parse(await readFile('src/data/lakes.json','utf8'));
assert.deepEqual(map.lakes.map(l=>l.gnis).sort(),['00499511','00502393']);
for(const lake of map.lakes) assert.equal(lake.rings.length,lake.sourceRings,'Retain all source islands');
for(const lake of map.lakes) for(const ring of lake.rings) {
 assert.deepEqual(ring[0],ring.at(-1),'Closed shoreline');
 assert.ok(ring.length>=4 && ring.every(([x,y])=>x>=0&&x<=1000&&y>=0&&y<=700));
}
assert.ok(map.lakes[0].label[1]<map.leitchfield[1]&&map.lakes[1].label[1]>map.leitchfield[1]);
console.log('Scene bake integrity, Three version, official SVG, and Kentucky lake identities verified.');
