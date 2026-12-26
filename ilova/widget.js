// Odatlar — bosh ekran widgeti (Scriptable ilovasi uchun)
// Bu kodni Scriptable'ga to'liq joylang va "Odatlar" deb nomlang.
const C = /*CFG*/null || {lat:41.311,lon:69.28,city:'Toshkent',f:15.5,i:15.5,iMin:0,mg:4,asr:2,lang:'uz',hadj:0,hm:{},kind:'a',ed:'uz.sodik',url:'https://muhammadyuldoshew-lgtm.github.io'};
const kind = (args.widgetParameter || C.kind || 'a').trim().toLowerCase()[0] === 'n' ? 'n' : 'a';
const W = {uz:{next:'Keyingi namoz',sah:'Saharlik',ift:'Iftorlik',ft:"Ertaga ro'za kuni",p:['Bomdod','Quyosh','Peshin','Asr','Shom','Xufton'],fr:'Juma',err:'Oyat yuklanmadi',hm:['Muharram','Safar','Rabiul avval','Rabius soniy','Jumadal uula','Jumadal axiro','Rajab',"Sha'bon",'Ramazon','Shavvol',"Zulqa'da",'Zulhijja']},
 en:{next:'Next prayer',sah:'Suhoor',ift:'Iftar',ft:'Fasting day tomorrow',p:['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'],fr:"Jumu'ah",err:'Ayah did not load',hm:['Muharram','Safar',"Rabi' I","Rabi' II",'Jumada I','Jumada II','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhu al-Qi'dah",'Dhu al-Hijjah']},
 ru:{next:'Следующий намаз',sah:'Сухур',ift:'Ифтар',ft:'Завтра день поста',p:['Фаджр','Восход','Зухр','Аср','Магриб','Иша'],fr:'Джума',err:'Аят не загрузился',hm:['Мухаррам','Сафар','Раби I','Раби II','Джумада I','Джумада II','Раджаб','Шаабан','Рамадан','Шавваль','Зуль-каада','Зуль-хиджа']}}[C.lang] || {};
const RAD = Math.PI / 180;
function _sunPos(jd){const Dd=jd-2451545.0,fx=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a},g=fx(357.529+0.98560028*Dd,360),q=fx(280.459+0.98564736*Dd,360),L=fx(q+1.915*Math.sin(g*RAD)+0.020*Math.sin(2*g*RAD),360),e=23.439-0.00000036*Dd,RA=Math.atan2(Math.cos(e*RAD)*Math.sin(L*RAD),Math.cos(L*RAD))/RAD/15,eqt=q/15-fx(RA,24),decl=Math.asin(Math.sin(e*RAD)*Math.sin(L*RAD))/RAD;return{decl,eqt}}
function _julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function times(d) { const y = d.getFullYear(), m = d.getMonth() + 1, q = d.getDate(), lat = C.lat, lon = C.lon, tz = -new Date(y, m - 1, q, 12).getTimezoneOffset() / 60, jd = _julian(y, m, q) - lon / 360, fx = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const mid = t => fx(12 - _sunPos(jd + t).eqt, 24), ang = (a, t, c) => { const e = _sunPos(jd + t).decl, v = (-Math.sin(a * RAD) - Math.sin(e * RAD) * Math.sin(lat * RAD)) / (Math.cos(e * RAD) * Math.cos(lat * RAD)); if (v < -1 || v > 1) return NaN; const h = Math.acos(v) / RAD / 15; return mid(t) + (c ? -h : h); };
  const asr = t => ang(-Math.atan(1 / (C.asr + Math.tan(Math.abs(lat - _sunPos(jd + t).decl) * RAD))) / RAD, t);
  let T = [5, 6, 12, 13, 18, 18]; for (let i = 0; i < 2; i++) { const P = T.map(x => (isNaN(x) ? 12 : x) / 24); T = [ang(C.f, P[0], 1), ang(.833, P[1], 1), mid(P[2]), asr(P[3]), ang(.833, P[4]), C.i ? ang(C.i, P[5]) : NaN]; }
  T = T.map(x => x + tz - lon / 15); const n = 24 - (T[4] - T[1]); if (isNaN(T[0])) T[0] = T[1] - n * C.f / 60; if (C.iMin) T[5] = T[4] + C.iMin / 60; else if (isNaN(T[5])) T[5] = T[4] + n * C.i / 60;
  const r = T.map(x => Math.round(x * 60)); r[4] = Math.round(T[4] * 60 + (C.mg || 0)); if (C.iMin) r[5] = r[4] + C.iMin; return r; }
const HX = 'b69b2aa554ada5d2da6d9eaae94d2ac564aea6d56ad55d4aa9352ba5b53a6b5ea9d52d29a554ad56daea6e4ed1da2aaa95a2da5b9bb27646c95552ab4dbaba5b4da9d52aa592d26d8ed2daad5aa5a4b4979372b6975d69d52c9592b25b4db9d55d2da5d4aa9554daad3aabd2bc4b89a9552d5adb6a6d4dc9d92aa69562ae56d36ab55aaa94d49d95d2ba5b55aad55a9a92e26e55dada6d46a5b27a4d4ad56db5a754f49e92d26a563566b5baab92b2568ba9b55aada5b4da9b52a9a536276575af26d46a95552ad4bd9ba574b69b52a9552da5d4daad96b2e95e2ac9692eaad56ad65d4a', HS = (() => { const a = [-14462]; for (let y = 0; y < HX.length / 3; y++) { const v = parseInt(HX.substr(y * 3, 3), 16); for (let m = 0; m < 12; m++) a.push(a[a.length - 1] + (v >> m & 1 ? 30 : 29)); } return a; })();
const edOf = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const hs = i => HS[i] + ((C.hm || {})[(1349 + Math.floor(i / 12)) + '-' + (i % 12 + 1)] || 0) - (C.hadj || 0);
function hij(s) { const n = edOf(s); let i = Math.floor((n - HS[0]) / 29.5306); if (i < 1 || i > HS.length - 3) return null; while (i > 0 && hs(i) > n) i--; while (hs(i + 1) <= n) i++; return {d: n - hs(i) + 1, m: i % 12 + 1, y: 1349 + Math.floor(i / 12)}; }
const CYR={'а':'a','б':'b','в':'v','г':'g','ғ':"g'",'д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','қ':'q','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ў':"o'",'ф':'f','х':'x','ҳ':'h','ц':'s','ч':'ch','ш':'sh','щ':'sh','ъ':"'",'ы':'i','ь':'','э':'e','ю':'yu','я':'ya'};
function lat(t){let o='';for(let i=0;i<t.length;i++){const ch=t[i],lo=ch.toLowerCase();if(!(lo in CYR)){o+=ch;continue}let r=CYR[lo];
  if(lo==='е'){const p=i?t[i-1].toLowerCase():' ';if(!/[а-яёўқғҳ]/.test(p)||'аеёиоуўэюяъь'.includes(p))r='ye'}
  if(ch!==lo&&r){const nx=t[i+1]||'';r=(nx&&nx===nx.toUpperCase()&&nx!==nx.toLowerCase())?r.toUpperCase():r[0].toUpperCase()+r.slice(1)}o+=r}return o.replace(/'/g,'ʻ').replace(/([OoGg])ʻ/g,"$1'").replace(/ʻ/g,"'")}
const LIST = '2:152 2:153 2:186 2:286 3:139 3:159 3:173 3:200 4:147 5:2 6:162 7:56 7:199 8:46 9:51 10:62 11:88 11:115 12:87 13:28 14:7 15:49 16:97 16:128 17:80 18:10 20:25-26 20:114 21:87 21:89 23:118 25:63 25:74 26:80 28:24 29:69 30:21 31:17 31:18 33:41 35:5 39:10 39:53 40:44 40:60 41:30 41:34 42:43 47:7 49:10 49:13 50:16 51:56 53:39-40 55:60 57:4 59:18 60:4 63:9 64:11 65:2-3 67:2 73:8 76:9 87:14-15 89:27-28 92:5-7 93:3-5 94:5-6 95:4 99:7-8 103:2-3'.split(' ');
const NAMES=["Fotiha","Baqara","Oli Imron","Niso","Moida","An'om","A'rof","Anfol","Tavba","Yunus","Hud","Yusuf","Ra'd","Ibrohim","Hijr","Nahl","Isro","Kahf","Maryam","Toha","Anbiyo","Haj","Mu'minun","Nur","Furqon","Shuaro","Naml","Qasas","Ankabut","Rum","Luqmon","Sajda","Ahzob","Saba'","Fotir","Yosin","Soffot","Sod","Zumar","G'ofir","Fussilat","Shuro","Zuxruf","Duxon","Josiya","Ahqof","Muhammad","Fath","Hujurot","Qof","Zoriyot","Tur","Najm","Qamar","Rahmon","Voqi'a","Hadid","Mujodala","Hashr","Mumtahana","Soff","Jumu'a","Munofiqun","Tag'obun","Taloq","Tahrim","Mulk","Qalam","Hoqqa","Ma'orij","Nuh","Jin","Muzzammil","Muddassir","Qiyoma","Inson","Mursalot","Naba'","Nozi'ot","Abasa","Takvir","Infitor","Mutoffifin","Inshiqoq","Buruj","Toriq","A'lo","G'oshiya","Fajr","Balad","Shams","Layl","Zuho","Sharh","Tiyn","Alaq","Qadr","Bayyina","Zalzala","Odiyot","Qori'a","Takosur","Asr","Humaza","Fil","Quraysh","Mo'un","Kavsar","Kofirun","Nasr","Masad","Ixlos","Falaq","Nos"];
const pad = n => (n < 10 ? '0' : '') + n, hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const day = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const now = new Date(), T = times(now), min = now.getHours() * 60 + now.getMinutes();
let nx = [0, 1, 2, 3, 4, 5].map(i => [i, T[i]]).find(x => x[1] > min), nd = now;
if (!nx) { nd = day(now, 1); nx = [0, times(nd)[0]]; }
const H = hij(iso(now)), Hx = hij(iso(day(now, 1))), wd = day(now, 1).getDay();
const fastTm = Hx && !(Hx.m === 10 && Hx.d === 1) && !(Hx.m === 12 && Hx.d >= 10 && Hx.d <= 13) && (Hx.m === 9 || wd === 1 || wd === 4 || (Hx.d >= 13 && Hx.d <= 15) || (Hx.m === 1 && (Hx.d === 9 || Hx.d === 10)) || (Hx.m === 12 && Hx.d <= 9));
const nm = nx[0] === 2 && nd.getDay() === 5 ? W.fr : W.p[nx[0]];
const w = new ListWidget(), g = new LinearGradient();
g.colors = [new Color('#3D0918'), new Color('#7A1230'), new Color('#B4436A')]; g.locations = [0, .55, 1]; g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1);
w.backgroundGradient = g; w.setPadding(13, 14, 12, 14);
const white = new Color('#FFF3F0'), soft = new Color('#FFF3F0', .75), gold = new Color('#F3C98B');
const fam = config.widgetFamily || 'medium', small = fam === 'small', lock = /^accessory/.test(fam);
const tx = (s, f, c, l) => { const t = w.addText(String(s)); t.font = f; t.textColor = c; if (l) t.lineLimit = l; t.minimumScaleFactor = .6; return t; };
if (lock) { w.backgroundGradient = null; tx(nm + ' ' + hhmm(nx[1]), Font.boldSystemFont(15), Color.white(), 1); if (fam !== 'accessoryInline') tx(H ? H.d + ' ' + W.hm[H.m - 1] : '', Font.systemFont(12), Color.white(), 1); }
else if (kind === 'n') {
  tx(H ? H.d + ' ' + W.hm[H.m - 1] + ' ' + H.y : '', Font.semiboldRoundedSystemFont(12), gold, 1); w.addSpacer(4);
  tx(W.next, Font.systemFont(12), soft, 1); tx(nm + ' · ' + hhmm(nx[1]), Font.boldRoundedSystemFont(small ? 21 : 27), white, 1); w.addSpacer();
  if (small) { tx(W.sah + ' ' + hhmm(T[0]), Font.mediumSystemFont(12), soft, 1); tx(W.ift + ' ' + hhmm(T[4]), Font.mediumSystemFont(12), soft, 1); }
  else { const r = w.addStack(); [0, 2, 3, 4, 5].forEach((i, k) => { if (k) r.addSpacer(); const s = r.addStack(); s.layoutVertically(); const a = s.addText(W.p[i]); a.font = Font.systemFont(11); a.textColor = soft; const b = s.addText(hhmm(T[i])); b.font = Font.boldRoundedSystemFont(14); b.textColor = i === nx[0] ? gold : white; }); }
  if (fastTm) { w.addSpacer(3); tx('🌙 ' + W.ft, Font.mediumSystemFont(11), gold, 1); }
} else {
  const a = await ayah();
  const top = w.addStack(), l = top.addText(H ? H.d + ' ' + W.hm[H.m - 1] : ''); l.font = Font.semiboldRoundedSystemFont(11); l.textColor = gold; top.addSpacer(); if (!small) { const r = top.addText(nm + ' ' + hhmm(nx[1])); r.font = Font.semiboldRoundedSystemFont(11); r.textColor = gold; }
  w.addSpacer(5);
  if (a) { if (!small) { const t = tx(a.ar, Font.systemFont(fam === 'large' ? 24 : 17), white, fam === 'large' ? 7 : 2); t.rightAlignText(); w.addSpacer(5); } tx(a.tr, Font.mediumRoundedSystemFont(small ? 13 : fam === 'large' ? 17 : 13), white, small ? 6 : fam === 'large' ? 9 : 4); w.addSpacer(); tx(a.ref, Font.semiboldRoundedSystemFont(11), gold, 1); }
  else { tx(W.err, Font.systemFont(13), white); w.addSpacer(); }
}
w.url = C.url + '/odatlar/'; w.refreshAfterDate = new Date(Math.min(Date.now() + 30 * 6e4, new Date(nd.getFullYear(), nd.getMonth(), nd.getDate(), 0, nx[1], 20).getTime()));
if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();

async function ayah() {
  const k = LIST[((edOf(iso(now)) * 37) % LIST.length + LIST.length) % LIST.length], fm = FileManager.local(), f = fm.joinPath(fm.cacheDirectory(), 'odatlar-ayah.json');
  try { if (fm.fileExists(f)) { const o = JSON.parse(fm.readString(f)); if (o.k === k + C.ed) return o; } } catch (e) {}
  try { const [s, r] = k.split(':'), [a, b] = r.split('-').map(Number), ar = [], tr = []; let n = '';
    for (let i = a; i <= (b || a); i++) { const q = new Request(`https://api.alquran.cloud/v1/ayah/${s}:${i}/editions/quran-uthmani,${C.ed}`); q.timeoutInterval = 12; const d = (await q.loadJSON()).data; ar.push(d[0].text.trim()); tr.push(C.ed === 'uz.sodik' ? lat(d[1].text) : d[1].text); n = d[0].surah.englishName; }
    const o = {k: k + C.ed, ar: ar.join(' ۝ '), tr: tr.join(' ').trim(), ref: (C.lang === 'uz' ? NAMES[+s - 1] : n) + ' ' + k}; fm.writeString(f, JSON.stringify(o)); return o;
  } catch (e) { try { return JSON.parse(fm.readString(f)); } catch (_) { return null; } }
}
