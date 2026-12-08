# Metrics

Every number on the three dashboards: what it counts, where it would come from, and whether it's tracked today. Sample values are from `data/dashboard.json`. All numbers follow the page's filters (region and date range) unless stated.

**Tracked today** is *no* only where the spec says so (menu adds, search to view). The *yes* and *partly* rows are assumptions from what the cookbook does today (chefs search, view and download recipes) and need confirming with the cookbook team. The data sources are described by what they hold, not by system name, for the same reason.

## Recipe loading

| Number | Sample | What it counts | Data source | Tracked today |
|---|---|---|---|---|
| Recipes loaded over time | bars per month | Recipes added to the library each month | Recipe records (date added) | Yes |
| Running total | line | Recipes in the library at the end of each month | Recipe records | Yes |
| Category mix · largest category | Mains, 85 / 34% | The category with the most complete recipes, and its share | Recipe records (category) | Yes |
| Categories · Largest · Smallest | 11 · Mains 34% · Sauces 1% | Categories in use, and the largest and smallest by share | Recipe records (category) | Yes |
| Within BNF margins | 180 / 72% of 250 | Recipes whose nutrients fall within BNF margins | Recipe nutrition data, checked against BNF margins | Partly: 14 recipes have no BNF data |
| Most common fail | Salt | The nutrient recipes most often fail on | Recipe nutrition data | Partly, as above |
| No BNF data | 14 | Recipes with no nutrition data to check | Recipe nutrition data | Yes |
| Plant-based (vegan) | 95 / 38% | Vegan recipes, and their share of the library | Recipe records (dietary tag) | Yes |
| Target · Gap to target | 50% · 30 recipes | The company target, and recipes needed to reach it | Set by the business; the gap from recipe records | Partly: the target is still to confirm |
| Most tagged impact area | Gut health, 64 / 26% | The impact tag on the most recipes (a recipe can have several) | Recipe records (impact tags) | Yes |
| Recipes with a tag · Untagged | 142 of 250 · 108 | Recipes with at least one impact tag, and those with none | Recipe records (impact tags) | Yes |
| Beans is How recipes | 7 / 3% | Recipes in the campaign, and their share of the library | Recipe records (campaign tag) | Yes |
| Campaign downloads | 1,320 | Downloads of the campaign recipes | Download events | Yes |
| All bean recipes | 46 | Recipes with beans, in the campaign or not | Recipe records (ingredients) | Partly: needs an ingredient match |
| Incomplete recipes | 13 of 50 | New recipes missing required fields | Recipe records | Yes |
| No expert | 8 recipes | Recipes with no expert credited | Recipe records (expert) | Yes |

## Search findings

| Number | Sample | What it counts | Data source | Tracked today |
|---|---|---|---|---|
| Top search terms | word cloud | Searches per term; terms that found nothing are faded | Search log | Yes |
| Top converting | vegan brunch, 909 / 64% | The term (20+ searches) most likely to lead to a recipe view | Search log, linked to recipe views | No: search to view isn't linked |
| Worst converting | soup, 51 / 8% | The term (20+ searches) least likely to lead to a view | Search log, linked to recipe views | No, as above |
| Searches | 1,420 | Searches for the term | Search log | Yes |
| Led to a view · Led to a download | 64% · 31% | Searches for the term that led to a recipe view, or a download | Search log, linked to views and downloads | No, as above |
| Results shown | 112 | Results the search returned | Search log | Partly: needs the result count logged |
| Trending | traybake, 980 / +140% | The term with the biggest rise on the previous period | Search log | Yes |
| New terms · Falling fastest | 23 · salad | Terms not searched in the previous period; the biggest fall | Search log | Yes |
| Searches with no results | 12 terms | Terms whose searches returned nothing | Search log (result count) | Partly, as Results shown |

## Recipe popularity

| Number | Sample | What it counts | Data source | Tracked today |
|---|---|---|---|---|
| Downloads over time | bars per month | Downloads per month; the dashed line is the same period last year | Download events | Yes |
| Most downloaded | Smoky bean chilli, +18% / +63 | The recipe downloaded most, and the change on the period before | Download events | Yes |
| Downloads | 410 | Downloads of the recipe | Download events | Yes |
| View → download | 64% | Downloads ÷ views for the recipe | Download and view events | Yes |
| Rank | #1 of 214 | The recipe's place by downloads in the region | Download events | Yes |
| Most viewed | Miso roast cauliflower, +24% / +159 | The recipe opened most, and the change on the period before | View events | Yes |
| Views (top recipe) · Downloads | 820 · 57 | Views and downloads of the most viewed recipe | View and download events | Yes |
| Most added to menus | Charred hispi cabbage…, +50% / +4 | The recipe added to the most site menus, and the change | Menu adds | No: menu tracking isn't built |
| Menu adds · Sites · Still on menu | 12 · 9 · 7 of 12 | Times added, sites that added it, and adds still on a menu | Menu adds | No, as above |
| Top expert | Priya N., +11% / +123 | The expert whose recipes were downloaded most, and the change | Download events, by credited expert | Yes |
| Downloads · Recipes credited · Downloads per recipe | 1,240 · 18 · 69 | The expert's downloads, recipes, and the average per recipe | Download events and recipe records (expert) | Yes |
| Low view-to-download | 8 recipes | Recipes viewed often but rarely downloaded | View and download events | Yes |
