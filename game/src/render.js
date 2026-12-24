import { W, H, BEACONS, LANDMARKS } from './world.js';
import { drawHud, drawMap } from './hud.js';

const TAU = Math.PI * 2;

function makeCanvas(canvas) {
  const context = canvas.getContext('2d');
  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();
  return { context, resize };
}

function seeded(seed) {
  let value = (seed || 1) >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function ellipse(context, x, y, rx, ry, fill) {
  context.fillStyle = fill;
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, TAU);
  context.fill();
}

function drawMeadow(context, random) {
  const gradient = context.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, '#3E7C4F');
  gradient.addColorStop(1, '#2C5F3E');
  context.fillStyle = gradient;
  context.fillRect(0, 0, W, H);
  for (let i = 0; i < 4600; i += 1) {
    const x = random() * W;
    const y = random() * H;
    const color = random() > 0.5 ? '#86a85b' : '#203f35';
    context.globalAlpha = 0.13 + random() * 0.2;
    context.strokeStyle = color;
    context.lineWidth = 2 + random() * 2;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 2, y - 5 - random() * 5);
    context.stroke();
    if (i % 13 === 0) {
      context.fillStyle = ['#f6d78b', '#eaa6a2', '#dce7b2'][i % 3];
      context.beginPath(); context.arc(x + 3, y - 2, 2, 0, TAU); context.fill();
    }
  }
  context.globalAlpha = 1;
  for (let i = 0; i < 60; i += 1) ellipse(context, random() * W, random() * H, 28 + random() * 70, 12 + random() * 35, '#173e32');
}

function drawPine(context, x, y, scale, tint) {
  ellipse(context, x + 24 * scale, y + 16 * scale, 42 * scale, 8 * scale, '#18342fa8');
  context.fillStyle = '#704d38';
  context.fillRect(x - 3 * scale, y - 11 * scale, 6 * scale, 20 * scale);
  for (let layer = 0; layer < 3; layer += 1) {
    const width = (18 + layer * 7) * scale;
    const base = (8 + layer * 12) * scale;
    context.fillStyle = tint;
    context.beginPath();
    context.moveTo(x, y - (40 - layer * 10) * scale);
    context.lineTo(x + width, y + base);
    context.lineTo(x - width, y + base);
    context.closePath();
    context.fill();
  }
}

function drawForest(context, random) {
  for (let i = 0; i < 570; i += 1) {
    const x = 60 + random() * 1530;
    const y = 500 + random() * 2450;
    if (Math.hypot(x - 1000, y - 1700) < 290) continue;
    drawPine(context, x, y, 0.54 + random() * 0.88, ['#174d47', '#236557', '#2c705b', '#1d584d'][i % 4]);
  }
}

function drawWater(context) {
  const lake = context.createRadialGradient(3190, 1450, 90, 3190, 1510, 650);
  lake.addColorStop(0, '#22b8bd'); lake.addColorStop(0.72, '#0E7490'); lake.addColorStop(1, '#12566d');
  context.fillStyle = '#d8b879';
  context.beginPath(); context.ellipse(3190, 1510, 650, 470, -0.12, 0, TAU); context.fill();
  context.fillStyle = lake;
  context.beginPath();
  for (let i = 0; i <= 80; i += 1) {
    const a = i / 80 * TAU;
    const r = 1 + Math.sin(a * 5) * 0.025 + Math.sin(a * 9) * 0.012;
    const x = 3190 + Math.cos(a) * 610 * r;
    const y = 1510 + Math.sin(a) * 425 * r;
    if (!i) context.moveTo(x, y); else context.lineTo(x, y);
  }
  context.closePath(); context.fill();
  context.strokeStyle = '#a6ece4aa'; context.lineWidth = 3;
  for (let i = 0; i < 42; i += 1) {
    const x = 2350 + (i * 137) % 1160; const y = 1190 + (i * 79) % 580;
    context.beginPath(); context.arc(x, y, 11 + i % 24, 3.35, 5.55); context.stroke();
    if (i % 4 === 0) { context.fillStyle = '#efffe2'; context.fillRect(x, y, 4, 4); }
  }
  // Grassy refuge at the lake's southern shore keeps Lakeglass out of the water.
  ellipse(context,2780,1940,175,90,'#b58c55');ellipse(context,2780,1932,156,75,'#527d4d');
  drawPine(context,2725,1905,.8,'#245e4f');drawPine(context,2810,1888,.68,'#2d6a54');drawPine(context,2860,1940,.58,'#235647');
  context.fillStyle='#805b3e';context.fillRect(2770,1940,118,16);context.fillStyle='#d1ad71';for(let x=2775;x<2880;x+=17)context.fillRect(x,1938,5,22);
  context.lineCap='round';context.lineJoin='round';context.strokeStyle='#b9e4dc';context.lineWidth=112;context.beginPath();context.moveTo(2510,250);context.bezierCurveTo(2590,700,2390,920,2490,1260);context.bezierCurveTo(2585,1580,2380,1840,2500,2160);context.bezierCurveTo(2600,2440,2450,2700,2510,2920);context.stroke();
  context.strokeStyle='#167e99';context.lineWidth=88;context.stroke();
  context.strokeStyle='#8de0d4aa';context.lineWidth=5;context.lineCap='round';
  for(let i=0;i<18;i++){const y=360+i*145;const x=2510+Math.sin(y*.0031)*100+Math.sin(y*.008)*34;context.beginPath();context.moveTo(x-20,y);context.bezierCurveTo(x+8,y+24,x-14,y+52,x+16,y+76);context.stroke();}
}

