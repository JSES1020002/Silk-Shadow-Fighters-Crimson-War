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
const stageOptions = [...document.querySelectorAll('.stage-option')];
const dodgeBar = document.getElementById('dodgeBar');
const dodgeText = document.getElementById('dodgeText');
const dodgeCd = document.getElementById('dodgeCd');
const specialBar = document.getElementById('specialBar');
const specialText = document.getElementById('specialText');
const specialCd = document.getElementById('specialCd');
const stageNameEl = document.getElementById('stageName');
const stageObjectiveEl = document.getElementById('stageObjective');
const stageProgressEl = document.getElementById('stageProgress');
const gameMessageEl = document.getElementById('gameMessage');

const VIEW_WIDTH = 1280;
const WORLD_WIDTH = 1920;
const WORLD_SCALE = WORLD_WIDTH / VIEW_WIDTH;
const PLAYER_RENDER_SCALE = .62;
const rangedEnemySkills = new Set(['webShot','silkSpit','spearWave','sealDart','bladeFan']);
const keys = {};
let running = false;
let last = 0;
let shake = 0;
let combo = 0;
let comboTimer = 0;
let attackKind = 'light';
let particles = [];
let afterimages = [];
let damageNumbers = [];
let attackPhase = 0;
let attackTime = 0;
let attackDuration = 0.28;
let lightCombo = 0;
let perfectDodgeTextTime = 0;
let stageIndex = 0;
let selectedStageIndex = 0;
let hasPlayed = false;
let cameraX = 0;
let stageNodes = [];
let stagePuzzleStep = 0;
let stagePuzzleComplete = false;
let stageMessageTime = 0;
let interactionCooldown = 0;
let hazardCooldown = 0;
let checkpointX = 100;
let interactPressed = false;
let jumpPressed = false;
let dropPressed = false;
let enemyProjectiles = [];
let reinforcementTimer = 0;
let reinforcementWave = 0;

const player = { x:170,y:520,w:40,h:82,vx:0,vy:0,facing:1,health:100,maxHealth:100,energy:100,attack:0,attackCooldown:0,dodge:0,dodgeCooldown:0,perfectDodge:false,hit:0,special:0,ground:false,slowed:0 };
const FLOOR_Y = 628;
const stages = [
  {
    name:'01｜寂靜森林', biome:'forest', objective:'跳上根脈高台，啟動兩枚符文',reinforcementInterval:40,
    platforms:[{x:190,y:520,w:180},{x:465,y:492,w:185},{x:785,y:515,w:180}],
    hazards:[{x:395,w:82},{x:680,w:78}],
    nodes:[{x:280,label:'根脈符文 A',platform:0},{x:875,label:'根脈符文 B',platform:2}],
    enemies:[
      {x:620,w:60,h:98,health:90,name:'森林蛛兵',form:'rootSpider',skill:'webShot'},
      {x:915,w:56,h:92,health:70,name:'絲縛幼獸',form:'silkLarva',skill:'silkSpit'},
      {x:1110,w:82,h:125,health:260,name:'森林守衛',form:'rootWarden',skill:'rootSlam',boss:true}
    ]
  },
  {
    name:'02｜幽暗洞窟', biome:'cavern', objective:'依照回聲提示啟動三枚晶石',reinforcementInterval:36,reinforcementCap:4,
    sequence:[0,2,1], sequenceHint:'石鐘 → 回聲柱 → 月鏡',
    platforms:[{x:170,y:515,w:175},{x:430,y:482,w:175},{x:690,y:510,w:175},{x:950,y:478,w:170}],
    hazards:[{x:360,w:80},{x:620,w:76},{x:900,w:76}],
    nodes:[{x:255,label:'石鐘',platform:0},{x:775,label:'月鏡',platform:2},{x:520,label:'回聲柱',platform:1}],
    enemies:[
      {x:560,w:62,h:100,health:115,name:'洞窟掘行獸',form:'caveDigger',skill:'burrowDash'},
      {x:850,w:60,h:98,health:92,name:'回聲幼靈',form:'echoWraith',skill:'echoPulse'},
      {x:1290,w:58,h:94,health:82,name:'晶穴蛛兵',form:'rootSpider',skill:'webShot'},
      {x:1110,w:88,h:132,health:320,name:'深淵回聲',form:'echoWraith',skill:'echoPulse',boss:true}
    ]
  },
  {
    name:'03｜失落王城', biome:'city', objective:'穿越尖刺庭院，依序解除王城封印',reinforcementInterval:32,reinforcementCap:5,
    sequence:[2,0,1], sequenceHint:'東側印記 → 西側印記 → 中央印記',
    platforms:[{x:175,y:515,w:180},{x:455,y:480,w:180},{x:760,y:505,w:180},{x:1010,y:475,w:150}],
    hazards:[{x:370,w:92},{x:665,w:82},{x:955,w:80}],
    nodes:[{x:270,label:'西側印記',platform:0},{x:550,label:'中央印記',platform:1},{x:850,label:'東側印記',platform:2}],
    enemies:[
      {x:600,w:62,h:102,health:125,name:'王城禁衛',form:'silkKnight',skill:'spearWave'},
      {x:900,w:60,h:98,health:100,name:'緋紅侍從',form:'maskedPage',skill:'sealDart'},
      {x:320,w:58,h:96,health:98,name:'王城影衛',form:'silkKnight',skill:'spearWave'},
      {x:1110,w:88,h:138,health:360,name:'王城絲傀',form:'royalPuppet',skill:'bladeFan',boss:true}
    ]
  },
  {
    name:'04｜緋紅深淵', biome:'abyss', objective:'連結祭壇順序，直面緋紅之王',reinforcementInterval:29,reinforcementCap:4,
    sequence:[1,0,2], sequenceHint:'裂隙祭壇 → 月蝕祭壇 → 王座祭壇',
    platforms:[{x:165,y:510,w:180},{x:440,y:478,w:175},{x:720,y:510,w:180},{x:980,y:475,w:175}],
    hazards:[{x:350,w:84},{x:625,w:82},{x:910,w:82}],
    nodes:[{x:250,label:'月蝕祭壇',platform:0},{x:805,label:'裂隙祭壇',platform:2},{x:1065,label:'王座祭壇',platform:3}],
    enemies:[
      {x:640,w:68,h:108,health:150,name:'深淵裂爪',form:'riftClaw',skill:'riftLeap'},
      {x:370,w:62,h:102,health:116,name:'深淵影衛',form:'silkKnight',skill:'spearWave'},
      {x:900,w:60,h:98,health:108,name:'裂隙幼靈',form:'echoWraith',skill:'echoPulse'},
      {x:1320,w:58,h:96,health:112,name:'血誓侍從',form:'maskedPage',skill:'sealDart'},
      {x:1110,w:96,h:145,health:480,name:'緋紅之王',form:'crimsonKing',skill:'bloodPulse',boss:true}
    ]
  }
];
for(const stage of stages){
  stage.platforms=stage.platforms.map(platform=>({...platform,x:platform.x*WORLD_SCALE,w:platform.w*WORLD_SCALE}));
  stage.hazards=stage.hazards.map(hazard=>({...hazard,x:hazard.x*WORLD_SCALE,w:hazard.w*WORLD_SCALE}));
  stage.nodes=stage.nodes.map(node=>({...node,x:node.x*WORLD_SCALE}));
  stage.enemies=stage.enemies.map(enemy=>({...enemy,x:enemy.x*WORLD_SCALE}));
}
let enemies = [];

function setStageMessage(text,duration=2.2){
  gameMessageEl.textContent=text;
  gameMessageEl.style.opacity=text?1:0;
  stageMessageTime=duration;
}

function loadStage(index){
  stageIndex=index;
  cameraX=0;
  damageNumbers=[];
  const stage=stages[stageIndex];
  stageNodes=stage.nodes.map(node=>({...node,activated:false}));
  stagePuzzleStep=0;
  stagePuzzleComplete=false;
  reinforcementTimer=stage.reinforcementInterval;
  reinforcementWave=0;
  enemies=stage.enemies.map((enemy,index)=>({
    ...enemy,y:FLOOR_Y,w:enemy.w,h:enemy.h,maxHealth:enemy.health,platformY:FLOOR_Y,
    vx:0,hit:0,attack:0,active:!enemy.boss,
    vy:0,ground:true,jumpCooldown:0,jumpTargetX:null,
    slot:index,tacticDirection:index%2===0?-1:1,
    tacticTimer:.8+index*.17,damageScale:1,
    skillCooldown:enemy.boss?1.8:1.1,skillWindup:0,skillTime:0,skillHit:false,skillDirection:1
  }));
  enemyProjectiles=[];
  player.x=100;player.y=FLOOR_Y-player.h;player.vx=0;player.vy=0;player.ground=true;
  player.attack=0;player.attackCooldown=0;player.dodge=0;player.dodgeCooldown=0;player.special=0;player.hit=0;player.slowed=0;
  player.health=Math.min(player.maxHealth,player.health+24);
  player.energy=Math.min(100,player.energy+25);
  checkpointX=player.x;
  interactionCooldown=.45;
  stageNameEl.textContent=stage.name;
  enemyName.textContent=enemies.find(enemy=>enemy.boss)?.name||'區域守衛';
  setStageMessage(stageIndex===0?'跳躍到高台，靠近符文按 E 啟動':'新區域：觀察機關順序，按 E 互動',3);
  updateStageHud();
}

