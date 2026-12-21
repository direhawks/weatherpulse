function city(ctx,s) {
  // A waterfront of stepped roofs, copper domes and a gold spiral spire.
  const {t,wind,snow}=s, {sin,cos,PI}=Math, tau=2*PI;
  const key=[s.day,s.dusk,s.storm,s.cloud,s.rain,s.fog,snow].map(v=>Math.round(v*36)).join('.');
  const lit=Math.max(0, s.day*(1-.66*s.storm-.23*s.cloud-.13*s.rain));
  const lamplight=Math.min(1,1.1-lit*1.35+s.dusk*.34);
  let seed=7621;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let c=ctx;
  function box(x,y,w,h,paint) {c.fillStyle=paint;c.fillRect(x,y,w,h)}
  function oval(x,y,rx,ry,paint) {
    c.fillStyle=paint;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  }
  function poly(fill,...xy) {
    c.fillStyle=fill;c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fill();
  }
  function line(color,width,...xy) {
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.stroke();
  }
  function grad(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function mix(a,b,f=lit) {
    const v=a.map((n,i)=>Math.round(n+(b[i]-n)*f));
    return 'rgb('+v.join(',')+')';
  }
  function halo(x,y,r,light='rgba(255,172,78,.6)') {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,light);g.addColorStop(1,'rgba(255,160,63,0)');
    box(x-r,y-r,2*r,2*r,g);
  }
  const shade=mix([8,24,34],[42,62,69]),metal=mix([10,37,44],[44,102,105]);
  const gold=mix([240,179,93],[217,161,66]);
  const sky=mix([32,68,82],[158,189,194]);
  function lamp(x,y,scale) {
    box(x-.56*scale,y,1.12*scale,13*scale,shade);
    poly(shade,x-1.6*scale,y,x+1.6*scale,y,x+.7*scale,y+3*scale,x-.7*scale,y+3*scale);
    if(lamplight>0){
      halo(x,y+scale,(4+7*lamplight)*scale);
      oval(x,y+scale,1.05*scale,1.22*scale,'#ffecb3');
    }
    poly(shade,x-1.7*scale,y-.1,x+1.7*scale,y-.1,x,y-1.55*scale);
  }

  if(!city.sheet || city.sheet.key!==key) {
    const sheet=city.sheet?.canvas || document.createElement('canvas');
    sheet.width=1280;sheet.height=368;
    c=sheet.getContext('2d');c.scale(2,2);
    // Harbour haze and layers of distant roofs
    box(0,78,640,91,grad(0,78,0,169,'rgba(130,192,207,0)',sky));
    if(s.dusk>.02){
      c.globalAlpha=s.dusk*.7;box(0,76,640,93,grad(0,76,0,165,'rgba(255,153,75,0)','#ffc581'));c.globalAlpha=1;
    }
    for(let layer=0;layer<3;layer++){
      const col=mix([19-3*layer,54-9*layer,68-9*layer],[120-29*layer,151-26*layer,156-22*layer]);
      for(let x=-8;x<648;){
        const w=9+22*rnd(), y=132+19*rnd()+layer*4-18*sin(x*.016+layer);
        box(x,y,w+.2,171-y,col);
        poly(col,x,y,x+w*.22,y-5,x+w*.82,y-5,x+w,y);
        box(x+w*.6,y-8,1.5,6,col);
        if(rnd()<.13) {
          const h=12+27*rnd();
          box(x,y-14,6,16,col);poly(col,x-1,y-14,x+3,y-h-15,x+7,y-14);
          box(x+2.7,y-h-21,.5,8,col);
        }
        for(let i=x+1;i<x+w-2;i+=3.8)for(let j=y+2;j<165;j+=4){
          const lightColor=rnd(); if(rnd()<lamplight*.42)box(i,j,1.3,1.9,lightColor<.5?'#f0aa61':'#bddbe4');
        }
        x+=w-.3;
      }
    }
    // A small domed church in the middle distance
    const dome=278;
    c.save();c.translate(dome,0);
    const patina=mix([24,62,66],[94,147,138]),stone=mix([54,72,76],[168,164,145]);
    
    oval(0,114,21,24,grad(-21,114,21,114,metal,patina,metal,shade));
    for(let k=-.85;k<1;k+=.28){
      c.beginPath();c.moveTo(0,90);c.quadraticCurveTo(22*k,95,21*k,114);c.lineWidth=.65;c.strokeStyle='#cae3c855';c.stroke();
    }
    box(-29,129,58,39,grad(-29,0,29,0,stone,shade,stone,shade));
    box(-21,113,42,17,stone);
    poly(metal,-32,131,-3,120,31,131);
    box(-32,131,63,1.25,patina);
    for(let i=-26;i<27;i+=7.8){
      box(i,133,2.4,29,stone);
      box(i-1,133,4,1.5,patina);
      oval(i+4.9,139,1.55,3,lamplight>.2?'#f9bb70':metal);
      box(i+3.4,139,3.1,10,lamplight>.2?'#f9bb70':metal);
    }
    box(-22,113,44,2,shade);
    for(let i=-19;i<21;i+=5.5)box(i,116,2.4,8,rnd()<lamplight*.58?'#f7b76e':shade);
    box(-3,84,6,8,metal);box(-4,88,8,1,patina);
    poly(metal,-3.7,84,0,74,3.7,84);box(-.4,70,.8,10,gold);oval(0,72,1.1,1.1,gold);
    c.restore();
    // Bell tower. The stair winds in narrowing golden arcs towards the finial.
    c.save();c.translate(451,0);
    const brick=mix([61,53,52],[155,104,75]),stoneTrim=mix([108,97,77],[196,180,146]);
    box(-15,96,30,57,grad(-15,0,15,0,stoneTrim,brick,brick,shade));
    for(const x of [-14,-11,6,12])box(x,96,1.45,44,stoneTrim);
    for(let y=98;y<130;y+=13)box(-15,y,30,1,stoneTrim);
    oval(-3,106,5,5,shade);oval(-3,106,4,4,lamplight>.12?'#ffd286':stoneTrim);
    line(shade,.85,-4.7,103,-3,106,-.6,105);
    box(-13,78,26,17,grad(-13,0,13,0,stoneTrim,brick,shade));
    for(let i=-10;i<13;i+=6){
      const paint=lamplight>.35?'#ffd080':shade;
      oval(i,84,1.9,3,paint);box(i-1.9,84,3.8,7,paint);box(i-.3,82,.6,9,shade);
    }
    for(const y of [77,94]){
      box(-16,y,32,2.5,shade);box(-17,y-.65,34,1,stoneTrim);
      for(let x=-14;x<=15;x+=2)box(x,y-3,.6,3,shade);
      box(-14,y-3,28,.55,shade);
    }
    for(const x of [-13,-9,10,14]){
      poly(metal,x-2,77,x,64,x+2,77);oval(x,65,.88,.88,gold);
    }
    c.fillStyle=grad(-11,0,11,0,shade,patina,metal,shade);
    c.beginPath();c.moveTo(-12,77);c.bezierCurveTo(-3,72,-14,64,-6,57);
    c.lineTo(0,18);c.lineTo(6,57);c.bezierCurveTo(14,64,3,72,12,77);c.closePath();c.fill();
    box(-9,57,18,1.6,gold);box(-6,71,12,1.4,gold);
    for(let k=0;k<5;k++) {
      const w=8-k*1.35,y=55-k*7.4;
      poly(metal,-w,y,w,y-7,w*.66,y,-w,y+1);
      line(gold,1.65-k*.18,-w,y,w,y-7);
      line(shade,.55,-w,y-1.6,w,y-8.6);
      for(let x=-w;x<w;x+=2.2)box(x,y-1.6-7*(x+w)/(2*w),.48,1.6,gold);
    }
    box(-.5,10,1,14,gold);oval(0,19,2.35,2.35,gold);oval(-.48,18.3,.91,.85,'#ffdfa1');
    poly(gold,-1,11,1,12,4,10,1.3,13,0,17,-1,14,-3,12);c.restore();
    // Individual brick and limewash facades along the quay.
    const colors=[[172,97,69],[176,154,107],[191,184,158],[113,138,140],[193,130,68],[132,74,59]];
    seed=87;
    for(let x=299,i=0;x<650;i++){
      const w=19+Math.round(rnd()*16), h=30+Math.round(rnd()*20), y=165-h;
      const paint=colors[(i*5+2)%colors.length];
      const wall=mix([32+paint[0]*.1,38+paint[1]*.06,46],paint);
      const roof=mix([14,31,42],i%3?[68,69,69]:[128,68,49]);
      const top=y-8-rnd()*9;
      box(x,y,w,h,wall);
      box(x+w*.81,y,w*.2,h,'#071e3080');
      box(x+w*.26,top-4,2.8,11,shade);box(x+w*.26-.4,top-4.9,3.6,1.2,shade);
      const peak=i%4===0||i%4===3;
      if(peak) {
        poly(roof,x,y,x+w*.43,top,x+w*.65,top,x+w,y);
        poly(wall,x,y,x+w*.43,top,x+w*.83,y);
        box(x+w*.43-1.5,y-7,3,4,lamplight>.35?'#ffcb7a':shade);
        line(snow>.3?'#dce4e2':shade,1.7,x-1,y,x+w*.43,top-1,x+w*.86,y);
      }else{
        poly(roof,x-1,y,x+4,top,x+w-5,top,x+w+1,y);
        for(let z=x+5;z<x+w-3;z+=7){
          box(z,y-6,3,5,stoneTrim);box(z+.6,y-5,1.7,3,shade);
          poly(shade,z-1,y-6,z+1.5,y-8,z+4,y-6);
        }
        if(snow>.25)box(x+4,top,w-9,1.5,'#c7dce2');
      }
      box(x-1,y,w+2,1.4,shade);box(x,y+1.4,w,1,'#e7d6ad66');
      const cols=w>27?5:3,dx=(w-2)/cols;
      for(let j=0;j<cols;j++){
        const wx=x+dx*(j+.5);
        for(let yy=y+5;yy<155;yy+=9) {
          const on=rnd()<(.08+Math.max(0,lamplight)*.58);
          const tone=rnd();
          box(wx-.32,yy-.5,3.55,5.7,'#ebdaba50');
          box(wx,yy,2.9,4.6,on?(tone<.4?'#f89d51':tone<.9?'#ffcf84':'#a7dfee'):shade);
          box(wx,yy+1.7,3,.45,'#0f233587');box(wx+1.2,yy,.44,4.6,'#142234a1');
          if (on) halo(wx+1.5,yy+2,4.5,'#ff964244');
        }
      }
      box(x,155,w,1,shade);
      for(let k=x+2;k<x+w-5;k+=6) {
        box(k,158,4.5,7,rnd()<.8 && lamplight>.12?'#efab65':shade);
        box(k+1,158,.54,7,shade);
      }
      box(x,156,w*.78,1.8,i%2?'#9c4938':metal);
      x+=w;
    }
    box(0,165,640,8,shade);box(0,165,640,.7,'#a4aaa2');
    for(let x=2;x<640;x+=17)box(x,167,2,6,'#0e242e');
    for(let x=315;x<640;x+=45)lamp(x,153,1);
    // The bridge is a closer layer, with water visible through each arch.
    for(let x=-77;x<310;x+=130){
      c.beginPath();c.moveTo(x,157);c.lineTo(x+130,157);c.lineTo(x+130,178);c.lineTo(x+124,178);
      c.bezierCurveTo(x+110,155,x+20,155,x+6,178);c.lineTo(x,178);c.closePath();
      c.fillStyle=shade;c.fill();c.strokeStyle='#081b28';c.lineWidth=1;c.stroke();
      box(x-7,168,14,12,shade);box(x-8,167,16,2,metal);box(x-9,177,18,4,shade);
    }
    box(0,156,314,1.6,metal);
    box(0,153.6,314,.65,shade);
    for(let x=0;x<314;x+=3.8)box(x,153.6,.6,3,shade);
    for(let x=12;x<314;x+=39)lamp(x,143,1.08);
    // Slender masts and moored boats.
    for(const [x,m,w] of [[566,100,21],[591,78,25],[616,112,19]]){
      const b=172;
      line(shade,.65,x-w+4,b-4,x,m+4,x+w-3,b-4);
      line(shade,1.15,x,b,x,m);line(shade,.95,x-7,m+22,x+7,m+22);
      line(shade,1.6,x,b-10,x+w*.7,b-13);
      poly('#9b3d33',x,m,x+10,m+1,x,m+3);
      poly(shade,x-w,b-5,x+w,b-5,x+w-6,b+1,x-w+5,b+1);
      box(x-w,b-5,w*2,.85,'#ddd7bd');
    }
    city.sheet={key,canvas:sheet};
    c=ctx;
  }

  const sheet=city.sheet.canvas;
  box(0,169,640,71,grad(0,169,0,240,mix([27,69,83],[131,167,175]),mix([4,19,29],[25,62,78])));
  c.drawImage(sheet,0,0,640,184);
  for(let i=0;i<8;i++){
    const dir=i%2?1:-1;
    const x=(t*(21+i*1.7)+i*141)%364-27;
    const u=dir>0?x:314-x;
    if(u<0||u>309)continue;
    box(u,153,8,2.8,i%3?shade:'#955a47');box(u+2,151.6,4.6,2,shade);
    box(u+1,154,1,1,dir===1?'#ff633a':'#ffe6b7');
    box(u+7,154,1,1,dir===1?'#ffe6b7':'#ff633a');
    if(lamplight>0)halo(u+4+dir*3,154,5,'#ffcf7e66');
  }
  // Fragment the inverted facades into rippling bands, then add shifting lamp trails.
  c.save();
  c.globalAlpha=.48;
  for(let j=0;j<67;j++){
    const dx=(sin(t*1.8+j*.8)+sin(j*3.1-t*3.65))*(.5+j*.077)*(1+wind);
    const dy=(j*.91+1.9*sin(t*2.7+j*.85));
    c.drawImage(sheet,0,Math.min(343,342-2*dy),1280,2.4,dx,173+j,640,1.1);
  }
  c.restore();
  seed=1543;
  c.save();
  c.globalCompositeOperation='screen';
  for(let i=0;i<15;i++){
    const x=i<8?12+i*39:315+(i-8)*45;
    const height=31+rnd()*40;
    const warm=lamplight>.2;
    for(let k=0;k<36;k++){
      const f=rnd(), y=175+height*f;
      const offset=sin(t*1.91+k*9.7+i)*(.8+7*f)+sin(y*4+t*2)*(1+2*wind);
      const w=1.5+rnd()*(4+12*f);
      c.globalAlpha=(1-f*.92)*(.48+.42*sin(t*3.1+y+i))*(warm?.84:.19);
      box(x+offset-w*.5,y,w,.48+rnd()*.93,warm?'#ff9b40':'#dceaff');
    }
  }
  c.restore();
  for(let i=0;i<380;i++) {
    const y=173+rnd()*67;
    const x=(rnd()*676+t*(.4+wind)*3)%676-22;
    const span=(1+rnd()*13)*(y-138)*.012;
    box(x,y+sin(i*4.68+t*2.6)*.8,span,.45+rnd()*.58,i%3?'#a0d4e51d':'#081e2f70');
  }
  // Harbour shuttle, moving bow wave and receding broken wake.
  const bx=(t*12+352)%838-96, by=196+sin(t*1.72)*.72;
  c.save();c.translate(bx,by);c.rotate(.013*sin(t*1.3));
  for(let k=0;k<60;k++){
    const d=(k*2.71+t*17)%90;
    box(-36-d,d*.11+sin(t*4.2+k)*1.5,2+6*rnd(),.8,'#b1d6de55');
  }
  oval(0,2,36,3,'#051b2d8a');
  for(let i=0;i<13;i++)box(-26+5*sin(i*2.7+t*3),i*1.12,57-i*2.4,.85,'#d58d3c4d');
  poly(shade,-37,-9,38,-9,30,1,-34,1);
  poly('#d59937',-36,-8,37,-8,33,-4,-35,-4);
  poly('#c7d6cf',-30,-9,-26,-18,19,-18,27,-9);
  for(let i=-25;i<17;i+=6)box(i,-16.5,5,5.3,lamplight>.22?'#ffbc5d':metal);
  box(-29,-19,50,1.8,shade);box(-12,-22,14,3,shade);
  line(shade,1,6,-18,6,-28);
  oval(6,-28,.96,.96,'#fff3cd');halo(6,-28,4.8);
  line(shade,.8,-31,-10,-31,-23);
  const flagY=-22+sin(7*t)*.46;
  poly('#ca3e36',-31,-23,-39,flagY,-39,flagY+4,-31,-19);
  line('#ffe5d4',.6,-31,-21,-39,flagY+2);line('#ffe5d4',.7,-34,-22.3,-34,-18.7);
  for(let k=0;k<14;k++)box(23+13*rnd(),-1+sin(k+t*5)*1.4,3.6,.86,'#e5f4edaa');
  c.restore();
}
// The entire scene is drawn in whole pixels, then presented at a 2:1 scale.
