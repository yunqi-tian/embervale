import { W, H, BEACONS, LANDMARKS, nearestBeacon, biome } from './world.js';

const COLORS = { pine: '#285f50', lake: '#48b7ad', mesa: '#c95a3c', snow: '#dce8df', meadow: '#54804f' };

function panel(context, x, y, width, height, fill = '#101a28eF') {
  context.fillStyle = fill;
  context.beginPath();
  context.roundRect(x, y, width, height, 12);
  context.fill();
  context.strokeStyle = '#f2d49a88';
  context.lineWidth = 1;
  context.stroke();
}

function mapPoint(x, y, left, top, width, height) {
  return [left + x / W * width, top + y / H * height];
}

function drawMapTerrain(context, left, top, width, height, state) {
  context.fillStyle=COLORS.meadow;context.fillRect(left,top,width,height);
  // Broad, smooth biome silhouettes keep the map readable at both overlay sizes.
  context.fillStyle=COLORS.pine;context.beginPath();context.moveTo(left,top+height*.18);context.bezierCurveTo(left+width*.17,top+height*.12,left+width*.31,top+height*.34,left+width*.30,top+height*.58);context.bezierCurveTo(left+width*.22,top+height*.73,left+width*.14,top+height*.8,left,top+height*.77);context.closePath();context.fill();
  context.fillStyle=COLORS.mesa;context.beginPath();context.moveTo(left+width*.72,top+height*.12);context.bezierCurveTo(left+width*.84,top+height*.05,left+width*.92,top+height*.14,left+width,top+height*.13);context.lineTo(left+width,top+height);context.lineTo(left+width*.70,top+height);context.bezierCurveTo(left+width*.76,top+height*.72,left+width*.68,top+height*.43,left+width*.72,top+height*.12);context.fill();
  context.fillStyle='#347f91';context.beginPath();context.ellipse(left+width*3190/W,top+height*1510/H,width*610/W,height*425/H,-.12,0,Math.PI*2);context.fill();
  context.strokeStyle='#3c9b9e';context.lineWidth=Math.max(4,width*.009);context.lineCap='round';context.beginPath();context.moveTo(left+width*.52,top+height*.08);context.bezierCurveTo(left+width*.49,top+height*.29,left+width*.56,top+height*.44,left+width*.52,top+height*.61);context.bezierCurveTo(left+width*.49,top+height*.77,left+width*.58,top+height*.86,left+width*.55,top+height*.96);context.stroke();
  context.fillStyle='#9cb9c1';context.beginPath();context.moveTo(left+width*.40,top+height*.24);context.lineTo(left+width*.45,top+height*.08);context.lineTo(left+width*.49,top+height*.22);context.lineTo(left+width*.53,top+height*.04);context.lineTo(left+width*.59,top+height*.25);context.closePath();context.fill();
  context.strokeStyle='#78a06b';context.lineWidth=Math.max(3,width*.006);context.beginPath();context.moveTo(left+width*.41,top+height*.54);context.bezierCurveTo(left+width*.5,top+height*.48,left+width*.57,top+height*.6,left+width*.67,top+height*.53);context.bezierCurveTo(left+width*.74,top+height*.49,left+width*.79,top+height*.58,left+width*.87,top+height*.57);context.stroke();
  const [px,py]=mapPoint(state.player.x,state.player.y,left,top,width,height);const target=nearestBeacon(state);
  if(target){const [tx,ty]=mapPoint(target.x,target.y,left,top,width,height);context.save();context.setLineDash([Math.max(2,width*.006),Math.max(3,width*.008)]);context.strokeStyle='#ffd15e';context.lineWidth=Math.max(2,width*.004);context.beginPath();context.moveTo(px,py);context.lineTo(tx,ty);context.stroke();context.restore();}
}

