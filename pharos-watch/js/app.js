{
const $=i=>document.getElementById(i),C=FS.cases,S=FS.S,save=FS.save,live=FS.live;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),p2=n=>String(n).padStart(2,'0');
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,still()?0:ms));
const time=(c,t)=>p2((c.hour+Math.floor(t/3600))%24)+':'+p2(Math.floor(t/60)%60)+':'+p2(t%60);
const say=(pair,tag='p',cls='')=>pair?'<'+tag+(S.ar?' lang="ar"':'')+(cls?' class="'+cls+'"':'')+'>'+esc(pair[S.ar?1:0])+'</'+tag+'>':'';
const count=n=>FS.shift(n).filter(c=>S.done[c.id]).length;
const place=c=>FS.shift(c.shift||1).indexOf(c),next=()=>C.find(c=>!S.done[c.id]&&FS.open(c));
const scenery=()=>{const a=count(1),b=count(2);return a<4?{storm:false,p:a/4}:b===0?{storm:false,p:1}:b===4?{storm:false,p:.16}:{storm:true,p:b/4}};
const BANDS={1:['#0a0908','#26090e','#5a0d14','#a3171a'],2:['#07130f','#0b2a20','#10412f','#d9151b']},SKIES={1:['#4a1219','#7a1820','#b52a24','#ff8a4c'],2:['#14513b','#1a6b4d','#22875f','#ff5a4d']};
const wipe=()=>{if(still())return;const w=$('wipe');w.className='';void w.offsetWidth;w.className='go';setTimeout(()=>w.className='',900)};
const langBar=()=>'<div class="sw" role="group" aria-label="Language of the explanations"><button type="button" data-lang="0" aria-pressed="'+!S.ar+'">English</button><button type="button" data-lang="1" aria-pressed="'+S.ar+'" lang="ar" style="direction:rtl">شرح عربي</button></div>';

