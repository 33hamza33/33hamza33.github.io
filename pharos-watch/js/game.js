/* Progress, ranks, badges, sound and pop-ups. XP is always worked out from saved results, so it can't drift. */
{
const KEY='pharos-watch-1';
const S=FS.S=Object.assign({done:{},run:{},ar:false,badges:{},best:0,beam:'amber',sound:true,rank:0,streak:0,asked:{},rules:{},daily:{},seen:{},end:{n:0,run:0,best:0},extra:0,calls:{},looks:0,miss:{},name:'',sea:false,streakBest:0});
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('first-shift-1')||'{}'))}catch{}
FS.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const MULT={Easy:1,Medium:1.5,Hard:2,Boss:3};
FS.worth=c=>100*MULT[c.level];
FS.RANKS=[[0,'Trainee','The lighthouse'],[100,'Night watch','A fishing boat joins the harbour'],[300,'Analyst','The storm shift, and beam colours'],[600,'Investigator','A ferris wheel on the seafront'],[900,'Responder','The tide shift, and a cargo ship'],[1300,'Threat hunter','Shooting stars'],[1800,'Shift lead','A second harbour light'],[2400,'Lampkeeper','Fireworks over the town'],[3200,'Harbour master','A whale'],[4200,'Keeper of the Pharos','Northern lights over Alexandria']];
const D=FS.BADGES={
 first:['First light','Close your first case.','M32 16v6M20 21l4 4M44 21l-4 4M26 46h12M28 40c-5-3-6-12 4-14 10 2 9 11 4 14z','sun'],
 clean:['Clean work','Score 100 on any case.','M21 33l8 8 15-17','ok'],
 aim:['Straight to it','Answer every question in a case right the first time.','M32 18a14 14 0 1 0 .1 0M32 26a6 6 0 1 0 .1 0M32 32h.1','red'],
 swim:['No lifebuoy','Close a hard case without a hint.','M32 20a12 12 0 1 0 .1 0M21 43l22-22','sun'],
 calm:['Not today','Prove that an alert is harmless.','M32 17l13 5v9c0 9-6 14-13 17-7-3-13-8-13-17v-9zM25 32h14','ok'],
 fast:['Quick eyes','Close a case in under five minutes, with 85 or more.','M32 22a12 12 0 1 0 .1 0M32 28v6l4 3M28 16h8','red'],
 sun1:['Sunrise','Finish the first shift.','M16 40h32M22 40a10 10 0 0 1 20 0M32 20v5M19 27l3 3M45 27l-3 3','sun'],
 sun2:['After the storm','Finish the storm shift.','M22 36a7 7 0 0 1 1-14 10 10 0 0 1 19 3 6 6 0 0 1 0 11M33 30l-5 8h7l-4 8','ok'],
 perfect:['Perfect night','Average 95 or more over a whole shift.','M32 17l4.6 9.6 10.4 1.4-7.6 7.3 1.9 10.4L32 40.6l-9.3 5.1 1.9-10.4-7.6-7.3 10.4-1.4z','red'],
 held:['Held the line','Stop the live incident before the bar is full.','M22 31h20v15H22zM26 31v-5a6 6 0 0 1 12 0v5M32 37v4','red'],
 spare:['Time to spare','Stop the live incident with half the bar left.','M23 18h18M23 46h18M25 18c0 8 14 20 14 28M39 18c0 8-14 20-14 28','sun'],
 roll:['On a roll','Get 10 in a row in rapid triage.','M32 46c-8 0-11-6-9-12 1 3 3 4 4 3-1-8 4-13 8-16 0 6 8 9 7 17-1 5-5 8-10 8z','red'],
 storm:['Unshakeable','Get 20 right in one round of rapid triage.','M35 16L22 35h9l-3 14 14-20h-9z','sun'],
 talk:['Interview ready','Read the interview answer in four cases.','M19 21h26v18H32l-7 7v-7h-6z','ok'],
 paper:['Paper trail','Copy an incident report.','M23 17h13l6 6v24H23zM28 31h9M28 37h9','ok'],
 two:['Two languages','Read an explanation in Arabic.','ع','ok'],
 owl:['Real night shift','Close a case between midnight and five in the morning.','M42 36a13 13 0 1 1-14-18 11 11 0 0 0 14 18z','sun'],
 sun3:['High tide','Finish the tide shift.','M17 38c4-4 7-4 10 0s7 4 10 0 7-4 10 0M17 30c4-4 7-4 10 0s7 4 10 0 7-4 10 0M17 46c4-4 7-4 10 0s7 4 10 0 7-4 10 0','red'],
 three:['Three days running','Close the daily case three days in a row.','M20 24h24v22H20zM20 30h24M26 19v7M38 19v7M27 37h.1M32 37h.1M37 37h.1','sun'],
 seven:['A whole week','Close the daily case seven days in a row.','M20 24h24v22H20zM20 30h24M26 19v7M38 19v7M26 38l4 4 8-7','red'],
 endless:['Still awake','Close ten random cases.','M22 32c0-8 10-8 10 0s10 8 10 0-10-8-10 0-10 8-10 0','ok'],
 unbeaten:['Unbeaten','Close five random cases in a row with 70 or more.','M20 44V28l6 5 6-13 6 13 6-5v16z','sun'],
 rule:['First rule','Write a rule with no false alarms.','M24 18h16v28H24zM28 25h8M28 31h8M28 37h5','ok'],
 smith:['Rule smith','Write six rules with no false alarms.','M22 24h16l5 5h-9v5h-6v-5h-6zM31 34v13','red'],
 phone:['On the phone','Wake up eight colleagues.','M24 18l5 7-3 4c2 4 5 7 9 9l4-3 7 5c-1 6-5 7-9 6-10-3-18-11-19-20 0-4 2-7 6-8z','sun'],
 duel:['Challenger','Beat a friend’s score.','M22 20l20 24M42 20L22 44M20 40l6 6M44 40l-6 6','red'],
 keeper:['Lampkeeper','Reach the rank of Lampkeeper.','M27 46l2-18h6l2 18zM28 28v-6h8v6M20 22h5M39 22h5M24 46h16','red']};
