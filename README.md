How many refugees, asylum-seekers and other people UNHCR counts, country by country, every year from 1951 to mid-2026. The figures are UNHCR's own, from its Refugee Data Finder: refugees under UNHCR's mandate, asylum-seekers, other people in need of international protection, internally displaced people (IDPs) of concern to UNHCR, stateless persons, others of concern, returned refugees, returned IDPs and host community members, each in its own column, plus Palestine refugees under the mandate of UNRWA, the UN agency for Palestine refugees. At the end of 2025 UNHCR counted 28.46 million refugees under its mandate, 9.00 million asylum-seekers and 7.18 million other people in need of international protection; UNRWA counted 5.96 million Palestine refugees.

## What stands out

From the release retrieved on 2026-11-29. At the end of 2025 Germany hosted more refugees under UNHCR's mandate than any other country: 2.66 million, ahead of Türkiye (2.39 million) and Uganda (1.94 million). A year earlier the largest host was Iran, with 3.49 million; at the end of 2025 it reported 0.77 million. During 2025, 1.39 million Afghan refugees returned home from Iran, and UNHCR moved 879,500 Afghans in Iran into a separate category, other people in need of international protection (UNHCR's footnote: "1 million Afghans were, for the first time, reported as other people in need of international protection in five countries. Previously, these Afghans had been reported as people in a refugee-like situation"). Counting that category too, the largest host is Colombia, with 2.81 million, almost all of them Venezuelans.

Worldwide, refugees under UNHCR's mandate fell from 30.96 million at the end of 2024 to 28.46 million at the end of 2025. That fall of 2.50 million is the largest end-year-to-end-year fall in the 1951-2025 series retrieved on 2026-11-29, but part of it is reclassification: refugees and other people in need of international protection together fell by 1.19 million, from 36.83 million to 35.64 million.

## Data

Three tables. Every row has `year` and `period`, identifying the nominal reporting period: `end-year` means 31 December and `mid-year` means 30 June. In the release retrieved on 2026-11-29, **2026 is mid-year and 1951-2025 are end-year reporting periods**. Individual figures can refer to earlier dates: UNHCR's footnotes say Azerbaijan's 2025 figures are as of mid-2025. Check `archive/footnotes.csv` for exceptions and the `period` column after updates. UNHCR replaces the mid-year figures with end-year figures in June of the following year.

- `data/by-asylum.csv`: one row per year and country of asylum (8,126 rows, 196 countries and territories plus Unknown). All measures below.
- `data/by-origin.csv`: one row per year and country of origin (7,854 rows, 216 origins including Stateless and Unknown). The same measures.
- `data/asylum-origin.csv`: one row per year, country of asylum and country of origin (141,478 rows, 7 MB) with refugees, asylum-seekers and other people in need of international protection. Pairs where all three are zero or missing are left out. The other measures are not split this way here (IDPs and host communities mostly have the same country as origin and asylum; stateless people are recorded under origin Stateless).

Measures (column: UNHCR's source label). The explanations below are summaries, not quotations from UNHCR's definitions.

- `refugees`: Refugees under UNHCR's mandate. People recognised under the 1951 Convention and its 1967 Protocol, the 1969 OAU Convention or UNHCR's Statute, people with complementary or temporary protection, and, since 2007, people in refugee-like situations. Excludes Palestine refugees under UNRWA's mandate.
- `asylum_seekers`: Asylum-seekers, whose claims for international protection have not yet been decided. Mostly from 1993.
- `other_in_need_of_protection`: Other people in need of international protection: people outside their country of origin, typically forcibly displaced across borders, who are not counted in the other groups but likely need international protection (Venezuelans abroad; from end-2025 also some Afghans). From 2018.
- `idps`: IDPs of concern to UNHCR, displaced inside their own country and protected or assisted by UNHCR. Mostly from 1993. This is not the global IDP total, which UNHCR takes from the Internal Displacement Monitoring Centre (IDMC) for its headline figures.
- `stateless`: UNHCR's "Stateless persons" category, mostly reported from 2004. Stateless persons are not considered nationals by any State under the operation of its law, but this source category also includes some people of undetermined nationality or at risk of statelessness, as specified in country footnotes.
- `others_of_concern`: Others of concern, people outside the other groups to whom UNHCR extends protection or assistance.
- `returned_refugees`: refugees who went back to their country of origin during the year. UNHCR records them against the country they left, so in `by-asylum.csv` this is returns *from* that country.
- `returned_idps`: IDPs who returned to their place of origin during the year.
- `host_community`: Host community members reported by UNHCR operations, mostly from 2019. They are not displaced.
- `unrwa_refugees`: Palestine refugees registered under UNRWA's mandate, from UNRWA, as published in UNHCR's database. In `by-asylum.csv` they are under Jordan, Lebanon, Syria, the State of Palestine and, in 2025-2026, Unknown; in `by-origin.csv` under Palestinian. Empty everywhere else.

Empty cells are figures UNHCR does not give (it writes "-"); zeros are UNHCR's zeros.

## Caveats

- **Do not add the columns together.** Some stateless people are also counted as refugees or asylum-seekers (Bangladesh reports 1,178,038 refugees and 1,177,962 stateless people at end-2025; substantial overlap is inferred, not established by these totals or a Bangladesh-specific footnote), and the returned columns are flows during the year, not people displaced at the date. UNHCR's headline "forcibly displaced" total also uses IDMC's IDP figures, which are not here.
- **Mid-year is not end-year.** Mid-year reporting generally describes stocks at 30 June and returns during January-June; end-year reporting generally describes stocks at 31 December and returns during January-December. Source footnotes can specify earlier reference dates. Compare like with like.
- **Categories change.** People in refugee-like situations are counted as refugees from 2007; other people in need of international protection exist from 2018; in 2025 about a million Afghans in five countries moved from refugees to that category. A drop in one column can be a move to another.
- Figures combine government and UNHCR registration data with estimates; they are not all direct counts. Methods and reference dates vary by country and category, and coverage changes over time. Early years cover fewer countries and many refugees have origin Unknown. Consult `archive/footnotes.csv` for estimation methods and exceptions.
- UNHCR revises past figures; each release replaces the data here. Country names are UNHCR's.
- UNHCR attaches footnotes to many figures (729 in this release, in `archive/footnotes.csv` in the GitHub repository); read them before relying on a single country.

## Source and licence

UNHCR Refugee Data Finder (Refugee Population Statistics Database), https://www.unhcr.org/refugee-statistics/, retrieved 2026-11-29 through UNHCR's Refugee Statistics API, https://api.unhcr.org/population/v1/ (`population` and `unrwa` endpoints, CSV download, no key). Definitions: https://www.unhcr.org/refugee-statistics/methodology/definitions/. Palestine refugees under UNRWA's mandate: figures compiled by UNRWA (https://www.unrwa.org/) and published by UNHCR.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0). UNHCR distributes this database under CC BY 4.0 in its `refugees` package for R (UNHCR is the copyright holder): "This package is released under the Creative Commons Attribution 4.0 International Public License" (https://github.com/PopulationStatistics/refugees, https://cran.r-project.org/package=refugees). Please credit: "Source: UNHCR Refugee Data Finder; Palestine refugees under UNRWA's mandate: UNRWA." This is DataHub's tidy compilation, not an official UNHCR product.

Updated every six months: UNHCR publishes end-year figures in June and mid-year figures in the autumn. A GitHub Actions job checks the API every week and commits only when the data change; `scripts/fetch.mjs` downloads the files into `archive/` and `scripts/build.mjs` rebuilds the CSVs, checking that the three tables agree year by year and measure by measure.
