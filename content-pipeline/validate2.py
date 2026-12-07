#!/usr/bin/env python3
"""v2 validator.
Full recipes:  python3 validate2.py batch FILE LO HI
Enrichment:    python3 validate2.py enrich FILE ID1,ID2,...   (FILE = {id:{single,swaps,contains,diet,alt}})"""
import json,re,sys
CH=["The Smoker","Blackstone Nights","20-Minute Weeknights","Home-Style Classics","Health Nut / High-Protein","Meatless Mains","World Flavors","Taco & Mexican Night","Italian Night","Takeout at Home","Seafood","Soups & Chili","One-Pot & Slow Cooker","Air Fryer Favorites","Barracks / Dorm","Breakfast","Lunches & Wraps","Sides","Sauces, Rubs & Butters","Breads & Baking","Drinks & Smoothies","Kids & Movie Night","Desserts","Holiday & Party","Meal-Prep Weeks"]
F={"home","health","jail","smoker","quick","freezer","kid","prep"}
MEAL={"breakfast","lunch","dinner","side","snack","dessert"}
SWAP={"dairy","gluten","egg","nuts","soy","sesame","pork","beef","poultry","meat","fish","spicy","mushroom","onion","beans","cilantro","apple","alcohol","lowcarb","budget","kid"}
CONT={"dairy","gluten","egg","peanut","treenut","soy","sesame","fish","shellfish","pork","beef","poultry","alcohol","mushroom","onion","beans","cilantro","apple","spicy"}
DIET={"vegetarian","vegan","glutenfree","dairyfree"}
ALT={"oven","stovetop","grill","smoker","griddle","airfryer","slowcooker","pressure","microwave","nospecial"}
LEAD=re.compile(r"^(\d|[½⅓⅔¼¾⅛⅜⅝⅞]|pinch|a pinch|dash|a few|splash)",re.I)
SPECIAL=re.compile(r"traeger|smoker|blackstone|griddle|flat-top|air fryer|air-fryer|slow cooker|rice cooker|dutch oven|cast iron|cast-iron|waffle|spiralizer|blender|food processor|instant pot|pressure cooker|stand mixer",re.I)
FISH=re.compile(r"\b(salmon|tuna|shrimp|cod|tilapia|mahi|fish|anchov\w*|crab|lobster|scallops?|clams?|mussels?)\b",re.I)
errs,warns=[],[]
def E(i,m): errs.append(f"{i}: {m}")
def W(i,m): warns.append(f"{i}: {m}")
def macro(i,lbl,k,p,c,f):
  est=4*p+4*c+9*f
  if k and abs(est-k)/k>0.15: W(i,f"{lbl} kcal {k} vs ~{est}")
