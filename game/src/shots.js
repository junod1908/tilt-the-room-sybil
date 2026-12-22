import { clickRoomTarget, createRoomState, pressDial, tiltRoom } from './room-state.js';

function turnTo(state, orientation) {
  let guard = 0;
  while (state.orientation !== orientation && guard < 4) {
    tiltRoom(state, 1); state.anim = null; guard += 1;
  }
}
function rock(state) {
  // Keep the authored key landing stable after the climb while preserving transition rules.
  for (let index = 0; index < 2; index += 1) {
    tiltRoom(state, 1); state.anim = null;
    tiltRoom(state, -1); state.anim = null;
  }
}
function collectToolAndKey(state) {
  turnTo(state, 1); clickRoomTarget(state, 'vent'); clickRoomTarget(state, 'lamp');
  turnTo(state, 2); clickRoomTarget(state, 'cushion'); rock(state);
}
export function stageShot(name, state) {
  Object.assign(state, createRoomState());
  state.elapsed = 67; state.progressAt = 67;
  const shot = ({ clue: 'clue', dial: 'dial', open: 'open', 'painting-clue': 'clue', 'symbol-dial': 'dial', 'door-open': 'open' })[name] ?? name;
  if (shot === 'cover') {
    collectToolAndKey(state); turnTo(state, 1); pressDial(state, '○'); pressDial(state, '△');
    state.message = 'Tilt gravity. Twelve loose things slide; five locks answer.';
    // Freeze a real mid-slide frame: room leaning to the left wall, props
    // between slots with streaks. This exact state occurs in normal play
    // on every tilt; shot mode simply stops the clock inside it.
    state.anim = { time: 0.38 * 0.48, duration: 0.48, direction: 1 };
    return state;
  } else if (shot === 'clue') {
    // The screenshot catches the exposed tool before the player takes it.
    turnTo(state, 1);
    state.message = 'The bookcase slid aside. A screwdriver waits inside the vent.';
  } else if (shot === 'dial') {
    collectToolAndKey(state); turnTo(state, 3); pressDial(state, '○'); pressDial(state, '△'); pressDial(state, '☾');
    state.message = 'Three tumblers set. The brass key bow carries the last symbol.';
  } else if (shot === 'open') {
    collectToolAndKey(state); turnTo(state, 0);
    for (const symbol of ['○', '△', '☾', '✳']) pressDial(state, symbol);
    clickRoomTarget(state, 'door');
    state.message = 'The lock turns. Beyond the door: morning.';
  }
  state.anim = null;
  return state;
}
