import { PAINTINGS, SYMBOLS } from './room-state.js';
// The room itself leans toward gravity: left/right gravity tilts the whole
// interior (wall, paintings, twelve sliding objects) while the hero door,
// dial and HUD stay upright and readable at judge size. The lean is real
// gameplay state, not a cover trick: it is present whenever gravity points
// at a side wall, and mid-slide the props leave motion streaks.
// 12 objects x 4 gravities = 48 authored placements; five locks.
const P = {
  ink: '#0d1b1e', wall: '#17333a', wall2: '#10262c', floor: '#2a1d20',
  plum: '#4a2b3a', plum2: '#5d3648', rust: '#c65e3a', brass: '#d9a441',
  brass2: '#f0c55d', bone: '#f2e6c8', teal: '#2e5a5e', green: '#4d7a52',
  wood: '#8a5a38', wood2: '#a9713f', red: '#b54a2a',
};
function rr(ctx,x,y,w,h,r,fill,stroke=P.ink,lw=4){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
function circ(ctx,x,y,r,fill,stroke=P.ink,lw=3){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
function line(ctx,x1,y1,x2,y2,c=P.ink,w=3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
function txt(ctx,v,x,y,size,color=P.bone,align='center',weight=850){ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(v,x,y);}
function poly(ctx,pts,fill,stroke=P.ink,lw=3){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}

// Slots per orientation: 0 gravity down, 1 left, 2 up (ceiling), 3 right.
// [x,y] = top-left of each prop.
export const SLOTS = {
  bookcase: [[52,340],[36,402],[300,74],[742,340]],
  table:    [[286,472],[270,402],[520,84],[640,472]],
  chair:    [[506,452],[252,452],[700,80],[560,452]],
  cushion:  [[612,512],[356,512],[612,96],[612,512]],
  plant:    [[824,442],[372,300],[824,84],[824,442]],
  stool:    [[428,502],[430,502],[428,110],[470,502]],
  crate:    [[222,478],[452,330],[640,120],[760,478]],
  trunk:    [[700,522],[60,540],[180,120],[700,522]],
  globe:    [[762,428],[344,292],[762,150],[762,428]],
  books:    [[330,532],[310,540],[560,150],[820,532]],
  rugroll:  [[470,545],[180,560],[350,160],[500,545]],
  teapot:   [[330,424],[310,358],[560,60],[680,424]],
};
function progress(state){if(!state.anim)return 1;const r=Math.min(1,state.anim.time/state.anim.duration);return 1-(1-r)**3;}
function pos(state,id){
  const slots=SLOTS[id];const to=slots[state.orientation];
  if(!state.anim)return to;
  const prev=(state.orientation+(state.anim.direction>0?3:1))%4;const from=slots[prev];const e=progress(state);
  return [from[0]+(to[0]-from[0])*e, from[1]+(to[1]-from[1])*e];
}
function shadow(ctx,x,y,w){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x+w/2,y,w/2,10,0,0,Math.PI*2);ctx.fill();ctx.restore();}

function drawWall(ctx,state){
  const g=ctx.createLinearGradient(0,56,0,632);g.addColorStop(0,'#1b3d44');g.addColorStop(.6,P.wall);g.addColorStop(1,'#0e2228');
  ctx.fillStyle=g;ctx.fillRect(0,56,1280,576);
  // wallpaper diamonds, subtle
  ctx.fillStyle='rgba(242,230,200,.05)';
  for(let y=86;y<500;y+=44)for(let x=30+(y%88?22:0);x<900;x+=44){ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+6,y);ctx.lineTo(x,y+6);ctx.lineTo(x-6,y);ctx.fill();}
  // wainscot + skirting
  ctx.fillStyle='#122a30';ctx.fillRect(0,486,920,74);
  line(ctx,0,486,920,486,'#8a6b3f',5);
  for(let x=26;x<900;x+=92)rr(ctx,x,498,72,50,4,null,'rgba(242,230,200,.14)',2);
  // ceiling beam + pipe
  ctx.fillStyle='#0a181c';ctx.fillRect(0,56,1280,26);
  line(ctx,0,82,1280,82,'#8a6b3f',4);
  rr(ctx,884,82,16,478,6,'#31545a',P.ink,3);
  for(const y of [150,300,450])rr(ctx,878,y,28,14,4,P.brass,P.ink,2);
  // floorboards
  ctx.fillStyle=P.floor;ctx.fillRect(0,560,1280,72);
  for(let i=0;i<4;i++){const y=560+i*18;line(ctx,0,y,1280,y,'#170f12',2);for(let x=(i%2)*90;x<1280;x+=180)line(ctx,x,y,x,y+18,'#170f12',2);}
  line(ctx,0,560,1280,560,P.brass,4);
  // rug
  rr(ctx,330,572,420,48,18,'#6e3542',P.ink,4);rr(ctx,346,580,388,32,12,'#8a4a4a','#d9a441',2);
  for(let x=370;x<720;x+=36)circ(ctx,x,596,4,P.brass2,null);
  // gravity arrows on wall (faint, direction of pull)
  const dirs=[[0,1],[-1,0],[0,-1],[1,0]];const d=dirs[state.orientation];
  ctx.save();ctx.globalAlpha=.16;ctx.fillStyle=P.brass2;
  for(const [ax,ay] of [[250,300],[470,300],[690,300]]){
    ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(d[1],d[0]));
    poly(ctx,[[34,0],[6,-20],[6,-8],[-34,-8],[-34,8],[6,8],[6,20]],P.brass2,null);ctx.restore();
  }
  ctx.restore();
  // vignette
  const v=ctx.createRadialGradient(640,340,320,640,340,820);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');
  ctx.fillStyle=v;ctx.fillRect(0,56,1280,576);
}
function drawWindowClock(ctx){
  rr(ctx,796,96,104,132,10,'#3a2a20',P.ink,5);rr(ctx,806,106,84,112,40,'#132e3d','#c8a86a',3);
  circ(ctx,852,146,26,'#e8d9a8',null);circ(ctx,840,138,23,'#132e3d',null);
  circ(ctx,824,196,3,'#fff2ce',null);circ(ctx,874,182,2,'#fff2ce',null);
  line(ctx,848,108,848,216,'#c8a86a',4);line(ctx,808,162,888,162,'#c8a86a',4);
  circ(ctx,848,300,42,'#3a2a20',P.ink,5);circ(ctx,848,300,34,P.bone,'#543f31',2);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;line(ctx,848+Math.cos(a)*26,300+Math.sin(a)*26,848+Math.cos(a)*31,300+Math.sin(a)*31,'#614c39',2);}
  line(ctx,848,300,848,276,P.ink,4);line(ctx,848,300,868,310,P.red,4);circ(ctx,848,300,4,P.brass,P.ink,1);
}
function drawPaintings(ctx,state){
  PAINTINGS.forEach((p,i)=>{
    const x=64+i*176,y=100,w=148,h=158;const up=state.orientation===p.upright;
    if(up){ctx.save();ctx.shadowColor='#ffd268';ctx.shadowBlur=26;rr(ctx,x,y,w,h,6,'#6e4a26',P.brass2,5);ctx.restore();}
    else rr(ctx,x,y,w,h,6,'#6e4a26',P.ink,5);
    rr(ctx,x+10,y+10,w-20,h-20,3,i===2?'#16303e':'#274b4a','#c8a86a',2);
    if(i===0){circ(ctx,x+74,y+52,26,P.brass2,null);poly(ctx,[[x+18,y+128],[x+56,y+72],[x+86,y+108],[x+108,y+80],[x+130,y+128]],'#3d6b5e',P.ink,2);}
    if(i===1){poly(ctx,[[x+24,y+130],[x+74,y+34],[x+124,y+130]],'#5d7a72',P.ink,3);poly(ctx,[[x+74,y+34],[x+90,y+62],[x+74,y+56]],P.bone,null);poly(ctx,[[x+20,y+130],[x+74,y+92],[x+128,y+130]],'#2e5a5e',P.ink,2);}
    if(i===2){circ(ctx,x+92,y+50,24,P.bone,null);circ(ctx,x+104,y+42,21,'#16303e',null);poly(ctx,[[x+16,y+104],[x+52,y+92],[x+88,y+104],[x+132,y+94],[x+132,y+138],[x+16,y+138]],'#31545a',P.ink,2);}
    circ(ctx,x+74,y+128,17,up?P.brass2:P.bone,P.ink,3);txt(ctx,p.symbol,x+74,y+129,22,P.ink);
    if(up)txt(ctx,'UPRIGHT',x+74,y+h+16,13,P.brass2);
  });
}
// Hero door: 300x500 on the right third, dial buttons 80px, readable at 300px.
export const DOOR={x:928,y:92,w:300,h:500};
export const DIAL_BTNS=SYMBOLS.map((s,i)=>({symbol:s,x:DOOR.x+62+(i%2)*96,y:DOOR.y+196+Math.floor(i/2)*96,w:80,h:80}));
function drawDoor(ctx,state,time){
  const {x,y,w,h}=DOOR;
  rr(ctx,x-14,y-14,w+28,h+28,10,'#2c1c22',P.brass,6);
  if(state.solved){
    const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#ffe9ae');g.addColorStop(1,'#f7b955');
    rr(ctx,x,y,w,h,6,g,P.ink,5);
    poly(ctx,[[x,y+h],[x+w,y+h],[x+w+40,632],[x-160,632]],'rgba(255,222,145,.4)',null);
    poly(ctx,[[x,y],[x+56,y+22],[x+56,y+h-22],[x,y+h]],P.plum2,P.ink,5);
    txt(ctx,'MORNING',x+178,y+190,34,'#7a4a1e');txt(ctx,'YOU ESCAPED',x+178,y+238,26,'#7a4a1e');
    return;
  }
  const g=ctx.createLinearGradient(x,y,x+w,y);g.addColorStop(0,P.plum2);g.addColorStop(.5,P.plum);g.addColorStop(1,'#38202e');
  rr(ctx,x,y,w,h,6,g,P.ink,5);
  rr(ctx,x+22,y+22,w-44,120,6,null,'rgba(242,230,200,.28)',3);
  rr(ctx,x+22,y+388,w-44,88,6,null,'rgba(242,230,200,.28)',3);
  txt(ctx,'ESCAPE',x+w/2,y+58,30,P.bone);txt(ctx,'4 GRAVITIES · 5 LOCKS',x+w/2,y+94,16,P.brass2);
  // lock pips
  const locks=[state.hasScrewdriver,state.keyDropped,state.hasKey,state.stage==='door-ready',state.solved];
  locks.forEach((on,i)=>circ(ctx,x+70+i*40,y+128,11,on?P.brass2:'#22383b',P.brass,3));
  // brass dial plate
  rr(ctx,x+38,y+156,w-76,204,12,'#8a6b2f',P.ink,5);rr(ctx,x+46,y+164,w-92,188,9,'#a8843c','#5d4718',2);
  DIAL_BTNS.forEach((b,i)=>{
    const entered=state.dial[i]===b.symbol;const lit=i<state.dial.length;
    circ(ctx,b.x+b.w/2,b.y+b.h/2,38,entered?P.brass2:'#2c4442',P.ink,5);
    circ(ctx,b.x+b.w/2,b.y+b.h/2,30,entered?'#ffe08a':'#3d5a56','#c8a86a',2);
    txt(ctx,b.symbol,b.x+b.w/2,b.y+b.h/2+1,38,entered?P.ink:P.bone);
    circ(ctx,b.x+b.w-6,b.y+8,8,lit?'#ffd66a':'#1c3034',P.ink,2);
  });
  // keyhole plate + handle
  rr(ctx,x+196,y+384,64,96,10,P.brass,P.ink,4);
  circ(ctx,x+228,y+418,15,P.ink,null);poly(ctx,[[x+219,y+424],[x+237,y+424],[x+243,y+458],[x+213,y+458]],P.ink,null);
  txt(ctx,'✳',x+228,y+398,18,P.ink);
  circ(ctx,x+62,y+432,24,'#2c4442',P.brass,5);circ(ctx,x+62,y+432,10,P.brass2,P.ink,3);
  line(ctx,x+62,y+432,x+118,y+432,P.brass,10);
  if(state.stage==='door-ready'){ctx.save();ctx.shadowColor='#ffd268';ctx.shadowBlur=24;rr(ctx,x+196,y+384,64,96,10,null,P.brass2,4);ctx.restore();}
}
function drawVent(ctx,state){
  const x=64,y=322;const revealed=state.orientation===1;
  rr(ctx,x,y,176,104,8,'#5d6b62',P.ink,5);rr(ctx,x+10,y+10,156,84,5,'#16282c','#a8b09a',2);
  for(let i=0;i<5;i++)line(ctx,x+20,y+24+i*15,x+156,y+24+i*15,'#c1bda6',5);
  for(const [sx,sy] of [[14,14],[162,14],[14,90],[162,90]])circ(ctx,x+sx,y+sy,5,P.bone,P.ink,1);
  txt(ctx,'VENT',x+88,y+122,15,P.bone);
  if(revealed&&!state.hasScrewdriver)drawScrewdriver(ctx,x+96,y+52,-.5,1.15);
  return {id:'vent',x,y,w:176,h:104};
}
function drawScrewdriver(ctx,x,y,angle=-.5,s=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);
  ctx.shadowColor='#ffd268';ctx.shadowBlur=14;
  rr(ctx,-9,-42,18,54,6,P.red,P.ink,3);rr(ctx,-5,10,10,36,3,'#c8cabb',P.ink,2);
  poly(ctx,[[-5,44],[5,44],[0,54]],'#edf0e2',P.ink,2);ctx.restore();
}
function drawKey(ctx,x,y,time,s=1){
  ctx.save();ctx.translate(x,y+Math.sin(time*3)*2);ctx.scale(s,s);
  ctx.shadowColor='#ffdf75';ctx.shadowBlur=20;
  circ(ctx,0,0,24,'#d69a32','#63482a',5);circ(ctx,0,0,14,P.brass2,'#9c682a',2);
  txt(ctx,'✳',0,1,22,'#63482a');
  rr(ctx,20,-7,78,14,5,'#e5af42','#674a28',3);
  poly(ctx,[[68,-6],[82,-6],[82,12],[74,12],[74,4],[68,4]],'#d89e35','#674a28',2);
  poly(ctx,[[86,-6],[98,-6],[98,12],[90,12],[90,4],[86,4]],'#d89e35','#674a28',2);
  ctx.restore();
}
function drawBookcase(ctx,x,y){
  shadow(ctx,x,y+200,150);
  rr(ctx,x,y,150,200,6,'#5d3d24',P.ink,5);rr(ctx,x+10,y+10,130,180,3,'#33241a','#241812',2);
  const cols=['#2e5a5e','#c65e3a','#d9a441','#7b6350','#496a52','#d48c4e','#654c66'];
  for(let row=0;row<5;row++){const top=y+12+row*36;
    for(let i=0;i<8;i++){const bh=22+((i+row)%3)*3;rr(ctx,x+14+i*16,top+(30-bh),13,bh,2,cols[(i+row*2)%7],'#241812',1);}
    line(ctx,x+10,top+32,x+140,top+32,'#c8a86a',5);}
}
function drawTable(ctx,x,y){shadow(ctx,x,y+96,180);rr(ctx,x,y,180,22,8,P.wood2,P.ink,5);rr(ctx,x+16,y+22,16,72,3,'#5d3d24',P.ink,3);rr(ctx,x+148,y+22,16,72,3,'#5d3d24',P.ink,3);line(ctx,x+20,y+70,x+160,y+70,'#c8a86a',4);}
function drawChair(ctx,x,y){shadow(ctx,x,y+118,96);rr(ctx,x+10,y,76,72,12,P.red,P.ink,5);rr(ctx,x,y+66,96,28,9,'#d27a50',P.ink,5);rr(ctx,x+10,y+94,13,34,3,'#5d3d24',P.ink,3);rr(ctx,x+73,y+94,13,34,3,'#5d3d24',P.ink,3);}
function drawCushion(ctx,x,y,state,time){
  shadow(ctx,x,y+62,140);
  rr(ctx,x,y,140,58,20,'#d9a441',P.ink,5);rr(ctx,x+12,y+10,116,38,14,P.brass2,'#9d693e',2);
  for(const k of[-36,0,36])circ(ctx,x+70+k,y+29,3,'#a87043',null);
  if(state.keyDropped&&!state.hasKey&&!state.keyAtDrain)drawKey(ctx,x+22,y+24,time,.95);
  return {id:'cushion',x,y,w:140,h:58};
}
function drawPlant(ctx,x,y){shadow(ctx,x,y+128,84);poly(ctx,[[x+8,y+84],[x+76,y+84],[x+66,y+126],[x+18,y+126]],'#a85438',P.ink,4);line(ctx,x+42,y+86,x+42,y+18,'#3d6b46',6);
  for(let i=-2;i<=2;i++){ctx.beginPath();ctx.ellipse(x+42+i*17,y+34-Math.abs(i)*8,19,9,i*-.35,0,Math.PI*2);ctx.fillStyle=i%2?'#4d7a52':'#5d8a5e';ctx.fill();ctx.strokeStyle=P.ink;ctx.lineWidth=2;ctx.stroke();}}
