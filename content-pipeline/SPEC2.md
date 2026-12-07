# Cookbook spec v2 additions (read AFTER SPEC.md; where they disagree, this file wins)

The cookbook is becoming a sellable app for a broad audience, while staying easy to follow. Version 2 adds four required fields to EVERY recipe, opens up a few ingredients, renames one chapter, and adds new chapters.

## Changed rules
- **Chapter rename:** "Jailhouse / Commissary" is now **"Barracks / Dorm"** (same filter key `jail`). Write for barracks, dorm rooms, camping and late nights. The `history` field can still mention that many of these dishes come from prison/commissary cooking, stated honestly, but the chapter voice is barracks/dorm.
- **Fish and shellfish:** allowed ONLY in the new **Seafood** chapter. Everywhere else, still none.
- **Apples:** now allowed (tag `apple`).
- **Cilantro:** allowed only as an **optional garnish**, written as "(optional)", tagged `cilantro`, with a swap (parsley or green onion). Never in a base sauce or marinade.
- Nick/Monica/Russ `por` rows stay. For fish dishes, still give all three rows.

## New required fields
### `single` — Cooking for one
```
"single": {"type": "scale" | "batch",
           "ing": ["<qty-first lines for ONE serving>", ...],
           "changes": ["<1-4 short lines: smaller pan, time/temperature change, appliance swap, what to do with leftovers of an opened can, etc.>"]}
```
- `scale`: the dish can honestly be made as one portion. `ing` lists every ingredient for one standard serving (matching `serving[0]`), with amounts rounded to real kitchen measures (1 egg, not ⅙ egg; "1 small (6 oz) chicken breast"; ¼ cup; 1 tsp; "pinch"). Leave out nothing a step needs. Equipment/time changes go in `changes` (e.g. "Use an 8\" skillet", "Air fryer at 400°F, 8–10 min instead of the oven", "Rice: cook ⅓ cup dry with ⅔ cup water or use a microwave pouch").
- `batch`: the dish can't sensibly be made for one (brisket, pork butt, whole turkey, 9×13 casseroles, cakes, sauces, meal-prep weeks). `ing` may be `[]`. `changes` must say how to cook it for one person anyway: make the full or half batch, portion into single servings of X, refrigerate up to 3–4 days or freeze up to N months, reheat to 165°F. Give a half-batch option where it works (e.g. "Half batch: 8×8 pan, bake 25–30 min").

### `swaps` — substitutions for every palate
```
"swaps": [[key, label, text], ...]
```
- `key` from: `dairy gluten egg nuts soy sesame pork beef poultry meat fish spicy mushroom onion beans cilantro apple alcohol lowcarb budget kid`.
- `label`: short heading, e.g. "Dairy-free", "Gluten-free", "Vegetarian", "No pork", "Low-carb", "Budget", "Picky kids", "No onions", "No mushrooms".
- `text`: specific swap with amounts and what changes (texture, time, safe temperature). If a swap changes the safe internal temperature (e.g. ground beef → ground turkey is 165°F, not 160°F), say so.
- Include a swap for EVERY allergen/avoidance the recipe `contains` where a reasonable swap exists (dairy, gluten, egg, nuts, soy, sesame, pork, beef, mushroom, onion, beans, cilantro, alcohol, fish). Plus `meat` (vegetarian version) when one is realistic, and `lowcarb`, `budget` and `kid` where useful.
- Usually 4–8 swaps for a main dish, 2–5 for sides, sauces, desserts and drinks. Don't pad: if no honest swap exists, leave it out.
- Never claim "allergen-free" or "safe for allergies". Say "dairy-free version", and remind readers to check labels for gluten (e.g. soy sauce → tamari labeled gluten-free).

### `contains`
List of tags that are TRUE for the recipe as written (base recipe, not swaps, not optional toppings): `dairy gluten egg peanut treenut soy sesame fish shellfish pork beef poultry alcohol mushroom onion beans cilantro apple spicy`.
- `onion` includes onion powder and garlic? No: `onion` = onions, shallots, green onions, onion powder. (Garlic is not tagged.)
- `spicy` = the base (Mild) version already has noticeable heat (e.g. hot sauce in the base, jalapeño in the base). Chili powder and black pepper alone don't count.
- `gluten` includes flour, regular soy sauce, beer, panko, bread, pasta, tortillas (flour), ramen.
- `soy` includes soy sauce, tofu, edamame, most teriyaki.