/* ---------- home ---------- */
const first=scenery(),sky=Scene($('sky'),{dawn:first.p,storm:first.storm,items:FS.items(),beam:S.beam,steer:$('hero')});
const bands=n=>FS.shift(n).map((c,i)=>{const ok=FS.open(c),d=S.done[c.id];return '<button class="shift'+(ok?'':' locked')+'" type="button" data-case="'+c.id+'"'+(ok?'':' aria-disabled="true"')+' style="background:'+BANDS[n][i]+'"><span class="h">'+p2(c.hour)+':00</span><span><strong>'+esc(c.title)+'</strong><small>'+c.level+'. '+esc(c.topic)+'. Up to '+FS.worth(c)+' XP.</small></span><em>'+(!ok?'Locked':d?d.score+' of 100':S.run[c.id]?'In progress':c.boss?'Face it':'Open case')+'</em></button>'}).join('');
const avg=n=>Math.round(FS.shift(n).reduce((s,c)=>s+S.done[c.id].score,0)/4);
function chip(){const x=FS.xp(),r=FS.rank(x),a=FS.RANKS[r],b=FS.RANKS[r+1],p=b?(x-a[0])/(b[0]-a[0])*100:100;return '<a class="me" href="#locker" aria-label="Your locker. Rank '+a[1]+', '+x+' XP"><span>'+a[1]+'</span><i><b style="width:'+p+'%"></b></i><span>'+x+' XP</span></a>'}
function home(){
  const a=count(1),b=count(2),n=next(),any=Object.keys(S.run).length||S.best||Object.keys(S.badges).length,z=scenery();
  $('me').innerHTML=chip();
  $('start').textContent=!any?'Start the shift':n?'Continue at '+p2(n.hour)+':00':'Try rapid triage';
  $('reset').hidden=!any;
  $('cases').innerHTML='<div class="sh"><h2>The first shift</h2><p>Four alerts between midnight and sunrise.</p></div>'+bands(1)+'<div class="sunrise"><span class="h">08:00</span><strong>'+(a===4?'Shift over. You averaged '+avg(1)+' of 100.':'Sunrise. Solve all four cases to finish the shift.')+'</strong>'+(a===4?'<button class="btn" type="button" data-share="1">Copy my result</button>':'')+'</div>'
   +'<div class="rapid"><div><h2>Rapid triage</h2><p>75 seconds. One alert at a time. Attack or harmless? Every right answer in your best round is worth 10 XP, up to 250.</p><div class="row"><a class="btn red" href="#triage">Start the clock</a>'+(S.best?'<span>Your best: '+S.best+'</span>':'')+'</div></div><div class="fan" aria-hidden="true">'+[2,17,0].map(i=>'<div><b>'+esc(FS.cards[i].a)+'</b>'+FS.cards[i].l.map(l=>'<span>'+esc(l)+'</span>').join('')+'</div>').join('')+'</div></div>'
   +'<div class="sh storm"><h2>The storm shift</h2><p>'+(FS.rank()<2?'Harder cases, and a live attack at the end. It opens at the rank of Analyst, 300 XP. You have '+FS.xp()+'.':'Three harder cases, then a live attack that will not wait for you.')+'</p></div>'+bands(2)+'<div class="sunrise storm"><span class="h">06:00</span><strong>'+(b===4?'The storm has passed. You averaged '+avg(2)+' of 100.':'The storm ends when all four cases are closed.')+'</strong>'+(b===4?'<button class="btn" type="button" data-share="2">Copy my result</button>':'')+'</div>';
  sky.set({storm:z.storm,items:FS.items(),beam:S.beam});sky.to(z.p,true);
}
$('start').onclick=()=>{const n=next();n?go(n.id):location.hash='triage'};
$('reset').onclick=()=>{const b=$('reset');if(b.dataset.sure){Object.assign(S,{done:{},run:{},badges:{},best:0,beam:'amber',rank:0,streak:0,asked:{}});save();delete b.dataset.sure;b.textContent='Start over';home()}else{b.dataset.sure=1;b.textContent='Erase everything?'}};
const copy=async(b,t)=>{const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Copying is blocked here'}setTimeout(()=>b.textContent=o,1800)};

/* ---------- case desk ---------- */
let c,R,F,open,tab,by,range,q,shown,tick;
const fresh=()=>({step:0,wrong:[],hints:[],pins:[],stage:'logs',picks:[],call:'',used:0,el:0});
function start(id){
  clearInterval(tick);race.n=undefined;c=C.find(x=>x.id===id);if(!c||!FS.open(c))return leave();
  if(!S.run[id])S.run[id]=fresh();R=S.run[id];F=[];open=null;tab='case';by=null;range=null;q='';shown=200;save();
  if(R.stage==='end')return debrief();
  only('desk');const i=place(c),n=c.shift||1;
  $('desk').style.setProperty('--sky',SKIES[n][i]);$('desk').style.setProperty('--sky2',BANDS[n][Math.min(i+1,3)]);
  $('desk').innerHTML='<div id="bar"><b class="clock"></b><h1>'+esc(c.title)+'</h1><span id="lang"></span><button class="btn sm" type="button" id="leave">Leave</button>'+(c.live?'<div id="race"><div class="steps"><i></i>'+c.live.steps.map(x=>'<span>'+x+'</span>').join('')+'</div><button class="btn sm" type="button" id="pause"></button></div>':'')+'</div><div id="tabs" role="tablist"><button role="tab" type="button" data-tab="case">The case</button><button role="tab" type="button" data-tab="logs">The logs</button></div><div id="work"></div>';
  $('leave').onclick=leave;scrollTo(0,0);R.stage==='call'?call():desk();if(R.step===0&&!R.wrong.length)FS.snd('alert');
  if(c.live){$('pause').onclick=()=>{R.paused=!R.paused;R.ever=true;save();race()};race()}
  let last=Date.now(),n0=0;tick=setInterval(()=>{const now=Date.now(),d=Math.min(1,(now-last)/1000);last=now;if(document.hidden)return;R.used+=d;if(c.live&&!R.paused){R.el=Math.min(c.live.sec,R.el+d);race()}if(++n0%10===0)save()},500);
}
const leave=()=>{clearInterval(tick);save();location.hash='';route()};
/* the live incident: five steps, and the bar never stops unless it is paused */
const reached=()=>Math.min(5,Math.floor(R.el/c.live.sec*5));
function race(){const p=R.el/c.live.sec,n=reached(),b=$('race');if(!b)return;b.querySelector('i').style.width=p*100+'%';b.querySelectorAll('span').forEach((x,i)=>x.className=i<n?'gone':'');$('pause').textContent=R.paused?'Start the clock':'Pause the clock';b.classList.toggle('hot',p>.6&&!R.paused);if(race.n!==undefined&&n>race.n){live('The attacker has reached: '+c.live.steps[n-1]);FS.snd('alert')}race.n=n}
function desk(){
  const w=$('work');w.style.display='';w.innerHTML='<aside id="side" aria-label="The case"></aside><section id="logs" aria-label="The logs"><div id="tools"><input id="q" type="search" placeholder="Search the logs" aria-label="Search the logs" autocomplete="off"><div class="row" id="bys" role="group" aria-label="Count events by"></div></div><div id="chips"></div><svg id="hist" role="img" aria-label="Events over time. Drag to choose a period."></svg><div id="panel"><div><div id="top" hidden></div></div><div id="list"></div></div></section>';
  $('q').value=q;$('q').oninput=e=>{q=e.target.value;shown=200;logs()};
  drag();side();logs();setTab();
}
function setTab(){$('work').dataset.tab=tab;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab))}
function side(){
  $('lang').innerHTML=langBar();
  document.querySelector('#bar .clock').textContent=p2(c.hour)+':'+p2(Math.round(R.step/c.tasks.length*50));
  const op=$('side').querySelector('details')?.open??R.step===0;
  $('side').innerHTML='<p class="al">'+esc(c.alert)+'</p><p>'+esc(c.brief)+'</p><details'+(op?' open':'')+'><summary>Good to know</summary><ul>'+c.know.map(k=>say(k,'li')).join('')+'</ul></details><ol id="tasks">'+c.tasks.map((t,i)=>{
    const st=i<R.step?'ok':i===R.step?'now':'later';let h='<li class="'+st+'"><h3>'+esc(t.q)+'</h3>';
    if(st==='ok')h+='<span class="ans mono">'+esc(t.line?'Line at '+time(c,c.events.find(e=>e.id===t.line).t):t.v)+'</span>'+say(t.ok);
    if(st==='now'){h+='<p class="msg" style="color:var(--soft)">'+(t.line?'Open a line in the logs, then choose “Use this line”.':'Click an underlined value in the logs, then choose “Use as my answer”.')+'</p>';
      if(R.msg)h+='<p class="msg bad">'+esc(R.msg)+'</p>';
      h+=R.hints.includes(i)?say(t.hint,'p','hint'):'<button class="btn sm" type="button" id="hint" style="margin-top:12px">Give me a hint (5 points)</button>'}
    return h+'</li>'}).join('')+'</ol>'+(R.step>=c.tasks.length?'<button class="btn red" type="button" id="make" style="width:100%;margin-top:20px">Make the call</button>':'');
  if($('hint'))$('hint').onclick=()=>{R.hints.push(R.step);save();side()};
  if($('make'))$('make').onclick=()=>{R.stage='call';save();call()};
}
const text=e=>e._t||(e._t=(time(c,e.t)+' '+e.src+' '+e.m.replace(/\{(\w+)\}/g,(_,k)=>e.f[k])).toLowerCase());
const val=(e,k)=>k==='src'?e.src:e.f[k];
function match(e,noTime){
  if(!noTime&&range&&(e.t<range[0]||e.t>range[1]))return false;
  for(const f of F){const v=val(e,f.k);if(f.not?String(v)===f.v:String(v)!==f.v)return false}
  return !q||q.toLowerCase().split(/\s+/).every(w=>text(e).includes(w));
}
const fname=k=>(c.fields.find(f=>f[0]===k)||[0,k.replace('_',' ')])[1];
function logs(){
  const L=c.events.filter(e=>match(e));
  $('chips').innerHTML='<span>'+L.length+' of '+c.events.length+' events</span>'+(range?'<button class="chip" type="button" data-un="t">'+time(c,Math.round(range[0])).slice(0,8)+' to '+time(c,Math.round(range[1]))+'</button>':'')+F.map((f,i)=>'<button class="chip'+(f.not?' not':'')+'" type="button" data-un="'+i+'" aria-label="Remove filter">'+esc((f.not?'Not ':'')+f.v)+'</button>').join('')+(F.length+(range?1:0)>1?'<button class="btn sm" type="button" data-un="all" style="min-height:32px">Clear all</button>':'');
  $('bys').innerHTML='<span>Count by</span>'+c.fields.map(f=>'<button class="btn sm" type="button" data-by="'+f[0]+'" aria-pressed="'+(by===f[0])+'"'+(by===f[0]?' style="background:var(--ink);color:#0a0908"':'')+'>'+f[1]+'</button>').join('');
  const T=$('top');T.hidden=!by;
  if(by){const m={};L.forEach(e=>{const v=val(e,by);if(v!==undefined)m[v]=(m[v]||0)+1});const a=Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,12),mx=a[0]?a[0][1]:1;
    T.innerHTML=a.map(r=>'<button type="button" data-f="'+by+'" data-v="'+esc(r[0])+'"><span>'+esc(r[0])+'</span><i style="width:'+Math.max(1.5,r[1]/mx*100)+'%"></i><b>'+r[1]+'</b></button>').join('')||'<p>No '+fname(by).toLowerCase()+' in these events.</p>'}
  $('list').innerHTML=L.slice(0,shown).map(row).join('')+(L.length>shown?'<button class="btn sm" type="button" id="more" style="margin:14px">Show more</button>':'')+(L.length?'':'<p class="none">Nothing matches. Remove a filter or change the search.</p>');
  if($('more'))$('more').onclick=()=>{shown+=200;logs()};
  hist();
}
const tok=(k,v)=>'<button class="v" type="button" data-f="'+k+'" data-v="'+esc(v)+'">'+esc(v)+'</button>';
function row(e){
  const o=open===e.n,t=c.tasks[R.step];
  return '<div class="lg'+(o?' open':'')+'" data-n="'+e.n+'"><time>'+time(c,e.t)+'</time><span class="s">'+esc(e.src)+'</span><span class="m">'+esc(e.m).replace(/\{(\w+)\}/g,(_,k)=>k==='port'?esc(e.f[k]):tok(k,e.f[k]))+'</span>'
   +(o?'<dl class="det">'+Object.entries(e.f).map(([k,v])=>'<dt>'+k+'</dt><dd>'+tok(k,v)+'</dd>').join('')+(t&&t.line?'<button class="btn sm red" type="button" data-line="'+e.n+'">Use this line</button>':'')+'<button class="btn sm" type="button" data-near="'+e.t+'">Show five minutes around this</button></dl>':'')+'</div>';
}
/* histogram with a draggable period */
const END=3600,N=60;
function hist(sel){
  const s=$('hist'),W=s.clientWidth,H=s.clientHeight;if(!W)return;const a=Array(N).fill(0),b=Array(N).fill(0);
  c.events.forEach(e=>{const i=Math.min(N-1,Math.floor(e.t/END*N));b[i]++;if(match(e,true))a[i]++});
  const mx=Math.max(...b),w=W/N,y=v=>v?Math.max(3,Math.sqrt(v/mx)*(H-20)):0,r=sel||range;
  s.innerHTML=b.map((v,i)=>'<rect x="'+(i*w+1)+'" width="'+(w-2)+'" y="'+(H-17-y(v))+'" height="'+y(v)+'" fill="#2d2724"/><rect x="'+(i*w+1)+'" width="'+(w-2)+'" y="'+(H-17-y(a[i]))+'" height="'+y(a[i])+'" fill="#ff5a4d"/>').join('')
   +(r?'<rect x="'+r[0]/END*W+'" width="'+Math.max(2,(r[1]-r[0])/END*W)+'" y="0" height="'+(H-17)+'" fill="#fff" fill-opacity=".16" stroke="#fff"/>':'')
   +[0,15,30,45].map(m=>'<text x="'+(m/60*W+2)+'" y="'+(H-3)+'" fill="#b9aea6" font-size="13" font-family="Rubik">'+p2(c.hour)+':'+p2(m)+'</text>').join('');
}
function drag(){
  const s=$('hist');let a=null;const at=e=>{const r=s.getBoundingClientRect();return Math.min(END,Math.max(0,(e.clientX-r.left)/r.width*END))};
  s.onpointerdown=e=>{a=at(e);s.setPointerCapture(e.pointerId)};s.onpointermove=e=>{if(a!==null)hist([Math.min(a,at(e)),Math.max(a,at(e))])};
  s.onpointerup=e=>{if(a===null)return;const b=at(e);range=Math.abs(b-a)<25?[Math.max(0,Math.floor(a/60)*60),Math.floor(a/60)*60+60]:[Math.min(a,b),Math.max(a,b)];a=null;logs()};s.onpointercancel=()=>{a=null;hist()};
}
addEventListener('resize',()=>{if(c&&$('hist'))hist()});

