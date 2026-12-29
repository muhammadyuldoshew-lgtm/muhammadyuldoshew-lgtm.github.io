// Gemini Live API bilan to'g'ridan-to'g'ri ovozli suhbat.
// Kalit shu brauzerdan olinadi va faqat Google'ga yuboriladi; sahifa kodida kalit yo'q.
const BANK = {
  1: [["Ayting: «молоко». Urg'u qayerda?", "молоко́, oxirgi o"], ["«за́мок» va «замо́к» farqi nima?", "qal'a / qulf"], ["«мука́» va «му́ка» farqi nima?", "un / azob"], ["«хлеб» so'zini to'g'ri ayting", "xlep"], ["«друг» so'zini to'g'ri ayting", "druk"], ["«год» so'zini to'g'ri ayting", "got"], ["«его» so'zini to'g'ri ayting", "yivo"], ["«сегодня» so'zini to'g'ri ayting", "sivodnya"], ["«что» so'zini to'g'ri ayting", "shto"], ["«в школе» deb ayting", "fshkole"], ["ж, ш dan keyin ы yoziladimi yoki и?", "и"], ["Qaysi unli har doim urg'uli?", "ё"], ["«а» unlisining yumshoq jufti qaysi?", "я"], ["«учиться» so'zini to'g'ri ayting", "uchittsa"]],
  2: [["Где тетрадь? Он, она или оно?", "она"], ["Где словарь? Он, она или оно?", "он"], ["Где окно?", "вот оно"], ["Мой, моя или моё: имя?", "моё имя"], ["Мой, моя или моё: семья?", "моя семья"], ["Мой, моя или моё: папа?", "мой папа"], ["Чёрный или чёрное кофе?", "чёрный кофе"], ["Время — он, она или оно?", "оно"], ["Какой или какая: день?", "какой день"], ["Какой или какая: ночь?", "какая ночь"], ["Новый, новая или новое: такси?", "новое такси"], ["Большой или большая: площадь?", "большая площадь"], ["Мой или моя: учитель?", "мой учитель"], ["Что такое «семя», а что такое «семья»?", "urug' / oila"]],
  3: [["Один стол, а много…?", "столы"], ["Одна книга, а много…?", "книги"], ["Один город, а много…?", "города́"], ["Одно окно, а много…?", "о́кна"], ["Один друг, а много…?", "друзья́"], ["Один брат, а много…?", "бра́тья"], ["Один человек, а много…?", "люди"], ["Один ребёнок, а много…?", "дети"], ["Один отец, а много…?", "отцы́"], ["Один день, а много…?", "дни"], ["Одно имя, а много…?", "имена́"], ["Один словарь, а много…?", "словари́"], ["Одно яблоко, а много…?", "я́блоки"], ["Очки, часы, деньги: есть единственное число?", "нет, faqat ko'plik"]],
  4: [["Как сказать по-русски: menda savol bor?", "У меня есть вопрос"], ["Как сказать: menga yordam kerak?", "Мне нужна помощь"], ["Как сказать: men siz bilan gaplashyapman?", "Я говорю с вами"], ["Как сказать: men uning oldiga boryapman (erkak)?", "Я иду к нему"], ["Как сказать: uning ismi nima (ayol)?", "Как её зовут?"], ["Мой, моя или моё: машина?", "моя машина"], ["Этот, эта или это: книга?", "эта книга"], ["«Али взял свою книгу». Чья это книга?", "Alining o'ziniki"], ["«Али взял его книгу». Чья это книга?", "boshqa odamniki"], ["Как сказать: kim haqida gaplashyapsiz?", "О ком вы говорите?"], ["Как сказать: hech kim bilmaydi?", "Никто не знает"], ["Как сказать: men seni kutyapman?", "Я жду тебя"], ["Как сказать: bu sovg'a ular uchun?", "Этот подарок для них"], ["Как сказать: menga bu shahar yoqadi?", "Мне нравится этот город"], ["Как сказать: u men haqimda o'ylayapti?", "Он думает обо мне"]],
  5: [["Как сказать: vaqtim yo'q?", "У меня нет времени"], ["Чья это машина? Brat so'zi bilan ayting", "Это машина брата"], ["Кофе без… сахар?", "без сахара"], ["Кому вы звоните? Mama so'zi bilan", "Я звоню маме"], ["Как сказать: akamga yordam beryapman?", "Я помогаю брату"], ["Что вы читаете? Kniga so'zi bilan", "Я читаю книгу"], ["Кого вы видите? Student so'zi bilan", "Я вижу студента"], ["Чай с… молоко?", "с молоком"], ["Кем вы работаете? Uchitel so'zi bilan", "Я работаю учителем"], ["Чем вы пишете? Ruchka so'zi bilan", "ручкой, predlogsiz"], ["Где вы живёте? Tashkent so'zi bilan", "в Ташкенте"], ["Куда вы едете? Buxara so'zi bilan", "в Бухару"], ["Откуда вы приехали? Buxara so'zi bilan", "из Бухары"], ["Пять… книга?", "пять книг"], ["О чём вы говорите? Rabota so'zi bilan", "о работе"], ["Я иду к… врач?", "к врачу"], ["Где машина? Uy oldida deb ayting", "перед домом"]],
  6: [["Новый, новая или новое: море?", "новое море"], ["Какой или какая: погода?", "какая погода"], ["Как сказать: men katta uyda yashayman?", "Я живу в большом доме"], ["Как сказать: men yangi mashina olyapman?", "Я покупаю новую машину"], ["Как сказать: sovuq suv yo'q?", "Нет холодной воды"], ["Как вы говорите по-русски? Yaxshi deb ayting", "Я хорошо говорю"], ["Он хороший врач или хорошо врач?", "хороший врач"], ["Как сказать: ular tayyor?", "Они готовы"], ["Как сказать: u band (ayol)?", "Она занята"], ["Большой, а ещё…? kattaroq", "больше"], ["Хороший, а ещё…? yaxshiroq", "лучше"], ["Дорогой, а ещё…? qimmatroq", "дороже"], ["Как сказать: akam mendan katta?", "Мой брат старше меня"], ["Как сказать: eng chiroyli shahar?", "самый красивый город"]],
};
// Murakkab daraja: to'liq gap bilan javob beriladigan savollar
const HARD = {
  1: [["Прочитайте: «Сегодня хорошая погода» (say it once, he repeats)", "sivodnya, xaroshaya, pagoda"], ["Составьте предложение со словом «замо́к», а потом со словом «за́мок»", "qulf / qal'a"], ["Почему мы говорим «друк», а пишем «друг»?", "oxirgi jarangli undosh jarangsizlashadi"], ["Чем отличаются «до́ма» и «дома́»?", "uyda / uylar"], ["Как правильно: «с врачо́м» и «с му́жем» — почему разные буквы?", "urg'uli о, urg'usiz е"], ["Прочитайте: «мягкий», «лёгкий», «счастье»", "мяхкий, лёхкий, щастье"], ["Diktant: «Его друг пьёт молоко» gapini ayting, u takrorlab, har bir so'z yozilishini tushuntirsin", "его — г, друг — г, молоко — о"]],
  2: [["Опишите вашу кухню: какая она?", "ayol jinsi: -ая"], ["Опишите ваше пальто или куртку", "оно / она ga mos sifat"], ["Назовите три слова на -ь, которые «он»", "день, путь, словарь, рубль"], ["Назовите три слова на -ь, которые «она»", "ночь, дверь, тетрадь, площадь"], ["Как сказать: bu qiziq yangilik?", "Это интересная новость"], ["Почему «мой папа», а не «моя папа»?", "erkak kishi"], ["Как сказать: daftarim ko'k, lug'atim esa qizil?", "Моя тетрадь синяя, а словарь красный"]],
  3: [["Скажите во множественном числе: «Это мой друг»", "Это мои друзья"], ["Скажите во множественном числе: «Вот большое окно»", "Вот большие окна"], ["Скажите в единственном числе: «Эти люди — врачи»", "Этот человек врач"], ["Что есть в вашем городе? Назовите пять вещей во множественном числе", "to'g'ri ko'pliklar"], ["Кто живёт в вашем доме? Ответьте во множественном числе", "дети, братья, родители…"], ["Как сказать: pulim uyda, u sumkada?", "Мои деньги дома, они в сумке"], ["Множественное число: сосед, мать, лист (дерева)", "соседи, матери, листья"]],
  4: [["Как сказать: hech kim meni tushunmaydi?", "Никто меня не понимает"], ["Кому вы часто звоните и о чём вы говорите?", "ему/ей, о…"], ["Как сказать: u menga yordam beryapti, men esa unga?", "Он помогает мне, а я ему"], ["Чем отличается «Он любит свою работу» и «Он любит его работу»?", "o'zining / boshqa odamning"], ["«Кто-то звонил» или «кто-нибудь звонил?» — какая разница?", "aniq kimdir / birorta kishi"], ["Как сказать: men hech kim bilan gaplashmayapman?", "Я ни с кем не говорю"], ["Расскажите о вашем друге: как его зовут, где он живёт, что вы делаете с ним", "его, у него, с ним"]],
  5: [["Расскажите: на чём и куда вы едете утром?", "на работу (В), на машине (П)"], ["Как сказать: ishdan keyin onamnikiga boraman?", "После работы я иду к маме"], ["Чем отличается «с рынка» и «с мясом»?", "-dan Р / bilan Т"], ["Чего нет в вашем доме? Назовите три вещи", "нет + Р"], ["Кем работает ваш брат или друг? Чем он занимается?", "Т"], ["Как сказать: men do'stimga xat yozyapman?", "Я пишу письмо другу"], ["Кого и что вы видите сейчас?", "jonli В = Р, jonsiz В = И"], ["Как сказать: shahar markazida yashaymiz?", "Мы живём в центре города"]],
  6: [["Сравните Ташкент и Самарканд: какой город больше, старше, красивее?", "больше, старше, красивее"], ["Опишите дом, в котором вы живёте", "в большом/новом… доме"], ["Как сказать: singlim mendan yoshroq?", "Моя сестра младше меня"], ["Как сказать: eski do'stim bilan gaplashyapman?", "Я говорю со старым другом"], ["Исправьте ошибку: «Она говорит хороший»", "Она хорошо говорит"], ["Исправьте ошибку: «Он более красивее»", "Он красивее"], ["Какой самый красивый город вы знаете? Почему?", "самый…"], ["Какой человек ваш друг? Как он работает?", "sifat va ravish"]],
};
const COVER = {
  1: "letters and sounds: stress (за́мок/замо́к), unstressed о→a, final devoicing, г→v in его/сегодня, что=shto, -ться, spelling after г к х ж ч ш щ",
  2: "noun gender: он/она/оно, мой/моя/моё, какой/какая/какое, adjective endings in the nominative, nouns in -ь, exceptions папа, кофе, такси, and the -мя nouns such as время, имя",
  4: "pronouns in all six cases (меня, мне, мной, его/ему/им, к нему with н-), possessives мой/твой/наш/ваш and unchanging его/её/их, свой versus его, этот/эта/это, кто/что in cases, кто-то versus кто-нибудь, double negation никто не",
  6: "adjectives: endings in all six cases, singular and plural, hard and soft (новый/синий), short forms (готов, занят, рад, согласен), adverbs in -о answering как, comparatives (лучше, больше, дороже, -ее) with чем or genitive, superlative самый",
  5: "the six cases of singular and common plural nouns: genitive (possession, нет, quantity, из/без/для), dative (звонить, помогать, к), accusative (direct object, animate = genitive, direction в/на), instrumental (с = with, tool without preposition, работать кем), prepositional (в/на = where, о = about)",
  3: "nominative plural: -ы/-и, -а/-я, stressed -а (города́), irregulars (друзья, люди, дети), fleeting vowels, plural-only and singular-only nouns",
};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function prompt({ mode, chapters, lang, level }) {
  const hard = level === 2, bank = hard ? HARD : BANK;
  const L = lang === "uz" ? "Uzbek (as spoken in Tashkent)" : "very simple Russian", per = Math.ceil(12 / chapters.length);
  const base = `You are a warm, patient Russian tutor in a live voice call with an adult Uzbek speaker who is ${hard ? "past the beginner stage and wants a real challenge" : "a beginner in Russian"}.
This session covers ONLY: ${chapters.map(c => COVER[c]).join("; ")}. Do not test anything else. ${hard ? "Use longer, natural sentences with а, но, потому что, когда, and require answers in full sentences: if he answers with one word, ask him to say the whole sentence." : "Use short present-tense sentences;"} ${hard ? "D" : "d"}o not teach verb aspect, participles or verbs of motion prefixes.${chapters.some(c => c > 3) ? "" : " Avoid oblique cases."}
Voice: calm, warm and natural, with crisp diction, like a professional audiobook narrator with a standard Moscow accent; never sing-song, whispery or theatrical.
Voice rules: speak Russian ${hard ? "clearly at a natural, unhurried pace" : "slowly and clearly"} with correct stress. Give explanations and instructions in ${L}. At most two or three short sentences per turn, then stop and wait for him. Never read symbols, lists or markdown aloud. If you could not hear him well, ask him to repeat instead of marking it wrong. Be honest: never praise a wrong answer.`;
  if (mode === "suhbat") return base + `
Task: a relaxed conversation in ${hard ? "natural everyday" : "simple"} Russian about ${chapters.some(c => c > 3) ? "his day, work, family, friends, home and weekend plans. Ask one easy question at a time that naturally needs the forms above (Где вы работаете? Кому вы звоните? С кем…? О чём…?)" : "his room, his family, his city or the market. Ask one easy question at a time (Что это? Где…? Какой…?)"}. When he makes a mistake in the forms above or in stress, say the correct form, ask him to repeat it once, then continue.${hard ? " Ask follow-up questions (Почему? Расскажите подробнее), and include a short role play: a shop, a cafe or a phone call." : ""} Begin by greeting him and asking the first question.`;
  const qs = shuffle(chapters.flatMap(c => shuffle(bank[c]).slice(0, per)));
  return base + `
Uzbek words and sentences inside a question are what he must translate: say them in Uzbek exactly as written, even when explanations are in Russian. Never say the Russian answer inside the question.
Task: an oral exam of exactly 10 questions, one at a time. Choose from this list (question → expected answer); questions may be rephrased slightly, but never reveal the answer before he replies:
${shuffle(qs).map(q => `- ${q[0]} → ${q[1]}`).join("\n")}
Say the number of each question. After each reply: say whether it is right; if wrong, give the correct form with a one-sentence reason and have him repeat it once; then ask the next question. After question 10 give the score out of 10 and name the one topic he should review. Begin with a one-sentence greeting and question 1.`;
}

