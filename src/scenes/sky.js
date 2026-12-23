const clamp=(x,low=0,high=1)=>Math.max(low,Math.min(x,high));
const tau=2*Math.PI, {sin,cos,abs,floor,round,sqrt,pow}=Math;
const mod=(a,b)=>a-b*floor(a/b);
// Shared by particles, terrain and forecast tiles. Keep the table bounded
// even for non-integer noise samples and time-dependent seeds.
const seeds=new Float64Array(4096);
function rand(i){
 if(Number.isInteger(i)&&i>=0&&i<seeds.length){
   return seeds[i] ||= mod(sin(i*12.9898+7.61)*43758.5453,1);
 }
 return mod(sin(i*12.9898+7.61)*43758.5453,1);
}
const smooth=(a,b,x)=>{let r=clamp((x-a)/(b-a));return r*r*(3-2*r)};
const blend=(a,b,p)=>a.map((v,i)=>round(v+(b[i]-v)*clamp(p)));
const rgb=(a,f=1)=>'rgba('+a.join(',')+','+clamp(f)+')';
function vert(g,y0,y1,colors){
 const grad=g.createLinearGradient(0,y0,0,y1);
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
 return grad;
}
function poly(g,pts,col){
 g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
 g.closePath();g.fillStyle=col;g.fill();
}
function oval(g,x,y,w,h,col){
 g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=col;g.fill();
}
function glow(g,x,y,r,col,p){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 for(const [k,v] of [[0,1],[.25,.62],[.55,.18],[1,0]])grad.addColorStop(k,rgb(col,p*v));
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function makeCanvas(w,h){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas}
// Cloud cover, rain, snow, storm, wind, fog and lightning by HA state.
const kinds={
 sunny:[.03,0,0,0,.16,0,0],
 partlycloudy:[.39,0,0,0,.37,0,0],
 cloudy:[.86,0,0,0,.45,0,0],
 fog:[.42,0,0,0,.18,.82,0],
 windy:[.19,0,0,0,.96,0,0],
 'windy-variant':[.73,0,0,0,1,0,0],
 rainy:[.79,.66,0,.42,.49,.08,0],
 pouring:[.88,1,0,.85,.77,.13,0],
 lightning:[.74,0,0,.86,.54,0,1],
 'lightning-rainy':[.89,.8,0,.97,.8,.06,1],
 snowy:[.61,0,1,.08,.28,.13,0],
 'snowy-rainy':[.73,.46,.56,.25,.49,.13,0],
 hail:[.76,.18,0,.66,.72,0,0],
 'clear-night':[0,0,0,0,.12,0,0],
 exceptional:[.97,.91,.08,1,1,.13,1]
};

// Project the current solar interval onto an arc. HA provides the next two
// crossings, so the later of them minus a day estimates the previous one.
function solarPhase(now, sun, zone, condition) {
 const attr=sun?.attributes;
 const rise=Date.parse(attr?.next_rising),set=Date.parse(attr?.next_setting);
 const hasSun=sun?.state==='below_horizon'||sun?.state==='above_horizon';
 // Resolve the clock and calendar together, including at a local month boundary.
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',month:'numeric'}).formatToParts(now);
 const value=part=>Number(parts.find(p=>p.type===part).value);
 const hour=value('hour')+value('minute')/60, month=value('month');
 const night=hasSun?sun.state==='below_horizon':condition==='clear-night'||(condition!=='sunny'&&(hour<6||hour>=18));
 const start=(night?set:rise)-86400000,end=night?rise:set;
 const solar=hasSun && start<=now && now<end && end-start<=86400000;
 const fallback=night?mod(hour-18,24)/12:(hour-6)/12;
 const arc=solar?(now-start)/(end-start):(fallback>1?.5:fallback);
 const elevation=hasSun&&Number.isFinite(attr.elevation)?attr.elevation:(night?-1:1)*38*sin(Math.PI*arc);
 const day=smooth(-8,9,elevation);
 const dusk=Math.exp(-((elevation-1)**2)/54);
 const sunX=238+arc*302,sunY=157-sin(Math.PI*arc)*103;
 const visible=smooth(0,.045,Math.min(arc,1-arc));
 return {dawn:night?arc>.5:arc<.5,day,dusk,night,sunX,sunY,arc,visible,hasSun,hour,month};
}

function conditions(weather) {
 const [cloud,rain,snow,storm,wind,fog,thunder]=Object.hasOwn(kinds,weather)?kinds[weather]:kinds.cloudy;
 return {weather,cloud,rain,snow,storm,wind,fog,thunder};
}
function tone(s,n,d,e,grey){
 const base=blend(blend(n,d,s.day),e,s.dusk*.87);
 const cover=Math.min(.92,s.cloud**2*.72+s.storm*.47);
 return blend(base,blend(grey.map(x=>floor(x*.31)),grey,.16+s.day*.84),cover);
}
function skyColors(s){
 const top=tone(s,[8,14,39],[35,119,189],[72,79,141],[71,86,111]);
 const mid=tone(s,[21,40,83],[93,178,225],[242,123,116],[131,155,177]);
 const edge=tone(s,[66,95,142],[211,234,244],[255,208,111],[185,197,208]);
 if(s.id===1)return [blend(top,[35,91,129],.4*s.day),blend(mid,[248,139,92],.42*s.day),blend(edge,[255,210,137],.88*s.day)];
 if(s.id===2)return [blend(top,[18,33,48],.32),blend(mid,[54,129,159],.35),blend(edge,[250,150,87],.36)];
 if(s.id===3)return [blend(top,[67,33,116],.41),blend(mid,[164,86,218],.44),blend(edge,[255,116,127],.5)];
 if(s.id===4)return [blend(top,[4,13,31],.43*(1-s.day)),blend(mid,[11,49,83],.42*(1-s.day)),blend(edge,[35,179,187],.46*(1-s.day))];
 if(s.id===5)return [blend(top,[255,146,181],.42*s.day),blend(mid,[255,194,178],.58*s.day),blend(edge,[255,216,157],.65*s.day)];
 if(s.id===6)return [blend(top,[0,160,197],.62*s.day),blend(mid,[92,221,233],.64*s.day),edge];
 if(s.id===7)return [blend(top,[123,45,79],.33*s.dusk),blend(mid,[235,86,32],.71*s.dusk),blend(edge,[255,170,39],.75*s.dusk)];
 return [top,mid,edge];
}
let starField;
function stars(g,s){
 const w=(1-s.day)*(1-s.dusk*.68)*(1-s.cloud*.92);
 if(w<.01)return;
 g.save();g.globalAlpha=w;
 starField??=Array.from({length:225},(_,j)=>({
   origin:rand(j)*640,speed:.22+.16*rand(33+j),y:rand(j+881)*146,
   r:.42+rand(j+313)**4*1.38,frequency:1+rand(282+j),
   colour:j%3?'rgba(235,248,255,':'rgba(255,223,174,'
 }));
 for(let j=0;j<(s.id===4?225:112);j++){
   const {origin,speed,y,r,frequency,colour}=starField[j];
   const x=mod(origin+s.t*speed,640);
   const val=.55+.4*sin(s.t*frequency+j);
   g.fillStyle=colour+val+')';
   if(s.id===3)g.fillRect(round(x/2)*2,round(y/2)*2,2,2);
   else g.fillRect(x,y,r,r);
   if(j%13===1){g.fillRect(x-2*val,y,5*val,1);g.fillRect(x,y-2*val,1,5*val)}
 }
 const n=floor((s.t+2)/11),p=mod(s.t+2,11)/1.4;
 if(p<=1){
   const x=425+rand(n)*145-150*p, y=12+78*p;
   let streak=g.createLinearGradient(x,y,x+72,y-37);
   streak.addColorStop(0,rgb([241,251,255],sin(p*Math.PI)));streak.addColorStop(1,'#adceff00');
   poly(g,[x,y-1,x+72,y-37,x,y+1],streak);glow(g,x,y,5,[224,255,255],sin(p*Math.PI));
 }
 g.restore();
}
function celestial(g,s){
 const {sunX:x,sunY:y,night,cloud,t,id}=s;
 const r=(night?15:23)*(id===1?1.34:1);
 const light=night?[195,226,255]:[255,218,122];
 g.save();g.globalAlpha=clamp(1.05-pow(cloud,2)*1.3)*s.visible;
 glow(g,x,y,night?60:118,light,.72+.08*sin(t));
 if(id===1||id===3){
   g.save();g.translate(x,y);g.rotate(t*.046);g.fillStyle=rgb(light,.22);
   for(let j=0;j<20;j++){g.rotate(Math.PI/10);g.fillRect(-1.5,r+6,3,7+5*cos(t+j))}g.restore();
 }else if(!night){
   g.save();g.translate(x,y);g.rotate(.017*t);
   for(let j=0;j<13;j++){
     g.rotate(tau/13);let d=130+54*sin(t*.4+j*9);
     const beam=g.createLinearGradient(0,0,d,0);beam.addColorStop(0,'#fff6b934');beam.addColorStop(1,'#fff7dd00');
     poly(g,[0,0,d,-d*.07,d,d*.07],beam);
   }g.restore();
 }
 const color=night?'#fff5ce':vert(g,y-r,y+r,['#fffef1','#ffed97']);
 if(id===3){
   g.fillStyle=color;
   let a=round(x/2)*2,b=round(y/2)*2;
   for(let h=-r;h<r;h+=2){const z=round(sqrt(r*r-h*h)/2)*2;g.fillRect(a-z,b+h,2*z,2)}
 }else{
   oval(g,x,y,r,r,color);
   if(night)for(let k=0;k<12;k++)oval(g,x+(rand(k)-.5)*r*1.35,y+(rand(k+5)-.5)*r*1.35,1+rand(k+91)*2,1.3+rand(k+13)*2,'#947e621f');
 }
 g.restore();
}
// Periodic multi-octave cloud texture with illuminated edges, cached per sky layer.
const vapour=[];
function noise(x,y,n,k){
 let a=floor(x),b=floor(y),u=x-a,v=y-b;
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 const val=(i,j)=>rand(mod(i,n)*107+j*37+k);
 return (val(a,b)*(1-u)+val(a+1,b)*u)*(1-v)+(val(a,b+1)*(1-u)+val(a+1,b+1)*u)*v;
}
// Sample each periodic lattice point once per octave. Adjacent pixels share
// the same four corners, especially in the large, low-frequency cloud layers.
function cloudField(W,H,layer){
 const field=new Float32Array(W*H);
 for(let q=0,weight=.46;q<6;q++,weight*=.55){
   const n=(layer?6:9)*(1<<q),stride=n+1;
   const lattice=new Float32Array(stride*(Math.ceil(n*.72)+1));
   const seed=1421*layer+q*59+93;
   for(let j=0;j*stride<lattice.length;j++){
     for(let i=0;i<n;i++)lattice[j*stride+i]=rand(i*107+j*37+seed);
     lattice[j*stride+n]=lattice[j*stride];
   }
   for(let y=0;y<H;y++){
     const vy=y/H*n*.72,row=floor(vy)*stride;
     let v=vy-floor(vy);v=v*v*(3-2*v);
     for(let x=0;x<W;x++){
       const ux=x/W*n,p=row+floor(ux);
       let u=ux-floor(ux);u=u*u*(3-2*u);
       const a=lattice[p]*(1-u)+lattice[p+1]*u;
       const b=lattice[p+stride]*(1-u)+lattice[p+stride+1]*u;
       field[y*W+x]+=weight*(a*(1-v)+b*v);
     }
   }
 }
 return field;
}
function mistMap(g,s,layer,colors){
 const W=576,H=136;
 const {field,tiles}=vapour[layer]??={field:cloudField(W,H,layer),tiles:new Map()};
 const key=[round(s.cloud*35),round(s.day*16),round(s.dusk*16),s.id,round(s.storm*15)].join('/');
 // Multiple visible weather cards may need different lighting at the same time.
 // Reuse the oldest texture when the cache is full rather than allocating more.
 let tile=tiles.get(key);
 if(!tile){
   if(tiles.size>=10){
     const oldest=tiles.keys().next().value;
     tile=tiles.get(oldest);
     tiles.delete(oldest);
   }else tile=makeCanvas(W,H);
   const ctx=tile.getContext('2d');
   const frame=ctx.createImageData(W,H),pix=frame.data;
   const threshold=.77-.48*s.cloud+(layer?.11:0);
   const cold=blend(blend(colors[0],[22,31,53],.24),[56,72,93],s.storm*.55);
   const lit=blend(blend(colors[1],blend([172,193,245],[255,255,255],s.day),.88-s.storm*.4),[255,199,151],.85*s.dusk);
   const lightY=.46+.5*s.day;
   for(let i=0;i<W*H;i++){
     let v=field[i],y=floor(i/W)/H;
     const a=smooth(threshold-.05,threshold+.155,v)*smooth(1,.68,y);
     if(!a)continue;
     const relief=(field[Math.min(W*H-1,i+5*W+3)]-v)*-2.7;
     let light=clamp(lightY+relief+.22*y-.99*(v-threshold)-.34*s.storm);
     const p=i*4;
     for(let j=0;j<3;j++)pix[p+j]=cold[j]+(lit[j]-cold[j])*light;
     pix[p+3]=255*a;
   }
   ctx.putImageData(frame,0,0);
   tiles.set(key,tile);
 }
 const w=layer?1010:860;
 const x=mod(s.t*(layer?15:7)*(.48+s.wind*1.78)+layer*302,w);
 g.save();g.globalAlpha=clamp(.24+s.cloud)*(layer?.79:.97);
 for(const shift of [x-w,x])g.drawImage(tile,shift,-12+layer*51+4*sin(s.t*.2+layer),w,layer?150:185);
 g.restore();
}
function cutClouds(g,s){
 const pix=s.id===3;
 for(let i=0;i<13;i++){
   let x=mod(rand(i+80)*955+s.t*(7+s.wind*20)*(.47+rand(i+27)),955)-155;
   const y=15+rand(i+272)*85;
   let r=6+rand(i+15)*23;
   g.save();g.globalAlpha=clamp((s.cloud-i*.065)*9)*(.46+.45*rand(i));
   const hi=rgb(blend([138,159,230],[254,248,224],s.day)),lo=rgb(blend([84,90,159],[226,171,166],s.day));
   if(pix){
     x=round(x/2)*2;
     for(let j=0;j<18;j++){
       const h=round((.24+.64*sin(Math.PI*j/18)+.2*sin(j*.91))*r/4)*4;
       g.fillStyle=lo;g.fillRect(x+6*j,round(y)-h,6,h);
       g.fillStyle=hi;g.fillRect(x+6*j,round(y)-h,6,Math.max(3,h*.52));
     }
   }else{
     for(let q=0;q<2;q++){
       const col=q?hi:lo;
       g.beginPath();g.moveTo(x-r*2,y+2-q*3);
       g.bezierCurveTo(x-r*1.97,y-r*.79,x-r*1.44,y-r*.82,x-r*1.06,y-r*.76);
       g.bezierCurveTo(x-r*.65,y-r*2,x+r*.55,y-r*1.69,x+r*.78,y-r*.77);
       g.bezierCurveTo(x+r*1.65,y-r*1.1,x+r*1.94,y-r*.57,x+r*2,y+2-q*3);
       g.closePath();g.fillStyle=col;g.fill();
     }
   }
   g.restore();
 }
}
const skies=new WeakMap();
function drawSky(g,s){
 const {id,day,dusk,cloud,storm}=s;
 let sky=skies.get(g);
 if(!sky||sky.id!==id||sky.day!==day||sky.dusk!==dusk||sky.cloud!==cloud||sky.storm!==storm){
   const colors=skyColors(s);
   sky={id,day,dusk,cloud,storm,colors,gradient:vert(g,0,175,colors.map(v=>rgb(v)))};
   skies.set(g,sky);
 }
 const {colors}=sky;
 g.fillStyle=sky.gradient;g.fillRect(0,0,640,240);
 stars(g,s);
 if(s.id===4)ribbon(g,s);
 celestial(g,s);
 if(s.id===1||s.id===3)cutClouds(g,s);
 else if(s.cloud>.08){mistMap(g,s,0,colors);mistMap(g,s,1,colors)}
 if(s.dusk>.02)glow(g,s.dawn?238:540,157,148,[255,174,88],s.dusk*(1-.82*s.cloud)*.62);
}
