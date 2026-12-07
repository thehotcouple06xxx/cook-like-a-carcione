import json,re,glob
D="/tmp/claude-0/s/350207994805/scratchpad/cb/"
base={r["id"]:r for r in json.load(open(D+"site/recipes.json"))["recipes"]}
FISHSW=["fish","Fish-free (Worcestershire / Caesar)","Most Worcestershire sauce and Caesar dressing contain anchovies. Use a brand labeled vegan or anchovy-free in the same amount, or swap 1 tsp low-sodium soy sauce (or gluten-free tamari) per 1 tsp Worcestershire."]
SHELLSW=["fish","No shellfish (oyster sauce)","Oyster sauce is made from oysters. Use a vegetarian mushroom \"oyster\" sauce in the same amount, or hoisin thinned with a splash of water."]
FISHSAUCE=["fish","No fish sauce","Use the same amount of low-sodium soy sauce (or gluten-free tamari) plus a squeeze of lime."]
def fix(rid,r,ingtext,ch):
  t=ingtext.lower(); co=set(r["contains"]); keys={s[0] for s in r["swaps"]}; ch_=0
  wor="worcestershire" in t and not re.search(r"(vegan|vegetarian|anchovy-free)[^\"]{0,20}worcestershire",t)
  if wor or "caesar" in t or "fish sauce" in t or "anchov" in t:
    if ch!="Seafood" and "fish" not in co: co.add("fish");ch_=1
    if "fish" not in keys:
      r["swaps"].append(FISHSAUCE if ("fish sauce" in t and not wor) else FISHSW);ch_=1
  if "oyster sauce" in t:
    if "shellfish" not in co: co.add("shellfish");ch_=1
    if not any(s[0]=="fish" and "oyster" in s[2].lower() for s in r["swaps"]): r["swaps"].append(SHELLSW);ch_=1
  if co&{"fish","shellfish","pork","beef","poultry"} and "vegetarian" in r["diet"]:
    r["diet"]=[d for d in r["diet"] if d not in("vegetarian","vegan")];ch_=1
  r["contains"]=sorted(co,key=lambda x:["dairy","gluten","egg","peanut","treenut","soy","sesame","fish","shellfish","pork","beef","poultry","alcohol","mushroom","onion","beans","cilantro","apple","spicy"].index(x))
  return ch_
n=0
for k in range(8):
  p=D+f"enrich_{k}.json";e=json.load(open(p))
  for rid,r in e.items():
    b=base[rid];n+=fix(rid,r,json.dumps(b["ing"]),b["ch"])
  json.dump(e,open(p,"w"),ensure_ascii=False,indent=1)
for b in range(10,17):
  p=D+f"b{b}.json";L=json.load(open(p))
  for r in L: n+=fix(r["id"],r,json.dumps(r["ing"]),r["ch"])
  json.dump(L,open(p,"w"),ensure_ascii=False,indent=1)
print("normalized",n)
