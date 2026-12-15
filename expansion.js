'use strict';
const extraTours = [
  ['風之森林','看風向，提前游到星星落點','接星、躲雨雲，累積 520 分','葉子往哪飄，星星就往哪偏。\n白色光圈星先落水，再到藍圈接。\n收集 3 顆藍星，得分翻倍 5 秒。','雙倍加分'],
  ['鏡光湖','你往左，綠圍巾往右接綠圈星','夥伴接 4 顆綠圈星，合計 420 分','普通星由紅圍巾接。\n綠圈星由夥伴接，每顆多 15 分。\n白圈星會彈起，紅圍巾到藍圈接。','綠圈星'],
  ['彩虹飛瀑','迎向發光的木頭，上滑摘星','摘 2 顆彩虹星，達 480 分','彩虹木靠近時，上滑或按跳躍。\n在空中摘星，每顆另加 50 分。\n撞木 5 次失敗，漩渦只能閃開。','彩虹星']
];
function expansionLimit(){return !passes.has(4)?4:!passes.has(5)?5:6}
function configureExpansion(){
 const [name,how,goal,rules,metric]=extraTours[level-4];
 byId('addtitle').replaceChildren(...Array.from(name,char=>{let el=document.createElement('span');el.textContent=char;return el}));
 byId('addnum').textContent=stageNames[level-1]+'・30 秒挑戰';
 const small=document.createElement('span');small.textContent=goal;
 byId('how').replaceChildren(how,small);
 byId('playNew').textContent='開始'+stageNames[level-1];
 byId('metric').textContent=metric;
 byId('newrules').textContent=rules;
 for(let i=4;i<=6;i++){const el=byId('l'+i);el.disabled=i>expansionLimit();el.setAttribute('aria-current',String(level===i));el.textContent=(el.disabled?'鎖 · ':'')+stageNames[i-1]}
}
function extraHint(){
 const t=game.elapsed;
 if(level===4)return t<3?'看葉子，往下風處接星':game.drops.some(d=>d.destination!=null&&!d.resolved)?'白圈星會彈起，往藍圈接！':t>22?'風變大了！小心雨雲':'順著葉子移動，接住星星';
 if(level===5)return t<3?'綠圈星交給反向游的夥伴':'綠圈星　'+game.special+' / 4　·　每顆多 15 分';
 byId('logHits').textContent=game.logHits+' / 5';
 byId('wood').classList.toggle('danger',game.logHits===4);
 byId('jump').disabled=t-game.jumpAt<jumpInterval;
 return game.logHits===4?'再撞一次就失敗':t<3?'迎著彩虹木跳！':'彩虹星 '+game.special+' / 2';
}
function windOffset(p){const u=clamp((p-.24)/.64,0,1);return 1-u*u*(3-2*u)}
function spawnExtra(){
 if(level===6){
  const before=game.hazards.length;
  spawnRapids();
  for(const h of game.hazards.slice(before)){
   if(h.type!=='log'||game.count%3!==2||game.lastRainbow===game.count)continue;
   h.prize=true;game.lastRainbow=game.count;
  }
  return;
 }
 const i=game.count++,wind=level===4,fast=game.next>=20;
 const travel=(wind?1.92:2.02)-game.next*.019;
 if(game.next+travel>29.86){game.next=Infinity;return}
 const ring=wind?[5,14,23,33].includes(i):[6,15,25].includes(i);
 const partner=!wind&&!ring&&(i%3===1||i%8===3);
 const blue=!partner&&!ring&&i%5===2;
 let lane=chooseLane(n=>n!==game.lastLane&&(!partner||n!==2)&&Math.abs(n-game.lastLane)<=(fast?4:3));
 if(i===0)lane=wind?3:1;
 const end=43+76*lane;
 const gust=(lane===0? -1:lane===4?1:Math.floor(i/3)%2?-1:1);
 const drift=wind?gust*(fast?124:76):0;
 const item={kind:ring?'ring':blue?'blue':'gold',x:end-drift,end,drift,partner};
 const drop={progress:0,travel,resolved:false,variants:[item]};
 if(ring){
   drop.destination=43+76*chooseLane(n=>Math.abs(n-lane)>=2);
   if(game.next+travel+1.5>30){item.kind='gold';delete drop.destination}
 }else if(wind&&i%4===3){
   const alt=lane<2?4:0;
   drop.variants.push({kind:blue?'gold':'blue',x:43+76*alt,end:43+76*alt,drift:0});
 }else if(wind&&i%4===2){
   const other=lane<2?lane+2:lane-2;
   drop.variants.push({kind:'cloud',x:43+76*other,end:43+76*other,drift:0});
 }
 game.drops.push(drop);game.lastLane=lane;
 // Leave a clean catch window for the rebound, without interrupting the stream.
 game.next+=ring?1.87:(wind?.86:.94)-.012*game.next;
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
  for(const d of game.drops)if(!d.resolved&&d.variants[0].partner&&d.progress>.24){
   const a=d.variants[0];ctx.save();ctx.globalAlpha=.8;oval(width-a.end,catchLine+playerSize*.4,26,5,'#8bffbd');ctx.restore()
  }
 }else{
   for(const h of game.hazards)if(h.prize&&!h.taken&&!h.hit&&h.age>=-1.1&&h.age<.13){
    const p=1+h.age/1.1,y=height*.47+(catchLine+playerSize*.44-height*.47)*p;
    const x=h.x+(195-h.x)*.6*Math.max(0,1-p);
    ctx.save();ctx.globalAlpha=clamp(p*6,0,1);
    rainbow(x,y-(.42+.58*p)*Math.min(136,height*.182),time);ctx.restore()
   }
 }
}
