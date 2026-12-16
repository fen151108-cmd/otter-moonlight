'use strict';
const skyStages=[
 {name:'追雲影',how:'跟著雲影游，填滿金線',goal:'追上 6 朵雲，累積 560 分',metric:'追雲',quota:6,score:560,unit:'朵雲',
 rules:'貼著水面上的紫色雲影游。\n跟得越久，金線就越長。\n填滿一次加 55 分，再接落下的星！'},
 {name:'彈簧雲',how:'踩亮雲起跳，空中換到第二朵',goal:'連跳 7 次，累積 590 分',metric:'連跳',quota:7,score:590,unit:'次連跳',
 rules:'游到金色雲上，水獺會自己跳。\n趁還沒落水，滑向下一朵金雲。\n落在第二朵再彈起，加 60 分！'},
 {name:'雲鈴樂隊',how:'游到發亮的鈴鐺，奏完一小段',goal:'奏完 6 段，累積 600 分',metric:'旋律',quota:6,score:600,unit:'段旋律',
 rules:'看音符下的方向，游到金圈敲鈴。\n每音 20 分，奏完整段再加 55 分。\n奏完還能自由敲鈴，順手接星！'},
 {name:'彩虹飛行',how:'踩金雲起飛，空中滑向亮圈',goal:'穿過 11 個星環，累積 560 分',metric:'星環',quota:11,score:560,unit:'個星環',
 rules:'游上金雲起飛，先穿 1，再穿 2。\n第二個環有時在身後，空中也能轉彎！\n每環另加 40 分，雙環全中再加 25 分。'},
 {name:'雲端折返',how:'踩雲後在中央停穩，再去另一側',goal:'折返 7 次，累積 650 分',metric:'折返',quota:7,score:650,unit:'次折返',
 rules:'左右選一朵雲，踩過就會散開。\n在中央等能量條蓄滿，再踩另一朵雲。\n一趟加 65 分，別忘了接星！'}
];
const skyGame=(()=>{
 const gold='#ffdf69',ice='#e4fdff',ink='#392861';
 const current=()=>game.sky.rounds.find(r=>r.at<=game.elapsed&&game.elapsed<r.at+r.span);
 const near=x=>Math.abs(game.x-x)<34;
 const keysX=[64,195,326],pitches=[523,659,784],sides=['左','中','右'];
 const flightLength=2.12;
 const arc=p=>4*p*(1-p)*Math.min(245,height*.335);
 const flightY=p=>height*.91-playerSize*.5-arc(p);
 function setup(){
   const rounds=[],waves=[],span=3.7;
   const add=(r,t,x,blue)=>waves.push({when:r.at+t-1.58,x,blue,r});
   const flip=(level===23||level===24)&&Math.random()<.5;
   const phrases=[[0,1],[2,0],[0,2,1],[2,1,2],[1,0,2],[0,1,0],[2,0,1,2],[1,2,1,0]];
   // Each flight is a different path. One clean turn is enough to collect both rings.
   const paths=[[0,2,4],[4,2,0],[1,3,1],[3,0,2],[0,3,4],[4,1,3],[1,4,2],[3,1,4]];
   for(let i=0;i<8;i++){
     const a=laneX([0,4,1,3,0,3,4,1][i]),b=390-a;
     const r={at:i*span,span,a,b,x:a,phase:0,load:0};
     rounds.push(r);
     if(level===23){
       r.song=phrases[i].map(n=>flip?2-n:n);
       r.keys=r.song.map(n=>keysX[n]);
       add(r,3.23,keysX[(r.song.at(-1)+1+i%2)%3],i%3===1);
     }else if(level===24){
       const [pad,one,two]=paths[i].map(n=>laneX(flip?4-n:n));
       r.a=pad;r.gates=[one,two].map((x,k)=>({x,p:k ? .76 : .34,blue:(i+k)%3===1,hold:0}));
     }else{
       add(r,1.7,level===22?b:195,i%2===0);
       add(r,3.03,b,i%2===1);
     }
   }
   game.sky={rounds,waves,last:0};game.next=waves[0]?.when??Infinity;game.air=0;
 }
 function spawn(){
   const {x,blue,r}=game.sky.waves[game.count++];
   game.drops.push({r,progress:0,travel:1.58,resolved:false,variants:[{x,end:x,drift:0,kind:blue?'blue':'gold'}]});
   game.next=game.sky.waves[game.count]?.when??Infinity;
 }
 function complete(r,points){
   r.done=true;game.special++;
   award(game.x,points,skyStages[level-21].metric,gold,78);notes([659,988,1318],.16);
 }
 function miss(r,label){
   r.done=true;game.effects.push({x:game.x,label,age:0,rise:62,tint:'#ffbada'});
 }
 function catchItem(v,d){
   if(!d.gate)return;
   game.special++;
   const pair=d.gate===d.r.gates[1]&&d.r.gates[0].hit;
   award(v.x,pair?65:40,pair?'雙環':'星環',gold,game.air+56);
 }
 function playBells(r,dt){
   const key=r.song[r.phase];
   r.load=Math.abs(game.x-keysX[key])<43?r.load+dt:0;
   if(r.load<.14)return;
   r.load=0;r.lastKey=key;r.struck=game.elapsed;r.phase++;
   game.bounce=.22;
   award(game.x,20,['Do','Mi','Sol'][key],ice,10);
   notes([pitches[key]],.36);
   if(r.phase===r.song.length)complete(r,55);
 }
 function fly(r,u,dt){
   if(r.launch==null){
     if(u>1.46){miss(r,'錯過金雲');return}
     r.load=Math.abs(game.x-r.a)<43?r.load+dt:0;
     if(r.load<.14)return;
     r.launch=u;notes([392,523,784],.14);
   }
   const p=clamp((u-r.launch)/flightLength,0,1);
   game.air=arc(p);
   const g=r.gates[r.phase];
   if(g){
     const inside=Math.abs(game.x-g.x)<46&&Math.abs(arc(p)-arc(g.p))<55;
     const open=r.phase===0?p>=.17&&p<=.48:p>=.56&&p<=.89;
     g.hold=inside&&open?g.hold+dt:0;
     const hit=g.hold>=.085;
     if(hit||p>(r.phase===0 ? .48 : .89)){
       const item={kind:g.blue?'blue':'gold',x:g.x,end:g.x};
       g.hit=hit;g.missed=!hit;r.phase++;
       resolve({gate:g,r,variants:[item]},hit?item:null);
     }
   }
   if(p>=1)r.done=true;
 }
 function tick(){
   const t=game.elapsed,r=current(),dt=t-game.sky.last;
   game.sky.last=t;game.air=0;
   if(!r)return;
   const u=t-r.at;
   if(level===22&&r.phase){
     const p=clamp((u-r.launch)/1.16,0,1);
     game.air=4*p*(1-p)*Math.min(95,height*.13);
   }
   if(r.done){
     // After the phrase, the bells stay playable without farming points.
     if(level===23){
       const k=keysX.findIndex(x=>Math.abs(game.x-x)<39);
       if(k>=0&&k!==r.lastKey&&t-r.struck>.16){
         r.lastKey=k;r.struck=t;notes([pitches[k]],.28);
       }
     }
     return;
   }
   if(level===21){
     r.x=r.a+(r.b-r.a)*clamp((u-.35)/2.6,0,1);
     if(near(r.x))r.load+=dt;
     if(r.load>=1.85)complete(r,55);
   }else if(level===22){
     if(!r.phase&&near(r.a)&&u>.22&&u<2.4){r.phase=1;r.launch=u;notes([523,784],.1)}
     if(r.phase&&u-r.launch>=1.16){
       if(near(r.b)){r.launch=u;complete(r,60)}else miss(r,'沒踏到雲');
     }
   }else if(level===23){
     playBells(r,dt);
   }else if(level===24){
     fly(r,u,dt);
   }else{
     if(!r.phase&&(near(r.a)||near(r.b))){
       r.left=near(r.a)?r.b:r.a;r.phase=1;notes([659],.11);
     }else if(r.phase===1){
       r.load=near(195)?r.load+dt:0;
       if(r.load>=.32){r.phase=2;notes([880],.11)}
     }else if(r.phase===2&&near(r.left))complete(r,65);
   }
 }
 function hint(){
   const s=skyStages[level-21],r=current();
   let tip='接星星拚連擊';
   if(r&&!r.done){
     if(level===23)tip='敲'+['左邊','中間','右邊'][r.song[r.phase]]+'的鈴　'+(r.phase+1)+'/'+r.song.length;
     else if(level===24){
       const g=r.gates[r.phase],x=r.launch==null?r.a:g?.x;
       const dir=Math.abs(x-game.x)<42?'停住':x<game.x?'← 左':'右 →';
       tip=r.launch==null?'踩金雲 '+dir:g?'穿 '+(r.phase+1)+' 號環 '+dir:'準備降落';
     }else if(level===21)tip='跟緊紫色雲影';
     else if(level===22)tip=r.phase?'落到另一朵雲':'踩金雲起跳';
     else tip=['任選一朵雲',r.load?'等能量條蓄滿':'回中央停穩','踩剩下的雲'][r.phase];
   }else if(level===23&&r)tip='自由敲鈴，順手接星';
   else if(level===24)tip='找下一朵金雲';
   return s.metric+' '+(game.special>=s.quota?'✓':game.special+'/'+s.quota)+'　'+tip;
 }
 function cloud(x,y,s,color=ice){
   ctx.save();ctx.translate(x,y);ctx.scale(s,s);
   oval(0,5,36,11,'#7863bb');oval(0,0,35,10,color);
   oval(-17,-6,12,10,color);oval(0,-10,16,15,color);oval(17,-5,14,10,color);
   oval(-4,-19,7,3,'#ffffffaa');ctx.restore();
 }
 function bell(x,y,on){
   ctx.fillStyle=on?gold:'#ffa285';ctx.beginPath();ctx.moveTo(x-14,y);
   ctx.bezierCurveTo(x-8,y-33,x+8,y-33,x+14,y);ctx.fill();
   oval(x,y,16,4,ink);oval(x,y+2,5,5,gold);oval(x,y-24,4,4,gold);
 }
 function intro(time){
   const y=height*.54,b=Math.sin(time*3)*5;
   sprite(otter,195,y+b,Math.min(143,height*.2));
   cloud(88,y+29+b,1,gold);cloud(302,y+26-b,1);
   if(level===23){bell(88,y-5+b,true);bell(302,y-5-b,false);drawNote(195,y-80+b,16,time)}
   else if(level===24){gate(88,y-25+b,1,true,false,time);gate(302,y-27-b,2,false,true,time)}
   else{star(88,y-15+b,17,.2);star(302,y-17-b,17,.2,true)}
 }
 function ring(x,y,r,color,line=3){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=line;ctx.strokeStyle=color;ctx.stroke();
 }
 function gate(x,y,n,on,blue,t){
   ctx.save();ctx.globalAlpha=on?1:.67;
   oval(x,y,33,33,'#242457bc');
   ring(x,y,32,on?gold:ice,on?5:2);
   if(on)ring(x,y,38+2*Math.sin(t*7),'#fffccc99',2);
   star(x,y,19,.17*Math.sin(t*4),blue);
   oval(x,y-32,12,12,on?gold:ice);
   ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='bold 17px sans-serif';ctx.fillText(n,x,y-26);
   ctx.restore();
 }
 function scoreSheet(r,time){
   const y=height*.31;
   ctx.save();ctx.translate(195,y);
   ctx.fillStyle='#231955de';ctx.beginPath();ctx.roundRect(-146,-53,292,106,24);ctx.fill();
   for(let i=-2;i<=2;i++){
     ctx.fillStyle='#c8bbff66';ctx.fillRect(-128,i*10,256,1.5);
   }
   r.song.forEach((k,i)=>{
     const x=(i-(r.song.length-1)/2)*64,dy=(1-k)*10-5,on=i===r.phase;
     if(on)ring(x,dy,22+2*Math.sin(time*6),gold);
     drawNote(x,dy,16,time);
     ctx.fillStyle=on?gold:ice;ctx.textAlign='center';ctx.font='bold 16px sans-serif';
     ctx.fillText(i<r.phase?'✓':sides[k],x,45);
   });
   ctx.restore();
 }
 function route(r,time){
   const y=height*.91-playerSize*.5;
   ctx.save();
   const [one,two]=r.gates;
   for(let j=0;j<5;j++){
     ctx.beginPath();ctx.moveTo(r.a,y);
     ctx.quadraticCurveTo((r.a+one.x)/2,flightY(.34)+28+j*6,one.x,flightY(.34));
     ctx.quadraticCurveTo((one.x+two.x)/2,flightY(.5)-26+j*6,two.x,flightY(.76));
     ctx.lineWidth=5;ctx.strokeStyle=['#ff8eb6','#ffd270','#e7ff8f','#75ffec','#b6a2ff'][j]+'bb';ctx.stroke();
   }
   for(const [i,g] of r.gates.entries()){
     if(!g.hit&&!g.missed)gate(g.x,flightY(g.p),i+1,r.phase===i,g.blue,time);
     else if(g.hit)sparkle(g.x,flightY(g.p),10+Math.sin(time*8)*3,gold);
   }
   ctx.restore();
 }
 function backdrop(time){
   ctx.save();ctx.globalAlpha=.66;
   for(let i=0;i<6;i++)cloud((time*9+i*157)%510-60,height*(.26+.075*i),.65+.12*(i%3),'#e3d8ff');
   ctx.restore();
   const r=current();
   if(level===24&&r&&!r.done)route(r,time);
   if(level===24&&r&&(r.done||r.phase===2)){
     const next=game.sky.rounds[game.sky.rounds.indexOf(r)+1];
     if(next){
       ctx.save();ctx.globalAlpha=.68;
       cloud(next.a,height*.882,.92,gold);
       ctx.fillStyle=ice;ctx.font='bold 17px sans-serif';ctx.textAlign='center';
       ctx.fillText('下一跳',next.a,height*.882-34);ctx.restore();
     }
   }
 }
 function foreground(time){
   const r=current();if(!r||(r.done&&level!==23))return;
   const y=height*.882,u=game.elapsed-r.at;
   ctx.save();
   function meter(x,value){
     ctx.fillStyle=ink;ctx.fillRect(x-32,y+12,64,8);
     ctx.fillStyle=gold;ctx.fillRect(x-30,y+14,60*Math.min(value,1),4);
   }
   if(level===21){
     oval(r.x,y,39,13,ice);oval(r.x,y,36,10,ink);meter(r.x,r.load/1.85);
     cloud(r.x,catchLine-65, .72);
   }else if(level===22){
     if(!r.phase)cloud(r.a,y,1,gold);
     cloud(r.b,y,1,r.phase?gold:ice);
     sparkle(r.phase?r.b:r.a,y-31,9+2*Math.sin(time*7),gold);
   }else if(level===23){
     scoreSheet(r,time);
     keysX.forEach((x,k)=>{
       const on=k===r.song[r.phase],age=game.elapsed-r.struck;
       const hit=k===r.lastKey&&age<.5;
       const h=y-7-(hit?Math.sin(age*2*Math.PI)*16:0);
       cloud(x,y+4,.96,on?gold:ice);
       if(on)ring(x,h-12,27+Math.sin(time*8)*2,gold,4);
       ctx.save();ctx.translate(x,h);ctx.rotate(hit ? .5*Math.sin(age*23):0);bell(0,0,on);ctx.restore();
       if(hit)drawNote(x+(k===2?-48:48),h-39-75*age,13,time);
     });
   }else if(level===24){
     if(r.launch==null){cloud(r.a,y,1.1,gold);sparkle(r.a,y-33,10,gold)}
     else oval(game.x,y+5,30,6,'#43316199');
   }else{
     for(const x of [r.a,r.b])if(!r.phase||x===r.left)cloud(x,y,1,r.phase===1?ice:gold);
     if(r.phase===1)meter(195,r.load/.32);
     ctx.fillStyle=ice;ctx.fillRect(193,y-54,4,57);ctx.fillStyle=r.phase===1?gold:'#b590ed';
     ctx.beginPath();ctx.moveTo(197,y-54);ctx.lineTo(227,y-44);ctx.lineTo(197,y-33);ctx.fill();
   }
   ctx.restore();
 }
 return {setup,spawn,tick,hint,intro,backdrop,foreground,catchItem,cloud};
})();
