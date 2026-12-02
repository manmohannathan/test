import { buildFloorOneRoom } from './floor-one-room.js';
// Reversible model interactions. Every original mesh transform/material is retained.
export function createInteractionEffects({THREE,reducedMotion}) {
 const clamp=v=>Math.max(0,Math.min(1,v));
 function prepare(e){
  if(e.fx)return;const root=new THREE.Group();root.name='Atelier interactions';e.normalized.add(root);
  const materials=[],transforms=[];e.model.traverse(node=>{transforms.push({node,position:node.position.clone(),quaternion:node.quaternion.clone(),visible:node.visible});if(!node.isMesh)return;for(const m of [node.material].flat())materials.push({node,m,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite,color:m.color?.clone()})});
  e.fx={root,materials,transforms,mode:null,selected:-1,slabs:[],amount:.25,displayAmount:.25,last:0};
 }
 function restore(e){for(const {m,opacity,transparent,depthWrite,color} of e.fx.materials){m.opacity=opacity;m.transparent=transparent;m.depthWrite=depthWrite;if(color)m.color.copy(color)}for(const {node,position,quaternion,visible} of e.fx.transforms){node.position.copy(position);node.quaternion.copy(quaternion);node.visible=visible}}
 function reset(e){if(!e?.fx)return;restore(e);const f=e.fx;f.mode=null;f.selected=-1;f.amount=f.displayAmount=.25;e.model.visible=true;if(f.floors)f.floors.visible=false;if(f.light)f.light.visible=false;if(f.ruler)f.ruler.visible=false;if(f.water)f.water.visible=false;if(f.walk)f.walk.visible=false;e.parts.forEach(p=>p.anchor.position.copy(p.position));e.floorBands?.forEach(b=>{b.fill.visible=false;b.outline.visible=false})}
 function inspect(e,index){
  if(!e.fx||index<0)return;const f=e.fx;f.selected=index;if(f.mode!=='inspect')return;
  const selected=e.parts[index]?.meshes||[];
  for(const item of f.materials){const dim=selected.length&&!selected.includes(item.node);item.m.opacity=item.opacity;item.m.transparent=item.transparent;item.m.depthWrite=item.depthWrite;if(item.color)item.m.color.copy(item.color).lerp(new THREE.Color(0xb7c3bb),dim?.25:0)}
 }
 function box(parent,size,pos,color){const obj=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color,roughness:.85}));obj.position.set(...pos);parent.add(obj);return obj}
 function floorStudy(e){
  const f=e.fx;if(f.floors)return;const b=e.towerBox,z=b.getSize(new THREE.Vector3()),h=z.y/13;
  f.floors=new THREE.Group();f.root.add(f.floors);
  for(let i=0;i<13;i++){
   const slab=box(f.floors,[z.x,h*.08,z.z],[0,0,0],0xc8b28c);slab.userData.floorIndex=i;
   const edge=new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry),new THREE.LineBasicMaterial({color:0xd6ad72}));slab.add(edge);
   const room=new THREE.Group();slab.add(room);slab.userData.room=room;
   box(room,[z.x,h*.6,z.z*.035],[0,h*.34,-z.z*.48],0xe6dfcb);box(room,[z.x*.035,h*.6,z.z],[z.x*.48,h*.34,0],0xd6d9cf);
   if(i===0){buildFloorOneRoom(THREE,room,z,h);room.visible=false;f.slabs.push(slab);continue;}
   // Layout variation is illustrative; the building export has no surveyed interiors.
   const kind=e.target.points[i].sceneType,cols=['lab','code','research','game','lecture'].includes(kind)?3:2,rows=kind==='lecture'?2:1;
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const x=-z.x*.29+c*z.x*.58/(cols-1),zz=-z.z*.12+r*z.z*.4;
    box(room,[z.x*.17,h*.06,z.z*.23],[x,h*.29,zz],0xb18050);
    box(room,[z.x*.025,h*.22,z.z*.025],[x,h*.16,zz],0x173b45);
    box(room,[z.x*.12,h*.17,z.z*.12],[x,h*.13,zz+z.z*.2],0x397c76);
    if(['lab','code','research','game','finance'].includes(kind))box(room,[z.x*.1,h*.14,z.z*.018],[x,h*.39,zz],0x214856);
   }
   if(kind==='support')box(room,[z.x*.65,h*.3,z.z*.15],[0,h*.19,z.z*.33],0x377d76);
   if(kind==='lecture'||kind==='language')box(room,[z.x*.65,h*.35,z.z*.025],[0,h*.33,-z.z*.44],0x295851);
   if(kind==='observatory'){const tube=box(room,[z.x*.35,h*.16,z.z*.12],[0,h*.57,0],0xe8dfd5);tube.rotation.z=.3;box(room,[z.x*.03,h*.4,z.z*.03],[0,h*.27,0],0x294b55);}
   room.visible=false;f.slabs.push(slab);
  }
  const points=[new THREE.Vector3(),new THREE.Vector3()];f.ruler=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineDashedMaterial({color:0xb88857,dashSize:z.x*.06,gapSize:z.x*.03}));f.root.add(f.ruler);
 }
 function clockHands(e){
  if(e.fx.hands)return;const pins=[];e.model.traverse(n=>{if(n.name.startsWith('Clock centre pin'))pins.push(n)});
  const center=e.modelBox.getCenter(new THREE.Vector3()).sub(e.model.position);e.fx.hands=[];
  for(const t of e.fx.transforms){if(!/^Clock (minute|hour) hand/.test(t.node.name)||!pins.length)continue;const pin=pins.reduce((a,b)=>a.position.distanceTo(t.position)<b.position.distanceTo(t.position)?a:b);const axis=new THREE.Vector3(0,1,0).applyQuaternion(pin.quaternion).normalize();e.fx.hands.push({...t,pivot:pin.position.clone(),axis,hour:t.node.name.startsWith('Clock hour')})}
 }
 function waterStudy(e){
  const f=e.fx;if(f.water)return;f.water=new THREE.Group();f.root.add(f.water);f.jets=[];
  e.normalized.updateWorldMatrix(true,true);const inverse=e.normalized.matrixWorld.clone().invert(),basins=[];
  e.model.traverse(n=>{if(/^Fountain water(?:\.\d+)?$/.test(n.name)){const bounds=new THREE.Box3();n.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.computeBoundingBox();bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)))}});if(!bounds.isEmpty())basins.push(bounds)}});
  if(!basins.length)basins.push(e.parts[1].bounds.clone());
  e.parts[1].focusBounds=basins.reduce((a,b)=>Math.abs(a.getCenter(new THREE.Vector3()).x)<Math.abs(b.getCenter(new THREE.Vector3()).x)?a:b).clone();
  const material=new THREE.LineBasicMaterial({color:0xa4e9ff,transparent:true,opacity:.9});
  for(const basin of basins)for(let i=0;i<8;i++){
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(33*3),3));
   const line=new THREE.Line(geometry,material);f.water.add(line);
   const drop=new THREE.Mesh(new THREE.SphereGeometry(.02,6,4),new THREE.MeshBasicMaterial({color:0xd8f5ff}));f.water.add(drop);f.jets.push({line,drop,basin,index:i});
  }
 }
 function walkStudy(e){
  const f=e.fx;if(f.walk)return;f.walk=new THREE.Group();f.root.add(f.walk);
  f.walkLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineDashedMaterial({color:0xe8c4ff,dashSize:1,gapSize:.6}));f.walk.add(f.walkLine);
  f.visitor=new THREE.Group();f.walk.add(f.visitor);
  const mat=new THREE.MeshStandardMaterial({color:0xdab2ff,roughness:.7});
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.21,.3,.7,8),mat);torso.position.y=.73;f.visitor.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:0xf3d0b1}));head.position.y=1.33;f.visitor.add(head);
  for(const x of [-.13,.13]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.4,6),mat);leg.position.set(x,.2,0);f.visitor.add(leg)}
 }
 function setMode(e,mode,data={}){
  if(!e?.model)return;prepare(e);const f=e.fx;const changed=f.mode!==mode||f.selected!==(data.index??0);if(changed)reset(e);f.mode=mode;f.selected=data.index??0;
  if(mode==='floors'&&e.towerBox){
   floorStudy(e);f.floors.visible=true;f.ruler.visible=true;f.amount=.55;if(changed)f.displayAmount=.02;
   for(const item of f.materials){if(/Tower|tower/.test(item.node.name)){item.m.opacity=.15;item.m.transparent=true;item.m.depthWrite=false}}
  }else if(mode==='inspect'){
   inspect(e,f.selected);f.amount=0;f.displayAmount=0;
   const match=n=>e.target.id==='lisc'&&f.selected===0?/^Canopy hall/.test(n.name):e.target.points[f.selected].match.some(prefix=>n.name.startsWith(prefix));
   f.movers=f.transforms.filter(t=>{if(!match(t.node))return false;for(let p=t.node.parent;p&&p!==e.model;p=p.parent)if(match(p))return false;return true});
   if(e.target.id==='labuanclocktower')clockHands(e);
   if(e.target.id==='lisc'&&f.selected===1){waterStudy(e);f.water.visible=true;f.amount=.45;e.model.traverse(n=>{if(n.name.startsWith('Fountain water jets'))n.visible=false});}
   if((e.target.id==='lisc'||e.target.id==='labuanclocktower')&&f.selected===2){walkStudy(e);f.walk.visible=true;f.amount=.15;}
   if(e.target.id==='surrenderpoint'){
    if(!f.light){f.light=new THREE.SpotLight(0xffd69b,2.2,0,.11,.45,0);f.root.add(f.light);f.root.add(f.light.target)}f.light.visible=true;f.amount=.5;
   }
  }
 }
 function manipulate(e,value){if(!e?.fx?.mode)return;e.fx.amount=clamp(value)}
 function tick(e,now){
  const f=e.fx;if(!f?.mode)return;const dt=f.last?Math.min(.1,(now-f.last)/1000):.016;f.last=now;
  f.displayAmount=reducedMotion.matches?f.amount:THREE.MathUtils.lerp(f.displayAmount,f.amount,1-Math.exp(-14*dt));const a=f.displayAmount;
  if(f.mode==='floors'){
   const b=e.towerBox,z=e.focusSize,h=z.y/13;
   f.slabs.forEach((slab,i)=>{const selected=i===f.selected;slab.visible=true;slab.position.set((b.min.x+b.max.x)/2+(selected?-z.x*(.2+a*1.4):0),b.min.y+(i+.5)*h,(b.min.z+b.max.z)/2+(selected?z.z*.25:0));if(selected&&i===0)slab.position.x=e.modelBox.min.x-z.x*(.95+a);slab.material.transparent=!selected;slab.material.opacity=selected?1:.16;slab.material.depthWrite=selected;slab.userData.room.visible=selected;slab.scale.set(selected?1.65:1,1,selected?1.65:1);slab.userData.room.scale.y=selected?3:1;slab.material.color.setHex(selected?0xc6aa7c:0xa5bfb4);e.parts[i].anchor.position.copy(slab.position);e.parts[i].anchor.position.z+=z.z*.53});
   const slab=f.slabs[f.selected],positions=f.ruler.geometry.attributes.position;positions.setXYZ(0,(b.min.x+b.max.x)/2,slab.position.y,slab.position.z);positions.setXYZ(1,slab.position.x,slab.position.y,slab.position.z);positions.needsUpdate=true;f.ruler.computeLineDistances();
  }else if(e.target.id==='labuanclocktower'&&f.selected===0){
   for(const h of f.hands){const angle=a*Math.PI*24/(h.hour?12:1),q=new THREE.Quaternion().setFromAxisAngle(h.axis,-angle);h.node.position.copy(h.position).sub(h.pivot).applyQuaternion(q).add(h.pivot);h.node.quaternion.copy(q).multiply(h.quaternion)}
  }else if(e.target.id==='lisc'&&f.selected===1){
   const clock=reducedMotion.matches?0:now*.0004;
   f.jets.forEach(({line,drop,basin:b,index:i})=>{const s=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3()),radius=Math.max(.1,Math.min(s.x,s.z)*.4),base=b.max.y+.025,height=radius*(.25+a*1.7),angle=i*Math.PI/4,attr=line.geometry.attributes.position;
    const at=u=>new THREE.Vector3(p.x+Math.cos(angle)*radius*u,base+4*height*u*(1-u),p.z+Math.sin(angle)*radius*u);
    for(let k=0;k<33;k++){const q=at(k/32);attr.setXYZ(k,q.x,q.y,q.z)}attr.needsUpdate=true;line.geometry.computeBoundingSphere();drop.position.copy(at((clock+i/8)%1));drop.scale.setScalar(radius*1.5);
   });
  }else if((e.target.id==='lisc'||e.target.id==='labuanclocktower')&&f.selected===2){
   const b=e.parts[2].bounds,s=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3()),alongX=s.x>s.z,len=(alongX?s.x:s.z)*.72;
   const start=p.clone(),end=p.clone();start.y=end.y=b.max.y+.03;start[alongX?'x':'z']-=len/2;end[alongX?'x':'z']+=len/2;
   const attr=f.walkLine.geometry.attributes.position;attr.setXYZ(0,start.x,start.y,start.z);attr.setXYZ(1,end.x,end.y,end.z);attr.needsUpdate=true;f.walkLine.geometry.computeBoundingSphere();f.walkLine.computeLineDistances();
   f.visitor.position.lerpVectors(start,end,a);f.visitor.rotation.y=alongX?Math.PI/2:0;f.visitor.scale.setScalar(e.modelBox.getSize(new THREE.Vector3()).y*.16);
  }else if(e.target.id==='surrenderpoint'){
   const b=e.modelBox,z=b.getSize(new THREE.Vector3()),p=e.parts[f.selected].position;f.light.position.set(p.x+z.x*(a-.5)*1.4,b.max.y+z.y*.6,p.z+z.z*.8);f.light.target.position.copy(p);f.light.target.updateMatrixWorld();
   // Suppress selection emissive so raking light reveals the model surface.
   for(const n of e.parts[f.selected].meshes)for(const m of [n.material].flat())if(m.emissive){m.emissive.copy(m.userData.originalEmissive);m.emissiveIntensity=m.userData.originalIntensity}
  }else{
   const height=e.modelBox.getSize(new THREE.Vector3()).y*.65;
   for(const t of f.movers||[])t.node.position.copy(t.position).add(new THREE.Vector3(0,height*a,0));
   e.parts[f.selected].anchor.position.copy(e.parts[f.selected].position).add(new THREE.Vector3(0,height*a,0));
  }
 }
 return {prepare,reset,inspect,setMode,tick,manipulate};
}
