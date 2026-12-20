const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const playerHealthBar = document.getElementById('playerHealth');
const enemyHealthBar = document.getElementById('enemyHealth');
const enemyName = document.getElementById('enemyName');
const comboEl = document.getElementById('combo');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayEyebrow = document.getElementById('overlayEyebrow');
const startButton = document.getElementById('startButton');

const keys = {};
let running = false;
let last = 0;
let shake = 0;
let combo = 0;
let comboTimer = 0;
let attackKind = 'light';
let particles = [];
let afterimages = [];

const player = { x:170,y:520,w:52,h:108,vx:0,vy:0,facing:1,health:100,maxHealth:100,energy:100,attack:0,attackCooldown:0,dodge:0,hit:0,special:0,ground:false };
const enemies = [
  {x:620,y:530,w:60,h:98,health:90,maxHealth:90,name:'森林蛛兵',vx:0,hit:0,attack:0,active:true},
  {x:920,y:530,w:56,h:92,health:70,maxHealth:70,name:'絲縛幼獸',vx:0,hit:0,attack:0,active:true},
  {x:1110,y:530,w:82,h:125,health:260,maxHealth:260,name:'森林守衛',vx:0,hit:0,attack:0,boss:true,active:true}
];

function resize() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  canvas.style.width = (1280 * scale) + 'px';
  canvas.style.height = (720 * scale) + 'px';
  canvas.style.position = 'fixed';
  canvas.style.left = ((innerWidth - 1280 * scale) / 2) + 'px';
  canvas.style.top = ((innerHeight - 720 * scale) / 2) + 'px';
}
addEventListener('resize', resize);
resize();

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

