import { advanceTime, createRoomState } from './room-state.js';
import { createPuzzleActions } from './puzzle-chain.js';
import { createAudio } from './audio.js';
import { drawRoom } from './render-room.js';
import { drawHud } from './render-hud.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const state = createRoomState();
const audio = createAudio(state);
const actions = createPuzzleActions(state, audio);
const params = new URLSearchParams(location.search);
const sceneTargets = [];
let dialTargets = [];
let last = performance.now();
let time = 0;

function hit(p, rect) { return p[0] >= rect.x && p[0] <= rect.x + rect.w && p[1] >= rect.y && p[1] <= rect.y + rect.h; }
function clickAt(point) {
  if (state.solved) { Object.assign(state, createRoomState()); time = 0; return; }
  const target = [...dialTargets, ...sceneTargets].find((item) => hit(point, item));
  if (!target) return;
  if (target.id.startsWith('dial-')) actions.dial(target.id.slice(5));
  else if (target.id === 'hint') actions.hint();
  else if (target.id === 'mute') state.muted = !state.muted;
  else actions.target(target.id);
}
createInput(canvas, (action) => {
  if (action.type === 'tilt') actions.tilt(action.direction);
  else if (action.type === 'reset') actions.reset();
  else if (action.type === 'hint') actions.hint();
  else if (action.type === 'mute') state.muted = !state.muted;
  else if (action.type === 'pointer') clickAt(action.point);
});

if (params.has('shot')) {
  stageShot(params.get('shot'), state);
  state.muted = true;
  time = state.elapsed;
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!params.has('shot')) time += dt;
  if (!params.has('shot')) advanceTime(state, dt);
  ctx.clearRect(0, 0, 1280, 720);
  ctx.fillStyle = '#0e2228'; ctx.fillRect(0, 0, 1280, 720);
  sceneTargets.length = 0; sceneTargets.push(...drawRoom(ctx, state, time));
  dialTargets = drawHud(ctx, state, time);
  if (params.has('shot') && !window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__tilt = {
  state,
  tilt: (direction) => actions.tilt(direction),
  click: (id) => actions.target(id),
  dial: (symbol) => actions.dial(symbol),
  reset: () => actions.reset(),
  hint: () => actions.hint(),
  snapshot: () => ({
    orientation: state.orientation,
    stage: state.stage,
    stageFlags: {
      toolFound: state.hasScrewdriver,
      lampLoosened: state.keyDropped,
      keyFound: state.hasKey,
      doorReady: state.stage === 'door-ready' || state.solved,
    },
    inventory: { screwdriver: state.hasScrewdriver, key: state.hasKey },
    dialEntry: [...state.dial],
    won: state.solved,
  }),
};
