/* Card faces, card backs and table tops. Card ids are a suit letter and a number: h1 is the ace of hearts, s13 the king of spades. */
const V=id=>parseInt(id.slice(1)),ST=id=>id[0],RED=id=>id[0]==='h'||id[0]==='d';
const RK=v=>({1:'A',11:'J',12:'Q',13:'K',14:'A'}[v]||''+v),RNAME=v=>({1:'ace',11:'jack',12:'queen',13:'king',14:'ace'}[v]||''+v),SNAME={h:'hearts',d:'diamonds',s:'spades',c:'clubs'};
const cardName=id=>RNAME(V(id))+' of '+SNAME[id[0]];
const SUIT={h:'<path d="M0 9C-13-1-9-10-4.500-9.500Q-1-9 0-5Q1-9 4.500-9.500C9-10 13-1 0 9Z"/>',d:'<path d="M0-10.500L7.500 0L0 10.500L-7.500 0Z"/>',s:'<path d="M0-10C-2-5-9-2-9 3C-9 8-3 8-1.200 5L-3.500 10H3.500L1.200 5C3 8 9 8 9 3C9-2 2-5 0-10Z"/>',c:'<circle cy="-5" r="4.700"/><circle cx="-5" cy="2" r="4.700"/><circle cx="5" cy="2" r="4.700"/><path d="M-1.500-3H1.500L1 4L3.500 10H-3.500L-1 4Z"/>'};
const suit=(s,x,y,k,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k})">${SUIT[s]}</g>`;
const PAPER={white:['#ffffff','#1a1c22','#c8202f'],ivory:['#fbf3df','#231d18','#b9252c'],midnight:['#20242e','#f4ecd8','#ff6b66']};
/* Where the pips sit on a traditional card: column (0 left, 1 middle, 2 right) and height from 0 to 1. */
const PIPS={2:[[1,0],[1,1]],3:[[1,0],[1,.5],[1,1]],4:[[0,0],[2,0],[0,1],[2,1]],5:[[0,0],[2,0],[1,.5],[0,1],[2,1]],6:[[0,0],[2,0],[0,.5],[2,.5],[0,1],[2,1]],7:[[0,0],[2,0],[1,.25],[0,.5],[2,.5],[0,1],[2,1]],8:[[0,0],[2,0],[1,.25],[0,.5],[2,.5],[1,.75],[0,1],[2,1]],9:[[0,0],[2,0],[0,.33],[2,.33],[1,.5],[0,.67],[2,.67],[0,1],[2,1]],10:[[0,0],[2,0],[1,.17],[0,.33],[2,.33],[0,.67],[2,.67],[1,.83],[0,1],[2,1]]};
function ink(id){const p=PAPER[opt.paper],s=id[0];if(opt.four){const n=opt.paper==='midnight';return s==='d'?(n?'#6db4ff':'#1f62c4'):s==='c'?(n?'#6fdc93':'#15803d'):s==='h'?p[2]:p[1]}return RED(id)?p[2]:p[1]}
/* The modern card: one flat tint, thin type, and the suit low on the left so it still shows in a fanned hand. */
const MOD=()=>opt.look==='mod',tint=()=>{const t=TABLES[opt.table];return t[1]==='g'?[t[4],t[5]]:opt.look==='mod'?[mixc(opt.own,'#ffffff',.2),mixc(opt.own,'#0a0c20',.25)]:['#4b5f8c','#354468']};
const sheen=(k,x='')=>{const [a,b]=tint();return`<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect width="100" height="140" fill="url(#${k})" ${x}/>`},rim=`<rect x=".7" y=".7" width="98.600" height="138.600" rx="16.300" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.400"/>`;
function glass(id){const s=id[0],c=opt.four&&s==='d'?'#9cd2ff':opt.four&&s==='c'?'#a2efbf':RED(id)?'#ffadbd':'#f6f7ff';
  return `<svg viewBox="0 0 100 140" aria-hidden="true">${sheen('gl')}<g fill="${c}"><text x="${V(id)===10?11:14}" y="38" font-family="Figtree,system-ui,sans-serif" font-weight="400" font-size="36" letter-spacing="-1.500">${RK(V(id))}</text><g class="su">${SUIT[s]}</g></g>${rim}</svg>`}