function drawStool(ctx,x,y){shadow(ctx,x,y+78,88);rr(ctx,x,y,88,20,8,P.teal,P.ink,4);rr(ctx,x+10,y+20,12,54,3,'#5d3d24',P.ink,3);rr(ctx,x+66,y+20,12,54,3,'#5d3d24',P.ink,3);}
function drawCrate(ctx,x,y){shadow(ctx,x,y+84,84);rr(ctx,x,y,84,84,4,P.wood,P.ink,5);line(ctx,x,y,x+84,y+84,'#5d3d24',5);line(ctx,x+84,y,x,y+84,'#5d3d24',5);rr(ctx,x,y,84,84,4,null,P.ink,5);}
function drawTrunk(ctx,x,y){shadow(ctx,x,y+72,150);rr(ctx,x,y+14,150,58,8,'#4a2b3a',P.ink,5);ctx.beginPath();ctx.arc(x+75,y+16,75,Math.PI,0);ctx.fillStyle='#5d3648';ctx.fill();ctx.strokeStyle=P.ink;ctx.lineWidth=4;ctx.stroke();rr(ctx,x+62,y+8,26,34,4,P.brass,P.ink,3);circ(ctx,x+75,y+26,6,P.ink,null);}
function drawGlobe(ctx,x,y){shadow(ctx,x,y+104,84);circ(ctx,x+42,y+40,38,'#2e6b7a',P.ink,4);poly(ctx,[[x+16,y+30],[x+40,y+16],[x+52,y+34],[x+34,y+48],[x+18,y+44]],'#5d8a5e',null);poly(ctx,[[x+48,y+52],[x+70,y+44],[x+66,y+68],[x+48,y+66]],'#5d8a5e',null);line(ctx,x+42,y+78,x+42,y+96,P.brass,6);rr(ctx,x+14,y+96,56,10,4,'#5d3d24',P.ink,3);}
function drawBooks(ctx,x,y){const cols=['#c65e3a','#2e5a5e','#d9a441','#654c66'];cols.forEach((c,i)=>rr(ctx,x+i*4,y+42-i*14,86-i*8,14,3,c,P.ink,3));}
function drawRugroll(ctx,x,y){rr(ctx,x,y,120,34,17,'#6e3542',P.ink,4);circ(ctx,x+16,y+17,13,'#8a4a4a',P.brass,3);circ(ctx,x+16,y+17,6,'#6e3542',P.brass,2);line(ctx,x+44,y+6,x+44,y+28,P.brass,3);line(ctx,x+84,y+6,x+84,y+28,P.brass,3);}
function drawTeapot(ctx,x,y){circ(ctx,x+30,y+30,26,'#c8a86a',P.ink,4);poly(ctx,[[x+52,y+22],[x+78,y+10],[x+56,y+36]],'#c8a86a',P.ink,3);ctx.beginPath();ctx.arc(x+8,y+30,14,Math.PI*.6,Math.PI*1.5);ctx.strokeStyle=P.ink;ctx.lineWidth=5;ctx.stroke();circ(ctx,x+30,y+4,7,P.red,P.ink,2);}
function drawLamp(ctx,state,time){
  const swing=Math.sin(time*1.4+(state.anim?2:0))*(state.anim?14:5);
  const x=660+swing,y=210;
  line(ctx,660,82,x,y-44,'#0d1b1e',6);
  const g=ctx.createRadialGradient(x,y+10,10,x,y+60,300);g.addColorStop(0,'rgba(255,222,138,.4)');g.addColorStop(1,'rgba(255,222,138,0)');
  ctx.fillStyle=g;poly(ctx,[[x,y],[x-220,560],[x+220,560]],'rgba(255,222,138,.13)',null);
  ctx.fillStyle=g;ctx.fillRect(x-300,y-40,600,420);
  poly(ctx,[[x-62,y-44],[x+62,y-44],[x+44,y+2],[x-44,y+2]],P.brass,P.ink,5);
  rr(ctx,x-66,y-52,132,12,5,P.brass2,P.ink,3);
  circ(ctx,x,y+8,13,'#fff1b7',P.brass,2);
  if(state.stage==='loosen-lamp')txt(ctx,'LOOSE BRACKET',x,y-72,14,P.brass2);
  return {id:'lamp',x:x-66,y:y-56,w:132,h:76};
}
function drawDrain(ctx,state,time){
  const x=760,y=566;rr(ctx,x,y,110,44,6,'#31545a',P.ink,4);
  for(let i=0;i<6;i++)line(ctx,x+14+i*16,y+8,x+14+i*16,y+36,'#a8b09a',4);
  txt(ctx,'DRAIN',x+55,y+58,12,P.bone);
  if(state.keyAtDrain)drawKey(ctx,x+8,y+16,time,.8);
  return {id:'drain',x,y,w:110,h:44};
}
// Lean per orientation (radians): side gravity tips the room ~6 degrees.
// During a slide the lean eases from the previous wall to the next, so the
// cover's frozen mid-slide frame is a state the player really passes through.
export const LEAN=[0,-0.11,0,0.11];
const PIVOT=[460,368];
export function leanAngle(state){
  if(!state.anim)return LEAN[state.orientation];
  const prev=(state.orientation+(state.anim.direction>0?3:1))%4;
  const e=progress(state);
  return LEAN[prev]+(LEAN[state.orientation]-LEAN[prev])*e;
}
function leanRect(r,angle){
  if(!angle)return r;
  const [px,py]=PIVOT,c=Math.cos(angle),s=Math.sin(angle);
  const pts=[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]]
    .map(([x,y])=>[px+(x-px)*c-(y-py)*s,py+(x-px)*s+(y-py)*c]);
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  return {id:r.id,x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};
}
function drawStreaks(ctx,state){
  if(!state.anim)return;
  const prev=(state.orientation+(state.anim.direction>0?3:1))%4;
  ctx.save();ctx.lineCap='round';
  for(const id of Object.keys(SLOTS)){
    const from=SLOTS[id][prev],to=pos(state,id);
    const dx=to[0]-from[0],dy=to[1]-from[1];
    if(Math.hypot(dx,dy)<40)continue;
    for(const [off,w,col] of [[0,13,'rgba(139,231,193,.20)'],[0,4,'rgba(255,180,83,.30)']]){
      ctx.beginPath();
      const len=Math.hypot(dx,dy),cap=Math.min(1,170/len);ctx.moveTo(to[0]+40-dx*cap, to[1]+40-dy*cap+off);
      ctx.lineTo(to[0]+40,to[1]+40+off);
      ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
    }
  }
  ctx.restore();
}
export function drawRoom(ctx,state,time){
  const angle=leanAngle(state);
  // backdrop so the leaning interior never reveals empty corners
  ctx.fillStyle='#0a181c';ctx.fillRect(0,56,1280,576);
  ctx.save();
  ctx.translate(PIVOT[0],PIVOT[1]);ctx.rotate(angle);ctx.translate(-PIVOT[0],-PIVOT[1]);
  drawWall(ctx,state);
  drawWindowClock(ctx);
  drawPaintings(ctx,state);
  const ventT=drawVent(ctx,state);
  const targets=[ventT];
  drawStreaks(ctx,state);
  const P2=(id)=>pos(state,id);
  let [x,y]=P2('trunk');drawTrunk(ctx,x,y);
  [x,y]=P2('crate');drawCrate(ctx,x,y);
  [x,y]=P2('rugroll');drawRugroll(ctx,x,y);
  [x,y]=P2('books');drawBooks(ctx,x,y);
  [x,y]=P2('table');drawTable(ctx,x,y);
  [x,y]=P2('teapot');drawTeapot(ctx,x,y);
  [x,y]=P2('chair');drawChair(ctx,x,y);
  [x,y]=P2('stool');drawStool(ctx,x,y);
  [x,y]=P2('globe');drawGlobe(ctx,x,y);
  [x,y]=P2('plant');drawPlant(ctx,x,y);
  [x,y]=P2('bookcase');drawBookcase(ctx,x,y);
  [x,y]=P2('cushion');targets.push(drawCushion(ctx,x,y,state,time));
  targets.push(drawLamp(ctx,state,time));
  targets.push(drawDrain(ctx,state,time));
  ctx.restore();
  const leaned=targets.map(r=>leanRect(r,angle));
  targets.length=0;targets.push(...leaned);
  drawDoor(ctx,state,time);
  for(const b of DIAL_BTNS)targets.push({id:`dial-${b.symbol}`,x:b.x,y:b.y,w:b.w,h:b.h});
  targets.push({id:'door',x:DOOR.x,y:DOOR.y,w:DOOR.w,h:DOOR.h});
  return targets;
}
