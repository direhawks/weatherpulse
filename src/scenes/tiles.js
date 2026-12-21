function motifs(g,id,i,t){
 if(id===5){
  const rgbp=['#df7592','#eb835b','#7795ac','#795477','#b6818b'][i];
  for(let j=0;j<10;j++){
    const y=mod(t*(11+j*.7)+rand(j+44)*252,252)-20;
    const x=mod(127*rand(j+110)+t*5+12*sin(t+j),120)-10;
    g.save();g.translate(x,y);g.rotate(t*.95+j*8);g.globalAlpha=.4;oval(g,0,0,3.8,1.8,rgbp);g.restore();
  }
  g.fillStyle=rgbp;
  for(let j=0;j<4;j++)for(let n=0;n<6;n++){
   g.beginPath();g.arc(n*24-(j%2)*12,212+j*7,12,Math.PI,tau);g.closePath();g.fillStyle=j%2?'#fff4e8':rgbp;g.fill();
  }
 }else if(id===6){
   for(let j=0;j<12;j++){
     g.beginPath();g.arc(3+rand(j+i)*92+4*cos(t+j),215-mod(221*rand(j+10)+t*(6+rand(j)*8),232),1+j%4,0,tau);
     g.strokeStyle='#adf9ff55';g.lineWidth=.9;g.stroke();
   }
   for(let j=0;j<3;j++){
     const x=mod(t*11+57*j+62*i,148)-25,y=204+sin(2*t+j+i)*5;
     const c=j%2?'#ffa46c':'#50c0ca';
     oval(g,x,y,6,3,c);poly(g,[x-4,y,x-10,y-3,x-10,y+3],c);oval(g,x+3,y-.3,.64,.64,'#052738')
   }
 }else if(id===7){
   poly(g,[0,220,0,207,30,202,70,207,100,203,100,220],'#180f18');
   g.save();g.translate(24+rand(i+8)*53,205);g.strokeStyle='#20101b';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(-2,-10);g.lineTo(7,-15);g.stroke();
   for(let j=0;j<7;j++)oval(g,(j-3)*5,-15+sin(j*3.8)*1.8+sin(t+j),7,3,'#20101b');g.restore();
   for(let j=0;j<4;j++)glow(g,mod(j*30+t*7,108)-4,196+4*sin(j+t),2,[255,213,101],.74+.23*sin(t+j))
 }else if(id===8){
   g.fillStyle='#061c20';g.fillRect(0,205,100,19);g.fillStyle='#d5b771';g.fillRect(0,204,100,1);
   for(let j=0;j<5;j++){
     const x=mod(144-17*t+j*18,164)-30;
     g.fillStyle=j===0?'#28191d':'#612729';g.fillRect(x,206,17,10);g.fillStyle='#ffcb6e';
     for(let q=0;q<3;q++)g.fillRect(x+q*5+1,208,3,4);
   }
 }else if(id===9){
   g.save();g.translate(50,76);g.rotate(-.44+.13*sin(t));g.beginPath();g.ellipse(0,0,43,33,0,0,tau);g.strokeStyle='#aba9ff77';g.lineWidth=.7;g.stroke();
   const x=cos(t*.74)*43,y=sin(t*.74)*33;oval(g,x,y,2,2,'#b3ecff');glow(g,x,y,7,[121,170,255],.94);g.restore();
   g.save();g.translate(49,273);glow(g,0,0,96,[65,121,254],.64);oval(g,0,0,76,76,'#78c7ff');oval(g,0,2,76,76,'#262646');g.restore();
   for(let j=0;j<10;j++)oval(g,mod(j*41-t*3,102),207+rand(j+20)*16,1.3,1,'#ffb470')
 }
}
const palette=[
 [[55,111,160],[184,125,43],[45,101,153],[88,70,153],[83,138,178]],
 [[248,207,144],[255,187,115],[139,204,217],[216,177,200],[191,219,218]],
 [[37,100,129],[167,100,61],[32,99,128],[93,60,120],[49,111,124]],
 [[78,88,164],[189,88,79],[47,102,157],[97,58,150],[75,120,164]],
 [[29,120,136],[190,140,75],[50,102,169],[112,67,180],[74,158,174]],
 [[251,215,205],[255,202,165],[197,216,235],[223,191,218],[246,217,225]],
 [[16,148,174],[28,158,152],[12,104,151],[85,89,158],[54,158,176]],
 [[176,97,54],[222,131,42],[80,91,117],[127,65,112],[136,114,115]],
 [[41,94,80],[148,112,45],[57,106,108],[109,71,98],[71,105,109]],
 [[65,95,142],[160,99,124],[47,73,137],[98,60,159],[62,102,146]]
];
function miniCloud(g,x,y,w,s){
 const {id,storm,night}=s;
 const light=(id===1||id===5)?'#fff9e7':storm>.5?'#ccd9ff':night?'#dce8f9':'#f9fcff';
 const dark=id===1?'#f8eadd':storm>.5?'#5c6393':night?'#7794c7':'#9cbedd';
 const grad=vert(g,y-w*.61,y,[light,light,dark]);
 if(id===1||id===5){g.shadowColor='#443e565c';g.shadowBlur=3;g.shadowOffsetY=3}
 const n=w/64;
 g.save();g.translate(x,y);g.scale(n,n);
 g.beginPath();g.moveTo(-20,0);g.bezierCurveTo(-36,0,-36,-23,-22,-24);g.bezierCurveTo(-18,-45,10,-44,12,-26);
 g.bezierCurveTo(35,-29,40,-2,20,0);g.closePath();g.fillStyle=grad;g.fill();g.restore();
 g.shadowBlur=0;g.shadowOffsetY=0;
 if(id!==1&&id!==3){
   g.save();g.globalAlpha=.43;
   oval(g,x-w*.085,y-w*.39,w*.24,w*.19,vert(g,y-w*.58,y-w*.31,[light,'#f0f9ff00']));
   oval(g,x+w*.17,y-w*.21,w*.23,w*.17,vert(g,y-w*.38,y-w*.02,[light,'#b4dafe00']));
   g.restore();
 }
}
function miniSun(g,x,y,r,s){
 const {night,t,id}=s;
 const light=night?[235,242,255]:[255,209,71];
 glow(g,x,y,r*2.35,light,.53+.14*cos(t*1.74));
 if(!night){
   g.save();g.translate(x,y);g.rotate(t*.3);
   for(let j=0;j<12;j++){
     g.rotate(tau/12);const h=(.27+.11*sin(t*2+j*4))*r;
     g.fillStyle=id===1?'#fff8d8':'#ffe283';
     g.fillRect(-1.6,r*1.23,3.2,h);
   }
   g.restore();
 }
 const color=night?['#fffef3','#dbe7ff']:id===1?['#fffa8a','#ff7a12']:['#fff8ab','#ffb229'];
 oval(g,x,y,r,r,vert(g,y-r,y+r,color));
 if(night){
   oval(g,x-r*.3,y-r*.33,r*.24,r*.23,'#8e98b058');
   oval(g,x+r*.23,y+r*.28,r*.18,r*.16,'#7c93c251');
   oval(g,x-r*.35,y+r*.45,r*.10,r*.1,'#66749b46');
 }
}
function miniature(g,id,slot,s,phase,aspect){
 const w=s.conditions[slot];
 const i=w==='partlycloudy'?0:w==='sunny'||w==='clear-night'?1:
    /lightning|exceptional/.test(w)?3:/snow|hail/.test(w)?4:2;
 const y=[76,83,111,76,77,80,74,108,78,76][id];
 const base=palette[id][i],lit={...conditions(w),t:phase,id,night:w==='clear-night'};
 const {t,night}=lit;
 const colors=[[15,35,54],[255,245,222],[10,25,38],[30,25,64],[5,18,37],[255,245,237],[1,38,61],[51,21,30],[12,37,35],[17,15,42]];
 const back=colors[id],isPaper=id===1||id===5;
 const top=isPaper?base:blend(back,base,.38+.39*s.day);
 const mid=blend(back,base,isPaper?.8:.43+.13*sin(.96*t));
 g.fillStyle=vert(g,0,215,[rgb(top),rgb(mid),rgb(back),rgb(back)]);g.fillRect(0,0,100,220);
 if(!isPaper){
   for(let j=0;j<26;j++){
     let x=mod(120*rand(j+i)+t*3,100),b=44+rand(j+26)*59;
     g.fillStyle=rgb([240,247,255],(.48+.4*sin(2*t+j))*(night?.82:.31));g.fillRect(x,b,1.3,1.3);
   }
 }
 if(id>=5)motifs(g,id,i,t);
 // Fit circles into the available icon area without stretching short or narrow strips.
 const scale=Math.min(s.iconScale,1.30,1.13/aspect);
 const sizer=()=>{g.translate(50,y);g.scale(scale,scale*aspect);g.translate(-50,-y)};
 if(id===4){
    g.save();g.translate(0,99);g.scale(1,.79);
    for(let x=0;x<100;x+=3){
      const h=35+6*sin(x*.081+t*.8)+11*cos(t*1.22+x*.025);
      const gl=vert(g,70-h,69,[rgb(base,0),rgb(base,.88)]);
      g.fillStyle=gl;g.fillRect(x,70-h,3,1.12*h);
    }
    g.restore();
 }
 g.save();sizer();
 if(id===4){
    g.beginPath();g.arc(50,y,37,t*.68,t*.68+1.79);g.lineWidth=1.5;g.strokeStyle=rgb(blend(base,[212,242,247],.42),.94);g.stroke();
    g.beginPath();g.arc(50,y,37,0,tau);g.lineWidth=1;g.strokeStyle='#e7fcff44';g.stroke();
 }
 if(i===1||i===0)miniSun(g,i===0?59:50,y+(i===0?-8:0)+sin(t*1.22)*2,i===0?14:19,lit);
 if(lit.rain||lit.snow||w==='hail'||lit.thunder){
   const ice=i===4;
   if(!ice&&i===3){
     const pow=clamp(1-mod(t,4.7)*1.95);
     glow(g,51,y,63,[255,224,132],pow);
   }
   const count=w==='lightning'?0:w==='pouring'?25:ice?19:14;
   for(let k=0;k<count;k++){
     let end=mod(t*(ice?18:86)*(1+.36*rand(k))+rand(k+93)*41,41),x=22+rand(131+k)*56;
     g.globalAlpha=clamp(1-end/41)*.88;
     if(ice&&!(w==='snowy-rainy'&&k%2)){
       x+=4*cos(t*1.68+k);
       if(k%3===0&&w!=='hail'){
        g.save();g.translate(x,y+end);g.rotate(t*1.2+k);g.fillStyle=isPaper?'#306481':'#edfcff';
        for(let l=0;l<3;l++){g.rotate(Math.PI/3);g.fillRect(-3.7,-.65,7.4,1.3)}g.restore();
       }else oval(g,x,y+end,1.35,1.35,'#f8ffff');
     }else{
       g.beginPath();g.moveTo(x-end*.26,y-3+end);g.lineTo(x-end*.26-2.8,y+7+end);
       g.lineWidth=2+1.1*rand(k+297);g.lineCap='round';g.strokeStyle=isPaper?'#28739c':'#82deff';g.stroke();
     }
   }
   g.globalAlpha=1;
 }
 if(i!==1&&w!=='windy'){
   if(i>=2){
     g.save();g.globalAlpha=.6;miniCloud(g,44+cos(t*1.06)*7,y-3,44,lit);g.restore();
   }
   miniCloud(g,(i===0?44:50)+sin(t*1.16)*4,y+(i===0?19:8)+sin(t*.72)*2,i===0?47:56,lit);
 }
 if(w==='fog'||w==='windy'||w==='windy-variant'){
   g.save();g.strokeStyle=isPaper?'#407e94':'#bde6fe';g.lineCap='round';g.lineWidth=3.1;
   for(let j=0;j<3;j++){
     let x=50+7*sin(j*4+t*(w==='fog'?1:3.1)),v=y+(w==='windy'?-10:14)+j*7.5;
     g.beginPath();g.moveTo(x-25+j*3,v);g.lineTo(x+14,v);
     if(w!=='fog'&&j!==1)g.bezierCurveTo(x+26,v,x+21,v+(j-1)*11,x+17,v+(j-1)*6);
     g.stroke();
   }
   g.restore();
 }
 if(i===3){
   const power=clamp(1-mod(t,4.7)*1.9);
   g.save();g.translate(50+3*sin(t),y);g.scale(1+.16*power,1+.12*power);
   glow(g,0,10,26,[255,193,51],.45+power*.47);
   poly(g,[-1,-5,9,-5,2,6,9,6,-6,26,-2,11,-10,11],vert(g,0,24,['#fffbb0','#ffc326']));g.restore();
 }
 g.restore();
 if(id===0||id===1||id===3){
   for(let k=0;k<2;k++){
     const points=[0,221];
     for(let j=-1;j<52;j++){
       const x=2*j;
       const h=id===1?
          209+8*k+sin(x*.054+t*.35+k+i)*7:
          210+5*k+2.6*sin(x*.125+t*1.9+k)+2.4*sin(x*.032-t*2);
       points.push(x,h);
     }
     points.push(103,221);
     if(!k&&id===0&&i!==3){
       const x=mod(36+t*5+i*88,252)-15;
       g.save();g.translate(x,210+sin(t*1.8+i)*1.5);g.rotate(sin(t*1.6+i)*.15);
       poly(g,[-9,-1,9,-1,5,3,-6,3],night?'#9cbeee':'#b6d5e0');
       poly(g,[0,-13,0,-3,-7,-3,1,-3,1,-11,6,-3,0,-3],night?'#d7e9f4b0':'#fff3d4d8');
       g.restore();
     }
     if(!k&&id===1){
       const x=30+rand(i+8)*40, h=181+rand(i+23)*9;
       poly(g,[x-52,213,x,h,x+43,213,x+43,220,x-52,220],rgb(blend(base,[53,72,92],.17)));
       poly(g,[x-14,h+8.6,x,h,x+12,h+8,x+4,h+6.2,x+1,h+9,x-4,h+6],'#fff9e6');
       poly(g,[x,h,x+43,213,x+2,213,x+5,h+12], '#4229441f');
     }
     if(!k&&id===3){
       for(let j=0;j<9;j++){
         const x=j*13+2;
         for(let a=0;a<4;a++){
           const yy=202+sin(j*3+i)*4+3*a;
           g.fillStyle=rgb(base,.88);g.fillRect(x-1-a*1.3,yy,a*2.6+3,4);
           if(i===4&&a<2){g.fillStyle='#cee7ff';g.fillRect(x-1-a,yy,2+2*a,2)}
         }
       }
     }
     poly(g,points,id===1?rgb(blend(base,[53,72,92],.31+k*.35),.96):rgb(base,k?.61:.3));
   }
 }
 if(id===2){
    for(let n=0;n<21;n++){
     let h=9+rand(n+230*i+39)*14;
     g.fillStyle=rgb(base,.51);g.fillRect(n*5,220-h,4,h);
     g.fillStyle=rgb([255,205,136],.46+.33*sin(t*1.1+n));
     for(let q=0;q<3;q++)if(rand(q*36+n)>.33)g.fillRect(n*5+1,222-h+q*4,1.5,2);
    }
    g.fillStyle='#081220';g.fillRect(0,214,100,6);
    for(let n=0;n<3;n++) {
      const x=mod(t*(11+3*n)+n*44,119)-8;
      glow(g,x,215,5,[255,190,108],.7);g.fillStyle='#ffe0b6';g.fillRect(x,214,2,1.5);
    }
 }
 if(id===4){
   for(let j=0;j<2;j++){
     const pts=[0,221];for(let x=0;x<=100;x+=2)pts.push(x,202+6*j+5*sin(x*.15+i+j)+7*cos(x*.07-i*2)+rand(x)*3);
     pts.push(100,221);poly(g,pts,rgb(base,j?.67:.29));
   }
   for(let j=0;j<24;j++){
     g.fillStyle=rgb([184,255,253],.22+.2*sin(t*2+j));g.fillRect(rand(j+22)*98,213+rand(j+23)*7,4.2,1);
   }
 }
}
let pixelTile;
function miniFrame(context,id,i,s){
 const g=context,t=s.t+2.61*i;
 const aspect=s.tileAspect;
 g.save();g.setTransform(g.canvas.width/100,0,0,g.canvas.height/220,0,0);
 if(id===3){
   pixelTile??=makeCanvas(44,96);
   const p=pixelTile.getContext('2d');p.save();p.setTransform(44/100,0,0,96/220,0,0);
   miniature(p,id,i,s,floor(t*12)/12,aspect);p.restore();
   g.imageSmoothingEnabled=false;g.drawImage(pixelTile,0,0,100,220);
 } else miniature(g,id,i,s,t,aspect);
 g.restore();
}
