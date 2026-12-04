// LETTERFALL's world: falling letters, the word tray, score, combo, lives and the clock.
// Pure logic, no drawing and no sound here: render.js paints it, sound.js hears it.
import { ROUND_SECONDS, LIVES, COLS, MAX_TRAY, MIN_WORD, MAX_COMBO, GOLDEN_CHANCE, BOMB_START_SECONDS, BOMB_CHANCE, WIDTH, HEIGHT } from './config.js';
import { isWord, randomSpawnLetter } from './words.js';

export const EVENT_NONE = 0;
export const EVENT_CATCH = 1;
export const EVENT_VALID = 2;
export const EVENT_INVALID = 4;
export const EVENT_BOMB = 8;
export const EVENT_OVER = 16;
export const EVENT_TICK = 32;

const TILE = 64;
const FLOOR_Y = HEIGHT - 150;
const TOP_Y = 96;

function spawnX(rng, col) {
  const lane = WIDTH / COLS;
  return col * lane + lane / 2 + (rng() - 0.5) * 40;
}

export function createWorld(rng) {
  const state = freshState();
  let spawnTimer = 0.6;
  let nextId = 1;

  function freshState() {
    return {
      score: 0, combo: 1, lives: LIVES, timeLeft: ROUND_SECONDS, elapsed: 0,
      tray: [], letters: [], particles: [], wordsFound: [], bestWord: '',
      feedback: '', feedbackKind: '', feedbackUntil: 0, shake: 0,
      over: false, overReason: '', goldenInTray: false,
    };
  }

  function reset() {
    Object.assign(state, freshState());
    spawnTimer = 0.6;
    nextId = 1;
  }

  /** Falling speed grows as the round goes on, so the last seconds feel frantic. */
  function fallSpeed() {
    return Math.min(170, 55 + state.elapsed * 1.1);
  }

  function spawnInterval() {
    return Math.max(0.45, 0.95 - state.elapsed * 0.006);
  }

  function spawnLetter() {
    const col = Math.floor(rng() * COLS);
    const roll = rng();
    const bomb = state.elapsed > BOMB_START_SECONDS && roll < BOMB_CHANCE;
    const golden = !bomb && roll >= BOMB_CHANCE && roll < BOMB_CHANCE + GOLDEN_CHANCE;
    state.letters.push({
      id: nextId++, ch: bomb ? '!' : randomSpawnLetter(rng),
      x: spawnX(rng, col), y: TOP_Y - TILE,
      vy: fallSpeed() * (0.85 + rng() * 0.3),
      golden, bomb, wobble: rng() * Math.PI * 2,
    });
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      const a = rng() * Math.PI * 2;
      const sp = 60 + rng() * 180;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.6 + rng() * 0.4, color, size: 3 + rng() * 5 });
    }
  }

  function defuseBomb(letter) {
    if (state.over || !letter.bomb) return EVENT_NONE;
    state.letters = state.letters.filter((l) => l.id !== letter.id);
    state.score += 25;
    state.feedback = 'DEFUSED +25!';
    state.feedbackKind = 'good';
    state.feedbackUntil = state.elapsed + 1.4;
    burst(letter.x, letter.y, '#37d67a', 16);
    return EVENT_CATCH;
  }

  function catchLetter(letter) {
    if (state.over || state.tray.length >= MAX_TRAY) return EVENT_NONE;
    state.letters = state.letters.filter((l) => l.id !== letter.id);
    state.tray.push(letter.ch);
    if (letter.golden) state.goldenInTray = true;
    burst(letter.x, letter.y, letter.golden ? '#ffd94a' : '#7ee7ff', letter.golden ? 14 : 8);
    return EVENT_CATCH;
  }

  function submitWord() {
    if (state.over) return EVENT_NONE;
    const word = state.tray.join('');
    if (word.length < MIN_WORD) {
      state.feedback = word.length === 0 ? 'Catch letters first!' : `"${word}" is too short — 3 letters min`;
      state.feedbackKind = 'bad';
      state.feedbackUntil = state.elapsed + 1.6;
      state.shake = 6;
      return EVENT_INVALID;
    }
    if (!isWord(word)) {
      state.feedback = `"${word}" is not a word!`;
      state.feedbackKind = 'bad';
      state.feedbackUntil = state.elapsed + 1.6;
      state.combo = 1;
      state.shake = 8;
      state.tray = [];
      state.goldenInTray = false;
      return EVENT_INVALID;
    }
    const base = word.length * word.length * 10;
    const points = base * state.combo * (state.goldenInTray ? 2 : 1);
    state.score += points;
    state.wordsFound.push(word);
    if (word.length > state.bestWord.length) state.bestWord = word;
    state.feedback = `+${points}  "${word}"!${state.goldenInTray ? ' GOLDEN x2!' : ''}${state.combo >= 3 ? ` COMBO x${state.combo}!` : ''}`;
    state.feedbackKind = 'good';
    state.feedbackUntil = state.elapsed + 1.8;
    state.combo = Math.min(MAX_COMBO, state.combo + 1);
    state.tray = [];
    state.goldenInTray = false;
    burst(WIDTH / 2, HEIGHT - 220, '#ffd94a', 22);
    return EVENT_VALID;
  }

  function clearTray() {
    state.tray = [];
    state.goldenInTray = false;
  }

  function step(dt, events) {
    if (state.over) return EVENT_NONE;
    let out = EVENT_NONE;
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnLetter();
      spawnTimer = spawnInterval();
    }
    for (const letter of state.letters) {
      letter.y += letter.vy * dt;
      letter.wobble += dt * 3;
    }
    const kept = [];
    for (const letter of state.letters) {
      if (letter.y > FLOOR_Y) {
        if (letter.bomb) {
          state.lives -= 1;
          state.feedback = 'BOOM! A bomb hit the floor — -1 life!';
          state.feedbackKind = 'bad';
          state.feedbackUntil = state.elapsed + 1.8;
          state.shake = 14;
          burst(letter.x, FLOOR_Y, '#ff5a4e', 26);
          out |= EVENT_BOMB;
          if (state.lives <= 0) {
            state.over = true;
            state.overReason = 'OUT OF LIVES!';
            out |= EVENT_OVER;
          }
        }
        continue;
      }
      kept.push(letter);
    }
    state.letters = kept;
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      state.overReason = "TIME'S UP!";
      out |= EVENT_OVER;
    }
    if (Math.floor(state.timeLeft) !== Math.floor(state.timeLeft + dt) && state.timeLeft <= 10.5 && state.timeLeft > 0) out |= EVENT_TICK;
    return out;
  }

  return { state, reset, step, catchLetter, defuseBomb, submitWord, clearTray, TILE, FLOOR_Y };
}
