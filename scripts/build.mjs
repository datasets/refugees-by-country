// Build data/*.csv from the UNHCR files in archive/ (see scripts/fetch.mjs).
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
//   data/by-asylum.csv         year x country of asylum, every UNHCR measure, plus
//                              Palestine refugees under UNRWA's mandate
//   data/by-origin.csv         year x country of origin, the same measures
//   data/asylum-origin.csv     year x asylum x origin: refugees, asylum-seekers and
//                              other people in need of international protection
//                              (rows where all three are zero or missing are dropped)
//
// UNHCR writes "-" where a figure is not available; the build leaves the cell
// empty. Zeros stay zeros. The latest year is marked mid-year or end-year (see
// periodOfLatestYear) and the build stops rather than guess.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = (f) => join(ROOT, "archive", f);
const retrieved = JSON.parse(readFileSync(A("sources.json"), "utf8")).retrieved;

// RFC 4180 CSV parser (quoted fields may hold commas, quotes and newlines).
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0] !== "");
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const load = (f) => parseCSV(readFileSync(A(f), "utf8").replace(/^﻿/, ""));

// UNHCR column -> our column. Order is the order in the output.
const MEASURES = [
  ["Refugees under UNHCR's mandate", "refugees"],
  ["Asylum-seekers", "asylum_seekers"],
  ["Other people in need of international protection", "other_in_need_of_protection"],
  ["IDPs of concern to UNHCR", "idps"],
  ["Stateless persons", "stateless"],
  ["Others of concern", "others_of_concern"],
  ["Returned refugees", "returned_refugees"],
  ["Returned IDPss", "returned_idps"], // sic: UNHCR's header
  ["Host Community", "host_community"],
];
const PAIR_MEASURES = MEASURES.slice(0, 3);

function num(v, where) {
  if (v === "-" || v === "" || v === undefined) return null;
  if (!/^\d+$/.test(v)) throw new Error(`${where}: not a whole number: ${JSON.stringify(v)}`);
  return Number(v);
}
const cleanName = (s) => s.trim();

// One name per ISO code across all files.
const names = new Map();
function country(name, iso, where) {
  name = cleanName(name);
  if (!/^[A-Z]{3}$/.test(iso)) throw new Error(`${where}: bad ISO code ${JSON.stringify(iso)} for ${name}`);
  const seen = names.get(iso);
  if (seen && seen !== name && !(iso === "PSE")) throw new Error(`${where}: ${iso} named both ${seen} and ${name}`);
  if (!seen) names.set(iso, name);
  return [name, iso];
}

// --- latest year: mid-year or end-year --------------------------------------
// UNHCR publishes end-year figures for year Y in June of Y+1 and mid-year
// figures (30 June) for Y in the autumn of Y. The API does not label them, so:
// a year equal to (or after) the retrieval year can only be mid-year; otherwise
// the footnotes for that year decide ("mid-2026" vs "end-2025" wording). If the
// footnotes give no clear answer the build stops.
const footnotes = load("footnotes.csv");
function periodOfLatestYear(y) {
  const retrievedYear = Number(retrieved.slice(0, 4));
  if (y >= retrievedYear) return "mid-year";
  const text = footnotes.filter((f) => Number(f.Year) === y).map((f) => f.Footnote.toLowerCase()).join(" ");
  const mid = (text.match(new RegExp(`mid-?(?:year )?${y}`, "g")) || []).length;
  const end = (text.match(new RegExp(`end-?(?:of-?)?(?:year )?${y}`, "g")) || []).length;
  if (end > mid) return "end-year";
  if (mid > 0 && end === 0) return "mid-year";
  throw new Error(`cannot tell whether ${y} is mid-year or end-year (footnotes: mid ${mid}, end ${end}); check UNHCR's release and set it by hand`);
}

// --- population tables -------------------------------------------------------
function popTable(file, side) {
  const nameCol = side === "asylum" ? "Country of asylum" : "Country of origin";
  const out = new Map();
  for (const r of load(file)) {
    const where = `${file} ${r.Year} ${r[nameCol]}`;
    const [name, iso] = country(r[nameCol], r[`${nameCol} (ISO)`], where);
    const row = { year: Number(r.Year), name, iso };
    for (const [src, dst] of MEASURES) row[dst] = num(r[src], `${where} ${src}`);
    row.unrwa_refugees = null;
    const key = `${row.year}|${iso}`;
    if (out.has(key)) throw new Error(`${where}: duplicate`);
    out.set(key, row);
  }
  return out;
}
const byAsylum = popTable("population-by-asylum.csv", "asylum");
const byOrigin = popTable("population-by-origin.csv", "origin");

