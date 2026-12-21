const canvas=document.getElementById('world');
const gl=canvas.getContext('webgl',{antialias:true,alpha:false});
const stageNameEl=document.getElementById('stageName');
const objectiveEl=document.getElementById('objective');
const healthBar=document.getElementById('healthBar');
const bossBar=document.getElementById('bossBar');
const bossNameEl=document.getElementById('bossName');
const progressEl=document.getElementById('progress');
const toastEl=document.getElementById('toast');
const overlay=document.getElementById('overlay');
const eyebrowEl=document.getElementById('eyebrow');
const titleEl=document.getElementById('title');
const startButton=document.getElementById('startButton');
const stageButtons=[...document.querySelectorAll('.stage-option')];
const damageNumbersEl=document.getElementById('damageNumbers');

const stages=[
  {name:'01｜寂靜森林',boss:'森林守衛',health:220,theme:[.07,.15,.11],accent:'#a6c979',sequence:[0,2,1],hint:'根脈順序：左側 → 右側 → 中央',form:0,bossSkill:'rootSlam',reinforcementInterval:38,floorColor:'#667849',enemies:[
    {name:'森林蛛兵',form:'rootSpider',kind:4,health:78,x:-9,z:0,skill:'webShot'},
    {name:'絲縛幼獸',form:'silkLarva',kind:5,health:66,x:8,z:-2,skill:'silkSpit'}
  ],floorMarks:[{x:0,z:5.2,w:34,d:4.1},{x:0,z:.7,w:34,d:4.1},{x:0,z:-3.2,w:34,d:4.1}],parkour:[
    {x:0,z:5.2,top:1.35,w:3.6,d:2.5,checkpoint:true},
    {x:-1.5,z:.7,top:2.05,w:3.4,d:2.5},
    {x:1.5,z:-3.2,top:2.8,w:3.5,d:2.5}
  ]},
  {name:'02｜幽暗洞窟',boss:'深淵回聲',health:280,theme:[.13,.09,.19],accent:'#c19be8',sequence:[1,0,2],hint:'共鳴順序：中央 → 左側 → 右側',form:1,bossSkill:'echoPulse',reinforcementInterval:35,reinforcementCap:4,floorColor:'#79679a',enemies:[
    {name:'洞窟掘行獸',form:'caveDigger',kind:6,health:105,x:-8,z:-1,skill:'burrowDash'},
    {name:'回聲幼靈',form:'echoWraith',kind:3,health:88,x:8,z:-1,skill:'echoPulse'},
    {name:'洞窟幼獸',form:'silkLarva',kind:5,health:78,x:0,z:-6,skill:'silkSpit'}
  ],floorMarks:[{x:0,z:5.2,w:34,d:4.1},{x:0,z:.7,w:34,d:4.1},{x:0,z:-3.2,w:34,d:4.1}],parkour:[
    {x:-1.5,z:5.2,top:1.45,w:3.5,d:2.5,checkpoint:true},
    {x:1.5,z:.7,top:2.2,w:3.4,d:2.5},
    {x:1.5,z:-3.2,top:2.95,w:3.5,d:2.5}
  ]},
  {name:'03｜失落王城',boss:'王城絲傀',health:340,theme:[.17,.1,.13],accent:'#df9fa7',sequence:[2,1,0],hint:'解封順序：右側 → 中央 → 左側',form:2,bossSkill:'bladeFan',reinforcementInterval:32,reinforcementCap:5,floorColor:'#9b5660',enemies:[
    {name:'王城禁衛',form:'silkKnight',kind:7,health:112,x:-8,z:-2,skill:'spearWave'},
    {name:'緋紅侍從',form:'maskedPage',kind:8,health:92,x:8,z:0,skill:'sealDart'},
    {name:'王城弩手',form:'maskedPage',kind:8,health:96,x:0,z:-6,skill:'sealDart'}
  ],floorMarks:[{x:0,z:5.2,w:34,d:4.1},{x:0,z:.7,w:34,d:4.1},{x:0,z:-3.2,w:34,d:4.1}],parkour:[
    {x:1.5,z:5.2,top:1.4,w:3.5,d:2.5,checkpoint:true},
    {x:-1.5,z:.7,top:2.2,w:3.4,d:2.5},
    {x:-1.5,z:-3.2,top:3,w:3.5,d:2.5}
  ]},
  {name:'04｜緋紅深淵',boss:'緋紅之王',health:420,theme:[.2,.055,.09],accent:'#ff6979',sequence:[2,0,1],hint:'祭壇順序：右側 → 左側 → 中央',form:3,bossSkill:'bloodPulse',reinforcementInterval:29,reinforcementCap:4,floorColor:'#b84450',enemies:[
    {name:'深淵裂爪',form:'riftClaw',kind:9,health:130,x:0,z:-3,skill:'riftLeap'},
    {name:'深淵影衛',form:'silkKnight',kind:7,health:105,x:-9,z:1,skill:'spearWave'},
    {name:'裂隙幼靈',form:'echoWraith',kind:3,health:92,x:9,z:1,skill:'echoPulse'},
    {name:'血誓侍從',form:'maskedPage',kind:8,health:108,x:0,z:6,skill:'sealDart'}
  ],floorMarks:[{x:0,z:5.2,w:34,d:4.1},{x:0,z:.7,w:34,d:4.1},{x:0,z:-3.2,w:34,d:4.1}],parkour:[
    {x:0,z:5.2,top:1.55,w:3.6,d:2.5,checkpoint:true},
    {x:1.5,z:.7,top:2.35,w:3.4,d:2.5},
    {x:-1,z:-3.2,top:3.15,w:3.5,d:2.5}
  ]}
];
const nodes=[
  {x:-6,z:-5,top:.68,label:'左側'},
  {x:0,z:-8,top:.92,label:'中央'},
  {x:6,z:-5,top:.68,label:'右側'}
];
const platforms=[
  {x:-6,z:-5,top:.68,w:3.6,d:3},
  {x:0,z:-8,top:.92,w:3.8,d:3.2},
  {x:6,z:-5,top:.68,w:3.6,d:3}
];
const rangedSkills=new Set(['webShot','silkSpit','spearWave','sealDart','bladeFan']);
const reinforcementSpawnPoints=[
  {x:-12,z:-10},{x:12,z:-10},{x:-12,z:9},{x:12,z:9},
  {x:0,z:-12},{x:0,z:11}
];

const vertexSource=`
attribute vec3 a_position;
attribute vec3 a_normal;
uniform mat4 u_model;
uniform mat4 u_view;
uniform mat4 u_projection;
varying vec3 v_normal;
varying vec3 v_position;
void main(){
  vec4 world=u_model*vec4(a_position,1.0);
  v_position=world.xyz;
  v_normal=normalize(mat3(u_model)*a_normal);
  gl_Position=u_projection*u_view*world;
}`;
const fragmentSource=`
precision mediump float;
uniform vec3 u_color;
uniform vec3 u_light;
uniform vec3 u_eye;
varying vec3 v_normal;
varying vec3 v_position;
void main(){
  vec3 n=normalize(v_normal);
  vec3 lightDir=normalize(u_light);
  vec3 viewDir=normalize(u_eye-v_position);
  float diffuse=max(dot(n,lightDir),0.0);
  float rim=pow(1.0-max(dot(n,viewDir),0.0),2.0);
  float specular=pow(max(dot(n,normalize(lightDir+viewDir)),0.0),20.0);
  vec3 color=u_color*(0.3+diffuse*0.66)+u_color*rim*0.22+vec3(1.0,.78,.72)*specular*.12;
  gl_FragColor=vec4(color,1.0);
}`;

function compileShader(type,source){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);
  gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function createProgram(){
  const program=gl.createProgram();
  gl.attachShader(program,compileShader(gl.VERTEX_SHADER,vertexSource));
  gl.attachShader(program,compileShader(gl.FRAGMENT_SHADER,fragmentSource));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  return program;
}

function makeMesh(vertices,normals){
  const position=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,position);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const normal=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,normal);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(normals),gl.STATIC_DRAW);
  return {position,normal,count:vertices.length/3};
}

