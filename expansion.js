'use strict';
const extraTours = [
  ['風之森林','看風向，提前游到星星落點','接 3 顆彈跳星，累積 650 分','葉子往哪飄，星星就往哪偏。\n白色光圈星先落水，再到藍圈接。\n收集 3 顆藍星，得分翻倍 5 秒。','彈跳星'],
  ['鏡光湖','紅圍巾接金星、藍星\n照箭頭滑，綠圍巾反向接綠圈星','合計 550 分 ＋ 接到 7 顆綠圈星','紅圍巾接金星、藍星，白圈星可彈跳。\n箭頭指手指方向，紅跟手，綠反向。\n看到 ✓ 就停住，接到才得分，另加 15 分。','綠圈星'],
  ['彩虹飛瀑','迎向發光的木頭，上滑摘星','摘 9 顆彩虹星，達 860 分','彩虹木靠近時，上滑或按跳躍。\n在空中摘星，每顆另加 50 分。\n撞木 5 次失敗，漩渦只能閃開。','彩虹星'],
  ['睡蓮池','左右滑過粉紅睡蓮，一排全收再加分','開 17 朵花，累積 850 分','滑過粉紅花苞，一朵 15 分。\n一排三朵全開，另加 30 分。\n花苞消失前，也別漏接空中的星星！','睡蓮'],
  ['鯨魚灣','游進泡泡圈，等水柱把你噴上去','搭 6 次水柱，累積 550 分','泡泡變大時，留在亮圈裡。\n水柱升起，自動摘星加 50 分。\n兩次噴水之間，接星星拚連擊。','水柱'],
  ['星光樂祭','接粉紅音符，長音要停住','接 20 顆音符，累積 730 分','跟著琴鍵接音符，避開雨雲。\n有長尾巴的音符，接住後停半秒，\n多拿 30 分。藍星照樣能開雙倍！','音符'],
  ['銀河決賽','開花、搭水柱、接音符，各 10 秒','集齊 3 枚皇冠，累積 700 分','三段都要達標，集齊三枚皇冠。\n開 4 朵花、搭 1 次水柱、接 5 顆音符。\n每拿到一枚皇冠，另加 40 分。','皇冠']
];
function configureExpansion(){
 const [name,how,goal,rules,metric]=extraTours[level-4];
 byId('addtitle').replaceChildren(...Array.from(name,char=>{let el=document.createElement('span');el.textContent=char;return el}));
 byId('addnum').textContent=stageNames[level-1]+'・30 秒挑戰';
 const small=document.createElement('span');small.textContent=goal;
 byId('how').replaceChildren(how,small);
 byId('playNew').textContent='開始'+stageNames[level-1];
 byId('metric').textContent=metric;
 byId('newrules').textContent=rules;
}
function extraHint(){
 if(level>10)return activeEngine().hint();
 if(level>=7)return festivalHint();
 const t=game.elapsed;
 if(level===4)return '彈星 '+(game.rebounds>=quotas[3]?'✓':game.rebounds+'/'+quotas[3])+'　'+(t<3?'看風向接星':game.drops.some(d=>d.destination!=null&&!d.resolved)?'去藍圈接彈星':t>22?'小心雨雲':'順風接星');
 if(level===5){
   const target=mirrorTarget();
   const count=game.special>=quotas[4]?'綠圈星 ✓':'綠圈星 '+game.special+'/'+quotas[4];
   if(target!==null){
     const dx=target-game.x;
     return count+'　'+(Math.abs(dx)<58?'對準了，停住':dx<0?'← 手指往左滑':'手指往右滑 →')+'｜綠圍巾接';
   }
   const next=game.drops.find(d=>!d.resolved);
   if(!next)return count+'　兩隻一起累積分數';
   const kind=next.variants[0].kind;
   return count+'　紅圍巾接｜'+(next.arc!==undefined?'去藍圈等':kind==='blue'?'滑向藍星':kind==='ring'?'滑向白圈星':'滑向金星');
 }
 byId('logHits').textContent=game.logHits+' / 5';
 byId('wood').classList.toggle('danger',game.logHits===4);
 byId('jump').disabled=t-game.jumpAt<jumpInterval;
 return game.logHits===4?'再撞一次就失敗':t<3?'迎著彩虹木跳！':'彩虹星 '+game.special+' / '+quotas[5];
}
function windOffset(p){const u=clamp((p-.24)/.64,0,1);return 1-u*u*(3-2*u)}
// Only point at the next catch. Never direct the player away from a rebound.
function mirrorTarget(){
 const d=game.drops.find(drop=>!drop.resolved);
 if(!d?.variants[0].partner)return null;
 return width-d.variants[0].end;
}
function spawnMirror(){
 const i=game.count++, t=game.next;
 const travel=2.36-.014*t;
 if(t+travel>29.9){game.next=Infinity;return}
 const partner=i%3===1, ring=i===9||i===18;
 // Choose lanes by the red otter's actual travel, not the green star's screen position.
 const start=[1,1,2,3,3,2,1,3];
 const red=i<start.length?start[i]:chooseLane(n=>n!==game.lastLane&&Math.abs(n-game.lastLane)<=2&&(!partner||n!==2));
 const end=43+76*(partner?4-red:red);
 const kind=ring?'ring':!partner&&i%3===2?'blue':'gold';
 const d={progress:0,travel,resolved:false,variants:[{kind,x:end,end,drift:0,partner}]};
 if(ring){d.destination=43+76*(red<2?red+2:red-2)}
 game.drops.push(d);
 game.lastLane=ring?(d.destination-43)/76:red;
 game.next+=ring?1.94:t<7?1.26:t<18?1.01:.82;
}
function spawnExtra(){
 if(level>10)return activeEngine().spawn();
 if(level>=7)return spawnFestival();
 if(level===5)return spawnMirror();
 if(level===6){
  const before=game.hazards.length;
  spawnRapids();
  for(const h of game.hazards.slice(before)){
   if(h.type!=='log'||game.count%3!==2||game.lastRainbow===game.count)continue;
   h.prize=true;game.lastRainbow=game.count;
  }
  return;
 }
 const i=game.count++,fast=game.next>=20;
 const travel=1.92-game.next*.019;
 if(game.next+travel>29.86){game.next=Infinity;return}
 const ring=[5,14,23,33].includes(i);

 const blue=!ring&&i%5===2;
 let lane=chooseLane(n=>n!==game.lastLane&&Math.abs(n-game.lastLane)<=(fast?4:3));
 if(i===0)lane=3;
 const end=43+76*lane;
 const gust=(lane===0? -1:lane===4?1:Math.floor(i/3)%2?-1:1);
 const drift=gust*(fast?124:76);
 const item={kind:ring?'ring':blue?'blue':'gold',x:end-drift,end,drift};
 const drop={progress:0,travel,resolved:false,variants:[item]};
 if(ring){
   drop.destination=43+76*chooseLane(n=>Math.abs(n-lane)>=2);
   if(game.next+travel+1.5>30){item.kind='gold';delete drop.destination}
 }else if(i%4===3){
   const alt=lane<2?4:0;
   drop.variants.push({kind:blue?'gold':'blue',x:43+76*alt,end:43+76*alt,drift:0});
 }else if(i%4===2){
   const other=lane<2?lane+2:lane-2;
   drop.variants.push({kind:'cloud',x:43+76*other,end:43+76*other,drift:0});
 }
 game.drops.push(drop);game.lastLane=lane;
 // Leave a clean catch window for the rebound, without interrupting the stream.
 game.next+=ring?1.87:.86-.012*game.next;
}
function rainbowJump(){
 for(const h of game.hazards){
  if(!h.prize||h.taken||h.hit||h.age<-.13||h.age>.1||Math.abs(game.x-h.x)>53||lift()<Math.min(height*.084,64))continue;
  h.taken=true;h.cleared=true;game.special++;game.caught++;game.score+=50;
  game.longest=Math.max(game.longest,++game.combo);
  game.effects.push({x:h.x,rise:lift(),age:0,good:true,label:'彩虹 +50'});
  notes([660,880,1108,1320],.2);
 }
}
function mintRing(x,y,time){
 ctx.save();ctx.strokeStyle='#94ffbd';ctx.lineWidth=4;ctx.shadowColor='#28ff83';ctx.shadowBlur=10;
 ctx.beginPath();ctx.arc(x,y,30+2*Math.sin(time*6),0,Math.PI*2);ctx.stroke();
 for(let f of [-1,1])sparkle(x+f*30,y,6,'#edfff3');ctx.restore()
}
function rainbow(x,y,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(t*1.4);
 ['#ff8d94','#ffc55d','#f4ff8a','#67ffcb','#66dcff','#c391ff'].forEach((col,i)=>{
  ctx.beginPath();ctx.lineWidth=5;ctx.strokeStyle=col;ctx.arc(0,0,27,i*Math.PI/3,(i+1)*Math.PI/3+.02);ctx.stroke()
 });ctx.restore();star(x,y,18,Math.sin(t*3)*.25)
}
function leaf(x,y,dir,t){
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(.26*Math.sin(t*5+x));
 ctx.fillStyle='#a9f691';ctx.strokeStyle='#257d5e';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-10,4);ctx.quadraticCurveTo(-8,-9,12,-4);ctx.quadraticCurveTo(7,9,-10,4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-17,6);ctx.lineTo(6,-2);ctx.stroke();ctx.restore()
}
function breeze(x,y,dir,time){
 ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#dbffdcad';
 for(let j=0;j<3;j++){const a=x+dir*(j*15-15);ctx.beginPath();ctx.moveTo(a-dir*5,y-6);ctx.lineTo(a+dir*1,y);ctx.lineTo(a-dir*5,y+6);ctx.stroke()}
 leaf(x+dir*(31+9*Math.sin(time*5)),y-4,dir,time);ctx.restore()
}
function sprite(img,x,y,w){if(img.naturalWidth)ctx.drawImage(img,x-w/2,y-w/2,w,w)}
function drawExtraIntro(time){
 if(level>10)return activeEngine().intro(time);
 if(level>=7)return festivalIntro(time);
 const t=time, bob=Math.sin(t*2),y=height*.535,sz=Math.min(156,height*.227);
 if(level===4){
   const d=Math.sin(t*1.45);
   sprite(otter,195+86*d,y+4*bob,sz);
   for(let j=0;j<8;j++)leaf(((t*76+j*53)%470)-30,y-47+56*Math.sin(j*1.35+t),1,t);
   star(195+109*Math.sin(t*1.45+.7),y-sz*.62,22,.3*bob);breeze(125,y-sz*.58,1,t)
 }else if(level===5){
   const d=90+Math.sin(t*1.8)*24;
   sprite(otter,195-d,y+5*bob,sz*.91);sprite(friend,195+d,y-5*bob,sz*.91);
   mintRing(195+d,y-sz*.56,t);star(195+d,y-sz*.56,20,.25*bob);star(195-d,y-sz*.56,21,-.25*bob)
 }else{
   const jump=Math.max(0,Math.sin(t*3));
   driftwood(196,y+sz*.42,1.05,.05*bob);sprite(otter,195,y+6-sz*.45*jump,sz*.84);
   rainbow(195,y-sz*.77,t);whirlpool(70,y+20,t,.83);whirlpool(320,y+20,t,.83)
 }
}
function drawExtraPlay(time){
 if(level>10)return activeEngine().backdrop(time);
 if(level>=7)return festivalBackdrop(time);
 if(level===4){
  for(const d of game.drops){
   if(d.resolved||d.arc!==undefined||d.progress>.84)continue;
   const a=d.variants[0],y=dropStart()+(catchLine-dropStart())*d.progress,sign=Math.sign(a.drift);
   breeze(clamp(a.x+sign*54,47,343),y-21,sign,time);
   if(d.progress>.36&&d.destination===undefined){
    ctx.save();ctx.globalAlpha=.78;oval(a.end,catchLine+playerSize*.39,25,5,'#ffea9388');ctx.restore()
   }
  }
 }else if(level===5){
  const p=width-game.x,y=height*.91-playerSize*.5;
  ctx.save();ctx.globalAlpha=.75;ctx.setLineDash([3,7]);ctx.strokeStyle='#a7ffec';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(game.x,y);ctx.lineTo(p,y);ctx.stroke();ctx.restore();
  const close=Math.abs(game.x-p)<72;
  sprite(friend,p,y-(close?playerSize*.62:0)+Math.sin(time*3)*3,playerSize*.9);
 }else{
   for(const h of game.hazards)if(h.prize&&!h.taken&&!h.hit&&h.age>=-1.1&&h.age<.13){
    const p=1+h.age/1.1,y=height*.47+(catchLine+playerSize*.44-height*.47)*p;
    const x=h.x+(195-h.x)*.6*Math.max(0,1-p);
    ctx.save();ctx.globalAlpha=clamp(p*6,0,1);
    rainbow(x,y-(.42+.58*p)*Math.min(136,height*.182),time);ctx.restore()
   }
 }
}