function rects(a,b) {
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
function aliveEnemies() { return enemies.filter(e => e.active); }
function nearestEnemy() {
  let nearest=null,best=Infinity;
  for(const e of aliveEnemies()){const d=Math.abs((e.x+e.w/2)-(player.x+player.w/2));if(d<best){best=d;nearest=e;}}
  return nearest;
}
function damageEnemy(enemy, amount) {
  if (!enemy.active) return;
  enemy.health -= amount;
  enemy.hit = .18;
  shake = amount > 30 ? 12 : 5;
  combo++;
  comboTimer = 1.8;
  updateComboDisplay();
  if (enemy.health <= 0) {
    enemy.health=0; enemy.active=false;
    enemyName.textContent = enemy.boss ? '森林守衛  -  擊敗' : '敵人已擊敗';
  }
  player.energy = Math.min(100, player.energy + amount*.4);
  for(let i=0;i<12;i++) particles.push({
    x:enemy.x+enemy.w/2,y:enemy.y-enemy.h*.55,
    vx:(Math.random()-.5)*420,vy:(Math.random()-.7)*300,
    life:.25+Math.random()*.25,color:i%3?'#f6b0aa':'#ef4a5d',size:2+Math.random()*5
  });
}
function updateComboDisplay() {
  comboEl.textContent = `COMBO ${combo}`;
  comboEl.style.opacity = comboTimer > 0 ? 1 : 0;
}

startButton.addEventListener('click', () => {
  running = true;
  overlay.classList.add('hidden');
  last = performance.now();
  requestAnimationFrame(loop);
});

function update(dt) {
  const left = keys.a || keys.arrowleft;
  const right = keys.d || keys.arrowright;
  player.vx += ((right?220:left?-220:0)-player.vx)*Math.min(1,dt*10);
  if (left) player.facing=-1; if(right) player.facing=1;
  if (keys.w && player.ground) { player.vy=-520; player.ground=false; }
  if (keys.j && player.attackCooldown<=0) {
    player.attack=.18; attackKind='light'; player.attackCooldown=.28;
    const target=nearestEnemy(); if(target && Math.abs(target.x-player.x)<155) damageEnemy(target,12);
  }
  if (keys.k && player.attackCooldown<=0) {
    player.attack=.28; attackKind='heavy'; player.attackCooldown=.55;
    const target=nearestEnemy(); if(target && Math.abs(target.x-player.x)<190) damageEnemy(target,24);
  }
  if (keys.l && player.dodge<=0) player.dodge=.36;
  if (keys.u && player.energy>=25 && player.special<=0) {
    player.energy-=25; player.special=.55; player.attack=.32; attackKind='silk';
    for(const enemy of aliveEnemies()) if(Math.abs(enemy.x-player.x)<260) damageEnemy(enemy,35);
  }
  if (keys.i && player.energy>=60) {
    player.energy-=60; player.special=1.1; player.attack=.8; attackKind='special'; shake=18;
    for(const enemy of aliveEnemies()) if(Math.abs(enemy.x-player.x)<380) damageEnemy(enemy,80);
  }

  player.attack=Math.max(0,player.attack-dt);player.attackCooldown=Math.max(0,player.attackCooldown-dt);
  player.dodge=Math.max(0,player.dodge-dt);player.special=Math.max(0,player.special-dt);player.hit=Math.max(0,player.hit-dt);
  if(player.dodge>0) player.vx=player.facing*520;
  player.vy += 1350*dt;
  player.x += player.vx*dt; player.y += player.vy*dt;
  if(player.y>520){player.y=520;player.vy=0;player.ground=true;}
  player.x=Math.max(20,Math.min(1180,player.x));

  for(const enemy of aliveEnemies()){
    enemy.hit=Math.max(0,enemy.hit-dt);enemy.attack=Math.max(0,enemy.attack-dt);
    const dx=player.x-enemy.x;
    if(Math.abs(dx)>105) enemy.vx+=Math.sign(dx)* (enemy.boss?95:65)*dt;
    else enemy.vx*=.82;
    enemy.vx*=.94;enemy.x+=enemy.vx*dt;
    if(Math.abs(dx)<105 && enemy.attack<=0){
      enemy.attack=enemy.boss?1.4:1.8;
      player.health=Math.max(0,player.health-(enemy.boss?18:10));
      player.hit=.22; shake=10;
    }
  }
  enemyName.textContent=nearestEnemy()?.name || '區域已清';
  const boss=aliveEnemies().find(e=>e.boss)||nearestEnemy();
  if(boss) enemyHealthBar.style.width=(boss.health/boss.maxHealth*100)+'%';
  else enemyHealthBar.style.width='0%';
  playerHealthBar.style.width=(player.health/player.maxHealth*100)+'%';

  comboTimer-=dt;
  if(comboTimer<=0){combo=0;comboEl.style.opacity=0;}
  shake*=.86;

  if(player.health<=0) showEnd(false);
  if(aliveEnemies().length===0) showEnd(true);
}

function showEnd(win){
  if(!running)return;
  running=false;
  overlay.classList.remove('hidden');
  overlayEyebrow.textContent=win?'絲線回應':'戰士倒下';
  overlayTitle.textContent=win?'守衛已被擊敗':'再戰';
  startButton.textContent=win?'繼續戰鬥':'重新開始';
  startButton.onclick=()=>location.reload();
}

function draw(){
  ctx.save();
  ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const grad=ctx.createLinearGradient(0,0,0,720);grad.addColorStop(0,'#18101a');grad.addColorStop(1,'#08070a');
  ctx.fillStyle=grad;ctx.fillRect(-30,-30,1340,780);
  drawWorld();
  drawParticles();
  ctx.restore();

  ctx.save();
  ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  drawEnemies();
  drawPlayer();
  ctx.restore();
}

function drawWorld(){
  ctx.fillStyle='rgba(179,55,72,.08)';ctx.beginPath();ctx.arc(950,250,210,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(201,68,82,.12)';ctx.lineWidth=2;
  for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(720+i*55,-20);ctx.bezierCurveTo(820+i*20,180,700+i*30,400,1000+i*20,760);ctx.stroke();}
  ctx.fillStyle='#09070a';ctx.fillRect(0,628,1280,92);
  ctx.fillStyle='#21151d';ctx.fillRect(0,610,1280,18);
  ctx.fillStyle='rgba(255,255,255,.05)';
  for(let i=0;i<14;i++){ctx.fillRect(i*100,120+(i%3)*90,3,200+i%4*35);}
}

function drawEnemies(){
  for(const enemy of enemies){
    if(!enemy.active)continue;
    ctx.save();ctx.translate(enemy.x+enemy.w/2,enemy.y);ctx.scale(enemy.vx<0?-1:1,1);
    ctx.fillStyle=enemy.hit?'#f4c1c2':enemy.boss?'#701725':'#3c2a40';
    ctx.strokeStyle=enemy.boss?'#ce6470':'#75627e';ctx.lineWidth=enemy.boss?5:3;
    ctx.beginPath();
    ctx.moveTo(-enemy.w*.25,-enemy.h*.58);
    ctx.quadraticCurveTo(-enemy.w*.42,-enemy.h*.88,-enemy.w*.12,-enemy.h*.82);
    ctx.quadraticCurveTo(0,-enemy.h*.96,enemy.w*.16,-enemy.h*.82);
    ctx.quadraticCurveTo(enemy.w*.48,-enemy.h*.72,enemy.w*.34,-enemy.h*.38);
    ctx.lineTo(enemy.w*.42,0);ctx.lineTo(-enemy.w*.42,0);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.fillStyle='#171117';ctx.fillRect(-enemy.w*.19,-enemy.h*.74,enemy.w*.38,enemy.h*.18);
    ctx.fillStyle='#e48a94';
    ctx.fillRect(enemy.w*.15,-enemy.h*.68,enemy.w*.12,enemy.h*.025);
    ctx.fillRect(-enemy.w*.27,-enemy.h*.68,enemy.w*.12,enemy.h*.025);
    ctx.strokeStyle='#c8a5ae';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-enemy.w*.3,-enemy.h*.18);ctx.lineTo(-enemy.w*.7,4);ctx.moveTo(enemy.w*.3,-enemy.h*.18);ctx.lineTo(enemy.w*.7,4);ctx.stroke();
    ctx.restore();
  }
}