function makeCube(){
  const vertices=[],normals=[];
  const faces=[
    [[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[0,0,1]],
    [[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[0,0,-1]],
    [[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[1,0,0]],
    [[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-1,0,0]],
    [[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5],[0,1,0]],
    [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,-1,0]]
  ];
  for(const [a,b,c,d,n] of faces){
    for(const point of [a,b,c,a,c,d]){vertices.push(...point);normals.push(...n);}
  }
  return makeMesh(vertices,normals);
}

function makeSphere(){
  const vertices=[],normals=[];
  const rings=12,segments=16;
  for(let y=0;y<rings;y++){
    const v0=y/rings,v1=(y+1)/rings;
    const p0=Math.PI*v0,p1=Math.PI*v1;
    for(let x=0;x<segments;x++){
      const u0=x/segments,u1=(x+1)/segments;
      const t0=u0*Math.PI*2,t1=u1*Math.PI*2;
      const a=[Math.sin(p0)*Math.cos(t0),Math.cos(p0),Math.sin(p0)*Math.sin(t0)];
      const b=[Math.sin(p0)*Math.cos(t1),Math.cos(p0),Math.sin(p0)*Math.sin(t1)];
      const c=[Math.sin(p1)*Math.cos(t1),Math.cos(p1),Math.sin(p1)*Math.sin(t1)];
      const d=[Math.sin(p1)*Math.cos(t0),Math.cos(p1),Math.sin(p1)*Math.sin(t0)];
      for(const point of [a,b,c,a,c,d]){vertices.push(...point);normals.push(...point);}
    }
  }
  return makeMesh(vertices,normals);
}

function makeCone(){
  const vertices=[],normals=[];
  const segments=16;
  for(let i=0;i<segments;i++){
    const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
    const p0=[Math.cos(a)*.5,-.5,Math.sin(a)*.5];
    const p1=[Math.cos(b)*.5,-.5,Math.sin(b)*.5];
    const tip=[0,.5,0];
    const normal=[Math.cos((a+b)/2),.35,Math.sin((a+b)/2)];
    for(const point of [p0,p1,tip]){vertices.push(...point);normals.push(...normal);}
    for(const point of [[0,-.5,0],p1,p0]){vertices.push(...point);normals.push(0,-1,0);}
  }
  return makeMesh(vertices,normals);
}

let program,meshes;
let glError='';
if(gl){
  try{
    program=createProgram();
    meshes={cube:makeCube(),sphere:makeSphere(),cone:makeCone()};
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
  }catch(error){
    glError=error.message||'WebGL initialization failed';
    console.error(glError);
  }
}else{
  glError='此瀏覽器未啟用 WebGL，無法啟動 3D 試煉。';
}

const locations=program?{
  position:gl.getAttribLocation(program,'a_position'),
  normal:gl.getAttribLocation(program,'a_normal'),
  model:gl.getUniformLocation(program,'u_model'),
  view:gl.getUniformLocation(program,'u_view'),
  projection:gl.getUniformLocation(program,'u_projection'),
  color:gl.getUniformLocation(program,'u_color'),
  light:gl.getUniformLocation(program,'u_light'),
  eye:gl.getUniformLocation(program,'u_eye')
}:null;

const cube=meshes?.cube,sphere=meshes?.sphere,cone=meshes?.cone;
const identity=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function multiply(a,b){
  const out=new Float32Array(16);
  for(let column=0;column<4;column++)for(let row=0;row<4;row++){
    out[column*4+row]=a[row]*b[column*4]+a[4+row]*b[column*4+1]+a[8+row]*b[column*4+2]+a[12+row]*b[column*4+3];
  }
  return out;
}
function translation(x,y,z){const m=identity();m[12]=x;m[13]=y;m[14]=z;return m;}
function scaling(x,y,z){const m=identity();m[0]=x;m[5]=y;m[10]=z;return m;}
function rotationX(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);}
function rotationY(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);}
function rotationZ(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);}
function perspective(fov,aspect,near,far){
  const f=1/Math.tan(fov/2),nf=1/(near-far),out=new Float32Array(16);
  out[0]=f/aspect;out[5]=f;out[10]=(far+near)*nf;out[11]=-1;out[14]=2*far*near*nf;
  return out;
}
function normalize(v){const len=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/len,v[1]/len,v[2]/len];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function lookAt(eye,target,up){
  const z=normalize([eye[0]-target[0],eye[1]-target[1],eye[2]-target[2]]);
  const x=normalize(cross(up,z)),y=cross(z,x);
  return new Float32Array([
    x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,
    -x[0]*eye[0]-x[1]*eye[1]-x[2]*eye[2],
    -y[0]*eye[0]-y[1]*eye[1]-y[2]*eye[2],
    -z[0]*eye[0]-z[1]*eye[1]-z[2]*eye[2],1
  ]);
}

function hexColor(hex){
  const value=parseInt(hex.slice(1),16);
  return [((value>>16)&255)/255,((value>>8)&255)/255,(value&255)/255];
}
function drawMesh(mesh,position,size,color,rotation=0,tilt=0,roll=0){
  if(!mesh)return;
  let model=multiply(translation(position[0],position[1],position[2]),rotationY(rotation));
  model=multiply(model,rotationX(tilt));
  model=multiply(model,rotationZ(roll));
  model=multiply(model,scaling(size[0],size[1],size[2]));
  gl.uniformMatrix4fv(locations.model,false,model);
  gl.uniform3fv(locations.color,Array.isArray(color)?color:hexColor(color));
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh.position);
  gl.enableVertexAttribArray(locations.position);
  gl.vertexAttribPointer(locations.position,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh.normal);
  gl.enableVertexAttribArray(locations.normal);
  gl.vertexAttribPointer(locations.normal,3,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,mesh.count);
}

const keys=new Set();
let active=false,hasStarted=false,selected=0,stageIndex=0,lastTime=0,messageTimer=0,dragging=false,lastPointerX=0;
let cameraYaw=0,attackFlash=0,exitOpen=false;
const player={x:0,y:0,z:9,vx:0,vz:0,vy:0,grounded:true,health:100,facing:0,attackCooldown:0,invulnerable:0,dodgeCooldown:0,dodgeTimer:0,checkpoint:{x:0,z:9}};
const boss={x:0,y:0,z:-12,vy:0,grounded:true,health:0,maxHealth:0,active:false,boss:true,contactCooldown:1,windup:0,attackTimer:0,skillCooldown:2.5,skill:''};
const puzzle={activated:[false,false,false],step:0,wrongFlash:-1,wrongTimer:0};
let enemies=[];
let enemyProjectiles=[];
let pressed=new Set();
let reinforcementTimer=0,reinforcementWave=0,checkpointIndex=-1;
let damageNumbers=[];
let damageViewMatrix=null,damageProjectionMatrix=null;

function resetStage(index){
  clearDamageNumbers();
  stageIndex=Math.max(0,Math.min(stages.length-1,index));
  selected=stageIndex;
  stageButtons.forEach((button,buttonIndex)=>{
    const isSelected=buttonIndex===stageIndex;
    button.classList.toggle('selected',isSelected);
    button.setAttribute('aria-pressed',String(isSelected));
  });
  startButton.textContent=`${hasStarted?'重新挑戰':'開始'}第 ${stageIndex+1} 關`;
  const stage=stages[stageIndex];
  player.x=0;player.y=0;player.z=9;player.vy=0;player.grounded=true;player.health=100;player.checkpoint={x:0,z:9};
  player.attackCooldown=0;player.invulnerable=0;player.dodgeCooldown=0;player.dodgeTimer=0;cameraYaw=0;
  puzzle.activated=[false,false,false];puzzle.step=0;puzzle.wrongFlash=-1;puzzle.wrongTimer=0;
  enemies=stage.enemies.map((enemy,index)=>({...enemy,y:0,vy:0,grounded:true,leapTimer:0,homeX:enemy.x,homeZ:enemy.z,maxHealth:enemy.health,active:true,slot:index,reinforcement:false,skillCooldown:2+index*1.6,contactCooldown:1.2,windup:0,attackTimer:0,skillEffect:0}));
  enemyProjectiles=[];
  boss.x=0;boss.y=0;boss.z=-12;boss.vy=0;boss.grounded=true;boss.leapTimer=0;boss.homeX=0;boss.homeZ=-12;boss.health=stage.health;boss.maxHealth=stage.health;boss.active=false;boss.contactCooldown=1;boss.windup=0;boss.attackTimer=0;boss.skillCooldown=2.5;boss.skillEffect=0;boss.skill=stage.bossSkill;
  reinforcementTimer=stage.reinforcementInterval;reinforcementWave=0;checkpointIndex=-1;
  exitOpen=false;
  stageNameEl.textContent=stage.name;
  objectiveEl.textContent=stage.hint;
  bossNameEl.textContent=stage.boss;
  updateHud();
  showMessage('沿逐階升高的發光高台跑酷；符文台上的數字提示啟動順序',3.2);
}

