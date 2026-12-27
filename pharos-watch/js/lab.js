/* The rule workshop: pick conditions, run them on the logs, and see what they catch and whom they wake for nothing. */
{
const S=FS.S;
FS.lab=(el,c)=>{
  const esc=FS.esc,R=c.rule,E=c.events.concat(R.test||[]),evil=R.evil||R.core,M=R.opts.map(o=>E.map(e=>!!o.k(e,E))),core=E.map(R.core),n=core.filter(Boolean).length;let on=(S.rules[c.id]||[]).slice();
  const show=e=>esc(e.m.replace(/\{(\w+)\}/g,(_,k)=>e.f[k]));
  function draw(){
    let hit=0;const bad=[];if(on.length)E.forEach((e,i)=>{if(!on.every(j=>M[j][i]))return;if(core[i])hit++;else if(!evil(e)&&!e.x)bad.push(e)});
    const good=hit===n&&!bad.length;
    el.innerHTML='<h2>'+(R.title||'Catch it next time')+'</h2><p>'+(R.brief||'Write the rule that would have caught this by itself.')+' Every condition you choose must be true. Aim to catch everything and wake nobody for nothing.</p><div class="pick2" role="group" aria-label="Conditions">'+R.opts.map((o,i)=>'<button type="button" data-o="'+i+'" aria-pressed="'+on.includes(i)+'">'+esc(o.t)+'</button>').join('')+'</div>'
     +'<div class="lab"><div><div class="mt"><span>Caught</span><b>'+hit+' of '+n+'</b><i><u style="width:'+hit/n*100+'%;background:var(--ok)"></u></i></div><div class="mt"><span>False alarms</span><b>'+bad.length+'</b><i><u style="width:'+Math.min(100,bad.length/Math.max(20,n)*100)+'%;background:var(--hot)"></u></i></div><p class="msg" role="status">'+(!on.length?'Choose a condition to test it on the logs.':good?'That is a rule worth keeping.':bad.length?'It also wakes you for this: <span class="mono">'+show(bad[Math.floor(bad.length/2)])+'</span>':hit?'Quiet, but it misses '+(n-hit)+' of them.':'It catches nothing. These conditions are never true together, or not for this attack.')+'</p></div>'
     +'<pre>title: '+esc(c.title)+'\nstatus: test\ndetection:\n  selection:\n'+(on.length?on.map(i=>'    - '+esc(R.opts[i].y)).join('\n'):'    - ...')+'\n  condition: all of selection\nlevel: '+(c.level==='Easy'?'medium':'high')+'</pre></div><p class="fine">The rule is written in the style of Sigma, an open format that SOC teams share. Real rules spell counts and lists differently.</p>';
    el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const i=+b.dataset.o;on=on.includes(i)?on.filter(x=>x!==i):on.concat(i);draw();el.querySelector('[data-o="'+i+'"]').focus()});
    if(good&&!S.rules[c.id]){S.rules[c.id]=on;FS.save();FS.snd('ok');FS.float(el.querySelector('.mt'),'+30 XP');const k=Object.keys(S.rules).length;FS.award('rule');if(k>=6)FS.award('smith');FS.check()}
  }
  draw();
};
}
