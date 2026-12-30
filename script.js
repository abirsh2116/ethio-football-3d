import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x83b8d8);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,160);camera.position.set(0,28,35);
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('#game'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;
scene.add(new THREE.HemisphereLight(0xffffff,0x426044,2));
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-15,30,12);sun.castShadow=true;scene.add(sun);
function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.85})}
const grass=mat(0x278b4e),white=mat(0xffffff);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(34,54),grass);pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;scene.add(pitch);
for(let z=-24;z<26;z+=8){let s=new THREE.Mesh(new THREE.PlaneGeometry(34,8),mat((z%16===-8)?0x2d9655:0x25834a));s.rotation.x=-Math.PI/2;s.position.set(0,.015,z+4);scene.add(s)}
function line(points){let g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));scene.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffffff})));}
line([[-17,.05,-27],[17,.05,-27],[17,.05,27],[-17,.05,27],[-17,.05,-27]]);line([[0,.05,-27],[0,.05,27]]);
let cp=[];for(let i=0;i<=64;i++){let a=i/64*Math.PI*2;cp.push([5.2*Math.cos(a),.05,5.2*Math.sin(a)])}line(cp);
for(let z of [-27,27]){for(let x of [-3.7,3.7]){let p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,2.5,10),white);p.position.set(x,1.25,z);scene.add(p)}let b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,7.4,10),white);b.rotation.z=Math.PI/2;b.position.set(0,2.5,z);scene.add(b)}
for(let side of [-1,1]){let st=new THREE.Mesh(new THREE.BoxGeometry(3,3,55),mat(0xd8e0e5));st.position.set(side*19,1.4,0);scene.add(st)}
function makePlayer(color,x,z){let g=new THREE.Group();let body=new THREE.Mesh(new THREE.CylinderGeometry(.45,.56,1,12),mat(color));body.position.y=1.2;body.castShadow=true;g.add(body);let head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xc99570));head.position.y=1.95;g.add(head);for(let x0 of [-.2,.2]){let leg=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.6,8),mat(0xe8edf2));leg.position.set(x0,.35,0);g.add(leg)}g.position.set(x,0,z);scene.add(g);return {g,x,z,hx:x,hz:z}}
const home=[],away=[];const hf=[[-12,-17],[-4,-20],[4,-20],[12,-17],[-13,-8],[-5,-9],[5,-9],[13,-8],[-7,1],[7,1],[0,10]];
const af=[[-12,17],[-4,20],[4,20],[12,17],[-13,8],[-5,9],[5,9],[13,8],[-7,-1],[7,-1],[0,-10]];
hf.forEach((p,i)=>home.push(makePlayer(i===0?0x173e91:0xd51f35,...p)));af.forEach((p,i)=>away.push(makePlayer(i===0?0x172b45:0x252b35,...p)));
const ball=new THREE.Mesh(new THREE.SphereGeometry(.46,16,12),mat(0xffffff));ball.position.set(0,.5,9);scene.add(ball);let velocity=new THREE.Vector3(),active=home[10],hs=0,as=0,time=0,paused=false,finished=false;
const el=id=>document.getElementById(id);function msg(t){el('status').textContent=t}function reset(){home.forEach(p=>{p.x=p.hx;p.z=p.hz;p.g.position.set(p.x,0,p.z)});away.forEach(p=>{p.x=p.hx;p.z=p.hz;p.g.position.set(p.x,0,p.z)});active=home[10];ball.position.set(0,.5,9);velocity.set(0,0,0)}
function goal(us){if(us){hs++;msg('GOAL! MAN UTD!')}else{as++;msg('Rivals scored!')}el('hs').textContent=hs;el('as').textContent=as;reset()}
const keys={up:0,down:0,left:0,right:0};document.querySelectorAll('[data-dir]').forEach(b=>{let d=b.dataset.dir;let on=e=>{e.preventDefault();keys[d]=1;b.classList.add('pressed')},off=e=>{e.preventDefault();keys[d]=0;b.classList.remove('pressed')};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(v=>b.addEventListener(v,off))});
function move(p,dx,dz){p.x=THREE.MathUtils.clamp(p.x+dx,-16,16);p.z=THREE.MathUtils.clamp(p.z+dz,-26,26);p.g.position.set(p.x,0,p.z)}
el('pass').onpointerdown=e=>{e.preventDefault();if(paused||finished)return;let mate=home.filter(p=>p!==active).sort((a,b)=>Math.hypot(a.x-active.x,a.z-active.z)-Math.hypot(b.x-active.x,b.z-active.z))[0];let d=new THREE.Vector3(mate.x-ball.position.x,0,mate.z-ball.position.z).normalize();velocity.copy(d.multiplyScalar(.42));active=mate;msg('Pass to teammate!')};
el('shoot').onpointerdown=e=>{e.preventDefault();if(paused||finished)return;ball.position.set(active.x,.6,active.z-.5);velocity.set(active.x*.012,-.02,-.82);msg('SHOOT!')};
el('pause').onclick=()=>{paused=!paused;el('pause').textContent=paused?'▶':'Ⅱ';msg(paused?'Paused':'Match resumed')};
el('restart').onclick=()=>{hs=as=time=0;finished=paused=false;el('hs').textContent=el('as').textContent='0';reset();msg('Kick-off!')};
let last=performance.now();function loop(now){requestAnimationFrame(loop);let dt=Math.min((now-last)/1000,.04);last=now;if(!paused&&!finished){time+=dt*2;let m=Math.min(90,Math.floor(time));el('clock').textContent=String(m).padStart(2,'0')+':'+String(Math.floor((time-m)*60)).padStart(2,'0');if(m>=90){finished=true;msg('Full time! Tap Restart.')};
let dx=keys.right-keys.left,dz=keys.down-keys.up;if(dx||dz){let n=Math.hypot(dx,dz);move(active,dx/n*.24,dz/n*.24)}
home.forEach(p=>{if(p!==active){p.x+=(p.hx-p.x)*.012;p.z+=(p.hz-p.z)*.012;p.g.position.set(p.x,0,p.z)}});
away.forEach((p,i)=>{let tx=THREE.MathUtils.clamp(ball.position.x+(i%2?1:-1),-15,15),tz=ball.position.z+(ball.position.z>0?-2:2);p.x+=(tx-p.x)*.009;p.z+=(tz-p.z)*.009;p.g.position.set(p.x,0,p.z)});
ball.position.add(velocity);velocity.multiplyScalar(.985);if(ball.position.y>.5)velocity.y-=.012;if(ball.position.y<.47){ball.position.y=.47;velocity.y=Math.abs(velocity.y)*.4}
if(ball.position.z<-27.2&&Math.abs(ball.position.x)<3.8)goal(true);if(ball.position.z>27.2&&Math.abs(ball.position.x)<3.8)goal(false);if(Math.abs(ball.position.z)>28){ball.position.z=Math.sign(ball.position.z)*27;velocity.z*=-.5}
if(ball.position.distanceTo(new THREE.Vector3(active.x,.5,active.z))<1.25&&velocity.length()<.08)ball.position.set(active.x,.5,active.z-.55)}
let look=new THREE.Vector3(active.x*.25,0,active.z+2);camera.position.lerp(new THREE.Vector3(look.x,27,look.z+26),.04);camera.lookAt(look.x,0,look.z-6);renderer.render(scene,camera)}
requestAnimationFrame(loop);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});setTimeout(()=>el('loading').style.display='none',1000);
