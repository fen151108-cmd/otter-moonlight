'use strict';
// Coral Cove: each activity runs on the round's clock, including during low frame rates.
const coveStages=[
  {name:'珍珠貝灘',how:'游到亮貝殼上，停一下取珍珠',goal:'拿 6 顆珍珠，累積 580 分',metric:'珍珠',score:580,quota:6,unit:'顆珍珠',
   rules:'三個貝殼，只有發亮的藏著珍珠。\n停在亮殼上，等光圈繞滿就加 40 分。\n拿完珍珠，趕快去接落下的星星！'},
  {name:'海龜接力',how:'先接粉紅圈星，再滑向海龜',goal:'送星 6 次，累積 650 分',metric:'送星',score:650,quota:6,unit:'次送星',
   rules:'接到粉紅圈星，小水獺就會帶著愛心。\n先送到海龜身邊，再去接藍星。\n每送到一顆，另加 50 分。'},
  {name:'珊瑚水門',how:'找出礁石缺口，留在箭頭下',goal:'穿過 6 道水門，累積 560 分',metric:'穿越',score:560,quota:6,unit:'道水門',
   rules:'看青色箭頭，提前游到缺口。\n先過門，再換位接下一顆藍星。\n過門加 35 分，撞上珊瑚會斷連擊。'},
  {name:'飛魚逐浪',how:'跟著飛魚滑，讓光圈繞滿一圈',goal:'跟游 6 次，累積 680 分',metric:'跟游',score:680,quota:6,unit:'次跟游',
   rules:'跟著飛魚下方的光圈左右滑。\n跟上累計 1.2 秒，這趟就加 55 分。\n跟丟可追回，魚躍出水面也別停！'},
  {name:'雙燈港',how:'看燈塔顏色，接同色的那顆星',goal:'配對 20 顆星，累積 800 分',metric:'配對',score:800,quota:20,unit:'顆同色星',
   rules:'燈塔亮金色接金星，亮藍色接藍星。\n配對成功另加 15 分，連對三次再加 30 分。\n選另一顆也有基本分，但配對中斷。'}
];