/* menu on a value */
let from;
function menu(b,k,v){
  const t=c.tasks[R.step],P=$('pop');from=b;
  P.innerHTML='<b>'+esc(v)+'</b><button role="menuitem" type="button" data-do="is">Show only this</button><button role="menuitem" type="button" data-do="not">Hide this</button>'+(t&&!t.line?'<button role="menuitem" type="button" class="use" data-do="use">Use as my answer</button>':'');
  P.hidden=false;const r=b.getBoundingClientRect(),w=P.offsetWidth,h=P.offsetHeight;
  P.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';P.style.top=(r.bottom+h+10>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+'px';
  P.onclick=e=>{const d=e.target.dataset.do;if(!d)return;shut();if(d==='use')return answer(k,v);F=F.filter(f=>!(f.k===k&&(f.v===v||(d==='is'&&!f.not))));F.push({k,v,not:d==='not'});shown=200;logs()};
  P.querySelector('button').focus({preventScroll:true});
}
const shut=()=>{$('pop').hidden=true};
function miss(m){R.msg=m;R.wrong.push(R.step);S.streak=0;FS.snd('no');if(c.live){R.el=Math.min(c.live.sec,R.el+15);race()}save();side();if(innerWidth<=860){tab='case';setTab()}live(m)}
function win(){const clean=!R.wrong.includes(R.step)&&!R.hints.includes(R.step);S.streak=clean?S.streak+1:0;if(c.live){R.el=Math.max(0,R.el-40);race()}FS.snd('ok');R.step++;delete R.msg;save();side();logs();tab='case';setTab();const l=$('tasks').children[R.step-1];l.scrollIntoView({block:'nearest'});FS.float(l,c.live?'+40 seconds':clean?(S.streak>2?S.streak+' in a row':'First try'):'Found it');live('Correct. '+(R.step<c.tasks.length?'Next question: '+c.tasks[R.step].q:'You can make the call now.'))}
function answer(k,v){
  const t=c.tasks[R.step];if(!t||t.line)return;if(k===t.f&&v===t.v)return win();
  const label=x=>fname(x).toLowerCase();
  miss(k!==t.f?'“'+v+'” is a different kind of value. This question is about '+({src_ip:'an address',user:'a user',asset:'a machine name',ticket:'a ticket number',service:'a service',domain:'a domain',process:'a program'}[t.f]||label(t.f))+'.':t.no[v]||t.noAny||'Not that one. Check the evidence again.');
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!e.target.closest('#pop'))shut();
  if(b){const d=b.dataset;
    if(d.lang!==undefined){S.ar=d.lang==='1';save();if(S.ar)FS.award('two');if(!$('triage').hidden)FS.triageLang();else if(!$('end').hidden)debrief(true);else side();return}
    if(d.case){const x=C.find(y=>y.id===d.case);if(!FS.open(x)){b.querySelector('em').textContent=x.boss&&FS.rank()>1?'Close the other three first':'Opens at 300 XP';FS.snd('no');return}return go(d.case)}
    if(d.share)return copy(b,'I finished '+(d.share==='1'?'the first shift':'the storm shift')+' on Pharos Watch, a SOC training game.\n'+FS.shift(+d.share).map(x=>x.title+': '+S.done[x.id].score+' of 100').join('\n')+'\nRank: '+FS.RANKS[FS.rank()][1]+', '+FS.xp()+' XP'+(/github\.io$/.test(location.hostname)?'\n'+location.origin+location.pathname:''));
    if(d.tab){tab=d.tab;setTab();if(tab==='logs')hist();return}
    if(d.by){by=by===d.by?null:d.by;return logs()}
    if(d.un){d.un==='all'?(F=[],range=null):d.un==='t'?range=null:F.splice(+d.un,1);return logs()}
    if(d.f)return menu(b,d.f,d.v);
    if(d.line)return c.events[d.line].id===c.tasks[R.step].line?win():miss(c.tasks[R.step].noLine);
    if(d.near){range=[Math.max(0,d.near-150),Math.min(END,+d.near+150)];return logs()}
    return;
  }
  const g=e.target.closest('.lg');if(g&&!e.target.closest('.det')&&!String(getSelection())){const n=+g.dataset.n;open=open===n?null:n;const y=$('list').scrollTop;logs();$('list').scrollTop=y}
});
document.addEventListener('keydown',e=>{const P=$('pop');if(P.hidden)return;if(e.key==='Escape'){shut();from&&from.isConnected&&from.focus()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const a=[...P.querySelectorAll('button')],i=a.indexOf(document.activeElement);a[(i+(e.key==='ArrowDown'?1:a.length-1))%a.length].focus()}});
document.addEventListener('scroll',e=>{if(e.target.id==='list'||e.target.id==='top')shut()},true);

