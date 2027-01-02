/* Game rules. Every game gives: init(deck,duo) for a new state, layout(S,L) to place cards, grab(S,id) for what a card picks up,
   targets(S,ids) for where that can go, drop(S,ids,zone) to play it, and optionally tap, next (automatic steps), actions, hint and preview. */
const GAMES=[];const svgS=(s,c)=>`<svg viewBox="-12 -12 24 24" ${c?`style="fill:${c}"`:''}>${SUIT[s]}</svg>`;
const cut=(a,x)=>{const i=a.indexOf(x);if(i>=0)a.splice(i,1)},byRank=a=>a.sort((x,y)=>V(x)-V(y)||(x<y?-1:1)),other=p=>1-p;
const winText=p=>S.duo?`${names(p)} wins!`:p?'The computer wins':'You win!';
const endAt=(S,p,text,show)=>{S.over={won:S.duo?p:p==null?null:p===0,title:p==null?'It’s a tie':winText(p),text,show}};

/* ---------- Solitaire ---------- */
GAMES.push({id:'klondike',name:'Solitaire',solo:1,time:'5 to 10 min',blurb:'The classic. Sort the whole deck into four suits.',best:'low',unit:'moves',opts:'draw',
  rules:['Build the four piles at the top right from ace up to king, one suit each.','On the table, stack cards downward in alternating colors, like a red 6 on a black 7.','Only a king can fill an empty column.','Tap the deck to turn cards over. When it runs out, tap to go again.','Tap a card to send it to its best spot, or drag it yourself.'],
  init(d){const t=[];for(let i=0;i<7;i++)t.push({d:d.splice(0,i),u:d.splice(0,1)});return{t,stock:d,waste:[],f:[[],[],[],[]],by:+opt.draw}},
  head:S=>['Solitaire',`Moves ${S.n||0}`,`${S.f.reduce((a,x)=>a+x.length,0)} of 52 home`],
  layout(S,L){L.fit(7,4.7);const y=L.ch+16;
    L.slot('stock',L.col(0),0,S.waste.length?'Again':'');L.pile(S.stock,L.col(0),0,{zone:'stock'});
    const w=S.waste,fan=w.slice(-3);w.slice(0,-3).forEach(id=>L.card(id,L.col(1),0,{zone:'waste'}));fan.forEach((id,i)=>L.card(id,L.col(1)+i*L.cw*.42,0,{zone:'waste'}));
    S.f.forEach((f,i)=>{L.slot('f'+i,L.col(3+i),0,svgS('shcd'[i]));f.forEach(id=>L.card(id,L.col(3+i),0,{zone:'f'+i,j:.35}))});
    S.t.forEach((c,i)=>{const x=L.col(i);L.slot('t'+i,x,y);const need=c.d.length*.17+Math.max(0,c.u.length-1)*.38+1,k=Math.min(1,((L.H-y)/L.ch-1)/Math.max(.01,need-1));let o=y;
      c.d.forEach(id=>{L.card(id,x,o,{up:false,zone:'t'+i});o+=L.ch*.17*k});c.u.forEach((id,q)=>{L.card(id,x,o,{zone:'t'+i,tuck:q<c.u.length-1});o+=L.ch*.38*k})})},
  grab(S,id){if(last(S.waste)===id)return[id];for(const f of S.f)if(last(f)===id)return[id];for(const c of S.t){const i=c.u.indexOf(id);if(i>=0)return c.u.slice(i)}return null},
  targets(S,ids){const a=ids[0],r=[],from=S.t.findIndex(c=>c.u.includes(a)),ff=S.f.findIndex(f=>f.includes(a));
    if(ids.length===1&&ff<0){const i='shcd'.indexOf(ST(a));if(V(a)===S.f[i].length+1)r.push('f'+i)}
    S.t.forEach((c,i)=>{if(i===from)return;const b=last(c.u);if(b?V(b)===V(a)+1&&RED(b)!==RED(a):V(a)===13&&!(from>=0&&!S.t[from].d.length&&S.t[from].u[0]===a))r.push('t'+i)});return r},
  auto:(S,g,t)=>t[0]||null,
  drop(S,ids,z){const c=S.t.find(c=>c.u.includes(ids[0]));if(c){c.u.splice(-ids.length);if(!c.u.length&&c.d.length){c.u.push(c.d.pop());play('flip',.15)}}else if(last(S.waste)===ids[0])S.waste.pop();else S.f.forEach(f=>{if(last(f)===ids[0])f.pop()});
    (z[0]==='f'?S.f[z[1]]:S.t[z[1]].u).push(...ids);play(z[0]==='f'?'fan':'slide');if(S.f.every(f=>f.length===13))S.over={won:true,title:'Solved it!',text:'The whole deck is home. That’s your move count.',score:S.n}},
  tap(S,id,z){if(z!=='stock'||!(S.stock.length||S.waste.length))return false;commit(()=>{if(S.stock.length){play('flip');S.waste.push(...S.stock.splice(-S.by).reverse())}else{play('shuffle',0,.6);S.stock=S.waste.reverse();S.waste=[]}});return true},
  next(S){if(S.stock.length||S.waste.length||S.t.some(c=>c.d.length))return null;for(const c of S.t){const a=last(c.u);if(a&&S.f['shcd'.indexOf(ST(a))].length===V(a)-1)return{ms:110,run:()=>G.drop(S,[a],'f'+'shcd'.indexOf(ST(a)))}}return null},
  hint(S){const go=ids=>{const z=G.targets(S,ids)[0];return z&&{ids,z}},src=[];if(S.waste.length)src.push([last(S.waste)]);S.t.forEach(c=>{if(c.u.length)src.push([last(c.u)])});
    for(const s of src){const h=go(s);if(h&&h.z[0]==='f')return h}for(const c of S.t)if(c.u.length&&(c.d.length||V(c.u[0])!==13)){const h=go([...c.u]);if(h&&h.z[0]==='t'&&(c.d.length||c.u.length))return h}
    if(S.waste.length){const h=go([last(S.waste)]);if(h)return h}return S.stock.length||S.waste.length?{z:'stock'}:null}});