function updateHud(){
  const stage=stages[stageIndex];
  const livingEnemies=enemies.filter(enemy=>enemy.active).length;
  healthBar.style.width=`${Math.max(0,player.health)}%`;
  bossBar.style.width=`${Math.max(0,boss.health/stage.health*100)}%`;
  const reinforcementStatus=boss.health>0?`增援 ${reinforcementWave} 波・${Math.ceil(reinforcementTimer)} 秒`:'增援已停止';
  progressEl.textContent=boss.health<=0?'守關者已擊敗　前往出口':boss.active?`${stage.boss}　${Math.ceil(boss.health)} / ${stage.health}　怪物 ${livingEnemies} 隻　${reinforcementStatus}`:`符文 ${puzzle.activated.filter(Boolean).length} / 3　怪物 ${livingEnemies} 隻　${reinforcementStatus}`;
  objectiveEl.textContent=boss.health<=0?'前往光門，按 E 前往下一關':boss.active?`擊敗 ${stage.boss}　｜　${reinforcementStatus}`:`${stage.hint}　｜　下一枚：${nodes[stage.sequence[puzzle.step]]?.label||'完成'}`;
}

function showMessage(text,duration=1.8){
  toastEl.textContent=text;
  toastEl.classList.toggle('visible',Boolean(text));
  messageTimer=duration;
}

function beginStage(index){
  if(glError){showMessage(glError,5);return;}
  selected=index;
  hasStarted=true;
  resetStage(index);
  window.ambientMusic?.start();
  active=true;
  overlay.classList.add('hidden');
}

stageButtons.forEach((button,index)=>button.addEventListener('click',()=>{
  selected=index;
  stageButtons.forEach((item,itemIndex)=>{
    const isSelected=index===itemIndex;
    item.classList.toggle('selected',isSelected);
    item.setAttribute('aria-pressed',String(isSelected));
  });
  startButton.textContent=`開始第 ${index+1} 關`;
}));
startButton.addEventListener('click',()=>beginStage(selected));

