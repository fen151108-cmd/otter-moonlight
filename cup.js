'use strict';
const cupStages=[
 ['星貝尋寶','每排點出唯一不同的貝印','先上排、再下排，找出不同的圖案。','找齊','組'],
 ['流星煞車','星進金圈時點星，再點下方星港','看準移動的星，停好再送進港。','停靠','次'],
 ['冰河運送','按住星，穿過亮門再送到旗子','一筆穿過冰牆的缺口，碰牆要重來。','送達','趟'],
 ['彈弓射月','從星往反方向拉，瞄準月心放手','看虛線落點，拉得越遠飛得越遠。','射中','次'],
 ['星河盃決賽','尋寶、煞車、運送、射月輪流挑戰','看每輪提示，四種玩法各登場兩次。','奪星','輪']
].map(([name,how,a,metric,unit])=>({name,how,metric,unit,quota:6,score:540,
 goal:metric+' 6 '+unit+'，累積 540 分',rules:how+'。\n'+a+'\n共 8 輪，完成 6 輪並累積 540 分。'}));
const cupGame=(()=>{
 const gold='#ffdf75',mint='#75ffdf',ink='#101b42',snow='#effaff',symbols=['◆','♥','▲','●'];
 const near=(x,y,a,b,r)=>Math.hypot(x-a,y-b)<=r;
 function setup(){game.next=Infinity;game.cup={i:-1}}
 function tick(){
  const i=Math.min(7,Math.floor(game.elapsed/3.75));
  if(i!==game.cup.i){
   if(game.cup.i>=0&&!game.cup.done)game.combo=0;
   const lane=[0,2,1,0,2,0,1,2][i];
   game.cup={i,mode:level===50?i%4:level-46,k:0,odd:[[2,0,1,2,1,0,2,0][i],[1,2,0,1,0,2,1,2][i]],
    gate:75+lane*120,flag:75+((lane+1+i%2)%3)*120,
    target:[135,255,200,155,235,175,260,130][i],moon:[75,290,135,315,95,245,60,275][i]};
  }
  const m=game.cup;m.u=game.elapsed-i*3.75;
  m.x=195+(i%2?-1:1)*140*Math.sin((m.u-1.25)*1.23);
 }
 function miss(m,msg){
  m.k=0;m.p=null;game.combo=0;m.error=msg;m.until=m.u+.55;notes([196],.12);
 }
 function win(m){
  m.done=true;m.p=null;game.special++;game.caught++;game.combo++;
  game.longest=Math.max(game.longest,game.combo);
  const blue=game.elapsed<game.doubleUntil;
  m.points=(90+3*Math.min(5,game.combo-1))*(blue?2:1);
  game.score+=m.points;game.bounce=.26;
  if(++game.charge===3){game.doubleUntil=game.elapsed+5;game.charge=0}
  game.effects.push({x:195,age:0,good:true,label:(blue?'雙倍 ':'')+'+'+m.points+(game.charge?'':' 藍星！'),tint:gold});
  notes([659,784,988,1318],.24);
 }
 function input(type,x,y){
  const m=game.cup,h=height;
  if(!m||m.i<0||m.done)return;
  const down=type==='pointerdown',up=type==='pointerup';
  if(type==='pointercancel'){m.p=null;if(m.mode===2)m.k=0;return}
  if(m.mode===0&&down){
   const j=Math.round((x-75)/120);
   if(!near(x,y,75+120*j,h*(.43+.21*m.k),49))return;
   if(j!==m.odd[m.k])return miss(m,'找不一樣的');
   if(++m.k===2)return win(m);
   notes([659]);
  }else if(m.mode===1&&down){
   if(m.k){if(near(x,y,195,h*.67,49))win(m);return}
   if(!near(x,y,m.x,h*.45,46))return;
   if(Math.abs(m.x-m.target)>48)return miss(m,'等星進圈');
   m.k=1;notes([784]);
  }else if(m.mode>=2){
   const carry=m.mode===2,base=h*(carry ? .70 : .57);
   if(down&&near(x,y,195,base,45)){m.p=[195,base];m.k=0}
   if(!m.p)return;
   const [a,b]=m.p;m.p=[x,y];
   if(carry){
    const wall=h*.53;
    if((b>=wall)!==(y>=wall)){
     const cross=a+(x-a)*(wall-b)/(y-b);
     if(Math.abs(cross-m.gate)>52)return miss(m,'碰到冰牆');
     m.k=y<wall?1:0;if(m.k)notes([784]);
    }
    if(m.k&&near(x,y,m.flag,h*.35,45))return win(m);
    if(up)miss(m,'別放手');
   }else if(up){
    if(near(195+1.5*(195-x),base+1.5*(base-y),m.moon,h*.35,42))win(m);
    else miss(m,'對準月心');
   }
  }
 }
 function hint(){
  const m=game.cup;
  if(!m||m.i<0)return cupStages[level-46].how;
  if(m.done)return m.i===7?'最後一輪完成！':'奪星成功！';
  if(m.u<m.until)return m.error;
  if(m.k)return ['再找下排不同的圖案','點下方星港','繼續拖到旗子'][m.mode];
  return cupStages[m.mode].how;
 }
 function line(x,y,a,b,c,w=4){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 }
 function ring(x,y,r,c,fill=ink){
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=4;ctx.stroke();
 }
 function text(s,x,y,size,c=snow){
  ctx.save();ctx.font='bold '+size+'px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y);ctx.restore();
 }
 function trophy(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  for(const d of [-1,1])ring(d*24,-13,16,gold,'#ffde751f');
  line(0,4,0,29,gold,10);line(-21,30,21,30,gold,8);
  ctx.beginPath();ctx.moveTo(-28,-32);ctx.lineTo(28,-32);ctx.bezierCurveTo(28,32,-28,32,-28,-32);ctx.fillStyle=gold;ctx.fill();
  star(0,-13,13,0,true);ctx.restore();
 }
 function backdrop(t){
  for(let j=0;j<14;j++)sparkle(j%2?365:25,height*(.19+(j*.117+t*.06)%.63),3+j%4,j%3?gold:mint);
 }
 function intro(t){sprite(otter,195,height*.56,105);trophy(268,height*.54+5*Math.sin(t*3),.9)}
 function foreground(t){
  const m=game.cup,h=height;if(m.i<0)return;
  ctx.save();ctx.lineCap='round';
  text('星河盃  '+(m.i+1)+' / 8',195,h*.224,17,gold);
  line(80,h*.261,310,h*.261,ink,8);line(80,h*.261,80+230*(1-m.u/3.75),h*.261,mint,5);
  if(m.done){
   trophy(195,h*.44,1.4);text('奪星成功！',195,h*.57,27,gold);
   for(let j=0;j<8;j++)star(55+j*40,h*.66+5*Math.sin(t*5+j),13,t*.3,j<game.special);
  }else if(m.mode===0){
   for(let r=0;r<2;r++)for(let j=0;j<3;j++){
    const x=75+j*120,y=h*(.43+.21*r),odd=m.odd[r]===j;
    ring(x,y,40,r===m.k?gold:r===0&&odd?mint:'#8194aa');
    text(r===0&&m.k&&odd?'✓':symbols[(m.i+r+(odd?1:0))%4],x,y,34,r===m.k?snow:mint);
   }
  }else if(m.mode===1){
   line(44,h*.45,346,h*.45,snow,3);ring(m.target,h*.45,48,m.k?mint:gold);
   star(m.k?m.target:m.x,h*.45,30,t,m.k===1);
   ring(195,h*.67,40,m.k?gold:'#7993ac');text('星港',195,h*.67,21);
  }else if(m.mode===2){
   const y=h*.53;
   line(0,y,m.gate-55,y,'#90daff',17);line(m.gate+55,y,390,y,'#90daff',17);
   text('↑',m.gate,y,37,m.k?mint:gold);ring(m.flag,h*.35,33,m.k?gold:mint);text('⚑',m.flag,h*.35,30);
   const [x,b]=m.p||[195,h*.70];star(x,b,32,t);
  }else{
   const [x,y]=m.p||[195,h*.57],a=195+1.5*(195-x),b=h*.57+1.5*(h*.57-y);
   ring(m.moon,h*.35,42,near(a,b,m.moon,h*.35,42)?mint:gold);ring(m.moon,h*.35,15,gold,'#fff295');
   line(145,h*.57,x,y,mint);line(245,h*.57,x,y,mint);
   ctx.setLineDash([5,8]);
   if(m.p){line(195,h*.57,a,b,snow);ring(a,b,10,mint)}
   else line(195,h*.57,195+(195-m.moon)/1.5,h*.717,gold);
   ctx.setLineDash([]);star(x,y,28,t);if(!m.p)text('往下拉',195,h*.69,18);
  }
  ctx.restore();
 }
 return {setup,tick,input,hint,intro,backdrop,foreground,trophy,spawn(){},catchItem(){}};
})();
