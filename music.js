'use strict';
const musicStages=[
 ['休止鼓手','看三拍，敲金鼓、灰拍停手','敲對','段','金圈亮時點鼓，灰色那拍別點。','三拍都對才算一段。'],
 ['湖上琴鍵','照琴譜從左到右彈出三個音','彈完','句','看上方琴譜，依序點同名琴鍵。','彈錯就從這句第一個音重彈。'],
 ['滑奏風琴','跟著兩支箭頭，各滑一下','滑奏','組','照順序滑兩次，每次都要放手。','方向錯了就從第一支箭頭重來。'],
 ['長音提琴','按住琴弦，光珠進金帶再放手','拉滿','次','按住發光的琴弦，光珠會往上升。','每次長音不同，放早了可以再試。'],
 ['星座指揮','一筆連起三顆星，指揮合奏','指揮','次','從 1 按住，沿線拖過 2 再到 3。','中途放手，要從 1 重新起拍。']
].map(([name,how,metric,unit,a,b])=>({name,how,metric,unit,quota:6,score:540,
 goal:metric+' 6 '+unit+'，累積 540 分',rules:a+'\n'+b+'\n共 8 輪，完成 6 輪並累積 540 分。'}));
const musicGame=(()=>{
 const gold='#ffe178',mint='#70ffdb',ink='#101838',white='#fff9e7',pink='#ff929e';
 const keys=['Do','Re','Mi'],tones=[523,587,659],arrows=['↑','→','↓','←'];
 const tunes=['021','102','212','012','202','120','210','101'];
 const slides=['01','32','10','23','02','31','03','21'];
 const paths=['012','231','302','123','032','210','103','321'];
 const pos=i=>[[84,.41],[306,.41],[306,.68],[84,.68]][i];
 const dist=(p,x,y)=>Math.hypot(p[0]-x,p[1]*height-y);
 function setup(){game.next=Infinity;game.music={i:-1}}
 function begin(i){
  game.music={i,u:0,k:0,beat:-1,rest:[1,0,2,1,2,0,1,0][i],song:tunes[i],slide:slides[i],
   path:paths[i],length:[.8,1.3,1,.7,1.2,.9,1.4,.8][i],lane:[1,0,2,1,2,0,1,2][i]};
 }
 function fail(m,s,lock=false){
  m.k=0;m.press=null;m.failed=lock;game.combo=0;
  game.effects.push({x:195,age:0,penalty:true,label:s});notes([196],.15);
 }
 function win(m){
  m.done=true;m.press=null;
  const blue=game.elapsed<game.doubleUntil;
  game.combo++;game.longest=Math.max(game.longest,game.combo);
  game.caught++;game.special++;
  const points=(90+Math.min(5,game.combo-1)*3)*(blue?2:1);
  game.score+=points;game.bounce=.26;
  if(++game.charge>=3){game.charge=0;game.doubleUntil=game.elapsed+5}
  game.effects.push({x:195,age:0,good:true,label:(blue?'×2 ':'')+'+'+points+(game.charge?'':' 藍星！'),tint:gold});
  notes([784,988,1175],.22);
 }
 function tick(){
  const i=Math.min(7,Math.floor(game.elapsed/3.75));
  if(game.music.i!==i)begin(i);
  const m=game.music;m.u=game.elapsed-i*3.75;
  if(m.done||m.failed)return;
  if(level===41){
   const beat=Math.floor((m.u-.35)/1.05);
   if(beat!==m.beat){
    if(m.beat>=0&&m.beat!==m.rest&&m.hit!==m.beat)return fail(m,'漏了一拍',true);
    if(beat===3)return win(m);
    m.beat=beat;if(beat>=0&&beat!==m.rest)notes([330],.18);
   }
  }else if(level===44&&m.press&&m.u-m.press.u>m.length+.55)fail(m,'放晚了');
  else if(m.u>3.6)fail(m,'下一輪',true);
 }
 function input(type,x,y){
  const m=game.music;
  if(!m||m.i<0||m.done||m.failed)return;
  const down=type==='pointerdown',up=type==='pointerup';
  if(type==='pointercancel'){m.press=null;if(level===45)m.k=0;return}
  if(level===41&&down&&dist([195,.59],x,y)<83&&m.beat>=0){
   if(m.beat===m.rest||m.beat===m.hit)return fail(m,'這拍休息',true);
   m.hit=m.beat;notes([494,659]);m.k++;
  }
  if(level===42&&down&&Math.abs(y-height*.61)<64){
   const n=Math.round((x-75)/120);
   if(n<0||n>2||Math.abs(x-75-n*120)>52)return;
   notes([tones[n]],.32);
   if(n!==+m.song[m.k])return fail(m,'從頭彈');
   if(++m.k===3)win(m);
  }
  if(level===43){
   if(down)m.press={x,y};
   if(up&&m.press){
    const dx=x-m.press.x,dy=y-m.press.y;m.press=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<36)return;
    const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
    if(dir!==+m.slide[m.k])return fail(m,'再滑一次');
    notes(dir<2?[440,587,740]:[740,587,440]);
    if(++m.k===2)win(m);
   }
  }
  if(level===44){
   if(down&&dist([75+120*m.lane,.69],x,y)<55){m.press={u:m.u};notes([tones[m.lane]],m.length+.3)}
   if(up&&m.press){if(m.u-m.press.u>=m.length)win(m);else fail(m,'再拉長一點')}
  }
  if(level===45){
   if(down&&dist(pos(m.path[0]),x,y)<47){m.k=1;m.press={x,y};notes([523])}
   if(!m.press)return;
   m.press={x,y};
   if(dist(pos(m.path[m.k]),x,y)<46){
    notes([tones[m.k]]);
    if(++m.k===3)return win(m);
   }
   if(up)fail(m,'一筆連起來');
  }
 }
 function hint(){
  const m=game.music;
  if(m?.done)return '合拍！準備下一輪';
  if(m?.failed)return '準備下一輪';
  if(level===44&&m?.press&&m.u-m.press.u>=m.length)return '現在放手！';
  if(level===41&&m?.beat>=0)return m.rest===m.beat?'休止拍・不要敲':m.hit===m.beat?'等下一拍':'現在敲鼓！';
  return musicStages[level-41].how;
 }
 function line(x,y,a,b,c,w=3){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 }
 function label(s,x,y,size,c=white){
  ctx.save();ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y);ctx.restore();
 }
 function pad(x,y,r,c,s,size=26){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();
  ctx.lineWidth=5;ctx.strokeStyle=c;ctx.stroke();label(s,x,y,size,c);
 }
 function note(x,y,c,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,0,7,5,-.4,0,Math.PI*2);ctx.fill();line(6,0,6,-21,c);
  ctx.restore();
 }
 function garland(t,y){
  for(let j=-2;j<=2;j++)line(0,y+j*5,390,y+j*5,'#fff1b84a',1);
  for(let i=0;i<8;i++){
   const x=20+i*50,h=y+Math.sin(i+t*2)*9,c=[pink,gold,mint][i%3];
   note(x,h,c);
  }
 }
 function backdrop(t){garland(t,height*.204)}
 function intro(t){
  garland(t,height*.56);sprite(otter,195,height*.56+5*Math.sin(t*3),96);
  star(119,height*.53,15,t*.2);star(272,height*.53,15,-t*.2,true);
 }
 function foreground(t){
  const m=game.music;if(m.i<0)return;
  const h=height;
  ctx.save();ctx.lineCap='round';
  label((m.i+1)+' / 8',195,h*.255,17);
  line(75,h*.29,315,h*.29,ink,7);line(75,h*.29,75+240*(1-m.u/3.75),h*.29,mint,5);
  if(m.done||m.failed){
   sprite(otter,195,h*.55,125);label(m.done?'合拍！':'準備下一輪',195,h*.4,28,m.done?gold:white);
   if(m.done)star(265,h*.49,22,t,game.elapsed<game.doubleUntil);
  }else if(level===41){
   for(let i=0;i<3;i++)pad(115+i*80,h*.38,25,i===m.beat?gold:i<m.beat?mint:white,i===m.rest?'停':'敲',20);
   const rest=m.beat===m.rest||m.hit===m.beat||m.beat<0;
   pad(195,h*.59,68+4*Math.sin(t*6),rest?'#a6b1cc':gold,rest?'停':'敲',40);
  }else if(level===42){
   for(let i=0;i<3;i++){
    pad(102+i*93,h*.4,30,i<m.k?mint:i===m.k?gold:white,keys[m.song[i]]);
    const x=75+i*120;
    line(x,h*.61-43,x,h*.61+43,[pink,mint,gold][i],92);
    label(keys[i],x,h*.61,28);
   }
  }else if(level===43){
   for(let i=0;i<2;i++)pad(130+130*i,h*.51,52,i<m.k?mint:i===m.k?gold:white,arrows[m.slide[i]],62);
   label('滑一下，放開再滑',195,h*.67,21);
  }else if(level===44){
   for(let i=0;i<3;i++){
    const x=75+120*i,y=h*.69,hot=i===m.lane;
    line(x,y,x,h*.33,hot?white:'#8991aa',5);
    if(hot){
     line(x,y-h*.17*m.length,x,y-h*.17*(m.length+.55),gold,28);
     if(m.press)star(x,y-h*.17*(m.u-m.press.u),17,t,true);
    }
    pad(x,y,36,hot?gold:'#8991aa',hot?(m.press?'拉':'按'):keys[i],22);
   }
  }else{
   m.path.split('').forEach((n,i)=>{
    const [x,y]=pos(n);
    if(i<2){const [a,b]=pos(m.path[i+1]);line(x,y*h,a,b*h,i+1<m.k?mint:'#fff7c9aa',6)}
   });
   if(m.press){const [x,y]=pos(m.path[m.k-1]);line(x,y*h,m.press.x,m.press.y,mint,5)}
   m.path.split('').forEach((n,i)=>{const [x,y]=pos(n);star(x,y*h,49,0,i<m.k);pad(x,y*h,23,i<m.k?mint:i===m.k?gold:white,i+1,26)});
  }
  if(!m.done&&!m.failed)sprite(otter,195,h*.814+Math.sin(t*4)*4,Math.min(76,h*.11));ctx.restore();
 }
 return {setup,tick,input,hint,note,backdrop,intro,foreground,spawn(){},catchItem(){}};
})();
