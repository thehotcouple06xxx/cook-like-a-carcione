import json,re,os,csv,io,shutil
D=os.path.dirname(os.path.abspath(__file__));DATE="2026-12-06"
CHAPTERS=[
 ["The Smoker","Pellet-smoker cooks: low smoke, hot finish. Every recipe also has an oven or grill method."],
 ["Blackstone Nights","Flat-top griddle dinners: hot zone, cool zone, done fast. Skillet methods included."],
 ["20-Minute Weeknights","Start to plate in about 20 minutes, preheat included."],
 ["Home-Style Classics","Sunday-dinner food that feeds a crowd and freezes well."],
 ["Health Nut / High-Protein","Lean, macro-friendly, and still worth eating."],
 ["Meatless Mains","Vegetarian dinners hearty enough for meat eaters."],
 ["World Flavors","Indian, Thai, Vietnamese, Caribbean, Hawaiian, Filipino, Korean, Brazilian and more."],
 ["Taco & Mexican Night","Tacos, enchiladas, and slow-braised pork and beef."],
 ["Italian Night","Red sauce, cheese, and pasta for a crowd."],
 ["Takeout at Home","The takeout favorites, lighter and faster at home."],
 ["Seafood","Shrimp, salmon and white fish, from the smoker, griddle and air fryer."],
 ["Soups & Chili","Big pots for cold nights and easy lunches."],
 ["One-Pot & Slow Cooker","Set it, walk away, come back to dinner. Stovetop and oven methods included."],
 ["Air Fryer Favorites","Crispy without the fryer. Oven methods included."],
 ["Barracks / Dorm","Ramen, chips, and a kettle: budget cooking for barracks, dorms, camping and late nights."],
 ["Breakfast","Grab-and-go weekday mornings and slow weekend breakfasts."],
 ["Lunches & Wraps","Built to travel."],
 ["Sides","Go-withs for everything else."],
 ["Sauces, Rubs & Butters","The building blocks."],
 ["Breads & Baking","Doughs, buns, tortillas and quick breads."],
 ["Drinks & Smoothies","Shakes, smoothies, lemonades and coffee."],
 ["Kids & Movie Night","Mild, fun, and hands-on."],
 ["Desserts","Sweet finishes, from skillet cookies to smoked s'mores."],
 ["Holiday & Party","Big-day cooks, game-day spreads and crowd food."],
 ["Meal-Prep Weeks","Full cook-day plans with shopping lists and per-person portions."]]
ORDER=[c[0] for c in CHAPTERS]
d=json.load(open(f"{D}/site/recipes.json"))
photos={r["id"]:{"photo":r["photo"],"photoCredit":r["photoCredit"]} for r in d["recipes"] if r.get("photo")}
photos.update(json.load(open(f"{D}/photos_b17.json")))
NEW,bo=[],{}
for n in range(10,18):
  for r in json.load(open(f"{D}/b{n}.json")):
    r["date"]=DATE;r["status"]="Draft";r["photo"]=None;r.pop("photoCredit",None)
    p=photos.get(r["id"])
    if p: r["photo"]=p["photo"];r["photoCredit"]=p["photoCredit"]
    for k in ("note","upgrade","history"): r.setdefault(k,None)
    NEW.append(r);bo[r["id"]]=n
ids={r["id"] for r in NEW}
d["recipes"]=[r for r in d["recipes"] if r["id"] not in ids]+NEW
d["recipes"].sort(key=lambda r:(ORDER.index(r["ch"]),r["id"]))
a=[r["id"] for r in d["recipes"]];assert len(a)==len(set(a))
t=[r["title"].lower() for r in d["recipes"]];dup={x for x in t if t.count(x)>1};assert not dup,dup
d["chapters"]=CHAPTERS;d["edition"]="Edition 2 · Dec 6, 2026"
json.dump(d,open(f"{D}/site/recipes.json","w"),ensure_ascii=False,separators=(",",":"))
fam=json.loads(json.dumps(d))
for r in fam["recipes"]: r["por"]=[]
os.makedirs(f"{D}/site_family",exist_ok=True)
json.dump(fam,open(f"{D}/site_family/recipes.json","w"),ensure_ascii=False,separators=(",",":"))
pg=open(f"{D}/site/index.html").read();assert pg.count('const MODE="personal";')==1
pg=pg.replace('const MODE="personal";','const MODE="family";').replace("<title>Nick's Backyard Cookbook</title>","<title>Nick's Family Cookbook</title>")
open(f"{D}/site_family/index.html","w").write(pg)
# markdown for ALL recipes (v2 sections) — regenerated so masters match the page
def clean(x): return re.sub(r"</?t>","",x)
def slug(t): return re.sub(r"[^a-z0-9]+","-",t.lower()).strip("-")[:48]
FL={"home":"home-style","health":"high-protein","jail":"barracks-dorm","smoker":"smoker","quick":"under-30","freezer":"freezer-friendly","kid":"kid-friendly","prep":"meal-prep"}
old_files={}
for row in csv.reader(open(f"{D}/Recipe_Index_all.csv")):
  if row and row[0].startswith("R"): old_files[row[0]]=row[12].split("/")[-1]
