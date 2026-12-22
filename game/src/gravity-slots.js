import { OBJECT_SLOTS } from './room-state.js';

export function objectPosition(id, orientation, progress = 1, direction = 1) {
  const positions = OBJECT_SLOTS[id] ?? [[0, 0], [0, 0], [0, 0], [0, 0]];
  const previous = (orientation + (direction > 0 ? 3 : 1)) % 4;
  const from = positions[previous];
  const to = positions[orientation];
  const eased = 1 - (1 - progress) ** 3;
  return [from[0] + (to[0] - from[0]) * eased, from[1] + (to[1] - from[1]) * eased];
}

export function placementsForOrientation(orientation) {
  return Object.fromEntries(Object.keys(OBJECT_SLOTS).map((id) => [id, OBJECT_SLOTS[id][orientation]]));
}