function drawMesa(context) {
  context.fillStyle = '#873323';
  context.beginPath(); context.moveTo(3540, 610); context.lineTo(3780, 510); context.lineTo(3980, 570); context.lineTo(4230, 430); context.lineTo(4800, 500); context.lineTo(4800, 3200); context.lineTo(3370, 3200); context.closePath(); context.fill();
  context.fillStyle = '#c95334'; context.beginPath(); context.moveTo(3540,610);context.lineTo(3780,510);context.lineTo(3980,570);context.lineTo(4230,430);context.lineTo(4320,610);context.lineTo(4100,675);context.lineTo(3900,650);context.lineTo(3710,760);context.lineTo(3480,820);context.closePath();context.fill();
  context.fillStyle = '#e17a4c'; context.beginPath();context.moveTo(3540,610);context.lineTo(3780,510);context.lineTo(3765,655);context.lineTo(3590,745);context.closePath();context.fill();
  context.fillStyle = '#713024';context.beginPath();context.moveTo(3980,570);context.lineTo(4230,430);context.lineTo(4800,500);context.lineTo(4800,670);context.lineTo(4280,650);context.lineTo(4110,760);context.closePath();context.fill();
  for (let i = 0; i < 15; i += 1) {
    const y = 610 + i * 174;
    context.fillStyle = ['#e07a4b', '#a8402b', '#763025'][i % 3];
    context.beginPath(); context.moveTo(3490 + i * 7, y); context.lineTo(4800, y - 55); context.lineTo(4800, y + 82); context.lineTo(3450 + i * 6, y + 88); context.closePath(); context.fill();
    context.strokeStyle = '#f3a06a77';context.lineWidth=5;context.beginPath();context.moveTo(3515+i*7,y+7);context.lineTo(4770,y-42);context.stroke();
  }
  context.fillStyle = '#e2784b'; context.fillRect(3560, 500, 1240, 170);
  for (let i = 0; i < 25; i += 1) {
    const x = 3620 + i * 45; const y = 920 + (i * 147) % 2010;
    ellipse(context, x, y + 12, 28, 13, '#6d3829');
    context.fillStyle = '#4d744b'; context.fillRect(x - 4, y - 55, 8, 62); context.fillRect(x - 25, y - 32, 25, 7); context.fillRect(x + 4, y - 43, 23, 7);
  }
  for (const [x, y] of [[3950,1880],[4230,2280],[3690,2670],[4500,1340]]) {
    ellipse(context, x, y, 52, 28, '#6b392e'); ellipse(context, x - 8, y - 10, 45, 24, '#bd7250');
  }
  context.fillStyle = '#411f1c'; context.beginPath(); context.arc(4050, 1930, 105, Math.PI, TAU); context.lineTo(4155,1930); context.lineTo(3945,1930); context.fill();
  context.fillStyle='#d98a5a';context.beginPath();context.moveTo(3895,1928);context.lineTo(3940,1818);context.quadraticCurveTo(4050,1765,4160,1818);context.lineTo(4205,1928);context.closePath();context.fill();
  context.fillStyle='#542720';context.beginPath();context.arc(4050,1930,105,Math.PI,TAU);context.lineTo(4155,1930);context.closePath();context.fill();
}

