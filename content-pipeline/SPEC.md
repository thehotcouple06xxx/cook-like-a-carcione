# Nick's Backyard Cookbook: recipe writing spec (Batches 3–9)

You are writing recipes for a family cookbook web page. Output is a JSON file: a list of recipe objects in exactly the shape of `example_recipe.json` (same folder), plus two NEW fields described below. Write every recipe fresh in your own words. Never copy text from websites or other cookbooks.

## The household (use for portions and nutrition)
- **Nick**: lifts, ~2,750 kcal / 205 g protein / 300 g carbs / 80 g fat per day. Big portions.
- **Monica**: gym-goer, ~1,800 kcal / 105 P / 230 C / 50 F. Moderate portions.
- **Russ**: Marine on a cut, ~2,100 kcal / 180 P / 200 C / 65 F. Lean, high-protein portions (skin off, less sauce, less starch, more veg).
- Sometimes three young, picky kids eat too. They want mild food.
- **Never use**: fish or seafood (shrimp included), cilantro, apples (no apple juice or apple pie). Cider vinegar is fine. Where a dish traditionally has cilantro, use parsley, green onion, or nothing, and say "no cilantro" only if it helps.
- Equipment: Traeger Pro 34 pellet smoker, large Blackstone griddle, Midea French-door oven-style air fryer (trays, not a basket), conventional/convection oven, stovetop, cast iron, Dutch oven, slow cooker, rice cooker, plenty of thermometers. Don't invent model-specific settings.
- Shops at Ralphs (Southern California). Normal US grocery ingredients.

## Fields (all required)
- `id` "R0xx" (exactly the ID you're assigned), `ch` chapter (exactly as assigned), `title` (as assigned; you may polish wording slightly but keep the dish), `status` "Draft".
- `f`: filter keys, any of `home` `health` `jail` `smoker` `quick` (total time ≤ 30 min, honestly) `freezer` `kid` `prep`. Use the ones that truly apply.
- `meal` (NEW): non-empty list from `breakfast` `lunch` `dinner` `side` `snack` `dessert`. Tag every meal the dish is genuinely eaten at (e.g. egg cups = ["breakfast","snack"]; pulled pork = ["dinner","lunch"]; sauces/rubs = ["side"]).
- `serving` (NEW): `["<what one serving is, e.g. '1 of 8 slices' or 'about 1½ cups'>", kcal, protein_g, carbs_g, fat_g]` for ONE standard serving, where the recipe makes `serves` servings. Numbers are honest estimates (integers).
- `time` integer minutes total elapsed (include rests, chilling, smoking). `serves` integer.
- `tags`: 2–4 short words (appliance, cuisine, style).
- `head`: 1–3 sentence headnote in a warm test-kitchen voice. What it is and why it works. No hype.
- `g`: at-a-glance pairs, 5 items like the example: Serves/Makes, Active, Total, Make ahead or Advance work (expose thawing, marinating, overnight steps), Equipment.
- `ing`: `[[group heading, [lines]]...]` grouped by component in order of use. **Every line must start with the quantity** ("2 lb boneless chuck…", "1 tsp kosher salt", "½ cup…") because the page scales leading numbers. Use unicode fractions (½ ⅓ ¼ ¾ ⅔ ⅛). US measures, °F. Mark optional items "(optional)". Reuse house recipes by ID where natural, e.g. "1 batch BBQ Rub (R009)".
- `steps`: `[[bold lead like "Sear.", body]...]`, 4–8 steps. Each body gives the heat level or temperature, a time range, and a sensory/doneness cue; wrap every temperature in `<t>…</t>` e.g. `<t>165°F</t>`. Every ingredient listed must be used in a step.
- `por`: per-person rows `[who, portion description, kcal, P, C, F]` for **Nick, Monica, Russ** (always all three, in that order). Optional 4th row for an add-on like the example's.
- `heat`: list of 3 strings "Mild: …", "Medium: …", "Hot: …" with specific amounts. Say when to pull the kids' portion before adding heat. For desserts/sweet breakfasts use ["Not a savory dish"].
- `store`: fridge/freezer/reheat guidance specific to the dish (USDA: refrigerate within 2 hours, cooked leftovers 3–4 days, reheat to 165°F).
- `log`: one line: "New for Edition 1, Batch N." plus a useful pairing or tip.
- `note`, `upgrade`, `history`: `null` except in **Jailhouse / Commissary**, where they're required: honest note (sodium/fat, when to eat it), kitchen upgrade (how to make it with real kitchen tools/leftovers from this book), and 2–3 sentences of real, careful history (don't invent specifics).
- `photo`: null.

