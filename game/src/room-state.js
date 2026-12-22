export const SYMBOLS = ['○', '△', '☾', '✳'];
export const PAINTINGS = [
  { id: 'painting-east', upright: 1, symbol: SYMBOLS[0], name: 'The Oculus' },
  { id: 'painting-south', upright: 2, symbol: SYMBOLS[1], name: 'The Peak' },
  { id: 'painting-west', upright: 3, symbol: SYMBOLS[2], name: 'The Moon' },
];
export const DIAL_ORDER = [...PAINTINGS.map((p) => p.symbol), SYMBOLS[3]];
export const OBJECT_SLOTS = {
  bookcase: [[210, 355], [70, 365], [260, 470], [425, 355]],
  table: [[570, 438], [270, 505], [545, 455], [790, 490]],
  chair: [[700, 450], [340, 470], [650, 490], [795, 400]],
  cushion: [[430, 497], [345, 465], [695, 505], [735, 385]],
  lamp: [[650, 257], [490, 270], [495, 275], [490, 265]],
  vent: [[170, 345], [170, 345], [170, 345], [170, 345]],
  plant: [[835, 445], [700, 475], [210, 470], [830, 465]],
};

export function createRoomState() {
  return {
    orientation: 0, tilts: 0, stage: 'find-tool', hasScrewdriver: false, hasKey: false,
    keyDropped: false, keyAtDrain: false, dial: [], wrongAttempts: 0, solved: false,
    elapsed: 0, progressAt: 0, hintVisible: false, muted: false, anim: null,
    message: 'Tilt the room. Find what the bookcase is hiding.',
  };
}

export function advanceTime(state, dt) {
  state.elapsed += dt;
  if (!state.hintVisible && state.elapsed - state.progressAt >= 45) state.hintVisible = true;
  if (state.anim) {
    state.anim.time += dt;
    if (state.anim.time >= state.anim.duration) state.anim = null;
  }
}

export function markProgress(state, message) {
  state.progressAt = state.elapsed;
  state.message = message;
}

export function tiltRoom(state, direction) {
  if (state.solved || state.anim) return false;
  state.orientation = (state.orientation + (direction > 0 ? 1 : 3)) % 4;
  state.tilts += 1;
  state.anim = { time: 0, duration: 0.48, direction };
  if (state.keyDropped && !state.hasKey) {
    state.keyAtDrain = state.orientation !== state.landingOrientation;
    state.cushionReady = !state.keyAtDrain;
  }
  if (state.stage === 'find-tool' && state.orientation === 1) {
    markProgress(state, 'The bookcase has slid aside. A screwdriver waits in the vent.');
  } else if (state.stage === 'find-tool' && state.orientation !== 1) {
    state.message = 'Furniture follows the pull. Look behind the bookcase.';
  } else if (state.stage === 'find-key' && state.orientation === state.landingOrientation) {
    state.keyAtDrain = !state.cushionReady;
    markProgress(state, state.cushionReady ? 'The brass key lands on the cushion.' : 'The key skates into the drain. Reset it with R.');
  } else if (state.stage === 'find-key') {
    state.message = 'The loosened lamp is waiting for the right fall line.';
  } else {
    state.message = 'Each wall has its own down. Watch which picture becomes upright.';
  }
  return true;
}

export function clickRoomTarget(state, id) {
  if (state.solved || state.anim) return { accepted: false };
  if (id === 'vent' && state.stage === 'find-tool' && state.orientation === 1) {
    state.hasScrewdriver = true; state.stage = 'loosen-lamp';
    markProgress(state, 'Screwdriver taken. The hanging lamp bracket is loose enough to turn.');
    return { accepted: true, event: 'pickup' };
  }
  if (id === 'lamp' && state.stage === 'loosen-lamp' && state.hasScrewdriver) {
    state.stage = 'find-key'; state.keyDropped = true; state.landingOrientation = 2;
    state.cushionReady = false;
    markProgress(state, 'The bracket gives. Tilt until the lamp hangs over the cushion.');
    return { accepted: true, event: 'metal' };
  }
  if (id === 'cushion' && state.keyDropped && !state.hasKey && !state.keyAtDrain) {
    state.hasKey = true; state.stage = 'read-paintings';
    markProgress(state, 'Brass key taken. Its bow carries the starburst: ✳');
    return { accepted: true, event: 'pickup' };
  }
  if (id === 'drain' && state.keyAtDrain) {
    resetKey(state);
    return { accepted: true, event: 'reset' };
  }
  if (id === 'door' && state.stage === 'door-ready' && state.hasKey) {
    state.solved = true; state.stage = 'escaped';
    markProgress(state, 'The lock turns. Beyond the door: morning.');
    return { accepted: true, event: 'win' };
  }
  return { accepted: false };
}

export function resetKey(state) {
  state.keyAtDrain = false; state.keyDropped = true;
  state.message = 'The drain lever snaps the key back into the lamp. Try the cushion fall line.';
  state.progressAt = state.elapsed;
}

export function pressDial(state, symbol) {
  if (state.solved || !state.hasKey || state.dial.length >= 4) return { accepted: false };
  state.dial.push(symbol);
  if (state.dial.length === 4) {
    const correct = state.dial.every((value, index) => value === DIAL_ORDER[index]);
    if (correct) {
      state.stage = 'door-ready';
      markProgress(state, 'The four tumblers align. Use the brass key on the door.');
      return { accepted: true, event: 'unlock' };
    }
    state.wrongAttempts += 1;
    state.dial = [];
    if (state.wrongAttempts >= 3) {
      state.hintVisible = true;
      state.message = `The dial resets. Clockwise upright order: ${DIAL_ORDER.join('  →  ')}.`;
    } else state.message = 'The dial clicks back. Look at the pictures in clockwise upright order.';
    return { accepted: true, event: 'wrong' };
  }
  return { accepted: true, event: 'dial' };
}

export function activateHint(state) {
  if (!state.hintVisible) return false;
  state.message = `Clockwise, the upright paintings read ${DIAL_ORDER.slice(0, 3).join('  →  ')}. The key bow is ${DIAL_ORDER[3]}.`;
  return true;
}
