function orbit(g,s){
 const {t,day,cloud,dusk,storm}=s;
 const golden=clamp(day*.48+dusk*.68);
 const blue=blend([51,103,236],[16,181,234],day);
 const edge=blend([106,180,255],[255,186,87],golden);
 const lip=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const curve=(d,c,w)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))};
 const fill=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
 const haze=blend([10,14,39],[35,54,112],day);
 g.fillStyle=vert(g,0,220,['#030920',rgb(haze),rgb(blue)]);g.fillRect(0,0,640,240);
 for(let j=0;j<14;j++){
    const x=260+j*30,y=82+33*sin(t*.06+j*.31)-j*6+19*sin(j*87);
    glow(g,x,y,125+rand(j)*67,j%2?[202,63,240]:[49,87,245],.08+.07*rand(j));
 }
 stars(g,{...s,day:0,cloud:0,dusk:0});
 for(let j=0;j<330;j++){
   const x=mod(647*rand(j+42)+t*(.2+.22*rand(j)),647),y=160*rand(219+j);
   g.fillStyle=rgb(j%4?[223,232,255]:[166,210,255],.51+.45*sin(t*1.7+j*3));g.fillRect(x,y,1,1);
 }
 // A ring system in two halves, in front of and behind the planet.
 g.save();g.translate(301+5*sin(t*.2),66+5*sin(t*.27));g.rotate(-.30);
 function rings(front){
   for(let j=0;j<17;j++){
    if(j===5||j===6||j===13)continue;
    g.beginPath();g.ellipse(0,0,48+j*1.98,9+j*.44,0,front?0:Math.PI,front?Math.PI:tau);
    g.strokeStyle=rgb(j%3?[255,192,132]:[248,150,206],.32+rand(j)*.55);g.lineWidth=j%5?.91:1.55;g.stroke();
   }
 }
 rings(false);
 const orb=g.createRadialGradient(-12,-19,0,-10,-15,49);
 ['#fff8dd','#ffd19b','#e89088','#774384','#2a2656'].forEach((v,i)=>orb.addColorStop(i/4,v));
 oval(g,0,0,34,34,orb);
 g.save();g.beginPath();g.arc(0,0,34,0,tau);g.clip();
 for(let j=-10;j<=10;j++){
   g.beginPath();g.ellipse(0,3*j,36,7,0,0,Math.PI);
   g.strokeStyle=j%3?'#ffc38f55':'#87487855';g.lineWidth=rand(j)*3;g.stroke();
 }
 g.restore();rings(true);g.restore();
 // Sun or moon rising above the limb of the Earth.
 const cx=290,cy=1240,r=1090;
 const surface=x=>cy-sqrt(r*r-(x-cx)*(x-cx));
 const x=190+212*s.arc,y=surface(x)-(s.night?19:45)*sin(s.arc*Math.PI);
 glow(g,x,y,144,edge,.57);glow(g,x,y,67,s.night?[180,208,255]:[255,212,109],.95);
 oval(g,x,y,s.night?8:15,s.night?8:15,s.night?'#c3dfff':'#fffad1');
 if(!s.night){glow(g,x,y,44,[255,224,132],.94);g.save();g.translate(x,y);g.scale(1,.02);glow(g,0,0,164,[255,232,182],1);g.restore()}
 const globe=g.createRadialGradient(cx,cy,r-131,cx,cy,r+29);
 for(const [p,c] of [[0,'#03081b'],[.47,rgb(blend([10,20,61],[14,60,107],day))],[.73,rgb(blue)],[.803,'#b4f8ff'],[.818,'#f3ffff'],[.85,rgb(blue,.55)],[1,rgb(blue,0)]])globe.addColorStop(p,c);
 g.fillStyle=globe;g.fillRect(0,92,640,149);
 g.save();g.beginPath();g.arc(cx,cy,r-2,0,tau);g.clip();
 if(!orbit.texture){
   const lines=makeCanvas(920,122),l=lines.getContext('2d');
   for(let j=0;j<2950;j++){
     let a=rand(713+j)*920,b=rand(j+200)*119;
     const amt=noise(a*.013,b*.042,12,22)+.39*noise(a*.028,b*.102,26,688);
     if(amt>.73){
       oval(l,a,b,1+rand(200+j)*9,.3+rand(j),rgb([174,218,250],.14*amt));
     }else if(amt<.48&&j%2){
       glow(l,a,b,3,[255,143,52],.84);l.fillStyle='#ffde8d';l.fillRect(a,b,1.5,.9)
     }
   }
   orbit.texture=lines;
 }
 for(let a=0;a<640;a+=8)g.drawImage(orbit.texture,mod(a+t*3,912),0,8,122,a,surface(a+4),8.2,122);
 g.translate(0,148);g.scale(1,.54);mistMap(g,{...s,cloud:clamp(.24+s.cloud*.75)},1,skyColors(s));g.restore();
 // A solar-powered satellite drifting along its inclined orbit.
 g.save();g.translate(mod(t*12+113,764)-62,174+sin(t*.13)*27);g.rotate(-.35+t*.05);
 for(const dir of [-1,1]){
    g.save();g.scale(dir,1);lip(3,-1,12,2,0,'#de9d63');lip(11,-7,31,14,0,'#bfd4f4');
    for(let i=0;i<5;i++)for(let j=0;j<2;j++)lip(11.5+i*6,-6.5+j*6.8,5.5,6,0,i%3?'#2d4d93':'#455aac');
    g.restore()
 }
 lip(-7,-8,14,16,2,'#d7e4f2');lip(-6,-5,12,9,1,'#b76a31');oval(g,0,-8,9,3,'#828fc1');
 glow(g,3,-7,9,[255,180,76],.64+.35*sin(t*4));g.restore();
 // Umbilical and floating EVA suit. Each limb pivots at a rigid cuff.
 const ax=475+19*sin(t*.47),ay=111+9*cos(t*.81);
 const d='M'+(ax+9)+' '+(ay+19)+'C565 '+(182+28*sin(t))+',592 '+(16+15*cos(t*.8))+',660 '+(61+9*cos(t));
 curve(d,'#151834',6);curve(d,'#b9d1ef',3.3);curve(d,'#f2fcff',1.1);
 g.save();g.translate(ax,ay);g.rotate(.26+.17*sin(t*.55));g.lineJoin='round';g.lineCap='round';
 const white=vert(g,-32,37,['#fffef3','#e9f4f9','#9eb7d7']);
 const navy='#28365c',orange='#ef6d29';
 lip(-29,-28,59,57,9,navy);lip(-28,-26,56,52,7,'#96a5c7');
 function section(len,w){
   lip(-w/2-1,-1,w+2,len+2,6,navy);
   const fabric=g.createLinearGradient(-w/2,0,w/2,0);['#8d9fbd','#f2fafa','#fff7e2','#93a7c3'].forEach((v,i)=>fabric.addColorStop(i/3,v));
   lip(-w/2,0,w,len,5,fabric);
   for(let i=0;i<3;i++){lip(-w*.54,3+i*2.7,w*1.08,1.9,1,'#a4b8cb');lip(-w*.5,3+i*2.7,w,1,1,'#f3fdff')}
   lip(-w*.5,len-6,w,4,0,orange);
 }
 for(let dir of [-1,1]){
   g.save();g.translate(dir*11,19);g.rotate(-dir*.26+.15*cos(t+dir));section(27,20);
   g.translate(0,24);g.rotate(dir*.34+.24*sin(t*.81+dir));section(23,18);
   lip(-10,20,20,13,4,'#748baa');lip(-11,24,22,10,3,navy);
   for(let j=0;j<4;j++)lip(-8,25+2*j,16,1,1,'#697796');g.restore();
   g.save();g.translate(dir*19,-10);g.rotate(-dir*(1.15+.12*cos(t+dir)));section(24,16);
   g.translate(0,22);g.rotate(-dir*(dir===1?1.54+.34*sin(t*2.37):.38+.23*cos(t*1.4)));
   section(19,14);lip(-8,16,16,5,1,navy);lip(-6,20,12,11,5,'#e1ebff');
   for(let j=0;j<4;j++)lip(-6+j*3.1,25,2.7,8+(j%3),2,'#f7f8ec');
   lip(-9,21,5,8,2,'#ebf3ff');g.restore();
 }
 lip(-23,-24,46,54,11,navy);lip(-21,-23,42,49,10,white);lip(-21,17,42,7,1,'#7282a4');
 lip(-15,-8,30,22,4,'#768db0');lip(-14,-7,28,19,3,'#ecf5f2');lip(-11,-4,22,7,1,'#152c44');
 for(let i=0;i<5;i++){lip(-9+i*4,-2,2,3,1,i%2?'#feab4b':'#32ced7');lip(-9+i*4,5,3,4,1,i===1?'#e65a36':'#70869e')}
 glow(g,7,0,8,[101,255,255],.48+.38*sin(t*4));
 oval(g,0,-20,26,8,navy);oval(g,0,-23,25,8,'#d8ecff');
 oval(g,0,-44,32,31,navy);oval(g,0,-45,31,30,white);
 for(const dir of [-1,1]){lip(dir*31-3,-54,7,22,3,'#99b3ce');lip(dir*32-1.6,-53,4,14,2,'#f7fdff')}
 oval(g,-3,-44,27,24,navy);
 const visor=vert(g,-65,-22,['#fffcdc','#fdb253','#b4551e','#431936','#311f31']);
 oval(g,-3,-44,25,22,visor);
 fill('M-25 -46Q-5 -54 19 -44Q13 -60 -8 -63Q-22 -62 -25 -46','#492033');
 fill('M-25 -46Q-5 -56 20 -44Q-6 -51 -25 -44','#fff7aa');
 glow(g,-6+7*sin(t*.7),-49,13,[255,213,51],.82);
 curve('M-24 -49Q-21 -59 -9 -62','#fffbe6',2.4);curve('M9 -59Q15 -56 17 -52','#fff6e3aa',2);
 curve('M-17 -32Q-9 -24 4 -26','#ffb04e',1.3);
 g.restore();
}
