const songs = [
  {
    "title": "Maybe One Day",
    "artist": "Blu & Exile",
    "id": "5hYEaLnayI7QbBV9vXyu5Y",
    "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02ff640681b3fd499df61d7273"
  },
  {
    "title": "Wild Heart",
    "artist": "Saint Raymond",
    "id": "6z2WRszNAq4YHlw3WuwjZR",
    "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02551e4e49d28810d439aff378"
  },
  {
    "title": "Bankrobber",
    "artist": "Caleborate",
    "id": "2d4yUgTlLF7VXPI1i6b8IE",
    "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02fe1b27e2870ed8611cbab0fe"
  },
  {
    "title": "It Ain't Over 'Til It's Over",
    "artist": "Lenny Kravitz",
    "id": "6VnpKLtfNH4Dk09YSGPSyR",
    "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02bfc19627a4a3a604c0a195e5"
  },
  {
    "title": "Lord Knows",
    "artist": "Drake feat. Rick Ross",
    "id": "1l0fmIBajNbQzTmAybKJnd",
    "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e028e8c721ef96fb7a5f40e52ae"
  },
  {
    "title": "Headspace",
    "artist": "Lewis Capaldi",
    "id": "4RtlhOoWNO5ReUwdmTdTcG",
    "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02fc2101e6889d6ce9025f85f2"
  },
  {
    "title": "They Reminisce Over You (T.R.O.Y.)",
    "artist": "Pete Rock & C.L. Smooth",
    "id": "2Mb3zpobD0CvJGWv6NpsPy",
    "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e021f1da7722c2c3673759a6a4d"
  },
  {
    "title": "Even the Losers",
    "artist": "Tom Petty & The Heartbreakers",
    "id": "2V0N6s27gU8RDbeNkv7yKE",
    "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0241790be98b0b04beed520b34"
  }
];

// Keep each round in history so going back never rerolls a track.
function round() {
  const rest = songs.slice(1);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [songs[0], ...rest];
}
const byId = id => document.getElementById(id);
const queue = round();
let position = 0, selection = 0;
const wheel = document.querySelector('.wheel');
const display = byId('screen');
const library = byId('library');
const menuKey = byId('menuKey');
const list = byId('songList');
const cover = byId('cover');
const bars = songs.map(() => {
  const tick = document.createElement('i');
  document.querySelector('.segments').append(tick);
  return tick;
});
cover.addEventListener('error', () => {cover.hidden=true});
cover.addEventListener('load', () => {cover.hidden=false});

function updateLink(link, index) {
  const track=queue[index];
  const label='Open '+track.title+' by '+track.artist+' on Spotify, '+(index%songs.length+1)+' of '+songs.length;
  link.href='https://open.spotify.com/track/'+track.id;
  link.setAttribute('aria-label',label);
}
function showSong() {
  const track=queue[position], number=position%songs.length+1;
  byId('song').textContent=track.title;
  byId('artist').textContent=track.artist;
  byId('count').textContent=number+' of '+songs.length;
  updateLink(display,position);
  updateLink(byId('listen'),position);
  if (cover.src!==track.cover) {
    cover.hidden=true;
    cover.src=track.cover;
  }
  bars.forEach((tick,i)=>tick.classList.toggle('on',i<number));
}

function highlight(index){
  selection=index;
  byId('menuCount').textContent=(index+1)+' of '+songs.length;
  Array.from(list.children).forEach((row,i)=>row.setAttribute('aria-current',i===index?'true':'false'));
  const row=list.children[index];
  const offset=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(offset<0)list.scrollTop+=offset;
  if(offset+row.offsetHeight>list.clientHeight)list.scrollTop+=offset+row.offsetHeight-list.clientHeight;
  updateLink(byId('listen'),position-position%songs.length+selection);
}
function toggleMenu(open){
  if(open)library.style.setProperty('--screenHeight',display.getBoundingClientRect().height+'px');
  display.hidden=open;
  library.hidden=!open;
  menuKey.setAttribute('aria-expanded',String(open));
  byId('select').setAttribute('aria-label',open?'Select highlighted song':'Open song menu');
  byId('select').title=open?'Select highlighted song':'Open song menu';
  if(!open){showSong();return}
  list.replaceChildren();
  const start=position-position%songs.length;
  queue.slice(start,start+songs.length).forEach((song,i)=>{
    const row=document.createElement('button');
    row.textContent=song.title;
    row.title=song.title+' — '+song.artist;
    row.onfocus=()=>highlight(i);
    row.onclick=()=>{choose(i);menuKey.focus({preventScroll:true})};
    list.append(row);
  });
  highlight(position%songs.length);
}
function choose(i){
  position=position-position%songs.length+i;
  toggleMenu(false);
}
function step(delta){
  if(!library.hidden){
    highlight((selection+delta+songs.length)%songs.length);
    return;
  }
  position+=delta;
  if(position<0)position=songs.length-1;
  if(position===queue.length)queue.push(...round());
  showSong();
}
menuKey.onclick=()=>toggleMenu(library.hidden);
byId('select').onclick=()=>library.hidden?toggleMenu(true):choose(selection);
byId('next').onclick=()=>step(1);
byId('previous').onclick=()=>step(-1);
document.querySelector('.pod').addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!library.hidden){
    toggleMenu(false);menuKey.focus({preventScroll:true});return;
  }
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
  event.preventDefault();
  step(['ArrowRight','ArrowDown'].includes(event.key)?1:-1);
  if(list.contains(event.target))list.children[selection].focus({preventScroll:true});
});

// A circular drag scrolls the wheel. A stationary tap presses its printed control.
let gesture=null, moved=false;
wheel.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  moved=false;
  const r=wheel.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  const radius=Math.hypot(e.clientX-x,e.clientY-y);
  if(radius<34||radius>r.width/2)return;
  const target=e.target.closest('a,button')||wheel;
  target.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,x,y,angle:Math.atan2(e.clientY-y,e.clientX-x),turn:0};
});
wheel.addEventListener('pointermove',e=>{
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  const a=Math.atan2(e.clientY-g.y,e.clientX-g.x);
  const delta=a-g.angle;
  g.angle=a;
  if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<32)return;
  g.turn+=Math.atan2(Math.sin(delta),Math.cos(delta));
  const threshold=Math.PI/4;
  while(Math.abs(g.turn)>=threshold){
    const direction=Math.sign(g.turn);
    moved=true;step(direction);g.turn-=threshold*direction;
  }
});
wheel.addEventListener('lostpointercapture',()=>{gesture=null});
wheel.addEventListener('dragstart',e=>e.preventDefault());
wheel.addEventListener('click',e=>{
  if(moved&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault()}
  moved=false;
},true);
toggleMenu(false);
