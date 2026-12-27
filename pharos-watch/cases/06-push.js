/* Case 6: a VPN that looks like travel, and push notifications until someone gives in. All logs are made up. */
FS.add(function(k){
  const E=[],A='203.0.113.55',V='d.samir',people=['a.hassan','b.karim',V,'f.zaki','i.ramzy','j.magdy','l.shafik','o.taher','r.gamal','y.kamel'];
  const si=(t,u,ip,city,r,id)=>E.push({t,src:'sign-in',id,m:'{user} from {src_ip}, {city}: {result}',f:{user:u,src_ip:ip,city,result:r}});
  for(let i=0;i<70;i++)si(k.int(0,3590),k.pick(people),'10.30.1.'+k.int(10,60),'Alexandria','success');
  [400,1190,2050,2800].forEach(t=>{E.push({t:t-14,src:'vpn',m:'{user} connected, traffic leaves from {src_ip}, {city}',f:{user:'r.gamal',src_ip:'198.51.100.200',city:'Frankfurt'}});si(t,'r.gamal','198.51.100.200','Frankfurt','success')});
  [620,1900].forEach(t=>{E.push({t:t-9,src:'vpn',m:'{user} connected, traffic leaves from {src_ip}, {city}',f:{user:'y.kamel',src_ip:'198.51.100.200',city:'Frankfurt'}});si(t,'y.kamel','198.51.100.200','Frankfurt','success')});
  for(let i=0;i<24;i++)E.push({t:k.int(0,3590),src:'phone',m:'{user} was asked to approve a sign-in from {src_ip}: {answer}',f:{user:k.pick(people.filter(p=>p!==V)),src_ip:'10.30.1.'+k.int(10,60),answer:'approved'}});
  E.push({t:900,src:'phone',m:'{user} was asked to approve a sign-in from {src_ip}: {answer}',f:{user:'f.zaki',src_ip:'10.30.1.31',answer:'denied'}});
  let t=1504;for(let i=0;i<11;i++){E.push({t,src:'phone',m:'{user} was asked to approve a sign-in from {src_ip}: {answer}',f:{user:V,src_ip:A,answer:i%4===3?'no reply':'denied'}});t+=k.int(18,34)}
  E.push({t:t+5,src:'phone',id:'yes',m:'{user} was asked to approve a sign-in from {src_ip}: {answer}',f:{user:V,src_ip:A,answer:'approved'}});si(t+7,V,A,'Oslo','success');const y=t+5;
  E.push({t:y+88,src:'account',id:'dev',m:'{user} added a new phone for approvals, from {src_ip}',f:{user:V,src_ip:A}});
  E.push({t:310,src:'account',m:'{user} added a new phone for approvals, from {src_ip}',f:{user:'o.taher',src_ip:'10.30.1.22'}});
  for(let i=0;i<34;i++)E.push({t:k.int(0,3590),src:'files',m:'{user} opened {count} files in {folder}',f:{user:k.pick(people.filter(p=>p!==V)),count:String(k.int(1,9)),folder:k.pick(['Menus','Rota','Suppliers','Photos'])}});
  E.push({t:y+240,src:'files',id:'take',m:'{user} downloaded {count} files from {folder}, to {src_ip}',f:{user:V,count:'412',folder:'Contracts',src_ip:A}});
  return {
    id:'push',shift:2,hour:0,title:'Two cities at once',level:'Medium',topic:'Cloud accounts',
    alert:'Impossible travel: people signing in from two countries within minutes',
    brief:'Three people seem to be in Alexandria and abroad at the same time. Nobody flies that fast. For some of them there is a simple explanation. For one there is not.',
    know:[['A company VPN can make someone at their desk look like they are in another country.','الـ VPN بتاع الشركة ممكن يخلّي حد قاعد على مكتبه يبان إنه في بلد تاني.'],
          ['An attacker with a stolen password can send approval requests to the owner’s phone again and again until the owner gives in. This is called MFA fatigue.','المهاجم اللي معاه password مسروق ممكن يفضل يبعت طلبات موافقة على موبايل صاحب الحساب لحد ما يزهق ويوافق. ده اسمه MFA fatigue.']],
    fields:[['user','User'],['city','City'],['src_ip','Address'],['answer','Phone answer'],['src','Source']],
    events:E,
    tasks:[
      {q:'Whose account was really taken over?',f:'user',v:V,
       hint:['Look at the sign-ins from other cities. Which of them have a VPN connection just before?','بص على الدخول من مدن تانية. أنهي واحد فيهم قبله على طول اتصال VPN؟'],
       no:{'r.gamal':'Each Frankfurt sign-in comes seconds after connecting to the company VPN.','y.kamel':'Each Frankfurt sign-in comes seconds after connecting to the company VPN.','o.taher':'They added a new phone, but from their usual office network.'},noAny:'That person only signs in from Alexandria.',
       ok:['The Oslo sign-in has no VPN connection behind it.','الدخول من أوسلو مفيش قبله أي اتصال VPN.']},
      {q:'Which line is the moment the attacker got in?',line:'yes',
       hint:['Show only d.samir and the source “phone”. Read the answers in order.','اعرض d.samir ومصدر phone بس، واقرا الردود بالترتيب.'],
       noLine:'Look at the approval requests on d.samir’s phone. One answer is different.',
       ok:['After eleven requests in the middle of the night, one was approved.','بعد 11 طلب في نص الليل، واحد اتوافق عليه.']},
      {q:'Which line lets the attacker stay without asking again?',line:'dev',
       hint:['Look at what changed on the account in the two minutes after the approval.','بص على اللي اتغير في الحساب في الدقيقتين اللي بعد الموافقة.'],
       noLine:'Look for a change to how d.samir’s account approves sign-ins.',
       ok:['Now the attacker’s own phone can approve sign-ins.','دلوقتي موبايل المهاجم نفسه يقدر يوافق على الدخول.']}],
    verdict:'attack',
    actions:[
      {t:'End d.samir’s sessions and reset the password',ok:1,r:'Good. The password was already stolen before the requests began.'},
      {t:'Remove the phone that was added at night',ok:1,r:'Good. Without this step, the attacker could approve a new sign-in themselves.'},
      {t:'Find out what was in the 412 downloaded files',ok:1,r:'Good. The company has to know what left, and who must be told.'},
      {t:'Make approvals ask for a number shown on the screen',ok:1,r:'Good. A tired tap on “approve” would no longer be enough.'},
      {t:'Block 198.51.100.200',ok:0,r:'That is your own VPN. Everyone working from home just lost their connection.'},
      {t:'Lock r.gamal’s account',ok:0,r:'r.gamal was only using the VPN.'}],
    replay:[[1504,'The attacker already has the password. The requests begin.'],[y,'After eleven requests, one is approved.'],[y+88,'The attacker adds their own phone.'],[y+240,'412 files are downloaded from Contracts.']],
    why:['“Impossible travel” is a noisy alert, and a VPN explains most of it. Do not stop there. The request that was finally approved is the story, and the new phone is what would have let the attacker return after a password reset.','‏alert الـ impossible travel بيطلع كتير، والـ VPN بيفسّر أغلبه. بس ماتقفش هنا. الطلب اللي اتوافق عليه في الآخر هو القصة، والموبايل الجديد هو اللي كان هيرجّع المهاجم حتى بعد تغيير الـ password.'],
    mitre:[['T1621','MFA request generation'],['T1098.005','Device registration'],['T1530','Data from cloud storage']],
    ask:['How would you investigate an impossible travel alert?','First I check whether a VPN or proxy explains the second location. If not, I look at how the sign-in was approved, which device was used and what the account did afterwards. New devices, mail rules and large downloads are the main things I look for.']
  };
});
