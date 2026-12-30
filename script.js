import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b7d8);
scene.fog = new THREE.Fog(0x87b7d8, 38, 90);
const camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .1, 150);
camera.position.set(0, 19, 25);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.insertBefore(renderer.domElement, document.body.firstChild);

scene.add(new THREE.HemisphereLight(0xffffff,0x31552b,2.0));
const sun = new THREE.DirectionalLight(0xffffff,2.2);
sun.position.set(-12,25,12); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const grassMat = new THREE.MeshStandardMaterial({color:0x238344,roughness:1});
const pitch = new THREE.Mesh(new THREE.PlaneGeometry(24,38),grassMat);
pitch.rotation.x=-Math.PI/2; pitch.receiveShadow=true; scene.add(pitch);
for(let i=0;i<10;i++){
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(24,3.8),new THREE.MeshStandardMaterial({color:i%2?0x278b49:0x218044}));
  stripe.rotation.x=-Math.PI/2; stripe.position.set(0,.012,-17.1+i*3.8); scene.add(stripe);
}
function line(x,z,w,h){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xffffff}));
 m.rotation.x=-Math.PI/2;m.position.set(x,.035,z);scene.add(m);
}
line(0,0,24,.12); line(0,-18,24,.12); line(0,18,24,.12); line(-12,0,.12,36); line(12,0,.12,36);
const circle=new THREE.Mesh(new THREE.RingGeometry(3.8,3.92,64),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));
circle.rotation.x=-Math.PI/2;circle.position.y=.04;scene.add(circle);
const spot=new THREE.Mesh(new THREE.CircleGeometry(.12,20),new THREE.MeshBasicMaterial({color:0xffffff}));
spot.rotation.x=-Math.PI/2;spot.position.y=.05;scene.add(spot);
function box(w,h,d,color,x,y,z){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color}));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
}
function goal(z,dir){
 box(7,.15,.25,0xffffff,0,1.5,z);
 box(.15,3,.25,0xffffff,-3.5,0,z);
 box(.15,3,.25,0xffffff,3.5,0,z);
 for(let i=0;i<8;i++)box(.035,2.8,.035,0xffffff,-3.4+i*.97,1.4,z+dir*.55);
 for(let i=0;i<4;i++)box(6.8,.035,.035,0xffffff,0,.3+i*.7,z+dir*.55);
}
goal(-18.7,-1); goal(18.7,1);
const standsMat=new THREE.MeshStandardMaterial({color:0x26394a});
for(const side of [-1,1]){
 for(let row=0;row<3;row++){
  const stand=box(25,.7,2.2,standsMat,0,.35+row*.72,side*(21+row*1.4));
  stand.rotation.x=side*.08;
 }
 for(let i=0;i<28;i++){
  const colors=[0xd6dce4,0xef3340,0x333f50,0xf3c969];
  const fan=new THREE.Mesh(new THREE.SphereGeometry(.13,8,8),new THREE.MeshStandardMaterial({color:colors[i%4]}));
  fan.position.set(-11+(i%14)*1.7,1.2+Math.floor(i/14)*.65,side*21.2);scene.add(fan);
 }
}
function player(color,x,z){
 const group=new THREE.Group();
 const shirt=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,.9,12),new THREE.MeshStandardMaterial({color}));
 shirt.position.y=1.25;shirt.castShadow=true;group.add(shirt);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,12),new THREE.MeshStandardMaterial({color:0xd9a47c}));
 head.position.y=1.92;head.castShadow=true;group.add(head);
 const shorts=new THREE.Mesh(new THREE.CylinderGeometry(.35,.38,.38,10),new THREE.MeshStandardMaterial({color:0x202735}));
 shorts.position.y=.62;group.add(shorts);
 for(const s of [-1,1]){
  const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.55,8),new THREE.MeshStandardMaterial({color:0xffffff}));
  leg.position.set(s*.2,.25,0);group.add(leg);
 }
 group.position.set(x,0,z);scene.add(group);return group;
}
const user=player(0xc91d32,0,10);
const teammates=[player(0xc91d32,-6,5),player(0xc91d32,6,5),player(0xc91d32,-4,-2),player(0xc91d32,4,-2)];
const opponents=[player(0x263d91,-5,-8),player(0x263d91,5,-8),player(0x263d91,0,-3),player(0x263d91,-8,2),player(0x263d91,8,2)];
const keeper=player(0xeeeeee,0,-17.3);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,20,16),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.55}));
ball.position.set(0,.35,9.1);ball.castShadow=true;scene.add(ball);
const ballMark=new THREE.Mesh(new THREE.CircleGeometry(.35,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.2}));
ballMark.rotation.x=-Math.PI/2;ballMark.position.y=.025;scene.add(ballMark);