function drawSnow(context) {
  const peak=(x,y,w,h,shade)=>{context.fillStyle=shade;context.beginPath();context.moveTo(x-w,y+h);context.lineTo(x-w*.48,y+h*.38);context.lineTo(x-w*.16,y+h*.45);context.lineTo(x,y);context.lineTo(x+w*.48,y+h*.42);context.lineTo(x+w,y+h);context.closePath();context.fill();context.fillStyle='#f4f7ed';context.beginPath();context.moveTo(x-w*.2,y+h*.45);context.lineTo(x,y);context.lineTo(x+w*.17,y+h*.42);context.lineTo(x+w*.04,y+h*.36);context.lineTo(x-w*.04,y+h*.51);context.closePath();context.fill();context.fillStyle='#d4e2e5';context.beginPath();context.moveTo(x,y);context.lineTo(x+w*.48,y+h*.42);context.lineTo(x+w*.17,y+h*.42);context.closePath();context.fill();};
  peak(2240,610,310,330,'#718d9c');peak(2460,500,360,450,'#829eaa');peak(2705,565,330,385,'#617f91');peak(2910,650,250,300,'#8ba4ad');
  for(let i=0;i<26;i++){const x=1980+(i*83)%1050,y=810+(i*47)%120;drawPine(context,x,y,.45+(i%4)*.08,['#244e48','#2c6252','#1e554d'][i%3]);}
}

function drawRoad(context) {
  context.lineCap = 'round'; context.lineJoin = 'round';
  context.strokeStyle = '#604530'; context.lineWidth = 46; context.beginPath(); context.moveTo(1980,1720); context.bezierCurveTo(2260,1600,2550,1830,2840,1650); context.bezierCurveTo(3190,1430,3430,1900,3860,1850); context.stroke();
  context.strokeStyle = '#E8C98A'; context.lineWidth = 34; context.stroke();
  context.strokeStyle = '#f5dda4aa'; context.lineWidth = 2; context.setLineDash([12,18]); context.stroke(); context.setLineDash([]);
}

function drawQuestRoute(context,state){const target=state.litSet.has(2)?null:BEACONS[2];if(!target)return;const p=state.player;context.save();context.lineCap='round';context.setLineDash([3,20]);context.strokeStyle='#ffbf4d55';context.lineWidth=25;context.beginPath();context.moveTo(p.x,p.y);context.quadraticCurveTo((p.x+target.x)/2+80,(p.y+target.y)/2-80,target.x,target.y);context.stroke();context.strokeStyle='#ffd15e';context.lineWidth=8;context.stroke();context.setLineDash([]);context.restore();}

function drawHouse(context, x, y, scale, random) {
  ellipse(context,x+25*scale,y+28*scale,62*scale,11*scale,'#19362fa8');
  context.fillStyle='#efe2bd'; context.fillRect(x-30*scale,y-18*scale,60*scale,42*scale);
  context.fillStyle='#a94731'; context.beginPath(); context.moveTo(x-39*scale,y-18*scale); context.lineTo(x,y-49*scale); context.lineTo(x+40*scale,y-18*scale); context.closePath(); context.fill();
  context.fillStyle='#f9bb61'; for(const wx of [-18,14]){context.fillRect(x+wx*scale,y-5*scale,9*scale,12*scale);}
  context.fillStyle='#704337'; context.fillRect(x-5*scale,y+2*scale,12*scale,22*scale);
  context.fillStyle='#6f493a'; context.fillRect(x+18*scale,y-40*scale,7*scale,20*scale);
  context.fillStyle='#d1a06b'; context.fillRect(x+18*scale,y-41*scale,7*scale,3*scale);
  context.fillStyle='#ead9be55';context.beginPath();context.arc(x+24*scale,y-57*scale,7*scale,0,TAU);context.arc(x+31*scale,y-67*scale,10*scale,0,TAU);context.arc(x+26*scale,y-80*scale,13*scale,0,TAU);context.fill();
  if(random()>0.5){context.fillStyle='#e4b575';context.fillRect(x-50*scale,y+21*scale,100*scale,3*scale);}
}

