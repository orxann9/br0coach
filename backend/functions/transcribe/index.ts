// br0coach — speech → text for voice food logging (Supabase Edge Function).
// The phone records a short clip and sends it here; we transcribe it in the chosen language (Azerbaijani by default),
// so it works the same on iPhone and Android, without the phone's own dictation (which has no Azerbaijani on iPhone).
// Only signed-in users may call it. Needs the secret OPENAI_API_KEY (or GEMINI_API_KEY) in the project's Edge Function secrets.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const LANG: Record<string, string> = { az: 'az', ru: 'ru', en: 'en' };
// vocabulary hint: food words and units people say, so they are spelled right
const HINT: Record<string, string> = {
  az: 'Yemək siyahısı: iki yumurta, 150 qram toyuq döşü, bir stəkan kefir, yarım kasa plov, 200 q kəsmik, bir dilim çörək, alma, banan, düyü, qarabaşaq, yulaf, pendir, qatıq, ayran, süd, balıq, mal əti, kartof, salat, xörək qaşığı, porsiya.',
  ru: 'Список еды: два яйца, 150 грамм куриной грудки, стакан кефира, тарелка гречки, 200 г творога, ломтик хлеба.',
  en: 'Food list: two eggs, 150 grams of chicken breast, a cup of kefir, a bowl of rice, 200 g cottage cheese, a slice of bread.'
};

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function openai(key: string, bytes: Uint8Array, mime: string, lang: string): Promise<string> {
  const ext = /mp4|m4a|aac/.test(mime) ? 'mp4' : /ogg/.test(mime) ? 'ogg' : /wav/.test(mime) ? 'wav' : 'webm';
  const fd = new FormData();
  fd.append('file', new Blob([bytes], { type: mime || 'audio/webm' }), 'speech.' + ext);
  fd.append('model', Deno.env.get('OPENAI_STT_MODEL') || 'gpt-4o-mini-transcribe');
  fd.append('language', lang);
  fd.append('prompt', HINT[lang] || '');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('openai ' + r.status + ' ' + (j?.error?.message || ''));
  return String(j.text || '');
}

async function gemini(key: string, bytes: Uint8Array, mime: string, lang: string): Promise<string> {
  let bin = ''; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const name = { az: 'Azerbaijani', ru: 'Russian', en: 'English' }[lang] || 'Azerbaijani';
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash';
  const body = { contents: [{ parts: [
    { text: `Transcribe this short voice note word for word in ${name}. It lists foods and amounts. Reply with the transcript only, no comments. ${HINT[lang] || ''}` },
    { inline_data: { mime_type: (mime || 'audio/webm').split(';')[0], data: btoa(bin) } }
  ] }] };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('gemini ' + r.status + ' ' + (j?.error?.message || ''));
  return String(j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || '').trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const caller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false } });
    const { data: me, error: meErr } = await caller.auth.getUser();
    if (meErr || !me.user) return json({ error: 'auth' }, 401);

    const oa = Deno.env.get('OPENAI_API_KEY'), gm = Deno.env.get('GEMINI_API_KEY');
    if (!oa && !gm) return json({ error: 'not_configured' }, 503);

    const body = await req.json().catch(() => ({}));
    const audio = typeof body.audio === 'string' ? body.audio : '';
    const mime = typeof body.mime === 'string' ? body.mime.slice(0, 60) : 'audio/webm';
    const lang = LANG[String(body.lang)] || 'az';
    if (!audio || audio.length > 4_000_000) return json({ error: 'bad audio' }, 400); // ~3 MB of sound, far more than 60 s
    const bytes = b64ToBytes(audio);
    const text = oa ? await openai(oa, bytes, mime, lang) : await gemini(gm!, bytes, mime, lang);
    return json({ text });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
