# words

Say what's wrong in plain words. Get the word for it.

```
$ npx github:PromptSpellSmith/words the jump feels unfair

Coyote time  /ky-OH-tee time/  Game design
A brief chance to jump after walking off a ledge.

Say: Add 100 ms of coyote time after the player runs off a ledge. Allow one jump before landing.
Not jump buffering: A buffer remembers an early press until a jump becomes possible.

Or did you mean match cut?
https://promptspellsmith.com/words/coyote-time
```

[![test](https://github.com/PromptSpellSmith/words/actions/workflows/test.yml/badge.svg)](https://github.com/PromptSpellSmith/words/actions/workflows/test.yml)

`/usr/share/dict/words` can tell you how to spell it. This one works out which word you meant.

70 words so far, from people who use them for real work: game designers, photographers, animators, typographers, musicians, programmers. Each one comes with the things people say when they don't know it, a meaning that fits in one breath, a prompt that puts it to work, and the word it gets confused with.

## Use it

```sh
git clone https://github.com/PromptSpellSmith/words && cd words && npm link

word it flickers when I scroll slowly
word moire                       # accents are optional
word                             # one at random, for your shell's greeting
word --json the hit has no weight
```

Put it in quotes if there's a `?` or an apostrophe in it, or your shell will want a word.

No dependencies, no model, no network, nothing kept. It answers in about 50 ms. From code: `import { find } from './find.mjs'`.

## Does it work?

We wrote the phrases, so testing with our own would prove nothing. We had GPT-6.3 Astra write 140 complaints it thought someone would make, without seeing ours, and scored them when the tuning was over.

- The right word came first 83 of 140 times.
- It was among the first three 101 of 140 times.

So it's good, and it isn't magic. [The rules](blind/RULES.md) came before the phrases. Here are some it still gets wrong:

- "Could you shine the light through a paper towel roll?" That's a snoot.
- "We shot this at lunch. Can it look like 2 a.m.?" Day for night.
- "Can she start a twirl at six and finish it at sixty?" A match cut.

See them all with `node blind/score.mjs test --misses`.

## Does knowing the word help?

Yes, you. It tells you what to look for and what to ask. Don't expect it to work on the agent like a password. We gave Claude Opus [four things to fix](https://github.com/PromptSpellSmith/receipts), with and without the usual technique's name. The name made no difference to two and made the other two worse. One of those was phone-wire AA, which is in this very dictionary. What helped was saying what's wrong and how it should end up, so every word here comes with a whole sentence.

## Add a word

One word, one small file, one pull request. Copy [`words/coyote-time.json`](words/coyote-time.json), then `npm test`.

A word earns its place when it changes what you notice next time. "Hitstop" does. "Synergy" doesn't. We're short of words from kitchens, stages, workshops, sewing rooms, sports and the sea.

- `you_might_say` is the part that matters: what someone says before they know the word. At least two, and don't give the word away.
- `use` is a prompt you'd really send, with a number or a name in it.
- Add a reference we can open.

Know the want but not the word? [Ask for it](https://github.com/PromptSpellSmith/words/issues/new?template=missing.yml). Good ones also go on [promptspellsmith.com/words](https://promptspellsmith.com/words), credited to you.

## License

The code is MIT. The words, in `words/`, are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): use them anywhere, and say they're from Prompt Spellsmith.