function drawVillage(context, random) {
  ellipse(context,2290,1670,460,250,'#416e48'); ellipse(context,2290,1670,390,205,'#638851');
  const houses=[[2130,1580],[2280,1515],[2420,1580],[2070,1730],[2220,1790],[2380,1740],[2500,1680],[2280,1640]];
  houses.forEach(([x,y],i)=>drawHouse(context,x,y,1.1+(i%3)*0.12,random));
  for(let i=0;i<16;i++){const x=1980+i*42; context.fillStyle='#b89460'; context.fillRect(x,1840,4,55); if(i<15){context.fillRect(x,1850,42,3);context.fillRect(x,1870,42,3);}}
  for(const x of [2000,2560]){context.fillStyle='#664b3a';context.fillRect(x,1600,5,105);ellipse(context,x+2,1600,26,20,'#ffd47855');ellipse(context,x+2,1600,7,7,'#ffe9a6');}
  for(let i=0;i<3;i++){const x=2190+i*105,y=1650;context.fillStyle='#72452f';context.fillRect(x,y,62,50);context.fillStyle=i%2?'#f3d278':'#e46d50';context.beginPath();context.moveTo(x-5,y);context.lineTo(x+31,y-28);context.lineTo(x+67,y);context.closePath();context.fill();for(let j=0;j<4;j++){context.fillStyle=j%2?'#f4d89a':'#d65c42';context.fillRect(x+j*16,y-11,8,11);}}
  for(let i=0;i<9;i++){const x=1960+random()*650,y=1500+random()*440;ellipse(context,x,y,6,9,'#344b49');ellipse(context,x,y-7,5,5,['#cb8058','#d8b38a','#758e88'][i%3]);context.fillStyle='#d9b989';context.fillRect(x-7,y+5,14,12);}
}

function drawWindmill(context, time) {
  ellipse(context,2600,1480,140,60,'#77945c');
  context.fillStyle='#d9c9a7';context.beginPath();context.moveTo(2560,1485);context.lineTo(2580,1340);context.lineTo(2640,1340);context.lineTo(2660,1485);context.closePath();context.fill();
  ellipse(context,2620,1340,33,12,'#efe4c8');
  context.save();context.translate(2620,1340);context.rotate(time*0.00016);
  for(let i=0;i<4;i++){context.rotate(Math.PI/2);context.fillStyle='#f4edda';context.beginPath();context.moveTo(-5,0);context.lineTo(-12,-115);context.lineTo(12,-115);context.lineTo(5,0);context.fill();context.fillStyle='#b78b62';context.fillRect(-2,-110,4,100);}
  context.restore();ellipse(context,2620,1340,8,8,'#9b6545');
}

function drawBridge(context) {
  context.fillStyle='#766b68';context.fillRect(2760,1588,200,94);
  context.fillStyle='#137b91';for(let x=2774;x<2944;x+=58){context.beginPath();context.arc(x+29,1680,25,Math.PI,TAU);context.lineTo(x+54,1682);context.lineTo(x+4,1682);context.closePath();context.fill();}
  context.fillStyle='#aaa095';context.fillRect(2755,1574,210,24);context.fillStyle='#e3d3b5';context.fillRect(2755,1568,210,7);
  context.fillStyle='#b9ad9a';context.fillRect(2755,1600,12,70);context.fillRect(2953,1600,12,70);
  for(let x=2770;x<2955;x+=24){context.fillStyle='#c8bdab';context.fillRect(x,1550,7,24);context.fillRect(x,1598,7,15);}context.fillStyle='#d1c5b0';context.fillRect(2755,1547,210,7);
  context.strokeStyle='#604530';context.lineWidth=46;context.lineCap='round';context.beginPath();context.moveTo(2735,1645);context.lineTo(2980,1645);context.stroke();context.strokeStyle='#E8C98A';context.lineWidth=34;context.stroke();
}

