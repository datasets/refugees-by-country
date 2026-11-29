// Download UNHCR's population statistics from the Refugee Statistics API
// (https://api.unhcr.org/population/v1/, no key needed) into archive/, plus the
// licence evidence for the data.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// The API's `download=true` option returns a zip with the query result
// (population.csv or unrwa.csv) and footnotes.csv. Four queries, 1951 to the
// latest year the API has:
//   population by year x country of asylum           -> archive/population-by-asylum.csv
//   population by year x country of origin           -> archive/population-by-origin.csv
//   population by year x asylum x origin             -> archive/population-by-asylum-origin.csv
//   Palestine refugees under UNRWA's mandate (asylum x origin) -> archive/unrwa.csv
// and footnotes.csv (identical in every zip; kept once) -> archive/footnotes.csv.
//
// Licence evidence (optional; a failure keeps the archived copy):
//   archive/licence/refugees-DESCRIPTION.txt  UNHCR's `refugees` R package on CRAN,
//       which distributes this database ("License: CC BY 4.0", UNHCR copyright holder)
//   archive/licence/refugees-README.md        the package README ("License" section)
//
// Writes archive/sources.json (URL, bytes, sha256, retrieval date). Requests
// carry an identified User-Agent with a project contact; no personal details.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://api.unhcr.org/population/v1";
const YEAR_TO = new Date().getUTCFullYear() + 1; // the API returns up to its latest year

const QUERIES = [
  { out: "population-by-asylum.csv", member: "population.csv", url: `${API}/population/?download=true&yearFrom=1951&yearTo=${YEAR_TO}&coa_all=true` },
  { out: "population-by-origin.csv", member: "population.csv", url: `${API}/population/?download=true&yearFrom=1951&yearTo=${YEAR_TO}&coo_all=true` },
  { out: "population-by-asylum-origin.csv", member: "population.csv", url: `${API}/population/?download=true&yearFrom=1951&yearTo=${YEAR_TO}&coa_all=true&coo_all=true` },
  { out: "unrwa.csv", member: "unrwa.csv", url: `${API}/unrwa/?download=true&yearFrom=1951&yearTo=${YEAR_TO}&coa_all=true&coo_all=true` },
];
const POP_HEADER = `Year,"Country of origin","Country of origin (ISO)","Country of asylum","Country of asylum (ISO)","Refugees under UNHCR's mandate",Asylum-seekers,"Returned refugees","IDPs of concern to UNHCR","Returned IDPss","Stateless persons","Others of concern","Other people in need of international protection","Host Community"`;
const UNRWA_HEADER = `Year,"Country of origin","Country of origin (ISO)","Country of asylum","Country of asylum (ISO)",Total`;
const LICENCE = [
  { out: "licence/refugees-DESCRIPTION.txt", url: "https://cran.r-project.org/web/packages/refugees/DESCRIPTION" },
  { out: "licence/refugees-README.md", url: "https://raw.githubusercontent.com/PopulationStatistics/refugees/main/README.md" },
];

const sha = (b) => createHash("sha256").update(b).digest("hex");

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (attempt >= 3) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
}

// Minimal zip reader: the central directory gives each member's offset and sizes.
function unzip(buf) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error("not a zip file");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("bad zip central directory");
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nlen).toString("utf8");
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + csize);
    files[name] = method === 0 ? Buffer.from(data) : method === 8 ? inflateRawSync(data) : null;
    if (!files[name]) throw new Error(`zip member ${name}: unsupported method ${method}`);
    p += 46 + nlen + xlen + clen;
  }
  return files;
}

mkdirSync(join(ARCHIVE, "licence"), { recursive: true });
const SOURCES = join(ARCHIVE, "sources.json");
const previous = existsSync(SOURCES) ? JSON.parse(readFileSync(SOURCES, "utf8")).files : [];
const out = { retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files: [] };

let footnotes;
for (const q of QUERIES) {
  const zip = await get(q.url);
  const files = unzip(zip);
  const csv = files[q.member];
  if (!csv) throw new Error(`${q.url}: no ${q.member} in the zip (members: ${Object.keys(files).join(", ")})`);
  const text = csv.toString("utf8").replace(/^﻿/, "");
  const want = q.member === "unrwa.csv" ? UNRWA_HEADER : POP_HEADER;
  // Fail before writing if UNHCR changed the format.
  if (!text.startsWith(want + "\n") && !text.startsWith(want + "\r\n")) {
    throw new Error(`${q.out}: unexpected header: ${text.split(/\r?\n/)[0]}`);
  }
  const rows = text.trim().split(/\r?\n/).length - 1;
  writeFileSync(join(ARCHIVE, q.out), text);
  out.files.push({ name: q.out, url: q.url, zipBytes: zip.length, zipSha256: sha(zip), bytes: Buffer.byteLength(text), sha256: sha(text), rows });
  if (files["footnotes.csv"]) footnotes = files["footnotes.csv"].toString("utf8").replace(/^﻿/, "");
  console.log(`${q.out}: ${rows} rows`);
}
if (!footnotes) throw new Error("no footnotes.csv in any zip");
writeFileSync(join(ARCHIVE, "footnotes.csv"), footnotes);
out.files.push({ name: "footnotes.csv", url: QUERIES[0].url, bytes: Buffer.byteLength(footnotes), sha256: sha(footnotes) });

for (const { out: name, url } of LICENCE) {
  try {
    const buf = await get(url);
    writeFileSync(join(ARCHIVE, name), buf);
    out.files.push({ name, url, bytes: buf.length, sha256: sha(buf) });
  } catch (e) {
    const old = previous.find((f) => f.name === name);
    if (old) out.files.push(old);
    console.warn(`${name}: ${e.message}; keeping the archived copy`);
  }
}

writeFileSync(SOURCES, JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${SOURCES}`);
