/* The table engine: settings, sound, card elements, tapping and dragging, undo, turns and saving. Each game in games.js only describes its rules and layout. */
const $=i=>document.getElementById(i),KEY='card-table-v1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Each look keeps its own table, card front and card back. */
const LOOKS={mod:{table:9,back:9,front:'glass'},wood:{table:0,back:0,front:'big'}};
const opt={look:'mod',sets:{},...LOOKS.mod,own:'#2d7f86',ink:INKS[0],paper:'white',four:false,shuf:'random',pace:'1',skill:'1',draw:'1',n0:'Player 1',n1:'Player 2',sfx:true,vol:80,tab:0};
let stats={},saves={};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify({opt,stats,saves}))}catch(e){}};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d){const o=d.opt||{};Object.assign(opt,o);if(!o.look){opt.sets={wood:{table:o.table||0,back:o.back||0,front:o.front||'big'}};Object.assign(opt,{look:'mod'},LOOKS.mod)}stats=d.stats||{};saves=d.saves||{}}}catch(e){}
const mix=d=>{for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d},any=a=>a[Math.random()*a.length|0],last=a=>a[a.length-1],pack=()=>['s','h','c','d'].flatMap(s=>[...Array(13)].map((_,i)=>s+(i+1)));
/* ---------- Sound ---------- */
const A={buf:{}};
function wake(){if(A.ctx){if(A.ctx.state!=='running')A.ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  A.ctx=new C;A.g=A.ctx.createGain();A.g.connect(A.ctx.destination);level();for(const n of['flip','slide','shuffle','tap','fan','drink','clang1','clang2','clang3','hit1','hit2','hit3','equip','door','win','lose'])fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((y,x)=>A.ctx.decodeAudioData(b,y,x))).then(b=>A.buf[n]=b).catch(()=>{})}
function level(){if(A.ctx)A.g.gain.value=opt.sfx?(opt.vol/100)**1.5:0}
function play(n,delay=0,vol=1,vary=.06){if(!A.ctx||!A.buf[n]||!opt.sfx)return;const s=A.ctx.createBufferSource(),g=A.ctx.createGain();s.buffer=A.buf[n];s.playbackRate.value=1+(Math.random()*2-1)*vary;g.gain.value=vol;s.connect(g).connect(A.g);s.start(A.ctx.currentTime+delay);return s}
for(const t of['pointerdown','touchend','click'])addEventListener(t,wake,true);
/* No zooming. iPhones zoom on a double tap even with touch-action: manipulation, so the page never lets the phone see a tap at all:
   each tap's default is cancelled and a click is sent by hand. Scrolling, sliders, menus and text boxes keep their normal touch. */
{const T=new Map,own='select,a,input:not([type=checkbox])',native=e=>{const l=e.closest('label');return e.closest(own)||(l&&l.querySelector(own))};let rolled=0;
document.addEventListener('scroll',()=>rolled=performance.now(),true);
for(const t of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchstart',e=>{for(const t of e.changedTouches){const b=t.target.closest?.('button');b?.classList.add('press');T.set(t.identifier,{x:t.clientX,y:t.clientY,b,go:performance.now()-rolled>120})}
  if(e.cancelable&&(e.touches.length>1||e.target.closest('#table,#felt')))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.cancelable&&(e.touches.length>1||e.target.closest('#table,#felt')))e.preventDefault()},{passive:false});
const end=e=>{for(const t of e.changedTouches){const s=T.get(t.identifier),n=t.target;T.delete(t.identifier);s?.b?.classList.remove('press');if(!s||e.type!=='touchend'||!e.cancelable||!n.closest||native(n))continue;
  const still=Math.hypot(t.clientX-s.x,t.clientY-s.y)<14;if(!still&&!n.closest('#table,#felt'))continue;e.preventDefault();if(!still||!s.go)continue;
  const f=document.activeElement;if(f&&f.matches('input[type=text]'))f.blur();const b=n.closest('button');if(b?.disabled||(n.closest('#stage')&&!b))continue;n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:t.clientX,clientY:t.clientY}))}};
