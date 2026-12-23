// Fixed 1200 by 432 scene coordinates. Masks keep the sky and the waves
// behind vegetation, piers, cliffs and buildings.
const landscapes = {
  dunes: {seed:4, mist:0.08, sky:.428,water:.428,shine:.816,
  horizon:'M0 0H1200V172L1133 151L1120 179H181L145 184L78 172L0 170Z',
  shore:'M205 188H1083L871 268L700 281L595 263L321 224Z'},
  autumn: {seed:5, mist:0.47, sky:.06,water:.44,shine:.48,
  shore:'M0 189L934 189L989 210L1137 221L1083 254L996 295L1073 337L1012 334L826 237L784 237L784 210L766 209L765 233L698 236L698 209L679 210L679 247L806 432H0Z'},
  lofoten: {seed:6, mist:0.12, sky:.4,water:.672,shine:.42,
  horizon:'M0 0H1200V85L1178 81L1156 115L1126 113L1054 57L1018 53L995 63L921 25L893 52L862 61L814 95L776 149L697 190L621 162L587 169L553 174L484 214L419 189L368 224L329 265L301 277L266 228L210 221L176 244L126 219L112 228L71 204L31 174L0 193Z',
  shore:'M0 288L477 288L661 319L867 333L893 339L899 349L1010 351L1090 380L1200 392V432H0Z'},
  faroe: {seed:8, mist:0.3, sky:.34,water:.517,shine:.21,
  horizon:'M0 0H812L743 37L592 26L572 43L537 100L475 115L449 147L382 165L341 227L279 222L162 191L144 221L0 222Z',
  shore:'M0 225L362 228L466 242L410 264L447 305L604 321L551 365L809 387L761 432H0Z'},
  orchard: {seed:0, sky:0.22, water:1, shine:0.45, focus:73, fogBase:293, mist:0.14, boltX:535,
    horizon: 'M270 0H770L741 91L664 116L570 133L393 152L252 136Z',
    roofs: 'M666 219L766 90L821 80L818 106L843 101L841 82L933 67L1096 108L1153 187L999 191L938 196L875 202L895 177L874 142L846 145L835 181L862 200Z',
    ground: 'M0 316L209 308L454 314L568 297L685 293L736 339L874 322L1064 308L1200 338V432H0Z'},
  boathouse: {seed:1, sky:0.248, water:0.625, shine:0.66, focus:72, fogBase:270, mist:0.42, boltX:492,
    horizon: 'M169 0H720L620 108L446 125L296 115L100 130Z',
    shore: 'M63 271H579L574 309L717 311L727 335L853 338L881 312L999 326L1200 340V432H64Z',
    roofs: 'M852 175L890 174L931 210H1042L1003 174Z M588 286H833V294H588Z',
    ground: 'M713 258L816 256L855 296L978 268L1068 261L1200 229L1200 324L968 308L885 296L813 279L710 277Z'},
  windmill: {seed:2, sky:0.59, water:1, shine:0.43, focus:67, fogBase:265, mist:0.1, boltX:485,
    horizon: 'M0 0H1200V52L997 72L951 201L898 201L862 99L816 152L728 141L523 241L397 264H0Z',
    ground: 'M0 275H460L690 273L874 254L1200 265V432H0Z'},
  bridge: {seed:3, sky:0, water:0.647, shine:0.68, focus:67, fogBase:280, mist:0.25,
    shore: 'M741 276H924L924 309L1015 319L973 347L1044 427L516 434L566 386L629 385L657 351L703 327Z',
    roofs: 'M534 142Q824 4 1103 133L1061 147Q813 58 538 164Z',
    ground: 'M0 198L307 187L425 237L547 254L657 289L552 345L464 401L434 432H0Z M1020 318L1200 238V432H1075Z'},
  cliffs: {seed:4, sky:0.453, water:0.474, shine:0.302, focus:55, fogBase:213, mist:0.07, boltX:287,
    horizon: 'M0 0H300L370 110L494 159L462 200H0Z',
    shore: 'M0 207H448L442 232Q675 294 594 343L485 432H0Z',
    ground: 'M495 432Q688 386 825 325L993 257L1200 205V432Z'},
  church: {seed:5, sky:0.318, water:0.787, shine:0.26, focus:69, fogBase:330, mist:0.17, boltX:476,
    horizon: 'M0 0H1200V108L924 117L889 18L868 97L681 31L585 68L512 160L447 179L397 211L353 194L263 183L137 123L0 96Z',
    shore: 'M0 339H404L393 358L921 384L1200 403V432H0Z',
    roofs: 'M888 163L984 164L1000 193L1008 196L1046 220L991 218L895 220L873 211Z',
    ground: 'M400 343L625 278L828 258L1068 268L1200 222V399Z'},
  pond: {seed:6, sky:0.18, water:0.769, shine:0.5, focus:69, fogBase:322, mist:0.22, boltX:701,
    horizon: 'M485 0H1200V46L983 60L963 2L950 41L767 57L620 94Z',
    shore: 'M0 334H611L717 350L1200 352V432H339L259 377L0 358Z',
    roofs: 'M870 116L965 77L1066 112L1029 123L943 113L899 124Z M859 162L965 134L1070 162L1027 171L953 165L886 174Z M845 215L970 189L1078 217L1022 229L957 218L880 226Z',
    ground: 'M660 289L778 284L928 315L1200 273V346H670Z M0 360L256 382L349 432H0Z'},
  beeches: {seed:7, sky:0, water:1, shine:0.88, focus:68, fogBase:249, mist:0.21,
    ground: 'M0 332L400 320L638 285L841 264L1026 288L1200 257V432H0Z'},
  harbour: {seed:8, sky:0.675, water:0.71, shine:0.23, focus:64, fogBase:309, mist:0.08, boltX:193,
    horizon: 'M0 0H599L475 132L385 280H0Z',
    shore: 'M0 308H229L147 330L586 354L642 368L662 394L784 409L829 369L968 390L994 432H0Z',
    roofs: 'M509 252L534 207L633 207L661 179L729 178L763 239L699 241L658 184L624 248Z M979 172L1002 126L1200 126V202H1046L1004 131Z M801 309L1043 339L1032 353L796 324Z',
    ground: 'M1028 432L1070 337L1200 210V432Z M190 323L367 290L562 301L590 333Z'},
  oak: {seed:9, sky:0.68, water:1, shine:0.311, focus:72, fogBase:309, mist:0.19, boltX:450,
    horizon: 'M0 0H790L661 82L519 208L556 312H0Z',
    ground: 'M0 419L365 384L673 356L817 352L941 342L1022 350L1200 318V432H0Z'},
  diner: {seed:0, style:'retro', sky:0.36, water:1, shine:0.268, focus:74, fogBase:277, mist:0.067, boltX:292, moon:[251,74],
    horizon: 'M41 0H636L512 46L438 136L393 157L223 129L85 146Z',
    roofs: 'M546 205L678 160L686 176L563 220Z M676 146Q834 84 974 103L1083 112L1083 124Q864 114 675 160Z M791 256Q820 211 895 215L951 221L984 240L939 232Q840 213 815 247Z M669 271L810 249L807 264L674 278Z M992 264L1095 260L1094 268L994 272Z',
    ground: 'M0 316L173 294L359 291L443 313L667 334L704 365L862 366L932 353L1200 356V432H0Z'},
  steam: {seed:1, style:'retro', sky:0.14, water:1, shine:0.6, focus:70, fogBase:252, mist:0.14, boltX:742, lightShaft:[680,-9],
    horizon: 'M600 0H825L813 63L768 105L690 65L592 84Z',
    roofs: 'M938 168L1036 67L1200 4V88L992 152Z M788 271H942V277H790Z M642 151L740 122L698 145L536 217Z',
    ground: 'M0 315L319 278L430 284L474 318L772 432H0Z M460 315L937 378L1200 421V432H803Z M961 300L1200 311V342L948 326Z'},
  camper: {seed:2, style:'retro', sky:0.455, water:0.497, shine:0.29, focus:75, fogBase:205, mist:0.08, boltX:299, moon:[234,92], lightShaft:[592,-24],
    horizon: 'M0 0H427L334 52L391 118L540 161L302 178L233 191L217 217L167 211L128 175L0 108Z',
    shore: 'M181 216H253L525 225L472 264L390 267L281 293L191 291Z',
    roofs: 'M764 143L790 126L903 116L1080 123L1113 141L961 133Z M713 321L843 324L900 318L879 332H774Z M512 310L574 260H595L547 323Z M617 319L663 264H696L655 329Z',
    ground: 'M0 315L226 307L453 280L499 337L702 395L753 348L872 352L917 378L1111 346L1200 322V432H0Z'},
  tram: {seed:3, style:'retro', sky:0.47, water:0.7, shine:0.3, focus:71, fogBase:299, mist:0.116, boltX:374, lightShaft:[526,-3],
    horizon: 'M205 163L395 101L690 0L850 0L814 47L703 69L600 151L510 190L479 133L445 211L353 227L261 233Z',
    shore: 'M220 303L400 304L458 317L420 368L286 352L216 384L181 351L220 331Z',
    roofs: 'M760 219L796 194L889 191L913 211H844Z M442 215L488 178L532 168L554 139L743 47L666 121L630 142L550 172L488 213Z',
    ground: 'M0 404L248 388L495 341L567 344L612 322L749 321L791 367L915 369L930 320L1200 348V432H0Z'},
  pier: {seed:4, style:'retro', sky:0.46, water:0.699, shine:0.617, focus:77, fogBase:290, mist:0.085, boltX:646, lightShaft:[427,-26],
    horizon: 'M654 0H1200V197L1114 212L1079 208L1086 120L1030 32L954 10L890 26L838 98L842 214L785 216L737 137L632 179L485 162L526 108L588 118Z',
    shore: 'M286 301L1200 299V432H682L622 392L534 395L380 358L300 326Z',
    roofs: 'M344 287L1200 275V287L360 298Z M751 241L783 213H848L884 239Z M650 237L696 193L696 216Z',
    ground: 'M0 318L214 303L492 391L586 406L632 387L692 432H0Z'},
  lighthouse: {seed:5, style:'blue', sky:0.477, water:0.531, shine:0.241, focus:74, fogBase:240, mist:0.19, boltX:425, moon:[238,113],
    horizon: 'M0 0H838L792 56L790 166L586 183L390 199L196 229H0Z',
    shore: 'M0 228L167 228L228 241L485 251L357 266L310 287L154 311L139 329L230 323L402 357L345 376L284 391L226 378L157 376L113 406V432H0Z',
    roofs: 'M862 177L887 137L946 132L929 168Z M792 33L822 13L843 34Z',
    ground: 'M405 421L439 321L514 295L631 258L802 209L923 216L1200 224V432H258Z M373 259L532 232L650 231L574 243L404 269Z'},
  cabin: {seed:6, style:'blue', sky:0.39, water:0.638, shine:0.336, focus:70, fogBase:287, mist:0.3, boltX:455, lightShaft:[547,-14],
    horizon: 'M265 70L505 64L608 0H785L654 183L541 174L409 163L301 176Z',
    shore: 'M19 275H540L542 314L766 325L1017 355L956 432H0Z',
    roofs: 'M804 241L896 23L927 34L826 237Z M908 27L1024 221L1083 199L1084 175L1007 174L973 93Z M548 289H741V300H553Z',
    ground: 'M641 280L797 234L999 222L1200 205V432H954L1019 338L774 315L742 296Z'},
  glacier: {seed:7, style:'blue', sky:0.213, water:0.427, shine:0.362, focus:65, fogBase:282, mist:0.245, boltX:478,
    horizon: 'M0 0H906V66L802 57L730 92L579 66L487 111L390 112L207 66L99 97L0 103Z',
    shore: 'M217 186H321L447 196L526 186L666 191L685 207L938 214L880 307L732 320L608 307L523 295L439 306L228 261Z',
    ground: 'M0 278L259 275L418 294L464 320L529 293L644 320L917 303L1014 365L1200 333V432H0Z'},
  waterfall: {seed:8, style:'blue', sky:0, water:0.77, shine:0.783, focus:68, fogBase:296, mist:0.21, lightShaft:[877,-5],
    shore: 'M708 338L785 331L899 344L1005 343L1200 352V432H890L717 392Z',
    ground: 'M0 181L243 213L497 238L631 301L697 312L674 377L848 432H0Z M698 165L912 136L893 158L756 199Z M911 137L1067 106L1200 97V142L999 139Z'},
  observatory: {seed:9, style:'blue', sky:0.55, water:1, shine:0.233, focus:77, fogBase:207, mist:0.15, boltX:386,
    horizon: 'M0 0H840V142L696 233L578 225L441 244L346 239L190 249L93 245L0 256Z',
    roofs: 'M858 152Q916 18 1026 117Q940 65 858 152Z M861 175H1050V183H860Z',
    ground: 'M0 423L235 377L425 351L762 286L998 265L1198 228V432H0Z'}
};
const {sin,cos,min,max,exp,PI,floor,abs}=Math;
const fract=n=>n-floor(n), rand=j=>fract(sin(125.38*j+2.831)*42934.34);
const bound=(n,l=0,h=1)=>max(l,min(h,n)),blend=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const u=bound((x-a)/(b-a));return u*u*(3-2*u)};
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
for(const loc of Object.values(landscapes)) for(const key of ['shore','horizon','roofs','ground'])if(loc[key])loc[key]=new Path2D(loc[key]);
function glow(g,x,y,w,h,rgb,a){
 if(a<=.001)return;
 g.save();g.translate(x,y);g.scale(w,h);
 const v=g.createRadialGradient(0,0,0,0,0,1);
 for(const [k,f] of [[0,1],[.18,.69],[.45,.29],[.74,.073],[1,0]])v.addColorStop(k,'rgba('+rgb+','+bound(a*f)+')');
 g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore();
}
function poly(g,p,fill){g.fillStyle=fill;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
// Reusable periodic, multi-octave density maps for advancing fog fronts and cumulus.
function turbulence(w,h){
 const img=make(w,h),c=img.getContext('2d'),d=c.createImageData(w,h),a=d.data;
 const map=new Float32Array(w*h);
 for(let o=0;o<7;o++){
  const nx=4<<o, ny=2<<o, gain=.63**o*.407;
  const samples=Float32Array.from({length:nx*ny},(_,i)=>rand(1031*o+93+i));
  for(let y=0;y<h;y++){
   let v=y/h*ny,j=floor(v);v-=j;v=v*v*(3-2*v);
   const p=j*nx,q=(j+1)%ny*nx;
   for(let x=0;x<w;x++){
    let u=x/w*nx,i=floor(u),k=(i+1)%nx;u-=i;u=u*u*(3-2*u);
    map[x+y*w]+=gain*blend(blend(samples[p+i],samples[p+k],u),blend(samples[q+i],samples[q+k],u),v);
   }
  }
 }
 return (col,lo,hi,softY)=>{
  for(let i=0;i<map.length;i++){
   const v=map[i], k=4*i, m=(i/w|0)/h, f=softY?sin(PI*m)**1.5:1;
   a[k]=col[0];a[k+1]=col[1];a[k+2]=col[2];a[k+3]=255*smooth(lo,hi,v)*f;
  }
  c.putImageData(d,0,0);const tmp=make(w,h);tmp.getContext('2d').drawImage(img,0,0);return tmp;
 };
}
const [haze, clouds, shade] = (() => {
 const density = turbulence(600,180);
 return [
   density([224,236,240],.22,.85,true),
   density([245,249,250],.43,.75,true),
   density([18,37,56],.36,.74,true)
 ];
})();
function drift(g,img,t,y,w,h,opacity){
 if(opacity<.002)return;
 const x=fract(t/w)*w;
 g.save();g.globalAlpha=bound(opacity);for(let left=x-w;left<1200;left+=w)g.drawImage(img,left,y,w,h);g.restore();
}
const moonX = {windmill:424,cliffs:206,church:333,harbour:233,oak:337};
const canopyLight = {orchard:503,boathouse:581,bridge:1052,pond:712,beeches:1124};
// Star positions and the skyline are fixed for the lifetime of a view.
function visibleStars(g,s,matte){
 const stars=[];
 g.save();
 g.resetTransform();
 g.lineWidth=24; // retain the full halo and antialiased edge
 g.lineJoin='round';
 for(let j=0;j<320;j++){
  const d=rand(j+71),x=rand(j+100)*1200,b=rand(j+7347)*(s.style?275:255);
  if(matte || g.isPointInPath(s.horizon,x,b) || g.isPointInStroke(s.horizon,x,b))
   stars.push({j,d,x,b,r:.54+1.6*d*d});
 }
 g.restore();
 return stars;
}
function atmosphere(g,s,view){
 const {theme,t,night,dusk,wind,cover,sun}=s;
 const tx=t*((s.style?11:14)+wind*57),y=432*s.sky;
 if(s.horizon){
  const base=g, matte=view.skyMask;
  if(matte){g=view.skyPainter;g.clearRect(0,0,1200,260)}
  g.save();if(!matte)g.clip(s.horizon);
  if(night>(s.style?.1:.15) && cover<(s.style?.84:.83)){
   g.save();g.globalCompositeOperation='screen';
   g.fillStyle='#fffcf4';
   view.stars ??= visibleStars(g,s,matte);
   for(const {j,d,x,b,r} of view.stars){
    g.globalAlpha=bound((.3+.23*sin(t*(.67+d)+j)+.5*d)*night*(1-cover));
    g.fillRect(x,b,r,r);
    if(j%42===11)glow(g,x,b,7,7,'167,207,255',.5);
   }
   if(theme==='lofoten'||((theme==='church'||theme==='glacier') && (s.month<3||s.month>8))) aurora(g,s);
   if(theme==='observatory')astro(g,s);
   if((!s.cal&&theme!=='lofoten')||moonX[theme]||s.moon) {
    const x=s.moon?.[0] ?? moonX[theme] ?? (theme==='faroe'?267:343+438*s.arc);
    const b=s.moon?.[1] ?? (theme==='church'?53:86);
    g.globalAlpha=night*(1-cover);
    glow(g,x,b,117,117,'168,209,255',.6);
    g.fillStyle='#f0f9ff';g.beginPath();g.arc(x,b,15,0,2*PI);g.fill();
   }
   g.restore();
  }
  const bank=s.cal ? max(172,y+46) : theme==='dunes'?max(220,y+46):260;
  drift(g,shade,tx*.67,-bank*.49,1230,bank*1.72,s.style?.05+cover*.54:.09+cover*.61);
  drift(g,clouds,tx*.9+530,-bank*.45,1100,bank*1.45,((s.style?.083:.065)+cover*.24)*(1-night*.81));
  drift(g,shade,tx*1.8-235,-bank*.53,1360,bank*1.25,cover*cover*.59);
  if((s.cal ? (moonX[theme]||s.moon) && theme!=='church' : theme!=='lofoten') && sun>.08){
   const sx=s.shine*1200;
   const sy=s.cal ? y-17-max(0,s.solar)*(.82+s.cal.day*.035)*149 : y-27-max(0,s.solar)*135;
   const gold='255,202,127';
   g.globalCompositeOperation='screen';
   glow(g,sx,sy,272,151,gold,sun*.55*(.23+dusk));
   if(theme==='dunes'||(s.cal&&dusk>.15)){
    glow(g,sx,sy,69,57,'255,224,151',sun*.85);
    g.globalAlpha=sun*.9;
    g.fillStyle='#ffefbf';g.beginPath();g.arc(sx,sy,14,0,2*PI);g.fill();
   }
  }
  g.restore();
  if(matte){
   g.save();g.globalCompositeOperation='destination-in';g.drawImage(matte,0,0,1200,260);g.restore();
   g=base;g.save();if(night>.2)g.globalCompositeOperation='screen';g.drawImage(view.skyPainter.canvas,0,0);g.restore();
  }
 }
 if(theme==='faroe'||canopyLight[theme]||s.lightShaft){
  const x=s.lightShaft?.[0]??canopyLight[theme]??180,b=s.lightShaft?.[1]??(s.cal?-26:86);
  const k=(s.cal && !['bridge','beeches','waterfall'].includes(theme) ? (s.style?.12:.106) : .28)*sun;
  g.save();g.globalCompositeOperation='screen';
  glow(g,x,b,346,324,'255,234,184',k*1.45);
  for(let j=0;j<15;j++){
   const p=j*1.48+189,m=s.cal?-.78:.54;
   const x0=x+130*(rand(p)-.5),x1=x0+(m+.6*rand(2*j)-.31+.075*sin(t*.27+j))*371;
   const w=17+76*rand(7*j+2),end=280+108*rand(p+12);
   const beam=g.createLinearGradient(x0,b,x1,end);
   const a=k*(.34+.24*sin(j*12.7+t*.96)+.25*sin(t*.34+j));
   beam.addColorStop(0,'rgba(255,235,184,'+bound(a)+')');beam.addColorStop(1,'#fff5cd00');
   for(let n=1;n<=6;n++){
    const r=1.28*w*n/6;g.globalAlpha=.175;
    poly(g,[x0-6,b,x0+6,b,x1+r,end,x1-r,end],beam);
   }
  }
  g.restore();
 }
 if(s.shore){
  g.save();g.clip(s.shore);paintWater(g,s);g.restore();
 }
}
function aurora(g,s){
 const t=s.t;
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<2;j++){
  const layer=j===1;
  for(let x=0;x<1200;x+=2){
    let u=x/1200,p=5.81*u+t*.18+j*2;
    const base=s.theme==='glacier'
     ? 55+19*sin(p)+17*sin(p*2.52+t*.37)+8*cos(5.5*p-t*.42)+j*31
     : 78+36*sin(p)+25*sin(p*2.52+t*.37)+12*cos(5.5*p-t*.42)+j*38;
    const a=bound((.57+.26*cos(.89*p+2.2)+.18*sin(p*2.8))*(.76+.15*sin(.16*x+t*2)+.12*sin(x*.69+t*2.7)));
    const h=87+42*cos(p*2.3)+26*a;
    g.globalAlpha=a*(layer?.43:.87)*s.night*(1-s.cover)*(s.theme==='glacier'?.89:1);
    const grad=g.createLinearGradient(0,base+8,0,base-h);
    grad.addColorStop(0,'#52e8a000');grad.addColorStop(.18,layer?'#4ed2dc99':'#63ffbbdf');
    grad.addColorStop(.56,layer?'#7973f6ad':'#38d9ada9');grad.addColorStop(1,'#a959ee00');
    poly(g,[x,base+8,x+2.1,base+8,x+2.1+h*.24,base-h,x+h*.24,base-h],grad);
  }
 }
 g.restore();
}
function lamp(g,s,x,y,r){
 const v=bound(.1+.84*s.night+.44*s.dusk+.18*s.cover);
 g.save();g.globalCompositeOperation='screen';
 glow(g,x,y,r*3.4,r*3.5,'255,126,37',v*.42);glow(g,x,y,r,r,'255,173,57',v*.85);
 glow(g,x,y,r*.54,r*.57,'255,235,128',v*.85);g.restore();
}
function mist(g,s){
 const {t,theme,fog,wind,night}=s;
 const p=t*((s.style?9:11)+wind*39);
 const b=s.fogBase ?? (theme==='faroe'?197:s.water*432);
 const k=s.mist;
 const f=s.cal ? (1-.64*night)*(.72+.58*s.dusk) : 1-.60*night;
 g.save();
 drift(g,haze,p,b-78,1110,111,(k+fog*.21)*f);
 drift(g,haze,p*1.6+758,b-29,790,53,(k*.77+fog*.21)*f);
 g.restore();
 if(theme==='faroe')drift(g,haze,p*1.3+107,-32,1220,147,.68*f);
 if(fog>.12){
  drift(g,haze,p*.82+53,-136,1450,600,f*fog*.44);
  drift(g,haze,p*2.7+124,101,1757,370,f*fog*.38);
  drift(g,haze,p*3.5-354,196,1340,341,f*fog*.33);
 }
}
function spray(g,s,x,y,size,period,delay=0){
 const t=(s.t+delay)/period,n=floor(t),u=fract(t);
 if(u>.84)return;
 const e=sin(PI*u/.84),k=e*(1-s.night*.52),h=size*(.72+.52*rand(n+88));
 g.save();
 for(let i=0;i<50;i++){
  const q=rand(i*17+n+22);
  const a=u*(1.15+.68*q),age=bound(a);
  const v=3.8*age*(1-age);
  const px=x+(rand(i*4+10)-.6)*h*(.36+a*.55)+s.wind*h*.53*a;
  const py=y-h*v*(.16+.85*rand(i*7+13));
  if(a<1){
   if(i<11)glow(g,px,py,h*(.35+.14*a),h*.52,'224,239,250',k*.31);
   g.globalAlpha=.7*k;
   g.fillStyle='#d3e4eb';g.fillRect(px,py,.55+q,q+1);
  }
 }
 g.restore();
}
function cascade(g,s){
 const {t,wind}=s;
 const x=828, y=180, h=193, w=9;
 g.save();
 const k=(1-s.night*.76)*(1-.26*s.cover);
 g.lineCap='round';
 for(let i=0;i<78;i++){
  const side=rand(i*6+31)*2-1;
  const scale=1.03+.21*rand(i*7);
  const phase=fract(rand(i+42)+t*scale*1.04);
  const u=.18*phase+.82*phase**2;
  const end=min(1,u+.023+(.18*phase+.016)*rand(i*3+9));
  const pos=v=>[x-32*(1-exp(-v*3.7))+side*w*(.63+.9*v)+wind*(v**2)*13+sin(7*v-t*4+i)*1.3,
   y+h*v];
  g.globalAlpha=(.11+.21*rand(i*7+492))*sin(PI*phase)**.7*k;
  g.lineWidth=.45+rand(i*2+42)*1.51;
  const a=pos(u),b=pos(end);
  const c=g.createLinearGradient(...a,...b);
  const rgb=i%5?'#edfbff':'#4e677e';
  c.addColorStop(0,rgb+'00');c.addColorStop(.51,rgb);c.addColorStop(1,rgb+'00');g.strokeStyle=c;
  g.beginPath();g.moveTo(...a);g.lineTo(...pos((u+end)/2));g.lineTo(...b);g.stroke();
 }
 const cx=798,b=y+h;
 for(let j=0;j<68;j++){
  const age=fract(rand(j)+t*(.33+.36*rand(j+18)));
  const px=cx+(2*rand(6*j+11)-1)*(w+16+age*62)+age*wind*64;
  const py=b-age*(25+44*rand(j+442));
  if(j<17)glow(g,px,py,22+age*55,12+18*age,'211,231,247',.29*k*(1-age)**1.5);
  g.fillStyle='#f6ffff';g.globalAlpha=k*(1-age)*.85;g.fillRect(px,py+age**2*46,1.3,1.25);
 }
 g.restore();
}
function grass(g,s){
 const {wind,t}=s;
 let wave=t*(1.7+.9*wind);
 g.save();
 for(let j=0;j<173;j++){
  const x=626+rand(j+432)*563;
  const dx=(x-610)/600;
  const y=433+rand(j*7+9)*19;
  const height=(.3+rand(j*11+733)*.75)*204*dx**.75+11;
  const f=sin(wave+x*.012)+.5*sin(1.63*wave+x*.021+rand(j));
  const bend=-.24+rand(j+332)*.43-.12+.27*wind*f;
  const tip=x+bend*height,yt=y-height*(.85+.08*cos(f));
  const lit=rand(j*377+26)>.57;
  g.globalAlpha=(.32+.47*rand(j*12+331))*(1-s.night*.73)*(1-s.cover*.38);
  g.strokeStyle=lit?'#e6b369':'#544b22';
  g.lineWidth=.63+rand(j+56)*1.21;g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x+(tip-x)*.24,y-height*.71,tip,yt);g.stroke();
  if(j%8===7){
   g.lineWidth=2.3;g.strokeStyle=lit?'#ffe9a8':'#a98c53';g.beginPath();g.moveTo(tip,yt);
   g.quadraticCurveTo(tip+bend*7,yt-5,tip+bend*18,yt-10);g.stroke();
  }
 }
 g.restore();
}
function surf(g,s){
 const t=s.t;
 g.save();g.clip(s.shore);
 for(let j=0;j<4;j++){
  const u=fract(t*.115+j*.25);
  const q=sin(PI*u)**1.7;
  for(let i=0;i<208;i++){
   const a=i/207;
   const x=210+a*804;
   const y=192+22*a+(29+47*a)*u+3*sin(a*13+t*.81)+2*rand(i+j*3)+cos(a*38+t);
   g.globalAlpha=bound((.18+rand(i*2)*.53)*q*(1-.63*s.night));
   g.strokeStyle='#e7fcf9';g.lineWidth=.68+rand(i+484)*1.68;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+2+rand(i*2+36)*6,y+rand(i+4)*.9);g.stroke();
  }
 }
 g.restore();
}
function landmarks(g,s){
 switch(s.theme){
  case 'orchard':
   for(const [x,y] of [[778,237],[846,234],[858,150],[932,214],[1004,212]])lamp(g,s,x,y,11);
   if(s.month>9||s.month<3){
    for(let i=0;i<23;i++){
     const u=fract(i*.091+s.t*.23);
     glow(g,825+u*77*s.wind+6*sin(u*8+s.t*.4),37-u*66,4+u*26,6+u*27,'201,210,220',.12*(1-u));
    }
   }
   break;
  case 'boathouse':
   lamp(g,s,1009,231,9);
   break;
  case 'church':
   for(const x of [909,934,960])lamp(g,s,x,235,9);
   break;
  case 'pond':
   for(const x of [911,931,967,981])lamp(g,s,x,265,8);
   break;
  case 'harbour':
   for(const x of [571,262,1017,669])lamp(g,s,x,265,6);
   break;
  case 'dunes':
   surf(g,s);
   grass(g,s);
   break;
  case 'lofoten':
   for(const [x,y] of [[759,251],[791,251],[824,251],[1034,224],[1060,224],[1125,216],[1166,218],[870,250]]) lamp(g,s,x,y,11);
   break;
  case 'faroe':
   cascade(g,s);
   spray(g,s,590,365,19,3.25,.56);
   spray(g,s,459,307,23,2.43,.2);
   lamp(g,s,1053,157,6);
   lamp(g,s,1067,157,6);
   break;
 }
}
