'use strict';
const arenaStages=[
 ['對拍傳星','星星落到手上時，點一下傳過去','傳星','次',8,560,'金圈亮起就點星星。\n點早了這拍會落空。\n傳出 8 次，並累積 560 分。'],
 ['換傘救急','雨落下前，點快被淋到的那一隻','換傘','次',7,560,'傘只罩住一隻。\n點另一隻，傘才會拋過去。\n換對 7 次，並累積 560 分。'],
 ['側籃彈星','別在中間接，把星彈進亮起的籃','彈進','顆',8,560,'箭頭出現再滑向那個籃。\n早就站在籃裡，不算彈到。\n彈進 8 顆，並累積 560 分。'],
 ['燈號重播','看三盞燈的順序，再依序點一次','重播','輪',5,500,'先看完，再點紅、金、綠。\n看的時候點，這一輪重來。\n完成 5 輪，並累積 500 分。'],
 ['雙人跳繩','繩子靠近時上滑，兩隻一起跳','跳過','次',7,560,'繩子轉到前面再跳。\n跳早了，這一次會被絆到。\n跳過 7 次，並累積 560 分。']
].map(([name,how,metric,unit,quota,score,rules])=>({name,how,metric,unit,quota,score,rules,goal:metric+' '+quota+' '+unit+'，累積 '+score+' 分'}));
const arenaGame=(()=>{
 const red='#ff8878',green='#75ffce',gold='#ffe479',ink='#152047';
 const lamps=[[78,'紅燈',red],[195,'金燈',gold],[312,'綠燈',green]];
 const songs=[[0,1,2],[2,0,1],[1,2,0],[0,2,1],[2,1,0],[1,0,2],[0,1,0]];
 const stage=()=>arenaStages[level-36];
 const list=(start,gap,n)=>Array.from({length:n},(_,i)=>+(start+i*gap).toFixed(2));
 function setup(){
  const a={done:{},lock:-1,pad:null,jump:false,x:null,step:0};
  if(level===36)a.at=list(1.05,2.32,12);
  if(level===37)a.at=list(1.15,2.68,10);
  if(level===38){a.at=list(1.35,2.42,11);a.side=a.at.map((_,i)=>i%2?290:100);a.from=null;a.seen=-1}
  if(level===39){a.at=list(.4,4.5,6);a.song=0;a.step=0;a.bad=false}
  if(level===40)a.at=list(1.35,2.7,10);
  game.arena=a;game.next=Infinity;
 }
 function open(win){
  const a=game.arena,t=game.elapsed;
  for(let i=0;i<a.at.length;i++)if(t>=a.at[i]&&t<a.at[i]+win&&!a.done[i]&&a.lock!==i)return i;
  return -1;
 }
 function succeed(x,base,label){
  const mult=game.elapsed<game.doubleUntil?2:1;
  game.combo=Math.min(6,(game.combo||0)+1);
  game.longest=Math.max(game.longest||0,game.combo);
  game.caught=(game.caught||0)+1;game.special++;game.charge++;
  let moon=false;
  if(game.charge>=3){game.charge=0;game.doubleUntil=game.elapsed+5;moon=true}
  const amount=base*mult;
  game.score+=amount;game.bounce=.26;
  game.effects.push({x,good:true,age:0,label:moon?'月光 ×2':(mult>1?'×2 ':'')+label+' +'+amount,tint:gold});
  notes(moon?[659,880,1047,1319]:[740,1040],.14);
 }
 function miss(x,label){
  game.combo=0;game.shake=.24;notes([210,146],.12);
  game.effects.push({x:x||195,age:0,penalty:true,label});
 }
 function tick(){
  const a=game.arena,t=game.elapsed;
  a.pad=null;a.jump=false;a.x=null;
  if(level===36){
   const i=open(.64);
   if(i>=0)a.pad=[195,height*.76];
   a.at.forEach((b,n)=>{if(!a.done[n]&&t>=b+.64){a.done[n]=1;miss(195,'太慢')}});
  }else if(level===37){
   const i=open(1.05);
   if(i>=0)a.pad=[195,i%2?height*.78:height*.36];
   a.at.forEach((b,n)=>{if(!a.done[n]&&t>=b+1.05){a.done[n]=1;miss(195,'淋到了')}});
  }else if(level===38){
   let i=-1;
   a.at.forEach((b,n)=>{if(t>=b-.72&&t<b+.02&&!a.done[n])i=n});
   if(i>=0){
    if(a.seen!==i){a.seen=i;a.from=game.x}
    a.x=a.side[i];
    if(t>=a.at[i]-.03){
     const there=Math.abs(game.x-a.side[i])<36,moved=Math.abs(game.x-a.from)>48;
     a.done[i]=1;
     if(there&&moved)succeed(a.side[i],70,'彈進');
     else miss(a.side[i],there?'太早站好':'沒彈到');
    }
   }
  }else if(level===39){
   const i=a.at.findIndex((b,n)=>t>=b&&t<b+4.4&&!a.done[n]);
   if(i<0)return;
   if(a.song!==i){a.song=i;a.step=0;a.bad=false}
   const u=t-a.at[i];
   if(!a.bad&&u>=1.75&&a.step<3)a.pad=[lamps[songs[i][a.step]][0],height*.72];
   if(u>=4.25){a.done[i]=1;if(a.step<3)miss(195,'沒重播')}
  }else{
   const i=open(.5);
   if(i>=0)a.jump=true;
   a.at.forEach((b,n)=>{if(!a.done[n]&&t>=b+.5){a.done[n]=1;miss(195,'絆到了')}});
  }
 }
 function nearestLamp(x,y){
  let hit=null,best=70;
  lamps.forEach((lamp,i)=>{const d=Math.hypot(x-lamp[0],y-height*.72);if(d<best){best=d;hit=i}});
  return hit;
 }
 function early(win){
  const a=game.arena,t=game.elapsed;
  for(let i=0;i<a.at.length;i++)if(!a.done[i]&&t>=a.at[i]-.85&&t<a.at[i]){a.lock=i;a.done[i]=1;miss(195,win);return true}
  return false;
 }
 function tap(x,y){
  const a=game.arena;
  if(!a)return;
  if(level===36){
   if(early('點早了'))return;
   const i=open(.64);
   if(i>=0&&Math.hypot(x-195,y-height*.76)<62){a.done[i]=1;succeed(195,70,'傳星')}
  }else if(level===37){
   if(early('拋早了'))return;
   const i=open(1.05);if(i<0)return;
   const top=y<height*.5&&x>70&&x<320,low=y>height*.58&&x>70&&x<320;
   const wantTop=i%2===0;
   if((wantTop&&top)||(!wantTop&&low)){a.done[i]=1;succeed(wantTop?195:game.x,80,'換傘')}
   else if(top||low){a.done[i]=1;miss(195,'傘還在原位')}
  }else if(level===39){
   const i=a.song,t=game.elapsed;
   if(a.done[i]||t<a.at[i]||t>a.at[i]+4.25)return;
   const lamp=nearestLamp(x,y);if(lamp===null)return;
   if(t<a.at[i]+1.75||a.bad){a.bad=true;a.done[i]=1;miss(lamps[lamp][0],'先看完');return}
   if(lamp===songs[i][a.step]){
    a.step++;notes([[660],[880],[1100]][a.step-1],.1);
    if(a.step===3){a.done[i]=1;succeed(195,100,'重播')}
   }else{a.bad=true;a.done[i]=1;miss(lamps[lamp][0],'順序不對')}
  }
 }
 function hop(){
  const a=game.arena;if(!a||level!==40)return;
  if(early('跳早了'))return;
  const i=open(.5);if(i<0)return;
  a.done[i]=1;succeed(195,80,'跳過');
 }
 function hint(){
  const s=stage(),n=game.special,p=s.metric+' '+n+'/'+s.quota+'　',a=game.arena;
  if(level===36)return p+(a.pad?'點手中的星':'等星星到手');
  if(level===37)return p+(a.pad?a.pad[1]<height*.5?'點上面那隻':'點下面這隻':'看雨落向誰');
  if(level===38)return p+(a.x?a.x<195?'← 滑向左籃':'滑向右籃 →':'等籃子亮起');
  if(level===39){
   const i=a.at.findIndex((b,n)=>game.elapsed<b+4.4&&!a.done[n]);
   if(i<0)return p+'下一輪';
   const u=game.elapsed-a.at[i];
   if(u<1.75)return p+'先看燈';
   return p+'點'+lamps[songs[i][Math.min(2,a.step)]][1];
  }
  return p+(a.jump?'上滑，一起跳':'等繩子靠近');
 }
 function stroke(x,y,a,b,c,w=3){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 function flags(t,y){
  for(let i=0;i<10;i++){
   const x=i*39,h=y+19*Math.sin(i*Math.PI/10);
   stroke(x,h,x+39,y+19*Math.sin((i+1)*Math.PI/10),'#fff4cfaa',2);
   ctx.beginPath();ctx.moveTo(x+4,h);ctx.lineTo(x+17+5*Math.sin(t*3+i),h+22);ctx.lineTo(x+34,h+2);ctx.fillStyle=[red,gold,green][i%3];ctx.fill();
  }
 }
 function backdrop(t){
  flags(t,height*.2);
  if(level===37&&game&&game.arena){const e=game.elapsed,i=game.arena.at.findIndex((b,n)=>!game.arena.done[n]&&e>=b&&e<b+1.05);if(i>=0)for(let k=0;k<14;k++){const x=(k*28+t*40)%390,y=(i%2?height*.62:height*.28)+(k%4)*16;stroke(x,y,x-3,y+18,'#eaf8ffdd',2)}}
 }
 function rope(t,play){
  const a=game&&game.arena,hot=play&&a&&a.jump,y=height*(hot?0.64:0.58);
  ctx.save();ctx.strokeStyle=hot?gold:'#fff6d2cc';ctx.lineWidth=hot?7:4;
  ctx.beginPath();ctx.moveTo(28,y);
  for(let x=28;x<=362;x+=12)ctx.lineTo(x,y+Math.sin(x*.08+t*8)*(hot?7:16));
  ctx.stroke();ctx.restore();
 }
 function intro(t){
  const y=height*.56,w=Math.min(108,height*.16),bob=Math.sin(t*3)*6;
  if(level===36){sprite(otter,150,y,w);sprite(friend,250,y-8,w*.9);star(195+70*Math.sin(t*2),y-70,16,t)}
  else if(level===37){sprite(otter,130,y,w);sprite(friend,260,y-30,w*.86);umbrella(t%2<1?130:260,y-78)}
  else if(level===38){basket(78,y+10,red);basket(312,y+10,green);star(195+80*Math.sin(t),y-40,16,t)}
  else if(level===39)lamps.forEach((lamp,i)=>bulb(lamp[0],y,lamp[2],Math.floor(t*2)%3===i))
  else{rope(t,false);sprite(otter,145,y-Math.abs(Math.sin(t*4))*24,w);sprite(friend,250,y-Math.abs(Math.sin(t*4))*24,w*.9)}
 }
 function umbrella(x,y){
  ctx.beginPath();ctx.arc(x,y,34,Math.PI,0);ctx.fillStyle='#ffd36a';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();
  stroke(x,y,x,y+46,gold,4);
 }
 function basket(x,y,c){
  ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(x-28,y-16,56,34);
  ctx.fillStyle=c+'55';ctx.fillRect(x-28,y-16,56,34);
 }
 function bulb(x,y,c,on){
  ctx.beginPath();ctx.arc(x,y,on?24:18,0,Math.PI*2);ctx.fillStyle=on?c:'#16233f';ctx.fill();
  ctx.strokeStyle=on?'#fff6c8':c;ctx.lineWidth=3;ctx.stroke();
 }
 function foreground(t){
  const a=game.arena;if(!a)return;
  const top=height*.4,low=height*.72,w=Math.min(86,height*.13);
  sprite(friend,195,top,w);
  if(level===36){
   const i=a.at.findIndex(b=>game.elapsed<b+1.5),b=i<0?a.at.at(-1):a.at[i];
   const u=clamp((game.elapsed-(b||0))/.7,0,1),y=a.pad?low:top+(low-top)*u;
   if(a.pad){ctx.beginPath();ctx.arc(195,low,34,-Math.PI/2,Math.PI*1.5);ctx.strokeStyle=gold;ctx.lineWidth=6;ctx.stroke()}
   star(195,y,18,t,false);
  }else if(level===37){
   const i=a.at.findIndex((b,n)=>!a.done[n]&&game.elapsed<a.at[n]+1.05);
   umbrella(195,i>=0&&i%2?top-44:low+height*.02);
   if(i>=0){ctx.fillStyle='#8fd8ff33';ctx.fillRect(0,i%2?height*.58:height*.24,390,height*.2)}
  }else if(level===38){
   basket(72,low,a.x&&a.x<195?gold:red);basket(318,low,a.x&&a.x>195?gold:green);
   star(195,top+40,18,t);if(a.x)stroke(195,top+58,a.x,low,'#fff4b888',4);
  }else if(level===39){
   const i=Math.max(0,a.song||0),u=game.elapsed-a.at[i],show=u>=0&&u<1.75?Math.min(2,Math.floor(u/.52)):-1;
   lamps.forEach((lamp,n)=>bulb(lamp[0],low,lamp[2],show===n||(a.pad&&Math.abs(a.pad[0]-lamp[0])<2)));
  }else rope(t,{jump:a.jump});
  sprite(otter,level===38?game.x:195,low+height*.08,w);
 }
 return {setup,tick,hint,foreground,backdrop,intro,flags,tap,hop,spawn(){},catchItem(){}};
})();