function updateStageHud(){
  const stage=stages[stageIndex];
  const boss=enemies.find(enemy=>enemy.boss);
  const livingMinions=aliveEnemies().filter(enemy=>!enemy.boss).length;
  const reinforcementStatus=boss?.health>0
    ?`怪物 ${livingMinions}　增援 ${reinforcementWave} 波・${Math.ceil(reinforcementTimer)} 秒`
    :'增援已停止';
  if(boss?.health<=0){
    stageObjectiveEl.textContent=stageIndex===stages.length-1?'緋紅之王已倒下，前往出口完成試煉':'守關者已擊敗，前往右側出口';
    stageProgressEl.textContent='出口已解鎖　E 開啟';
  }else if(stagePuzzleComplete){
    stageObjectiveEl.textContent=`擊敗 ${boss?.name||'守關者'}，開啟右側出口`;
    stageProgressEl.textContent=`機關完成　守關者現身　${reinforcementStatus}`;
  }else{
    stageObjectiveEl.textContent=stage.objective;
    if(stage.sequence){
      stageProgressEl.textContent=`順序：${stage.sequenceHint}　(${stagePuzzleStep}/${stage.sequence.length})　${reinforcementStatus}`;
    }else{
      const active=stageNodes.filter(node=>node.activated).length;
      stageProgressEl.textContent=`符文 ${active}/${stageNodes.length}　${reinforcementStatus}`;
    }
  }
}

function resize() {
  const scale = Math.min(innerWidth / VIEW_WIDTH, innerHeight / 720);
  canvas.style.width = (VIEW_WIDTH * scale) + 'px';
  canvas.style.height = (720 * scale) + 'px';
  canvas.style.position = 'fixed';
  canvas.style.left = ((innerWidth - VIEW_WIDTH * scale) / 2) + 'px';
  canvas.style.top = ((innerHeight - 720 * scale) / 2) + 'px';
}
addEventListener('resize', resize);
resize();

