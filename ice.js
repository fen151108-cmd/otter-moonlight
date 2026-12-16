'use strict';
const iceStages=[
 ['冰壺煞車','牽冰壺進金圈，停穩兩次','停壺','次',12,560,'冰壺會滑過頭，提前減速！\n讓冰壺停在金圈裡，再換邊。\n每停穩一次加 40 分。'],
 ['冰隙穿梭','看冰牆缺口，連穿三道','穿牆','道',18,630,'冰牆往下滑，先找星星缺口。\n冰牆到水面時，要在缺口裡。\n穿過一道加 28 分，撞冰會斷連擊。'],
 ['浮冰快遞','跟浮冰取貨，送到閃光碼頭','送達','件',6,550,'跟著浮冰滑，集滿綠圈取星。\n帶著星星游到金色碼頭。\n送達加 80 分，別空手跑！'],
 ['極光折射','反向操控光束，照亮兩顆星','點亮','顆',12,570,'手指帶紅圍巾，光點往反方向跑。\n看下方箭頭移動，讓光點照住星星。\n每照亮一顆加 40 分。'],
 ['雙擊破冰','從兩側輪流衝向冰心','破冰','塊',6,600,'先在金圈蓄力，再衝到冰心煞住。\n換另一側蓄力，回來再撞一次！\n打碎整塊冰，加 80 分。']
].map(([name,how,metric,unit,quota,score,rules])=>({name,how,metric,unit,quota,score,rules,goal:metric+' '+quota+' '+unit+'，累積 '+score+' 分'}));
const iceGame=(()=>{
 const gold='#ffdf65',mint='#7dffde',white='#efffff',navy='#142859';
 const current=()=>game.ice.rounds[Math.floor(game.elapsed/3.7)];
 const stage=()=>iceStages[level-31];
 function setup(){
   const flip=Math.random()<.5?-1:1;
   const rounds=[1,-1,-1,1,-1,1,1,-1].map((d,i)=>{
     const side=d*flip,a=195+side*(i%2?89:127),b=195-side*(i%3?124:87),mid=195+(i%3-1)*25;
     const nodes=level===35?[a,mid,b,mid]:level===32?(i%2?[a,b,mid]:[a,mid,b]):[a,b];
     return {nodes,at:i*3.7,i,k:0,load:0,x:a,side};
   });
   game.ice={rounds,last:0,x:195,v:0};game.next=Infinity;
 }
 function target(r){
   if(level===33&&!r.k)return r.x;
   return level===34?390-r.nodes[r.k]:r.nodes[r.k];
 }
 function duration(r){return [ .22,0,r.k?.2:.86,.44,r.k%2?.14:.25 ][level-31]}
 function hit(r,ok){
   const x=target(r),item={x,end:x,kind:(r.k===0&&level!==32||level===32&&r.k===1)?'blue':'gold'};
   resolve({variants:[item]},ok?item:null);
   if(!ok)game.shake=.18;
   else if((level!==33&&level!==35)||r.k===r.nodes.length-1){
     game.special++;award(game.x,[40,28,80,40,80][level-31],stage().metric,gold,80);
     notes([784,1175],.13);
   }
   r.load=0;r.done=++r.k===r.nodes.length;
   if(r.done)r.ended=game.elapsed;
 }
 function tick(){
   const g=game.ice,r=current(),dt=game.elapsed-g.last;g.last=game.elapsed;
   if(level===31){
     g.v+=((game.x-g.x)*83-10*g.v)*dt;
     g.x=clamp(g.x+dt*g.v,24,366);
   }
   if(!r)return;
   if(r.i&&!g.rounds[r.i-1].done){
     g.rounds[r.i-1].done=true;
     resolve({variants:[{kind:'gold'}]},null);
   }
   if(r.done)return;
   const u=game.elapsed-r.at;
   if(level===33)r.x=195+r.side*(80+59*Math.cos(u*2.5));
   const close=Math.abs(game.x-target(r))<38;
   if(level===32){
     if(u>=1.26+r.k*1.11)hit(r,close);
     return;
   }
   const aligned=level===31?Math.abs(g.x-target(r))<32&&Math.abs(g.v)<80:close;
   if(level===33&&!r.k)r.load=clamp(r.load+(aligned?dt:-dt*.65),0,1);
   else r.load=aligned?r.load+dt:0;
   if(r.load>=duration(r))hit(r,true);
 }
 function hint(){
   const r=current(),s=stage(),prefix=s.metric+' '+game.special+'/'+s.quota+'　';
   if(!r||r.done)return prefix+(r&&r.i<7?'下一趟起點':'完成最後一趟');
   const dx=target(r)-game.x;
   const action=['停壺', '穿缺口',r.k?'送碼頭':'跟浮冰','手指移動',r.k%2?'撞冰心':'蓄力'][level-31];
   return prefix+action+' '+(Math.abs(dx)<30?'穩住':dx<0?'← 左':'右 →');
 }
 function line(x,y,a,b,c,w=3){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 }
 function gem(x,y,s){
   ctx.save();ctx.translate(x,y);ctx.scale(s,s);
   for(let i=0;i<6;i++){
     ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-.51,-.87);ctx.lineTo(.51,-.87);
     ctx.fillStyle=[white,'#9df7ff','#4e93dc','#5180cb','#62cbed',mint][i];ctx.fill();
   }
   ctx.restore();
 }
 function aurora(t){
   ctx.save();
   for(let i=0;i<2;i++)for(let x=0;x<390;x+=4){
     const y=height*(.19+.047*Math.sin(x*.016+t+i)+i*.079);
     const g=ctx.createLinearGradient(x,y-80,x,y);g.addColorStop(0,'transparent');g.addColorStop(1,i?'#a78fff65':'#69ffdf88');
     ctx.fillStyle=g;ctx.fillRect(x,y-80,4,80);
   }
   ctx.restore();
 }
 function intro(t){
   const y=height*.54;
   sprite(otter,195,y,Math.min(143,height*.2));
   for(const x of [76,314])gem(x,y+8*Math.sin(t*3+x),32);
 }
 function backdrop(t){
   aurora(t);
   for(let i=0;i<33;i++)oval((i*73+t*12)%390,(i*97+t*27)%height,2,2,'#eaffff99');
 }
 function ring(x,y,p,c=gold){
   oval(x,y,32,32,navy+(level===32?'33':'bb'));
   for(const f of [1,p]){
     ctx.beginPath();ctx.arc(x,y,f===1?31:36,-Math.PI/2,Math.PI*(2*f-.5));ctx.lineWidth=f===1?3:7;ctx.strokeStyle=c;ctx.stroke();
   }
 }
 function foreground(t){
   const r=current();if(!r)return;
   if(r.done){
     const age=game.elapsed-r.ended;
     if(level===35&&age<.85){
       for(let i=0;i<12;i++)gem(r.nodes[1]+Math.cos(i*2.4)*145*age,height*.41+Math.sin(i*2.4)*125*age+170*age*age,13*(1-age));
     }
     const next=game.ice.rounds[r.i+1];
     if(next){
       const a=target(next),b=height*.58;
       oval(a,b,24,24,navy+'aa');gem(a,b,14);
       ctx.beginPath();ctx.arc(a,b,24,-Math.PI/2,Math.PI*(2*age/(next.at-r.ended)-.5));ctx.lineWidth=3;ctx.strokeStyle=mint;ctx.stroke();
     }
     return;
   }
   const u=game.elapsed-r.at,g=game.ice,y=height*(level===32?.86:.655),h=height*.41,n=r.nodes,k=r.k,x=n[k],p=r.load/(duration(r)||1);
   ctx.save();
   if(level===31){
     line(game.x,catchLine,g.x,y,white);
     ring(x,y,p);star(x,y,16,t,!k);
     oval(g.x,y,23,12,'#386ba5');oval(g.x,y-5,23,11,mint);oval(g.x,y-6,13,7,navy);
   }else if(level===32){
     for(let j=2;j>=k;j--){
       const b=y-(1.26+j*1.11-u)*height*.31;if(b<h-48)continue;
       for(const [a,z] of [[0,n[j]-45],[n[j]+45,390]]){
         line(a,b,z,b,'#447fbb',32);line(a,b-7,z,b-7,mint,18);
         for(let v=a+13;v<z-8;v+=27)gem(v,b-5,13);
       }
       star(n[j],b,20,t,j===1);
     }
     ring(x,y,0);
   }else if(level===33){
     const dock=n[1];
     for(const d of [-1,1])line(dock+d*29,y+14,dock+d*29,y-45,k?gold:white,8);
     line(dock-34,y+8,dock+34,y+8,'#b87964',14);
     if(k)ring(dock,y,p);
     else {oval(r.x,y+10,45,15,'#73caff');oval(r.x,y+4,45,13,white);ring(r.x,y,p,mint)}
     star(k?game.x:r.x,k?catchLine-23:y,19,t,!k);
   }else if(level===34){
     const a=390-game.x,b=(h+catchLine)/2;
     line(game.x,catchLine,195,b,mint,6);line(195,b,a,h,gold,6);gem(195,b,29);
     ring(x,h,p);star(x,h,17,t,!k);oval(a,h,10,10,white);
     line(target(r),y-9,target(r),y+9,mint,6);
   }else{
     const z=n[1];gem(z,h,50);
     if(k>=2){line(z-13,h-38,z+6,h-3,navy,5);line(z+6,h-3,z-9,h+37,navy,5)}
     line(z,h+43,z,y,white+'66');ring(x,y,p);star(x,y,17,t,!k);
     if(k%2){const a=n[k-1];for(let j=0;j<5;j++)oval(a+(z-a)*((j+t*3)%5)/5,y,4,4,gold)}
   }
   ctx.restore();
 }
 return {setup,tick,hint,foreground,backdrop,intro,gem,aurora,spawn(){},catchItem(){}};
})();