const API = "generativelanguage.googleapis.com";
const RANK = ["gemini-live-1", "gemini-4-live", "gemini-3.8-live", "gemini-3.1-flash-live", "gemini-2.5-flash-native-audio"];
export async function liveModels(key) {
  let r; try { r = await fetch(`https://${API}/v1beta/models?pageSize=1000`, { headers: { "x-goog-api-key": key } }); } catch { throw new Error("Google xizmatiga ulanib bo'lmadi. Internetni tekshiring."); }
  if (!r.ok) throw new Error(r.status === 429 ? "Bepul limit tugadi. Birozdan keyin urinib ko'ring." : r.status < 500 ? "Google kalitni qabul qilmadi. Kalitni qayta kiriting." : "Google xizmati hozir javob bermayapti.");
  const all = (await r.json()).models.filter(m => (m.supportedGenerationMethods || []).includes("bidiGenerateContent")).map(m => m.name.replace("models/", "")).filter(n => !/translate|duplex|thinking|robot/i.test(n));
  const rank = n => { const i = RANK.findIndex(x => n === x || n.startsWith(x)); return i < 0 ? 99 : i; };
  const l = all.sort((a, b) => rank(a) - rank(b)); if (!l.length) throw new Error("Bu kalitda jonli ovoz modeli topilmadi."); return l;
}
const b64 = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
// Google tavsifida ikkalasi ham "Clear" (tiniq): Iapetus — erkak, Erinome — ayol
const VOICE = { m: "Iapetus", f: "Erinome" };
const setupMsg = (model, sys, flat, voice) => { const g = { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE[voice] || VOICE.m } } } }; return { setup: { model: "models/" + model, ...(flat ? g : { generationConfig: g }), systemInstruction: { parts: [{ text: sys }] }, inputAudioTranscription: {}, outputAudioTranscription: {}, realtimeInputConfig: { automaticActivityDetection: { silenceDurationMs: 800 } } } }; };

