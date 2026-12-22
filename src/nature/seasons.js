// Deciduous canopies, ground cover, the summer crop and autumn harvest
// change separately from the weather. No calendar month forces precipitation.
const months=[
 {frame:'winter',kelvin:-.45,grass:-.3,sat:.76,frost:.39,day:7.6,noon:12.3},
 {frame:'winter',kelvin:-.14,grass:.13,sat:.9,frost:.15,day:9.6,noon:12.4},
 {frame:'winter',kelvin:.16,grass:.79,sat:1.04,frost:0,day:11.9,noon:12.3},
 {frame:'spring',kelvin:-.13,grass:.18,sat:1.09,frost:0,day:14.3,noon:13.25},
 {frame:'spring',kelvin:.19,grass:.74,sat:1.14,frost:0,day:16.5,noon:13.1},
 {frame:'summer',kelvin:-.04,grass:.64,sat:1.045,frost:0,day:17.5,noon:13.2},
 {frame:'summer',kelvin:.14,grass:.05,sat:1.11,frost:0,day:16.9,noon:13.3},
 {frame:'summer',kelvin:.25,grass:-.31,sat:1.03,frost:0,day:15.1,noon:13.2},
 {frame:'autumn',kelvin:.09,grass:.53,sat:1.02,frost:0,day:12.8,noon:13.1},
 {frame:'autumn',kelvin:.34,grass:-.29,sat:1.12,frost:0,day:10.4,noon:12.95},
 {frame:'winter',kelvin:.1,grass:-.85,sat:1.1,frost:0,day:8.4,noon:11.96},
 {frame:'winter',kelvin:-.15,grass:-.25,sat:.98,frost:.06,day:7.1,noon:12.1}
];
const coverage={sunny:.035,'clear-night':.018,partlycloudy:.31,cloudy:.82,
 windy:.20,'windy-variant':.72,fog:.63,rainy:.84,pouring:.96,snowy:.71,'snowy-rainy':.79,hail:.89,
 'lightning-rainy':.955,lightning:.88,exceptional:1};
// Home Assistant provides the actual local solar phase. Without sun.sun,
// use the daylight curve of a typical Danish year in the HA time zone.
function seasonalState(s, state) {
  const {hour, hasSun, month}=state, weather=s.weather;
  const cal=months[month-1];
  if (!hasSun) {
    const offset=Math.abs(hour-cal.noon);
    s.solar=cos(PI*min(offset,24-offset,cal.day)/cal.day);
    s.night=weather==='clear-night' ? 1 : weather==='sunny' ? 0 : 1-smooth(-.32,.16,s.solar);
    s.dusk=exp(-(((s.solar-.08)/.31)**2));
  }
  s.month=month-1;
  s.cal=cal;
  s.cover=coverage[weather] ?? state.cloud;
  s.snow=weather==='snowy' ? 1 : weather==='snowy-rainy' ? .24 : 0;
  s.rain=({rainy:.77,pouring:1,'snowy-rainy':.42,'lightning-rainy':.87,exceptional:1,hail:.53})[weather] ?? 0;
  s.sun=(1-s.night)*(1-s.cover*.96);
  s.fog=weather==='fog' ? 1 : weather==='snowy' ? .21 : s.rain*.25+.045;
}

// Masks are specific to the camera position, so one mask suffices for all
// four photographs of a landscape. Store it with the card, not globally.
function surfaceMask(s,width,height) {
  const mask=make(width,height).getContext('2d',{alpha:false,willReadFrequently:true});
  mask.scale(width/1200,height/432);
  for (const [key,rgb] of [['ground','#f00'],['roofs','#ff0'],['shore','#00f'],['horizon','#004']]) {
    if (s[key]) {mask.fillStyle=rgb;mask.fill(s[key])}
  }
  return mask.getImageData(0,0,width,height).data;
}

// Feather the astronomical sky towards the horizon and use a colour key to
// keep the observatory's winter branches in front of the stars. Cache only
// the current season's matte, scaled to the actual WebP resolution.
function skyMatte(view,s,data,w,h) {
 const stars=s.theme==='observatory';
 const height=Math.round(h*215/360);
 const mask=make(w,height), ctx=mask.getContext('2d');
 const pixels=ctx.createImageData(w,height), zone=view.spatial;
 const refX=Math.round(w*41/1080);
 const depth=Math.round(h*(stars?13:6)/360), feather=Math.round(h*3/360);
 for(let y=0;y<height;y++) {
  const ref=(y*w+refX)*4;
  for(let x=0;x<w;x++){
   const j=(y*w+x)*4;
   if(zone[j+2]<10)continue;
   const u=x*1080/w;
   const fade=stars ? 1-smooth(423,740,u) : 1-smooth(566,811,u);
   const contrast=abs(data[j+1]-data[ref+1])+abs(data[j+2]-data[ref+2]);
   const branches=stars&&u>408 ? 1-smooth(14,79,contrast) : 1;
   const inside=y+depth<height && zone[j+4*w*depth+2]>9;
   const edge=inside ? 1 : .09+.86*(zone[j+4*w*feather+2]>9);
   pixels.data[j+3]=255*fade*branches*edge;
  }
 }
 ctx.putImageData(pixels,0,0);
 view.skyMask=mask;
 view.skyPainter ??= make(1200,260).getContext('2d');
 view.skyFrame=s.cal.frame;
}

