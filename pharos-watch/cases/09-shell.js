/* Case 9: a web shell uploaded as a picture. All logs are made up. */
FS.add(function(k){
  const E=[],A='203.0.113.141',S='/uploads/cat_77.php';
  const w=(t,ip,m,p,s,b,ag,id)=>E.push({t,src:'web',id,m:'{src_ip} {method} {path} answered {status}, {bytes} bytes',f:{src_ip:ip,method:m,path:p,status:String(s),bytes:String(b),agent:ag}});
  const ps=(t,p,u,par,id)=>E.push({t,src:'process',id,m:'web02: {parent} started {command}, as {user}',f:{parent:par,command:p,user:u}});
  const cust=()=>'198.51.100.'+k.int(100,180);
  for(let i=0;i<90;i++)w(k.int(0,3590),cust(),k.pick(['GET','GET','GET','POST']),k.pick(['/','/fish','/fish?sort=price','/basket','/contact','/uploads/logo.png','/uploads/sardine_12.jpg']),200,k.int(900,48000),'Firefox');
  for(let i=0;i<36;i++)w(300+i*4,'198.51.100.9','GET',k.pick(['/wp-login.php','/.env','/admin.php','/phpmyadmin','/old','/backup.zip','/shell.php']),404,312,'curl');
  [200,1400,2600].forEach((t,i)=>w(t,'10.40.0.12','POST','/admin/upload',200,180,'Firefox'));
  w(1480,A,'GET','/contact',200,9100,'Firefox');w(1522,A,'POST','/contact/photo',200,164,'Firefox','up');w(1541,A,'GET','/uploads/cat_77.jpg',404,312,'Firefox');w(1547,A,'GET',S,200,0,'Firefox');
  [[1566,'whoami',41],[1590,'id',88],[1622,'ls /var/www',620],[1700,'cat /var/www/config.php',1840]].forEach(([t,c,b],i)=>{w(t,A,'POST',S,200,b,'Firefox');ps(t,c,'www-data','php-fpm',i===0?'first':i===3?'conf':undefined)});
  for(let t=1790;t<2300;t+=k.int(30,70))w(t,A,'POST',S,200,k.int(40,900),'Firefox');
  [600,1800,3000].forEach(t=>ps(t,'/usr/bin/convert sardine.jpg -resize 800','www-data','php-fpm'));[60,1860].forEach(t=>ps(t,'/usr/local/bin/backup-site','root','cron'));
  return {id:'shell',shift:3,hour:23,title:'A picture of a cat',level:'Medium',topic:'Web server',
    alert:'Unusual program started by the web server on web02',
    brief:'Customers can now send a photo with their fish order. Marketing loves it. A minute ago the web server started running commands that have nothing to do with fish.',
    know:[['A web shell is a small page that runs whatever command its visitor sends. Attackers plant one and use the website as a remote control.','الـ web shell صفحة صغيرة بتشغّل أي أمر يبعته اللي فاتحها. المهاجم بيزرعها ويستخدم الموقع كأنه ريموت.'],
      ['A 404 answer means “not found”. A 200 means it worked. Noisy visitors usually collect 404s.','الرد 404 معناه "مش موجود"، و200 معناه نجح. الزوار المزعجين غالبًا بياخدوا 404.']],
    fields:[['src_ip','Address'],['path','Page'],['status','Answer'],['command','Command'],['src','Source']],events:E,
    tasks:[
      {q:'Which page is the attacker using as a remote control?',f:'path',v:S,hint:['Pictures end in .jpg or .png. Look for something else inside /uploads.','الصور بتنتهي بـ .jpg أو .png. دوّر على حاجة تانية جوه /uploads.'],no:{'/shell.php':'Someone asked for it, but the answer was 404. It does not exist.','/admin/upload':'That is the staff upload page, used from inside.','/contact/photo':'That is how it got in. Which page do they use now?'},noAny:'That page behaves normally.',ok:['A “photo” that is really a program. The server runs it on request.','"صورة" هي في الحقيقة برنامج، والسيرفر بيشغّله لما حد يطلبه.']},
      {q:'Which address is behind it?',f:'src_ip',v:A,hint:['Show only that page and see who asks for it.','اعرض الصفحة دي بس، وشوف مين بيطلبها.'],no:{'198.51.100.9':'Very noisy, but every request got a 404. It found nothing.','10.40.0.12':'That is Marketing, uploading pictures the normal way.'},noAny:'That is a customer buying fish.',ok:['One visitor, who also sent the “photo” through the contact form.','زائر واحد، وهو نفسه اللي بعت "الصورة" من صفحة التواصل.']},
      {q:'Which line shows them reading the site’s passwords?',line:'conf',hint:['Look at the commands started by php-fpm. Which file would hold a database password?','بص على الأوامر اللي php-fpm شغّلها. أنهي ملف ممكن يكون فيه password الداتابيز؟'],noLine:'Look for a command that opens a settings file.',ok:['config.php holds the database password. Treat it as stolen.','ملف config.php فيه password الداتابيز. اعتبره اتسرق.']}],
    verdict:'attack',
    actions:[{t:'Isolate web02, keeping a copy of the shell',ok:1,r:'Good. They lose control, and you keep the evidence.'},{t:'Change the database password in config.php',ok:1,r:'Good. They have read the old one.'},{t:'Stop the upload folder from running programs',ok:1,r:'Good. Now a fake picture is only a broken picture.'},{t:'Block 198.51.100.9 and close the case',ok:0,r:'You blocked the noisy one, who found nothing. The quiet one is still inside.'},{t:'Delete cat_77.php and carry on',ok:0,r:'They still have the database password, and the form still accepts programs.'}],
    replay:[[300,'A noisy visitor tries 36 doors. All are closed.'],[1522,'A quieter one sends a “photo” with an order.'],[1566,'The photo runs its first command.'],[1700,'It reads the site’s settings, passwords included.']],
    why:['The scanner made 36 requests and got nothing. The attacker needed one. Volume shows you who is loud, not who is dangerous. A web server that starts a shell command is one of the strongest signals you will ever get.','الـ scanner عمل 36 طلب ومخدش حاجة، والمهاجم احتاج طلب واحد. الكمية بتوريك مين صوته عالي، مش مين خطير. لما web server يشغّل أوامر، دي من أقوى الإشارات اللي ممكن تشوفها.'],
    mitre:[['T1190','Exploit public-facing application'],['T1505.003','Web shell'],['T1552.001','Credentials in files']],
    ask:['What is a web shell, and how would you detect one?','It is a script on a web server that runs commands sent by a visitor. I look for the web server process starting shells or system tools, for scripts in upload folders, and for one address repeatedly posting to a page nobody else visits.'],
    note:'Marketing opened photo uploads today. They got 200 fish and one cat. Nobody ordered a cat.',
    look:{[A]:['odd','A home connection abroad. No reports.'],'198.51.100.9':['bad','A known scanner. Knocks on every site on the internet.'],[S]:['bad','A .php file in a folder for pictures.'],'www-data':['ok','The account the website runs as.']},call:{'www-data':'It is the website. It says 404.',root:'There is no person called root. If there were, they would be very tired.'},
    after:['web02 is rebuilt by lunch, and uploads now accept pictures of fish only.','A week later the customer database is online, with a picture of a cat as its cover.'],
    rule:{brief:'The test logs add a picture tool that the website uses all day, and a customer who clicks a lot.',
      test:[].concat([1,2,3,4].map(i=>({t:500+i*200,src:'process',m:'web02: {parent} started {command}, as {user}',f:{parent:'php-fpm',command:'/usr/bin/convert tuna.jpg -resize 800',user:'www-data'}}))),
      core:e=>e.src==='process'&&/^(whoami|id|ls|cat)/.test(e.f.command),evil:e=>e.f.src_ip===A||(e.src==='process'&&/^(whoami|id|ls|cat)/.test(e.f.command)),opts:[
      {t:'A program is started by the web server',y:'ParentImage: php-fpm',k:e=>e.f.parent==='php-fpm'},{t:'The program is not the picture tool',y:'not: Image /usr/bin/convert',k:e=>e.src==='process'&&!/convert/.test(e.f.command)},{t:'The page answered 404',y:'status: 404',k:e=>e.f.status==='404'},{t:'It runs as www-data',y:'User: www-data',k:e=>e.f.user==='www-data'},{t:'It runs as root',y:'User: root',k:e=>e.f.user==='root'}]}
  };
});
