{
const ks=store('matest.teacher'),N=20;let tkey='',D=null,IT={},sessions=[],sid=null,P=[0],ans={},marks={},key=null,ANS={},MARKS={},EV={},ev=[],guard=true,showKey=false,skew=0,timer=0,seq=0,busyAct=0;
const texN=(i,a)=>texA(P[i],a),LN={uz:1,ru:1},first=s=>s.student.split(' ')[0];
const linkOf=s=>location.origin+location.pathname.replace(/[^/]*$/,'')+'#'+s.id;
const invite=s=>s.lang==='ru'?`${first(s)}, здравствуйте! Ваш тест по математике: ${linkOf(s)}\nОткройте ссылку на своём компьютере. 20 задач, 60 минут. Приготовьте бумагу и ручку. Пользоваться ИИ, телефоном и другими сайтами нельзя.`:`Assalomu alaykum, ${first(s)}! Matematika testingiz: ${linkOf(s)}\nHavolani o‘z kompyuteringizda oching. 20 ta misol, 60 daqiqa. Qog‘oz va ruchka tayyorlab qo‘ying. AI, telefon va boshqa saytlardan foydalanish mumkin emas.`;
const net=on=>{show('net',!on);$('net').textContent=on?'':'Aloqa yo‘q, qayta urinilmoqda…'};
const save=(name,blob)=>{const u=URL.createObjectURL(blob),e=document.createElement('a');e.href=u;e.download=name;document.body.append(e);e.click();e.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
const login=t=>{show('tea',false);show('login',true);$('lerr').textContent=t||''};
async function load(){const my=++seq;try{const d=await rpc('mt_panel',{p_key:tkey,p_items:!Object.keys(IT).length},1);if(my!==seq)return;net(true);if(!d){ks.set(null);tkey='';return login('Kalit noto‘g‘ri.')}
  ks.set(tkey);skew=d.now-Date.now();if(d.items){IT={};for(const x of d.items)(IT[x.sid]??=[])[x.n]=x}
  if(d.sessions.some(s=>!IT[s.id])&&d.sessions.length&&!d.items){IT={};return load()}
  sessions=d.sessions;ANS={};for(const x of d.answers)(ANS[x.sid]??={})[x.n]=x;MARKS={};for(const x of d.marks)(MARKS[x.sid]??={})[x.n]=x.ok;EV={};for(const x of d.events)(EV[x.sid]??=[]).push(x);guard=d.guard;
  const j=JSON.stringify([d.sessions,d.answers,d.marks,d.events,d.guard]);if(j!==D){D=j;teacher()}}catch{if(my===seq)net(false)}finally{if(my===seq){clearTimeout(timer);if(tkey)timer=setTimeout(load,document.hidden?10000:2500)}}}
const teach=async(act,s=null,arg=null)=>{$('terr').textContent='';try{const r=await rpc('mt2_teach',{p_key:tkey,p_act:act,p_sid:s,p_arg:arg});if(!r)throw 0;await load();return true}catch{$('terr').textContent='Saqlanmadi. Internetni tekshirib, qayta urining.';return false}};
const res=i=>{const a=ans[i];if(!a)return null;const m=marks[i];if(m!=null)return m;if(a.skip)return false;const k=key?.find(x=>x.n===i);if(k&&a.c!=null)return a.c===k.mc;return k?MathIn.grade(k,a.a):null};

function teacher(){show('login',false);show('tea',true);show('none',!sessions.length);show('panel',!!sessions.length);if(!sessions.length)return;
 if(!sessions.some(s=>s.id===sid))sid=(sessions.find(s=>s.startedAt&&!s.finishedAt)||sessions[0]).id;draw()}
const sess=()=>sessions.find(s=>s.id===sid);
const use=id=>{const s=sessions.find(x=>x.id===id),it=IT[id]||[];ans=ANS[id]||{};marks=MARKS[id]||{};ev=EV[id]||[];key=it.filter(Boolean).map(x=>({...x.k,n:x.n}));P=[0];for(const x of key)P[x.n]=it[x.n].q;return s};
const com=(x,n)=>x.toFixed(n).replace('.',','),verH=(r,c='')=>`<span class="ver ${r?'':'red'} ${c}">${r?'✓ To‘g‘ri':'✗ Noto‘g‘ri'}</span>`;
/* result coefficient = right in the test / right on the platform, over the same problems */
const coef=(s,L)=>{const K=(key||[]).filter(k=>s.finishedAt||ans[k.n]),p=K.filter(k=>k.pok).length,t=K.filter(k=>res(k.n)===true).length,sum=L.reduce((a,x)=>a+x.sec,0),ref=L.reduce((a,x)=>a+(key?.find(k=>k.n===x.n)?.ref||0),0);return{p,n:K.length,k:p?t/p:null,v:ref?sum/ref:null}};

const OUT=['leave','full','shot'],outs=L=>L.filter(e=>OUT.includes(e.kind)),secs=L=>Math.round(outs(L).reduce((t,e)=>t+(+e.dur||0),0));
const flags=L=>{const o=outs(L),sh=L.filter(e=>e.kind==='shot').length,cp=L.filter(e=>e.kind==='copy').length,dv=L.filter(e=>e.kind==='device').length;return[o.length?`Chiqdi ${o.length}×${secs(L)?', '+mmss(secs(L)):''}`:'',sh?`Skrinshot tugmasi ${sh}×`:'',cp?`Nusxa olishga urindi ${cp}×`:'',dv?`Boshqa qurilma ${dv}×`:''].filter(Boolean)};
const flagH=L=>flags(L).map(t=>`<span class="flag">${t}</span>`).join('');
/* Which right answers to ask about aloud: first those where the student left the page, then the ones that are far quicker or slower than usual. */
const ask3=()=>{const L=Object.values(ans).filter(a=>res(a.n)===true&&!a.skip);if(!L.length)return[];const m=[...L].map(a=>a.sec).sort((a,b)=>a-b)[L.length>>1]||1,w=a=>outs(ev.filter(e=>e.n===a.n)).length*100+Math.abs(Math.log((a.sec+1)/(m+1)));return[...L].sort((a,b)=>w(b)-w(a)).slice(0,3).map(a=>a.n).sort((a,b)=>a-b)};
const status=(s,L)=>s.locked?'<b class="red">To‘xtatilgan</b>':s.finishedAt?'Tugagan':s.startedAt?`<b class="red">Ishlayapti, ${Math.min(N,L.length+1)}-misol</b>`:s.open?'Ochiq, boshlanmagan':'<span class="dim">Yopiq</span>';
function list(){$('lt').innerHTML=sessions.map(x=>{const s=use(x.id),L=Object.values(ans),q=coef(s,L),ok=L.filter(a=>res(a.n)===true).length;
  return`<tr class="${x.id===sid?'live':''}"><td><button class="txt nm" data-s="${esc(x.id)}" aria-pressed="${x.id===sid}">${esc(s.student)}</button><div class="dim" style="font-size:13px">${esc(s.course)}, ${s.lang==='ru'?'ruscha':'o‘zbekcha'}</div></td><td data-l="Holati"><span class="dot ${s.online?'on':''}" title="${s.online?'Sahifasi ochiq':'Sahifasi yopiq'}"></span>${status(s,L)}${ev.length?`<div style="margin-top:4px">${flagH(ev)}</div>`:''}</td><td class="num" data-l="To‘g‘ri">${L.length?`<b>${ok}/${s.finishedAt?N:L.length}</b>`:''}</td><td class="num" data-l="Natija koef.">${L.length&&q.k!=null?com(q.k,2):''}</td><td class="num" data-l="Vaqt koef.">${L.length&&q.v!=null?com(q.v,1)+'×':''}</td><td>${s.locked?`<button class="sm go" data-u="${esc(x.id)}" style="margin:0 6px 6px 0">Ruxsat berish</button>`:''}<button class="sm" data-c="${esc(x.id)}">Havola</button></td></tr>`}).join('');
 const w=sessions.filter(s=>!s.startedAt&&!s.finishedAt),on=sessions.filter(s=>s.online).length,op=w.filter(s=>s.open).length,go=sessions.filter(s=>s.startedAt&&!s.finishedAt).length,fi=sessions.filter(s=>s.finishedAt).length;
 $('all').disabled=!w.some(s=>!s.open);$('allc').disabled=!op;$('gd').textContent=guard?'Himoya: yoqilgan':'Himoya: o‘chirilgan';$('gd').setAttribute('aria-pressed',guard);$('allt').textContent=`Sahifasini ochgan: ${on}. Test ochiq, hali boshlamagan: ${op}. Ishlayapti: ${go}. Tugatgan: ${fi}. Jami: ${sessions.length}.`}
function draw(){
 if(!sess())return;list();const s=use(sid);let c=1;while(ans[c])c++;const live=s.startedAt&&!s.finishedAt&&c<=N;
 const L=Object.values(ans),done=L.length,ok=L.filter(a=>res(a.n)===true).length;
 $('who').textContent=s.student;$('crs').textContent=s.course;$('score').textContent=`${ok}/${done}`;
 $('state').textContent=s.finishedAt?'Test tugagan':s.startedAt?`Hozir ${c}-misolni ishlayapti`:s.open?'Test ochiq, o‘quvchi hali boshlamagan':'Test yopiq';
 $('cells').innerHTML=Array.from({length:N},(_,i)=>{const r=res(i+1);return`<b class="${r===true?'ok':r===false?'no':live&&i+1===c?'cur':''}" title="${i+1}-misol">${r===true?'✓':r===false?'✗':i+1}</b>`}).join('');
 const sum=L.reduce((t,a)=>t+a.sec,0),so=L.map(a=>a.sec).sort((a,b)=>a-b),med=so.length?(so[(so.length-1)>>1]+so[so.length>>1])/2:0,ref=L.reduce((t,a)=>t+(key.find(k=>k.n===a.n)?.ref||0),0),q=coef(s,L);
 $('figs').innerHTML=[['Natija koeffitsienti',q.k==null?'–':com(q.k,2)],['Platformadagi natija',q.n&&q.p?`${q.p}/${q.n}`:'–'],['Vaqt koeffitsienti',q.v==null?'–':com(q.v,1)+'×'],['Testdagi jami vaqt',mmss(sum)],['Platformadagi jami vaqt',done&&ref?mmss(ref):'–'],['Bir misolga (median)',done?mmss(med):'–']].map(([l,v])=>`<div><strong class="num">${v}</strong><span class="dim">${l}</span></div>`).join('');
 const pl=key.some(k=>k.pok);show('verd',!!s.finishedAt);if(s.finishedAt)$('verd').textContent=!pl?`20 tadan ${ok} ta to‘g‘ri.`:ok>=17?`20 tadan ${ok} ta: platformadagi natijaga mos.`:ok>=14?`20 tadan ${ok} ta: aniq emas. Xato qilgan mavzularidan yangi misollar bering.`:`20 tadan ${ok} ta: platformadagi natijaga mos emas. Qanday ishlaganini u bilan ochiq gaplashing.`;
 show('one',!s.startedAt&&!s.finishedAt);$('one').textContent=s.open?'Testni yopish':'Testni ochish';$('one').className=s.open?'':'go';show('link',!s.finishedAt);show('pdf',done>0);$('pdf').className=s.finishedAt?'go':'';show('copy',done>0);show('fin',!!s.startedAt&&!s.finishedAt);show('again',!!s.startedAt);show('unl',!!s.locked);show('dev',!!s.startedAt&&!s.finishedAt);$('flags').innerHTML=flagH(ev);const q3=s.finishedAt?ask3():[];show('oral',q3.length>0);$('oral').textContent=q3.length?`Og‘zaki tekshirish uchun: ${q3.map(x=>x+'-').join(', ')}misollarni doskada tushuntirib berishini so‘rang.`:'';
 $('keyb').textContent=showKey?'Kalitni yashirish':'Misollar va kalitni ko‘rsatish';$('keyb').setAttribute('aria-pressed',showKey);show('note',!!s.note);$('note').textContent=s.note||'';
 for(const b of document.querySelectorAll('#tlang [data-l]'))b.setAttribute('aria-pressed',b.dataset.l===s.lang);
 const max=Math.max(60,...L.map(a=>a.sec),...key.map(k=>k.ref));
 $('tb').innerHTML=Array.from({length:N},(_,j)=>{const i=j+1,a=ans[i],k=key.find(x=>x.n===i)||{},r=res(i),on=live&&i===c,p=P[i]||{};
  return`<tr class="${on?'live':''}"><td><b>${i}</b></td><td>${esc(k.topic)}<div class="dim" style="font-size:13px">${esc(k.place)}</div>${showKey?`<div class="pq">${rich(p.en)}${p.tex?`<div>${K(p.tex)}</div>`:''}</div>`:''}</td><td data-l="Javobi">${a?(a.skip?'Bilmayman':a.c!=null?`<b>${AZ[a.c]})</b> ${optK(p.c[a.c])}`:K(texN(i,a.a))):on?'Ishlayapti…':''}${a?.paste?'<div class="red" style="font-size:13px">nusxa qo‘yilgan</div>':''}${ev.some(e=>e.n===i)?`<div style="margin-top:4px">${flagH(ev.filter(e=>e.n===i))}</div>`:''}</td><td data-l="To‘g‘risi">${(a||showKey)&&k.show?(k.mc!=null?`<b>${AZ[k.mc]})</b> `:'')+optK(k.show):''}</td><td data-l="Testda">${r==null?'':verH(r)+'<br>'}${a||on?`<b class="num" ${on?'id="tick"':''}>${a?mmss(a.sec):''}</b>`:''}${r==null?'':`<br><button class="txt" data-m="${i}">o‘zgartirish</button>`}</td><td data-l="Platformada">${(a||on||showKey)&&k.pok!=null?`${verH(k.pok)}<br><span class="num">${mmss(k.ref||0)}</span>`:''}</td><td class="num" data-l="Vaqt farqi">${a&&k.ref?`<b>${com(a.sec/k.ref,1)}×</b><div class="bars"><i style="width:${Math.min(100,a.sec/max*100)}%"></i><i style="width:${k.ref/max*100}%"></i></div>`:''}</td></tr>`}).join('');tick()}