/* ---------- Scoundrel ---------- */
const PRE=['Weeping','Crooked','Forgotten','Whispering','Moldy','Bottomless','Cursed','Drafty','Goblin King’s','Suspiciously Clean','Upside-Down','Hungry','Screaming','Lopsided','Flooded','Candlelit','Bone-Strewn','Slightly Haunted','Very Haunted','Sticky','Forbidden','Echoing','Rat-Infested','Gilded'],SUF=['Cellar','Pantry','Library','Throne Room','Broom Closet','Crypt','Armory','Wine Vault','Gallery','Kitchen','Chapel','Stairwell','Dungeon Spa','Guest Room','Ballroom','Oubliette','Cistern','Laundry','Mushroom Garden','Treasury','Waiting Room','Hall of Mirrors','Kennel'];
const kind=id=>ST(id)==='d'?'w':ST(id)==='h'?'p':'m',PV=id=>V(id)===1?14:V(id);
GAMES.push({id:'scoundrel',name:'Scoundrel',solo:1,duo:1,time:'5 min',blurb:'Fight through a dungeon made of cards.',duoBlurb:'Clear the dungeon together, one phone.',best:'high',unit:'score',bar:1,noUndoDuo:1,always:1,
  rules:['Spades and clubs are monsters. They hit as hard as their number, with jack 11, queen 12, king 13 and ace 14.','Diamonds are weapons. Fighting with one takes its number off the hit.','After its first kill, a weapon only works on monsters equal to or weaker than the last one it beat.','Hearts are potions. Only the first one you drink in each room heals.','Face 3 of the 4 cards and the last one stays for the next room. You can flee a room you haven’t touched, but never twice in a row.','Tap a card, then the weapon or discard pile. Tap the deck to flee.','Two players: play 5 of the 6 cards between you in any order. If either of you falls, it’s over.'],
  deck:()=>pack().filter(id=>!(RED(id)&&(V(id)>10||V(id)===1))),
  init(d,duo){const n=duo?6:4;return{deck:d.slice(n),room:d.slice(0,n),need:n-1,p:[0,1].slice(0,duo?2:1).map(()=>({hp:20,w:null,m:[],old:[],out:[],drank:false})),done:0,fled:false,no:1,name:`The ${any(PRE)} ${any(SUF)}`,msg:'Pick a card',ask:false}},
  head(S){return S.duo?[S.name,`Room ${S.no}`,`${S.deck.length} cards left`]:[S.name,`Health ${S.p[0].hp} of 20`,`Room ${S.no}`,S.p[0].hp*5]},
  layout(S,L){const side=(p,y,rot)=>{const q=S.p[p],lx=rot?L.W-L.cw:0,rx=rot?0:L.W-L.cw,fl=rot?180:0,k=rot?-1:1;
      L.slot('w'+p,lx,y,rot?'':'Weapon');L.slot('d'+p,rx,y,rot?'':'Discard');q.old.forEach(id=>L.card(id,lx,y,{zone:'w'+p,j:.8,rot:fl}));
      if(q.w){L.card(q.w,lx,y,{zone:'w'+p,j:.5,rot:fl,tuck:q.m.length>0});q.m.forEach(id=>L.card(id,lx,y+k*L.ch*.42,{zone:'w'+p,j:1,rot:fl}))}q.out.forEach(id=>L.card(id,rx,y,{zone:'d'+p,j:1.2,rot:fl}));
      return q};
    if(!S.duo){L.fit(5,3.9);const y=L.ch*.3,y2=Math.max(y+L.ch*1.5,L.H-L.ch*1.95);L.slot('deck',L.col(0),y);L.pile(S.deck,L.col(0),y,{zone:'deck',dim:S.ask});if(S.deck.length)L.tag('deck',L.col(0)+L.cw/2,y+L.ch,S.deck.length);
      S.room.forEach((id,i)=>{L.slot('r'+i,L.col(i+1),y);if(id)L.card(id,L.col(i+1),y,{zone:'r'+i})});side(0,y2);L.note('m',L.cw+14,y2,L.W-2*L.cw-28,L.ch,S.msg)}
    else{L.fit(4,5.15,96);const g=(L.H-L.ch*4.85-48)/5,a=L.ch*.42,y1=L.ch+a-L.ch,b1=L.ch*1.42+g,r1=b1+24+g,r2=r1+L.ch+6,b0=r2+L.ch+g,y0=b0+24+g;
      side(1,L.ch*.42,1);side(0,y0);const w=L.W-2*L.cw-28;L.note('m1',L.cw+14,L.ch*.42,w,L.ch,S.msg,1);L.note('m0',L.cw+14,y0,w,L.ch,S.msg);
      L.bar('1',0,b1,L.W,S.p[1].hp*5,`${names(1)}: ${S.p[1].hp}`,1);L.bar('0',0,b0,L.W,S.p[0].hp*5,`${names(0)}: ${S.p[0].hp}`);
      L.slot('deck',L.col(0),(r1+r2)/2);L.pile(S.deck,L.col(0),(r1+r2)/2,{zone:'deck',dim:S.ask});S.room.forEach((id,i)=>{const x=L.col(1+i%3),y=i<3?r1:r2;L.slot('r'+i,x,y);if(id)L.card(id,x,y,{zone:'r'+i})})}},
  grab:(S,id)=>S.room.includes(id)?[id]:null,sticky:1,auto:()=>null,
  can:(q,id)=>q.w&&(!q.m.length||PV(id)<=PV(last(q.m))),
  targets(S,[id]){return S.p.flatMap((q,p)=>kind(id)==='w'?['w'+p]:kind(id)==='p'?['d'+p]:G.can(q,id)?['w'+p,'d'+p]:['d'+p])},
  preview(S,[id],z){const q=S.p[z[1]],v=PV(id);return kind(id)==='w'?'Equip':kind(id)==='p'?(q.drank?'No effect':`Heal ${Math.min(v,20-q.hp)}`):`Take ${z[0]==='w'?Math.max(0,v-PV(q.w)):v}`},
  drop(S,[id],z){const p=+z[1],q=S.p[p],v=PV(id),t=kind(id),who=S.duo?names(p)+': ':'';S.room[S.room.indexOf(id)]=null;S.done++;S.fled=false;S.ask=false;let hit=0,healed=false;
    if(t==='w'){if(q.w)q.old.push(q.w,...q.m);q.w=id;q.m=[];S.msg=`${who}Armed with a <b>${v} weapon</b>`;play('equip')}
    else if(t==='p'){q.out.push(id);if(q.drank)S.msg=`${who}Already drank in this room`;else{const h=Math.min(v,20-q.hp);q.hp+=h;q.drank=true;healed=q.hp===20;S.msg=`${who}<b>Healed ${h}</b>`;play('drink')}}
    else if(z[0]==='w'){hit=Math.max(0,v-PV(q.w));q.m.push(id);S.msg=`${who}Slain! <b>Took ${hit}</b>`;play('clang'+any([1,2,3]))}else{hit=v;q.out.push(id);S.msg=`${who}Bare hands. <b>Took ${hit}</b>`}
    if(hit){q.hp-=hit;play('hit'+any([1,2,3]),.15)}
    if(q.hp<=0){q.hp=0;const x=[...S.deck,...S.room].filter(i=>i&&kind(i)==='m').reduce((a,i)=>a+PV(i),0);S.over={won:false,title:S.duo?`${names(p)} fell`:'You fell',text:`In ${S.name.replace('The','the')}. The monsters still waiting add up to ${x}.`,score:-x,show:'−'+x}}
    else if(!S.deck.length&&!S.room.some(Boolean)){const h=S.p.reduce((a,b)=>a+b.hp,0),s=h+(!S.duo&&healed?v:0);S.over={won:true,title:'You escaped!',text:S.duo?'Your score is your combined health.':'Your score is the health you left with.',score:s}}},
  next(S){if(!S.deck.length||S.done<S.need)return null;return{ms:750,run(S){G.fill(S);S.no++;S.name=`The ${any(PRE)} ${any(SUF)}`;S.msg='Pick a card'}}},
  fill(S){S.done=0;S.p.forEach(q=>q.drank=false);S.room=S.room.map(x=>{if(x)return x;const n=S.deck.shift();if(n)play('flip',Math.random()*.2);return n||null})},
  why:S=>S.done?'You already faced a card in this room':S.fled?'You can’t flee twice in a row':!S.deck.length?'This is the final room':'',
  flee(S){const w=G.why(S);if(w)return toast(w);if(!S.ask){S.ask=true;return render()}commit(()=>{S.ask=false;S.deck.push(...mix(S.room.filter(Boolean)));S.room=S.room.map(()=>null);play('door');G.fill(S);S.fled=true;S.msg='You slipped away';S.name=`The ${any(PRE)} ${any(SUF)}`})},
  tap(S,id,z){if(z==='deck'){G.flee(S);return true}if(S.ask){S.ask=false;render()}return false},
  actions:S=>[{t:S.ask?'Confirm flee':'Flee this room',s:S.ask?'Sure?':'Flee',i:'flee',hot:S.ask,off:!!G.why(S),go:()=>G.flee(S)}]});

