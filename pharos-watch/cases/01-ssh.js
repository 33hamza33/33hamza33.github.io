/* Case 1: SSH password guessing. All logs are made up. */
FS.add(function(k){
  const E=[],A='203.0.113.77',H='web01';
  const ssh=(t,m,f,id)=>E.push({t,src:'sshd',m,f:Object.assign({host:H},f),id});
  // monitoring check: noisy, regular, harmless
  for(let t=20;t<3600;t+=60)ssh(t+k.int(0,2),'Connection closed by {src_ip} port {port} [preauth]',{src_ip:'10.20.0.9',port:k.int(40000,60000),result:'closed'});
  // hourly jobs
  [60,960,1860,2760].forEach(t=>E.push({t,src:'cron',m:'({user}) CMD ({command})',f:{host:H,user:'root',command:'/usr/local/bin/rotate-logs'}}));
  // an admin who mistypes once
  ssh(301,'Failed password for {user} from {src_ip} port {port} ssh2',{user:'layla',src_ip:'10.20.0.5',port:50122,result:'failed'});
  ssh(309,'Accepted password for {user} from {src_ip} port {port} ssh2',{user:'layla',src_ip:'10.20.0.5',port:50122,result:'accepted'});
  E.push({t:352,src:'sudo',m:'{user} : TTY=pts/0 ; USER=root ; COMMAND={command}',f:{host:H,user:'layla',command:'/usr/bin/apt update'}});
  // a random internet visitor who gives up
  ['admin','user','guest'].forEach((u,i)=>ssh(610+i*7,'Failed password for invalid user {user} from {src_ip} port {port} ssh2',{user:u,src_ip:'198.51.100.23',port:41200+i,result:'failed'}));
  // the attack
  const users=['root','admin','test','ubuntu','oracle','backup','deploy','postgres'],real={root:1,backup:1};
  let t=740,i=0;
  while(t<1166){const u=users[i%8];ssh(t,'Failed password for '+(real[u]?'':'invalid user ')+'{user} from {src_ip} port {port} ssh2',{user:u,src_ip:A,port:k.int(33000,59000),result:'failed'});t+=k.int(3,6);i++}
  ssh(1171,'Accepted password for {user} from {src_ip} port {port} ssh2',{user:'backup',src_ip:A,port:51544,result:'accepted'},'in');
  ssh(1171,'pam_unix(sshd:session): session opened for user {user}',{user:'backup'});
  E.push({t:1204,src:'sudo',m:'{user} : TTY=pts/1 ; USER=root ; COMMAND={command}',f:{host:H,user:'backup',command:'/usr/bin/id'}});
  E.push({t:1218,src:'sudo',m:'{user} : TTY=pts/1 ; USER=root ; COMMAND={command}',f:{host:H,user:'backup',command:'/usr/bin/cat /etc/passwd'}});
  E.push({t:1247,src:'sudo',id:'key',m:'{user} : TTY=pts/1 ; USER=root ; COMMAND={command}',f:{host:H,user:'backup',command:'/usr/bin/tee -a /root/.ssh/authorized_keys'}});
  ssh(1302,'Disconnected from user {user} {src_ip} port {port}',{user:'backup',src_ip:A,port:51544,result:'closed'});
  return {
    id:'knock',hour:0,title:'Someone keeps knocking',level:'Easy',topic:'Linux logins',
    alert:'Many failed SSH logins on web01',
    brief:'It is midnight at Corniche Foods. A rule fired because one server is refusing a lot of passwords. Find out who is trying, and whether they got in.',
    know:[['A failed login is normal. A hundred in a few minutes is not.','تسجيل دخول فاشل مرة حاجة عادية. مية مرة في كام دقيقة لأ.'],
          ['The question that matters most is whether a success comes after the failures.','أهم سؤال: هل فيه دخول ناجح جه بعد المحاولات الفاشلة؟']],
    fields:[['src_ip','Address'],['user','User'],['result','Result'],['command','Command'],['src','Source']],
    events:E,
    tasks:[
      {q:'Which address is guessing passwords?',f:'src_ip',v:A,
       hint:['Count by address, and look only at failed logins.','اعمل count بالـ Address، وبص على المحاولات الفاشلة بس.'],
       no:{'10.20.0.9':'It is busy, but it never tries a password. It only checks that the server is up.','198.51.100.23':'It tried three times and gave up. Someone else is far busier.','10.20.0.5':'One typo, then a normal login. That is Layla from the IT team.'},
       ok:['One outside address tried about a hundred passwords in seven minutes.','عنوان واحد من بره جرّب حوالي مية password في سبع دقايق.']},
      {q:'Which account did they get into?',f:'user',v:'backup',
       hint:['Show only the attacker’s address, then look for the word Accepted.','اعرض عنوان المهاجم بس، ودوّر على كلمة Accepted.'],
       no:{root:'They tried root many times, but it never worked.',layla:'Layla logged in from an inside address. That was really her.'},
       ok:['The guess for “backup” worked. This is now a break-in, not just an attempt.','تخمين حساب backup نجح. كده بقى اختراق فعلي مش مجرد محاولة.']},
      {q:'Which line shows them making sure they can come back?',line:'key',
       hint:['Look at the commands that “backup” ran after logging in. One of them writes to a file about SSH keys.','بص على الأوامر اللي backup شغّلها بعد الدخول. واحد منهم بيكتب في ملف مفاتيح SSH.'],
       noLine:'Not that one. You need a command that changes the server, not one that only reads from it.',
       ok:['They added their own key for root. Changing the password alone would not keep them out.','ضافوا المفتاح بتاعهم لحساب root. تغيير الـ password لوحده مش هيمنعهم.']}],
    verdict:'attack',
    actions:[
      {t:'Block 203.0.113.77 at the firewall',ok:1,r:'Good. It stops this address, though they could return from another one.'},
      {t:'Lock the backup account and end its sessions',ok:1,r:'Good. The stolen password no longer works.'},
      {t:'Remove the new key from root’s authorized_keys',ok:1,r:'Good. This closes the back door they left.'},
      {t:'Block 10.20.0.9',ok:0,r:'That is your own monitoring. Now nobody would notice if the server went down.'},
      {t:'Lock Layla’s account',ok:0,r:'Layla mistyped once. You just locked out a colleague at midnight.'}],
    replay:[[740,'The guessing starts, a try every few seconds.'],[1171,'The password for “backup” is right. They are in.'],[1204,'They check what they are allowed to do.'],[1247,'They add their own SSH key for root.'],[1302,'They leave, with a way back.']],
    why:['The volume caught your eye, but the success after the failures is what made this serious. Always check what happened next: a break-in with a new key needs a different clean-up from a blocked guess.','الكمية هي اللي لفتت نظرك، لكن الدخول الناجح بعد الفشل هو اللي خلّى الموضوع خطير. دايمًا شوف إيه اللي حصل بعدها: اختراق فيه مفتاح جديد محتاج تنضيف مختلف عن محاولة اتمنعت.'],
    mitre:[['T1110.001','Password guessing'],['T1078','Valid accounts'],['T1098.004','SSH authorized keys']],
    ask:['An alert shows 100 failed logins on a server. What do you check first?','I check whether a success follows the failures from the same address. If it does, I look at what that account did next. If not, I check that the address is blocked and whether it tried other servers.']
  };
});
