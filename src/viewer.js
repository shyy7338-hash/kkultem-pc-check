// Dimensions are illustrative millimetres. +Z is the open service side, +X the intake.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const $ = id => document.getElementById(id)
const pi = Math.PI, half = pi / 2, V = (...a) => new T.Vector3(...a)
const view = $('stage3dViewport'), steps = $('stage3dSteps'), info = $('stageTip')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, 2, 6000)
const root = new T.Group()
scene.add(root)
let renderer, parts = [], spin = [], key, cfg, mode = 'assemble', selected = null
let frame = 0, start = 0, last = 0, active = true, moving = false, paused = reduced.matches
let yaw, pitch, zoom, target = V(), distance = 1400, snap = true, drag, transition = 0
const metal = (color, metalness = .55, roughness = .39) =>
  new T.MeshStandardMaterial({color,metalness,roughness})
const solid = color => new T.MeshBasicMaterial({color})
const black=metal(0x10141e,.32), edge=metal(0x343e50), iron=metal(0x566172,.78,.28)
const pearl=metal(0xe3ecf9,.66,.3), brushed=metal(0xadb7c8,.81,.32), rubber=metal(0x191c26,.07,.64)
const copper=metal(0xc9884e,.83,.29), board=metal(0x1c2631,.35), gold=metal(0xeab658,.64)
const frost=solid(0xb4faff), white=solid(0xf2ffff), indigo=solid(0xa49aff), led=solid(0x51cfff)
function paint(w,h,draw,lit=false) {
  const c=document.createElement('canvas')
  c.width=w; c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const m=lit?new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}):metal(0xffffff,.45,.47)
  m.map=map
  return m
}
function dots(x,w,h) {
  x.fillStyle='#303846'; x.fillRect(0,0,w,h)
  for(let j=0;j<h;j+=9)for(let i=0;i<w;i+=10){
    x.fillStyle='#090c14'; x.beginPath();x.arc(i+(j%2?5:0),j,3.7,0,pi*2);x.fill()
  }
}
const vents=paint(512,256,dots)
const pcb=paint(768,960,(x,w,h)=>{
  x.fillStyle='#171d28';x.fillRect(0,0,w,h)
  for(let k=0;k<36;k++){
    let a=k*137%w,b=k*77%h
    x.strokeStyle=k%4?'#424852':'#695239';x.lineWidth=1.15
    for(let j=0;j<10;j++){
      x.beginPath();x.moveTo(a+j*4,b);x.lineTo(a+j*4,b+68);x.lineTo(a+48+j*4,b+116);x.lineTo(a+48+j*4,b+198);x.stroke()
      x.fillStyle='#b8ad90';x.fillRect(a+47+j*4,b+197,2,2)
    }
  }
})
const glow=paint(128,128,x=>{
  const g=x.createRadialGradient(64,64,27,64,64,64)
  g.addColorStop(0,'rgba(63,136,255,.08)');g.addColorStop(.52,'rgba(63,199,255,.43)');g.addColorStop(1,'rgba(50,137,255,0)')
  x.fillStyle=g;x.fillRect(0,0,128,128)
},true)
glow.blending=T.AdditiveBlending
const shadow=paint(256,256,x=>{
  const g=x.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#091629bf');g.addColorStop(.46,'#11283c88');g.addColorStop(1,'#15243900')
  x.fillStyle=g;x.fillRect(0,0,256,256)
},true)
const labels=new Map()
function ink(str){
  if(!labels.has(str))labels.set(str,paint(512,80,x=>{
    x.fillStyle='#ebfaff';x.font='bold 52px Arial';x.textAlign='center';x.fillText(str,256,60,498)
  },true))
  return labels.get(str)
}
function group(p,x=0,y=0,z=0){
  let o=new T.Group();p.add(o);o.position.set(x,y,z);return o
}
function add(p,g,m,x,y,z){
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);p.add(mesh);return mesh
}
const box=(p,m,x,y,z,w,h,d,r=0)=>add(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
const face=(p,m,x,y,z,w,h)=>add(p,new T.PlaneGeometry(w,h),m,x,y,z)
function disk(p,m,x,y,z,r,d,n=32){
  let o=add(p,new T.CylinderGeometry(r,r,d,n),m,x,y,z);o.rotation.x=half;return o
}
function ring(p,m,x,y,z,r,t,a=pi*2,s=0){
  const o=add(p,new T.TorusGeometry(r,t,6,56,a),m,x,y,z);o.rotation.z=s
}
function bolt(p,x,y,z){
  disk(p,brushed,x,y,z,2.35,1.6,10)
  box(p,black,x,y,z+.86,2.9,.75,.2).rotation.z=.54
}
function pipe(p,m,r,points){
  const c=new T.CatmullRomCurve3(points.map(a=>V(...a)))
  add(p,new T.TubeGeometry(c,32,r,9,false),m,0,0,0)
}
function part(name,note,offset,rx=0,ry=0){
  let node=group(root)
  parts.push({node,name,note,offset:V(...offset),rx,ry})
  return node
}
function fan(p,x,y,z,ry=0,rx=0,lit=true,scale=1){
  let f=group(p,x,y,z)
  f.rotation.set(rx,ry,0); f.scale.setScalar(scale)
  box(f,black,0,0,-5,119,119,17,6)
  disk(f,rubber,0,0,4,56,4,48)
  for(let i of [-52,52])for(let j of [-52,52]){
    disk(f,edge,i,j,4,6,5,12);bolt(f,i,j,7)
  }
  ring(f,iron,0,0,7,54,1)
  if(lit){
    ring(f,led,0,0,9,51,3)
    ring(f,frost,0,0,10,51,2.4,pi*1.42,-.22)
    ring(f,indigo,0,0,10,51,2.45,pi*.57,4.26)
    face(f,glow,0,0,15,139,139)
  }
  let rotor=group(f,0,0,8)
  rotor.userData.rotor=true;spin.push(rotor)
  let blade=new T.Shape()
  blade.moveTo(-5,9);blade.bezierCurveTo(-15,19,-16,32,-8,45)
  blade.quadraticCurveTo(5,49,18,42);blade.quadraticCurveTo(-1,30,6,10);blade.closePath()
  for(let i=0;i<9;i++){
    const b=add(rotor,new T.ExtrudeGeometry(blade,{depth:1,bevelEnabled:false,curveSegments:5}),lit?iron:edge,0,0,0)
    b.rotation.order='ZXY';b.rotation.z=2*pi*i/9;b.rotation.y=.23
  }
  disk(f,black,0,0,10,15,9)
  disk(f,iron,0,0,15,12,1)
  ring(f,lit?frost:brushed,0,0,16,9,.65)
  for(let i=-1;i<=1;i++)box(f,pearl,i*3,0,16,1.7,8,1).rotation.z=-.42
}
function tower(c){
  let p=part('케이스','전면 흡기와 후면 배기 예시입니다. 카드 길이와 상단 냉각 공간은 실제 제품 도면을 확인하세요.',[-320,0,-265])
  box(p,edge,0,0,-105,438,438,16,4)
  box(p,black,-61,23,-63,302,333,8,2)
  for(let y of [-215,215])box(p,edge,0,y,0,444,15,231,3)
  face(p,vents,-19,222.8,0,363,174).rotation.x=-half
  for(let x of [-214,214])for(let z of [-105,106])box(p,iron,x,0,z,11,430,12,2)
  for(let x of [-181,181])for(let z of [-83,83]){
    box(p,black,x,-230,z,47,20,39,5);box(p,rubber,x,-241,z,42,4,36)
  }
  for(let x of [-213,213])box(p,black,x,0,110,7,424,8,1)
  box(p,black,-215,0,0,6,422,211)
  for(let i=0;i<7;i++){
    box(p,iron,-219,-26-i*17,28,6,14,126,2)
    face(p,vents,-222.3,-26-i*17,28,119,12).rotation.y=-half
  }
  box(p,iron,-219,92,-46,7,145,54,1)
  for(let j=0;j<6;j++)for(let i=0;i<2;i++)box(p,black,-224,37+j*22,-32-i*20,5,10,15)
  for(let y of [-127,0,127])fan(p,192,y,0,half,0,true,1.04)
  fan(p,-192,106,22,half)
  for(let y of [-191,191])box(p,iron,218,y,0,3,5,184)
  for(let z of [-83,83])box(p,black,217,0,z,4,420,5)
  box(p,led,219,0,-94,2,411,2)
  for(let z of [-92,92])box(p,iron,-20,223,z,371,1.2,3)
  for(let x of [-205,165])box(p,iron,x,223,0,3,1.2,187)
  for(let x=-197;x<165;x+=6)box(p,black,x,223.2,0,2.5,1,177)
  for(let z of [-91,91])for(let x of [-206,164])disk(p,brushed,x,224,z,2,1).rotation.x=0
  for(let i=0;i<4;i++){
    box(p,black,42+i*22,0,-90,12,332,6,2)
    box(p,edge,44+i*22,0,-86,6,298,3,1)
  }
  for(let x of [-210,210])box(p,brushed,x,0,111,1,414,1)
  box(p,edge,0,-207,109,418,4,3,1)
  box(p,edge,0,207,109,418,4,3,1)
  for(let z of [50,23,-4])box(p,black,190,223,z,8,1.5,16,1)
  disk(p,frost,188,224,83,7,2).rotation.x=0
  for(let x of [-214,214])for(let y of [-214,214])bolt(p,x,y,116)
  p=part('파워',c.recWatt+'W 계산 예시입니다. 정격과 깊이, 보조전원 규격을 확인하세요.',[-130,-198,108])
  box(p,black,-125,-166,3,168,82,161,3)
  box(p,edge,-21,-166,96,371,83,17,4)
  face(p,vents,47,-166,105,201,56)
  box(p,iron,-22,-124,1,372,4,204)
  face(p,vents,-8,-121,30,269,132).rotation.x=-half
  face(p,ink('POWER   '+c.recWatt+' W'),-135,-165,105,106,18)
  box(p,led,-21,-133,105,367,1.4,1)
  for(let k=0;k<7;k++)pipe(p,k%3?rubber:iron,3,[[45+k*6,-154,30],[106+k*6,-84,-24],[94+k*6,78,-56],[49,63+k*6,-21]])
  p=part('메인보드',c.intel?'Z890 · LGA1851 · DDR5 구성 예시입니다.':'AM5 · DDR5 구성 예시입니다. CPU 지원 목록과 BIOS 버전을 확인하세요.',[-103,0,-70])
  box(p,board,-81,30,-51,245,305,6,2)
  face(p,pcb,-81,30,-47.7,244,304)
  for(let x of [-194,-68,33])for(let y of [-114,10,174])bolt(p,x,y,-46)
  for(let y of [-95,-58,-17]){
    box(p,brushed,-119,y,-41,145,10,13,1);box(p,black,-119,y,-34,139,4,6)
    box(p,black,-44,y,-32,9,12,11)
  }
  for(let x of [-57,-46,-35,-24])box(p,gold,x,-106,-44,6,9,8)
  for(let i=0;i<26;i++){
    box(p,iron,-128+(i%10)*11,151-Math.floor(i/10)*10,-42,8,7,11)
    disk(p,brushed,-132,46+i*3.7,-41,1.65,10,8)
    box(p,brushed,-196+i*5,-33,-45,2,4,4)
  }
  box(p,iron,-167,99,-26,54,154,45,4)
  for(let i=0;i<12;i++)box(p,edge,-166,35+i*11,-2,46,7,8).rotation.z=.22
  box(p,edge,-64,165,-29,134,24,32,2)
  for(let i=0;i<26;i++)box(p,iron,-125+i*5,165,-11,1,21,4)
  box(p,black,-93,91,-43,60,64,10,2)
  for(let x of [-119,-67])for(let y of [63,119])bolt(p,x,y,-35)
  box(p,iron,1,-74,-39,60,62,18,3)
  for(let j=0;j<8;j++)box(p,edge,1,-94+j*6,-29,52,3,4).rotation.z=-.28
  for(let x of [-36,-24,-12,0]){
    box(p,black,x,93,-40,9,141,16)
    for(let y of [22,164])box(p,brushed,x,y,-35,9,9,19,1)
  }
  box(p,black,34,81,-37,13,69,22)
  p=part('CPU',c.cpuLabel+' · 쿨러 아래 소켓에 장착합니다.',[-96,163,109])
  box(p,board,-93,91,-35,45,47,4)
  box(p,brushed,-93,91,-31,40,43,5,2)
  face(p,ink(c.intel?'INTEL':'RYZEN'),-93,90,-28,35,7)
  p=part('메모리','DDR5 '+c.ramGb/2+'GB 두 장입니다. 권장 슬롯은 보드 설명서를 확인하세요.',[84,129,180])
  for(let x of [-24,0]){
    box(p,black,x,93,-20,7,134,38,1)
    for(let y=35;y<=151;y+=10)box(p,iron,x, y,-17,9,5,24).rotation.x=.16
    box(p,brushed,x,93,-2,10,133,9,2)
    box(p,frost,x,93,4,6,127,7,2)
    for(let y of [41,145])box(p,indigo,x,y,8,6,19,2)
  }
  p=part('SSD',c.ssdLabel+' · M.2 길이와 방열판 간섭을 확인하세요.',[-49,-60,212])
  box(p,board,-90,17,-44,82,22,4)
  box(p,brushed,-89,17,-38,76,21,9,2)
  for(let i=0;i<10;i++)box(p,edge,-79+2.7*i,17,-33,1.6,19,2)
  face(p,ink('M.2  NVMe'),-104,17,-32,39,7);bolt(p,-129,17,-40)
  p=part('쿨러','상단 라디에이터와 수랭 펌프 예시입니다. CPU 및 케이스에 맞춰 냉각 방식을 선택하세요.',[95,136,300])
  box(p,edge,-4,191,3,261,29,121,4)
  for(let x of [-65,57])fan(p,x,164,4,0,half)
  disk(p,copper,-93,91,-26,31,5)
  disk(p,iron,-93,91,-6,36,38)
  disk(p,black,-93,91,16,34,12)
  for(let i=0;i<3;i++)ring(p,[indigo,led,frost][i],-93,91,22,31-i*3,1.2)
  face(p,ink('CORE'),-93,91,23,44,10)
  for(let k=0;k<2;k++){
    const z=8+k*14
    pipe(p,black,6,[[-69,75,z],[-43,58,z+18],[43,52,z+32],[115,97,z+18],[114,174,z]])
    for(let i=0;i<3;i++)disk(p,iron,-67+i*3,75-i*2,z,7,4).rotation.y=1.2
    box(p,iron,114,171,z,14,14,14,3)
  }
  if(!c.gpuIdx)return
  p=part('그래픽',c.gpuLabel+' · 팬 수와 길이는 제조사별로 달라집니다.',[197,-121,296],-.26)
  const n=c.gpuIdx>=3&&c.gpuIdx!==8?3:2,w=n*94+30,x=-202+w/2
  box(p,black,x,-29,22,w,13,134,3)
  box(p,iron,x,-22,22,w-4,3,128,1.4)
  for(let j=0;j<15;j++)box(p,black,x+w/2-76+j*4,-20,27,2.6,1,93).rotation.y=-.32
  for(let j=0;j<8;j++)box(p,edge,-168+j*6,-20,17,2,1.2,100).rotation.y=-.37
  for(let i=0;i<2;i++)box(p,black,x-26+i*71,-20,20,4,1,136).rotation.y=.45
  box(p,edge,x-5,-20,10,36,1,33,1)
  for(let a of [-1,1])for(let b of [-1,1]){
    disk(p,black,x-5+a*15,-19,10+b*14,2.3,1.5,10).rotation.x=0
    disk(p,brushed,x+a*(w/2-12),-19,20+b*54,2.1,1,10).rotation.x=0
  }
  box(p,black,x+26,-45,90,37,17,19,2)
  for(let i=-w/2+6;i<w/2-4;i+=3)box(p,brushed,x+i,-49,22,1.1,33,123)
  for(let i=0;i<3;i++)pipe(p,copper,2.3,[[-179,-42-i*6,77],[x,-42-i*6,78],[x+w/2-15,-42-i*6,76],[x+w/2-5,-42-i*6,44]])
  box(p,black,x,-63,89,w,15,13,2)
  box(p,edge,x,-36,90,w,19,12,2)
  box(p,frost,x,-27,97,w-12,1.7,1)
  box(p,indigo,x+w*.29,-61,96,w*.36,2,2)
  box(p,iron,-152,-49,89,98,38,18,3)
  face(p,ink(c.gpuLabel.replace('GeForce ','')),-152,-49,99,92,15)
  for(let j=0;j<n;j++)fan(p,-140+j*94,-76,23,0,half,false,.77)
  for(let j=0;j<6;j++){
    const a=x+27+j*4
    pipe(p,j%2?rubber:edge,2,[[a,-38,88],[a,-36,105],[a+1,-73,110],[a+22,-115,103],[a+28,-134,59]])
  }
}
function halo(c){
  let p=part('본체','Ryzen AI Max+ 395 탑재 기기의 외형 예시입니다. 실제 포트와 크기는 제조사마다 다릅니다.',[0,36,0])
  box(p,edge,0,0,0,195,56,186,12)
  face(p,vents,0,28.3,0,164,154).rotation.x=-half
  for(let i=0;i<35;i++)box(p,black,97.3,0,70-i*4,1.4,25,2)
  for(let i=0;i<3;i++)box(p,black,-66+i*22,1,93,15,7,3,1)
  face(p,ink('RYZEN  AI'),24,1,94,65,11)
  disk(p,black,68,0,93,10,2);ring(p,frost,68,0,95,8,.9)
  p=part('하판','통합 메모리는 보드에 고정됩니다. 구매 시 용량을 확인하세요.',[0,-32,0])
  box(p,black,0,-30,0,183,6,173,3)
  for(let x of [-74,74])for(let z of [-67,67])disk(p,rubber,x,-35,z,9,5).rotation.x=0
}
function mini(c){
  let p=part('도크','별도 구매하는 확장 도크 예시입니다. 전원과 업스트림 포트를 확인하세요.',[0,-37,-5])
  box(p,iron,0,-24,0,127,19,127,9)
  for(let x of [-40,-22])box(p,black,x,-24,63,13,5,3,1)
  box(p,black,23,-24,63,36,2,3)
  disk(p,frost,49,-24,63,1,2)
  p=part('Mac mini','M4 · 통합 메모리 '+c.ramGb+'GB입니다. 본체와 도크, 외장 SSD는 각각 별도 제품입니다.',[0,56,0])
  disk(p,black,0,-11,0,50,8,72).rotation.x=0
  box(p,pearl,0,15,0,127,45,127,11)
  for(let x of [-37,-19]){
    box(p,iron,x,12,63,11,4.8,2,1.8);box(p,black,x,12,64,10,3.9,1.5,1.5)
  }
  disk(p,black,35,12,64,2.6,2);disk(p,white,46,12,64,1,2)
  face(p,ink('M4'),0,37.6,0,64,12).rotation.x=-half
  for(let x of [-34,-17,0,17,34])box(p,black,x,12,-63,12,5,2,1)
  p=part('외장 SSD','USB 데이터 케이블과 SSD 케이스가 공통으로 지원하는 속도를 확인하세요.',[49,-5,64])
  box(p,edge,103,-26,18,50,15,99,6)
  for(let x=0;x<10;x++)box(p,iron,84+x*4,-18,18,2,2,87,1)
  disk(p,led,103,-26,68,1,2)
  pipe(p,black,2,[[103,-26,-29],[97,-19,-80],[61,7,-103],[34,12,-65]])
}
// Batch the static meshes of each independent moving assembly, keeping fan rotors separate.
function batch(parent){
  const bins=new Map(),remove=[]
  parent.updateWorldMatrix(true,true)
  const inv=parent.matrixWorld.clone().invert()
  function collect(o){
    if(o.userData.rotor){batch(o);return}
    if(o.isMesh){
      let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
      if(!bins.has(o.material))bins.set(o.material,[])
      bins.get(o.material).push(g);remove.push(o)
    }else o.children.forEach(collect)
  }
  parent.children.forEach(collect)
  for(const o of remove){o.removeFromParent();o.geometry.dispose()}
  for(const [m,gg] of bins){
    parent.add(new T.Mesh(mergeGeometries(gg),m)); gg.forEach(g=>g.dispose())
  }
}
function redraw(){if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(draw)}
function reset(){
  yaw=cfg.onlyMacMini?.43:mode==='explode'?.38:.62
  pitch=cfg.onlyMacMini?.38:mode==='explode'?.22:.27
  zoom=1
}
function hint(){
  const focused=parts.find(p=>p===selected)
  info.textContent=focused?focused.note:'드래그로 회전하고 부품을 눌러 자세히 보세요. 형상과 장착 순서는 설명용 예시입니다.'
  steps.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(parts[i]===selected)))
}
function focusPart(i){
  start=0;selected=selected===parts[i]?null:parts[i];reset()
  if(selected){yaw=.32;pitch=selected.name==='그래픽'?-.65:.18}
  hint();redraw()
}
function setViewMode(m){
  mode=m;start=0;selected=null;reset();hint();redraw()
  document.querySelectorAll('[data-viewmode]').forEach(b=>{
    b.classList.toggle('is-selected',b.dataset.viewmode===m)
    b.setAttribute('aria-pressed',String(b.dataset.viewmode===m))
  })
}
function replay(){
  setViewMode('assemble')
  if(!reduced.matches){start=performance.now();transition=0;snap=true}
  redraw()
}
function updateBuild(c){
  let next=JSON.stringify(c)
  if(next===key)return
  key=next;cfg=c;selected=null;start=0;snap=true
  root.traverse(o=>o.geometry?.dispose());root.clear()
  parts=[];spin=[]
  if(c.halo)halo(c);else if(c.onlyMacMini)mini(c);else tower(c)
  steps.replaceChildren()
  parts.forEach((p,i)=>{
    batch(p.node);p.box=new T.Box3().setFromObject(p.node,true)
    const b=document.createElement('button')
    b.type='button';b.textContent=p.name;b.onclick=()=>focusPart(i);steps.append(b)
  })
  const floor=face(root,shadow,c.onlyMacMini?25:0,c.halo?-38:c.onlyMacMini?-34:-244,0,c.onlyMacMini?335:770,c.onlyMacMini?220:482)
  floor.rotation.x=-half
  $('stage3dHeading').textContent=c.halo?'Ryzen AI':c.onlyMacMini?'Mac mini M4':'조립 PC'
  $('stageConfig').textContent=(c.halo?'8060S':c.onlyMacMini?'M4':c.gpuLabel)+'   ·   '+(c.onlyMacMini?'통합 ':'RAM ')+c.ramGb+'GB'
  reset();hint()
  if(!reduced.matches&&mode==='assemble'&&active&&view.clientWidth)start=performance.now()
  redraw()
}
function draw(now){
  frame=0
  if(!active||document.hidden||!cfg||!view.clientWidth)return
  if(!moving&&!drag&&!snap&&now-last<31){redraw();return}
  const dt=Math.min(.07,(now-last)/1000);last=now
  const ease=snap||reduced.matches?1:1-Math.exp(-dt*11)
  const exploded=mode==='explode'&&!selected?1:0
  transition+=(exploded-transition)*ease
  if(Math.abs(exploded-transition)<.001)transition=exploded
  moving=false
  const area=new T.Box3()
  parts.forEach((p,i)=>{
    const t=start?Math.min(1,Math.max(0,(now-start-280*i)/640)):1
    const pos=1-t*t*(3-2*t)
    p.node.visible=(!selected||selected===p)&&t>0
    // Spread parts in the camera's reference plane, retaining depth for orbit.
    if(!cfg.onlyMacMini){
      const [x,y,z]=[[-351,148,-110],[-410,-315,28],[93,205,-28],[328,330,30],[420,158,62],[305,78,56],[321,-199,75],[-24,-212,72]][i]
      let center=p.box.getCenter(V()).applyEuler(new T.Euler(p.rx,p.ry,0))
      p.offset.copy(V(x,y,z).applyEuler(new T.Euler(-.22,.38,0,'YXZ'))).sub(center)
    }
    p.node.position.copy(p.offset).multiplyScalar(transition)
    p.node.rotation.set(p.rx*transition,p.ry*transition,0)
    if(pos){
      moving=true
      if(cfg.onlyMacMini)p.node.position.y+=100*pos
      else if(i===0)p.node.position.y+=36*pos
      else {p.node.position.z+=pos*335;p.node.position.y+=pos*49;p.node.rotation.y=.17*pos}
    }
    if(!selected||selected===p)area.union(p.box.clone().applyMatrix4(new T.Matrix4().makeRotationFromEuler(p.node.rotation)).translate(p.offset.clone().multiplyScalar(transition)))
  })
  root.children.at(-1).visible=!selected&&transition<.15
  if(!moving)start=0
  const center=area.getCenter(V()),size=area.getSize(V())
  target.lerp(center,ease)
  const dir=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  const side=V(Math.cos(yaw),0,-Math.sin(yaw)),up=dir.clone().cross(side)
  let fit=0
  for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){
    const v=V(x*size.x,y*size.y,z*size.z).multiplyScalar(.5)
    fit=Math.max(fit,Math.max(Math.abs(v.dot(side))/camera.aspect,Math.abs(v.dot(up)))/Math.tan(camera.fov*pi/360)+dir.dot(v))
  }
  const dest=fit*(selected?1.24:camera.aspect<1.1?1.22:1.095)/zoom
  distance+=(dest-distance)*ease
  camera.position.copy(dir).multiplyScalar(distance).add(target);camera.lookAt(target)
  snap=false
  const run=!paused&&!reduced.matches&&spin.length>0
  if(run)spin.forEach((o,i)=>o.rotation.z-=dt*(2.8+i*.08))
  renderer.render(scene,camera)
  if(moving||transition!==exploded||target.distanceTo(center)>.05||Math.abs(dest-distance)>.05||run&&(!selected||["케이스","쿨러","그래픽"].includes(selected.name)))redraw()
}
function resize(){
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(Math.max(1.45,devicePixelRatio),2,1800/w))
  renderer.setSize(w,h,false);snap=true;redraw()
}
function install(){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true})
  if(!context)throw Error('WebGL2 unavailable')
  renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18
  const gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
  scene.environment=gen.fromScene(room,.04).texture;room.dispose();gen.dispose()
  scene.environmentIntensity=.66
  for(let [x,y,z,color,k] of [[-5,7,4,0xfff5ed,2.4],[6,1,4,0xadcfff,1.7],[-1,3,-4,0x96dcff,3.5]]){
    const l=new T.DirectionalLight(color,k);l.position.set(x,y,z);scene.add(l)
  }
  for(let x of [135,-125]){
    const l=new T.PointLight(0x56cbff,16000,330,2);l.position.set(x,78,67);scene.add(l)
  }
  view.prepend(canvas);view.classList.add('hardware')
  $('stage3dRig').hidden=true
  canvas.tabIndex=0;canvas.setAttribute('aria-label','부품 입체 모형. 방향키로 회전, 더하기와 빼기로 확대 및 축소, Home 키로 초기화')
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw-=(e.clientX-drag[0])*.012;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.01,-1.4,1.4)
    drag=[e.clientX,e.clientY];redraw()
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointercancel=()=>{drag=null}
  const change=d=>{zoom=T.MathUtils.clamp(zoom+d,.75,2);redraw()}
  const home=()=>setViewMode(mode)
  canvas.ondblclick=home
  canvas.onkeydown=e=>{
    let a={ArrowUp:()=>pitch=Math.min(1.4,pitch+.13),ArrowDown:()=>pitch=Math.max(-1.4,pitch-.13),ArrowLeft:()=>yaw+=.16,ArrowRight:()=>yaw-=.16,Home:home,'+':()=>change(.15),'-':()=>change(-.15)}[e.key]
    if(typeof a==='function'){e.preventDefault();a();redraw()}
  }
  $('zoomIn').onclick=()=>change(.18);$('zoomOut').onclick=()=>change(-.18)
  $('viewReset').onclick=home
  $('fanPause').onclick=()=>{paused=!paused;$('fanPause').textContent=paused?'팬 시작':'팬 정지';redraw()}
  function motion(){paused=reduced.matches;$('fanPause').hidden=paused;start=0;redraw()}
  motion();reduced.addEventListener('change',motion)
  function expand(){
    const big=$('stage3dWrap').classList.toggle('wide')
    let wrap=$('stage3dWrap')
    for(let node=wrap;node&&node!==document.body;node=node.parentElement){
      for(let child of node.parentElement.children)if(child!==node)child.inert=big
    }
    $('viewExpand').textContent=big?'닫기':'크게 보기';$('viewExpand').focus({preventScroll:true})
    document.body.classList.toggle('viewer-open',big)
    $('stage3dWrap').setAttribute('aria-label',big?'확대된 조립 모형':'조립 모형')
    resize()
  }
  $('viewExpand').onclick=expand
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('viewer-open'))expand()})
  new ResizeObserver(resize).observe(view)
  new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active)redraw()}).observe(view)
  document.addEventListener('visibilitychange',redraw)
  canvas.addEventListener('webglcontextrestored',()=>{resize();redraw()})
  window.KKULTEM_3D={setViewMode,updateBuild,replay,focusPart}
  resize()
  if(window.__KKULTEM_PENDING_3D__)updateBuild(window.__KKULTEM_PENDING_3D__)
}
try{install()}catch(err){
  renderer?.dispose()
  view.querySelector('canvas')?.remove()
  view.classList.remove('hardware');$('stage3dRig').hidden=false
  $('stageTip').textContent='입체 사진 보기입니다. 드래그로 각도를 바꾸고 부품 이름으로 위치를 확인하세요.'
  const script=document.createElement('script');script.src='viewer-fallback.js';document.head.append(script)
}
