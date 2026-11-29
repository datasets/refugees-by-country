# Fact check: refugees-by-country

Claims (README intro and "What stands out", release retrieved 2026-11-29):

- End-2025 (period end-year) refugees under UNHCR's mandate, by country of asylum: Germany 2.66 million (2,655,191), Türkiye 2.39 million (2,390,414), Uganda 1.94 million (1,936,719); Germany is first of all countries.
- End-2024 largest host: Iran, 3.49 million (3,489,257). End-2025 Iran: 0.77 million refugees (770,514); 879,500 other people in need of international protection; 1.39 million (1,386,970) refugees returned from Iran during 2025, all with origin Afghanistan.
- UNHCR footnote on the reclassification of about 1 million Afghans in five countries, including 879,500 in Iran (archive/footnotes.csv, 2025, IRN, REF).
- Counting other people in need of international protection, Colombia is first at end-2025: 2.81 million (1,464 refugees + 2,810,778 OIP, all OIP with origin Venezuela).
- World refugees under UNHCR's mandate: 30.96 million (30,958,200) end-2024 to 28.46 million (28,461,306) end-2025, a fall of 2.50 million (2,496,894), the largest end-year-to-end-year fall in the 1951-2025 series (next: 1996, -1,539,055; 2002, -1,522,775). Refugees + OIP: 36.83 million to 35.64 million (-1.19 million).
- Intro: end-2025 world asylum-seekers 9.00 million (8,998,098), OIP 7.18 million (7,177,473), UNRWA Palestine refugees 5.96 million (5,964,782).
- Caveat: Bangladesh end-2025 refugees 1,178,038 and stateless 1,177,962 ("1.18 million in both columns").
- Data section: row counts and country counts (by-asylum 196 + Unknown; by-origin 216 incl. Stateless and Unknown); 2026 is mid-year, 2025 end-year.

Recompute (run in the dataset root; Node 18+, no dependencies):

```sh
node - <<'JS'
const fs=require("fs");
const rd=f=>{const [h,...b]=fs.readFileSync(f,"utf8").replace(/^﻿/,"").trim().split(/\r?\n/);const H=h.split(",").map(x=>x.replace(/"/g,""));return b.map(l=>{const v=[];let s="",q=false;for(const c of l){if(c=='"'){q=!q}else if(c==","&&!q){v.push(s);s=""}else s+=c}v.push(s);return Object.fromEntries(H.map((k,i)=>[k,v[i]]))})};
const A=rd("data/by-asylum.csv"),O=rd("data/by-origin.csv"),P=rd("data/asylum-origin.csv"),n=x=>+x||0;
const yr=y=>A.filter(r=>r.year==y),tot=(y,c)=>yr(y).reduce((s,r)=>s+n(r[c]),0);
const top=(y,f,k)=>yr(y).map(r=>[r.country_of_asylum,f(r)]).sort((a,b)=>b[1]-a[1]).slice(0,k);
const g=(y,iso)=>A.find(r=>r.year==y&&r.country_of_asylum_iso==iso);
const years=[...new Set(A.filter(r=>r.period==="end-year").map(r=>+r.year))].sort((a,b)=>a-b),R=years.map(y=>[y,tot(y,"refugees")]);
const ir=g(2025,"IRN"),co=g(2025,"COL"),bd=g(2025,"BGD");
const raw=rd("archive/population-by-asylum-origin.csv").filter(r=>r.Year=="2025"&&r["Country of asylum (ISO)"]=="IRN"&&r["Returned refugees"]!=="0");
const fn=fs.readFileSync("archive/footnotes.csv","utf8");
console.log(JSON.stringify({
 period:{"2025":[...new Set(yr(2025).map(r=>r.period))],"2026":[...new Set(yr(2026).map(r=>r.period))]},
 top3_refugees_2025:top(2025,r=>n(r.refugees),3), top_refugees_2024:top(2024,r=>n(r.refugees),1),
 top_ref_plus_oip_2025:top(2025,r=>n(r.refugees)+n(r.other_in_need_of_protection),1),
 iran:{refugees2024:+g(2024,"IRN").refugees,refugees2025:+ir.refugees,oip2025:+ir.other_in_need_of_protection,returned_from_iran_2025:+ir.returned_refugees,returns_by_origin:raw.map(r=>[r["Country of origin"],+r["Returned refugees"]])},
 colombia2025:{refugees:+co.refugees,oip:+co.other_in_need_of_protection,oip_venezuelans:+P.find(r=>r.year==2025&&r.country_of_asylum_iso=="COL"&&r.country_of_origin_iso=="VEN").other_in_need_of_protection},
 world2025:{refugees:tot(2025,"refugees"),asylum_seekers:tot(2025,"asylum_seekers"),oip:tot(2025,"other_in_need_of_protection"),unrwa:tot(2025,"unrwa_refugees")},
 world_refugees_2024:tot(2024,"refugees"), change_2025:tot(2025,"refugees")-tot(2024,"refugees"),
 largest_falls:R.slice(1).map((x,i)=>[x[0],x[1]-R[i][1]]).sort((a,b)=>a[1]-b[1]).slice(0,3),
 ref_plus_oip:{"2024":tot(2024,"refugees")+tot(2024,"other_in_need_of_protection"),"2025":tot(2025,"refugees")+tot(2025,"other_in_need_of_protection")},
 bangladesh2025:{refugees:+bd.refugees,stateless:+bd.stateless},
 iran_fall:{fall:+g(2024,"IRN").refugees-+ir.refugees,returns_plus_reclass:+ir.returned_refugees+ +ir.other_in_need_of_protection,remainder:+g(2024,"IRN").refugees-+ir.refugees-(+ir.returned_refugees+ +ir.other_in_need_of_protection)},
 footnote_reclass:/1 million Afghans were, for the first time, reported as other people in need of international protection in five countries/.test(fn),
 footnote_iran_879500:/879,500 people in the Islamic Republic of Iran/.test(fn),
 rows:{by_asylum:A.length,by_origin:O.length,asylum_origin:P.length},
 countries:{asylum:new Set(A.map(r=>r.country_of_asylum_iso)).size,origin:new Set(O.map(r=>r.country_of_origin_iso)).size}
},null,1));
JS
```

