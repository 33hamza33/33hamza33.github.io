/* Case 7: data leaving inside DNS lookups. All logs are made up. */
FS.add(function(k){
  const E=[],H='srv-db2',D='t-metrics.example',hosts=['ws-14','ws-22','ws-31','ws-47','srv-web1',H],hx='0123456789abcdef',b32='abcdefghijklmnopqrstuvwxyz234567';
  const r=(s,n)=>Array.from({length:n},()=>k.pick([...s])).join('');
  const q=(t,h,l,d,ty,p,id)=>E.push({t,src:'dns',id,m:'{host} asks for '+l+'.{domain}, type {type}, {length} characters',f:{host:h,domain:d,type:ty,length:String((l+'.'+d).length),process:p,name:l+'.'+d}});
  for(let i=0;i<80;i++)q(k.int(0,3590),k.pick(hosts),k.pick(['www','mail','api','img']),k.pick(['news.example','docs.example','maps.example','corniche.example']),k.pick(['A','A','AAAA']),k.pick(['chrome.exe','outlook.exe','svchost.exe']));
  for(let i=0;i<44;i++)q(k.int(0,3590),k.pick(hosts),r(hx,40),'avcheck.example','A','AvGuard.exe');
  for(let i=0;i<5;i++)q(k.int(0,3590),'srv-web1','_dmarc','corniche.example','TXT','svchost.exe');
  for(let t=1260;t<2700;t+=k.int(9,15))q(t,H,r(b32,58)+'.'+r(b32,42),D,'TXT','powershell.exe');
  const p=(t,h,pr,c,pa,id)=>E.push({t,src:'sysmon',id,m:'{host} started {process}: {command}',f:{host:h,process:pr,command:c,parent:pa}});
  p(300,H,'sqlbackup.exe','nightly backup to \\\\backup1\\db','services.exe');p(700,'ws-22','7z.exe','a photos.7z Photos','explorer.exe');p(2200,'srv-web1','powershell.exe','-File C:\\Ops\\restart-check.ps1','svchost.exe');
  p(1104,H,'powershell.exe','-NoProfile -File C:\\ProgramData\\metrics.ps1','w3wp.exe','start');p(1131,H,'7z.exe','a C:\\ProgramData\\m.7z customers.bak','powershell.exe','zip');
  return {
    id:'names',shift:2,hour:2,title:'The longest names in the world',level:'Hard',topic:'DNS',
    alert:'Unusually long DNS names',
    brief:'Computers look up names all day, and nobody pays attention. Tonight some of those names are absurdly long. One source is annoying but honest. The other is carrying something out of the building.',
    know:[['DNS turns names into addresses. It is almost never blocked, so attackers hide data inside the names they look up.','الـ DNS بيحوّل الأسماء لعناوين. محدش تقريبًا بيقفله، عشان كده المهاجمين بيخبّوا داتا جوه الأسماء اللي بيسألوا عنها.'],
          ['Some security products also look up long names, to check files. Compare who asks, how often and with which program.','فيه برامج حماية كمان بتسأل عن أسماء طويلة عشان تفحص الملفات. قارن مين بيسأل، وكام مرة، وبأنهي برنامج.']],
    fields:[['domain','Domain'],['host','Computer'],['type','Type'],['length','Length'],['process','Program'],['src','Source']],
    events:E,
    tasks:[
      {q:'Which domain is receiving the hidden data?',f:'domain',v:D,
       hint:['Count by domain. Then compare which computers ask for each long name.','اعمل count بالـ Domain، وبعدها قارن أنهي أجهزة بتسأل عن كل اسم طويل.'],
       no:{'avcheck.example':'Long names, but every computer asks, and the program is the antivirus checking files.'},noAny:'Those names are short and ordinary.',
       ok:['Only one computer asks for it, every few seconds, with names over 100 characters.','جهاز واحد بس بيسأل عنه، كل كام ثانية، بأسماء أطول من 100 حرف.']},
      {q:'Which computer is sending it?',f:'host',v:H,
       hint:['Show only that domain and count by computer.','اعرض الـ domain ده بس، واعمل count بالـ Computer.'],
       no:{'srv-web1':'It asks for a few TXT records, but short ones, for your own domain.'},noAny:'That computer never asked for the domain.',
       ok:['It is a database server. It has no reason to talk to a metrics site.','ده سيرفر داتابيز. مفيش سبب يخليه يكلم موقع metrics.']},
      {q:'Which line shows what was packed up to be stolen?',line:'zip',
       hint:['Show only that server and the source “sysmon”. Look just before the long names begin.','اعرض السيرفر ده ومصدر sysmon بس، وبص قبل ما الأسماء الطويلة تبدأ.'],
       noLine:'Look for a program on the database server that makes an archive.',
       ok:['A copy of the customer database went into a compressed file.','نسخة من داتابيز العملاء دخلت في ملف مضغوط.']},
      {q:'Which line is the first sign of the break-in?',line:'start',
       hint:['Open the PowerShell line on that server and read “parent”. A web server program should not be starting scripts.','افتح سطر الـ PowerShell على السيرفر ده واقرا parent. برنامج الـ web server المفروض مايشغّلش scripts.'],
       noLine:'Look for the script that started everything on the database server.',
       ok:['The web program w3wp.exe started PowerShell. The way in was probably a web page on this server.','برنامج الويب w3wp.exe هو اللي شغّل PowerShell. غالبًا الدخول كان من صفحة ويب على السيرفر ده.']}],
    verdict:'attack',
    actions:[
      {t:'Isolate srv-db2 but keep it running',ok:1,r:'Good. The leak stops and the evidence stays.'},
      {t:'Block t-metrics.example on your DNS server',ok:1,r:'Good. It also shows you if another computer tries.'},
      {t:'Treat the customer data as stolen and call the incident lead',ok:1,r:'Good. There may be a legal deadline for telling people.'},
      {t:'Examine the web page that started PowerShell',ok:1,r:'Good. If that hole stays open, they will be back tomorrow.'},
      {t:'Block avcheck.example',ok:0,r:'You just stopped the antivirus from checking files.'},
      {t:'Restart srv-db2',ok:0,r:'The script may start again, and what was in memory is gone.'}],
    replay:[[1104,'The web program starts a hidden script.'],[1131,'The customer database is packed into one file.'],[1260,'Pieces of the file begin to leave inside DNS names.'],[2690,'The last pieces leave.']],
    why:['Each lookup carries about 60 bytes, so it takes many of them to steal a file. That is why the volume from one computer matters more than any single name. Long names alone prove nothing: your antivirus uses them too.','كل سؤال DNS بيشيل حوالي 60 بايت، فسرقة ملف محتاجة عدد كبير. عشان كده الكمية من جهاز واحد أهم من أي اسم لوحده. والأسماء الطويلة لوحدها مش دليل، الـ antivirus بتاعك بيستخدمها برضه.'],
    mitre:[['T1071.004','DNS'],['T1560.001','Archive with a utility'],['T1048','Exfiltration over another protocol'],['T1059.001','PowerShell']],
    ask:['How can an attacker steal data through DNS, and how do you detect it?','They encode pieces of a file in the names they look up, and their own DNS server collects them. I look for one computer sending many long, random names to a single domain, often TXT requests, and check which program sends them.']
  };
});
