function pixel(ctx,s) {
  const sprite = pixel.layer || (pixel.layer = document.createElement('canvas'));
  if (sprite.width!==320) {sprite.width=320;sprite.height=120}
  let g=sprite.getContext('2d');
  g.clearRect(0,0,320,120);
  const {t,wind,storm,cloud,fog}=s, {sin,cos,floor:F,round:R,max,min,abs}=Math;
  const sun=s.day*(1-storm*.55-cloud*.12), dusk=s.dusk*(1-.82*cloud), night=1-s.day;
  const ice=min(1,s.snow*1.6);
  let seed=217;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function color(n,d,e,i) {
    const channel=k=>{
      const a=v=>v>>k&255;
      let p=a(n)*(1-sun)+a(d)*sun;
      p+=(a(e)-p)*dusk;
      if(i)p+=(a(i)*(.52+.48*sun)-p)*ice;
      return R(p);
    };
    return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
  }
  function box(x,y,w,h,c) {
    g.fillStyle=c; g.fillRect(R(x),R(y),R(w),R(h));
  }
  function grad(y,h,top,bot) {
    const a=g.createLinearGradient(0,y,0,y+h);
    a.addColorStop(0,top);a.addColorStop(1,bot);return a;
  }
  function glow(x,y,r,amount) {
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,'rgba(255,182,71,'+amount+')');
    a.addColorStop(.38,'rgba(255,125,32,'+amount*.48+')');
    a.addColorStop(1,'rgba(255,109,17,0)');
    box(x-r,y-r,2*r,2*r,a);
  }
  // Facets and snowcaps are attached to the same jagged ridgeline.
  const peakLight=color(0x5366a2,0xa9d0df,0xe68c80);
  const peakDark=color(0x303873,0x699cbc,0x8263a5);
  const snowLight=color(0xc8e1ff,0xffffef,0xffddb4);
  const snowDark=color(0x788cc2,0xceeaf0,0xe7a1ab);
  const far=color(0x495483,0xb7d4da,0xeaa091);
  const haze=color(0x5f6099,0xc0e2e4,0xffbd99);
  function ridge(points,back=false){
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      for(let x=x0;x<x1;x++){
        const step=x-x0, shade=y1>y0;
        const y=R(y0+step*(y1-y0)/(x1-x0)+sin(.8*x)*.6+sin(.4*x)*1.3+rand());
        const a=back?far:shade?peakDark:peakLight,b=shade?peakLight:peakDark;
        box(x,y,1,86-y,a);
        if(back)continue;
        const cap=R(58+sin(x*.28)*3+sin(x*.76)*1.5+rand()*2);
        if(y<cap)box(x,y,1,cap-y,shade?snowDark:snowLight);
        if(y<68){
          const l=R(3+rand()*8), dy=R(1+rand()*4), dir=shade?1:-1;
          if(rand()<.43){
            for(let k=0;k<l;k++){
              const Y=y+k+dy;
              box(x+R(k*.54)*dir,Y,1+F(rand()*2),1,Y<cap?(shade?peakDark:snowDark):b);
            }
          }
        }
      }
    }
  }
  const ridgeShadow=color(0x2a316a,0x5987a0,0x805882);
  const ridgeNear=color(0x222458,0x326f80,0x513f72);
  const forest=color(0x181b44,0x1e535d,0x3b2959);
  const pineDark=color(0x0e1130,0x103943,0x211c42);
  const pineMid=color(0x152250,0x1b5b54,0x3f3058);
  const pineTop=color(0x2a4674,0x488456,0x85546a,0x9ab8e2);
  const pineEdge=color(0x5281a0,0x98b966,0xf3a658,0xf0faff);
  function tree(x,y,h,mode){
    const dark=mode===0?ridgeNear:mode===1?pineMid:pineDark;
    const light=mode===0?ridgeShadow:mode===1?pineTop:pineMid;
    const edge=mode===1?pineEdge:pineTop;
    const phase=x*.165,flex=sin(t*1.8+phase)+.44*sin(t*3.1+phase*.6);
    const bend=(.42+wind*1.35)*(flex+wind)*h/54;
    box(x-F(h/64),y-h+3,1+F(h/33),h-2,dark);
    let z=0;
    for(let j=0;j<h*.89;j++){
      const f=j/h;
      const rise=max(2,R((.085+f*.23)*h));
      if(z>rise)z=0;
      const w=R(h*(.015+.21*f)*(.47+.57*z/rise)+rand()*.65);
      const u=R(x+bend*(1-f)**2),v=y-h+j;
      box(u-w,v,2*w+1,1,dark);
      if(w>0)box(u-w,v,w+R(rand()*w*.42),1,light);
      if(mode>0&&z<rise*.74&&rand()<.81)box(u-w,v,1+F(w*.35*rand()),1,edge);
      if(w>3&&mode>0&&rand()<.55)box(u+R(w*.32),v,1+F(rand()*w*.45),1,ice>.4?edge:light);
      z++;
    }
  }
  const skyKey=[peakLight,peakDark,forest,R(fog*20)].join();
  if(pixel.skyKey!==skyKey) {
    pixel.backdrop ||= document.createElement('canvas');
    pixel.backdrop.width=320;
    pixel.backdrop.height=88;
    g=pixel.backdrop.getContext('2d');
    ridge([[0,61],[19,51],[57,66],[88,48],[103,57],[138,48],[171,42],[201,66],[267,44],[284,59],[320,41]],true);
    ridge([[0,52],[23,65],[35,60],[55,71],[87,58],[96,63],[119,41],[124,44],[136,32],[155,55],[160,52],[184,69],[201,59],[215,75],[283,58],[292,49],[298,51],[320,40]]);
    g.globalAlpha=.16+fog*.42;
    box(0,48,320,38,grad(48,38,'transparent',haze));
    g.globalAlpha=1;
    for(let i=0;i<2;i++){
      for(let x=0;x<320;x++){
        const y=R(58+i*8+max(0,21-abs(102+i*14-x)*.24)+sin(x*.103+i*3)*1.6+sin(x*.037)*3-rand()*3);
        box(x,y,1,87-y,i?ridgeNear:ridgeShadow);
      }
    }
    for(let x=0;x<320;x++){
      const y=R(80+3*sin(.048*x+2)+1.2*sin(x*.11)-rand()*3);
      box(x,y,1,87-y,forest);
      if(rand()<.26)box(x,y-F(rand()*3),1,4,forest);
    }
    for(let x=0;x<88;x+=3)tree(x,85,5+F(rand()*8)+(x<39?7:0),0);
    g=sprite.getContext('2d');
    pixel.skyKey=skyKey;
    pixel.ridgeSeed=seed;
  }
  seed=pixel.ridgeSeed;
  g.drawImage(pixel.backdrop,0,0);
  // Long ripples compress into bright, short ones at the water's edge.
  const waterTop=color(0x6273ab,0x7dc7cf,0xffb18a);
  const waterBottom=color(0x1e285a,0x358a97,0x634969);
  box(0,85,206,35,grad(85,35,waterTop,waterBottom));
  const shine=color(0xd0efff,0xe6ffff,0xffe6b3);
  const lumaX=min(152,max(49,s.sunX*.5));
  for(let k=0;k<195;k++){
    const j=rand(),ym=F(33*j*j),x=F(rand()*185);
    const p=t*(1.75+wind*2)+k*4.43, dx=sin(p)*(.7+j*2);
    const bright=abs(x-lumaX)<(5+ym*.8)*(1-cloud*.65);
    g.globalAlpha=(bright?.83:.35)*(.55+.45*sin(k*1.85+t*2+dx));
    box(x+dx,85+ym,R((1+rand()*6)*(.6+j)),1,bright?shine:k%3?waterTop:forest);
  }
  g.globalAlpha=1;
  for(let i=0;i<15;i++)tree(167+R(rand()*145),87+F(rand()*6),19+F(rand()*29),1);
  // Foreground bank and flowers, then the path from the porch.
  const ground=color(0x1a2947,0x336849,0x472e51,0xa9c6e8);
  const grass=color(0x315576,0x719f4d,0x955955,0xc5ddf6);
  const gold=color(0x6786ae,0xc8ce65,0xffad59,0xfffaff);
  const path=color(0x593749,0xb58a5a,0xc77844,0x8cabc5);
  const bank=x=>R(110-(x-111)*.24+2*sin(.1*x)+3*sin(.035*x));
  for(let x=77;x<320;x++){
    const y=bank(x);
    box(x,y,1,121-y,ground);
    box(x,y-1,1,3+R(rand()*2),grass);
    box(x,y-1,1,1,rand()<.68?gold:grass);
  }
  for(let y=97;y<120;y++){
    const d=y-97,x=R(220-d*1.5+sin(d*.27)*6);
    box(x-6-d*.44,y,14+d,1,path);
    for(let k=0;k<3;k++)box(x+(rand()-.5)*(14+d),y,F(rand()*5)+1,1,k===0?ground:gold);
  }
  for(let k=0;k<215;k++){
    const x=F(100+rand()*220),y=F(84+rand()*36);
    if(y<bank(x)+2||abs(x-(220-(y-97)*1.5))<12)continue;
    box(x,y,F(rand()*4)+1,1,k%3===0?pineDark:grass);
    box(x,y-1,1,1,k%8===0?'#f8bc6d':gold);
  }
  tree(301,90,81,2);tree(270,96,63,2);tree(283,95,48,1);
  tree(174,100,54,2);tree(159,101,39,1);
  tree(317,103,71,2);
  // Smoke curls carry to the right as a crosswind picks up.
  for(let i=0;i<10;i++){
    const p=(t*.137+i/10)%1, x=246+R(p*p*(12+wind*32)+sin(t*2.15-p*11)*p*5);
    const y=R(38-32*p),a=2+R(p*4);
    g.globalAlpha=(1-p)*(.37+.26*s.day);
    box(x-a,y-1,a*2,3,snowLight);
    box(x-a+1,y-2,a*2-2,1,snowLight);
    box(x-a+1,y+2,a*2-2,1,snowLight);
  }
  g.globalAlpha=1;
  // Knotted log walls and layered cedar shingles.
  const ink=color(0x100f27,0x392034,0x291734);
  const oak=color(0x532836,0xa95335,0x8d3f32);
  const trim=color(0xa04531,0xe99c4e,0xcc6236);
  const roof=color(0x302944,0x794134,0x602638);
  const cap=color(0x536291,0xd66a48,0xb8573d,0xe8f6ff);
  box(182,69,80,30,ink);
  for(let y=72;y<97;y+=3){
    box(184,y,76,2,oak);
    box(184,y,34,1,trim);
    for(let k=0;k<7;k++)box(185+rand()*70,y,F(rand()*4)+1,1,roof);
  }
  for(const x of [183,216,259])box(x,71,2,27,ink);
  box(180,97,84,3,ink); box(181,97,82,1,trim);
  box(211,100,21,2,oak); box(209,102,25,2,trim);
  for(let j=0;j<=24;j++){
    const x=203-j,w=42+j*2;
    box(x,48+j,w,1,j===24?ink:j%5===0?roof:oak);
    for(let k=0;k<6;k++)box(x+F(rand()*(w-5)),48+j,2+F(rand()*3),1,j%5===0?ink:trim);
    box(x-1,48+j,3,1,cap);
    if(ice>.2&&j%5===1)box(x,48+j,w,1,cap);
  }
  box(201,47,45,2,cap); box(178,72,91,3,ink);box(178,72,91,1,cap);
  box(241,40,9,16,ink);box(242,41,7,14,roof);
  for(let i=0;i<4;i++)box(242+i%2*4,42+i*3,3,2,trim);
  box(240,39,11,3,ink);box(240,38,11,1,cap);
  for(let i=0;i<29;i++){
    const y=44+i;
    box(232-i,y,i*2+1,1,i%3===0?ink:oak);
    box(230-i,y,5,1,ink);box(231+i,y,5,1,ink);
    box(230-i,y,3,1,cap);box(232+i,y,3,1,cap);
  }
  box(232,49,2,49,ink);
  const flame=.84+.1*sin(t*5)+.055*cos(t*13);
  function windowAt(x,y,w,h){
    const light=flame+.07*sin(t*3+x);
    box(x-2,y-2,w+4,h+4,ink);box(x-1,y-1,w+2,h+2,trim);
    box(x,y,w,h,grad(y,h,'#fa9d36','#ffe691'));
    box(x,y,2,h,'#d6682a');
    box(x+F(w/2),y,1,h,ink);box(x,y+F(h*.43),w,1,ink);
    box(x-2,y+h+1,w+4,2,ink);
    glow(x+w/2,y+h/2,w*1.57,light*(.15+.54*night+.11*dusk));
  }
  windowAt(228,58,9,8);windowAt(190,79,14,11);windowAt(239,78,13,12);
  box(214,76,16,21,ink);box(216,78,12,19,oak);
  windowAt(219,80,6,6);box(226,90,1,2,'#ffc361');
  box(209,73,1,6,ink);box(207,78,5,7,ink);
  box(208,79,3,5,'#ffb242');box(209,80,1,3,'#ffffa9');
  glow(209,81,14+2*sin(t*4),flame*.93);
  glow(218,100,19,night*.35*flame);
  // The fox trots, stops to sniff, then turns back towards the cabin.
  const cycle=t%17,step=cycle%8.5,walking=step<5.4,sign=cycle<8.5?1:-1;
  const u=min(step/5.4,1), px=R(175+sign*(u-.5)*54);
  const foot=R(113+cos(px*.098)*2);
  const bounce=walking?R(.75*sin(step*13)):step>6.2&&step<7.2?1:0;
  const red=color(0xd46739,0xf87725,0xff7a25);
  function fx(x,y,w,h,c){box(px+(sign===1?x:1-x-w),foot+y+bounce,w,h,c)}
  for(let j=0;j<9;j++){
    const y=R(-4-j*.41+sin(t*3-j*.39)*1.25);
    fx(-4-j,y-1,1,j<2||j>7?3:5,j>5?'#ffe9c3':red);
  }
  for(let i=0;i<2;i++)fx(-3+6*i+(walking?R(sin(t*13)*(i?1:-1)):0),-3,2,3-bounce,ink);
  fx(-5,-6,11,4,red);fx(3,-9,6,6,red);fx(3,-11,2,3,ink);fx(7,-11,2,3,ink);
  fx(7,-7,1,1,ink);fx(5,-5,5,2,'#ffebc5');fx(9,-6,2,1,ink);fx(4,-4,2,3,'#ffebc5');
  for(let x=0;x<91;x++){
    const y=R(97+sin(x*.021)*22+rand()*2);
    box(x,y,1,120-y,pineDark);
    box(x+R(sin(t*2+x)*wind),y-2,1,5,grass);
    if(x%5===0)box(x,y-3,2,1,gold);
  }
  tree(26,113,63,2);tree(3,119,89,2);tree(53,115,31,2);
  tree(310,121,58,2);tree(293,121,37,2);
  for(let j=0;j<24;j++){
    const x=R(35+rand()*269+sin(t*.72+j)*6),y=R(81+rand()*33+cos(t*1.12+j)*3);
    g.globalAlpha=(.1+.9*night)*(1-storm)*(1-ice)*(.5+.5*sin(j*44+t*1.55));
    box(x,y,1,1,'#fffb9a');glow(x,y,4,.65);
  }
  g.globalAlpha=1;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,0,0,640,240);ctx.restore();
}