function drawBeacon(context, beacon, index, state, time, labelMinY = -Infinity) {
  const lit=state.litSet.has(index); const pulse=0.72+Math.sin(time*0.003+index)*0.2;
  ellipse(context,beacon.x,beacon.y+25,64,22,'#162f35aa');
  if(lit){const glow=context.createRadialGradient(beacon.x,beacon.y-80,5,beacon.x,beacon.y-80,260);glow.addColorStop(0,'#ffd06d99');glow.addColorStop(1,'#ffb12b00');context.fillStyle=glow;context.fillRect(beacon.x-260,beacon.y-340,520,520);context.strokeStyle='#ffc66044';context.lineWidth=22;context.beginPath();context.moveTo(beacon.x,beacon.y-90);context.lineTo(beacon.x,beacon.y-600);context.stroke();}
  else {context.strokeStyle=`rgba(81,225,234,${pulse})`;context.lineWidth=5;context.beginPath();context.arc(beacon.x,beacon.y,78+pulse*10,0,TAU);context.stroke();}
  context.fillStyle=lit?'#c1b39b':'#798a91';context.beginPath();context.moveTo(beacon.x-39,beacon.y+20);context.lineTo(beacon.x-25,beacon.y-120);context.lineTo(beacon.x+25,beacon.y-120);context.lineTo(beacon.x+39,beacon.y+20);context.closePath();context.fill();
  context.fillStyle='#53676e';for(let x=-34;x<=34;x+=17){context.fillRect(beacon.x+x-4,beacon.y-136,9,19);}
  context.fillStyle=lit?'#ffdb77':'#51e1ea';context.beginPath();context.moveTo(beacon.x,beacon.y-170);context.lineTo(beacon.x+14,beacon.y-150);context.lineTo(beacon.x,beacon.y-132);context.lineTo(beacon.x-14,beacon.y-150);context.closePath();context.fill();
  if(lit){ellipse(context,beacon.x,beacon.y-150,16,24,'#fff1b1');for(let i=0;i<5;i++){const a=time*.002+i*1.25;ellipse(context,beacon.x+Math.cos(a)*35,beacon.y-160+Math.sin(a)*25,3,5,'#ffc760');}}
  const labelY=Math.min(beacon.y+39,labelMinY);context.fillStyle='#0F172A';context.fillRect(beacon.x-70,labelY,140,27);context.fillStyle='#f4c765';context.font='bold 15px system-ui';context.textAlign='center';context.fillText(beacon.n,beacon.x,labelY+18);
}

function drawLandmarks(context, time) {
  for(const landmark of LANDMARKS){
    if(landmark.type==='bridge')drawBridge(context);
    if(landmark.type==='windmill')drawWindmill(context,time);
    if(landmark.type==='lighthouse'){
      ellipse(context,3150,1535,75,22,'#193d42aa');context.fillStyle='#eee4cf';context.fillRect(3123,1420,54,115);context.fillStyle='#b83d35';for(let y=1430;y<1535;y+=35)context.fillRect(3123,y,54,15);context.fillStyle='#ffeab4';context.fillRect(3116,1400,68,24);context.fillStyle='#edc96b';context.beginPath();context.moveTo(3150,1412);context.lineTo(2860,1250);context.lineTo(2880,1440);context.closePath();context.fill();ellipse(context,3150,1406,10,9,'#ffe793');
    }
    if(landmark.type==='fall'){
      context.fillStyle='#536a70';context.beginPath();context.moveTo(2220,1040);context.lineTo(2260,940);context.lineTo(2410,950);context.lineTo(2470,1060);context.lineTo(2430,1330);context.lineTo(2260,1340);context.closePath();context.fill();context.fillStyle='#84999a';context.beginPath();context.moveTo(2250,1010);context.lineTo(2280,965);context.lineTo(2390,975);context.lineTo(2425,1050);context.lineTo(2380,1080);context.lineTo(2320,1065);context.closePath();context.fill();
      for(let i=0;i<7;i++){context.strokeStyle=i%2?'#f3fff2':'#d3f5f2';context.lineWidth=8+(i%3)*3;context.beginPath();context.moveTo(2280+i*20,1050+(i%2)*10);context.bezierCurveTo(2270+i*22,1140,2300+i*15,1210,2285+i*21,1310+(i%3)*22);context.stroke();}ellipse(context,2365,1350,145,34,'#e3f5edaa');ellipse(context,2365,1350,85,17,'#9be7e5aa');ellipse(context,2365,1315,125,28,'#f2fff055');
    }
    if(landmark.type==='ruins'){
      context.fillStyle='#b7a88c';for(let i=0;i<4;i++){context.fillRect(1640+i*42,1450,18,150);context.fillRect(1630+i*42,1440,38,14);}context.fillRect(1630,1432,150,13);
    }
  }
}

