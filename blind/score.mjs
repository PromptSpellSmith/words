// score.mjs [tune|test] [--misses]: how often the lookup finds the right word. See RULES.md.
import fs from 'node:fs';
import { find } from '../find.mjs';

export function score(set) {
  const said = JSON.parse(fs.readFileSync(new URL(`./${set}.json`, import.meta.url), 'utf8'));
  const tries = Object.entries(said).flatMap(([word, all]) => all.map((text) => ({ word, text })));
  for (const t of tries) t.got = find(t.text).map((w) => w.word);
  return {
    phrases: tries.length,
    first: tries.filter((t) => t.got[0] === t.word).length,
    three: tries.filter((t) => t.got.includes(t.word)).length,
    misses: tries.filter((t) => !t.got.includes(t.word)),
  };
}

if (import.meta.filename === process.argv[1]) {
  const { misses, ...n } = score(process.argv[2] === 'tune' ? 'tune' : 'test');
  console.log(n);
  if (process.argv.includes('--misses'))
    for (const m of misses) console.log(`${m.word}: "${m.text}" -> ${m.got.join(', ') || 'nothing'}`);
}
