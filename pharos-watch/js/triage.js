/* Rapid triage: 75 seconds, one alert at a time. */
{
const $=i=>document.getElementById(i),S=FS.S,TIME=75;let deck,i,left,right,run,best,missed,clock,on,lock,timed,again;
FS.stopTriage=()=>{clearInterval(clock);on=false};
FS.triage=()=>{
  FS.only('triage');FS.stopTriage();
  $('triage').innerHTML='<header class="pg"><a class="logo" href="#">Pharos Watch</a><a class="btn sm" href="#">Leave</a></header><div class="mid"><h1 tabindex="-1">Attack, or harmless?</h1><p>Alerts arrive one at a time. Decide fast. A wrong answer costs three seconds, and you see why. Cards you miss come back sooner.</p><div class="row"><button class="btn red" type="button" id="t1">Start 75 seconds</button><button class="btn" type="button" id="t2">Practise without the clock</button></div><p class="k">On a keyboard, press ← for attack and → for harmless.</p></div>';
  $('t1').onclick=()=>begin(true);$('t2').onclick=()=>begin(false);
};
function begin(t){
  timed=t;deck=FS.cards.map((c,j)=>[Math.random()-(S.miss[j]?.45:0),c]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);i=0;left=TIME;right=run=best=0;missed=[];on=true;lock=false;FS.snd('alert');
  $('triage').innerHTML='<div class="tb"><div class="tt"><b></b></div><div class="nums"><span id="tr">0 right</span><strong id="ts"></strong><span id="tl"></span><a class="btn sm" href="#">Leave</a></div></div><div class="stage"><div id="card" aria-live="polite"></div><p id="why" role="status"></p></div><div class="duo"><button type="button" id="ya" class="atk">Attack</button><button type="button" id="no" class="fine2">Harmless</button></div>';
  $('ya').onclick=()=>pick(1);$('no').onclick=()=>pick(0);show();
  let last=performance.now();clock=setInterval(()=>{const n=performance.now(),d=(n-last)/1000;last=n;if(!on||!timed||lock||document.hidden)return;left-=d;if(left<=0)return end();bar()},100);bar();
}
function bar(){$('tl').textContent=timed?Math.ceil(left)+' s':deck.length-i+' left';document.querySelector('.tt b').style.transform='scaleX('+(timed?left/TIME:1-i/deck.length)+')';document.querySelector('.tt').classList.toggle('hot',timed&&left<15);$('tr').textContent=right+' right';$('ts').textContent=run>2?run+' in a row':''}
function show(){if(i>=deck.length){if(!timed)return end();deck=deck.concat(FS.cards.map(c=>[Math.random(),c]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]))}const c=deck[i],d=$('card');d.className='';void d.offsetWidth;d.className='in';d.innerHTML='<b>'+FS.esc(c.a)+'</b>'+c.l.map(l=>'<p>'+FS.esc(l)+'</p>').join('')}
function pick(v){
  if(!on||lock)return;const c=deck[i],ok=v===c.v,d=$('card'),w=$('why');lock=true;
  const id=FS.cards.indexOf(c);if(ok){if(S.miss[id]&&--S.miss[id]<1)delete S.miss[id];right++;run++;best=Math.max(best,run);FS.snd('ok');w.className='g';w.textContent=run>2?run+' in a row':'Right';if(best>=10)FS.award('roll')}
  else{S.miss[id]=2;run=0;missed.push(c);left-=3;FS.snd('no');w.className='b';w.innerHTML=(c.v?'That was an attack. ':'That was harmless. ')+'<span'+(S.ar?' lang="ar" style="display:block"':'')+'>'+FS.esc(c.w[S.ar?1:0])+'</span>'}
  d.className=(v?'l':'r')+(ok?'':' x');bar();i++;setTimeout(()=>{if(!on)return;lock=false;if(timed&&left<=0)return end();if(ok)w.textContent='';show()},ok?260:2300);
}
function end(){
  FS.stopTriage();const x0=FS.xp(),rec=timed&&right>S.best;if(rec)S.best=right;FS.save();const g=FS.xp()-x0;
  $('triage').innerHTML='<header class="pg"><a class="logo" href="#">Pharos Watch</a><a class="btn sm" href="#">Back to the harbour</a></header><div class="mid res2"><p>'+(timed?(rec?'A new best':'Time is up'):'Practice finished')+'</p><h1 tabindex="-1">'+right+' right</h1><p>Longest run: '+best+'. Missed: '+missed.length+'.'+(g?' You earned '+g+' XP.':timed?' Your best is '+S.best+'.':'')+'</p><div class="row"><button class="btn red" type="button" id="t1">Play again</button><a class="btn" href="#">Done</a></div></div><div class="mid" id="ml"></div>';
  $('t1').onclick=()=>begin(timed);list();$('triage').querySelector('h1').focus({preventScroll:true});scrollTo(0,0);
  if(timed&&right>=20)FS.award('storm');FS.check();
}
function list(){if($('ml')&&missed.length)$('ml').innerHTML='<div class="row" style="justify-content:space-between"><h2>Worth a second look</h2>'+FS.langBar()+'</div><ul class="miss">'+missed.map(c=>'<li><b>'+FS.esc(c.a)+': '+(c.v?'attack':'harmless')+'</b><span class="mono">'+c.l.map(FS.esc).join('<br>')+'</span>'+FS.say(c.w)+'</li>').join('')+'</ul>'}
FS.triageLang=list;
document.addEventListener('keydown',e=>{if(!on||$('triage').hidden)return;if(e.key==='ArrowLeft'){e.preventDefault();pick(1)}if(e.key==='ArrowRight'){e.preventDefault();pick(0)}});
}
