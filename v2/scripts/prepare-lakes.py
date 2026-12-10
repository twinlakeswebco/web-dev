"""Derive display shorelines from USGS NHD polygons, retaining north and relative scale.
Usage: python3 scripts/prepare-lakes.py /path/to/usgs-query.json
Source query and identities are saved alongside the derived data. No live build dependency.
"""
import json, math, sys, hashlib, datetime
from pathlib import Path
raw=Path(sys.argv[1]).read_bytes(); source=json.loads(raw)
identities={'00502393':('rough-river','Rough River Lake'),'00499511':('nolin','Nolin Lake')}
features=[f for f in source['features'] if f['attributes']['GNIS_ID'] in identities]
assert len(features)==2
points=[p for f in features for ring in f['geometry']['rings'] for p in ring]
assert all(-86.65<x<-86.05 and 37.15<y<37.75 for x,y in points), 'Expected Kentucky bounds'
cos=math.cos(math.radians(37.5)); xs=[x*cos for x,y in points];ys=[y for x,y in points]
scale=min(880/(max(xs)-min(xs)),540/(max(ys)-min(ys)))
ox=(1000-(max(xs)-min(xs))*scale)/2;oy=(700-(max(ys)-min(ys))*scale)/2
minx=min(xs);maxy=max(ys)
project=lambda p:[(p[0]*cos-minx)*scale+ox,(maxy-p[1])*scale+oy]
def dist(p,a,b):
 dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy or 1)))
 return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def simplify(points,tolerance=.3):
 keep={0,len(points)-1};stack=[(0,len(points)-1)]
 while stack:
  a,b=stack.pop()
  if b-a<2:continue
  i,d=max(((i,dist(points[i],points[a],points[b])) for i in range(a+1,b)),key=lambda v:v[1])
  if d>tolerance:keep.add(i);stack.extend([(a,i),(i,b)])
 result=[[round(v,2) for v in points[i]] for i in sorted(keep)]
 # Keep subpixel islands intact rather than collapsing a closed ring.
 return result if len(result)>=4 else [[round(v,2) for v in p] for p in points]
lakes=[]
for f in features:
 a=f['attributes'];id,name=identities[a['GNIS_ID']]
 rings=[simplify([project(p) for p in ring]) for ring in f['geometry']['rings']];rings=[r for r in rings if r]
 assert all(r[0]==r[-1] for r in rings)
 p=[p for r in rings for p in r];bounds=[min(x for x,y in p),min(y for x,y in p),max(x for x,y in p),max(y for x,y in p)]
 label=[bounds[0],bounds[3]+24]
 lakes.append(dict(id=id,name=name,rings=rings,label=label,gnis=a['GNIS_ID'],permanentIdentifier=a['PERMANENT_IDENTIFIER'],sourceDate=datetime.datetime.fromtimestamp(a['FDATE']/1000,datetime.timezone.utc).date().isoformat(),sourceRings=len(f['geometry']['rings']),sourceVertices=sum(len(r) for r in f['geometry']['rings']),displayVertices=sum(len(r) for r in rings)))
out=dict(source='USGS National Hydrography Dataset, Waterbody Large Scale (layer 12)',url='https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12',retrieved='2026-12-10',sourceSHA256=hashlib.sha256(raw).hexdigest(),license='US public domain; USGS attribution retained',projection='Local equirectangular, standard parallel 37.5 N; common uniform scale, north up',maxSimplificationErrorPixels=.3,leitchfield=project([-86.29,37.48]),lakes=lakes)
Path('src/data/lakes.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(json.dumps({k:out[k] for k in ['leitchfield','sourceSHA256']}));print([(l['id'],l['sourceVertices'],l['displayVertices'],l['label']) for l in lakes])
