/* The start screen, game sheets, customizing and buttons. */
const mini=(id,css,tuck)=>`<span class="mini${id?'':' b'}${tuck?' tuck':''}" style="${css}">${id?face(id):''}</span>`;
/* Tile pictures: card (or null for a back), left %, top %, width %, turn. */
const SCENES={klondike:[['s13',6,16,21],['h12',6,45,21],['c11',6,74,21],[0,31,16,21],['d9',31,34,21],['s8',31,63,21],['h1',58,16,21],['c1',76,16,21,5]],scoundrel:[[0,3,24,21,-5],['s13',27,20,21],['h7',50,20,21],['c12',73,20,21,4],['d8',38,88,21]],golf:[['c4',4,-30,20],['h6',4,8,20],['d9',28,-30,20],['s10',28,8,20],['h2',52,-30,20],['c13',52,8,20],['s7',76,-30,20],['d5',76,8,20],['s5',40,74,20]],pyramid:[['d5',40,-12,20],['s9',29,20,20],['h2',51,20,20],['c10',18,54,20],['h3',40,54,20],['s6',62,54,20],[0,-4,54,20,-8],['c7',85,54,20,8]],kings:[[0,39,30,20],['h13',10,-6,20,-45],['s13',70,-6,20,45],['c9',39,-34,20],['d8',39,94,20],['d13',70,68,20,-45],['c13',10,68,20,45]],speed:[[0,2,28,21,-8],['h6',27,22,22,-4],['s7',51,22,22,5],[0,77,28,21,8]],eights:[['d8',10,16,26,-14],['s8',28,8,26,-4],['h8',46,8,26,5],['c8',64,16,26,14]],fish:[['h11',6,18,25,-10],['s11',26,10,25,-3],['c11',46,10,25,3],['d11',66,18,25,10]],memory:[[0,5,6,20],['h5',29,6,20],[0,53,6,20],[0,77,6,20],[0,5,58,20],[0,29,58,20],['d5',53,58,20],[0,77,58,20]],war:[['h1',19,14,28,-7],['s13',53,14,28,7]]};
const scene=id=>SCENES[id].map(([c,x,y,w,r],i,a)=>mini(c,`left:${x}%;top:${y}%;width:${w}%;transform:rotate(${r||0}deg)`,y>52||a.some((b,k)=>k>i&&b[1]===x&&b[2]>y)||(id==='pyramid'&&y<50))).join('');
const FELTS=['#1d6b46','#23508c','#8a2331','#5c3b78','#0f6673'],GRADS=[['#1b2f66','#3c6c93'],['#3a2a66','#8a5a9b'],['#27276b','#6c5fc4']],patch=i=>MOD()?`--patch:linear-gradient(160deg,${GRADS[i%3]})`:`--patch:radial-gradient(circle at 50% 30%,${mixc(FELTS[i%5],'#ffffff',.14)},${FELTS[i%5]} 70%)`;
let here=0,cur=null;
function paint(){
  const r=document.documentElement.style,t=TABLES[opt.table];document.documentElement.classList.toggle('mod',MOD());r.setProperty('--table',tableBg(opt.table,opt.own));r.setProperty('--sign',MOD()?'none':wood(signWood(opt.table),'#1c0c04',1,500,300));r.setProperty('--back',`url("${backUrl(opt.back,opt.ink)}")`);const bg=t[1]==='w'?mixc(t[2],t[3],.33):MOD()&&!t[2]?mixc(opt.own,'#060818',.78):t[2]||opt.own,tc=document.querySelector('meta[name=theme-color]');document.body.style.background=bg;if(tc)tc.content=bg;
  $('hfan').innerHTML=['s10','h11','s12','h13','s1'].map((c,i)=>mini(c,`transform:rotate(${(i-2)*17}deg);animation-delay:${i*50}ms`)).join('');
  [0,1].forEach(d=>{$('g'+d).innerHTML=GAMES.filter(g=>d?g.duo:g.solo).map(g=>`<button class="game" data-g="${g.id}" data-d="${d}"><span class="pic" style="${patch(GAMES.indexOf(g))}">${scene(g.id)}</span><b>${g.name}</b><small>${d?g.duoBlurb:g.blurb}</small></button>`).join('')});
  $('prev').innerHTML=mini('',`left:9%;transform:rotate(-7deg)`)+['h12','s7','d1'].map((c,i)=>mini(c,`left:${33+i*18}%;transform:rotate(${i*6-2}deg)`)).join('');reface();
}
function foot(){const k=Object.keys(saves).sort((a,b)=>saves[b].at-saves[a].at)[0],b=$('cont');b.hidden=!k;$('foot').classList.toggle('two',!!k);if(k){const g=game(k.slice(0,-1));if(!g){delete saves[k];return foot()}b.dataset.k=k;b.innerHTML=`Continue<small>${g.name}${g.solo&&g.duo?k.endsWith('2')?', 2 players':', solo':''}</small>`}}
const tab=(i,go=true)=>{here=opt.tab=i;$('tabs').classList.toggle('r',!!i);$('t0').setAttribute('aria-selected',!i);$('t1').setAttribute('aria-selected',!!i);if(go)$('pager').scrollTo({left:i*$('pager').clientWidth,behavior:calm?'auto':'smooth'})};
$('t0').onclick=()=>tab(0);$('t1').onclick=()=>tab(1);let sc=0;$('pager').onscroll=()=>{clearTimeout(sc);sc=setTimeout(()=>{tab(Math.round($('pager').scrollLeft/$('pager').clientWidth),false);store()},60)};
/* ---------- Game sheet ---------- */
const seg=(el,items,get,set)=>{el.innerHTML=items.map(([v,t])=>`<button data-v="${v}" aria-pressed="${get()==v}">${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('[data-v]');if(b){set(b.dataset.v);play('tap');seg(el,items,get,set)}}};
function sheet(g,d,inGame){cur=[g,d];$('gt').textContent=g.name;$('gb').textContent=(d?g.duoBlurb:g.blurb)+` About ${g.time}.`;$('gp').innerHTML=scene(g.id);$('gp').style.cssText=patch(GAMES.indexOf(g));$('gstat').textContent=record(g,d);$('gstat').hidden=!$('gstat').textContent;
  const sv=!inGame&&saves[g.id+(d?2:1)];$('gres').hidden=!sv;$('gplay').hidden=!!inGame;$('gplay').textContent=sv?'New game':'Play';$('gplay').className=sv?'':'hot';$('gp').hidden=!!inGame;
  $('gopt').hidden=true;if(g.opts==='draw'&&!inGame){$('gopt').hidden=false;seg($('gopt'),[['1','Draw 1 card'],['3','Draw 3 cards']],()=>opt.draw,v=>{opt.draw=v;store()})}else if(g.solo&&g.duo&&!d&&!inGame&&!['memory','war','scoundrel'].includes(g.id)){$('gopt').hidden=false;seg($('gopt'),[['0','Easy'],['1','Normal'],['2','Hard']],()=>opt.skill,v=>{opt.skill=v;store()})}
  $('gr').replaceChildren(...g.rules.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));$('dgame').showModal();$('dgame').querySelector('.pad').scrollTop=0}
$('pager').onclick=e=>{const b=e.target.closest('.game');if(b){play('tap');sheet(game(b.dataset.g),+b.dataset.d)}};
function open(g,d,sv){G=g;G.noUndo=GN[g.id]||(d&&g.noUndoDuo);run++;clearTimeout(timer);S=null;sel=null;Object.values(els).forEach(e=>e.remove());els={};pos={};for(const q in extras){extras[q].remove();delete extras[q]}$('curtain').hidden=true;
  $('home').classList.add('off');$('table').classList.remove('off');$('home').inert=true;$('table').inert=false;const r=run;
  S=sv?JSON.parse(JSON.stringify(sv.S)):{duo:!!d};hist=sv?[...sv.hist]:[];
  if(sv){if(S.duo&&G.hidden){S.seat=-1;S.shown=false}lock=true;render({now:1});timer=setTimeout(()=>{if(r===run)after()},450)}else{$('ttl').textContent=g.name;$('ml').textContent=$('mr').textContent='';$('hbar').hidden=true;$('acts').replaceChildren();timer=setTimeout(()=>{if(r===run)newGame()},calm?0:380)}}
const GN=Object.fromEntries(GAMES.map(g=>[g.id,g.noUndo]));
function home(){run++;clearTimeout(timer);save();document.getElementById('felt')?.remove();stage.style.visibility='';$('table').classList.add('off');$('home').classList.remove('off');$('home').inert=false;$('table').inert=true;foot();S=null}
$('gplay').onclick=()=>{$('dgame').close();play('tap');open(...cur)};$('gres').onclick=()=>{$('dgame').close();play('tap');open(...cur,saves[cur[0].id+(cur[1]?2:1)])};
$('cont').onclick=e=>{const k=$('cont').dataset.k;play('tap');open(game(k.slice(0,-1)),k.endsWith('2')?1:0,saves[k])};
/* ---------- Table buttons ---------- */
const label=(id,i,t)=>$(id).innerHTML=ico(i)+`<span>${t}</span>`,shut=()=>{$('dmenu').close();play('tap')};
label('undo','undo','Undo');label('hint','hint','Hint');label('menu','menu','Menu');label('rules','rules','Rules');label('nlook','look','Look');label('nhome','home','Games');
$('menu').onclick=()=>{if(S){play('tap');calmNew();$('dmenu').showModal()}};
$('nhome').onclick=()=>{shut();home()};$('undo').onclick=undo;$('rules').onclick=()=>{shut();if(S)sheet(G,S.duo?1:0,true)};
$('hint').onclick=()=>{if(lock||!S||S.over)return;const h=G.hint(S);if(!h)return toast('No moves left');play('tap');if(h.ids)h.ids.forEach(id=>{const e=els[id];if(e){e.classList.add('sel');setTimeout(()=>{if(!sel?.includes(id))e.classList.remove('sel')},1300)}});glow(h.z,true)};
const calmNew=()=>{clearTimeout(newArm);newArm=0;label('nnew','fresh','New');$('nnew').className='rb'};
$('nnew').onclick=()=>{if(S?.over||newArm||!S?.n){calmNew();shut();newGame()}else{label('nnew','fresh','Sure?');$('nnew').className='rb hot';newArm=setTimeout(calmNew,2500)}};
$('again').onclick=()=>{$('dend').close();newGame()};$('ehome').onclick=()=>{$('dend').close();home()};$('dend').addEventListener('close',()=>{if(S?.over)hud()});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&d.id!=='dend')d.close()}));
/* ---------- Customize ---------- */
function look(){
  const save2=()=>{paint();look();store();if(S)render({now:1})};
  seg($('slook'),[['mod','Modern'],['wood','Wood table']],()=>opt.look,v=>{if(v===opt.look)return;const {table,back,front}=opt;opt.sets[opt.look]={table,back,front};opt.look=v;Object.assign(opt,LOOKS[v],opt.sets[v]);save2()});$('htab').textContent=MOD()?'Background':'Table';
  $('stable').innerHTML=(MOD()?[9,10,11,12,8]:[0,1,2,3,4,5,6,7,8]).map(i=>`<button data-i="${i}" aria-pressed="${opt.table===i}">${TABLES[i][0]}</button>`).join('');[...$('stable').children].forEach(b=>{b.style.backgroundImage=tableBg(+b.dataset.i,opt.own)});$('stable').onclick=e=>{const b=e.target.closest('button');if(b){opt.table=+b.dataset.i;save2()}};
  $('lown').hidden=opt.table!==8;$('own').value=opt.own;
  $('sback').innerHTML=BACKS.map((b,i)=>`<button data-i="${i}" aria-label="${b[0]}" aria-pressed="${opt.back===i}"></button>`).join('');[...$('sback').children].forEach((b,i)=>b.style.backgroundImage=`url("${backUrl(i,opt.ink)}")`);$('sback').onclick=e=>{const b=e.target.closest('button');if(b){opt.back=+b.dataset.i;save2()}};
  $('sink').hidden=opt.back>5;$('spaper').hidden=opt.front==='glass';$('sink').innerHTML=INKS.map(c=>`<button data-c="${c}" aria-label="Back color ${c}" aria-pressed="${opt.ink===c}" style="background:${c}"></button>`).join('')+`<input type="color" id="inkc" value="${opt.ink}" aria-label="Any back color" aria-pressed="${!INKS.includes(opt.ink)}">`;$('sink').onclick=e=>{const b=e.target.closest('button');if(b){opt.ink=b.dataset.c;save2()}};$('inkc').onchange=e=>{opt.ink=e.target.value;save2()};
  seg($('sfront'),[['glass','Simple'],['big','Easy to read'],['classic','Classic']],()=>opt.front,v=>{opt.front=v;save2()});seg($('spaper'),[['white','White'],['ivory','Ivory'],['midnight','Midnight']],()=>opt.paper,v=>{opt.paper=v;save2()});
  $('four').checked=opt.four;$('four').onchange=e=>{opt.four=e.target.checked;save2()};$('son').checked=opt.sfx;$('vol').value=opt.vol;$('vol').disabled=!opt.sfx}
$('own').oninput=e=>{opt.own=e.target.value;document.documentElement.style.setProperty('--table',tableBg(8,opt.own));store()};$('own').onchange=()=>{paint();look();if(S)render({now:1})};
$('shuf').innerHTML=`<option value="random">Surprise me</option>`+Object.entries(SHUFFLES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
for(const k of['shuf','pace','skill','draw','n0','n1']){$(k).value=opt[k];$(k).addEventListener(k[0]==='n'?'input':'change',()=>{opt[k]=k[0]==='n'?$(k).value.trim()||'Player '+(+k[1]+1):$(k).value;store();if(S)hud()})}
/* Names can appear inside table notes, so keep them to plain characters. */
for(const k of['n0','n1'])$(k).addEventListener('input',()=>{opt[k]=opt[k].replace(/[<>&"]/g,'');store()});
$('son').onchange=e=>{opt.sfx=e.target.checked;level();store();$('vol').disabled=!opt.sfx;play('tap')};$('vol').oninput=e=>{opt.vol=+e.target.value;level()};$('vol').onchange=()=>{play('flip');store()};
let wa=0;$('wipe').onclick=()=>{if(wa){stats={};store();wa=0;$('wipe').textContent='Scores cleared';$('wipe').className=''}else{wa=1;$('wipe').textContent='Clear every score?';$('wipe').className='hot';setTimeout(()=>{if(wa){wa=0;$('wipe').textContent='Clear scores';$('wipe').className=''}},3000)}};
const looks=()=>{for(const k of['shuf','pace','skill','draw','n0','n1'])$(k).value=opt[k];look();$('dlook').showModal();$('dlook').querySelector('.pad').scrollTop=0};$('look').onclick=()=>{play('tap');looks()};$('nlook').onclick=()=>{shut();looks()};
/* ---------- Start ---------- */
new ResizeObserver(()=>{if(S&&S.seed&&!$('table').classList.contains('off')&&!document.getElementById('felt'))render({now:1})}).observe(stage);
$('table').inert=true;paint();foot();tab(opt.tab,false);requestAnimationFrame(()=>$('pager').scrollLeft=opt.tab*$('pager').clientWidth);
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