const coveGame=(()=>{
  const mint='#99fff1',peach='#ffb6ce',gold='#ffed83',blue='#85e8ff';
  const info=()=>coveStages[level-11];
  const track=()=>height*.91-7;
  const active=()=>game.cove.encounters.find(e=>game.elapsed>=e.start&&game.elapsed<e.end);
  const nextDrop=()=>game.drops.find(d=>!d.resolved);
  function setup(){
    const schedule=[],encounters=[];
    const add=(at,lane,kind,extra={})=>{
      const travel=level===15?1.72:1.82;
      if(at<29.86)schedule.push({when:at-travel,travel,lane,kind,...extra});
    };
    const flip=Math.random()<.5;
    const side=n=>flip?4-n:n;
    for(let i=0;i<8 && level<=14;i++){
      const beat=i*3.5;
      const lane=side([1,3,2,0,3,1,4,2][i]);
      const across=lane<=2?lane+2:lane-2;
      const e={x:laneX(lane),progress:0,won:false};
      if(level===11){
        const slots=[[0,2,4],[0,2,4],[1,2,3],[0,1,3],[1,3,4],[0,1,3],[1,2,4],[0,2,4]][i];
        const selected=slots[[0,2,0,1,2,0,1,0][i]];
        Object.assign(e,{start:beat+.22,end:beat+2.07,x:laneX(side(selected)),slots:slots.map(n=>laneX(side(n)))});
        add(beat+1.95,lane,'gold');
        add(beat+2.87,across,i%2?'blue':'gold');
        add(beat+3.73,side(i%2?1:3),i%2?'gold':'blue');
      }else if(level===12){
        Object.assign(e,{start:beat+.08,end:beat+3.58,x:laneX(across)});
        add(beat+1.91,lane,'gold',{cargo:e});
        add(beat+3.14,i%2?lane:across,'blue');
        add(beat+4.16,side(i%2?2:0),'gold');
      }else if(level===13){
        Object.assign(e,{start:beat+.78,end:beat+3.37,at:beat+2.85});
        add(beat+1.88,across,'gold');
        add(beat+3.39,across,'blue');
        add(beat+3.9,chooseLane(n=>n!==lane&&Math.abs(n-lane)<=2),'gold');
      }else{
        const dir=side(i%2?0:4)===0?1:-1;
        const from=dir===1?64:326,to=width-from;
        Object.assign(e,{start:beat+.19,end:beat+2.81,from,to,x:from,dir});
        add(beat+1.86,dir===1?3:1,'gold');
        add(beat+2.81,dir===1?4:0,'blue');
        add(beat+3.68,2,'gold');
      }
      encounters.push(e);
    }
    if(level===15){
      const signal=['gold','blue','blue','gold','gold','gold','blue','gold','blue','gold','blue','blue'];
      for(let i=0;i<25;i++){
        const a=chooseLane(n=>n<=2),b=chooseLane(n=>n>=a+2);
        const left=Math.random()<.5;
        add(1.87+1.16*i,left?a:b,'gold',{other:left?b:a,signal:signal[i%signal.length]});
      }
    }
    game.cove={schedule,encounters,streak:0,previous:0};
    game.next=schedule[0].when;game.air=0;
  }
  function spawn(){
    const {schedule}=game.cove,w=schedule[game.count++];
    const item=(lane,kind)=>({kind,end:laneX(lane),x:laneX(lane),drift:0});
    const first=item(w.lane,w.kind),variants=[first];
    if(w.cargo)first.cargo=w.cargo;
    if(w.signal)variants.push(item(w.other,'blue'));
    game.drops.push({travel:w.travel,variants,progress:0,resolved:false,signal:w.signal});
    game.next=schedule[game.count]?.when??Infinity;
  }
  function reward(e,amount,text,color=mint){
    e.won=true;game.special++;
    award(e.x,amount,text,color,80);
    notes([784,988,1319],.18);
  }
  function catchItem(item,drop){
    if(item.cargo)item.cargo.loaded=true;
    if(level!==15)return;
    if(item.kind!==drop.signal){game.cove.streak=0;return}
    // A missed pair resets game.combo; a wrong colour scores but breaks only this streak.
    if(game.combo===1)game.cove.streak=0;
    const triple=++game.cove.streak%3===0;
    reward({x:item.x},triple?45:15,triple?'連對':'配對',item.kind==='blue'?blue:gold);
  }
  function tick(){
    const t=game.elapsed,c=game.cove,dt=t-c.previous,e=active();
    c.previous=t;
    if(!e||e.won)return;
    const dx=Math.abs(game.x-e.x);
    if(level===11){
      e.progress=dx<44?Math.min(1,e.progress+dt/.36):0;
      if(e.progress>=1)reward(e,40,'珍珠',peach);
    }else if(level===12){
      if(e.loaded&&dx<48)reward(e,50,'送達',peach);
    }else if(level===13){
      if(!e.hit&&t>=e.at){
        if(dx<61)reward(e,35,'過門');
        else{
          e.hit=true;game.combo=0;game.shake=.24;notes([294,196],.17);
          game.effects.push({x:game.x,label:'撞到珊瑚',age:0,penalty:true,tint:'#ffb498'});
        }
      }
    }else if(level===14){
      const u=(t-e.start)/(e.end-e.start);
      e.x=e.from+(e.to-e.from)*(.5-.5*Math.cos(Math.PI*u));
      if(Math.abs(game.x-e.x)<51)e.progress=Math.min(1,e.progress+dt/1.2);
      if(e.progress>=1)reward(e,55,'跟游');
    }
  }
  function hint(){
    const e=active(),d=nextDrop(),s=info();
    let tip='接星星拚連擊';
    if(e&&!e.won){
      const dir=e.x<game.x?'← 往左':'往右 →';
      if(level===11)tip=e.progress?'停住，等珍珠':'找亮貝殼 '+dir;
      if(level===12&&e.loaded)tip='送到海龜 '+dir;
      if(level===13&&!e.hit)tip=Math.abs(e.x-game.x)<61?'對準了，等過門':'找缺口 '+dir;
      if(level===14)tip=Math.abs(e.x-game.x)<51?'跟著飛魚滑':'追上飛魚 '+dir;
    }
    if(level===12&&!e?.loaded&&d?.variants[0].cargo)tip='先接粉紅圈星';
    if(level===15)tip=d?(d.signal==='gold'?'金燈，接金星':'藍燈，接藍星'):'等燈塔亮起';
    return s.metric+' '+(game.special>=s.quota?'✓':game.special+'/'+s.quota)+'　'+tip;
  }
  function circle(x,y,r,col,line=3,ratio=1){
    ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,Math.PI*(ratio*2-.5));
    ctx.strokeStyle=col;ctx.lineWidth=line;ctx.stroke();
  }
  function gauge(x,y,f){
    circle(x,y,27,'#0b324dcc',6);circle(x,y,27,'#d8ffff91',3);
    circle(x,y,27,gold,5,f);
  }
  function shell(x,y,lit,open){
    ctx.save();ctx.translate(x,y);
    if(lit){ctx.shadowBlur=15;ctx.shadowColor='#ffdf88'}
    ctx.lineWidth=2;ctx.strokeStyle=lit?'#fff0cb':'#aad5df';
    for(let k=-2;k<=2;k++){
      ctx.save();ctx.rotate(k*.45);
      oval(0,-10,7,14,lit?'#f187aa':'#488ba8');ctx.stroke();ctx.restore();
    }
    oval(0,2,21,6,lit?'#fcb4bb':'#70b6ca');
    if(open){
      oval(0,-10,11,11,'#fff7d5');oval(-2,-13,6,5,'#fff');
      sparkle(8,-19,7,gold);
    }else if(lit)sparkle(0,-12,10,'#fffabe');
    ctx.restore();
  }
  function turtle(x,y,t,dir){
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
    oval(0,7,31,6,'#76f6e477');
    for(const n of [-1,1]){
      ctx.save();ctx.translate(n*12,2);ctx.rotate(n*(.5+.26*Math.sin(6*t)));
      oval(0,0,11,6,'#86dc86');ctx.restore();
    }
    oval(-3,-6,21,15,'#255d5b');oval(-3,-8,19,13,'#74b155');oval(-4,-10,10,9,'#4e9856');
    oval(17,-5,12,11,'#baf887');oval(22,-8,2.7,3.2,'#17445a');oval(23,-9,1,1,'white');oval(17,-3,3,1.7,'#ff9c90');
    ctx.restore();
  }
  function coral(x,y,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';
    oval(0,4,27,9,'#31516c');oval(1,2,21,6,'#7c8299');
    for(const [w,col] of [[11,'#94365b'],[7,'#ff896d'],[2,'#ffd3a3']]){
      ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
      ctx.moveTo(0,0);ctx.lineTo(-2,-22);ctx.lineTo(4,-34);
      ctx.moveTo(-2,-14);ctx.lineTo(-16,-20);ctx.lineTo(-18,-29);
      ctx.moveTo(-1,-8);ctx.lineTo(13,-13);ctx.lineTo(16,-23);ctx.stroke();
    }
    ctx.restore();
  }
  function fish(x,y,dir,t){
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(.1*Math.cos(6*t));
    ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-29,-10);ctx.lineTo(-27,11);ctx.closePath();
    ctx.fillStyle='#ffb148';ctx.fill();
    oval(0,0,20,12,'#f99339');oval(-2,0,5,12,'#fff8e9');
    oval(10,-2,3,3,'#14264f');oval(11,-3,1,1,'white');
    ctx.rotate(.38*Math.sin(t*9));oval(-7,4,9,4,'#ffca4c');ctx.restore();
  }
  function beacon(x,y,col,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.fillStyle='#f9dfbf';ctx.beginPath();ctx.moveTo(-14,17);ctx.lineTo(-8,-8);ctx.lineTo(8,-8);ctx.lineTo(14,17);ctx.fill();
    ctx.fillStyle='#dc534d';ctx.fillRect(-11,2,22,7);
    ctx.beginPath();ctx.moveTo(-17,-23);ctx.lineTo(0,-34);ctx.lineTo(17,-23);ctx.fill();
    ctx.shadowBlur=16;ctx.shadowColor=col;oval(0,-15,13,10,col);ctx.shadowBlur=0;
    ctx.strokeStyle='#fff9d6';ctx.lineWidth=2;ctx.stroke();
    sparkle(0,-15,6,'#fff');ctx.restore();
  }
  function intro(time){
    const y=height*.54,bob=Math.sin(time*3)*4,sz=Math.min(145,height*.2);
    ctx.save();
    sprite(otter,195,y+bob,sz);
    if(level===11){
      for(const x of [98,195,292])shell(x,y+sz*.36,x===195,x===195);
      sparkle(105,y-18,8,gold);star(274,y-43,18,.18);
    }else if(level===12){
      turtle(282,y+27+bob,time,-1);circle(105,y-16,30,peach,5);star(105,y-16,21,.2);
      drawHeart(270,y-27+bob,.74);
    }else if(level===13){
      for(const x of [57,108,282,333])coral(x,y+36+bob,1);
      star(195,y-sz*.5,18,.15,true);
    }else if(level===14){
      const phase=Math.sin(time*1.65);
      fish(195+108*phase,y+39-35*(1-phase*phase),Math.cos(time*1.65)>0?1:-1,time);
      star(103,y-26+bob,18,-.26);star(280,y-33-bob,17,.15,true);
    }else{
      const lit=Math.sin(time*2)>0;
      beacon(195,y+sz*.36,lit?gold:blue,1.25);
      star(88,y+bob,24,-.2);star(302,y-bob,24,.2,true);circle(lit?88:302,lit?y+bob:y-bob,33,lit?gold:blue);
    }
    ctx.restore();
  }
  function backdrop(time){
    const e=active(),t=game.elapsed;
    ctx.save();
    if(level!==13){
      ctx.globalAlpha=.62;
      for(const x of [13,377])coral(x,height*.62+4*Math.sin(time*2+x),.56);
      ctx.globalAlpha=1;
    }
    if(level===12){
      for(const d of game.drops){
        if(!d.variants[0].cargo||d.resolved)continue;
        const x=d.variants[0].x,y=dropStart()+(catchLine-dropStart())*d.progress;
        circle(x,y,31,peach,5);drawHeart(x+21,y-21,.62);
      }
    }
    if(level===13&&e){
      const u=(t-e.start)/(e.at-e.start);
      const y=dropStart()+(height*.91-dropStart())*u;
      if(y<height*.94){
        ctx.fillStyle='#86faed29';ctx.fillRect(e.x-59,dropStart(),118,track()-dropStart());
        for(let x=2;x<413;x+=39)if(Math.abs(x-e.x)>76)coral(x,y,.89);
        ctx.strokeStyle=mint;ctx.lineWidth=3;ctx.beginPath();
        ctx.ellipse(e.x,y-5,55,10,0,0,Math.PI*2);ctx.stroke();
        if(!e.hit&&!e.won){
          ctx.beginPath();ctx.moveTo(e.x-12,y-38);ctx.lineTo(e.x,y-26);ctx.lineTo(e.x+12,y-38);
          ctx.strokeStyle='#feffb1';ctx.lineWidth=5;ctx.stroke();
        }
      }
    }
    if(level===15){
      const d=nextDrop();
      if(d){
        const col=d.signal==='blue'?blue:gold;
        const x=d.variants.find(v=>v.kind===d.signal).x;
        const y=dropStart()+(catchLine-dropStart())*d.progress;
        ctx.strokeStyle=col;ctx.lineWidth=3;ctx.setLineDash([2,9]);
        ctx.beginPath();ctx.moveTo(195,dropStart()-18);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);
        circle(x,y,32,col,3);
        beacon(195,dropStart()+1,col,.87);
      }
    }
    ctx.restore();
  }
  function foreground(time){
    const e=active(),y=track(),t=game.elapsed;
    if(!e)return;
    ctx.save();
    if(level===11){
      for(const x of e.slots)shell(x,y,x===e.x,x===e.x&&e.won);
      if(!e.won)gauge(e.x,y-10,e.progress);
    }else if(level===12){
      turtle(e.x,y-5+2*Math.sin(time*4),time,e.x<195?1:-1);
      if(e.loaded&&!e.won){
        drawHeart(game.x,catchLine+playerSize*.33,.78);
        sparkle(e.x,y-37,10,peach);
        circle(e.x,y-12,31,peach,3,clamp((e.end-t)/1.75,0,1));
      }
    }else if(level===14&&!e.won){
      const u=(t-e.start)/(e.end-e.start);
      const fishY=y-47-55*Math.abs(Math.sin(2*Math.PI*u));
      ctx.strokeStyle='#b3fff7be';ctx.lineWidth=2;ctx.setLineDash([3,5]);
      ctx.beginPath();ctx.moveTo(e.x,y-14);ctx.lineTo(e.x,fishY);ctx.stroke();ctx.setLineDash([]);
      fish(e.x,fishY,e.dir,time);gauge(e.x,y-10,e.progress);
    }
    ctx.restore();
  }
  return {setup,spawn,tick,hint,intro,backdrop,foreground,catchItem};
})();
