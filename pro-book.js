/* Sors reader mode, part 2: client book, session log (Sors room / LINE call / in person),
   reading card, 30-day check-in, and the client's side of the card (save to journal). */
(() => {
  'use strict';
  const A = window.SORS; const P = window.SORS_PRO;
  const { S, sb, t, esc, L, toast, go, noTabs, loading, imgUrl } = A;
  const $app = A.$app;

  Object.assign(window.SORS_I18N.en, {
    howMeet: 'How are you meeting?', modeSors: 'Sors room', modeLine: 'LINE call', modeInPerson: 'In person',
    modeSorsSub: 'Live link with chat and voice', modeLineSub: 'You call on LINE, then log it here', modeInPersonSub: 'Face to face, then log it here',
    logSession: 'Log session', minutes: 'Minutes', theirQuestion: 'Their question', theirQuestionPh: 'What did they ask?',
    logRealCard: 'Add a card you drew', addCard: 'Add card', reversedQ: 'Reversed', drawRest: 'Draw the rest from the Sors deck',
    pickCard: 'Choose a card…', majorArcana: 'Major Arcana', wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles',
    messageTitle: 'Your message', messagePh: 'The main message of the reading, in your words…',
    actionsForClient: 'Steps for your client', actionPh2: 'e.g. Update your CV this week',
    privateNotes: 'Private notes', privateNotesSub: 'Only you can see these.', privateNotesPh: 'What you noticed, what to ask next time…',
    saveSession: 'Save', sendCard: 'Send reading card', cardSentOn: 'Card sent {date}', shareCard: 'Share the reading card', previewCard: 'Preview card',
    needCards: 'Add at least one card first.',
    cardShareMsg: 'Hi {name}! Here’s your reading card from {reader}, with your next steps: {link}',
    checkinTitle: 'Check-in', checkinDueOn: 'Check-in due {date}', checkinsDue: 'Check-ins due',
    sendCheckin: 'Send check-in', checkinMsg: 'Hi {name}, it’s been a while since your {topic} reading. Did it come true? Tell me here and see your steps: {link} Want to book your next reading?',
    answeredBy: '{who} answered on {date}', byClient: 'Client', byYou: 'You', recordForClient: 'Or record what your client told you',
    line: 'LINE', writeCard: 'Write the reading card',
    remindEvery: 'Remind this client', monthly: 'Monthly', quarterly: 'Quarterly', remindOff: 'Off',
    clientBook: 'Client book', sessionsLbl: 'Sessions', cameTrueLbl2: 'Came true', stepsDoneLbl2: 'Steps done', lastSeen: 'Last session',
    noHistory: 'No sessions with this client yet.', contactDetails: 'Contact details', durationMin: '{n} min',
    cardSentChip: 'Card sent', draftChip: 'Draft', liveChip: 'Live',
    cardFrom: 'Your reading with {reader}', yourSteps: 'Your next steps', fromReader: 'From {reader}',
    checkinAsk: 'Did it come true?', checkinHelp: 'Tell {reader} how it went, whenever you’re ready.', checkinThanks: 'Thank you! {reader} can see your answer.',
    notePh2: 'Anything you want to add? (optional)', sendAnswer: 'Send answer',
    keepJournal: 'Keep this in my Sors journal', keepJournalSub: 'Save the reading, tick off your steps and look back later. Your journal is private to you.',
    keepNeedsEmail: 'Add your email to make this your own Sors account. We’ll send a link to confirm it.', confirmEmail: 'Send confirm link',
    emailSentConfirm: 'Check your email, open the link, then come back to this card.',
    openJournal: 'Open in my journal', cardNotFound: 'This reading card link isn’t valid.', readerPreview: 'Preview: this is what your client sees.',
    withReader: 'with {reader}'
  });
  Object.assign(window.SORS_I18N.th, {
    howMeet: 'ดูดวงกันแบบไหน?', modeSors: 'ห้อง Sors', modeLine: 'โทรผ่าน LINE', modeInPerson: 'เจอตัวจริง',
    modeSorsSub: 'ส่งลิงก์ ดูไพ่ แชท และคุยด้วยเสียง', modeLineSub: 'คุยกันใน LINE แล้วมาบันทึกที่นี่', modeInPersonSub: 'ดูต่อหน้า แล้วมาบันทึกที่นี่',
    logSession: 'บันทึกเซสชัน', minutes: 'นาที', theirQuestion: 'คำถามของลูกค้า', theirQuestionPh: 'ลูกค้าถามเรื่องอะไร?',
    logRealCard: 'เพิ่มไพ่ที่เปิดได้', addCard: 'เพิ่มไพ่', reversedQ: 'ไพ่กลับหัว', drawRest: 'สุ่มใบที่เหลือจากสำรับ Sors',
    pickCard: 'เลือกไพ่…', majorArcana: 'ไพ่ชุดใหญ่', wands: 'ไม้เท้า', cups: 'ถ้วย', swords: 'ดาบ', pentacles: 'เหรียญ',
    messageTitle: 'ข้อความถึงลูกค้า', messagePh: 'สรุปใจความสำคัญของการดูดวงครั้งนี้ ด้วยคำพูดของคุณ…',
    actionsForClient: 'สิ่งที่ลูกค้าควรลองทำ', actionPh2: 'เช่น อัปเดตเรซูเม่ภายในสัปดาห์นี้',
    privateNotes: 'โน้ตส่วนตัว', privateNotesSub: 'เห็นได้เฉพาะคุณ', privateNotesPh: 'สิ่งที่สังเกตเห็น หรือเรื่องที่อยากถามครั้งหน้า…',
    saveSession: 'บันทึก', sendCard: 'ส่งการ์ดคำทำนาย', cardSentOn: 'ส่งการ์ดแล้ว {date}', shareCard: 'แชร์การ์ดคำทำนาย', previewCard: 'ดูตัวอย่างการ์ด',
    needCards: 'เพิ่มไพ่อย่างน้อย 1 ใบก่อนนะคะ',
    cardShareMsg: 'สวัสดีค่ะคุณ{name} นี่คือการ์ดคำทำนายจาก {reader} พร้อมสิ่งที่ควรลองทำต่อค่ะ: {link}',
    checkinTitle: 'ติดตามผล', checkinDueOn: 'ถึงเวลาถามผล {date}', checkinsDue: 'ถึงเวลาถามผลแล้ว',
    sendCheckin: 'ส่งข้อความถามผล', checkinMsg: 'สวัสดีค่ะคุณ{name} ผ่านมาสักพักแล้วตั้งแต่ดูดวงเรื่อง{topic} เป็นอย่างไรบ้างคะ? เป็นจริงไหม บอกได้ที่นี่เลยค่ะ: {link} ถ้าอยากดูดวงครั้งต่อไป ทักมาได้เลยนะคะ',
    answeredBy: '{who}ตอบเมื่อ {date}', byClient: 'ลูกค้า', byYou: 'คุณ', recordForClient: 'หรือบันทึกตามที่ลูกค้าบอกคุณ',
    line: 'LINE', writeCard: 'เขียนการ์ดคำทำนาย',
    remindEvery: 'เตือนลูกค้าคนนี้', monthly: 'ทุกเดือน', quarterly: 'ทุก 3 เดือน', remindOff: 'ไม่เตือน',
    clientBook: 'สมุดลูกค้า', sessionsLbl: 'เซสชัน', cameTrueLbl2: 'เป็นจริง', stepsDoneLbl2: 'ทำแล้ว', lastSeen: 'ครั้งล่าสุด',
    noHistory: 'ยังไม่มีเซสชันกับลูกค้าคนนี้', contactDetails: 'ข้อมูลติดต่อ', durationMin: '{n} นาที',
    cardSentChip: 'ส่งการ์ดแล้ว', draftChip: 'ร่าง', liveChip: 'สด',
    cardFrom: 'ดูดวงกับ {reader}', yourSteps: 'สิ่งที่ควรลองทำต่อ', fromReader: 'จาก {reader}',
    checkinAsk: 'เป็นจริงไหมคะ?', checkinHelp: 'เล่าให้ {reader} ฟังได้เลยว่าเป็นอย่างไร พร้อมเมื่อไหร่ก็ได้ค่ะ', checkinThanks: 'ขอบคุณค่ะ! {reader} จะเห็นคำตอบของคุณ',
    notePh2: 'อยากเล่าอะไรเพิ่มไหมคะ? (ไม่บังคับ)', sendAnswer: 'ส่งคำตอบ',
    keepJournal: 'เก็บไว้ในสมุดบันทึก Sors ของฉัน', keepJournalSub: 'เก็บคำทำนาย ติ๊กสิ่งที่ทำแล้ว และย้อนกลับมาดูได้ สมุดบันทึกเป็นของคุณคนเดียว',
    keepNeedsEmail: 'ใส่อีเมลเพื่อสร้างบัญชี Sors ของคุณเอง เราจะส่งลิงก์ไปให้ยืนยันค่ะ', confirmEmail: 'ส่งลิงก์ยืนยัน',
    emailSentConfirm: 'เช็กอีเมล กดลิงก์ยืนยัน แล้วกลับมาที่การ์ดนี้นะคะ',
    openJournal: 'เปิดในสมุดบันทึกของฉัน', cardNotFound: 'ลิงก์การ์ดคำทำนายนี้ไม่ถูกต้อง', readerPreview: 'ตัวอย่าง: นี่คือสิ่งที่ลูกค้าจะเห็น',
    withReader: 'กับ {reader}'
  });

  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const fmtDay = d => A.fmtDate(d + (d.length === 10 ? 'T12:00:00' : ''));
  const modeLabel = m => t({ sors: 'modeSors', line_call: 'modeLine', in_person: 'modeInPerson' }[m || 'sors']);
  const MODE_ICON = { sors: '✦', line_call: '☏', in_person: '☺' };
  const cardLink = token => location.origin + location.pathname + '#/c/' + token;
  const lineHref = msg => 'https://line.me/R/share?text=' + encodeURIComponent(msg);
  const readerName = () => (S.profile && S.profile.display_name) || 'Sors';
  const topicWord = topic => (S.lang === 'th' ? { love: 'ความรัก', work: 'การงาน', education: 'การเรียน', general: 'ภาพรวม' } : { love: 'love', work: 'work', education: 'study', general: 'general' })[topic] || topic;
  const isDue = (s, remind) => s.card_sent_at && s.outcome === 'pending' && s.checkin_due && s.checkin_due <= today() && remind !== 'off';

  function shareRow(msg, link) {
    return `<div class="share-row">
      <a class="btn sm line" href="${esc(lineHref(msg))}" target="_blank" rel="noopener">${esc(t('line'))}</a>
      ${navigator.share ? `<button type="button" class="btn ghost sm" data-sharetext="${esc(msg)}">${A.ico('share')} ${esc(t('share'))}</button>` : ''}
      <button type="button" class="btn ghost sm" data-copytext="${esc(link)}">${A.ico('copy')} ${esc(t('copy'))}</button></div>`;
  }
  function bindShareRow(root) {
    root.querySelectorAll('[data-sharetext]').forEach(b => b.addEventListener('click', () => navigator.share({ title: 'Sors', text: b.dataset.sharetext }).catch(() => {})));
    root.querySelectorAll('[data-copytext]').forEach(b => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copytext); toast(t('copied')); } catch (e) { toast(b.dataset.copytext); }
    }));
  }
  function thumbs(cards) {
    return (cards || []).slice().sort((a, b) => a.position - b.position)
      .map(c => `<span class="${c.is_reversed ? 'rev' : ''}" style="background-image:url('${imgUrl(c.card_id)}')"></span>`).join('');
  }
  const outcomeChip = o => (o && o !== 'pending') ? `<span class="chip ${o}">${esc(t(o))}</span>` : '';

  async function loadSessions() {
    const [{ data: list, error }, { data: clients }] = await Promise.all([
      sb.from('sessions').select('*, session_cards(card_id,is_reversed,position)').order('created_at', { ascending: false }),
      sb.from('clients').select('id,remind_every')
    ]);
    if (error) throw error;
    const remind = {}; (clients || []).forEach(c => { remind[c.id] = c.remind_every; });
    return { list, clients: clients || [], due: list.filter(s => isDue(s, remind[s.client_id])) };
  }
  const chipFor = s => {
      if (s.mode === 'sors' && s.status === 'open') return `<span class="chip live">${esc(t('liveChip'))}</span>`;
      if (s.outcome && s.outcome !== 'pending') return outcomeChip(s.outcome);
      return `<span class="chip">${esc(s.card_sent_at ? t('cardSentChip') : t('draftChip'))}</span>`;
    };
  const row = s => {
      const live = s.mode === 'sors' && s.status === 'open';
      return `<a class="sitem slink" href="${live ? '#/pro/room/' + s.id : '#/pro/session/' + s.id}">
        <div class="meta"><span class="date">${esc(A.fmtDate(s.created_at))} · ${esc(t(s.topic))} · <span aria-hidden="true">${MODE_ICON[s.mode || 'sors']}</span> ${esc(modeLabel(s.mode))}</span>${chipFor(s)}</div>
        <div class="q">${esc(s.client_name || '—')}</div>
        ${s.session_cards && s.session_cards.length ? `<div class="thumbs">${thumbs(s.session_cards)}</div>` : ''}</a>`;
    };
  const dueRow = s => {
      const msg = t('checkinMsg', { name: s.client_name || '', topic: topicWord(s.topic), link: cardLink(s.token) });
      return `<div class="sitem due">
        <div class="meta"><span class="date">${esc(t('cardSentOn', { date: A.fmtDate(s.card_sent_at) }))}</span><span class="chip partly">${esc(t('checkinTitle'))}</span></div>
        <div class="q">${esc(s.client_name || '—')} · ${esc(t(s.topic))}</div>
        ${shareRow(msg, cardLink(s.token))}</div>`;
  };

  // ---------- Reader section on Home (navigation option a: no separate Sessions tab) ----------
  async function readerHome(slot) {
    if (!slot) return;
    let d; try { d = await loadSessions(); } catch (e) { console.error(e); return; }
    if (!document.body.contains(slot)) return;
    const p = S.profile;
    const drafts = d.list.filter(s => !(s.mode === 'sors' && s.status === 'open') && !s.card_sent_at && (!s.outcome || s.outcome === 'pending')).slice(0, 3);
    const live = d.list.filter(s => s.mode === 'sors' && s.status === 'open').slice(0, 3);
    slot.innerHTML = `<div class="panel stack-sm reader-home">
      <div class="row between"><h3><span aria-hidden="true">${esc(p.avatar_emoji || '🔮')}</span> ${esc(t('clientsToday'))}</h3>${d.list.length ? `<a class="link" href="#/pro/sessions">${esc(t('allSessions'))} ›</a>` : ''}</div>
      ${d.due.length ? `<div class="duebox stack-sm"><span class="lbl">${esc(t('checkinsDue'))} · ${d.due.length}</span>${d.due.slice(0, 3).map(dueRow).join('')}</div>` : ''}
      ${live.length ? live.map(row).join('') : ''}
      ${drafts.length ? `<span class="lbl">${esc(t('draftsLbl'))}</span>${drafts.map(row).join('')}` : ''}
      ${!d.list.length ? `<p class="muted small">${esc(t('noSessions'))}</p>` : ''}
      <a class="btn" href="#/pro/new">＋ ${esc(t('newSession'))}</a>
    </div>`;
    bindShareRow(slot);
  }

  // ---------- All sessions (reached from Home) ----------
  async function screenSessions() {
    P.tabs('sessions'); loading();
    const { list, due } = await loadSessions();
    const p = S.profile;
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(t('homeLbl'))}</button><span class="row"><span class="avatar-sm" aria-hidden="true">${esc(p.avatar_emoji || '🔮')}</span><span class="logo-sm">${esc(p.display_name || 'Sors')}</span></span></div>
      <a class="btn gold" href="#/pro/new">＋ ${esc(t('newSession'))}</a>
      ${due.length ? `<div class="panel stack-sm duebox"><h3>${esc(t('checkinsDue'))} · ${due.length}</h3>${due.map(dueRow).join('')}</div>` : ''}
      <h1>${esc(t('sessions'))}</h1>
      ${list.length ? `<div>${list.map(row).join('')}</div>` : `<div class="panel center"><p class="muted">${esc(t('noSessions'))}</p></div>`}
    </div>`;
    bindShareRow($app);
    document.getElementById('back').addEventListener('click', () => go('#/home'));
  }

  // ---------- New session: pick how you meet ----------
  async function screenNewSession(params) {
    P.tabs('sessions');
    const { data: clients } = await sb.from('clients').select('*').order('name');
    const pre = params.get('client') || '';
    let mode = 'line_call', topic = 'general', spread = 'three-card', picker = 'client';
    const TOPICS = ['love', 'work', 'education', 'general'];
    const draw = () => {
      $app.innerHTML = `<div class="stack">
        <div class="topbar"><button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(t('backSessions'))}</button></div>
        <h1>${esc(t('newSession'))}</h1>
        <div class="panel stack-sm">
          <span class="lbl">${esc(t('howMeet'))}</span>
          <div class="choices" id="md">${['line_call', 'sors', 'in_person'].map(m => `<button type="button" class="choice ${m === mode ? 'selected' : ''}" data-k="${m}">
            <span class="row"><span class="icon" aria-hidden="true">${MODE_ICON[m]}</span><span class="title">${esc(modeLabel(m))}</span></span>
            <span class="sub">${esc(t({ sors: 'modeSorsSub', line_call: 'modeLineSub', in_person: 'modeInPersonSub' }[m]))}</span></button>`).join('')}</div>
        </div>
        <div class="panel stack-sm">
          <label class="field"><span>${esc(t('forClient'))}</span>
            <select id="cl" class="select">${(clients || []).map(c => `<option value="${c.id}" ${c.id === pre ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="" ${!pre && !(clients || []).length ? 'selected' : ''}>${esc(t('someoneNew'))}</option></select></label>
          <label class="field" id="nnWrap"><span>${esc(t('newClientName'))}</span><input id="nn" type="text" maxlength="80"></label>
          <span class="lbl">${esc(t('topic'))}</span>
          <div class="tags" id="tp">${TOPICS.map(k => `<button type="button" class="tag ${k === topic ? 'on' : ''}" data-k="${k}">${esc(t(k))}</button>`).join('')}</div>
          <span class="lbl">${esc(t('spread'))}</span>
          <div class="tags" id="sp">${S.spreads.map(s => `<button type="button" class="tag ${s.id === spread ? 'on' : ''}" data-k="${s.id}">${esc(L(s, 'name'))} · ${s.card_count}</button>`).join('')}</div>
          ${mode === 'sors' ? `<span class="lbl">${esc(t('whoPicks'))}</span>
          <div class="seg" id="pk"><button type="button" data-k="client" class="${picker === 'client' ? 'on' : ''}">${esc(t('clientPicks'))}</button><button type="button" data-k="reader" class="${picker === 'reader' ? 'on' : ''}">${esc(t('iPick'))}</button></div>` : ''}
        </div>
        <button class="btn gold" id="go" type="button">${esc(mode === 'sors' ? t('createSession') : t('logSession'))}</button></div>`;
      const sel = document.getElementById('cl'); const nnWrap = document.getElementById('nnWrap');
      const syncNew = () => { nnWrap.hidden = !!sel.value; }; sel.addEventListener('change', syncNew); syncNew();
      const single = (id, set) => $app.querySelectorAll(id + ' [data-k]').forEach(b => b.addEventListener('click', () => {
        set(b.dataset.k); $app.querySelectorAll(id + ' [data-k]').forEach(x => x.classList.toggle(x.classList.contains('choice') ? 'selected' : 'on', x === b));
      }));
      $app.querySelectorAll('#md [data-k]').forEach(b => b.addEventListener('click', () => {
        mode = b.dataset.k; const keepSel = sel.value; const keepNn = document.getElementById('nn').value; draw();
        document.getElementById('cl').value = keepSel; document.getElementById('nn').value = keepNn; document.getElementById('nnWrap').hidden = !!keepSel;
      }));
      single('#tp', v => { topic = v; }); single('#sp', v => { spread = v; }); single('#pk', v => { picker = v; });
      document.getElementById('back').addEventListener('click', () => go('#/pro'));
      document.getElementById('go').addEventListener('click', async e => {
        const btn = e.currentTarget;
        let clientId = sel.value || null; let clientName = '';
        if (clientId) clientName = clients.find(c => c.id === clientId).name;
        else {
          clientName = document.getElementById('nn').value.trim();
          if (!clientName) { document.getElementById('nn').focus(); return; }
        }
        btn.disabled = true; btn.classList.add('is-busy');
        if (!clientId) {
          const { data: nc, error: ce } = await sb.from('clients').insert({ name: clientName }).select().single();
          if (ce) { toast(t('errorGeneric')); btn.disabled = false; btn.classList.remove('is-busy'); return; } clientId = nc.id;
        }
        const row = { client_id: clientId, client_name: clientName, topic, spread, mode, picker: mode === 'sors' ? picker : 'reader' };
        if (mode !== 'sors') { row.status = 'ended'; row.ended_at = new Date().toISOString(); }
        const { data, error } = await sb.from('sessions').insert(row).select().single();
        if (error) { console.error(error); toast(t('errorGeneric')); btn.disabled = false; btn.classList.remove('is-busy'); return; }
        if (mode === 'sors') { sessionStorage.setItem('sors-just-created', data.id); go('#/pro/room/' + data.id); }
        else go('#/pro/session/' + data.id);
      });
    };
    draw();
  }

  // ---------- Session detail: log cards, write the card, send it, check in ----------
  async function screenSession(id) {
    P.tabs('sessions'); loading();
    const { data: s } = await sb.from('sessions').select('*').eq('id', id).maybeSingle();
    if (!s) { go('#/pro'); return; }
    const [{ data: cards }, { data: acts }, { data: note }, cl] = await Promise.all([
      sb.from('session_cards').select('*').eq('session_id', id).order('position'),
      sb.from('session_actions').select('*').eq('session_id', id).order('created_at'),
      sb.from('session_notes').select('notes').eq('session_id', id).maybeSingle(),
      s.client_id ? sb.from('clients').select('id,name,remind_every').eq('id', s.client_id).maybeSingle() : Promise.resolve({ data: null })
    ]);
    const client = cl.data;
    const st = { cards: cards || [], acts: acts || [], notes: (note && note.notes) || '', outcomeOpen: false };
    const sp = S.spreads.find(x => x.id === s.spread); const need = sp ? sp.card_count : 3;
    const groups = [['major', null, 'majorArcana'], ['minor', 'wands', 'wands'], ['minor', 'cups', 'cups'], ['minor', 'swords', 'swords'], ['minor', 'pentacles', 'pentacles']];
    const options = groups.map(([arc, suit, label]) => `<optgroup label="${esc(t(label))}">${S.cards.filter(c => c.arcana === arc && (c.suit || null) === suit)
      .sort((a, b) => a.number - b.number).map(c => `<option value="${c.id}">${esc(L(c, 'name'))}</option>`).join('')}</optgroup>`).join('');
    const keep = () => {
      const q = document.getElementById('sq'); if (q) s.question = q.value.trim() || null;
      const m = document.getElementById('smsg'); if (m) s.message = m.value.trim() || null;
      const d = document.getElementById('smin'); if (d) s.duration_min = d.value ? Math.max(0, Math.min(600, parseInt(d.value, 10) || 0)) : null;
      const n = document.getElementById('snotes'); if (n) st.notes = n.value;
    };
    const save = async () => {
      keep();
      const { error } = await sb.from('sessions').update({ question: s.question, message: s.message, duration_min: s.duration_min }).eq('id', s.id);
      const { error: e2 } = await sb.from('session_notes').upsert({ session_id: s.id, notes: st.notes.trim() || null, updated_at: new Date().toISOString() });
      if (error || e2) { console.error(error || e2); toast(t('errorGeneric')); return false; }
      return true;
    };
    const liveMin = s.mode === 'sors' && s.ended_at ? Math.max(1, Math.round((new Date(s.ended_at) - new Date(s.created_at)) / 60000)) : null;
    const draw = () => {
      const name = s.client_name || t('forClient');
      const link = cardLink(s.token);
      const cardMsg = t('cardShareMsg', { name, reader: readerName(), link });
      const checkMsg = t('checkinMsg', { name, topic: topicWord(s.topic), link });
      const cardRows = st.cards.map(c => {
        const card = S.cardById[c.card_id]; if (!card) return '';
        const pos = A.positionLabel(s.spread, c.position);
        return `<div class="rcard">
          <div class="img ${c.is_reversed ? 'rev' : ''}" style="background-image:url('${imgUrl(card.id)}')" role="img" aria-label="${esc(L(card, 'name'))}"></div>
          <div>${pos ? `<div class="pos">${esc(pos)}</div>` : ''}<div class="name">${esc(L(card, 'name'))}</div>
            <span class="orient ${c.is_reversed ? 'rev' : ''}">${esc(c.is_reversed ? t('reversed') : t('upright'))}</span>
            <div class="kw">${esc(L(card, c.is_reversed ? 'keywords_rev' : 'keywords_up'))}</div>
            <button type="button" class="textbtn rmcard" data-rmcard="${c.id}">${esc(t('removeCard'))}</button></div></div>`;
      }).join('');
      const sent = !!s.card_sent_at;
      $app.innerHTML = `<div class="stack">
        <div class="topbar"><button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(t('backSessions'))}</button><span class="chip"><span aria-hidden="true">${MODE_ICON[s.mode || 'sors']}</span> ${esc(modeLabel(s.mode))}</span></div>
        <div class="room-head"><span class="initial lg" aria-hidden="true">${esc((name || '?').trim().charAt(0).toUpperCase())}</span>
          <div><h2>${client ? `<a href="#/pro/client/${client.id}">${esc(name)}</a>` : esc(name)}</h2>
          <p class="muted small">${esc(A.fmtDate(s.created_at))} · ${esc(t(s.topic))} · ${esc(sp ? L(sp, 'name') : '')}${liveMin ? ' · ' + esc(t('durationMin', { n: liveMin })) : ''}</p></div></div>

        <div class="panel stack-sm">
          <label class="field"><span>${esc(t('theirQuestion'))}</span><input id="sq" type="text" maxlength="300" placeholder="${esc(t('theirQuestionPh'))}" value="${esc(s.question || '')}"></label>
          ${s.mode !== 'sors' ? `<label class="field"><span>${esc(t('minutes'))}</span><input id="smin" type="number" inputmode="numeric" min="0" max="600" value="${s.duration_min == null ? '' : esc(s.duration_min)}"></label>` : ''}
        </div>

        <div class="panel stack-sm">
          <div class="row between"><h3>${esc(t('cardsTitle'))}</h3><span class="chip">${esc(t('ofCards', { a: st.cards.length, b: need }))}</span></div>
          ${cardRows ? `<div>${cardRows}</div>` : ''}
          ${st.cards.length < need ? `<span class="lbl">${esc(t('logRealCard'))}</span>
            <select id="cpick" class="select"><option value="">${esc(t('pickCard'))}</option>${options}</select>
            <label class="checkline"><input id="crev" type="checkbox"> <span>${esc(t('reversedQ'))}</span></label>
            <button type="button" class="btn sm" id="cadd">${esc(t('addCard'))}</button>
            <button type="button" class="btn ghost sm" id="cdraw">${esc(t('drawRest'))}</button>` : ''}
        </div>

        <div class="panel stack-sm">
          <h3>${esc(t('messageTitle'))}</h3>
          <textarea id="smsg" maxlength="2000" placeholder="${esc(t('messagePh'))}">${esc(s.message || '')}</textarea>
          <h3>${esc(t('actionsForClient'))}</h3>
          <div>${st.acts.map(a => `<div class="check-row"><div class="check ${a.is_done ? 'done' : ''}"><span class="box" aria-hidden="true">${a.is_done ? '✓' : ''}</span><span class="txt">${esc(a.text)}</span></div><button type="button" class="rm" data-rmact="${a.id}" aria-label="${esc(t('delete'))}">${A.fa('xmark', '✕')}</button></div>`).join('')}</div>
          <label class="lbl" for="actin">${esc(t('addStepLabel'))}</label><form class="add-row" id="actf"><input id="actin" type="text" maxlength="140" placeholder="${esc(t('actionPh2'))}"><button class="btn icon-btn" type="submit" aria-label="${esc(t('addStep'))}">${A.ico('plus')}</button></form>
        </div>

        <div class="panel stack-sm private">
          <div class="row between"><h3>🔒 ${esc(t('privateNotes'))}</h3><span class="muted small">${esc(t('privateNotesSub'))}</span></div>
          <textarea id="snotes" maxlength="2000" placeholder="${esc(t('privateNotesPh'))}">${esc(st.notes)}</textarea>
        </div>

        <button class="btn ghost" id="ssave" type="button">${esc(t('saveSession'))}</button>
        ${sent ? `<div class="panel share stack-sm">
            <div class="row between"><h3>${esc(t('shareCard'))}</h3><span class="chip came_true">${esc(t('cardSentOn', { date: A.fmtDate(s.card_sent_at) }))}</span></div>
            ${shareRow(cardMsg, link)}
            <a class="link" href="#/c/${esc(s.token)}">${esc(t('previewCard'))} ›</a>
          </div>
          <div class="panel stack-sm">
            <div class="row between"><h3>${esc(t('checkinTitle'))}</h3>${s.outcome !== 'pending' ? outcomeChip(s.outcome) : `<span class="chip">${esc(t('checkinDueOn', { date: fmtDay(s.checkin_due || addDays(30)) }))}</span>`}</div>
            ${s.outcome !== 'pending' ? `<p class="muted small">${esc(t('answeredBy', { who: s.outcome_by === 'reader' ? t('byYou') : t('byClient'), date: A.fmtDate(s.outcome_at) }))}${s.outcome_note ? ' · “' + esc(s.outcome_note) + '”' : ''}</p>` : ''}
            ${s.outcome === 'pending' ? `<span class="lbl">${esc(t('sendCheckin'))}</span>${shareRow(checkMsg, link)}` : ''}
            <button type="button" class="link" id="recToggle">${esc(t('recordForClient'))}</button>
            <div class="outcomes" id="recOuts" ${st.outcomeOpen ? '' : 'hidden'}>${['pending', 'came_true', 'partly', 'did_not'].map(o => `<button type="button" data-o="${o}" class="${s.outcome === o ? 'on' : ''}">${esc(t(o))}</button>`).join('')}</div>
          </div>`
          : `<button class="btn gold" id="ssend" type="button">${esc(t('sendCard'))}</button>`}
      </div>`;
      bindShareRow($app);
      document.getElementById('back').addEventListener('click', async () => { await save(); go('#/pro'); });
      document.getElementById('ssave').addEventListener('click', async () => { if (await save()) toast(t('saved')); });
      $app.querySelectorAll('[data-rmcard]').forEach(b => b.addEventListener('click', async () => {
        keep();
        const { error } = await sb.from('session_cards').delete().eq('id', b.dataset.rmcard);
        if (error) { toast(t('errorGeneric')); return; }
        st.cards = st.cards.filter(c => c.id !== b.dataset.rmcard);
        st.cards.forEach((c, i) => { c.position = i + 1; });
        await Promise.all(st.cards.map(c => sb.from('session_cards').update({ position: c.position }).eq('id', c.id)));
        draw();
      }));
      const addCards = async list => {
        keep();
        const base = st.cards.length;
        const rows = list.map((c, i) => ({ session_id: s.id, position: base + i + 1, card_id: c.id, is_reversed: !!c.rev }));
        const { data, error } = await sb.from('session_cards').insert(rows).select();
        if (error) { console.error(error); toast(t('errorGeneric')); return; }
        st.cards = st.cards.concat(data).sort((a, b) => a.position - b.position); draw();
      };
      const cadd = document.getElementById('cadd');
      if (cadd) cadd.addEventListener('click', () => {
        const v = document.getElementById('cpick').value; if (!v) { document.getElementById('cpick').focus(); return; }
        if (st.cards.some(c => c.card_id === v)) { toast(t('errorGeneric')); return; }
        addCards([{ id: v, rev: document.getElementById('crev').checked }]);
      });
      const cdraw = document.getElementById('cdraw');
      if (cdraw) cdraw.addEventListener('click', () => {
        const used = new Set(st.cards.map(c => c.card_id));
        addCards(A.shuffledDeck().filter(c => !used.has(c.id)).slice(0, need - st.cards.length));
      });
      $app.querySelectorAll('[data-rmact]').forEach(b => b.addEventListener('click', async () => {
        keep();
        const { error } = await sb.from('session_actions').delete().eq('id', b.dataset.rmact);
        if (error) { toast(t('errorGeneric')); return; }
        st.acts = st.acts.filter(a => a.id !== b.dataset.rmact); draw();
      }));
      document.getElementById('actf').addEventListener('submit', async e => {
        e.preventDefault(); keep();
        const v = document.getElementById('actin').value.trim(); if (!v) return;
        const { data, error } = await sb.from('session_actions').insert({ session_id: s.id, text: v }).select().single();
        if (error) { toast(t('errorGeneric')); return; }
        st.acts.push(data); draw(); const el = document.getElementById('actin'); if (el) el.focus();
      });
      const send = document.getElementById('ssend');
      if (send) send.addEventListener('click', async () => {
        if (!st.cards.length) { toast(t('needCards')); return; }
        if (!(await save())) return;
        const days = client && client.remind_every === 'quarterly' ? 90 : 30;
        const patch = { card_sent_at: new Date().toISOString(), checkin_due: addDays(days) };
        const { error } = await sb.from('sessions').update(patch).eq('id', s.id);
        if (error) { toast(t('errorGeneric')); return; }
        Object.assign(s, patch); draw(); window.scrollTo(0, document.body.scrollHeight);
      });
      const recT = document.getElementById('recToggle');
      if (recT) recT.addEventListener('click', () => { st.outcomeOpen = !st.outcomeOpen; document.getElementById('recOuts').hidden = !st.outcomeOpen; });
      $app.querySelectorAll('#recOuts [data-o]').forEach(b => b.addEventListener('click', async () => {
        keep();
        const { error } = await sb.rpc('session_checkin', { p_session: s.id, p_outcome: b.dataset.o, p_note: s.outcome_note || null });
        if (error) { toast(t('errorGeneric')); return; }
        s.outcome = b.dataset.o; s.outcome_by = b.dataset.o === 'pending' ? null : 'reader'; s.outcome_at = new Date().toISOString(); toast(t('savedShort')); draw();
      }));
    };
    draw();
  }

  // ---------- Client book ----------
  async function screenClient(id) {
    if (id === 'new') return P.screenClientForm(id);
    P.tabs('clients'); loading();
    const [{ data: c }, { data: list }] = await Promise.all([
      sb.from('clients').select('*').eq('id', id).maybeSingle(),
      sb.from('sessions').select('*, session_cards(card_id,is_reversed,position), session_actions(is_done)').eq('client_id', id).order('created_at', { ascending: false })
    ]);
    if (!c) { go('#/pro/clients'); return; }
    const sessions = list || [];
    const answered = sessions.filter(s => s.outcome && s.outcome !== 'pending');
    const came = answered.filter(s => s.outcome === 'came_true').length;
    const steps = []; sessions.forEach(s => (s.session_actions || []).forEach(a => steps.push(a)));
    const done = steps.filter(a => a.is_done).length;
    const sign = A.signFor(c.birth_date);
    const item = s => {
      const live = s.mode === 'sors' && s.status === 'open';
      const st2 = s.session_actions || []; const d2 = st2.filter(a => a.is_done).length;
      return `<a class="tl-item" href="${live ? '#/pro/room/' + s.id : '#/pro/session/' + s.id}">
        <span class="tl-dot ${s.outcome || 'pending'}" aria-hidden="true"></span>
        <div class="tl-body">
          <div class="meta"><span class="date">${esc(A.fmtDate(s.created_at))} · <span aria-hidden="true">${MODE_ICON[s.mode || 'sors']}</span> ${esc(modeLabel(s.mode))}</span>${outcomeChip(s.outcome) || (isDue(s, c.remind_every) ? `<span class="chip partly">${esc(t('checkinTitle'))}</span>` : '')}</div>
          <div class="q">${esc(t(s.topic))}${s.question ? ' · ' + esc(s.question) : ''}</div>
          ${(s.session_cards || []).length ? `<div class="thumbs">${thumbs(s.session_cards)}</div>` : ''}
          ${st2.length ? `<div class="minibar"><span class="mb-label">✓ ${esc(t('stepsOf', { a: d2, b: st2.length }))}</span><span class="mb-track"><span class="mb-fill" style="width:${Math.round(d2 / st2.length * 100)}%"></span></span></div>` : ''}
        </div></a>`;
    };
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(t('clients'))}</button><span class="muted small">${esc(t('clientBook'))}</span></div>
      <div class="room-head"><span class="initial lg" aria-hidden="true">${esc((c.name || '?').trim().charAt(0).toUpperCase())}</span>
        <div><h2>${esc(c.name)}</h2><p class="muted small">${esc([sign ? sign[4] + ' ' + (S.lang === 'th' ? sign[3] : sign[2]) : '', c.phone, c.email].filter(Boolean).join(' · '))}</p></div></div>
      <div class="kpis">
        <div class="kpi"><b>${sessions.length}</b><span>${esc(t('sessionsLbl'))}</span></div>
        <div class="kpi"><b>${answered.length ? came + '<small>/' + answered.length + '</small>' : '–'}</b><span>${esc(t('cameTrueLbl2'))}</span></div>
        <div class="kpi"><b>${steps.length ? Math.round(done / steps.length * 100) + '%' : '–'}</b><span>${esc(t('stepsDoneLbl2'))}</span></div>
      </div>
      ${c.notes ? `<div class="panel private"><p class="small">🔒 ${esc(c.notes)}</p></div>` : ''}
      <a class="btn gold" href="#/pro/new?client=${c.id}">＋ ${esc(t('newSession'))}</a>
      <div class="panel stack-sm">
        <span class="lbl">${esc(t('remindEvery'))}</span>
        <div class="seg three" id="rem">${['monthly', 'quarterly', 'off'].map(k => `<button type="button" data-k="${k}" class="${(c.remind_every || 'monthly') === k ? 'on' : ''}">${esc(t(k === 'off' ? 'remindOff' : k))}</button>`).join('')}</div>
      </div>
      <h2>${esc(t('sessions'))}</h2>
      ${sessions.length ? `<div class="timeline">${sessions.map(item).join('')}</div>` : `<div class="panel center"><p class="muted">${esc(t('noHistory'))}</p></div>`}
      <a class="btn ghost" href="#/pro/client/${c.id}/edit">${esc(t('contactDetails'))}</a>
    </div>`;
    document.getElementById('back').addEventListener('click', () => go('#/pro/clients'));
    $app.querySelectorAll('#rem [data-k]').forEach(b => b.addEventListener('click', async () => {
      const { error } = await sb.from('clients').update({ remind_every: b.dataset.k }).eq('id', c.id);
      if (error) { toast(t('errorGeneric')); return; }
      $app.querySelectorAll('#rem [data-k]').forEach(x => x.classList.toggle('on', x === b)); toast(t('savedShort'));
    }));
  }

  // ---------- Client side: the reading card ----------
  function cardMessage(text) {
    noTabs();
    $app.innerHTML = `<div class="hero stack"><div class="moon" aria-hidden="true"></div><div class="logo">Sors</div><p class="muted">${esc(text)}</p></div>`;
  }
  async function cardEntry(token) {
    token = (token || '').split(/[?&]/)[0];
    noTabs(); cardMessage(t('joining'));
    let { data: { session } } = await sb.auth.getSession();
    if (!session) {
      const { data, error } = await sb.auth.signInAnonymously();
      if (error) { console.error(error); cardMessage(t('errorGeneric')); return; }
      session = data.session;
    } else if (session.user.is_anonymous && session.user.new_email) {
      // they may have confirmed their email since: refresh so the account is no longer anonymous
      const { data } = await sb.auth.refreshSession(); if (data && data.session) session = data.session;
    }
    S.session = session;
    try { await A.loadStatic(); } catch (e) { console.error(e); cardMessage(t('errorGeneric')); return; }
    const { data: claim, error } = await sb.rpc('claim_reading_card', { p_token: token });
    if (error || !claim || !claim.length) { cardMessage(error && /already in use/.test(error.message) ? t('linkInUse') : t('cardNotFound')); return; }
    const info = claim[0];
    const [{ data: s }, { data: cards }, { data: acts }] = await Promise.all([
      sb.from('sessions').select('*').eq('id', info.id).single(),
      sb.from('session_cards').select('*').eq('session_id', info.id).order('position'),
      sb.from('session_actions').select('*').eq('session_id', info.id).order('created_at')
    ]);
    const isReader = s.reader_id === session.user.id;
    const st = { acts: acts || [], answered: s.outcome !== 'pending', linked: null };
    if (!isReader && !session.user.is_anonymous) {
      const { data: r } = await sb.from('readings').select('id').eq('session_id', s.id).maybeSingle(); st.linked = r && r.id;
    }
    const reader = info.reader_name;
    const draw = (msg) => {
      const anon = S.session.user.is_anonymous;
      const cardRows = (cards || []).map(c => {
        const card = S.cardById[c.card_id]; if (!card) return '';
        const pos = A.positionLabel(s.spread, c.position);
        return `<div class="rcard"><div class="img ${c.is_reversed ? 'rev' : ''}" style="background-image:url('${imgUrl(card.id)}')" role="img" aria-label="${esc(L(card, 'name'))}"></div>
          <div>${pos ? `<div class="pos">${esc(pos)}</div>` : ''}<div class="name">${esc(L(card, 'name'))}</div>
          <span class="orient ${c.is_reversed ? 'rev' : ''}">${esc(c.is_reversed ? t('reversed') : t('upright'))}</span>
          <div class="kw">${esc(L(card, c.is_reversed ? 'keywords_rev' : 'keywords_up'))}</div>
          <div class="meaning">${esc(L(card, c.is_reversed ? 'meaning_rev' : 'meaning_up'))}</div></div></div>`;
      }).join('');
      $app.innerHTML = `<div class="stack readcard">
        <div class="topbar"><span class="logo-sm">Sors</span>${A.langSeg('clang')}</div>
        ${isReader ? `<p class="note">${esc(t('readerPreview'))}</p>` : ''}
        <div class="card-hero">
          <span class="avatar-lg" aria-hidden="true">${esc(info.reader_avatar || '🔮')}</span>
          <h1>${esc(t('cardFrom', { reader }))}</h1>
          <p class="muted small">${esc(A.fmtDate(s.created_at))} · ${esc(t(s.topic))}</p>
          ${s.question ? `<p class="cq">“${esc(s.question)}”</p>` : ''}
        </div>
        ${s.message ? `<div class="panel stack-sm"><span class="lbl">${esc(t('fromReader', { reader }))}</span><p class="rmsg">${esc(s.message)}</p></div>` : ''}
        <div class="panel">${cardRows}</div>
        ${st.acts.length ? `<div class="panel stack-sm"><h3>${esc(t('yourSteps'))}</h3>
          <div>${st.acts.map(a => `<button type="button" class="check ${a.is_done ? 'done' : ''}" data-sact="${a.id}" ${isReader ? 'disabled' : ''}><span class="box" aria-hidden="true">${a.is_done ? '✓' : ''}</span><span class="txt">${esc(a.text)}</span></button>`).join('')}</div></div>` : ''}
        <div class="panel stack-sm">
          <h3>${esc(t('checkinAsk'))}</h3>
          <p class="muted small">${esc(st.answered ? t('checkinThanks', { reader }) : t('checkinHelp', { reader }))}</p>
          <div class="outcomes" id="couts">${['came_true', 'partly', 'did_not'].map(o => `<button type="button" data-o="${o}" class="${s.outcome === o ? 'on' : ''}" ${isReader ? 'disabled' : ''}>${esc(t(o))}</button>`).join('')}</div>
          <textarea id="cnote" maxlength="500" placeholder="${esc(t('notePh2'))}" ${isReader ? 'disabled' : ''}>${esc(s.outcome_note || '')}</textarea>
          <button type="button" class="btn ghost" id="csend" ${isReader ? 'disabled' : ''}>${esc(t('sendAnswer'))}</button>
        </div>
        ${isReader ? '' : `<div class="panel stack-sm keep">
          <h3>${esc(t('keepJournal'))}</h3>
          ${st.linked ? `<a class="btn" href="#/journal/${st.linked}">${esc(t('openJournal'))}</a>`
            : anon ? `<p class="muted small">${esc(msg === 'emailed' ? t('emailSentConfirm') : t('keepNeedsEmail'))}</p>
              ${msg === 'emailed' ? '' : `<form class="stack-sm" id="kform" novalidate><input id="kemail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="${esc(t('emailPh'))}"><button class="btn" type="submit">${esc(t('confirmEmail'))}</button></form>`}`
            : `<p class="muted small">${esc(t('keepJournalSub'))}</p><button type="button" class="btn gold" id="ksave">${esc(t('keepJournal'))}</button>`}
        </div>`}
        <p class="note">Sors · ${esc(t('beta'))}</p>
      </div>`;
      A.bindLangSeg('clang', () => draw(msg));
      let pick = s.outcome !== 'pending' ? s.outcome : null;
      $app.querySelectorAll('#couts [data-o]').forEach(b => b.addEventListener('click', () => { pick = b.dataset.o; $app.querySelectorAll('#couts [data-o]').forEach(x => x.classList.toggle('on', x === b)); }));
      const csend = document.getElementById('csend');
      if (csend && !isReader) csend.addEventListener('click', async () => {
        if (!pick) { document.getElementById('couts').querySelector('button').focus(); return; }
        const noteV = document.getElementById('cnote').value.trim();
        const { error: e } = await sb.rpc('session_checkin', { p_session: s.id, p_outcome: pick, p_note: noteV || null });
        if (e) { toast(t('errorGeneric')); return; }
        s.outcome = pick; s.outcome_note = noteV || null; st.answered = true; toast(t('checkinThanks', { reader })); draw(msg);
      });
      $app.querySelectorAll('[data-sact]').forEach(b => b.addEventListener('click', async () => {
        const done = !b.classList.contains('done');
        b.classList.toggle('done', done); b.querySelector('.box').textContent = done ? '✓' : '';
        const { error: e } = await sb.from('session_actions').update({ is_done: done, done_at: done ? new Date().toISOString() : null }).eq('id', b.dataset.sact);
        if (e) { toast(t('errorGeneric')); b.classList.toggle('done', !done); return; }
        st.acts.forEach(a => { if (a.id === b.dataset.sact) a.is_done = done; });
      }));
      const kform = document.getElementById('kform');
      if (kform) kform.addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('kemail').value.trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) { document.getElementById('kemail').focus(); return; }
        const redirect = location.origin + location.pathname + '?card=' + encodeURIComponent(token);
        const { error: e2 } = await sb.auth.updateUser({ email }, { emailRedirectTo: redirect });
        if (e2) { console.error(e2); toast(t('linkError')); return; }
        draw('emailed');
      });
      const ksave = document.getElementById('ksave');
      if (ksave) ksave.addEventListener('click', async () => {
        ksave.disabled = true; ksave.classList.add('is-busy');
        const { data: rid, error: e3 } = await sb.rpc('save_session_to_journal', { p_session: s.id });
        if (e3) { console.error(e3); toast(t('errorGeneric')); ksave.disabled = false; ksave.classList.remove('is-busy'); return; }
        // A client who saves a card lands on that reading, not on onboarding; birthday and reader can wait for Profile.
        try { localStorage.setItem('sors-onboarded-' + S.session.user.id, '1'); } catch (e2) { /* storage off */ }
        S.readingsCache = null; go('#/journal/' + rid);
      });
    };
    draw();
  }

  // ---------- routing on top of pro.js ----------
  const baseRoute = P.route;
  P.route = async function (h) {
    if (!S.profile.display_name && !h.startsWith('#/pro/setup')) return baseRoute(h);
    const path = h.split('?')[0];
    const params = new URLSearchParams(h.split('?')[1] || '');
    if (path.startsWith('#/pro/session/')) { await P.leaveRoom(); return screenSession(path.split('/')[3]); }
    if (/^#\/pro\/client\/[^/]+\/edit$/.test(path)) { await P.leaveRoom(); return P.screenClientForm(path.split('/')[3]); }
    if (path.startsWith('#/pro/client/')) { await P.leaveRoom(); return screenClient(path.split('/')[3]); }
    if (path === '#/pro/new') { await P.leaveRoom(); return screenNewSession(params); }
    if (path === '#/pro' || path === '#/pro/' || path === '#/pro/sessions') { await P.leaveRoom(); return screenSessions(); }
    return baseRoute(h);
  };
  P.cardEntry = cardEntry;
  P.readerHome = readerHome;
})();