/* ---------- Golf ---------- */
const near=(a,b)=>{const d=Math.abs(V(a)-V(b));return d===1||d===12};
GAMES.push({id:'golf',name:'Golf',solo:1,time:'2 min',blurb:'Clear the columns one step up or down at a time.',best:'low',unit:'cards left',always:1,
  rules:['Play the front card of any column if it’s one higher or lower than the face-up card at the bottom. Suits don’t matter.','Aces connect to both 2s and kings.','Stuck? Tap the deck for a new card. You get 16.','Clear all 35 cards to win. Fewer left is better, like golf.'],
  init(d){const t=[...Array(7)].map(()=>d.splice(0,5));return{t,waste:[d.pop()],stock:d,run:0}},
  head:S=>['Golf',`${S.t.flat().length} cards left`,S.run>2?`${S.run} in a row!`:`Deck ${S.stock.length}`],
  layout(S,L){L.fit(7,4.6);const d=Math.min(L.ch*.8,(L.H-L.ch*2.4)/4.4);S.t.forEach((c,i)=>{L.slot('t'+i,L.col(i),0);c.forEach((id,k)=>L.card(id,L.col(i),k*d,{zone:'t'+i,tuck:k<c.length-1}))});
    const y=Math.min(L.H-L.ch-2,d*4+L.ch*2.7);L.slot('stock',L.W/2-L.cw*1.6,y);L.pile(S.stock,L.W/2-L.cw*1.6,y,{zone:'stock'});if(S.stock.length)L.tag('s',L.W/2-L.cw*1.1,y-6,S.stock.length);L.slot('w',L.W/2+L.cw*.6,y);S.waste.forEach(id=>L.card(id,L.W/2+L.cw*.6,y,{zone:'w',j:1}))},
  grab(S,id){return S.t.some(c=>last(c)===id)?[id]:null},targets:(S,[id])=>near(id,last(S.waste))?['w']:[],
  drop(S,[id]){S.t.forEach(c=>{if(last(c)===id)c.pop()});S.waste.push(id);S.run++;play('slide',0,1);G.end(S)},
  end(S){const n=S.t.flat().length;if(!n)S.over={won:true,title:'Hole in one!',text:'You cleared every card.',score:0};else if(!S.stock.length&&!S.t.some(c=>c.length&&near(last(c),last(S.waste))))S.over={won:false,title:n<6?'So close!':'Out of moves',text:n===1?'card left on the table':'cards left on the table',score:n}},
  tap(S,id,z){if(z!=='stock'||!S.stock.length)return false;commit(()=>{S.waste.push(S.stock.pop());S.run=0;play('flip');G.end(S)});return true},
  hint(S){for(const c of S.t)if(c.length&&near(last(c),last(S.waste)))return{ids:[last(c)],z:'w'};return S.stock.length?{z:'stock'}:null}});

