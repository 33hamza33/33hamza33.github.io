/* Case 4: a banking trojan that calls home, modelled on public descriptions of Zeus. All logs are made up. */
FS.add(function(k){
  const E=[],H='fin-07',U='n.fouad',C='cdn-sync.example',hosts=['fin-02','fin-04',H,'sal-11','sal-15'];
  const add=(t,src,m,f,id)=>E.push({t,src,m,f,id});
  const px=(t,h,method,d,p,b,img,id)=>add(t,'proxy','{host} {method} {domain}{path} {bytes} bytes sent, by {process}',{host:h,method,domain:d,path:p,bytes:b,process:img},id);
  // a printer agent that also calls home on a timer, on every computer
  hosts.forEach((h,i)=>{for(let t=30+i*40;t<3600;t+=300)px(t,h,'GET','status.printwell.example','/ping','96','PrintAgent.exe')});
  // people browsing
  const sites=['news.example','mail.corniche.example','bank.example','maps.example','docs.example'];
  for(let i=0;i<85;i++)px(k.int(0,3590),k.pick(hosts),k.pick(['GET','GET','GET','POST']),k.pick(sites),k.pick(['/','/home','/search','/inbox','/view']),String(k.int(180,2400)),'chrome.exe');
  for(let i=0;i<16;i++)add(k.int(0,3590),'sysmon','{host} process started: {process}, parent {parent}',{host:k.pick(hosts),process:k.pick(['chrome.exe','excel.exe','notepad.exe','outlook.exe']),parent:'explorer.exe'});
  add(700,'sysmon','{host} registry set: {registry}',{host:'sal-11',registry:'HKCU\\Software\\Microsoft\\Office\\Recent',process:'excel.exe'});
  add(815,'sysmon','{host} registry set: {registry}',{host:'fin-02',registry:'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\PrintAgent',process:'PrintAgent.exe'});
  // the infection
  add(484,'sysmon','{host} process started: {process}, parent {parent}',{host:H,user:U,process:'invoice_0219.pdf.exe',parent:'outlook.exe'},'drop');
  add(489,'sysmon','{host} file created: {file}, by {process}',{host:H,file:'C:\\Windows\\System32\\sdra64.exe',process:'invoice_0219.pdf.exe'});
  add(491,'sysmon','{host} registry set: {registry}, value adds sdra64.exe',{host:H,registry:'HKLM\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\\Userinit',process:'invoice_0219.pdf.exe'},'reg');
  add(503,'dns','{host} looked up {domain}',{host:H,domain:C});
  px(504,H,'GET',C,'/cfg.bin','212','svchost.exe');
  let n=0;for(let t=565;t<3580;t+=60){const big=++n===29;px(t+k.int(-1,1),H,'POST',C,'/gate.php',big?'18240':String(k.int(404,420)),'svchost.exe',big?'steal':undefined)}
  return {
    id:'beacon',hour:6,title:'Every sixty seconds',level:'Hard',topic:'Malware',
    alert:'Regular outbound traffic from several computers',
    brief:'The night is almost over. A rule noticed programs calling the internet on a timer. Most of them are boring. One of them is reporting to somebody.',
    know:[['Malware often checks in with its owner on a timer. This is called beaconing.','البرامج الخبيثة غالبًا بتكلم صاحبها كل فترة ثابتة. ده اسمه beaconing.'],
          ['Plenty of honest software does it too. What matters is who is calling, from how many computers, and what started it.','برامج سليمة كتير بتعمل نفس الحاجة. المهم مين اللي بيتصل، ومن كام جهاز، وإيه اللي شغّله.']],
    fields:[['domain','Domain'],['host','Computer'],['process','Program'],['method','Method'],['src','Source']],
    events:E,
    tasks:[
      {q:'Which domain is the malware calling?',f:'domain',v:C,
       hint:['Count by domain. Two of them are contacted on a timer. One is used by every computer and the other by just one.','اعمل count بالـ Domain. اتنين منهم بيتكلموا على فترات ثابتة. واحد كل الأجهزة بتكلمه، والتاني جهاز واحد بس.'],
       no:{'status.printwell.example':'It is regular, but every computer does it and the printer software sends it.','bank.example':'People do their banking. Nothing regular about it.'},noAny:'Visits there are irregular, like a person browsing.',
       ok:['Only fin-07 calls it, once a minute, for almost an hour.','جهاز fin-07 بس هو اللي بيكلمه، مرة كل دقيقة، لمدة ساعة تقريبًا.']},
      {q:'Which program started the infection?',f:'process',v:'invoice_0219.pdf.exe',
       hint:['Show only fin-07 and the source “sysmon”. Look just before the first call to that domain.','اعرض fin-07 ومصدر sysmon بس، وبص على اللي حصل قبل أول اتصال بالـ domain ده.'],
       no:{'svchost.exe':'That is a real Windows program the malware is hiding inside. Something put it there.','outlook.exe':'Close. The mail program opened the file, but the file did the damage.','PrintAgent.exe':'That is the printer software, on every computer.'},
       ok:['A program dressed up as a PDF invoice, opened from an email.','برنامج متنكر في شكل فاتورة PDF، واتفتح من إيميل.']},
      {q:'Which line lets it survive a restart?',line:'reg',
       hint:['Windows runs the programs listed in Winlogon every time someone signs in.','ويندوز بيشغّل البرامج المكتوبة في Winlogon كل مرة حد يسجل دخول.'],
       noLine:'Not that one. Look for a registry change on fin-07 right after the file was opened.',
       ok:['It added itself to Userinit, so it starts at every sign-in.','ضاف نفسه في Userinit، فبيشتغل مع كل تسجيل دخول.']},
      {q:'Which line is probably the stolen data leaving?',line:'steal',
       hint:['The check-ins are all about the same size. One is not.','كل الاتصالات تقريبًا نفس الحجم، ماعدا واحد.'],
       noLine:'Look at the calls to the malware’s domain and compare how many bytes each one sent.',
       ok:['Every check-in is about 400 bytes. This one is over 18,000.','كل اتصال حوالي 400 بايت. ده أكتر من 18 ألف.']}],
    verdict:'attack',
    actions:[
      {t:'Isolate fin-07 from the network',ok:1,r:'Good. It can’t send anything else, and it stays on for the investigation.'},
      {t:'Capture its memory before cleaning it',ok:1,r:'Good. The malware hides inside another program, so memory is where the evidence is.'},
      {t:'Block cdn-sync.example and check who else called it',ok:1,r:'Good. You protect everyone else and learn whether this is the only victim.'},
      {t:'Change n.fouad’s passwords from a clean computer',ok:1,r:'Good. Assume that whatever was typed on fin-07 is known.'},
      {t:'Delete sdra64.exe and close the case',ok:0,r:'The part hiding in memory keeps running, and the stolen data is still gone.'},
      {t:'Restart fin-07',ok:0,r:'You wiped the evidence in memory, and the malware started again.'}],
    replay:[[484,'n.fouad opens an “invoice” from an email.'],[489,'It drops a copy of itself in the Windows folder.'],[491,'It adds itself to the sign-in programs.'],[504,'It downloads its instructions.'],[565,'It starts calling home once a minute.'],[2244,'A large message leaves. That is probably the stolen data.']],
    why:['Regular traffic is only a clue. You proved it by asking three things: how many computers do this, which program does it, and what happened just before it began. That chain, from email to theft, is what goes in your report.','الاتصال المنتظم مجرد خيط. إنت أثبتّه بتلات أسئلة: كام جهاز بيعمل كده؟ أنهي برنامج؟ وإيه اللي حصل قبلها على طول؟ السلسلة دي، من الإيميل للسرقة، هي اللي بتتكتب في التقرير.'],
    mitre:[['T1204.002','Malicious file'],['T1547.004','Winlogon helper'],['T1071.001','Web protocols'],['T1041','Exfiltration over C2']],
    ask:['How do you tell malware beaconing from normal software?','I compare how many computers contact the domain, which program does it, how regular the timing is and what started it. A timer on every computer from a known program is usually fine. A timer on one computer that began right after an attachment was opened is not.']
  };
});