shutil.rmtree(f"{D}/md_v2",ignore_errors=True);os.makedirs(f"{D}/md_v2")
rows=[]
for r in d["recipes"]:
  fn=old_files.get(r["id"]) or f"{r['id']}_{slug(r['title'])}.md"
  p=r.get("photoCredit")
  L=[f"# {r['title']}",f"ID: {r['id']} · Status: {r['status']}{' '+r.get('date','') if r['status']=='Tested' else ' (not yet cooked)'} · Chapter: {r['ch']} · Meal: {', '.join(r.get('meal',[]))} · Diet: {', '.join(r.get('diet',[])) or '—'} · Contains: {', '.join(r.get('contains',[])) or '—'} · Tags: {', '.join([FL.get(x,x) for x in r['f']]+r.get('tags',[]))}","",f"> {r['head']}",""]
  L.append(" · ".join(f"**{k}** {v}" for k,v in r["g"]));L+=["","## Ingredients"]
  for h,items in r["ing"]: L.append(f"**{h}**");L+=[f"- {i}" for i in items];L.append("")
  L.append("## Method")
  for i,(a1,b1) in enumerate(r["steps"],1): L.append(f"{i}. **{a1}** {clean(b1)}")
  s1=r["single"];L+=["","## Cooking for one",f"Type: {'scales to one serving' if s1['type']=='scale' else 'best made as a batch, then portioned'}"]
  if s1["ing"]: L+=["**One serving:**"]+[f"- {x}" for x in s1["ing"]]
  L+=[f"- {clean(x)}" for x in s1["changes"]]
  L+=["","## Swaps"]+[f"- **{l}:** {clean(t1)}" for k,l,t1 in r["swaps"]]
  if r["alt"]: L+=["","## Other ways to cook it"]+[f"- **{l}:** {clean(t1)}" for k,l,t1 in r["alt"]]
  L+=["","## Portions and nutrition (estimates, not lab-tested)","| | Portion | kcal | Protein | Carbs | Fat |","|---|---|---|---|---|---|"]
  for w,po,k,pp,c,fa in r["por"]: L.append(f"| {w} | {po} | ~{k} | ~{pp} g | ~{c} g | ~{fa} g |")
  s=r.get("serving")
  if s: L.append(f"| One standard serving | {s[0]} | ~{s[1]} | ~{s[2]} g | ~{s[3]} g | ~{s[4]} g |")
  L+=["","## Make it hotter"]+[f"- {h}" for h in r["heat"]]+["","## Make ahead and storage",r["store"],""]
  if r.get("note"): L+=["## Honest note",r["note"],"","## Kitchen upgrade",r["upgrade"],"","## A little history",r["history"],""]
  L+=["## Photo",(f"Example photo (not from our kitchen): {p['by']}, {p['lic']}, {p['src']}" if p else "(none yet)"),""]
  L+=["## From our kitchen",f"- {r['log']}","","## Revision history"]
  if r["id"] in bo: L.append(f"- v2.0 {DATE}: created for Edition 2, Batch {bo[r['id']]}. Not yet cooked.")
  else: L+=["- v1.0: original version (Edition 1).",f"- v2.0 {DATE}: added Cooking for one, Swaps, allergen/diet tags and basic-kitchen methods (Edition 2)."]
  if int(r["id"][1:])<=15:
    # original hand-written masters: append v2 sections only, never overwrite
    A=["","## Cooking for one (added v2, 2026-12-06)",f"Type: {'scales to one serving' if s1['type']=='scale' else 'best made as a batch, then portioned'}"]
    if s1["ing"]: A+=["**One serving:**"]+[f"- {x}" for x in s1["ing"]]
    A+=[f"- {clean(x)}" for x in s1["changes"]]
    A+=["","## Swaps (added v2)"]+[f"- **{l}:** {clean(t1)}" for k,l,t1 in r["swaps"]]
    if r["alt"]: A+=["","## Other ways to cook it (added v2)"]+[f"- **{l}:** {clean(t1)}" for k,l,t1 in r["alt"]]
    A+=["",f"Diet: {', '.join(r.get('diet',[])) or '—'} · Contains: {', '.join(r.get('contains',[])) or '—'}",f"- v2.0 {DATE}: added Cooking for one, Swaps, tags and basic-kitchen methods."]
    os.makedirs(f"{D}/md_append",exist_ok=True);open(f"{D}/md_append/{fn}","w").write("\n".join(A)+"\n")
  else:
    open(f"{D}/md_v2/{fn}","w").write("\n".join(L)+"\n")
  app=r["g"][-1][1].split(" · ")[0]
  rows.append([r["id"],r["title"],r["status"],r.get("date","") if r["status"]=="Tested" else "",app,"/".join(x.title() for x in r.get("meal",[])),r["ch"],str(r["time"]),str(r["serves"]),"",";".join([FL.get(x,x) for x in r["f"]]+r.get("diet",[])),DATE,"Kitchen/Recipes/"+fn,"example photo" if p else ""])
rows.sort(key=lambda x:x[0])
hdr="recipe_id,title,status,tested,primary_appliance,category,cookbook_chapter,total_time_min,yield,rating,tags,last_updated,recipe_file,photos"
buf=io.StringIO();csv.writer(buf,lineterminator="\n").writerows(rows)
open(f"{D}/Recipe_Index_v2.csv","w").write(hdr+"\n"+buf.getvalue())
print(len(d["recipes"]),"recipes;",len(NEW),"new;",sum(1 for r in d["recipes"] if r.get("photo")),"photos")
