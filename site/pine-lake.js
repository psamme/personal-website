(() => {
function forest(dark,small,w,h,makeCanvas) {
 const W=small?108:160,H=29,dx=w/W,dy=h/H;
 const layers={};let cells=Array.from({length:H},()=>Array(W));
 function save(name){
   layers[name]=cells;
   cells=Array.from({length:H},()=>Array(W));
 }
  // Paper, fog, far hills, rock, woods, pine, sunlight, highlights
  const ink=dark ?
    ['#101b18','#4b6562','#71938b','#8cb3ac','#83aea0','#99ceb0','#c0ebc4','#fff2bd','#c9be85'] :
    ['#fbfcf9','#adc3b8','#749c89','#43755f','#41775e','#235b40','#063c25','#ed7f21','#f8a524'];
  let seed=326;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=s=>s[Math.floor(rand()*s.length)];
  function put(x,y,s,k) {
    if(x>=0 && x<W && y>=0 && y<H) cells[y][x]=[s,k];
  }
  function line(x,y,s,k) { [...s].forEach((c,i)=>put(x+i,y,c,k)) }
  const sunX=Math.round(W*.644);
  for(let x=0;x<W;x++){
    for(let y=0;y<15;y++){
      const X=(x-sunX)*dx/dy,Y=y-6;
      // Preserve the original ridge seed when the moving stars replace fixed ones.
      if(dark && rand()<.031) { rand(); rand(); }
      if(X*X+Y*Y<=13 && (!dark || (X-1.6)**2+(Y+1.2)**2>11)) {
        put(x,y,Y<1?'@':pick('@@%#'),Y>1?7:8);
      }
    }
  }
  if (!dark) {
    line(sunX-11,8,'--===',8); line(sunX+3,9,'====--',8);
    line(sunX-6,10,'---=====',8);
    const wing=String.fromCharCode(92)+'/';
    for (const [x,y] of [[.204,5],[.237,3],[.275,4],[.492,8],[.525,7]]) line(Math.floor(W*x),y,wing,4);
  }
  save("sky");
  function profile(points,x){
    let i=1;
    while(x>points[i][0]) i++;
    const [u,v]=points[i-1],[a,b]=points[i];
    return v+(x-u)/(a-u)*(b-v);
  }
  const far=[[0,10],[.13,15],[.23,10],[.31,15],[.49,9],[.59,15],[.69,11],[.72,12],[.79,8],[.9,14],[1,11]];
  const near=[[0,14],[.16,17],[.245,14],[.29,10],[.32,11],[.36,7],[.395,4],[.415,6],[.43,6.8],[.47,11],[.49,10],[.57,16],[.62,14],[.65,15],[.744,10.5],[.84,17],[1,12]];
  for(let x=0;x<W;x++){
    const t=x/W;
    const back=Math.round(profile(far,t)+rand()-.5);
    const top=Math.round(profile(near,t)+rand()*1.3-.65);
    for(let y=back;y<20;y++)put(x,y,pick(':-/+=^'),1);
    for(let y=top;y<20;y++){
      const edge=y-top;
      const slope=profile(near,Math.min(1,t+.01))-profile(near,t);
      const vein=Math.cos(x*.63+y*.96)+Math.sin(x*.26+y*.35);
      const shadow=(x-W*.395)>(y-4)*.66 && t<.55;
      if(edge===0) put(x,y,slope<0?'/':slope===0?'^':String.fromCharCode(92),3);
      else if(y<9+vein && !shadow) put(x,y,pick('  ./  '),2);
      else if(shadow || (slope>0 && t>.59)) put(x,y,pick('/%#%+*='),vein>.4?3:2);
      else put(x,y,pick(':/+=--/'),vein>-.4?2:1);
    }
    const middle=Math.round(12+6*Math.sin(t*Math.PI)+1.2*Math.sin(t*17)+rand());
    for(let y=middle;y<=20;y++)put(x,y,y===middle?'^':pick('+#*%X'),y===middle?3:4);
    const forest=Math.round(9+11*Math.sin(t*Math.PI)+.8*Math.cos(t*23)+rand()*2);
    for(let y=forest;y<=20;y++)put(x,y,y===forest?'^':pick('MW#@&'),5);
    put(x,20,pick('=-_='),4);
  }
  save("land");
  // Keep wave patterns stable as their reflections drift.
  const riverSeed=seed;
  function water(frame){
  seed=riverSeed;
  for(let y=21;y<H;y++){
    const depth=y-21;
    for(let j=0;j<19;j++) {
      const x=Math.floor(rand()*W), len=1+Math.floor(rand()*7);
      const drift=Math.round(1.1*Math.sin(frame*.43+j*4+depth));
      if(depth>4 && rand()<.5)continue;
      line(x+drift,y,pick('_-~.').repeat(len),rand()<.47?2:3);
    }
    for(let j=0;j<3;j++) {
      const x=sunX+Math.floor((rand()-.5)*(11+depth))-2;
      line(x+Math.round(1.5*Math.sin(frame*.56+depth*2+j)),y,pick(['==','---','====','~~','--']),7+j%2);
    }
  }
  save("water");
  }
  water(0);
  function pine(cx,base,height,k){
    for(let r=0;r<height;r++) {
      const y=base-height+r+1;
      const spread=Math.floor((r+1)*.39*(r%3===1?.61:1));
      for(let i=-spread;i<=spread;i++){
        const edge=Math.abs(i)===spread;
        if(edge && spread>1 && rand()<.15)continue;
        let c=edge?pick('**+^'):pick('@%W#@#@');
        if(i===0)c=r===0?'^':r<3?'A':'M';
        put(cx+i,y,c,k-(rand()<.24?1:0));
      }
    }
  }
  for(let side of [0,1]){
    const at=t=>side?W-1-Math.round(t*W):Math.round(t*W);
    for(let i=0;i<.36*W;i++){
      const x=side?W-1-i:i;
      const coast=Math.floor(21+7*Math.pow(1-i/(.36*W),1.9));
      for(let y=19+Math.round(i/W*5);y<=coast;y++)put(x,y,pick('@M#%&'),5);
      if(i%3===1)pine(x,coast-1,Math.floor((.36-i/W)*26+rand()*4+1),4);
      if(i%4===0)line(x,coast+1,pick(['--','_','==']),4);
    }
    const trees=side ? [[.205,22,8],[.157,23,13],[.103,24,17],[.015,26,15],[.053,26,25],[.135,25,10],[.239,22,6]] :
      [[.206,22,9],[.158,23,14],[.112,24,11],[.017,26,18],[.078,26,24],[.137,25,9],[.265,22,5]];
    for(const [t,y,n] of trees)pine(at(t),y,n,6);
  }
  save("shore");
 const {PI,sin,cos,max,min,floor,abs,round}=Math;
 const tau=PI*2, clamp=x=>min(1,max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const noise=i=>{const a=sin(i*27.745+7)*37458.54;return a-floor(a)};
 const paper=ink[0];
 // Reuse rendered glyphs and static layers throughout the loop.
 const faces=new Map();
 function surface(){const c=makeCanvas(w,h);c.width=w;c.height=h;return c}
 function glyph(g,c,col,x,y,sz=1,alpha=1){
   if(x < -6 || x > W+6 || y < -6 || y > H+6 || c===' '||alpha<=0)return;
   const key=c+col+sz;let pic=faces.get(key);
   if(!pic){
     const r=Math.ceil(sz*dy*1.12);
     pic=makeCanvas(r*2,r*2);pic.width=pic.height=r*2;
     const ctx=pic.getContext('2d');
     ctx.font=(col===ink[1]?'':'bold ')+(dx*1.74*sz)+'px Menlo,Consolas,monospace';
     ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=col;
     ctx.fillText(c,r,r);faces.set(key,pic);
   }
   g.globalAlpha=clamp(alpha);
   g.drawImage(pic,round((x+.5)*dx)-pic.width/2,round((y+.56)*dy)-pic.height/2);
   g.globalAlpha=1;
 }
 function stamp(g,s,color,x,y,sz=1,a=1){
   for(let j=0;j<s.length;j++)glyph(g,s[j],color,x+j*sz,y,sz,a)
 }
 function layer(id,c=surface()){
   const g=c.getContext('2d');
   g.clearRect(0,0,w,h);
   if(id==="shore"||id==="land"){
     g.fillStyle=paper;
     layers[id].forEach((row,y)=>row.forEach(([ch,k],x)=>{
       g.fillRect(Math.floor(dx*x),Math.floor(dy*y),Math.ceil(dx)+.4,Math.ceil(dy)+.4);
     }))
   }
   layers[id].forEach((row,y)=>row.forEach(([ch,k],x)=>glyph(g,ch,ink[k],x,y)));
   return c
 }
 const sky=layer('sky'),land=layer('land'),shore=layer('shore'),lake=layer('water');
 let last=0;
 function strip(g,x,y,n,m,color=paper,opacity=1){
   g.globalAlpha=opacity;g.fillStyle=color;g.fillRect(x*dx,y*dy,n*dx,m*dy);g.globalAlpha=1
 }
 // Begin underwater. The first visible glyphs in the swim appear around 9.2 seconds.
 const surfaceAt = 9.2;
 const quietSeconds = 3;
 function drawMonster(g,elapsed,still){
   const t = still ? 0 : (elapsed + surfaceAt - quietSeconds) % 12;
   const s=small?.84:1;
   const a=t*tau/12, cx=W*(.50+.137*sin(a-.56)), y=24.1+sin(a*4)*.28;
   const items=[];
   const sub=9.8*smooth((.01-cos(a-.5))*1.9);
   const k='#103948', mid='#137886',rose='#cf682b';
   const px=z=>cx+z*s;
   // The surface clips the neck and each travelling hump separately.
   function sprite(z,h,c,col=k,sz=1){
     let py=y+(h+.32*sin(2*a))*s+sub;
     if(py>24.42)return;
     items.push([c,col,px(z),py,s*sz])
   }
   function row(z,h,str,col=k){for(let j=0;j<str.length;j++)sprite(z+j,h,str[j],col)}
   const ripple=(x,py,r,amp)=>{
     for(let b=0;b<36;b++){
       const u=b*tau/36;
       glyph(g,abs(sin(u))>.48?'_':sin(2*u)>0?'\\':'/',ink[3],x+r*cos(u),py+r*.122*sin(u),1,amp);
     }
   };
   for(let j=0;j<3;j++){
     let f=((t/2)+j/3)%1;
     ripple(px(5-2*f),24.56,5+f*12,(1-f)*.78*clamp(1-sub/7));
   }
   for(let i=0;i<2;i++){
     const l=-4-i*10, h=3.1-i*.95+.45*sin(5*a-i);
     for(let u=-5;u<=5;u++){
       let v=1-h*(1-(u/5)**2);
       sprite(l+u,v,u<0?'/':u>0?'\\':'=',k);
       sprite(l+u,v+1,'#',mid);
       if(u%2===0)sprite(l+u,v-.64,'^',rose,.8);
     }
   }
   let lean=.65*sin(a*3);
   for(let j=0;j<7;j++){
     const u=4+2*sin((j+1)*.52)+lean*j/6;
     const r=2-.1*j;
     for(let i=-floor(r);i<=floor(r);i++){
       sprite(u+i,-j,i===-1?'#':i===1?'%':'@',i===1?mid:k);
     }
     sprite(u+1.85,-j,'/','#c28238',.88);
     if(j%2===0)sprite(u-1.84,-j-.6,'<',rose,.96);
   }
   const z=3+lean;
   row(z-1,-8,'(   )');row(z,-7,'/MMM\\');row(z-1,-6,'|@@@@@@@o)');
   row(z,-5,'\\####___/',mid);row(z+3,-5,'----',k);
   sprite(z+3,-6,cos(6*a+1)>.987?'-':'O','#fff1c6',1);
   sprite(z+3.1,-6,'.',k,.78);
   sprite(z+6,-6,'.','#fff1c6');
   row(z,-7.74,'^ ^',rose);
   for(const [c,col,x,y,size] of items) strip(g,x+.5-size*.72,y+.5-size*.74,size*1.45,size*1.5,paper,.95);
   for(const args of items)glyph(g,...args);
   if(sub<2){
     for(let j=0;j<3;j++){
       const q=(t/1.5+j/3)%1;
       glyph(g,q<.46?'o':'.',ink[3],px(13+1.6*sin(q*tau+j)),24-q*3.1,.85,1-q);
     }
     for(let j=0;j<5;j++)stamp(g,'~~',mid,px(j*6-17),24.65+.3*cos(a*4+j),.92,.86);
   }
   if(sub>1){
     // Leave a quiet gap between the dive and the bubbles preceding the next rise.
     const bubbles = smooth((t-8.6)/.6) + (1-smooth((t-5.2)/.6));
     if(bubbles<=0)return;
     for(let j=0;j<5;j++){
       const f=(t/2+j*.2)%1;
       const bx=px(-4+j*2+sin(6*f+j));
       glyph(g,j%2?'O':'o',ink[3],bx,24.8-3*f,1.35,bubbles*clamp(sub/4)*(1-f*f));
       stamp(g,'~~',ink[2],bx-1,25,1.2,.7*bubbles);
     }
   }
 }
 function aurora(g,t){
   const a=t*tau/12;
   const cols=['#6777ce','#8c7ccc','#58bbbd','#54deb4','#b2ffd5'];
   for(let x=0;x<W;x++){
     const u=x/W, v=8*u+sin(a)*.75+sin(u*17+a*2)*.38;
     const edge=6.3+2.7*sin(v)+1.15*cos(v*2.6+a)+.5*sin(v*4+a*2);
     const glow=.5+.22*cos(4*a-34*u)+.18*sin(u*85+a*2)+.12*cos(u*317);
     for(let j=0;j<11;j++){
       let f=j/10, py=edge-j+.14*sin(x+a);
       if(py<-.5)continue;
       const intensity=(.27+glow)*(.8-.79*f)*(.73+.27*cos(a*2-u*12));
       glyph(g,j===0?'~':j===1?'=':j<=3?'/':j<7?'|':':',cols[j===0?4:j<3?3:j<5?2:j<7?1:0],x-j*.4,py,1,intensity*1.4);
     }
   }
   for(let j=0;j<108;j++){
     let x=noise(j+121)*W, y=noise(j+191)*14, f=(.5+.5*cos(a*(3+j%4)+j*45))**4;
     glyph(g,j%9===0&&f>.55?'*':j%3===0?'+':'.',ink[6],x,y,.77+.35*(j%2),.33+f*.67)
   }
   for(const [u,v,offset,spd] of [[.55,0,.43,1.6],[.86,1,3.25,1.4],[.4,-1,5.6,1.9],[.76,0,8.1,1.3],[.52,1,10.6,1.5]]){
     let p=((t+12-offset)%12)/spd;
     if(p>1)continue;
     for(let j=0;j<23;j++){
       let m=p-j*.016;
       const x=(u-m*.3)*W,yy=v+m*11;
       const alpha=clamp(m*7)*clamp((1-p)*4)*(1-j/23);
       glyph(g,j===0?'*':j<4?'/':j<12?'-':'.',ink[7],x,yy,1,alpha);
     }
   }
 }
 function lightsWater(g,t){
   const a=t*tau/12;
   for(let j=0;j<80;j++){
     const z=noise(j+5)*.74+.13, y=noise(j+3)*7+21;
     const f=.48+.27*cos(z*41+a*2)+.25*sin(a*5+j);
     stamp(g,j%2?'--':'~~','#5ad9bf',W*z+sin(j+3*a)*2,y,1,f*.72);
   }
 }
 function fireflies(g,t){
   const a=t*tau/12;
   for(let j=0;j<35;j++){
     const u=noise(j+101)*.29,x=(j%2?u:1-u)*W+2*cos(j+a*2),y=13+noise(j+10)*15+1.4*sin(j+a*2);
     const f=(.5+.5*sin(a*(2+j%3)+j*3.3))**3;
     glyph(g,'*',ink[7],x,y,.9,f);
   }
 }
 return function paint(g,t,still=false){
   const frame=round(7.5+7.5*sin(t*tau/12));
   if(last!==frame){water(frame);layer('water',lake);last=frame}
   g.fillStyle=paper;g.fillRect(0,0,w,h);
   if(dark)aurora(g,t);
   g.drawImage(sky,0,0);g.drawImage(land,0,0);g.drawImage(lake,0,0);
   if(dark) lightsWater(g,t);
   else drawMonster(g,t,still);
   g.drawImage(shore,0,0);
   if(dark) fireflies(g,t);
 }
}

const canvas = document.querySelector('#landscape');
const ctx = canvas.getContext('2d');
const root = document.documentElement;
const toggle = document.querySelector('#theme');
const compact = matchMedia('(max-width: 680px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dayLabel = canvas.getAttribute('aria-label');
const nightLabel = 'Northern lights shimmer over a mountain lake, with shooting stars and fireflies in the pines.';
let paint, previous, request, sizeKey;
let time = 0, visible = false;

function prepare() {
  const night = root.dataset.theme === 'night';
  const scale = Math.min(3, Math.max(2, devicePixelRatio));
  const width = Math.round(canvas.clientWidth * scale);
  const height = Math.round(canvas.clientHeight * scale);
  const key = [night, compact.matches, width, height].join('/');
  if (!width || !height || sizeKey === key) return;
  sizeKey = key;
  canvas.width = width;
  canvas.height = height;
  toggle.setAttribute('aria-label', night ? 'Switch to light mode' : 'Switch to dark mode');
  canvas.setAttribute('aria-label', night ? nightLabel : dayLabel);
  paint = forest(night, compact.matches, width, height, () => document.createElement('canvas'));
  paint(ctx, time, reduced.matches);
}

function tick(now) {
  if (previous == null) previous = now;
  if (now - previous >= 39) {
    time = (time + Math.min(.15, (now - previous) / 1000)) % 12;
    previous = now;
    paint(ctx, time);
  }
  request = requestAnimationFrame(tick);
}

function updateMotion() {
  cancelAnimationFrame(request);
  previous = null;
  if (reduced.matches) {
    time = 0;
    if (paint) paint(ctx, time, true);
  } else if (paint && visible && !document.hidden) {
    request = requestAnimationFrame(tick);
  }
}

toggle.onclick = lakeTheme.toggle;
root.addEventListener('landscapechange', () => {
  time = 0;
  prepare();
  updateMotion();
});

prepare();
new ResizeObserver(prepare).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(canvas);
reduced.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', updateMotion);
})();

// Small pixel illustrations for the experience entries.
const sprites = {
  stack: [
    '................',
    '...rrrrrrrrrrrr.',
    '..rrpppppppppr..',
    '..rrpppppppppr..',
    '...rrrrrrrrrrrr.',
    '.gggggggggggg...',
    '..gpppppppppgg..',
    '..gpppppppppgg..',
    '.gggggggggggg...',
    '...vvvvvvvvvvvv.',
    '..vvpppppppppv..',
    '..vvpppppppppv..',
    '...vvvvvvvvvvvv.'
  ],
  keys: [
    '..........ii....',
    '.......iii......',
    '.......i........',
    '.iiiiiiiiiiiiii.',
    'iaaaaaaaaaaaaaai',
    'iapipipipipipiai',
    'iaaaaaaaaaaaaaai',
    'iaipipipipipipai',
    'iaaaaaaaaaaaaaai',
    'iapipppppppipiai',
    'iaaaaaaaaaaaaaai',
    '.iiiiiiiiiiiiii.'
  ],
  thought: [
    '...gggggggggg...',
    '..gppppppppppg..',
    '.gppppvvvpppppg.',
    '.gpppvpppvppppg.',
    '.gpppppppvppppg.',
    '.gppppppvpppppg.',
    '.gpppppvppppppg.',
    '.gppppppppppppg.',
    '.gpppppvppppppg.',
    '..gppppppppppg..',
    '...gggpgggggg...',
    '....gpg.........',
    '...ggg..........'
  ],
  book: [
    '................',
    '................',
    '...gggg..gggg...',
    '.ggppppggppppgg.',
    '.gpllllggllllpg.',
    '.gplpllggllplpg.',
    '.gpllllggllllpg.',
    '.gplpllggllplpg.',
    '.gpllllggllllpg.',
    '.gpllllggllllpg.',
    '.gpppppggpppppg.',
    '.ggggggppgggggg.',
    '.......gg.......'
  ],
  peaks:[
    '................',
    '................',
    '.........ii.....',
    '........ippi....',
    '.......ipppi....',
    '....ii.ippppi...',
    '...ippiibpbbi...',
    '...ippiabbabbi..',
    '..ipaabiabbabi..',
    '..iaaabiabbbabi.',
    '.iaaabbbiaabbbi.',
    'iaaaabbbiaabbbbi',
    'iiiiiiiiiiiiiiii'
  ],
  bee:[
    '................',
    '.....ii..ii.....',
    '....ippiippi....',
    '....ippiippi....',
    '....ippiippi..i.',
    '...iiiiiiiiiii..',
    '..iyyiyyiiyyyi..',
    '..iyyiyyiiyyiyi.',
    '.iiyyiyyiiyyiyi.',
    '..iyyiyyiiyyyyi.',
    '...ioiooiioooi..',
    '....iiiiiiiii...',
    '......i...i.....'
  ],
  library:[
    '.......ii.......',
    '.....iiaaii.....',
    '...iiaappaaii...',
    '.iiaaaappaaaaii.',
    'iiiiiiiiiiiiiiii',
    '.aaaaaaaaaaaaaa.',
    '..ib..ib..ib.ib.',
    '..ib..ib..ib.ib.',
    '..ib..ib..ib.ib.',
    '..ib..ib..ib.ib.',
    '..ib..ib..ib.ib.',
    '.iaaaaaaaaaaaai.',
    'iiiiiiiiiiiiiiii'
  ],
  music:[
    '................',
    '...........vvv..',
    '.......vvvvvvv..',
    '....vvvvvvvvvv..',
    '....vvvvv...vv..',
    '....vv......vv..',
    '....vv......vv..',
    '....vv......vv..',
    '....vv....vvvv..',
    '....vv...vvvvv..',
    '..vvvv...vvvv...',
    '.vvvvv..........',
    '.vvvv...........'
  ],
  college:[
    '................',
    '..ggggggggg.....',
    '..gggggggggg....',
    '....ggg..gggg...',
    '....ggg...ggg...',
    '....ggg...ggg...',
    '....ggg...ggg...',
    '....ggg...ggg...',
    '....ggg...ggg...',
    '....ggg...ggg...',
    '....ggg..gggg...',
    '..gggggggggg....',
    '..ggggggggg.....'
  ]
};
const palette={r:'#be533d',g:'var(--green)',p:'#f8f6dc',l:'#8abb89',i:'#333936',b:'#798692',a:'#b9c3ca',y:'#ffc340',o:'#cf8524',v:'#8c73bf'};
document.querySelectorAll('[data-icon]').forEach(icon=>{
  let art='';
  sprites[icon.dataset.icon].forEach((row,y)=>[...row].forEach((c,x)=>{
    if(palette[c])art+='<rect x="'+x+'" y="'+(y+1)+'" width="1" height="1" fill="'+palette[c]+'"/>';
  }));
  icon.innerHTML='<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'+art+'</svg>';
});