Output (compacted):

```
{"period": {"2025": ["end-year"], "2026": ["mid-year"]}, "top3_refugees_2025": [["Germany", 2655191], ["Türkiye", 2390414], ["Uganda", 1936719]], "top_refugees_2024": [["Iran (Islamic Rep. of)", 3489257]], "top_ref_plus_oip_2025": [["Colombia", 2812242]], "iran": {"refugees2024": 3489257, "refugees2025": 770514, "oip2025": 879500, "returned_from_iran_2025": 1386970, "returns_by_origin": [["Afghanistan", 1386970]]}, "colombia2025": {"refugees": 1464, "oip": 2810778, "oip_venezuelans": 2810778}, "world2025": {"refugees": 28461306, "asylum_seekers": 8998098, "oip": 7177473, "unrwa": 5964782}, "world_refugees_2024": 30958200, "change_2025": -2496894, "largest_falls": [[2025, -2496894], [1996, -1539055], [2002, -1522775]], "ref_plus_oip": {"2024": 36833559, "2025": 35638779}, "bangladesh2025": {"refugees": 1178038, "stateless": 1177962}, "iran_fall": {"fall": 2718743, "returns_plus_reclass": 2266470, "remainder": 452273}, "footnote_reclass": true, "footnote_iran_879500": true, "rows": {"by_asylum": 8126, "by_origin": 7854, "asylum_origin": 141478}, "countries": {"asylum": 197, "origin": 216}}
```

Things to check:

- The licence: archive/licence/refugees-README.md ("License" section) and refugees-DESCRIPTION.txt ("License: CC BY 4.0") against https://github.com/PopulationStatistics/refugees and https://cran.r-project.org/package=refugees. UNHCR's own www.unhcr.org terms and definitions pages refused scripted requests (HTTP 403), so the column definitions in datapackage.json/README are summaries of UNHCR's published definitions, not quotes (README says so); worth a read against https://www.unhcr.org/refugee-statistics/methodology/definitions/ in a browser. UNHCR's HDX record says CC BY-IGO 3.0 (see PROVENANCE).
- Iran's recorded fall is 2,718,743 (3,489,257 to 770,514). Reported returns (1,386,970) plus reclassification (879,500) total 2,266,470, leaving 452,273 outside those two quantities. This is not a full population reconciliation, so the pack says returns and reclassification explain part of the fall.
- Mid-year label for 2026: the footnote rule in scripts/build.mjs, and HDX's date range ending 2026-06-30.
- The Bangladesh refugee/stateless overlap is an inference (not established) from the near-identical figures and UNHCR's practice of counting stateless refugees in both groups; no 2025 footnote states it for Bangladesh.
- `returned_refugees` semantics: UNHCR records returns against the former country of asylum (Iran row = returns from Iran; origin Afghanistan), shown by archive/population-by-asylum-origin.csv.
- "Largest fall" is in this release's series only (UNHCR revises past figures).
