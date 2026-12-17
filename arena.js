'use strict';
const arenaStages=[
 ['鏡面拼星','兩隻一起對準同色圈','拼星','對',12,580,'滑動紅圍巾，綠圍巾會反向游。\n紅對紅、綠對綠，停穩拼成一對。\n每對加 40 分，箭頭是手指方向。'],
 ['雨傘護送','跟著雙傘游，別淋雨','護送','趟',6,490,'紅圍巾跟紅傘，綠圍巾反向跟綠傘。\n沿途累積兩秒，淋雨會扣進度。\n每趟加 80 分，箭頭是手指方向。'],
 ['中央交棒','紅取星，回中央，綠送棒','送棒','次',6,630,'紅圍巾取星，回中央停一下交棒。\n綠圍巾反向游，把星送進綠圈。\n每次加 80 分，箭頭是手指方向。'],
 ['輪流領游','看圈換手，接落下的星','接星','顆',18,640,'紅圈紅接，綠圈綠接。\n綠圍巾反向游，星落到圈時接住。\n每顆加 28 分，箭頭是手指方向。'],
 ['雙環衝刺','跟雙環蓄力，亮金再衝','衝刺','次',6,570,'紅跟紅環，綠反向跟綠環。\n集滿雙環，趁金星落下前換邊接！\n每次加 80 分，箭頭是手指方向。']
].map(([name,how,metric,unit,quota,score,rules])=>({name,how,metric,unit,quota,score,rules,goal:metric+' '+quota+' '+unit+'，累積 '+score+' 分'}));
const arenaGame=(()=>{
 const red='#ff8878',green='#75ffce',gold='#ffe479',ink='#152047';
 const stage=()=>arenaStages[level-36],current=()=>game.arena.rounds[Math.floor(game.elapsed/3.7)];
 function setup(){
  const flip=Math.random()<.5?1:-1;
  const rounds=[1,-1,-1,1,-1,1,1,-1].map((d,i)=>{
   const side=d*flip,a=195+side*(i%2?78:127),b=195-side*(i%3?117:75);
   const nodes=level===38?[a,195,i%2?b:a]:level===39?[a,b,195+side*95]:[a,b];
   return {i,at:i*3.7,side,nodes,x:a,k:0,load:0};
  });
  game.arena={rounds,last:0};game.next=Infinity;
 }
 const reverse=r=>level===38&&r.k===2||level===39&&(r.i+r.k)%2===1;
 function hit(r,ok){
  const item={kind:r.k===0?'blue':'gold',x:r.x,end:r.x};
  resolve({variants:[item]},ok?item:null);
  r.done=level===37||r.k===r.nodes.length-1;
  if(!ok)game.shake=.2;
  else if(r.done||level===36||level===39){
   game.special++;award(game.x,[40,80,80,28,80][level-36],stage().metric,gold,87);notes([784,1175],.14);
  }
  r.k++;r.load=0;r.changed=game.elapsed;
  if(!r.done)r.x=r.nodes[r.k];
 }
 function tick(){
  const g=game.arena,r=current(),dt=game.elapsed-g.last;g.last=game.elapsed;
  if(!r||r.done)return;
  const prev=g.rounds[r.i-1];
  if(prev&&!prev.done){prev.done=true;resolve({variants:[{kind:'gold'}]},null)}
  const u=game.elapsed-r.at;
  if(level===37)r.x=195+r.side*124*Math.cos(u*1.62);
  if(level===40&&!r.k)r.x=195+r.side*(89+48*Math.cos(u*2.65));
  const near=Math.abs(game.x-r.x)<36;
  if(level===39){if(u>=1.18+1.14*r.k)hit(r,near);return}
  if(level===40&&r.k&&game.elapsed-r.changed>1.28){hit(r,false);return}
  const moving=level===37||level===40&&!r.k;
  r.load=near?r.load+dt:moving?Math.max(0,r.load-dt*.55):0;
  if(r.load>=hold(r))hit(r,true);
 }
 function hold(r){return [ .42,2,r.k===1?.32:.2,1,r.k?.16:1.18 ][level-36]}
 function hint(){
  const r=current(),s=stage(),p=s.metric+' '+game.special+'/'+s.quota+'　';
  if(!r||r.done)return p+(r?.i<7?'預備下一輪':'最後一輪結束');
  const dx=r.x-game.x,dir=Math.abs(dx)<36?'穩住':dx<0?'← 左滑':'右滑 →';
  const action=['紅綠對圈','紅跟傘',['紅取星','中央交棒','綠反向送'][r.k],reverse(r)?'綠反向接':'紅接星',r.k?'紅衝刺':'紅跟環'][level-36];
  return p+action+'・'+dir;
 }
 function stroke(x,y,a,b,c,w=3){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 }
 function flags(t,y){
  for(let i=0;i<10;i++){
   const x=i*39,h=y+19*Math.sin(i*Math.PI/10);
   stroke(x,h,x+39,y+19*Math.sin((i+1)*Math.PI/10),'#fff4cfaa',2);
   ctx.beginPath();ctx.moveTo(x+4,h);ctx.lineTo(x+17+5*Math.sin(t*3+i),h+22);ctx.lineTo(x+34,h+2);ctx.fillStyle=[red,gold,green][i%3];ctx.fill();
  }
 }
 function backdrop(t){
  flags(t,height*.23);
  for(let i=0;i<42;i++){
   const x=(i*73+t*9)%390,y=height*.31+(i*53+t*(level===37?260:24))%(height*.49);
   if(level===37)stroke(x,y,x-4,y+14,'#b9eeff88',2);
   else sparkle(x,y,2+Math.sin(i+t*4),i%2?'#ffeebf99':'#bef9ff88');
  }
 }
 function intro(t){
  const d=78+18*Math.sin(t*2),y=height*.54,w=Math.min(122,height*.18);
  sprite(otter,195-d,y,w);sprite(friend,195+d,y,w);star(195,y,19,t);
 }
 function ring(x,y,c,p){
  oval(x,y,30,30,ink+'bc');
  ctx.beginPath();ctx.arc(x,y,30,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=4;ctx.stroke();
  if(p){ctx.beginPath();ctx.arc(x,y,37,-Math.PI/2,(2*p-.5)*Math.PI);ctx.strokeStyle=gold;ctx.lineWidth=6;ctx.stroke()}
 }
 function foreground(t){
  const r=current(),top=height*.415,low=height*.68,gx=390-game.x;
  sprite(friend,gx,top+height*.102,Math.min(87,height*.135));
  if(!r)return;
  const u=game.elapsed-r.at,x=r.x,p=r.load/hold(r);
  ctx.save();
  if(r.done){
   const a=game.arena.rounds[r.i+1];
   if(a){ring(a.x,low,red,(game.elapsed-r.changed)/(3.7-r.changed+r.at));star(a.x,low,15,t,true)}
   ctx.restore();return;
  }
  const duo=level===36||level===37||level===40&&!r.k;
  if(duo){
   stroke(x,low,390-x,top,'#fff9cc77',3);
   for(const [a,b,c] of [[x,low,red],[390-x,top,green]]){
    ring(a,b,c,p);
    if(level===37){
     ctx.beginPath();ctx.arc(a,b-21,37,Math.PI,2*Math.PI);ctx.fillStyle=c;ctx.fill();
     stroke(a,b-21,a,b+9,gold,4);
    }else star(a,b,16,t*.6,!r.k);
   }
  }else{
   const rev=reverse(r),a=rev?390-x:x,b=rev?top:low;
   ring(a,b,level===40?gold:rev?green:red,p);
   if(level===38){
    if(r.k)star(rev?gx:game.x,rev?top+12:catchLine-18,16,t);
    if(r.k===1){ring(195,top,green,p);stroke(195,top+31,195,low-31,gold,5)}
    else star(a,b,16,t,!r.k);
   }else{
    const left=level===39?1.18+1.14*r.k-u:1.28-game.elapsed+r.changed;
    const y=b-Math.max(0,left)*(b-height*.30)/1.28;
    stroke(a,y,a,b,'#fff5b580',3);star(a,y,20,t,!r.k);
   }
  }
  stroke(x,low+39,x,catchLine,red,4);
  ctx.restore();
 }
 return {setup,tick,hint,foreground,backdrop,intro,flags,spawn(){},catchItem(){}};
})();
