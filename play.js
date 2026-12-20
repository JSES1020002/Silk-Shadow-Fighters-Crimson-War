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
const dodgeBar = document.getElementById('dodgeBar');
const dodgeText = document.getElementById('dodgeText');
const dodgeCd = document.getElementById('dodgeCd');
const specialBar = document.getElementById('specialBar');
const specialText = document.getElementById('specialText');
const specialCd = document.getElementById('specialCd');

const keys = {};
let running = false;
let last = 0;
let shake = 0;
let combo = 0;
let comboTimer = 0;
let attackKind = 'light';
let particles = [];
let afterimages = [];
let attackPhase = 0;
let attackTime = 0;
let attackDuration = 0.28;
let lightCombo = 0;
let perfectDodgeTextTime = 0;

const player = { x:170,y:520,w:52,h:108,vx:0,vy:0,facing:1,health:100,maxHealth:100,energy:100,attack:0,attackCooldown:0,dodge:0,dodgeCooldown:0,perfectDodge:false,hit:0,special:0,ground:false };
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
    lightCombo=(lightCombo+1)%3;
    attackKind='light'+(lightCombo+1);
    attackDuration=[.22,.26,.34][lightCombo];
    attackTime=attackDuration;
    player.attack=attackDuration;
    attackPhase=0;
    player.attackCooldown=attackDuration+.08;
    const target=nearestEnemy();
    if(target && Math.abs(target.x-player.x)<210) damageEnemy(target,12+lightCombo*3);
  }
  if (keys.k && player.attackCooldown<=0) {
    player.attack=.42; attackKind='heavy'; attackDuration=.42; attackTime=.42; attackPhase=0; player.attackCooldown=.64;
    const target=nearestEnemy();     if(target && Math.abs(target.x-player.x)<260) damageEnemy(target,24);
  }
  if (keys.l && player.dodge<=0 && player.dodgeCooldown<=0) {
    player.dodge=.36;
    player.dodgeCooldown=.48;
    player.perfectDodge=false;
    afterimages.push({x:player.x,y:player.y,life:.32,kind:'dodge'});
  }
  if (keys.u && player.energy>=25 && player.special<=0) {
    player.energy-=25; player.special=.55; player.attack=.32; attackKind='silk'; attackDuration=.32; attackTime=.32; attackPhase=0;
    afterimages.push({x:player.x,y:player.y,life:.38,kind:'silk'});
    for(const enemy of aliveEnemies()) if(Math.abs(enemy.x-player.x)<380) damageEnemy(enemy,35);
  }
  if (keys.i && player.energy>=60) {
    player.energy-=60; player.special=1.1; player.attack=.8; attackKind='special'; attackDuration=.8; attackTime=.8; attackPhase=0; shake=18;
    afterimages.push({x:player.x,y:player.y,life:.55,kind:'special'});
    for(const enemy of aliveEnemies()) if(Math.abs(enemy.x-player.x)<380) damageEnemy(enemy,80);
  }

  player.attack=Math.max(0,player.attack-dt);player.attackCooldown=Math.max(0,player.attackCooldown-dt);
  attackTime=Math.max(0,attackTime-dt);
  if(attackDuration>0) attackPhase=1-Math.max(0,attackTime/attackDuration);
  if(player.special>0 && Math.random()<.18){
    afterimages.push({x:player.x-(player.facing*(12+Math.random()*20)),y:player.y,life:.26,kind:attackKind});
  }
  player.dodge=Math.max(0,player.dodge-dt);player.dodgeCooldown=Math.max(0,player.dodgeCooldown-dt);player.special=Math.max(0,player.special-dt);player.hit=Math.max(0,player.hit-dt);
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
      if(player.dodge>0){
        if(player.dodge>.24 && !player.perfectDodge){
          player.perfectDodge=true;
          player.energy=Math.min(100,player.energy+10);
          combo++;
          comboTimer=1.8;
          perfectDodgeTextTime=.7;
          updateComboDisplay();
          particles.push({x:player.x+26,y:player.y-60,vx:0,vy:-60,life:.55,color:'#ffd6dc',size:5});
        }
        player.hit=0;
      }else{
        player.health=Math.max(0,player.health-(enemy.boss?18:10));
        player.hit=.22; shake=10;
      }
    }
  }
  enemyName.textContent=nearestEnemy()?.name || '區域已清';
  const boss=aliveEnemies().find(e=>e.boss)||nearestEnemy();
  if(boss) enemyHealthBar.style.width=(boss.health/boss.maxHealth*100)+'%';
  else enemyHealthBar.style.width='0%';
  playerHealthBar.style.width=(player.health/player.maxHealth*100)+'%';
  player.energy=Math.min(100,player.energy+dt*1.8);
  const dodgeMax=.48;
  const dodgeRatio=player.dodgeCooldown<=0?1:1-Math.min(1,player.dodgeCooldown/dodgeMax);
  if(dodgeBar) dodgeBar.style.width=(dodgeRatio*100)+'%';
  if(dodgeText){
    if(player.dodge>0) dodgeText.textContent='無敵閃避中';
    else if(player.dodgeCooldown>0) dodgeText.textContent=`冷卻 ${(player.dodgeCooldown).toFixed(2)} 秒`;
    else dodgeText.textContent='閃避就緒';
  }
  if(dodgeCd){
    dodgeCd.classList.toggle('ready',player.dodge<=0&&player.dodgeCooldown<=0);
    dodgeCd.classList.toggle('charging',player.dodgeCooldown>0);
  }
  if(specialBar) specialBar.style.width=(player.energy)+'%';
  if(specialText){
    if(player.energy>=60) specialText.textContent=`必殺就緒 ${Math.floor(player.energy)} / 100`;
    else specialText.textContent=`能量不足 ${Math.floor(player.energy)} / 60`;
  }
  if(specialCd) specialCd.classList.toggle('ready',player.energy>=60);

  comboTimer-=dt;
  if(comboTimer<=0){combo=0;comboEl.style.opacity=0;}
  perfectDodgeTextTime=Math.max(0,perfectDodgeTextTime-dt);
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
  drawAfterimages();
  drawEnemies();
  drawPlayer();
  if(perfectDodgeTextTime>0){
    ctx.save();
    ctx.globalAlpha=Math.min(1,perfectDodgeTextTime*2);
    ctx.fillStyle='#f7d6dc';
    ctx.strokeStyle='#a93243';
    ctx.lineWidth=5;
    ctx.font='700 30px Cinzel, Georgia, serif';
    ctx.textAlign='center';
    ctx.strokeText('PERFECT DODGE',player.x+26,player.y-150);
    ctx.fillText('PERFECT DODGE',player.x+26,player.y-150);
    ctx.restore();
  }
  ctx.restore();
}

