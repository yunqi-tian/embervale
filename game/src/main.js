import { createWorld } from './world.js';
import { createRandom } from './random.js';
import { updatePlayer } from './player.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const world = createWorld(createRandom(seed));
const audio = createAudio();
const renderer = createRenderer(canvas);
const state = world.state;
const keys = new Set();
const input = {};
const shot = params.get('shot');
let lastFrame = performance.now();
let lastStep = 0;

function startGame() {
  world.reset();
  state.screen = 'play';
  status.textContent = 'Playing. Light all twelve beacons before night.';
}

function handleKeyDown(event) {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.code === 'KeyM' && !event.repeat) state.map = !state.map;
  if (event.code === 'KeyN' && !event.repeat) state.muted = audio.toggle();
  if (event.code === 'KeyP' && !event.repeat && state.screen === 'play') state.paused = !state.paused;
  if (event.code === 'Enter' && !event.repeat && ['title', 'win', 'lose'].includes(state.screen)) startGame();
  if (event.code === 'KeyE' && !event.repeat && state.screen === 'play') input.interact = true;
}

function handlePointerDown(event) {
  if (['title', 'win', 'lose'].includes(state.screen)) {
    startGame();
    return;
  }
  const bounds = canvas.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  if (x > bounds.width - 75 && y > 86 && y < 126) state.muted = audio.toggle();
}

function handlePointerMove(event) {
  const bounds = canvas.getBoundingClientRect();
  state.player.aim = Math.atan2(event.clientY - bounds.top - bounds.height / 2, event.clientX - bounds.left - bounds.width / 2);
}

function readInput() {
  input.up = keys.has('KeyW') || keys.has('ArrowUp');
  input.down = keys.has('KeyS') || keys.has('ArrowDown');
  input.left = keys.has('KeyA') || keys.has('ArrowLeft');
  input.right = keys.has('KeyD') || keys.has('ArrowRight');
  input.run = keys.has('ShiftLeft') || keys.has('ShiftRight');
  input.glide = keys.has('Space');
}

function updateGame(delta) {
  if (state.screen !== 'play' || state.paused) return;
  const previousLit = state.lit;
  updatePlayer(world, input, delta);
  if (state.lit > previousLit) audio.beacon();
  input.interact = false;
  audio.wind();
  if (Math.hypot(state.player.vx, state.player.vy) > 0.01) {
    lastStep += delta;
    if (lastStep > 0.38) {
      audio.step(lastStep);
      lastStep = 0;
    }
  }
  if (state.lit === 12) state.screen = 'win';
}

function frame(now) {
  const delta = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  readInput();
  if (state.screen === 'title') state.player.bob += delta;
  else updateGame(delta);
  renderer.draw(state, state.screen);
  if (state.screen === 'win' || state.screen === 'lose') {
    status.textContent = state.screen === 'win' ? 'Valley lit. Victory!' : 'The night fell.';
  }
  requestAnimationFrame(frame);
}

function renderScreenshot() {
  stageShot(shot, state);
  requestAnimationFrame(() => {
    renderer.draw(state, state.screen);
    requestAnimationFrame(() => {
      renderer.draw(state, state.screen);
      window.__shotReady = true;
    });
  });
}

addEventListener('keydown', handleKeyDown);
addEventListener('keyup', (event) => keys.delete(event.code));
canvas.addEventListener('pointerdown', handlePointerDown);
canvas.addEventListener('pointermove', handlePointerMove);
if (shot) renderScreenshot();
else requestAnimationFrame(frame);
