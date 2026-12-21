function reef(g,s) {
  const {t,wind,day,cloud,dusk,storm}=s;
  const light=day*(1-.58*storm-.32*cloud), night=1-day;
  const tone=(n,d,h=d)=>rgb(blend(blend(n,d,light),h,dusk*.69*(1-storm)));
  const paint=(path,c)=>{g.fillStyle=c;g.fill(new Path2D(path))};
  const ink=(path,c,w)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(path))};
  g.save();
  g.lineJoin='round';g.lineCap='round';
  // The atoll, seen from just above the water.
  const rock=tone([12,36,65],[57,126,150],[120,97,128]);
  paint('M133 79L190 73 201 67 210 68 222 62 232 64 246 52 254 52 262 59 274 61 282 69 297 75 330 79Z',rock);
  paint('M194 78L229 70 245 54 238 67 245 65 254 53 273 72 287 79Z','#13264e40');
  const sand=tone([84,115,157],[255,233,163],[255,186,98]);
  paint('M458 81Q485 72 509 75Q561 63 615 78L635 81Z',sand);
  const dark=tone([3,18,42],[10,87,76],[58,52,66]);
  const leaf=tone([15,55,72],[123,167,50],[118,89,47]);
  for(let i=0;i<34;i++){
    const x=490+rand(i+9)*108;
    oval(g,x,73,3+rand(i+2)*7,(1-abs(x-544)/60)*(4+rand(i)*12),i%3?dark:leaf);
  }
  for(const [x,k,d] of [[563,.58,1],[522,.78,-1],[553,1,1]]){
    g.save();g.translate(x,75);g.scale(k*d,k);
    g.rotate((.014+.03*wind)*sin(t*1.95+x));
    paint('M-3 0 Q-6 -26 18 -44 Q0 -24 2 0Z',dark);
    g.translate(17,-43);
    for(let i=0;i<8;i++){
      g.save();if(i>3)g.scale(-1,1);g.rotate(i%4*.53-.72+.07*sin(t*1.65+i+x)+.14*wind);
      const len=i%4===0?.68:i%4===3?.79:1;
      g.scale(len,.68+.23*sin(i*51+x));
      paint('M0 0Q17 -17 32 12L25 5L24 0L23 4L19 1L18 -4L17 1L13 0L11 -5L11 -1L8 -1Z',i%3?dark:leaf);
      g.restore();
    }
    g.restore();
  }
  const sea=tone([14,71,113],[6,158,181],[133,107,132]);
  g.fillStyle=sea;g.fillRect(0,79,640,20);
  for(let i=0;i<118;i++){
    const x=rand(i+41)*640+4*sin(i+t), y=79+rand(i)*16;
    g.fillStyle=abs(s.sunX-x)<45?sand:'#c0eef975';g.fillRect(x,y,2+9*rand(i+30),.65);
  }
  // Moving surface, shafts of refracted light and the silver underside of the waves.
  const wave=x=>91+(1+wind)*(1.95*sin(.04*x+t*2.35)+1.4*cos(.103*x-t*2.54)+.63*cos(.16*x+t*3));
  g.beginPath();for(let x=0;x<=640;x+=2)g.lineTo(x,wave(x));
  g.strokeStyle=tone([96,173,222],[222,255,255],[255,226,179]);g.lineWidth=2;g.stroke();
  g.lineTo(640,241);g.lineTo(0,241);g.closePath();g.clip();
  const deep=tone([6,14,46],[5,46,89]);
  g.fillStyle=vert(g,88,247,[tone([17,80,134],[74,237,221],[116,188,198]),tone([8,47,101],[9,172,186]),tone([4,30,72],[2,102,151]),deep]);
  g.fillRect(0,75,640,170);
  for(let i=0;i<46;i++){
    const x=rand(i+41)*860-60+11*sin(t*.48+i);
    const dx=(x-s.sunX)*.27-42+8*sin(i+t*.57);
    const w=2+rand(i)*20;
    const c=vert(g,88,225,[rgb([181,254,255],(.09+.2*light)*(.62+.37*sin(t*1.1+i))),'#c4fafa00']);
    poly(g,[x,87,x+w,87,x+dx+w*1.7,230,x+dx,230],c);
  }
  const glint=tone([69,168,250],[235,255,237],[255,226,202]);
  for(let i=0;i<175;i++){
    const x=rand(i+12)*685-28+6*sin(3*t+i),d=rand(i+81);
    const y=89+26*d*d+2*sin(t*2+i+x*.04),a=2+rand(i+7)*28;
    g.globalAlpha=(1-d)*(.57+.36*sin(i+t*2.4));
    poly(g,[x,y,x+.38*a,y-1.6,x+a,y+sin(i+t)*1.6,x+.56*a,y+1],i%4?glint:deep);
  }
  g.globalAlpha=1;
  for(let j=0;j<2;j++){
    const base= j?tone([7,20,50],[6,65,112]):tone([10,39,80],[13,123,156]);
    for(let i=0;i<54;i++){
      const x=13*i-12+j*4;
      const y=191+24*j+18*sin(i*.27+j*3)+8*sin(i*.56+j*3)+13*rand(i+56);
      oval(g,x,y+34,8+14*rand(i+3),39,base);
      if(i%3===0){
        g.fillStyle=base;g.fillRect(x-2,y-14,4,13);oval(g,x,y-14,19,3,base);
        oval(g,x+9,y-19,9,3,base);oval(g,x+6,y-16,6,2,base);
      }
    }
  }
  for(let i=0;i<104;i++){
    const x=mod(650*rand(i+14)+t*(4+wind*3),650),y=mod(rand(i+31)*140-t*(3+rand(i+19)*5),140)+101;
    const a=clamp(.24+.14*sin(i*.8+t*1.72)+night*.23);
    if(i%7===0&&night>.2)glow(g,x,y,5,[35,255,237],a*night);
    oval(g,x,y,.3+rand(i)*.83,.56+rand(i)*.52,rgb([201,254,255],a));
  }
  function fish(x,y,k,d,style,phase){
    g.save();g.translate(x,y);g.scale(d*k,k);g.rotate(sin(t*2+phase)*.11);
    const c=['#ff923f','#ffd032','#47d4ec','#095476'][style];
    const black=style===3?c:'#0b2943';
    const a=sin(t*7+phase)*.25+.8;
    poly(g,[-8,0,-8-a*11,-7,-8-a*10,0,-8-a*11,7],c);
    paint('M-7 -4L-8 -10Q0 -11 8 -4M-6 4L-5 9L5 5Z',style===2?black:c);
    paint('M-12 0Q-1 -15 12 0Q0 13 -12 0Z',c);
    if(style!==3){
      ink('M-5 -4Q-7 -1 -5 4M2 -5Q-1 0 2 5',black,4);
      if(!style)ink('M-5 -4Q-7 -1 -5 4M2 -5Q-1 0 2 5','#ffeedd',2.5);
      oval(g,7,-1,1.3,1.3,black);
    }
    g.restore();
  }
  for(let i=0;i<18;i++){
    const x=mod(420+rand(i)*177+t*(12+rand(i+8)*.7),740)-45;
    fish(x,136+rand(i+50)*40+6*sin(i*.81+t*1.2),.23+rand(i)*.18,1,3,i);
  }
  for(let i=0;i<8;i++){
    const x=mod(t*(11+rand(i+7)*1.4)+i*25+rand(i)*48+40,800)-60;
    const y=163+rand(i+10)*46+8*sin(i*4.8+t*1.2);
    fish(x,y,.49+rand(i+32)*.41,1,i%3,i);
  }
  // Hawksbill, oblique profile. The front flippers sweep in opposing planes.
  g.save();
  const beat=t*2.1, h=sin(beat), lift=sin(beat+.71);
  g.translate(410-55*sin(t*.29)-7*sin(t*.94),155+6*cos(t*.81)-2.4*lift);
  g.rotate(.034*cos(beat)+.045*sin(t*.78)+.04);
  const skin=tone([77,159,165],[178,222,128],[172,193,118]);
  const outline=tone([5,32,63],[19,70,69]);
  const belly=tone([72,154,166],[255,233,155]);
  function flipper(x,y,phase,far,back){
    g.save();g.translate(x,y);
    g.rotate((back?-.42:-.25)+(back?.22:.47)*sin(phase)-(far?.38:0));
    g.scale(back?-.54:far?.83:1,back?.4:far?.68:1);
    const path='M7 -6C-2 -10 -12 -3 -20 11Q-29 26 -20 51Q-16 60 -14 46C-10 27 4 24 11 8Q14 1 7 -6Z';
    paint(path,far?outline:vert(g,-6,50,[skin,belly,skin]));
    g.clip(new Path2D(path));
    if(!far){
      for(let j=0;j<9;j++)for(let i=0;i<5;i++){
        const a=i*6-22-j*2.2,b=j*6+(i%2)*2;
        poly(g,[a,b,a+4,b-1,a+5,b+3,a+2,b+5,a-1,b+3],outline);
      }
      ink('M7 -4Q-19 15 -18 49','#164d53aa',3);
    }
    g.restore();
  }
  flipper(-41,5,beat+.6,true,false);
  flipper(44,0,beat,true,true);
  paint('M37 -4Q67 7 70 3Q64 12 40 6Z',skin);
  flipper(46,4,beat+.4,false,true);
  paint('M-47 -5Q-44 25 12 18Q38 16 53 2L38 -7Z',vert(g,1,18,[skin,belly,skin]));
  for(let i=0;i<5;i++)ink('M'+(-20+i*11)+' 5l4 10','#41785b66',1);
  g.save();g.translate(-40,0);g.rotate(.084*sin(t*1.2));
  paint('M7 -5Q-2 -5 -11 -12Q-29 -22 -39 -9L-43 -3L-41 4L-37 3Q-34 11 -19 8Q0 6 6 14Z',vert(g,-13,10,[skin,skin,belly]));
  ink('M-41 2Q-34 5 -29 1',outline,1.25);
  for(let i=0;i<19;i++){
    const a=-21+5*(i%5),b=-9+floor(i/5)*4+sin(i)*1.7;
    oval(g,a,b,1.4+rand(i)*1.26,1.2+rand(i+61),outline);
  }
  paint('M-36 -9L-30 -14L-25 -14L-27 -11L-32 -11Z',outline);
  oval(g,-30,-5,4.4,4.1,belly);oval(g,-30,-5,3.8,3.6,'#081d2b');oval(g,-31,-6,1.1,1.1,'#ffffff');
  oval(g,-39,-5,1,1,outline);g.restore();
  const shell='M-50 -3Q-35 -34 -3 -33Q30 -34 59 3Q43 10 16 9Q-19 10 -50 -3Z';
  paint(shell,vert(g,-33,9,[tone([82,191,187],[205,222,101]),tone([27,104,144],[71,149,84]),outline]));
  g.save();g.clip(new Path2D(shell));
  const edge=tone([73,174,177],[226,184,80]);
  const plates=[
    'M-53 -4L-36 -22L-29 -12L-34 1Z','M-36 -22L-23 -31L-8 -22L-12 -13L-29 -12Z',
    'M-23 -31L0 -38L12 -25L-8 -22Z','M12 -25L7 -36L31 -28L29 -16Z',
    'M-8 -22L12 -25L20 -14L11 -6L-12 -13Z','M-34 1L-29 -12L-12 -13L-5 1L-15 5Z',
    'M-12 -13L11 -6L17 4L-5 1Z','M20 -14L29 -16L43 -5L33 4L17 4L11 -6Z',
    'M29 -16L30 -26L48 -9L43 -5Z','M43 -5L49 -13L59 4L33 4Z'
  ];
  plates.forEach((p,i)=>{
    const a=tone([24,99,124],i%2?[97,102,42]:[118,82,36]);
    paint(p,a);ink(p,edge,1.35);
  });
  glow(g,-17,-32,45,[255,246,135],.5*light);
  for(let i=0;i<70;i++){
    const x=-50+rand(i+645)*105,y=-34+rand(i+900)*43;
    oval(g,x,y,rand(i)*2.1,.82,'#ffd57e55');
  }
  ink('M-50 -4Q-16 12 59 3',edge,3.5);
  for(let i=0;i<10;i++)ink('M'+(-40+i*10)+' '+(3.9-.00152*(i*10-60)**2)+'l2 5',outline,1.2);
  g.restore();ink(shell,'#fbebae99',1.25);
  flipper(-32,8,beat,false,false);
  g.restore();
  // Branch coral, soft fans and anemones frame both corners.
  for(let j=0;j<11;j++){
    const x=[0,32,53,85,134,212,491,555,572,606,637][j];
    const z=[1,.72,.95,.6,.51,.31,.4,.55,.95,1.3,.75][j];
    g.save();g.translate(x,245);g.scale(z,z);g.rotate(.057*sin(j+t*1.45));
    const a=[tone([21,98,119],[10,89,84]),tone([132,73,207],[222,71,101]),tone([237,99,170],[255,118,68])][j%3];
    for(let i=0;i<7;i++){
      const p=i*7-22,b=-32-rand(i+12*j)*39;
      const q=p+4*sin(i+t*2);
      g.strokeStyle=a;g.lineWidth=5+rand(i)*4;g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(p,-13,q,b);g.stroke();
      g.lineWidth=3.5;g.beginPath();g.moveTo(p*.76,b*.68);g.lineTo(q+7,b*.8);g.lineTo(q+9,b+3);g.stroke();
      oval(g,q,b,2.4,2.8,j%3?'#ffc383':'#429f89');
    }
    g.restore();
  }
  for(let i=0;i<43;i++){
    const x=i%2?rand(i)*160:640-rand(i)*139;
    const p=x+14*sin(i+t*1.3),b=205+rand(i+933)*34;
    g.beginPath();g.moveTo(x-6,243);g.quadraticCurveTo(x-9,213,p,b);g.quadraticCurveTo(x+2,219,x+8,243);
    g.fillStyle=i%3?deep:tone([5,61,83],[13,126,102]);g.fill();
  }
  for(let i=0;i<25;i++){
    const z=mod(rand(i+62)*154+t*(13+rand(i)*15),154);
    const x=[102,245,542,596][i%4]+sin(t*2+i)*6+rand(i)*14;
    const y=244-z,r=1.1+rand(900+i)*3.1;
    g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=.75;g.strokeStyle='#c8ffff99';g.stroke();
    oval(g,x-r*.44,y-r*.49,r*.29,r*.22,'#efffffcd');
  }
  g.restore();
}
