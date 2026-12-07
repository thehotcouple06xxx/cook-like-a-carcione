import json,re,sys,os
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
from pantry_catalog import CAT,GROUPS
C=[(c[0],re.compile(c[3],re.I)) for c in CAT]
OPT=re.compile(r"\(optional|optional\)|optional,|for serving|to serve|garnish",re.I)
def need(r):
  out=[]
  for g in r['ing']:
    for l in g[1]:
      if OPT.search(l): continue
      m=[i for i,c in C if c.search(l)]
      if not m: continue
      if re.search(r"\bor\b",l,re.I):
        grp=sorted(set(m))
        if grp not in out: out.append(grp)
      else:
        for i in m:
          if [i] not in out: out.append([i])
  singles={g[0] for g in out if len(g)==1}
  return [g for g in out if len(g)==1 or not (set(g)&singles)]
for p in ['site/recipes.json','site_family/recipes.json']:
  d=json.load(open(f"{D}/{p}"))
  for r in d['recipes']: r['need']=need(r)
  d['pantry']={"groups":GROUPS,"items":[[c[0],c[1],c[2]] for c in CAT]}
  json.dump(d,open(f"{D}/{p}",'w'),ensure_ascii=False,separators=(',',':'))
print("ok")

# ---- equipment ----
TOOLS=[("microwave","Microwave / kettle"),("stovetop","Stovetop"),("oven","Oven"),("airfryer","Air fryer"),("slowcooker","Slow cooker"),("pressure","Instant Pot / pressure cooker"),("grill","Grill"),("smoker","Smoker"),("griddle","Flat-top griddle"),("blender","Blender / food processor")]
KW=[("smoker",r"traeger|smoker|pellet"),("griddle",r"blackstone|griddle|flat-top"),("airfryer",r"air fryer|air-fryer"),("slowcooker",r"slow cooker|crock"),("pressure",r"instant pot|pressure"),("grill",r"\bgrill\b(?! (pan|mat))"),("microwave",r"microwave|kettle"),
 ("oven",r"(?<!dutch )\boven\b|broil"),("stovetop",r"skillet|\bpots?\b|saucepan|dutch oven|\bwok\b|cast.iron|stovetop|frying pan|hot plate"),("blender",r"blender|food processor")]
PAN=r"sheet pan|baking dish|9×13|9x13|muffin|loaf pan|pie plate|ramekin|baking pan|roasting|pizza stone|half-sheet|cake pan|8×8"
def tools(txt):
  return sorted({k for k,rx in KW if re.search(rx,txt,re.I)})
def eq(r):
  row=next((v for k,v in r['g'] if k.lower().startswith('equip')),'')
  row=re.sub(r"\bBest:\s*","",row)
  parts=[]
  if re.search(r"·\s*Also:",row):
    a,b=re.split(r"·\s*Also:",row,maxsplit=1); parts=[[tools(a),tools(b)]]
  else:
    for p in re.split(r"[·+]",row):
      if re.search(r"\bor\b",p,re.I): alts=[tools(x) for x in re.split(r",|\bor\b|\(or",p)]; alts=[x for x in alts if x] or [[]]
      else: alts=None
      if alts is not None:
        if any(alts): parts.append(alts)
      else:
        for x in p.split(","):
          t=tools(x)
          if t: parts.append([t])
  if not parts and re.search(PAN,row,re.I): parts=[[["oven"]]]
  alt=sorted({k for k,_,_ in r.get('alt',[])})
  return {"parts":parts,"alt":alt}
for p in ['site/recipes.json','site_family/recipes.json']:
  d=json.load(open(f"{D}/{p}"))
  for r in d['recipes']: r['eq']=eq(r)
  d['tools']=TOOLS
  json.dump(d,open(f"{D}/{p}",'w'),ensure_ascii=False,separators=(',',':'))
print("eq ok")