window.addEventListener('keydown', e => {
  const key=e.key.toLowerCase();
  if(key==='e'&&!keys.e)interactPressed=true;
  if((key==='w'||key==='arrowup'||key===' ')&&!keys[key])jumpPressed=true;
  if(key==='s'&&!keys.s)dropPressed=true;
  keys[key] = true;
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

function rects(a,b) {
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
function enemyRouteTargetX(enemy,targetX,targetPlatform,stage){
  if(!enemy.ground)return enemy.jumpTargetX??targetX;
  const currentPlatform=stage.platforms.find(platform=>
    Math.abs(platform.y-enemy.platformY)<2&&enemy.x+enemy.w>platform.x&&enemy.x<platform.x+platform.w
  );
  const targetSurfaceY=targetPlatform?.y??FLOOR_Y;
  if(targetSurfaceY>enemy.platformY+24&&currentPlatform){
    enemy.ground=false;
    enemy.vy=110;
    enemy.dropPlatformY=enemy.platformY;
    enemy.jumpTargetX=targetX;
    return targetX;
  }
  if(!targetPlatform||targetSurfaceY>=enemy.platformY-24)return targetX;

  const enemyCenter=enemy.x+enemy.w/2;
  const candidates=stage.platforms.filter(platform=>{
    const rise=enemy.platformY-platform.y;
    const towardTarget=targetX>=enemyCenter?platform.x+platform.w/2>=enemyCenter-20:platform.x+platform.w/2<=enemyCenter+20;
    const gap=currentPlatform
      ?Math.max(0,Math.abs((currentPlatform.x+currentPlatform.w/2)-(platform.x+platform.w/2))-(currentPlatform.w+platform.w)/2)
      :0;
    return rise>24&&rise<=155&&towardTarget&&gap<=225;
  }).sort((a,b)=>
    Math.abs(a.x+a.w/2-targetX)+Math.abs(a.y-targetSurfaceY)*.65-
    (Math.abs(b.x+b.w/2-targetX)+Math.abs(b.y-targetSurfaceY)*.65)
  );
  const nextPlatform=candidates[0];
  if(!nextPlatform){
    if(currentPlatform)return targetX>=enemyCenter?currentPlatform.x+currentPlatform.w-enemy.w/2:currentPlatform.x+enemy.w/2;
    return targetX;
  }

  const platformCenter=nextPlatform.x+nextPlatform.w/2;
  const gapToPlatform=Math.max(0,Math.abs(enemyCenter-platformCenter)-(nextPlatform.w+enemy.w)/2);
  if(gapToPlatform<=215&&enemy.jumpCooldown<=0){
    enemy.vy=-640;
    enemy.ground=false;
    enemy.jumpCooldown=1.05;
    enemy.jumpTargetX=Math.max(nextPlatform.x+enemy.w/2,Math.min(nextPlatform.x+nextPlatform.w-enemy.w/2,platformCenter));
    return enemy.jumpTargetX;
  }
  return platformCenter;
}
function updateEnemyTraversal(enemy,dt){
  if(enemy.skill==='riftLeap'&&enemy.skillTime>0)return;
  const stage=stages[stageIndex];
  if(enemy.ground&&enemy.platformY<FLOOR_Y&&!stage.platforms.some(platform=>
    Math.abs(platform.y-enemy.platformY)<2&&enemy.x+enemy.w>platform.x&&enemy.x<platform.x+platform.w
  )){
    enemy.ground=false;
  }
  if(enemy.ground)return;

  const previousBottom=enemy.y;
  enemy.vy+=1300*dt;
  enemy.y+=enemy.vy*dt;
  if(enemy.vy<0)return;

  let landingY=previousBottom<=FLOOR_Y&&enemy.y>=FLOOR_Y?FLOOR_Y:null;
  for(const platform of stage.platforms){
    if(Math.abs(platform.y-(enemy.dropPlatformY??-1))<2&&previousBottom<=platform.y)continue;
    if(previousBottom<=platform.y&&enemy.y>=platform.y&&enemy.x+enemy.w>platform.x&&enemy.x<platform.x+platform.w){
      if(landingY===null||platform.y<landingY)landingY=platform.y;
    }
  }
  if(landingY!==null){
    enemy.y=landingY;
    enemy.vy=0;
    enemy.ground=true;
    enemy.platformY=landingY;
    enemy.jumpTargetX=null;
    enemy.dropPlatformY=null;
  }
}
function aliveEnemies() { return enemies.filter(e => e.active); }
function nearestEnemy() {
  let nearest=null,best=Infinity;
  for(const e of aliveEnemies()){const d=Math.abs((e.x+e.w/2)-(player.x+player.w/2));if(d<best){best=d;nearest=e;}}
  return nearest;
}
function damageEnemy(enemy, amount) {
  if (!enemy.active) return;
  const actualDamage=Math.min(enemy.health,amount);
  enemy.health=Math.max(0,enemy.health-amount);
  enemy.hit = .18;
  shake = amount > 30 ? 12 : 5;
  damageNumbers.push({
    x:enemy.x+enemy.w/2,
    y:enemy.y-enemy.h-14,
    amount:Math.round(actualDamage),
    life:.9,
    duration:.9,
    boss:enemy.boss,
    heavy:amount>=30
  });
  window.ambientMusic?.playHit(enemy.boss?1.4:amount>=30?1.2:1);
  combo++;
  comboTimer = 1.8;
  updateComboDisplay();
  if (enemy.health <= 0) {
    enemy.health=0; enemy.active=false;
    enemyName.textContent = `${enemy.name}${enemy.boss?' - 擊敗':'已擊敗'}`;
    const heal=Math.min(enemy.boss?18:10,player.maxHealth-player.health);
    player.health+=heal;
    playerHealthBar.style.width=(player.health/player.maxHealth*100)+'%';
    setStageMessage(`${enemy.name} 已擊敗，回復 ${heal} 生命`,1.8);
  }
  player.energy = Math.min(100, player.energy + amount*.4);
  for(let i=0;i<12;i++) particles.push({
    x:enemy.x+enemy.w/2,y:enemy.y-enemy.h*.55,
    vx:(Math.random()-.5)*420,vy:(Math.random()-.7)*300,
    life:.25+Math.random()*.25,color:i%3?'#f6b0aa':'#ef4a5d',size:2+Math.random()*5
  });
}
function damagePlayer(amount){
  if(player.dodge>0){
    if(player.dodge>.24&&!player.perfectDodge){
      player.perfectDodge=true;
      player.energy=Math.min(100,player.energy+10);
      combo++;
      comboTimer=1.8;
      perfectDodgeTextTime=.7;
      updateComboDisplay();
      particles.push({x:player.x+player.w/2,y:player.y-60,vx:0,vy:-60,life:.55,color:'#ffd6dc',size:5});
    }
    return false;
  }
  player.health=Math.max(0,player.health-amount);
  player.hit=.22;
  shake=10;
  return true;
}

function updateDamageNumbers(dt){
  for(let i=damageNumbers.length-1;i>=0;i--){
    const number=damageNumbers[i];
    number.life-=dt;
    number.y-=62*dt;
    if(number.life<=0)damageNumbers.splice(i,1);
  }
}

function drawDamageNumbers(){
  for(const number of damageNumbers){
    ctx.save();
    ctx.globalAlpha=Math.min(1,number.life/.2);
    ctx.font=`900 ${number.boss?27:number.heavy?24:20}px "Microsoft JhengHei",sans-serif`;
    ctx.textAlign='center';
    ctx.lineJoin='round';
    ctx.lineWidth=5;
    ctx.strokeStyle='rgba(30,12,20,.9)';
    ctx.fillStyle=number.boss?'#ffd0d4':number.heavy?'#ffe2a8':'#fff3db';
    ctx.shadowColor=number.boss?'#ff5368':'#f1a05b';
    ctx.shadowBlur=12;
    const label=`-${number.amount}`;
    ctx.strokeText(label,number.x,number.y);
    ctx.fillText(label,number.x,number.y);
    ctx.restore();
  }
}

function beginEnemySkill(enemy,direction){
  enemy.skillDirection=direction||1;
  const enraged=enemy.boss&&enemy.health/enemy.maxHealth<.45;
  const wavePace=enemy.reinforcement?Math.max(.65,1-reinforcementWave*.055):1;
  enemy.skillWindup=(enemy.boss?.72:.52)*(enraged?.78:1);
  enemy.skillCooldown=(enemy.boss?4.4:5.2)*(enraged?.72:1)*wavePace;
  enemy.attack=enemy.skillWindup;
  const prompts={
    webShot:'蛛怪吐絲瞄準！跳開或閃避',
    silkSpit:'幼獸吐出黏絲！跳開或閃避',
    rootSlam:'根脈震地即將爆發！跳躍閃避',
    burrowDash:'掘行獸鑽地突襲！留意衝刺',
    echoPulse:'回聲蓄力中，遠離或閃避',
    spearWave:'王城刺擊波！跳躍閃避',
    sealDart:'侍從封印彈射出！閃避',
    bladeFan:'絲傀飛刃散射！閃避',
    riftLeap:'裂爪躍襲！閃避或跳開',
    bloodPulse:'緋紅脈衝蓄力！跳躍或閃避'
  };
  setStageMessage(enraged?`${enemy.name} 進入狂暴！${prompts[enemy.skill]||'強力攻擊即將發動'}`:prompts[enemy.skill]||`${enemy.name} 準備施展絕技`,1.7);
}

function launchEnemySkill(enemy){
  const direction=enemy.skillDirection;
  const boss=enemy.boss;
  const skill=enemy.skill;
  const damageScale=enemy.damageScale||1;
  if(skill==='webShot'){
    enemyProjectiles.push({
      x:enemy.x+enemy.w/2,y:player.y+player.h*.52-8,
      w:26,h:16,vx:direction*260,vy:0,life:2.4,
      damage:Math.round((boss?13:9)*damageScale),slow:boss?2.2:1.6,type:'web',color:'#c6b774'
    });
  }else if(skill==='silkSpit'){
    for(let i=0;i<2;i++)enemyProjectiles.push({
      x:enemy.x+enemy.w/2,y:player.y+player.h*.48+i*14-7,
      w:19,h:12,vx:direction*330,vy:0,life:1.8,
      damage:Math.round(7*damageScale),slow:.8,type:'web',color:'#d2a27e'
    });
  }else if(skill==='burrowDash'||skill==='riftLeap'){
    enemy.skillTime=boss?.62:.48;
    enemy.skillSpeed=skill==='riftLeap'?520:440;
    enemy.skillVY=skill==='riftLeap'?-380:0;
    if(skill==='riftLeap')enemy.ground=false;
    enemy.skillHit=false;
  }else if(skill==='spearWave'){
    enemyProjectiles.push({
      x:enemy.x+enemy.w/2,y:FLOOR_Y-32,w:44,h:26,
      vx:direction*360,vy:0,life:2,damage:Math.round((boss?15:11)*damageScale),
      type:'wave',color:'#ec6a78'
    });
  }else if(skill==='sealDart'){
    enemyProjectiles.push({
      x:enemy.x+enemy.w/2,y:player.y+player.h*.4-6,w:20,h:12,
      vx:direction*440,vy:0,life:1.7,damage:Math.round(10*damageScale),
      type:'dart',color:'#b8a0ed'
    });
  }else if(skill==='bladeFan'){
    for(let i=-1;i<=1;i++)enemyProjectiles.push({
      x:enemy.x+enemy.w/2,y:player.y+player.h*.5+i*30-7,
      w:24,h:14,vx:direction*390,vy:0,life:2,
      damage:Math.round(12*damageScale),type:'blade',color:'#f47b8a'
    });
  }else if(skill==='rootSlam'||skill==='echoPulse'||skill==='bloodPulse'){
    const radius=skill==='bloodPulse'?350:skill==='echoPulse'?290:210;
    const damage=Math.round((skill==='bloodPulse'?22:skill==='echoPulse'?15:18)*damageScale);
    const grounded=player.y+player.h>FLOOR_Y-48;
    if(Math.abs(player.x+player.w/2-(enemy.x+enemy.w/2))<radius&&grounded)damagePlayer(damage);
    setStageMessage(skill==='rootSlam'?'根脈震地！跳躍閃避':skill==='echoPulse'?'回聲震盪！閃避或離開範圍':'緋紅脈衝！跳躍或閃避',1.4);
  }
}

function updateEnemySkill(enemy,dt){
  enemy.skillCooldown=Math.max(0,enemy.skillCooldown-dt);
  if(enemy.skillWindup>0){
    enemy.skillWindup=Math.max(0,enemy.skillWindup-dt);
    if(enemy.skillWindup===0)launchEnemySkill(enemy);
  }
  if(enemy.skillTime>0){
    enemy.x=Math.max(20,Math.min(WORLD_WIDTH-enemy.w-20,enemy.x+enemy.skillDirection*enemy.skillSpeed*dt));
    if(enemy.skill==='riftLeap'&&!enemy.ground){
      const previousBottom=enemy.y;
      enemy.skillVY+=1250*dt;
      enemy.y+=enemy.skillVY*dt;
      if(enemy.skillVY>=0){
        let landingY=previousBottom<=FLOOR_Y&&enemy.y>=FLOOR_Y?FLOOR_Y:null;
        for(const platform of stages[stageIndex].platforms){
          if(previousBottom<=platform.y&&enemy.y>=platform.y&&enemy.x+enemy.w>platform.x&&enemy.x<platform.x+platform.w){
            if(landingY===null||platform.y<landingY)landingY=platform.y;
          }
        }
        if(landingY!==null){
          enemy.y=landingY;enemy.skillVY=0;enemy.ground=true;enemy.platformY=landingY;
        }
      }
    }
    const bounds={x:enemy.x,y:enemy.y-enemy.h,w:enemy.w,h:enemy.h};
    if(!enemy.skillHit&&rects(player,bounds)){
      damagePlayer(Math.round((enemy.boss?22:14)*(enemy.damageScale||1)));
      enemy.skillHit=true;
    }
    enemy.skillTime=Math.max(0,enemy.skillTime-dt);
    if(enemy.skillTime===0&&enemy.skill==='riftLeap'&&!enemy.ground)enemy.vy=enemy.skillVY;
  }
  if(enemy.skillCooldown===0&&enemy.skillWindup===0&&enemy.skillTime===0){
    const distance=Math.abs(player.x+player.w/2-(enemy.x+enemy.w/2));
    const range=enemy.skill==='rootSlam'?340:enemy.skill==='echoPulse'?420:enemy.skill==='bloodPulse'?470:520;
    if(distance<range)beginEnemySkill(enemy,Math.sign(player.x+player.w/2-(enemy.x+enemy.w/2)));
  }
}

function updateEnemyProjectiles(dt){
  for(let i=enemyProjectiles.length-1;i>=0;i--){
    const projectile=enemyProjectiles[i];
    projectile.x+=projectile.vx*dt;
    projectile.y+=projectile.vy*dt;
    projectile.life-=dt;
    if(projectile.life<=0||projectile.x<-60||projectile.x>WORLD_WIDTH+60){
      enemyProjectiles.splice(i,1);
      continue;
    }
    if(rects(player,projectile)){
      if(damagePlayer(projectile.damage)){
        if(projectile.slow)player.slowed=Math.max(player.slowed,projectile.slow);
        setStageMessage(projectile.slow?'蛛絲纏身！移動速度暫時降低':'敵方技能命中！',1.3);
      }
      enemyProjectiles.splice(i,1);
    }
  }
}

function updateReinforcements(dt){
  const stage=stages[stageIndex];
  const boss=enemies.find(enemy=>enemy.boss);
  if(!boss||boss.health<=0)return;

  reinforcementTimer=Math.max(0,reinforcementTimer-dt);
  if(reinforcementTimer>0)return;

  const templates=stage.enemies.filter(enemy=>!enemy.boss);
  enemies=enemies.filter(enemy=>enemy.active||(enemy.boss&&enemy.health>0));
  const activeMinions=aliveEnemies().filter(enemy=>!enemy.boss).length;
  const minionLimit=stage.reinforcementCap||Math.min(6,templates.length+3);
  const availableSlots=minionLimit-activeMinions;
  reinforcementTimer=stage.reinforcementInterval;
  if(availableSlots<=0){
    setStageMessage(`第 ${reinforcementWave+1} 波增援正在集結，先擊退場上怪物`,1.5);
    return;
  }

  reinforcementWave++;
  const spawnCount=Math.min(availableSlots,Math.min(3,1+Math.floor((reinforcementWave-1)/2)));
  const spawnFromRight=player.x+player.w/2<WORLD_WIDTH/2;
  const spawnBase=spawnFromRight?WORLD_WIDTH-135:85;
  const spawnDirection=spawnFromRight?-1:1;
  const spawnedNames=[];

  for(let i=0;i<spawnCount;i++){
    const template=templates[(reinforcementWave+i-1)%templates.length];
    const healthScale=1+Math.min(reinforcementWave,4)*.06;
    const health=Math.round(template.health*healthScale);
    enemies.push({
      ...template,
      name:`增援・${template.name}`,
      x:Math.max(30,Math.min(WORLD_WIDTH-90,spawnBase+spawnDirection*(i-(spawnCount-1)/2)*72)),
      y:FLOOR_Y,
      platformY:FLOOR_Y,
      maxHealth:health,
      health,
      vx:0,
      vy:0,
      hit:0,
      attack:0,
      active:true,
      ground:true,
      jumpCooldown:0,
      jumpTargetX:null,
      dropPlatformY:null,
      reinforcement:true,
      slot:enemies.length,
      tacticDirection:enemies.length%2===0?-1:1,
      tacticTimer:.7+(i%3)*.25,
      damageScale:healthScale,
      skillCooldown:2.4+i*1.7,
      skillWindup:0,
      skillTime:0,
      skillHit:false,
      skillDirection:1
    });
    spawnedNames.push(template.name);
  }
  setStageMessage(`第 ${reinforcementWave} 波增援抵達：${spawnedNames.join('、')}`,2.6);
}

function updateComboDisplay() {
  comboEl.textContent = `COMBO ${combo}`;
  comboEl.style.opacity = comboTimer > 0 ? 1 : 0;
}

function selectStage(index){
  if(!Number.isInteger(index)||!stages[index])return;
  selectedStageIndex=index;
  stageOptions.forEach((option,optionIndex)=>{
    const selected=optionIndex===index;
    option.classList.toggle('selected',selected);
    option.setAttribute('aria-pressed',String(selected));
  });
  startButton.textContent=`${hasPlayed?'重新挑戰':'開始'}第 ${index+1} 關`;
}

stageOptions.forEach(option=>option.addEventListener('click',()=>{
  selectStage(Number(option.dataset.stage));
}));

startButton.addEventListener('click', () => {
  player.health=player.maxHealth;
  player.energy=100;
  loadStage(selectedStageIndex);
  window.ambientMusic?.start();
  hasPlayed=true;
  running = true;
  overlay.classList.add('hidden');
  last = performance.now();
  requestAnimationFrame(loop);
});

function update(dt) {
  updateDamageNumbers(dt);
  interactionCooldown=Math.max(0,interactionCooldown-dt);
  hazardCooldown=Math.max(0,hazardCooldown-dt);
  stageMessageTime=Math.max(0,stageMessageTime-dt);
  if(stageMessageTime===0&&gameMessageEl.style.opacity!=='0')gameMessageEl.style.opacity=0;
  player.slowed=Math.max(0,player.slowed-dt);
  const left = keys.a || keys.arrowleft;
  const right = keys.d || keys.arrowright;
  const moveSpeed=player.slowed>0?135:220;
  player.vx += ((right?moveSpeed:left?-moveSpeed:0)-player.vx)*Math.min(1,dt*10);
  if (left) player.facing=-1; if(right) player.facing=1;
  if (jumpPressed && player.ground) { player.vy=-620; player.ground=false; }
  jumpPressed=false;
  if(dropPressed&&player.ground){
    const platform=stages[stageIndex].platforms.find(item=>
      Math.abs(player.y+player.h-item.y)<1&&player.x+player.w>item.x&&player.x<item.x+item.w
    );
    if(platform){player.y+=2;player.vy=150;player.ground=false;}
  }
  dropPressed=false;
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
  const previousBottom=player.y+player.h;
  player.vy += 1300*dt;
  player.x += player.vx*dt; player.y += player.vy*dt;
  player.ground=false;
  if(player.vy>=0){
    let landingY=null;
    if(previousBottom<=FLOOR_Y&&player.y+player.h>=FLOOR_Y)landingY=FLOOR_Y;
    for(const platform of stages[stageIndex].platforms){
      if(previousBottom<=platform.y&&player.y+player.h>=platform.y&&player.x+player.w>platform.x&&player.x<platform.x+platform.w){
        if(landingY===null||platform.y<landingY)landingY=platform.y;
      }
    }
    if(landingY!==null){player.y=landingY-player.h;player.vy=0;player.ground=true;}
  }
  player.x=Math.max(20,Math.min(WORLD_WIDTH-player.w-20,player.x));

  const touchingHazard=stages[stageIndex].hazards.some(hazard=>
    player.x+player.w>hazard.x&&player.x<hazard.x+hazard.w&&player.y+player.h>FLOOR_Y-20
  );
  if(touchingHazard&&hazardCooldown<=0){
    player.health=Math.max(0,player.health-14);
    player.x=checkpointX;player.y=FLOOR_Y-player.h;player.vx=0;player.vy=0;player.ground=true;
    player.hit=.3;hazardCooldown=1.1;shake=9;
    setStageMessage('尖刺造成傷害！已返回最近的安全位置');
  }else if(player.ground&&!touchingHazard){
    checkpointX=player.x;
  }

  const stage=stages[stageIndex];
  const playerCenter=player.x+player.w/2;
  const playerBottom=player.y+player.h;
  const targetPlatform=player.ground&&stage.platforms.find(platform=>
    Math.abs(playerBottom-platform.y)<3&&player.x+player.w>platform.x&&player.x<platform.x+platform.w
  );
  for(const enemy of aliveEnemies()){
    enemy.hit=Math.max(0,enemy.hit-dt);enemy.attack=Math.max(0,enemy.attack-dt);
    enemy.jumpCooldown=Math.max(0,enemy.jumpCooldown-dt);
    const enemyCenter=enemy.x+enemy.w/2;
    const routeX=enemyRouteTargetX(enemy,playerCenter,targetPlatform,stage);
    const routeDistance=Math.abs(routeX-enemyCenter);
    const dx=playerCenter-enemyCenter;
    const distance=Math.abs(dx);
    enemy.tacticTimer=Math.max(0,(enemy.tacticTimer||0)-dt);
    if(enemy.tacticTimer===0){
      enemy.tacticDirection*=-1;
      enemy.tacticTimer=1.1+(enemy.slot%3)*.24;
    }
    const direction=Math.sign(dx)||enemy.tacticDirection;
    const ranged=rangedEnemySkills.has(enemy.skill);
    const samePlatform=targetPlatform&&enemy.ground&&Math.abs(enemy.platformY-targetPlatform.y)<2;
    const preferredRange=samePlatform?120:enemy.skill==='sealDart'?300:enemy.skill==='webShot'?270:245;
    let desiredVelocity=0;
    if(!enemy.ground&&enemy.jumpTargetX!==null){
      desiredVelocity=Math.sign(routeX-enemyCenter)*230;
    }else if(enemy.skillTime>0){
      desiredVelocity=0;
    }else if(enemy.ground&&routeDistance>2){
      desiredVelocity=Math.sign(routeX-enemyCenter)*(ranged?155:175);
    }else if(ranged){
      if(distance>preferredRange+45)desiredVelocity=direction*155;
      else if(distance<preferredRange-55)desiredVelocity=-direction*135;
      else desiredVelocity=enemy.tacticDirection*72;
    }else if(distance>88){
      desiredVelocity=direction*(enemy.boss?215:175);
    }else if(distance<38){
      desiredVelocity=-direction*75;
    }else{
      desiredVelocity=enemy.tacticDirection*(enemy.boss?48:58);
    }
    if(samePlatform){
      const currentPlatform=stage.platforms.find(platform=>Math.abs(platform.y-enemy.platformY)<2&&enemy.x+enemy.w>platform.x&&enemy.x<platform.x+platform.w);
      if(currentPlatform&&((enemy.x<=currentPlatform.x+8&&desiredVelocity<0)||(enemy.x+enemy.w>=currentPlatform.x+currentPlatform.w-8&&desiredVelocity>0)))desiredVelocity=0;
    }
    if(enemy.skillWindup>0)desiredVelocity*=.28;
    enemy.vx+=(desiredVelocity-enemy.vx)*Math.min(1,dt*4.5);
    enemy.x=Math.max(30,Math.min(WORLD_WIDTH-enemy.w-30,enemy.x+enemy.vx*dt));
    const currentDistance=Math.abs(player.x+player.w/2-(enemy.x+enemy.w/2));
    const enemyBounds={x:enemy.x,y:enemy.y-enemy.h,w:enemy.w,h:enemy.h};
    if(currentDistance<105 && rects(player,enemyBounds) && enemy.attack<=0){
      const enraged=enemy.boss&&enemy.health/enemy.maxHealth<.45;
      enemy.attack=enemy.boss?(enraged?1.05:1.4):1.8;
      damagePlayer(Math.round((enemy.boss?(enraged?22:18):10)*(enemy.damageScale||1)));
    }
    updateEnemySkill(enemy,dt);
    updateEnemyTraversal(enemy,dt);
  }
  updateReinforcements(dt);
  updateEnemyProjectiles(dt);
  const currentBoss=enemies.find(enemy=>enemy.boss);
  const featuredEnemy=currentBoss?.health<=0?currentBoss:currentBoss?.active?currentBoss:nearestEnemy()||currentBoss;
  enemyName.textContent=featuredEnemy?.name||'區域已清';
  if(featuredEnemy) enemyHealthBar.style.width=(featuredEnemy.health/featuredEnemy.maxHealth*100)+'%';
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

  processStageInteraction();
  const cameraTarget=Math.max(0,Math.min(WORLD_WIDTH-VIEW_WIDTH,player.x+player.w/2-VIEW_WIDTH/2));
  cameraX+=(cameraTarget-cameraX)*Math.min(1,dt*4);
  updateStageHud();
  if(player.health<=0) showEnd(false);
}

function processStageInteraction(){
  if(!interactPressed)return;
  interactPressed=false;
  if(interactionCooldown>0)return;
  const stage=stages[stageIndex];
  const boss=enemies.find(enemy=>enemy.boss);
  const playerCenter=player.x+player.w/2;
  const exitX=WORLD_WIDTH-90;
  if(boss?.health<=0&&Math.abs(playerCenter-exitX)<95){
    interactionCooldown=.5;
    if(stageIndex===stages.length-1){
      showEnd(true);
    }else{
      loadStage(stageIndex+1);
    }
    return;
  }
  if(stagePuzzleComplete)return;

  let nearest=null,nearestDistance=Infinity;
  stageNodes.forEach((node,index)=>{
    const platform=stage.platforms[node.platform];
    const nodeY=platform.y-28;
    const dx=Math.abs(playerCenter-node.x);
    const dy=Math.abs(player.y+player.h/2-nodeY);
    const distance=dx+dy;
    if(dx<78&&dy<90&&distance<nearestDistance){nearest={node,index};nearestDistance=distance;}
  });
  if(!nearest){
    if(playerCenter>WORLD_WIDTH-200&&boss?.health>0)setStageMessage(stagePuzzleComplete?'擊敗守關者後前往出口':'先完成場景機關');
    return;
  }

  interactionCooldown=.35;
  if(stage.sequence&&nearest.index!==stage.sequence[stagePuzzleStep]){
    stagePuzzleStep=0;
    stageNodes.forEach(node=>node.activated=false);
    setStageMessage(`順序錯誤！從「${stage.nodes[stage.sequence[0]].label}」重新開始`);
    return;
  }
  nearest.node.activated=true;
  stagePuzzleStep++;
  setStageMessage(`${nearest.node.label} 已啟動`);
  const complete=stageNodes.every(node=>node.activated);
  if(complete){
    stagePuzzleComplete=true;
    if(boss)boss.active=true;
    setStageMessage('機關共鳴！守關者現身，擊敗後前往右側出口',3.2);
  }
}

function showEnd(win){
  if(!running)return;
  running=false;
  overlay.classList.remove('hidden');
  overlayEyebrow.textContent=win?'四關試煉完成':'戰士倒下';
  overlayTitle.textContent=win?'緋紅王座已平息':'再戰';
  startButton.textContent=`重新挑戰第 ${selectedStageIndex+1} 關`;
}

function draw(){
  ctx.save();
  ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const grad=ctx.createLinearGradient(0,0,0,720);grad.addColorStop(0,'#18101a');grad.addColorStop(1,'#08070a');
  ctx.fillStyle=grad;ctx.fillRect(-30,-30,VIEW_WIDTH+60,780);
  ctx.save();
  ctx.translate(-cameraX,0);
  drawWorld();
  drawStageGeometry();
  drawParticles();
  drawEnemies();
  drawEnemyProjectiles();
  drawPlayer();
  drawDamageNumbers();
  if(perfectDodgeTextTime>0){
    ctx.save();
    ctx.globalAlpha=Math.min(1,perfectDodgeTextTime*2);
    ctx.fillStyle='#f7d6dc';
    ctx.strokeStyle='#a93243';
    ctx.lineWidth=5;
    ctx.font='700 30px Cinzel, Georgia, serif';
    ctx.textAlign='center';
    ctx.strokeText('PERFECT DODGE',player.x+player.w/2,player.y-120);
    ctx.fillText('PERFECT DODGE',player.x+player.w/2,player.y-120);
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

function drawSilhouetteForest(time){
  ctx.save();
  ctx.fillStyle='rgba(8,7,10,.72)';
  for(let i=-1;i<Math.ceil(WORLD_WIDTH/105)+1;i++){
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
  if(stageIndex!==0){
    drawAlternateWorld(stageIndex,time);
    return;
  }
  const background=ctx.createLinearGradient(0,0,0,720);
  background.addColorStop(0,'#18101a');background.addColorStop(1,'#08070a');
  ctx.fillStyle=background;ctx.fillRect(0,0,WORLD_WIDTH,720);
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
    const x=(i*137+31)%WORLD_WIDTH;
    const y=35+(i*83)%430;
    const pulse=.35+Math.sin(time*1.2+i)*.25;
    ctx.globalAlpha=Math.max(.05,pulse);
    ctx.fillRect(x+parallax*.15,y,1.4,1.4);
  }
  ctx.globalAlpha=1;

  drawSilhouetteForest(time);

  ctx.fillStyle='#100c12';
  ctx.beginPath();ctx.moveTo(0,440);
  for(let x=0;x<WORLD_WIDTH;x+=320)ctx.quadraticCurveTo(x+150,370+(x/320%2)*35,x+320,430);
  ctx.lineTo(WORLD_WIDTH,610);ctx.lineTo(0,610);ctx.fill();
  ctx.fillStyle='#0b090d';
  ctx.beginPath();ctx.moveTo(0,500);
  for(let x=0;x<WORLD_WIDTH;x+=320)ctx.quadraticCurveTo(x+170,440+(x/320%2)*30,x+320,500);
  ctx.lineTo(WORLD_WIDTH,610);ctx.lineTo(0,610);ctx.fill();

  ctx.strokeStyle='rgba(147,73,89,.15)';ctx.lineWidth=1;
  for(let i=0;i<Math.ceil(WORLD_WIDTH/155);i++){
    const bx=70+i*155+Math.sin(time*.12+i)*8;
    ctx.beginPath();ctx.moveTo(bx,610);ctx.quadraticCurveTo(bx-38,480,bx+Math.sin(i)*25,330);ctx.stroke();
    ctx.fillStyle='rgba(27,18,24,.95)';
    ctx.beginPath();ctx.ellipse(bx-18,390+(i%3)*28,15,42,.45,0,Math.PI*2);ctx.fill();
  }

  ctx.strokeStyle='rgba(201,68,82,.14)';ctx.lineWidth=2;
  for(let i=0;i<Math.ceil(WORLD_WIDTH/75);i++){
    ctx.beginPath();
    const x=260+i*75;
    ctx.moveTo(x,-30);
    ctx.bezierCurveTo(x+90,160,x-80,380,x+80,650);
    ctx.stroke();
  }
  ctx.fillStyle='#09070a';ctx.fillRect(0,628,WORLD_WIDTH,92);
  ctx.fillStyle='#21151d';ctx.fillRect(0,610,WORLD_WIDTH,18);
  ctx.fillStyle='rgba(219,187,190,.055)';
  for(let i=0;i<18;i++){
    const x=i*76+(time*4%(i%5+2));
    ctx.beginPath();ctx.arc(x,560+(i*37)%58,1.4,0,Math.PI*2);ctx.fill();
  }
}

function drawAlternateWorld(index,time){
  const palettes=[
    ['#17131f','#07070b','#a378c7'],
    ['#18121b','#08070b','#a77b91'],
    ['#260d18','#08070c','#ef5263']
  ];
  const [top,bottom,glow]=palettes[index-1];
  const background=ctx.createLinearGradient(0,0,0,720);
  background.addColorStop(0,top);background.addColorStop(1,bottom);
  ctx.fillStyle=background;ctx.fillRect(0,0,WORLD_WIDTH,720);
  const light=ctx.createRadialGradient(850,240,15,850,240,380);
  light.addColorStop(0,`${glow}33`);light.addColorStop(1,'rgba(8,6,10,0)');
  ctx.fillStyle=light;ctx.fillRect(470,0,760,620);

  if(index===1){
    ctx.fillStyle='rgba(4,4,8,.78)';
    for(let i=0;i<Math.ceil(WORLD_WIDTH/94);i++){
      const x=i*94+20;
      const depth=90+(i*53)%150;
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+18,depth);ctx.lineTo(x+38,0);ctx.fill();
      ctx.beginPath();ctx.moveTo(x+28,FLOOR_Y);ctx.lineTo(x+48,FLOOR_Y-depth*.72);ctx.lineTo(x+70,FLOOR_Y);ctx.fill();
    }
    ctx.strokeStyle='rgba(196,133,209,.16)';ctx.lineWidth=3;
    for(let i=0;i<Math.ceil(WORLD_WIDTH/170);i++){
      const x=100+i*170;
      ctx.beginPath();ctx.moveTo(x,FLOOR_Y);ctx.lineTo(x+38,FLOOR_Y-105);ctx.lineTo(x+74,FLOOR_Y);ctx.stroke();
      ctx.fillStyle='rgba(207,133,228,.48)';
      ctx.beginPath();ctx.moveTo(x+38,FLOOR_Y-102);ctx.lineTo(x+53,FLOOR_Y-60);ctx.lineTo(x+38,FLOOR_Y-28);ctx.lineTo(x+23,FLOOR_Y-60);ctx.closePath();ctx.fill();
    }
  }else if(index===2){
    ctx.fillStyle='rgba(7,6,11,.88)';
    for(let i=0;i<Math.ceil(WORLD_WIDTH/160);i++){
      const x=i*160-20;
      const height=150+(i*37)%140;
      ctx.fillRect(x,FLOOR_Y-height,94,height);
      ctx.fillStyle='rgba(191,82,99,.23)';
      for(let row=0;row<4;row++)ctx.fillRect(x+15+(row%2)*30,FLOOR_Y-height+24+row*34,9,15);
      ctx.fillStyle='rgba(7,6,11,.88)';
      ctx.beginPath();ctx.moveTo(x-25,FLOOR_Y-height);ctx.lineTo(x+46,FLOOR_Y-height-64);ctx.lineTo(x+115,FLOOR_Y-height);ctx.fill();
    }
    ctx.strokeStyle='rgba(208,93,110,.25)';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(430,FLOOR_Y);ctx.lineTo(430,360);ctx.quadraticCurveTo(640,245,850,360);ctx.lineTo(850,FLOOR_Y);ctx.stroke();
  }else{
    ctx.strokeStyle='rgba(239,74,93,.22)';ctx.lineWidth=2;
    for(let i=0;i<Math.ceil(WORLD_WIDTH/150);i++){
      const x=70+i*150+Math.sin(time*.3+i)*8;
      ctx.beginPath();ctx.moveTo(x,FLOOR_Y);ctx.lineTo(x+28,FLOOR_Y-150-(i%3)*25);ctx.lineTo(x+66,FLOOR_Y);ctx.stroke();
    }
    ctx.fillStyle='rgba(225,70,91,.12)';
    for(let i=0;i<16;i++){
      const x=(i*127+time*8)%WORLD_WIDTH;
      const y=170+(i*59)%390;
      ctx.globalAlpha=.35+Math.sin(time*1.6+i)*.2;
      ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(255,87,105,.24)';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(850,240,150,0,Math.PI*2);ctx.stroke();
  }

  ctx.fillStyle='#08070a';ctx.fillRect(0,FLOOR_Y,WORLD_WIDTH,92);
  ctx.fillStyle='rgba(204,93,110,.2)';ctx.fillRect(0,FLOOR_Y-4,WORLD_WIDTH,4);
  ctx.fillStyle='rgba(255,201,193,.08)';
  for(let i=0;i<18;i++)ctx.fillRect((i*73+time*6)%WORLD_WIDTH,FLOOR_Y+16+(i*31)%58,2,2);
}

function drawStageGeometry(){
  const stage=stages[stageIndex];
  const accent=stageIndex===1?'#bd8bd0':stageIndex===2?'#d18b94':stageIndex===3?'#ed6573':'#9e7b5d';
  for(const hazard of stage.hazards){
    ctx.fillStyle='rgba(8,5,8,.75)';
    ctx.fillRect(hazard.x,FLOOR_Y-20,hazard.w,20);
    ctx.fillStyle=stageIndex===1?'#b98bd0':'#b84050';
    const spikeCount=Math.max(3,Math.floor(hazard.w/18));
    for(let i=0;i<spikeCount;i++){
      const x=hazard.x+i*hazard.w/spikeCount;
      const width=hazard.w/spikeCount;
      ctx.beginPath();ctx.moveTo(x,FLOOR_Y);ctx.lineTo(x+width/2,FLOOR_Y-17);ctx.lineTo(x+width,FLOOR_Y);ctx.closePath();ctx.fill();
    }
  }
  for(const platform of stage.platforms){
    const gradient=ctx.createLinearGradient(0,platform.y-15,0,platform.y+8);
    gradient.addColorStop(0,stageIndex===0?'#423038':'#302530');
    gradient.addColorStop(1,'#100d12');
    ctx.fillStyle=gradient;ctx.fillRect(platform.x,platform.y,platform.w,14);
    ctx.fillStyle=accent;ctx.globalAlpha=.48;ctx.fillRect(platform.x,platform.y,platform.w,2);ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(224,190,186,.14)';ctx.lineWidth=1;
    for(let x=platform.x+14;x<platform.x+platform.w;x+=34){
      ctx.beginPath();ctx.moveTo(x,platform.y+14);ctx.lineTo(x-5,platform.y+26);ctx.stroke();
    }
  }
  stageNodes.forEach(node=>{
    const platform=stage.platforms[node.platform];
    const y=platform.y-28;
    const activated=node.activated;
    ctx.save();ctx.translate(node.x,y);
    ctx.globalAlpha=activated?.95:.74+Math.sin(performance.now()/220+node.x)*.18;
    ctx.shadowColor=activated?'#f7c4c7':accent;ctx.shadowBlur=activated?26:15;
    ctx.fillStyle=activated?'#ffd9d8':accent;
    ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(12,0);ctx.lineTo(0,14);ctx.lineTo(-12,0);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='#24141a';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();
    ctx.restore();
    ctx.save();ctx.globalAlpha=.82;ctx.fillStyle='#e6d9d8';ctx.font='12px "Microsoft JhengHei",sans-serif';ctx.textAlign='center';
    ctx.fillText(node.label,node.x,y-22);ctx.restore();
    const near=Math.abs(player.x+player.w/2-node.x)<72&&Math.abs(player.y+player.h/2-y)<82;
    if(near&&!activated){
      ctx.fillStyle='#fff0e8';ctx.font='bold 14px sans-serif';ctx.textAlign='center';
      ctx.fillText('E',node.x,y-43);
    }
  });

  const boss=enemies.find(enemy=>enemy.boss);
  const open=boss?.health<=0;
  ctx.save();ctx.globalAlpha=open?1:.48;
  ctx.strokeStyle=open?'#f17b84':'#70424b';ctx.lineWidth=8;
  const exitX=WORLD_WIDTH-90;
  ctx.beginPath();ctx.moveTo(exitX,FLOOR_Y);ctx.lineTo(exitX,FLOOR_Y-104);ctx.quadraticCurveTo(exitX,FLOOR_Y-144,exitX+30,FLOOR_Y-144);ctx.quadraticCurveTo(exitX+60,FLOOR_Y-144,exitX+60,FLOOR_Y-104);ctx.lineTo(exitX+60,FLOOR_Y);ctx.stroke();
  ctx.fillStyle=open?'rgba(234,76,95,.22)':'rgba(55,30,39,.2)';
  ctx.fillRect(exitX+3,FLOOR_Y-103,54,102);
  ctx.restore();
  if(open&&Math.abs(player.x+player.w/2-exitX)<105){
    ctx.fillStyle='#ffe2df';ctx.font='bold 14px sans-serif';ctx.textAlign='center';
    ctx.fillText('E　前往下一關',exitX,FLOOR_Y-160);
  }
}

function drawEnemies(){
  for(const enemy of enemies){
    if(!enemy.active)continue;
    ctx.save();ctx.translate(enemy.x+enemy.w/2,enemy.y);ctx.scale(enemy.vx<0?-1:1,1);
    const breathe=1+Math.sin(performance.now()/520+enemy.x)*.018;
    ctx.scale(breathe,breathe);
    if(enemy.skillWindup>0){
      ctx.strokeStyle=enemy.boss?'rgba(255,66,92,.85)':'rgba(224,175,114,.72)';
      ctx.lineWidth=enemy.boss?5:3;
      ctx.beginPath();ctx.arc(0,-enemy.h*.35,enemy.boss?enemy.w*.85:enemy.w*.62,-.3,Math.PI+.3);ctx.stroke();
      ctx.fillStyle='#fff0e8';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText('!',0,-enemy.h-12);
    }
    drawEnemyForm(enemy);
    ctx.restore();
  }
}

function drawEnemyForm(enemy){
  const w=enemy.w,h=enemy.h;
  const palettes={
    rootSpider:['#283129','#91ad75','#df6167'],
    silkLarva:['#47312d','#d5a77e','#f4ddbb'],
    rootWarden:['#39402c','#a0ad69','#f07968'],
    caveDigger:['#45312e','#c38e64','#f4bd6d'],
    echoWraith:['#29233c','#a89be4','#8be3e2'],
    silkKnight:['#383039','#c9a6a0','#ec6774'],
    maskedPage:['#30202d','#c4869a','#f7d8d1'],
    royalPuppet:['#3b202e','#d7bbc1','#f37e8b'],
    riftClaw:['#351d2b','#dd586b','#ffb17a'],
    crimsonKing:['#47121e','#ef6473','#ffcf9c']
  };
  const [base,edge,glow]=palettes[enemy.form]||['#34252d','#c4717b','#f49aa0'];
  const body=enemy.hit?'#f4c1c2':base;
  ctx.lineWidth=enemy.boss?4:3;
  ctx.strokeStyle=edge;
  ctx.fillStyle=body;

  if(enemy.form==='rootSpider'){
    ctx.strokeStyle='#8c9b72';ctx.lineWidth=3;
    for(let side of [-1,1])for(let i=0;i<4;i++){
      const y=-h*(.2+i*.14), reach=w*(.5+(i%2)*.12);
      ctx.beginPath();ctx.moveTo(side*w*.18,y);ctx.quadraticCurveTo(side*reach*.72,y-10,side*reach,4);ctx.stroke();
    }
    ctx.fillStyle=body;ctx.strokeStyle=edge;
    ctx.beginPath();ctx.ellipse(0,-h*.36,w*.34,h*.25,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,-h*.72,w*.22,h*.15,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(-w*.1,-h*.73,4,0,Math.PI*2);ctx.arc(w*.1,-h*.73,4,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(207,227,165,.65)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,-h*.85);ctx.lineTo(-w*.2,-h*1.04);ctx.moveTo(0,-h*.85);ctx.lineTo(w*.2,-h*1.04);ctx.stroke();
  }else if(enemy.form==='silkLarva'){
    ctx.beginPath();ctx.moveTo(-w*.28,-h*.12);ctx.quadraticCurveTo(-w*.55,-h*.58,-w*.22,-h*.9);ctx.quadraticCurveTo(0,-h*1.08,w*.22,-h*.9);ctx.quadraticCurveTo(w*.55,-h*.58,w*.28,-h*.12);ctx.quadraticCurveTo(0,h*.04,-w*.28,-h*.12);ctx.fill();ctx.stroke();
    ctx.strokeStyle=edge;ctx.lineWidth=4;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,-h*(.28+i*.19),w*(.29-i*.025),h*.06,0,.1,Math.PI-.1);ctx.stroke();}
    ctx.fillStyle=glow;ctx.fillRect(-w*.15,-h*.72,w*.3,5);
    ctx.strokeStyle='rgba(231,208,186,.7)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-w*.15,-h*.16);ctx.lineTo(-w*.35,0);ctx.moveTo(w*.15,-h*.16);ctx.lineTo(w*.35,0);ctx.stroke();
  }else if(enemy.form==='rootWarden'){
    ctx.strokeStyle='#7d9a5d';ctx.lineWidth=5;
    for(let side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.22,-h*.72);ctx.quadraticCurveTo(side*w*.66,-h*1.1,side*w*.8,-h*.65);ctx.stroke();}
    ctx.fillStyle=body;ctx.strokeStyle=edge;
    ctx.beginPath();ctx.moveTo(-w*.42,-h*.16);ctx.lineTo(-w*.35,-h*.65);ctx.quadraticCurveTo(0,-h*.96,w*.35,-h*.65);ctx.lineTo(w*.44,-h*.12);ctx.lineTo(w*.3,0);ctx.lineTo(-w*.32,0);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#201b1a';ctx.beginPath();ctx.ellipse(0,-h*.72,w*.2,h*.15,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=glow;ctx.fillRect(-w*.16,-h*.73,w*.32,7);
    ctx.strokeStyle='#899c60';ctx.lineWidth=4;
    for(let side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.28,-h*.3);ctx.quadraticCurveTo(side*w*.72,-h*.24,side*w*.68,0);ctx.stroke();}
  }else if(enemy.form==='caveDigger'){
    ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,-h*.42,w*.43,h*.32,-.08,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#28212a';ctx.beginPath();ctx.ellipse(0,-h*.68,w*.23,h*.17,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#d2a879';ctx.lineWidth=5;
    for(let side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.2,-h*.68);ctx.quadraticCurveTo(side*w*.6,-h*.5,side*w*.58,0);ctx.stroke();}
    ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(w*.18,-h*.7);ctx.lineTo(w*.42,-h*.66);ctx.lineTo(w*.2,-h*.61);ctx.fill();
    ctx.strokeStyle='#a77a57';ctx.lineWidth=3;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-w*.25+i*w*.25,-h*.28);ctx.lineTo(-w*.2+i*w*.25,-h*.06);ctx.stroke();}
  }else if(enemy.form==='echoWraith'){
    ctx.save();ctx.globalAlpha=.78;
    ctx.beginPath();ctx.moveTo(-w*.3,-h*.12);ctx.quadraticCurveTo(-w*.52,-h*.6,-w*.24,-h*.92);ctx.quadraticCurveTo(0,-h*1.08,w*.24,-h*.92);ctx.quadraticCurveTo(w*.52,-h*.6,w*.3,-h*.12);ctx.lineTo(w*.12,-h*.25);ctx.lineTo(0,-h*.08);ctx.lineTo(-w*.14,-h*.25);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
    ctx.strokeStyle='rgba(139,227,226,.5)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,-h*.55,w*.55,h*.2,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(0,-h*.55,w*.72,h*.29,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(-w*.1,-h*.73,4,0,Math.PI*2);ctx.arc(w*.1,-h*.73,4,0,Math.PI*2);ctx.fill();
  }else if(enemy.form==='silkKnight'){
    ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-w*.3,-h*.58);ctx.lineTo(-w*.42,-h*.18);ctx.lineTo(-w*.25,0);ctx.lineTo(w*.25,0);ctx.lineTo(w*.42,-h*.18);ctx.lineTo(w*.3,-h*.58);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(0,-h*.72,w*.24,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=glow;ctx.fillRect(-w*.14,-h*.73,w*.28,5);
    ctx.strokeStyle=edge;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(w*.34,-h*.52);ctx.lineTo(w*.8,-h*.08);ctx.stroke();
    ctx.fillStyle='#291820';ctx.fillRect(-w*.65,-h*.42,w*.22,h*.32);ctx.strokeRect(-w*.65,-h*.42,w*.22,h*.32);
    ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-w*.16,-h*.92);ctx.lineTo(0,-h*1.12);ctx.lineTo(w*.18,-h*.9);ctx.stroke();
  }else if(enemy.form==='maskedPage'){
    ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-w*.36,-h*.2);ctx.lineTo(-w*.28,-h*.68);ctx.lineTo(0,-h*1.02);ctx.lineTo(w*.3,-h*.68);ctx.lineTo(w*.4,-h*.14);ctx.lineTo(w*.2,0);ctx.lineTo(-w*.25,0);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#21151d';ctx.fillRect(-w*.19,-h*.72,w*.38,h*.2);
    ctx.fillStyle=glow;ctx.fillRect(-w*.13,-h*.65,w*.26,5);
    ctx.strokeStyle='#d9b3a5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w*.22,-h*.22);ctx.lineTo(w*.68,-h*.62);ctx.stroke();
    ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-w*.18,-h*.16);ctx.lineTo(-w*.42,0);ctx.moveTo(w*.18,-h*.16);ctx.lineTo(w*.42,0);ctx.stroke();
  }else if(enemy.form==='royalPuppet'){
    ctx.strokeStyle='rgba(231,192,192,.65)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-w*.2,-h*1.18);ctx.lineTo(-w*.17,-h*.83);ctx.moveTo(0,-h*1.18);ctx.lineTo(0,-h*.8);ctx.moveTo(w*.2,-h*1.18);ctx.lineTo(w*.17,-h*.83);ctx.stroke();
    ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-w*.18,-h*.75);ctx.quadraticCurveTo(0,-h*.94,w*.18,-h*.75);ctx.lineTo(w*.44,-h*.08);ctx.lineTo(0,0);ctx.lineTo(-w*.44,-h*.08);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#f0ded6';ctx.beginPath();ctx.ellipse(0,-h*.82,w*.2,h*.14,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=glow;ctx.fillRect(-w*.12,-h*.83,w*.24,5);
    ctx.strokeStyle=edge;ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(-w*.2,-h*.58);ctx.lineTo(-w*.65,-h*.35);ctx.lineTo(-w*.82,-h*.08);ctx.moveTo(w*.2,-h*.58);ctx.lineTo(w*.62,-h*.36);ctx.lineTo(w*.8,-h*.05);ctx.stroke();
  }else if(enemy.form==='riftClaw'){
    ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,-h*.3,w*.42,h*.27,-.08,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(w*.18,-h*.62,w*.23,h*.18,.2,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(w*.27,-h*.64,4,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=edge;ctx.lineWidth=4;
    for(let side of [-1,1])for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(side*w*.18,-h*.3);ctx.lineTo(side*w*(.42+i*.08),-h*.18);ctx.lineTo(side*w*(.55+i*.1),0);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(-w*.18,-h*.62);ctx.lineTo(-w*.28,-h*.98);ctx.lineTo(-w*.02,-h*.76);ctx.stroke();
  }else if(enemy.form==='crimsonKing'){
    ctx.fillStyle='#260d14';ctx.beginPath();ctx.moveTo(-w*.34,-h*.76);ctx.lineTo(-w*.68,-h*.1);ctx.lineTo(-w*.48,0);ctx.lineTo(w*.48,0);ctx.lineTo(w*.68,-h*.1);ctx.lineTo(w*.34,-h*.76);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-w*.3,-h*.62);ctx.lineTo(-w*.4,-h*.2);ctx.lineTo(-w*.24,0);ctx.lineTo(w*.24,0);ctx.lineTo(w*.4,-h*.2);ctx.lineTo(w*.3,-h*.62);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#211017';ctx.beginPath();ctx.ellipse(0,-h*.78,w*.23,h*.15,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=glow;ctx.fillRect(-w*.17,-h*.8,w*.34,7);
    ctx.fillStyle='#d5b39a';ctx.beginPath();ctx.moveTo(-w*.2,-h*.88);ctx.lineTo(-w*.28,-h*1.08);ctx.lineTo(-w*.04,-h*.95);ctx.lineTo(w*.02,-h*1.13);ctx.lineTo(w*.16,-h*.9);ctx.lineTo(w*.28,-h*1.04);ctx.lineTo(w*.22,-h*.82);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#f5adb0';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(w*.36,-h*.48);ctx.lineTo(w*.8,-h*.02);ctx.stroke();
  }else{
    ctx.beginPath();ctx.moveTo(-w*.3,-h*.58);ctx.quadraticCurveTo(-w*.42,-h*.88,-w*.1,-h*.82);ctx.quadraticCurveTo(0,-h*.96,w*.16,-h*.82);ctx.quadraticCurveTo(w*.48,-h*.72,w*.34,-h*.38);ctx.lineTo(w*.42,0);ctx.lineTo(-w*.42,0);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=glow;ctx.fillRect(-w*.18,-h*.68,w*.36,5);
  }
}