// UNRWA: add to the asylum rows (by country of asylum) and to the origin row (Palestinian).
const unrwa = load("unrwa.csv");
for (const r of unrwa) {
  const year = Number(r.Year);
  const total = num(r.Total, `unrwa.csv ${r.Year} ${r["Country of asylum"]}`);
  const [aName, aIso] = country(r["Country of asylum"], r["Country of asylum (ISO)"], "unrwa.csv");
  const [oName, oIso] = country(r["Country of origin"], r["Country of origin (ISO)"], "unrwa.csv");
  if (oIso !== "PSE") throw new Error(`unrwa.csv: origin ${oIso}, expected PSE`);
  for (const [table, name, iso] of [[byAsylum, aName, aIso], [byOrigin, oName, oIso]]) {
    const key = `${year}|${iso}`;
    if (!table.has(key)) {
      const row = { year, name, iso, unrwa_refugees: null };
      for (const [, dst] of MEASURES) row[dst] = null;
      table.set(key, row);
    }
    const row = table.get(key);
    row.unrwa_refugees = (row.unrwa_refugees ?? 0) + total;
  }
}

// --- asylum x origin ---------------------------------------------------------
const pairs = [];
for (const r of load("population-by-asylum-origin.csv")) {
  const where = `asylum-origin ${r.Year} ${r["Country of asylum"]} / ${r["Country of origin"]}`;
  const [aName, aIso] = country(r["Country of asylum"], r["Country of asylum (ISO)"], where);
  const [oName, oIso] = country(r["Country of origin"], r["Country of origin (ISO)"], where);
  const row = { year: Number(r.Year), aName, aIso, oName, oIso };
  for (const [src, dst] of MEASURES) row[dst] = num(r[src], `${where} ${src}`);
  pairs.push(row);
}

// --- checks: the three cuts agree, measure by measure, year by year ----------
const sums = (rows, cols) => {
  const m = new Map();
  for (const r of rows) {
    const s = m.get(r.year) || Object.fromEntries(cols.map((c) => [c, 0]));
    for (const c of cols) s[c] += r[c] ?? 0;
    m.set(r.year, s);
  }
  return m;
};
const cols = MEASURES.map(([, d]) => d);
const sA = sums(byAsylum.values(), cols), sO = sums(byOrigin.values(), cols), sP = sums(pairs, cols);
for (const [y, a] of sA) for (const c of cols) {
  if (a[c] !== sO.get(y)?.[c] || a[c] !== sP.get(y)?.[c]) throw new Error(`${y} ${c}: by asylum ${a[c]}, by origin ${sO.get(y)?.[c]}, pairs ${sP.get(y)?.[c]} do not agree`);
}
const uA = sums(byAsylum.values(), ["unrwa_refugees"]), uO = sums(byOrigin.values(), ["unrwa_refugees"]);
for (const [y, a] of uA) if (a.unrwa_refugees !== uO.get(y).unrwa_refugees) throw new Error(`${y} UNRWA totals disagree`);

const years = [...sA.keys()].sort((a, b) => a - b);
for (let i = 1; i < years.length; i++) if (years[i] !== years[i - 1] + 1) throw new Error(`gap in years at ${years[i]}`);
const latest = years.at(-1);
const latestPeriod = periodOfLatestYear(latest);
const period = (y) => (y === latest ? latestPeriod : "end-year");

// --- write ---------------------------------------------------------------------
const cell = (v) => (v === null || v === undefined ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const write = (file, header, rows) => {
  writeFileSync(join(ROOT, "data", file), [header.join(","), ...rows.map((r) => r.map(cell).join(","))].join("\n") + "\n");
  console.log(`data/${file}: ${rows.length} rows`);
};
const sortRows = (t) => [...t.values()].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "en"));

write("by-asylum.csv",
  ["year", "period", "country_of_asylum", "country_of_asylum_iso", ...cols, "unrwa_refugees"],
  sortRows(byAsylum).map((r) => [r.year, period(r.year), r.name, r.iso, ...cols.map((c) => r[c]), r.unrwa_refugees]));
write("by-origin.csv",
  ["year", "period", "country_of_origin", "country_of_origin_iso", ...cols, "unrwa_refugees"],
  sortRows(byOrigin).map((r) => [r.year, period(r.year), r.name, r.iso, ...cols.map((c) => r[c]), r.unrwa_refugees]));
const pc = PAIR_MEASURES.map(([, d]) => d);
write("asylum-origin.csv",
  ["year", "period", "country_of_asylum", "country_of_asylum_iso", "country_of_origin", "country_of_origin_iso", ...pc],
  pairs.filter((r) => pc.some((c) => r[c])).sort((a, b) => a.year - b.year || a.aName.localeCompare(b.aName, "en") || a.oName.localeCompare(b.oName, "en"))
    .map((r) => [r.year, period(r.year), r.aName, r.aIso, r.oName, r.oIso, ...pc.map((c) => r[c])]));
console.log(`years ${years[0]}-${latest}; ${latest} is ${latestPeriod}`);
