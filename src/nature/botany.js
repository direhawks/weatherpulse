// Rooted foreground plants. Each bank starts beneath the bottom edge of the
// 1200 x 432 scene. Bare shorelines and the open-water views stay clear.
function createBotany() {
  const {sin,cos,PI,floor,min,max}=Math;
  const banks={
    diner:[[0,140,51,24]],
    steam:[[36,287,58,46]],
    camper:[[12,380,86,75],[410,545,44,40],[986,1199,40,32]],
    tram:[[12,208,55,43],[352,561,73,55]],
    pier:[[12,289,58,52]],
    lighthouse:[[954,1180,51,44]],
    cabin:[[10,186,61,24]],
    glacier:[[935,1200,45,33]],
    waterfall:[[23,320,61,41]],
    observatory:[[598,702,53,24],[988,1204,62,54]],
    orchard:[[91,348,58,43],[957,1189,49,32]],
    windmill:[[12,353,98,95],[824,1004,78,43]],
    bridge:[[75,247,60,31]],
    cliffs:[[841,1204,86,84]],
    beeches:[[174,462,71,44],[1055,1217,58,32]],
    harbour:[[1080,1218,112,58]],
    oak:[[544,727,48,34],[878,1195,72,65]]
  };
  // Stem hue, saturation, seasonal growth, density of flowering heads.
  const cycle=[
    [35,28,.54,.10], [50,28,.55,.16], [75,38,.68,.22],
    [83,53,.81,.29], [81,58,.93,.22], [74,54,1,.25],
    [62,54,1.08,.24], [48,55,1.05,.20], [39,51,.93,.17],
    [30,39,.84,.16], [32,28,.71,.13], [32,25,.60,.09]
  ];
  const flowers=['seed','bell','crocus','anemone','cup','daisy','daisy','lace','lace','seed','seed','seed'];
  const W=76,H=116,X=38,Y=113;
  let key='',sheet,soft,plants;
  function nursery(s,light,snow) {
    const m=s.month,id=s.theme,wood=['bridge','beeches','waterfall'].includes(id);
    const field=id==='windmill',reed=id==='harbour'||id==='cabin';
    const [hue,sat,growth,bloom]=cycle[m];
    const summer=m>=4&&m<=8, ripe=field&&(m===5||m===6||m===7);
    let seed=459+s.seed*197;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    // Rasterise the small head and leaf structures once per light regime.
    // In the animation loop only stem bending and gust propagation remain.
    const kinds=['grass','grass','seed',wood&&summer?'fern':ripe?'wheat':reed?'reed':flowers[m]];
    if(field&&!ripe)kinds[3]='seed';
    if(wood&&(m===2||m===3))kinds[3]='anemone';
    sheet=document.createElement('canvas');sheet.width=8*W;sheet.height=4*H;
    const c=sheet.getContext('2d');
    const tint=(h,a,v)=>'hsl('+h+' '+a+'% '+max(3,min(99,v*light))+'%)';
    const dot=(x,y,w,h,ang,col)=>{
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,ang,0,PI*2);c.fill();
    };
    for(let i=0;i<32;i++){
      const type=kinds[i>>3],d=rand(),f=.68+rand()*.40;
      const autumn=type==='seed'||ripe||reed&&m>=7||field&&!ripe;
      const h=(autumn?37:hue)+rand()*13-5;
      const v=(wood?17:24)+rand()*23+(autumn?10:0);
      const stem=tint(h,sat,v),rim=tint(h-8,sat+7,v+22);
      c.save();
      c.translate(i%8*W+X,floor(i/8)*H+Y);
      c.beginPath();c.rect(-X+1,-Y+1,W-2,H-2);c.clip();
      const reach=type==='grass'?86:type==='fern'?74:type==='wheat'||type==='reed'?72:79;
      const dx=rand()*24-12;
      const blade=(x,y,ex,ey,b,colour)=>{
        const bend=(ex-x)*.24;
        c.fillStyle=colour;c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(x+bend-b,y+(ey-y)*.77,ex,ey);
        c.quadraticCurveTo(x+bend+b,y+(ey-y)*.67,x,y);c.fill();
      };
      c.strokeStyle=stem;c.lineWidth=type==='grass'?.58:1.28;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-dx*.14,-reach*.7,dx,-reach);c.stroke();
      if(type==='grass'||type==='bell'||type==='crocus'||type==='wheat'||type==='reed'){
        for(let j=0;j<5;j++){
          const tx=(1-2*rand())*35,ty=-(24+rand()*65);
          blade(0,0,tx,ty,(reed?2.45:.8)+rand()*1.27,j%3?stem:rim);
        }
      }
      if(type!=='fern'){
        c.translate(dx,-reach);
        c.rotate(dx*.025+(rand()-.5)*.38);
      }
      if(type==='fern'){
        for(let j=0;j<15;j++){
          const u=j/15;
          const x=dx*(1-u)*(1-1.28*u),y=-reach*(1-u)*(1+.4*u);
          const length=(4+17*sin(PI*j/17))*(.76+rand()*.22);
          for(const k of [-1,1]){
            blade(x,y,x+k*length,y-7-rand()*6,1.8+rand()*2.9,j%2?stem:rim);
          }
        }
      } else if(type==='reed'||type==='wheat'||type==='seed'){
        const thin=type==='seed',grain=type==='wheat';
        for(let j=0;j<16;j++){
          const x=(j%2?1:-1)*(.8+rand()*1.92),y=-j*1.35;
          const col=tint(31+rand()*13,grain?64:40,39+rand()*41);
          blade(0,y,x*(thin?2.7:1.8),y-6-rand()*11,.43,col);
          dot(x,y,thin?.61:1.55,thin?2:3.64,x*.23,col);
        }
      } else if(type==='bell'){
        c.strokeStyle=stem;c.beginPath();c.moveTo(0,.1);c.quadraticCurveTo(6,-13,10,-4);c.stroke();
        dot(10,-3,2,2,0,stem);
        for(let j=-1;j<=1;j++)dot(10+j*1.8,2,1.75,5.2,-.26*j,tint(56,24,84+9*rand()));
      } else if(type==='crocus'){
        const purple=i%3!==0;
        for(let j=-2;j<=2;j++)dot(j*1.47,-5,2.1,7,-.31*j,tint(purple?266:43,71,55+rand()*19));
        dot(0,-7,1.1,2.9,0,tint(44,91,64));
      } else if(type==='lace'){
        for(let j=0;j<21;j++){
          const x=(rand()-.5)*18,y=-7+Math.abs(x)*.25+3*rand();
          blade(0,0,x,y,.3,stem);
          dot(x,y,.9+rand(),.72+rand(),0,tint(46,45,68+rand()*23));
        }
      } else if(type==='anemone'||type==='daisy'||type==='cup'){
        const n=type==='anemone'?7:type==='cup'?6:14;
        c.scale(f, (.32+.66*d)*f);
        for(let j=0;j<n;j++){
          const a=j*PI*2/n+.11*rand();
          const col=type==='cup'?tint(46,95,58+rand()*12):tint(46,27,83+rand()*16);
          dot(6*sin(a),6*cos(a),n>10?1.38:3.53,4.6+rand(),-a,col);
        }
        dot(0,0,3.3,3.25,0,tint(31,83,41));
        dot(.38,-.88,2.88,2.12,0,tint(46,94,62));
      }
      if(snow&&type!=='grass'&&type!=='fern')dot(0,type==='seed'||type==='reed'?-20:-2,3.8,2.1,-.15,tint(209,38,95));
      c.restore();
    }
    // Out-of-focus stems in front of the focal plane share one softened atlas.
    soft=document.createElement('canvas');soft.width=sheet.width;soft.height=sheet.height;
    const b=soft.getContext('2d');
    b.filter='blur(1.05px)';b.drawImage(sheet,0,0);
    plants=[];
    for(const [left,right,height,count] of banks[id]){
      const group=Array.from({length:6},()=>left+rand()*(right-left));
      const bankHeight=height*(ripe?1.14:field?.39:1)*growth*(snow?.73:1);
      const proportion=ripe?.49:reed?.38:bloom;
      for(let j=0;j<count;j++){
        let special=rand()<proportion;
        if(snow&&!ripe&&!reed&&m>0&&m<9)special=false;
        const row=special?3:rand()<(summer?.16:.26)?2:floor(rand()*2);
        const col=floor(rand()*8),z=rand(),u=rand();
        const x=special&&!ripe?group[j%group.length]+(u-.5)*42:left+u*(right-left);
        const length=bankHeight*(.56+.51*z)*(.80+.28*rand())*(row===3?1.11:1);
        const alpha=(.53+.31*rand())*(wood?.83:field||reed?.77:1)*(snow?.66:1);
        plants.push({x,y:434+rand()*8,col,row,z,length,alpha,
          lean:(rand()-.5)*(row===3?.54:.91)+.11*sin(x*.047),phase:rand()*PI*2});
      }
    }
    plants.sort((a,b)=>a.z-b.z);
  }
  return function paintBotany(g,s){
    if(!banks[s.theme])return;
    const snow=s.weather==='snowy';
    const light=Math.round(10*(1-.65*s.night-.14*s.cover+.08*s.dusk))/10;
    const k=[s.theme,s.month,light,snow].join('/');
    if(k!==key){nursery(s,light,snow);key=k}
    const wind=s.wind,t=s.t;
    g.save();
    for(const p of plants){
      const gust=sin(t*1.83-p.x*.013)+.46*sin(t*3.13-p.x*.034+.48*p.phase);
      const flutter=sin(t*(3.28+.67*p.z)+p.phase);
      const angle=p.lean+(.022+.165*wind)*gust+.19*wind+(.008+.035*wind)*flutter;
      const z=p.length/90;
      g.save();g.translate(p.x,p.y);g.rotate(angle);g.scale(z,z);
      g.globalAlpha=p.alpha;
      g.drawImage(p.z>.83 || p.z<.24 ? soft : sheet,p.col*W,p.row*H,W,H,-X,-Y,W,H);
      g.restore();
    }
    g.restore();
  };
}
