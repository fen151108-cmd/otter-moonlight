'use strict';
const skyStages=[
 {name:'追雲影',how:'跟著雲影游，填滿金線',goal:'追上 6 朵雲，累積 560 分',metric:'追雲',quota:6,score:560,unit:'朵雲',
 rules:'貼著水面上的紫色雲影游。\n跟得越久，金線就越長。\n填滿一次加 55 分，再接落下的星！'},
 {name:'彈簧雲',how:'踩亮雲起跳，空中換到第二朵',goal:'連跳 7 次，累積 590 分',metric:'連跳',quota:7,score:590,unit:'次連跳',
 rules:'游到金色雲上，水獺會自己跳。\n趁還沒落水，滑向下一朵金雲。\n落在第二朵再彈起，加 60 分！'},
 {name:'沉睡雲鈴',how:'壓低雲朵，變金就離開',goal:'敲響 7 次，累積 630 分',metric:'響鈴',quota:7,score:630,unit:'次響鈴',
 rules:'停在鈴鐺下，讓雲慢慢下沉。\n鈴鐺變金，快游開讓它彈回去！\n響一次加 60 分，沉太深就錯過了。'},
 {name:'厚薄雲橋',how:'厚雲先站穩，薄雲等星靠近',goal:'接住 13 顆橋星，累積 610 分',metric:'橋星',quota:13,score:610,unit:'顆橋星',
 rules:'雙層厚雲要先站滿半秒。\n單層薄雲會散，等金圈亮再上去。\n雲還亮著時接星，另加 30 分！'},
 {name:'雲端折返',how:'踩雲後在中央停穩，再去另一側',goal:'折返 7 次，累積 650 分',metric:'折返',quota:7,score:650,unit:'次折返',
 rules:'左右選一朵雲，踩過就會散開。\n在中央等能量條蓄滿，再踩另一朵雲。\n一趟加 65 分，別忘了接星！'}
];
const skyGame=(()=>{
 const gold='#ffdf69',ice='#e4fdff',ink='#392861';
 const current=()=>game.sky.rounds.find(r=>r.at<=game.elapsed&&game.elapsed<r.at+r.span);
 const near=x=>Math.abs(game.x-x)<34;
 function setup(){
   const rounds=[],waves=[],bridge=level===24,span=bridge?1.85:3.7;
   const add=(r,t,x,blue)=>waves.push({when:r.at+t-1.58,x,blue,r});
   for(let i=0;i<(bridge?16:8);i++){
     const n=[0,4,1,3,0,3,4,1][i%8],a=laneX(n),b=390-a;
     const r={at:i*span,span,a,b,x:a,phase:0,load:0,thin:[1,2,5,7].includes(i%8)};
     rounds.push(r);
     if(bridge)add(r,1.65,a,i%3===1);
     else{
       add(r,1.7,level===21?195:level===22?b:level===25?195:a,i%2===0);
       add(r,3.03,b,i%2===1);
     }
   }
   game.sky={rounds,waves,last:0};game.next=waves[0].when;game.air=0;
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
   if(level!==24||d.r.done)return;
   if(d.r.ready)complete(d.r,30);else miss(d.r,'還沒站穩');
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
   if(r.done)return;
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
     if(near(r.a))r.load+=dt;
     else if(r.load>=.68)complete(r,60);
     else r.load=Math.max(0,r.load-dt*2);
     if(r.load>1.65)miss(r,'沉太深了');
   }else if(level===24){
     if(near(r.a))r.load+=dt;
     else if(!r.thin)r.load=0;
     r.ready=r.thin?u>=1.08:r.load>=.5;
     if(r.thin&&r.load>.8)miss(r,'薄雲散了');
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
   if(r&&!r.done)tip=[
     '跟緊紫色雲影',r.phase?'落到另一朵雲':'踩金雲起跳',
     r.load>=.68?'快離開鈴鐺！':'停在鈴鐺下',
     r.thin?(r.ready?'快上薄雲':'先避開薄雲'):(r.ready?'站穩接星':'快站上厚雲'),
     ['任選一朵雲',r.load?'等能量條蓄滿':'回中央停穩','踩剩下的雲'][r.phase]
   ][level-21];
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
   if(level===23)bell(88,y-5+b,true);else star(88,y-15+b,17,.2);
   if(level===24)cloud(302,y+9-b,1);else star(302,y-17-b,17,.2,true);
 }
 function backdrop(time){
   ctx.save();ctx.globalAlpha=.66;
   for(let i=0;i<6;i++)cloud((time*9+i*157)%510-60,height*(.26+.075*i),.65+.12*(i%3),'#e3d8ff');
   ctx.restore();
 }
 function foreground(time){
   const r=current();if(!r||r.done)return;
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
     const h=y-47+r.load*29;
     cloud(r.a,h,1);bell(r.a,h-20,r.load>=.68);meter(r.a,r.load/.68);
   }else if(level===24){
     if(!r.thin)cloud(r.a,y+13,1);
     cloud(r.a,y-4,1,r.ready?gold:ice);
     if(!r.thin)meter(r.a,r.load/.5);
     else if(r.ready){ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.a,catchLine,30,0,Math.PI*2);ctx.stroke()}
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
