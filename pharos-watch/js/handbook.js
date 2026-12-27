/* The handbook: words, event numbers and ports, in English and Arabic. */
{
const W=[
['Alert','A rule noticed something. It is a question, not an answer.','قاعدة لاحظت حاجة. ده سؤال مش إجابة.'],
['ATT&CK','A public list of the methods attackers use, each with a number such as T1110.','قايمة عامة بطرق المهاجمين، ولكل طريقة رقم زي T1110.'],
['Beaconing','Malware contacting its owner on a timer.','برنامج خبيث بيكلم صاحبه كل فترة ثابتة.'],
['Brute force','Trying many passwords until one works.','تجربة passwords كتير لحد ما واحد ينجح.'],
['C2','Command and control: the place malware takes its orders from.','المكان اللي البرنامج الخبيث بياخد منه الأوامر.'],
['Containment','Stopping the damage before you clean up, for example by isolating a computer.','وقف الضرر قبل التنضيف، زي عزل الجهاز.'],
['Domain controller','The Windows server that checks everyone’s passwords. If it falls, everything falls.','السيرفر اللي بيتأكد من passwords كل الناس. لو وقع، كله وقع.'],
['EDR','Software on each computer that records what programs do and can isolate it.','برنامج على كل جهاز بيسجّل البرامج بتعمل إيه، ويقدر يعزل الجهاز.'],
['Escalation','Handing a case to someone more senior, with your evidence.','تسليم القضية لحد أعلى منك، ومعاها الأدلة.'],
['Exfiltration','Data being taken out of the company.','خروج بيانات من الشركة.'],
['False positive','An alert for something harmless.','إنذار على حاجة مالهاش ضرر.'],
['False negative','A real attack with no alert. The dangerous one.','هجوم حقيقي من غير إنذار. وده الأخطر.'],
['Hash','A fingerprint of a file. Change one letter and it is completely different.','بصمة الملف. لو حرف واحد اتغير البصمة كلها بتتغير.'],
['IOC','Indicator of compromise: an address, a hash or a domain linked to an attack.','علامة اختراق: عنوان أو hash أو domain مرتبط بهجوم.'],
['Isolation','Cutting a computer off the network while it stays switched on.','فصل الجهاز عن الشبكة وهو لسه شغال.'],
['Kerberoasting','Asking for service tickets and cracking them offline to get a service password.','طلب تذاكر خدمات وكسرها بره عشان يطلع password الخدمة.'],
['Lateral movement','Going from one computer to the next inside the network.','التنقل من جهاز لجهاز جوه الشبكة.'],
['Least privilege','Giving each account only the rights it needs.','كل حساب ياخد الصلاحيات اللي محتاجها بس.'],
['Lolbin','A real system tool used for an attack, such as certutil.','أداة حقيقية في النظام بتستخدم في هجوم، زي certutil.'],
['MFA fatigue','Sending approval requests until the person gives in.','إرسال طلبات موافقة لحد ما الشخص يزهق ويوافق.'],
['Password spraying','One common password tried on many accounts.','‏password واحد مشهور على حسابات كتير.'],
['Persistence','A way to stay after a restart or a new password.','طريقة للبقاء بعد restart أو تغيير الـ password.'],
['Phishing','A message that tricks someone into giving something away.','رسالة بتخدع حد عشان يدي حاجة.'],
['Playbook','The agreed steps for a type of incident.','الخطوات المتفق عليها لكل نوع حادثة.'],
['Privilege escalation','Turning a small account into a powerful one.','تحويل حساب عادي لحساب بصلاحيات عالية.'],
['Ransomware','Malware that locks files and asks for money.','برنامج بيقفل الملفات ويطلب فلوس.'],
['Shadow copy','Older versions of files that Windows keeps.','نسخ قديمة من الملفات ويندوز بيحتفظ بيها.'],
['SIEM','The system that collects logs from everywhere and lets you search them.','النظام اللي بيجمع الـ logs من كل مكان وبتبحث فيه.'],
['Sigma','An open format for detection rules that works with many SIEMs.','صيغة مفتوحة لكتابة قواعد الكشف بتشتغل مع أنظمة كتير.'],
['SOC','Security operations centre: the team that watches and responds.','الفريق اللي بيراقب وبيستجيب.'],
['SQL injection','A database command hidden inside a web request.','أمر داتابيز مستخبي جوه طلب على موقع.'],
['Supply chain attack','Breaking into a supplier to reach its customers.','اختراق مورّد عشان يوصل لعملاؤه.'],
['Threat intelligence','What others already know about an address, a file or a group.','اللي ناس تانية عارفاه عن عنوان أو ملف أو مجموعة.'],
['Triage','Deciding quickly what matters most.','تحديد الأهم بسرعة.'],
['True positive','An alert for a real problem.','إنذار على مشكلة حقيقية.'],
['Web shell','A page on a web server that runs an attacker’s commands.','صفحة على web server بتشغّل أوامر المهاجم.']];
const EV=[['4624','Successful sign-in','دخول ناجح'],['4625','Failed sign-in','دخول فاشل'],['4672','Sign-in with administrator rights','دخول بصلاحيات admin'],['4688','A program started','برنامج اشتغل'],['4720','An account was created','حساب اتعمل'],['4728','Added to a global security group','إضافة لمجموعة أمنية global'],['4732','Added to a local security group','إضافة لمجموعة أمنية local'],['4740','An account was locked','حساب اتقفل'],['4768','Kerberos sign-in ticket requested','طلب تذكرة دخول Kerberos'],['4769','Kerberos service ticket requested','طلب تذكرة خدمة Kerberos'],['4771','Kerberos wrong password','‏password غلط في Kerberos'],['1102','The security log was cleared','الـ security log اتمسح'],['7045','A service was installed','خدمة اتركبت'],['Sysmon 1','A program started, with its parent','برنامج اشتغل ومين اللي شغّله'],['Sysmon 3','A network connection','اتصال على الشبكة'],['Sysmon 11','A file was created','ملف اتعمل'],['Sysmon 13','A registry value was set','قيمة registry اتغيرت'],['Sysmon 22','A DNS lookup','سؤال DNS']];
const PO=[['22','SSH, remote control of Linux','التحكم في Linux عن بعد'],['25','SMTP, sending email','إرسال الإيميل'],['53','DNS, names to addresses','تحويل الأسماء لعناوين'],['80','HTTP, web without encryption','ويب من غير تشفير'],['88','Kerberos, Windows sign-ins','دخول ويندوز'],['389','LDAP, the company directory','دليل الشركة'],['443','HTTPS, encrypted web','ويب مشفّر'],['445','SMB, shared folders','الفولدرات المشتركة'],['3389','RDP, remote desktop','سطح المكتب عن بعد'],['1433','Microsoft SQL Server','داتابيز Microsoft SQL'],['3306','MySQL','داتابيز MySQL'],['5985','WinRM, remote PowerShell','‏PowerShell عن بعد']];
FS.handbook=()=>{
  const $=i=>document.getElementById(i),S=FS.S,esc=FS.esc;FS.only('handbook');let q='';
  $('handbook').innerHTML='<header class="pg"><a class="logo" href="#">Pharos Watch</a><a class="btn sm" href="#">Back to the harbour</a></header><div class="hb"><h1 tabindex="-1">Handbook</h1><p>The words, event numbers and ports you meet on a shift.</p><div class="row"><input id="hq" type="search" placeholder="Search, for example 4769 or phishing" aria-label="Search the handbook"><span id="hl"></span></div><div id="hr"></div></div>';
  const t=(r,mono)=>'<li><b'+(mono?' class="mono"':'')+'>'+esc(r[0])+'</b><span'+(S.ar?' lang="ar"':'')+'>'+esc(r[S.ar?2:1])+'</span></li>';
  const list=()=>{const f=a=>a.filter(r=>!q||r.join(' ').toLowerCase().includes(q)),a=f(W),b=f(EV),c=f(PO);$('hl').innerHTML=FS.langBar();$('hr').innerHTML=(a.length?'<h2>Words</h2><ul class="gl">'+a.map(r=>t(r)).join('')+'</ul>':'')+(b.length?'<h2>Windows event numbers</h2><ul class="gl">'+b.map(r=>t(r,1)).join('')+'</ul>':'')+(c.length?'<h2>Ports</h2><ul class="gl">'+c.map(r=>t(r,1)).join('')+'</ul>':'')+(a.length+b.length+c.length?'':'<p class="none">Nothing matches that search.</p>')};
  FS.handbookLang=list;$('hq').oninput=e=>{q=e.target.value.trim().toLowerCase();list()};list();
};
}
