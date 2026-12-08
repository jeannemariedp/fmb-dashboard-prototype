# Metrics

Every number on the three dashboards: what it counts, where it's likely to come from, and whether it's tracked today. **The values are placeholders** from `data/dashboard.json`, there to show the shape and scale of each number. The development team replaces them with real data. All numbers follow the page's filters (region and date range) unless stated.

**For the development team:** for each row, confirm the source (by system and field), whether it's tracked today, and how it's worked out. *No* is only set where the spec already says so: recipes added to menus, and the link from a search to the recipe viewed (which every conversion number needs). Everything else is *To confirm*. The likely source is a starting point, not a decision.

## Recipe loading

| Number | Placeholder | What it counts | Likely source | Tracked today |
|---|---|---|---|---|
| Recipes loaded over time | bars per month | Recipes added to the library each month | Recipe records (date added) | To confirm |
| Running total | line | Recipes in the library at the end of each month | Recipe records | To confirm |
| Category mix · largest category | Mains, 85 / 34% | The category with the most complete recipes, and its share | Recipe records (category) | To confirm |
| Categories · Largest · Smallest | 11 · Mains 34% · Sauces 1% | Categories in use, and the largest and smallest by share | Recipe records (category) | To confirm |
| Within BNF margins | 180 / 72% of 250 | Recipes whose nutrients fall within BNF margins | Recipe nutrition data, checked against BNF margins | To confirm |
| Most common fail | Salt | The nutrient recipes most often fail on | Recipe nutrition data | To confirm |
| No BNF data | 14 | Recipes with no nutrition data to check | Recipe nutrition data | To confirm |
| Plant-based (vegan) | 95 / 38% | Vegan recipes, and their share of the library | Recipe records (dietary tag) | To confirm |
| Target · Gap to target | 50% · 30 recipes | The company target, and recipes needed to reach it | Set by the business; the gap from recipe records | To confirm |
| Most tagged impact area | Gut health, 64 / 26% | The impact tag on the most recipes (a recipe can have several) | Recipe records (impact tags) | To confirm |
| Recipes with a tag · Untagged | 142 of 250 · 108 | Recipes with at least one impact tag, and those with none | Recipe records (impact tags) | To confirm |
| Beans is How recipes | 7 / 3% | Recipes in the campaign, and their share of the library | Recipe records (campaign tag) | To confirm |
| Campaign downloads | 1,320 | Downloads of the campaign recipes | Download events | To confirm |
| All bean recipes | 46 | Recipes with beans, in the campaign or not | Recipe records (ingredients) | To confirm |
| Incomplete recipes | 13 of 50 | New recipes missing required fields | Recipe records | To confirm |
| No expert | 8 recipes | Recipes with no expert credited | Recipe records (expert) | To confirm |

## Search findings

| Number | Placeholder | What it counts | Likely source | Tracked today |
|---|---|---|---|---|
| Top search terms | word cloud | Searches per term; terms that found nothing are faded | Search log | To confirm |
| Top converting | vegan brunch, 909 / 64% | The term (20+ searches) most likely to lead to a recipe view | Search log, linked to recipe views | No: search to view isn't linked |
| Worst converting | soup, 51 / 8% | The term (20+ searches) least likely to lead to a view | Search log, linked to recipe views | No, as above |
| Searches | 1,420 | Searches for the term | Search log | To confirm |
| Led to a view · Led to a download | 64% · 31% | Searches for the term that led to a recipe view, or a download | Search log, linked to views and downloads | No, as above |
| Results shown | 112 | Results the search returned | Search log | To confirm |
| Trending | traybake, 980 / +140% | The term with the biggest rise on the previous period | Search log | To confirm |
| New terms · Falling fastest | 23 · salad | Terms not searched in the previous period; the biggest fall | Search log | To confirm |
| Searches with no results | 12 terms | Terms whose searches returned nothing | Search log (result count) | To confirm |

## Recipe popularity

| Number | Placeholder | What it counts | Likely source | Tracked today |
|---|---|---|---|---|
| Downloads over time | bars per month | Downloads per month; the dashed line is the same period last year | Download events | To confirm |
| Most downloaded | Smoky bean chilli, +18% / +63 | The recipe downloaded most, and the change on the period before | Download events | To confirm |
| Downloads | 410 | Downloads of the recipe | Download events | To confirm |
| View → download | 64% | Downloads ÷ views for the recipe | Download and view events | To confirm |
| Rank | #1 of 214 | The recipe's place by downloads in the region | Download events | To confirm |
| Most viewed | Miso roast cauliflower, +24% / +159 | The recipe opened most, and the change on the period before | View events | To confirm |
| Views (top recipe) · Downloads | 820 · 57 | Views and downloads of the most viewed recipe | View and download events | To confirm |
| Most added to menus | Charred hispi cabbage…, +50% / +4 | The recipe added to the most site menus, and the change | Menu adds | No: menu tracking isn't built |
| Menu adds · Sites · Still on menu | 12 · 9 · 7 of 12 | Times added, sites that added it, and adds still on a menu | Menu adds | No, as above |
| Top expert | Priya N., +11% / +123 | The expert whose recipes were downloaded most, and the change | Download events, by credited expert | To confirm |
| Downloads · Recipes credited · Downloads per recipe | 1,240 · 18 · 69 | The expert's downloads, recipes, and the average per recipe | Download events and recipe records (expert) | To confirm |
| Low view-to-download | 8 recipes | Recipes viewed often but rarely downloaded | View and download events | To confirm |