function drawCart(context, x, y, time) {
  context.save();context.translate(x,y);ellipse(context,0,18,76,22,'#112f31aa');
  context.fillStyle='#74452d';context.fillRect(-58,-5,116,28);context.fillStyle='#c08a53';context.fillRect(-53,-12,106,9);
  for(const wx of [-42,42]){context.strokeStyle='#513529';context.lineWidth=5;context.beginPath();context.arc(wx,25,22,0,TAU);context.stroke();context.beginPath();context.moveTo(wx-18,25);context.lineTo(wx+18,25);context.moveTo(wx,7);context.lineTo(wx,43);context.moveTo(wx-13,12);context.lineTo(wx+13,38);context.moveTo(wx+13,12);context.lineTo(wx-13,38);context.stroke();}
  context.strokeStyle='#d1b378';context.lineWidth=4;context.beginPath();context.moveTo(-20,-8);context.lineTo(-7,-94);context.lineTo(0,-8);context.stroke();context.fillStyle='#efe4ca';context.beginPath();context.moveTo(-8,-88);context.lineTo(55,-62);context.lineTo(-5,-23);context.closePath();context.fill();context.fillStyle='#b54a34';context.beginPath();context.moveTo(10,-80);context.lineTo(38,-68);context.lineTo(1,-40);context.closePath();context.fill();context.restore();
}

function drawKeeper(context, player, time) {
  const bob=Math.sin(player.bob)*3;const x=player.x;const y=player.y+bob;
  ellipse(context,x,y+26,29,12,'#102f30aa');
  const glow=context.createRadialGradient(x+31,y-28,4,x+31,y-28,190);glow.addColorStop(0,'#ffc75d77');glow.addColorStop(1,'#ffc75d00');context.fillStyle=glow;context.fillRect(x-170,y-220,400,400);
  context.save();context.translate(x,y);context.rotate(player.angle||0);
  if(player.gliding){
    context.fillStyle='#df6a35';context.strokeStyle='#ffcf70';context.lineWidth=5;
    context.beginPath();context.moveTo(-18,-34);context.quadraticCurveTo(-142,-128,-190,-12);context.quadraticCurveTo(-104,-30,-20,-8);context.quadraticCurveTo(88,-38,184,-4);context.quadraticCurveTo(135,-133,18,-34);context.closePath();context.fill();context.stroke();
    context.fillStyle='#f2bd66';context.beginPath();context.moveTo(-150,-42);context.lineTo(-36,-32);context.lineTo(-110,-20);context.closePath();context.fill();context.beginPath();context.moveTo(150,-39);context.lineTo(35,-30);context.lineTo(112,-18);context.closePath();context.fill();
  }
  context.scale(.72,.72);
  context.fillStyle='#3a2b2b';context.fillRect(-13,22,10,13);context.fillRect(5,22,10,13);context.fillStyle='#201d25';context.fillRect(-16,32,16,6);context.fillRect(3,32,16,6);
  context.fillStyle='#733b3d';context.beginPath();context.moveTo(-13,-23);context.lineTo(-22,3);context.lineTo(-31,31);context.quadraticCurveTo(0,39,31,31);context.lineTo(21,2);context.lineTo(13,-23);context.closePath();context.fill();
  context.fillStyle='#b78949';context.fillRect(-24,7,48,5);context.fillStyle='#f0cf7b';context.fillRect(-3,6,7,7);
  context.fillStyle='#873f3e';context.beginPath();context.moveTo(-20,-23);context.lineTo(-12,-48);context.lineTo(0,-57);context.lineTo(14,-47);context.lineTo(21,-23);context.closePath();context.fill();
  context.fillStyle='#2a2429';context.beginPath();context.ellipse(0,-35,12,15,0,0,TAU);context.fill();context.fillStyle='#d9a36f';context.beginPath();context.ellipse(0,-33,8,10,0,0,TAU);context.fill();context.fillStyle='#30252a';context.fillRect(-7,-40,15,4);context.fillStyle='#f5d08b';context.fillRect(3,-34,2,2);
  context.fillStyle='#48a9a4';context.beginPath();context.moveTo(-12,-22);context.lineTo(12,-22);context.lineTo(17,-14);context.lineTo(-8,-13);context.closePath();context.fill();context.fillStyle='#63c4bc';context.beginPath();context.moveTo(8,-17);context.lineTo(25,-10);context.lineTo(15,-7);context.closePath();context.fill();
  context.strokeStyle='#733b3d';context.lineWidth=8;context.beginPath();context.moveTo(17,-10);context.lineTo(32,-3);context.stroke();context.fillStyle='#b8894a';context.fillRect(29,-5,12,17);context.strokeStyle='#e4cb84';context.lineWidth=2;context.strokeRect(29,-5,12,17);context.beginPath();context.arc(35,1,6,Math.PI,TAU);context.stroke();ellipse(context,35,3,4,6,'#ffe99d');
  context.restore();
}

