function paper(g,s){
 const {t,day,storm,dusk,wind,snow}=s;
 const sun=day*(1-storm*.68);
 const color=(n,d)=>rgb(blend(n,d,sun*.96+.04));
 const ridges=[
  [0,153,80,107,117,131,199,92,270,131,344,74,380,102,447,66,526,135,587,76,640,102,640,241,0,241],
  [0,174,86,129,160,164,258,116,317,147,384,108,430,132,516,61,553,99,574,85,640,141,640,241,0,241],
  [0,175,65,136,127,162,210,132,300,171,395,137,467,160,526,112,577,132,640,110,640,241,0,241]
 ];
 const ink=color([24,29,77],[48,86,105]),snowCap=color([144,188,213],[255,245,219]);
 const mountains=[color([72,76,136],[238,143,94]),color([51,58,119],[205,90,70]),color([40,53,92],[68,129,131])];
 const shadow=()=>{g.shadowColor='#20203861';g.shadowBlur=6;g.shadowOffsetX=1;g.shadowOffsetY=3};
 const clear=()=>{g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0};
 for(let j=0;j<3;j++){
   const pts=ridges[j];
   shadow();poly(g,pts,mountains[j]);clear();
   for(let k=2;k<pts.length-6;k+=4){
     const x=pts[k],y=pts[k+1],xx=pts[k+2],yy=pts[k+3],a=pts[k-2],b=pts[k-1];
     poly(g,[x,y,xx,yy,xx+45,218,x-13,209,x+7,y+44],j===2?'#1429422b':'#561c4433');
     if(y<115+snow*26){
       const w=Math.min(28+snow*8,(x-a)*.64,(xx-x)*.67);
       poly(g,[x-w,y+(b-y)*w/(x-a),x,y,x+w,y+(yy-y)*w/(xx-x),x+w*.37,y+9,x+5,y+15,x-5,y+9],snowCap);
     }
   }
 }
 const hill=(x,j)=>[169,202,227][j]+[11,14,9][j]*sin(x*.012+j*4)+7*cos(x*.021+.32*j);
 for(let j=0;j<3;j++){
   if(j===1){
     const x0=-5,y0=154,x1=645,y1=51;
     const cable=v=>y0+(y1-y0)*v+57*v*(1-v);
     g.strokeStyle=ink;g.lineWidth=1.6;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(320,(y1+y0)/2+28.5,x1,y1);g.stroke();
     for(const at of [.317,.867]){
       const x=x0+(x1-x0)*at,y=cable(at);
       poly(g,[x-9,213,x-2,y,x+2,y,x+8,213],ink);
       g.fillStyle=ink;g.fillRect(x-9,y-2,18,4);
     }
     for(let q=0;q<3;q++){
       const f=mod(t*.025+q/3+.165,1);
       const x=x0+(x1-x0)*f,y=cable(f);
       g.save();g.translate(x,y);g.rotate(sin(t*1.6+f*10)*(.026+wind*.047));
       g.fillStyle=ink;g.fillRect(-2,0,4,16);g.fillRect(-13,10,26,4);
       shadow();g.beginPath();g.roundRect(-17,13,34,25,6);g.fillStyle=color([222,93,67],[255,174,38]);g.fill();clear();
       g.fillStyle=sun>.5?'#234b60':'#ffe6a1';g.fillRect(-14,16,12,11);g.fillRect(1,16,13,11);
       g.fillStyle='#ffefc2';g.fillRect(-16,30,32,1.8);
       if(sun<.5)glow(g,0,21,24,[254,180,51],.3);
       g.restore();
     }
   }
   const fg=[color([40,53,91],[39,106,108]),color([28,39,72],[18,69,76]),color([17,26,48],[18,47,62])][j];
   const ground=[];
   for(let i=0;i<120;i++){
     let x=i*5.45,y=hill(x,j),h=(6+rand(i+j*30)*12)*(1+j*.58);
     let dx=wind*1.7*sin(x*.02-t*2);
     ground.push(x,y);
     if(j===0||i%2===0){
       poly(g,[x-h*.28,y+3,x+dx,y-h,x+h*.3,y+3],fg);
       if(snow>.3)poly(g,[x-h*.15,y-h*.42,x+dx,y-h,x+h*.16,y-h*.44,x,y-h*.61],snowCap);
     }
   }
   ground.push(645,245,-5,245);poly(g,ground,fg);
 }
 if(!paper.noise){
   const grain=makeCanvas(640,240),ctx=grain.getContext('2d');
   for(let k=0;k<20000;k++){ctx.fillStyle=k%2?'#ffebc422':'#45251b22';ctx.fillRect(floor(640*rand(k*2+8)),floor(240*rand(k*2+9)),1,1)}
   paper.noise=grain;
 }
 g.drawImage(paper.noise,0,0);
}
function ribbon(g,s){
 const power=(1-s.day)*(1-s.dusk*.71)*(1-s.cloud*.89);
 if(power<.01)return;
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<3;j++){
   let c=j===1?[125,82,255]:j===2?[16,214,220]:[49,255,177];
   const b=g.createLinearGradient(0,0,0,130);
   b.addColorStop(0,rgb(c,0));b.addColorStop(.45,rgb(c,.15));b.addColorStop(.89,rgb(c,.67));b.addColorStop(1,rgb(c,0));
   g.fillStyle=b;
   for(let x=-42;x<652;x+=2){
     const q=x*.018+j*7+s.t*.43;
     let y=89+sin(q*.71)*19+19*sin(.009*x-s.t*.51+j*1.1)+sin(q*2.1)*3+j*11;
     const intensity=.74+.17*sin(q*2.18)+.05*cos(x*1.567)+.15*sin(q*16);
     const stretch=.5+.3*(1+sin(q*.64+j))+.05*sin(q*6.2);
     g.save();g.globalAlpha=clamp(intensity*power*(j===0?.97:.59));
     g.transform(1,0,-.17,stretch,x+22,y-130*stretch);
     g.fillRect(0,0,2.25,130);g.restore();
   }
 }
 g.restore();
}
function fjord(g,s){
 const {t,sunX,day,cloud,dusk,snow,wind}=s;
 const k=day*(1-cloud*.62),ice=rgb(blend([139,214,221],[255,255,250],k));
 const glowtone=blend([53,232,189],[255,172,78],day*.58+dusk);
 fjord.ridges??=Array.from({length:3},(_,j)=>{
  const path=[];
  for(let i=0;i<=320;i++){
    const x=i*2;
    let y=153+j*9-(.6+.34*sin(x*.012+1.6))*(abs(sin(x*.013+4*j)*46)+8*sin(i*.14)+4*sin(i*.31)+2*rand(i));
    if(j===0)y-=14;
    if(j===2)y+=17*sin(.009*x-1.6);
    path.push(x,y);
  }
  return path;
 });
 for(let j=0;j<3;j++){
  const path=fjord.ridges[j];
  const mcolor=blend([32-j*12,68-j*24,89-j*23],[104-j*32,151-j*35,172-j*25],k);
  g.save();g.beginPath();for(let i=0;i<path.length;i+=2)g.lineTo(path[i],path[i+1]);
  g.lineTo(640,178);g.lineTo(0,178);g.closePath();g.clip();g.fillStyle=rgb(mcolor);g.fillRect(0,0,640,178);
  if(j<2){
    for(let i=2;i<path.length-2;i+=2){
      const x=path[i],y=path[i+1],r=rand(i);
      if(y>118+snow*23-j*5)continue;
      let h=5+abs(sin(i*.094))*10+r*4+snow*12;
      g.globalAlpha=clamp(.17+.49*r-j*.16);
      poly(g,[x-2,y-2,x+3,y,x+h*.6-3,y+h],ice);
    }
  }
  g.restore();
 }
 const w=blend([14,71,85],[63,132,161],k);
 g.fillStyle=vert(g,169,240,[rgb(w),rgb(blend([3,18,36],[22,76,101],k))]);g.fillRect(0,169,640,74);
 for(let i=0;i<1090;i++){
   const x=mod(650*rand(i+8)+cos(t*1.8+i*12)*3,650)-5;
   const depth=rand(i+2200),y=169+depth*71;
   const strength=clamp(cos(x*.014+t*.42-y*.058)+.18);
   const p=(1-day)*strength*(1-cloud)*.69;
   const q=clamp(1-abs(x-sunX)/(12+depth*59))*(1-cloud)*.94*s.visible;
   g.fillStyle=rgb(q?blend(glowtone,[255,246,211],q):glowtone,(.08+p+q)*(.55+.4*sin(i*.74+t*2.21)));
   g.fillRect(x,y,1+depth*14+wind*3,.45+depth*.75);
 }
 for(let q=0;q<2;q++){
   const x=q?454:53;
   const m=1-q*.42;
   g.save();g.translate(x,177+q*19);g.scale(m,m);
   poly(g,[-42,2,0,-5,39,-4,102,0,102,4,-42,6],'#081826');
   for(let j=0;j<6;j++){
     let a=j*14-22,b=-4-5*rand(j);
     g.fillStyle='#102236';g.fillRect(a,b,13,-8);poly(g,[a-1,b-7,a+6,b-15,a+14,b-7],ice);
     g.fillStyle='#ffe59f';g.fillRect(a+2,b-6,3,4);g.fillRect(a+8,b-6,2,4);
     glow(g,a+7,b-4,9,[255,170,83],.31+.1*cos(t+j));
     for(let i=0;i<12;i++){
       g.fillStyle=rgb([254,182,89],rand(i+j)*.58*(1-day));g.fillRect(a+3+sin(t*3+i*14)*4,i*2.8+6,3+3*cos(i+t),1);
     }
   }
   g.restore();
 }
 const bx=mod(193-t*5,760)-57,by=199+2*cos(t*1.3);
 g.save();g.translate(bx,by);g.rotate(.01+.045*sin(t*1.65));
 poly(g,[-20,0,20,0,13,6,-13,6],'#03111e');poly(g,[-10,-2,-6,-10,7,-10,12,-2],'#081728');
 g.fillStyle='#071424';g.fillRect(-2,-24,2,22);
 g.fillStyle='#ffd492';g.fillRect(-5,-9,10,4);glow(g,0,-8,9,[255,174,59],.54);g.restore();
 for(let i=0;i<32;i++){
   g.fillStyle=rgb([198,239,244],(1-i/32)*.46);
   g.fillRect(bx+i*2+13,by+3+sin(i*3+t*4)*1.5,2+rand(i)*5,.8);
 }
}