## Food-safety and cooking standards (USDA)
Poultry and stuffed/leftover dishes 165°F; ground beef/pork 160°F; ground turkey/chicken 165°F; whole cuts of beef/pork 145°F + 3-min rest; egg dishes 160°F. Distinguish the **safety** endpoint from a higher **tenderness/texture** endpoint (pork butt 195–203°F, brisket 200–205°F, ribs bend test, chicken thighs 175–185°F). Smoker: give smoker temp, realistic time ranges, probe placement, and never promise exact finish times for big cuts; build in rest/hold buffers (hold above 140°F, serve within 4 hr). Never thaw on the counter. Air fryer: single layer on trays, swap trays top/bottom halfway. Blackstone: hot zone/cool zone, cues not knob numbers. Oven: say conventional vs convection and rack position.

## Meal-Prep Weeks (R096, R097 only)
Same fields, used like this: `ing` = consolidated shopping list grouped by aisle; `steps` = the cook-day timeline (T+0:00 style leads, e.g. "T+0:00 Light the smoker.") covering every component, cooling, portioning and labeling; `por` = each person's DAILY totals for the week's plan with the portion of each meal described; `serving` = one prepared meal container; `store` = fridge-vs-freezer plan by eating day (don't keep cooked food over 4 days in the fridge; freeze days 4–5 and thaw in the fridge the night before). Reference recipes in this book by ID wherever possible (existing list in `existing_titles.txt` plus the planned titles below).

## Nutrition sanity
Numbers are estimates but must be internally consistent: kcal ≈ 4P + 4C + 9F within ~10%. Nick's rows are biggest, Russ's leanest/highest-protein-ratio, Monica's smallest.

## Planned titles (avoid overlap with anything here or in existing_titles.txt)
### Batch 3 (R056–R075)
- Breakfast: R056 Freezer Breakfast Burritos · R057 Blackstone Buttermilk Pancakes · R058 Biscuits and Sausage Gravy · R059 Sheet-Pan Egg and Sausage Bake · R060 High-Protein Waffles · R061 Smoked Breakfast Fatty
- One-Pot & Slow Cooker: R062 White Chicken Chili · R063 Slow Cooker Beef Barbacoa · R064 Chicken Tortilla Soup · R065 Ranch Bacon "Crack" Chicken · R066 Slow Cooker Italian Beef · R067 Red Beans and Rice with Andouille
- Home-Style Classics: R068 Salisbury Steak with Mushroom Gravy · R069 Sloppy Joes · R070 Baked Meatball Subs · R071 Cheeseburger Casserole
- Health Nut / High-Protein: R072 Egg Roll in a Bowl · R073 Lean Turkey and Bean Chili · R074 Sheet-Pan Chicken Sausage and Vegetables · R075 Chicken Souvlaki Bowls

### Batch 4 (R076–R095)
- Blackstone Nights: R076 Blackstone Smash Burgers · R077 Blackstone Philly Cheesesteaks · R078 Hibachi Chicken and Fried Rice · R079 Carne Asada Street Tacos · R080 Blackstone Chicken Teriyaki · R081 Blackstone Breakfast Hash
- Kids & Movie Night: R082 Sheet-Pan Pizza Night · R083 Cheeseburger Sliders · R084 Crispy Air-Fryer Chicken Tenders · R085 Loaded Sheet-Pan Nachos · R086 Movie-Night Popcorn Bar
- Desserts: R087 Dutch Oven Peach Cobbler · R088 Banana Pudding · R089 Chocolate Chip Skillet Cookie · R090 No-Bake Cheesecake Cups · R091 Smoked S'mores Dip
- Jailhouse / Commissary: R092 Crispy Ramen-Bun Sandwich · R093 Sloppy Ramen Joes · R094 Nacho Spread Bowl · R095 Chili-Cheese Frito Pie in the Bag

### Batch 5 (R096–R115)
- Meal-Prep Weeks: R096 High-Protein Meal-Prep Week · R097 Home-Style Freezer Meal-Prep Week
- Lunches & Wraps: R098 Buffalo Chicken Wraps · R099 Turkey Club Wraps · R100 Tri-Tip Steak and Cheese Wraps · R101 Chicken Salad Croissants (grapes, no apples) · R102 Italian Grinder Sandwiches · R103 Pulled Pork Quesadillas
- Sauces, Rubs & Butters: R104 Alabama White Sauce · R105 Carolina Vinegar Sauce · R106 Parsley Chimichurri · R107 Smash Burger Sauce · R108 Kansas City-Style BBQ Sauce · R109 Homemade Teriyaki Sauce
- Sides: R110 Smoked Corn on the Cob · R111 Loaded Baked Potatoes · R112 Classic Macaroni Salad · R113 Street Corn Salad · R114 Cheesy Garlic Bread · R115 Roasted Brussels Sprouts with Bacon

### Batch 6 (R116–R135)
- The Smoker: R116 Brisket Point Burnt Ends · R117 Smoked Beef Plate Ribs · R118 Smoked Turkey Breast · R119 Pork Belly Burnt Ends · R120 Poor Man's Brisket (Smoked Chuck Roast) · R121 Smoked Queso Dip · R122 Smoked Pork Tenderloin · R123 Smoked Whole Chicken
- Takeout at Home: R124 Better Orange Chicken · R125 Chicken Lo Mein · R126 Air-Fryer General Tso's Chicken · R127 Chicken Katsu with Tonkatsu Sauce · R128 Korean Beef Bowls · R129 Kung Pao Chicken
- Italian Night: R130 Chicken Parmesan · R131 Classic Meat Lasagna · R132 Spaghetti and Meatballs · R133 Creamy Tuscan Chicken Pasta · R134 Sausage and Peppers · R135 Chicken Piccata

### Batch 7 (R136–R155)
- Taco & Mexican Night: R136 Beef Birria Tacos with Consommé · R137 Red Chicken Enchiladas · R138 Slow Cooker Pork Carnitas · R139 Chicken Tinga Tostadas · R140 Pork Chile Verde · R141 Red Pozole with Pork
- Health Nut / High-Protein: R142 Sheet-Pan Lemon-Pepper Chicken and Potatoes · R143 Turkey Stuffed Peppers · R144 Grilled Chicken Cobb Salad · R145 Chicken Shawarma Bowls · R146 Ground Beef Taco Lettuce Wraps · R147 Greek Yogurt Chicken Salad
- Holiday & Party: R148 Smoked Prime Rib · R149 From-Scratch Green Bean Casserole · R150 Classic Sausage Stuffing · R151 Smoked Deviled Eggs
- Jailhouse / Commissary: R152 Ramen-Crust Jailhouse Pizza · R153 Pouch Chicken Rice Bowl · R154 Peanut Butter Ramen · R155 Commissary Honey Bun Cake

### Batch 8 (R156–R175)
- Breakfast: R156 Breakfast Sliders on Hawaiian Rolls · R157 French Toast Casserole · R158 Huevos Rancheros · R159 Steak and Egg Breakfast Tacos · R160 Cottage Cheese Egg Bites
- Lunches & Wraps: R161 Chicken Caesar Pasta Salad · R162 Chicken Pesto Paninis · R163 Smoked Turkey and Swiss Sandwiches · R164 BBQ Chicken Flatbreads · R165 Blackstone Chicken Quesadillas
- Soups & Chili: R166 Loaded Baked Potato Soup · R167 Homemade Chicken Noodle Soup · R168 Broccoli Cheddar Soup · R169 Smoked Brisket Chili · R170 Sausage, Potato and Kale Soup
- Desserts: R171 Smoked Bread Pudding · R172 One-Bowl Fudgy Brownies · R173 Strawberry Shortcake · R174 Pecan Pie Bars · R175 Grilled Pineapple with Cinnamon Sugar

### Batch 9 (R176–R195)
- The Smoker: R176 Smoked Beer Brats with Peppers and Onions · R177 Smoked Chicken Lollipop Drumsticks · R178 Smoked Party Meatballs · R179 Smoked Pulled Chicken · R180 Smoked Pastrami from Corned Beef
- Blackstone Nights: R181 Blackstone Chopped Cheese · R182 Blackstone Yakisoba · R183 Blackstone Patty Melts · R184 Blackstone Steak Fajitas · R185 Blackstone Chicken Gyros
- Health Nut / High-Protein: R186 Lightened Chicken and Broccoli Rice Casserole · R187 Turkey Sausage Breakfast Skillet · R188 Asian Chicken Lettuce Wraps · R189 High-Protein Mac and Cheese · R190 Sheet-Pan Honey Mustard Chicken and Green Beans
- Kids & Movie Night: R191 Air-Fryer Mini Corn Dogs · R192 Creamy Stovetop Mac and Cheese · R193 Pigs in a Blanket · R194 Air-Fryer Mozzarella Sticks · R195 Baked Ham and Cheese Sliders

## Valid chapter names (exact strings)
The Smoker · Blackstone Nights · Home-Style Classics · Health Nut / High-Protein · Taco & Mexican Night · Italian Night · Takeout at Home · Soups & Chili · One-Pot & Slow Cooker · Jailhouse / Commissary · Breakfast · Lunches & Wraps · Sides · Sauces, Rubs & Butters · Kids & Movie Night · Desserts · Holiday & Party · Meal-Prep Weeks
