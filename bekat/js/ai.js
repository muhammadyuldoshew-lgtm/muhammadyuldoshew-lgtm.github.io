// AI faqat gapirish mashqida ishlatiladi. Kalit shu brauzerda saqlanadi va faqat tanlangan provayderga yuboriladi.
export const PROV = {
  gemini: { name: 'Google Gemini', def: 'gemini-3.5-flash-lite', url: 'https://aistudio.google.com/apikey', note: "Bepul limiti bor. Bepul rejimda Google suhbat matnidan o'z mahsulotlarini yaxshilash uchun foydalanishi mumkin." },
  openai: { name: 'OpenAI', def: '', url: 'https://platform.openai.com/api-keys', note: "Pullik. Hisobingizda oylik limit qo'ying." },
  anthropic: { name: 'Anthropic Claude', def: 'claude-haiku-5-5', url: 'https://console.anthropic.com/settings/keys', note: "Pullik. Hisobingizda oylik limit qo'ying." },
};
const H = (p, key) => p === 'gemini' ? { 'x-goog-api-key': key } : p === 'openai' ? { Authorization: 'Bearer ' + key } : { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
async function req(url, opt) {
  let r; try { r = await fetch(url, opt); } catch { throw new Error("AI xizmatiga ulanib bo'lmadi. Internetni tekshiring."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const s = r.status, m = j.error?.message || '';
    throw new Error(s === 429 ? "Limit tugadi. Birozdan keyin yana urinib ko'ring." : s === 401 || s === 403 || /api key/i.test(m) ? "Kalit qabul qilinmadi. Sozlamalarda qayta kiriting." : s === 404 ? "Bu model topilmadi. Sozlamalarda boshqasini tanlang." : `AI xatosi (${s}). ${m.slice(0, 140)}`);
  }
  return j;
}
export async function models(p, key) {
  if (p === 'gemini') return (await req('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: H(p, key) })).models.filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && !/image|tts|embed|audio|live|robot|vision|veo|lyria/i.test(m.name)).map(m => m.name.replace('models/', ''));
  if (p === 'openai') return (await req('https://api.openai.com/v1/models', { headers: H(p, key) })).data.map(m => m.id).filter(x => /^gpt|^o\d/.test(x) && !/audio|image|realtime|transcribe|tts|search|instruct/i.test(x)).sort().reverse();
  return (await req('https://api.anthropic.com/v1/models?limit=100', { headers: H(p, key) })).data.map(m => m.id);
}
export async function chat({ prov, key, model }, system, msgs) {
  const h = { 'content-type': 'application/json', ...H(prov, key) }; let text, u;
  if (prov === 'gemini') {
    const j = await req(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: h, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: msgs.map(m => ({ role: m.r === 'a' ? 'model' : 'user', parts: [{ text: m.t }] })), generationConfig: { responseMimeType: 'application/json' } }) });
    text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''); u = [j.usageMetadata?.promptTokenCount, (j.usageMetadata?.candidatesTokenCount || 0) + (j.usageMetadata?.thoughtsTokenCount || 0)];
  } else if (prov === 'openai') {
    const j = await req('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: h, body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, ...msgs.map(m => ({ role: m.r === 'a' ? 'assistant' : 'user', content: m.t }))], response_format: { type: 'json_object' } }) });
    text = j.choices?.[0]?.message?.content || ''; u = [j.usage?.prompt_tokens, j.usage?.completion_tokens];
  } else {
    const j = await req('https://api.anthropic.com/v1/messages', { method: 'POST', headers: h, body: JSON.stringify({ model, max_tokens: 500, system, messages: msgs.map(m => ({ role: m.r === 'a' ? 'assistant' : 'user', content: m.t })) }) });
    text = (j.content || []).map(c => c.text || '').join(''); u = [j.usage?.input_tokens, j.usage?.output_tokens];
  }
  return { ...parse(text), u: [u[0] || 0, u[1] || 0] };
}
export function parse(text) {
  const m = text.match(/\{[\s\S]*\}/);
  try { const j = JSON.parse(m[0]); if (typeof j.r === 'string') return { r: j.r, c: (Array.isArray(j.c) ? j.c : []).filter(x => x && x.w && x.f).slice(0, 2), b: typeof j.b === 'string' ? j.b : null }; } catch { }
  return { r: text.replace(/[{}"]/g, '').trim().slice(0, 300) || 'Извините, повторите, пожалуйста.', c: [], b: null };
}
// AI topgan xato -> xaritadagi bekat
export const TAGS = { gender: 'g.gender', plural: 'g.plural', possessive: 'g.poss', conjugation: 'g.pres2', past: 'g.past', future: 'g.aspfut', prepositional: 'g.loc', accusative: 'g.acc', animate: 'g.accan', genitive: 'g.gen', numbers: 'g.num', dative: 'g.dat', instrumental: 'g.ins', adjective: 'g.adjobl', aspect: 'g.asp', imperative: 'g.imp', reflexive: 'g.refl', pronoun: 'g.pron', where_whereto: 'g.where', time: 'g.time', comparative: 'g.comp', motion: 'g.go2', prefix: 'g.pref1', plural_cases: 'g.plobl', kotoryi: 'g.kotor', chtoby: 'g.chtoby', conditional: 'g.esli', conjunction: 'g.conj', negation: 'g.nikto', government: 'g.govern', short_adj: 'g.short' };
export const system = ({ role, level, weak, open }) => `You role-play a friendly native Russian speaker in a spoken conversation. Scene: ${role}
You opened with: «${open}»
Learner: adult Uzbek speaker, level ${level}.${weak.length ? ' Weak points, elicit them naturally: ' + weak.join(', ') + '.' : ''}
Rules: stay in the scene; reply in Russian, 1-2 short spoken sentences suited to ${level}; end with a question or a prompt to continue. Learner text comes from speech recognition: ignore punctuation, letter case, ё/е and obvious mishearings. Report at most 2 real grammar or word-choice errors from the learner's LAST message only; none if it is fine.
Return only JSON: {"r":"your Russian reply","c":[{"w":"wrong fragment","f":"corrected fragment","u":"why, one short sentence in Uzbek (Latin script)","t":"one of: ${Object.keys(TAGS).join('|')}|other"}],"b":"more natural version of the learner's sentence, or null"}`;
