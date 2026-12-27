/* The harbour at night: a lighthouse sweeps a sky full of log lines. dawn goes from 0 (midnight) to 1 (sunrise). */
function Scene(cv,opt={}){
  const x=cv.getContext('2d'),mono='500 14px Mono, monospace';
  let W=0,H=0,D=1,dawn=opt.dawn||0,goal=dawn,storm=!!opt.storm,moon=!!opt.moon,it=opt.items||{},bc='255,214,150',flash=0,nextF=4,rain=[],bolt=[],ang=Math.PI*1.06,aim=null,t=0,last=0,on=false,lit,town,stars=[],raf=0;
  const BC={amber:'255,214,150',red:'255,96,80',green:'96,232,156',ice:'188,224,255'};bc=BC[opt.beam]||bc;
  const LINES=['00:12:19 sshd  Failed password for root from 203.0.113.77 port 40112 ssh2','00:12:24 firewall  deny tcp 198.51.100.41 > 10.20.0.10 port 3389','00:12:26 dc01  4769 service ticket for FS01$, encryption 0x12','00:12:31 dns  fin-07 looked up mail.corniche.example','00:12:33 proxy  sal-11 GET docs.example/view 1204 bytes','00:12:38 sshd  Accepted publickey for layla from 10.20.0.5','00:12:41 sysmon  process started: chrome.exe, parent explorer.exe','00:12:47 cron  (root) CMD rotate-logs'];
  const BAD='00:19:31 sshd  Accepted password for backup from 203.0.113.77 port 51544 ssh2     ';
  const mix=(a,b,p)=>a.map((v,i)=>Math.round(v+(b[i]-v)*p)),rgb=a=>'rgb('+a+')';
  const hz=()=>H*(opt.horizon||.56),lx=()=>W*(W<700?.8:.78),ly=()=>hz()-Math.min(H*.36,250);
  function size(){
    const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;D=Math.min(devicePixelRatio||1,1.5);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;
    lit=document.createElement('canvas');lit.width=W*D;lit.height=Math.ceil(hz()*D);const l=lit.getContext('2d');l.scale(D,D);l.font=mono;
    const rows=Math.floor((hz()-20)/23),bad=Math.floor(rows*.52);
    for(let i=0;i<rows;i++){l.fillStyle=i===bad?'#ff4a3d':'#fff3df';let s='';while(l.measureText(s).width<W+400)s+=(i===bad?BAD:LINES[(i*5+s.length)%8]+'     ');l.fillText(s,-((i*137)%300),34+i*23)}
    stars=Array.from({length:Math.round(W/11)},(_,i)=>[(i*7919%997)/997*W,(i*6101%991)/991*hz()*.85,.4+(i%5)/5]);
    town=[];let p=-10,i=0;while(p<W+20){const w=18+(i*37)%34,h=10+((i*53)%46)*(W<700?.7:1)*(1-.45*Math.min(1,Math.abs(p-W*.3)/(W*.6)));if(Math.abs(p+w/2-lx())>70)town.push([p,w,h,i%7===3]);p+=w+((i*13)%9);i++}
    rain=Array.from({length:Math.round(W/8)},(_,i)=>[(i*7919%1009)/1009*W*1.2,(i*6101%997)/997*H,.6+(i%6)/7]);
    draw(0);
  }
  function tower(){
    const X=lx(),B=hz(),T=ly(),h=B-T,k=Math.min(1,h/250);
    x.fillStyle=rgb(mix([5,4,5],[40,8,14],dawn));
    x.beginPath();x.moveTo(X-95*k,B+4);x.quadraticCurveTo(X-60*k,B-20*k,X-34*k,B-18*k);x.lineTo(X+40*k,B-18*k);x.quadraticCurveTo(X+80*k,B-12*k,X+110*k,B+4);x.fill();
    const tier=(w1,w2,y1,y2)=>{x.beginPath();x.moveTo(X-w1*k,y1);x.lineTo(X-w2*k,y2);x.lineTo(X+w2*k,y2);x.lineTo(X+w1*k,y1);x.fill()};
    tier(30,24,B-14*k,T+h*.5);x.fillRect(X-28*k,T+h*.5-5*k,56*k,6*k);tier(17,14,T+h*.5,T+h*.2);x.fillRect(X-18*k,T+h*.2-4*k,36*k,5*k);tier(9,8,T+h*.2,T+9*k);
    x.fillRect(X-12*k,T+8*k,24*k,4*k);x.beginPath();x.moveTo(X-10*k,T-7*k);x.lineTo(X,T-20*k);x.lineTo(X+10*k,T-7*k);x.fill();
    x.fillStyle='#ffd9a0';[.62,.72,.82].forEach(f=>x.fillRect(X-2*k,T+h*f,4*k,7*k));
    const g=x.createRadialGradient(X,T,0,X,T,60*k);g.addColorStop(0,'rgba(255,240,205,1)');g.addColorStop(.18,'rgba('+bc+',.75)');g.addColorStop(1,'rgba('+bc+',0)');x.fillStyle=g;x.fillRect(X-60*k,T-60*k,120*k,120*k);
  }
  function cone(w){const X=lx(),Y=ly(),R=W*1.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(ang-w)*R,Y+Math.sin(ang-w)*R);x.lineTo(X+Math.cos(ang+w)*R,Y+Math.sin(ang+w)*R);x.closePath()}
  function draw(dt){
    if(!W)return;t+=dt;dawn+=(goal-dawn)*Math.min(1,dt*1.1);const B=hz(),X=lx(),Y=ly();
    x.setTransform(D,0,0,D,0,0);
    let g=x.createLinearGradient(0,0,0,B);g.addColorStop(0,rgb(mix(storm?[2,6,6]:[4,4,6],[74,14,26],dawn)));g.addColorStop(.6,rgb(mix(storm?[5,18,16]:[10,7,10],[190,34,30],dawn)));g.addColorStop(1,rgb(mix(storm?[14,56,44]:[34,10,14],[255,138,76],dawn)));x.fillStyle=g;x.fillRect(0,0,W,B+1);
    if(dawn>.55){const s=(dawn-.55)/.45,sy=B+46-s*62,sx=W*.56;g=x.createRadialGradient(sx,sy,0,sx,sy,H*.5);g.addColorStop(0,'rgba(255,220,160,'+.75*s+')');g.addColorStop(1,'rgba(255,160,90,0)');x.fillStyle=g;x.fillRect(0,0,W,B);x.fillStyle='rgba(255,236,196,'+s+')';x.beginPath();x.arc(sx,sy,38,0,7);x.fill()}
    x.fillStyle='#fff';for(const s of stars){x.globalAlpha=(storm?.25:1)*(1-dawn)*(1-dawn)*.55*s[2]*(.7+.3*Math.sin(t*1.3+s[0]));x.fillRect(s[0],s[1],1.4,1.4)}
    x.globalAlpha=(1-dawn)*.055;x.drawImage(lit,0,0,W,lit.height/D);x.globalAlpha=1;
    /* beam */
    const base=aim===null?Math.PI*1.03+Math.sin(t*.42)*.19:aim;let d=base-ang;ang+=d*Math.min(1,dt*(aim===null?1.6:5));
    const str=1-dawn*.85;
    for(const [w,a] of [[.15,.18],[.115,.3],[.08,.5]]){x.save();cone(w);x.clip();x.beginPath();x.rect(0,0,W,B);x.clip();x.globalAlpha=a*str*1.25>1?1:a*str*1.25;x.drawImage(lit,0,0,W,lit.height/D);x.globalAlpha=1;
      g=x.createRadialGradient(X,Y,0,X,Y,W*.95);g.addColorStop(0,'rgba('+bc+','+.36*str+')');g.addColorStop(.5,'rgba('+bc+','+.1*str+')');g.addColorStop(1,'rgba('+bc+',0)');x.fillStyle=g;x.fillRect(0,0,W,B);x.restore()}
    sky2(dt,B);
    /* town */
    if(it.wheel)wheel(B);if(it.ship)ship(B);
    const c=rgb(mix([12,8,10],[70,14,22],dawn));for(const b of town){x.fillStyle=c;x.fillRect(b[0],B-b[2],b[1],b[2]+1);if(b[3]){x.beginPath();x.arc(b[0]+b[1]/2,B-b[2],b[1]*.32,Math.PI,0);x.fill()}
      x.fillStyle='rgba(255,196,120,'+(.55*(1-dawn))+')';for(let i=0;i<b[2]/11-1;i++)if((b[0]*3+i*7|0)%3===0)x.fillRect(b[0]+5+((i*11)%Math.max(4,b[1]-10)),B-b[2]+6+i*10,2.5,3.5)}
    /* sea */
    g=x.createLinearGradient(0,B,0,H);g.addColorStop(0,rgb(mix(storm?[9,34,28]:[24,8,11],[214,62,44],dawn)));g.addColorStop(.35,rgb(mix(storm?[5,15,13]:[11,7,8],[104,18,24],dawn)));g.addColorStop(1,rgb(mix([8,7,7],[40,8,14],dawn)));x.fillStyle=g;x.fillRect(0,B,W,H-B);
    for(let i=0;i<26;i++){const y=B+5+i*i*.55;if(y>H)break;const w=(26+i*5)*(1+.4*Math.sin(t*1.1+i)),o=Math.sin(t*.7+i*1.9)*(6+i);x.fillStyle='rgba('+bc+','+(.42-.014*i)*(1-dawn*.5)+')';x.fillRect(X-w/2+o,y,w,1.6)}
    if(dawn>.55)for(let i=0;i<20;i++){const y=B+6+i*i*.6,w=(70+i*7)*(1+.3*Math.sin(t+i));x.fillStyle='rgba(255,220,160,'+(.4-.016*i)*(dawn-.5)*2+')';x.fillRect(W*.56-w/2+Math.sin(t*.8+i)*8,y,w,2)}
    if(it.light)pier(B);if(it.whale)whale(B);if(it.boat)boat(B);tower();if(it.cat)cat(B);if(it.balloon)balloon(B);if(storm)wet(dt);
  }
  /* rewards and weather */
  function sky2(dt,B){
    if(it.stars&&dawn<.8&&!storm){const c=(t%6)/.9;if(c<1){const n=Math.floor(t/6),sx=W*(.12+(n*.37)%.5),sy=B*(.08+(n*.23)%.25);x.strokeStyle='rgba(255,246,230,'+(1-c)*(1-dawn)+')';x.lineWidth=2;x.beginPath();x.moveTo(sx+c*190,sy+c*70);x.lineTo(sx+c*190-46,sy+c*70-17);x.stroke()}}
    if(it.aurora&&dawn<.6&&!storm){x.save();x.globalCompositeOperation='lighter';for(let j=0;j<3;j++)for(let i=0;i<40;i++){const X=W*(.02+i/40*.75),Y=B*(.12+.07*j)+Math.sin(i*.35+t*.35+j*2)*B*.05,h=B*(.2+.07*Math.sin(i*.6+t*.5+j)),g=x.createLinearGradient(0,Y,0,Y+h);const a=.11*(1-dawn);g.addColorStop(0,'rgba(60,220,130,0)');g.addColorStop(.5,'rgba('+['70,230,140','60,200,150','220,70,80'][j]+','+a+')');g.addColorStop(1,'rgba(60,220,130,0)');x.fillStyle=g;x.fillRect(X,Y,W*.75/40+1,h)}x.restore()}
    if(moon&&dawn<.98){const X=W*(W<700?.3:.5),R=Math.min(W,H)*.1,Y=B*(.3+dawn*.5);x.globalAlpha=1-dawn;const g=x.createRadialGradient(X,Y,R*.8,X,Y,R*3);g.addColorStop(0,'rgba(217,21,27,.5)');g.addColorStop(1,'rgba(217,21,27,0)');x.fillStyle=g;x.fillRect(X-R*3,Y-R*3,R*6,R*6);x.fillStyle='#c9302c';x.beginPath();x.arc(X,Y,R,0,7);x.fill();x.fillStyle='rgba(60,6,10,.35)';[[-.3,-.2,.22],[.25,.3,.3],[.3,-.35,.14],[-.35,.4,.13]].forEach(c=>{x.beginPath();x.arc(X+c[0]*R,Y+c[1]*R,c[2]*R,0,7);x.fill()});x.globalAlpha=1}
    if(it.fire)for(let j=0;j<2;j++){const p=((t+j*1.7)%3.4)/3.4,n=Math.floor((t+j*1.7)/3.4)*2+j,fx=W*(.14+(n*.29)%.48),fy=B*(.3+(n*.17)%.24),q=Math.max(0,(p-.25)/.75);
      if(p<.25){x.fillStyle='rgba(255,230,190,.8)';x.fillRect(fx,B-(B-fy)*p*4,2,7)}else for(let i=0;i<22;i++){const a=i/22*6.283,R=(1-Math.pow(1-q,3))*(46+n%3*14);x.fillStyle='rgba('+['255,90,77','255,214,150','80,220,140'][n%3]+','+(1-q)+')';x.fillRect(fx+Math.cos(a)*R,fy+Math.sin(a)*R+q*q*26,2.6,2.6)}}
    if(storm&&dawn<.6){nextF-=dt;if(nextF<0){flash=1;nextF=7+(t*7.3%5);let bx=W*(.1+(t*3.7%1)*.45),by=0;bolt=[[bx,by]];while(by<B*.8){by+=B*.1;bx+=Math.sin(by*9.1+t)*24;bolt.push([bx,by])}}
      if(flash>.02){x.fillStyle='rgba(190,255,225,'+flash*.13+')';x.fillRect(0,0,W,B);x.strokeStyle='rgba(225,255,242,'+flash*.75+')';x.lineWidth=2;x.beginPath();bolt.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();flash*=Math.pow(.06,dt)}}
  }
  function wet(){const a=.22*(1-Math.min(1,dawn*1.4));if(a<=0)return;x.strokeStyle='rgba(190,235,220,'+a+')';x.lineWidth=1;x.beginPath();for(const d of rain){const y=(d[1]+t*620*d[2])%H,X=(d[0]-y*.16+W*.1);x.moveTo(X,y);x.lineTo(X-3,y+17*d[2])}x.stroke()}
  const dark=()=>rgb(mix([14,10,12],[60,11,19],dawn));
  function wheel(B){const k=W<700?.7:1,X=W*(W<700?.2:.45),R=44*k,Y=B-R-12*k;x.strokeStyle=dark();x.lineWidth=4;x.beginPath();x.moveTo(X-20*k,B);x.lineTo(X,Y);x.lineTo(X+20*k,B);x.stroke();x.strokeStyle='rgba(255,170,130,.5)';x.lineWidth=1.3;x.beginPath();x.arc(X,Y,R,0,7);for(let i=0;i<6;i++){const a=t*.16+i*1.0472;x.moveTo(X-Math.cos(a)*R,Y-Math.sin(a)*R);x.lineTo(X+Math.cos(a)*R,Y+Math.sin(a)*R)}x.stroke();for(let i=0;i<12;i++){const a=t*.16+i*.5236;x.fillStyle=['#ff5a4d','#ffd9a0','#4fd98f'][i%3];x.beginPath();x.arc(X+Math.cos(a)*R,Y+Math.sin(a)*R,3.1*k,0,7);x.fill()}}
  function ship(B){const L=150,X=W+L-(t*7+W*.35)%(W+L*2),c=dark();x.fillStyle=c;x.beginPath();x.moveTo(X,B-11);x.lineTo(X+L,B-13);x.lineTo(X+L-9,B+2);x.lineTo(X+12,B+2);x.fill();x.fillRect(X+L-32,B-34,18,22);for(let i=0;i<9;i++){x.fillStyle=['#7d1418','#165c3a','#6b4a2c'][i%3];x.fillRect(X+14+i%6*16,B-19-(i>5?8:0),14,8)}x.fillStyle='#ffd9a0';x.fillRect(X+L-28,B-30,3,3);x.fillRect(X+L-21,B-30,3,3)}
  function boat(B){const X=(t*11+W*.3)%(W+90)-45,Y=B+Math.min(40,(H-B)*.13)+Math.sin(t*1.3)*2;x.fillStyle=rgb(mix([4,3,4],[34,7,12],dawn));x.beginPath();x.moveTo(X-22,Y-7);x.lineTo(X+24,Y-9);x.lineTo(X+15,Y+3);x.lineTo(X-15,Y+3);x.fill();x.fillRect(X-9,Y-17,12,10);x.fillRect(X+6,Y-28,1.6,20);x.fillStyle='rgba(255,217,160,.95)';x.beginPath();x.arc(X+7,Y-28,2.6,0,7);x.fill();x.fillStyle='rgba(255,217,160,.28)';for(let i=0;i<4;i++)x.fillRect(X+2-i*2,Y+7+i*5,10+i*4,1.5)}
  function whale(B){const c=(t%16)/16;if(c>.4)return;const a=Math.sin(c/.4*Math.PI),X=W*(W<700?.5:.6)+c*60,Y=B+(H-B)*.3;x.fillStyle='#0c0709';x.beginPath();x.ellipse(X,Y,34,15*a,0,Math.PI,0);x.fill();if(c>.08&&c<.3){x.strokeStyle='rgba(247,241,234,.75)';x.lineWidth=2;const h=26*Math.sin((c-.08)/.22*Math.PI);x.beginPath();x.moveTo(X+12,Y-13*a);x.quadraticCurveTo(X+12,Y-13*a-h,X+4,Y-13*a-h);x.moveTo(X+12,Y-13*a);x.quadraticCurveTo(X+12,Y-13*a-h,X+20,Y-13*a-h);x.stroke()}x.fillStyle='rgba(255,217,160,.25)';x.fillRect(X-44,Y,88,1.5)}
  /* the harbour cat, a reward for coming back */
  function cat(B){const k=Math.max(1.1,Math.min(1.7,(B-ly())/170)),X=lx()-50*Math.min(1,(B-ly())/250)-4,Y=B-15*Math.min(1,(B-ly())/250),w=Math.sin(t*1.7),bl=(t%5)<.15;x.fillStyle='#050304';x.beginPath();x.ellipse(X,Y-8*k,7*k,10*k,0,0,7);x.fill();x.beginPath();x.arc(X-1*k,Y-20*k,6*k,0,7);x.fill();x.beginPath();x.moveTo(X-6.5*k,Y-22*k);x.lineTo(X-6*k,Y-30*k);x.lineTo(X-1.5*k,Y-25*k);x.lineTo(X+3.5*k,Y-30*k);x.lineTo(X+4.5*k,Y-22*k);x.fill();x.strokeStyle='#050304';x.lineWidth=3*k;x.lineCap='round';x.beginPath();x.moveTo(X+5*k,Y-2*k);x.quadraticCurveTo(X+18*k,Y-2*k,X+(15+4*w)*k,Y-16*k);x.stroke();if(!bl){x.fillStyle='#4fd98f';x.beginPath();x.arc(X-3.4*k,Y-20.5*k,1.4*k,0,7);x.arc(X+1.4*k,Y-20.5*k,1.4*k,0,7);x.fill()}}
  function balloon(B){const X=(t*5+W*.1)%(W+120)-60,Y=B*.32+Math.sin(t*.5)*8;x.fillStyle='#d9151b';x.beginPath();x.arc(X,Y,19,0,7);x.fill();x.fillStyle='#f7f1ea';x.beginPath();x.ellipse(X,Y,7,19,0,0,7);x.fill();x.fillStyle='#d9151b';x.beginPath();x.moveTo(X-14,Y+13);x.lineTo(X+14,Y+13);x.lineTo(X+4,Y+26);x.lineTo(X-4,Y+26);x.fill();x.fillStyle='#2a1712';x.fillRect(X-5,Y+30,10,8)}
  function pier(B){const X=W*(W<700?.42:.66);x.fillStyle=dark();x.fillRect(X-5,B-30,10,32);x.fillRect(X-8,B-33,16,4);x.fillRect(X-26,B-3,52,6);const on=Math.sin(t*2.2)>0;if(on){const g=x.createRadialGradient(X,B-38,0,X,B-38,26);g.addColorStop(0,'rgba(120,255,180,.95)');g.addColorStop(1,'rgba(60,220,130,0)');x.fillStyle=g;x.fillRect(X-26,B-64,52,52)}}
  function loop(n){raf=0;if(!on)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;draw(dt);raf=requestAnimationFrame(loop)}
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function run(v){on=v&&!still();if(on&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}else if(v){dawn=goal;draw(0)}}
  new ResizeObserver(size).observe(cv);new IntersectionObserver(e=>run(e[0].isIntersecting)).observe(cv);
  if(opt.steer){const h=opt.steer;h.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=cv.getBoundingClientRect(),a=Math.atan2(e.clientY-r.top-ly(),e.clientX-r.left-lx());aim=Math.min(Math.PI*1.32,Math.max(Math.PI*.86,a<0?a+Math.PI*2:a))});h.addEventListener('pointerleave',()=>aim=null)}
  if(document.fonts)document.fonts.load(mono).then(size).catch(()=>{});
  return {set(o){if('storm' in o)storm=o.storm;if('moon' in o)moon=o.moon;if(o.items)it=o.items;if(o.beam)bc=BC[o.beam]||bc;if(still())draw(0)},to(v,now){goal=v;if(now||still()){dawn=v;draw(0)}},size};
}
