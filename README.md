# LETTERFALL — Catch Letters, Spell Words

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Indrawan89/makefun_word_game/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Indrawan89/makefun_word_game/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun bounty **Build a Word Game People Want to Play**.

## The twist

Letters rain down from the sky. You don't pick them from a rack — you **catch them while they fall**. Click a falling letter, or press its key, to catch it into your word tray in order. Press ENTER to submit the word. Longer words pay much more (length² × 10 × combo, up to ×5 combo), golden ★ letters double a word, and bombs must be clicked to defuse (+25) — if one lands on the floor, you lose 1 of 3 lives. 90 seconds on the clock.

## How to play

1. Letters rain down — **CLICK** one, or press its **KEY**, to catch it.
2. Catch letters **IN ORDER** to spell a word (3–8 letters).
3. Press **ENTER** to submit: longer word = bigger points (len² × 10 × combo).
4. ★ Golden letters double the word. ! Click a **BOMB** to defuse it (+25) — if it lands, −1 life.
5. 90 seconds. P pause, M mute, R play again, BACKSPACE clears the tray.

## Play it

No install, no network — static files only:

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/index.html` + `game/src/*.js` — the whole game (canvas, no libraries)
  - `config.js` — tuning numbers
  - `random.js` — seeded RNG (mulberry32)
  - `words.js` — the game's own word list
  - `world.js` — rules: falling letters, tray, score, combo, lives, clock
  - `input.js` — mouse + keyboard
  - `render.js` — canvas painter (title / play / paused / game over)
  - `sound.js` — WebAudio bleeps, generated in code, no audio files
  - `shots.js` — deterministic screenshot scenes (`?shot=start|play|end&seed=N`)
  - `main.js` — boot + fixed-step loop
- `screenshots/` — 3 real renders of the game (title, mid-game, game over)
- `main.ts` — hands `game/` + `screenshots/` to `/output` with a `dossier.json`
- `vendor/makefun-game.ts` — the dossier library from the kit, unchanged

## License

MIT — see `LICENSE`.
