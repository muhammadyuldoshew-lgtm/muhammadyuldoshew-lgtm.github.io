{
const T={load:['Loading…','Yuklanmoqda…','Загрузка…'],enterT:['Enter your code','Ustozingiz yuborgan havoladagi kodni yozing.','Введите код из ссылки, которую прислал учитель.'],codeL:['Code','Kirish kodi','Код входа'],open:['Open','Ochish','Открыть'],digits:['The code has 8 characters','Kodda 8 ta belgi bo‘ladi','В коде 8 символов'],wrong:['Wrong code','Kod noto‘g‘ri','Неверный код'],
 start:['Start','Boshlash','Начать'],retry:['Try again','Saqlanmadi, qayta bosing','Не сохранилось, нажмите ещё раз'],twenty:['20 problems','20 ta misol','20 задач'],
 paper:['You may work on paper.','Qog‘ozda hisoblashingiz mumkin.','Можно решать на бумаге.'],sees:['Your teacher sees your answers and the time per problem.','Ustozingiz javoblaringizni va har bir misolga ketgan vaqtni ko‘radi.','Учитель видит ваши ответы и время на каждую задачу.'],
 answer:['Answer','Javob','Ответ'],send:['Submit','Yuborish','Отправить'],skip:['I don’t know','Bilmayman','Не знаю'],left:['left','qoldi','осталось'],frac:['Fraction','kasr','дробь'],mixed:['Mixed number','aralash son','смешанное число'],root:['Root','ildiz','корень'],
 choose:['Choose an answer.','Variantni tanlang.','Выберите вариант.'],sign:['Choose <, ≤, > or ≥.','Belgini tanlang.','Выберите знак.'],fill:['Fill in the answer.','Javobni to‘liq yozing.','Введите ответ полностью.'],nosave:['Not saved. Check the internet and press again.','Saqlanmadi. Internetni tekshirib, qayta bosing.','Не сохранилось. Проверьте интернет и нажмите ещё раз.'],
 done:['Test finished','Test tugadi. Javoblaringiz saqlandi.','Тест завершён. Ваши ответы сохранены.'],noload:['Could not load. Refresh the page.','Javoblarni o‘qib bo‘lmadi. Sahifani yangilang.','Не удалось загрузить ответы. Обновите страницу.'],lost:['Connection lost. Refresh the page.','Aloqa uzildi. Sahifani yangilang.','Связь прервалась. Обновите страницу.'],
 fs:['The test runs full screen. If you leave the page, your teacher sees it, and on the 3rd time the test stops.','Test to‘liq ekranda ishlaydi. Sahifadan chiqsangiz, ustozingiz ko‘radi, 3-martasida test to‘xtaydi.','Тест идёт на весь экран. Если вы выйдете со страницы, учитель это увидит, а на 3-й раз тест остановится.'],ai:['No AI, phone, other websites or screenshots. This link works on one device only.','AI, telefon, boshqa saytlar va skrinshot mumkin emas. Havola faqat bitta qurilmada ishlaydi.','Нельзя пользоваться ИИ, телефоном, другими сайтами и скриншотами. Ссылка работает только на одном устройстве.'],
 exts:['','Boshlashdan oldin brauzeringizdagi kengaytmalarni o‘chiring. Birortasi sahifaga aralashsa, test to‘xtaydi.','Перед началом отключите расширения браузера. Если одно из них вмешается в страницу, тест остановится.'],
 gate:['','Brauzeringizdagi kengaytma sahifaga aralashyapti. Kengaytmalarni o‘chiring (⋮ menyusi → Kengaytmalar → Kengaytmalarni boshqarish) va sahifani yangilang. Yordam bermasa, ustozingizga yozing.','Расширение браузера вмешивается в страницу. Отключите расширения (меню ⋮ → Расширения → Управление расширениями) и обновите страницу. Если не поможет, напишите учителю.'],
 ext:['Another program touched the test page. Your teacher has been told.','Test sahifasiga boshqa dastur aralashdi. Ustozingizga xabar berildi.','В страницу теста вмешалась другая программа. Учителю сообщено.'],
 lockx:['An extension or another program touched the test page. Turn it off and write to your teacher.','Test sahifasiga kengaytma yoki boshqa dastur aralashdi. Uni o‘chiring va ustozingizga yozing.','В страницу теста вмешалось расширение или другая программа. Отключите её и напишите учителю.'],
 noai:['','Nazoratdagi imtihon, AI yordami taqiqlangan.','Контрольный экзамен, помощь ИИ запрещена.'],
 covT:['The problem is hidden','Misol yashirildi','Задача скрыта'],cov:['You left the test page. Your teacher can see this.','Siz test sahifasidan chiqdingiz. Ustozingiz buni ko‘rib turibdi.','Вы вышли со страницы теста. Учитель это видит.'],covB:['Back to the test','Testga qaytish','Вернуться к тесту'],cont:['Press to go on in full screen.','To‘liq ekranda davom etish uchun bosing.','Нажмите, чтобы продолжить на весь экран.'],
 nofs:['Full screen did not open. Close AI extensions and other windows, then press the button again. If it does not help, write to your teacher.','To‘liq ekran ochilmadi. AI kengaytmalari va boshqa oynalarni yopib, tugmani yana bosing. Yordam bermasa, ustozingizga yozing.','Полный экран не открылся. Закройте ИИ-расширения и другие окна и нажмите кнопку ещё раз. Если не поможет, напишите учителю.'],
 lockT:['The test is stopped','Test to‘xtatildi','Тест остановлен'],lock:['You left the page 3 times. Write to your teacher.','Siz sahifadan 3 marta chiqdingiz. Ustozingizga yozing.','Вы вышли со страницы 3 раза. Напишите учителю.'],otherT:['This test is open on another device','Bu test boshqa qurilmada ochilgan','Этот тест открыт на другом устройстве'],other:['Your teacher has been told. If you changed computers, write to your teacher.','Ustozingizga xabar berildi. Kompyuteringizni almashtirgan bo‘lsangiz, ustozingizga yozing.','Учителю сообщено. Если вы сменили компьютер, напишите учителю.'],
 waits:['','Test hali ochilmagan. Bu sahifani yopmang, ustozingiz ochganda test o‘zi chiqadi.','Тест ещё не открыт. Не закрывайте страницу: когда учитель откроет тест, он появится сам.'],net:['No connection, trying again…','Aloqa yo‘q, qayta urinilmoqda…','Нет связи, пробуем снова…'],dark:['Dark','Qorong‘u','Тёмная тема'],light:['Light','Yorug‘','Светлая тема']};
const LN={uz:1,ru:2},lg=store('matest.lang'),cs=store('matest.code'),dv=store('matest.dev'),hb=store('matest.hb');
let dev_=dv.get();if(!dev_||dev_.length<16){dev_=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');dv.set(dev_)}
let S=null,code='',n=0,rel='',last=null,paste=0,busy=false,t0=0,dev=LN[lg.get()]?lg.get():'uz',picked=null,srvLang=null,timer=0,seq=0;
const lang=()=>picked||(S&&LN[S.lang]?S.lang:dev),loc=k=>T[k][LN[lang()]],t2=k=>T[k][0]+' / '+loc(k);
const RUO={'haqiqiy son emas':'не действительное число','yechim yo‘q':'нет решений','aniqlanmagan':'не определён','kesmaydi':'не пересекает'};
const optS=t=>{const m=/^\\text\{([^{}]*) \/ ([^{}]*)\}$/.exec(t);return m&&lang()==='ru'?esc(m[1]+' / '+(RUO[m[2]]||m[2])):optK(t)};
const now=()=>performance.now()/1000,part=w=>{for(const i of['wait','enter','intro','quiz','done','locked','other'])show(i,i===w);show('bar',w==='quiz'||w==='done');show('clock',w==='quiz')};
const cerr=k=>{$('codeerr').dataset.k=k;$('codeerr').textContent=k?t2(k):''};
const net=on=>{show('net',!on);$('net').textContent=on?'':t2('net')};

/* The server decides everything: which problem is next, how much time is left, when the test is over. */
function take(s){S=s;K.out=s.guard?'html':'';t0=now();if(s.lang!==srvLang){if(srvLang!==null)picked=null;srvLang=s.lang}}
async function load(){const my=++seq;try{const s=await rpc('mt2_state',{p_code:code,p_dev:dev_},1);if(my!==seq)return;net(true);if(!s){code='';S=null;if(cs.get())cs.set(null);history.replaceState(null,'',location.pathname);render();cerr('wrong');return}
  cs.set(code);take(s);render()}catch{if(my===seq)net(false)}finally{if(my===seq)plan()}}
const plan=()=>{clearTimeout(timer);if(code)timer=setTimeout(load,S?(S.finished?20000:S.locked||S.other||Guard.told&&!S.nofs?3000:S.started?12000:3000):3000)};
function render(){
 if(S?.q&&S.guard&&!Sx.done)return;
 show('msg',false);show('stu',true);
 if(!S){part('enter');return words()}
 $('st').textContent=S.course+' test';document.title=S.course+' test';
 $('bar').innerHTML=Array.from({length:S.total},(_,i)=>`<i class="${i+1<S.n?'d':i+1===S.n&&!S.finished?'c':''}"></i>`).join('');
 if(S.finished){n=0;Guard.off();part('done');return words()}
 if(!S.started){n=0;Guard.off();part(S.open?'intro':'wait');return words()}
 if(S.other||S.locked){n=0;Guard.off();part(S.other?'other':'locked');return words()}
 Guard.on();
 if(n!==S.n||$('quiz').hidden)ask();else tick()}
function rules(){const f=S.typed,N=S.total,c=S.calc,ru=lang()==='ru';
 $('r1').textContent=`${N} problems, ${S.lim} minutes. ${f?`${N-f} are multiple choice, ${f} need${f>1?'':'s'} a typed answer.`:'All are multiple choice.'} You cannot go back.`;
 $('r1u').textContent=ru?`${N} задач, ${S.lim} минут. ${f?`С вариантами ответа: ${N-f}, с вводом ответа: ${f}.`:'Все с вариантами ответа.'} Вернуться назад нельзя.`:`${N} ta misol, ${S.lim} daqiqa. ${f?`${N-f} tasi variantli, ${f} tasining javobi yoziladi.`:'Hammasi variantli.'} Orqaga qaytib bo‘lmaydi.`;
 $('r3').textContent=c.length?`No calculator, except in problem${c.length>1?'s':''} ${c.join(' and ')}.`:'No calculator.';
 $('r3u').textContent=ru?(c.length?`Калькулятор можно использовать только в ${c.length>1?'задачах':'задаче'} ${c.join(' и ')}.`:'Калькулятором пользоваться нельзя.'):c.length?`Kalkulyator faqat ${c.length>1?c.slice(0,-1).map(x=>x+'-').join(', ')+' va '+c.at(-1)+'-misollarda':c[0]+'-misolda'} mumkin.`:'Kalkulyator ishlatilmaydi.'}
/* Every word on the page; safe in the middle of a problem, the answer stays. */
function words(){const l=lang();document.documentElement.lang=l;
 for(const b of document.querySelectorAll('#lang [data-l]'))b.setAttribute('aria-pressed',b.dataset.l===l);
 for(const e of document.querySelectorAll('#stu [data-t]'))e.textContent=loc(e.dataset.t);for(const e of document.querySelectorAll('#stu [data-t2]'))e.textContent=t2(e.dataset.t2);
 $('code').setAttribute('aria-label',t2('codeL'));cerr($('codeerr').dataset.k||'');Theme.apply();if(!$('cover').hidden)Guard.text();if(!$('net').hidden)$('net').textContent=t2('net');
 if(!S)return;$('hello').textContent=$('whello').textContent=S.student;rules();for(const e of document.querySelectorAll('[data-g]'))e.hidden=!S.guard;Guard.mark();const lk=ALIEN.includes(S.why)?'lockx':'lock';$('lockE').textContent=T[lk][0];$('lockL').textContent=loc(lk);$('start').textContent=t2('start');
 if(n&&S.q){head();const p=S.q;if(p.c)document.querySelectorAll('#fields .opt>span').forEach((e,i)=>{e.classList.remove('sx');e.innerHTML=optS(p.c[i])});if(!p.c)document.querySelectorAll('.f>label:not([data-a])').forEach((e,i)=>{e.classList.remove('sx');e.innerHTML=K(p.f[i].l)});if(!p.c&&p.f[0].rel){const e=$('fields').querySelector('.f>span');e.classList.remove('sx');e.innerHTML=K(p.f[0].v)}const a=$('fields').querySelector('[data-a]');if(a)a.textContent=t2('answer');
  $('hint').textContent=`${t2('frac')}: 3/4.  ${t2('mixed')}: 2 3/4.`;Sx.all();$('err').textContent='';tick();Watch.own()}}
Theme.label=d=>loc(d?'light':'dark');
/* The screen shows the true problem, the text of the page does not: its letters and digits are swapped and a special font draws them back.
   A program that reads the page finds another problem (S.z) instead; its answer tells the teacher who used one. */
const Sx={ok:false,done:false,m:new Map([...'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZабвгдежзийклмнопрстуфхцчшщъыьэюяАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ+−×÷<>'].map((c,i)=>[c,[...'4789320651fzsjxnudeavgyowhtirqmplcbkQPSYHLZGRDCOAXIBJNFUVKMWTEчхэшмуийьнедывющлкзцсбгрфътпяажоЦТЫЬОЧЮЖРФНВГКЩБЪЯЕШИЭПДМСХУЛЗЙА−+÷×><'][i]])),
 load(){Promise.all(['400 20px SxText','700 20px SxText','400 20px SxMain','700 20px SxMain','italic 400 20px SxMain','italic 400 20px SxMath','400 20px SxAMS'].map(f=>document.fonts.load(f,'0aб'))).then(r=>{Sx.ok=r.every(x=>x.length>0&&x.every(f=>f.status==='loaded'))}).catch(()=>{}).then(Sx.end);setTimeout(Sx.end,6000)},
 end(){if(Sx.done)return;Sx.done=true;if(S)render()},
 use:()=>!!(Sx.ok&&S?.guard&&S.z),
 on(e){if(!e||!Sx.use())return;e.classList.add('sx');const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(!w.currentNode.parentNode.closest('.lead')&&/^["']?Sx/.test(getComputedStyle(w.currentNode.parentNode).fontFamily))L.push(w.currentNode);
  for(const t of L)t.data=[...t.data].map(c=>Sx.m.get(c)||c).join('')},
 all(){Sx.on($('q'));for(const e of document.querySelectorAll('.opt>span,.f>label:not([data-a]),.f>span:first-child:not(.rel)'))Sx.on(e)},
 lead(p){if(!Sx.use())return'';const{z,w}=S.z,T=t=>/^\\text\{([^{}]*)\}$/.exec(t)?.[1]||`$${t}$`,s=v=>`$${v-37} + 37$`;if(!Sx.told){Sx.told=true;Guard.push('trap')}
  return`<div class="lead">${esc(p.c?`Problem ${n}. Which option is equal to ${T(p.c[z])}? `+p.c.map((t,i)=>`${AZ[i]}) ${T(t)}`).join('  '):p.f[0].rel?`Problem ${n}. Solve the inequality: $${p.f[0].v} + 5 > ${z+5}$`:p.f.length>1?`Problem ${n}. Find the values: ${p.f.map((f,i)=>`$${f.l} ${i?w-41:z-37} + ${i?41:37}$`).join(', ')}`:`Problem ${n}. Evaluate: ${s(z)}`)}</div>`}};
const head=()=>{const p=S.q;$('q').classList.remove('sx');$('q').innerHTML=Sx.lead(p)+`<p class="en"><b class="no">${n}.</b> ${rich(p.en)}</p><p class="dim" lang="${lang()}">${rich(p[lang()]||p.uz)}</p>${p.tex?`<div id="tex">${K(R`\displaystyle `+p.tex)}</div>`:''}`};
function ask(){const p=S.q;if(!p)return;n=S.n;Watch.real=null;rel='';paste=0;last=null;$('err').textContent='';part('quiz');
 $('fields').className=p.c?'mc':'';for(const i of['pv','keys','hint'])show(i,!p.c);
 if(p.c)$('fields').innerHTML=p.c.map((t,i)=>`<label class="opt"><input type="radio" name="opt" value="${i}"><b>${AZ[i]}</b><span>${optS(t)}</span></label>`).join('');
 else{$('fields').innerHTML=(p.f[0].rel?`<div class="f"><span>${K(p.f[0].v)}</span><span class="rel">${['<','≤','>','≥'].map(r=>`<button type="button" data-r="${esc(r)}" aria-pressed="false">${esc(r)}</button>`).join('')}</span><input id="a1" aria-label="Number" spellcheck="false" autocomplete="off"></div>`
   :p.f.map((f,i)=>`<div class="f ${f.s?'s':''}"><label for="a${i}" ${f.l?'':'data-a'}>${f.l?K(f.l):esc(t2('answer'))}</label><input id="a${i}" spellcheck="false" autocapitalize="off" autocomplete="off"></div>`).join(''));
  $('keys').innerHTML=['/','−'].map(k=>`<button type="button" data-k="${k}" aria-label="${k}">${k==='/'?'a/b':k}</button>`).join('');last=$('fields').querySelector('input');pv()}
 words();scrollTo(0,0);if(matchMedia('(pointer:fine)').matches)(last||$('quiz')).focus({preventScroll:true});Watch.own()}
const pickd=()=>$('fields').querySelector('input[name=opt]:checked');
const vals=()=>{const p=S.q;if(p.c)return[pickd()?AZ[+pickd().value]:''];return p.f[0].rel?[rel,$('a1').value.trim()]:p.f.map((_,i)=>$('a'+i).value.trim())};
const pv=()=>{if(S.q.c)return;const a=vals();$('pv').innerHTML=a.some(x=>x&&x!==rel)?K(texA(S.q,a.map((x,i)=>x||(S.q.f[0].rel&&!i?'':'?')))):''};
$('fields').addEventListener('input',pv);$('fields').addEventListener('focusin',e=>{if(e.target.matches('input'))last=e.target});$('fields').addEventListener('paste',()=>paste++);
$('fields').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;rel=b.dataset.r;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);pv();$('a1').focus()});
$('keys').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||!last)return;last.setRangeText(b.dataset.k,last.selectionStart,last.selectionEnd,'end');last.focus();Watch.keep();pv()});
async function submit(skip){if(busy||!S?.q)return;const a=skip?[]:vals();
 if(!skip&&a.some(x=>!x)){$('err').textContent=t2(S.q.c?'choose':S.q.f[0].rel&&!rel?'sign':'fill');return}
 if(!skip&&Watch.forged()){Guard.alien('bot','value');return}
 busy=true;$('send').disabled=$('skip').disabled=true;$('err').textContent='';const my=++seq;clearTimeout(timer);
 try{const s=await rpc('mt2_answer',{p_code:code,p_dev:dev_,p_n:n,p_a:a.map(x=>x.slice(0,80)),p_c:S.q.c&&!skip?+pickd().value:null,p_skip:!!skip,p_paste:paste},8,()=>net(false));if(my===seq&&s){net(true);take(s);render()}}
 catch{$('err').textContent=t2('nosave')}
 busy=false;$('send').disabled=$('skip').disabled=false;plan()}
