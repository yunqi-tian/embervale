import { BEACONS, nearestBeacon } from './world.js';

function interact(world) {
  const state = world.state;
  const player = state.player;
  if (player.onCart) {
    player.onCart = false;
    return;
  }
  if (Math.hypot(player.x - 2300, player.y - 1660) < 125) {
    player.onCart = true;
    return;
  }
  const beacon = nearestBeacon(state);
  if (!beacon || beacon.d >= 125) return;
  state.litSet.add(beacon.index);
  state.lit = state.litSet.size;
  state.route[beacon.index].lit = true;
}

function beginGlide(state) {
  const player = state.player;
  for (const index of state.litSet) {
    const beacon = BEACONS[index];
    if (Math.hypot(player.x - beacon.x, player.y - beacon.y) < 115) {
      player.gliding = true;
      player.alt = 86;
      return;
    }
  }
}

export function updatePlayer(world, input, dt) {
  const state = world.state;
  world.step(dt, input);
  if (input.interact) interact(world);
  if (input.glide && !state.player.gliding) beginGlide(state);
}