### `diet`
Subset of `["vegetarian","vegan","glutenfree","dairyfree"]` that is TRUE for the recipe as written (no meat/fish/poultry, incl. no chicken/beef broth or Worcestershire with anchovies for vegetarian; vegan also no dairy/egg/honey; glutenfree means no gluten-containing ingredients assuming GF-labeled sauces where listed; dairyfree no dairy).

## New chapters (exact strings)
20-Minute Weeknights · Meatless Mains · World Flavors · Seafood · Air Fryer Favorites · Breads & Baking · Drinks & Smoothies. Existing chapter strings are unchanged except "Barracks / Dorm".

Meal tags: drinks/smoothies use `["snack"]` and/or `["breakfast"]`; breads use `["side"]`.

## Planned titles, Batches 10–16 (R196–R335)
### Batch 10 (R196–R215) · 20-Minute Weeknights (all must truly be ≤30 min total incl. preheat; most ~20)
R196 Blackstone Garlic-Butter Steak Bites · R197 Sheet-Pan Chicken Fajitas · R198 15-Minute Pesto Chicken Pasta · R199 Turkey Smash Tacos · R200 Cajun Chicken and Rice Skillet · R201 Air-Fryer Honey Sriracha Chicken Bowls · R202 Lemon Garlic Butter Chicken Cutlets · R203 Cheesy Beef Taco Skillet Pasta · R204 Air-Fryer Parmesan Pork Chops · R205 Italian Sausage and Tortellini Skillet · R206 Hawaiian BBQ Chicken Skillet with Pineapple · R207 Creamy Mushroom Chicken · R208 Blackstone Hibachi Steak and Zucchini · R209 Beef and Black Bean Burrito Skillet · R210 Kielbasa, Pepper and Potato Hash · R211 Buffalo Chicken Rice Bowls · R212 Blackstone Steak Frites · R213 French Onion Chicken Skillet · R214 Garlic Parmesan Orzo with Chicken Sausage · R215 Thai-Style Peanut Chicken Noodles

### Batch 11 (R216–R235) · Meatless Mains (diet must include "vegetarian"; use vegetable broth; vegetarian Worcestershire or omit)
R216 Black Bean Burgers · R217 Three-Bean Vegetarian Chili · R218 Eggplant Parmesan · R219 Chickpea Coconut Curry · R220 Blackstone Veggie Fried Rice · R221 Loaded Black Bean Stuffed Sweet Potatoes · R222 Cheese and Bean Enchiladas · R223 Lentil Sloppy Joes · R224 Portobello Mushroom Cheesesteaks · R225 Spinach and Ricotta Stuffed Shells · R226 Crispy Tofu Teriyaki Bowls · R227 Blackstone Veggie Fajitas · R228 Caprese Grilled Cheese with Tomato Soup · R229 Margherita Flatbread Pizzas · R230 Roasted Vegetable Lasagna · R231 Air-Fryer Falafel Bowls · R232 Sweet Potato and Black Bean Tacos · R233 Pasta Primavera · R234 Air-Fryer Buffalo Cauliflower Bites · R235 Shakshuka

### Batch 12 (R236–R255) · World Flavors
R236 Butter Chicken · R237 Thai Basil Chicken (Pad Kra Pao) · R238 Vietnamese Lemongrass Pork Rice Bowls · R239 Chicken and Sausage Jambalaya · R240 Smoked Jamaican Jerk Chicken · R241 Hawaiian Huli Huli Chicken · R242 Filipino Chicken Adobo · R243 Cuban Sandwiches with Mojo Pork · R244 Blackstone Korean BBQ Short Ribs (Galbi) · R245 Chicken Tikka Kebabs · R246 Japanese Chicken Curry · R247 Chicken Pad Thai · R248 Moroccan Chicken and Chickpea Stew · R249 Traeger Brazilian Picanha · R250 Smoked Peruvian-Style Chicken with Green Sauce (no cilantro: parsley/basil/jalapeño sauce) · R251 Pork Schnitzel with Lemon · R252 Chicken and Andouille Gumbo · R253 Turkish Beef Kofta Kebabs · R254 Smoked Hawaiian Kalua Pork · R255 Smoked Char Siu Pork

