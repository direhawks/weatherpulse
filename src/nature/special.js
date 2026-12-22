// Moving light, steam, glints and water are painted at the source of the effect.
// Long-running motions use scene time so they also work after a pause or seek.
function sparkle(g,x,y,r,a) {
 if(a<.006)return;
 g.save();g.globalCompositeOperation='screen';
 glow(g,x,y,r*1.6,r*1.6,'255,215,145',a*.8);
 glow(g,x,y,r*3.2,1.3,'255,230,167',a*.9);
 glow(g,x,y,1.8,r*1.48,'255,241,199',a*.94);
 glow(g,x,y,3,3,'255,255,255',a);g.restore();
}
function plume(g,s,x,y,scale,steam=false) {
 const {t,wind,night}=s;
 g.save();
 for(let i=0;i<42;i++){
  const p=fract(i*.618034+t*(.21+.08*rand(i))),u=p*(2-p);
  const reach=scale*(102+61*rand(i+9));
  const size=scale*(7+u*41*(.55+rand(i+3)));
  const xx=x+reach*p*(.13+1.81*wind)+scale*(2+u*13)*sin(t*1.3+i*.72);
  const yy=y-u*reach*(.94-.4*wind)+size*(rand(i+49)-.5);
  const flux=.4+.53*sin(7*p-2.75*t)**2;
  glow(g,xx,yy,size*1.19,size,steam?'236,241,249':'183,204,217',(.26+.22*steam)*flux*(1-p)**.8*(1-.39*night));
 }
 g.restore();
}
function softBeam(g,x,y,dx,dy,w,opacity,rgb){
 g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.globalCompositeOperation='screen';
 const l=Math.hypot(dx,dy), beam=g.createLinearGradient(0,0,l,0);
 for(const [d,a] of [[0,1],[.12,.76],[.54,.35],[1,0]])beam.addColorStop(d,'rgba('+rgb+','+a+')');
 for(let i=0;i<11;i++){
  let h=w*(.4+i*.076);
  g.globalAlpha=opacity*(1-.069*i)*.145;
  poly(g,[0,-6,l,-h,l,h,0,6],beam);
 }
 g.restore();
}
function pier(g,s) {
 const t=s.t;
 const brightness=bound(.13+s.night+.65*s.dusk+.15*s.cover);
 const x=956,y=142,r=114;
 const colors=['255,178,93','255,127,141','97,230,255','255,225,129'];
 g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<60;i++){
  let a=PI*2*i/60,cy=sin(a)*1.034,cx=cos(a);
  const k=.44+.56*(.5+.5*cos(a*3-t*3.6))**4;
  const col=colors[floor(i/15)];
  glow(g,x+cx*r,y+cy*r,14,14,col,k*brightness*.97);
  glow(g,x+cx*r,y+cy*r,3.8,3.8,'255,226,164',k*brightness);
  if(i%3===0)for(let j=1;j<=6;j++){
   let f=(j+1)/8;
   const amp=(.54+.46*sin(j*.95-t*4.5+a*3))*brightness;
   glow(g,x+cx*r*f,y+cy*r*f,4,4,col,amp*.94);
  }
 }
 glow(g,x,y,24,24,'255,130,48',brightness*.87);
 glow(g,x,y,8,8,'255,231,141',brightness);
 for(let i=0;i<72;i++){
  let x=405+i*11;
  const k=(.54+.37*sin(t*2.7+.42*i))*brightness;
  glow(g,x,272-x*.003,11,7,'255,171,91',k);
  glow(g,x,272-x*.003,4,4,'255,246,177',k);
 }
 g.restore();
}
function sail(g,s){
 const {t,wind}=s;
 const p=fract(t*(.017+.017*wind)+.27);
 const x=116+p*479,y=236+9*p+sin(t*2.6);
 g.save();g.clip(s.shore);g.translate(x,y);g.rotate(sin(t*1.76)*.074);
 g.globalAlpha=(1-.84*s.night)*(1-.64*s.fog);
 poly(g,[-14,0,14,-.7,10,2,-10,2],'#262e37');
 poly(g,[-2,-21,-1,-1,-12,-1],'#ffefe0');
 poly(g,[0,-18,11,-2,0,-1],'#f4fcfe');
 g.fillStyle='#fffbec';g.globalAlpha*=.3;
 for(let i=0;i<14;i++){
   let k=sin(i*33+t*3.6);g.fillRect(-i-24+k,i*.32+1,7+k*4,.65);
   g.fillRect(-6+k*2,i*.66+3,8-k*3,.53)
 }
 g.restore();
}
function lighthouse(g,s){
 const {t,rain,wind,night,dusk,fog}=s;
 const th=t*.86+.32,c=cos(th),q=sin(th);
 const strength=bound(.1+night*.96+dusk*.51+rain*.28+fog*.78);
 // The sweep is projected around a vertical axis with two opposing beams.
 for(let sign of [1,-1]){
   const len=sign*c*914;
   softBeam(g,822,49,len,sign*q*94+43,61+65*fog,strength*(.46+.2*sign*q)*min(1,abs(c)*3),'255,218,156');
 }
 const facing=abs(q)**21;
 sparkle(g,822,49,12+40*facing,strength*(.67+.33*facing));
 lamp(g,s,822,49,13);
 for(let x of [885,909])lamp(g,s,x,193,7);
 // Small breakers, foam bursts and wind-borne spindrift at the foot of the cliff.
 g.save();
 for(let j=0;j<7;j++){
  const phase=fract(.43*t+j*.754);
  const x=126+j*44+sin(j*3.1)*12;
  const y=324+j*5.25+3*sin(j);
  const r=sin(PI*phase);
  const power=(.36+.69*wind)*(.55+.4*rand(j));
  glow(g,x+phase*wind*44,y-24*r*power,r*46*power+1,24*r*power+1,'226,245,255',r*(.58-.39*night));
  for(let m=1;m<=19;m++){
    const seed=rand(m+j*112);
    const u=fract(phase+.12*seed);
    g.fillStyle='#e2f1ff';g.globalAlpha=(1-u)*r*(.55-.3*night);
    const rise=(u-u*u)*214*power*seed;
    g.fillRect(x+u*(wind*55+45*rand(6*m)-30),y-rise,1.6,1.3+seed*1.3);
  }
 }
 g.restore();
}
function waterfallCascade(g,s){
 const {t,night}=s,power=.33+s.rain*.13;
 const falls=[[924,151,-27,185,26],[948,152,-18,185,36],[984,149,-28,181,31],[1003,182,-16,151,12],[1068,178,-3,161,18],[1034,216,-7,119,13],[835,197,-66,129,15],[802,225,-57,106,11],[723,212,-59,65,21]];
 g.save();g.globalCompositeOperation='screen';
 g.strokeStyle='#d3f0ff';g.lineCap='round';
 for(const [x,y,drift,h,w] of falls){
  const pos=u=>(.24*u+.76*u*u)*h;
  // Free fall from a stone lip. Launch variations spread the strands.
  for(let i=0;i<86;i++){
    const a=rand(17*x+i),b=rand(721+i),c=rand(i*3+201);
    const p=fract(a+t*(.94+.41*c)),q=min(1,p+.018+.05*b);
    const x0=x+(b-.5)*w*1.48,d=drift+(c-.5)*w*.7;
    g.globalAlpha=power*(.35+.63*b)*(.96-night*.61)*sin(PI*p);
    g.lineWidth=.45+c*2.1;g.beginPath();g.moveTo(x0+d*p,y+pos(p));g.lineTo(x0+d*q,y+pos(q));g.stroke();
  }
  const vol=.75+.21*sin(x+t*2.7);
  glow(g,x+drift,y+h-5,w*1.86*vol,17*vol,'193,222,238',power*(.68-.45*night));
 }
 for(let i=0;i<68;i++){
   const a=rand(i+71),p=fract(a+t*(.38+.32*rand(i+4)));
   const x=712+a*391+p*(s.wind*98+13);
   const size=8+p*37;
   glow(g,x,339-39*p+4*sin(11*i+t),size*1.3,size*.7,'205,232,248',.081*(1-p)*(1-.52*night));
 }
 g.restore();
}
let stardust;
// Wide field with an inclined dust lane, two luminous arms, and a field of
// unresolved stars. The sky turns slowly behind the mountain silhouette.
function astro(g,s){
 if(!stardust){
   stardust=make(1536,426);
   const p=stardust.getContext('2d');
   let seed=127341;
   const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const c=p.createImageData(1536,426),pixels=c.data;
   const cells=Float32Array.from({length:65536},()=>random());
   function fbm(x,y){
     let sum=0;
     for(let f=.009,w=.45;w>.012;f*=2.02,w*=.63){
       const u=x*f,v=y*f;
       const a=floor(u),b=floor(v),j=a&255,l=(a+1)&255;
       const d=(b&255)*256,e=((b+1)&255)*256;
       const i=smooth(0,1,u-a),t=smooth(0,1,v-b);
       sum+=w*blend(blend(cells[d+j],cells[d+l],i),blend(cells[e+j],cells[e+l],i),t)
     }
     return sum;
   }
   for(let y=0;y<426;y++){
    for(let x=0;x<1536;x++){
     let f=fbm(x,y),u=x-591-.94*y+86*(f-.5)+26*sin(.015*y);
     const band=exp(-((u/182)**2));
     const filaments=fbm(1.7*x-300,y*.7);
     const dust=1-.91*exp(-(((u-29+72*filaments)/24)**2));
     let arms=(.35+.81*exp(-((u/74)**2)))*band*dust;
     let amplitude=arms*(.45+.70*exp(-(((196-y)/151)**2)))*(f*.79+.68*filaments)*(.6+random()*.48);
     let k=(y*1536+x)*4;
     pixels[k]=86*amplitude+13*band;
     pixels[k+1]=80*amplitude+10*band;
     pixels[k+2]=92*amplitude+26*band;
     pixels[k+3]=255;
    }
   }
   p.putImageData(c,0,0);
   for(let i=0;i<13700;i++){
    const y=426*random(),x=i<10000?591+.94*y+310*(random()+random()-1):1536*random();
    const z=random()**7,r=.36+z*.91;
    p.fillStyle=i%8===0?'#ffe9c9':'#d9eaff';p.globalAlpha=.16+random()*.7;
    p.fillRect(x,y,r,r);
   }
 }
 g.save();
 g.globalCompositeOperation='screen';
 const a=s.night*(1-s.cover)**1.8;
 g.globalAlpha=a*.98;g.drawImage(stardust,-223+42*sin(s.t*.027),-55+25*cos(s.t*.031));
 const p=fract((s.t+.25)/7.4),q=(p-.15)/.1;
 if(q>0&&q<1&&!s.still){
  const x=628-328*q,y=6+117*q;
  const strip=g.createLinearGradient(x,y,x+148,y-56);
  strip.addColorStop(0,'#ffffff');strip.addColorStop(1,'#c7e7ff00');
  g.globalAlpha=sin(PI*q)*a;poly(g,[x,y-1,x+148,y-56,x,y+1],strip);
  glow(g,x,y,7,5,'193,218,255',1);
 }
 g.restore();
}
let noiseTile;
function grain(g,s){
 if(!noiseTile){
  noiseTile=make(320,180);
  const c=noiseTile.getContext('2d'),im=c.createImageData(320,180);
  for(let i=0;i<im.data.length;i+=4){
   const b=rand(i*3+1)*255;im.data[i]=im.data[i+1]=im.data[i+2]=b;im.data[i+3]=255;
  }
  c.putImageData(im,0,0);
 }
 g.save();
 g.globalAlpha=.061;g.globalCompositeOperation='soft-light';
 const xo=floor(s.t*15)*57%320,yo=floor(s.t*15)*91%180;
 for(let y=-yo;y<432;y+=180)for(let x=-xo;x<1200;x+=320)g.drawImage(noiseTile,x,y);
 g.restore();
}
function diner(g,s){
 const {t,night,dusk,rain,cover}=s;
 const lux=bound(.1+night+.59*dusk+.23*cover);
 const light= .893+.107*sin(1.82*t)+.028*sin(22*t);
 g.save();g.globalCompositeOperation='screen';
 for(const [x,y] of [[612,231],[665,221],[787,200],[810,198],[851,193],[889,187],[956,190],[1065,198],[1074,198],[1153,194]]){
  glow(g,x,y,33,33,'255,133,33',.55*light*lux);glow(g,x,y,10,9,'255,204,69',lux*light);
 }
 glow(g,742,60,55,50,'255,107,39',.47*lux);
 for(let i=0;i<10;i++){
   let a=i*PI/5;
   let k=(.54+.43*cos(t*3-a*2))*lux;
   glow(g,740+45*sin(a),60+45*cos(a),10,10,'255,178,83',k);
 }
 sparkle(g,740,60,11+4*sin(3*t),lux);
 g.lineCap='round';
 for(let i=0;i<3;i++){
   g.lineWidth=[25,9,3.8][i];g.globalAlpha=lux*light*[.09,.21,.6][i];
   g.strokeStyle=i===2?'#ff8b67':'#ff2a39';g.beginPath();g.moveTo(683,160);
   g.quadraticCurveTo(915,99,1088,124);g.stroke();
 }
 for(const x of [690,791]){
  glow(g,x,282,23,20,'255,183,68',.65*lux);
  glow(g,x,282,9,9,'255,241,199',.82*lux);
  softBeam(g,x,282,-187,107,35,lux*(.125+.14*rain),'255,219,140');
 }
 const k=sin(.94*t);
 sparkle(g,690,311,15,max(0,k)**30*(.4+.56*s.sun));
 for(const [x,y] of [[485,354],[586,343],[684,374],[793,382],[958,381]]){
  const shine=.23*lux*(1+rain)*(.86+.14*cos(t*1.7+x));
  glow(g,x,y,13+17*rain,82,'255,167,54',shine);
 }
 g.restore();
}
function special(g,s) {
 const {t,theme,night,dusk,rain,cover,wind}=s;
 const lux=bound(.1+night+.59*dusk+.23*cover+.20*rain);
 if(s.style==='retro')grain(g,s);
 switch(theme) {
 case 'diner':
  diner(g,s);
  break;
 case 'steam':
  plume(g,s,848,45,.63,true);
  // A pair of cylinder drain cocks vent low steam across the ballast.
  for(let i=0;i<28;i++){
    const u=fract(t*.57+rand(551+i)),f=sin(PI*u);
    const steamX=729+u*(93*wind-79)+17*sin(u*6.28+i*3.4);
    glow(g,steamX,324+sin(u*3.9)*30-28*u,10+u*52,11+u*28,'235,238,235',.29*f*(.7+.3*sin(t*2.7-u*4)));
  }
  for(const [x,y] of [[807,246],[953,246],[868,105],[973,121],[1164,70]])lamp(g,s,x,y,15);
  for(let x of [807,953])softBeam(g,x,246,52,174,45,lux*(.3+s.fog*.5),'255,223,150');
  break;
 case 'camper':
  if(!s.storm&&wind<.74&&night<.98)sail(g,s);
  sparkle(g,824,275,14,s.sun*max(0,sin(t*1.6))**17);
  for(let x of [965,1018,1097])glow(g,x,175,25,26,'255,172,78',.6*night);
  break;
 case 'tram':
  lamp(g,s,871,301,17);
  softBeam(g,871,301,105,143,50,lux*.66,'255,223,150');
  glow(g,935,411,34,58,'255,188,77',lux*(.25+.32*rain));
  for(let j=0;j<4;j++)glow(g,775+17*j,248,14,32,'255,181,81',.59*lux);
  for(const [x,y] of [[517,246],[546,210],[609,198],[621,242],[662,193],[714,233],[213,274],[470,259]])lamp(g,s,x,y,7);
  break;
 case 'pier':
  pier(g,s);
  break;
 case 'lighthouse':
  lighthouse(g,s);
  break;
 case 'cabin':
  for(const [x,y] of [[871,200],[902,199],[923,198],[952,199],[968,203],[918,147],[1067,197]]){
   const f=.89+.09*sin(t*5+x)+.045*sin(t*14);
   glow(g,x,y,23,29,'255,171,62',lux*.6*f);glow(g,x,y,52,59,'255,109,32',lux*.34*f);
  }
  if(s.month<4||s.month>8)plume(g,s,965,73,.74);
  break;
 case 'glacier':
  if(!s.storm){
   for(let j=0;j<5;j++){
    const v=max(0,cos(t*(1.15+.09*j)+5.04*j))**22;
    sparkle(g,[789,577,838,278,872][j],[144,182,117,166,135][j],12,(1-.9*cover)*v*(.94-.7*night));
   }
  }
  break;
 case 'waterfall':
  waterfallCascade(g,s);
  break;
 case 'observatory':
  for(let x of [863,914,971,1039])lamp(g,s,x,211,12);
  break;
 }
}