let scoreA=0,scoreB=0,elapsed=0,playing=true,velocity=new THREE.Vector3(),kickCooldown=0;
const keys={up:false,down:false,left:false,right:false};
const scoreEl=document.getElementById('score'),clockEl=document.getElementById('clock'),msg=document.getElementById('message');
function updateScore(){scoreEl.textContent=`${scoreA} - ${scoreB}`;}
function resetBall(){user.position.set(0,0,10);ball.position.set(0,.35,9.1);velocity.set(0,0,0);}
function moveKick(power){
 const dx=ball.position.x-user.position.x,dz=ball.position.z-user.position.z;
 if(Math.hypot(dx,dz)<2.0){
  const facing=new THREE.Vector3(0,0,-1).applyQuaternion(user.quaternion);
  velocity.set(facing.x*power, power*.23, facing.z*power);
  kickCooldown=.35;
 }
}
document.getElementById('shoot').addEventListener('pointerdown',()=>moveKick(13));
document.getElementById('pass').addEventListener('pointerdown',()=>moveKick(7));
document.getElementById('restart').onclick=()=>{scoreA=0;scoreB=0;elapsed=0;updateScore();resetBall();msg.textContent='New match started!';};
document.querySelectorAll('[data-key]').forEach(btn=>{
 const k=btn.dataset.key;
 btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;btn.setPointerCapture(e.pointerId);});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>keys[k]=false));
});
addEventListener('keydown',e=>{
 const map={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
 if(map[e.key])keys[map[e.key]]=true;
 if(e.key===' '){moveKick(13);e.preventDefault();}
 if(e.key.toLowerCase()==='e')moveKick(7);
});
addEventListener('keyup',e=>{
 const map={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
 if(map[e.key])keys[map[e.key]]=false;
});
const clockText=()=>`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;
const clock = new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 if(playing){
  elapsed+=dt;clockEl.textContent=clockText();
  const move=new THREE.Vector3((keys.right?1:0)-(keys.left?1:0),0,(keys.down?1:0)-(keys.up?1:0));
  if(move.lengthSq()>0){
   move.normalize();user.position.addScaledVector(move,dt*7);
   user.rotation.y=Math.atan2(-move.x,-move.z);
  }
  user.position.x=THREE.MathUtils.clamp(user.position.x,-11.2,11.2);
  user.position.z=THREE.MathUtils.clamp(user.position.z,-16.5,17);
  kickCooldown=Math.max(0,kickCooldown-dt);
  // Keep the ball close to the controlled player when dribbling.
  const dist=ball.position.distanceTo(new THREE.Vector3(user.position.x,.35,user.position.z));
  if(dist<1.45 && velocity.length()<3.5){
   const forward=new THREE.Vector3(0,0,-1).applyQuaternion(user.quaternion);
   ball.position.x=user.position.x+forward.x*.85;
   ball.position.z=user.position.z+forward.z*.85;
  } else {
   velocity.y-=9.8*dt;
   ball.position.addScaledVector(velocity,dt);
   if(ball.position.y<.33){ball.position.y=.33;velocity.y=Math.abs(velocity.y)*.35;velocity.x*=.985;velocity.z*=.985;}
  }
  // Simple rival defenders move toward the ball.
  opponents.forEach((p,i)=>{
   const target=ball.position;const dir=new THREE.Vector3(target.x-p.position.x,0,target.z-p.position.z);
   if(dir.length()>1.1){dir.normalize();p.position.addScaledVector(dir,dt*(i===2?1.9:1.35));}
   p.position.x=THREE.MathUtils.clamp(p.position.x,-10.8,10.8);
   p.position.z=THREE.MathUtils.clamp(p.position.z,-16,16);
  });
  // Rival keeper tracks the ball across the goal.
  keeper.position.x=THREE.MathUtils.clamp(ball.position.x*.65,-2.8,2.8);
  // Opponents can nudge the ball away.
  for(const p of opponents){
   if(p.position.distanceTo(ball.position)<.9){velocity.x+=(ball.position.x-p.position.x)*1.8;velocity.z+=2.8;}
  }
  if(ball.position.z<-18.2 && Math.abs(ball.position.x)<3.5){
   scoreA++;updateScore();msg.textContent='GOAL! Manchester United scores!';resetBall();
  }else if(ball.position.z>18.2 && Math.abs(ball.position.x)<3.5){
   scoreB++;updateScore();msg.textContent='Rivals scored. Keep going!';resetBall();
  }else if(Math.abs(ball.position.x)>11.8 || Math.abs(ball.position.z)>19.2){
   ball.position.x=THREE.MathUtils.clamp(ball.position.x,-11.4,11.4);
   ball.position.z=THREE.MathUtils.clamp(ball.position.z,-18.2,18.2);
   velocity.multiplyScalar(-.45);
  }
 }
 ballMark.position.x=ball.position.x;ballMark.position.z=ball.position.z;
 const desired=new THREE.Vector3(user.position.x*.45,17,user.position.z+18);
 camera.position.lerp(desired,.045);camera.lookAt(user.position.x*.35,0,user.position.z-3);
 renderer.render(scene,camera);
}
animate();
document.getElementById('loading').style.display='none';
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