### Batch 13 (R256–R275) · Breakfast ×12 (chapter "Breakfast"; most ≤15 min or make-ahead) + Drinks & Smoothies ×8
R256 5-Minute Egg and Cheese Breakfast Wraps · R257 Chia Seed Pudding Jars · R258 Breakfast Quesadillas · R259 Sheet-Pan Pancakes · R260 Freezer Sausage and Egg English Muffins · R261 Cottage Cheese Protein Pancakes · R262 Avocado Toast with Jammy Eggs · R263 Breakfast Pizza · R264 Bakery-Style Blueberry Muffins · R265 Chilaquiles Rojos · R266 Banana Bread Baked Oatmeal · R267 Blackstone French Toast · R268 Peanut Butter Banana Protein Shake · R269 Berry Spinach Smoothie · R270 Classic Lemonade (with strawberry and mint variations) · R271 Watermelon Agua Fresca · R272 Cold Brew Coffee Concentrate · R273 Southern Sweet Tea · R274 Horchata · R275 Smoked Simple Syrups and Mocktails

### Batch 14 (R276–R295) · Air Fryer Favorites ×8 + One-Pot & Slow Cooker ×6 + Seafood ×6
R276 Air-Fryer Buffalo Wings · R277 Crispy Air-Fryer Chickpeas · R278 Air-Fryer Bang Bang Chicken · R279 Air-Fryer Egg Rolls · R280 Air-Fryer Meatloaf Muffins · R281 Air-Fryer Steak and Potatoes · R282 Air-Fryer Jalapeño Poppers · R283 Air-Fryer Calzones · R284 Slow Cooker Salsa Chicken · R285 Slow Cooker Chili Mac · R286 Slow Cooker Honey Garlic Chicken · R287 Slow Cooker Beef Ragu · R288 Slow Cooker Mississippi Pot Roast · R289 Slow Cooker Creamy Chicken Taco Soup · R290 Blackstone Shrimp Fried Rice · R291 Baja Fish Tacos · R292 Traeger Smoked Salmon · R293 Garlic Butter Shrimp Scampi · R294 Cajun Shrimp and Sausage Foil Packs · R295 Air-Fryer Salmon Bites
(Fish/shellfish safe temp: 145°F or flesh opaque and flakes; shrimp opaque/pink, ~120–145°F per USDA guidance on cooking until opaque.)

### Batch 15 (R296–R315) · Breads & Baking ×8 + Seafood ×4 + Desserts ×8
R296 Easy Pizza Dough · R297 Homemade Burger Buns · R298 Flour Tortillas · R299 Flaky Buttermilk Biscuits · R300 Classic Banana Bread · R301 Garlic Knots · R302 Soft Pretzels · R303 Skillet Focaccia · R304 Blackened Mahi-Mahi Bowls · R305 Shrimp and Grits · R306 Crispy Fish Sandwiches · R307 Traeger Smoked Shrimp · R308 Smoked Apple Crisp · R309 Lemon Bars · R310 Tres Leches Cake · R311 Peanut Butter Cookies · R312 Key Lime Pie · R313 Air-Fryer Churro Bites · R314 Chocolate Lava Cakes · R315 Carrot Cake Cupcakes

### Batch 16 (R316–R335) · Holiday & Party ×10 + Sides ×10
R316 Christmas Morning Cinnamon Rolls · R317 Smoked Candied Pecans · R318 Game-Day Buffalo Chicken Dip · R319 Seven-Layer Bean Dip · R320 Smoked Elote Dip · R321 Brown Sugar Bacon-Wrapped Smokies · R322 Brown Sugar Glazed Pork Loin · R323 Traeger Smoked Cheeseburgers · R324 Holiday Sweet Potato Casserole · R325 Fresh Cranberry Sauce · R326 Southern Potato Salad · R327 Quick Refrigerator Pickles · R328 Cucumber Tomato Salad · R329 Southern Collard Greens · R330 Mexican Red Rice · R331 Charro Beans · R332 Roasted Garlic Parmesan Asparagus · R333 Honey Butter Skillet Carrots · R334 From-Scratch Air-Fryer French Fries · R335 Classic Caesar Salad