function drawBeaconDots(context, state, left, top, width, height, radius) {
  BEACONS.forEach((beacon, index) => {
    const [x, y] = mapPoint(beacon.x, beacon.y, left, top, width, height);
    context.fillStyle = state.litSet.has(index) ? '#ffd16d' : '#253d4b';
    context.strokeStyle = state.litSet.has(index) ? '#fff3c5' : '#83dce0';
    context.lineWidth = 2;
    context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.fill(); context.stroke();
    context.fillStyle=state.litSet.has(index)?'#fff0b8':'#8cf2ef';context.font=`bold ${Math.max(7,radius*1.5)}px system-ui`;context.textAlign='center';context.textBaseline='middle';context.fillText(state.litSet.has(index)?'✦':'◇',x,y);
  });
}

function drawPlayerArrow(context, x, y, angle, size) {
  context.save(); context.translate(x, y); context.rotate(angle || 0);
  context.fillStyle = '#fff8d8'; context.strokeStyle = '#402a2d'; context.lineWidth = 2;
  context.beginPath(); context.moveTo(size, 0); context.lineTo(-size * .7, -size * .65); context.lineTo(-size * .45, 0); context.lineTo(-size * .7, size * .65); context.closePath(); context.fill(); context.stroke(); context.restore();
}

function drawMinimap(context, state) {
  const left = 20; const top = 18; const width = 264; const height = 176;
  panel(context, left, top, width, height, '#d7bd88');
  context.save(); context.beginPath(); context.roundRect(left + 7, top + 7, width - 14, height - 14, 8); context.clip();
  drawMapTerrain(context, left + 7, top + 7, width - 14, height - 14, state);
  drawBeaconDots(context, state, left + 7, top + 7, width - 14, height - 14, 3);
  const [px, py] = mapPoint(state.player.x, state.player.y, left + 7, top + 7, width - 14, height - 14);
  drawPlayerArrow(context, px, py, state.player.angle, 6);
  context.restore();
  context.fillStyle = '#30261f'; context.font = 'bold 12px system-ui'; context.textAlign = 'left'; context.fillText('N ▲', left + 12, top + height - 10);
}

function drawQuestAndTimer(context, state, width) {
  panel(context, width / 2 - 185, 18, 370, 72);
  context.textAlign = 'center'; context.fillStyle = '#f4c765'; context.font = 'bold 13px system-ui';
  context.fillText('KEEPER’S CHARGE', width / 2, 40);
  context.fillStyle = '#fff0cf'; context.font = 'bold 27px system-ui';
  context.fillText(`LIGHT THE BEACONS  ${state.lit}/12`, width / 2, 69);
  panel(context, width - 170, 18, 150, 72);
  context.textAlign = 'right'; context.fillStyle = '#ffd16d'; context.font = 'bold 31px system-ui';
  context.fillText(`${Math.floor(state.time / 60)}:${String(Math.floor(state.time % 60)).padStart(2, '0')}`, width - 36, 52);
  context.fillStyle = '#f2dfbb'; context.font = '12px system-ui'; context.fillText('DUSK IS FALLING', width - 36, 76);
}

function drawObjective(context, state, camera, width, height) {
  const beacon = nearestBeacon(state);
  if (!beacon) return;
  const x = (beacon.x - camera.x) * camera.zoom + width / 2;
  const y = (beacon.y - camera.y) * camera.zoom + height / 2;
  if (x < 0 || x > width || y < 0 || y > height) return;
  const chipX=Math.max(70,Math.min(width-70,x));const chipY=Math.max(30,Math.min(height-18,y-90));
  panel(context, chipX - 66, chipY - 15, 132, 30, '#0F172Aee');
  context.textAlign = 'center'; context.fillStyle = '#64e5ea'; context.font = 'bold 15px system-ui';
  context.fillText(`◆  ${Math.round(beacon.d / 2)} m`, chipX, chipY);
}

