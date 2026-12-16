'use strict';
const tideStages=[
 {name:'潮間沙洲',how:'退潮踩沙洲，再接圈裡的星',goal:'尋寶 6 次，累積 510 分',metric:'尋寶',quota:6,score:510,unit:'次尋寶',
 rules:'白浪退去，碰一下金色沙洲。\n趁星星還沒落下，游到光圈下。\n踩過沙洲再接圈星，另加 45 分。'},
 {name:'浮標接力',how:'依序在三個浮標上停一下',goal:'跑完 6 趟，累積 620 分',metric:'接力',quota:6,score:620,unit:'趟接力',
 rules:'依序停到光圈繞滿，再游向下一個。\n漲潮前碰完三個，一趟加 55 分。\n浮標換位置了！記得抬頭接星星。'},
 {name:'彈跳貝灣',how:'看貝殼把星彈往哪個光圈',goal:'接住 13 顆彈星，累積 600 分',metric:'彈星',quota:13,score:600,unit:'顆彈星',
 rules:'星星落到粉紅貝殼，會彈向另一側。\n沿著虛線，提前游到亮圈下等。\n接住彈星另加 20 分，直落星照常算。'},
 {name:'交錯海流',how:'看亮圈落點，別急著換邊',goal:'28 組接對 22 顆，累積 820 分',metric:'圈星',quota:22,score:820,unit:'顆圈星',
 rules:'兩星交錯，游到水面的亮圈等。\n連續同岸也會換落點，後段會加速！\n接對另加 20 分，另一顆只算基本分。'},
 {name:'浪尖競速',how:'跟著浪花游，看到旗子就去碰',goal:'8 趟衝線 5 次，累積 480 分',metric:'衝線',quota:5,score:480,unit:'次衝線',
 rules:'跟著浪花游，累積一秒就能蓄滿。\n旗子出現後，碰到就加 80 分！\n後半有兩趟折返，記得看旗子。'}
];
const tideGame=(()=>{
 const foam='#acfff4',sun='#ffeb86',rose='#ff99aa';
 const waveReach=54,flagAt=1.78,chargeUntil=2.24;
 const current=()=>game.tide.rounds.find(r=>r.start<=game.elapsed&&game.elapsed<r.start+3.55);
 const first=()=>game.drops.find(d=>!d.resolved);
 function setup(){
   const waves=[],rounds=[],flip=Math.random()<.5;
   const turns=[true,true,false,false];
   const lane=n=>laneX(flip?4-n:n);
   const starts=[0,4,1,3,4,0,3,1].map(lane);
   const add=(at,x,blue,extra={})=>waves.push({when:at-1.76,x,blue,...extra});
   if(level===19){
     // Each quartet is balanced, and blind alternation catches only half.
     let at=1.9,previous;
     for(let group=0;group<7;group++){
       const patterns=['RLLR','LRRL','RRLL','LLRR'].filter(p=>p!==previous&&
         !/RRR|LLL/.test((previous||'')+p));
       const pattern=group===0?'RLLR':patterns[Math.floor(Math.random()*patterns.length)];
       for(const side of pattern){
         const i=waves.length,last=waves[i-1],flow=side==='R'?1:-1;
         let left=laneX(Math.floor(Math.random()*2)),right=laneX(3+Math.floor(Math.random()*2));
         if(last?.flow===flow){
           if(flow>0)right=laneX(3)+laneX(4)-last.cross;
           else left=laneX(0)+laneX(1)-last.x;
         }
         if(i)at+=i<8?1.2:i<18?1:.9;
         add(at,left,Math.random()<.5,{cross:right,flow,fast:i>=18});
       }
       previous=pattern;
     }
   }else if(level===18){
     for(let i=0;i<23;i++){
       const a=lane(i%2),b=lane(4-(i%3===1?1:0)),rev=Math.random()<.5;
       add(1.9+i*1.24,rev?a:b,i%3===1,{shell:i%4===2?null:rev?b:a});
     }
   }else for(let i=0;i<8;i++){
     const start=i*3.66,from=starts[i],end=width-from;
     const order=[[0,2,4],[4,0,2],[2,4,0],[4,2,0],[2,0,4],[0,4,2]][i%6].map(lane);
     const r={start,from,end,order,index:0,ready:false,done:false,x:from};
     if(level===20){
       r.charge=0;
       // The first four runs cross the bay. After that the flag can call you back.
       if(i>=4&&turns.splice(Math.floor(Math.random()*turns.length),1)[0])r.end=from;
       r.finish=3.15;
     }
     rounds.push(r);
     add(start+(level===20?flagAt:1.92),level===17?order[2]:level===20?195:end,i%2===0,level===16?{treasure:r}:{});
     add(start+2.94,level===20?r.end:195,i%2===1);
     if(i<7)add(start+3.79,level===20?starts[i+1]:from,false);
   }
   game.tide={waves,rounds,get flow(){return first()?.flow}};game.next=waves[0].when;game.air=0;
 }
 function spawn(){
   const w=game.tide.waves[game.count++];
   const item=(x,end,blue)=>({x,end,kind:blue?'blue':'gold',drift:end-x});
   const variants=w.cross?[item(w.x,w.cross,w.blue),item(w.cross,w.x,!w.blue)]:[item(w.shell||w.x,w.x,w.blue)];
   game.drops.push({...w,variants,progress:0,travel:1.76,resolved:false});
   game.next=game.tide.waves[game.count]?.when??Infinity;
 }
 function win(x,points,label){
   game.special++;award(x,points,label,sun,83);notes([740,988,1480],.17);
 }
 function catchItem(v,d){
   if(d.treasure?.ready)win(v.x,45,'寶藏');
   if(d.shell)win(v.x,20,'彈星');
   if(d.cross){
     if(Math.sign(v.drift)===d.flow)win(v.x,20,'圈星');
     else game.effects.push({x:v.x,label:'沒接到圈',rise:72,age:0,tint:rose});
   }
 }
 function tick(){
   const r=current();if(!r||r.done)return;
   const u=game.elapsed-r.start,near=x=>Math.abs(game.x-x)<40;
   if(level===16&&u>.62&&u<1.84&&!r.ready&&near(r.from)){
     r.ready=true;notes([660,880],.1);
   }
   if(level===17){
     r.hold=near(r.order[r.index])?(r.hold||0)+u-(r.lastTime??u):0;
     r.lastTime=u;
     if(r.hold<.16)return;
     r.hold=0;
     notes([523,659,784].slice(r.index,r.index+1),.12);
     if(++r.index===3){r.done=true;win(game.x,55,'接力')}
   }
   if(level===20){
     const dt=u-(r.lastTime??u);
     r.lastTime=u;
     // Follow the crest into midstream before the flag reveals the finish bank.
     const p=clamp((u-.25)/(flagAt-.25),0,1);
     r.x=r.from+(195-r.from)*p;
     if(!r.ready&&u<chargeUntil&&Math.abs(game.x-r.x)<waveReach)r.charge=Math.min(1,r.charge+dt);
     if(!r.ready&&u>=flagAt&&r.charge>=1){
       r.ready=true;r.litAt=u;notes([660,880,1175],.14);
     }
     if(r.ready)r.x=195+(r.end-195)*clamp((u-r.litAt)/(r.finish-r.litAt),0,1);
     if(r.ready&&Math.abs(game.x-r.end)<waveReach){
       r.done=true;win(r.end,80,'衝線');
     }else if(u>=r.finish){
       r.done=true;
       game.effects.push({x:game.x,label:r.ready?'沒趕上':'蓄力不足',age:0,tint:rose});
     }
   }
 }
 function hint(){
   const s=tideStages[level-16],r=current(),d=first();
   let tip='接星星拚連擊';
   if(r&&!r.done){
     const u=game.elapsed-r.start;
     if(level===16&&u<2.1)tip=r.ready?'快接圈星':u<.62?'等白浪退去':'碰金色沙洲';
     if(level===17)tip=r.hold?'停住等亮圈':'去 '+(r.index+1)+' 號浮標';
     if(level===20){
       const dx=(r.ready?r.end:r.x)-game.x;
       const dir=dx<0?'← 左':'右 →';
       tip=r.ready?'碰旗子 '+dir:
         r.charge>=1?'在中央等旗子':u>=chargeUntil?'下趟再試':Math.abs(dx)>=waveReach?'追浪 '+dir:'跟著浪尖游';
     }
   }
   if(d?.shell)tip='在虛線終點接星';
   if(d?.cross){
     const dx=(d.flow>0?d.cross:d.x)-game.x;
     tip=(d.fast?'急流！':'')+(Math.abs(dx)<32?'對準了，停住':dx>0?'往右滑 →':'← 往左滑');
   }
   return s.metric+' '+(game.special>=s.quota?'✓':game.special+'/'+s.quota)+'　'+tip;
 }
 function loop(x,y,c,rx=29,ry=rx){
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();
 }
 function buoy(x,y,n,on){
   oval(x,y+14,27,6,'#81f7ff99');oval(x,y,19,19,on?sun:'#80bacf');
   loop(x,y,on?'white':'#326289',19);
   ctx.fillStyle='#103752';ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.fillText(n,x,y+8);
 }
 function island(x,y,f){
   oval(x,y,38,13,foam);oval(x,y,35,11,'#ffce75');
   for(let i=-1;i<=1;i++)oval(x+14*i,y-2,3,2,'#df9953');
   if(f>0)oval(x,y,39,17*f,'#70dcea');
   else sparkle(x,y-10,12,sun);
 }
 function shell(x,y){
   ctx.save();ctx.translate(x,y);
   for(let i=-2;i<=2;i++){
     ctx.save();ctx.rotate(i*.51);oval(0,-11,8,16,rose);ctx.strokeStyle='#ffe7d4';ctx.lineWidth=2;ctx.stroke();ctx.restore();
   }
   oval(0,0,17,6,'#ffcbad');ctx.restore();
 }
 function surf(x,y,c){
   oval(x,y,37,10,'#109bcf');oval(x,y-8,24,15,c);
   oval(x+9,y-4,15,10,'#109bcf');oval(x+18,y-21,4,4,c);oval(x+27,y-13,3,3,c);
 }
 function flag(x,y){
   ctx.fillStyle='white';ctx.fillRect(x-2,y-46,4,47);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     ctx.fillStyle=(i+j)%2?'#163364':'white';ctx.fillRect(x+i*7,y-46+j*7,7,7);
   }
   loop(x,y,sun,33,9);
 }
 function intro(time){
   const y=height*.54,b=Math.sin(time*3)*5;
   ctx.save();sprite(otter,195,y+b,Math.min(143,height*.2));
   if(level===16){island(87,y+20,.5+b/10);loop(299,y-15,sun);star(299,y-15,20,.2)}
   if(level===17)[90,195,300].forEach((x,i)=>buoy(x,y+46+b,i+1,i===Math.floor(time*1.6)%3));
   if(level===18){shell(95,y+30);star(103,y-19+b,20,.2);loop(295,y+19,sun,33,10)}
   if(level===19){for(const n of [-1,1]){const x=195+n*(99+b*3);star(x,y+b,21,.2,n<0);if(n>0)loop(x,y+b,foam)}}
   if(level===20){flag(300,y+36);surf(93+b*3,y+34,sun)}
   ctx.restore();
 }
 // The bounce follows the same parametric curve for drawing and collision.
 function path(p){
   if(p<.43)return [0,p];
   const u=clamp((p-.43)/.57,0,1);
   return [u,.43+.57*u-.31*Math.sin(Math.PI*u)];
 }
 function backdrop(time){
   ctx.save();
   const top=dropStart(),span=catchLine-top;
   for(const x of [8,382])island(x,height*.61+3*Math.sin(time*2),0);
   const d=first();
   if(d?.shell){
     const v=d.variants[0];
     shell(d.shell,top+.43*span+22);
     for(let i=0;i<=20;i++){
       const [u,h]=path(.43+.57*i/20);
       oval(d.shell+v.drift*u,top+span*h,3,3,'#ffefad');
     }
     loop(v.end,catchLine,sun,35,12);
   }
   if(d?.cross){
     const v=d.variants.find(a=>Math.sign(a.drift)===d.flow);
     loop(v.x,top+span*d.progress,foam,32);
     loop(v.end,catchLine,foam,35,11);
     for(let i=0;i<12;i++){
       const u=(time*.55+i/12)%1;
       oval(v.end-v.drift*(1-u),top+span*u,3,3,foam);
     }
   }
   ctx.restore();
 }
 function foreground(time){
   const r=current();if(!r||r.done)return;
   const u=game.elapsed-r.start,y=height*.89+3*Math.sin(time*4);
   ctx.save();
   if(level===16){
     if(!r.ready&&u<1.84)island(r.from,y,clamp(1-u/.62,0,1));
     const d=game.drops.find(d=>d.treasure===r&&!d.resolved);
     if(d)loop(r.end,dropStart()+(catchLine-dropStart())*d.progress,r.ready?sun:foam,31);
   }
   if(level===17){
     r.order.forEach((x,i)=>{if(i>=r.index)buoy(x,y,i+1,i===r.index)});
     if(r.hold){
       ctx.beginPath();ctx.arc(r.order[r.index],y,25,-Math.PI/2,Math.PI*2*r.hold/.16-Math.PI/2);
       ctx.strokeStyle=sun;ctx.lineWidth=4;ctx.stroke();
     }
   }
   if(level===20){
     if(r.ready){
       flag(r.end,y);
       ctx.beginPath();ctx.arc(r.end,y-21,32,-Math.PI/2,Math.PI*2*(r.finish-u)/(r.finish-r.litAt)-Math.PI/2);
       ctx.lineWidth=4;ctx.strokeStyle=sun;ctx.stroke();
     }else{
       ctx.fillStyle='#06294b';ctx.fillRect(r.x-37,y+12,74,10);
       ctx.fillStyle=sun;ctx.fillRect(r.x-35,y+14,70*r.charge,6);
     }
     surf(r.x,y,r.charge>=1?sun:'white');
   }
   ctx.restore();
 }
 return {setup,spawn,tick,hint,intro,backdrop,foreground,catchItem,path};
})();
