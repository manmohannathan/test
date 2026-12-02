// Schematic zones for the two directory entries, not a surveyed interior.
export function buildFloorOneRoom(THREE,parent,size,height){
 const add=(zone,dim,pos,color)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...dim),new THREE.MeshStandardMaterial({color,roughness:.8}));mesh.position.set(...pos);mesh.userData.facilityIndex=zone;parent.add(mesh);return mesh};
 const w=size.x,d=size.z,h=height;
 for(const [zone,x,color] of [[0,-w*.24,0x75aaa4],[1,w*.24,0xc5a172]]){
  add(zone,[w*.44,h*.04,d*.88],[x,h*.07,0],color);
  add(zone,[w*.27,h*.06,d*.21],[x,h*.3,-d*.12],0x9d7657);
  for(const dx of [-.09,.09])add(zone,[w*.025,h*.24,d*.025],[x+w*dx,h*.18,-d*.12],0x365967);
  add(zone,[w*.12,h*.13,d*.1],[x,h*.15,d*.13],0x345b65);
  if(zone===0){
   add(zone,[w*.16,h*.2,d*.025],[x,h*.43,-d*.12],0x294d5c);
   add(zone,[w*.11,h*.48,d*.17],[x-w*.12,h*.3,-d*.32],0x365560);
  }else{
   add(zone,[w*.34,h*.28,d*.025],[x,h*.35,-d*.38],0x3e5d63);
   for(let i=0;i<3;i++)add(zone,[w*.075,h*.12,d*.01],[x+(i-1)*w*.1,h*.36,-d*.361],0xe3cba5);
  }
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=240;const ctx=canvas.getContext('2d');ctx.fillStyle=zone?'#65492e':'#234d50';ctx.fillRect(0,0,768,240);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='500 48px sans-serif';
  const lines=zone?['Production','Control Lab']:['Information Technology','and Communication Sector'];lines.forEach((s,i)=>ctx.fillText(s,384,91+i*68,730));
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
  const label=new THREE.Mesh(new THREE.PlaneGeometry(w*.43,d*.25),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));label.rotation.x=-Math.PI/2;label.position.set(x,h*.1,d*.32);label.userData.facilityIndex=zone;parent.add(label);
 }
 add(0,[w*.018,h*.25,d*.6],[0,h*.2,-d*.12],0xc7cfc3);
}
