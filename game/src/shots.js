export function stageShot(name, state) {
  state.screen = 'play';
  state.paused = false;
  state.map = name === 'map';

  if (name === 'cover') {
    state.player.x = 2180;
    state.player.y = 1750;
    state.player.onCart = false;
    state.time = 342;
    state.litSet = new Set([0, 1, 3, 4, 5]);
    state.lit = 5;
  }
  if (name === 'map') {
    state.player.x = 2450;
    state.player.y = 1650;
    state.time = 284;
    state.litSet = new Set([0, 1, 2, 4, 5, 7, 9]);
    state.lit = 7;
  }
  if (name === 'glide') {
    state.player.x = 2960;
    state.player.y = 1430;
    state.player.gliding = true;
    state.player.alt = 86;
    state.player.vx = 340;
    state.player.vy = -70;
    state.time = 260;
    state.litSet = new Set([0, 1, 2, 3, 4, 5, 7, 8]);
    state.lit = 8;
  }
  if (name === 'win') {
    state.player.x = 2390;
    state.player.y = 1640;
    state.time = 129;
    state.litSet = new Set(Array.from({ length: 12 }, (_, index) => index));
    state.lit = 12;
    state.screen = 'win';
  }

  state.route.forEach((beacon, index) => {
    beacon.lit = state.litSet.has(index);
  });
  return { screen: state.screen };
}
