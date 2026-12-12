/* Sors web MVP — plain JavaScript, no build step. */
(() => {
  'use strict';
  const cfg = window.SORS_CONFIG;
  const I18N = window.SORS_I18N;
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  const $app = document.getElementById('app');
  const $tabbar = document.getElementById('tabbar');
  const $toast = document.getElementById('toast');

  const S = {
    session: null, profile: null, lang: (() => { try { const v = localStorage.getItem('sors-lang'); if (v) return v; } catch (e) {} return /^th\b/i.test(navigator.language || '') ? 'th' : 'en'; })(),
    cards: [], cardById: {}, spreads: [], urls: {}, backUrl: '',
    read: null, readingsCache: null
  };

  // ---------- helpers ----------
  const t = (k, vars) => {
    let s = (I18N[S.lang] && I18N[S.lang][k]) || I18N.en[k] || k;
    if (vars) Object.keys(vars).forEach(v => { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (row, base) => row[base + '_' + S.lang] || row[base + '_en'] || '';
  const toast = msg => {
    $toast.textContent = msg; $toast.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { $toast.hidden = true; }, 2400);
  };
  // A toast with Undo: the action only happens when the toast closes (heuristic 3, Dec 11).
  const toastUndo = (msg, onUndo, onCommit) => {
    if (toastUndo._commit) { toastUndo._commit(); }
    let done = false;
    const commit = () => { if (done) return; done = true; toastUndo._commit = null; $toast.hidden = true; onCommit(); };
    toastUndo._commit = commit;
    $toast.innerHTML = `<span>${esc(msg)}</span><button type="button" class="toast-undo">${esc(t('undo'))}</button>`;
    $toast.hidden = false; clearTimeout(toast._t);
    $toast.querySelector('.toast-undo').addEventListener('click', () => { if (done) return; done = true; toastUndo._commit = null; clearTimeout(toast._t); $toast.hidden = true; onUndo(); });
    toast._t = setTimeout(commit, 6000);
  };
  const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };
  const setLang = lang => {
    S.lang = lang; localStorage.setItem('sors-lang', lang);
    document.documentElement.lang = lang;
  };
  // Appearance: auto follows the phone; light and dark are fixed. Kept per device.
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const themePref = () => { try { return localStorage.getItem('sors-theme') || 'auto'; } catch (e) { return 'auto'; } };
  const applyTheme = () => {
    const p = themePref(); const dark = p === 'dark' || (p === 'auto' && mq && mq.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', dark ? '#141A45' : '#0E2A5A');
  };
  applyTheme();
  if (mq) { const onChange = () => { if (themePref() === 'auto') applyTheme(); }; mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange); }
  const fmtDate = iso => new Date(iso).toLocaleDateString(S.lang === 'th' ? 'th-TH' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const signFor = dateStr => {
    if (!dateStr) return null;
    const [, m, d] = dateStr.split('-').map(Number);
    const md = m * 100 + d;
    // signs sorted by start date (month*100+day); the last start on/before the date wins, else Capricorn
    const sorted = window.SORS_SIGNS.slice().sort((x, y) => (x[0] * 100 + x[1]) - (y[0] * 100 + y[1]));
    let found = sorted[sorted.length - 1]; // Capricorn (Dec 22) also covers Jan 1–19
    sorted.forEach(s => { if (md >= s[0] * 100 + s[1]) found = s; });
    return found;
  };
  const persona = () => (S.profile && S.profile.reader_persona) || 'tom';
  const personaName = p => (p === 'jasper' ? 'Jasper' : 'Tom');
  // Tom/Jasper's stage directions (*leans in*, *tail swish*) become a movement of the avatar instead of words in the bubble.
  // The words stay for screen readers. The newest reader message is "speaking": its avatar is a little bigger.
  const ACTIONS = [
    [/lean|เอนตัว/i, 'act-lean'], [/tail|swish|wag|สะบัดหาง|กระดิกหาง/i, 'act-swish'],
    [/paw|เขี่ย|ตะปบ/i, 'act-paw'], [/nod|พยักหน้า/i, 'act-nod'], [/tilt|เอียงหัว|เอียงคอ/i, 'act-tilt']
  ];
  // In-character "thinking" lines shown while the reader pauses before speaking.
  const THINK = {
    en: {
      tom: ['{n} is studying the card…', '{n} narrows his eyes at the spread…', '{n} flicks an ear, thinking…', '{n} washes a paw while he thinks…', '{n} is choosing his words…'],
      jasper: ['{n} is sniffing the cards…', '{n} tilts his head, thinking…', '{n} wags slowly while he thinks…', '{n} is digging for the right words…', '{n} perks up his ears…'],
      calm: '{n} is thinking…'
    },
    th: {
      tom: ['{n} กำลังจ้องไพ่ใบนี้…', '{n} หรี่ตามองไพ่…', '{n} กระดิกหูครุ่นคิด…', '{n} เลียอุ้งเท้าไปคิดไป…', '{n} กำลังเลือกคำพูด…'],
      jasper: ['{n} กำลังดมไพ่…', '{n} เอียงหัวครุ่นคิด…', '{n} กระดิกหางช้า ๆ ไปคิดไป…', '{n} กำลังขุดหาคำที่ใช่…', '{n} ยกหูตั้งใจฟัง…'],
      calm: '{n} กำลังคิด…'
    }
  };
  let lastThink = -1;
  function thinkLine(p, calmMode) {
    const set = THINK[S.lang] || THINK.en; const n = personaName(p);
    if (calmMode) return set.calm.replace('{n}', n);
    const list = set[p === 'jasper' ? 'jasper' : 'tom'];
    let k = Math.floor(Math.random() * list.length); if (k === lastThink) k = (k + 1) % list.length; lastThink = k;
    return list[k].replace('{n}', n);
  }
  function thinkingMsg(avatarHtml, line) {
    return `<div class="msg reader speaking thinking"><div class="avatar act-think" aria-hidden="true">${avatarHtml}</div><div class="bubble typing" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="think-line">${esc(line)}</span></div></div>`;
  }
  function readerMsg(text, avatarHtml, o) {
    o = o || {};
    const m = /^\s*\*([^*]+)\*\s*/.exec(text || '');
    const action = m ? m[1].trim() : '';
    const words = m ? text.slice(m[0].length) : (text || '');
    const hit = action && ACTIONS.find(a => a[0].test(action));
    const act = o.fresh ? (hit ? hit[1] : 'act-talk') : '';
    return `<div class="msg reader ${o.fresh ? 'pop' : ''} ${o.speaking ? 'speaking' : ''}" data-act="${esc(action)}"><div class="avatar ${act}" aria-hidden="true">${avatarHtml}</div><div class="bubble">${action ? `<span class="sr-only">${esc(action)}. </span>` : ''}${esc(words)}</div></div>`;
  }
  const personaEmoji = p => (p === 'jasper' ? '🐶' : '🐱');
  const personaAvatar = p => `<img class="av-img" src="${p === 'jasper' ? 'jasper' : 'tom'}-avatar.webp" alt="" width="192" height="192" decoding="async">`;
  const imgUrl = cardId => S.urls[cardId + '.webp'] || '';

  // ---------- data ----------
  async function loadStatic() {
    if (S.cards.length) return;
    const [{ data: cards, error: e1 }, { data: spreads, error: e2 }] = await Promise.all([
      sb.from('cards').select('id,arcana,suit,number,name_en,name_th,keywords_up_en,keywords_rev_en,meaning_up_en,meaning_rev_en,keywords_up_th,keywords_rev_th,meaning_up_th,meaning_rev_th,image_path').order('id'),
      sb.from('spreads').select('*').order('sort_order')
    ]);
    if (e1 || e2) throw (e1 || e2);
    S.cards = cards; S.spreads = spreads;
    cards.forEach(c => { S.cardById[c.id] = c; });
    const paths = cards.map(c => c.image_path).concat(['card-back.webp', 'watermark.webp']);
    const { data: signed, error: e3 } = await sb.storage.from(cfg.cardsBucket).createSignedUrls(paths, 60 * 60 * 12);
    if (e3) throw e3;
    signed.forEach(s => { if (s.signedUrl) S.urls[s.path] = s.signedUrl; });
    // Card back lives in the app itself (triple moon, Dec 11), not the private bucket.
    S.backUrl = 'card-back.webp';
    if (S.urls['watermark.webp']) document.documentElement.style.setProperty('--wm-home', `url('${S.urls['watermark.webp']}')`);
    // warm the cache for the card back
    if (S.backUrl) { const i = new Image(); i.src = S.backUrl; }
  }
  async function loadProfile() {
    const { data, error } = await sb.from('profiles').select('*').eq('id', S.session.user.id).maybeSingle();
    if (error) throw error;
    S.profile = data || { id: S.session.user.id };
    if (S.profile.language) setLang(S.profile.language);
    loadDraft();
  }
  // A reading in progress is kept as a draft (memory + this browser), so closing it never loses it silently.
  const draftKey = () => 'sors-draft-' + (S.session && S.session.user.id);
  function saveDraft() { try { if (S.read && S.read.topic) localStorage.setItem(draftKey(), JSON.stringify(S.read)); } catch (e) { /* storage off */ } }
  function clearDraft() { S.read = null; try { localStorage.removeItem(draftKey()); } catch (e) { /* storage off */ } }
  function loadDraft() { if (S.read) return; try { const d = JSON.parse(localStorage.getItem(draftKey()) || 'null'); if (d && d.topic) S.read = d; } catch (e) { /* ignore */ } }
  const hasDraft = () => !!(S.read && S.read.topic);
  async function saveProfile(patch) {
    const { data, error } = await sb.from('profiles').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', S.session.user.id).select().single();
    if (error) throw error;
    S.profile = data;
  }
  async function loadReadings() {
    const { data, error } = await sb.from('readings')
      .select('id,topic,question,spread,outcome,outcome_note,created_at,session_id,reader_name,reading_cards(position,position_label,card_id,is_reversed),action_items(id,text,is_done,source,card_id,created_at)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    data.forEach(r => { r.reading_cards.sort((a, b) => a.position - b.position); r.action_items.sort((a, b) => a.created_at.localeCompare(b.created_at)); });
    S.readingsCache = data;
    return data;
  }

  // ---------- icons ----------
  // Font Awesome Pro icons load from the private-licence icon file in Supabase storage (brand bucket), never from this repo.
  // Until it loads (or if it fails), each icon shows its built-in fallback.
  // Icons: Font Awesome Regular at rest, Solid for the selected tab (from the Sors design system's Icons group).
  // Inlined so they take currentColor and never wait on a network file.
  const ICON_R = {
    // Zodiac (Font Awesome Pro Regular)
    "aries": ["0 0 512 512", "M408.5 0c26.6 0 53.2 10.2 73.5 30.5 40.6 40.6 40.6 106.4 0 147.1l-7.4 7.4c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l7.4-7.4c21.9-21.9 21.9-57.3 0-79.2-10.9-10.9-25.2-16.4-39.6-16.4l-5.6 .2c-27.5 2.5-50.3 23.1-55 50.8l-67.7 393c-.1 .4-.2 .7-.3 1.1 0 .2-.1 .4-.1 .6-.3 1.3-.8 2.5-1.2 3.6-.3 .7-.6 1.3-1 1.9-.4 .8-.8 1.5-1.3 2.2-.4 .6-.8 1.1-1.3 1.6-.5 .6-1 1.3-1.6 1.9s-1.2 1.1-1.9 1.6c-.5 .4-1.1 .9-1.6 1.3-.7 .5-1.5 .8-2.2 1.3-.6 .3-1.2 .7-1.9 1-1.2 .5-2.4 .9-3.6 1.2-.2 0-.4 .1-.6 .1-.4 .1-.7 .2-1.1 .3-1 .2-1.9 .2-2.9 .3-.4 0-.8 0-1.2 0-.4 0-.8 0-1.2 0-1 0-1.9-.1-2.9-.3-.4-.1-.7-.2-1.1-.3-.2 0-.4-.1-.6-.1-1.3-.3-2.5-.8-3.6-1.2-.7-.3-1.3-.6-1.9-1-.8-.4-1.5-.8-2.2-1.3-.6-.4-1.1-.8-1.6-1.3-.6-.5-1.3-1-1.9-1.6s-1.1-1.2-1.6-1.9c-.4-.5-.9-1.1-1.3-1.6-.5-.7-.8-1.5-1.2-2.2-.3-.6-.7-1.2-1-1.9-.5-1.2-.9-2.4-1.3-3.6 0-.2-.1-.4-.1-.6-.1-.4-.2-.7-.2-1.1L165.1 99c-4.8-27.6-27.6-48.3-55-50.8l-5.6-.2c-14.4 0-28.7 5.5-39.6 16.4-21.9 21.9-21.9 57.3 0 79.2l7.4 7.4c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0L31 177.5C-9.7 136.9-9.7 71.1 31 30.5 51.3 10.2 77.9 0 104.5 0l9.9 .4c48.9 4.4 89.5 41.2 98 90.4l44.1 255.9 44.1-255.9c8.5-49.2 49-86 98-90.4l9.9-.4z"],
    "taurus": ["0 0 384 512", "M336-16c13.3 0 24 10.7 24 24 0 59.9-31.4 112.4-78.5 142.1 60.9 32.2 102.5 96.2 102.5 169.9 0 106-86 192-192 192S0 426 0 320C0 246.3 41.5 182.3 102.5 150.1 55.3 120.4 24 67.9 24 8 24-5.3 34.7-16 48-16S72-5.3 72 8c0 66.3 53.7 120 120 120S312 74.3 312 8c0-13.3 10.7-24 24-24zM192 176a144 144 0 1 0 0 288 144 144 0 1 0 0-288z"],
    "gemini": ["0 0 448 512", "M409 5.3C419.4-3 434.5-1.3 442.8 9s6.6 25.5-3.8 33.8c-5.3 4-10.8 7.9-16.4 11.5-10.2 6.5-24.9 15.1-43.6 23.6-8.2 3.8-17.2 7.4-27 11l0 334.3c9.7 3.6 18.8 7.3 27 11 18.7 8.5 33.4 17.1 43.6 23.6 5.6 3.6 11.1 7.5 16.4 11.5 10.3 8.3 12.1 23.4 3.8 33.8s-23.4 12-33.7 3.7c-3.9-3.1-8.1-5.8-12.3-8.5-8.6-5.5-21.3-12.9-37.7-20.4-32.7-15-79.3-29.8-135-29.8S121.7 462.9 89 477.8c-16.3 7.5-29.1 14.9-37.7 20.4-4.2 2.7-8.4 5.4-12.3 8.5-10.3 8.3-25.4 6.6-33.7-3.7S-1.3 477.5 9 469.3c5.3-4 10.8-7.9 16.4-11.5 10.2-6.5 24.9-15.1 43.6-23.6 8.2-3.8 17.2-7.4 27-11L96 88.8C86.3 85.2 77.3 81.6 69 77.8 50.4 69.3 35.6 60.7 25.5 54.2 19.8 50.6 14.4 46.8 9 42.8-1.3 34.5-3 19.4 5.3 9S28.6-3 39 5.3c3.9 3.1 8.2 5.8 12.3 8.5 8.6 5.5 21.3 12.9 37.7 20.4 32.7 15 79.3 29.8 135 29.8S326.3 49.2 359 34.2c16.3-7.5 29.1-14.9 37.7-20.4 4.2-2.7 8.4-5.4 12.3-8.5zM304 103c-24.1 5.4-51 9-80 9s-55.9-3.6-80-9l0 305.9c24.1-5.4 51-8.9 80-8.9s55.9 3.5 80 8.9L304 103z"],
    "cancer": ["0 0 512 512", "M408 152c57.4 0 104 46.6 104 104 0 141.4-114.6 256-256 256-54.4 0-104.8-17-146.3-45.9-10.9-7.6-13.5-22.5-5.9-33.4s22.5-13.5 33.4-6c33.7 23.5 74.6 37.3 118.8 37.3 78.9 0 147.5-43.9 182.8-108.7-9.7 3-20.1 4.7-30.8 4.7-57.4 0-104-46.6-104-104s46.6-104 104-104zM256 0c54.4 0 104.8 17 146.3 45.9 10.9 7.6 13.5 22.5 5.9 33.4s-22.5 13.5-33.4 6c-33.7-23.5-74.6-37.3-118.8-37.3-78.9 0-147.6 43.9-182.8 108.6 9.7-3 20.1-4.6 30.8-4.6 57.4 0 104 46.6 104 104S161.4 360 104 360 0 313.4 0 256C0 254.1 .1 252.2 .2 250.3 3.2 111.5 116.5 0 256 0zM104 200a56 56 0 1 0 0 112 56 56 0 1 0 0-112zm304 0a56 56 0 1 0 0 112 56 56 0 1 0 0-112z"],
    "leo": ["0 0 512 512", "M256 0c70.7 0 128 57.3 128 128l0 1.4-.2 1.3-31.8 278.2c.5 30.5 25.4 55.1 56 55.1 30.9 0 56-25.1 56-56l0-48c0-13.3 10.7-24 24-24s24 10.7 24 24l0 48c0 57.4-46.6 104-104 104S304 465.4 304 408l0-1.4 .2-1.3 31.8-278.2c-.5-43.7-36.1-79-79.9-79-44.2 0-80 35.8-80 80l0 3.7c0 6.3 .7 12.7 2.2 18.8L221 336.2c2 8.6 3 17.5 3 26.4l0 5.4c0 61.9-50.1 112-112 112S0 429.9 0 368 50.1 256 112 256c15.3 0 29.9 3.1 43.2 8.7L131.4 161.3c-2.2-9.7-3.4-19.7-3.4-29.6l0-3.7C128 57.3 185.3 0 256 0zM112 304a64 64 0 1 0 0 128 64 64 0 1 0 0-128z"],
    "virgo": ["0 0 640 512", "M72 32c27 0 51.2 12.2 67.3 31.4 18.2-19.3 44-31.4 72.7-31.4 30.4 0 57.7 13.7 76 35.1 18.3-21.5 45.6-35.1 76-35.1 55.2 0 100 44.8 100 100l0 48.1c18.1-12.7 40.2-20.1 64-20.1 61.9 0 112 50.1 112 112S589.9 384 528 384l-64 0 0 40c0 22.1 17.9 40 40 40l1.8 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-1.8 0c-48.6 0-88-39.4-88-88l0-40-24 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24 0 0-204c0-28.7-23.3-52-52-52s-52 23.3-52 52l0 324c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-324c0-28.7-23.3-52-52-52s-52 23.3-52 52l0 324c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-336c0-22.1-17.9-40-40-40L56 80C42.7 80 32 69.3 32 56S42.7 32 56 32l16 0zM528 208c-35.3 0-64 28.7-64 64l0 64 64 0c35.3 0 64-28.7 64-64s-28.7-64-64-64z"],
    "libra": ["0 0 512 512", "M488 400c13.3 0 24 10.7 24 24s-10.7 24-24 24L24 448c-13.3 0-24-10.7-24-24s10.7-24 24-24l464 0zM256 32c97.2 0 176 78.8 176 176 0 16.6-2.4 32.7-6.7 48l62.7 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-98.1 0c-8.4 0-16.3-4.4-20.6-11.7s-4.5-16.3-.5-23.7c9.7-18 15.2-38.6 15.2-60.6 0-70.7-57.3-128-128-128S128 137.3 128 208c0 22 5.5 42.6 15.2 60.6 4 7.4 3.8 16.4-.5 23.7S130.5 304 122.1 304L24 304c-13.3 0-24-10.7-24-24s10.7-24 24-24l62.7 0c-4.3-15.3-6.7-31.4-6.7-48 0-97.2 78.8-176 176-176z"],
    "scorpio": ["0 0 640 512", "M72 32c27 0 51.2 12.2 67.3 31.4 18.2-19.3 44-31.4 72.7-31.4 30.4 0 57.7 13.7 76 35.1 18.3-21.5 45.6-35.1 76-35.1 55.2 0 100 44.8 100 100l0 309.7c0 12.3 10 22.3 22.3 22.3 6 0 11.7-2.4 15.9-6.7l48-49-15.3-15.3c-6.9-6.9-8.9-17.2-5.2-26.2S542.3 352 552 352l64 0 2.5 .1c12.1 1.2 21.5 11.5 21.5 23.9l0 64-.3 3.6c-1.2 8.2-6.7 15.3-14.5 18.6-9 3.7-19.3 1.6-26.2-5.2l-14.8-14.8-47.7 48.7c-13.2 13.5-31.3 21.1-50.3 21.1-38.8 0-70.3-31.5-70.3-70.3L416 132c0-28.7-23.3-52-52-52s-52 23.3-52 52l0 324c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-324c0-28.7-23.3-52-52-52s-52 23.3-52 52l0 324c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-336c0-22.1-17.9-40-40-40L56 80C42.7 80 32 69.3 32 56S42.7 32 56 32l16 0z"],
    "sagittarius": ["0 0 448 512", "M424 32c13.3 0 24 10.7 24 24l0 176c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-118.1-174.1 174.1 55 55c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-55-55-151 151c-9.4 9.4-24.6 9.4-33.9 0S-2.3 448.4 7 439l151-151-55-55c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0L192 254.1 366.1 80 248 80c-13.3 0-24-10.7-24-24s10.7-24 24-24l176 0z"],
    "capricorn": ["0 0 576 512", "M232 32c75.1 0 136 60.9 136 136l0 84.1c21.9-17.6 49.7-28.1 80-28.1 70.7 0 128 57.3 128 128S518.7 480 448 480c-39.8 0-75.4-18.2-98.9-46.7-25.9 46.9-75.8 78.7-133.1 78.7-13.3 0-24-10.7-24-24s10.7-24 24-24c57.4 0 104-46.6 104-104l0-192c0-48.6-39.4-88-88-88s-88 39.4-88 88l0 224c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-240c0-39.8-32.2-72-72-72-13.3 0-24-10.7-24-24S10.7 32 24 32C65.7 32 102.4 53.3 123.9 85.5 148.7 53 187.9 32 232 32zM448 272a80 80 0 1 0 0 160 80 80 0 1 0 0-160z"],
    "aquarius": ["0 0 576 512", "M410.5 290c7.1-3 15.2-2.6 21.9 1.5l132 80c11.3 6.9 15 21.6 8.1 33-6.9 11.3-21.6 15-33 8.1L420 340.1 300.4 412.5c-7.6 4.6-17.2 4.6-24.9 0L156 340.1 36.4 412.5c-11.3 6.9-26.1 3.2-33-8.1s-3.2-26.1 8.1-33l132-80 2.9-1.5c7.1-3 15.2-2.6 21.9 1.5l119.6 72.4 119.6-72.4 2.9-1.5zm0-192c7.1-3 15.2-2.6 21.9 1.5l132 80c11.3 6.9 15 21.6 8.1 33s-21.6 15-33 8.1L420 148.1 300.4 220.5c-7.6 4.6-17.2 4.6-24.9 0L156 148.1 36.4 220.5c-11.3 6.9-26.1 3.2-33-8.1s-3.2-26.1 8.1-33l132-80 2.9-1.5c7.1-3 15.2-2.6 21.9 1.5L288 171.9 407.6 99.5 410.5 98z"],
    "pisces": ["0 0 448 512", "M376.8 5.4C386.3-2.3 400.2-1.8 409 7s9.3 22.7 1.7 32.1c-5.1 5.6-10.2 11.2-15 17.1-8.4 10.4-19.7 25.6-30.9 44.9-19.7 33.7-38.9 78.7-43.6 130.9L424 232c13.3 0 24 10.7 24 24s-10.7 24-24 24l-102.9 0c4.7 52.2 23.9 97.2 43.6 130.9 11.3 19.3 22.5 34.5 30.9 44.9 4.8 5.9 9.9 11.5 15 17.1 7.7 9.4 7.1 23.3-1.7 32.1s-22.7 9.3-32.1 1.7c-6.8-6.2-12.7-13.5-18.5-20.7-9.6-11.9-22.3-29.1-35.1-50.8-22.5-38.5-45.5-92-50.3-155.1L175 280c-4.8 63.2-27.8 116.6-50.3 155.1-12.7 21.7-25.5 39-35.1 50.8-5.8 7.2-11.7 14.4-18.5 20.7-9.4 7.7-23.3 7.1-32.1-1.7s-9.3-22.7-1.7-32.1c5.1-5.6 10.2-11.2 15-17.1 8.4-10.4 19.7-25.6 30.9-44.9 19.7-33.7 38.9-78.7 43.6-130.9L24 280c-13.3 0-24-10.7-24-24s10.7-24 24-24l102.9 0c-4.7-52.2-23.9-97.2-43.6-130.9-11.3-19.3-22.5-34.5-30.9-44.9-4.8-5.9-9.9-11.5-15-17.1-7.7-9.4-7.1-23.3 1.7-32.1S61.7-2.3 71.2 5.4c6.8 6.2 12.7 13.5 18.5 20.7 9.6 11.9 22.3 29.1 35.1 50.8 22.5 38.5 45.5 92 50.3 155.1l97.9 0c4.8-63.2 27.8-116.6 50.3-155.1 12.7-21.7 25.5-39 35.1-50.8 5.8-7.2 11.7-14.4 18.5-20.7z"],
    "arrow-down": ["0 0 640 640", "M303.5 569C312.9 578.4 328.1 578.4 337.4 569L505.4 401C514.8 391.6 514.8 376.4 505.4 367.1C496 357.8 480.8 357.7 471.5 367.1L344.5 494.1L344.5 88C344.5 74.7 333.8 64 320.5 64C307.2 64 296.5 74.7 296.5 88L296.5 494.1L169.5 367.1C160.1 357.7 144.9 357.7 135.6 367.1C126.3 376.5 126.2 391.7 135.6 401L303.6 569z"],
    "sign-out": ["0 0 640 640", "M232 144C245.3 144 256 133.3 256 120C256 106.7 245.3 96 232 96L160 96C107 96 64 139 64 192L64 448C64 501 107 544 160 544L232 544C245.3 544 256 533.3 256 520C256 506.7 245.3 496 232 496L160 496C133.5 496 112 474.5 112 448L112 192C112 165.5 133.5 144 160 144L232 144zM569 337C578.4 327.6 578.4 312.4 569 303.1L433 167C423.6 157.6 408.4 157.6 399.1 167C389.8 176.4 389.7 191.6 399.1 200.9L494.1 295.9L248 295.9C234.7 295.9 224 306.6 224 319.9C224 333.2 234.7 343.9 248 343.9L494.1 343.9L399.1 438.9C389.7 448.3 389.7 463.5 399.1 472.8C408.5 482.1 423.7 482.2 433 472.8L569 337z"],
    "book-open": ["0 0 640 640", "M296 178L276.4 169.8C235.5 152.8 191.6 144 147.2 144L112 144L112 496L147.2 496C198 496 248.4 505 296 522.4L296 178zM344 522.4C391.6 505 442 496 492.8 496L528 496L528 144L492.8 144C448.4 144 404.5 152.8 363.6 169.8L344 178L344 522.4zM294.9 125.5L320 136L345.1 125.5C391.9 106 442.1 96 492.8 96L528 96C554.5 96 576 117.5 576 144L576 496C576 522.5 554.5 544 528 544L492.8 544C442.1 544 391.9 554 345.1 573.5L332.3 578.8C324.4 582.1 315.6 582.1 307.7 578.8L294.9 573.5C248.1 554 197.9 544 147.2 544L112 544C85.5 544 64 522.5 64 496L64 144C64 117.5 85.5 96 112 96L147.2 96C197.9 96 248.1 106 294.9 125.5z"],
    "chevron-left": ["0 0 640 640", "M206.5 303C197.1 312.4 197.1 327.6 206.5 336.9L366.5 497C375.9 506.4 391.1 506.4 400.4 497C409.7 487.6 409.8 472.4 400.4 463.1L257.4 320.1L400.4 177.1C409.8 167.7 409.8 152.5 400.4 143.2C391 133.9 375.8 133.8 366.5 143.2L206.5 303.2z"],
    "help": ["0 0 640 640", "M528 320C528 205.1 434.9 112 320 112C205.1 112 112 205.1 112 320C112 434.9 205.1 528 320 528C434.9 528 528 434.9 528 320zM64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320zM320 240C302.3 240 288 254.3 288 272C288 285.3 277.3 296 264 296C250.7 296 240 285.3 240 272C240 227.8 275.8 192 320 192C364.2 192 400 227.8 400 272C400 319.2 364 339.2 344 346.5L344 350.3C344 363.6 333.3 374.3 320 374.3C306.7 374.3 296 363.6 296 350.3L296 342.2C296 321.7 310.8 307 326.1 302C332.5 299.9 339.3 296.5 344.3 291.7C348.6 287.5 352 281.7 352 272.1C352 254.4 337.7 240.1 320 240.1zM288 432C288 414.3 302.3 400 320 400C337.7 400 352 414.3 352 432C352 449.7 337.7 464 320 464C302.3 464 288 449.7 288 432z"],
    "copy": ["0 0 640 640", "M480 400L288 400C279.2 400 272 392.8 272 384L272 128C272 119.2 279.2 112 288 112L421.5 112C425.7 112 429.8 113.7 432.8 116.7L491.3 175.2C494.3 178.2 496 182.3 496 186.5L496 384C496 392.8 488.8 400 480 400zM288 448L480 448C515.3 448 544 419.3 544 384L544 186.5C544 169.5 537.3 153.2 525.3 141.2L466.7 82.7C454.7 70.7 438.5 64 421.5 64L288 64C252.7 64 224 92.7 224 128L224 384C224 419.3 252.7 448 288 448zM160 192C124.7 192 96 220.7 96 256L96 512C96 547.3 124.7 576 160 576L352 576C387.3 576 416 547.3 416 512L416 496L368 496L368 512C368 520.8 360.8 528 352 528L160 528C151.2 528 144 520.8 144 512L144 256C144 247.2 151.2 240 160 240L176 240L176 192L160 192z"],
    "house": ["0 0 640 640", "M320.4 55.2L336.4 69.6L568.4 277.6L586.3 293.6L554.3 329.3C540.7 317.1 532.1 309.4 528.5 306.1L528.5 575.4L112.5 575.4L112.5 306.1C108.8 309.4 100.2 317.1 86.7 329.3L54.7 293.6L72.6 277.6L304.6 69.6L320.6 55.2zM320.4 119.7L160.4 263.2L160.4 527.5L224.4 527.5L224.4 351.5L416.4 351.5L416.4 527.5L480.4 527.5L480.4 263.2L320.4 119.8zM272.4 527.5L368.4 527.5L368.4 399.5L272.4 399.5L272.4 527.5z"],
    "send": ["0 0 640 640", "M322.5 351.7L523.4 150.9L391 520.3L322.5 351.7zM489.4 117L288.6 317.8L120 249.3L489.4 117zM70.1 280.8L275.9 364.4L359.5 570.2C364.8 583.3 377.6 591.9 391.8 591.9C406.5 591.9 419.6 582.7 424.6 568.8L602.6 72C606.1 62.2 603.6 51.4 596.3 44C589 36.6 578.1 34.2 568.3 37.7L71.4 215.7C57.5 220.7 48.3 233.8 48.3 248.5C48.3 262.7 56.9 275.5 70 280.8z"],
    "plus": ["0 0 640 640", "M344 120C344 106.7 333.3 96 320 96C306.7 96 296 106.7 296 120L296 296L120 296C106.7 296 96 306.7 96 320C96 333.3 106.7 344 120 344L296 344L296 520C296 533.3 306.7 544 320 544C333.3 544 344 533.3 344 520L344 344L520 344C533.3 344 544 333.3 544 320C544 306.7 533.3 296 520 296L344 296L344 120z"],
    "rotate": ["0 0 640 640", "M576 56L497 135C396.7 39 237.6 40.3 139 139C89 189 64 254.5 64 320L128 320C128 270.8 146.7 221.7 184.2 184.2C257.8 110.6 376.4 109.2 451.7 180.3L376 256L576 256L576 56zM188.3 459.7L264 384L64 384L64 584L143 505C243.3 601 402.4 599.7 501 501C551 451 576 385.4 576 320L512 320C512 369.2 493.3 418.3 455.8 455.8C382.2 529.4 263.6 530.8 188.3 459.7z"],
    "share": ["0 0 640 640", "M496 160C496 133.5 474.5 112 448 112C421.5 112 400 133.5 400 160C400 186.5 421.5 208 448 208C474.5 208 496 186.5 496 160zM544 160C544 213 501 256 448 256C420.6 256 395.9 244.5 378.4 226.1L252.9 295.8C254.9 303.5 256 311.6 256 320C256 328.4 254.9 336.5 252.9 344.2L378.4 413.9C395.9 395.5 420.6 384 448 384C501 384 544 427 544 480C544 533 501 576 448 576C395 576 352 533 352 480C352 471.7 353.1 463.5 355.1 455.8L229.6 386.1C212.1 404.5 187.4 416 160 416C107 416 64 373 64 320C64 267 107 224 160 224C187.4 224 212.1 235.5 229.6 253.9L355.1 184.2C353.1 176.5 352 168.4 352 160C352 107 395 64 448 64C501 64 544 107 544 160zM208 320C208 293.5 186.5 272 160 272C133.5 272 112 293.5 112 320C112 346.5 133.5 368 160 368C186.5 368 208 346.5 208 320zM448 528C474.5 528 496 506.5 496 480C496 453.5 474.5 432 448 432C421.5 432 400 453.5 400 480C400 506.5 421.5 528 448 528z"],
    "shuffle": ["0 0 640 640", "M489 95L569 175C578.4 184.4 578.4 199.6 569 208.9L489 288.9C479.6 298.3 464.4 298.3 455.1 288.9C445.8 279.5 445.7 264.3 455.1 255L494.1 216L420 216C404.9 216 390.7 223.1 381.6 235.2L348 280L318 240L343.2 206.4C361.3 182.2 389.8 168 420 168L494.1 168L455.1 129C445.7 119.6 445.7 104.4 455.1 95.1C464.5 85.8 479.7 85.7 489 95.1zM258 400L232.8 433.6C214.7 457.8 186.2 472 156 472L88 472C74.7 472 64 461.3 64 448C64 434.7 74.7 424 88 424L156 424C171.1 424 185.3 416.9 194.4 404.8L228 360L258 400zM455 351C464.4 341.6 479.6 341.6 488.9 351L568.9 431C578.3 440.4 578.3 455.6 568.9 464.9L488.9 544.9C479.5 554.3 464.3 554.3 455 544.9C445.7 535.5 445.6 520.3 455 511L494 472L419.9 472C389.7 472 361.2 457.8 343.1 433.6L194.4 235.2C185.3 223.1 171.1 216 156 216L88 216C74.7 216 64 205.3 64 192C64 178.7 74.7 168 88 168L156 168C186.2 168 214.7 182.2 232.8 206.4L381.6 404.8C390.7 416.9 404.9 424 420 424L494.1 424L455.1 385C445.7 375.6 445.7 360.4 455.1 351.1z"],
    "sparkles": ["0 0 640 640", "M423.5 117.2C419 118.9 416 123.2 416 128C416 132.8 419 137.1 423.5 138.8L480 160L501.2 216.5C502.9 221 507.2 224 512 224C516.8 224 521.1 221 522.8 216.5L544 160L600.5 138.8C605 137.1 608 132.8 608 128C608 123.2 605 118.9 600.5 117.2L544 96L522.8 39.5C521.1 35 516.8 32 512 32C507.2 32 502.9 35 501.2 39.5L480 96L423.5 117.2zM199.9 272.5L224 220.4L248.1 272.5C252.9 282.9 261.2 291.2 271.6 296L323.7 320.1L271.6 344.2C261.2 349 252.9 357.3 248.1 367.7L224 419.8L199.9 367.7C195.1 357.3 186.8 349 176.4 344.2L124.3 320L176.5 295.9C186.9 291.1 195.2 282.8 200 272.4zM197.6 163.1L156.4 252.4L67.1 293.6L66.5 293.9C62.6 295.7 54.2 299.6 41.3 305.5C35.6 308.1 32 313.8 32 320C32 326.2 35.6 331.9 41.3 334.5C54.2 340.4 62.5 344.3 66.5 346.1L67.1 346.4L156.4 387.6L197.6 476.9L197.9 477.5C199.7 481.4 203.6 489.8 209.5 502.7C212.1 508.4 217.8 512 224 512C230.2 512 235.9 508.4 238.5 502.7C252.9 471.6 253.6 470 291.6 387.7L380.9 346.5L381.5 346.2C385.4 344.4 393.8 340.5 406.7 334.6C412.4 332 416 326.3 416 320.1C416 313.9 412.4 308.2 406.7 305.6C375.6 291.2 374 290.5 291.7 252.5L250.5 163.2L250.2 162.6C248.4 158.7 244.5 150.3 238.6 137.4C236 131.7 230.3 128.1 224.1 128.1C217.9 128.1 212.2 131.7 209.6 137.4C195.8 167.2 198.1 162.4 197.7 163.2zM448 480L391.5 501.2C387 502.9 384 507.2 384 512C384 516.8 387 521.1 391.5 522.8L448 544L469.2 600.5C470.9 605 475.2 608 480 608C484.8 608 489.1 605 490.8 600.5L512 544L568.5 522.8C573 521.1 576 516.8 576 512C576 507.2 573 502.9 568.5 501.2L512 480L490.8 423.5C489.1 419 484.8 416 480 416C475.2 416 470.9 419 469.2 423.5L448 480z"],
    "trash-can": ["0 0 640 640", "M256.5 91.4C258.5 84.6 264.8 80 271.8 80L368.2 80C375.3 80 381.5 84.6 383.5 91.4L394.5 128L245.5 128L256.5 91.4zM212.1 128L112 128C103.2 128 96 135.2 96 144C96 152.8 103.2 160 112 160L528 160C536.8 160 544 152.8 544 144C544 135.2 536.8 128 528 128L427.9 128L414.2 82.2C408.1 61.9 389.4 48 368.2 48L271.8 48C250.6 48 231.9 61.9 225.8 82.2L212.1 128zM128 208L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 208L480 208L480 512C480 529.7 465.7 544 448 544L192 544C174.3 544 160 529.7 160 512L160 208L128 208zM240 272C240 263.2 232.8 256 224 256C215.2 256 208 263.2 208 272L208 464C208 472.8 215.2 480 224 480C232.8 480 240 472.8 240 464L240 272zM336 272C336 263.2 328.8 256 320 256C311.2 256 304 263.2 304 272L304 464C304 472.8 311.2 480 320 480C328.8 480 336 472.8 336 464L336 272zM432 272C432 263.2 424.8 256 416 256C407.2 256 400 263.2 400 272L400 464C400 472.8 407.2 480 416 480C424.8 480 432 472.8 432 464L432 272z"],
    "user": ["0 0 640 640", "M240 192C240 147.8 275.8 112 320 112C364.2 112 400 147.8 400 192C400 236.2 364.2 272 320 272C275.8 272 240 236.2 240 192zM448 192C448 121.3 390.7 64 320 64C249.3 64 192 121.3 192 192C192 262.7 249.3 320 320 320C390.7 320 448 262.7 448 192zM144 544C144 473.3 201.3 416 272 416L368 416C438.7 416 496 473.3 496 544L496 552C496 565.3 506.7 576 520 576C533.3 576 544 565.3 544 552L544 544C544 446.8 465.2 368 368 368L272 368C174.8 368 96 446.8 96 544L96 552C96 565.3 106.7 576 120 576C133.3 576 144 565.3 144 552L144 544z"],
    "users": ["0 0 640 640", "M320 256C355.3 256 384 227.3 384 192C384 156.7 355.3 128 320 128C284.7 128 256 156.7 256 192C256 227.3 284.7 256 320 256zM320 80C381.9 80 432 130.1 432 192C432 253.9 381.9 304 320 304C258.1 304 208 253.9 208 192C208 130.1 258.1 80 320 80zM296 400C238.6 400 192 446.6 192 504L192 520C192 533.3 181.3 544 168 544C154.7 544 144 533.3 144 520L144 504C144 420.1 212.1 352 296 352L344 352C427.9 352 496 420.1 496 504L496 520C496 533.3 485.3 544 472 544C458.7 544 448 533.3 448 520L448 504C448 446.6 401.4 400 344 400L296 400zM431.4 306.8C443.1 295.5 453 282.4 460.8 268C466.7 270.6 473.2 272 480 272C506.5 272 528 250.5 528 224C528 197.5 506.5 176 480 176L479.2 176C477.6 159.4 473.4 143.6 467.1 128.9C471.3 128.3 475.7 128 480 128C533 128 576 171 576 224C576 277 533 320 480 320C462.3 320 445.7 315.2 431.4 306.8zM160 128C164.4 128 168.7 128.3 172.9 128.9C166.6 143.6 162.4 159.5 160.8 176L160 176C133.5 176 112 197.5 112 224C112 250.5 133.5 272 160 272C166.8 272 173.3 270.6 179.2 268C187 282.4 196.9 295.5 208.6 306.8C194.4 315.2 177.8 320 160 320C107 320 64 277 64 224C64 171 107 128 160 128zM149.3 368C134.2 384.3 121.8 403 112.8 423.6C74.8 439.1 48 476.4 48 520C48 533.3 37.3 544 24 544C10.7 544 0 533.3 0 520C0 436.9 66.6 369.4 149.3 368zM527.2 423.6C518.2 403 505.7 384.2 490.7 368C573.4 369.4 640 436.9 640 520C640 533.3 629.3 544 616 544C602.7 544 592 533.3 592 520C592 476.4 565.2 439.1 527.2 423.6z"],
    "volume": ["0 0 640 640", "M533.6 96.5C523.3 88.1 508.2 89.7 499.8 100C491.4 110.3 493 125.4 503.3 133.8C557.5 177.8 592 244.8 592 320C592 395.2 557.5 462.2 503.3 506.3C493 514.7 491.5 529.8 499.8 540.1C508.1 550.4 523.3 551.9 533.6 543.6C598.5 490.8 640 410.2 640 320C640 229.8 598.5 149.3 533.6 96.5zM473.1 171C462.8 162.6 447.7 164.2 439.3 174.5C430.9 184.8 432.5 199.9 442.8 208.3C475.3 234.7 496 274.9 496 320C496 365.1 475.3 405.3 442.8 431.8C432.5 440.2 431 455.3 439.3 465.6C447.6 475.9 462.8 477.4 473.1 469.1C516.3 433.9 544 380.2 544 320.1C544 260 516.3 206.3 473.1 171.1zM412.6 245.5C402.3 237.1 387.2 238.7 378.8 249C370.4 259.3 372 274.4 382.3 282.8C393.1 291.6 400 305 400 320C400 335 393.1 348.4 382.3 357.3C372 365.7 370.5 380.8 378.8 391.1C387.1 401.4 402.3 402.9 412.6 394.6C434.1 376.9 448 350.1 448 320C448 289.9 434.1 263.1 412.5 245.5zM284.7 96C275.3 96 266.4 99.7 259.7 106.3L142.1 224L80 224C53.5 224 32 245.5 32 272L32 368C32 394.5 53.5 416 80 416L142.1 416L259.8 533.7C266.4 540.3 275.4 544 284.8 544C304.3 544 320.1 528.2 320.1 508.7L320.1 131.3C320 111.8 304.2 96 284.7 96zM169 265L272 162L272 478.1L169 375.1C164.5 370.6 158.4 368.1 152 368.1L80 368.1L80 272.1L152 272.1C158.4 272.1 164.5 269.6 169 265.1z"],
    "volume-off": ["0 0 640 640", "M284.7 96C275.3 96 266.4 99.7 259.7 106.3L142.1 224L80 224C53.5 224 32 245.5 32 272L32 368C32 394.5 53.5 416 80 416L142.1 416L259.8 533.7C266.4 540.3 275.4 544 284.8 544C304.3 544 320.1 528.2 320.1 508.7L320.1 131.3C320 111.8 304.2 96 284.7 96zM169 265L272 162L272 478.1L169 375.1C164.5 370.6 158.4 368.1 152 368.1L80 368.1L80 272.1L152 272.1C158.4 272.1 164.5 269.6 169 265.1zM399 239C389.6 248.4 389.6 263.6 399 272.9L446 319.9L399 366.9C389.6 376.3 389.6 391.5 399 400.8C408.4 410.1 423.6 410.2 432.9 400.8L479.9 353.8L526.9 400.8C536.3 410.2 551.5 410.2 560.8 400.8C570.1 391.4 570.2 376.2 560.8 366.9L513.8 319.9L560.8 272.9C570.2 263.5 570.2 248.3 560.8 239C551.4 229.7 536.2 229.6 526.9 239L479.9 286L432.9 239C423.5 229.6 408.3 229.6 399 239z"],
    "xmark": ["0 0 640 640", "M135.5 169C126.1 159.6 126.1 144.4 135.5 135.1C144.9 125.8 160.1 125.7 169.4 135.1L320.4 286.1L471.4 135.1C480.8 125.7 496 125.7 505.3 135.1C514.6 144.5 514.7 159.7 505.3 169L354.3 320L505.3 471C514.7 480.4 514.7 495.6 505.3 504.9C495.9 514.2 480.7 514.3 471.4 504.9L320.4 353.9L169.4 504.9C160 514.3 144.8 514.3 135.5 504.9C126.2 495.5 126.1 480.3 135.5 471L286.5 320L135.5 169z"],
  };
  const ICON_S = {
    "house": ["0 0 512 512", "M277.8 8.6c-12.3-11.4-31.3-11.4-43.5 0l-224 208c-9.6 9-12.8 22.9-8 35.1S18.8 272 32 272l16 0 0 176c0 35.3 28.7 64 64 64l288 0c35.3 0 64-28.7 64-64l0-176 16 0c13.2 0 25-8.1 29.8-20.3s1.6-26.2-8-35.1l-224-208zM240 320l32 0c26.5 0 48 21.5 48 48l0 96-128 0 0-96c0-26.5 21.5-48 48-48z"],
    "book-open": ["0 0 512 512", "M256 141.3l0 309.3 .5-.2C311.1 427.7 369.7 416 428.8 416l19.2 0 0-320-19.2 0c-42.2 0-84.1 8.4-123.1 24.6-16.8 7-33.4 13.9-49.7 20.7zM230.9 61.5L256 72 281.1 61.5C327.9 42 378.1 32 428.8 32L464 32c26.5 0 48 21.5 48 48l0 352c0 26.5-21.5 48-48 48l-35.2 0c-50.7 0-100.9 10-147.7 29.5l-12.8 5.3c-7.9 3.3-16.7 3.3-24.6 0l-12.8-5.3C184.1 490 133.9 480 83.2 480L48 480c-26.5 0-48-21.5-48-48L0 80C0 53.5 21.5 32 48 32l35.2 0c50.7 0 100.9 10 147.7 29.5z"],
    "user": ["0 0 448 512", "M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"],
    "users": ["0 0 640 512", "M320 16a104 104 0 1 1 0 208 104 104 0 1 1 0-208zM96 88a72 72 0 1 1 0 144 72 72 0 1 1 0-144zM0 416c0-70.7 57.3-128 128-128 12.8 0 25.2 1.9 36.9 5.4-32.9 36.8-52.9 85.4-52.9 138.6l0 16c0 11.4 2.4 22.2 6.7 32L32 480c-17.7 0-32-14.3-32-32l0-32zm521.3 64c4.3-9.8 6.7-20.6 6.7-32l0-16c0-53.2-20-101.8-52.9-138.6 11.7-3.5 24.1-5.4 36.9-5.4 70.7 0 128 57.3 128 128l0 32c0 17.7-14.3 32-32 32l-86.7 0zM472 160a72 72 0 1 1 144 0 72 72 0 1 1 -144 0zM160 432c0-88.4 71.6-160 160-160s160 71.6 160 160l0 16c0 17.7-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32l0-16z"],
  };
  const svgIcon = (m, name, cls) => m[name] ? `<svg class="${cls}" aria-hidden="true" width="24" height="24" viewBox="${m[name][0]}"><path fill="currentColor" d="${m[name][1]}"/></svg>` : '';
  const fa = (name, fallback, solid) => `<span class="ic" aria-hidden="true">${svgIcon(solid && ICON_S[name] ? ICON_S : ICON_R, name, 'fa') || `<span class="fb">${fallback}</span>`}</span>`;
  const ico = name => svgIcon(ICON_R, name, 'si');

  // ---------- card zoom ----------
  function openZoom(cardId, rev, pos) {
    const card = S.cardById[cardId]; if (!card) return;
    const prev = document.activeElement;
    const w = document.createElement('div'); w.className = 'zoom-wrap'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', L(card, 'name'));
    // Full meaning for the drawn way up first, then the other way up for reference (readers like to see both).
    const soft = txt => { let m = String(txt || '').trim(); if (S.lang !== 'th') m = m.replace(/\bwon['’]t\b/gi, 'may not').replace(/\bwill\b/g, 'can').replace(/\bWill\b/g, 'Can'); return m; };
    const side = (isRev, main) => `<section class="zm-side ${main ? 'main' : 'other'}">
        <h3 class="zm-h">${main ? '' : `<span class="small muted">${esc(t('zoomOther'))}</span>`}<span class="orient ${isRev ? 'rev' : ''}">${esc(isRev ? t('reversed') : t('upright'))}</span></h3>
        <p class="zm-kw">${esc(L(card, isRev ? 'keywords_rev' : 'keywords_up'))}</p>
        <p class="zm-meaning">${esc(soft(L(card, isRev ? 'meaning_rev' : 'meaning_up')))}</p></section>`;
    w.innerHTML = `<div class="zoom-card ${rev ? 'rev' : ''}" style="background-image:url('${imgUrl(card.id)}')" role="img" aria-label="${esc(L(card, 'name'))}"></div>
      <div class="zoom-strip">${pos ? `<span class="small muted">${esc(pos)}</span>` : ''}<span class="zoom-name">${esc(L(card, 'name'))}</span>
        ${side(rev, true)}${side(!rev, false)}</div>
      <button type="button" class="closebtn zoom-close" aria-label="${esc(t('zoomClose'))}">${fa('xmark', '✕')}</button>`;
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    w.addEventListener('click', e => { if (e.target === w || e.target.closest('.zoom-close')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(w); w.querySelector('.zoom-close').focus();
  }
  document.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z) openZoom(z.dataset.zoom, z.dataset.rev === '1', z.dataset.pos); });

  // ---------- crisis reply ----------
  // Heavy topics switch to a plain support panel: no character voice, never blocks the conversation.
  const CRISIS_RE = /\b(suicid\w*|kill(ing)? myself|end(ing)? (my|it all|my life)|self[- ]?harm\w*|hurt(ing)? myself|want(ed)? to die|don'?t want to (live|be alive|wake up)|no reason to live)\b|ฆ่าตัวตาย|อยากตาย|ทำร้ายตัวเอง|ไม่อยากมีชีวิต|จบชีวิต|ไม่อยากอยู่แล้ว/i;
  const isCrisis = text => CRISIS_RE.test(String(text || ''));
  function crisisPanel() {
    const us = `<li><span class="small">${esc(t('crisisUS'))}</span><a href="tel:988">${esc(t('crisisUSCall'))}</a></li>`;
    const th = `<li><span class="small">${esc(t('crisisTH1'))}</span><a href="tel:1323">${esc(t('crisisTH1Call'))}</a></li><li><span class="small">${esc(t('crisisTH2'))}</span><a href="tel:1669">${esc(t('crisisTH2Call'))}</a></li>`;
    return `<div class="panel crisis" role="region" aria-label="${esc(t('crisisLabel'))}"><p class="crisis-lead">${esc(t('crisisBody'))}</p><ul>${S.lang === 'th' ? th + us : us + th}</ul><p class="small muted">${esc(t('crisisNote'))}</p></div>`;
  }

  // ---------- layout pieces ----------
  function tabs(active) {
    const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const icons = {
      home: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
      read: svg('<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
      journal: svg('<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14.5H7.5A1.5 1.5 0 0 1 6 18z"/><path d="M6 18a1.5 1.5 0 0 0 1.5 1.5"/><path d="M9.5 8h5.5M9.5 11.5h5.5"/>'),
      profile: svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
      clients: svg('<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="8" r="2.5"/><path d="M16 13.2a4.5 4.5 0 0 1 4.5 4.3"/>')
    };
    // One tab bar for everyone. Readers get Clients added; nothing is swapped out (navigation option a, Dec 11).
    const isReader = !!(S.profile && S.profile.role === 'reader' && window.SORS_PRO);
    const items = [['home', 'tabHome', '#/home']].concat(isReader ? [['clients', 'tabClients', '#/pro/clients']] : [], [['journal', 'tabJournal', '#/journal'], ['profile', 'tabProfile', '#/profile']]);
    $tabbar.innerHTML = items.map(([k, label, href]) =>
      `<a href="${href}" class="${active === k ? 'on' : ''}"${active === k ? ' aria-current="page"' : ''}><span class="ico" aria-hidden="true">${fa({ home: 'house', journal: 'book-open', profile: 'user', clients: 'users', read: 'house' }[k], icons[k], active === k)}</span><span>${esc(t(label))}</span></a>`).join('');
    $tabbar.hidden = false; document.body.classList.remove('no-tabs');
  }
  function noTabs() { $tabbar.hidden = true; document.body.classList.add('no-tabs'); }
  function loading() { $app.innerHTML = '<div class="loading"><div class="spinner" aria-label="Loading"></div></div>'; }
  function langSeg(id) {
    return `<div class="seg" id="${id}" role="radiogroup" aria-label="Language"><button type="button" role="radio" aria-checked="${S.lang === 'en'}" data-lang="en" class="${S.lang === 'en' ? 'on' : ''}">English</button><button type="button" role="radio" aria-checked="${S.lang === 'th'}" data-lang="th" class="${S.lang === 'th' ? 'on' : ''}" lang="th">ไทย</button></div>`;
  }
  function bindLangSeg(id, after) {
    const el = document.getElementById(id); if (!el) return;
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', async () => {
      setLang(b.dataset.lang);
      if (S.session && S.profile) { try { await saveProfile({ language: S.lang }); } catch (e) { /* keep local choice */ } }
      after ? after() : render();
    }));
  }
  function checkItem(a) {
    return `<button type="button" class="check ${a.is_done ? 'done' : ''}" data-action="${a.id}"><span class="box" aria-hidden="true">${a.is_done ? '✓' : ''}</span><span class="txt">${esc(a.text)}</span></button>`;
  }
  async function toggleAction(id, btn) {
    const done = !btn.classList.contains('done');
    btn.classList.toggle('done', done); btn.querySelector('.box').textContent = done ? '✓' : '';
    const { error } = await sb.from('action_items').update({ is_done: done, done_at: done ? new Date().toISOString() : null }).eq('id', id);
    if (error) { toast(t('errorGeneric')); btn.classList.toggle('done', !done); return; }
    if (S.readingsCache) S.readingsCache.forEach(r => r.action_items.forEach(a => { if (a.id === id) a.is_done = done; }));
  }
  function bindChecks(root) {
    root.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => toggleAction(b.dataset.action, b)));
  }
  function cardBlock(rc, idx, animate) {
    const c = S.cardById[rc.card_id]; if (!c) return '';
    const rev = rc.is_reversed;
    const spread = S.spreads.find(s => s.id === rc._spread);
    const pos = rc.position_label_local || rc.position_label || '';
    return `<div class="rcard ${animate ? 'flip-in' : ''}" style="${animate ? `animation-delay:${idx * 0.15}s` : ''}">
      <div class="img ${rev ? 'rev' : ''}" style="background-image:url('${imgUrl(c.id)}')" role="img" aria-label="${esc(L(c, 'name'))}"></div>
      <div>
        ${pos ? `<div class="pos">${esc(pos)}</div>` : ''}
        <div class="name">${esc(L(c, 'name'))}</div>
        <span class="orient ${rev ? 'rev' : ''}">${esc(rev ? t('reversed') : t('upright'))}</span>
        <div class="kw">${esc(L(c, rev ? 'keywords_rev' : 'keywords_up'))}</div>
        <div class="meaning">${esc(L(c, rev ? 'meaning_rev' : 'meaning_up'))}</div>
      </div></div>`;
  }
  function positionLabel(spreadId, position) {
    const sp = S.spreads.find(s => s.id === spreadId); if (!sp) return '';
    const p = sp.positions.find(x => x.position === position); if (!p) return '';
    return p['label_' + S.lang] || p.label_en;
  }

  // ---------- spread layouts (design system: Spreads) ----------
  // One card; three cards (Past, Present, Future); Celtic Cross as a compact cross plus the staff, numbered, with a legend.
  // Positions are % of a 342 × 414 box, so it fits a 375px phone without scrolling. Unrevealed cards show the card back.
  const CC = { // [left, top] in px of 342 × 414; cards are 56 × 99
    1: [77, 157.5], 2: [77, 157.5], 3: [77, 264.5], 4: [13, 157.5], 5: [77, 50.5], 6: [141, 157.5],
    10: [286, 0], 9: [286, 105], 8: [286, 210], 7: [286, 315] };
  const CC_BADGE = { 1: [80, 236], 2: [128, 196] }; // 1 sits on the visible lower edge of card 1, clear of card 2 lying across it
  function spreadLayout(spreadId, cards, revealedUpTo, flipPos) {
    const shown = c => revealedUpTo == null || c.position <= revealedUpTo;
    const face = (c, extra, style) => {
      const card = S.cardById[c.card_id]; const up = shown(c) && card;
      const name = up ? L(card, 'name') : '';
      const label = positionLabel(spreadId, c.position);
      const bg = up ? imgUrl(card.id) : (S.backUrl || '');
      const cls = `sl-card ${extra || ''} ${up && c.is_reversed ? 'rev' : ''} ${up && flipPos === c.position ? 'sl-flip' : ''}`;
      return up
        ? `<button type="button" class="${cls}" style="${style || ''};background-image:url('${bg}')" data-zoom="${card.id}" data-rev="${c.is_reversed ? 1 : 0}" data-pos="${esc(label)}" aria-label="${esc(t('zoomCard', { name }))}, ${esc(label)}"></button>`
        : `<span class="${cls} back" style="${style || ''};background-image:url('${bg}')" role="img" aria-label="${esc(label)}"></span>`;
    };
    const byPos = {}; cards.forEach(c => { byPos[c.position] = c; });
    if (spreadId === 'celtic-cross') {
      const pct = (x, y) => `left:${(x / 342 * 100).toFixed(2)}%;top:${(y / 414 * 100).toFixed(2)}%`;
      const items = [1, 3, 4, 5, 6, 7, 8, 9, 10, 2].filter(p => byPos[p]).map(p => face(byPos[p], p === 2 ? 'cross' : '', pct(...CC[p]))).join('');
      const badges = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(p => byPos[p]).map(p => { const [x, y] = CC_BADGE[p] || [CC[p][0] - 6, CC[p][1] - 6]; return `<span class="sl-num" style="${pct(x, y)}" aria-hidden="true">${p}</span>`; }).join('');
      const legend = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(p => byPos[p]).map(p => `<li><span class="sl-num-i" aria-hidden="true">${p}</span>${esc(positionLabel(spreadId, p))}</li>`).join('');
      return `<div class="spread-cc"><span class="sl-ring" aria-hidden="true"></span>${items}${badges}</div><ol class="sl-legend">${legend}</ol>`;
    }
    const cls = spreadId === 'three-card' ? 'spread-row three' : 'spread-row one';
    return `<div class="${cls}">${cards.map(c => `<div class="sl-slot">${face(c)}<span class="sl-label">${esc(positionLabel(spreadId, c.position))}</span></div>`).join('')}</div>`;
  }

  // Remember whether the spread panel is open during a reading.
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('spread-panel') && S.read) S.read.layoutOpen = e.target.open; }, true);

  // ---------- screens ----------
  function screenSignIn() {
    noTabs();
    $app.innerHTML = `
      <div class="hero stack">
        <img class="app-logo" src="logo-256.png" alt="" width="112" height="112">
        <div class="logo">Sors</div>
        <p class="muted">${esc(t('tagline'))}</p>
        <div><span class="badge">${esc(t('beta'))}</span></div>
      </div>
      <div class="stack" id="social" style="margin-top:32px" hidden>
        <button class="btn google" id="google" type="button"><span>${esc(t('withGoogle'))}</span></button>
        <div class="or-sep" role="separator"><span>${esc(t('orEmail'))}</span></div>
      </div>
      <form id="f" class="stack" style="margin-top:32px" novalidate>
        <label class="field"><span>${esc(t('emailLabel'))}</span>
          <input id="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="${esc(t('emailPh'))}" required></label>
        <button class="btn" id="go" type="submit">${esc(t('sendLink'))}</button>
      </form>`;
    bindLangSeg('lang');
    // Show "Continue with Google" only when Google is switched on in Supabase.
    fetch(cfg.supabaseUrl + '/auth/v1/settings', { headers: { apikey: cfg.supabaseKey } })
      .then(r => r.ok ? r.json() : null)
      .then(s => {
        const box = document.getElementById('social');
        if (box && s && s.external && s.external.google) { box.hidden = false; document.getElementById('f').style.marginTop = '16px'; }
      })
      .catch(() => { /* keep email only */ });
    document.getElementById('google').addEventListener('click', async () => {
      const btn = document.getElementById('google'); btn.disabled = true; btn.classList.add('is-busy');
      // Come back to the same page (keeps ?card=<token> for clients saving a reading card).
      const redirectTo = location.origin + location.pathname + location.search;
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } });
      if (error) { console.error(error); toast(t('googleError')); btn.disabled = false; btn.classList.remove('is-busy'); }
    });
    document.getElementById('f').addEventListener('submit', async e => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) { document.getElementById('email').focus(); return; }
      const btn = document.getElementById('go'); btn.disabled = true; btn.classList.add('is-busy'); btn.textContent = t('sending');
      const redirect = location.origin + location.pathname;
      const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
      if (error) { console.error(error); toast(t('linkError')); btn.disabled = false; btn.classList.remove('is-busy'); btn.textContent = t('sendLink'); return; }
      screenCheckEmail(email);
    });
  }
  function screenCheckEmail(email) {
    noTabs();
    $app.innerHTML = `
      <div class="hero stack">
        <img class="app-logo" src="logo-256.png" alt="" width="112" height="112">
        <h1>${esc(t('checkEmail'))}</h1>
        <p class="muted">${esc(t('checkEmailBody', { email }))}</p>
        <button class="link" id="other" type="button">${esc(t('useOther'))}</button>
      </div>`;
    document.getElementById('other').addEventListener('click', screenSignIn);
  }

  let onbRole = null;
  function screenOnboarding() {
    noTabs();
    let chosen = (S.profile && S.profile.reader_persona) || 'tom';
    const role = onbRole || 'personal';
    $app.innerHTML = `
      <div class="stack">
        <div class="topbar"><span class="logo-sm">Sors</span><span class="badge">${esc(t('beta'))}</span></div>
        <h1>${esc(t('welcome'))}</h1>
        <p class="muted">${esc(t('onbIntro'))}</p>
        ${window.SORS_PRO ? `<h3>${esc(t('howUse'))}</h3>
        <div class="choices" id="roles">
          <button type="button" class="choice ${role === 'personal' ? 'selected' : ''}" data-r="personal"><span class="title">${esc(t('useSelf'))}</span><span class="sub">${esc(t('useSelfSub'))}</span></button>
          <button type="button" class="choice ${role === 'reader' ? 'selected' : ''}" data-r="reader"><span class="title">${esc(t('useReader'))}</span><span class="sub">${esc(t('useReaderSub'))}</span></button>
        </div>` : ''}
        <label class="field"><span>${esc(t('birthday'))}</span>
          <input id="bday" type="date" max="${new Date().toISOString().slice(0, 10)}" value="${esc((S.profile && S.profile.birth_date) || '')}"></label>
        <p class="muted small" style="margin-top:6px">${esc(t('birthdayHelp'))}</p>
        <h3>${esc(t('chooseReader'))}</h3>
        <p class="muted small" style="margin-top:-6px">${esc(t('changeLater'))}</p>
        <div class="choices two" id="personas">
          ${['tom', 'jasper'].map(p => `<button type="button" class="choice persona ${chosen === p ? 'selected' : ''}" data-p="${p}">
            <span class="avatar" aria-hidden="true">${personaAvatar(p)}</span><span class="title">${personaName(p)}</span><span class="sub">${esc(t(p + 'Desc'))}</span></button>`).join('')}
        </div>
        <button class="btn" id="cont" type="button">${esc(t('continue'))}</button>
        <button class="link" id="skip" type="button" style="display:block;margin:0 auto">${esc(t('skip'))}</button>
      </div>`;
    const keep = () => ({ bday: document.getElementById('bday').value });
    document.querySelectorAll('#roles .choice').forEach(b => b.addEventListener('click', () => { const k = keep(); S.profile.reader_persona = chosen; S.profile.birth_date = k.bday || null; onbRole = b.dataset.r; screenOnboarding(); }));
    document.querySelectorAll('#personas .choice').forEach(b => b.addEventListener('click', () => {
      chosen = b.dataset.p; document.querySelectorAll('#personas .choice').forEach(x => x.classList.toggle('selected', x === b));
    }));
    bindLangSeg('lang', () => { const k = keep(); S.profile.reader_persona = chosen; S.profile.birth_date = k.bday || null; screenOnboarding(); });
    const finish = async withData => {
      try {
        const patch = { reader_persona: chosen, language: S.lang, role: role === 'reader' ? 'reader' : 'personal' };
        if (withData) { const b = document.getElementById('bday').value; if (b) patch.birth_date = b; }
        await saveProfile(patch);
        localStorage.setItem('sors-onboarded-' + S.session.user.id, '1');
        go(role === 'reader' ? '#/pro/setup' : '#/home');
      } catch (e) { console.error(e); toast(t('errorGeneric')); }
    };
    document.getElementById('cont').addEventListener('click', () => finish(true));
    document.getElementById('skip').addEventListener('click', () => finish(false));
  }

  async function screenHome() {
    tabs('home'); loading(); wm('home');
    const readings = S.readingsCache || await loadReadings();
    const sign = signFor(S.profile.birth_date);
    const open = []; readings.forEach(r => r.action_items.forEach(a => { if (!a.is_done) open.push({ a, r }); }));
    const draft = hasDraft() ? S.read : null;
    const last = readings[0];
    $app.innerHTML = `
      <div class="stack">
        <div class="topbar"><span class="logo-sm">Sors</span><span class="badge">${esc(t('beta'))}</span></div>
        <div class="hello-card">
          <div class="stars" aria-hidden="true">✦ ✧</div>
          <h2>${esc(t('hello'))}</h2>
          ${sign ? `<div class="sign">${fa(sign[2].toLowerCase(), sign[4])}<span>${esc(t('yourSign'))}: ${esc(S.lang === 'th' ? sign[3] : sign[2])}</span></div>` : ''}
          ${draft ? `<button class="btn gold" id="resume" type="button">${esc(t('continueReading'))}</button>
          <p class="draft-note">${esc(t('draftOf', { topic: t(draft.topic) }))} · <button class="linkbtn" id="start" type="button">${esc(t('startNew'))}</button></p>`
          : `<button class="btn gold" id="start" type="button">${esc(t('startReading'))}</button>${readings.length ? `<p class="draft-note"><button class="linkbtn" id="quick1" type="button">${esc(t('quickOne'))}</button></p>` : ''}`}
        </div>
        <div id="readerHome"></div>
        <div class="panel">
          <h3>${esc(t('openActions'))}</h3>
          <div id="acts" style="margin-top:8px">${open.length ? open.slice(0, 6).map(({ a, r }) => `<div class="step-item">${checkItem(a)}<a class="step-from" href="#/journal/${r.id}"><span class="step-from-txt">${esc(t('stepFrom', { what: r.question || t(r.topic) }))}</span><span aria-hidden="true">›</span></a></div>`).join('') : `<p class="muted small" style="padding:8px 0">${esc(t('noActions'))}</p>`}</div>
        </div>
        ${last ? `<div class="stack-sm"><div class="row between"><h3>${esc(t('lastReading'))}</h3><a class="link" href="#/journal">${esc(t('seeAll'))}</a></div>${journalItem(last)}</div>` : ''}
      </div>`;
    document.getElementById('start').addEventListener('click', () => { clearDraft(); go('#/read'); });
    const resume = document.getElementById('resume'); if (resume) resume.addEventListener('click', () => go('#/read'));
    const q1 = document.getElementById('quick1');
    if (q1) q1.addEventListener('click', () => { clearDraft(); const R = newRead(); R.topic = 'general'; R.spread = 'one-card'; R.deck = shuffledDeck(); R.step = 'draw'; S.read = R; go('#/read'); });
    if (S.profile.role === 'reader' && window.SORS_PRO && window.SORS_PRO.readerHome) window.SORS_PRO.readerHome(document.getElementById('readerHome'));
    bindChecks($app);
    bindJournalItems();
  }

  // ----- read flow -----
  function newRead() { return { step: 'topic', topic: null, question: '', spread: null, deck: [], picks: [], saved: false, actions: [] }; }
  // Design system: every tappable control gets a quick press (scale + slight blur) so people see the tap landed.
  if (!window.__sorsTap) {
    window.__sorsTap = true;
    document.addEventListener('pointerdown', e => {
      const el = e.target.closest('.btn, .choice, .qr, .tag, .link, .seg button, .outcomes button');
      if (!el || el.disabled) return;
      el.classList.remove('tapped'); void el.offsetWidth; el.classList.add('tapped');
      setTimeout(() => el.classList.remove('tapped'), 260);
    }, { passive: true });
  }
  function shuffledDeck() {
    const ids = S.cards.map(c => c.id);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return ids.map(id => ({ id, rev: Math.random() < cfg.reversedChance }));
  }
  // Background watermark: 'home', 'table' or none.
  function wm(kind) { document.body.classList.toggle('wm-home', kind === 'home'); document.body.classList.toggle('wm-table', kind === 'table'); }
  const muteBtn = () => window.SORS_SFX ? `<button class="closebtn mutebtn" id="mute" type="button" aria-pressed="${!window.SORS_SFX.on()}" aria-label="${esc(window.SORS_SFX.on() ? t('soundMute') : t('soundUnmute'))}">${ico(window.SORS_SFX.on() ? 'volume' : 'volume-off')}</button>` : '';
  const CLOSE_BTN = (withMute) => `<span class="row read-actions">${withMute ? muteBtn() : ''}<button class="closebtn helpbtn" id="readHelp" type="button" aria-label="${esc(t('helpOpen'))}">${ico('help')}</button><button class="closebtn" id="closeRead" type="button" aria-label="${esc(t('close'))}">${fa('xmark', '✕')}</button></span>`;
  function bindMute() {
    const b = document.getElementById('mute'); if (!b) return;
    b.addEventListener('click', () => {
      const v = !window.SORS_SFX.on(); window.SORS_SFX.set(v);
      b.innerHTML = ico(v ? 'volume' : 'volume-off'); b.setAttribute('aria-pressed', String(!v)); b.setAttribute('aria-label', v ? t('soundMute') : t('soundUnmute'));
      toast(v ? t('soundOnToast') : t('soundOffToast'));
    });
  }
  function stepHeader(stepNo) {
    return `<div class="topbar read-top">
      ${stepNo > 1 ? `<button class="backbtn" id="back" type="button">${fa('chevron-left', '‹')} ${esc(t('back'))}</button>` : '<span class="spacer"></span>'}
      <div class="progress" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= stepNo ? 'on' : ''}"></i>`).join('')}</div>
      ${CLOSE_BTN()}</div>`;
  }
  // In-context help for how readings work (heuristic 10, Dec 11).
  function openHelp() {
    const sheet = document.createElement('div'); sheet.className = 'sheet-wrap'; sheet.id = 'helpSheet';
    const items = ['help1', 'help2', 'help3', 'help4'].map(k => `<li>${esc(t(k))}</li>`).join('');
    sheet.innerHTML = `<div class="sheet stack-sm" role="dialog" aria-modal="true" aria-labelledby="helpT">
      <h3 id="helpT">${esc(t('helpTitle'))}</h3><ul class="help-list">${items}</ul>
      <button class="btn ghost" id="helpOk" type="button">${esc(t('helpClose'))}</button></div>`;
    document.body.appendChild(sheet);
    const done = () => sheet.remove();
    sheet.addEventListener('click', e => { if (e.target === sheet) done(); });
    document.getElementById('helpOk').addEventListener('click', done);
    document.getElementById('helpOk').focus();
  }
  // A reading is a focused flow: no tab bar, a visible way out, and nothing lost by leaving.
  function bindClose() {
    const h = document.getElementById('readHelp');
    if (h && !h.dataset.bound) { h.dataset.bound = '1'; h.setAttribute('aria-label', t('helpOpen')); h.addEventListener('click', openHelp); }
    const b = document.getElementById('closeRead'); if (!b || b.dataset.bound) return; b.dataset.bound = '1';
    b.setAttribute('aria-label', t('closeReading'));
    b.addEventListener('click', () => {
      const R = S.read;
      if (!R || !R.topic) { clearDraft(); go('#/home'); return; }
      const sheet = document.createElement('div'); sheet.className = 'sheet-wrap'; sheet.id = 'leaveSheet';
      sheet.innerHTML = `<div class="sheet stack-sm" role="dialog" aria-modal="true" aria-labelledby="leaveT">
        <h3 id="leaveT">${esc(t('leaveReading'))}</h3><p class="muted small">${esc(t('leaveReadingSub'))}</p>
        <button class="btn gold" id="lKeep" type="button">${esc(t('keepDraft'))}</button>
        <button class="btn ghost" id="lStay" type="button">${esc(t('keepReading'))}</button>
        <button class="btn danger" id="lDiscard" type="button">${esc(t('discardReading'))}</button></div>`;
      document.body.appendChild(sheet);
      const done = () => sheet.remove();
      sheet.addEventListener('click', e => { if (e.target === sheet) done(); });
      document.getElementById('lStay').addEventListener('click', done);
      document.getElementById('lKeep').addEventListener('click', () => { saveDraft(); done(); go('#/home'); });
      document.getElementById('lDiscard').addEventListener('click', () => { clearDraft(); done(); go('#/home'); });
      document.getElementById('lKeep').focus();
    });
  }
  function screenRead() {
    wm();
    if (!S.read) S.read = newRead();
    const R = S.read;
    if (R.step === 'topic') {
      noTabs();
      const topics = [['love', '♡'], ['work', '✦'], ['education', '✎'], ['general', '☾']];
      $app.innerHTML = `<div class="stack">${stepHeader(1)}<h1>${esc(t('stepTopic'))}</h1>
        <div class="choices">${topics.map(([k, ic]) => `<button type="button" class="choice" data-k="${k}"><span class="row"><span class="icon" aria-hidden="true">${ic}</span><span class="title">${esc(t(k))}</span></span><span class="sub">${esc(t(k + 'Sub'))}</span></button>`).join('')}</div></div>`;
      $app.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => { R.topic = b.dataset.k; R.step = 'question'; screenRead(); }));
    } else if (R.step === 'question') {
      noTabs();
      $app.innerHTML = `<div class="stack">${stepHeader(2)}<h1>${esc(t('stepQuestion'))}</h1>
        <span class="chip">${esc(t(R.topic))}</span>
        <div><label class="lbl" for="q">${esc(t('questionLabel'))}</label><span class="field-hint">${esc(t('questionHelp'))}</span>
        <textarea id="q" maxlength="300" placeholder="${esc(t('questionPh'))}">${esc(R.question)}</textarea></div>
        <div id="crisisSlot"></div>
        <button class="btn" id="next" type="button">${esc(t('nextSpread'))}</button></div>`;
      document.getElementById('back').addEventListener('click', () => { R.question = document.getElementById('q').value; R.step = 'topic'; screenRead(); });
      document.getElementById('next').addEventListener('click', () => {
        const q = document.getElementById('q').value.trim(); const slot = document.getElementById('crisisSlot');
        if (isCrisis(q) && !slot.innerHTML) { slot.innerHTML = crisisPanel(); slot.scrollIntoView({ block: 'nearest' }); return; } // show support first; a second tap continues
        R.question = q; R.step = 'spread'; screenRead();
      });
    } else if (R.step === 'spread') {
      noTabs();
      const subs = { 'one-card': 'spreadSub_one', 'three-card': 'spreadSub_three', 'celtic-cross': 'spreadSub_celtic' };
      $app.innerHTML = `<div class="stack">${stepHeader(3)}<h1>${esc(t('stepSpread'))}</h1>
        <div class="choices">${S.spreads.map(s => `<button type="button" class="choice" data-k="${s.id}"><span class="row between" style="width:100%"><span class="title">${esc(L(s, 'name'))}${s.id === 'three-card' ? ` <span class="chip good">${esc(t('goodStart'))}</span>` : ''}</span><span class="chip">${esc(t('cards' + s.card_count))}</span></span><span class="sub">${esc(t(subs[s.id]))}</span></button>`).join('')}</div></div>`;
      document.getElementById('back').addEventListener('click', () => { R.step = 'question'; screenRead(); });
      $app.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => { R.spread = b.dataset.k; R.deck = shuffledDeck(); R.picks = []; R.step = 'draw'; screenRead(); }));
    } else if (R.step === 'draw') {
      screenDraw();
    } else if (R.step === 'reveal') {
      screenReveal();
    }
    bindClose(); saveDraft();
  }
  function screenDraw() {
    const R = S.read; noTabs(); wm('table');
    const sp = S.spreads.find(s => s.id === R.spread); const need = sp.card_count;
    $app.innerHTML = `<div class="stack">${stepHeader(4)}<h1>${esc(t('stepDraw'))}</h1>
      <p class="muted">${esc(need === 1 ? t('drawHelpOne') : t('drawHelp', { n: need }))}</p>
      <div class="fan-wrap" id="fan" aria-label="Deck"></div>
      <p class="fan-status" id="status"></p>
      <button class="btn gold" id="reveal" type="button">${esc(t('reveal'))}</button>
      <button class="btn ghost" id="shuffle" type="button">${ico('shuffle')} ${esc(t('shuffle'))}</button>
      <button class="link" id="autoPick" type="button">${esc(t('autoPick'))}</button></div>`;
    document.getElementById('back').addEventListener('click', () => { R.step = 'spread'; screenRead(); });
    const fan = document.getElementById('fan');
    const n = R.deck.length; const span = 110; // degrees
    const width = fan.clientWidth || 360;
    const radius = Math.min(230, Math.max(170, (width / 2 - 26) / Math.sin((span / 2) * Math.PI / 180)));
    const frag = document.createDocumentFragment();
    R.deck.forEach((card, i) => {
      const a = -span / 2 + (span * i) / (n - 1);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fan-card';
      b.style.backgroundImage = S.backUrl ? `url('${S.backUrl}')` : '';
      b.style.transformOrigin = `50% ${radius}px`;
      b.dataset.i = i; b.dataset.a = a;
      b.setAttribute('aria-label', 'Card ' + (i + 1));
      frag.appendChild(b);
    });
    fan.appendChild(frag);
    fan.style.height = (radius * (1 - Math.cos((span / 2) * Math.PI / 180)) + 82 + 28) + 'px';
    const paint = () => {
      fan.querySelectorAll('.fan-card').forEach(b => {
        const i = +b.dataset.i; const pi = R.picks.indexOf(i);
        b.classList.toggle('picked', pi >= 0);
        b.style.transform = `rotate(${b.dataset.a}deg)` + (pi >= 0 ? ' translateY(-22px)' : '');
        b.style.zIndex = pi >= 0 ? 100 + pi : i;
        b.innerHTML = pi >= 0 ? `<span class="num">${pi + 1}</span>` : '';
      });
      document.getElementById('status').textContent = t('picked', { a: R.picks.length, b: need });
    };
    fan.addEventListener('click', e => {
      const b = e.target.closest('.fan-card'); if (!b) return;
      const i = +b.dataset.i; const at = R.picks.indexOf(i);
      if (at >= 0) R.picks.splice(at, 1);
      else if (R.picks.length < need) { R.picks.push(i); if (navigator.vibrate) navigator.vibrate(8); }
      paint();
    });
    paint();
    if (!R.shuffledOnce || R.reshuffle) { R.shuffledOnce = true; R.reshuffle = false; shuffleAnim(fan, paint, need); }
    document.getElementById('shuffle').addEventListener('click', () => { R.deck = shuffledDeck(); R.picks = []; R.reshuffle = true; screenDraw(); });
    document.getElementById('autoPick').addEventListener('click', () => {
      const free = R.deck.map((_, i) => i).filter(i => !R.picks.includes(i));
      while (R.picks.length < need && free.length) R.picks.push(free.splice(Math.floor(Math.random() * free.length), 1)[0]);
      paint();
    });
    document.getElementById('reveal').addEventListener('click', () => { const left = need - R.picks.length; if (left > 0) { toast(left === 1 ? t('pickMoreOne') : t('pickMore', { n: left })); return; } R.step = 'reveal'; R.revealed = true; window.scrollTo(0, 0); screenRead(); });
  }
  // Shuffle: the fan gathers into one stack, riffles twice (slightly blurred while it moves), then fans out again.
  // About 1.3 s. A tap on the deck skips to the end. With reduced motion it is a short fade.
  function shuffleAnim(fan, paint, need) {
    const cards = [...fan.querySelectorAll('.fan-card')];
    const ctrls = ['reveal', 'shuffle', 'autoPick'].map(id => document.getElementById(id)).filter(Boolean);
    const status = document.getElementById('status');
    const timers = []; let done = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const finish = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      fan.classList.remove('shuffling', 'riffle'); fan.removeAttribute('aria-busy');
      ctrls.forEach(b => { b.disabled = false; b.classList.remove('is-busy'); });
      cards.forEach((c, i) => { c.style.transitionDelay = (i * 3) + 'ms'; });
      paint();
      later2(() => cards.forEach(c => { c.style.transitionDelay = ''; }), 700);
    };
    const later2 = (fn, ms) => setTimeout(fn, ms);
    fan.setAttribute('aria-busy', 'true');
    ctrls.forEach(b => { b.disabled = true; b.classList.add('is-busy'); });
    status.textContent = t('shuffling');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fan.classList.add('shuffling'); later(finish, 350); return;
    }
    // 1. gather into a slightly messy stack at the top of the fan
    const stack = c => `translate(${(Math.random() * 4 - 2).toFixed(1)}px, ${(Math.random() * 3).toFixed(1)}px) rotate(0deg)`;
    cards.forEach(c => { c.style.transition = 'none'; c.style.transform = stack(c); c.classList.remove('picked'); c.innerHTML = ''; });
    void fan.offsetWidth;
    cards.forEach(c => { c.style.transition = ''; });
    fan.classList.add('shuffling');
    // 2. riffle twice: halves split left and right, then fall back together interleaved
    const split = () => { fan.classList.add('riffle'); if (window.SORS_SFX) window.SORS_SFX.play('riffle'); cards.forEach((c, i) => { c.style.transform = `translate(${i % 2 ? 30 : -30}px, -6px) rotate(${i % 2 ? 4 : -4}deg)`; c.style.zIndex = i % 2 ? i : 200 - i; }); };
    const merge = () => { fan.classList.remove('riffle'); cards.forEach((c, i) => { c.style.transform = stack(c); c.style.zIndex = (i * 37) % cards.length; }); };
    later(split, 180); later(merge, 380); later(split, 560); later(merge, 760);
    // 3. fan back out
    later(finish, 940);
    fan.addEventListener('click', e => { if (!done) { e.stopImmediatePropagation(); finish(); } }, { capture: true });
  }
  function drawnCards() {
    const R = S.read;
    return R.picks.map((di, k) => ({ position: k + 1, card_id: R.deck[di].id, is_reversed: R.deck[di].rev, position_label: positionLabel(R.spread, k + 1) }));
  }
  // ----- guided reading conversation -----
  const C = () => window.SORS_CHAT[S.lang] || window.SORS_CHAT.en;
  const fill = (str, v) => Object.keys(v).reduce((acc, k) => acc.split('{' + k + '}').join(v[k]), str);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const topicWord = topic => (S.lang === 'th'
    ? { love: 'ความรัก', work: 'การงาน', education: 'การเรียน', general: 'ชีวิต' }
    : { love: 'love life', work: 'work', education: 'studies', general: 'life' })[topic];
  const kwShort = (c, rev) => L(c, rev ? 'keywords_rev' : 'keywords_up').split(',').slice(0, 2).map(x => x.trim()).join(S.lang === 'th' ? ' และ ' : ' and ');

  // When someone says they're worried, the reader drops jokes, stage directions and animal sounds.
  const calm = text => text.replace(/\*[^*]+\*\s*/g, '').replace(/\s*(Meow\.|Woof!|เมี้ยว~|โฮ่ง!)\s*$/u, '').trim();
  function say(text) { const ch = S.read.chat; ch.log.push({ who: 'reader', text: ch.mood === 'worried' ? calm(text) : text }); }
  function chatStart() {
    const R = S.read; const p = persona(); const c = C();
    R.chat = { log: [], step: 'moodStart', idx: -1, mood: null, sugg: [], hist: [] };
    if (isCrisis(R.question)) {
      // Heavy topic: no character voice, no quoting the question back, start gently in calm mode.
      R.crisis = true; R.chat.mood = 'worried'; R.chat.step = 'intro';
      R.chat.log.push({ who: 'reader', text: calm(c[p].moodStart.worried) });
      return;
    }
    R.crisis = false;
    let intro = R.question ? fill(c[p].introQ, { q: R.question }) : fill(c[p].intro, { topic: topicWord(R.topic) });
    if (R.question && /[?!.？！。]$/.test(R.question.trim())) intro = intro.replace('”.', '”');
    R.chat.log.push({ who: 'reader', text: intro });
    R.chat.log.push({ who: 'reader', text: c[p].moodFirst });
  }
  function chatRevealNext() {
    const R = S.read; const ch = R.chat; const drawn = drawnCards(); const c = C();
    ch.idx += 1; ch.step = 'card'; R._flipPos = ch.idx + 1;
    const d = drawn[ch.idx]; const card = S.cardById[d.card_id];
    ch.log.push({ who: 'card', d });
    say(ch.mood === 'worried' ? c.calmAsk : c[persona()].askNotice);
    ch.step = 'notice';
  }
  function chatMeaning() {
    const ch = S.read.chat; const c = C(); const d = drawnCards()[ch.idx]; const card = S.cardById[d.card_id];
    const name = L(card, 'name') + (d.is_reversed ? c.revSuffix : '');
    const pos = d.position_label || '';
    // Guide rule 2 (reflection, not prediction): soften "will" in English meanings at display time; Thai never gets a full stop.
    let meaning = String(L(card, d.is_reversed ? 'meaning_rev' : 'meaning_up') || '').trim();
    if (S.lang !== 'th') meaning = meaning.replace(/\bwon['’]t\b/gi, 'may not').replace(/\bwill\b/g, 'can').replace(/\bWill\b/g, 'Can').replace(/([^.!?])$/, '$1.');
    const kw = String(L(card, d.is_reversed ? 'keywords_rev' : 'keywords_up') || '').split(/[,،]\s*/).slice(0, 2).join(S.lang === 'th' ? ' และ ' : ' and ');
    const line = fill(c.cardLine, { pos, card: name, meaning, kw });
    say(pos ? line : line.replace(/^:\s*/, ''));
    ch.step = 'card';
  }
  function chatSummary() {
    const R = S.read; const ch = R.chat; const drawn = drawnCards(); const c = C(); const p = persona();
    ch.step = 'steps';
    const cards = drawn.map(d => ({ d, card: S.cardById[d.card_id] }));
    const lines = [c[p].sumIntro];
    if (cards.length > 1) {
      const majors = cards.filter(x => x.card.arcana === 'major');
      if (majors.length >= Math.ceil(cards.length / 2)) lines.push(fill(c.majorsMany, { n: majors.length }));
      else if (majors.length) lines.push(fill(c.majorOne, { name: L(majors[0].card, 'name') }));
      const count = {}; cards.forEach(x => { if (x.card.suit) count[x.card.suit] = (count[x.card.suit] || 0) + 1; });
      const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
      if (top && count[top] >= 2) lines.push(c.suit[top]);
      const rev = cards.filter(x => x.d.is_reversed).length;
      lines.push(rev === 0 ? c.revNone : rev >= Math.ceil(cards.length / 2) ? c.revMany : c.revSome);
      const last = cards[cards.length - 1];
      lines.push(fill(c.tie, { topic: t(R.topic).toLowerCase(), name: L(last.card, 'name'), kw: kwShort(last.card, last.d.is_reversed) }));
    } else {
      const only = cards[0];
      lines.push(fill(c.tieOne, { topic: t(R.topic).toLowerCase(), name: L(only.card, 'name'), kw: kwShort(only.card, only.d.is_reversed) }));
    }
    lines.forEach(say);
    if (ch.mood === 'worried') say(c[p].mood.worried);
    say(c[p].stepsAsk);
    // step suggestions from the cards + topic
    const keys = [];
    cards.forEach(x => keys.push(x.card.arcana === 'major' ? 'major' : x.card.suit));
    if (cards.filter(x => x.d.is_reversed).length >= Math.ceil(cards.length / 2)) keys.push('reversed');
    keys.push(R.topic);
    ch.sugg = [...new Set(keys)].slice(0, 4).map(k => c.sugg[k]).filter(Boolean);
  }

  // New reader messages arrive one at a time: a short in-character "thinking" pause, then the message.
  // Card messages follow a beat later. A tap on the conversation shows everything at once.
  // ----- Settings: Sounds (on/off, volume, which sounds) -----
  function soundPanel() {
    const X = window.SORS_SFX; if (!X) return '';
    const isOn = X.on(); const pr = X.prefs();
    const seg = (id, keys, cur, label) => `<div class="seg ${keys.length === 3 ? 'three' : ''}" id="${id}" role="radiogroup" aria-label="${esc(label)}">${keys.map(k => `<button type="button" role="radio" aria-checked="${cur === k}" data-v="${k}" class="${cur === k ? 'on' : ''}">${esc(t('sound_' + k))}</button>`).join('')}</div>`;
    const sw = (id, on, label) => `<button type="button" class="sw-row" id="${id}" role="switch" aria-checked="${on}"><span>${esc(label)}</span><span class="sw" aria-hidden="true"><i></i></span></button>`;
    return `<div class="panel stack-sm" id="soundPanel"><h3>${esc(t('sounds'))}</h3><p class="muted small">${esc(t('soundsHelp'))}</p>
      ${seg('sndOn', ['off', 'on'], isOn ? 'on' : 'off', t('sounds'))}
      <div class="stack-sm" ${isOn ? '' : 'hidden'} id="sndMore">
        <p class="lbl">${esc(t('soundVolume'))}</p>${seg('sndVol', ['low', 'medium', 'high'], pr.volume, t('soundVolume'))}
        ${sw('sndVoices', pr.voices, t('soundVoices', { name: personaName(persona()) }))}
        ${sw('sndShuffle', pr.shuffle, t('soundShuffle'))}
        <button type="button" class="btn ghost" id="sndTest">${ico('volume')} ${esc(t('soundTest'))}</button>
      </div></div>`;
  }
  function bindSoundPanel() {
    const X = window.SORS_SFX; const box = document.getElementById('soundPanel'); if (!X || !box) return;
    const segBind = (id, fn) => box.querySelectorAll('#' + id + ' button').forEach(b => b.addEventListener('click', () => {
      box.querySelectorAll('#' + id + ' button').forEach(x => { const sel = x === b; x.classList.toggle('on', sel); x.setAttribute('aria-checked', String(sel)); });
      fn(b.dataset.v);
    }));
    segBind('sndOn', v => { X.set(v === 'on'); document.getElementById('sndMore').hidden = v !== 'on'; if (v === 'on') X.sample(persona()); });
    segBind('sndVol', v => { X.setPrefs({ volume: v }); X.sample(persona()); });
    const swBind = (id, key) => { const b = document.getElementById(id); b.addEventListener('click', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); X.setPrefs({ [key]: v }); }); };
    swBind('sndVoices', 'voices'); swBind('sndShuffle', 'shuffle');
    document.getElementById('sndTest').addEventListener('click', () => { X.sample(persona()); if (X.prefs().shuffle) setTimeout(() => X.play('riffle'), 700); });
  }
  // "Go to the latest message": a round button that shows once you scroll up in a reading.
  // A gold dot on it means something new arrived while you were reading further up.
  function jumpCheck() {
    const b = document.getElementById('jumpLatest'); if (!b) return;
    const away = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight) > 320;
    b.classList.toggle('show', away); b.tabIndex = away ? 0 : -1;
    if (!away) b.classList.remove('new');
  }
  function bindJump() {
    const b = document.getElementById('jumpLatest'); if (!b) return;
    b.addEventListener('click', () => {
      const end = document.getElementById('end'); if (end) end.scrollIntoView({ behavior: 'smooth', block: 'end' });
      b.classList.remove('new');
    });
    if (!window.__sorsJump) { window.__sorsJump = true; window.addEventListener('scroll', jumpCheck, { passive: true }); window.addEventListener('resize', jumpCheck); }
    setTimeout(jumpCheck, 400);
  }
  function jumpNew() { const b = document.getElementById('jumpLatest'); if (b && b.classList.contains('show')) b.classList.add('new'); }
  function sfxSay(p, el) {
    if (!window.SORS_SFX) return;
    const act = el.dataset.act; const b = el.querySelector('.bubble'); const sr = b && b.querySelector('.sr-only');
    const words = b ? b.textContent.slice(sr ? sr.textContent.length : 0) : '';
    window.SORS_SFX.reader(p, (act ? '*' + act + '* ' : '') + words);
  }
  function stageReveal(p, calmMode) {
    const thread = document.getElementById('thread'); const after = document.getElementById('after');
    const queue = [...thread.querySelectorAll('[data-stage]')];
    if (!queue.length) return;
    after.hidden = true;
    const timers = []; let think = null; let done = false;
    const end = () => {
      const b = document.getElementById('jumpLatest');
      if (b && b.classList.contains('show') && userScrolled) { jumpNew(); return; } // reading further up: don't pull them down
      const el = document.getElementById('end'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    };
    let userScrolled = false; const mark = () => { userScrolled = true; };
    window.addEventListener('touchmove', mark, { passive: true, once: true }); window.addEventListener('wheel', mark, { passive: true, once: true });
    const finish = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      if (think) think.remove();
      queue.forEach(el => { el.hidden = false; el.removeAttribute('data-stage'); });
      after.hidden = false; thread.removeEventListener('click', finish); setTimeout(end, 30);
    };
    thread.addEventListener('click', finish);
    const step = k => {
      if (done) return;
      if (k >= queue.length) { finish(); return; }
      const el = queue[k];
      if (el.dataset.stage === 'card') { timers.push(setTimeout(() => { el.hidden = false; end(); step(k + 1); }, 450)); return; }
      const words = (el.querySelector('.bubble') || el).textContent.trim().split(/\s+/).length;
      const wait = 2000 + Math.min(words * 40, 1000); // 2–3 s: longer lines get a longer think
      const tmp = document.createElement('div'); tmp.innerHTML = thinkingMsg(personaAvatar(p), thinkLine(p, calmMode));
      think = tmp.firstElementChild; el.before(think); end();
      timers.push(setTimeout(() => { think.remove(); think = null; el.hidden = false; end(); sfxSay(p, el); timers.push(setTimeout(() => step(k + 1), 250)); }, wait));
    };
    step(0);
  }
  function screenReveal() {
    const R = S.read; noTabs();
    if (!R.chat) chatStart();
    const ch = R.chat; const p = persona(); const c = C(); const drawn = drawnCards();
    let lastReader = -1; ch.log.forEach((m, i) => { if (m.who === 'reader') lastReader = i; });
    const bubble = (m, i) => {
      const last = i === ch.log.length - 1 || (i === ch.log.length - 2 && ch.log[ch.log.length - 1].who === 'reader');
      if (m.who === 'reader') return readerMsg(m.text, personaAvatar(p), { fresh: !m._seen, speaking: i === lastReader });
      if (m.who === 'me') return `<div class="msg me ${m._seen ? '' : 'pop'}"><div class="bubble">${esc(m.text)}</div></div>`;
      const card = S.cardById[m.d.card_id];
      return `<div class="msg cardmsg ${m._seen ? '' : 'flip-in'}"><button type="button" class="cimg ${m.d.is_reversed ? 'rev' : ''}" style="background-image:url('${imgUrl(card.id)}')" data-zoom="${card.id}" data-rev="${m.d.is_reversed ? 1 : 0}" data-pos="${esc(m.d.position_label || '')}" aria-label="${esc(t('zoomCard', { name: L(card, 'name') }))}"></button>
        <div class="cmeta">${m.d.position_label ? `<div class="pos">${esc(m.d.position_label)}</div>` : ''}<div class="name">${esc(L(card, 'name'))}</div>
        <span class="orient ${m.d.is_reversed ? 'rev' : ''}">${esc(m.d.is_reversed ? t('reversed') : t('upright'))}</span>
        <div class="kw">${esc(L(card, m.d.is_reversed ? 'keywords_rev' : 'keywords_up'))}</div></div></div>`;
    };
    let chips = '';
    const isLast = ch.idx >= drawn.length - 1;
    if (ch.step === 'moodStart') chips = Object.keys(c.moods).map(k => `<button class="qr" data-q="mood:${k}">${esc(c.moods[k])}</button>`).join('');
    else if (ch.step === 'intro') chips = `<button class="qr primary" data-q="next">${esc(c.turnFirst)}</button>`;
    else if (ch.step === 'notice') chips = Object.keys(c.notice).map(k => `<button class="qr${k === 'tell' ? ' primary' : ''}" data-q="see:${k}">${esc(c.notice[k])}</button>`).join('');
    else if (ch.step === 'card') chips = `<button class="qr" data-q="angle:1">${esc(c.replyFirst)}</button><button class="qr" data-q="angle:2">${esc(c.replySecond)}</button><button class="qr" data-q="angle:0">${esc(c.replyNeither)}</button><button class="qr primary" data-q="${isLast ? 'sum' : 'next'}">${esc(isLast ? c.together : c.nextCard)}</button>`;
    else if (ch.step === 'answered') chips = `<button class="qr primary" data-q="${isLast ? 'sum' : 'next'}">${esc(isLast ? c.together : c.nextCard)}</button>`;
    const stepsPanel = ch.step === 'steps' ? `
      <div class="panel stack-sm">
        <h3>${esc(t('actionsTitle'))}</h3>
        <div class="sugg">${ch.sugg.filter(x => !R.actions.includes(x)).map((x, i) => `<button type="button" class="qr" data-sugg="${esc(x)}">＋ ${esc(x)}</button>`).join('')}</div>
        <div id="acts">${R.actions.map((a, i) => `<div class="chosen"><span class="dot" aria-hidden="true">•</span><span class="txt">${esc(a)}</span><button class="rm" data-rm="${i}" type="button" aria-label="${esc(t('delete'))}">${fa('xmark', '✕')}</button></div>`).join('')}</div>
        <label class="lbl" for="act">${esc(t('addStepLabel'))}</label><form class="add-row" id="addf"><input id="act" type="text" maxlength="140" placeholder="${esc(t('actionPh'))}"><button class="btn icon-btn" type="submit" aria-label="${esc(t('addStep'))}">${ico('plus')}</button></form>
      </div>
      <p class="note">${esc(t('placeholderNote'))}</p>
      <button class="btn gold" id="save" type="button">${esc(c.stepsDone)}</button>` : '';
    $app.innerHTML = `<div class="stack">
      <div class="topbar read-top">${ch.hist && ch.hist.length ? `<button class="backbtn" id="undo" type="button">${fa('chevron-left', '‹')} ${esc(t('back'))}</button>` : '<span class="spacer"></span>'}<span class="row"><span class="avatar-sm" aria-hidden="true">${personaAvatar(p)}</span><span class="reader-name"><span class="logo-sm">${esc(personaName(p))}</span><span class="ai-tag">${esc(t('aiReader'))}</span></span></span>${CLOSE_BTN(true)}</div>
      ${R.crisis ? crisisPanel() : ''}
      ${drawn.length > 1 ? `<details class="spread-panel" ${R.layoutOpen === false ? '' : 'open'}><summary>${esc(t('yourSpread'))}</summary>${(() => { const f = R._flipPos; R._flipPos = null; return spreadLayout(R.spread, drawn, ch.idx + 1, f); })()}</details>` : ''}
      <div class="thread" id="thread">${ch.log.map((m, i) => (!m._seen && m.who !== 'me' ? bubble(m, i).replace(/^<div /, `<div data-stage="${m.who}" hidden `) : bubble(m, i))).join('')}</div>
      <div id="after">${chips ? `<div class="quick">${chips}</div>` : ''}
      ${stepsPanel}</div>
      <div id="end"></div>
      <button type="button" class="jump-latest" id="jumpLatest" aria-label="${esc(t('jumpLatest'))}" tabindex="-1">${ico('arrow-down')}<span class="jump-dot" aria-hidden="true"></span></button></div>`;
    ch.log.forEach(m => { m._seen = true; });
    bindMute(); bindJump();
    stageReveal(p, ch.mood === 'worried');
    const scroll = () => { const el = document.getElementById(ch.step === 'steps' ? 'end' : 'end'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'end' }); };
    setTimeout(scroll, 60);
    bindClose(); saveDraft();
    const undo = document.getElementById('undo');
    if (undo) undo.addEventListener('click', () => { const prev = ch.hist.pop(); Object.assign(ch, JSON.parse(prev.chat)); R.actions = prev.actions; screenReveal(); });
    $app.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
      const q = b.dataset.q;
      const { hist, ...rest } = ch; ch.hist.push({ chat: JSON.stringify(rest), actions: R.actions.slice() });
      if (q === 'next') { if (ch.step !== 'intro') ch.log.push({ who: 'me', text: c.nextCard }); chatRevealNext(); }
      else if (q.startsWith('see:')) {
        const k = q.slice(4); ch.log.push({ who: 'me', text: c.notice[k] });
        if (k !== 'tell') say(ch.mood === 'worried' ? (c.calmNotice[k] || c.calmAck) : (c[p].noticeAck[k] || c.calmAck));
        chatMeaning();
      }
      else if (q.startsWith('angle:')) {
        const a = q.slice(6); ch.log.push({ who: 'me', text: a === '1' ? c.replyFirst : a === '2' ? c.replySecond : c.replyNeither });
        say(ch.mood === 'worried' ? (a === '0' ? c.calmNeither : c.calmAck) : (a === '0' ? c[p].neither : pick(c[p].fits))); ch.step = 'answered';
      }
      else if (q === 'fits') { ch.log.push({ who: 'me', text: c.replyFits }); say(ch.mood === 'worried' ? c.calmAck : pick(c[p].fits)); ch.step = 'answered'; }
      else if (q === 'unsure') {
        const d = drawn[ch.idx]; const card = S.cardById[d.card_id];
        ch.log.push({ who: 'me', text: c.replyNotSure });
        say(fill(c[p].notSure, { kw: L(card, d.is_reversed ? 'keywords_rev' : 'keywords_up') })); ch.step = 'answered';
      }
      else if (q === 'sum') { ch.log.push({ who: 'me', text: c.together }); chatSummary(); }
      else if (q.startsWith('mood:')) {
        const m = q.slice(5); ch.mood = m;
        ch.log.push({ who: 'me', text: c.moods[m] }); say(c[p].moodStart[m]);
        ch.step = 'intro';
      }
      screenReveal();
    }));
    if (ch.step !== 'steps') return;
    $app.querySelectorAll('[data-sugg]').forEach(b => b.addEventListener('click', () => { R.actions.push(b.dataset.sugg); screenReveal(); }));
    document.getElementById('addf').addEventListener('submit', e => {
      e.preventDefault(); const v = document.getElementById('act').value.trim(); if (!v) return;
      R.actions.push(v); screenReveal(); const el = document.getElementById('act'); el && el.focus();
    });
    $app.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { R.actions.splice(+b.dataset.rm, 1); screenReveal(); }));
    document.getElementById('save').addEventListener('click', saveReading);
  }
  async function saveReading() {
    const R = S.read; const btn = document.getElementById('save');
    const pending = document.getElementById('act').value.trim(); if (pending) R.actions.push(pending);
    btn.disabled = true; btn.classList.add('is-busy'); btn.textContent = t('saving');
    try {
      const { data: reading, error } = await sb.from('readings').insert({ topic: R.topic, question: R.question || null, spread: R.spread, mood: (R.chat && R.chat.mood) || null }).select().single();
      if (error) throw error;
      const rows = drawnCards().map(d => ({ ...d, reading_id: reading.id, position_label: positionLabel(R.spread, d.position) }));
      const { error: e2 } = await sb.from('reading_cards').insert(rows); if (e2) throw e2;
      if (R.actions.length) {
        const sugg = (R.chat && R.chat.sugg) || [];
        const { error: e3 } = await sb.from('action_items').insert(R.actions.map(text => ({ text, reading_id: reading.id, source: sugg.includes(text) ? 'card' : 'user' })));
        if (e3) throw e3;
      }
      clearDraft(); S.readingsCache = null;
      toast(R.chat && R.chat.mood === 'worried' ? calm(C()[persona()].done) : C()[persona()].done);
      go('#/journal/' + reading.id);
    } catch (e) { console.error(e); toast(t('errorGeneric')); btn.disabled = false; btn.classList.remove('is-busy'); btn.textContent = C().stepsDone; }
  }

  // ----- journal -----
  function journalItem(r) {
    return `<button type="button" class="jitem" data-open="${r.id}">
      <div class="meta"><span class="date">${esc(fmtDate(r.created_at))} · ${esc(t(r.topic))}${r.reader_name ? ' · ' + esc(t('withReader', { reader: r.reader_name })) : ''}</span><span class="chip ${r.outcome}">${esc(t(r.outcome))}</span></div>
      <div class="q">${esc(r.question || t('noQuestion'))}</div>
      <div class="thumbs">${r.reading_cards.map(c => `<span class="${c.is_reversed ? 'rev' : ''}" style="background-image:url('${imgUrl(c.card_id)}')"></span>`).join('')}</div>
      ${r.action_items.length ? (() => { const d = r.action_items.filter(a => a.is_done).length, n = r.action_items.length; return `<div class="minibar"><span class="mb-label">✓ ${esc(t('stepsOf', { a: d, b: n }))}</span><span class="mb-track"><span class="mb-fill" style="width:${Math.round(d / n * 100)}%"></span></span></div>`; })() : ''}</button>`;
  }
  // Progress overview shown at the top of the Journal
  function insights(readings) {
    if (!readings.length) return '';
    const steps = []; readings.forEach(r => r.action_items.forEach(a => steps.push(a)));
    const done = steps.filter(a => a.is_done).length;
    const pct = steps.length ? Math.round(done / steps.length * 100) : 0;
    const R = 34, C2 = 2 * Math.PI * R;
    const ring = `<svg viewBox="0 0 84 84" width="84" height="84" aria-hidden="true"><circle cx="42" cy="42" r="${R}" fill="none" stroke="#E8D9BE" stroke-width="10"/>
      <circle cx="42" cy="42" r="${R}" fill="none" stroke="#F9A82B" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C2}" stroke-dashoffset="${C2 * (1 - pct / 100)}" transform="rotate(-90 42 42)"/></svg>`;
    const order = ['came_true', 'partly', 'did_not', 'pending'];
    const count = {}; order.forEach(o => { count[o] = readings.filter(r => r.outcome === o).length; });
    const decided = readings.length - count.pending;
    const bar = order.filter(o => count[o]).map(o => `<span class="seg ${o}" style="flex:${count[o]}"></span>`).join('');
    const legend = order.map(o => `<div class="lg"><span class="dot ${o}"></span><span class="lg-label">${esc(t(o))}</span><span class="lg-n">${count[o]}</span></div>`).join('');
    return `<div class="panel insights">
      <h3>${esc(t('yourProgress'))}</h3>
      <div class="ins-top">
        <div class="ring">${ring}<div class="ring-txt"><b>${steps.length ? pct + '%' : '–'}</b></div></div>
        <div class="ins-stats">
          <div class="stat"><b>${done}/${steps.length}</b><span>${esc(t('stepsDoneLbl'))}</span></div>
          <div class="stat"><b>${decided ? `${count.came_true}<small>/${decided}</small>` : '–'}</b><span>${esc(t('cameTrueOfAnswered'))}</span></div>
          <div class="stat"><b>${readings.length}</b><span>${esc(t('readingsLbl'))}</span></div>
        </div>
      </div>
      <h3 class="ins-sub">${esc(t('didItHappen'))}</h3>
      ${decided ? '' : `<p class="muted small">${esc(t('noAnswersYet'))}</p>`}
      <div class="stackbar">${bar}</div>
      <div class="legend">${legend}</div>
    </div>`;
  }
  function bindJournalItems() { $app.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => go('#/journal/' + b.dataset.open))); }
  // Journal list: each card has a trash icon. Tap once to arm ("Delete?"), tap again to delete.
  const TRASH_FB = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path d="M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12"/><path d="M10 11v6M14 11v6"/></svg>';
  const TRASH = fa('trash-can', TRASH_FB);
  async function screenJournal(skipLoad) {
    tabs('journal');
    let readings = S.readingsCache;
    if (!skipLoad || !readings) { loading(); readings = await loadReadings(); }
    const card = r => `<div class="jcard">${journalItem(r)}<button type="button" class="jtrash" data-del="${r.id}" aria-label="${esc(t('deleteReading'))}">${TRASH}</button></div>`;
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><span class="logo-sm">Sors</span></div>
      <h1>${esc(t('journal'))}</h1>
      ${insights(readings)}
      <div>${readings.length ? readings.map(card).join('') : `<div class="panel center"><p class="muted">${esc(t('journalEmpty'))}</p></div>`}</div>
      </div>`;
    bindJournalItems();
    let armTimer = null;
    const disarm = b => { b.classList.remove('armed'); b.innerHTML = TRASH; };
    $app.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async e => {
      e.stopPropagation();
      if (!b.classList.contains('armed')) {
        $app.querySelectorAll('.jtrash.armed').forEach(disarm);
        b.classList.add('armed'); b.textContent = t('sure');
        clearTimeout(armTimer); armTimer = setTimeout(() => disarm(b), 4000);
        return;
      }
      clearTimeout(armTimer);
      const id = b.dataset.del; const before = S.readingsCache || [];
      S.readingsCache = before.filter(r => r.id !== id);
      screenJournal(true);
      toastUndo(t('deleted'), () => { S.readingsCache = before; if (location.hash.startsWith('#/journal')) screenJournal(true); toast(t('restored')); },
        async () => { const { error } = await sb.from('readings').delete().eq('id', id); if (error) { S.readingsCache = before; toast(t('errorGeneric')); if (location.hash.startsWith('#/journal')) screenJournal(true); } });
    }));
    const all = document.getElementById('delall');
    if (all) all.addEventListener('click', async () => {
      if (!all.classList.contains('armed')) { all.classList.add('armed'); all.textContent = t('confirmDeleteAll'); return; }
      const uid = S.session.user.id;
      const { error } = await sb.from('readings').delete().eq('user_id', uid);
      const { error: e2 } = await sb.from('action_items').delete().eq('user_id', uid);
      if (error || e2) { toast(t('errorGeneric')); return; }
      S.readingsCache = []; toast(t('allDeleted')); screenJournal(true);
    });
  }
  async function screenEntry(id) {
    tabs('journal'); loading();
    const readings = S.readingsCache || await loadReadings();
    const r = readings.find(x => x.id === id);
    if (!r) { go('#/journal'); return; }
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><button class="backbtn" id="back" type="button">${fa('chevron-left', '‹')} ${esc(t('journal'))}</button><span class="chip">${esc(t(r.topic))}</span></div>
      <p class="muted small">${esc(fmtDate(r.created_at))} · ${esc(L(S.spreads.find(s => s.id === r.spread) || { name_en: '' }, 'name'))}</p>
      <h2>${esc(r.question || t('noQuestion'))}</h2>
      ${r.session_id ? '<div id="readerMsg"></div>' : ''}
      ${r.reading_cards.length > 1 ? `<div class="panel spread-panel-static"><h3>${esc(t('yourSpread'))}</h3>${spreadLayout(r.spread, r.reading_cards, null, null)}</div>` : ''}
      <div class="panel">${r.reading_cards.map((c, i) => cardBlock({ ...c, position_label: positionLabel(r.spread, c.position) || c.position_label }, i, false)).join('')}</div>
      <div class="panel stack-sm">
        <h3>${esc(t('steps'))}</h3>
        <div id="acts">${r.action_items.map(a => `<div class="check-row">${checkItem(a)}<button type="button" class="rm" data-rmact="${a.id}" aria-label="${esc(t('delete'))}">${fa('xmark', '✕')}</button></div>`).join('')}</div>
        <label class="lbl" for="act">${esc(t('addStepLabel'))}</label><form class="add-row" id="addf"><input id="act" type="text" maxlength="140" placeholder="${esc(t('actionPh'))}"><button class="btn icon-btn" type="submit" aria-label="${esc(t('addStep'))}">${ico('plus')}</button></form>
      </div>
      <div class="panel stack-sm">
        <h3>${esc(t('didItHappen'))}</h3>
        <p class="muted small">${esc(t('outcomeHelp'))}</p>
        <div class="outcomes three" id="outs">${['came_true', 'partly', 'did_not'].map(o => `<button type="button" data-o="${o}" class="${r.outcome === o ? 'on' : ''}" aria-pressed="${r.outcome === o}">${esc(t(o))}</button>`).join('')}</div>
        <label class="lbl" for="note">${esc(t('outcomeNoteLabel'))}</label>
        <textarea id="note" maxlength="500" placeholder="${esc(t('outcomeNotePh'))}">${esc(r.outcome_note || '')}</textarea>
      </div>
      <div id="aiSlot"></div>
      <button class="btn danger" id="del" type="button">${esc(t('deleteReading'))}</button></div>`;
    document.getElementById('back').addEventListener('click', () => go('#/journal'));
    if (r.session_id) sb.from('sessions').select('message').eq('id', r.session_id).maybeSingle().then(({ data }) => {
      const el = document.getElementById('readerMsg');
      if (el && data && data.message) el.innerHTML = `<div class="panel stack-sm"><span class="lbl">${esc(t('fromReader', { reader: r.reader_name || '' }))}</span><p class="rmsg">${esc(data.message)}</p></div>`;
    });
    if (window.SORS_AI) window.SORS_AI.mount(document.getElementById('aiSlot'), r);
    bindChecks($app);
    $app.querySelectorAll('[data-rmact]').forEach(b => b.addEventListener('click', async () => {
      const { error } = await sb.from('action_items').delete().eq('id', b.dataset.rmact);
      if (error) { toast(t('errorGeneric')); return; }
      r.action_items = r.action_items.filter(a => a.id !== b.dataset.rmact);
      b.closest('.check-row').remove(); toast(t('deleted'));
    }));
    $app.querySelectorAll('#outs button').forEach(b => b.addEventListener('click', async () => {
      const o = r.outcome === b.dataset.o ? 'pending' : b.dataset.o; // tap the chosen answer again to clear it
      const { error } = await sb.from('readings').update({ outcome: o, outcome_at: o === 'pending' ? null : new Date().toISOString() }).eq('id', r.id);
      if (error) { toast(t('errorGeneric')); return; }
      r.outcome = o; $app.querySelectorAll('#outs button').forEach(x => { const on = x.dataset.o === o; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); toast(t('savedShort'));
    }));
    document.getElementById('note').addEventListener('change', async () => {
      const note = document.getElementById('note').value.trim();
      const { error } = await sb.from('readings').update({ outcome_note: note || null }).eq('id', r.id);
      if (error) { toast(t('errorGeneric')); return; }
      r.outcome_note = note; toast(t('savedShort'));
    });
    document.getElementById('addf').addEventListener('submit', async e => {
      e.preventDefault(); const v = document.getElementById('act').value.trim(); if (!v) return;
      const { data, error } = await sb.from('action_items').insert({ text: v, reading_id: r.id, source: 'user' }).select().single();
      if (error) { toast(t('errorGeneric')); return; }
      r.action_items.push(data); screenEntry(id);
    });
    const del = document.getElementById('del');
    del.addEventListener('click', async () => {
      if (!del.classList.contains('armed')) { del.classList.add('armed'); del.textContent = t('confirmDelete'); return; }
      const { error } = await sb.from('readings').delete().eq('id', r.id);
      if (error) { toast(t('errorGeneric')); return; }
      S.readingsCache = null; toast(t('deleted')); go('#/journal');
    });
  }

  // ----- profile -----
  function screenProfile() {
    tabs('profile');
    const p = S.profile; const sign = signFor(p.birth_date);
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><span class="logo-sm">Sors</span><span class="badge">${esc(t('beta'))}</span></div>
      <h1>${esc(t('profile'))}</h1>
      <div class="panel stack-sm"><span class="muted small">${esc(t('email'))}</span><p>${esc(S.session.user.email)}</p></div>
      <div class="panel stack-sm">
        <label class="field"><span>${esc(t('birthday'))}</span><input id="bday" type="date" max="${new Date().toISOString().slice(0, 10)}" value="${esc(p.birth_date || '')}"></label>
        ${sign ? `<p class="muted small sign-line">${fa(sign[2].toLowerCase(), sign[4])}<span>${esc(S.lang === 'th' ? sign[3] : sign[2])}</span></p>` : ''}
        <button class="btn ghost" id="savebday" type="button">${esc(t('saveBirthday'))}</button>
      </div>
      <div class="panel stack-sm"><h3>${esc(t('reader'))}</h3>
        <div class="choices two" id="personas">${['tom', 'jasper'].map(x => `<button type="button" class="choice persona ${persona() === x ? 'selected' : ''}" data-p="${x}"><span class="avatar" aria-hidden="true">${personaAvatar(x)}</span><span class="title">${personaName(x)}</span></button>`).join('')}</div></div>
      ${window.SORS_PRO ? `<div class="panel stack-sm"><h3>${esc(t('readerTools'))}</h3><p class="muted small">${esc(p.role === 'reader' ? t('readerToolsOn') : t('readerToolsOff'))}</p>
        ${p.role === 'reader' ? `<a class="btn ghost" href="#/pro/me">${esc(t('editReaderPage'))}</a>` : ''}
        <button class="btn ghost" id="mode" type="button">${esc(p.role === 'reader' ? t('turnOffReader') : t('turnOnReader'))}</button></div>` : ''}
      <h2>${esc(t('settings'))}</h2>
      <div class="panel stack-sm"><h3>${esc(t('language'))}</h3><p class="muted small">${esc(t('languageHelp'))}</p>${langSeg('lang')}</div>
      <div class="panel stack-sm"><h3>${esc(t('appearance'))}</h3><p class="muted small">${esc(t('appearanceHelp'))}</p>
        <div class="seg three" id="theme" role="radiogroup" aria-label="${esc(t('appearance'))}">${['auto', 'light', 'dark'].map(k => `<button type="button" role="radio" aria-checked="${themePref() === k}" data-theme-k="${k}" class="${themePref() === k ? 'on' : ''}">${esc(t('theme_' + k))}</button>`).join('')}</div></div>
      ${soundPanel()}
      <button class="btn ghost" id="out" type="button">${ico('sign-out')} ${esc(t('signOut'))}</button>
      <button class="btn danger" id="delall" type="button">${esc(t('deleteAll'))}</button>
      <p class="note">Sors beta · Nox Studio</p></div>`;
    bindLangSeg('lang');
    $app.querySelectorAll('#theme button').forEach(b => b.addEventListener('click', () => {
      try { localStorage.setItem('sors-theme', b.dataset.themeK); } catch (e) { /* this device only */ }
      applyTheme();
      $app.querySelectorAll('#theme button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
    }));
    bindSoundPanel();
    document.getElementById('savebday').addEventListener('click', async () => {
      try { await saveProfile({ birth_date: document.getElementById('bday').value || null }); toast(t('savedShort')); screenProfile(); } catch (e) { toast(t('errorGeneric')); }
    });
    $app.querySelectorAll('#personas .choice').forEach(b => b.addEventListener('click', async () => {
      try { await saveProfile({ reader_persona: b.dataset.p }); $app.querySelectorAll('#personas .choice').forEach(x => x.classList.toggle('selected', x === b)); toast(t('savedShort')); } catch (e) { toast(t('errorGeneric')); }
    }));
    const modeBtn = document.getElementById('mode');
    if (modeBtn) modeBtn.addEventListener('click', async () => {
      const next = p.role === 'reader' ? 'personal' : 'reader';
      try { await saveProfile({ role: next }); if (next === 'reader' && !S.profile.display_name) go('#/pro/setup'); else { toast(t('savedShort')); screenProfile(); } } catch (e) { toast(t('errorGeneric')); }
    });
    document.getElementById('out').addEventListener('click', async () => { await sb.auth.signOut(); S.profile = null; S.readingsCache = null; location.hash = ''; render(); });
    const del = document.getElementById('delall');
    del.addEventListener('click', async () => {
      if (!del.classList.contains('armed')) { del.classList.add('armed'); del.textContent = t('confirmDeleteAll'); return; }
      const { error } = await sb.from('readings').delete().eq('user_id', S.session.user.id);
      const { error: e2 } = await sb.from('action_items').delete().eq('user_id', S.session.user.id);
      if (error || e2) { toast(t('errorGeneric')); return; }
      S.readingsCache = null; toast(t('allDeleted')); screenProfile();
    });
  }

  // ---------- shared API for reader mode (pro.js) ----------
  window.SORS = { S, sb, t, esc, L, toast, go, tabs, noTabs, loading, journalItem, bindJournalItems, imgUrl, cardBlock, positionLabel, shuffledDeck,
    fa, ico, isCrisis, crisisPanel, saveProfile, loadStatic, setLang, langSeg, bindLangSeg, fmtDate, signFor, persona, personaName, personaEmoji, personaAvatar, readerMsg, thinkingMsg, thinkLine,
    $app, $tabbar, rerender: () => render() };

  // ---------- router ----------
  let rendering = false;
  async function render() {
    if (rendering) return; rendering = true;
    try {
      document.documentElement.lang = S.lang;
      if (location.hash.startsWith('#/s/') && window.SORS_PRO) { await window.SORS_PRO.clientEntry(location.hash.slice(4)); return; }
      if (location.hash.startsWith('#/c/') && window.SORS_PRO && window.SORS_PRO.cardEntry) { await window.SORS_PRO.cardEntry(location.hash.slice(4)); return; }
      if (!S.session || S.session.user.is_anonymous) { screenSignIn(); return; }
      if (!S.profile || !S.cards.length) { noTabs(); loading(); await Promise.all([loadProfile(), loadStatic()]); }
      const onboarded = S.profile.birth_date || S.profile.reader_persona || S.profile.role === 'reader' || localStorage.getItem('sors-onboarded-' + S.session.user.id);
      let h = location.hash || '#/home'; wm();
      if (!onboarded) { screenOnboarding(); return; }
      if (S.profile.role === 'reader' && window.SORS_PRO && h.startsWith('#/pro')) { await window.SORS_PRO.route(h); return; }
      if (h.startsWith('#/read')) screenRead();
      else if (h.startsWith('#/journal/')) await screenEntry(h.split('/')[2]);
      else if (h.startsWith('#/journal')) await screenJournal();
      else if (h.startsWith('#/profile')) screenProfile();
      else await screenHome();
    } catch (e) {
      console.error(e);
      $app.innerHTML = `<div class="hero stack"><h2>${esc(t('errorGeneric'))}</h2><button class="btn" type="button" onclick="location.reload()">${ico('rotate')} ${esc(t('tryAgain'))}</button></div>`;
    } finally { rendering = false; }
  }
  window.addEventListener('hashchange', () => { if (!location.hash.includes('access_token')) render(); });

  // ---------- start ----------
  document.documentElement.lang = S.lang;
  let booted = false;
  sb.auth.onAuthStateChange((event, session) => {
    const had = !!S.session; S.session = session;
    if (!booted) return; // the first render happens in boot(), after every script has loaded
    if (event === 'SIGNED_IN' && !had) {
      if (location.hash.includes('access_token') || location.hash.includes('error')) { const bc = new URLSearchParams(location.search).get('card'); history.replaceState(null, '', location.pathname + (bc ? '#/c/' + bc : '#/home')); }
      render();
    }
    if (event === 'SIGNED_OUT') { S.profile = null; render(); }
  });
  const boot = () => sb.auth.getSession().then(({ data }) => {
    booted = true;
    S.session = data.session;
    const backToCard = new URLSearchParams(location.search).get('card');
    if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname + (backToCard ? '#/c/' + backToCard : '#/home'));
    else if (backToCard) history.replaceState(null, '', location.pathname + '#/c/' + backToCard);
    if (location.hash.includes('error_description')) {
      const msg = decodeURIComponent((location.hash.match(/error_description=([^&]+)/) || [])[1] || '').replace(/\+/g, ' ');
      history.replaceState(null, '', location.pathname); if (msg) setTimeout(() => toast(msg), 300);
    }
    render();
  });
  // wait until all scripts (pro.js, chat lines) have run before the first render
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