function face(id){
  if(opt.front==='glass')return glass(id);
  const s=id[0],v=V(id),c=ink(id),p=PAPER[opt.paper],r=RK(v),court=v>10&&v<14,F='font-family="Bitter,Georgia,serif" font-weight="800"';let b='';
  if(opt.front==='big'){
    b=`<text x="${v===10?27:22}" y="35" ${F} font-size="${v===10?37:41}" text-anchor="middle" letter-spacing="${v===10?-3.5:0}">${r}</text>${suit(s,77,21,1.5)}`;
    b+=court?`<svg x="8" y="46" width="84" height="86" viewBox="0 0 330 338" preserveAspectRatio="xMidYMin slice"><image href="art/${s}${'jqk'[v-11]}.webp" width="330" height="522"/></svg><rect x="8" y="46" width="84" height="86" fill="none" stroke="${c}" stroke-width="1.200"/>`:suit(s,50,90,v===1||v===14?3.9:3.3);
  }else{
    const ix=`<text x="12.500" y="23" ${F} font-size="${v===10?19:23}" text-anchor="middle" letter-spacing="${v===10?-2:0}">${r}</text>${suit(s,12.5,34,.78)}`;
    b=ix+`<g transform="rotate(180 50 70)">${ix}</g>`;
    if(court)b+=`<image href="art/${s}${'jqk'[v-11]}.webp" x="23" y="11.500" width="54" height="117" preserveAspectRatio="xMidYMid slice"/><rect x="23" y="11.500" width="54" height="117" fill="none" stroke="${c}" stroke-width="1"/>`;
    else if(v===1||v===14)b+=suit(s,50,70,s==='s'?3.4:2.9);
    else b+=PIPS[v].map(([x,y])=>suit(s,31+x*19,25+y*90,.98,y>.5)).join('');
  }
  return `<svg viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" fill="${p[0]}"/><g fill="${c}">${b}</g><rect x=".6" y=".6" width="98.800" height="138.800" rx="6.500" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.200"/></svg>`;
}
/* Button icons, drawn as lines. */
const ICON={undo:'<path d="M8 5L4 9L8 13M4 9H14.500A5 5 0 0 1 14.500 19H10"/>',hint:'<path d="M9 17.500H15M10 20.500H14M8.800 14.500C7 13.200 6 11.500 6 9.500A6 6 0 0 1 18 9.500C18 11.500 17 13.200 15.200 14.500Z"/>',menu:'<g fill="currentColor" stroke="none"><circle cx="8" cy="8" r="2.300"/><circle cx="16" cy="8" r="2.300"/><circle cx="8" cy="16" r="2.300"/><circle cx="16" cy="16" r="2.300"/></g>',draw:'<path d="M12 5V19M5 12H19"/>',done:'<path d="M5 12.500L10 17.500L19 7.500"/>',pass:'<path d="M6 6L12 12L6 18M12.500 6L18.500 12L12.500 18"/>',flip:'<path d="M12 19V5M6 11L12 5L18 11"/>',flee:'<path d="M13 5H6V19H13M11 12H20M16.500 8L20.500 12L16.500 16"/>',fresh:'<path d="M19 12A7 7 0 1 1 16.500 6.600M17 3V7H13"/>',home:'<path d="M4 11.500L12 5L20 11.500M6.500 10V19H17.500V10"/>',rules:'<path d="M9 9.200A3 3 0 1 1 12.800 12C12.200 12.300 12 12.800 12 14M12 17.500V17.600"/>',look:'<path d="M5 8H11M17 8H19M5 16H7M13 16H19"/><circle cx="14" cy="8" r="2.500"/><circle cx="10" cy="16" r="2.500"/>'};
const ico=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
/* ---------- Backs ---------- */
const mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const grid=(dx,dy,f)=>{let r='';for(let j=0;j*dy<=140;j++)for(let i=0;i*dx<=100;i++)r+=f(i*dx,j*dy,i,j);return r};
const BACKS=[
 ['Lattice',(c,l)=>grid(12,12,(x,y)=>`<path d="M${x-6} ${y}L${x} ${y-6}L${x+6} ${y}L${x} ${y+6}Z" fill="none" stroke="${l}" stroke-width="1.100"/><circle cx="${x}" cy="${y}" r="1.500" fill="${l}"/>`)],
 ['Scallop',(c,l)=>{let r='';for(let j=0;j<20;j++)for(let i=-1;i<8;i++){const x=i*16+(j%2)*8,y=j*8;r+=`<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="${l}" stroke-width="1.100"/><circle cx="${x}" cy="${y}" r="5.500" fill="none" stroke="${l}" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="2" fill="${l}"/>`}return r}],
 ['Compass',(c,l)=>`<circle cx="50" cy="70" r="33" fill="none" stroke="${l}" stroke-width="1.500"/><circle cx="50" cy="70" r="28.500" fill="none" stroke="${l}" stroke-width=".8"/>`+[0,45,90,135,180,225,270,315].map(a=>`<path transform="rotate(${a} 50 70)" d="M50 ${a%90?48:40}L55 65L50 70L45 65Z" fill="${l}"/><path transform="rotate(${a} 50 70)" d="M50 ${a%90?48:40}V70L45 65Z" fill="${mixc(c,l,.45)}"/>`).join('')+[[50,20],[50,120]].map(([x,y])=>`<path d="M${x-26} ${y}Q${x-13} ${y-13} ${x} ${y}T${x+26} ${y}M${x-26} ${y}Q${x-13} ${y+13} ${x} ${y}T${x+26} ${y}" fill="none" stroke="${l}" stroke-width="1.600"/><circle cx="${x}" cy="${y}" r="3.500" fill="${l}"/>`).join('')],
 ['Sunburst',(c,l)=>[...Array(32)].map((_,i)=>i%2?'':`<path d="M50 70L${50+120*Math.cos(i*Math.PI/16)} ${70+120*Math.sin(i*Math.PI/16)}L${50+120*Math.cos((i+1)*Math.PI/16)} ${70+120*Math.sin((i+1)*Math.PI/16)}Z" fill="${mixc(c,l,.3)}"/>`).join('')+`<circle cx="50" cy="70" r="20" fill="${c}" stroke="${l}" stroke-width="2"/><circle cx="50" cy="70" r="15.500" fill="none" stroke="${l}" stroke-width=".8"/>`+['s','h','c','d'].map((s,i)=>suit(s,[50,59.5,50,40.5][i],[60.5,70,79.5,70][i],.48)).join('')],
 ['Weave',(c,l)=>grid(16,16,(x,y,i,j)=>(i+j)%2?[-5,-1.7,1.7,5].map(d=>`<path d="M${x+d} ${y-8}V${y+8}" stroke="${l}" stroke-width="1.500"/>`).join(''):[-5,-1.7,1.7,5].map(d=>`<path d="M${x-8} ${y+d}H${x+8}" stroke="${mixc(c,l,.6)}" stroke-width="1.500"/>`).join(''))],
 ['Suits',(c,l)=>grid(17,17.5,(x,y,i,j)=>suit('shcd'[(i+j*2)%4],x-1,y,.52))],
 ['Old Dungeon','art/0b.webp'],['Sunken Deep','art/1b.webp'],['Haunted Harvest','art/2b.webp'],['Stripes',0]];
