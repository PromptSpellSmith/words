// find.mjs: from what you'd say to the word for it. No model, no network, no index file.
//
// Every word carries a few things people say when they don't know it. We score those, and the
// meaning, with BM25 on crudely stemmed words. That is a 1994 idea, and it is enough.
import fs from 'node:fs';

const DIR = new URL('./words/', import.meta.url);

export const words = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ slug: f.slice(0, -5), ...JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8')) }));

const COMMON = new Set(
  `a an and are as at be but by can do does don't for from get has have i i'm in is it it's its just like make
  me my of on or so that the them then there they this to too up want was we when with would you your`.split(/\s+/),
);

/** Lowercase, without accents, and without the endings that hide a match: flickers, flickering, flickered. */
export function terms(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/’/g, "'")
      .match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? []
  )
    .filter((t) => !COMMON.has(t))
    .map((t) =>
      t
        .replace(/'s$/, '')
        .replace(/(?<=..[^s])(?:ings?|e[ds]|s|e|ly|y|ies)$/, '')
        .replace(/(.)\1$/, '$1'),
    );
}

/** How much each part of an entry says about it. */
const WEIGHT = { word: 4, you_might_say: 3, meaning: 1.5, use: 0.5, field: 1 };

const docs = words.map((w) => {
  const bag = new Map();
  let length = 0;
  for (const [part, weight] of Object.entries(WEIGHT))
    for (const t of terms([w[part]].flat().join(' '))) {
      bag.set(t, (bag.get(t) ?? 0) + weight);
      length += weight;
    }
  return { w, bag, length };
});
const usual = docs.reduce((a, d) => a + d.length, 0) / docs.length;
const seen = new Map();
for (const { bag } of docs) for (const t of bag.keys()) seen.set(t, (seen.get(t) ?? 0) + 1);
const rarity = (t) => Math.log(1 + (docs.length - (seen.get(t) ?? 0) + 0.5) / ((seen.get(t) ?? 0) + 0.5));

/** Runners-up below this share of the best score are noise. Chosen on blind/tune.json. */
const WORTH_SHOWING = 0.5;

/** The best matches first. */
export function find(text, { top = 3 } = {}) {
  const asked = [...new Set(terms(text))];
  return docs
    .map(({ w, bag, length }) => {
      let score = 0;
      for (const t of asked) {
        const n = bag.get(t);
        if (!n) continue;
        score += (rarity(t) * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * length) / usual));
      }
      return { ...w, score };
    })
    .filter((w) => w.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, top)
    .filter((w, _, [best]) => w.score >= WORTH_SHOWING * best.score);
}
