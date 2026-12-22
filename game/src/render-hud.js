const H={ink:'#0d1b1e',rust:'#c65e3a',bone:'#f2e6c8',dark:'#0e2228',brass:'#d9a441',muted:'#aeb8ad'};
function label(ctx,v,x,y,size,color=H.bone,align='left',weight=800){ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(v,x,y);}
function box(ctx,x,y,w,h,fill,stroke=H.ink,r=10,lw=3){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke();}
function clockText(v){const s=Math.floor(v);return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
function drawTop(ctx,state){
  ctx.fillStyle=H.dark;ctx.fillRect(0,0,1280,56);ctx.fillStyle=H.brass;ctx.fillRect(0,54,1280,3);
  label(ctx,'TILT THE ROOM',24,20,24,H.bone,'left',900);
  label(ctx,'GRAVITY IS A LOCK',24,43,12,H.rust,'left',900);
  label(ctx,state.message,300,29,17,H.bone,'left',700);
  const dir=[['↓','GRAVITY: FLOOR'],['←','GRAVITY: LEFT WALL'],['↑','GRAVITY: CEILING'],['→','GRAVITY: RIGHT WALL']][state.orientation];
  box(ctx,1010,8,246,40,'#17333a',H.brass,8,2);
  label(ctx,dir[0],1036,29,26,H.brass,'center',900);
  label(ctx,dir[1],1062,29,15,H.bone,'left',900);
}
function iconScrewdriver(ctx,x,y,active){ctx.save();ctx.translate(x,y);ctx.rotate(-.52);box(ctx,-7,-20,14,29,active?'#c75c3d':'#4a5a58',H.ink,4,2);box(ctx,-3,8,6,25,'#c8cabb',H.ink,2,2);ctx.restore();}
function iconKey(ctx,x,y,active){ctx.save();ctx.translate(x,y);ctx.strokeStyle=active?H.brass:'#5d6b62';ctx.lineWidth=6;ctx.beginPath();ctx.arc(-16,0,13,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(30,0);ctx.lineTo(30,9);ctx.lineTo(21,9);ctx.lineTo(21,4);ctx.lineTo(13,4);ctx.lineTo(13,10);ctx.lineTo(6,10);ctx.stroke();label(ctx,'✳',-16,0,11,active?H.brass:'#5d6b62','center',900);ctx.restore();}
function drawBottom(ctx,state){
  ctx.fillStyle=H.dark;ctx.fillRect(0,632,1280,88);ctx.fillStyle=H.brass;ctx.fillRect(0,632,1280,3);
  label(ctx,'INVENTORY',24,650,12,'#c8a86a','left',900);
  box(ctx,24,662,220,46,state.hasScrewdriver?H.bone:'#17333a',state.hasScrewdriver?H.brass:'#4a5a58',8,2);
  iconScrewdriver(ctx,54,684,state.hasScrewdriver);
  label(ctx,state.hasScrewdriver?'SCREWDRIVER':'EMPTY SLOT',82,686,15,state.hasScrewdriver?H.ink:H.muted,'left',850);
  box(ctx,258,662,220,46,state.hasKey?'#f1d69a':'#17333a',state.hasKey?H.brass:'#4a5a58',8,2);
  iconKey(ctx,292,686,state.hasKey);
  label(ctx,state.hasKey?'BRASS KEY ✳':'EMPTY SLOT',330,686,15,state.hasKey?H.ink:H.muted,'left',850);
  label(ctx,'A / D  TILT GRAVITY',510,664,15,H.bone,'left',850);
  label(ctx,'CLICK OBJECTS · R RESET',510,692,13,H.muted,'left',700);
  label(ctx,`TILTS ${state.tilts} · ${clockText(state.elapsed)}`,760,678,15,H.bone,'left',800);
  box(ctx,892,656,104,52,state.hintVisible?'#f7e8c4':'#17333a',H.brass,8,2);
  label(ctx,state.hintVisible?'H HINT':'H HINT 🔒',944,683,14,state.hintVisible?H.ink:H.bone,'center',850);
  box(ctx,1006,656,104,52,'#17333a','#4a5a58',8,2);
  label(ctx,state.muted?'M MUTED':'M SOUND',1058,683,14,H.bone,'center',800);
  box(ctx,1120,656,62,52,H.rust,H.ink,8,3);label(ctx,'◀ A',1151,683,17,'#fff2d7','center',900);
  box(ctx,1192,656,62,52,H.rust,H.ink,8,3);label(ctx,'D ▶',1223,683,17,'#fff2d7','center',900);
}
function drawSolved(ctx,state){
  if(!state.solved)return;
  box(ctx,120,262,430,196,'rgba(242,230,200,.96)',H.rust,20,5);
  label(ctx,'THE ROOM LETS GO',335,306,16,H.rust,'center',900);
  label(ctx,'YOU ESCAPED',335,352,40,H.ink,'center',900);
  label(ctx,`TIME ${clockText(state.elapsed)} · TILTS ${state.tilts}`,335,398,18,H.ink,'center',800);
  label(ctx,'CLICK TO PLAY AGAIN',335,432,14,H.rust,'center',900);
}
export function drawHud(ctx,state){
  drawTop(ctx,state);drawBottom(ctx,state);drawSolved(ctx,state);
  return [{id:'hint',x:892,y:656,w:104,h:52},{id:'mute',x:1006,y:656,w:104,h:52}];
}
