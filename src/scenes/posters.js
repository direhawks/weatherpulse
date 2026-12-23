// Travel posters. One backing canvas per visible hero, repainted only
// when the light or weather changes. Motion uses the common scene clock.
const posters=new WeakMap();
const posterInks={
 islets:   ['#1686ac','#ffdfa0','#53b2b0','#236d7a','#11364a','#fff3ce'],
 tuscany:  ['#986892','#ffca78','#c5844b','#8b513e','#452941','#ff7948'],
 gondola:  ['#3466ac','#bde9fd','#7899c1','#425e91','#1e3155','#ff664c'],
 kyoto:    ['#ac79ae','#ffd1ba','#ce8aa0','#86578b','#412d54','#fc9299'],
 polder:   ['#40a7b3','#ffe8a3','#96ae72','#408577','#164d53','#f77055'],
 stargazer:['#22439e','#ff9984','#876dc0','#544580','#262450','#ffd986'],
 skyline:  ['#375499','#ffab7b','#a06894','#544e88','#262a56','#ff8560'],
 ember:    ['#438ba0','#ffe2a6','#91b6b0','#447880','#163e4a','#ffad54'],
 mesa:     ['#ba5263','#ffce74','#e8864c','#b7453b','#54253a','#ffebad'],
 lanterns: ['#472468','#f88b84','#aa5284','#67316b','#321e50','#ffbd5b']
};
function posterPlate(g,s){
 const name=s.poster;
 const [sky,horizon,far,mid,ink,accent]=posterInks[name];
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c)=>oval(g,x,y,r,r,c);
 const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
 const pen=(d,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))};
 const cream='#fff1cf', lamp='#ffcc76';
 const pine=(x,y,h,c)=>{
   box(x-h*.025,y-h*.5,h*.05,h*.5,c);
   for(let j=0;j<3;j++){
     const a=y-h+j*h*.22,b=(.135+j*.047)*h;
     poly(g,[x,a,x-b,a+h*.49,x+b,a+h*.49],c);
   }
 };
 const ridge=(y,h,c,k)=>{
   const pts=[0,244];
   for(let x=0;x<=640;x+=8)pts.push(x,y+h*(.62*sin(x*.016+k)+.25*sin(x*.039+k)+.17*rand(x+k)));
   poly(g,[...pts,640,244],c);
 };
 const lake=y=>{
   box(0,y,640,241-y,vert(g,y,240,[far,mid]));
   for(let i=0;i<165;i++){
     const x=640*rand(i),d=rand(i+442);
     box(x,y+(239-y)*d,3+rand(i+211)*30,1+d,abs(x-s.sunX)<17+d*46?'#ffebaf85':'#fff7e22b');
   }
 };
 box(0,0,640,240,vert(g,0,176,[sky,horizon]));
 g.globalAlpha=1-s.day;
 box(0,0,640,240,vert(g,0,188,['#06102d','#242453',name==='lanterns'?'#af486d':'#5e5994']));
 g.globalAlpha=(1-s.day)*(1-s.cloud);
 for(let i=0;i<166;i++)dot(rand(i)*640,rand(i+197)*149,.35+rand(i+341)*.85,cream);
 g.globalAlpha=1;
 const x=s.sunX,y=s.sunY*.69+13;
 g.globalAlpha=1-s.cloud*.89;
 glow(g,x,y,92,[255,213,147],.53);
 dot(x,y,s.night?19:31,s.night?'#f4f4ff':'#fff0b5');
 if(s.night)for(let i=0;i<7;i++)dot(x-11+rand(i)*21,y-10+rand(i+15)*20,1+rand(i+55)*3,'#9b93bf40');
 g.globalAlpha=1;
 box(0,0,640,240,'rgba(49,60,90,'+s.cloud*.56+')');
 for(let i=0;i<round(15*s.cloud);i++){
   const a=rand(i+38)*740-50,b=rand(i)*94+17;
   for(let j=0;j<4;j++)oval(g,a+j*22,b,19+rand(j+i)*27,3+rand(j+i*4)*10,'#f3edff3a');
 }
 ridge(151,21,far,1);
 switch(name){
 case 'islets':
   ridge(162,18,mid,4);lake(165);
   for(const [x,y,w] of [[329,168,65],[542,175,124],[241,181,37],[606,206,106]]){
     oval(g,x,y,w,6,ink);
     for(let i=0;i<19;i++)pine(x+(rand(i)*2-1)*w*.87,y,9+rand(i+43)*25,ink);
   }
   for(let i=0;i<3;i++){
     const a=506+i*24,b=152+i*3;
     box(a,b,21,15,i===1?cream:'#d85849');poly(g,[a-3,b,a+10,b-10,a+24,b],ink);box(a+5,b+4,4,5,lamp);
   }
   break;
 case 'tuscany':
   for(let i=0;i<4;i++)ridge(159+i*20,24,[mid,'#e39746','#b55b40',ink][i],i*2);
   for(let i=0;i<24;i++)pen('M477 173Q'+(350+i*10)+' 190 '+(168+i*25)+' 246','#ffd68365',2+i*.07);
   for(let i=0;i<12;i++){
     const a=392+i*18,h=27+rand(i)*29,b=171+sin(i*.46)*6;
     oval(g,a,b-h*.5,5,h*.5,ink);box(a-1,b-5,2,10,ink);
   }
   box(442,140,64,32,'#f5ba63');box(479,120,19,45,cream);
   path('M435 142L451 129H487L496 142ZM475 121L488 110L502 121Z',ink);
   for(let i=0;i<5;i++)box(448+i*11,148,5,8,ink);
   break;
 case 'gondola':
   path('M120 210L321 78L403 146L528 45L674 170V250H100Z',mid);
   path('M261 118L321 78L363 111L327 100L311 116L314 94ZM403 146L528 45L601 107L546 81L557 107L526 85L501 119L507 88Z','#e7f8ff');
   path('M528 45L548 132L479 185L511 100Z','#c6d9fc88');
   ridge(193,28,ink,2);
   for(let i=0;i<56;i++)pine(240+rand(i)*420,246,25+rand(i+91)*45,ink);
   pen('M0 9L640 100M0 13L640 104',ink,1.65);
   break;
 case 'kyoto':
   path('M175 178Q300 143 367 82Q454 140 556 173Z',mid);
   path('M321 118L367 82L417 117L381 105L377 115L357 103Z',cream);
   lake(171);oval(g,505,174,108,11,ink);
   box(498,46,2,120,ink);
   for(let i=0;i<5;i++){
     const a=21+6*i,b=77+19*i;
     box(499-a*.58,b,a*1.16,19,'#ae4249');
     for(let j=-1;j<2;j++)box(496+j*a*.32,b+4,5,11,lamp);
     path('M'+(499-a)+' '+b+'q'+a+' 8 '+a+' -16q0 24 '+a+' 16l-8 5h-'+(2*a-16)+'Z',ink);
   }
   pen('M647 11Q554 24 548 46M602 21L607 77',ink,5);
   for(let i=0;i<100;i++)dot(545+rand(i)*107,rand(i+122)*53,3+rand(i+19)*9,i%2?accent:'#ffd1cb');
   break;
 case 'polder':
   ridge(168,14,mid,7);
   for(let j=0;j<9;j++)poly(g,[347+j*18,170,365+j*18,170,119+j*73,240,46+j*73,240],[accent,'#ffc056','#f1e7a5',ink][j%4]);
   path('M439 184L456 107H486L503 184Z',cream);
   path('M473 107H486L503 184H475Z','#c9a672');
   path('M446 108Q471 69 496 108ZM462 184V162Q471 149 480 162V184Z',ink);
   box(459,129,9,12,ink);box(440,149,62,4,ink);
   for(let i=0;i<25;i++)box(441+i*2.5,141,1,9,ink);
   break;
 case 'stargazer':
   for(let j=0;j<4;j++){
     g.beginPath();g.ellipse(431,78,88+j*19,25+j*9,-.35,0,tau);g.strokeStyle='#fff4c752';g.lineWidth=.85;g.stroke();
   }
   dot(543,48,9,accent);dot(335,84,5,cream);
   ridge(181,36,mid,5);ridge(199,31,ink,1);
   box(449,144,90,42,ink);dot(494,146,45,ink);box(444,143,100,5,far);
   pen('M465 130L421 82',mid,19);pen('M429 92L418 80',ink,25);
   for(let i=0;i<7;i++)box(458+i*11,157,6,10,lamp);
   break;
 case 'skyline':
   for(let i=0;i<45;i++){
     const a=i*15,b=82+rand(i)*75;
     box(a,b,16,178-b,mid);if(i%3===0)box(a+6,b-16,2,19,mid);
     for(let y=b+5;y<170;y+=8)if(rand(i+y)>.24)box(a+3,y,8,2,'#ffd891ab');
   }
   lake(174);
   for(const a of [300,526]){
     box(a-6,64,12,121,ink);box(a-11,177,22,10,ink);box(a-2,58,4,5,accent);
   }
   pen('M0 143Q200 151 300 67Q413 210 526 67Q579 134 640 130',ink,3);
   for(let i=0;i<25;i++){const u=i/24;box(300+226*u,67+286*u*(1-u),1.2,87-286*u*(1-u),ink)}
   box(0,152,640,7,ink);
   break;
 case 'ember':
   for(let j=0;j<3;j++){
     for(let i=0;i<62;i++)pine(i*11,174+j*19,36+rand(i+j*74)*70,[far,mid,ink][j]);
   }
   ridge(195,16,'#c4dde2',1);ridge(224,16,'#81aebf',3);
   box(443,146,88,49,'#803d2e');box(498,118,11,35,ink);
   path('M430 156L461 112H501L544 156Z',ink);path('M426 152L460 108H503L548 152L525 147L497 116H463L437 154Z','#f4f9fc');
   box(479,165,14,30,ink);
   for(let i=0;i<2;i++){const a=451+49*i;box(a,163,18,17,lamp);box(a+8,163,2,18,ink);box(a,171,18,2,ink)}
   pine(573,230,156,ink);pine(619,241,129,ink);pine(359,246,99,ink);
   break;
 case 'mesa':
   path('M149 188L291 130L315 124L327 68H375L386 117L406 131L445 143L479 124L497 78H553L562 145L640 164V240H149Z',mid);
   path('M327 68H351L344 129L318 139ZM497 78H519L516 131L475 159Z',far);
   ridge(181,21,'#883342',4);
   path('M244 240Q296 211 447 203T386 179Q618 204 469 213T379 240Z','#f5a156');
   path('M455 241L538 195L566 199L601 153L640 142V240Z',ink);
   pen('M570 208V121M569 155Q547 157 547 146V131M570 176Q590 176 590 164V152',ink,10);
   break;
 case 'lanterns':
   ridge(165,21,mid,4);
   for(let j=0;j<21;j++){
     const a=220+22*j,b=132+rand(j)*31;
     box(a,b,22,48,ink);poly(g,[a-3,b,a+10,b-10,a+25,b],ink);
     for(let i=0;i<3;i++)box(a+3+i*6,b+6,3,7,lamp);
   }
   lake(174);
   for(let j=0;j<21;j++)for(let i=0;i<6;i++)box(225+j*22+rand(i+j)*7,175+rand(i+j*19)*39,2+rand(i)*9,1.4,'#ffb25d82');
   pen('M202 169Q372 39 520 169',ink,14);
   pen('M202 155Q372 25 520 155',ink,2);
   for(let j=0;j<=32;j++){const u=j/32;box(202+340*u-22*u*u,155-260*u*(1-u),2,11,ink)}
   break;
 }
 box(0,0,640,240,'rgba(9,17,50,'+(.34*(1-s.day)+.14*s.storm)+')');
 if(s.fog)box(0,0,640,240,vert(g,0,240,['#edf8ff00',rgb([205,225,249],s.fog*.62),'#ecf8ff0a']));
 const shade=g.createLinearGradient(0,0,295,0);
 shade.addColorStop(0,"#061832bd");shade.addColorStop(.52,"#07172c78");shade.addColorStop(1,"#091c3700");
 box(0,0,296,240,shade);
}
function drawPoster(g,s){
 const {poster:name,day,night,weather,sunX,sunY,t,wind}=s;
 let layer=posters.get(g);
 const {width,height}=g.canvas;
 if(!layer){
   layer={canvas:makeCanvas(width,height)};
   posters.set(g,layer);
 }
 const plate=layer.canvas;
 if(layer.name!==name||layer.weather!==weather||layer.day!==day||layer.night!==night||
    layer.sunX!==sunX||layer.sunY!==sunY||plate.width!==width||plate.height!==height){
   if(plate.width!==width||plate.height!==height){plate.width=width;plate.height=height}
   const ctx=plate.getContext('2d',{alpha:false});
   ctx.setTransform(width/640,0,0,height/240,0,0);
   posterPlate(ctx,s);
   Object.assign(layer,{name,weather,day,night,sunX,sunY});
 }
 g.drawImage(plate,0,0,640,240);
 const ink=posterInks[name][4],accent=posterInks[name][5];
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c)=>oval(g,x,y,r,r,c);
 g.save();
 switch(name){
 case 'islets':
   g.translate(403+78*sin(t*.097),203+1.6*sin(t*1.72));g.rotate(sin(t*1.45)*.045);
   box(-1,-55,2,57,ink);
   poly(g,[-3,-53,-3,-5,-34,-5],accent);poly(g,[2,-43,26,-6,2,-6],'#ff7651');
   poly(g,[-38,0,33,0,20,9,-29,9],ink);
   for(let i=0;i<5;i++)box(-23+i*3+5*sin(t*2+i),12+i*4,42-i*6,1.8,'#ffe9b680');
   break;
 case 'tuscany':
   g.translate(367+34*cos(t*.12),72+8*sin(t*.54));
   box(-7,40,14,10,ink);poly(g,[-27,11,27,11,6,40,-6,40],accent);
   dot(0,0,30,accent);oval(g,0,0,19,30,'#ffdea2');oval(g,0,0,8,30,'#ca4550');
   box(-8,34,16,4,ink);break;
 case 'gondola':{
   const a=400+201*sin(t*.18);
   g.translate(a,13+a*91/640);g.rotate(.052*cos(t*.95));
   box(-2,0,4,21,ink);box(-11,-3,22,6,ink);
   g.beginPath();g.roundRect(-26,17,52,40,9);g.fillStyle=accent;g.fill();
   for(let i=0;i<3;i++){box(-22+i*15,23,13,16,ink);box(-20+i*15,25,2,11,'#ffffff60')}
   box(-18,50,36,2,'#ffd7af');break;
 }
 case 'kyoto':
   for(let i=0;i<23;i++){
     const x=mod(670*rand(i)-t*(8+wind*12)+9*sin(i+t),680)-20;
     const y=mod(253*rand(i+97)+t*(7+rand(i+93)*12),253)-6;
     g.beginPath();g.ellipse(x,y,4,1.9,t+i,0,tau);g.fillStyle=i%2?'#ffb3cb':'#fff4eb';g.fill();
   }break;
 case 'polder':
   g.translate(471,101);g.rotate(t*(.31+wind*.91));
   for(let j=0;j<4;j++){
     g.rotate(tau/4);box(-1,-71,3,72,ink);box(2,-70,10,49,'#fff0c7');
     for(let k=0;k<8;k++)box(1,-69+6*k,12,1,ink);
   }
   dot(0,0,7,ink);dot(0,0,4,accent);break;
 case 'stargazer':
   g.translate(431,78);g.rotate(-.35);
   for(let i=0;i<4;i++){
     const u=t*(.5-i*.073)+i*2;
     dot((88+i*19)*cos(u),(25+i*9)*sin(u),3+i,i%2?accent:'#91f2ff');
   }break;
 case 'skyline':
   for(let j=0;j<3;j++){
     const a=mod(t*(23+4*j)+251*j,760)-110;
     box(a,141,86,11,accent);box(a,149,86,3,ink);
     for(let i=0;i<10;i++)box(a+3+8*i,143,5,4,'#ffe5ab');
   }break;
 case 'ember':
   for(let j=0;j<9;j++){
     const u=mod(j/9+t*.17,1);
     dot(503-u*(31+wind*56)+sin(u*8+t)*6,116-u*89,4+12*u,rgb([250,243,235],.52*(1-u)));
   }
   glow(g,482,179,74,[255,173,68],.25+.06*sin(t*4));break;
 case 'mesa':
   for(let j=0;j<3;j++){
     g.save();g.translate(425+72*sin(t*.24+j*.5)+32*j,63+13*sin(t*.45+j)+j*12);
     g.rotate(.24*cos(t*.43+j));g.scale(1-j*.21,.78+.32*sin(t*2+j));
     g.fillStyle=ink;g.fill(new Path2D('M0 0Q-10 -12 -30 -9Q-11 -5 0 6Q10 -5 30 -9Q11 -12 0 0'));g.restore();
   }break;
 case 'lanterns':
   for(let j=0;j<16;j++){
     const x=248+rand(j+18)*372+14*sin(t*.46+j),y=mod(211*rand(j)-t*(5+rand(j+15)*9),211)-18;
     const r=3+rand(j+19)*5;
     dot(x,y,r*1.9,'#ffad392b');box(x-r,y-r,r*2,r*2.35,accent);box(x-r*.55,y,r*1.1,r,'#fff6b8');
   }break;
 }
 g.restore();
 // Batch precipitation into one path. No frame readback or lens pass.
 if(s.rain||s.snow){
   g.beginPath();
   for(let i=0;i<100*s.rain;i++){
     const x=mod(rand(i)*680+t*wind*125,680)-20,y=mod(rand(i+127)*264+t*(160+i%5*21),264)-16;
     g.moveTo(x,y);g.lineTo(x+wind*6,y+9);
   }
   g.lineWidth=1.3;g.strokeStyle='#d2eeffa3';g.stroke();
   g.beginPath();
   for(let j=0;j<74*s.snow;j++){
     const x=mod(rand(j+63)*660+sin(t+j)*8+t*wind*28,660)-10,y=mod(rand(j)*252+t*(18+j%6*4),252)-6;
     g.moveTo(x+2,y);g.arc(x,y,1+j%3*.55,0,tau);
   }
   g.fillStyle='#fffc';g.fill();
 }
 bolt(g,s);
}