function drawMap(context, state, width, height) {
  context.fillStyle = '#171323df'; context.fillRect(0, 0, width, height);
  const mapWidth = Math.min(width - 100, (height - 180) * W / H, 1000);
  const mapHeight = mapWidth * H / W;
  const left = (width - mapWidth) / 2; const top = (height - mapHeight) / 2;
  context.fillStyle = '#604b37'; context.beginPath(); context.roundRect(left - 12, top - 12, mapWidth + 24, mapHeight + 24, 12); context.fill();
  context.fillStyle = '#ddc693'; context.beginPath(); context.roundRect(left - 7, top - 7, mapWidth + 14, mapHeight + 14, 9); context.fill();
  context.save(); context.beginPath(); context.roundRect(left, top, mapWidth, mapHeight, 5); context.clip();
  drawMapTerrain(context, left, top, mapWidth, mapHeight, state);
  drawBeaconDots(context, state, left, top, mapWidth, mapHeight, 6);
  const offsets=[[-20,-13],[8,17],[8,-11],[-72,18],[-83,-12],[8,-13],[-50,18],[8,18],[-65,-10]];
  LANDMARKS.forEach((landmark,index) => {
    const [x, y] = mapPoint(landmark.x, landmark.y, left, top, mapWidth, mapHeight);
    context.fillStyle = '#fff1d2'; context.strokeStyle = '#342a2a'; context.lineWidth = 2;
    context.beginPath(); context.arc(x, y, 4, 0, Math.PI * 2); context.fill(); context.stroke();
    context.fillStyle = '#211d27'; context.font = 'bold 12px system-ui'; context.textAlign = 'left'; context.fillText(landmark.name, x + offsets[index][0], y + offsets[index][1]);
  });
  const [px, py] = mapPoint(state.player.x, state.player.y, left, top, mapWidth, mapHeight);
  drawPlayerArrow(context, px, py, state.player.angle, 10);
  context.restore();
  context.textAlign = 'center'; context.fillStyle = '#f4d69e'; context.font = 'bold 25px system-ui';
  context.fillText('EMBERVALE VALLEY', width / 2, Math.max(34, top - 25));
  panel(context, left + mapWidth - 178, top + mapHeight + 12, 178, 46, '#0F172Aee');
  context.textAlign = 'center'; context.fillStyle = '#ffd16d'; context.font = 'bold 14px system-ui';
  context.fillText(`BEACONS  ${state.lit}/12`, left + mapWidth - 89, top + mapHeight + 28);
  context.textAlign = 'left'; context.fillStyle = '#f7e9c9'; context.font = '13px system-ui';
  context.fillText('✦ lit   ◇ unlit   ━ road   • gold route   ▲ you', left, Math.min(height - 18, top + mapHeight + 39));
}

export function drawHud(context, state, width, height, camera) {
  context.save(); context.textBaseline = 'middle';
  drawMinimap(context, state);
  drawQuestAndTimer(context, state, width);
  panel(context, 20, height - 52, 465, 34);
  context.textAlign = 'left'; context.fillStyle = '#fff0cf'; context.font = '13px system-ui';
  context.fillText('WASD move · SHIFT run · E interact/cart · SPACE glide · P pause · M map', 31, height - 35);
  drawObjective(context, state, camera, width, height);
  if (state.player.onCart || state.player.gliding) {
    panel(context, width - 180, height - 76, 160, 54);
    context.textAlign = 'right'; context.fillStyle = '#ffd16d'; context.font = 'bold 19px system-ui';
    context.fillText(state.player.gliding ? `ALT ${Math.round(state.player.alt)} m` : `${Math.round(Math.hypot(state.player.vx, state.player.vy) / 4)} km/h`, width - 34, height - 50);
    context.fillStyle = '#fff0cf'; context.font = '12px system-ui'; context.fillText(state.player.gliding ? 'GLIDE' : 'SAIL CART', width - 34, height - 30);
  }
  context.restore();
}

export { drawMap };
