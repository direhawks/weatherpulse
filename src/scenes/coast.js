function coast(ctx,s){
  const {t,sunX,day,storm,cloud,wind,snow,fog}=s;
  const {sin,cos,PI,max,min,exp}=Math, TAU=2*PI;
  const light=day*(1-.46*storm-.16*cloud), dusk=s.dusk*(1-.7*storm-.36*cloud);
  const gold=max(0,(1-storm)*(1-cloud*.83)*(1-fog*.8))*s.visible;
  let seed=8147, c=ctx;
  function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function tone(n,d,e,a=1){
    const ch=k=>{
      const v=n[k]+(d[k]-n[k])*light;
      return Math.round(v+(e[k]-v)*dusk)
    };
    return 'rgba('+ch(0)+','+ch(1)+','+ch(2)+','+a+')'
  }
  function fill(color,path){c.fillStyle=color;c.fill(new Path2D(path))}
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()}
  function stroke(color,width,shape){c.lineWidth=width;c.strokeStyle=color;c.stroke(shape)}
  function line(color,width,path){stroke(color,width,new Path2D(path))}
  function grad(x,y,u,v,...colors){const g=c.createLinearGradient(x,y,u,v);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  const deep=tone([8,17,40],[19,70,94],[47,51,81]), pale=tone([125,158,196],[249,255,255],[255,216,185]);
  const seaTop=tone([23,46,74],[75,143,173],[205,132,110]);
  const shadow=tone([5,12,24],[25,44,55],[39,31,46]);
  const beam=tone([186,218,254],[255,253,235],[255,237,157]);
  // Headlands softened by salt haze.
  fill(tone([26,44,72],[104,149,174],[149,110,120],.78),'M0 148Q18 148 24 151L52 154L65 158L90 158L109 163L137 165L143 168L202 169H0Z');
  fill(tone([17,32,55],[78,125,144],[106,82,102]),'M0 154L35 158L50 163L65 162L82 166L125 169H0Z');
  rect(grad(0,169,0,243,seaTop,tone([11,30,57],[29,99,125],[112,96,118]),deep),0,169,641,73);
  const haze=c.createLinearGradient(0,169,0,189);
  haze.addColorStop(0,'rgba(200,218,213,'+(fog*.54+.07)+')');
  haze.addColorStop(1,'rgba(205,219,220,0)');
  rect(haze,0,169,640,20);
  // Grazing light over the water, with a coherent moving path of glints.
  c.save();
  c.translate(sunX,169); c.scale(1.6,.65);
  const refl=c.createRadialGradient(0,0,0,0,0,90);
  refl.addColorStop(0,beam);refl.addColorStop(1,'rgba(237,209,196,0)');
  c.globalAlpha=gold*.44;rect(refl,-90,0,180,90);c.restore();
  const wash=t*(.96+wind*1.25);
  for(let i=0;i<23;i++){
    const q=(i+wash*.40)%23;
    const wave=new Path2D(), foam=new Path2D();
    for(let x=-3;x<=650;x+=5){
      const f=sin(x*.078+q*1.37-wash)+.47*sin(x*.164+q*3+wash*.52);
      const y=169+.13*q*q+.047*q*f*(1+wind);
      if(x===-3)wave.moveTo(x,y);else wave.lineTo(x,y);
      if(f<-.56){foam.moveTo(x,y);foam.lineTo(x+4,y-.07)}
    }
    c.globalAlpha=.07+.06*sin(i*3);
    stroke(deep,.1+q*.079,wave);
    c.globalAlpha=.16;stroke(pale,.09+q*.042,foam)
  }
  c.globalAlpha=1;
  // Preserve the original seeded sequence. Only motion and the sun
  // position change across frames, not the shape of the wave field.
  coast.glints??=Array.from({length:5*285},()=>{
    const d=r();
    return {d,x0:640*r(),speed:1.9+r()*.45,phase:r()*21,
      y0:169+72*d*d,width:.6+10*d*r(),spread:(12+d*115)*r()+8};
  });
  for(let layer=0;layer<5;layer++){
    const texture=new Path2D(),shine=new Path2D();
    for(let i=0;i<285;i++){
      const {d,x0,speed,phase,y0,width,spread}=coast.glints[layer*285+i];
      const x=x0+2.1*d*sin(wash+3*i), ph=wash*speed+phase;
      const rise=sin(ph), y=y0+(.15+d)*rise;
      const w=width*(1.25+cos(ph)*.68);
      texture.moveTo(x,y);texture.lineTo(x+w,y+.08);
      if(gold>0&&rise>.08&&Math.abs(x-sunX)<spread+6*sin(27*d+t)){
        shine.moveTo(x,y);shine.lineTo(x+w,y)
      }
    }
    c.globalAlpha=.12+layer*.038;stroke(layer%2===0?pale:shadow,.39+layer*.112,texture);
    if(gold>0){c.globalAlpha=gold*(.72+.05*layer);stroke(beam,.72+layer*.15,shine)}
  }
  c.globalAlpha=1;
  const sprite=coast.layer||(coast.layer=document.createElement('canvas'));
  const key=[light,dusk,snow].map(v=>Math.round(30*v)).join('/');
  if(sprite.colorKey!==key){
    sprite.width=1280;sprite.height=480;sprite.colorKey=key;
    c=sprite.getContext('2d');c.scale(2,2);
    seed=8735;
    const rust=tone([48,30,44],[162,51,34],[154,53,37]);
    const brick=tone([111,53,56],[246,105,66],[255,108,67]);
    const white=tone([99,120,152],[255,252,238],[255,217,165]);
    const cool=tone([37,49,74],[157,178,180],[151,120,125]);
    const roof=tone([15,21,35],[74,68,66],[70,48,53]);
    const glass=tone([255,200,125],[50,87,104],[255,198,97]);
    const grass=tone([16,29,42],[123,138,76],[117,80,54]);
    const sedge=tone([39,50,59],[206,188,112],[211,145,66]);
    const crag=tone([37,48,64],[222,198,161],[213,139,92]);
    const face=tone([18,37,56],[141,134,115],[139,86,75]);
    const cliff='M358 186L379 180L387 174L393 173L407 166L420 164L425 158L440 157L447 148L461 145L466 140L475 139L490 136L517 137L543 131L553 137L568 139L581 143L600 149L619 151L645 153V221L578 218L569 212L513 209L502 205L483 203L465 196L444 196L436 191L420 190L403 187L370 188Z';
    fill(grad(442,145,440,203,crag,face,deep),cliff);
    c.save();c.clip(new Path2D(cliff));
    for(let i=0;i<240;i++){
      const x=375+r()*300,y=137+r()*27,w=1+18*r(),slope=-3-r()*27;
      c.globalAlpha=r()*.56;
      fill([crag,face,shadow,white][i%4],'M'+x+' '+y+'l'+w+' -5 -4 12 '+slope+' 34 -7 18 2 -12Z')
    }
    c.globalAlpha=1;
    fill(grass,'M360 186L398 166L450 128L544 111L660 133V206L604 187L586 173L548 166L495 154L470 152L449 161L422 165L395 178Z');
    fill(tone([17,24,40],[65,89,58],[67,52,47]),'M473 147L532 145L558 142L584 154L634 160L646 196L585 180L550 159Z');
    c.save();c.clip(new Path2D('M350 185L410 153L450 114L640 100L645 188L572 160L473 151L444 160Z'));
    for(let i=0;i<720;i++){
      const x=380+270*r(),y=132+43*r();
      c.globalAlpha=.11+.30*r();
      oval(i%2?shadow:sedge,x,y,1+r()*10,.4+r()*2)
    }
    c.globalAlpha=snow*.75;rect(white,350,125,300,65);c.restore();c.restore();
    // Lighthouse, painted iron railings and lantern room.
    const tube='M481 140L488 67H510L517 140Z';
    fill(grad(481,0,516,0,white,white,cool),tube);
    c.save();c.clip(new Path2D(tube));
    const red=grad(482,0,515,0,brick,rust,rust,roof);
    fill(red,'M480 78Q498 81 516 77V95Q499 100 480 95ZM480 113Q498 117 516 112V131Q498 135 480 131Z');
    fill('rgba(4,21,45,.22)','M502 64L505 144H520V64Z');
    fill('rgba(255,230,174,.16)','M488 70L482 148H486L490 70Z');
    fill('rgba(10,24,35,.28)','M484 67H518L517 79L487 72Z');
    for(let i=0;i<160;i++)rect('rgba(11,24,32,.08)',481+r()*36,70+r()*66,.6+r()*3,.45);
    for(let i=0;i<3;i++){rect(roof,495-i,78+i*17,3.8,6);rect(glass,495.5-i,78.5+i*17,2,4.4)}
    rect(roof,490,128,6,12);rect(shadow,482,137,37,3.5);
    c.restore();
    fill(roof,'M482 62H516L510 69H488Z');
    rect(shadow,481,61,36,3);
    rect(roof,489,48,20,13);
    rect(glass,490,49,18,10);
    for(let x=493;x<509;x+=5)rect(shadow,x,48,.85,12);
    fill(roof,'M486 48Q493 42 498 40L499 36L501 40Q508 44 512 48Z');
    fill(rust,'M486 48Q494 41 499 40Q497 42 496 48Z');
    rect(shadow,498.5,31,1,11);oval(roof,499,34,1.8,1.8);
    rect(roof,486,47.5,26,1);rect(shadow,481,54,36,1);
    for(let x=481;x<=518;x+=4)rect(shadow,x,54,.7,7);
    function cottage(x,y,z){
      c.save();c.translate(x,y);c.scale(z,z);
      fill(white,'M0 0V-12L10 -22L20 -11V0Z');rect(cool,20,-11,29,11);
      fill(rust,'M10 -23H38L51 -11H19Z');line(brick,2,'M-2 -10L10 -23L20 -11');
      rect(roof,24,-26,4,8);rect(shadow,23,-26,6,2);
      rect(roof,8,-9,4,9);
      for(const x of [3,14,24,31,39,45])rect(glass,x,-8,2.4,4);
      c.restore()
    }
    cottage(518,143,.85);cottage(560,147,.56);
    for(let i=0;i<45;i++){
      const x=457+r()*145;
      oval(i%2?grass:sedge,x,143+Math.max(0,x-535)*.11+r()*2,r()*8,.6+r())
    }
    // Shingle, rocks and dark weathered bluffs.
    for(let i=0;i<95;i++){
      const x=339+r()*324,y=184+.00041*(x-350)**2+r()*10,w=(.4+r()**3*16);
      oval(shadow,x,y,w,w*.39);
      oval(i%2?face:deep,x-w*.21,y-w*.18,w*.74,w*.22)
    }
    c=ctx
  }
  c.drawImage(sprite,0,0,640,240);
  const darkness=min(1,(1-light)*1.3+fog*.75);
  const angle=cos(t*1.12), shine=Math.pow(max(0,sin(t*1.12)),14);
  if(darkness>.03){
    c.save();c.translate(499,54);
    const dist=angle*530, dy=sin(t*1.12)*22;
    const cone=grad(0,0,dist,dy,'rgba(255,224,151,.75)','rgba(255,246,193,0)');
    c.globalAlpha=darkness*.7*Math.abs(angle);
    fill(cone,'M0 -3L'+dist+' '+(dy-48)+'v90L0 3Z');
    c.globalAlpha=darkness;
    const flare=c.createRadialGradient(0,0,.4,0,0,14+shine*41);
    flare.addColorStop(0,'#fffada');flare.addColorStop(.24,'rgba(255,197,75,.48)');flare.addColorStop(1,'rgba(255,157,60,0)');
    rect(flare,-56,-56,112,112);oval('#fffbd1',0,0,3.6+shine*4,2.5);
    c.restore()
  }
  seed=4253;
  for(let i=0;i<4;i++){
    const breaking=new Path2D();
    for(let x=290;x<650;x+=1.2){
      const y=184+(x-325)**2*.00046+i*3.1+(1.45+wind)*sin(.059*x+i+wash)+sin(x*.27-wash)+r()*1.7;
      if(x<311+16*i||sin(x*.1+wash*.5)+r()>.9)breaking.moveTo(x,y);else breaking.lineTo(x,y)
    }
    c.globalAlpha=.52;stroke(pale,.9+wind*.6,breaking)
  }
  c.globalAlpha=1;
  if(storm<.65){
    c.save();c.translate(68+122*(1+sin(t*.037)),179+sin(t*2.7)*.7);c.rotate(.04*sin(t*1.47));
    fill(shadow,'M-14 -4L14 -5L9 0H-10Z');
    fill(pale,'M-2 -6L-1 -29L-12 -7ZM1 -6L0 -25L10 -7Z');
    rect(shadow,-1,-30,.6,25);
    for(let i=0;i<8;i++){
      c.globalAlpha=.28-.03*i;
      rect(pale,-9+sin(t*2+i)*3,i*1.8+1,19,1)
    }
    c.restore()
  }
  for(let i=0;i<5;i++){
    const x=(t*(19+i*.55)+227+[0,30,91,47,63][i])%770-32;
    const y=96+sin(t*.65+i*4)*6+18*sin(i*1.9+t*.17)+6*i;
    const size=4.5+sin(2.4*i)*2, flap=(sin(t*4.9+i)*.37+.4)*size;
    c.save();c.globalAlpha=.46+light*.44;c.translate(x,y);
    line(shadow,.9,'M'+(-size)+' '+(-flap)+'Q-1 '+(-flap-1.6)+' 0 0Q2 '+(-flap-1.4)+' '+size+' '+(-flap));
    c.restore()
  }
  const bank=tone([6,14,28],[62,84,49],[64,43,43]);
  fill(bank,'M0 206Q58 217 98 230L160 240H0ZM402 240Q492 228 543 204Q612 182 640 175V240Z');
  const blade=[shadow,deep,bank,tone([12,32,41],[125,132,73],[122,81,48]),tone([35,48,58],[198,170,96],[170,110,51])];
  seed=3319;
  const fringe=blade.map(()=>new Path2D()),heads=new Path2D();
  coast.grass??=Array.from({length:1020},(_,i)=>{
    const x=i<340?r()*165:406+r()*239;
    const y=(x<200?207+x*.227:241-(x-406)*.27)+r()*(x<200?38:9+(x-406)*.28);
    const h=3+18*(r()**3), tilt=.53*r(), index=Math.floor(r()*5);
    return {x,y,h,tilt,index};
  });
  for(const {x,y,h,tilt,index} of coast.grass){
    const lean=h*(wind*.61-.28+tilt+(.08+.17*wind)*sin(x*.067-t*2.5));
    const tuft=fringe[index];
    tuft.moveTo(x-.86,y);tuft.quadraticCurveTo(x,y-.63*h,x+lean,y-h);
    tuft.quadraticCurveTo(x+.8,y-.65*h,x+.93,y);tuft.closePath();
    if(h>15){heads.moveTo(x+lean,y-h);heads.ellipse(x+lean,y-h,.65,2.55,Math.atan2(lean,h)*1.3,0,TAU)}
  }
  fringe.forEach((g,i)=>{c.fillStyle=blade[i];c.fill(g)});
  c.fillStyle=snow>.3?pale:blade[4];c.fill(heads);
}
