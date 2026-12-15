"""Normalize the official AU Study Australia, CA IRCC, NL DUO, and NZ Universities NZ snapshots.
Input directory contains au-study.html, ca.json, nl.csv, nz.html from sources documented in HANDOFF.
"""
import csv, html, json, re, sys
from pathlib import Path
from urllib.parse import urlsplit
base=Path(sys.argv[1]); out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('public')
def clean(t):
 return ' '.join(html.unescape(re.sub(r'<[^>]*>',' ',str(t or ''))).split())
def safe(t):
 t=clean(t)
 return "'"+t if t.startswith(('=','-','+','@')) else t
def url(t):
 t=html.unescape(t or '').strip()
 if t.startswith('www.'):t='https://'+t
 p=urlsplit(t)
 return t if p.scheme in {'https','http'} and p.hostname and not p.username and not p.password else ''
def write(country,rows):
 rows=sorted(set(tuple(map(safe,row)) for row in rows),key=lambda x:(x[2].casefold(),x[3].casefold(),x[1].casefold(),x[4].casefold()))
 assert rows and all(len(r)==7 and all(r[:4]) for r in rows)
 with (out/(country+'-universities.csv')).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(['institution_id','name','region','city','campus','type','site']);w.writerows(rows)
 print(country,len({r[0] for r in rows}),len(rows),len({r[2] for r in rows}))
d=json.loads((base/'ca.json').read_text())['data']
write('ca',[(x['DLI #'],x['Institution'],x['Province'],x['City'],x['Campus'],x['Public/Private'],'') for x in d if x['Grad Program']=='Yes' and x['City'].strip()])
with (base/'nl.csv').open(encoding='cp1252') as f:
 d=list(csv.DictReader(f,delimiter=';'))
write('nl',[(x['INSTELLINGSCODE'],x['INSTELLINGSNAAM'],x['PROVINCIE'],x['PLAATSNAAM'].title(),'Main institution address',{'hbo':'University of applied sciences','wo':'Research university'}[x['SOORT HO']],url(x['INTERNETADRES'])) for x in d])
nz=(base/'nz.html').read_text()
sites={url(link):clean(name) for link,name in re.findall(r'<h4[^>]*>\s*<a href="([^"]+)">(.*?)</a>\s*</h4>',nz,re.S) if url(link)}
cities={'auckland.ac.nz':('Auckland','Auckland'),'aut.ac.nz':('Auckland','Auckland'),'waikato.ac.nz':('Waikato','Hamilton'),'massey.ac.nz':('Manawatū-Whanganui','Palmerston North'),'wgtn.ac.nz':('Wellington','Wellington'),'canterbury.ac.nz':('Canterbury','Christchurch'),'lincoln.ac.nz':('Canterbury','Lincoln'),'otago.ac.nz':('Otago','Dunedin')}
a=[]
for site,name in sites.items():
 key=urlsplit(site).hostname.removeprefix('www.')
 if key in cities:a.append((key,name,*cities[key],'Main location','University',site))
assert len(a)==8
write('nz',a)
au=(base/'au-study.html').read_text()
chunks=re.split(r'<span class="cmp-accordion__title">(.*?)</span>',au,flags=re.S)
states={'New South Wales','Australian Capital Territory','Northern Territory','Queensland','South Australia','Tasmania','Victoria','Western Australia'}
a=[]
for name,body in zip(chunks[1::2],chunks[2::2]):
 name=clean(name)
 key='au-'+re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-')
 site=next((url(v) for v in re.findall(r'<a [^>]*?href="([^"]+)"',body.split('</div>')[0]) if url(v)), '')
 parts=re.split(r'<h4[^>]*>(.*?)</h4>',body,flags=re.S)
 for region,section in zip(parts[1::2],parts[2::2]):
  region=clean(region)
  if region not in states:continue
  for loc in re.findall(r'<li[^>]*>(.*?)</li>',section.split('</div>')[0],re.S):
   loc=clean(loc)
   a.append((key,name,region,loc.split(' (',1)[0],loc,'University',site))
assert len({x[0] for x in a})>=40 and {x[2] for x in a}==states
write('au',a)