// Recompute colour grading for weather, month and illumination changes only.
function gradeSeason(view,s) {
 const {night:n,cover:v,dusk:d,theme,cal,month,snow,rain}=s;
 const {naturalWidth:w,naturalHeight:h}=view.image;
 const spatial=view.spatial ??= surfaceMask(s,w,h);
 view.terrain ??= make(w,h);
 const tg=view.terrain.getContext('2d',{alpha:false,willReadFrequently:true});
 tg.drawImage(view.image,0,0);
 const f=tg.getImageData(0,0,w,h),a=f.data;
 if((theme==='glacier'||theme==='observatory') && view.skyFrame!==cal.frame)
   skyMatte(view,s,a,w,h);
 const snowImg=snow?tg.createImageData(w,h):null, white=snowImg?.data;
 const down=w*4;
 const fog=s.weather==='fog'?1:0,cold=snow>0?1:0;
 const sunLight=s.style ? .06*n+.12*max(0,s.solar) : .12*s.solar;
 const light=.95+sunLight+.07*(cal.day-12)/8-.26*rain-.16*s.storm-.09*v+.085*cold;
 const sat=cal.sat*max(.31,1.05-.33*n-.32*v-.28*cold);
 const temp=cal.kelvin+.59*d-.41*rain-.37*cold;
 const r=(light+.152*temp)*(1-.82*n),g=(light+.011*temp)*(1-.705*n),b=(light-.17*temp+.05*v)*(1-.471*n);
 const frost=cal.frost*(1-rain)*(1-.8*cold);
 const strength=cal.grass,sep=month===8?1:0;
 const hR=186*(1-.82*n),hG=205*(1-.71*n),hB=218*(1-.52*n);
 const bright=n*7+fog*9+cold*6;
 const warmWindows=['orchard','church','harbour','diner','steam','tram','pier','lighthouse','cabin','observatory'].includes(theme);
 const ink=s.style==='blue',blueTone=.83-.44*d-.18*cold;
 const paper=s.style==='retro' ? (1-.7*cold)*(1-.9*n) : 0;
 const hood=w*h*4*185/360, sign=w*h*4*171/360;
 for(let i=0;i<a.length;i+=4){
  const rr=a[i],gg=a[i+1],bb=a[i+2],Y=.255*rr+.65*gg+.095*bb;
  const land=spatial[i]/255,roof=spatial[i+1]/255,wet=spatial[i+2]/255,open=wet>.09;
  const veg=(!open&&!roof)?max(0,min(1,(gg-bb-2)*.027,(max(rr,gg)-bb-12)*.021,(245-Y)*.024))*strength:0;
  let R=Y+(rr-Y)*sat-veg*(sep?54:31);
  let G=Y+(gg-Y)*sat+veg*(sep?38:14);
  let B=Y+(bb-Y)*sat+veg*2;
  const highlight=land*(1-roof)*rain*max(0,(Y-86)*.38);
  const frostLight=frost*min(1.25,max(0,(Y-53)*.0085))*(open?0:.33+land*.68);
  R=(R+highlight+frostLight*(220-R))*r+bright*.56;
  G=(G+highlight+frostLight*(236-G))*g+bright;
  B=(B+highlight+frostLight*(249-B))*b+bright*1.72;
  if(ink){
   const u=blueTone*(1-.63*smooth(150,253,Y));
   R*=1-u*.21; G=G*(1-u*.018)+u*4; B=B*(1+u*.124)+u*6;
  }else if(paper){
   R=R*(1+.028*paper)+3*paper; G+=2.6*paper; B=B*(1-.052*paper)+6*paper;
  }
  if(s.style&&warmWindows&&rr>180&&gg>87&&bb<gg*.771&&rr>gg*1.13&&land<.4){
   const glow=.8*n*smooth(178,245,rr);R+=(rr-R)*glow;G+=(gg-G)*glow;B+=(bb-B)*glow;
  }else if(!s.style&&warmWindows&&rr>188&&gg>108&&bb<gg*.64&&rr>gg*1.23&&land<.4){
   const glow=.76*n;R+=(rr-R)*glow;G+=(gg-G)*glow;B+=(bb-B)*glow;
  }
  if(theme==='diner'){
   if(rr>52&&rr>1.8*gg&&rr>1.74*bb&&i>hood){R=blend(R,rr,.39);G*=.91;B*=.92;}
   if(rr>175&&gg<103&&gg<rr*.49&&i<sign){R+=n*.87*(rr-R); B+=n*.45*(bb-B);}
  }
  a[i]=R;a[i+1]=G;a[i+2]=B;
  if(!white)continue;
  // Accumulation favours upward-facing surfaces. Preserve local shadows,
  // rock texture, bark, windows, bare branches and open water.
  const under=i+down<a.length?a[i+down+1]:gg;
  const slope=min(1,max(0,(gg-under)*.033));
  const value=min(1,max(0,(Y-9)*.0102)), snowTone=.67+Y*.0019;
  const dust=(open?0:min(1, .07+value*.16+slope*.78));
  const u=min(.97,max(dust,land*(.46+.47*value+roof*.16)))*(open&&wet>.9?0:1);
  white[i]=blend(R,hR*snowTone+Y*.153*(1-n),u);
  white[i+1]=blend(G,hG*snowTone+Y*.147*(1-n),u);
  white[i+2]=blend(B,hB*snowTone+Y*.12*(1-n)+9,u);
  white[i+3]=255;
 }
 tg.putImageData(f,0,0);
 if(snow){
   view.snow ??= make(w,h);
   view.snow.getContext('2d',{alpha:false}).putImageData(snowImg,0,0);
 } else view.snow=null;
}
