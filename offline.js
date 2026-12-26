/* Offline play: sw.js saves every file on the first visit. Also makes the Home Screen app fill the whole iPhone screen. */
{const fill=()=>{const r=document.documentElement,p=document.createElement('i');p.style.cssText='position:absolute;visibility:hidden;height:env(safe-area-inset-top,0px)';document.body.append(p);const top=p.offsetHeight;p.remove();
  if(navigator.standalone&&top>0&&innerHeight>innerWidth)r.style.setProperty('--H',Math.max(screen.height,innerHeight)+'px');else r.style.removeProperty('--H')};
fill();addEventListener('resize',fill);addEventListener('pageshow',fill);
const say=t=>$('offs').textContent=t,ready=()=>say('Saved on this device. You can play without internet.');
if('serviceWorker'in navigator){const first=!navigator.serviceWorker.controller;say('Saving the games for offline play…');
  navigator.serviceWorker.register('sw.js').then(r=>{const w=r.installing;if(first&&w){$('off').textContent='Saving for offline play…';$('off').hidden=false;
      w.addEventListener('statechange',()=>{if(w.state==='activated'){ready();$('off').textContent='Ready to play without internet';setTimeout(()=>$('off').hidden=true,6000)}else if(w.state==='redundant'){$('off').hidden=true;say('Couldn’t save for offline play. Reopen with a good connection to try again.')}})}else ready()})
    .catch(()=>{if(first)say('This browser can’t save the games for offline play.');else ready()});
  navigator.storage?.persist?.().catch(()=>{})}else say('This browser can’t save the games for offline play.')}