function tick(){const s=sess(),t=$('tick');if(s&&t){let c=1;while(ans[c])c++;t.textContent=mmss((Date.now()+skew-(ans[c-1]?.at||s.startedAt))/1000)}}
setInterval(tick,1000);
const flash=(b,t)=>{const o=b.textContent;b.textContent=t;setTimeout(()=>{b.textContent=o},1800)};
const clip=async(b,t)=>{try{await navigator.clipboard.writeText(t);flash(b,'Nusxalandi')}catch{$('terr').textContent='Nusxalab bo‘lmadi. Sahifani Chrome yoki Safari’da oching.'}};
const on=(id,f)=>$(id).addEventListener('click',()=>f($(id)));
on('all',()=>teach('open'));on('gd',()=>teach('guard',null,{on:!guard}));on('unl',()=>teach('unlock',sid));on('dev',()=>teach('device',sid));on('allc',()=>teach('close'));on('links',b=>clip(b,sessions.map(s=>s.student+': '+linkOf(s)).join('\n')));
on('one',()=>{const s=sess();teach(s.open?'close':'open',s.id)});on('link',b=>clip(b,invite(sess())));on('fin',()=>teach('finish',sid));on('keyb',()=>{showKey=!showKey;draw()});
$('lt').addEventListener('click',e=>{const u=e.target.closest('[data-u]');if(u){u.disabled=true;return teach('unlock',u.dataset.u)}const c=e.target.closest('[data-c]');if(c)return clip(c,invite(sessions.find(s=>s.id===c.dataset.c)));const b=e.target.closest('[data-s]');if(!b)return;sid=b.dataset.s;draw();$('who').closest('.sheet').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
$('tlang').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)teach('lang',sid,{lang:b.dataset.l})});
let sure=0;on('again',async b=>{if(Date.now()-sure>5000){sure=Date.now();b.textContent='Natija o‘chsinmi?';setTimeout(()=>b.textContent='Qayta topshirtirish',5000);return}sure=0;b.disabled=true;await teach('reset',sid);b.disabled=false;b.textContent='Qayta topshirtirish'});
$('tb').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;b.disabled=true;teach('mark',sid,{n:+b.dataset.m,ok:!res(+b.dataset.m)})});
$('imp').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.sessions))throw 0;IT={};if(await teach('import',null,d))$('terr').textContent=''}catch{$('terr').textContent='Bu fayl testlar fayli emas.'}e.target.value=''});
$('login').addEventListener('submit',e=>{e.preventDefault();tkey=$('tk').value.trim();$('tk').value='';$('lerr').textContent='';if(tkey)load()});
on('out',()=>{ks.set(null);tkey='';seq++;clearTimeout(timer);D=null;IT={};sessions=[];login()});
const nameOf=s=>s.student;
const plain=(i,a)=>{if(!a)return'–';if(a.skip)return'Bilmayman';if(a.c!=null)return AZ[a.c]+') '+Report.text(P[i].c[a.c]);const f=a.a.map(x=>String(x).replace(/-/g,'−'));const l=P[i].f||[{}];if(l[0].rel)return`${l[0].v} ${f[0]} ${f[1]}`;return l.length>1?l.map((x,j)=>x.l.replace('_1','₁').replace('_2','₂')+' '+f[j]).join(', '):f[0]};
const report=()=>{const s=sess(),L=Object.values(ans),dt=t=>new Date(t),p2=x=>String(x).padStart(2,'0'),day=t=>`${p2(dt(t).getDate())}.${p2(dt(t).getMonth()+1)}.${dt(t).getFullYear()}`,hm=t=>`${p2(dt(t).getHours())}:${p2(dt(t).getMinutes())}`;
 const iso=t=>`${dt(t).getFullYear()}-${p2(dt(t).getMonth()+1)}-${p2(dt(t).getDate())}`,t0=s.startedAt||s.createdAt;
 return{name:`${nameOf(s).replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'Natija'} - ${s.course.replace(/[()]/g,'')} test ${iso(t0)}.pdf`,course:s.course,student:nameOf(s),day:day(t0),when:`${day(t0)}, ${hm(t0)}${s.finishedAt?'–'+hm(s.finishedAt):', test hali tugamagan'}`,done:L.length,ok:L.filter(a=>res(a.n)===true).length,
  figs:[...$('figs').children].map(x=>[x.querySelector('span').textContent,x.querySelector('strong').textContent]),
  flags:flags(ev),rows:Array.from({length:N},(_,j)=>{const i=j+1,a=ans[i],k=key.find(x=>x.n===i);return{n:i,topic:k.topic,place:k.place,ans:plain(i,a)+flags(ev.filter(e=>e.n===i)).map(t=>'\n('+t+')').join(''),right:(k.mc!=null&&(!a||a.c!=null||a.skip)?AZ[k.mc]+') ':'')+Report.text(k.show),ok:res(i),time:a?mmss(a.sec):'–',ref:k.ref?mmss(k.ref):'–',pok:k.pok,koef:a&&k.ref?com(a.sec/k.ref,1)+'×':'–',paste:!!a?.paste}})}};