window.addEventListener('keydown',event=>{
  const key=event.key.toLowerCase();
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))event.preventDefault();
  if(!keys.has(key))pressed.add(key);
  keys.add(key);
});
window.addEventListener('keyup',event=>keys.delete(event.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();pressed.clear();});
canvas.addEventListener('pointerdown',event=>{
  dragging=true;lastPointerX=event.clientX;canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>{
  if(!dragging)return;
  cameraYaw+=(event.clientX-lastPointerX)*.006;
  lastPointerX=event.clientX;
});
canvas.addEventListener('pointerup',()=>dragging=false);
canvas.addEventListener('pointercancel',()=>dragging=false);
canvas.addEventListener('contextmenu',event=>event.preventDefault());

function resize(){
  if(!gl)return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const width=Math.round(innerWidth*dpr),height=Math.round(innerHeight*dpr);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  gl.viewport(0,0,width,height);
}
window.addEventListener('resize',resize);
resize();

function distanceXZ(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
function gapBetweenPlatforms(a,b){
  const gapX=Math.max(0,Math.abs(a.x-b.x)-(a.w+b.w)*.5);
  const gapZ=Math.max(0,Math.abs(a.z-b.z)-(a.d+b.d)*.5);
  return Math.hypot(gapX,gapZ);
}
function distanceToPlatform(x,z,platform){
  const gapX=Math.max(0,Math.abs(x-platform.x)-platform.w*.5);
  const gapZ=Math.max(0,Math.abs(z-platform.z)-platform.d*.5);
  return Math.hypot(gapX,gapZ);
}
function damagePlayer(amount,message='受到攻擊！'){
  if(player.invulnerable>0||!active)return;
  player.health=Math.max(0,player.health-amount);
  player.invulnerable=.9;
  showMessage(message,1);
  if(player.health<=0)endGame(false);
}
function damageCombatant(target,amount){
  if(!target.active||target.health<=0)return;
  const actualDamage=Math.min(target.health,amount);
  target.health=Math.max(0,target.health-amount);
  addDamageNumber(target,actualDamage);
  window.ambientMusic?.playHit(target.boss?1.4:amount>=30?1.2:1);
  if(target.health>0){
    showMessage('刀刃命中！',.8);
    return;
  }
  target.active=false;
  if(target.boss){
    exitOpen=true;
    player.health=Math.min(100,player.health+15);
    showMessage(`${stages[stageIndex].boss} 已倒下！回復 15 生命`,1.5);
  }else{
    const heal=Math.min(8,100-player.health);
    player.health+=heal;
    showMessage(`${target.name} 已擊敗，回復 ${heal} 生命`,1.5);
  }
}
function addDamageNumber(target,amount){
  const element=document.createElement('span');
  element.className=`damage-number${target.boss?' boss':''}${amount>=30?' heavy':''}`;
  element.textContent=`-${Math.round(amount)}`;
  damageNumbersEl.append(element);
  damageNumbers.push({
    element,
    x:target.x,
    y:target.y+(target.boss?3.2:1.9),
    z:target.z,
    life:.9,
    duration:.9
  });
}
function clearDamageNumbers(){
  for(const number of damageNumbers)number.element.remove();
  damageNumbers=[];
}
function updateDamageNumbers(dt){
  for(let index=damageNumbers.length-1;index>=0;index--){
    const number=damageNumbers[index];
    number.life-=dt;
    if(number.life<=0){
      number.element.remove();
      damageNumbers.splice(index,1);
    }
  }
}
function transformPoint(matrix,point){
  return [
    matrix[0]*point[0]+matrix[4]*point[1]+matrix[8]*point[2]+matrix[12]*point[3],
    matrix[1]*point[0]+matrix[5]*point[1]+matrix[9]*point[2]+matrix[13]*point[3],
    matrix[2]*point[0]+matrix[6]*point[1]+matrix[10]*point[2]+matrix[14]*point[3],
    matrix[3]*point[0]+matrix[7]*point[1]+matrix[11]*point[2]+matrix[15]*point[3]
  ];
}
function renderDamageNumbers(){
  if(!damageViewMatrix||!damageProjectionMatrix)return;
  const rect=canvas.getBoundingClientRect();
  for(const number of damageNumbers){
    const rise=(1-number.life/number.duration)*1.3;
    const cameraPoint=transformPoint(damageViewMatrix,[number.x,number.y+rise,number.z,1]);
    const clipPoint=transformPoint(damageProjectionMatrix,cameraPoint);
    if(clipPoint[3]<=0){
      number.element.style.display='none';
      continue;
    }
    const x=clipPoint[0]/clipPoint[3];
    const y=clipPoint[1]/clipPoint[3];
    const z=clipPoint[2]/clipPoint[3];
    const visible=Math.abs(x)<=1.1&&Math.abs(y)<=1.1&&z>=-1&&z<=1;
    number.element.style.display=visible?'block':'none';
    if(!visible)continue;
    number.element.style.left=`${rect.left+(x+1)*rect.width/2}px`;
    number.element.style.top=`${rect.top+(1-y)*rect.height/2}px`;
    number.element.style.opacity=String(Math.min(1,number.life/.2));
  }
}
function skillPrompt(skill){
  const prompts={
    webShot:'蛛兵吐絲瞄準！移動或閃避',
    silkSpit:'幼獸吐出黏絲！跳開閃避',
    burrowDash:'掘行獸鑽地突襲！拉開距離',
    spearWave:'王城刺擊波！跳躍閃避',
    sealDart:'侍從封印彈鎖定！快閃',
    riftLeap:'裂爪躍襲！閃避或跳開',
    rootSlam:'根脈震地即將爆發！跳躍閃避',
    echoPulse:'回聲脈衝蓄力中！跳躍閃避',
    bladeFan:'絲傀飛刃散射！閃避',
    bloodPulse:'緋紅脈衝蓄力！跳躍閃避'
  };
  return prompts[skill]||'敵人正在蓄力攻擊！';
}
function launchEnemySkill(enemy){
  const speed=enemy.skill==='sealDart'?9:enemy.skill==='spearWave'?7.5:5.7;
  const travel=Math.min(.8,distanceXZ(player,enemy)/speed);
  const targetX=player.x+player.vx*travel,targetZ=player.z+player.vz*travel;
  const dx=targetX-enemy.x,dz=targetZ-enemy.z,distance=Math.hypot(dx,dz)||1;
  const skill=enemy.skill;
  const damageScale=enemy.damageScale||1;
  enemy.attackTimer=.38;
  if(skill==='burrowDash'||skill==='riftLeap'){
    const leap=Math.min(2.4,Math.max(0,distance-1.1));
    enemy.x+=dx/distance*leap;
    enemy.z+=dz/distance*leap;
    enemy.vy=8.1;enemy.grounded=false;enemy.leapTimer=.45;
    enemy.jumpTargetX=targetX;enemy.jumpTargetZ=targetZ;
    enemy.skillEffect=.45;
    if(distance<3.6)damagePlayer(Math.round((enemy.boss?18:12)*damageScale),`${enemy.name||stages[stageIndex].boss} 躍擊命中！`);
    return;
  }
  if(skill==='rootSlam'||skill==='echoPulse'||skill==='bloodPulse'){
    enemy.skillEffect=.65;
    const radius=skill==='bloodPulse'?5.2:4.7;
    if(distance<radius&&player.y<.48)damagePlayer(Math.round((enemy.boss?20:13)*damageScale),`${enemy.name||stages[stageIndex].boss} 的震波命中！`);
    return;
  }
  const shots=skill==='bladeFan'?[-.24,0,.24]:[0];
  shots.forEach(spread=>{
    const angle=Math.atan2(dx,-dz)+spread;
    enemyProjectiles.push({
      x:enemy.x,y:enemy.y+(enemy.boss?1.5:1),z:enemy.z,
      vx:Math.sin(angle)*speed,vy:0,vz:-Math.cos(angle)*speed,
      life:2.6,radius:skill==='silkSpit'?.48:.31,damage:Math.round((enemy.boss?17:10)*damageScale),
      color:skill==='webShot'||skill==='silkSpit'?'#d7c09a':skill==='sealDart'?'#ed879b':'#b99be7',
      skill
    });
  });
}
function updateCombatant(enemy,isBoss,dt){
  if(!enemy.active||enemy.health<=0)return;
  const previousX=enemy.x,previousZ=enemy.z,previousY=enemy.y;
  const dx=player.x-enemy.x,dz=player.z-enemy.z,distance=Math.hypot(dx,dz)||1;
  const ranged=!isBoss&&rangedSkills.has(enemy.skill);
  const enraged=isBoss&&enemy.health/enemy.maxHealth<.4;
  const speed=(isBoss?1.25:1.55)*(1+Math.min(reinforcementWave,5)*.045)*(enraged?1.3:1);
  const reach=isBoss?2.05:1.45;
  const stage=stages[stageIndex];
  const allPlatforms=[...platforms,...stage.parkour];
  const playerPlatform=player.grounded&&player.y>.2?allPlatforms.find(platform=>
    Math.abs(player.y-platform.top)<.16&&Math.abs(player.x-platform.x)<platform.w*.5+.35&&Math.abs(player.z-platform.z)<platform.d*.5+.35
  ):null;
  const currentPlatform=enemy.grounded&&enemy.y>.1?allPlatforms.find(platform=>
    Math.abs(enemy.y-platform.top)<.16&&Math.abs(enemy.x-platform.x)<platform.w*.5+.35&&Math.abs(enemy.z-platform.z)<platform.d*.5+.35
  ):null;
  const samePlatform=Boolean(currentPlatform&&playerPlatform&&Math.abs(currentPlatform.top-playerPlatform.top)<.16);
  const preferredRange=samePlatform?Math.min(1.9,reach*.95):ranged?4.65+(enemy.slot%2)*.45:reach*.88;
  let climbTarget=null;
  if(playerPlatform&&playerPlatform.top>enemy.y+.3){
    let candidates=stage.parkour.filter(platform=>
      platform.top>enemy.y+.25&&platform.top<=playerPlatform.top+.1&&platform.top-enemy.y<=1.55&&
      (!currentPlatform||gapBetweenPlatforms(currentPlatform,platform)<=2.7)
    );
    if(!candidates.length){
      candidates=platforms.filter(platform=>
        platform.top>enemy.y+.25&&platform.top<=playerPlatform.top+.1&&platform.top-enemy.y<=1.55&&
        (!currentPlatform||gapBetweenPlatforms(currentPlatform,platform)<=2.7)
      );
    }
    candidates.sort((a,b)=>
      distanceXZ(a,playerPlatform)+(playerPlatform.top-a.top)*1.6+distanceToPlatform(enemy.x,enemy.z,a)*.2-
      (distanceXZ(b,playerPlatform)+(playerPlatform.top-b.top)*1.6+distanceToPlatform(enemy.x,enemy.z,b)*.2)
    );
    climbTarget=candidates[0]||null;
  }
  let moveX=0,moveZ=0;
  if(!enemy.grounded&&enemy.jumpTargetX!=null&&enemy.jumpTargetZ!=null){
    const targetDX=enemy.jumpTargetX-enemy.x,targetDZ=enemy.jumpTargetZ-enemy.z;
    const targetDistance=Math.hypot(targetDX,targetDZ)||1;
    moveX=targetDX/targetDistance;moveZ=targetDZ/targetDistance;
  }else if(climbTarget){
    if(enemy.grounded&&distanceToPlatform(enemy.x,enemy.z,climbTarget)<=2.65){
      enemy.vy=8.1;enemy.grounded=false;
      enemy.jumpTargetX=climbTarget.x;enemy.jumpTargetZ=climbTarget.z;
    }
    const targetDX=climbTarget.x-enemy.x,targetDZ=climbTarget.z-enemy.z;
    const targetDistance=Math.hypot(targetDX,targetDZ)||1;
    moveX=targetDX/targetDistance;moveZ=targetDZ/targetDistance;
  }else if(ranged){
    if(distance>preferredRange+.65){
      moveX=dx/distance;moveZ=dz/distance;
    }else if(distance<preferredRange-.8){
      moveX=-dx/distance*.78;moveZ=-dz/distance*.78;
    }else{
      const side=enemy.slot%2===0?1:-1;
      moveX=(-dz/distance)*side*.55;moveZ=(dx/distance)*side*.55;
    }
  }else if(distance>preferredRange+.45){
    moveX=dx/distance;moveZ=dz/distance;
  }else if(distance<reach*.58){
    moveX=-dx/distance*.68;moveZ=-dz/distance*.68;
  }else{
    const side=enemy.slot%2===0?1:-1;
    moveX=(-dz/distance)*side*.42;moveZ=(dx/distance)*side*.42;
  }
  let separationX=0,separationZ=0;
  for(const ally of [...enemies,boss]){
    if(ally===enemy||!ally.active)continue;
    const awayX=enemy.x-ally.x,awayZ=enemy.z-ally.z;
    const awayDistance=Math.hypot(awayX,awayZ);
    if(awayDistance>0&&awayDistance<2.1){
      const force=(2.1-awayDistance)/2.1;
      separationX+=awayX/awayDistance*force;
      separationZ+=awayZ/awayDistance*force;
    }
  }
  moveX+=separationX*1.1;moveZ+=separationZ*1.1;
  const moveLength=Math.hypot(moveX,moveZ);
  if(moveLength>1){moveX/=moveLength;moveZ/=moveLength;}
  const movementSpeed=!enemy.grounded&&enemy.jumpTargetX!=null?Math.max(speed,4.2):speed;
  enemy.x+=moveX*movementSpeed*dt;
  enemy.z+=moveZ*movementSpeed*dt;
  const leapBoost=enemy.leapTimer>0?2.45:1;
  enemy.x=previousX+(enemy.x-previousX)*leapBoost;
  enemy.z=previousZ+(enemy.z-previousZ)*leapBoost;
  if(samePlatform&&enemy.grounded){
    enemy.x=Math.max(playerPlatform.x-playerPlatform.w*.5+.45,Math.min(playerPlatform.x+playerPlatform.w*.5-.45,enemy.x));
    enemy.z=Math.max(playerPlatform.z-playerPlatform.d*.5+.45,Math.min(playerPlatform.z+playerPlatform.d*.5-.45,enemy.z));
  }
  if(enemy.grounded&&enemy.y>.1){
    const supported=allPlatforms.some(platform=>
      Math.abs(enemy.y-platform.top)<.16&&Math.abs(enemy.x-platform.x)<platform.w*.5+.35&&Math.abs(enemy.z-platform.z)<platform.d*.5+.35
    );
    if(!supported){enemy.grounded=false;enemy.vy=0;}
  }
  const currentDistance=Math.hypot(player.x-enemy.x,player.z-enemy.z)||1;
  enemy.leapTimer=Math.max(0,(enemy.leapTimer||0)-dt);
  if(!enemy.grounded){
    enemy.vy-=19*dt;enemy.y+=enemy.vy*dt;
    let landing=enemy.y<=0?0:null;
    for(const platform of allPlatforms){
      const within=Math.abs(enemy.x-platform.x)<platform.w*.5+.35&&Math.abs(enemy.z-platform.z)<platform.d*.5+.35;
      if(within&&previousY>=platform.top&&enemy.y<=platform.top&&(landing===null||platform.top>landing))landing=platform.top;
    }
    if(landing!==null){
      enemy.y=landing;enemy.vy=0;enemy.grounded=true;
      enemy.jumpTargetX=null;enemy.jumpTargetZ=null;
    }
    if(enemy.y<-.9){
      enemy.x=enemy.homeX??0;enemy.z=enemy.homeZ??-10;enemy.y=0;enemy.vy=0;enemy.grounded=true;
    }
  }
  enemy.x=Math.max(-14.5,Math.min(14.5,enemy.x));
  enemy.z=Math.max(-14.5,Math.min(12.5,enemy.z));
  enemy.contactCooldown=Math.max(0,enemy.contactCooldown-dt);
  if(currentDistance<reach&&enemy.contactCooldown<=0){
    enemy.contactCooldown=isBoss?(enraged?1.05:1.5):1.8;
    damagePlayer(Math.round((isBoss?16:8)*(enemy.damageScale||1)),`${enemy.name||stages[stageIndex].boss} 近身攻擊命中！`);
  }
  enemy.skillCooldown-=dt;
  if(enemy.skillCooldown<=0&&currentDistance<(isBoss?10:ranged?8:6.5)&&enemy.windup<=0){
    enemy.windup=isBoss?(enraged?.56:enemy.health/enemy.maxHealth<.7?.7:.82):enemy.reinforcement?Math.max(.46,.68-reinforcementWave*.025):.68;
    const bossPhase=isBoss&&enemy.health/enemy.maxHealth<.4 ? .68 : isBoss&&enemy.health/enemy.maxHealth<.7 ? .82 : 1;
    enemy.skillCooldown=(isBoss?3.8:ranged?5.8:5.1)*bossPhase*Math.max(.72,1-reinforcementWave*.045);
    showMessage(enraged?`${enemy.name||stages[stageIndex].boss} 狂暴了！${skillPrompt(enemy.skill)}`:skillPrompt(enemy.skill),1.4);
  }
  if(enemy.windup>0){
    enemy.windup-=dt;
    if(enemy.windup<=0)launchEnemySkill(enemy);
  }
  enemy.attackTimer=Math.max(0,enemy.attackTimer-dt);
  enemy.skillEffect=Math.max(0,(enemy.skillEffect||0)-dt);
}
function spawnReinforcements(){
  const stage=stages[stageIndex];
  enemies=enemies.filter(enemy=>enemy.active);
  const alive=enemies.length;
  const capacity=(stage.reinforcementCap||Math.min(6,stage.enemies.length+3))-alive;
  if(capacity<=0)return 0;
  reinforcementWave++;
  const count=Math.min(capacity,Math.min(3,1+Math.floor((reinforcementWave-1)/2)));
  for(let i=0;i<count;i++){
    const template=stage.enemies[(reinforcementWave+i-1)%stage.enemies.length];
    const point=reinforcementSpawnPoints
      .map((spawn,index)=>({spawn,index,distance:distanceXZ(player,spawn)}))
      .sort((a,b)=>b.distance-a.distance)[(reinforcementWave+i)%2]?.spawn||reinforcementSpawnPoints[(reinforcementWave+i)%reinforcementSpawnPoints.length];
    const scale=1+Math.min(reinforcementWave,4)*.06;
    enemies.push({
      ...template,name:`增援・${template.name}`,x:point.x,z:point.z,y:0,
      health:Math.round(template.health*scale),maxHealth:Math.round(template.health*scale),
      active:true,slot:enemies.length,reinforcement:true,
      damageScale:scale,
      homeX:point.x,homeZ:point.z,vy:0,grounded:true,leapTimer:0,
      skillCooldown:2.4+i*1.7,contactCooldown:1.4,windup:0,attackTimer:0,skillEffect:0
    });
  }
  return count;
}
function updateReinforcements(dt){
  if(boss.health<=0)return;
  reinforcementTimer-=dt;
  if(reinforcementTimer>0)return;
  const stage=stages[stageIndex];
  const count=spawnReinforcements();
  reinforcementTimer=stage.reinforcementInterval;
  if(count>0)showMessage(`第 ${reinforcementWave} 波增援抵達！又有 ${count} 隻怪物加入`,2);
  else showMessage(`第 ${reinforcementWave+1} 波增援正在集結，先擊退場上怪物`,1.5);
}
function updateEnemyProjectiles(dt){
  for(let i=enemyProjectiles.length-1;i>=0;i--){
    const projectile=enemyProjectiles[i];
    projectile.x+=projectile.vx*dt;
    projectile.y+=projectile.vy*dt;
    projectile.z+=projectile.vz*dt;
    projectile.life-=dt;
    if(Math.hypot(projectile.x-player.x,projectile.z-player.z)<projectile.radius+.55&&Math.abs(projectile.y-player.y-1)<1.45){
      damagePlayer(projectile.damage,'敵方遠程技能命中！');
      enemyProjectiles.splice(i,1);
    }else if(projectile.life<=0||Math.abs(projectile.x)>18||Math.abs(projectile.z)>18){
      enemyProjectiles.splice(i,1);
    }
  }
}
function update(dt){
  if(!active)return;
  puzzle.wrongTimer=Math.max(0,puzzle.wrongTimer-dt);
  if(puzzle.wrongTimer===0)puzzle.wrongFlash=-1;
  const forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
  const side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
  const length=Math.hypot(forward,side)||1;
  const f=forward/length,s=side/length,speed=6.4;
  const previousX=player.x,previousZ=player.z;
  player.x+=(Math.cos(cameraYaw)*s+Math.sin(cameraYaw)*f)*speed*dt;
  player.z+=(Math.sin(cameraYaw)*s-Math.cos(cameraYaw)*f)*speed*dt;
  if(pressed.has('l')&&player.dodgeCooldown<=0){
    player.dodgeTimer=.28;player.dodgeCooldown=1.1;player.invulnerable=.5;
    showMessage('閃避！短暫無敵',.7);
  }
  if(player.dodgeTimer>0){
    player.x+=Math.sin(player.facing)*13*dt;
    player.z-=Math.cos(player.facing)*13*dt;
    player.dodgeTimer=Math.max(0,player.dodgeTimer-dt);
  }
  player.x=Math.max(-15,Math.min(15,player.x));
  player.z=Math.max(-15,Math.min(13,player.z));
  player.vx=dt?(player.x-previousX)/dt:0;
  player.vz=dt?(player.z-previousZ)/dt:0;
  player.dodgeCooldown=Math.max(0,player.dodgeCooldown-dt);
  if(forward||side)player.facing=Math.atan2(-Math.sin(cameraYaw)*s-Math.cos(cameraYaw)*f,Math.cos(cameraYaw)*s-Math.sin(cameraYaw)*f);

  if(pressed.has(' ')&&player.grounded){player.vy=8.1;player.grounded=false;}
  const previousY=player.y;
  player.vy-=19*dt;player.y+=player.vy*dt;player.grounded=false;
  let landing=player.y<=0?0:null;
  for(const platform of [...platforms,...stages[stageIndex].parkour]){
    const within=Math.abs(player.x-platform.x)<platform.w*.5+.35&&Math.abs(player.z-platform.z)<platform.d*.5+.35;
    if(within&&previousY>=platform.top&&player.y<=platform.top&&(landing===null||platform.top>landing)){
      landing=platform.top;
      if(platform.checkpoint&&player.y>=platform.top-.1&&checkpointIndex!==platform.z){
        checkpointIndex=platform.z;
        const firstMark=stages[stageIndex].floorMarks[0];
        player.checkpoint={x:platform.x,z:firstMark.z+firstMark.d*.5+.45};
        showMessage('抵達安全踏台！檢查點已更新',1.4);
      }
    }
  }
  if(landing!==null){player.y=landing;player.vy=0;player.grounded=true;}
  if(player.y<-.9){
    player.x=player.checkpoint.x;player.z=player.checkpoint.z;player.y=0;player.vy=0;player.grounded=true;
    player.health=Math.max(1,player.health-12);player.invulnerable=1.2;
    showMessage('墜入深谷！已回到最近檢查點，損失 12 生命',2);
  }

  if(pressed.has('j')&&player.attackCooldown<=0){
    player.attackCooldown=.36;attackFlash=.24;
    const targets=enemies.filter(enemy=>enemy.active&&enemy.health>0);
    if(boss.active&&boss.health>0)targets.push(boss);
    const target=targets.sort((a,b)=>distanceXZ(player,a)-distanceXZ(player,b))[0];
    if(target&&distanceXZ(player,target)<2.85){
      damageCombatant(target,target.boss?42:38);
    }else{
      showMessage('揮刀落空，靠近守關者再攻擊',.9);
    }
  }
  if(pressed.has('e'))interact();

  player.attackCooldown=Math.max(0,player.attackCooldown-dt);
  player.invulnerable=Math.max(0,player.invulnerable-dt);
  attackFlash=Math.max(0,attackFlash-dt);

  enemies.forEach(enemy=>updateCombatant(enemy,false,dt));
  if(boss.active&&boss.health>0)updateCombatant(boss,true,dt);
  updateEnemyProjectiles(dt);
  updateReinforcements(dt);
  updateHud();
  messageTimer-=dt;
  if(messageTimer<=0)toastEl.classList.remove('visible');
}

function interact(){
  if(boss.health<=0){
    if(distanceXZ(player,{x:0,z:-15})<2.8){
      if(stageIndex===stages.length-1)endGame(true);
      else{resetStage(stageIndex+1);}
    }else showMessage('前往光門，按 E 前往下一關',1.2);
    return;
  }
  if(boss.active){showMessage('守關者仍在戰鬥中！',1);return;}
  let closest=-1,shortest=Infinity;
  nodes.forEach((node,index)=>{
    const d=Math.hypot(player.x-node.x,player.z-node.z,player.y-node.top);
    if(d<shortest){shortest=d;closest=index;}
  });
  if(closest<0||shortest>2.65){showMessage('靠近發光符文台，按 E 啟動',1);return;}
  const stage=stages[stageIndex],expected=stage.sequence[puzzle.step];
  if(closest!==expected){
    puzzle.activated=[false,false,false];puzzle.step=0;
    puzzle.wrongFlash=closest;puzzle.wrongTimer=.8;
    showMessage(`共鳴錯誤！${stage.hint}`,2);
    updateHud();return;
  }
  puzzle.activated[closest]=true;puzzle.step++;
  if(puzzle.step===nodes.length){
    boss.active=true;
    showMessage(`${stage.boss} 現身！按 J 攻擊，留意蓄力閃避`,2.5);
  }else{
    showMessage(`${nodes[closest].label}符文已啟動`,1.3);
  }
  updateHud();
}

function endGame(won){
  active=false;overlay.classList.remove('hidden');
  eyebrowEl.textContent=won?'四關試煉完成':'緋刃倒下';
  titleEl.textContent=won?'緋紅王座已平息':'再次挑戰';
  startButton.textContent=`重新挑戰第 ${selected+1} 關`;
}

function drawCharacter(position,scale,color,kind,facing=0,attacking=false,windup=0){
  const [x,y,z]=position;
  const height=scale;
  drawMesh(cube,[x,y+height*.48,z],[height*.52,height*.5,height*.34],color,facing);
  drawMesh(sphere,[x,y+height*.88,z],[height*.34,height*.32,height*.34],kind===0?'#d8c6b6':color,facing);
  drawMesh(cone,[x,y+height*1.12,z],[height*.75,height*.38,height*.65],kind===2?'#e7c7a6':kind===3?'#ed5267':'#6a2636',facing);
  drawMesh(cube,[x-height*.19,y+height*.22,z],[height*.16,height*.48,height*.17],kind===0?'#29141b':'#24151d',facing,0,Math.sin(performance.now()/180)*.12);
  drawMesh(cube,[x+height*.19,y+height*.22,z],[height*.16,height*.48,height*.17],kind===0?'#29141b':'#24151d',facing,0,-Math.sin(performance.now()/180)*.12);
  drawMesh(cube,[x+Math.sin(facing)*height*.38,y+height*.66,z-Math.cos(facing)*height*.38],[height*.1,height*.92,height*.1],attacking?'#fff0dd':'#c8d1d1',facing,0,-.12);
  drawMesh(cube,[x,y+height*.83,z-Math.cos(facing)*height*.24],[height*.055,height*1.15,height*.07],attacking?'#fff3d4':'#d6b8ad',facing,0,-.38);
  if(kind===1){
    drawMesh(sphere,[x-height*.29,y+height*.73,z],[height*.42,height*.52,height*.42],'#9582ca',facing);
    drawMesh(cone,[x+height*.3,y+height*.84,z],[height*.22,height*.7,height*.22],'#a58cdb',0,0,-.3);
    drawMesh(cone,[x-height*.3,y+height*.84,z],[height*.22,height*.7,height*.22],'#a58cdb',0,0,.3);
  }else if(kind===2){
    drawMesh(cone,[x-height*.28,y+height*1.14,z],[height*.25,height*.6,height*.25],'#d5a28d',0,0,.4);
    drawMesh(cone,[x+height*.28,y+height*1.14,z],[height*.25,height*.6,height*.25],'#d5a28d',0,0,-.4);
    drawMesh(cube,[x,y+height*.52,z+height*.2],[height*.85,height*.28,height*.15],'#a2394a',facing);
  }else if(kind===3){
    for(const side of [-1,1])drawMesh(cone,[x+side*height*.22,y+height*1.18,z],[height*.22,height*.68,height*.22],'#f0c497',0,0,side*.34);
    drawMesh(sphere,[x,y+height*.9,z],[height*.2,height*.09,height*.06],'#ffb35e',facing);
  }else{
    for(const side of [-1,1])drawMesh(cube,[x+side*height*.29,y+height*.52,z],[height*.16,height*.66,height*.17],'#8c2c3b',facing,side*.35);
  }
  if(windup>0){
    const pulse=.88+Math.sin(performance.now()/55)*.12;
    drawPulseRing(x,z,Math.max(.75,height*.72)*pulse,'#ee485e',y+.12);
  }
}

function drawPulseRing(x,z,radius,color,y=.14){
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    drawMesh(sphere,[x+Math.cos(angle)*radius,y,z+Math.sin(angle)*radius],[.14,.065,.14],color);
  }
}

function drawEnemy(enemy){
  if(!enemy.active)return;
  const {x,y,z,form,windup,skillEffect=0}=enemy;
  const facing=Math.atan2(player.x-x,-(player.z-z));
  const palette={
    rootSpider:['#465b39','#d8bc71'],
    silkLarva:['#987452','#e8c295'],
    caveDigger:['#57496e','#b9a2df'],
    silkKnight:['#583640','#e1b4a0'],
    maskedPage:['#8e384b','#f0b5ac'],
    riftClaw:['#551c32','#ff7180']
  }[form]||['#673142','#f2a4ac'];
  const at=(sx,sy,sz)=>[
    x+Math.cos(facing)*sx+Math.sin(facing)*sz,
    y+sy,
    z+Math.sin(facing)*sx-Math.cos(facing)*sz
  ];

  if(form==='rootSpider'){
    drawMesh(sphere,at(0,.42,0),[.7,.35,.9],palette[0],facing);
    drawMesh(sphere,at(0,.42,-.58),[.34,.3,.3],palette[0],facing);
    for(const side of [-1,1]){
      for(const row of [-1,0,1]){
        drawMesh(cube,at(side*.53,.23,row*.42),[.13,.14,.82],palette[0],facing,side*-.24,row*.12);
      }
      drawMesh(sphere,at(side*.14,.55,-.77),[.1,.1,.08],palette[1],facing);
    }
  }else if(form==='silkLarva'){
    for(let i=0;i<3;i++)drawMesh(sphere,at(0,.42,.42-i*.42),[.42-i*.035,.35,.43],i===0?palette[1]:palette[0],facing);
    drawMesh(cone,at(0,.68,-.65),[.17,.35,.17],palette[0],facing,0,Math.PI);
    for(const side of [-1,1])drawMesh(sphere,at(side*.2,.5,-.84),[.065,.07,.06],'#f4d786',facing);
  }else{
    const bodyScale=form==='riftClaw'?1.35:form==='silkKnight'?1.3:1.15;
    drawCharacter([x,y,z],bodyScale,palette[0],4,facing,false,windup);
    if(form==='caveDigger'){
      drawMesh(cone,at(0,.8,-.72),[.24,.82,.24],palette[1],facing,Math.PI/2);
      for(const side of [-1,1])drawMesh(cone,at(side*.38,.48,-.4),[.2,.62,.2],palette[1],facing,0,side*.4);
      drawMesh(cube,at(0,.28,.05),[.96,.28,.78],'#312b42',facing);
    }else if(form==='silkKnight'){
      drawMesh(cube,at(0,.78,0),[.95,.72,.48],'#a4525e',facing);
      drawMesh(cone,at(0,1.52,0),[.24,.5,.24],palette[1],facing);
      drawMesh(cube,at(.63,.69,-.48),[.11,1.15,.12],'#f0d7b4',facing,0,-.18);
      drawMesh(cube,at(.63,1.25,-.48),[.2,.48,.08],'#f0d7b4',facing);
    }else if(form==='maskedPage'){
      drawMesh(sphere,at(0,1.05,-.3),[.31,.34,.19],'#f1d0b5',facing);
      drawMesh(cube,at(0,1.04,-.5),[.36,.1,.06],'#36232b',facing);
      drawMesh(cone,at(0,1.52,.05),[.55,.62,.55],palette[1],facing);
      for(const side of [-1,1]){
        drawMesh(cube,at(side*.68,.48,0),[.14,.86,.48],palette[1],facing,side*.22);
        drawMesh(cone,at(side*.32,1.16,-.28),[.14,.34,.14],'#ffd3bf',facing);
      }
    }else if(form==='riftClaw'){
      drawMesh(sphere,at(0,1.04,-.17),[.27,.28,.27],'#e8c4ac',facing);
      for(const side of [-1,1]){
        for(const row of [-1,1]){
          drawMesh(cube,at(side*.61,.76,row*.34),[.18,.92,.19],palette[1],facing,side*.42,row*-.45);
          drawMesh(cone,at(side*.78,.32,row*.48),[.14,.55,.14],'#ffb0a0',facing,0,side*.32);
        }
      }
      drawMesh(cone,at(0,1.6,.02),[.22,.58,.22],palette[1],facing);
    }
  }
  const width=.9*(enemy.health/enemy.maxHealth);
  drawMesh(cube,[x,y+1.92,z],[1,.09,.08],'#261820',facing);
  if(width>0)drawMesh(cube,[x-(1-width)*.45,y+1.93,z-.015],[width,.06,.09],palette[1],facing);
  if(windup>0){
    const pulse=.8+Math.sin(performance.now()/50)*.2;
    if(form==='rootSpider'||form==='silkLarva')drawPulseRing(x,z,1.45*pulse,'#ee485e',.12);
  }
  if(skillEffect>0){
    const radius=enemy.skill==='burrowDash'||enemy.skill==='riftLeap'?1.1+(1-skillEffect)*1.8:1.6+(1-skillEffect)*3.2;
    drawPulseRing(x,z,radius,'#ff8490');
  }
}

function drawEnemyProjectiles(){
  enemyProjectiles.forEach(projectile=>{
    const pulse=1+Math.sin(performance.now()/75)*.12;
    drawMesh(projectile.skill==='spearWave'||projectile.skill==='bladeFan'?cone:sphere,
      [projectile.x,projectile.y,projectile.z],
      [projectile.radius*pulse,projectile.radius*pulse,projectile.radius*1.7*pulse],
      projectile.color,Math.atan2(projectile.vx,-projectile.vz),Math.PI/2);
  });
}

function drawRuneNumber(number,x,y,z,color){
  const horizontal=[.25,.065,.055],vertical=[.065,.23,.055];
  const segments={
    top:[0,.22,0,horizontal],
    middle:[0,0,0,horizontal],
    bottom:[0,-.22,0,horizontal],
    upperLeft:[-.12,.11,0,vertical],
    upperRight:[.12,.11,0,vertical],
    lowerLeft:[-.12,-.11,0,vertical],
    lowerRight:[.12,-.11,0,vertical]
  };
  const digits={1:['upperRight','lowerRight'],2:['top','upperRight','middle','lowerLeft','bottom'],3:['top','upperRight','middle','lowerRight','bottom']};
  for(const name of digits[number]||[]){
    const [dx,dy,dz,size]=segments[name];
    drawMesh(cube,[x+dx,y+dy,z+dz],size,color);
  }
}

function drawParkourCourse(stage){
  const pulse=.82+Math.sin(performance.now()/240)*.12;
  for(const mark of stage.floorMarks){
    drawMesh(cube,[mark.x,.006,mark.z],[mark.w,.012,mark.d],'#211b25');
    drawMesh(cube,[mark.x,.014,mark.z],[mark.w*.98,.012,.08],stage.floorColor);
    for(let x=-13.5;x<=13.5;x+=1.8){
      drawMesh(cube,[x,.02,mark.z],[.045,.012,mark.d*.72],stageIndex===2?'#58303a':'#342b36',0,0,.12);
      if(Math.round(x)%4===0){
        drawMesh(sphere,[x,.045,mark.z],[.09*pulse,.045,.09*pulse],stage.floorColor);
      }
    }
  }

  stage.parkour.forEach((stone,index)=>{
    const checkpoint=stone.checkpoint&&checkpointIndex===stone.z;
    const trim=checkpoint?'#fff0c1':stage.accent;
    drawMesh(cube,[stone.x,stone.top*.4,stone.z],[stone.w*.58,stone.top*.8,stone.d*.58],stageIndex===1?'#332b42':'#30232a');
    for(const side of [-1,1]){
      for(const depth of [-1,1]){
        drawMesh(cube,[stone.x+side*(stone.w*.4),stone.top*.48,stone.z+depth*(stone.d*.36)],[.18,stone.top*.96,.18],stageIndex===1?'#473c58':'#49323a');
        drawMesh(cube,[stone.x+side*(stone.w*.4),stone.top*.73,stone.z+depth*(stone.d*.36)],[.24,.12,.24],stage.accent);
      }
    }
    drawMesh(cube,[stone.x,stone.top-.14,stone.z],[stone.w,.28,stone.d],stageIndex===0?'#394832':stageIndex===1?'#423751':stageIndex===2?'#49313a':'#512432');
    drawMesh(cube,[stone.x,stone.top+.012,stone.z],[stone.w*.9,.035,stone.d*.9],trim);
    for(const side of [-1,1]){
      drawMesh(cube,[stone.x+side*(stone.w*.38),stone.top+.055,stone.z],[.1,.07,stone.d*.84],stage.accent);
      drawMesh(cube,[stone.x,stone.top+.055,stone.z+side*(stone.d*.38)],[stone.w*.84,.07,.1],stage.accent);
    }
    for(let n=0;n<6;n++){
      const angle=n*Math.PI/3+performance.now()/1800;
      drawMesh(sphere,[stone.x+Math.cos(angle)*.34,stone.top+.12,stone.z+Math.sin(angle)*.34],[.055,.055,.055],checkpoint?'#fff0c1':stage.accent);
    }
    drawMesh(cone,[stone.x,stone.top+.34+Math.sin(performance.now()/330+index)*.04,stone.z],[.23,.38,.23],trim,performance.now()/1000);
    if(index===0){
      drawMesh(cube,[stone.x,stone.top+.58,stone.z],[.18,.24,.14],checkpoint?'#fff0c1':'#d7c7ca');
      drawMesh(cube,[stone.x,stone.top+.58,stone.z],[.39,.08,.14],checkpoint?'#fff0c1':'#d7c7ca');
    }
  });
}

function drawScene(){
  if(!gl||!program)return;
  resize();
  const stage=stages[stageIndex];
  gl.useProgram(program);
  gl.clearColor(stage.theme[0],stage.theme[1],stage.theme[2],1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const aspect=canvas.width/canvas.height;
  const direction=[Math.sin(cameraYaw),0,-Math.cos(cameraYaw)];
  const eye=[player.x-direction[0]*8,player.y+4.4,player.z-direction[2]*8];
  const target=[player.x+direction[0]*.9,player.y+1.15,player.z+direction[2]*.9];
  damageViewMatrix=lookAt(eye,target,[0,1,0]);
  damageProjectionMatrix=perspective(Math.PI/3,aspect,.1,100);
  gl.uniformMatrix4fv(locations.view,false,damageViewMatrix);
  gl.uniformMatrix4fv(locations.projection,false,damageProjectionMatrix);
  gl.uniform3fv(locations.light,[-.5,1,.35]);
  gl.uniform3fv(locations.eye,eye);

  drawMesh(cube,[0,-.3,0],[32,.6,32],stageIndex===0?'#14211b':stageIndex===1?'#171421':stageIndex===2?'#21171d':'#291016');
  for(let line=-14;line<=14;line+=2){
    drawMesh(cube,[line,.008,0],[.025,.018,29],'#42313a');
    drawMesh(cube,[0,.009,line],[29,.018,.025],'#42313a');
  }
  drawParkourCourse(stage);
  drawMesh(cube,[0,.04,-15],[30,.08,.18],stage.accent);
  const pillarColor=stageIndex===0?'#27362b':stageIndex===1?'#282331':stageIndex===2?'#35252a':'#401721';
  for(const x of [-13,-8,8,13])for(const z of [-12,0,11]){
    drawMesh(cube,[x,1.3,z],[.65,2.6,.65],pillarColor);
    drawMesh(cone,[x,2.9,z],[1.05,.8,1.05],stageIndex===0?'#344934':stage.accent);
  }
  if(stageIndex===1){
    for(let i=0;i<9;i++){
      const x=-12+i*3;
      drawMesh(cone,[x,.4,-13],[1.1,1.6,1.1],i%2?'#4b3560':'#766091',0,0,Math.PI);
      drawMesh(cone,[x,.7,12],[1.2,2.2,1.2],'#32283e');
    }
  }else if(stageIndex===2){
    for(let i=0;i<7;i++){
      const x=-12+i*4;
      drawMesh(cube,[x,2,-13],[1.6,4,1.5],'#30232a');
      drawMesh(cone,[x,4.2,-13],[2,1.1,1.9],'#51343a');
    }
  }else if(stageIndex===3){
    for(let i=0;i<8;i++){
      const x=-13+i*3.7,z=-13;
      drawMesh(cone,[x,.9,z],[1.2,3,1.2],'#6b1d2c',0,0,Math.PI);
      drawMesh(sphere,[x,.1,z],[1.2,.12,1.2],'#b6334a');
    }
  }else{
    for(const x of [-12,-9,9,12]){
      drawMesh(cube,[x,1,-13],[.45,2,.45],'#263a2d');
      drawMesh(cone,[x,2.1,-13],[1.8,2.4,1.8],'#243d2b');
    }
  }

  platforms.forEach((platform,index)=>{
    const activated=puzzle.activated[index];
    const order=stage.sequence.indexOf(index)+1;
    const isNext=puzzle.step<nodes.length&&stage.sequence[puzzle.step]===index;
    const runeColor=puzzle.wrongFlash===index?'#ff5363':activated?'#fff0d9':isNext?'#fff0b0':stage.accent;
    drawMesh(cube,[platform.x,platform.top-.14,platform.z],[platform.w,.28,platform.d],activated?stage.accent:'#46323a');
    drawMesh(cube,[platform.x,platform.top+.015,platform.z],[platform.w*.92,.035,platform.d*.92],activated?'#efd2c1':isNext?stage.accent:'#a44b57');
    const runeY=platform.top+.55+Math.sin(performance.now()/(isNext?220:360)+index)*.08;
    drawMesh(cube,[platform.x,platform.top+.14,platform.z],[platform.w*.55,.18,platform.d*.55],activated?'#80635a':isNext?'#71515a':'#392c34');
    drawMesh(cone,[nodes[index].x,runeY,nodes[index].z],[isNext?.7:.62,isNext?.9:.8,isNext?.7:.62],runeColor,performance.now()/900);
    drawMesh(sphere,[nodes[index].x,runeY+.3,nodes[index].z],[isNext?.24:.18,isNext?.24:.18,isNext?.24:.18],activated?'#fff4d0':runeColor);
    drawRuneNumber(order,platform.x,platform.top+.76,platform.z+platform.d*.28,runeColor);
    if(isNext){
      drawMesh(cone,[nodes[index].x,platform.top+1.25,nodes[index].z],[.16,.52,.16],stage.accent,0,0,Math.PI);
    }
    if(!activated)drawMesh(cube,[platform.x,platform.top+.035,platform.z],[platform.w+.09,.025,platform.d+.09],stage.accent);
  });

  drawMesh(cube,[0,.08,-15],[2.3,.16,.28],exitOpen?'#ffe2cb':'#482b35');
  drawMesh(cube,[0,1.35,-15],[.16,2.6,.2],exitOpen?'#f2a3a4':'#76535b');
  drawMesh(cube,[-.9,.8,-15],[.16,1.6,.2],exitOpen?'#f2a3a4':'#76535b');
  drawMesh(cube,[.9,.8,-15],[.16,1.6,.2],exitOpen?'#f2a3a4':'#76535b');
  if(exitOpen)drawMesh(sphere,[0,1,-15],[.58,.85,.16],'#e9a1aa');

  enemies.forEach(drawEnemy);
  drawEnemyProjectiles();
  if(boss.active&&boss.health>0){
    const scale=stageIndex===3?2.45:stageIndex===2?2.2:1.95;
    drawCharacter([boss.x,boss.y,boss.z],scale,stageIndex===1?'#54466d':stageIndex===0?'#495b3f':stageIndex===2?'#553440':'#712032',stage.form,boss.x-player.x<0?Math.PI:0,false,boss.windup);
    if(boss.skillEffect>0){
      const radius=2+(1-boss.skillEffect)*4.5;
      drawPulseRing(boss.x,boss.z,radius,'#ff6878');
    }
  }
  drawCharacter([player.x,player.y,player.z],1.45,player.invulnerable>0?'#d8c6b6':'#34202a',0,player.facing,attackFlash>0,0);
  if(attackFlash>0){
    const slashX=player.x+Math.sin(player.facing)*1.25,slashZ=player.z-Math.cos(player.facing)*1.25;
    drawMesh(cube,[slashX,player.y+1,slashZ],[.11,2,.12],'#ffe5cf',player.facing,0,-.7);
  }
}

function frame(now){
  const dt=Math.min(.04,Math.max(0,(now-lastTime)/1000||0));
  lastTime=now;
  updateDamageNumbers(dt);
  update(dt);
  drawScene();
  renderDamageNumbers();
  pressed.clear();
  requestAnimationFrame(frame);
}

if(glError){
  showMessage(glError,8);
}
resetStage(0);
requestAnimationFrame(frame);