const INKS=['#9c1f2e','#1f3f7a','#1c5c46','#5a2d73','#22252d','#b4531d','#0f6673','#a83a68'];
const stripes=()=>`${sheen('gb','rx="17"')}<clipPath id="k"><rect x="13" y="15" width="74" height="110" rx="6"/></clipPath><g clip-path="url(#k)" stroke="#f4f5ff" stroke-opacity=".85" stroke-width="2.600">${[...Array(19)].map((_,i)=>`<path d="M0 ${i*12-4}L100 ${i*12-74}"/>`).join('')}</g>${rim}`;
const backDraw=(i,c)=>{if(!BACKS[i][1])return stripes();const l='#f8ecd2',d=BACKS[i][1];return `<rect width="100" height="140" rx="7" fill="#fbf6ea"/><svg x="5.500" y="5.500" width="89" height="129" viewBox="5.500 5.500 89 129"><rect width="100" height="140" fill="${c}"/><g fill="${l}">${d(c,l)}</g></svg><rect x="5.500" y="5.500" width="89" height="129" rx="3.500" fill="none" stroke="${c}" stroke-width="2.200"/><rect x="8.200" y="8.200" width="83.600" height="123.600" rx="2" fill="none" stroke="${l}" stroke-width="1"/>`};
const uri=s=>`data:image/svg+xml,${encodeURIComponent(s)}`;
const backUrl=(i,c)=>typeof BACKS[i][1]==='string'?BACKS[i][1]:uri(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 100 140">${backDraw(i,c)}</svg>`);
const CR=()=>MOD()?.17:.07,EDGE=()=>opt.front==='glass'?tint()[0]:'#fbf6ea';
async function backCanvas(){const c=document.createElement('canvas');c.width=320;c.height=448;const x=c.getContext('2d'),m=new Image;m.src=backUrl(opt.back,opt.ink);try{await m.decode()}catch(e){}
  x.beginPath();x.roundRect(0,0,320,448,320*CR());x.clip();x.fillStyle=MOD()?tint()[1]:opt.ink;x.fillRect(0,0,320,448);if(m.naturalWidth)x.drawImage(m,0,0,320,448);return c}
/* ---------- Tables ---------- */
const TABLES=[['Oak','w','#b0763d','#4a270d','#6a3f1e'],['Walnut','w','#5f3d28','#170b05','#8a5a31'],['Driftwood','w','#8f887b','#37322b','#544436'],['Cherry','w','#8c3b25','#35100a','#46201a'],['Green felt','f','#1d6b46'],['Blue felt','f','#23508c'],['Red felt','f','#8a2331'],['Charcoal felt','f','#3a3d45'],['Your color','f',null],['Twilight','g','#0b1a3c','#6b4c92','#5a5c98','#424379','#34366f'],['Deep blue','g','#0a1430','#2f6785','#456b8d','#2f5070'],['Plum','g','#1a1128','#744467','#73547c','#553c60'],['Violet','g','#141238','#5d4cab','#645db0','#4a438c']];
const rgbm=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(x=>(x/255).toFixed(2))};
function wood(base,dark,planks,W=800,H=480){
  const c=rgbm(dark),ph=H/planks;let r='';
  for(let i=0;i<planks;i++){const x=(i*317+140)%W;r+=`<rect y="${i*ph}" width="${W}" height="${ph}" fill="${i%2?'#000':'#fff'}" opacity="${[.05,.1,.03,.07][i%4]}"/>`+(planks>1?`<path d="M0 ${i*ph+1}H${W}M${x} ${i*ph}v${ph}" stroke="#000" stroke-opacity=".55" stroke-width="2.500"/><path d="M0 ${i*ph+3.5}H${W}" stroke="#fff" stroke-opacity=".12"/><circle cx="${x-12}" cy="${i*ph+ph/2}" r="3" fill="#0009"/><circle cx="${x+12}" cy="${i*ph+ph/2}" r="3" fill="#0009"/>`:'')}
  return `url("${uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".006 .13" numOctaves="4" seed="${planks}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${c[0]} 0 0 0 0 ${c[1]} 0 0 0 0 ${c[2]} 2.800 0 0 0 -1.100"/></filter><rect width="${W}" height="${H}" fill="${base}"/><rect width="${W}" height="${H}" filter="url(#g)"/>${r}</svg>`)}")`;
}
const felt=c=>`url("${uri(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480"><filter id="g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".75 .6" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.500 0 0 0 -.55"/></filter><rect width="800" height="480" fill="${c}"/><rect width="800" height="480" filter="url(#g)" opacity=".55"/></svg>`)}")`;
const fade=t=>`linear-gradient(${[t[2],t[6],t[3]].filter(Boolean).join(',')})`;
const tableBg=(i,own)=>{const t=TABLES[i];if(t[1]==='g')return fade(t);if(MOD())return fade(['','',mixc(own,'#060818',.78),mixc(own,'#060818',.25)]);return t[1]==='w'?wood(t[2],t[3],4):felt(t[2]||own)};
const signWood=i=>TABLES[i][4]||'#6a3f1e';
