import { activateHint, clickRoomTarget, pressDial, resetKey, tiltRoom } from './room-state.js';

export function createPuzzleActions(state, audio) {
  const playEvent = (event) => { if (event) audio.play(event); };
  return {
    tilt(direction) { if (tiltRoom(state, direction)) audio.play('tilt'); },
    target(id) { const result = clickRoomTarget(state, id); if (result.accepted) playEvent(result.event); return result.accepted; },
    dial(symbol) { const result = pressDial(state, symbol); if (result.accepted) playEvent(result.event); return result.accepted; },
    reset() { resetKey(state); audio.play('reset'); },
    hint() { if (activateHint(state)) audio.play('hint'); },
  };
}