/* ---------- the call ---------- */
/* a fixed mix for each case, with a wrong action near the top so the order gives nothing away */
function order(){const y=[],n=[];c.actions.forEach((a,i)=>(a.ok?y:n).push(i));const o=[];if(c.hour%4===0)o.push(y.pop());while(y.length||n.length){if(n.length)o.push(n.shift());if(y.length)o.push(y.shift())}return o}
function call(){
  $('lang').innerHTML='';$('tabs').style.display='none';const w=$('work');w.style.display='block';w.style.overflow='auto';document.querySelector('#bar .clock').textContent=p2(c.hour)+':55';
  w.innerHTML='<form id="call"><div class="in"><h2>Make the call</h2><p style="margin-top:12px;font-size:18px">You have the evidence. What is this, and what do you do about it?</p><h3>What did you find?</h3><div class="pick two"><label><input type="radio" name="v" value="attack">A real attack</label><label><input type="radio" name="v" value="harmless">Harmless activity</label></div><h3>What do you do now? Choose everything that fits.</h3><div class="pick">'+order().map(i=>'<label><input type="checkbox" name="a" value="'+i+'">'+esc(c.actions[i].t)+'</label>').join('')+'</div><p class="msg bad" id="cm" role="alert"></p><div class="row" style="margin-top:22px"><button class="btn red" type="submit">Close the case</button><button class="btn" type="button" id="back">Back to the logs</button></div></div></form>';
  const f=$('call');[...f.v].forEach(r=>r.checked=r.value===R.call);[].concat(...[f.a.length?[...f.a]:[f.a]]).forEach(r=>r.checked=R.picks.includes(+r.value));
  f.onchange=()=>{R.call=f.v.value;R.picks=[...f.querySelectorAll('[name=a]:checked')].map(x=>+x.value);save()};
  $('back').onclick=()=>{R.stage='logs';save();$('tabs').style.display='';w.style.overflow='';desk()};
  f.onsubmit=e=>{e.preventDefault();if(!R.call||!R.picks.length){$('cm').textContent=R.call?'Choose at least one action.':'First say what you found: an attack, or harmless activity.';return}finish()};
}
function finish(){
  const n=c.tasks.length,good=c.actions.filter(a=>a.ok).length,g=R.picks.filter(i=>c.actions[i].ok).length,b=R.picks.length-g;
  let pts=0;for(let i=0;i<n;i++)pts+=Math.max(0,60/n-5*R.wrong.filter(x=>x===i).length-(R.hints.includes(i)?5:0));
  pts+=R.call===c.verdict?20:0;pts+=Math.max(0,20*g/good-7*b);
  if(c.live)pts-=reached()*3;pts=Math.max(0,Math.round(pts));
  clearInterval(tick);const old=S.done[c.id]?S.done[c.id].score:0,x0=FS.xp(),sh=c.shift||1,right=R.call===c.verdict,h=new Date().getHours(),k=c,run=R;
  R.from=count(sh);R.stage='end';R.pts=pts;S.done[c.id]={score:Math.max(old,pts)};R.gain=FS.xp()-x0;save();debrief();
  setTimeout(()=>{FS.award('first');if(pts===100)FS.award('clean');if(!run.wrong.length&&!run.hints.length)FS.award('aim');if(!run.hints.length&&(k.level==='Hard'||k.boss))FS.award('swim');if(right&&k.verdict==='harmless')FS.award('calm');if(run.used<300&&pts>=85)FS.award('fast');if(h<5)FS.award('owl');
    if(count(sh)===4){FS.award('sun'+sh);if(avg(sh)>=95)FS.award('perfect')}
    if(k.live&&right&&!run.ever){if(run.el<k.live.sec)FS.award('held');if(run.el<k.live.sec/2)FS.award('spare')}
    FS.check();if($('gx'))$('gx').innerHTML=chip();if(!$('home').hidden)home()},still()?300:2600);
}

