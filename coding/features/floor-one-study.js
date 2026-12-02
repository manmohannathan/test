// Content prototype: direct manipulation explains a concept associated with each name.
// Neither scene asserts the real floor plan, equipment inventory or curriculum.
export function createFloorOneStudy({point,language='en',initialRoom=0}){
 const root=document.createElement('section'),choices=document.createElement('div');choices.className='room-choices';root.append(choices);
 const word=(en,ms)=>language==='ms'?ms:en;
 const panel=document.createElement('div');panel.className='floor-one-study';root.append(panel);
 let room=initialRoom===1?1:0,connected=false,step=0,raf=0,start=0,drag=null,dead=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const note=document.createElement('p');note.className='study-footnote';note.textContent=word('Illustrative explanation linked to the directory name. This is not a surveyed room, a campus network map or a record of the lab’s teaching activities.','Penerangan ilustrasi berkaitan nama direktori. Ini bukan bilik yang ditinjau, peta rangkaian kampus atau rekod aktiviti pengajaran makmal.');root.append(note);
 point.facilities.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.room=i;b.onclick=()=>{room=i;draw()};choices.append(b)});
 const svgHead='<svg viewBox="0 0 900 520" xmlns="http://www.w3.org/2000/svg" aria-label="Interactive illustrative room">';
 const shell=`<rect width="900" height="520" fill="#ebe5d8"/><path d="M0 0H900L835 60H65Z" fill="#d3d9d3"/><path d="M0 0L65 60V392L0 455Z" fill="#c3d0c8"/><path d="M900 0L835 60V392L900 455Z" fill="#b6c5c0"/><rect x="65" y="60" width="770" height="332" fill="#f7f0e3"/><path d="M65 392H835L900 520H0Z" fill="#c8b39b"/><path d="M65 392H835M0 450H900M0 505H900M230 392L155 520M450 392V520M670 392L745 520" fill="none" stroke="#ad9b86"/><rect x="100" y="95" width="210" height="85" rx="4" fill="#dbe4dc"/><path d="M115 148L155 118L198 143L230 117L295 151" stroke="#7c9f90" stroke-width="4" fill="none"/>`;
 function result(message){panel.querySelector('.study-result').textContent=message}
 function animate(){cancelAnimationFrame(raf);if(!connected||room!==0||dead)return;const dot=panel.querySelector('.signal');start=performance.now();function tick(now){if(dead||room!==0||!connected)return;const t=Math.min(1,(now-start)/2600),p=t<.5?{x:220+(450-220)*t*2,y:248+(325-248)*t*2}:{x:450+(700-450)*(t-.5)*2,y:325+(248-325)*(t-.5)*2};dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);if(t<1&&!reduced.matches)raf=requestAnimationFrame(tick);else{dot.setAttribute('cx',700);dot.setAttribute('cy',248);result(word('Connection complete. The message travelled from the workstation, through the switch, to the server. Disconnect the cable to see why the path matters.','Sambungan lengkap. Mesej bergerak dari komputer melalui suis ke pelayan. Putuskan kabel untuk melihat kepentingan laluan ini.'));}}raf=requestAnimationFrame(tick)}
 function networkAction(){connected=!connected;draw();if(connected)animate()}
 function productionAction(){step=Math.min(2,step+1);draw()}
 function draw(){
  cancelAnimationFrame(raf);drag=null;[...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===room)));
  const intro=word(room===0?'Drag the loose cable into the switch port. Tap the equipment to understand its role.':'Drag the work card from planning to processing, then to review. Observe what each stage contributes.',room===0?'Seret kabel longgar ke port suis. Ketik peralatan untuk memahami peranannya.':'Seret kad kerja daripada perancangan ke pemprosesan, kemudian semakan. Perhatikan sumbangan setiap peringkat.');
  panel.innerHTML=`<p class="study-instruction">${intro}</p>`+svgHead+shell+(room===0?`
   <text x="450" y="90" text-anchor="middle" font-size="27">${word('How a message reaches its destination','Bagaimana mesej sampai ke destinasi')}</text>
   <path class="wire ${connected?'active-wire':''}" d="M220 248L${connected?'450 325':'385 345'}"/><path class="wire ${connected?'active-wire':''}" d="M450 325L700 248"/>
   <g data-object="workstation" role="button" tabindex="0" aria-label="${word('Explain workstation','Terangkan komputer')}"><rect x="141" y="203" width="158" height="112" rx="9" fill="#365862"/><rect x="151" y="214" width="138" height="83" fill="#a9d0c3"/><path d="M174 256H260M174 271H236" stroke="#365862" stroke-width="5"/><path d="M220 315V342M186 343H255" stroke="#365862" stroke-width="9"/><text x="220" y="376" text-anchor="middle" font-size="36">${word('Workstation','Komputer')}</text></g>
   <g data-object="switch" role="button" tabindex="0" aria-label="${word('Explain switch','Terangkan suis')}"><rect x="386" y="288" width="128" height="69" rx="9" fill="#697f8a"/><rect x="433" y="312" width="34" height="26" fill="${connected?'#a8d5b8':'#252b40'}" stroke="#fff" stroke-width="3"/><circle cx="495" cy="305" r="5" fill="${connected?'#bce1b1':'#c19372'}"/><text x="450" y="389" text-anchor="middle" font-size="36">${word('Switch','Suis')}</text></g>
   <g data-object="server" role="button" tabindex="0" aria-label="${word('Explain server','Terangkan pelayan')}"><rect x="653" y="166" width="94" height="169" rx="7" fill="#365862"/><path d="M666 196H735M666 232H735M666 268H735M666 305H735" stroke="#a4babe" stroke-width="13"/><text x="700" y="376" text-anchor="middle" font-size="36">${word('Server','Pelayan')}</text></g>
   <circle class="signal" cx="${connected?700:220}" cy="248" r="9" visibility="${connected?'visible':'hidden'}"/>
   <g data-object="cable" role="button" tabindex="0" aria-label="${word(connected?'Disconnect cable':'Connect cable','Sambung atau putuskan kabel')}" transform="translate(${connected?'450 325':'385 345'})"><circle r="58" fill="transparent"/><rect x="-13" y="-9" width="26" height="18" rx="3" fill="#b58447" stroke="#fff" stroke-width="3"/></g>
   <text x="450" y="479" text-anchor="middle" font-size="27">${word(connected?'Connected — tap the cable to disconnect':'Loose cable → switch port','Kabel longgar → port suis')}</text>
  `:`
   <text x="450" y="90" text-anchor="middle" font-size="27">${word('Follow a work item through a process','Ikuti item kerja melalui proses')}</text>
   <path d="M180 320H720" stroke="#617e87" stroke-width="6" stroke-dasharray="9 9"/>
   ${[word('Plan','Rancang'),word('Process','Proses'),word('Review','Semak')].map((label,i)=>`<g data-object="stage-${i}" role="button" tabindex="0" aria-label="${label}"><rect x="${100+i*270}" y="235" width="160" height="145" rx="12" fill="${i<=step?'#a7c6b5':'#d3d6cb'}" stroke="#617e87" stroke-width="3"/><text x="${180+i*270}" y="220" text-anchor="middle" font-size="36">${label}</text><text x="${180+i*270}" y="353" text-anchor="middle" font-size="25">${['01','02','03'][i]}</text></g>`).join('')}
   <g data-object="card" role="button" tabindex="0" aria-label="${word('Move work card to the next stage','Gerakkan kad kerja ke peringkat seterusnya')}" transform="translate(${180+step*270} 285)"><rect x="-70" y="-48" width="140" height="96" fill="transparent"/><rect x="-53" y="-33" width="106" height="66" rx="7" fill="#fff3d8" stroke="#82674e" stroke-width="3"/><path d="M-32 -12H32M-32 1H13M-32 14H24" stroke="#82674e" stroke-width="4"/></g>
   <text x="450" y="465" text-anchor="middle" font-size="27">${word(step===2?'Reviewed — the work item has completed the sequence.':'Move the card one stage to the right.','Gerakkan kad satu peringkat ke kanan.')}</text>
  `)+'</svg><p class="study-result" role="status" aria-live="polite"></p>';
  const reset=document.createElement('button');reset.type='button';reset.className='study-reset';reset.textContent=word('Reset this explanation','Tetapkan semula penerangan');reset.onclick=()=>{connected=false;step=0;draw()};panel.append(reset);
  result(room===0?word(connected?'The path is connected. Tap the cable to disconnect and compare.':'The disconnected cable interrupts this illustrated path. Connect it to watch the message travel.','Kabel terputus menghalang laluan ilustrasi ini. Sambungkannya untuk melihat pergerakan mesej.'):stageText(step));
  const svg=panel.querySelector('svg');
  const pointAt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
  function activate(key){if(key==='cable')networkAction();else if(key==='card')productionAction();else if(key.startsWith('stage-'))result(stageText(Number(key.slice(6))));else result(word({workstation:'The workstation creates the message. Its connection carries that message into the network.',switch:'The switch connects devices and forwards data along the illustrated path.',server:'The server is the destination in this example. A complete path lets the message reach it.'}[key],{workstation:'Komputer menghasilkan mesej dan menghantarnya ke rangkaian.',switch:'Suis menghubungkan peranti dan menghantar data pada laluan ilustrasi.',server:'Pelayan ialah destinasi dalam contoh ini. Laluan lengkap membolehkan mesej sampai.'}[key]));}
  svg.querySelectorAll('[data-object]').forEach(obj=>{
   obj.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const key=obj.dataset.object;activate(key);panel.querySelector(`[data-object="${key}"]`)?.focus()}});
   obj.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;const key=obj.dataset.object,p=pointAt(e);drag={key,obj,id:e.pointerId,start:p,last:p,moved:false};obj.setPointerCapture(e.pointerId);if(['cable','card'].includes(key))e.preventDefault()});
   obj.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=pointAt(e);drag.last=p;drag.moved ||= Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>10;if(drag.moved&&['cable','card'].includes(drag.key)){obj.setAttribute('transform',`translate(${Math.max(60,Math.min(840,p.x))} ${Math.max(120,Math.min(460,p.y))})`);e.preventDefault()}});
   obj.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;
    if(!d.moved){activate(d.key);return}
    if(d.key==='cable'){const hit=Math.hypot(d.last.x-450,d.last.y-325)<62;connected=hit;draw();if(hit)animate()}
    else if(d.key==='card'){const next=Math.min(2,step+1);if(Math.abs(d.last.x-(180+270*next))<85&&Math.abs(d.last.y-305)<100)step=next;draw()}
   });
   obj.addEventListener('pointercancel',()=>{drag=null;draw()});
  });
 }
 function stageText(i){return word([
  'Plan: define the work before it starts. In this illustration, the card represents one work item.',
  'Process: carry out the planned work. Moving the card makes its current stage visible.',
  'Review: examine the outcome. Showing stages helps people identify where work is and what happens next.'
 ][i],[
  'Rancang: tentukan kerja sebelum bermula. Dalam ilustrasi ini, kad mewakili satu item kerja.',
  'Proses: laksanakan kerja yang dirancang. Kedudukan kad menunjukkan peringkat semasa.',
  'Semak: teliti hasil kerja. Peringkat membantu mengenal pasti kedudukan kerja dan langkah seterusnya.'
 ][i])}
 draw();return {element:root,dispose(){dead=true;cancelAnimationFrame(raf);drag=null},pause(){cancelAnimationFrame(raf)}};
}
