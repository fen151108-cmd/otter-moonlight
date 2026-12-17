'use strict';
const windStages=[
 ['風車轉彎','跟金圈轉動三座風車','轉彎','趟',6,540,'滑到金圈，讓風車轉起來。\n沿著連線追下一座，注意回頭！\n三座全亮加 80 分。'],
 ['背風樹屋','躲到樹後，風停再出來接星','避風','次',6,520,'看風往哪吹，躲到樹後的綠影。\n強風掃過時別離開，等金星落下。\n躲好又接到星，加 80 分！'],
 ['輕羽彈星','在羽星落水前游到底下彈高它','托星','次',17,620,'看水面金圈，提前游去接羽星。\n每托一次加 30 分，星會換方向。\n漏接會失去這一整串！'],
 ['氣球對對碰','點兩顆圖案相同的氣球','配對','對',14,650,'點兩顆相同的氣球，放出星星！\n每對加 40 分，另計星星分數。\n再點同一顆可取消，配錯會斷連擊。'],
 ['紙鳶巡谷','跟著風箏左右轉，拉緊風箏線','巡谷','趟',6,600,'游到風箏正下方，讓線變金色。\n跟著它轉彎，沿途收三顆星。\n接滿三顆且金線蓄滿，加 75 分！']
].map(([name,how,metric,unit,quota,score,rules])=>({name,how,metric,unit,quota,score,rules,goal:metric+' '+quota+' '+unit+'，累積 '+score+' 分'}));
const windGame=(()=>{
 const gold='#ffdf68',mint='#86ffe3',ink='#152451',white='#fff8eb';
 const current=()=>game.wind.rounds.find(r=>r.at<=game.elapsed&&game.elapsed<r.at+3.7);
 const near=(x,w=36)=>Math.abs(game.x-x)<w;
 const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1);
 // Balloon matching uses the same logical coordinates for drawing and hit testing.
 function deal(){
   const w=game.wind, large=w.board++>=2;
   const deck=large?[0,0,1,1,2,2,3,3]:[0,0,1,1,2,2];
   for(let i=deck.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [deck[i],deck[j]]=[deck[j],deck[i]];
   }
   w.balls=deck.map((kind,i)=>({kind,i}));
   w.nextBoard=0;w.focus=0;
 }
 function position(b){
   const big=game.wind.balls.length===8,i=b.i,t=game.elapsed;
   const middle=big&&i>=3&&i<5;
   const col=middle?i-3.5:(big&&i>=5?i-6:i%3-1);
   const row=middle?0:i<3?-1:1;
   const gap=Math.min(big?135:100,height*(big ? .174 : .125));
   return {x:195+col*116+10*Math.sin(t*1.65+i*2),y:height*.455+row*gap+7*Math.cos(t*2+i)};
 }
 function choose(b){
   const w=game.wind;
   if(!b||b.gone||w.wrongUntil>game.elapsed)return;
   game.target=position(b).x;
   const a=w.first;
   if(!a||a===b){
     w.first=a?null:b;
     notes([523+b.kind*110],.11);return;
   }
   if(a.kind!==b.kind){
     w.wrongUntil=game.elapsed+.42;w.wrong=b;
     game.combo=0;notes([330,247],.15);return;
   }
   a.gone=b.gone=true;w.first=null;
   const from=position(a),to=position(b);
   w.pops.push({from,to,at:game.elapsed,blue:b.kind===1});
   game.special++;
   collect(w,to.x,true,b.kind===1);
   award(to.x,40,'配對',gold,46);
   const remaining=w.balls.find(ball=>!ball.gone);
   if(!remaining)w.nextBoard=game.elapsed+.45;
   else w.focus=remaining.i;
 }
 function tap(x,y){
   const w=game.wind;w.keyboard=false;
   choose(w.balls.find(b=>{
     const p=position(b);
     return !b.gone&&Math.hypot(x-p.x,y-p.y)<48;
   }));
 }
 function key(k){
   const w=game.wind;w.keyboard=true;
   if(k===' '||k==='Enter')choose(w.balls[w.focus]);
   else for(let i=0;i<w.balls.length;i++){
     w.focus=(w.focus+(k==='ArrowLeft'?-1:1)+w.balls.length)%w.balls.length;
     if(!w.balls[w.focus].gone)break;
   }
 }
 function balloon(x,y,kind,t,ring){
   const color=['#ef427e','#228cf1','#9152d8','#069e85'][kind];
   ctx.save();ctx.translate(x,y);
   ctx.beginPath();ctx.moveTo(0,38);ctx.bezierCurveTo(12,49,-12,53,8*Math.sin(t*3),66);
   ctx.strokeStyle=white;ctx.lineWidth=1.8;ctx.stroke();
   oval(0,40,6,4,color);
   if(ring){
     oval(0,0,45,48,ring);oval(0,0,41,44,ink);
   }
   const g=ctx.createRadialGradient(-12,-21,2,0,0,42);
   g.addColorStop(0,white);g.addColorStop(.58,color);g.addColorStop(1,ink);
   oval(0,0,35,38,g);ctx.strokeStyle=white;ctx.lineWidth=2;ctx.stroke();
   oval(-17,-23,6,3,'#ffffffbb');
   if(kind===0)drawHeart(0,2,1.1);
   if(kind===1)star(0,2,21,0,true);
   if(kind===2){
     ctx.beginPath();ctx.arc(0,1,18,-Math.PI/2,0,true);ctx.quadraticCurveTo(-5,6,0,-17);
     ctx.closePath();ctx.fillStyle=gold;ctx.fill();
   }
   if(kind===3){
     for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);oval(0,12,7,9,white)}
     oval(0,0,8,8,gold);
   }
   ctx.restore();
 }
 function drawBalloons(){
   const w=game.wind,t=game.elapsed;
   for(const b of w.balls){
     if(b.gone)continue;
     const {x,y}=position(b),wrong=w.wrong&&(b===w.first||b===w.wrong);
     balloon(x+(wrong?5*Math.sin(t*55):0),y,b.kind,t,
       wrong?'#ff725e':b===w.first?gold:w.keyboard&&b.i===w.focus?mint:null);
   }
   for(const {from,to,at,blue} of w.pops){
     const p=(t-at)/.45;
     for(const b of [from,to]){
       for(let i=0;i<8;i++){
         const angle=i*Math.PI/4,r=22+38*p;
         sparkle(b.x+r*Math.cos(angle),b.y+r*Math.sin(angle),11*(1-p),gold);
       }
     }
     star(mix(from.x,to.x,p*3),mix(from.y,to.y,p*3)-32*Math.sin(Math.PI*Math.min(1,p*3)),16*(1-p),p,blue);
     star(mix(to.x,game.x,p),mix(to.y,catchLine,p*p),21-8*p,p*3,blue);
   }
 }
 function setup(){
   if(level===29){
     game.wind={board:0,pops:[],hits:0};game.next=Infinity;deal();return;
   }
   const flip=Math.random()<.5;
   const rounds=[[0,2,4],[4,1,3],[1,4,0],[3,0,2],[0,3,1],[4,2,0],[1,3,0],[3,1,4]].map((path,i)=>{
     const nodes=path.map(n=>55+70*(flip?4-n:n)),dir=nodes[0]<195?1:-1;
     return {at:i*3.7,nodes,dir,i,k:0,load:0,hits:0,x:nodes[0],shade:195+dir*112};
   });
   game.wind={rounds,last:0};game.next=Infinity;
 }
 function collect(r,x,hit,blue){
   const item={x,end:x,kind:blue?'blue':'gold'};
   resolve({variants:[item]},hit?item:null);
   if(hit)r.hits++;
 }
 function finishRound(r,ok){
   r.done=true;
   if(!ok){game.effects.push({x:game.x,label:'下一趟！',age:0,rise:70,tint:white});return}
   game.special++;award(game.x,[80,80,30,0,75][level-26],windStages[level-26].metric,gold,78);
   notes([659,988,1318],.16);
 }
 function tick(){
   if(level===29){
     const w=game.wind,t=game.elapsed;
     if(w.wrong&&t>=w.wrongUntil)w.first=w.wrong=null;
     if(w.nextBoard&&t>=w.nextBoard)deal();
     w.pops=w.pops.filter(p=>t-p.at<.45);
     return;
   }
   const t=game.elapsed,dt=t-game.wind.last,r=current();game.wind.last=t;
   if(!r||r.done)return;
   const u=t-r.at,n=r.nodes;
   if(level===26){
     r.load=near(n[r.k])?r.load+dt:0;
     if(r.load>=.24){
       collect(r,n[r.k],true,r.k===1);r.load=0;
       if(++r.k===3)finishRound(r,true);
     }
   }else if(level===27){
     if(u<1.95){
       if(u>=1.05&&near(r.shade,44))r.load+=dt;
     }else if(!r.k){
       r.k=1;
       if(r.load<.67){game.shake=.2;collect(r,n[0],false);finishRound(r,false)}
       else notes([784,988],.15);
     }else if(u>=3.22){
       const hit=near(n[0],44);collect(r,n[0],hit,r.i%2===0);finishRound(r,hit);
     }
   }else if(level===28){
     const x=n[r.k];
     r.load=near(x,43)?r.load+dt:0;
     if(u>=1.22+r.k*1.1){
       const hit=r.load>=.105;collect(r,x,hit,r.k===1);
       if(!hit)return finishRound(r,false);
       game.special++;award(x,30,'托星',gold,68);r.load=0;
       if(++r.k===3)r.done=true;
     }
   }else{
     const v=clamp((u-.44)/1.38,0,2),j=Math.min(1,Math.floor(v));
     r.x=mix(n[j],n[j+1],.5-.5*Math.cos(Math.PI*(v-j)));
     if(near(r.x,49))r.load+=dt;
     if(r.k<3&&u>=.72+1.33*r.k){
       collect(r,r.x,near(r.x,55),r.k===1);r.k++;
     }
     if(u>=3.48)finishRound(r,r.hits===3&&r.load>=2.35);
   }
 }
 function hint(){
   if(level===29){
     const w=game.wind;
     const tip=w.wrong?'不同圖案，再試！':w.nextBoard?'全配對！':w.first?'找出另一顆':'點兩顆相同圖案';
     return '配對 '+game.special+'/'+windStages[3].quota+'　'+tip;
   }
   const r=current(),s=windStages[level-26];
   let tip='準備下一趟';
   if(r&&!r.done){
     const x=[r.nodes[r.k],r.k?r.nodes[0]:r.shade,r.nodes[r.k],null,r.x][level-26];
     const dir=near(x,32)?'穩住':x<game.x?'← 左':'右 →';
     tip=['風車 '+(r.k+1)+'/3 ',r.k?'出來接星 ':'躲進綠影 ','托住羽星 ',null,'跟緊風箏 '][level-26]+dir;
   }
   return s.metric+' '+game.special+'/'+s.quota+'　'+tip;
 }
 function line(x,y,a,b,c,w=3){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
 }
 function halo(x,y,p,c=gold){
   oval(x,y,30,30,ink+'bb');
   ctx.beginPath();ctx.arc(x,y,28,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();
   if(p>0){ctx.beginPath();ctx.arc(x,y,34,-Math.PI/2,Math.PI*(2*Math.min(1,p)-.5));ctx.lineWidth=6;ctx.stroke()}
 }
 function kite(x,y,t){
   ctx.save();ctx.translate(x,y);ctx.rotate(.16*Math.sin(t*3));
   let a=0;for(let i=1;i<=9;i++){const b=10*Math.sin(t*5-i*.5);line(a,30+i*6,b,36+i*6,white,2);if(i%3===0)oval(b,36+i*6,7,3,gold);a=b}
   for(const d of [-1,1]){
     ctx.beginPath();ctx.moveTo(0,-32);ctx.lineTo(d*28,-6);ctx.lineTo(0,38);ctx.fillStyle=d<0?'#ff7169':gold;ctx.fill();
   }
   line(-27,-6,27,-6,white,2);star(0,-5,11,t);ctx.restore();
 }
 function intro(t){
   const y=height*.54;
   sprite(otter,195,y,Math.min(143,height*.2));
   if(level===29){
     balloon(81,y-15+5*Math.sin(t*3),1,t,gold);
     balloon(309,y-15-5*Math.sin(t*3),1,t,null);
   }else{kite(83,y-16+6*Math.sin(t*3),t);star(300,y,24,t*.5,true)}
 }
 function backdrop(t){
   ctx.save();
   for(let i=0;i<12;i++){
     const x=(t*65+i*131)%480-50,y=height*(.25+i*.037);
     line(x,y,x+38,y-5,'#fff9d753',2);
   }
   const r=level===30?current():null;
   if(r&&!r.done){
     line(game.x,catchLine,r.x,height*.37,near(r.x,49)?gold:white,3);
     kite(r.x,height*.37,t);
   }
   ctx.restore();
 }
 function foreground(t){
   if(level===29)return drawBalloons();
   const r=current();if(!r||r.done)return;
   const u=game.elapsed-r.at,n=r.nodes,y=height*.862,h=height*.4;
   ctx.save();
   if(level===26){
     for(let i=1;i<3;i++)line(n[i-1],y-86*(i%2),n[i],y-86*((i+1)%2),white,2);
     n.forEach((x,i)=>{
       const b=y-86*((i+1)%2);
       halo(x,b,i===r.k?r.load/.24:0,i===r.k?gold:i<r.k?mint:white);
       ctx.save();ctx.translate(x,b);ctx.rotate(t*(i<r.k?9:1));
       for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);oval(9,6,11,5,j%2?mint:'#ff8383')}
       ctx.restore();star(x,b,8,0,i===1);
     });
   }else if(level===27){
     line(195,y,195,y-115,'#935646',18);
     for(const d of [-1,1,0])oval(195+d*25,y-115+Math.abs(d)*24,39,37,d?'#258273':'#5bd99b');
     if(!r.k){
       oval(r.shade,y,49,14,'#21af87');halo(r.shade,y-10,r.load/.67,mint);
       for(let i=0;i<7;i++){
         const x=195+r.dir*((u*290+i*61)%460-230),b=h+i*29;
         line(x,b,x-r.dir*54,b,white);line(x,b,x-r.dir*12,b-8,white);line(x,b,x-r.dir*12,b+8,white);
       }
     }else halo(n[0],y,0);
     star(n[0],mix(h,catchLine,(u-1.95)/1.27),22,t,r.i%2===0);
   }else if(level===28){
     const p=clamp(r.k?(u-.12-r.k*1.1)/1.1:u/1.22,0,1);
     const x=mix(n[r.k-1]??195,n[r.k],p),b=catchLine-(catchLine-h)*(r.k?3.3*p*(1-p):1-p*p);
     halo(n[r.k],y,p);
     for(const d of [-1,1])oval(x+d*20,b-6+5*Math.sin(13*t),15,7,white);
     star(x,b,20,t,r.k===1);
   }else{
     halo(r.x,y,r.load/2.35);
     if(r.k<3)star(r.x,mix(h+50,catchLine,1-(.72+r.k*1.33-u)/1.33),17,t,r.k===1);
   }
   ctx.restore();
 }
 return {tap,key,setup,tick,hint,intro,backdrop,foreground,kite,spawn(){},catchItem(){}};
})();