/* ---------- debrief ---------- */
let scene;
const report=()=>{const v=c.verdict==='attack';return 'INCIDENT REPORT\nCase: '+c.title+'\nAlert: '+c.alert+'\nFinding: '+(v?'Confirmed attack':'False positive')+'\n\nTimeline\n'+c.replay.map(r=>time(c,r[0])+'  '+r[1]).join('\n')+'\n\nEvidence\n'+c.tasks.map(t=>'- '+t.q+' '+(t.line?(e=>time(c,e.t)+' '+e.m.replace(/\{(\w+)\}/g,(_,k)=>e.f[k]))(c.events.find(e=>e.id===t.line)):t.v)).join('\n')+'\n\n'+(v?'Response':'Resolution')+'\n'+c.actions.filter(a=>a.ok).map(a=>'- '+a.t).join('\n')+'\n\nMITRE ATT&CK\n'+c.mitre.map(m=>'- '+m[0]+' '+m[1]).join('\n')};
function debrief(keep){
  const y=scrollY,E=$('end'),pts=R.pts??S.done[c.id].score,sh=c.shift||1,nx=next(),right=R.call===c.verdict,missed=c.actions.filter((a,j)=>a.ok&&!R.picks.includes(j));
  clearInterval(tick);only('end');
  const body='<section><h2>What happened</h2><ol id="replay">'+c.replay.map((r,j)=>'<li style="animation-delay:'+(keep?0:.7+j*.45)+'s"><time>'+time(c,r[0])+'</time><p>'+esc(r[1])+'</p></li>').join('')+'</ol><ul class="att" aria-label="MITRE ATT&amp;CK techniques">'+c.mitre.map(m=>'<li><b class="mono">'+m[0]+'</b> '+esc(m[1])+'</li>').join('')+'</ul></section>'
  +'<section><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0">Why it matters</h2>'+langBar()+'</div>'+say(c.why)+'<h2 style="margin-top:38px">Your decisions</h2><ul class="res"><li><b class="'+(right?'g':'b')+'">You called it '+(R.call==='attack'?'a real attack':'harmless')+'</b>'+(right?(c.live?'That is right. '+(reached()?'The attacker got as far as “'+c.live.steps[reached()-1]+'”, step '+reached()+' of 5.':'You were faster than the first step.'):'That is right.'):'It was '+(c.verdict==='attack'?'a real attack.':'harmless, and the evidence was there.'))+'</li>'+R.picks.map(j=>c.actions[j]).map(a=>'<li><b class="'+(a.ok?'g':'b')+'">'+esc(a.t)+'</b>'+esc(a.r)+'</li>').join('')+missed.map(a=>'<li><b>You skipped: '+esc(a.t)+'</b>'+esc(a.r.replace(/^Good\. /,''))+'</li>').join('')+'</ul></section>'
  +'<section id="ask"><h2>If they ask you in an interview</h2><p>'+esc(c.ask[0])+'</p><button class="btn sm" type="button" id="show">Show a good answer</button><p id="good" hidden>'+esc(c.ask[1])+'</p></section>'
  +'<section><h2>The report</h2><pre id="rep">'+esc(report())+'</pre><button class="btn sm" type="button" id="cr">Copy the report</button></section>'
  +'<div class="nxt">'+(nx?'<button class="btn red" type="button" data-case="'+nx.id+'">Next: '+p2(nx.hour)+':00, '+esc(nx.title)+'</button>':'<button class="btn red" type="button" id="home2">See your whole shift</button>')+'<button class="btn" type="button" id="again">Try this case again</button>'+(nx?'<button class="btn" type="button" id="home2">All cases</button>':'')+'</div>';
  if(keep)E.querySelector('.body').innerHTML=body;
  else{
    E.innerHTML='<div class="top"><canvas id="sky2" aria-hidden="true"></canvas><div class="big"><h1 tabindex="-1">'+(right?(pts>=85?'Case closed. Clean work.':'Case closed.'):'Case closed, but the call was wrong.')+'</h1><b id="pts" aria-label="'+pts+' of 100 points">0</b></div></div><div class="gain"><b>+'+(R.gain||0)+' XP</b>'+(R.gain?'':'<span>Beat your best score to earn more.</span>')+'<div id="gx"></div></div><div class="body">'+body+'</div>';
    const a=(R.from??0)/4,b=count(sh)/4;scene=Scene($('sky2'),{dawn:Math.min(a,b),horizon:.62,storm:sh===2,items:FS.items(),beam:S.beam});setTimeout(()=>scene.to(b),500);R.from=count(sh);save();$('gx').innerHTML=chip();
    const s=performance.now();(function tick(n){const k=still()?1:Math.min(1,Math.max(0,(n-s-300)/1100)),el=$('pts');if(!el)return;el.textContent=Math.round(pts*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick)})(s);
    scrollTo(0,0);E.querySelector('h1').focus({preventScroll:true});
  }
  $('show').onclick=()=>{$('good').hidden=false;$('show').hidden=true;S.asked[c.id]=1;save();if(Object.keys(S.asked).length>3)FS.award('talk')};$('cr').onclick=e=>{copy(e.target,report());FS.award('paper')};
  $('home2')&&($('home2').onclick=leave);$('again').onclick=()=>{S.run[c.id]=fresh();save();wipe();start(c.id)};
  if(keep)scrollTo(0,y);
}

