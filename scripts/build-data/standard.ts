/**
 * Score pinyinjs against the worked examples of GB/T 16159-2012.
 *
 *   pnpm standard [tier] [--quiet]
 *
 * The tier defaults to `full`. Each example is converted with the 一 and 不
 * sandhi off, since 6.5.2 writes their citation tones, and counts as a match
 * where the output is one of the spellings the standard prints. Misses are
 * listed by clause unless `--quiet` is given.
 */
import { convert } from "../../src/decode/convert.js";
import { fileSource } from "../../src/dictionary/node-source.js";
import { loadDictionary } from "../../src/dictionary/source.js";
import { TIERS, type Tier } from "../../src/dictionary/tiers.js";
import { STANDARD_EXAMPLES } from "../../test/fixtures/gbt16159/examples.js";
import { DATA_DIR } from "./sources.js";

const flags = process.argv.slice(2);
const quiet = flags.includes("--quiet");
const named = flags.find((flag) => !flag.startsWith("--")) ?? "full";
const tier = TIERS.find((known): known is Tier => known === named);
if (tier === undefined) {
  throw new Error(`unknown tier ${named}`);
}

const dictionary = await loadDictionary(fileSource(DATA_DIR), tier);

interface Tally {
  matched: number;
  total: number;
}

const byClause = new Map<string, Tally>();
const misses: string[] = [];

for (const example of STANDARD_EXAMPLES) {
  const written = convert(dictionary, example.text, {
    sandhi: { yiBu: false },
  });
  const tally = byClause.get(example.clause) ?? { matched: 0, total: 0 };
  byClause.set(example.clause, tally);
  tally.total += 1;
  if (example.pinyin.includes(written)) {
    tally.matched += 1;
  } else {
    misses.push(
      `${example.clause}\t${example.text}\t${written}\t${example.pinyin.join(" / ")}`,
    );
  }
}

if (!quiet) {
  process.stdout.write("clause\ttext\twritten\twanted\n");
  process.stdout.write(`${misses.join("\n")}\n\n`);
}

let matched = 0;
let total = 0;
for (const [clause, tally] of byClause) {
  matched += tally.matched;
  total += tally.total;
  process.stdout.write(
    `${clause}\t${String(tally.matched)}/${String(tally.total)}\n`,
  );
}
process.stdout.write(
  `total\t${String(matched)}/${String(total)}\t${((100 * matched) / total).toFixed(1)}%\n`,
);