/* ---------- Pyramid ---------- */
GAMES.push({id:'pyramid',name:'Pyramid',solo:1,time:'3 min',blurb:'Match pairs that add up to 13.',best:'low',unit:'cards left',always:1,
  rules:['Match two uncovered cards that add up to 13. Jacks are 11, queens are 12 and aces are 1.','Kings are already 13, so just tap them.','Tap one card, then its match. If only one card fits, it goes on its own.','Tap the deck to turn a new card. You can go through the deck three times.','Clear the pyramid to win.'],
  init(d){return{t:d.splice(0,28),stock:d,waste:[],gone:[],left:2}},
  head:S=>['Pyramid',`${S.t.filter(Boolean).length} cards left`,S.left?`${S.left} more time${S.left>1?'s':''} through`:'Last time through'],
  open(S,i){const r=Math.floor((Math.sqrt(8*i+1)-1)/2);return r===6||(!S.t[i+r+1]&&!S.t[i+r+2])},
  layout(S,L){L.fit(7,5.7);const d=Math.min(L.ch*.72,(L.H-L.ch*2.5)/6);let i=0;for(let r=0;r<7;r++)for(let c=0;c<=r;c++,i++){const id=S.t[i];if(id)L.card(id,L.W/2+(c-(r+1)/2)*(L.cw+L.gap)+L.gap/2,r*d,{zone:'c:'+id,dim:!G.open(S,i),tuck:!G.open(S,i)})}
    const y=Math.min(L.H-L.ch-2,d*6+L.ch*2.3);L.slot('stock',L.col(1),y,S.left&&S.waste.length?'Again':'');L.pile(S.stock,L.col(1),y,{zone:'stock'});if(S.stock.length)L.tag('s',L.col(1)+L.cw/2,y-6,S.stock.length);L.slot('w',L.col(2)+L.cw*.4,y);S.waste.forEach(id=>L.card(id,L.col(2)+L.cw*.4,y,{zone:'c:'+id}));L.slot('gone',L.col(5),y,'Out');S.gone.forEach(id=>L.card(id,L.col(5),y,{zone:'gone',j:1.2}))},
  free:S=>[...S.t.filter((id,i)=>id&&G.open(S,i)),...S.waste.slice(-1)],
  grab:(S,id)=>G.free(S).includes(id)?[id]:null,sticky:1,
  targets:(S,[id])=>V(id)===13?['gone']:G.free(S).filter(x=>x!==id&&V(x)+V(id)===13).map(x=>'c:'+x),
  drop(S,ids,z){const out=z==='gone'?ids:[...ids,z.slice(2)];for(const id of out){const i=S.t.indexOf(id);if(i>=0)S.t[i]=null;else S.waste.pop();S.gone.push(id)}play('fan');G.end(S)},
  end(S){const n=S.t.filter(Boolean).length;if(!n)S.over={won:true,title:'Pyramid cleared!',text:'Every card is gone.',score:0};else if(!S.stock.length&&!S.left&&!G.free(S).some(id=>G.targets(S,[id]).length))S.over={won:false,title:n<6?'So close!':'Out of moves',text:n===1?'card left in the pyramid':'cards left in the pyramid',score:n}},
  tap(S,id,z){if(z!=='stock'||!(S.stock.length||(S.left&&S.waste.length)))return false;commit(()=>{if(S.stock.length){S.waste.push(S.stock.pop());play('flip')}else{S.stock=S.waste.reverse();S.waste=[];S.left--;play('shuffle',0,.6)}G.end(S)});return true},
  hint(S){for(const id of G.free(S)){const z=G.targets(S,[id])[0];if(z)return{ids:[id],z}}return S.stock.length||(S.left&&S.waste.length)?{z:'stock'}:null}});

