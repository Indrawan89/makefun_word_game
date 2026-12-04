// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot, so the frame is
// what a short game really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { TARGET_WORDS } from './words.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 40;
const END_LIMIT_SECONDS = 600;

/**
 * The play autopilot: defuse low bombs, then catch the next letter of any target word the tray
 * already spells a prefix of — it follows whichever word the sky is offering, so a word usually
 * lands within the scene. A completed tray word is submitted at once.
 */
function autopilot(world) {
  const state = world.state;
  for (const letter of state.letters) {
    if (letter.bomb && letter.y > 480) return { type: 'defuse', letter };
  }
  const trayWord = state.tray.join('');
  if (trayWord.length > 0) {
    for (const target of TARGET_WORDS) {
      if (target === trayWord) return { type: 'submit' };
    }
  }
  let best = null;
  for (const target of TARGET_WORDS) {
    if (!target.startsWith(trayWord)) continue;
    const needed = target[trayWord.length];
    if (needed === undefined) continue;
    for (const letter of state.letters) {
      if (!letter.bomb && letter.ch === needed && (best === null || letter.y > best.y)) best = letter;
    }
  }
  if (best !== null) return { type: 'catch', letter: best };
  return { type: 'wait' };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  // The end scene first plays well (real score, real words found), then goes careless and lets
  // the bombs land, so the game-over panel shows a round that was actually played.
  const carelessAfter = name === 'end' ? PLAY_SECONDS : Infinity;
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = world.step(STEP);
    if (events & EVENT_OVER) break;
    if (name === 'play' || (name === 'end' && i * STEP < carelessAfter)) {
      const action = autopilot(world);
      if (action.type === 'catch') world.catchLetter(action.letter);
      else if (action.type === 'defuse') world.defuseBomb(action.letter);
      else if (action.type === 'submit') world.submitWord();
      else if (action.type === 'clear') world.clearTray();
    }
  }
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