def check_v2(i,r,ch,mainblob):
  s=r.get("single")
  if not isinstance(s,dict) or s.get("type") not in ("scale","batch"): E(i,"single must be {type:scale|batch,ing,changes}")
  else:
    if not isinstance(s.get("ing"),list) or not isinstance(s.get("changes"),list): E(i,"single.ing and single.changes must be lists")
    else:
      if s["type"]=="scale" and len(s["ing"])<2: E(i,"single scale needs ingredient lines")
      if not s["changes"]: E(i,"single.changes empty")
      bad=[l for l in s["ing"] if not LEAD.match(l.strip())]
      if len(bad)>max(1,len(s["ing"])//5): W(i,f"single lines w/o qty: {bad[:3]}")
  sw=r.get("swaps")
  if not isinstance(sw,list) or not all(isinstance(x,list) and len(x)==3 for x in sw): E(i,"swaps must be [[key,label,text]]")
  else:
    for k,l,t in sw:
      if k not in SWAP: E(i,f"bad swap key {k}")
    if len(sw)<2: W(i,"fewer than 2 swaps")
  co=r.get("contains")
  if not isinstance(co,list) or not set(co)<=CONT: E(i,f"bad contains {co}")
  di=r.get("diet")
  if not isinstance(di,list) or not set(di)<=DIET: E(i,f"bad diet {di}")
  else:
    meats={"pork","beef","poultry","fish","shellfish"}
    if "vegetarian" in di and set(co or [])&meats: E(i,"vegetarian but contains meat/fish")
    if "glutenfree" in di and "gluten" in (co or []): E(i,"glutenfree but contains gluten")
    if "dairyfree" in di and "dairy" in (co or []): E(i,"dairyfree but contains dairy")
    if "vegan" in di and set(co or [])&({"dairy","egg"}|meats): E(i,"vegan conflict")
  al=r.get("alt")
  if not isinstance(al,list) or not all(isinstance(x,list) and len(x)==3 for x in al): E(i,"alt must be [[key,label,text]]")
  else:
    for k,l,t in al:
      if k not in ALT: E(i,f"bad alt key {k}")
    if SPECIAL.search(mainblob) and not any(k in ("oven","stovetop","nospecial","grill","microwave") for k,_,_ in al):
      E(i,"uses special equipment but no basic-kitchen alt (oven/stovetop/nospecial)")
  # cross-check contains vs swaps coverage (warn)
  keymap={"dairy":"dairy","gluten":"gluten","egg":"egg","peanut":"nuts","treenut":"nuts","soy":"soy","sesame":"sesame","pork":"pork","beef":"beef","mushroom":"mushroom","onion":"onion","beans":"beans","cilantro":"cilantro","alcohol":"alcohol","fish":"fish","shellfish":"fish"}
  if isinstance(sw,list) and isinstance(co,list):
    have={x[0] for x in sw if isinstance(x,list) and x}
    miss=[c for c in co if c in keymap and keymap[c] not in have]
    if miss: W(i,f"contains {miss} with no swap")
  if ch!="Seafood" and FISH.search(json.dumps(r,ensure_ascii=False)):
    m=FISH.search(json.dumps(r,ensure_ascii=False)).group(0)
    if not re.search(r"(no|without|instead of|fish sauce)[^\"]{0,20}"+re.escape(m),json.dumps(r,ensure_ascii=False),re.I): W(i,f"fish word '{m}' outside Seafood")
mode,path=sys.argv[1],sys.argv[2]
data=json.load(open(path))
if mode=="enrich":
  want=sys.argv[3].split(",")
  base={r["id"]:r for r in json.load(open("/tmp/claude-0/s/350207994805/scratchpad/cb/site/recipes.json"))["recipes"]}
  for w in want:
    if w not in data: E(w,"missing")
  for i,r in data.items():
    if i not in want: E(i,"unexpected id"); continue
    b=base[i]; blob=json.dumps([b["g"],b["steps"]],ensure_ascii=False)
    check_v2(i,r,b["ch"],blob)
    if "single" in r and isinstance(r["single"],dict) and r["single"].get("type")=="scale":
      pass
else:
  lo,hi=int(sys.argv[3]),int(sys.argv[4])
  ids=[r.get("id") for r in data]; want=[f"R{n:03d}" for n in range(lo,hi+1)]
  for w in want:
    if w not in ids: E(w,"missing")
  for r in data:
    i=r.get("id","?")
    for k in ["id","ch","title","status","f","meal","serving","time","serves","tags","head","g","ing","steps","por","heat","store","log","note","upgrade","history","photo","single","swaps","contains","diet","alt"]:
      if k not in r: E(i,f"missing {k}")
    if i not in want: E(i,"unexpected id")
    if r.get("ch") not in CH: E(i,f"bad chapter {r.get('ch')}")
    if r.get("status")!="Draft": E(i,"status must be Draft")
    if not set(r.get("f",[]))<=F: E(i,"bad f")
    if not r.get("meal") or not set(r["meal"])<=MEAL: E(i,"bad meal")
    s=r.get("serving")
    if not(isinstance(s,list) and len(s)==5): E(i,"serving shape")
    else: macro(i,"serving",*s[1:])
    if "quick" in r.get("f",[]) and r.get("time",99)>30: E(i,"quick but >30")
    if r.get("ch")=="20-Minute Weeknights" and r.get("time",99)>30: E(i,"weeknight >30 min")
    lines=[l for g in r.get("ing",[]) for l in g[1]]
    bad=[l for l in lines if not LEAD.match(l)]
    if r.get("ch")!="Meal-Prep Weeks" and len(bad)>max(2,len(lines)//5): W(i,f"ing w/o qty {bad[:3]}")
    for a,b in r.get("steps",[]):
      if b.count("<t>")!=b.count("</t>"): E(i,"unbalanced <t>")
    names=[p[0] for p in r.get("por",[])]
    if names[:3]!=["Nick","Monica","Russ"]: E(i,"por must start Nick, Monica, Russ")
    for p in r.get("por",[]):
      if len(p)==6: macro(i,"por "+p[0],*p[2:])
    if r.get("ch")=="Barracks / Dorm":
      for k in ["note","upgrade","history"]:
        if not r.get(k): E(i,f"barracks needs {k}")
    if r.get("ch")=="Meatless Mains" and "vegetarian" not in r.get("diet",[]): E(i,"meatless main must be vegetarian")
    blob=json.dumps(r,ensure_ascii=False)
    if re.search(r"cilantro",blob,re.I):
      for g in r.get("ing",[]):
        for l in g[1]:
          if "cilantro" in l.lower() and "optional" not in l.lower(): E(i,"cilantro must be optional garnish")
    check_v2(i,r,r.get("ch"),json.dumps([r.get("g"),r.get("steps")],ensure_ascii=False))
for e in errs: print("ERROR",e)
for w in warns: print("WARN",w)
print(f"{len(data)} items, {len(errs)} errors, {len(warns)} warnings")
sys.exit(1 if errs else 0)