/* ---------- Kings in the Corner ---------- */
const fits=(a,b)=>V(b)===V(a)+1&&RED(a)!==RED(b);
GAMES.push({id:'kings',name:'Kings in the Corner',solo:1,duo:1,time:'5 min',blurb:'Empty your hand around the deck.',duoBlurb:'Empty your hand first. Pass the phone.',hidden:1,bar:1,
  rules:['Each turn starts with a card from the deck, then play as many cards as you can.','Build down in alternating colors, like a black 9 on a red 10.','Kings start new piles in the corners.','Any card can fill an empty side pile.','You can move a whole pile onto another if its bottom card fits.','First to empty their hand wins.'],
  init(d){const h=[d.splice(0,7),d.splice(0,7)];const p=[0,1,2,3,4,5,6,7].map(i=>i<4?[d.pop()]:[]);h[0].push(d.pop());return{h,p,stock:d,turn:0,played:false,idle:0,msg:''}},
  head:S=>['Kings in the Corner',S.duo||S.turn?`${names(S.turn)}’s turn`:'Your turn',`Deck ${S.stock.length}`],
  layout(S,L){const m=me(),o=other(m);L.fit(4.6,6,10,8);const hy=L.H-L.ch*1.25,oh=L.ch*.62,cy=(oh+hy)/2,dx=Math.min(L.cw*1.62,(L.W-L.cw)/2-4),dy=Math.min(L.ch*1.32,(hy-oh-L.ch)/2-2);
    L.hand(S.h[o],-L.ch*.12,{up:seen(o),s:.62,one:1,tight:.45,rot:180});
    const at=[[0,-1,0],[1,0,90],[0,1,0],[-1,0,90],[-1,-1,-45],[1,-1,45],[1,1,-45],[-1,1,45]];
    at.forEach(([x,y,r],i)=>{const px=L.W/2+x*dx-L.cw/2,py=cy+y*dy-L.ch/2;L.slot('p'+i,px,py,i<4?'':'K');extras['sp'+i].style.transform=`rotate(${r}deg)`;const a=S.p[i],off=L.ch*.27,R=r*Math.PI/180;
      a.forEach((id,k)=>{const f=k?1:0;L.card(id,px-Math.sin(R)*off*(f-.4*(a.length>1)),py+Math.cos(R)*off*(f-.4*(a.length>1)),{zone:'p'+i,rot:r,j:k?.25:0,tuck:k<a.length-1})})});
    L.pile(S.stock,L.W/2-L.cw/2,cy-L.ch/2,{zone:'stock'});L.hand(byRank([...S.h[m]]),hy,{up:seen(m),zone:'hand'})},
  grab(S,id){if(S.duo?!S.shown:S.turn)return null;if(S.h[S.turn].includes(id))return[id];const p=S.p.find(p=>p.includes(id));return p?[...p]:null},
  targets(S,ids){const a=ids[0],from=S.p.findIndex(p=>p.includes(a)),r=[];S.p.forEach((p,i)=>{if(i===from)return;if(p.length?fits(a,last(p)):i>3?V(a)===13&&from<4:from<0)r.push('p'+i)});return r},
  auto(S,g,t){if(!t.length)return null;const b=t.filter(z=>S.p[z[1]].length);if(b.length===1)return b[0];if(b.length)return null;return t.find(z=>z[1]>3)||t[0]},
  drop(S,ids,z){const from=S.p.findIndex(p=>p.includes(ids[0]));if(from>=0)S.p[from]=[];else cut(S.h[S.turn],ids[0]);S.p[z[1]].push(...ids);S.played=true;play('slide');if(!S.h[S.turn].length)endAt(S,S.turn,`${S.h[other(S.turn)].length} cards left in the other hand.`)},
  pass(S){S.idle=S.played||S.stock.length?0:S.idle+1;if(S.idle>=2){const [a,b]=S.h.map(h=>h.length);return endAt(S,a===b?null:a<b?0:1,`Nobody can move. ${names(0)}: ${a} cards, ${names(1).toLowerCase()==='computer'?'computer':names(1)}: ${b}.`)}S.turn=other(S.turn);S.played=false;if(S.stock.length){S.h[S.turn].push(S.stock.pop());play('slide',.1)}},
  actions:S=>S.duo||!S.turn?[{t:'End turn',i:'done',hot:!G.hint(S),fn:G.pass}]:[],
  best1(S){const hand=S.h[S.turn];for(const p of S.p)if(p.length){const t=G.targets(S,p)[0];if(t&&(S.p[t[1]].length||V(p[0])===13))return{ids:[...p],z:t}}for(const id of [...hand].sort((a,b)=>V(b)-V(a))){const z=G.auto(S,[id],G.targets(S,[id]))||G.targets(S,[id])[0];if(z)return{ids:[id],z}}return null},
  hint:S=>G.best1(S),
  next(S){if(S.duo||!S.turn)return null;return{ms:850,run(S){const b=G.best1(S);if(!b||(opt.skill==='0'&&S.played&&Math.random()<.4))G.pass(S);else G.drop(S,b.ids,b.z)}}}});

/* ---------- Speed ---------- */
GAMES.push({id:'speed',name:'Speed',solo:1,duo:1,time:'2 min',blurb:'No turns. Beat the computer to the piles.',duoBlurb:'Sit across the phone and race.',live:1,noUndo:1,
  rules:['There are no turns. Play as fast as you can.','Play a card on either middle pile if it’s one higher or lower. Aces connect to 2s and kings.','Your hand refills from your deck on its own.','If nobody can play, two new cards flip over.','First to run out of cards wins.','Two players sit across from each other, each with a hand at their own end.'],
  init(d){return{h:[d.splice(0,5),d.splice(0,5)],d:[d.splice(0,15),d.splice(0,15)],side:[d.splice(0,5),d.splice(0,5)],c:[d.splice(0,1),d.splice(0,1)]}},
  left:(S,p)=>S.h[p].filter(Boolean).length+S.d[p].length,
  head:S=>['Speed',`${names(0)}: ${G.left(S,0)} left`,`${names(1)}: ${G.left(S,1)} left`],
  layout(S,L){L.fit(5,4.4);const cy=L.H/2-L.ch/2,s=[0,1];s.forEach(p=>{const y=p?0:L.H-L.ch-2,dy=p?L.ch*1.14:L.H-L.ch*2.16,r=p?180:0,dx=p?0:L.W-L.cw;S.h[p].forEach((id,i)=>{const x=L.col(p?4-i:i);L.slot(`h${p}${i}`,x,y);if(id)L.card(id,x,y,{zone:'h'+p+i,rot:r})});
      L.pile(S.d[p],dx,dy,{zone:'d'+p,s:.8,rot:r});if(S.d[p].length)L.tag('d'+p,dx+L.cw*.4,p?dy+L.ch*.8:dy,S.d[p].length,p)});
    const w=L.cw*1.14,x=L.W/2-w*2+(w-L.cw)/2;L.slot('s0',x,cy);L.pile(S.side[0],x,cy);S.c.forEach((c,i)=>{const cx=x+w*(i+1);L.slot('c'+i,cx,cy);c.forEach(id=>L.card(id,cx,cy,{zone:'c'+i,j:1.2}))});L.slot('s1',x+w*3,cy);L.pile(S.side[1],x+w*3,cy)},
  grab(S,id){const p=S.h.findIndex(h=>h.includes(id));return p===0||(p===1&&S.duo)?[id]:null},
  targets:(S,[id])=>[0,1].filter(i=>near(id,last(S.c[i]))).map(i=>'c'+i),auto:(S,g,t)=>t[0]||null,
  drop(S,[id],z){const p=S.h.findIndex(h=>h.includes(id));if(p<0)return;S.h[p][S.h[p].indexOf(id)]=S.d[p].pop()||null;S.c[z[1]].push(id);play('slide',0,1);if(!G.left(S,p))endAt(S,p,`${names(other(p))} had ${G.left(S,other(p))} left.`)},
  moves:(S,p)=>S.h[p].filter(id=>id&&G.targets(S,[id]).length),t:0,
  next(S){const now=performance.now();if(!G.moves(S,0).length&&!G.moves(S,1).length)return{ms:1300,run:G.flip};if(S.duo||!G.moves(S,1).length){G.t=0;return null}
    const d=[2900,1800,1000][opt.skill];if(!G.t||G.t<now-50)G.t=now+d*(.7+Math.random()*.6);return{ms:Math.max(0,G.t-now)/(+opt.pace*.6+.4),run(S){G.t=0;const id=G.moves(S,1)[0];if(id)G.drop(S,[id],G.targets(S,[id])[0])}}},
  flip(S){if(!S.side[0].length&&!S.side[1].length){const all=[];S.c.forEach(c=>all.push(...c));if(all.length<4){const a=G.left(S,0),b=G.left(S,1);return endAt(S,a===b?null:a<b?0:1,'Nobody can move, so the smaller pile wins.')}mix(all);S.c=[[],[]];S.side=[all.splice(0,Math.ceil(all.length/2)),all]}
    S.c.forEach((c,i)=>{const n=S.side[i].pop()||S.side[1-i].pop();if(n)c.push(n)});if(!S.c[1].length)S.c[1].push(S.c[0].shift());play('flip');toast('No moves. Flip!')}});

