import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { find, words } from './find.mjs';
import { score } from './blind/score.mjs';

const KEYS = ['slug', 'word', 'say', 'field', 'you_might_say', 'meaning', 'use', 'near', 'reference'];
const NEEDED = ['word', 'field', 'you_might_say', 'meaning', 'use'];
const run = (...args) =>
  spawnSync(process.execPath, ['word.mjs', ...args], { cwd: import.meta.dirname, encoding: 'utf8' });

for (const w of words)
  test(`${w.slug}.json`, () => {
    const slug = w.word
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    assert.equal(w.slug, slug, 'the file is named after the word');
    for (const k of NEEDED) assert.ok(w[k]?.length, `needs "${k}"`);
    assert.deepEqual(
      Object.keys(w).filter((k) => !KEYS.includes(k)),
      [],
      'unknown keys',
    );
    if (w.reference) assert.match(w.reference, /^https:\/\//);
    if (w.near) assert.ok(w.near.word && w.near.note, '"near" needs a word and a note');
    assert.ok(w.meaning.length <= 170, 'the meaning fits in a breath');
    assert.ok(w.you_might_say.length >= 2, 'at least two things people say');
    for (const said of w.you_might_say) {
      assert.ok(!said.toLowerCase().includes(w.word.toLowerCase()), `"${said}" gives the word away`);
      assert.ok(
        find(said).some((f) => f.slug === w.slug),
        `"${said}" should find ${w.word}`,
      );
    }
  });

test('no word is here twice, and no phrase belongs to two words', () => {
  const all = words.flatMap((w) => [w.word, ...w.you_might_say]).map((s) => s.toLowerCase());
  assert.deepEqual(
    all.filter((s, i) => all.indexOf(s) !== i),
    [],
  );
});

test('it still understands strangers as well as it did (blind/RULES.md)', () => {
  const { phrases, first, three } = score('test');
  assert.equal(phrases, 140);
  assert.ok(first >= 83, `the right word came first ${first} times, it was 83`);
  assert.ok(three >= 101, `and among the first three ${three} times, it was 101`);
});

test('the README says what the test says', () => {
  const { first, three, phrases } = score('test');
  const readme = fs.readFileSync(new URL('README.md', import.meta.url), 'utf8');
  assert.ok(readme.includes(`${first} of ${phrases}`) && readme.includes(`${three} of ${phrases}`));
  assert.ok(readme.includes(`${words.length} words`));
});

test('the command', () => {
  assert.match(run('the', 'jump', 'feels', 'unfair').stdout, /^Coyote time .*\n.*\n\nSay: Add 100 ms/);
  assert.match(run('moire').stdout, /^Moiré/, 'accents are optional');
  assert.equal(JSON.parse(run('--json', 'coyote time').stdout)[0].slug, 'coyote-time');
  assert.equal(JSON.parse(run('--list', '--json').stdout).length, words.length);
  assert.ok(run().stdout.includes('Say: '));
  const miss = run('zxqv & qqq');
  assert.equal(miss.status, 1);
  assert.match(miss.stdout, /said=zxqv%20%26%20qqq$/m);
  assert.doesNotMatch(run('coyote time').stdout, /\x1b/, 'no colors in a pipe');
});
