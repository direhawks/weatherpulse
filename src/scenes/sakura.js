function sakura(g,s) {
  const {t,snow,wind}=s;
  const light=s.day*(1-.48*s.storm-.24*s.cloud);
  const gold=s.dusk*(1-.82*s.storm);
  const color=(n,d,a=d)=>rgb(blend(blend(n,d,light),a,gold*.82));
  const soot=color([19,14,39],[62,29,53]), plum=color([33,25,61],[105,51,78]);
  const red=color([130,39,57],[217,45,36]), coral=color([210,79,59],[255,102,72]);
  const trim=color([255,191,103],[255,211,137]), ivory=color([127,120,164],[255,235,214]);
  const glint=1-light*.75;
  let c=g;
  const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
  const fill=(p,k)=>{c.fillStyle=k;c.fill(new Path2D(p))};
  const ink=(p,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(new Path2D(p))};
  const key=[round(light*32),round(gold*27),round(snow*10)].join('/');
  let surface=sakura.back;
  if(!surface||surface.key!==key){
    surface=sakura.back=surface||makeCanvas(1280,380);
    surface.key=key;
    c=surface.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,640,190);
    // Snow, snow shadows and radial ravines on the volcanic cone.
    const slope=color([58,64,111],[101,120,160],[169,110,142]);
    const lightSnow=color([131,157,191],[255,251,241],[255,224,202]);
    const shadowSnow=color([87,99,150],[185,197,223],[214,167,186]);
    fill('M140 160Q259 142 336 61L341 62L344 60L358 61Q426 131 527 155L527 180H140Z',slope);
    fill('M344 61L358 61Q426 131 527 155L527 180L323 169L356 95L339 109L356 82Z','#30245146');
    for(let i=0;i<42;i++){
      const d=(rand(351+i)-.5)*2,x=347+d*106,y=147-abs(d)*25;
      poly(c,[347+d*12,68+rand(i+27)*10,x,y,x+13*rand(i),y,x*.5+176,96],i%4?'#4928541e':'#ffe6d844');
    }
    fill('M285 106Q315 85 336 61L341 62L344 60L358 61Q381 84 407 102L379 89L391 101L358 80L362 86L354 82L350 96L346 83L338 86L331 95L335 81L315 101L321 88Z',lightSnow);
    fill('M344 60L358 61Q381 84 407 102L379 89L391 101L358 80L362 86L354 82L350 96L346 82L353 81L345 74L355 78Z',shadowSnow);
    fill('M285 106L320 81L307 98L318 95L293 108L305 99Z',lightSnow);
    // Layered cut-outs of wooded promontories.
    const banks=[color([51,49,94],[169,131,166]),color([32,32,70],[80,82,123],[130,78,111]),color([24,22,49],[42,62,81],[80,41,69])];
    for(let i=0;i<3;i++){
      const points=[-2,190];
      for(let x=-2;x<=642;x+=2){
        const y=129+15*i+sin(x*.014+1-i)*15+cos(x*.042+i)*5+3*rand(x+i)-Math.max(0,170-x)*.16;
        points.push(x,y);
        if(i>0&&x%4===0){
          const h=4+rand(x+i+87)**2*17;
          poly(c,[x-4,y+4,x,y-h,x+4,y+4],banks[i]);
        }
      }
      points.push(642,190);poly(c,points,banks[i]);
      if(i<2)box(0,114,640,74,vert(c,114,187,['#ffbab600',color([57,54,93],[255,217,197])]));
    }
    // Ink and vermilion temple, its finial and flared tiled eaves.
    c.save();c.translate(476,0);
    const roof=color([19,21,42],[40,48,70]),slate=color([54,46,80],[83,86,111]);
    box(-1,15,2,38,soot);
    for(let i=0;i<8;i++){const w=1.7+i*.42;oval(c,0,25+i*2.7,w,1.05,soot);box(-w,24.5+i*2.7,w,.45,trim)}
    oval(c,0,20,1.5,2.1,trim);
    for(let j=4;j>=0;j--){
      const w=30+j*5.25,y=59+j*22;
      c.save();c.translate(0,y);
      const b=w*.53,h=j===4?30:19;
      box(-b,0,b*2,h+4,red);box(-b,5,b*2,h-2,soot);
      for(let i=-2;i<=2;i++){
        const dx=b*i*.39;
        box(dx-b*.14,7,b*.28,h-6,j===4?ivory:trim);
        box(dx-.5,7,1,h-6,plum);box(dx-b*.14,11,b*.28,.8,plum);
        box(dx-b*.2,1,1.7,h,coral);
      }
      box(-b,0,b*2,8,'#36153e55');
      box(-b-6,h-1,2*b+12,3,soot);
      box(-b-6,h-7,2*b+12,1.5,coral);
      for(let x=-b-6;x<=b+6;x+=5)box(x,h-7,1.25,7,red);
      c.scale(w/50,j===0?1.54:1);
      fill('M-51 -6Q-39 -1 -12 -13L12 -13Q39 -1 51 -6L40 2L33 3L29 6H-29L-33 3L-40 2Z',soot);
      fill('M-51 -6Q-36 -2 -12 -13L12 -13Q36 -2 51 -6Q37 0 0 0Q-37 0 -51 -6Z',slate);
      for(let k=-11;k<=11;k++)ink('M'+k+' -12L'+(k*3.1)+' -1',roof,1.15);
      ink('M-51 -6Q-41 0 0 0Q41 0 51 -6',snow>.15?ivory:roof,snow>.15?2:1.75);
      ink('M-12 -13H12',roof,2);
      ink('M-36 1.4Q0 6 36 1.4',coral,1.6);
      for(const sign of [-1,1]){
        box(sign*38,1,1,4,soot);
        oval(c,sign*38,5.6,1.35,1.4,trim);
      }
      c.restore();
    }
    c.restore();
    // Arched wooden footbridge.
    const arc=x=>186-34*(1-((x-234)/119)**2);
    for(let x=129;x<350;x+=21){
      const y=arc(x);
      box(x-2,y,4,191-y,soot);box(x-1.6,y,1.5,191-y,coral);
      box(x-6,y+4,12,2.5,red);
    }
    for(const [dy,w,col] of [[6,8,soot],[3,5,red],[0,2,coral],[-8,1.25,red],[-13,2.75,red],[-14,1,trim]]){
      c.save();c.translate(0,dy);ink('M115 186Q234 118 353 186',col,w);c.restore();
    }
    for(let x=126;x<=346;x+=12){
      const y=arc(x),large=(x-126)%36===0;
      box(x-1,y-(large?19:14),large?3.5:2,large?20:14,red);
      if(large){box(x-1.2,y-19,4,2,soot);oval(c,x+.6,y-20,1.45,1.8,trim)}
    }
    // Azaleas framing the shore.
    for(const side of [0,1]){
      const x=side?484:40;
      for(let i=0;i<90;i++){
        const a=x+rand(i+13)*156-122,y=167+rand(i)*20-abs(sin(i))*9;
        oval(c,a,y,5+7*rand(i+91),6+4*rand(i+18),i%4?plum:banks[2]);
        for(let k=0;k<8;k++)oval(c,a+rand(i*9+k)*15-8,y-rand(i*9+k+5)*9,3,2,i%5?color([101,52,98],[215,90,128]):ivory);
      }
      oval(c,x+23,186,side?175:98,14,soot);
      for(let i=0;i<37;i++){
        const u=(rand(i+71)-.5)*(side?294:186);
        oval(c,x+23+u,181+5*rand(i),8+12*rand(i+13),4+rand(i+12)*7,i%3?banks[2]:plum);
      }
    }
    c=g;
  }
  g.drawImage(surface,0,0,640,190);
  for(let j=0;j<4;j++)glow(g,476,70+22*j,26,[255,145,52],glint*(.27+.11*sin(t*2+j)));
  // Paper lamps reflected on the rippling lake.
  const lamp=(x,y,r)=>{
    glow(g,x,y,17*r,[255,140,51],glint*(.82+.13*sin(t*2.4+x)));
    box(x-2.6*r,y-5*r,5.2*r,10*r,soot);
    oval(g,x,y,3.8*r,4.2*r,coral);
    oval(g,x-.4*r,y,2.8*r,3.9*r,trim);
    box(x-r*2,y-r*.4,4*r,.5*r,'#ee6d5680');
  };
  for(let x=162;x<=310;x+=72)lamp(x+1,129+34*((x-234)/119)**2,1.08);
  const lake=color([22,21,55],[92,110,143],[136,74,112]);
  box(0,189,640,51,vert(g,189,240,[color([52,55,107],[233,189,184]),lake]));
  g.save();
  g.globalAlpha=.66;
  for(let j=0;j<50;j++){
    const dx=(.75+wind+j*.11)*(sin(t*1.6+j*2.8)+cos(j*.77-t*2.3));
    g.drawImage(surface,0,376-j*3.3,1280,3.2,dx,189+j,640,1.12);
  }
  g.restore();
  for(let i=0;i<205;i++){
    const x=640*rand(i+42)+4*sin(t*1.7+i),y=190+50*rand(i+52);
    g.globalAlpha=.13+.12*sin(t*2+i);
    box(x,y,3+rand(i+66)*15,.85,ivory);
  }
  g.globalAlpha=1;
  for(let i=0;i<7;i++){
    const x=mod(81+rand(i+125)*660-t*(2.5+rand(i)*6),690)-25,y=197+30*rand(i+45)+sin(t*1.8+i)*1.3;
    const r=(y-148)/59;
    lamp(x,y,r);box(x-6*r,y+4*r,12*r,1.7,soot);
    for(let j=0;j<10;j++){g.globalAlpha=(10-j)*.061;box(x-3+2*sin(t*3+j),y+7*r+j*1.3,5,1,trim)}
    g.globalAlpha=1;
  }
  // Swaying flowering branches in the foreground.
  const pink=color([168,83,145],[247,135,164]), petal=color([254,175,210],[255,217,222]);
  const blooms=[pink,petal,color([106,48,101],[203,64,112]),color([213,132,180],[255,177,200])];
  let blossom=sakura.branch;
  if(!blossom||blossom.key!==key){
    blossom=sakura.branch=blossom||makeCanvas(432,476);
    blossom.key=key;
    c=blossom.getContext('2d');c.setTransform(2,0,0,2,380,50);
    c.clearRect(-190,-25,216,238);
    fill('M14 198Q-54 157 -22 89Q-24 39 -71 28L-116 26L-170 -7L-105 15Q-69 7 -39 31L-48 18L-41 -8L-35 8Q-29 28 11 51Z',soot);
    fill('M-19 87L-67 52L-109 51L-66 59L-12 112Z',plum);
    ink('M-5 149Q-28 144 -48 108L-87 90M-2 157L-57 145L-88 151M-75 21Q-134 20 -153 7',soot,3.5);
    for(const [idx,x,y,r] of [[1,-95,14,27],[2,-137,1,14],[3,-46,42,24],[4,-88,51,16],[5,-29,105,19],[6,-75,92,12],[7,-14,7,37],[8,-13,163,32],[9,-64,149,18]]){
      for(let i=0;i<99;i++){
        const q=idx*113+i,d=rand(q)**.55*r,a=q*2.4;
        const dx=x+cos(a)*d*1.5,dy=y+sin(a)*d*.82;
        const k=3+rand(q+101)*4;
        oval(c,dx,dy,k,k*.88,blooms[i%3===0?0:dy>y+4?2:3]);
        if(i>68){
          for(let n=0;n<5;n++)oval(c,dx+sin(n*1.257+q)*k*.36,dy+cos(n*1.257+q)*k*.36,k*.31,k*.33,snow>.4?ivory:i%3===0?pink:petal);
          oval(c,dx,dy,k*.17,k*.17,trim);
        }
      }
    }
    c=g;
  }
  g.save();g.translate(640,0);g.rotate(sin(t*1.14)*(.014+wind*.031));
  g.drawImage(blossom,-190,-25,216,238);g.restore();
  for(let i=0;i<71;i++){
    const a=rand(i+165),speed=.55+a;
    const x=mod(720*rand(i+34)-t*(14+wind*38)*speed+16*cos(t*1.2+i),720)-36;
    const y=mod(270*rand(i+72)+t*(15+wind*8)*speed+7*sin(t*2.2+i),270)-6;
    g.save();g.translate(x,y);g.rotate(i+t*(.57+a));
    oval(g,0,0,1.1+a*2.9,.45+abs(sin(t*2+i))*a*1.72,i%3?petal:pink);
    g.restore();
  }
}