/* ---------- Crazy Eights ---------- */
GAMES.push({id:'eights',name:'Crazy Eights',solo:1,duo:1,time:'4 min',blurb:'Match the suit or number. Eights are wild.',duoBlurb:'Match suits or numbers. Pass the phone.',hidden:1,bar:1,
  rules:['Play a card that matches the top card’s suit or number.','Eights go on anything, and you choose the next suit.','Can’t play? Tap the deck. You can draw up to three cards, then pass.','First to empty their hand wins.'],
  init(d){const h=[d.splice(0,7),d.splice(0,7)];let i=d.findIndex(x=>V(x)!==8);const t=d.splice(i,1);return{h,pile:t,stock:d,suit:ST(t[0]),turn:0,drew:0,pick:false,msg:''}},
  head:S=>['Crazy Eights',S.turn&&!S.duo?'Computer’s turn':S.duo?`${names(S.turn)}’s turn`:'Your turn',`Suit: ${SNAME[S.suit]}`],
  layout(S,L){const m=me(),o=other(m);L.fit(4.4,4.2,20,8);L.hand(S.h[o],0,{up:seen(o),s:.8,one:1,tight:.5,rot:180});const hy=L.H-L.ch*1.5,cy=(L.ch*.8+hy)/2-L.ch/2,x=L.W/2;
    L.slot('stock',x-L.cw-9,cy);L.pile(S.stock,x-L.cw-9,cy,{zone:'stock'});L.tag('s',x-L.cw/2-9,cy+L.ch,S.stock.length);L.slot('pile',x+9,cy);S.pile.forEach(id=>L.card(id,x+9,cy,{zone:'pile',j:1.5}));
    L.tag('su',x+9+L.cw,cy+4,`<svg viewBox="-12 -12 24 24" style="width:30px;height:30px;display:block;margin:3px 0;fill:${S.suit==='h'||S.suit==='d'?'#ff7a6e':'#fff0d2'}">${SUIT[S.suit]}</svg>`);if(S.msg)L.note('m',L.W/2-130,cy+L.ch+18,260,42,S.msg);
    L.hand(S.h[m].slice().sort((a,b)=>'shcd'.indexOf(ST(a))-'shcd'.indexOf(ST(b))||V(a)-V(b)),hy+L.ch*.22,{up:seen(m),zone:'hand'})},
  grab:(S,id)=>!S.pick&&(S.duo?S.shown:!S.turn)&&S.h[S.turn].includes(id)?[id]:null,
  targets:(S,[id])=>V(id)===8||ST(id)===S.suit||V(id)===V(last(S.pile))?['pile']:[],
  drop(S,[id]){cut(S.h[S.turn],id);S.pile.push(id);S.suit=ST(id);S.drew=0;play('slide',0,1);const w=S.duo||S.turn?names(S.turn)+' played ':'You played ';S.msg=S.turn||S.duo?w+cardName(id)+'.':'';
    if(!S.h[S.turn].length)return endAt(S,S.turn,`The other hand still had ${S.h[other(S.turn)].length} cards.`);
    if(V(id)===8){if(S.duo||!S.turn){S.pick=true;return}const n={s:0,h:0,c:0,d:0};S.h[1].forEach(x=>n[ST(x)]++);S.suit=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];S.msg=`Wild 8! The computer wants ${SNAME[S.suit]}.`}S.turn=other(S.turn)},
  choose:s=>S=>{S.suit=s;S.pick=false;S.msg=S.duo?`${names(S.turn)} picked ${SNAME[s]}.`:'';S.turn=other(S.turn)},
  draw(S){if(!S.stock.length){const t=S.pile.pop();S.stock=mix(S.pile);S.pile=[t]}if(S.stock.length){S.h[S.turn].push(S.stock.pop());play('slide')}S.drew++},
  pass(S){S.msg=S.turn||S.duo?`${names(S.turn)} passed.`:'';S.drew=0;S.turn=other(S.turn)},
  tap(S,id,z){if(z!=='stock'||S.pick||(S.duo?!S.shown:S.turn))return false;if(S.drew>=3||(!S.stock.length&&S.pile.length<2)){toast('Play a card or pass');return true}commit(()=>G.draw(S));return true},
  actions(S){if(S.pick)return[...'shcd'].map(s=>({t:SNAME[s],svg:svgS(s,s==='h'||s==='d'?'#ff7a6e':'#fff0d2'),fn:G.choose(s)}));if(!S.duo&&S.turn)return[];const can=S.h[S.turn].some(id=>G.targets(S,[id]).length),dry=S.drew>=3||(!S.stock.length&&S.pile.length<2);return dry?[{t:'Pass',i:'pass',hot:!can,fn:G.pass}]:[{t:S.drew?`Draw again (${3-S.drew} left)`:'Draw a card',s:S.drew?`Draw (${3-S.drew})`:'Draw',i:'draw',hot:!can,fn:G.draw}]},
  hint(S){const id=S.h[0].find(x=>V(x)!==8&&G.targets(S,[x]).length)||S.h[0].find(x=>V(x)===8);return id?{ids:[id],z:'pile'}:{z:'stock'}},
  next(S){if(S.duo||!S.turn)return null;return{ms:1050,run(S){const c=S.h[1].filter(id=>G.targets(S,[id]).length),n=c.filter(x=>V(x)!==8);let id=n.length?(opt.skill==='0'?any(n):n.sort((a,b)=>S.h[1].filter(x=>ST(x)===ST(b)).length-S.h[1].filter(x=>ST(x)===ST(a)).length)[0]):c[0];if(id)G.drop(S,[id],'pile');else if(S.drew<3&&(S.stock.length||S.pile.length>1))G.draw(S);else G.pass(S)}}}});

