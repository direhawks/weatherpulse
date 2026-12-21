function savanna(g,s){
 const {t,wind,storm,cloud,snow}=s;
 const light=s.day*(1-.46*storm-.24*cloud),gold=s.dusk*(1-.83*cloud);
 const ink=(night,noon,evening,alpha=1)=>rgb(blend(blend(night,noon,light),evening,gold),alpha);
 const path=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 const line=(color,w,d)=>{g.lineWidth=w;g.strokeStyle=color;g.stroke(new Path2D(d))};
 const dark=ink([9,15,36],[53,44,55],[53,28,49]),shade=ink([19,26,47],[86,69,66],[90,44,53]);
 const deep=ink([20,34,52],[113,77,52],[136,59,46]);
 const earth=ink([45,53,79],[227,157,76],[231,119,51]),sand=ink([73,97,128],[255,219,129],[255,188,78]);
 const ridge=ink([30,47,82],[176,133,109],[201,99,68]);
 const leaf=ink([14,26,48],[76,77,44],[87,45,43]),leafHi=ink([30,43,65],[146,122,52],[155,76,43]);
 const silver=ink([130,181,222],[255,227,175],[255,203,106]);
 g.save();g.lineCap='round';g.lineJoin='round';
 // A distant volcanic ridge and two shelves of dusty plain.
 path(ink([45,60,95],[183,147,133],[205,99,81],.67),'M0 114Q23 106 50 120L89 110L120 125L163 131L205 121L229 118L275 130L321 119L350 111L376 96L387 95L398 91L421 92L429 99L447 107L459 118L481 127L507 135L558 137L581 126L627 112L640 109V181H0Z');
 path(ink([112,130,159],[255,223,177],[255,180,123],.68),'M359 106L376 96L387 95L398 91L421 92L429 99L447 107L421 102L430 110L411 98L390 101L384 107L387 100Z');
 path(ridge,'M0 136L41 130L74 136L103 134L134 140L202 148L257 142L288 132L329 122L353 123L394 138L418 141L441 137L467 138L514 145L536 145L598 123L640 125V165H0Z');
 g.fillStyle=vert(g,143,239,[sand,earth,deep]);g.fillRect(0,148,640,93);
 path(ink([23,38,61],[160,94,58],[184,75,47]),'M0 149Q120 139 222 149T394 150T640 144V155Q513 154 464 158L372 156L208 160L115 155L0 159Z');
 // Umbrella thorns with overlapping sprays and exposed forked boughs.
 function tree(x,y,z,seed,remote){
   if(x<-136*z||x>640+136*z)return;
   g.save();g.translate(x,y);g.scale(z,z);
   const bole=remote?deep:dark;
   path(bole,'M-12 1Q-1 -5 -5 -28L-11 -48L-33 -67L-64 -78L-57 -80L-31 -72L-39 -92L-33 -90L-24 -69L-10 -58L-15 -73L-34 -94L-26 -97L-10 -78L-10 -89L-4 -91L-2 -64L4 -57L13 -69L17 -94L22 -93L20 -71L31 -77L46 -100L49 -98L39 -81L73 -91L65 -85L38 -76L20 -65L9 -50L4 -39L4 -20L8 -4L17 2Z');
   if(!remote)path(leafHi,'M5 -1L0 -16L-2 -28L-8 -47L-5 -45L-2 -38L-5 -54L0 -46L2 -42L7 -53L13 -57L3 -39L1 -24Z');
   for(let j=0;j<7;j++){
     const a=j*7+seed,b=(j-3)*26,h=-102+Math.abs(j-3)*7+9*rand(a),w=22+16*rand(a+26);
     line(bole,2.4,'M'+b+' '+h+'Q'+(b*.82)+' '+(h+17)+' '+(b*.44)+' '+(-64-5*rand(a)));
     g.save();g.translate(b+sin(t*.72+j)*wind*1.6,h);
     oval(g,0,1,w*.89,9,bole);
     if(!remote){
       // Each moving canopy reuses its detailed spray instead of repainting
       // the same tiny leaves on every frame.
       const sprays=savanna.sprays??=new Map();
       let crown=sprays.get(a);
       if(!crown){
         crown=makeCanvas(200,88);
         sprays.set(a,crown);
       }
       if(crown.ink!==leaf){
         crown.ink=leaf;
         const c=crown.getContext('2d');
         c.setTransform(2,0,0,2,100,44);
         c.clearRect(-50,-22,100,44);
         for(let i=0;i<19;i++){
           const r=a*34+i,u=2*rand(r)-1,v=sqrt(1-u*u),size=3+rand(r+913)*6;
           oval(c,u*w,1-(10*rand(r+14))*v,size,size*.6,leafHi);
         }
         for(let i=0;i<38;i++){
           const r=a*51+i,u=rand(r)*2-1,v=7*(rand(r+13)*2-1)*sqrt(1-u*u),k=1.5+rand(r+503)*8;
           oval(c,u*w,v+3,k,k*.62,i%4?leaf:dark);
         }
         for(let i=0;i<34;i++){
           const r=a*111+i,u=rand(r)*2-1;
           oval(c,u*w*1.17,rand(r+114)*20-10,rand(r+787)*2.1,1.3,leaf);
         }
       }
       g.drawImage(crown,-50,-22,100,44);
     }
     g.restore();
   }
   g.restore();
 }
 for(let i=0;i<9;i++){
   const x=mod(i*88+34*rand(i+9)-t*.91,770)-58;
   tree(x,157+rand(i+6)*3,.075+.091*rand(i+39),i*42,true);
 }
 for(let i=0;i<3;i++){
   const x=mod([368,715,1050][i]-t*4.25,1060)-141;
   const scale=[1.11,.36,.78][i];
   tree(x,174+scale*11,scale,32*i,false);
   oval(g,x-4,174+scale*11,47*scale,2.6*scale,deep);
 }
 // Fast ground flow under a camera tracking a walking herd.
 for(let i=0;i<386;i++){
   const d=rand(17+i),x=mod(rand(i+247)*722-t*(2+16*d),722)-48,y=157+80*d;
   g.fillStyle=i%3?deep:sand;g.globalAlpha=.22+.29*rand(i+123);
   g.fillRect(x,y,2+(1-d)*32*rand(i+335),.44+rand(i+546)*1.3);
 }
 g.globalAlpha=1;
 if(snow){g.globalAlpha=snow*.44;g.fillStyle=silver;g.fillRect(0,177,640,63);g.globalAlpha=1}
 // Soaring birds in the updraught.
 for(let i=0;i<7;i++){
   const x=403+sin(t*.14+i*.36)*107+i*6,y=47+cos(.27*t+i*.82)*18+i*3;
   const d=2.7+rand(39+i)*4,h=-d*(.28+sin(5*t+i)*.32);
   g.beginPath();g.moveTo(x-d,y+h);g.quadraticCurveTo(x-d*.48,y+h-1,x,y);g.quadraticCurveTo(x+d*.48,y+h-1,x+d,y+h);
   g.strokeStyle=dark;g.lineWidth=.85;g.stroke();
 }
 const slate=ink([48,67,93],[121,103,103],[113,68,70]),slateHi=ink([70,95,119],[159,135,125],[185,101,70]);
 const slateLow=ink([20,29,53],[70,62,70],[66,38,54]);
 const ivory=ink([170,210,231],[255,243,210],[255,224,153]);
 function elephant(x,y,z,step,young){
   const phase=step+t*(young?3.96:2.31),bob=1.4*cos(2*phase),swing=sin(phase);
   g.save();g.translate(x,y);g.scale(z,z);
   g.globalAlpha=.66;oval(g,72,1,87,4.4,dark);g.globalAlpha=1;
   // Weight alternates between the near and far feet.
   function leg(x,offset,front,far){
     const f=phase+offset,p=sin(f),stride=(young?7:9)*p,lift=Math.max(0,cos(f))*6;
     g.save();g.translate(x,-51+bob);g.rotate(-stride*.021);
     g.scale(1,(51-lift-bob)/51);
     path(far?dark:vert(g,-13,51,[slateLow,slateLow,dark]),front?
       'M-14 -7C-12 3 -6 15 -7 27L-8 46Q-9 51 -6 51H12Q15 50 12 45L9 40L11 21L11 -7Z':
       'M-12 -14Q-19 0 -12 12L-13 25Q-14 32 -9 36L-7 48Q-7 51 -4 51H13Q16 49 12 44L8 39L6 25L14 12Q18 6 16 -9Q6 -4 -12 -14Z');
     if(!far){
       line(slate,1.6,'M-6 28L4 30M-4 32L4 33M-4 41Q2 43 7 41M9 49Q8 46 7 49M4 49Q3 45 2 49');
       line(slateHi,1.3,front?'M10 15L8 39L12 46':'M11 13L5 24L8 39L12 46');
     }
     g.restore();
   }
   leg(37,Math.PI,false,true);leg(87,-.85,true,true);
   g.save();g.translate(13,-82+bob);g.rotate(.15+.23*sin(phase*.82));
   line(slateLow,2.4,'M0 0Q-10 15 -11 31L-16 46');
   path(dark,'M-15 39Q-24 47 -22 54Q-12 51 -15 39');g.restore();
   g.save();g.translate(0,bob);
   path(vert(g,-104,-20,[slateHi,slate,slateLow,dark]),'M8 -52C5 -84 19 -103 46 -104C63 -106 73 -101 85 -100L108 -99Q132 -90 119 -62C118 -43 104 -35 87 -33Q57 -24 42 -35C22 -37 12 -35 8 -52Z');
   path(slateLow,'M48 -93C37 -84 35 -63 47 -51Q44 -67 59 -86Q49 -62 62 -51L99 -84L101 -55L66 -35C25 -41 27 -82 48 -93Z');
   line(slateHi,1.3,'M33 -89Q19 -77 22 -61M30 -74Q26 -65 30 -55M42 -89Q32 -69 44 -55M51 -90Q37 -69 49 -52M51 -82Q44 -68 54 -52');
   line(silver,1.7,'M21 -95Q36 -108 61 -103L89 -99');
   g.restore();
   leg(23,0,false,false);leg(102,Math.PI-.85,true,false);
   g.save();g.translate(95,-85+bob);g.rotate(swing*.036);
   if(young)g.scale(1.05,1.07);
   path(slate,'M-12 -7Q-2 -19 12 -15Q31 -18 36 2L38 15L40 25Q28 39 15 37L1 32L-9 15Z');
   path(slateHi,'M9 -14C19 -19 32 -11 36 3L34 16L29 9L18 6L23 3Z');
   line(silver,1.5,'M7 -14Q30 -19 36 3');
   path(dark,'M25 29L39 26L26 40L17 39Z');
   if(!young)path(sand,'M35 23Q51 33 67 19Q52 39 35 31Z');
   // The trunk bends in three sections with the tip curling independently.
   const end=44+12*sin(phase-.9),tip=8+4*cos(phase-.7),reach=young?63:69;
   g.beginPath();g.moveTo(36,2);
   g.bezierCurveTo(45,33,35+8*swing,reach-6,end,reach);
   g.quadraticCurveTo(end+6,reach+4,end+13,reach-tip);
   g.lineTo(end+17,reach-tip+3);
   g.bezierCurveTo(end+7,reach+18,end-9,reach+9,end-14,reach-10);
   g.bezierCurveTo(28+4*swing,52,29,38,25,26);g.closePath();
   g.fillStyle=vert(g,5,reach,[slateHi,slate,slateLow]);g.fill();
   for(let i=0;i<6;i++){
      const n=(i+1)/7,j=33+(end-36)*n*n*.61+4*swing*n;
      line(i%2?slateHi:slateLow,1,'M'+(j-3)+' '+(29+i*5)+'l6 -1');
   }
   if(!young)path(ivory,'M25 24Q49 36 64 24Q48 42 23 31Z');
   path(slateLow,'M20 14Q23 9 31 11Q28 18 20 14');
   oval(g,25,13,2.2,2.2,dark);oval(g,25.8,12.4,.85,.85,ivory);
   line(slateHi,1.4,'M19 11Q21 8 29 9M24 18L28 17M19 23L24 21');
   g.save();g.translate(11,-8);g.scale(1+.12*cos(phase-.9),1);
   const ear='M1 1Q-13 -21 -33 -14Q-58 -10 -54 6L-56 12L-47 20L-45 30L-25 46Q-15 52 -9 37L-1 26Z';
   g.save();g.translate(3,5);path(slateLow,ear);g.restore();
   path(vert(g,-16,48,[slateHi,slate,slateLow]),ear);
   line(silver,1.4,'M1 1Q-13 -21 -33 -14Q-44 -12 -50 -7');
   path(slateLow,'M-3 9Q-14 -1 -43 2Q-22 4 -18 7Q-34 7 -42 12Q-23 9 -19 13Q-31 19 -33 24Q-20 15 -16 19Q-22 24 -24 35L-5 25Z');
   line(slateHi,1.3,'M-6 4Q-22 -8 -40 -4M-5 11Q-14 7 -28 10M-5 15Q-22 15 -29 20M-9 21Q-17 25 -20 32');
   g.restore();g.restore();g.restore();
 }
 const shift=9*sin(t*.2);
 elephant(191+shift,199,.44,1.8,true);
 elephant(337+shift,207,1.07,0,false);
 elephant(251+shift,214,.61,4.1,true);
 // Wind-blown seed heads and floating motes.
 for(let j=0;j<3;j++){
   const grass=new Path2D(),seeds=new Path2D();
   for(let i=0;i<230;i++){
     const x=mod(688*rand(i+412*j)-t*(14+j*6),688)-24;
     const r=rand(i+512+33*j),y=222+j*9+rand(54*i+j)*13;
     const h=(8+17*r*r)*(1.36-.89*sin(x*.005)),bend=h*(.12+wind*.49+.2*sin(t*2.7+x*.07+i));
     grass.moveTo(x-1,y);grass.quadraticCurveTo(x,y-h*.51,x+bend,y-h);grass.lineTo(x+2,y);grass.closePath();
     if(i%6===0){seeds.moveTo(x+bend,y-h);seeds.ellipse(x+bend,y-h,1.25,4,-.52,0,tau)}
   }
   g.fillStyle=[shade,deep,dark][j];g.fill(grass);g.fillStyle=j?sand:leaf;g.fill(seeds);
   if(j===0)path(shade,'M0 219Q160 224 279 230T640 216V240H0Z');
 }
 for(let i=0;i<49;i++){
   const x=mod(rand(i+230)*684+t*(1+wind*12),684)-22,y=150+rand(i+143)*77+sin(t+i)*4;
   const a=(.49+.46*cos(2*t+i))*(1-storm);
   if(light<.42&&i%3===0)glow(g,x,y,6,[250,199,97],a*.85);
   g.globalAlpha=a;oval(g,x,y,i%3?.64:1.1,.94,ivory);
 }
 g.restore();
}
