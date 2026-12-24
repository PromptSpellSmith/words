# For agents working here

- To look a word up: `node word.mjs --json <what's wrong, in plain words>`. Exit code 1 means nothing found.
- To add one: write `words/<slug>.json` with the same keys as `words/coyote-time.json`, then `npm test`.
- Never copy a phrase from `blind/test.json` into a word. That file is how we know the lookup works
  for strangers, and it only counts while nobody has taught it the answers.
- If the blind score goes up, raise the floor in `words.test.mjs` and the numbers in `README.md`.
  If it goes down, find out why. Don't lower the floor.
- Meanings are ours: don't paste a dictionary's. Write them for someone who has never heard the word.
- No dependencies.