/* ---------- Go Fish ---------- */
const plural=v=>v===6?'sixes':RNAME(v)+'s';
GAMES.push({id:'fish',name:'Go Fish',solo:1,duo:1,time:'5 min',blurb:'Ask for cards and collect sets of four.',duoBlurb:'Ask, fish and bluff. Pass the phone.',hidden:1,noUndo:1,
  rules:['Tap a card in your hand to ask for that number.','If the other player has any, you get them all and go again.','If not, you go fish and draw a card. Draw the number you asked for and you still go again.','Four of a kind makes a set. When all 13 sets are made, the most sets wins.'],
  init(d){const S={h:[d.splice(0,7),d.splice(0,7)],stock:d,sets:[[],[]],turn:0,mem:[],msg:'Tap a card to ask for it'};GAMES.find(g=>g.id==='fish').tidy(S);return S},
  tidy(S){for(const p of[0,1])for(let v=1;v<14;v++){const f=S.h[p].filter(x=>V(x)===v);if(f.length===4){S.h[p]=S.h[p].filter(x=>V(x)!==v);S.sets[p].push(...f);S.mem=S.mem.filter(x=>x!==v);S.made=v;play('win',.2,.35)}}},
  head:S=>['Go Fish',`${names(0)}: ${S.sets[0].length/4} sets`,`${names(1)}: ${S.sets[1].length/4} sets`],
  layout(S,L){const m=me(),o=other(m);L.fit(4.6,4.6,64,8);L.hand(S.h[o],0,{up:seen(o),s:.7,one:1,tight:.45,rot:180});const hy=L.H-L.ch*1.5,oh=L.ch*.78,cy=(oh+hy-70)/2-L.ch*.5+4,st=(p,x)=>{L.slot('k'+p,x,cy,'Sets');S.sets[p].forEach((id,i)=>L.card(id,x,cy+(i>>2)*Math.min(7,L.ch*.07),{zone:'k'+p,j:.5}));L.tag('k'+p,x+L.cw/2,cy-10,names(p))};
    st(1,2);st(0,L.W-L.cw-2);L.slot('stock',L.W/2-L.cw/2,cy,'Empty');L.pile(S.stock,L.W/2-L.cw/2,cy,{zone:'stock'});if(S.stock.length)L.tag('s',L.W/2,cy+L.ch,S.stock.length);L.note('m',8,hy-66,L.W-16,58,S.msg);L.hand(byRank([...S.h[m]]),hy+L.ch*.22,{up:seen(m),zone:'hand'})},
  grab:()=>null,targets:()=>[],
  tap(S,id,z){if(z!=='hand'||(S.duo?!S.shown:S.turn)||!S.h[S.turn].includes(id))return false;commit(()=>G.ask(S,V(id)));return true},
  ask(S,v){const p=S.turn,o=other(p),got=S.h[o].filter(x=>V(x)===v),A=S.duo?names(p):p?'Computer':'You',B=S.duo?names(o):o?'the computer':'you',mine=!S.duo&&!p;S.made=0;if(!p)S.mem.push(v);
    let say=`${A} asked for ${plural(v)}. `;if(got.length){S.h[o]=S.h[o].filter(x=>V(x)!==v);S.h[p].push(...got);say+=`<b>Got ${got.length}! Go again.</b>`;play('fan');if(p)S.mem=S.mem.filter(x=>x!==v)}
    else if(S.stock.length){const c=S.stock.pop();S.h[p].push(c);play('slide');if(V(c)===v)say+=`<b>Go fish… and caught one! Go again.</b>`;else{say+=`<b>Go fish.</b>${mine?` You drew the ${cardName(c)}.`:''}`;S.turn=o}}else{say+='<b>No luck.</b>';S.turn=o}
    G.tidy(S);if(S.made)say=say.replace('</b>',` Set of ${plural(S.made)}!</b>`);S.msg=say;G.refill(S)},
  refill(S){if(S.sets[0].length+S.sets[1].length===52){const [a,b]=S.sets.map(x=>x.length/4);return endAt(S,a>b?0:1,`${names(0)}: ${a} sets. ${names(1)}: ${b} sets.`)}for(let i=0;i<2&&!S.h[S.turn].length;i++){if(S.stock.length)S.h[S.turn].push(S.stock.pop());else S.turn=other(S.turn)}},
  next(S){if(S.duo||!S.turn)return null;return{ms:1900,run(S){const mine=[...new Set(S.h[1].map(V))],k=opt.skill==='0'?[]:mine.filter(v=>S.mem.includes(v)),n=v=>S.h[1].filter(x=>V(x)===v).length;G.ask(S,k.length?last(k):opt.skill==='2'?mine.sort((a,b)=>n(b)-n(a))[Math.random()*Math.min(3,mine.length)|0]:any(mine))}}}});

