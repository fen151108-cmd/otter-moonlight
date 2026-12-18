'use strict';
// Coordinates shared by the river, the floating waypoints and their HTML hit areas.
const riverX=[130,214,275,220,126,106,186,274,247,151];
const riverY=i=>.864-i*.072;
const reachCount=()=>Math.ceil(goals.length/10);
const placeNames=['星湖','珊瑚灣','雲風谷','極光原','星河岸'];
const placeKept=['星燈','珍珠','風箏','冰晶','樂章'];
let reachPage=0;
function reachCleared(page){
  const first=page*10+1,last=Math.min(goals.length,first+9);
  for(let n=first;n<=last;n++)if(!passes.has(n))return false;
  return last>=first;
}
function fullClear(){return passes.size===goals.length}
function makeRiverMenu(){
  reachPage=clamp((parseInt(params.get('reach'),10)||Math.ceil((testing?1:unlockedLevel())/10))-1,0,reachCount()-1);
  byId('prevReach').onclick=()=>changeReach(-1);
  byId('nextReach').onclick=()=>changeReach(1);
  const map=byId('mapStops');
  titles.forEach((name,i)=>{
    const b=document.createElement('button');
    const size=Math.min(10,titles.length-Math.floor(i/10)*10);
    const pos=Math.round(i%10*9/Math.max(1,size-1));
    b.style.left=riverX[pos]/width*100+'%';b.style.top=riverY(pos)*100+'%';
    b.id='stop'+(i+1);
    b.className=riverX[pos]>195?'west':'east';
    const pin=document.createElement('b'),label=document.createElement('span');
    pin.textContent=i+1;label.textContent=name;b.append(pin,label);
    b.onclick=()=>show(entrances[i]);map.append(b);
  });
  byId('toRiver').onclick=()=>show('river');
  byId('sail').onclick=()=>show(entrances[nextStop()-1]);
}
function changeReach(step){
  reachPage=clamp(reachPage+step,0,reachCount()-1);
  refreshRiver();
}
function nextStop(){
  const available=goals.map((_,i)=>i+1).filter(n=>canPlay(n)&&Math.floor((n-1)/10)===reachPage);
  return available.find(n=>!passes.has(n)) || available[0] || unlockedLevel();
}
function refreshRiver(){
  const target=nextStop(),first=10*reachPage+1,last=Math.min(goals.length,first+9);
  byId('prevReach').disabled=reachPage===0;
  byId('nextReach').disabled=reachPage===reachCount()-1;
  byId('reachRange').textContent=placeNames[reachPage]+'　'+first+'–'+last;
  lake.dataset.reach=String(reachPage);
  lake.dataset.kept=reachCleared(reachPage)?'yes':'no';
  for(let i=1;i<=goals.length;i++){
    const b=byId('stop'+i);
    b.hidden=i<first||i>last;
    b.disabled=!canPlay(i);
    b.classList.toggle('cleared',passes.has(i));
    b.setAttribute('aria-current',String(i===target));
    b.setAttribute('aria-label',stageNames[i-1]+' '+titles[i-1]+(b.disabled?'，未解鎖':passes.has(i)?'，已過關':''));
  }
  const prize=reachPage===4&&fullClear()?'冠軍杯':placeKept[reachPage];
  byId('trailStatus').textContent=(testing?'試玩・自由選關':'已過關 '+passes.size+' / '+goals.length)+(reachCleared(reachPage)?'・留下'+prize:'');
  byId('sail').textContent=(target<first||target>last?'返回':passes.has(target)?'重玩':'開始')+stageNames[target-1]+' ›';
}
let riverCache;
function drawRiverMap(time){
  if(!riverCache||riverCache.page!==reachPage||riverCache.width!==canvas.width||riverCache.height!==canvas.height){
    riverCache=document.createElement('canvas');
    riverCache.page=reachPage;riverCache.width=canvas.width;riverCache.height=canvas.height;
    const c=riverCache.getContext('2d');
    c.scale(canvas.width/width,canvas.width/width);
    paintShore(c);
  }
  ctx.drawImage(riverCache,0,0,width,height);
  if(reachPage===4){
    if(fullClear())cupGame.trophy(332,height*.2+3*Math.sin(time*2),.8);
    star(340,height*.46,18,time*.5,true);
    for(const [x,y] of [[53,.72],[322,.81]])
      musicGame.note(x,height*y+5*Math.sin(time*2+x),x<195?'#ffe178':'#70ffdb',1.6);
  }
  if(reachCleared(reachPage)&&!(reachPage===4&&fullClear())){
    const x=[70,320,64,326,70][reachPage],y=height*[.34,.3,.28,.3,.34][reachPage];
    ctx.save();ctx.translate(x,y+4*Math.sin(time*2));
    ctx.strokeStyle='#ffe9a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#fff6c8';ctx.font='900 16px Round,sans-serif';ctx.textAlign='center';ctx.fillText('★',0,6);ctx.restore();
  }
  if(reachPage===3){
    iceGame.aurora(time);
    arenaGame.flags(time,height*.135);
    for(const [x,f] of [[46,.32],[338,.46],[65,.71],[301,.82]])iceGame.gem(x,height*f+4*Math.sin(time*2+x),24);
  }
  if(reachPage===2){
    for(const [x,f] of [[47,.31],[342,.52],[58,.73]]){
      const y=height*f+Math.sin(time*2+x)*5;
      if(f<.6){windGame.kite(x,y,time);continue}
      skyGame.cloud(x,y,1);
      star(x,y-29,13,time*.3);
    }
  }
  if(reachPage===1){
    for(const [x,f] of [[46,.32],[344,.45]]){
      const y=height*f+Math.sin(time*3+x)*3;
      oval(x,y,30,8,'#acfff4');oval(x,y,26,6,'#ffd68b');
      oval(x,y-8,10,12,'#ff7864');oval(x,y-8,10,4,'#fffce4');
      sparkle(x,y-23,6,'#fff3a6');
    }
  }
  for(let i=0;i<40;i++){
    const x=(i*71+29)%390,y=(i*.371)%1*height;
    sparkle(x,y+Math.cos(i+time)*5,2.8+Math.sin(time*2+i)*2.2,i%3?'#ffeba1':'#cefff7');
  }
  for(let i=0;i<9;i++){
    const u=(time*.23+i*.29)%1;
    const x=riverX[i]+(riverX[i+1]-riverX[i])*u;
    const y=height*(riverY(i)-u*.072);
    sparkle(x,y,3.6,'#fffbd5');
  }
}
function paintShore(c){
  const h=height;
  let seed=317;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grad=(a,b,colors)=>{
    const g=c.createLinearGradient(0,h*a,0,h*b);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  };
  function pool(x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  const sky=reachPage===4?['#14082c','#3c2c78','#e7b16a','#ffe0ae']:reachPage===3?['#07182e','#1d4c86','#b7e7f6','#f3fbff']:reachPage===2?['#2a1848','#7154a4','#f0d0ff','#fff3d2']:reachPage===1?['#26184a','#834471','#f89479','#ffd490']:['#081641','#224985','#6ecbd5','#278786'];
  c.fillStyle=grad(0,.27,sky);c.fillRect(0,0,390,h);
  for(let i=0;i<86;i++)pool(random()*390,random()*h*.19,random()*1.3,1,'#fffbd499');
  c.save();c.shadowColor='#fff79e';c.shadowBlur=24;pool(363,h*.127,13,13,'#ffe999');c.restore();
  pool(369,h*.121,12,12,'#264d85');
  for(let k=0;k<3;k++){
    c.fillStyle=['#486da7','#255689','#123d65'][k];
    c.beginPath();c.moveTo(0,h);
    for(let i=-1;i<12;i++){
      const y=h*(.176+k*.021+random()*.025);
      c.lineTo(i*38,y);c.lineTo(i*38+21,y-random()*h*.061);
    }
    c.lineTo(390,h);c.fill();
  }
  c.fillStyle=grad(.18,1,reachPage===4?['#3a2c86','#241456','#141038','#0c0a24']:reachPage===3?['#e9f8ff','#8ec4ea','#2d679e','#102848']:reachPage===2?['#bd92cd','#7556ab','#464990','#232a68']:reachPage===1?['#035d7d','#109998','#086180','#043555']:['#13526a','#24685b','#115361','#093b52']);
  c.beginPath();c.moveTo(0,h*.17);
  c.quadraticCurveTo(170,h*.265,390,h*.174);c.lineTo(390,h);c.lineTo(0,h);c.fill();
  for(let i=0;i<245;i++){
    const x=random()*390,y=(.22+random()*.78)*h;
    pool(x,y,7+random()*49,4+random()*12,['#4a9c662e','#113e5840','#539f8138'][i%3]);
  }
  function pine(x,y,s){
    if(reachPage===4){
      pool(x,y,5*s,2*s,'#2a186044');
      c.strokeStyle='#ffe7a4';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-16*s);c.stroke();
      pool(x,y-16*s,5*s,3.5*s,x%2?'#ffe178':'#c7b0ff');return;
    }
    if(reachPage===3){
      pool(x,y,9*s,3*s,'#d7f4ff66');
      c.fillStyle='#f7fdff';c.beginPath();c.moveTo(x,y-20*s);c.lineTo(x+7*s,y);c.lineTo(x-7*s,y);c.fill();return;
    }
    if(reachPage===2){
      pool(x,y,25*s,7*s,'#dab6ff45');pool(x-6*s,y-4*s,11*s,8*s,'#ffe6ff44');return;
    }
    if(reachPage===1){
      if(random()<.42){
        pool(x,y,6*s,3*s,'#66debb6e');
        pool(x+8,y-4,2*s,2*s,'#b1e9eb90');return;
      }
      c.save();c.translate(x,y);c.scale(s*.87,s*.87);
      c.globalAlpha=.68+random()*.3;
      pool(0,0,12,3,'#09365470');
      c.strokeStyle=x%2<1?'#ffa388':'#ff707b';c.lineCap='round';c.lineWidth=4;
      c.beginPath();c.moveTo(0,0);c.lineTo(-2,-19);c.lineTo(4,-28);
      c.moveTo(-1,-7);c.quadraticCurveTo(-12,-9,-10,-19);
      c.moveTo(-2,-13);c.quadraticCurveTo(11,-11,10,-21);c.stroke();
      for(const [a,b] of [[4,-28],[-10,-19],[10,-21]])pool(a,b,2.5,2.5,'#ffdf9b');
      c.restore();return;
    }
    pool(x+4,y,10*s,3*s,'#072f4655');
    c.fillStyle='#553e40';c.fillRect(x-1.5*s,y-12*s,3*s,12*s);
    for(let n=0;n<3;n++){
      const r=(12-n*2)*s,top=y-(25+7*n)*s;
      c.fillStyle=['#09384c','#0a5260','#1c7170'][n];
      c.beginPath();c.moveTo(x,top);c.lineTo(x-r,top+20*s);c.quadraticCurveTo(x,top+25*s,x+r,top+20*s);c.fill();
      c.fillStyle='#70c78077';c.beginPath();c.moveTo(x,top);c.lineTo(x-r,top+20*s);c.lineTo(x-2*s,top+17*s);c.fill();
    }
  }
  for(let y=h*.23;y<h+30;y+=19){
    for(let n=0;n<6;n++){
      const x=random()*390;pine(x,y+random()*13,.45+random()*.86);
    }
  }
  const pts=[[46,h*1.13],[79,h*.94],...riverX.map((x,i)=>[x,riverY(i)*h]),[146,h*.195],[224,h*.183]];
  const river=new Path2D();river.moveTo(...pts[0]);
  for(let i=1;i<pts.length-1;i++){
    const [x,y]=pts[i],[nx,ny]=pts[i+1];
    river.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);
  }
  river.lineTo(...pts.at(-1));c.lineCap='round';
  c.save();c.clip(new Path2D('M0 '+h*.177+' Q150 '+h*.21+' 390 '+h*.177+' L390 '+h+' H0Z'));
  for(const [w,col] of [[100,'#0c3349a0'],[94,'#62a770'],[84,'#aad790'],[77,'#e0cd82'],[71,'#b0fff4'],[66,'#3ec9c9'],[55,grad(.16,1,['#39bcd5','#1186c6','#175ba2'])],[39,'#1c62a44d']]){
    c.strokeStyle=col;c.lineWidth=w;c.stroke(river);
  }
  c.setLineDash([9,26]);c.strokeStyle='#adfdffe0';c.lineWidth=1.8;
  c.translate(16,1);c.stroke(river);c.translate(-33,1);c.stroke(river);c.restore();
  for(let i=0;i<9;i++){
    const a=riverX[i],b=riverX[i+1],y=riverY(i)*h;
    for(let k=1;k<6;k++){
      const u=k/6;pool(a+(b-a)*u,y-h*.072*u,1.9,1.9,'#fff0a7');
    }
  }
  // Rocky headwaters taper the river into the foothills.
  for(let i=0;i<12;i++){
    const x=101+i*13,y=h*.185+Math.cos(i*.87)*3;
    pool(x,y,14,6,'#194961');pool(x-2,y-2,10,4,'#427581');
    if(i%3===0)pine(x,y,.54);
  }
  for(let j=0;j<2&&reachPage===0;j++){
    const x=j?331:52,y=h*(j?.643:.39);
    c.save();c.translate(x,y);
    pool(0,6,28,8,'#123b4b');c.fillStyle='#a65e3e';c.fillRect(-15,-12,30,20);
    c.fillStyle='#ffb966';c.beginPath();c.moveTo(-22,-11);c.lineTo(0,-29);c.lineTo(22,-11);c.fill();
    c.fillStyle='#552f28';c.fillRect(-4,-5,8,13);
    c.shadowBlur=10;c.shadowColor='#ffb630';c.fillStyle='#ffe384';c.fillRect(-12,-7,5,7);c.fillRect(7,-7,5,7);c.restore();
  }
  for(let i=0;i<36;i++)pine(i%2?random()*27:390-random()*24,h*(.24+.8*random()),.72+random()*.79);
  c.fillStyle=grad(.88,1,['#04223b00','#04233fd9']);c.fillRect(0,h*.88,390,h*.12);
}
