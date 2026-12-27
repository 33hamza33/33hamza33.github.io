/* Case 8, the boss: ransomware in progress, against the clock. All logs are made up. */
FS.add(function(k){
  const E=[],A='203.0.113.200',S='srv-app1',F='srv-file1',people=['a.hassan','b.karim','e.farid','g.adly','j.magdy','n.wahba','s.badr'];
  const add=(t,src,m,f,id)=>E.push({t,src,m,f,id});
  for(let i=0;i<24;i++)add(k.int(0,3590),'vpn','{user} connected from {src_ip}',{user:k.pick(['a.hassan','g.adly','s.badr']),src_ip:'198.51.100.'+k.int(60,64)});
  for(let i=0;i<60;i++)add(k.int(0,2300),'files','{user} on {host} {action} {file}',{user:'svc_backup',host:'backup1',action:'read',file:'Finance\\'+k.pick(['ledger','payroll','tax','budget'])+'-'+k.int(1,40)+'.xlsx'});
  for(let i=0;i<40;i++)add(k.int(0,3590),'files','{user} on {host} {action} {file}',{user:k.pick(people),host:'ws-'+k.int(10,60),action:k.pick(['read','saved']),file:k.pick(['Menus','Rota','Suppliers'])+'\\'+k.pick(['draft','final','week'])+'-'+k.int(1,30)+'.docx'});
  const p=(t,h,u,c,id)=>add(t,'sysmon','{host} {user} ran {command}',{host:h,user:u,command:c},id);
  p(500,'srv-web1','a.hassan','net stop spooler');p(1300,'ws-14','b.karim','excel.exe rota.xlsx');p(900,'backup1','svc_backup','backup.exe /night');
  add(190,'vpn','{user} connected from {src_ip}',{user:'ext.rami',src_ip:A},'vpn');
  add(372,'sign-in','{user} opened a remote desktop on {host}',{user:'ext.rami',host:S});
  p(660,S,'ext.rami','whoami /groups');p(905,S,'ext.rami','net user helpdesk2 /add /domain','acct');p(921,S,'ext.rami','net group "Domain Admins" helpdesk2 /add /domain');
  add(1010,'sign-in','{user} opened a remote desktop on {host}',{user:'helpdesk2',host:S});
  p(1220,S,'helpdesk2','sc stop AvGuard');p(1510,F,'helpdesk2','vssadmin delete shadows /all /quiet','shadow');p(1532,F,'helpdesk2','wevtutil cl System');
  for(let t=1740,i=0;i<46;i++,t+=k.int(3,8))add(t,'files','{user} on {host} {action} {file}',{user:'helpdesk2',host:S,action:'renamed',file:'Scans\\scan-'+(100+i)+'.pdf.locked'});
  return {
    id:'lock',shift:2,hour:4,boss:1,title:'Before the files lock',level:'Boss',topic:'Live incident',
    live:{sec:480,steps:['Inside','Admin','Backups gone','First files','All files']},
    alert:'LIVE: files on the shared drive are being renamed right now',
    brief:'This one is still happening. Someone is locking files, and every minute costs more of them. Find where it comes from, who is behind it and how they got in, before the bar reaches the end. A right answer buys you time. A wrong one costs it.',
    know:[['Ransomware crews usually spend hours preparing. They take an admin account, stop the antivirus and delete backups, and only then lock the files.','عصابات الـ ransomware غالبًا بتجهز لساعات: بتاخد حساب admin، وتقفل الـ antivirus، وتمسح الـ backups، وبعدها تقفل الملفات.'],
          ['You can pause the clock at any time. You only miss the two badges for beating it.','تقدر توقف الوقت في أي لحظة. الفرق الوحيد إن وسامين السرعة مش هيتحسبوا.']],
    fields:[['host','Computer'],['user','User'],['action','Action'],['command','Command'],['src','Source']],
    events:E,
    tasks:[
      {q:'Which computer is locking the files?',f:'host',v:S,
       hint:['Search for “locked” and look at the computer on each line.','ابحث عن locked، وبص على الجهاز في كل سطر.'],
       no:{backup1:'It reads many files every night. That is the backup, and it never renames any.',[F]:'That is where the files are kept. The changes come from another computer.'},noAny:'That computer is not renaming anything.',
       ok:['srv-app1 is renaming everything in Scans.','جهاز srv-app1 بيغيّر أسماء كل الملفات في Scans.']},
      {q:'Which account is doing it?',f:'user',v:'helpdesk2',
       hint:['Use the same lines, but look at the user.','نفس السطور، بس بص على المستخدم.'],
       no:{svc_backup:'It only reads. That is the nightly backup.','ext.rami':'You are close. That is an earlier step.'},noAny:'That person is not renaming files.',
       ok:['An account that sounds like IT, but it was created tonight.','حساب اسمه شبه الـ IT، بس اتعمل النهارده بالليل.']},
      {q:'Which account did the attacker first come in with?',f:'user',v:'ext.rami',
       hint:['Someone created helpdesk2. Find who, then look at the VPN.','حد هو اللي عمل helpdesk2. اعرف مين، وبعدها بص على الـ VPN.'],
       no:{helpdesk2:'That account did not exist until twelve minutes into the attack.','a.hassan':'a.hassan is the administrator, connecting from a usual address.'},noAny:'That person did nothing unusual tonight.',
       ok:['A contractor’s account, connecting from an address nobody else uses.','حساب متعاقد من بره، ودخل من عنوان محدش تاني بيستخدمه.']},
      {q:'Which line shows them destroying the way back?',line:'shadow',
       hint:['Windows keeps older copies of files, called shadow copies. Look at what helpdesk2 ran on the file server.','ويندوز بيحتفظ بنسخ قديمة من الملفات اسمها shadow copies. بص على اللي helpdesk2 شغّله على سيرفر الملفات.'],
       noLine:'Look for the command that deletes saved copies.',
       ok:['They deleted the built-in copies, so only your real backups are left.','مسحوا النسخ اللي على السيرفر، فمابقاش غير الـ backups الحقيقية.']}],
    verdict:'attack',
    actions:[
      {t:'Isolate srv-app1 and srv-file1 now',ok:1,r:'Good. The locking stops, and the rest of the network is safe.'},
      {t:'Disable helpdesk2 and ext.rami and end their sessions',ok:1,r:'Good. They lose both of the accounts you know about.'},
      {t:'Disconnect the backup server',ok:1,r:'Good. It is the only way back, and they were probably going there next.'},
      {t:'Wake the incident lead',ok:1,r:'Good. This is exactly what the phone number is for.'},
      {t:'Wait for the manager at eight',ok:0,r:'By eight there would be nothing left to save.'},
      {t:'Delete the .locked files',ok:0,r:'Some of them might have been recoverable.'},
      {t:'Pay before it gets worse',ok:0,r:'That is not your decision, and paying guarantees nothing.'}],
    replay:[[190,'ext.rami’s account connects from an unknown address.'],[905,'It creates helpdesk2 and makes it an administrator.'],[1220,'The antivirus is stopped.'],[1510,'The saved copies are deleted.'],[1740,'The locking begins.']],
    why:['The locking is the last step. There were five earlier chances to notice: the strange address, the new admin account, the stopped antivirus, the deleted copies and the cleared log. In a real SOC, catching any one of them ends this story early.','قفل الملفات هو آخر خطوة. كان فيه خمس فرص قبلها: العنوان الغريب، وحساب الـ admin الجديد، ووقف الـ antivirus، ومسح النسخ، ومسح الـ log. في SOC حقيقي، لو مسكت أي واحدة فيهم القصة بتخلص بدري.'],
    mitre:[['T1133','External remote services'],['T1136.002','Create domain account'],['T1562.001','Disable security tools'],['T1490','Inhibit system recovery'],['T1486','Data encrypted for impact']],
    ask:['Ransomware is spreading right now. What are your first steps?','Contain first: isolate the affected computers, disable the accounts being used and protect the backups. I call the incident lead at once. I keep the machines running for evidence where possible, then work backwards to find how they got in.']
  };
});