/* ---------- Memory ---------- */
GAMES.push({id:'memory',name:'Memory',solo:1,duo:1,time:'3 min',blurb:'Find all 12 pairs in as few turns as you can.',duoBlurb:'Take turns. The most pairs wins.',best:'low',unit:'turns',noUndo:1,
  rules:['Turn over two cards. If the numbers match, you keep the pair.','If not, remember them. They turn back over.','Playing alone, try to finish in fewer turns.','With two players, a match means you go again. The most pairs wins.'],
  deck(){return mix([1,2,3,4,5,6,7,8,9,10,11,12,13]).slice(0,12).flatMap(v=>{const [a,b]=any([['h','d'],['s','c']]);return[a+v,b+v]})},
  init:d=>({g:d,open:[],won:[[],[]],turn:0,tries:0}),
  head:S=>['Memory',S.duo?`${names(0)}: ${S.won[0].length/2}`:`Turns ${S.tries}`,S.duo?`${names(1)}: ${S.won[1].length/2}`:`${S.won[0].length/2} of 12 pairs`],
  layout(S,L){const wide=L.W>L.H,C=wide?8:4,R=24/C;L.fit(C,R+.75,R*7+10);const y0=2;S.g.forEach((id,i)=>{const x=L.col(i%C),y=y0+(i/C|0)*(L.ch+7);L.slot('g'+i,x,y);if(id)L.card(id,x,y,{up:S.open.includes(id),zone:'g'+i})});
    const y=y0+R*(L.ch+7)+4,s=.62;[0,1].forEach(p=>{if(p&&!S.duo)return;const x=p?L.W-L.cw*s-14-L.cw*.9:14;S.won[p].forEach((id,i)=>L.card(id,x+(i>>1)*L.cw*.082,y,{s,j:.4}))});L.note('m',L.W/2-(S.duo?80:0),y+L.ch*.12,S.duo?160:L.W/2-12,42,S.duo?`${names(S.turn)}’s turn`:S.won[0].length?'Nice memory':'Find a pair')},
  grab:()=>null,targets:()=>[],
  tap(S,id,z){if(z?.[0]!=='g'||S.open.includes(id)||S.open.length>1||!id)return false;commit(()=>{S.open.push(id);play('flip');if(S.open.length===2)S.tries++});return true},
  next(S){if(S.open.length<2)return null;const [a,b]=S.open,ok=V(a)===V(b);return{ms:ok?700:1100,run(S){S.open=[];if(ok){S.g=S.g.map(x=>x===a||x===b?null:x);S.won[S.turn].push(a,b);play('fan');if(!S.g.some(Boolean)){const [x,y]=S.won.map(w=>w.length/2);if(S.duo)endAt(S,x===y?null:x>y?0:1,`${names(0)}: ${x} pairs. ${names(1)}: ${y} pairs.`);else S.over={won:true,title:'All matched!',text:'turns to find every pair',score:S.tries}}}else{play('flip');if(S.duo)S.turn=other(S.turn)}}}}});

/* ---------- War ---------- */
const HV=id=>V(id)===1?14:V(id);
GAMES.push({id:'war',name:'War',solo:1,duo:1,time:'2 min',blurb:'High card takes all. Pure luck, very fast.',duoBlurb:'High card takes all. Sit across.',noUndo:1,bar:1,
  rules:['Tap to flip. The higher card takes both. Aces are high.','A tie means war: three cards go face down, then one more face up decides it all.','You go through the deck once. The most cards wins.'],
  init(d){return{d:[d.splice(0,26),d],pot:[[],[]],won:[[],[]],up:false,msg:'Tap to flip'}},
  head:S=>['War',`${names(0)}: ${S.won[0].length}`,`${names(1)}: ${S.won[1].length}`],
  layout(S,L){L.fit(4.2,4.5,40);const mid=L.H/2;[0,1].forEach(p=>{const r=p?180:0,y=p?0:L.H-L.ch-2,a=p?L.W-L.cw:0,b=p?0:L.W-L.cw,py=p?mid-L.ch-30:mid+30;L.slot('d'+p,a,y);L.pile(S.d[p],a,y,{zone:'d'+p,rot:r});if(S.d[p].length)L.tag('d'+p,a+L.cw/2,p?y+L.ch:y,S.d[p].length,p);L.slot('w'+p,b,y,p?'':'Won');S.won[p].forEach(id=>L.card(id,b,y,{up:false,j:1.4,rot:r}));
      const n=S.pot[p].length;L.slot('x'+p,L.W/2-L.cw/2,py);S.pot[p].forEach((id,i)=>L.card(id,L.W/2-L.cw/2+(i-(n-1)/2)*Math.min(L.cw*.4,(L.W-L.cw)/Math.max(1,n-1)),py,{up:i%4===0||i===n-1,rot:r,j:.6,zone:'x'}))});L.note('m',L.W/2-110,mid-20,220,40,S.msg)},
  grab:()=>null,targets:()=>[],
  flip(S){for(const p of[0,1]){const c=S.d[p].pop();if(c)S.pot[p].push(c)}S.up=true;S.msg='';play('flip')},
  tap(S,id,z){if(S.up||!z)return false;commit(()=>G.flip(S));return true},actions:S=>S.up?[]:[{t:'Flip',i:'flip',hot:1,fn:G.flip}],
  next(S){if(!S.up)return null;const a=last(S.pot[0]),b=last(S.pot[1]);return{ms:900,run(S){const d=HV(a)-HV(b);
    if(!d&&S.d[0].length){S.msg='<b>War!</b>';play('clang1');for(let k=0;k<4&&S.d[0].length;k++)for(const p of[0,1])S.pot[p].push(S.d[p].pop());return}
    if(!d){S.won[0].push(...S.pot[0]);S.won[1].push(...S.pot[1]);S.msg='Split'}else{const w=d>0?0:1;S.won[w].push(...S.pot[0],...S.pot[1]);S.msg=S.duo?`${names(w)} takes it`:w?'Computer takes it':'You take it';play('slide',0,1)}
    S.pot=[[],[]];S.up=false;if(!S.d[0].length){const [x,y]=S.won.map(w=>w.length);endAt(S,x===y?null:x>y?0:1,`${names(0)}: ${x} cards. ${names(1)}: ${y} cards.`)}}}}});
const game=id=>GAMES.find(g=>g.id===id);
