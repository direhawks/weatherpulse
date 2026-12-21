function rail(ctx,s) {
  const {t,snow,wind}=s;
  const light=s.day*(1-.28*s.cloud-.52*s.storm);
  const sunset=s.dusk*(1-.6*s.cloud-.4*s.storm);
  const frost=blend([91,123,152],[244,244,227],light);
  const dye=(n,d,e,c=0)=>rgb(blend(blend(blend(n,d,light),e,sunset),frost,snow*c));
  let g=ctx;
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function path(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
  function line(a,b,x,y,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()}
  function disc(x,y,r,c){oval(g,x,y,r,r,c)}
  const dark=dye([9,14,24],[29,43,47],[41,37,43]);
  const stone=dye([44,53,72],[183,154,116],[188,129,94]);
  const bevel=dye([68,83,106],[218,192,153],[251,184,121],.83);
  const side=dye([21,31,45],[93,85,72],[91,66,65]);
  const amber=dye([247,175,67],[240,186,87],[255,180,66]);
  // Distance along a curved track, projected with progressively larger spans.
  const X=u=>.45*u+.00019*u*u, Y=x=>144+.00016*(x-254)**2;
  const scale=u=>1.35*(.45+.00038*u), pitch=x=>.00032*(x-254);
  const bend=rail.bend||(rail.bend=new Path2D('M328 165C484 181 139 183 322 203C470 222 375 230 341 244H183C305 228 421 222 275 208C97 188 461 178 322 165Z'));
  const range=[light,sunset,snow].map(v=>round(v*29)).join('/');
  if(rail.key!==range){
    rail.key=range;
    const landscape=rail.view||(rail.view=makeCanvas(1280,480));
    g=landscape.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,640,240);
    const moss=dye([23,48,61],[91,135,90],[116,113,67],.8);
    const woods=dye([16,35,46],[41,81,69],[57,66,48],.3);
    const fir=dye([9,25,36],[23,58,56],[38,44,40],.13);
    const heather=dye([72,65,112],[173,104,144],[203,110,113],.68);
    const mist=dye([49,64,92],[145,179,187],[217,151,134],.64);
    const layers=[mist,dye([34,55,80],[88,128,141],[140,108,116],.7),dye([23,45,63],[49,95,98],[77,80,74],.42),moss];
    const pine=(x,y,h,c)=>{
      g.save();g.translate(x,y);g.scale(h*.22,h);
      poly(g,[0,-1,.59,-.58,.33,-.65,.78,-.32,.5,-.4,1,0,0,-.08,-1,0,-.5,-.4,-.78,-.32,-.33,-.65,-.59,-.58],c);
      if(snow>.03){g.globalAlpha=snow*.8;poly(g,[0,-1,.44,-.64,0,-.74,-.45,-.64],rgb(frost))}
      g.restore();
    };
    for(let i=0;i<4;i++){
      const knots=[
        [77,58,76,93,76,80,61,87,91,93,79,86,59,48,72,48,67],
        [91,103,87,102,121,96,106,127,132,126,122,107,95,84,86,61,78],
        [86,91,118,121,117,127,137,156,163,148,132,128,112,101,108,96,84],
        [92,116,124,145,145,149,164,168,166,158,158,149,142,134,119,128,111]][i];
      const points=[];
      for(let x=0;x<=640;x+=2){
        const j=Math.min(15,floor(x/40)), r=x/40-j;
        const y=knots[j]*(1-r)+knots[j+1]*r+sin(x*.081+2*i)*3+sin(x*.24+i)*1.6+rand(x+i*205)*2;
        points.push(x,y);
      }
      poly(g,points.concat([640,240,0,240]),layers[i]);
      const shade=dye([26,46,74],[50,89,105],[78,60,78]);
      for(let k=0;k<points.length-2;k+=2){
        const x=points[k],y=points[k+1],h=8+rand(k)*18;
        if(i<2){
          g.globalAlpha=.08+.2*rand(k);
          if(points[k+3]>y)poly(g,[x,y+1,x+2,points[k+3],x+19,y+h,x+10,y+h*.8],shade);
          if(y<68+snow*46){
            g.globalAlpha=.2+rand(k)*.47;
            poly(g,[x,y+.4,x+2,points[k+3],x-5,y+h*.57],rgb(frost));
          }
          g.globalAlpha=1;
        }else if(rand(k+34)>.38){
          pine(x,y+3,(4+rand(k+118)*9)*(.7+abs(x-320)/700),i===2?layers[2]:woods);
        }
      }
    }
    const river=dye([48,82,117],[107,190,197],[247,170,114]);
    const pool=dye([17,41,68],[33,109,119],[62,84,97]);
    g.fillStyle=vert(g,165,240,[river,pool]);g.fill(bend);
    g.strokeStyle=rgb(frost,.34);g.lineWidth=.85;g.stroke(bend);
    for(let j=0;j<820;j++){
      const x=rand(j+50)*640,y=161+rand(j+923)*81;
      if(abs(x-304)<105)continue;
      g.globalAlpha=rand(j+186)*.48;
      oval(g,x,y,3+rand(j)*14,1+rand(j)*2.5,j%5===1?heather:j%2?woods:moss);
    }
    g.globalAlpha=1;
    for(let j=0;j<175;j++){
      const x=rand(j+59)*640;
      if(abs(x-306)<93)continue;
      pine(x,179+rand(j+235)*72,(abs(x-321)*.13)*(.53+rand(j)),j%4?woods:fir);
    }
    // Sandstone arches, shaded reveals and individual voussoirs.
    for(let k=-1;k<11;k++){
      const a=X(k*100),b=X((k+1)*100), x=(a+b)*.5,w=b-a;
      const skew=pitch(x);
      g.save();g.translate(x,Y(x));g.transform(w/100,w/100*skew,0,w/100,0,0);
      path('M-51 3H51V240H38V65C38 40 22 22 0 22C-22 22 -38 40 -38 65V240H-51Z',vert(g,0,112,[side,stone,side]));
      path('M-38 214V65C-38 20 9 10 29 35C1 15 -28 40 -28 67V214Z',side);
      path('M-38 68V65C-38 20 9 10 29 35C1 15 -28 40 -28 67Z',dark);
      for(let j=0;j<17;j++){
        const a=j*Math.PI/17,b=a+Math.PI/17-.009;
        poly(g,[cos(a)*38,65-sin(a)*43,cos(a)*45,65-sin(a)*51,cos(b)*45,65-sin(b)*51,cos(b)*38,65-sin(b)*43],j%4===0?bevel:stone);
      }
      box(-5,12,10,12,bevel);
      box(38,63,12,3,bevel);box(-52,63,16,3,bevel);box(-37,63,9,3,side);
      for(let r=0;r<23;r++){
        for(const z of [-50,38]){
          g.globalAlpha=.1+.3*rand(z+k*131+r);
          box(z+rand(77+r)*4,65+r*7,8,6,r%3?side:bevel);
          g.globalAlpha=1;
        }
      }
      box(38,66,2,174,bevel);
      box(-51,0,102,4,dark);box(-51,4,102,6,stone);box(-51,10,102,3,side);box(-51,8,102,2,bevel);
      for(let j=-49;j<51;j+=8)box(j,1,1.2,5,side);
      g.restore();
    }
    for(let i=0;i<60;i++){
      const x=rand(i)*640;
      if(abs(x-325)>230)pine(x,247,22+rand(50+i)*42,fir);
    }
    g=ctx;
  }
  ctx.drawImage(rail.view,0,0,640,240);
  g.save();g.clip(bend);
  for(let i=0;i<690;i++){
    const q=mod(t*.084+rand(i+9),1);
    const x=202+rand(i+44)*208+sin(q*14)*13;
    const y=167+73*q;
    const k=floor((sqrt(.2025+.00076*x)-.45)/.038);
    const a=X(k*100),b=X((k+1)*100), w=b-a, r=(x-a)/w-.5;
    if(r<-.27||r>.30||y<Y(x)+w*(.34+2.6*r*r))continue;
    box(x,y,1+rand(50+i)*5,.65,rgb([213,247,254],.21+.18*sin(i+t*2)));
  }
  g.restore();
  // The locomotive rolls continuously along the track; driving rods follow the wheel pins.
  const u=mod(t*59+828,1800)-28;
  const black=dye([7,13,22],[22,31,34],[26,20,27]);
  const metal=dye([45,65,79],[103,126,128],[139,112,96]);
  const red=dye([112,29,39],[191,46,44],[188,55,37]);
  const wine=dye([65,23,37],[128,37,42],[123,39,34]);
  const lamps=1-light*.76;
  const inside=dye([255,205,101],[241,211,149],[255,200,101]);
  function local(p){
    const x=X(p), y=Y(x), m=scale(p);
    g.save();g.translate(x,y);g.scale(m,m);g.transform(1,pitch(x),0,1,0,0);
  }
  function wheel(x,r,big){
    disc(x,-r,r,black);disc(x,-r,r-.7,metal);disc(x,-r,r-1.6,black);
    if(big){
      g.save();g.translate(x,-r);g.rotate(u/(1.35*r));g.fillStyle=red;
      for(let j=0;j<6;j++){g.rotate(Math.PI/6);g.fillRect(-r+1.6,-.64,2*r-3.2,1.28)}
      g.restore();
    }
    disc(x,-r,1.8,big?amber:metal);
  }
  for(let j=0;j<5;j++){
    const p=u-215-j*117;
    if(p<-70||p>1075)continue;
    local(p);
    box(-60,-9,121,3,black);
    for(const z of [-48,-35,35,48])wheel(z,4.6,false);
    box(-56,-36,112,28,wine);
    box(-55,-32,110,17,amber);box(-55,-10,110,1,amber);
    box(-54,-31,108,15,wine);
    for(let k=0;k<10;k++){
      const a=-52+k*10.6;
      box(a,-29,8.35,11.3,inside);
      box(a,-27,8.35,.8,wine);
      if(rand(k+j)>.5){disc(a+5,-20.3,1.6,side);box(a+3,-19,4,2,side)}
      glow(g,a+4,-23,10,[255,165,31],lamps*(.43+.06*sin(t+k)));
    }
    path('M-58 -33Q-57 -39 -50 -39H50Q57 -39 58 -33Z',vert(g,-39,-33,[metal,black]));
    box(-58,-34,116,1,rgb(frost,snow));
    g.restore();
  }
  if(u<1250){
    local(u-126);
    for(const z of [-21,0,21])wheel(z,6,false);
    box(-34,-11,68,4,black);
    for(let j=-28;j<=25;j+=5)disc(j,-30,3+rand(j)*5,black);
    box(-31,-31,63,21,wine);box(-29,-29,59,17,amber);box(-28,-28,57,15,wine);
    oval(g,0,-20.5,6,4.8,amber);disc(0,-20.5,3,red);
    g.restore();
  }
  if(u<1150){
    local(u-45);
    box(-49,-14,99,4,black);
    for(const x of [-31,-10,11])wheel(x,10,true);
    for(const x of [26,39])wheel(x,5,false);
    box(-48,-19,94,5,red);box(-48,-18,94,1,amber);
    const ph=u/13.5, dx=5.1*cos(ph),dy=5.1*sin(ph);
    line(-31+dx,-10+dy,11+dx,-10+dy,2.1,bevel);
    line(11+dx,-10+dy,33+dx,-11,2.4,metal);
    for(const x of [-31,-10,11])disc(x+dx,-10+dy,1.8,bevel);
    box(29,-15,13,7,black);box(29,-13,13,1.4,metal);
    // Riveted boiler, copper domes, whistle and funnel.
    path('M-23 -37H38Q46 -37 45 -19H-23Z',vert(g,-37,-19,[metal,black,wine,black]));
    for(const x of [-11,3,17,29])box(x,-37,1.4,17,amber);
    box(-20,-26,61,1.1,metal);box(26,-37,15,17,black);
    box(43,-24,4,9,red);box(45,-18,6,3,black);
    for(const z of [-8,11]){
      oval(g,z,-39,5.1,5,black);box(z-5,-40,10,4,black);
      box(z-5,-37,10,1.3,amber);box(z-1,-44,2,1,amber);
    }
    path('M30 -36H39L42 -51H27Z',black);
    box(26,-52,17,3,metal);box(28,-49,13,1.4,amber);
    box(-45,-43,26,25,wine);
    box(-43,-40,21,12,amber);
    for(const x of [-42,-32]){
      box(x,-39,9,10,inside);box(x,-32,9,3,side);
    }
    disc(-27,-34,2,black);
    box(-45,-27,26,.8,amber);box(-45,-20,26,.8,amber);
    path('M-49 -42Q-49 -47 -43 -47H-20L-15 -42Z',black);box(-45,-47,26,1,rgb(frost,snow));
    box(-18,-45,3,8,amber);
    g.globalAlpha=lamps*.36;
    const cone=g.createLinearGradient(46,0,159,0);cone.addColorStop(0,'#ffe5ab');cone.addColorStop(1,'#ffdea000');
    poly(g,[44,-31,159,-57,159,-4,44,-26],cone);g.globalAlpha=1;
    glow(g,45,-28,26,[255,188,77],.53+lamps*.42);
    disc(45,-28,3.8,'#fff7b6');
    g.restore();
  }
  // A curling plume of steam with successively expanding eddies.
  for(let j=0;j<72;j++){
    const age=mod(j/72+t*.225,1);
    const base=u-10-age*262, m=scale(base), x=X(base);
    if(base<0||base>1170)continue;
    const px=x-age*wind*69+5*sin(age*12+j)*age;
    const py=Y(x)-m*(49+61*(1-Math.exp(-4*age))+11*age*sin(j+age*7)+4*sin(t*3-age*5));
    const r=(4+23*sqrt(age)*(.43+rand(j+28)))*m;
    const c=blend([137,155,185],[245,245,232],light);
    const a=pow(1-age,2)*.32;
    oval(g,px,py,r,r*.79,rgb(c,a));oval(g,px,py-r*.3,r*.75,r*.57,rgb([255,253,237],a*.71));
  }
  for(let i=0;i<6;i++){
    const x=mod(562+i*16-t*(14+.34*i),742)-54,y=37+5*sin(i+t)+10*i*.32;
    const wing=sin(5*t+i)*2.6;
    line(x-4,y-wing,x,y,.92,dark);line(x,y,x+4,y-wing,.92,dark);
  }
  for(let j=0;j<82;j++){
    const x=rand(j+41)*662-11;
    if(abs(x-294)<179)continue;
    const h=(10+rand(j+34)*23)*clamp((abs(x-294)-179)/80);
    const a=x+h*(.12+wind*.22*sin(2*t+j*.1));
    line(x,242,a,242-h,.9,dark);
    if(j%4!==1)for(let q=0;q<5;q++)oval(g,a+cos(j+q)*2,242-h+q*2,1.6,2.2,q%2?dye([81,54,104],[191,92,154],[218,107,116],.55):dye([51,39,81],[121,59,125],[158,79,111],.4));
  }
}
