export const W = 4800;
export const H = 3200;

export const BEACONS = [
  { x: 780, y: 1740, n: 'Mosswatch' },
  { x: 1250, y: 950, n: 'Pineward' },
  { x: 1720, y: 2240, n: 'Old Ferry' },
  { x: 2180, y: 1420, n: 'Hearthspire' },
  { x: 2570, y: 820, n: 'Snowline' },
  { x: 2810, y: 1940, n: 'Lakeglass' },
  { x: 3310, y: 1240, n: 'Sunken Bell' },
  { x: 3650, y: 2300, n: 'Rust Crown' },
  { x: 4080, y: 1610, n: 'Mesa Gate' },
  { x: 4390, y: 850, n: 'Eastwatch' },
  { x: 2010, y: 2700, n: 'Southlight' },
  { x: 1080, y: 2580, n: 'Ferncall' },
];

export const LANDMARKS = [
  ['Village', 2300, 1660, 'village'],
  ['Windmill', 2460, 1590, 'windmill'],
  ['Stone Bridge', 2860, 1640, 'bridge'],
  ['Waterfall', 2350, 1060, 'fall'],
  ['Ancient Ruins', 1710, 1510, 'ruins'],
  ['Lighthouse', 3150, 1530, 'lighthouse'],
  ['Pine Forest', 650, 1350, 'forest'],
  ['Mesa Arch', 4050, 1930, 'arch'],
  ['Snow Peak', 2530, 380, 'peak'],
].map(([name, x, y, type]) => ({ name, x, y, type }));

function inLake(x, y) {
  const dx = (x - 3190) / 610;
  const dy = (y - 1510) / 425;
  const ripple = Math.sin(x * 0.006) * 0.065 + Math.cos(y * 0.009) * 0.045;
  return dx * dx + dy * dy < 1 + ripple;
}

function inRiver(x, y) {
  const riverX = 2510 + Math.sin(y * 0.0031) * 100 + Math.sin(y * 0.008) * 34;
  return y > 280 && y < 2920 && Math.abs(x - riverX) < 48;
}

export function biome(x, y) {
  if (y < 760 && x > 1980 && x < 3060) return 'snow';
  if (x > 3450 + Math.sin(y * 0.003) * 150) return 'mesa';
  if (x < 1680 + Math.sin(y * 0.004) * 120 && y > 560) return 'pine';
  if (y > 280 && y < 2920 && Math.abs(x - (2510 + Math.sin(y * 0.0031) * 100 + Math.sin(y * 0.008) * 34)) < 58) return 'lake';
  if (inLake(x, y) || inRiver(x, y)) return 'lake';
  return 'meadow';
}

function createPlayer() {
  return {
    x: 2260, y: 1780, angle: -0.4, vx: 0, vy: 0,
    onCart: false, gliding: false, alt: 0, bob: 0,
  };
}

function createAnimals(random) {
  return Array.from({ length: 22 }, (_, i) => ({
    x: 350 + random() * 4100,
    y: 500 + random() * 2500,
    a: random() * Math.PI * 2,
    kind: i % 4 === 0 ? 'deer' : 'bird',
  }));
}

function createFireflies(random) {
  return Array.from({ length: 110 }, () => ({
    x: random() * W,
    y: random() * H,
    p: random() * Math.PI * 2,
  }));
}

function createRoute(litSet) {
  return BEACONS.map((beacon, index) => ({
    ...beacon,
    lit: litSet.has(index),
  }));
}

function resetWorld(state) {
  Object.assign(state, {
    player: createPlayer(), lit: 0, time: 360,
    map: false, muted: false, screen: 'play', paused: false,
  });
  state.litSet = new Set();
  state.route = createRoute(state.litSet);
}

function movePlayer(state, input, dt) {
  const player = state.player;
  const dx = Number(input.right) - Number(input.left);
  const dy = Number(input.down) - Number(input.up);
  const length = Math.hypot(dx, dy) || 1;
  const speed = player.gliding ? 480 : player.onCart ? 390 : input.run ? 220 : 145;

  player.vx = dx / length * speed;
  player.vy = dy / length * speed;
  if (!dx && !dy) player.vx = player.vy = 0;

  const nextX = Math.max(70, Math.min(W - 70, player.x + player.vx * dt));
  const nextY = Math.max(70, Math.min(H - 70, player.y + player.vy * dt));
  const onBridge = nextY > 1500 && nextY < 1800 && nextX > 2780 && nextX < 2940;
  if (!onBridge) [player.x, player.y] = [nextX, nextY];
  if (dx || dy) player.angle = Math.atan2(dy, dx);
  player.bob += dt * (player.onCart ? 9 : 12);
}

function updateAnimals(state, dt) {
  for (const animal of state.animals) {
    animal.a += dt * 0.25;
    animal.x += Math.cos(animal.a) * 5 * dt;
    animal.y += Math.sin(animal.a) * 5 * dt;
  }
}

export function createWorld(random) {
  const initialLit = new Set([0, 2, 5]);
  const state = {
    player: createPlayer(),
    lit: 3,
    time: 342,
    route: createRoute(initialLit),
    litSet: initialLit,
    fireflies: createFireflies(random),
    animals: createAnimals(random),
    map: false,
    muted: false,
    screen: 'title',
    seed: 1,
    paused: false,
    fireworks: [],
  };

  return {
    state,
    random,
    reset() {
      resetWorld(state);
    },
    step(dt, input) {
      if (state.screen !== 'play' || state.paused) return [];
      state.time = Math.max(0, state.time - dt);
      movePlayer(state, input, dt);
      if (state.player.gliding) {
        state.player.alt = Math.max(0, state.player.alt - 8 * dt);
        if (state.player.alt === 0) state.player.gliding = false;
      }
      updateAnimals(state, dt);
      if (state.time <= 0) state.screen = 'lose';
      return [];
    },
  };
}

export function nearestBeacon(state) {
  let best = null;
  let distance = Infinity;
  for (let index = 0; index < BEACONS.length; index += 1) {
    if (state.litSet.has(index)) continue;
    const beacon = BEACONS[index];
    const currentDistance = Math.hypot(
      state.player.x - beacon.x,
      state.player.y - beacon.y,
    );
    if (currentDistance < distance) {
      best = { ...beacon, index };
      distance = currentDistance;
    }
  }
  return best ? { ...best, d: distance } : null;
}