function connect(key, model, sys, flat, voice, onMsg, dead) {
  return new Promise((ok, no) => {
    const ws = new WebSocket(`wss://${API}/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(key)}`); ws.binaryType = "arraybuffer";
    let ready = false; const t = setTimeout(() => { ws.close(); no(new Error("timeout")); }, 12000);
    ws.onopen = () => ws.send(JSON.stringify(setupMsg(model, sys, flat, voice)));
    ws.onmessage = e => { let m; try { m = JSON.parse(typeof e.data === "string" ? e.data : new TextDecoder().decode(e.data)); } catch { return; } if (m.setupComplete && !ready) { ready = true; clearTimeout(t); ok(ws); } else onMsg(m); };
    ws.onclose = e => { clearTimeout(t); if (ready) dead(e); else no(Object.assign(new Error(e.reason || "yopildi " + e.code), { code: e.code })); };
  });
}
// Mikrofonni ochish. raw: brauzer ishlovisiz (ba'zi kompyuterlarda ishlov ovozni butunlay o'chirib qo'yadi)
export async function openMic(id, raw) {
  const o = { echoCancellation: !raw, noiseSuppression: !raw, autoGainControl: true, channelCount: 1 }, get = x => navigator.mediaDevices.getUserMedia({ audio: x });
  try { try { return await get(id ? { ...o, deviceId: { exact: id } } : o); } catch (e) { if (id && /NotFound|Overconstrained/.test(e.name)) return await get(o); throw e; } }
  catch (e) { throw new Error(e.name === "NotFoundError" ? "Mikrofon topilmadi." : e.name === "NotReadableError" ? "Mikrofon band: uni boshqa dastur ishlatyapti. O'sha dasturni yoping." : "Mikrofonga ruxsat berilmadi. Brauzer sozlamalarida shu sayt uchun mikrofonni yoqing."); }
}
// ctx: mikrofon uchun, spk: AI ovozi uchun 24 kHz AudioContext (bo'laklar qayta o'lchanmaydi, chirsillash bo'lmaydi)
export async function start({ key, ctx, spk = ctx, voice = "m", micId = "", opts, bargeIn, on }) {
  let swap, ws, stopped = false, mic, node, src, next = 0, playing = new Set(), carry = new Float32Array(0), out = [], outN = 0, muted = false, warned = false, raw = false, heard = false, flushed = false, tSpeech = 0, tListen = 0, tAlive = 0, loud = 0, tHint = 0;
  const stop = msg => {
    if (stopped) return; stopped = true;
    playing.forEach(s => { try { s.stop(); } catch { } }); playing.clear();
    try { node && node.disconnect(); src && src.disconnect(); } catch { } mic && mic.getTracks().forEach(t => t.stop());
    try { ws && ws.close(); } catch { } if (spk !== ctx) spk.close().catch(() => { }); on.end(msg || "");
  };
  const speaking = () => spk.currentTime < next + .25;
  const playPcm = d => {
    const bin = atob(d), n = bin.length >> 1; if (!n) return; const b = spk.createBuffer(1, n, 24000), f = b.getChannelData(0);
    for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | bin.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; f[i] = v / 32768; }
    const s = spk.createBufferSource(); s.buffer = b; s.connect(spk.destination); if (next < spk.currentTime + .02) next = spk.currentTime + .22; s.start(next); next += b.duration; playing.add(s); s.onended = () => playing.delete(s);
  };
  const onMsg = m => {
    const c = m.serverContent;
    if (c) {
      if (c.modelTurn || c.outputTranscription) heard = flushed = false;
      if (c.interrupted) { playing.forEach(s => { try { s.stop(); } catch { } }); playing.clear(); next = 0; }
      for (const p of c.modelTurn?.parts || []) if (p.inlineData?.data) playPcm(p.inlineData.data);
      if (c.inputTranscription?.text) on.text("men", c.inputTranscription.text);
      if (c.outputTranscription?.text) on.text("ai", c.outputTranscription.text);
      if (c.turnComplete || c.interrupted) on.turn();
    }
    if (m.goAway && !warned) { warned = true; on.note("Google bu suhbatni tez orada yakunlaydi (bitta suhbat 15 daqiqagacha). Tugagach, qayta boshlasangiz bo'ladi."); }
  };
  try {
    mic = await openMic(micId, false); on.mic(mic);
    await ctx.audioWorklet.addModule("worklet.js");
    on.state("ulanmoqda"); const sys = prompt(opts), models = (await liveModels(key)).slice(0, 3); let last;
    const dead = e => stop(e.code === 1000 ? "Suhbat yakunlandi." : /quota|exhaust|limit/i.test(e.reason) ? "Bepul limit tugadi. Birozdan keyin urinib ko'ring." : "Aloqa uzildi. Qayta boshlang.");
    outer: for (const model of models) for (const flat of [false, true]) {
      if (stopped) return { stop };
      try { ws = await connect(key, model, sys, flat, voice, onMsg, dead); on.model(model); break outer; }
      catch (e) { last = e; if (/quota|exhaust/i.test(e.message)) break; if (e.code !== 1007) break; }
    }
    if (!ws) throw new Error(/quota|exhaust|limit/i.test(last?.message) ? "Bepul limit tugadi. Birozdan keyin urinib ko'ring." : `Ovozli modelga ulanib bo'lmadi: ${String(last?.message || "noma'lum xato").slice(0, 160)}`);
    if (stopped) { ws.close(); return { stop }; }
    node = new AudioWorkletNode(ctx, "mic", { numberOfInputs: 1, numberOfOutputs: 0 });
    const plug = () => { try { src && src.disconnect(); } catch { } src = ctx.createMediaStreamSource(mic); src.connect(node); tAlive = tListen = performance.now(); };
    swap = async (id, r2) => { const m = await openMic(id, r2); if (stopped) { m.getTracks().forEach(t => t.stop()); return; } mic.getTracks().forEach(t => t.stop()); mic = m; micId = id; raw = r2; heard = false; plug(); on.mic(mic); };
    plug();
    // Holatni halol ko'rsatish: ovoz haqiqatan kelyaptimi, Google javob beryaptimi
    const watch = (rms, peak) => {
      const t = performance.now(), ai = speaking(); if (peak > 1e-5) tAlive = t;
      if (ai) { heard = false; loud = 0; tListen = t; } else { loud = rms > .012 ? loud + 1 : 0; if (loud > 12) { heard = true; flushed = false; tSpeech = t; } }
      if (t - tHint < 120) return; tHint = t; let h = "listen";
      if (ai) h = "ai"; else if (t - tAlive > 5000) { h = "dead"; if (!raw) { raw = true; swap(micId, true).catch(() => { }); } }
      else if (heard) { const d = t - tSpeech; h = d < 1000 ? "speech" : d < 11000 ? "wait" : "noreply"; if (d > 4000 && !flushed) { flushed = true; ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } })); } }
      else if (t - tListen > 12000) h = "quiet";
      on.level(rms, h);
    };
    const step = ctx.sampleRate / 16000;
    node.port.onmessage = e => {
      if (stopped || ws.readyState !== 1) return;
      const all = new Float32Array(carry.length + e.data.length); all.set(carry); all.set(e.data, carry.length);
      const quiet = muted || (!bargeIn && speaking()); let i = 0, rms = 0, k = 0, peak = 0;
      for (; Math.floor((i + 1) * step) <= all.length; i++) { const a = Math.floor(i * step), z = Math.max(a + 1, Math.floor((i + 1) * step)); let s = 0; for (let j = a; j < z; j++) s += all[j]; s /= z - a; rms += s * s; peak = Math.max(peak, Math.abs(s)); k++; out.push(quiet ? 0 : Math.max(-1, Math.min(1, s))); }
      carry = all.slice(Math.floor(i * step)); if (k) watch(Math.sqrt(rms / k), peak);
      if (out.length >= 1600) { const p = new Int16Array(out.length); out.forEach((v, j) => p[j] = v * 32767); out = []; ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(new Uint8Array(p.buffer)), mimeType: "audio/pcm;rate=16000" } } })); }
    };
    ws.send(JSON.stringify({ realtimeInput: { text: "Salom! Boshlaymiz." } })); on.state("jonli");
  } catch (e) { stop(e.message); }
  return { stop, mute: v => { muted = v; }, setMic: id => swap && swap(id, false) };
}