### Batch 17 (R336–R355) · Barracks / Dorm ×6 + Soups & Chili ×4 + Meal-Prep Weeks ×3 + Takeout at Home ×3 + Italian Night ×2 + Taco & Mexican Night ×2
Barracks / Dorm (R336–R341): built for a barracks room or dorm with NO stove or oven: only a microwave, electric kettle, mini-fridge, and (where named) a small rice cooker or hot plate. Ingredients must be things you can buy at a commissary/convenience store/grocery and keep in a mini-fridge. Every one also needs an `alt` with a normal-kitchen stovetop method. Microwave food safety: stir/rotate, cover, let stand, and check 165°F for reheated/cooked chicken and eggs; use precooked chicken (rotisserie, pouch) or say plainly that raw chicken needs a real cooker. Keep the honest, fun voice of the chapter.
R336 Microwave Mug Mac and Cheese [Barracks / Dorm] · R337 Rice-Cooker Chicken and Broccoli [Barracks / Dorm] · R338 Microwave Egg Fried Rice [Barracks / Dorm] · R339 Microwave Loaded Baked Potato [Barracks / Dorm] · R340 Kettle Ramen Upgrade with Soft Egg and Chicken [Barracks / Dorm] · R341 No-Cook Protein Snack Boxes [Barracks / Dorm] · R342 Lasagna Soup [Soups & Chili] · R343 Italian Wedding Soup [Soups & Chili] · R344 Beef and Barley Soup [Soups & Chili] · R345 Green Chile Chicken Stew [Soups & Chili] · R346 Smoker Sunday Meal-Prep Week [Meal-Prep Weeks] · R347 $50 Budget Meal-Prep Week [Meal-Prep Weeks] · R348 Cooking-for-One Meal-Prep Week [Meal-Prep Weeks] · R349 Sesame Chicken [Takeout at Home] · R350 Mongolian Beef [Takeout at Home] · R351 Sweet and Sour Chicken [Takeout at Home] · R352 Chicken Marsala [Italian Night] · R353 Baked Gnocchi with Sausage [Italian Night] · R354 Air-Fryer Chicken Chimichangas [Taco & Mexican Night] · R355 Carne Guisada [Taco & Mexican Night]
Meal-Prep Weeks: follow the shape of R096/R097 in site/recipes.json (one recipe object that is a whole plan: shopping list as ing, batch-cook order and portion/fridge-vs-freezer/reheat steps; USDA fridge 3–4 days, freeze the rest; never double-allocate an ingredient). The $50 week states prices are estimates that vary by store. The Smoker Sunday week needs an oven-only `alt`. The Cooking-for-One week is sized for 1 person, 5 days.

## Equipment: anyone with anything can cook it (Nick, 2026-12-06)
Don't assume the reader owns a smoker, flat-top griddle, air fryer, slow cooker, rice cooker, Dutch oven, cast iron, waffle iron, spiralizer, blender or food processor. Recommend the best tool, but every recipe must be cookable with a basic kitchen (oven + stovetop + a skillet + a pot + a sheet pan). A grill and a microwave are bonus options.

### New required field `alt` — other ways to cook it
```
"alt": [[key, label, text], ...]
```
- `key` from: `oven stovetop grill smoker griddle airfryer slowcooker pressure microwave nospecial`.
- `label`: e.g. "No smoker? Oven method", "No griddle? Skillet method", "No air fryer? Oven method", "No slow cooker? Dutch oven / pot method", "Have a gas or charcoal grill?", "Have an Instant Pot?", "No blender?".
- `text`: concrete method with temperatures, rack position, pan, time ranges, doneness cue and the safe internal temperature, plus what's different (e.g. "no smoke flavor; add ½ tsp smoked paprika to the rub").
- REQUIRED whenever the main method uses a smoker, griddle, air fryer, slow cooker, rice cooker, Dutch oven, cast iron, waffle iron, spiralizer, blender/food processor or other specialty tool: at least one alt using only basic equipment. Also add a grill alt for smoker/griddle recipes and a pressure-cooker alt for long braises where it genuinely works.
- Recipes that already use only basic equipment: `alt` may be `[]` or offer a helpful option (e.g. air fryer or grill).
- Write the `g` "Equipment" row as "Best: <tool> · Also: <basic option>" when an alt exists, e.g. "Best: smoker · Also: oven".
- Generic wording in new text: say "pellet smoker", "flat-top griddle", "air fryer" (it's fine to keep brand names that already appear in titles).
