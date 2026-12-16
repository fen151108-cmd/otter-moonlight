'use strict';
// Each ten-second leg uses the same controls and scoring as its standalone stage.
const legGoals=[4,1,5];
const laneX=n=>43+n*76;
const tunes=[523,587,659,784,880];
function currentLeg(){return level===10 ? Math.min(2,Math.floor(game.elapsed/10)) : level-7}
function setupFestival(){
  const schedule=[], beds=[], jets=[];
  for(const part of (level===10?[0,1,2]:[level-7])){
    const start=level===10?part*10:0, len=level===10?10:30;
    if(part===0){
      const rows=[[0,2,4],[1,2,3],[0,1,3],[1,3,4],[0,2,3],[1,2,4],[0,2,4]];
      for(let i=0;i<(len===10?2:7);i++){
        const at=start+.45+i*4.3;
        beds.push({at,until:at+2.65,cells:rows[i].map(n=>({x:laneX(n),hit:null}))});
      }
    }
    if(part===1){
      const lanes=[1,3,2,0,3,1,4,2];
      for(let i=0;i<(len===10?2:8);i++)jets.push({at:start+2.8+i*3.65,x:laneX(lanes[i]),hit:false});
    }
    let prev=2;
    const melody=[2,1,2,3,4,3,1,0,1,2,3,2,4,3,1,2];
    let i=0;
    for(let when=1.88;when<len-.24;){
      const at=start+when;
      const music=part===2;
      // Leave a clear beat on either side of each launch.
      if(part===1 && jets.some(j=>Math.abs(at-j.at)<.86)){when+=.34;continue}
      const lane=music?melody[i%melody.length]:chooseLane(n=>n!==prev&&Math.abs(n-prev)<=2);
      const kind=i%5===2?'blue':music?'note':'gold';
      const long=kind==='note'&&i%4===3 && when<len-.78;
      const travel=music?1.85:1.76;
      schedule.push({at:at-travel,travel,lane,kind,long,cloud:i%4===1&&part!==1});
      prev=lane;
      when+=music?(long?1.25:when<10?.94:.76):part===1?.94:when<10?1.12:.92;
      i++;
    }
  }
  Object.assign(game,{schedule,beds,jets,legHits:[0,0,0],air:0,hold:null,next:schedule[0].at});
}
function spawnFestival(){
  const wave=game.schedule[game.count++],end=laneX(wave.lane);
  const variants=[{kind:wave.kind,x:end,end,drift:0,long:wave.long}];
  if(wave.cloud){
    const x=laneX(wave.lane<2?wave.lane+2:wave.lane-2);
    variants.push({kind:'cloud',x,end:x,drift:0});
  }
  game.drops.push({variants,travel:wave.travel,resolved:false,progress:0});
  game.next=game.schedule[game.count]?.at??Infinity;
}
function award(x,amount,label,tint,rise=0){
  game.score+=amount;
  game.effects.push({x,good:true,age:0,label:label+' +'+amount,tint,rise});
}
function earn(part,x){
  game.legHits[part]++;
  if(level!==10){game.special++;return}
  if(game.legHits[part]===legGoals[part]){
    game.special++;award(x,40,'皇冠','#ffef85',part===1?60:150);
    notes([659,880,1109,1319],.24);
  }
}
function festivalCatch(item){
  if(item.kind!=='note')return;
  earn(2,item.x);
  if(item.long)game.hold={x:item.end,since:game.elapsed};
}
function tickFestival(){
  const t=game.elapsed;
  game.air=0;
  if(game.hold){
    const h=game.hold;
    if(Math.abs(game.x-h.x)>55)game.hold=null;
    else if(t-h.since>=.5){
      award(h.x,30,'長音','#ffaede',55);notes([880,1175],.24);game.hold=null;
    }
  }
  const row=game.beds.find(r=>t>=r.at&&t<r.until);
  if(row)for(const c of row.cells){
    if(c.hit!==null||Math.abs(game.x-c.x)>36)continue;
    c.hit=t;
    const n=row.cells.filter(k=>k.hit!==null).length;
    award(c.x,n===3?45:15,n===3?'全開':'開花','#ffbddd',45);
    earn(0,c.x);notes(n===3?[784,988,1175]:[n===1?523:659],.22);
  }
  for(const jet of game.jets){
    const age=t-jet.at;
    if(age<0||age>1.05)continue;
    if(age<=.23&&!jet.hit&&Math.abs(game.x-jet.x)<59){
      jet.hit=true;jet.takeoff=t;game.caught++;
      award(jet.x,50,'水柱','#b1ffff',Math.min(height*.21,172)+12);earn(1,jet.x);notes([392,523,659,784,1047],.23);
    }
    if(jet.hit)game.air=jetLift(t-jet.takeoff);
  }
}
function jetLift(t){return Math.sin(Math.PI*clamp(t/.8,0,1))*Math.min(height*.21,172)}
function festivalHint(){
  const t=game.elapsed,p=currentLeg();
  const goal=level===10?legGoals[p]:quotas[level-1];
  const count=game.legHits[p];
  const badge=['開花','水柱','音符'][p]+' '+(count>=goal?'✓':count+'/'+goal);
  const jet=game.jets.find(j=>t>=j.at-1.8&&t<=j.at+.23&&!j.hit);
  let tip;
  if(p===0)tip=game.beds.some(b=>b.at<=t&&t<b.until&&b.cells.some(c=>c.hit===null))?'滑過粉紅花苞':'接星星拚連擊';
  if(p===1)tip=jet?(Math.abs(jet.x-game.x)<59?'等水柱噴起':jet.x<game.x?'← 游進泡泡':'游進泡泡 →'):'接住星星';
  if(p===2)tip=game.hold?'停住半秒！':game.drops.find(d=>!d.resolved)?.variants[0].long?'長音接住別動':'接音符躲雨雲';
  return (level===10?(game.special>=quotas[9]?'皇冠 ✓　':'皇冠 '+game.special+'/'+quotas[9]+'　'):'')+badge+'　'+tip;
}
function lotus(x,y,bloom,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  oval(0,9,32,9,'#074b54');oval(0,6,32,9,'#50cf98');oval(-6,5,21,5,'#93ed99');
  ctx.shadowColor='#ff69a8';ctx.shadowBlur=9;ctx.lineWidth=1.6;ctx.strokeStyle='#ffe0eb';
  for(const i of [-2,2,-1,1,0]){
    ctx.save();ctx.rotate(i*(.32+.33*bloom));
    ctx.beginPath();ctx.moveTo(0,4);ctx.bezierCurveTo(-12,-4,-9,-18,0,-25);
    ctx.bezierCurveTo(9,-18,12,-4,0,4);
    ctx.fillStyle=i===0?'#ffabd2':'#ff558e';ctx.fill();ctx.stroke();ctx.restore();
  }
  if(bloom>.2)oval(0,0,9*bloom,5*bloom,'#ffef83');
  ctx.restore();
}
function drawNote(x,y,r,t){
  ctx.save();ctx.translate(x,y);ctx.scale(r/22,r/22);ctx.rotate(.12*Math.sin(t*4));
  ctx.shadowColor='#f548ac';ctx.shadowBlur=14;
  oval(0,0,23,23,'#bf337c');ctx.strokeStyle='#fff7ea';ctx.lineWidth=2.5;ctx.stroke();
  oval(0,-2,20,19,'#fb68af');oval(-6,6,7,5,'#fff9da');
  ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-12);ctx.bezierCurveTo(3,-9,11,-9,10,-2);
  ctx.strokeStyle='#fff9da';ctx.lineWidth=4;ctx.lineCap='round';ctx.stroke();ctx.restore();
}
function whale(x,y,t,s){
  ctx.save();ctx.translate(x,y+Math.sin(t*3)*3);ctx.scale(s,s);ctx.rotate(Math.sin(t*2)*.05);
  ctx.fillStyle='#468eda';ctx.strokeStyle='#c8f9ff';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-28,3);ctx.quadraticCurveTo(-51,2,-55,-8);
  ctx.quadraticCurveTo(-76,-9,-78,-29);ctx.quadraticCurveTo(-58,-31,-52,-16);
  ctx.quadraticCurveTo(-45,-33,-32,-32);ctx.quadraticCurveTo(-31,-14,-46,-8);
  ctx.quadraticCurveTo(-39,2,-23,-9);ctx.fill();ctx.stroke();
  oval(2,0,42,30,'#54acef');ctx.stroke();oval(6,10,37,18,'#defaff');
  oval(-17,13,14,7,'#498ddb');oval(24,-4,4,5,'#112d56');oval(25,-6,1.4,1.6,'white');
  oval(16,3,5,2.5,'#ff9aa6');ctx.beginPath();ctx.arc(34,0,7,.3,2.6);ctx.strokeStyle='#19355a';ctx.stroke();
  for(const dir of [-1,1]){
    ctx.strokeStyle='#b8fcff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-30);
    ctx.quadraticCurveTo(7*dir,-53,18*dir,-41);ctx.stroke();
    oval(21*dir,-39,2.5,3.5,'#d7ffff');
  }
  ctx.restore();
}
function crown(x,y,s,on=true){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineJoin='round';
  ctx.fillStyle=on?'#ffd04d':'#28386f';ctx.strokeStyle=on?'#fff1a4':'#b6c8ed';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-13,10);ctx.lineTo(-18,-9);ctx.lineTo(-7,-2);ctx.lineTo(0,-14);
  ctx.lineTo(7,-2);ctx.lineTo(18,-9);ctx.lineTo(13,10);ctx.closePath();ctx.fill();ctx.stroke();
  if(on)oval(0,2,3.1,3.8,'#ff6865');ctx.restore();
}
function festivalIntro(t){
  const y=height*.53, s=Math.min(height*.203,157), bob=4*Math.sin(t*3);
  if(level===7){
    sprite(otter,195+46*Math.sin(t*1.7),y+bob,s);
    for(let i=0;i<3;i++)lotus(80+i*115,y+s*.37, .5+.5*Math.sin(t*3-i),1.04);
    star(288,y-43+bob,18,.15);
  }else if(level===8){
    whale(132,y+10,t,1.08);
    const u=Math.sin(t*2);
    waterJet(253,y+s*.46,65+26*u,t);
    sprite(otter,253,y-5-26*u,s*.81);rainbow(265,y-82+4*bob/3,t);
  }else if(level===9){
    sprite(otter,195,y+bob,s);
    for(const [i,n] of [0,1,3,4].entries())drawNote(laneX(n)+(n<2?15:-15),y-28+22*Math.sin(t*3+i*1.6),17,t);
    piano(y+s*.43,Math.round(2+2*Math.sin(t*2)));
  }else{
    sprite(otter,138,y+bob,s*.87);sprite(friend,252,y-bob,s*.87);
    crown(195,y-s*.435+bob,1.36);
    for(let i=0;i<7;i++)sparkle(63+i*44,y+48+Math.cos(i+t*3)*5,6,'#fff1b3');
  }
}
function waterJet(x,y,h,t){
  ctx.save();const g=ctx.createLinearGradient(0,y,0,y-h);
  g.addColorStop(0,'#02b9fa45');g.addColorStop(1,'#b2ffffed');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-32,y);ctx.bezierCurveTo(x-15,y-h*.4,x-25,y-h*.89,x-38,y-h);
  ctx.lineTo(x+38,y-h);ctx.bezierCurveTo(x+25,y-h*.89,x+15,y-h*.4,x+32,y);ctx.fill();
  for(let i=0;i<13;i++){
    const a=(t*2+i*.27)%1;
    oval(x+Math.sin(i*2.33)*(23+a*8),y-h*a,2,3+3*a,'#e7ffffd6');
  }
  oval(x,y-h,36,7,'#baffff');ctx.restore();
}
function piano(y,lit){
  ctx.save();
  for(let i=0;i<5;i++){
    ctx.beginPath();ctx.roundRect(laneX(i)-34,y,68,18,6);
    ctx.fillStyle=lit===i?'#ffadd8':'#d6e7ffb0';ctx.fill();
    ctx.strokeStyle='#fcf8ff';ctx.lineWidth=1.5;ctx.stroke();
    if(i<4)oval(laneX(i)+38,y+2,8,7,'#252c53');
  }
  ctx.restore();
}
function festivalBackdrop(time){
  const p=currentLeg(),t=game.elapsed,y=height*.91-6;
  if(p===0){
    for(const x of [3,386])oval(x,height*.64+4*Math.sin(time*2+x),23,7,'#55ce8955');
    const r=game.beds.find(b=>t>=b.at&&t<b.until);
    if(r){
      ctx.save();ctx.setLineDash([4,7]);ctx.strokeStyle='#ffeafaac';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(r.cells[0].x,y);ctx.lineTo(r.cells[2].x,y);ctx.stroke();ctx.restore();
    }
  }else if(p===1){
    whale(195+105*Math.sin(time*.74),height*.43,time,.71);
    for(const jet of game.jets){
      const a=t-jet.at;
      if(a< -1.8||a>1.05)continue;
      if(a>=0&&a<.8+(jet.hit?jet.takeoff-jet.at:0))waterJet(jet.x,y,jet.hit?game.air:jetLift(a),time);
      if(!jet.hit&&a<.24)rainbow(jet.x,y-Math.min(height*.21,172)-playerSize*.52,time);
    }
  }else{
    ctx.save();
    for(let i=0;i<5;i++){
      const x=laneX(i);
      ctx.fillStyle=Math.abs(game.x-x)<38?'#f49bff2e':'#c9b8ff0e';
      ctx.fillRect(x-36,dropStart()-22,72,y-dropStart()+22);
    }
    for(const d of game.drops){
      const v=d.variants[0];
      if(!v.long||d.resolved)continue;
      const b=dropStart()+d.progress*(catchLine-dropStart());
      ctx.lineWidth=13;ctx.lineCap='round';ctx.strokeStyle='#ffb8e6dc';
      ctx.beginPath();ctx.moveTo(v.x,b);ctx.lineTo(v.x,Math.max(dropStart()-15,b-94));ctx.stroke();
    }
    ctx.restore();
  }
}
function festivalForeground(time){
  const p=currentLeg(),t=game.elapsed,y=height*.91-6;
  if(p===0){
    const r=game.beds.find(b=>t>=b.at&&t<b.until);
    if(r)for(const c of r.cells){
      ctx.save();ctx.globalAlpha=clamp((r.until-t)*3,0,1);
      if(c.hit===null){
        sparkle(c.x,y-34+3*Math.sin(time*5),7,'#fff6a8');
        lotus(c.x,y,0,1);
      }else{
        lotus(c.x,y,clamp((t-c.hit)*6,0,1),.87);
        sparkle(c.x,y-18-38*(t-c.hit),Math.max(0,11-13*(t-c.hit)),'#fff9ae');
      }
      ctx.restore();
    }
  }else if(p===1){
    const j=game.jets.find(j=>t>=j.at-1.8&&t<j.at+.23&&!j.hit);
    if(j){
      const x=j.x, u=clamp(1-(j.at-t)/1.8,0,1);
      ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#abfcff';ctx.fillStyle='#26b9ea70';
      ctx.beginPath();ctx.ellipse(x,y-4,43,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.ellipse(x,y-4,43,12,0,-Math.PI/2,2*Math.PI*u-Math.PI/2);ctx.strokeStyle='#fff392';ctx.stroke();
      for(let i=0;i<9;i++){
        const a=(time*1.35+i*.23)%1;
        ctx.beginPath();ctx.arc(x+30*Math.sin(i*8),y-7-76*a,2+u*5,0,2*Math.PI);
        ctx.fillStyle='#bffaff60';ctx.fill();ctx.strokeStyle='#c7ffff';ctx.lineWidth=1.4;ctx.stroke();
      }
      ctx.restore();
    }
  }else{
    piano(y-7,Math.round((game.x-43)/76));
    if(game.hold){
      ctx.save();ctx.lineWidth=6;ctx.strokeStyle='#ffaad6';ctx.beginPath();
      ctx.arc(game.hold.x,catchLine,34,-Math.PI/2,4*Math.PI*(t-game.hold.since)-Math.PI/2);
      ctx.stroke();ctx.restore();
    }
  }
  if(level===10){
    const yy=dropStart()-25;
    for(let i=0;i<3;i++)crown(165+i*30,yy,.59,game.legHits[i]>=legGoals[i]);
    const u=t-p*10;
    if(u<1.55){
      ctx.save();ctx.globalAlpha=clamp((1.55-u)*3,0,1);ctx.textAlign='center';
      ctx.font='900 21px Round, sans-serif';ctx.strokeStyle='#14305c';ctx.lineWidth=5;
      ctx.fillStyle='#ffefa5';const label=['開 3 朵睡蓮','搭 1 次水柱','接 3 顆音符'][p];
      ctx.strokeText(label,195,yy+70);ctx.fillText(label,195,yy+70);ctx.restore();
    }
  }
}
