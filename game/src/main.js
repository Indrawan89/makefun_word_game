// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BOMB, EVENT_INVALID, EVENT_OVER, EVENT_TICK, EVENT_VALID } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.TILE, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, onAction);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let muted = false;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each hit.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing. 90 seconds, ${world.state.lives} lives. Catch letters, spell words, press Enter.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    sound.over();
    announce(`Game over. ${world.state.overReason} Score ${world.state.score}. Best ${best}.`);
  }

  function playEvent(events) {
    if (events & EVENT_VALID) sound.valid();
    else if (events & EVENT_INVALID) sound.invalid();
    if (events & EVENT_BOMB) sound.bomb();
    if (events & EVENT_TICK) sound.tick();
    if (events & EVENT_OVER) endGame();
  }

  function onAction(action) {
    sound.unlock();
    if (action.type === 'mute') {
      muted = sound.toggleMute();
      return;
    }
    if (screen === SCREEN_TITLE) {
      if (action.type === 'start' || action.type === 'click') startGame();
      return;
    }
    if (screen === SCREEN_OVER) {
      if (action.type === 'restart' || action.type === 'start' || action.type === 'click') startGame();
      return;
    }
    if (action.type === 'pause') {
      screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (action.type === 'click') {
      const tile = input.tileAt(action.x, action.y, world.state.letters, world.TILE);
      if (tile !== null) {
        if (tile.bomb) {
          world.defuseBomb(tile);
          sound.golden();
        } else {
          world.catchLetter(tile);
          sound.catchLetter();
        }
      }
      return;
    }
    if (action.type === 'letter') {
      let lowest = null;
      for (const letter of world.state.letters) {
        if (!letter.bomb && letter.ch === action.ch && (lowest === null || letter.y > lowest.y)) lowest = letter;
      }
      if (lowest !== null) {
        const wasGolden = lowest.golden;
        world.catchLetter(lowest);
        if (wasGolden) sound.golden();
        else sound.catchLetter();
      }
      return;
    }
    if (action.type === 'submit') {
      const events = world.submitWord();
      playEvent(events);
      return;
    }
    if (action.type === 'clear') world.clearTray();
  }

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        playEvent(world.step(STEP));
        if (screen !== SCREEN_PLAY) break;
      }
    }
    renderer.draw(world.state, screen, best, world.TILE, muted);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