function drawSilhouetteForest(time){
  ctx.save();
  ctx.fillStyle='rgba(8,7,10,.72)';
  for(let i=-1;i<16;i++){
    const x=i*105-Math.sin(time*.04)*12;
    const height=170+(i*47%90);
    ctx.beginPath();
    ctx.moveTo(x-8,610);ctx.quadraticCurveTo(x-18,610-height*.4,x-6,610-height);
    ctx.quadraticCurveTo(x+10,610-height*.7,x+22,610);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(89,45,57,.16)';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(x+4,610-height*.72);
    ctx.quadraticCurveTo(x-35,610-height*.48,x-62,610-height*.30);
    ctx.moveTo(x+5,610-height*.58);ctx.quadraticCurveTo(x+48,610-height*.45,x+70,610-height*.62);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWorld(){
  const time=performance.now()/1000;
  const moonX=915+Math.sin(time*.08)*18;
  const parallax=Math.sin(time*.025)*18;
  const glow=ctx.createRadialGradient(moonX,232,40,moonX,232,280);
  glow.addColorStop(0,'rgba(204,72,86,.19)');
  glow.addColorStop(.55,'rgba(110,36,54,.09)');
  glow.addColorStop(1,'rgba(22,12,18,0)');
  ctx.fillStyle=glow;ctx.fillRect(moonX-300,0,600,520);
  ctx.strokeStyle='rgba(211,91,105,.28)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(moonX,232,150,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='rgba(223,177,171,.08)';
  ctx.beginPath();ctx.arc(moonX,232,118,0,Math.PI*2);ctx.stroke();

  ctx.fillStyle='rgba(222,185,178,.14)';
  for(let i=0;i<30;i++){
    const x=(i*137+31)%1280;
    const y=35+(i*83)%430;
    const pulse=.35+Math.sin(time*1.2+i)*.25;
    ctx.globalAlpha=Math.max(.05,pulse);
    ctx.fillRect(x+parallax*.15,y,1.4,1.4);
  }
  ctx.globalAlpha=1;

  drawSilhouetteForest(time);

  ctx.fillStyle='#100c12';
  ctx.beginPath();ctx.moveTo(0,440);ctx.quadraticCurveTo(160,370,320,430);ctx.quadraticCurveTo(520,330,700,420);ctx.quadraticCurveTo(930,330,1280,430);ctx.lineTo(1280,610);ctx.lineTo(0,610);ctx.fill();
  ctx.fillStyle='#0b090d';
  ctx.beginPath();ctx.moveTo(0,500);ctx.quadraticCurveTo(220,430,420,500);ctx.quadraticCurveTo(700,410,980,500);ctx.quadraticCurveTo(1120,450,1280,500);ctx.lineTo(1280,610);ctx.lineTo(0,610);ctx.fill();

  ctx.strokeStyle='rgba(147,73,89,.15)';ctx.lineWidth=1;
  for(let i=0;i<9;i++){
    const bx=70+i*155+Math.sin(time*.12+i)*8;
    ctx.beginPath();ctx.moveTo(bx,610);ctx.quadraticCurveTo(bx-38,480,bx+Math.sin(i)*25,330);ctx.stroke();
    ctx.fillStyle='rgba(27,18,24,.95)';
    ctx.beginPath();ctx.ellipse(bx-18,390+(i%3)*28,15,42,.45,0,Math.PI*2);ctx.fill();
  }

  ctx.strokeStyle='rgba(201,68,82,.14)';ctx.lineWidth=2;
  for(let i=0;i<12;i++){
    ctx.beginPath();
    const x=260+i*75;
    ctx.moveTo(x,-30);
    ctx.bezierCurveTo(x+90,160,x-80,380,x+80,650);
    ctx.stroke();
  }
  ctx.fillStyle='#09070a';ctx.fillRect(0,628,1280,92);
  ctx.fillStyle='#21151d';ctx.fillRect(0,610,1280,18);
  ctx.fillStyle='rgba(219,187,190,.055)';
  for(let i=0;i<18;i++){
    const x=i*76+(time*4%(i%5+2));
    ctx.beginPath();ctx.arc(x,560+(i*37)%58,1.4,0,Math.PI*2);ctx.fill();
  }
}

function drawEnemies(){
  for(const enemy of enemies){
    if(!enemy.active)continue;
    ctx.save();ctx.translate(enemy.x+enemy.w/2,enemy.y);ctx.scale(enemy.vx<0?-1:1,1);
    const breathe=1+Math.sin(performance.now()/520+enemy.x)*.018;
    ctx.scale(breathe,breathe);
    if(enemy.attack>0){
      ctx.strokeStyle='rgba(246,134,145,.72)';ctx.lineWidth=enemy.boss?9:5;
      ctx.beginPath();ctx.arc(0,-enemy.h*.48,enemy.boss?80:48,-1.6,-.1);ctx.stroke();
    }
    if(enemy.boss){
      ctx.save();ctx.translate(0,-enemy.h*.45);ctx.rotate(Math.sin(performance.now()/700)*.03);
      ctx.strokeStyle='rgba(205,91,105,.18)';ctx.lineWidth=4;
      for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*18,-enemy.h*.35);ctx.quadraticCurveTo(i*46,-enemy.h*.95,i*58,-enemy.h*.72);ctx.stroke();}
      ctx.restore();
    }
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
    ctx.strokeStyle='rgba(197,157,166,.5)';ctx.lineWidth=1;
    for(let leg=-1;leg<=1;leg+=2){
      ctx.beginPath();
      ctx.moveTo(leg*enemy.w*.18,-enemy.h*.24);
      ctx.quadraticCurveTo(leg*enemy.w*.48,-enemy.h*.18,leg*enemy.w*.68,enemy.h*.02);
      ctx.stroke();
    }
    if(enemy.boss){
      ctx.strokeStyle='rgba(210,86,100,.8)';ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(-enemy.w*.28,-enemy.h*.78);ctx.quadraticCurveTo(-enemy.w*.9,-enemy.h*1.12,-enemy.w*.72,-enemy.h*.46);ctx.stroke();
      ctx.beginPath();ctx.moveTo(enemy.w*.28,-enemy.h*.78);ctx.quadraticCurveTo(enemy.w*.9,-enemy.h*1.12,enemy.w*.72,-enemy.h*.46);ctx.stroke();
      ctx.fillStyle='rgba(239,74,93,.75)';
      ctx.beginPath();ctx.arc(-enemy.w*.22,-enemy.h*.68,4,0,Math.PI*2);ctx.arc(enemy.w*.22,-enemy.h*.68,4,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
}

function easeInOut(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
function easeOut(t){return 1-Math.pow(1-t,3);}

function drawAfterimages(){
  for(let i=afterimages.length-1;i>=0;i--){
    const img=afterimages[i];
    img.life-=.016;
    ctx.save();ctx.globalAlpha=Math.max(0,img.life*1.5);
    ctx.translate(img.x+26,img.y);ctx.scale(player.facing,1);
    ctx.fillStyle=img.kind==='special'?'#c83249':img.kind==='silk'?'#8a3548':'#6a3945';
    ctx.beginPath();ctx.moveTo(-28,-78);ctx.lineTo(32,-78);ctx.lineTo(48,10);ctx.lineTo(-48,12);ctx.fill();
    ctx.restore();
    if(img.life<=0)afterimages.splice(i,1);
  }
  ctx.globalAlpha=1;
}

function drawPlayer(){
  drawAfterimages();
  ctx.save();
  const idleBob=player.ground&&player.attack<=0&&player.special<=0&&player.dodge<=0?Math.sin(performance.now()/520)*2:0;
  ctx.translate(player.x+player.w/2,player.y+idleBob);ctx.scale(player.facing,1);
  let pose={torso:0,bodyLean:0,head:0,frontArm:-.2,backArm:.45,frontLeg:-.05,backLeg:.08,cloak:0};

  if(player.dodge>0){
    const p=1-player.dodge/.36;
    pose.bodyLean=-.28-Math.sin(p*Math.PI)*.12;
    pose.frontLeg=-.55*p;pose.backLeg=.55*p;pose.cloak=.45;
  } else if(player.attack>0||player.special>0){
    pose=getAttackPose();
  } else if(player.hit>0){
    pose.bodyLean=.22;pose.frontArm=.8;pose.backArm=-.7;pose.head=-.12;
  } else if(!player.ground){
    pose.bodyLean=.12;pose.frontArm=-1.0;pose.backArm=.8;pose.frontLeg=-.35;pose.backLeg=.45;
  } else {
    const idle=Math.sin(performance.now()/700)*.025;
    pose.head=idle;pose.cloak=Math.sin(performance.now()/900)*.04;
  }

  ctx.rotate(pose.bodyLean);
  drawLimbs(pose);
  drawCloak(pose);
  drawTorso(pose);
  drawHead(pose);
  drawArms(pose);
  drawWeapon(pose);
  ctx.restore();
}

function getAttackPose(){
  let p=attackPhase;
  let anticipation=easeInOut(Math.min(1,p/.55));
  let pose={torso:0,bodyLean:0,head:0,frontArm:-.2,backArm:.45,frontLeg:-.05,backLeg:.08,cloak:0};
  if(attackKind.startsWith('light')){
    const step=Number(attackKind.slice(-1));
    let swing=easeOut(Math.min(1,p*1.25));
    pose.bodyLean=(step===3?.18:-.08)+swing*.12;
    pose.torso=swing;
    pose.frontArm=-1.15+swing*2.1;
    pose.backArm=-.45+swing*.65;
    pose.frontLeg=-.18+swing*.28;
    pose.backLeg=.32-swing*.35;
    pose.head=-.06+swing*.12;
  } else if(attackKind==='heavy'){
    if(p<.35){pose.bodyLean=-.22-Math.sin(p/.35*Math.PI)*.12;pose.frontArm=.4;pose.backArm=-1.05;pose.head=.18;}
    else {let swing=easeOut((p-.35)/.65);pose.bodyLean=.24*swing;pose.frontArm=-1.65*swing;pose.backArm=.9*swing;pose.frontLeg=.35*swing;}
  } else if(attackKind==='silk'){
    let rush=easeInOut(Math.min(1,p));
    pose.bodyLean=.4*rush;pose.frontArm=-1.9*rush;pose.backArm=-.7*rush;pose.frontLeg=.5*rush;pose.backLeg=-.35*rush;pose.cloak=.7*rush;
  } else if(attackKind==='special'){
    if(p<.35){pose.bodyLean=-.18;pose.frontArm=.4;pose.backArm=-.9;pose.cloak=.2;}
    else {let rush=easeOut((p-.35)/.65);pose.bodyLean=.48*rush;pose.frontArm=-2.2*rush;pose.backArm=-1.2*rush;pose.frontLeg=.7*rush;pose.backLeg=-.55*rush;pose.cloak=1*rush;}
  }
  return pose;
}

function drawLimbs(pose){
  ctx.save();
  ctx.strokeStyle='#1a1217';ctx.lineWidth=22;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-15,-5);ctx.quadraticCurveTo(-35+pose.backLeg*45,48,-38+pose.backLeg*65,112);ctx.stroke();
  ctx.beginPath();ctx.moveTo(16,-5);ctx.quadraticCurveTo(32+pose.frontLeg*45,48,34+pose.frontLeg*65,112);ctx.stroke();
  ctx.strokeStyle='#0d090b';ctx.lineWidth=12;
  ctx.beginPath();ctx.moveTo(-38+pose.backLeg*65,112);ctx.lineTo(-58+pose.backLeg*65,118);ctx.stroke();
  ctx.beginPath();ctx.moveTo(34+pose.frontLeg*65,112);ctx.lineTo(54+pose.frontLeg*65,118);ctx.stroke();
  ctx.restore();
}

function drawCloak(pose){
  ctx.save();ctx.translate(0,-5);
  ctx.fillStyle='rgba(108,24,38,.92)';
  ctx.beginPath();
  ctx.moveTo(-45,-72);ctx.quadraticCurveTo(-70+pose.cloak*20,20,-58+pose.cloak*60,82);
  ctx.quadraticCurveTo(-10,96,42+pose.cloak*40,76);
  ctx.quadraticCurveTo(65+pose.cloak*20,-10,43,-72);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ca5463';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-18,-70);ctx.quadraticCurveTo(-28+pose.cloak*25,10,-20,76);ctx.stroke();
  ctx.restore();
}

function drawTorso(pose){
  ctx.save();
  ctx.fillStyle=player.hit?'#edbcbc':'#25141a';
  ctx.beginPath();ctx.moveTo(-38,-74);ctx.quadraticCurveTo(-48,-38,-36,0);ctx.lineTo(36,0);ctx.quadraticCurveTo(48,-38,38,-74);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#a6404d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-28,-64);ctx.lineTo(26,-10);ctx.stroke();
  ctx.restore();
}

function drawArms(pose){
  ctx.save();
  ctx.lineCap='round';
  ctx.strokeStyle='#2a1920';ctx.lineWidth=16;
  ctx.beginPath();ctx.moveTo(-28,-52);
  ctx.quadraticCurveTo(-42+pose.backArm*28,-25,-28+pose.backArm*58,14);ctx.stroke();
  ctx.strokeStyle='#4a2630';ctx.lineWidth=12;
  ctx.beginPath();ctx.moveTo(28,-52);
  ctx.quadraticCurveTo(42+pose.frontArm*18,-18,34+pose.frontArm*55,28);ctx.stroke();
  ctx.restore();
}

function drawHead(pose){
  ctx.save();ctx.translate(0,-92);ctx.rotate(pose.head);
  ctx.fillStyle='#181116';ctx.strokeStyle='#b9a39e';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-30,-8);ctx.quadraticCurveTo(-34,-54,0,-62);ctx.quadraticCurveTo(34,-54,30,-8);ctx.quadraticCurveTo(18,14,0,18);ctx.quadraticCurveTo(-18,14,-30,-8);ctx.fill();ctx.stroke();
  ctx.fillStyle='#b8a59f';
  ctx.beginPath();ctx.moveTo(-8,-40);ctx.lineTo(-35,-58);ctx.lineTo(-25,-26);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(8,-40);ctx.lineTo(35,-58);ctx.lineTo(25,-26);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d65a66';ctx.fillRect(12,-30,21,7);
  ctx.restore();
}

function drawWeapon(pose){
  ctx.save();ctx.translate(25,-58);ctx.rotate(pose.frontArm);
  ctx.strokeStyle='#211216';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-14,-38);ctx.stroke();
  ctx.rotate(-.35);
  ctx.fillStyle='#e6d0c9';
  const bladeLength=attackKind==='special'?158:attackKind==='heavy'?142:attackKind==='silk'?150:attackKind==='light3'?134:122;
  ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(-2,-bladeLength*.86);ctx.lineTo(5,-bladeLength);ctx.lineTo(11,-bladeLength*.86);ctx.lineTo(7,-8);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#a63a49';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(7,-bladeLength*.86);ctx.quadraticCurveTo(27,-bladeLength*1.04,38,-bladeLength*.78);ctx.stroke();
  ctx.restore();
  if(player.attack>0||player.special>0)drawAnimatedSlash(pose);
}

function drawAnimatedSlash(pose){
  ctx.save();ctx.translate(player.x+player.w/2,player.y-80);ctx.scale(player.facing,1);
  ctx.globalCompositeOperation='lighter';
  const p=attackPhase;
  ctx.lineCap='round';
  let start=-1.45,end=-1.45+2.2*p,radius=100;
  if(attackKind==='heavy'){start=-1.75;end=-1.75+2.95*p;radius=145;}
  if(attackKind==='silk'||attackKind.startsWith('light')){start=-1.35;end=-1.35+(attackKind.startsWith('light')?(1.4*p):2.1*p);radius=attackKind.startsWith('light')?(105+Number(attackKind.slice(-1))*18):170;}
  if(attackKind==='special'){start=-1.9;end=-1.9+3.1*p;radius=230;}
  ctx.save();
  ctx.globalAlpha=.25;
  ctx.strokeStyle=attackKind==='special'?'#ff3157':'#d9a3ab';
  ctx.lineWidth=attackKind==='special'?44:24;
  ctx.beginPath();ctx.arc(18,0,radius+18,start,end);ctx.stroke();
  ctx.restore();
  ctx.strokeStyle=attackKind==='special'?'rgba(255,68,92,.92)':attackKind==='silk'?'rgba(220,105,130,.9)':attackKind==='heavy'?'rgba(245,176,168,.9)':'rgba(255,235,224,.92)';
  ctx.lineWidth=attackKind==='special'?22:attackKind==='heavy'?14:attackKind==='light3'?11:7;
  ctx.beginPath();ctx.arc(18,0,radius,start,end);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.86)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(18,0,radius*.82,start+.05,end-.05);ctx.stroke();
  ctx.restore();

  if(attackKind==='silk'||attackKind==='special'){
    ctx.save();ctx.strokeStyle=attackKind==='special'?'rgba(230,57,82,.75)':'rgba(210,95,120,.65)';
    ctx.lineWidth=attackKind==='special'?6:3;ctx.beginPath();
    ctx.moveTo(player.x+player.w/2,player.y-82);
    ctx.bezierCurveTo(player.x+100,player.y-230,player.x+260,player.y-10,player.x+(player.facing>0?430:-430),player.y-100);
    ctx.stroke();ctx.restore();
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