function drawPlayer(){
  ctx.save();
  ctx.translate(player.x+player.w/2,player.y);ctx.scale(player.facing,1);
  if(player.dodge>0){
    ctx.globalAlpha=.38;ctx.translate(-18*player.facing,0);ctx.fillStyle='#9e4250';
    ctx.beginPath();ctx.moveTo(-32,-82);ctx.lineTo(28,-82);ctx.lineTo(48,8);ctx.lineTo(-48,8);ctx.fill();ctx.globalAlpha=1;
  }
  ctx.fillStyle=player.hit?'#f2c7c8':'#170f15';
  ctx.beginPath();ctx.moveTo(-24,-108);ctx.lineTo(24,-108);ctx.lineTo(38,0);ctx.lineTo(-38,0);ctx.fill();
  ctx.fillStyle=player.special>0?'#ef4a5d':'#a72a38';
  ctx.beginPath();ctx.moveTo(-34,-78);ctx.lineTo(34,-78);ctx.lineTo(48,25);ctx.lineTo(-48,18);ctx.fill();
  ctx.fillStyle='#d9c2b9';ctx.fillRect(-19,-115,38,38);
  ctx.fillStyle='#9f2d3b';ctx.fillRect(12,-106,31,9);
  drawWeapon();
  ctx.restore();
}

function drawWeapon(){
  const attacking=player.attack>0||player.special>0;
  ctx.save();
  ctx.translate(28,-62);
  if(attacking){
    let progress=attackKindProgress();
    let angle=-1.5+progress*2.55;
    if(attackKind==='heavy'||attackKind==='special') angle=-1.9+progress*3.4;
    ctx.rotate(angle);
  } else ctx.rotate(-.15);
  ctx.fillStyle='#24151a';
  ctx.fillRect(-4,-10,12,26);
  ctx.fillStyle='#dfbdba';
  ctx.beginPath();ctx.moveTo(4,-4);ctx.lineTo(11,-112);ctx.lineTo(16,-124);ctx.lineTo(21,-112);ctx.lineTo(16,-4);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#9f3b48';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(16,-112);ctx.quadraticCurveTo(35,-130,43,-92);ctx.stroke();
  ctx.restore();
  if(attacking)drawSlash();
}

function attackKindProgress(){
  if(attackKind==='heavy')return .65;
  if(attackKind==='special')return 1;
  if(attackKind==='silk')return .82;
  return .72;
}

function drawSlash(){
  ctx.save();ctx.translate(player.x+player.w/2,player.y-72);ctx.scale(player.facing,1);
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  let arc=player.special>0?210:attackKind==='heavy'?150:110;
  ctx.strokeStyle=attackKind==='special'?'rgba(255,70,95,.95)':attackKind==='silk'?'rgba(210,120,145,.9)':'rgba(255,225,221,.82)';
  ctx.lineWidth=attackKind==='special'?20:attackKind==='heavy'?12:7;
  ctx.beginPath();ctx.arc(36,0,arc,-1.35,.45);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(36,0,arc*.78,-1.25,.25);ctx.stroke();
  ctx.restore();
  if(attackKind==='silk'||attackKind==='special'){
    ctx.save();ctx.strokeStyle='rgba(210,70,90,.72)';ctx.lineWidth=attackKind==='special'?5:3;
    ctx.beginPath();ctx.moveTo(player.x+player.w/2,player.y-78);
    ctx.bezierCurveTo(player.x+150,player.y-210,player.x+260,player.y-50,player.x+350,player.y-95);ctx.stroke();ctx.restore();
  }
}

function drawParticles(){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.life-=.016;p.x+=p.vx*.016;p.y+=p.vy*.016;p.vy+=420*.016;
    ctx.globalAlpha=Math.max(0,p.life*3);ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
    if(p.life<=0)particles.splice(i,1);
  }
  ctx.globalAlpha=1;
}

function loop(now){
  if(!running)return;
  const dt=Math.min(.033,(now-last)/1000||0);last=now;
  update(dt);draw();requestAnimationFrame(loop);
}

draw();