function drawEnemyProjectiles(){
  for(const projectile of enemyProjectiles){
    ctx.save();ctx.translate(projectile.x+projectile.w/2,projectile.y+projectile.h/2);
    ctx.fillStyle=projectile.color;ctx.strokeStyle='rgba(255,224,220,.8)';ctx.lineWidth=2;
    if(projectile.type==='web'){
      ctx.beginPath();ctx.ellipse(0,0,projectile.w*.48,projectile.h*.42,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-projectile.w*.45,-projectile.h*.45);ctx.lineTo(projectile.w*.45,projectile.h*.45);ctx.moveTo(projectile.w*.45,-projectile.h*.45);ctx.lineTo(-projectile.w*.45,projectile.h*.45);ctx.stroke();
    }else if(projectile.type==='wave'){
      ctx.beginPath();ctx.moveTo(-projectile.w/2,projectile.h/2);ctx.lineTo(-projectile.w*.24,-projectile.h/2);ctx.lineTo(0,projectile.h*.16);ctx.lineTo(projectile.w*.22,-projectile.h/2);ctx.lineTo(projectile.w/2,projectile.h/2);ctx.closePath();ctx.fill();ctx.stroke();
    }else if(projectile.type==='dart'){
      ctx.beginPath();ctx.moveTo(-projectile.w/2,0);ctx.lineTo(projectile.w*.15,-projectile.h*.45);ctx.lineTo(projectile.w/2,0);ctx.lineTo(projectile.w*.15,projectile.h*.45);ctx.closePath();ctx.fill();ctx.stroke();
    }else{
      ctx.rotate(Math.PI/4);ctx.fillRect(-projectile.w*.35,-projectile.h*.35,projectile.w*.7,projectile.h*.7);ctx.strokeRect(-projectile.w*.35,-projectile.h*.35,projectile.w*.7,projectile.h*.7);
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
    ctx.translate(img.x+player.w/2,img.y);ctx.scale(player.facing*PLAYER_RENDER_SCALE,PLAYER_RENDER_SCALE);ctx.translate(0,18);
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
  ctx.translate(player.x+player.w/2,player.y+idleBob);ctx.scale(player.facing*PLAYER_RENDER_SCALE,PLAYER_RENDER_SCALE);ctx.translate(0,18);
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
  ctx.save();ctx.translate(0,-80);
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
    ctx.moveTo(0,-82);
    ctx.bezierCurveTo(100,-230,260,-10,430,-100);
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
  const dt=Math.max(0,Math.min(.033,(now-last)/1000||0));last=now;
  update(dt);draw();requestAnimationFrame(loop);
}

loadStage(0);
draw();
