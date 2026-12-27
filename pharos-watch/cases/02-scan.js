/* Case 2: an approved vulnerability scan. A false positive. All logs are made up. */
FS.add(function(k){
  const E=[],S='10.20.0.30',hosts=['10.20.0.10','10.20.0.11','10.20.0.12','10.20.0.20','10.20.0.21','10.20.0.22'],ports=[21,22,23,25,53,80,110,135,139,143,389,443,445,993,1433,1521,3306,3389,5432,5900,8080,8443];
  const fw=(t,s,d,p,a)=>E.push({t,src:'firewall',m:'{action} tcp {src_ip} > {dst_ip} port {dst_port}',f:{src_ip:s,dst_ip:d,dst_port:p,action:a}});
  const open={'10.20.0.10':[22,80,443],'10.20.0.11':[22,5432],'10.20.0.12':[445,3389],'10.20.0.20':[22,443],'10.20.0.21':[25,993],'10.20.0.22':[22,8443]};
  let t=361;hosts.forEach(h=>{ports.forEach(p=>{fw(t,S,h,p,open[h].includes(p)?'allow':'deny');t+=k.int(0,2)});t+=k.int(60,110)});
  // everyday traffic
  for(let i=0;i<70;i++)fw(k.int(0,3590),'10.20.1.'+k.pick([14,22,31,47]),k.pick(['10.20.0.10','10.20.0.20']),443,'allow');
  // internet background noise
  [[420,23],[1180,3389],[2222,445],[3010,23]].forEach(([a,p])=>fw(a,'198.51.100.'+k.int(20,90),'10.20.0.10',p,'deny'));
  const inv=(t,ip,h,o)=>E.push({t,src:'inventory',m:'{src_ip} is {asset}, owner {owner}',f:{src_ip:ip,asset:h,owner:o}});
  inv(5,'10.20.0.9','mon01','Operations');inv(5,S,'scan01','Security');inv(6,'10.20.1.31','ws-31','Sales');inv(6,'10.20.1.47','ws-47','Finance');
  const chg=(t,c,m,a,s)=>E.push({t,src:'tickets',m:'{ticket} '+m,f:{ticket:c,asset:a,status:s}});
  chg(8,'CHG-2038','closed: scan of the guest network from {asset}, window was yesterday 22:00 to 23:00','scan01','closed');
  chg(9,'CHG-2041','approved: monthly vulnerability scan from {asset}, all servers, window 02:00 to 03:00','scan01','approved');
  chg(9,'CHG-2044','waiting: firewall update on {asset}, not approved yet','fw01','waiting');
  return {
    id:'scan',hour:2,title:'The scan at two in the morning',level:'Easy',topic:'Firewall',
    alert:'Port scan: one address touched 22 ports on 6 servers',
    brief:'Something inside the network is trying every door on every server. It looks exactly like an attacker getting to know the place. Before you wake anyone up, find out who it is.',
    know:[['A port scan checks which services answer on a machine. Attackers do it, and so do security teams.','الـ port scan بيشوف أنهي خدمات بترد على الجهاز. المهاجمين بيعملوه، وفرق الأمن كمان بتعمله.'],
          ['Logs are not the only evidence. The asset list and change tickets count too.','الـ logs مش الدليل الوحيد. قايمة الأجهزة وتذاكر التغييرات دليل برضه.']],
    fields:[['src_ip','From'],['dst_ip','To'],['dst_port','Port'],['action','Action'],['src','Source']],
    events:E,
    tasks:[
      {q:'Which address is scanning?',f:'src_ip',v:S,
       hint:['Count by “From”, then look at the denied connections.','اعمل count بـ From، وبعدها بص على الاتصالات اللي اترفضت.'],
       no:{},noAny:'That address only made ordinary connections. Look for one that touches many ports.',
       ok:['One inside address tried 22 ports on each of six servers.','عنوان من جوه الشبكة جرّب 22 port على كل سيرفر من الستة.']},
      {q:'What is that machine called?',f:'asset',v:'scan01',
       hint:['Search for the address and look at the lines from “inventory”.','ابحث بالعنوان، وبص على السطور اللي جاية من inventory.'],
       no:{mon01:'That is the monitoring server, at 10.20.0.9.',fw01:'That is the firewall itself.'},
       ok:['It is scan01, and the Security team owns it. Interesting, but not proof yet. Attackers love taking over machines like this.','اسمه scan01 وتابع لفريق الأمن. معلومة مهمة، بس لسه مش دليل. المهاجمين بيحبوا يسيطروا على أجهزة زي دي.']},
      {q:'Which ticket covers this scan?',f:'ticket',v:'CHG-2041',
       hint:['Show only the source “tickets”. Compare the time window and the status with what you see.','اعرض مصدر tickets بس، وقارن الوقت والحالة باللي قدامك.'],
       no:{'CHG-2038':'Right machine, wrong night. That window closed yesterday.','CHG-2044':'That one is about the firewall, and nobody has approved it.'},
       ok:['The machine, the targets and the time all match the approval.','الجهاز والأهداف والوقت، التلاتة مطابقين للموافقة.']}],
    verdict:'harmless',
    actions:[
      {t:'Close the alert and note CHG-2041 as the reason',ok:1,r:'Good. The next analyst can see why you closed it.'},
      {t:'Ask for the rule to expect scan01 during approved windows',ok:1,r:'Good. The rule stays useful, and next month’s shift stays quiet.'},
      {t:'Switch the port scan rule off',ok:0,r:'Quiet, but now a real scan would go unnoticed.'},
      {t:'Isolate scan01 from the network',ok:0,r:'You stopped an approved scan. The Security team will want to know why.'},
      {t:'Call the manager at home',ok:0,r:'It is 2 AM and the answer was already in the ticket.'}],
    replay:[[361,'scan01 starts on the first server, inside its window.'],[560,'It moves from server to server, port by port.'],[929,'It finishes. Nobody logged in, and nothing was changed.'],[1200,'You match it to CHG-2041 and close it.']],
    why:['Most alerts in a real SOC are not attacks. The skill is proving that quickly and writing down why. “It is our scanner” is a guess. “It is our scanner, doing what this ticket allows, at this time” is an answer.','أغلب الـ alerts في الـ SOC الحقيقي مش هجمات. الشطارة إنك تثبت ده بسرعة وتكتب السبب. "ده الـ scanner بتاعنا" تخمين. "ده الـ scanner بتاعنا، وبيعمل اللي التذكرة سامحة بيه، وفي وقته" دي إجابة.'],
    mitre:[['T1046','Network service discovery, what the rule was looking for']],
    ask:['How do you decide that an alert is a false positive?','I look for evidence that explains the activity, such as the asset owner and an approved change. I check that the machine, targets and time all match. Then I record the reason and suggest tuning the rule instead of switching it off.']
  };
});
