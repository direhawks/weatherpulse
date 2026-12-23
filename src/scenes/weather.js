function bolt(g,s){
 const p=mod(s.elapsed-.62,7.8);
 if(!s.thunder||p>.56)return;
 let x=235+rand(floor((s.t+.29)/7.8)+3)*315;
 const f=Math.exp(-p*5);
 glow(g,x,30,162,[207,209,255],.76*f);
 g.save();g.strokeStyle=rgb([240,247,255],f);g.lineWidth=2;g.shadowColor='#adbdff';g.shadowBlur=6;
 g.beginPath();g.moveTo(x,0);
 for(let j=1;j<=16;j++){
   x+=rand(j+204)*32-15;g.lineTo(x,j*10);
   if(j===5||j===9){g.lineTo(x-16,j*10+12);g.lineTo(x-22,j*10+28);g.lineTo(x-42,j*10+34);g.moveTo(x,j*10)}
 }
 g.stroke();g.restore();
}
let rainLens;
const glassGradients=new WeakMap();
function wetGlass(g,s){
 const {t,rain}=s;
 if(rain<.03)return;
 rainLens??=makeCanvas(640,240);
 let gradients=glassGradients.get(g);
 if(!gradients){
   gradients={trail:vert(g,-32,0,['#d5eaff00','#d5eaff39']),rims:[]};
   glassGradients.set(g,gradients);
 }
 const mirror=rainLens.getContext('2d');
 mirror.drawImage(g.canvas,0,0,640,240);
 g.save();
 for(let i=0;i<118*rain;i++){
   const h=rand(i+1325);
   const roll=mod(1.33*rand(i+61)+t*.048*(.4+h),1);
   const x=rand(i+475)*635+3+sin(roll*10+i)*.76;
   const y=mod(260*rand(i+325)+roll*260,260)-9;
   const r=.65+3.26*h*h;
   g.save();g.translate(x,y);
   const w=r*1.41;
   if(h>.78){g.fillStyle=gradients.trail;g.fillRect(-r*.36,-32,r*.72,33)}
   g.beginPath();g.ellipse(0,0,r,w,.12,0,tau);g.clip();
   g.save();g.scale(-1,-1);g.globalAlpha=.72;
   g.drawImage(rainLens,x-3*r,y-3*w,6*r,6*w,-r,-w,2*r,2*w);g.restore();
   g.fillStyle=gradients.rims[i]??=vert(g,-w,w,['#01142080','#fafaff05','#b8edff99']);g.fillRect(-r,-w,2*r,2*w);
   oval(g,-r*.25,-w*.58,r*.35,w*.16,'#ffffffcd');g.restore();
 }
 g.restore();
}
function weatherLayer(g,s){
 const {rain,snow,wind,fog,t,id,weather}=s;
 const pix=id===3;
 if(fog>.01){
   g.save();g.translate(0,id===6?72:160);g.scale(1,.22);
   for(let j=0;j<14;j++){
    const x=mod(1150*rand(j)+t*18,1150)-254;
    glow(g,x,330*rand(j+175)-170,280,[213,229,239],fog*.74);
   }
   g.restore();
 }
 if(rain){
   g.save();g.lineWidth=id===1?2.7:1;
   for(let j=0;j<3;j++){
     g.beginPath();
     for(let i=0;i<(id===1?21:53)*rain;i++){
       let seed=i+86*j,sp=1+j*.3;
       const x=mod(rand(seed+75)*695+t*(40+wind*134)*sp,695)-30;
       const y=mod(rand(seed+161)*275+t*217*sp,275)-24;
       const d=(id===1?5:9)*sp;
       if(pix){g.rect(floor(x/2)*2,floor(y/2)*2,2,6)}
       else{g.moveTo(x,y);g.lineTo(x+d*(.22+wind*.58),y+d)}
     }
     g.strokeStyle=rgb([198,229,253],.22+j*.1);g.stroke();
   }
   g.restore();
 }
 if(weather==='hail'||snow){
   let hail=weather==='hail';
   for(let j=0;j<(hail?86:155*snow);j++){
     const z=.5+rand(j+140);
     const y=mod(248*rand(j)+t*(hail?238:27)*z,248)-4;
     const x=mod(676*rand(j+30)+t*wind*64*z+sin(t*1.2+j)*(hail?2:11),676)-16;
     const r=(hail?1.6:1.26)*z;
     if(pix){g.fillStyle='#fffded';g.fillRect(round(x/2)*2,round(y/2)*2,z>1.3?4:2,2)}
     else{
       oval(g,x,y,r,r,rgb([249,252,255],.43+z*.32));
       if(z>1.32&&!hail){
          g.save();g.translate(x,y);g.rotate(t*.7+j);g.fillStyle='#f8fdffcc';
          for(let k=0;k<3;k++){g.fillRect(-r*1.95,-.45,r*3.9,.9);g.rotate(Math.PI/3)}
          g.restore();
       }
     }
   }
 }
 if(wind>.89){
   for(let j=0;j<8;j++){
    let x=mod(t*(120+rand(j)*140)+960*rand(j+52),960)-225;
    const y=30+rand(j)*186+9*cos(t+j);
    g.strokeStyle='#e3f7ff6b';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);
    g.bezierCurveTo(x+52,y,x+61,y-17,x+108,y-11);
    g.bezierCurveTo(x+155,y-4,x+115,y+13,x+121,y-5);g.stroke();
   }
 }
 if(id===2)wetGlass(g,s);
}
// Keep sky and tile palette IDs independent of the order in the editor.
const scenePainters = {
 coast: [0, coast], paper: [1, paper], city: [2, city], pixel: [3, pixel], fjord: [4, fjord],
 sakura: [5, sakura], reef: [6, reef], savanna: [7, savanna], rail: [8, rail], orbit: [9, orbit]
};
const shades=new WeakMap();
function scene(g,s){
 g.save();g.setTransform(g.canvas.width/640,0,0,g.canvas.height/240,0,0);
 if(s.poster){drawPoster(g,s);g.restore();return}
 // Orbit paints its own sky. All terrestrial scenes share the same solar phase.
 if(s.id!==9){drawSky(g,s);bolt(g,s)}
 g.save();
 s.draw(g,s);
 g.restore();
 g.save();
 // Keep precipitation above the surface of the coral reef.
 if(s.id===6){g.beginPath();g.rect(0,0,640,91);g.clip()}
 if(s.id===9){g.globalAlpha=.6;bolt(g,s)}
 weatherLayer(g,s);
 g.restore();
 let shade=shades.get(g);
 if(!shade){
   shade=g.createLinearGradient(0,0,300,22);
   shade.addColorStop(0,'rgba(4,17,36,.65)');shade.addColorStop(.52,'rgba(9,22,44,.4)');shade.addColorStop(1,'rgba(12,21,30,0)');
   shades.set(g,shade);
 }
 g.fillStyle=shade;g.fillRect(0,0,640,240);
 g.restore();
}