// Keep the swipe cue above missed stars and the otters.
function drawMirrorCue(){
  const target=mirrorTarget();
  if(target!==null){
   const delta=target-game.x, aligned=Math.abs(delta)<58;
   const pos=clamp(target,49,341),base=height*.91+clamp((height-700)*.07,-7,9);
   ctx.save();ctx.translate(pos,base);ctx.lineCap='round';ctx.lineJoin='round';
   ctx.fillStyle=aligned?'#082e32eb':'#631e2c';ctx.strokeStyle=aligned?'#95ffc5':'#ffbaa7';ctx.lineWidth=2;
   ctx.beginPath();ctx.roundRect(-34,-14,68,28,14);ctx.fill();ctx.stroke();
   ctx.strokeStyle=aligned?'#aaffd9':'#fff7df';ctx.lineWidth=3.4;
   ctx.beginPath();
   if(aligned){ctx.moveTo(-9,0);ctx.lineTo(-3,6);ctx.lineTo(9,-6)}
   else{
    const dir=Math.sign(delta);ctx.scale(dir,1);
    ctx.moveTo(-15,0);ctx.lineTo(15,0);ctx.moveTo(7,-7);ctx.lineTo(15,0);ctx.lineTo(7,7)
   }
   ctx.stroke();ctx.restore();
  }
}
