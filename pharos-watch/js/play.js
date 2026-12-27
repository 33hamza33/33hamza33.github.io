/* Reasons to come back: the daily case, streaks, endless cases, challenges and the sea. */
{
const S=FS.S,SITE='https://33hamza33.github.io/pharos-watch/';FS.SITE=SITE;
const p2=n=>String(n).padStart(2,'0');FS.mmss=s=>Math.floor(s/60)+':'+p2(Math.round(s%60));
const key=(d=new Date())=>'day-'+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate());
FS.streak=()=>{const d=new Date();let n=0;if(!S.daily[key(d)])d.setDate(d.getDate()-1);while(S.daily[key(d)]){n++;d.setDate(d.getDate()-1)}return n};
FS.week=()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return [d.toLocaleDateString('en',{weekday:'narrow'}),S.daily[key(d)],d.toLocaleDateString('en',{weekday:'long'})]});
FS.left=()=>{const n=new Date(),e=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),s=(e-n)/6e4;return s>=60?Math.floor(s/60)+' h '+Math.floor(s%60)+' min':Math.ceil(s)+' min'};
/* what a finished daily or random case is worth */
FS.finishGen=(c,R,right)=>{
  let xp=0;if(c.id.startsWith('day-')){if(!S.daily[c.id]){S.daily[c.id]={s:R.pts,t:Math.round(R.used)};xp=Math.round(R.pts*.6);S.streakBest=Math.max(S.streakBest||0,FS.streak())}}
  else if(!S.seen[c.id]){S.seen[c.id]=1;const k=Object.keys(S.seen);if(k.length>300)delete S.seen[k[0]];S.end.n++;xp=Math.round(R.pts*.3);S.end.run=right&&R.pts>=70?S.end.run+1:0;S.end.best=Math.max(S.end.best,S.end.run)}
  S.extra+=xp;return xp};
FS.squares=(c,R)=>c.tasks.map((_,i)=>{const w=R.wrong.filter(x=>x===i).length;return w>1?'🟥':w||R.hints.includes(i)?'🟨':'🟩'}).join('')+(R.call===c.verdict?'✅':'❌');
FS.shareText=(c,R)=>{const day=c.id.startsWith('day-');return 'Pharos Watch, '+(day?new Date().toLocaleDateString('en',{day:'numeric',month:'long'}):c.title)+'\n'+FS.squares(c,R)+' '+R.pts+' of 100 in '+FS.mmss(R.used)+(day&&FS.streak()>1?'\n🔥 '+FS.streak()+' days in a row':'')+'\n'+SITE+(day?'#daily':'')};
FS.vsLink=(c,R)=>SITE+'#vs~'+c.id+'~'+R.pts+'~'+Math.round(R.used)+'~'+encodeURIComponent((S.name||'A friend').replace(/~/g,'').slice(0,24));
FS.share=async(b,text,url)=>{if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share(url?{text,url}:{text});return}catch(e){if(e.name==='AbortError')return}}FS.copy(b,url?text+' '+url:text)};
/* a gentle sea, made from noise */
let sea;FS.sea=on=>{if(!on){if(sea){try{sea.g.gain.linearRampToValueAtTime(0,sea.c.currentTime+.6);const x=sea.c;setTimeout(()=>x.close(),800)}catch{}sea=null}return}if(sea)return;
  try{const c=new (window.AudioContext||webkitAudioContext)(),n=c.sampleRate*6,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=.985*v+.09*(Math.random()*2-1);d[i]=v}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[n-4000+i]*(1-i/4000);
  const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-4000)/c.sampleRate;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=520;const g=c.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.16,c.currentTime+2);
  [[.09,.07],[.13,.05]].forEach(([hz,a])=>{const o=c.createOscillator(),m=c.createGain();o.frequency.value=hz;m.gain.value=a;o.connect(m).connect(g.gain);o.start()});s.connect(f).connect(g).connect(c.destination);s.start();sea={c,g}}catch{}};
}