$('pdf').addEventListener('click',async()=>{const b=$('pdf'),say=t=>b.textContent=t;$('terr').textContent='';if(!key){$('terr').textContent='Javoblar kaliti hali yuklanmadi. Bir necha soniyadan keyin qayta bosing.';return}b.disabled=true;say('Tayyorlanmoqda…');
 try{const d=report(),data=await Report.make(d);save(d.name,data);say('PDF saqlandi')}catch(e){say('PDF yuklab olish');if(!/declin|cancel|abort|denied/i.test(String(e?.code)+e?.name))$('terr').textContent='PDF saqlanmadi. Qayta bosing.'}
 b.disabled=false;setTimeout(()=>say('PDF yuklab olish'),2500)});
on('copy',async()=>{const rows=[['№','Mavzu','Javobi','Testda','Platformada','Testdagi vaqt (s)','Platformadagi vaqt (s)','Vaqt koeffitsienti'],...Object.values(ans).sort((a,b)=>a.n-b.n).map(a=>{const k=key?.find(x=>x.n===a.n)||{};return[a.n,k.topic||'',a.skip?'bilmayman':a.a.join(' ; '),res(a.n)?'to‘g‘ri':'noto‘g‘ri',k.pok?'to‘g‘ri':'noto‘g‘ri',a.sec,k.ref||'',k.ref?com(a.sec/k.ref,1):'']})];try{await navigator.clipboard.writeText(rows.map(r=>r.join('\t')).join('\n'));$('copy').textContent='Nusxalandi'}catch{$('copy').textContent='Nusxalab bo‘lmadi'}setTimeout(()=>$('copy').textContent='Matn sifatida nusxalash',2000)});


Theme.init();Report.load().catch(()=>{});
const m=/[#&]k=([^&]+)/.exec(location.hash);if(m){ks.set(decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname)}
tkey=ks.get()||'';tkey?load():login();
}
