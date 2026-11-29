# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` from UNHCR's Refugee Statistics API (https://api.unhcr.org/population/v1/, documented at https://api.unhcr.org/docs/refugee-statistics.html). No key is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details.

## What was fetched

The API's `download=true` option returns a zip holding the query result and `footnotes.csv`. Four queries, years 1951 to the latest the API has (2026):

| File | Query | Rows |
|---|---|---|
| `population-by-asylum.csv` | `population/?coa_all=true` (year x country of asylum) | 7,980 |
| `population-by-origin.csv` | `population/?coo_all=true` (year x country of origin) | 7,824 |
| `population-by-asylum-origin.csv` | `population/?coa_all=true&coo_all=true` (year x asylum x origin) | 145,098 |
| `unrwa.csv` | `unrwa/?coa_all=true&coo_all=true` (Palestine refugees under UNRWA's mandate) | 302 |
| `footnotes.csv` | the same in every zip; kept once | 729 footnotes |

The CSVs are stored as extracted from the zips, unchanged. `sources.json` records each URL, the zip's size and sha256, the CSV's size, sha256 and row count, and the retrieval date. The column headers are UNHCR's ("Refugees under UNHCR's mandate", "Asylum-seekers", "IDPs of concern to UNHCR", "Returned IDPss" [sic], "Other people in need of international protection", ...); `scripts/build.mjs` maps them to the CSV columns and stops if they change.

Checks made by the build: the three population cuts give the same world total for every year and every measure; the UNRWA totals agree between the asylum and origin tables; years run without gaps; each ISO code has one name per table.

## Mid-year or end-year

The API does not say whether the latest year is mid-year (30 June) or end-year (31 December). HDX's record of UNHCR's global dataset (https://data.humdata.org/dataset/unhcr-population-data-for-world, maintained by UNHCR) gives its date range as 1951-01-01 to 2026-06-30, and UNHCR's 2026 footnotes speak of "mid-2026" (26 times; "end-2026" 0 times) while its 2025 footnotes speak of "end-2025" (17 times). For example: "At mid-2026, 797,000 Afghans were reported as other people in need of international protection in the Islamic Republic of Iran ...". So 2026 is mid-year and 2025 end-year. The build applies the same rule on every refresh: a year equal to the retrieval year is mid-year; otherwise the footnote wording decides, and the build fails if it is unclear.

## Licence

UNHCR's Refugee Data Finder pages on www.unhcr.org (home, methodology, definitions, download and terms pages) returned HTTP 403 with a "Sorry for the short interruption" page to scripted requests on 2026-11-29, so they are not archived and their wording is not quoted here. The definitions in `datapackage.json` and the README summarise UNHCR's published definitions; the column names are UNHCR's own.

UNHCR distributes the same database (the `population` and `unrwa` tables, fetched from this API) in its R package `refugees`, version 2026.6.1, published on CRAN on 2026-11-23, with UNHCR as copyright holder ("UNHCR [cph]") and UNHCR staff as authors. Archived copies:

- `licence/refugees-DESCRIPTION.txt`, https://cran.r-project.org/web/packages/refugees/DESCRIPTION (sha256 `fcb2d895cf40533e38a35ed53853d49d984ea39aea21677cad2566d9eba48ca4`): `License: CC BY 4.0`.
- `licence/refugees-README.md`, https://raw.githubusercontent.com/PopulationStatistics/refugees/main/README.md (sha256 `66adc3b64eb5493d5cbb70534b042eedf0867cb1202cb57bd5a774d291d92ebb`), section "License", quoted verbatim:

  > This package is released under the [Creative Commons Attribution 4.0
  > International Public
  > License](https://creativecommons.org/licenses/by/4.0/).

  The same README says the package "provides data from three major sources: 1. Data from UNHCR's annual statistical activities dating back to 1951. 2. Data from the United Nations Relief and Works Agency for Palestine Refugees in the Near East (UNRWA), specifically for registered Palestine refugees under UNRWA's mandate. 3. Data from the Internal Displacement Monitoring Centre (IDMC) ..." (IDMC data are not used here).

The GitHub repository PopulationStatistics/refugees also declares the licence CC-BY-4.0 (GitHub licence detection, checked 2026-11-29).

One difference to note: UNHCR's own HDX record of the global dataset is labelled "Creative Commons Attribution for Intergovernmental Organisations (CC BY-IGO)" (CC BY 3.0 IGO). Both are attribution-only licences. This dataset uses CC BY 4.0, the licence UNHCR puts on its current distribution of the database, and credits UNHCR (and UNRWA for the UNRWA figures) as both licences require. The figures themselves are counts of people, which are facts.

UNRWA: the Palestine refugee figures are UNRWA's, published in UNHCR's database and distributed by UNHCR under the licence above; the dataset credits UNRWA by name.