document.addEventListener('touchend',end,{passive:false});document.addEventListener('touchcancel',end);
/* If the page ever does end up zoomed, put it back instead of leaving the player stuck. */
const vv=window.visualViewport,vm=document.querySelector('meta[name=viewport]'),vc=vm.content;let vt=0;vv?.addEventListener('resize',()=>{clearTimeout(vt);if(vv.scale>1.02)vt=setTimeout(()=>{vm.content=vc.replace('maximum-scale=1','maximum-scale=1.01');requestAnimationFrame(()=>vm.content=vc)},250)})}
/* ---------- Table state ---------- */
let G=null,S=null,hist=[],els={},sel=null,lock=true,run=0,timer=0,zones={},pos={},L={},extras={},base='',newArm=0;
const stage=$('stage'),duo=()=>S.duo,names=p=>S.duo?opt['n'+p]||'Player '+(p+1):p?'Computer':'You',pace=ms=>ms*(+opt.pace*.6+.4);
const seen=p=>S.duo?S.shown&&S.seat===p:p===0,me=()=>S.duo?Math.max(0,S.seat):0;
function make(id){const e=document.createElement('div');e.className='c now';e.dataset.id=id;e.innerHTML=`<span class="in"><span class="f fr">${face(id)}</span><span class="f bk"></span></span>`;stage.append(e);return els[id]=e}
const reface=()=>{for(const id in els)els[id].querySelector('.fr').innerHTML=face(id)};
const jit=(id,n)=>{let h=(S.seed||1)+n*7919;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h=(h^h>>>15)>>>0;return h%2001/1000-1};
/* Non-card things on the table (slots, count tags, notes) keep their element between draws, so they never flicker. */
function extra(key,cls,x,y,html){let e=extras[key];if(!e){e=extras[key]=document.createElement('div');stage.append(e)}e.className=cls;if(e._h!==html)e.innerHTML=e._h=html;e.style.left=x+'px';e.style.top=y+'px';e._n=L.tick;return e}
const grow=(z,x,y,w,h)=>{const a=zones[z];if(!a)zones[z]={x,y,r:x+w,b:y+h,lx:x,ly:y,s:w/L.cw,rot:0};else{a.x=Math.min(a.x,x);a.y=Math.min(a.y,y);a.r=Math.max(a.r,x+w);a.b=Math.max(a.b,y+h);a.lx=x;a.ly=y}};
Object.assign(L,{tick:0,
  /* Choose a card width that fits `cols` across and `rows` card heights down, after `px` fixed pixels. */
  fit(cols,rows,px=0,gap=6){L.gap=gap;L.cw=Math.floor(Math.min((L.W-gap*(cols-1))/cols,(L.H-px)/rows/1.4,132));L.ch=L.cw*1.4;L.col=i=>(L.W-cols*L.cw-(cols-1)*gap)/2+i*(L.cw+gap);stage.style.setProperty('--cw',L.cw+'px')},
  slot(z,x,y,label=''){extra('s'+z,'slot',x,y,label).dataset.zone=z;grow(z,x,y,L.cw,L.ch)},
  card(id,x,y,o={}){const s=o.s||1,j=o.j||0,u=L.cw/90;const p={id,flat:o.flat,tuck:o.tuck,up:o.up!==false,z:o.z??L.cards.length,s,rot:(o.rot||0)+(j?jit(id,3)*j*2.4:0),dim:o.dim,x:x-(1-s)*L.cw/2+(j?jit(id,1)*j*2*u:0),y:y-(1-s)*L.ch/2+(j?jit(id,2)*j*2*u:0)};L.cards.push(p);if(o.zone){p.zone=o.zone;grow(o.zone,x,y,L.cw*s,L.ch*s);zones[o.zone].rot=o.rot||0}},
  pile(ids,x,y,o={}){ids.forEach((id,i)=>{const k=Math.min(i,8);L.card(id,x+k*.35,y-k*.55,{up:false,flat:i>0,...o})})},
  tag:(k,x,y,t,rot)=>{extra('t'+k,'tag',x,y,t).style.transform=`translate(-50%,-50%)${rot?' rotate(180deg)':''}`},
  note(k,x,y,w,h,html,rot){const e=extra('n'+k,'note',x,y,html);e.style.width=w+'px';e.style.height=h+'px';e.style.transform=rot?'rotate(180deg)':''},
  bar(k,x,y,w,pc,txt,rot){const e=extra('b'+k,'sbar bar',x,y,`<i></i><b></b>`);e.style.width=w+'px';e.style.height='24px';e.firstChild.style.width=pc+'%';e.lastChild.textContent=txt;e.style.transform=rot?'rotate(180deg)':''},
  /* A held hand: a gentle fan that turns into two rows when it gets long. */
  hand(ids,y,o={}){const s=o.s||1,cw=L.cw*s,ch=L.ch*s,mw=o.w||L.W,x0=o.x||0,two=!o.one&&ids.length>1&&(mw-cw)/(ids.length-1)<cw*.36,rows=two?[ids.slice(0,Math.ceil(ids.length/2)),ids.slice(Math.ceil(ids.length/2))]:[ids];
    rows.forEach((r,k)=>{const n=r.length,st=Math.min(cw*(o.tight||.8),(mw-cw-10)/Math.max(1,n-1));r.forEach((id,i)=>{const d=i-(n-1)/2,a=two?0:Math.max(-3,Math.min(3,14/Math.max(n,3)))*d*(o.flat?0:.55),dip=two||o.flat?0:Math.abs(d)**2*st*.012;
      L.card(id,x0+mw/2+(o.rot?-d:d)*st-cw/2,y+(o.rot?-dip:dip)+(two?(k?ch*.22:-ch*.34)*(o.rot?-1:1):0),{up:o.up,s,rot:(o.rot||0)+a,zone:o.zone,tuck:two&&!k&&"low"})})})}
});
function render(o={}){
  if(!G||!S)return;L.W=stage.clientWidth;L.H=stage.clientHeight;if(!L.W||!L.H)return;L.tick++;L.cards=[];zones={};L.fit(7,5);G.layout(S,L);
  if(o.now)stage.classList.add('now');let k=0;const keep=new Set,sp=.45*+opt.pace;stage.style.setProperty('--sp',sp+'s');
  for(const p of L.cards){keep.add(p.id);const e=els[p.id]||make(p.id),was=pos[p.id],moved=!was||Math.abs(was.x-p.x)+Math.abs(was.y-p.y)>3||was.up!==p.up;
    if(e.classList.contains('drag'))continue;pos[p.id]=p;e.dataset.zone=p.zone||'';
    const dl=o.deal&&moved?k++*o.deal:0;e.style.setProperty('--dl',dl+'ms');if(e.classList.contains('now')&&!o.now){void e.offsetWidth;e.classList.remove('now')}
    e.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(1)}deg) scale(${p.s.toFixed(3)})`;e.classList.toggle('up',p.up);e.classList.toggle('dim',!!p.dim);e.classList.toggle('ns',!!p.flat);e.classList.toggle('tuck',p.tuck===true);e.classList.toggle('low',p.tuck==='low');e.classList.toggle('sel',!!sel&&sel.includes(p.id));e.setAttribute('aria-label',p.up?cardName(p.id):'Face-down card');
    clearTimeout(e._t);if(moved&&!o.now){e.style.zIndex=1000+(o.deal?500-k:p.z);e._t=setTimeout(()=>e.style.zIndex=p.z+1,sp*1000+dl)}else e.style.zIndex=p.z+1}
  for(const id in els)if(!keep.has(id)&&!els[id].classList.contains('drag')){els[id].remove();delete els[id];delete pos[id]}
  for(const q in extras)if(extras[q]._n!==L.tick){extras[q].remove();delete extras[q]}
  if(o.now){void stage.offsetWidth;stage.classList.remove('now');Object.values(els).forEach(e=>e.classList.remove('now'))}
  marks();hud();return k;
}
function marks(){stage.querySelectorAll('.hi,.tag.y').forEach(e=>e.remove());if(!sel||!S)return;for(const z of G.targets(S,sel)){glow(z);const t=G.preview?.(S,sel,z);if(t){const a=zones[z],e=document.createElement('div');e.className='tag y';e.textContent=t;e.style.left=a.lx+L.cw/2+'px';e.style.top=a.ly+L.ch*.9+'px';if(a.rot===180){e.style.transform='translate(-50%,-50%) rotate(180deg)';e.style.top=a.ly+L.ch*.1+'px'}stage.append(e)}}}
function glow(z,hint){const a=zones[z];if(!a)return;const e=document.createElement('div');e.className='hi'+(hint?' hint':'');e.style.left=a.lx+'px';e.style.top=a.ly+'px';if(a.rot)e.style.transform=`rotate(${a.rot}deg)`;stage.append(e);if(hint)setTimeout(()=>e.remove(),1300)}
function hud(){const [t,l,r,b]=G.head(S);$('ttl').textContent=t;$('ml').textContent=l||'';$('mr').textContent=r||'';$('hbar').hidden=b==null;if(b!=null)$('hbar').firstChild.style.width=b+'%';
  $('undo').disabled=!hist.length||lock;$('undo').hidden=!!S.duo||!!G.noUndo;$('hint').hidden=!!S.duo||!G.hint;$('hint').disabled=lock||!!S.over;
  const a=(!lock||G.live)&&!S.over?G.actions?.(S)||[]:[];$('nav').classList.toggle('choose',a.length>1);
  $('acts').replaceChildren(...(S.over&&!$('dend').open&&!lock?[{t:'Play again',s:'Again',i:'fresh',hot:1,go:()=>newGame()}]:a).map(x=>{const b=document.createElement('button');b.innerHTML=x.svg||ico(x.i);b.setAttribute('aria-label',x.t);if(!x.svg)b.append(x.s||x.t);b.className='rb'+(x.hot?' hot':'')+(x.svg?' su2':'');b.disabled=!!x.off;b.onclick=()=>{play('tap');x.go?x.go():commit(()=>x.fn(S))};return b}))}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
const save=()=>{if(!G||!S||S.demo)return;const k=G.id+(S.duo?2:1);if(S.over)delete saves[k];else saves[k]={S,hist:hist.slice(-40),at:Date.now()};store()};
function commit(fn){if(!S.duo&&!G.noUndo)hist.push(JSON.stringify(S));if(hist.length>300)hist.shift();sel=null;S.n=(S.n||0)+1;fn();after()}
function after(){if(!S)return;const n=S.over?null:G.next?.(S);lock=!!n&&!G.live;render();save();plan(n)}
function plan(n){clearTimeout(timer);const r=run;
  if(S.over)return finish();
  if(S.duo&&G.hidden&&S.turn!==S.seat&&!n){lock=true;hud();timer=setTimeout(()=>{if(r!==run)return;S.shown=false;render();curtain()},S.seat<0?80:1300);return}
  if(n)timer=setTimeout(()=>{if(r===run){n.run(S);after()}},pace(n.ms))}
function curtain(){$('cw1').textContent=`${names(S.turn)}’s turn`;$('cw2').textContent=(S.seat<0?'':(S.msg?S.msg.replace(/<[^>]*>/g,'')+' ':''))+'Take the phone and keep your cards to yourself.';$('cgo').textContent=`I’m ${names(S.turn)}`;$('curtain').hidden=false}
$('cgo').onclick=()=>{$('curtain').hidden=true;S.seat=S.turn;S.shown=true;play('fan');lock=false;after()};
/* ---------- Tapping and dragging ---------- */
const P=new Map;
const pick=(ids,z)=>{sel=null;commit(()=>G.drop(S,ids,z))};
function no(id){const e=els[id];if(!e)return;e.classList.remove('no');void e.offsetWidth;e.classList.add('no')}
function tap(id,z){
  if(lock||!S||S.over)return;
  if(sel&&z&&!sel.includes(id)&&G.targets(S,sel).includes(z))return pick(sel,z);
  if(sel&&sel.includes(id)){sel=null;return render()}
  const g=id&&G.grab(S,id);
  if(g){const t=G.targets(S,g),a=G.auto?G.auto(S,g,t):t.length===1?t[0]:null;if(a)return pick(g,a);if(t.length||G.sticky){sel=g;play('tap');return render()}}
  if(G.tap&&G.tap(S,id,z)){play('tap',0,.5);return}
  if(sel){sel=null;render()}else if(g)no(id);
}
const at=e=>{const b=stage.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
stage.addEventListener('pointerdown',e=>{if(e.button||(!G?.live&&P.size)||e.target.closest('button'))return;const c=e.target.closest('.c'),z=e.target.closest('[data-zone]')?.dataset.zone;P.set(e.pointerId,{id:c?.dataset.id,z,x:e.clientX,y:e.clientY});try{stage.setPointerCapture(e.pointerId)}catch(x){}});
stage.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!p.ids){if(p.off||Math.hypot(dx,dy)<8)return;const g=!lock&&!S.over&&p.id&&G.grab(S,p.id);if(!g){p.off=true;return}p.ids=g;play('slide',0,.35);if(!G.live){sel=g;render()}g.forEach((id,i)=>{const c=els[id];c.classList.add('drag');c.style.zIndex=3500+i})}
  p.ids.forEach(id=>{const q=pos[id];if(els[id]&&q)els[id].style.transform=`translate(${q.x+dx}px,${q.y+dy}px) rotate(${q.rot}deg) scale(${q.s*1.05})`})});
const up=e=>{const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);if(!p.ids){if(e.type==='pointerup')tap(p.id,p.z||null);return}
  p.ids.forEach(id=>els[id]?.classList.remove('drag'));if(!S||!G)return;sel=null;const f=pos[p.ids[0]];let best=null,bd=L.cw*.55;
  if(f&&e.type==='pointerup'){const cx=f.x+L.cw/2+e.clientX-p.x,cy=f.y+L.ch/2+e.clientY-p.y;if(G.grab(S,p.ids[0]))for(const z of G.targets(S,p.ids)){const a=zones[z];if(!a)continue;const d=Math.hypot(Math.max(a.x-cx,0,cx-a.r),Math.max(a.y-cy,0,cy-a.b))+Math.hypot((a.x+a.r)/2-cx,(a.y+a.b)/2-cy)*.01;if(d<bd){bd=d;best=z}}}
  p.ids.forEach(id=>{if(pos[id])pos[id]={...pos[id],x:-999}});if(best)pick(p.ids,best);else render()};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
/* ---------- Starting, undoing and ending ---------- */
const centre=()=>({x:L.W/2-L.cw/2,y:L.H*.47-L.ch/2});
async function newGame(){
  const mine=++run;clearTimeout(timer);sel=null;hist=[];lock=true;$('curtain').hidden=true;P.clear();
  const d=S.duo;S={...G.init(mix(G.deck?G.deck():pack()),d),duo:d,seed:Math.random()*1e6|0,n:0};if(d&&G.hidden){S.seat=-1;S.shown=false}
  Object.values(els).forEach(e=>e.remove());els={};pos={};render({now:1});const order=L.cards.map(c=>c.id);$('acts').replaceChildren();
  const c=centre();order.forEach((id,i)=>{const e=els[id];e.classList.add('now');e.classList.remove('up');const k=Math.min(order.length-i,30);e.style.transform=`translate(${c.x+k*.16}px,${c.y-k*.42}px)`;e.style.zIndex=order.length-i+1;pos[id]={x:c.x,y:c.y,rot:0,s:1}});
  for(const q in extras)extras[q].style.opacity=0;
  if(!calm){stage.style.visibility='hidden';const b=stage.getBoundingClientRect(),kind=opt.shuf==='random'?any(Object.keys(SHUFFLES).filter(k=>k!==newGame.last)):opt.shuf;newGame.last=kind;const back=await backCanvas();if(mine!==run)return stage.style.visibility='';await runShuffle(kind,{x:b.left+L.W/2,y:b.top+L.H*.47,s:L.cw/100},back);stage.style.visibility='';if(mine!==run)return}
  for(const q in extras){extras[q].style.transition='opacity .4s';extras[q].style.opacity=1}
  const step=calm?0:Math.min(38,1500/order.length)*+opt.pace,n=render({deal:step});for(let i=0;i<Math.min(n,14);i++)play('slide',i*step*n/14/1000,.5,.15);
  timer=setTimeout(()=>{if(mine!==run)return;for(const q in extras)extras[q].style.cssText=extras[q].style.cssText.replace(/transition[^;]*;|opacity[^;]*;/g,'');G.ready?.(S);after()},n*step+500*+opt.pace)}
function undo(){if(lock||!hist.length)return;S=JSON.parse(hist.pop());sel=null;play('slide');render();save()}
function finish(){
  const o=S.over,k=G.id+(S.duo?2:1);lock=true;if(!o.told){o.told=true;const s=stats[k]||={p:0,w:0,w2:0,best:null};s.p++;if(o.won===true||o.won===0)s.w++;if(o.won===1&&S.duo)s.w2++;if(o.score!=null&&(!G.best||o.won!==false||G.always)&&(s.best==null||(G.best==='low'?o.score<s.best:o.score>s.best)))s.best=o.score}
  save();const r=run,win=S.duo?o.won!==false:o.won===true||o.won===0;timer=setTimeout(()=>{if(r!==run)return;play(win?'win':'lose',0,1,0);if(win&&!calm)toss();timer=setTimeout(()=>{if(r!==run)return;lock=false;$('eh').textContent=o.title;$('ew').textContent=o.text||'';$('score').textContent=o.show??o.score??'';$('score').hidden=o.show==null&&o.score==null;$('eb').textContent=record(G,S.duo);$('dend').showModal()},win&&!calm?1500:500)},700)}
function record(g,d){const s=stats[g.id+(d?2:1)];if(!s||!s.p)return'';if(d&&g.id!=='scoundrel')return`${opt.n0} ${s.w}, ${opt.n1} ${s.w2} so far.`;return`Won ${s.w} of ${s.p}.`+(s.best!=null&&g.best?` Best ${g.unit}: ${String(s.best).replace('-','−')}.`:'')}
/* A winning toss: every card on the table jumps up and falls away. */
function toss(){const cs=Object.values(els).filter(e=>e.classList.contains('up')).slice(-22),q=stage.getBoundingClientRect(),box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:950;pointer-events:none;overflow:hidden';document.body.append(box);
  cs.forEach((e,i)=>{const n=e.cloneNode(true),b=e.getBoundingClientRect(),vx=(Math.random()*2-1)*innerWidth*.45,vy=-innerHeight*(.25+Math.random()*.4),sp=(Math.random()*2-1)*500;n.style.cssText=`--cw:${L.cw}px;left:${b.left}px;top:${b.top}px;transition:none;transform:none`;box.append(n);const K=[...Array(9)].map((_,k)=>{const t=k/8;return{transform:`translate(${vx*t}px,${vy*4*t*(1-t)+innerHeight*1.1*t*t}px) rotate(${sp*t}deg)`}});n.animate(K,{duration:1700+Math.random()*500,delay:i*35,fill:'both',easing:'linear'})});setTimeout(()=>box.remove(),3200)}
