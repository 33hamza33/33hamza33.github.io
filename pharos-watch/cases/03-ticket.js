/* Case 3: password spraying, then Kerberoasting. All logs are made up. */
FS.add(function(k){
  const E=[],A='10.30.1.87',DC='dc01';
  const people=['a.hassan','b.karim','d.samir','e.farid','f.zaki','g.adly','h.lotfy','i.ramzy','j.magdy','k.nabil','l.shafik','m.saad','n.wahba','o.taher','r.gamal','s.badr','t.anwar','y.kamel'];
  const ev=(t,c,m,f,id)=>E.push({t,src:'dc01',m:'{event} '+m,f:Object.assign({event:c,host:DC},f),id});
  const tick=(t,u,s,e,ip,id)=>ev(t,'4769','service ticket for {service}, user {user}, encryption {encryption}, from {src_ip}',{service:s,user:u,encryption:e,src_ip:ip},id);
  // a normal night: file server, computers, and an old print server that still uses RC4
  for(let i=0;i<120;i++){const u=k.pick(people);tick(k.int(0,3590),u,k.pick(['FS01$','FS01$','MAIL01$','WS-'+k.int(10,60)+'$']),'0x12','10.30.1.'+k.int(10,60))}
  for(let i=0;i<16;i++)tick(k.int(0,3590),k.pick(people),'PRN01$','0x17','10.30.1.'+k.int(10,60));
  for(let i=0;i<34;i++)ev(k.int(0,3590),'4768','sign-in ticket for {user}, from {src_ip}',{user:k.pick(people),src_ip:'10.30.1.'+k.int(10,60),result:'success'});
  // a phone with an old password: one user, many failures
  for(let i=0;i<22;i++)ev(120+i*150+k.int(0,9),'4771','wrong password for {user}, from {src_ip}',{user:'m.saad',src_ip:'10.30.1.44',result:'failed'});
  // the spray: every user, one try each, two rounds
  let t=1325;for(let r=0;r<2;r++){people.forEach(u=>{if(r===1&&u==='k.nabil')ev(t,'4768','sign-in ticket for {user}, from {src_ip}',{user:u,src_ip:A,result:'success'},'in');else ev(t,'4771','wrong password for {user}, from {src_ip}',{user:u,src_ip:A,result:'failed'});t+=k.int(1,3)});t+=240}
  // the roast
  const b=t+40;tick(b,'k.nabil','svc_web','0x12',A);tick(b+1,'k.nabil','svc_backup','0x12',A);tick(b+1,'k.nabil','svc_sql','0x17',A,'roast');
  return {
    id:'ticket',hour:4,title:'One password, everyone’s door',level:'Medium',topic:'Active Directory',
    alert:'Unusual sign-in failures on the domain controller',
    brief:'Four in the morning. The server that checks everyone’s passwords is seeing failures from two places. One is a nuisance. The other is an attack that has already moved on to its next step.',
    know:[['Password spraying tries one common password on every account, so no single account gets locked.','الـ password spraying بيجرّب password واحد مشهور على كل الحسابات، عشان مفيش حساب يتقفل.'],
          ['Event 4771 is a wrong password, 4768 is a sign-in, and 4769 is a request for a service. Encryption 0x17 is old and weak (RC4). 0x12 is modern (AES).','‏4771 يعني password غلط، و4768 تسجيل دخول، و4769 طلب خدمة. تشفير 0x17 قديم وضعيف (RC4)، و0x12 حديث (AES).']],
    fields:[['event','Event'],['src_ip','Address'],['user','User'],['service','Service'],['encryption','Encryption']],
    events:E,
    tasks:[
      {q:'Which address is spraying passwords?',f:'src_ip',v:A,
       hint:['Show only event 4771. Then ask how many different users each address tried.','اعرض event 4771 بس. وبعدها شوف كل عنوان جرّب كام مستخدم مختلف.'],
       no:{'10.30.1.44':'Many failures, but all for one user. That is a phone with an old password, not a spray.'},noAny:'That address looks ordinary. Start from the wrong passwords.',
       ok:['It tried every user once, waited, then went round again.','جرّب كل المستخدمين مرة، واستنى، وبعدها لف عليهم تاني.']},
      {q:'Whose password did they guess?',f:'user',v:'k.nabil',
       hint:['Show only the spraying address and look for an event that is not 4771.','اعرض عنوان المهاجم بس، ودوّر على event مش 4771.'],
       no:{'m.saad':'m.saad’s failures come mostly from a phone, and the attacker’s tries on that account failed too.'},noAny:'That user only has failures from the attacker’s address. Look for a success.',
       ok:['In the second round, k.nabil’s password worked.','في اللفة التانية، password بتاع k.nabil نجح.']},
      {q:'Which service account is the easiest to crack from their requests?',f:'service',v:'svc_sql',
       hint:['The stolen account asked for three service tickets. Compare their encryption.','الحساب المسروق طلب 3 service tickets. قارن نوع التشفير بينهم.'],
       no:{svc_web:'They asked for it, but its ticket uses strong encryption (0x12).',svc_backup:'They asked for it, but its ticket uses strong encryption (0x12).','PRN01$':'Weak encryption, but computer accounts have long random passwords, and the attacker never asked for this one.'},noAny:'The attacker never asked for that one. Filter on the stolen account and their address.',
       ok:['svc_sql came back in RC4. The attacker can now guess its password offline, where you can’t see them.','تذكرة svc_sql رجعت بـ RC4. المهاجم يقدر يخمّن الـ password بتاعها على جهازه، من غير ما تشوفه.']}],
    verdict:'attack',
    actions:[
      {t:'Disable k.nabil and end the sessions',ok:1,r:'Good. The guessed password is useless now.'},
      {t:'Give svc_sql a long random password and move it to AES',ok:1,r:'Good. Whatever they crack offline will already be out of date.'},
      {t:'Isolate the computer at 10.30.1.87 and examine it',ok:1,r:'Good. The attack came from inside, so that machine is probably compromised too.'},
      {t:'Block the domain controller',ok:0,r:'Nobody can sign in any more. You finished the attacker’s job for them.'},
      {t:'Reset m.saad and close the case',ok:0,r:'That fixes a phone. The attacker is still inside.'}],
    replay:[[1325,'First round: one password against every account.'],[1600,'Second round, after a pause to stay quiet.'],[1621,'k.nabil’s password works.'],[b,'They ask for three service tickets in two seconds.'],[b+1,'svc_sql comes back with weak encryption, ready to crack.']],
    why:['Counting failures would have led you to the phone. Counting how many different users each address tried leads you to the attacker. The last step, called Kerberoasting, looks like normal traffic except for the weak encryption and the burst.','لو عدّيت المحاولات الفاشلة بس كنت هتوصل للموبايل. لما تعد كل عنوان جرّب كام مستخدم مختلف، هتوصل للمهاجم. آخر خطوة اسمها Kerberoasting، وشكلها عادي جدًا ماعدا التشفير الضعيف والطلبات ورا بعض.'],
    mitre:[['T1110.003','Password spraying'],['T1078.002','Domain accounts'],['T1558.003','Kerberoasting']],
    ask:['What is Kerberoasting, and how would you spot it?','A normal user asks for tickets to service accounts, then cracks them offline to get the service password. I look for event 4769 with RC4 encryption, 0x17, for user-created service accounts, especially several in a few seconds from one account.']
  };
});
