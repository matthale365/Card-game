/* Shuffle animations, all drawn on one canvas. runShuffle() resolves when the deck is back at `home`. */
const SHUFFLES={riffle:'Riffle',overhand:'Overhand',wash:'Table wash',cascade:'Cascade',ring:'Ring spin'};
async function runShuffle(kind,home,back){
  const cv=document.createElement('canvas'),g=cv.getContext('2d'),q=Math.min(2,devicePixelRatio||1),vw=innerWidth,vh=innerHeight;
  cv.id='felt';cv.width=vw*q;cv.height=vh*q;document.body.append(cv);
  const cl=x=>Math.max(0,Math.min(1,x)),io=x=>{x=cl(x);return x*x*(3-2*x)},mixv=(a,c,t)=>a+(c-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
  /* A flat card: centre, width, turn, squash (for flips). */
  const spr=(x,y,w,r=0,sx=1,shade=.25)=>{const h=w*1.4,f=Math.abs(sx)<.02?.02:sx;g.setTransform(q,0,0,q,0,0);g.translate(x,y);g.rotate(r);g.scale(Math.abs(f),1);
    g.fillStyle=`rgba(0,0,0,${shade})`;g.beginPath();g.roundRect(-w/2+1,-h/2+2.5,w,h,w*CR());g.fill();
    if(f>0)g.drawImage(back,-w/2,-h/2,w,h);else{g.fillStyle=EDGE();g.beginPath();g.roundRect(-w/2,-h/2,w,h,w*CR());g.fill();g.strokeStyle='#0003';g.lineWidth=1;g.stroke()}};
  const wipe=()=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)};
  const hw=home.s*100,big=Math.min(vw*.36,vh*.2,190),mx=vw/2,my=vh*.47;
  const pile=(n,x,y,w,from=0)=>{for(let i=0;i<n;i++)spr(x+(i+from)*.16,y-(i+from)*.42,w,0,1,.08)};
  let frame,total,sound=['shuffle'];
  if(kind==='overhand'){
    const P=7,step=230,N=30;total=450+P*step+450;let order=[...Array(N).keys()];const cuts=[...Array(P)].map(()=>6+Math.random()*9|0);
    frame=t=>{const go=t<450?io(t/450):1-io((t-450-P*step)/450),x=mixv(home.x,mx,go),y=mixv(home.y,my,go),w=mixv(hw,big,go),k=(t-450)/step,p=Math.floor(k);
      if(k<0||p>=P)return pile(N,x,y,w);
      const u=k-p,n=cuts[p],out=Math.sin(u*Math.PI),dx=out*w*.8*(p%2?-1:1),dy=-out*w*.12,r=out*.16*(p%2?-1:1);
      const pk=(from,m)=>{for(let i=0;i<m;i++)spr(x+dx+(i+from)*.16,y+dy-(i+from)*.42,w,r,1,.08)};
      if(u<.5){pk(0,n);pile(N-n,x,y,w,n)}else{pile(N-n,x,y,w);pk(N-n,n)}};
    sound=['slide',P,step,450];
  }else if(kind==='wash'){
    total=2500;const w=Math.min(vw*.21,110),C=[...Array(40)].map((_,i)=>({a:rnd(0,6.28),d:Math.sqrt(rnd(.02,1)),r:rnd(-3.1,3.1),v:rnd(1.6,3.2)*(i%2?1:-1),s:rnd(-2,2)}));
    frame=t=>{const o=io(t/520)*(1-io((t-1900)/480)),m=(t-200)/1000,cw=mixv(hw,w,io(t/500)*(1-io((t-1950)/500)));
      C.forEach((c,i)=>{const a=c.a+c.v*io(m/1.8)*1.5,R=c.d*(.82+.18*Math.sin(m*4+i));spr(mixv(home.x,mx+Math.cos(a)*R*vw*.38,o)+(1-o)*i*.16,mixv(home.y,my+Math.sin(a)*R*vh*.23,o)-(1-o)*i*.42,cw,(c.r+c.s*m)*o,1,.2)})};
    sound=['fan',5,340,250];
  }else if(kind==='cascade'){
    const N=34,w=Math.min(big,vw*.27),F=430,G=26,leg=F+N*G;total=350+leg*2+350;const X=Math.min(vw*.31,260),Y=my+vh*.07;
    frame=t=>{const u=t-350,second=u>leg,k=second?u-leg-0:u,A=second?1:-1,go=io(t/350)*(1-io((t-350-leg*2)/350)),cw=mixv(hw,w,go),rest=[],fly=[];
      for(let i=0;i<N;i++){const e=cl((k-i*G)/F);(e<=0||e>=1?rest:fly).push([i,e])}
      rest.forEach(([i,e])=>{const side=e>=1?-A:A,lvl=e>=1?i:N-i;spr(mixv(home.x,mx+side*X,go)+lvl*.1,mixv(home.y,Y,go)-lvl*.42,cw,side*.12*go,1,.08)});
      fly.reverse().forEach(([i,e])=>{const x=mix2(A*X,-A*X,e);spr(mx+x,Y-Math.sin(e*Math.PI)*vh*.27,w,A*.12*(1-2*e)-A*e*Math.PI*2,Math.cos(e*Math.PI*2),.12)})};
    const mix2=mixv;sound=['fan',5,390,350];
  }else if(kind==='ring'){
    const N=40,w=Math.min(vw*.2,105),R=Math.min(vw*.33,vh*.22);total=2500;
    frame=t=>{const o=io(t/750)*(1-io((t-1750)/650)),sp=io((t-300)/1900)*Math.PI*2,cw=mixv(hw,w,io(t/500)*(1-io((t-1900)/550))),cx=mixv(home.x,mx,io(t/450)*(1-io((t-1950)/500))),cy=mixv(home.y,my,io(t/450)*(1-io((t-1950)/500)));
      for(let i=0;i<N;i++){const f=i/N,a=(f*Math.PI*2)*o+sp,r=R*o*(1+.08*Math.sin(t/120+f*12.6)*o);spr(cx+Math.sin(a)*r+(1-o)*i*.16,cy-Math.cos(a)*r-(1-o)*i*.42,cw,t>=1750+650?0:a%(Math.PI*2)*(o>0?1:0),1,.14)}};
    sound=['fan',3,650,60];
  }else{
    const top=document.createElement('canvas');top.width=448;top.height=320;{const x=top.getContext('2d');x.setTransform(0,1,-1,0,448,0);x.drawImage(back,0,0,320,448)}
    const edge=document.createElement('canvas');edge.width=448;edge.height=320;{const x=edge.getContext('2d');x.fillStyle=opt.front==='glass'?EDGE():'#eadfc6';x.beginPath();x.roundRect(0,0,448,320,320*CR());x.fill()}
    const mid={x:vw/2,y:vh*.52,s:Math.min(vw/272,2.5)};
  const N=17,L=140,T=1.15,SEG=9,cl=x=>Math.max(0,Math.min(1,x)),io=x=>{x=cl(x);return x*x*(3-2*x)},mixv=(a,c,t)=>a+(c-a)*t;
  /* Times in ms: fly in, cut, bend up, release one by one, bridge, square up, fly home. */
  const t1=600,t2=1050,t3=1380,t4=2560,t5=3330,t6=3680,t7=4200,FAR=57;
  const card=(X,Y,cam)=>{
    const P=(i,z)=>{const x=X[i]*cam.c-z*cam.n,w=X[i]*cam.n+z*cam.c;return[cam.x+cam.s*x,cam.y+cam.s*(w*cam.st-Y[i]*cam.ct)]};
    const n=X.length-1,d=448/n;
    for(const pass of [0,1])for(let i=0;i<n;i++){const o=P(i,-50),a=P(i+1,-50),c=P(i,50),dy=pass?0:T*cam.s*cam.ct;
      g.setTransform(q*(a[0]-o[0])/d,q*(a[1]-o[1])/d,q*(c[0]-o[0])/320,q*(c[1]-o[1])/320,q*o[0],q*(o[1]+dy));
      const w=Math.min(d+1.5,448-i*d);g.drawImage(pass?top:edge,i*d,0,w,320,0,0,w,320);
      if(pass&&n>1){const sl=(Y[i+1]-Y[i])/(L/n);if(Math.abs(sl)>.02){g.fillStyle=sl>0?`rgba(255,240,210,${Math.min(.28,sl*.3)})`:`rgba(0,0,0,${Math.min(.5,-sl*.55)})`;g.fillRect(0,i?0:12,w,i?320:296)}}}};
  const frame_=t=>{
    const go=t<t5?io(t/t1):1-io((t-t6)/(t7-t6)),th=mixv(Math.PI/2,.46,go),ps=mixv(-Math.PI/2,0,go);
    const cam={x:mixv(home.x,mid.x,go),y:mixv(home.y,mid.y,go)-Math.sin(go*Math.PI)*30,s:mixv(home.s,mid.s,go),st:Math.sin(th),ct:Math.cos(th),c:Math.cos(ps),n:Math.sin(ps)};
    const cut=io((t-t1)/(t2-t1)),bend=io((t-t2)/(t3-t2)),br=cl((t-t4)/(t5-t4)),sq=io((t-t5+120)/(t6-t5+60)),off=FAR*cut*(1-.32*io(br))*(1-sq);
    g.setTransform(q,0,0,q,0,0);g.fillStyle='rgba(0,0,0,.34)';g.beginPath();g.ellipse(cam.x,cam.y+cam.s*(8+34*cam.st),cam.s*(mixv(56,74,go)+off),cam.s*mixv(74,30,go),0,0,7);g.fill();
    const list=[],gap=(t4-t3-190)/(2*N);
    for(let j=0;j<N;j++)for(const side of [-1,1]){
      const k=2*j+(side>0?1:0),start=side<0?j:N+j,rel=cl((t-t3-k*gap)/170),fall=rel<1?rel*rel:1,held=bend*(1-fall);
      const y0=T*mixv(start,j,cut)+(side>0?Math.sin(cut*Math.PI)*34:0),y1=mixv(y0,T*k,t>t3?fall:0),lo=mixv(y0,T*k,sq);
      const flat=held<.001&&!(br>0&&br<1)&&(cut===0||sq===1),X=[],Y=[];
      if(flat){X.push(-70+side*off,70+side*off);Y.push(lo,lo)}
      else{const bb=held*(.86+.34*j/N);let x=0,y=0;
        /* Arch the woven cards, then let them ripple down from the bottom of the pack up. */
        const lag=k/(2*N),up=io(br/.34),dn=io((br-.42-lag*.34)/.24),arch=46*up*(1-dn);
        for(let i=0;i<=SEG;i++){const u=i/SEG,sx=side*(off+70-x),m=u*u*(3-2*u);X.push(sx);Y.push(mixv(y0,sq?lo:y0,sq)+(mixv(y1,lo,sq)-mixv(y0,lo,sq))*m+y+arch*Math.max(0,1-(sx/(off+70))**2));
          const f=bb*Math.pow(u+.5/SEG,1.25);x+=Math.cos(f)*L/SEG;y+=Math.sin(f)*L/SEG}
        if(side>0){X.reverse();Y.reverse()}}
      list.push({o:t<t2?start:fall<.55&&t<t4?1000+j:k,X,Y})}
    list.sort((a,c)=>a.o-c.o).forEach(c=>card(c.X,c.Y,cam));
  };
    const f0=frame_;frame=t=>f0(t*2);total=t7/2;
  }
  let t0=0,skip=false;const stops=[];cv.onclick=()=>skip=true;
  if(sound.length===1)stops.push(play(sound[0]));else for(let i=0;i<sound[1];i++)stops.push(play(sound[0],(sound[3]+i*sound[2])/1000,.8,.15));
  return new Promise(done=>{const tick=now=>{t0||=now;const t=now-t0;if(skip||t>=total||!cv.isConnected){if(skip)stops.forEach(s=>{try{s?.stop()}catch(e){}});cv.remove();return done()}
    wipe();g.fillStyle=`rgba(0,0,0,${.32*io(t/300)*(1-io((t-total+300)/300))})`;g.fillRect(0,0,cv.width,cv.height);frame(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)});
}