function drawAtmosphere(context, time, random) {
  const shade=context.createLinearGradient(0,0,W,H);shade.addColorStop(0,'#e68d5233');shade.addColorStop(.46,'#ffb6533b');shade.addColorStop(1,'#26182d70');context.fillStyle=shade;context.fillRect(0,0,W,H);
  for(let i=0;i<15;i++){const x=(i*487+time*.008)%W;const y=650+(i*281)%2100;ellipse(context,x,y,155,34,'#26394a18');}
  for(let i=0;i<18;i++){const x=(i*271+time*.014)%W;const y=440+(i*179)%2300;context.fillStyle='#f8ead5aa';context.beginPath();context.ellipse(x,y,9,2,-.2,0,TAU);context.ellipse(x+13,y+1,7,2,.2,0,TAU);context.fill();}
  for(let i=0;i<55;i++){const x=(random()*W+time*.012)%W;const y=random()*H;const a=.25+.25*Math.sin(time*.002+i);ellipse(context,x,y,2,2,`rgba(255,221,116,${a})`);}
  const vignette=context.createRadialGradient(W/2,H/2,Math.min(W,H)*.18,W/2,H/2,Math.max(W,H)*.75);vignette.addColorStop(0,'#190f2600');vignette.addColorStop(1,'#190f2680');context.fillStyle=vignette;context.fillRect(0,0,W,H);
}