/* ---------- locker ---------- */
const BEAMS={amber:'Amber',red:'Red',green:'Green',ice:'Ice'},DOT={amber:'#ffd696',red:'#ff6050',green:'#60e89c',ice:'#bce0ff'};
function locker(){
  const x=FS.xp(),r=FS.rank(x),nx=FS.RANKS[r+1],got=Object.keys(S.badges).length,ids=Object.keys(FS.BADGES);
  only('locker');
  $('locker').innerHTML='<header class="pg"><a class="logo" href="#">Pharos Watch</a><a class="btn sm" href="#">Back to the harbour</a></header><section class="rk"><p>Your rank</p><h1 tabindex="-1">'+FS.RANKS[r][1]+'</h1><div class="xb"><b style="width:'+(nx?(x-FS.RANKS[r][0])/(nx[0]-FS.RANKS[r][0])*100:100)+'%"></b></div><p>'+x+' XP. '+(nx?nx[0]-x+' more to become '+nx[1]+'.':'You have reached the top.')+'</p></section>'
  +'<section class="wrap2"><h2>'+got+' of '+ids.length+' badges</h2><ul class="bd">'+ids.map(i=>'<li class="'+(S.badges[i]?'on':'')+'">'+FS.emblem(i,!!S.badges[i])+'<b>'+FS.BADGES[i][0]+'</b><span>'+FS.BADGES[i][1]+'</span></li>').join('')+'</ul></section>'
  +'<section class="wrap2"><h2>Your harbour grows with you</h2><ol class="rw">'+FS.RANKS.map((k,i)=>'<li class="'+(i<=r?'on':'')+'"><b>'+k[1]+'</b><span>'+k[2]+'</span><em>'+(i<=r?'Yours':k[0]+' XP')+'</em></li>').join('')+'</ol>'
  +'<div class="opt"><div><h3>Beam colour</h3><div class="pickb" role="group" aria-label="Beam colour">'+Object.keys(BEAMS).map(b=>'<button class="btn sm" type="button" data-beam="'+b+'" aria-pressed="'+(S.beam===b)+'"'+(r<2&&b!=='amber'?' disabled':'')+'><i style="background:'+DOT[b]+'"></i>'+BEAMS[b]+'</button>').join('')+'</div>'+(r<2?'<p>Opens at the rank of Analyst.</p>':'')+'</div><div><h3>Sound</h3><button class="btn sm" type="button" id="snd">'+(S.sound?'Turn the sound off':'Turn the sound on')+'</button></div></div></section>';
  $('locker').querySelectorAll('[data-beam]').forEach(b=>b.onclick=()=>{S.beam=b.dataset.beam;save();FS.snd('ok');const y=scrollY,k=S.beam;locker();scrollTo(0,y);$('locker').querySelector('[data-beam='+k+']').focus({preventScroll:true})});
  $('snd').onclick=()=>{S.sound=!S.sound;save();$('snd').textContent=S.sound?'Turn the sound off':'Turn the sound on';FS.snd('ok')};
}

/* ---------- routes ---------- */
const PAGES=['home','desk','end','locker','triage'];
function only(id){PAGES.forEach(p=>$(p).hidden=p!==id)}
Object.assign(FS,{only,wipe,esc,say,langBar,copy});
function go(id){const h='#case-'+id;if(location.hash===h)route();else location.hash=h}
function route(){
  shut();if(FS.stopTriage)FS.stopTriage();const m=location.hash.match(/^#case-(\w+)$/);
  if(m&&C.some(x=>x.id===m[1]&&FS.open(x))){wipe();start(m[1]);return}
  clearInterval(tick);
  if(location.hash==='#locker'){wipe();locker();scrollTo(0,0);return}
  if(location.hash==='#triage'){wipe();FS.triage();scrollTo(0,0);return}
  if($('home').hidden){wipe();only('home');home();sky.size();if(!/^#(cases|about)$/.test(location.hash))scrollTo(0,0)}
}
addEventListener('hashchange',route);home();route();
}
