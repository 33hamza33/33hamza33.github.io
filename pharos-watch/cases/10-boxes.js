/* Case 10: looks like an insider stealing files. It is not. All logs are made up. */
FS.add(function(k){
  const E=[],V='l.shafik',H='ws-52',people=['a.hassan','b.karim','d.samir','e.farid','g.adly','j.magdy','n.wahba','t.anwar'];
  const f=(t,u,h,a,n,p,id)=>E.push({t,src:'files',id,m:'{user} on {host} {action} {count} files in {folder}',f:{user:u,host:h,action:a,count:String(n),folder:p}});
  for(let i=0;i<70;i++)f(k.int(0,3590),k.pick(people),'ws-'+k.int(10,50),k.pick(['opened','opened','saved']),k.int(1,12),k.pick(['Rota','Menus','Suppliers','Photos','Invoices']));
  for(let i=0;i<14;i++)f(700+i*110,V,H,'copied',k.int(180,420),k.pick(['Contracts 2019','Contracts 2020','Contracts 2021']),i===0?'one':undefined);
  const u=(t,h,d,x,id)=>E.push({t,src:'usb',id,m:'{host}: drive {drive} connected by {user}',f:{host:h,drive:d,user:x}});
  u(655,H,'LEGAL-07',V);u(1800,'ws-22','PHONE',"b.karim");
  const d=(t,s,m,o,id)=>E.push({t,src:s,id,m,f:o});
  d(20,'tickets','{ticket} {status}: copy contracts 2019 to 2021 for the court, by {user}, on drive {drive}, tonight',{ticket:'LEG-118',status:'approved',user:V,drive:'LEGAL-07',folder:'Contracts'},'tk');
  d(21,'tickets','{ticket} {status}: copy supplier contracts for an audit, by {user}, no drive given',{ticket:'LEG-121',status:'waiting',user:'t.anwar',folder:'Contracts'});
  d(22,'tickets','{ticket} {status}: l.shafik leaves the company on 31 January, HR informed',{ticket:'HR-077',status:'open',user:V});
  d(30,'inventory','drive {drive} is {status}, owner {owner}',{drive:'LEGAL-07',status:'encrypted',owner:'Legal'});d(31,'inventory','{host} is a desk in the {owner} office',{host:H,owner:'Legal'});
  d(640,'door','{user} opened the {owner} office with a badge',{user:V,owner:'Legal'},'door');d(1500,'door','{user} opened the {owner} office with a badge',{user:'t.anwar',owner:'Kitchen'});
  d(2300,'mail','{user} to legal@corniche.example, subject “{subject}”',{user:V,subject:'Copy finished, drive is in the safe'});
  for(let i=0;i<20;i++)d(k.int(0,3590),'mail','{user} to {to}, subject “{subject}”',{user:k.pick(people),to:'team@corniche.example',subject:k.pick(['Rota','Fish prices','Lunch','Parking'])});
  return {id:'boxes',shift:3,hour:1,title:'The man who copied everything',level:'Medium',topic:'Insider risk',
    alert:'One person copied thousands of contracts to a USB drive at night',
    brief:'l.shafik is leaving the company next month. Tonight he is alone in the office, copying years of contracts to a drive. Everyone on the shift already has an opinion. You need facts.',
    know:[['An insider case is about a real person. Being wrong in either direction does damage, so check quietly before you accuse.','قضايا الموظفين عن بني آدم حقيقي. الغلط في أي اتجاه بيأذي، فاتأكد بهدوء قبل ما تتهم حد.'],
      ['Check who approved it, where the files went and whether the details match exactly.','اتأكد مين وافق، والملفات راحت فين، والتفاصيل مطابقة بالظبط ولا لأ.']],
    fields:[['user','User'],['folder','Folder'],['action','Action'],['drive','Drive'],['src','Source']],events:E,
    tasks:[
      {q:'Which drive did the files go to?',f:'drive',v:'LEGAL-07',hint:['Show only the source “usb”.','اعرض مصدر usb بس.'],no:{PHONE:'That is b.karim, charging a phone on another computer.'},ok:['The drive has a name, and the asset list knows it: encrypted, owned by Legal.','الفلاشة ليها اسم، وقايمة الأجهزة عارفاها: مشفّرة وتابعة للقسم القانوني.']},
      {q:'Which ticket allows it?',f:'ticket',v:'LEG-118',hint:['Compare the person, the drive, the folder and the date on each ticket.','قارن الشخص والفلاشة والفولدر والتاريخ في كل تذكرة.'],no:{'LEG-121':'Different person, and nobody has approved it.','HR-077':'That explains why people are suspicious. It does not allow anything.'},ok:['Person, drive, folders and night all match.','الشخص والفلاشة والفولدرات والليلة، كلهم مطابقين.']},
      {q:'Which line shows that he came in as himself, not someone using his name?',line:'door',hint:['Look for a source that records people, not computers.','دوّر على مصدر بيسجّل الناس مش الأجهزة.'],noLine:'Look for a record of him at the office door.',ok:['His own badge, ten minutes past one, fifteen seconds before the drive.','الكارت بتاعه هو، الساعة واحدة وعشر دقايق، وقبل الفلاشة بـ 15 ثانية.']}],
    verdict:'harmless',
    actions:[{t:'Close the alert and note LEG-118',ok:1,r:'Good. Facts, a reference and no gossip.'},{t:'Ask Legal to warn the SOC before the next night copy',ok:1,r:'Good. One message saves the next analyst an hour.'},{t:'Lock l.shafik’s account',ok:0,r:'You stopped a court deadline, and a colleague now knows what the SOC thinks of him.'},{t:'Tell the team chat that he is stealing files',ok:0,r:'He was not. You can’t take that message back.'},{t:'Call the police',ok:0,r:'For a man doing his job. This will be a long morning.'}],
    replay:[[640,'l.shafik opens the Legal office with his own badge.'],[655,'He connects Legal’s encrypted drive.'],[700,'He copies the contracts named in the ticket.'],[2300,'He tells Legal that the drive is in the safe.']],
    why:['Leaving soon, alone, at night, thousands of files: it is a perfect story, and it is wrong. A good analyst notices when a story is too good and tests it against something that can’t be argued with, such as an approval written before the event.','ماشي قريب، ولوحده، وبالليل، وآلاف الملفات: قصة مثالية، وغلط. المحلل الشاطر بيشك لما القصة تبقى مظبوطة زيادة، ويقارنها بحاجة مفيهاش جدال، زي موافقة مكتوبة قبل اللي حصل.'],
    mitre:[['T1052.001','Exfiltration over USB, what the rule was looking for']],
    ask:['An employee who is leaving copies many files. How do you handle it?','I stay discreet and collect facts first: what was copied, where to and whether there is an approval. I follow the insider process and involve HR and Legal, not the whole team. If nothing explains it, I escalate with the evidence.'],
    note:'People are gossiping about l.shafik because he is leaving. Please do not join in. Biscuits are in the drawer.',
    look:{'LEGAL-07':['ok','An encrypted drive in Legal’s asset list.'],'LEG-118':['ok','Approved by the head of Legal three days ago.'],'LEG-121':['odd','Still waiting for approval.'],'HR-077':['odd','A leaving date. Private, so keep it to yourself.']},
    call:{[V]:'The court wants the contracts at nine. I am the only one who knows the folders. Is something wrong?','b.karim':'I was only charging my phone. Everyone does it.','t.anwar':'The audit copy? I am still waiting for someone to approve it.'},
    after:['The court gets its papers at nine. l.shafik never learns how suspicious he looked.','l.shafik spends his last month hearing people stop talking when he walks in.'],
    rule:{title:'Tune the rule',brief:'Stay quiet about approved copies to Legal’s drives, but catch the person in the test logs who copies contracts to a private drive.',
      test:[].concat(Array.from({length:6},(_,i)=>({t:2600+i*30,src:'files',m:'{user} on {host} {action} {count} files in {folder}',f:{user:'m.fathy',host:'ws-19',action:'copied',count:'350',folder:'Contracts 2021',drive:'MY-USB'},x:1})),[{t:2000,src:'files',m:'{user} on {host} {action} {count} files in {folder}',f:{user:'e.farid',host:'ws-20',action:'copied',count:'12',folder:'Photos',drive:'HOLIDAY'}}]),
      core:e=>e.x,opts:[
      {t:'More than 100 files are copied at once',y:'count > 100 and action: copied',k:e=>e.f.action==='copied'&&+e.f.count>100},{t:'The drive is not on the company’s asset list',y:'not: drive in asset_list',k:e=>e.src==='files'&&e.f.action==='copied'&&e.f.user!==V},{t:'The user is leaving the company',y:'user in hr_leavers',k:e=>e.f.user===V},{t:'The folder is Contracts',y:'folder: Contracts*',k:e=>/^Contracts/.test(e.f.folder||'')},{t:'It happens at night',y:'time: 22:00 to 06:00',k:()=>true}]}
  };
});