const COL={red:'#d9151b',sun:'#d9662b',ok:'#1c8f55'};
FS.emblem=(id,on=true)=>{const b=D[id],f=on?COL[b[3]]:'#1b1715',s=on?'#fff6ea':'#5b524c';return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="'+f+'"/><circle cx="32" cy="32" r="25.5" fill="none" stroke="'+s+'" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="2 4"/>'+(b[2].length<3?'<text x="32" y="39" text-anchor="middle" font-size="30" font-weight="700" font-family="Rubik" fill="'+s+'">'+b[2]+'</text>':'<path d="'+b[2]+'" fill="none" stroke="'+s+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>')+'</svg>'};
FS.xp=()=>Math.round(FS.cases.reduce((s,c)=>s+(S.done[c.id]?S.done[c.id].score/100*FS.worth(c):0),0)+Math.min(25,S.best)*10+Object.keys(S.badges).length*25+Object.keys(S.rules).length*30+S.extra);
FS.rank=(x=FS.xp())=>{let r=0;FS.RANKS.forEach((k,i)=>{if(x>=k[0])r=i});return r};
FS.items=()=>{const r=FS.rank();return {boat:r>0,wheel:r>2,ship:r>3,stars:r>4,light:r>5,fire:r>6,whale:r>7,aurora:r>8,cat:(S.streakBest||0)>=2,balloon:(S.streakBest||0)>=7}};
FS.shift=n=>FS.cases.filter(c=>(c.shift||1)===n);
FS.open=c=>(c.shift||1)===1?true:FS.rank()<(c.shift===3?4:2)?false:!c.boss||FS.shift(c.shift).every(x=>x.boss||S.done[x.id]);

/* sound: short tones, made here */
let ac;const T={ok:[[660,0,.09],[990,.08,.16]],no:[[190,0,.16],[150,.09,.2]],tap:[[520,0,.05]],alert:[[740,0,.12],[740,.2,.12]],badge:[[523,0,.1],[659,.09,.1],[784,.18,.1],[1047,.27,.28]],rank:[[392,0,.2],[523,.14,.2],[659,.28,.2],[784,.42,.5],[1047,.42,.6]]};
FS.snd=n=>{if(!S.sound)return;try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();for(const [f,at,len] of T[n]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=n==='no'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(n==='no'?.04:.09,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)}}catch{}};

/* pop-ups, one at a time */
const Q=[];let busy=false;
const live=t=>{const l=document.getElementById('live');l.textContent='';setTimeout(()=>l.textContent=t,60)};FS.live=live;
function next(){
  if(busy||!Q.length)return;/* never cover a case or a timed round */const hold=!document.getElementById('desk').hidden||document.querySelector('.duo'),i=hold?Q.findIndex(x=>x.badge):0;if(i<0){clearTimeout(next.t);next.t=setTimeout(next,1200);return}busy=true;const j=Q.splice(i,1)[0],d=document.createElement('div');
  if(j.badge){const b=D[j.badge];d.className='toast';d.innerHTML=FS.emblem(j.badge)+'<div><small>New badge, 25 XP</small><strong>'+b[0]+'</strong><span>'+b[1]+'</span></div>';document.body.append(d);FS.snd('badge');live('New badge: '+b[0]);setTimeout(()=>{d.classList.add('out');setTimeout(()=>{d.remove();busy=false;next()},350)},3200)}
  else{const r=FS.RANKS[j.rank],prev=document.activeElement;d.className='rankup';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','New rank: '+r[1]);d.innerHTML='<i></i><div><p>You have a new rank</p><h2>'+r[1]+'</h2><p>Unlocked: '+r[2].charAt(0).toLowerCase()+r[2].slice(1)+'.</p><button class="btn red" type="button">Keep going</button></div>';document.body.append(d);FS.snd('rank');const b=d.querySelector('button');b.focus();
    const shut=()=>{d.classList.add('out');setTimeout(()=>{d.remove();busy=false;prev&&prev.isConnected&&prev.focus();next()},300)};b.onclick=shut;d.onkeydown=e=>{if(e.key==='Escape')shut();if(e.key==='Tab')e.preventDefault()}}
}
FS.award=id=>{if(S.badges[id])return;S.badges[id]=1;FS.save();Q.push({badge:id});FS.check();setTimeout(next,0)};
FS.check=()=>{const r=FS.rank();if(r>=7&&!S.badges.keeper){S.badges.keeper=1;Q.push({badge:'keeper'})}while(S.rank<r)Q.push({rank:++S.rank});FS.save();setTimeout(next,0)};
FS.float=(el,t)=>{if(!el)return;const r=el.getBoundingClientRect(),d=document.createElement('div');d.className='float';d.textContent=t;d.style.left=Math.min(innerWidth-190,r.left+30)+'px';d.style.top=Math.max(70,r.top)+'px';document.body.append(d);setTimeout(()=>d.remove(),1300)};
}
