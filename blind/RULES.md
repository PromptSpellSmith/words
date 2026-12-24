# Does the lookup work for people who aren't us?

Written on 2026-12-24, before either set of phrases existed.

We wrote the `you_might_say` lines, so testing with our own would prove nothing. Two models that
have never seen them each write two complaints for every word. They get the word, its field and
its meaning, and must not use the word itself. `writer.txt` is the prompt, as sent.

- `tune.json`: by Claude Haiku 5.5. We may look at the misses and change the code, the stemmer or
  the weights. We don't copy a phrase from it into a word.
- `test.json`: by GPT-6.3 Astra in Codex. Scored once, when the tuning is over. That is the
  number in the README, whatever it is.

Two numbers: how often the right word comes first, and how often it is among the first three.
Near misses count as misses, even when the other word would have helped.

## Results

- `tune.json`: first 121 of 140, among the first three 130. We tried 96 sets of weights. The best
  gained two phrases, which is luck, so we kept the ones we started with.
- `test.json`: first 83 of 140, among the first three 102. Much lower than the other set. Haiku
  mostly said the meaning again in other words. Astra talked like a person: "We shot this at
  lunch. Can it look like 2 a.m.?"

Afterwards we saw the command suggest "blue hour" for a ball that flies through a paddle, so it now
leaves out any word that scores under half the best one. We chose the half on `tune.json`, where it
lost nothing. Here it lost one: 101 among the first three. That is the number in the README.