function drawWin(context, width, height, terrainCanvas, state, time) {
  const zoom=width/4000;const camera={x:2585,y:1600,zoom};
  context.save();context.translate(width/2-camera.x*zoom,height/2-camera.y*zoom);context.scale(zoom,zoom);
  context.drawImage(terrainCanvas,0,0);
  context.fillStyle='#17132a66';context.fillRect(0,0,W,H);
  const night=context.createLinearGradient(0,0,W,H);night.addColorStop(0,'#2b244b44');night.addColorStop(.55,'#111d3d55');night.addColorStop(1,'#29183d66');context.fillStyle=night;context.fillRect(0,0,W,H);
  for(let i=0;i<180;i++){const x=(i*173)%W;const y=(i*97)%H;ellipse(context,x,y,4,4,'#fff5d588');}
  BEACONS.forEach((beacon,index)=>drawBeacon(context,beacon,index,state,time));
  context.restore();
  // Visible amber beams rise from every beacon over the wide valley view.
  for(let i=0;i<12;i++){const beacon=BEACONS[i];const sx=width/2+(beacon.x-camera.x)*zoom;const sy=height/2+(beacon.y-150-camera.y)*zoom;context.strokeStyle='#ffcb6b55';context.lineWidth=2;context.beginPath();context.moveTo(sx,sy);context.lineTo(sx+(sx-width/2)*-.12,Math.max(0,sy-height*.24));context.stroke();}
  for(let b=0;b<5;b++){const cx=width*(.12+b*.19),cy=height*(.32+(b%2)*.12);for(let i=0;i<20;i++){const a=i*TAU/20+time*.00015;const r=28+(i%3)*9;context.strokeStyle=['#ffc96b','#ed796e','#8bdedb'][b%3]+'bb';context.lineWidth=2;context.beginPath();context.moveTo(cx+Math.cos(a)*7,cy+Math.sin(a)*7);context.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);context.stroke();}}
  const bannerY=height*.075;context.fillStyle='#11142add';context.fillRect(width*.25,bannerY,width*.5,height*.2);context.strokeStyle='#e8bd6a';context.lineWidth=2;context.strokeRect(width*.25,bannerY,width*.5,height*.2);
  context.textAlign='center';context.fillStyle='#ffcd6d';context.font='bold 54px system-ui';context.fillText('VALLEY LIT',width/2,height*.17);context.fillStyle='#fff0cd';context.font='bold 24px system-ui';context.fillText('12 / 12  ·  EMBERVALE',width/2,height*.225);
}

export function createRenderer(canvas) {
  const { context } = makeCanvas(canvas);
  const terrainCanvas = document.createElement('canvas');
  terrainCanvas.width = W;
  terrainCanvas.height = H;
  const terrainContext = terrainCanvas.getContext('2d');
  const random = seeded(0xabc123);
  let terrainReady = false;
  function drawTerrain(time) {
    if (terrainReady) return;
    drawMeadow(terrainContext, random);
    drawMesa(terrainContext); drawSnow(terrainContext); drawWater(terrainContext); drawForest(terrainContext, random); drawRoad(terrainContext);
    drawVillage(terrainContext, random); drawWindmill(terrainContext, time); drawLandmarks(terrainContext, time);
    terrainReady = true;
  }
  function drawBeacons(state, time, camera, height) { const minY=camera.y-height*.5/camera.zoom+125/camera.zoom;BEACONS.forEach((beacon, index) => drawBeacon(context, beacon, index, state, time, minY)); }
  function drawFrame(state, screen) {
    const width=canvas.clientWidth;const height=canvas.clientHeight;const time=performance.now();
    context.clearRect(0,0,width,height);
    drawTerrain(time);
    if(screen==='win'){drawWin(context,width,height,terrainCanvas,state,time);return;}
    const zoom = width / 1500;
    const camera = screen === 'title'
      ? { x: 2420, y: 1840, zoom }
      : screen === 'play' && state.player.x < 2300
        ? { x: 2420, y: 1840, zoom }
        : { x: state.player.x, y: state.player.y, zoom };
    context.save();context.translate(width/2-camera.x*zoom,height/2-camera.y*zoom);context.scale(zoom,zoom);
    context.drawImage(terrainCanvas, 0, 0);
    drawAtmosphere(context,time,random);
    drawQuestRoute(context,state);
    drawBeacons(state,time,camera,height);
    if(state.player.onCart)drawCart(context,state.player.x-65,state.player.y+10,time);
    else if(state.screen==='play' && state.player.x < 2300)drawCart(context,2110,1905,time);
    drawKeeper(context,state.player,time);
    context.restore();
    if(screen==='title'){
      context.fillStyle='#140f20aa';context.fillRect(0,0,width,height);context.textAlign='center';context.fillStyle='#ffd17a';context.font='bold 62px system-ui';context.fillText('EMBERVALE',width/2,height*.36);context.fillStyle='#fff1d1';context.font='20px system-ui';context.fillText('A valley of old lights, waiting for its keeper',width/2,height*.42);context.fillStyle='#101c28dd';context.fillRect(width/2-155,height*.55,310,55);context.fillStyle='#ffe4aa';context.font='bold 19px system-ui';context.fillText('ENTER THE VALLEY',width/2,height*.585);return;
    }
    if(state.map)drawMap(context,state,width,height);else drawHud(context,state,width,height,camera);
  }
  return { draw: drawFrame };
}
