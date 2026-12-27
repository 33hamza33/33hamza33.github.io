/* Case 5: a lookalike sender, a stolen password and a hidden mail rule. All logs are made up. */
FS.add(function(k){
  const E=[],GOOD='billing@nilepack.example',FAKE='billing@ni1epack.example',SITE='pay-nilepack.example',V='h.lotfy';
  const people=['a.hassan','b.karim','d.samir','e.farid','g.adly',V,'j.magdy','l.shafik','n.wahba','r.gamal','s.badr','t.anwar'];
  const mail=(t,s,u,j,ip,spf,id)=>E.push({t,src:'mail',id,m:'{sender} to {user}, subject “{subject}”, from {src_ip}, sender check {check}',f:{sender:s,user:u,subject:j,src_ip:ip,check:spf}});
  const web=(t,u,d,p,m,id)=>E.push({t,src:'proxy',id,m:'{user} {method} {domain}{path}',f:{user:u,method:m,domain:d,path:p}});
  for(let i=0;i<50;i++)mail(k.int(0,3590),k.pick(['news@portweek.example','hr@corniche.example','it@corniche.example','orders@deltafish.example']),k.pick(people),k.pick(['Weekly update','Order confirmation','Holiday schedule','Meeting notes']),k.pick(['198.51.100.10','198.51.100.11','10.20.0.21']),'pass');
  for(let i=0;i<9;i++)mail(k.int(0,3590),'club@seaside-rowing.example',k.pick(people),'Training moved to Friday','198.51.100.77','fail');
  [340,1210,2900].forEach((t,i)=>mail(t,GOOD,k.pick(['h.lotfy','e.farid']),'Invoice 44'+(18+i),'198.51.100.30','pass'));
  ['e.farid',V,'l.shafik','s.badr','g.adly'].forEach((u,i)=>mail(1502+i*2,FAKE,u,'Invoice 4419: our bank details changed','203.0.113.90','pass'));
  for(let i=0;i<70;i++)web(k.int(0,3590),k.pick(people),k.pick(['news.example','maps.example','docs.example','nilepack.example']),k.pick(['/','/search','/view','/orders']),k.pick(['GET','GET','GET','POST']));
  web(1571,'e.farid',SITE,'/sign-in','GET');web(1633,V,SITE,'/sign-in','GET');web(1668,V,SITE,'/sign-in','POST','typed');web(1702,'g.adly',SITE,'/sign-in','GET');
  const log=(t,u,ip,id)=>E.push({t,src:'webmail',id,m:'sign-in for {user} from {src_ip}: {result}',f:{user:u,src_ip:ip,result:'success'}});
  for(let i=0;i<26;i++)log(k.int(0,3590),k.pick(people),'10.20.1.'+k.int(10,60));
  log(2015,V,'203.0.113.90','used');
  E.push({t:2071,src:'webmail',id:'rule',m:'{user} added a mail rule: messages containing “bank” go to folder {folder}',f:{user:V,folder:'RSS Feeds',src_ip:'203.0.113.90'}});
  E.push({t:880,src:'webmail',m:'{user} added a mail rule: messages from hr@corniche.example go to folder {folder}',f:{user:'t.anwar',folder:'HR',src_ip:'10.20.1.44'}});
  return {
    id:'invoice',shift:2,hour:22,title:'Almost the right address',level:'Medium',topic:'Email',
    alert:'Two people reported a strange invoice email',
    brief:'A storm is coming in, and so is a message from the packaging supplier. It says their bank details changed. Two colleagues did not like the look of it. Find out what it is and whether anyone fell for it.',
    know:[['A lookalike address swaps one character, such as the letter l for the number 1.','العنوان المتشابه بيبدّل حرف واحد، زي حرف l برقم 1.'],
          ['A sender check that says “pass” only proves who owns the domain. A criminal’s own domain passes too.','لو الـ sender check طلع pass، ده بيثبت مين صاحب الـ domain بس. الـ domain بتاع النصّاب نفسه بينجح برضه.']],
    fields:[['sender','Sender'],['user','User'],['domain','Site'],['src_ip','Address'],['src','Source']],
    events:E,
    tasks:[
      {q:'Which sender address is the fake one?',f:'sender',v:FAKE,
       hint:['Search for “invoice” and read the sender addresses one character at a time.','ابحث عن invoice، واقرا عناوين المرسلين حرف حرف.'],
       no:{[GOOD]:'That is the real supplier. Compare it slowly with the other one.','club@seaside-rowing.example':'It fails the sender check because of a badly set up mailing list. Harmless.'},noAny:'That sender is ordinary. Look at the messages about invoices.',
       ok:['The l in “nilepack” is really a number 1. Five people received it.','حرف l في nilepack هو في الحقيقة رقم 1. وصلت لخمس أشخاص.']},
      {q:'Who typed their password into the fake page?',f:'user',v:V,
       hint:['Opening a page is GET. Sending a form is POST. Look at who did which on the fake site.','فتح الصفحة GET، وإرسال البيانات POST. شوف مين عمل إيه على الموقع المزيف.'],
       no:{'e.farid':'They opened the page and left without typing anything.','g.adly':'They opened the page and left without typing anything.'},noAny:'That person never visited the fake site.',
       ok:['Three people opened the page. Only h.lotfy sent the form.','تلاتة فتحوا الصفحة. h.lotfy بس اللي بعت البيانات.']},
      {q:'Which line shows the stolen password being used?',line:'used',
       hint:['Look at the webmail sign-ins for that person after the form was sent. Compare the addresses.','بص على دخول الشخص ده على الـ webmail بعد ما بعت البيانات، وقارن العناوين.'],
       noLine:'Look for a sign-in that comes from outside the company.',
       ok:['Six minutes later, someone signed in from the address that sent the fake email.','بعدها بست دقايق، حد دخل من نفس العنوان اللي بعت الإيميل المزيف.']},
      {q:'Which line shows the attacker hiding?',line:'rule',
       hint:['The attacker does not want h.lotfy to see replies about bank details.','المهاجم مش عايز h.lotfy يشوف الردود عن بيانات البنك.'],
       noLine:'Look at what was changed in the mailbox after the outside sign-in.',
       ok:['Any message about the bank now goes to a folder nobody reads.','أي رسالة فيها كلمة bank بقت تروح لفولدر محدش بيفتحه.']}],
    verdict:'attack',
    actions:[
      {t:'Reset h.lotfy’s password and end every session',ok:1,r:'Good. The attacker is signed out and can’t return with that password.'},
      {t:'Remove the hidden mail rule',ok:1,r:'Good. Resetting a password does not remove rules, and this one would keep hiding warnings.'},
      {t:'Delete the message from the other inboxes and block its domain',ok:1,r:'Good. Four other people still had it.'},
      {t:'Tell Finance to confirm bank details by phone, on a known number',ok:1,r:'Good. The money is what they came for.'},
      {t:'Block nilepack.example',ok:0,r:'That is the real supplier. Orders stop, and the fake domain still works.'},
      {t:'Reply to the sender and ask who they are',ok:0,r:'You told the attacker that you noticed.'}],
    replay:[[1502,'The fake invoice reaches five people.'],[1668,'h.lotfy types a password into the fake page.'],[2015,'The attacker signs in to the mailbox.'],[2071,'A new rule hides any message about the bank.']],
    why:['This attack is about money, not machines. The mail rule is the detail many analysts miss. If you only reset the password, the rule stays, and Finance never sees the supplier’s real warning.','الهجوم ده هدفه الفلوس مش الأجهزة. الـ mail rule هي التفصيلة اللي ناس كتير بتفوتها. لو غيّرت الـ password بس، الـ rule هتفضل شغالة، والحسابات عمرها ما هتشوف تحذير المورّد الحقيقي.'],
    mitre:[['T1566.002','Spearphishing link'],['T1078','Valid accounts'],['T1564.008','Email hiding rules']],
    ask:['A user says they typed their password into a phishing page. What do you do?','I reset the password and end all sessions, then check sign-ins since that moment for unknown addresses. I look for new mail rules, forwarding and new sign-in devices. Then I find everyone else who got the message and remove it.']
  };
});
