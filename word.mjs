#!/usr/bin/env node
// word: say what's wrong in plain words, get the word for it.
import { find, words } from './find.mjs';

const REPO = 'https://github.com/PromptSpellSmith/words';
const SITE = 'https://promptspellsmith.com/words';
const HELP = `word: say what's wrong in plain words, get the word for it.

  word the jump feels unfair    find the word
  word coyote time              look one up
  word                          one at random, for your shell's greeting
  word --list                   all of them
  word --json <anything>        for scripts and agents

It reads ${words.length} small files and nothing else: no model, no network, nothing kept.
${REPO}`;

const args = process.argv.slice(2);
const flag = (...names) => names.some((n) => args.includes(n));
const said = args
  .filter((a) => !a.startsWith('--') && a !== '-h')
  .join(' ')
  .trim();

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const marker = (s) => (color ? paint('1;30;48;5;221')(` ${s} `) : s);
const quiet = paint(2);

/** Long lines break between words on a screen. In a pipe they stay whole, for grep and for agents. */
const wide = Math.min(process.stdout.columns ?? 80, 88);
const wrap = (s) =>
  process.stdout.isTTY ? s.replace(new RegExp(`(?=.{${wide},})(.{1,${wide - 1}}) `, 'g'), '$1\n') : s;

const plain = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const byName = words.find((w) => plain(w.word) === plain(said));

function show(w, others = []) {
  const out = [
    `${marker(w.word)}  ${quiet([w.say && `/${w.say}/`, w.field].filter(Boolean).join('  '))}`,
    wrap(w.meaning),
    '',
    wrap(`Say: ${w.use}`),
  ];
  if (w.near) out.push(quiet(wrap(`Not ${w.near.word.toLowerCase()}: ${w.near.note}`)));
  if (others.length) out.push('', `Or did you mean ${others.map((o) => o.word.toLowerCase()).join(', or ')}?`);
  return [...out, quiet(`${SITE}/${w.slug}`)].join('\n');
}

if (flag('--help', '-h')) console.log(HELP);
else if (flag('--list')) {
  const width = Math.max(...words.map((w) => w.word.length)) + 2;
  if (flag('--json')) console.log(JSON.stringify(words, null, 2));
  else for (const w of words) console.log(w.word.padEnd(width) + quiet(w.meaning));
} else if (!said) {
  const w = words[Math.floor(Math.random() * words.length)];
  console.log(flag('--json') ? JSON.stringify(w, null, 2) : show(w));
} else {
  const found = byName ? [byName] : find(said);
  if (flag('--json')) console.log(JSON.stringify(found, null, 2));
  else if (found.length) console.log(show(found[0], found.slice(1)));
  else {
    console.log(`No word for that here yet. If you know it, or want it found:
${REPO}/issues/new?template=missing.yml&said=${encodeURIComponent(said)}`);
  }
  // Like grep: 1 means nothing found.
  if (!found.length) process.exitCode = 1;
}