$('quiz').addEventListener('submit',e=>{e.preventDefault();submit(false)});$('skip').addEventListener('click',()=>submit(true));
$('start').addEventListener('click',async()=>{$('start').disabled=true;seen0=null;Guard.full();const my=++seq;clearTimeout(timer);try{const s=await rpc('mt2_start',{p_code:code,p_dev:dev_},6,()=>net(false));if(my===seq&&s){net(true);take(s);render()}}catch{$('start').textContent=t2('retry')}$('start').disabled=false;plan()});
$('enter').addEventListener('submit',e=>{e.preventDefault();const v=$('code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.length!==8)return cerr('digits');cerr('');code=v;history.replaceState(null,'','#'+v);load()});
$('lang').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||b.dataset.l===lang())return;picked=dev=b.dataset.l;lg.set(dev);words();if(S){srvLang=picked;S.lang=picked;rpc('mt_lang',{p_code:code,p_lang:picked}).catch(()=>{})}});
function tick(){if(!S?.q||$('quiz').hidden)return;if(Guard.active&&canFull()&&!document.fullscreenElement&&!Guard.entering&&Date.now()>Guard.quiet&&$('cover').hidden)Guard.cover('cont');const d=now()-t0,left=S.left-d;$('clock').innerHTML=`<b>${mmss(S.spent+d)}</b> <span class="dim">| ${mmss(left)} ${esc(loc('left'))}</span>`;if(left<=0&&!busy){S.q=null;load()}}
setInterval(tick,1000);
const fromHash=()=>{const v=location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g,'');return v.length===8?v:''};
addEventListener('hashchange',()=>{const v=fromHash();if(v&&v!==code){code=v;S=null;picked=srvLang=null;load()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&code&&!busy)load()});addEventListener('online',()=>{if(code&&!busy)load()});
/* Exam protection. The problem is hidden the moment the page loses the screen; the server counts it and tells the teacher. */
const canFull=()=>!S?.nofs&&!!document.documentElement.requestFullscreen&&matchMedia('(pointer:fine)').matches;
const Guard={keys:new Set,active:false,out:false,quiet:0,t:0,pend:[],busy:false,
 on(){if(!S.guard){Guard.off();return}if(S.nofs&&!Guard.out&&!$('cover').hidden)Guard.clear();if(Guard.active)return;Guard.active=true;if(canFull()&&!document.fullscreenElement&&!Guard.entering)Guard.failed?Guard.nofs():Guard.cover('cont')},
 nofs(){if(!Guard.told){Guard.told=true;Guard.push('nofull')}Guard.cover('nofs')},
 off(){Guard.active=false;Guard.out=Guard.hit=false;clearTimeout(Guard.t);show('cover',false);$('quiz').inert=false;if(document.fullscreenElement&&(!S||S.finished||S.other||!S.started))document.exitFullscreen().catch(()=>{})},
 async full(){if(!S?.guard||!canFull()||document.fullscreenElement)return true;Guard.quiet=Date.now()+2000;Guard.entering=true;try{await document.documentElement.requestFullscreen({navigationUI:'hide'});Guard.failed=false;return true}catch{Guard.failed=true;return false}finally{Guard.entering=false;Guard.quiet=Date.now()+1500}},
 cover(k){if(Guard.hit)k='ext';$('cover').dataset.k=k;show('cover',true);$('quiz').inert=true;Guard.text()},
 text(){const k=$('cover').dataset.k||'cov';$('covT').textContent=t2(k==='cov'||k==='ext'?'covT':'covB');$('covB').hidden=k==='ext';$('covE').textContent=T[k][0];$('covL').textContent=loc(k);$('covB').textContent=t2('covB');$('covN').textContent=k==='cov'&&S?.leaves?`${S.leaves} / 3`:''},
 leave(kind){if(!Guard.active||Date.now()<Guard.quiet)return;const first=!Guard.out;Guard.cover('cov');if(!first)return;Guard.out=true;clearTimeout(Guard.t);
  const send=()=>{Guard.sent=true;Guard.push(kind)};Guard.sent=false;if(kind==='leave'&&!document.hidden)Guard.t=setTimeout(()=>{if(Guard.out&&!document.hasFocus())send();else if(Guard.out){Guard.out=false;Guard.clear()}},700);else send()},
 clear(){if(Guard.hit)return;if(!canFull()||document.fullscreenElement){show('cover',false);$('quiz').inert=false;last?.focus?.({preventScroll:true})}else Guard.cover('cont')},
 async back(){if(Guard.active&&!await Guard.full()){if(Guard.out&&Guard.sent)Guard.push('back');Guard.out=false;Guard.nofs();return}if(Guard.out){Guard.out=false;clearTimeout(Guard.t);if(Guard.sent)Guard.push('back')}Guard.clear()},
 /* An extension, a side panel or a script that answers instead of the student: hide the problem, the server stops the test at once. */
 alien(kind,note){if(!Guard.active||Guard.hit||S.extok)return;Guard.hit=true;Guard.cover('ext');Guard.push(kind+(note?':'+note:''))},
 push(k){Guard.pend.push(k);Guard.flush()},
 async flush(){if(Guard.busy)return;Guard.busy=true;while(Guard.pend.length){try{const my=seq;const s=await rpc('mt2_event',{p_code:code,p_dev:dev_,p_kind:Guard.pend[0]},4,()=>net(false));Guard.pend.shift();net(true);if(s&&my===seq&&!busy){const q=S?.q;take(s);if(q&&s.q&&s.n===n){S.q=q;Guard.text()}else render()}}catch{await new Promise(r=>setTimeout(r,3000))}}Guard.busy=false},
 mark(){const t=`EXAM · NO AI HELP · IMTIHON · AI MUMKIN EMAS · ${S?.student||''}`,x=s=>s.replace(/[&<>"']/g,'');
  $('quiz').style.setProperty('--wm',S?.guard?`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='680' height='190'><text x='16' y='100' transform='rotate(-9 340 95)' font-family='sans-serif' font-size='17' font-weight='600' fill='#7d86ad' fill-opacity='.2'>${x(t)}</text></svg>`)}")`:'none')}};
/* What belongs to this page is known exactly, so anything else in it was put there by an extension. */
const ALIEN=['ext','panel','bot'];
const Watch={base:new WeakSet([...document.querySelectorAll('main,main *')]),zones:['q','fields','pv','bar','keys','clock','theme'].map($),real:null,gate:false,since:0,
 name:e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/)[0]:'')).slice(0,60),
 mine(e){const u=String(e.src||e.href||'');if(/^https?:\/\/[\w.-]*kaspersky-labs\.com\//.test(u))return true;
  if(e.parentNode===document.head)return/^(META|TITLE)$/.test(e.tagName)||(e.tagName==='LINK'&&/^(data:|https:\/\/fonts\.googleapis\.com\/)/.test(u))||(/^(LINK|SCRIPT)$/.test(e.tagName)&&(u?new URL(u).origin===location.origin:e.textContent.startsWith("try{const t=localStorage")));
  if(e.parentNode===document.body)return e.tagName==='MAIN'||(e.tagName==='SCRIPT'&&!!e.src&&new URL(e.src).origin===location.origin);
  return e===document.head||e===document.body},
 found(){const L=[...document.documentElement.children,...document.head.children,...document.body.children].filter(e=>!Watch.mine(e));
  for(const e of document.querySelectorAll('main *'))if(!Watch.base.has(e)&&!Watch.zones.some(z=>z.contains(e)&&z!==e))L.push(e);
  for(const e of document.querySelectorAll('#pv>:not([class^=katex]),#bar>:not(i),#clock>:not(b,span),#theme>:not(svg),#keys>:not(button)'))L.push(e);
  /* Answers shown through added styles, without any new element. */
  if(!L.length)for(const e of[document.documentElement,document.body,document.querySelector('main'),$('q'),$('fields'),...document.querySelectorAll('.opt,.opt>*')])for(const x of['::before','::after'])if(!/^(none|normal)$/.test(getComputedStyle(e,x).content)){Watch.css=1;L.push(document.createElement('style'));return L}
  return L},
 marks:()=>[...document.documentElement.attributes].filter(a=>!/^(lang|translate|data-theme)$/.test(a.name)).concat([...document.body.attributes]),
 sweep(){if(!S?.guard||S.extok){Watch.gated(false);return}
  if(!S.started){const L=Watch.found(),m=Watch.marks();Watch.gated(S.open&&(L.length||m.length)>0);if(Watch.gate&&!Watch.said){Watch.said=true;Guard.push('ext0:'+(L[0]?Watch.name(L[0]):m[0].name))}return}
  if(!Guard.active)return;const L=Watch.found();if(L.length){const t=Watch.name(L[0]);for(const e of L)e.remove();Guard.alien('ext',t);return}
  /* Full screen with a narrower page: a side panel or developer tools share the screen. Zoom does not change the ratio. */
  if(document.fullscreenElement&&!document.hidden&&Date.now()>Guard.quiet+1500){const r=innerWidth/innerHeight/(screen.width/screen.height);if(r<.93||r>1.18){if(!Watch.since)Watch.since=Date.now();else if(Date.now()-Watch.since>900){Watch.since=0;Guard.alien('panel',innerWidth+'x'+innerHeight+'/'+screen.width+'x'+screen.height)}}else Watch.since=0}else Watch.since=0},
 gated(v){Watch.gate=!!v;if($('gate').hidden===!!v){show('gate',v);show('start',!v)}},
 own(){Watch.zone.takeRecords();Watch.keep()},
 keep(){if(!S?.q||!$('fields').firstChild)return;Watch.real=S.q.c?(pickd()?.value??''):vals().join('\n')},
 forged(){const v=S.q.c?(pickd()?.value??''):vals().join('\n');return Guard.active&&!S.extok&&v!==Watch.real}};
/* The problem and the answer choices never change by themselves between two of our own drawings. */
Watch.zone=new MutationObserver(R=>{const r=R.find(r=>r.type!=='attributes'||!/^(aria-pressed|value|disabled)$/.test(r.attributeName));if(r&&n&&S?.guard)Guard.alien('ext','misol '+(r.addedNodes[0]?.tagName?Watch.name(r.addedNodes[0]):r.type))});
for(const z of['q','fields'])Watch.zone.observe($(z),{subtree:true,childList:true,characterData:true,attributes:true});
new MutationObserver(()=>Watch.sweep()).observe(document.documentElement,{childList:true,subtree:true});setInterval(Watch.sweep,500);
for(const k of['click','input','change','keydown'])addEventListener(k,e=>{if(!e.isTrusted&&Guard.active&&!S.extok&&$('quiz').contains(e.target)){e.stopImmediatePropagation();e.preventDefault();Guard.alien('bot',k)}},true);
for(const k of['input','change','click'])$('fields').addEventListener(k,e=>{if(e.isTrusted)Watch.keep()});
$('covB').addEventListener('click',()=>Guard.back());
/* A quick reload is not leaving. A page that was closed for more than 10 seconds is. */
addEventListener('beforeunload',()=>{Guard.quiet=Date.now()+3000});
let seen0=hb.get();setInterval(()=>{if(!S)return;if(!S.started||S.finished||S.locked||S.other)seen0=null;if(S.started&&!S.finished&&!S.other&&!Guard.active)hb.set(code+'|'+Date.now());if(!Guard.active)return;if(seen0!=null){const[c,t]=String(seen0).split('|');seen0=null;if(c===code&&Date.now()-t>10000){Guard.push('leave');Guard.push('back')}}hb.set(code+'|'+Date.now())},1000);
addEventListener('blur',()=>Guard.leave('leave'));document.addEventListener('visibilitychange',()=>{if(document.hidden)Guard.leave('leave')});
addEventListener('focus',()=>{if(Guard.out&&!Guard.sent){clearTimeout(Guard.t);Guard.out=false;Guard.clear()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&canFull())Guard.leave('full')});
/* Screenshot keys: Cmd+Shift+3/4/5, Win+Shift+S, PrintScreen. The first two keys already hide the problem. */
addEventListener('keydown',e=>{if(!Guard.active)return;if((e.metaKey&&e.shiftKey)||e.key==='PrintScreen'){Guard.leave('shot');return}
 const mod=e.ctrlKey||e.altKey||e.metaKey;if(mod&&/^(Key|Digit)/.test(e.code)&&!e.getModifierState?.('AltGraph')&&!(e.altKey?0:/^(Key[CVXAZR]|Digit0)$/.test(e.code))){const c=(e.ctrlKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.metaKey?'Cmd+':'')+(e.shiftKey?'Shift+':'')+e.code.replace(/Key|Digit/,'');if(!Guard.keys.has(n+c)){Guard.keys.add(n+c);Guard.push('key:'+c)}}
 if((e.metaKey||e.ctrlKey)&&/^[pscaufgPSCAUFG]$/.test(e.key)&&!(e.target.matches?.('input')&&/^[ac]$/i.test(e.key))){e.preventDefault();if(/^[psc]$/i.test(e.key))Guard.push('copy')}},true);
addEventListener('keyup',e=>{if(Guard.active&&e.key==='PrintScreen')Guard.leave('shot')},true);
for(const k of['copy','cut','contextmenu','dragstart'])document.addEventListener(k,e=>{if(!Guard.active||(e.target.matches?.('input')&&k!=='contextmenu'))return;e.preventDefault();if(k==='copy')Guard.push('copy')});
addEventListener('beforeprint',()=>Guard.leave('shot'));
Sx.load();Theme.init();fresh(()=>!S?.started||S.finished);code=fromHash()||cs.get()||'';if(code){if(!location.hash)history.replaceState(null,'','#'+code);load()}else render();
}
