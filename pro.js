/* Sors reader (fortune teller) mode: profile + deck, clients, sessions, live room with chat, voice and shared card picking. */
(() => {
  'use strict';
  const A = window.SORS;
  const { S, sb, t, esc, L, toast, go, noTabs, loading, imgUrl } = A;
  const $app = A.$app, $tabbar = A.$tabbar;

  // ---------- text ----------
  Object.assign(window.SORS_I18N.en, {
    howUse: 'Do you also read for clients?',
    useSelf: 'Just for myself', useSelfSub: 'Readings, journal and steps for my own life',
    useReader: 'I also read for clients', useReaderSub: 'Adds a client book, session log and reading cards. Your own journal stays.',
    readerTools: 'Reading for clients', readerToolsOn: 'Reader tools are on. Clients is in your tabs, and check-ins show on Home.',
    readerToolsOff: 'Do you read tarot for clients? Turn on reader tools to keep a client book and send reading cards.',
    turnOnReader: 'Turn on reader tools', turnOffReader: 'Turn off reader tools', editReaderPage: 'Edit my reader page',
    notNow: 'Not now', leaveSure: 'Tap again to leave the session', clientsToday: 'Your clients', draftsLbl: 'Not sent yet',
    allSessions: 'All sessions', homeLbl: 'Home',
    mode: 'Mode', modeReaderNow: 'You’re in reader mode (for fortune tellers).', modePersonalNow: 'You’re using your personal journal.',
    switchReader: 'Switch to reader mode', switchPersonal: 'Switch to personal journal',
    tabSessions: 'Sessions', tabClients: 'Clients', tabMyPage: 'My page', tabAccount: 'Account',
    setupTitle: 'Set up your reader page', setupIntro: 'This is what your clients see when they join a session.',
    myPage: 'My reader page', avatar: 'Avatar', readerName: 'Reader name', readerNamePh: 'e.g. Madame Nan',
    bio: 'About you', bioPh: 'A short intro: your style, experience, what clients can expect.',
    specialties: 'Specialties', languages: 'Languages', saveProfile: 'Save my page', saved: 'Saved',
    deckTitle: 'Card deck', deckIntro: 'Choose the deck your clients see in live sessions.',
    deckClassic: 'Sors Classic', deckClassicSub: 'Rider–Waite–Smith tradition with our cat and dog. Included.',
    deckNight: 'Sors Night', deckNightSub: 'A moody night edition. Coming soon.',
    deckCustom: 'Your own custom deck', deckCustomSub: 'A deck designed for your brand: your colours, your name on the cards.',
    free: 'Free', priceTba: 'Price TBA', select: 'Use this deck', selected: 'Selected',
    notifyMe: 'Notify me', notified: 'We’ll let you know ✓', request: 'Request', requested: 'Request sent ✓',
    customPh: 'Tell us about your brand, colours, style, timeline…', send: 'Send request',
    clients: 'Clients', addClient: 'Add client', noClients: 'No clients yet. Add your first one.',
    clientName: 'Name', email: 'Email', phone: 'Phone', notes: 'Notes', notesPh: 'Anything to remember: preferences, past topics…',
    birthday: 'Birthday', saveClient: 'Save client', deleteClient: 'Delete client', confirmDelete: 'Tap again to delete',
    sessions: 'Sessions', newSession: 'New session', noSessions: 'No sessions yet. Start one and send the link to your client.',
    forClient: 'Client', someoneNew: 'Someone new', newClientName: 'Client’s name', topic: 'Topic', spread: 'Spread',
    whoPicks: 'Who picks the cards?', clientPicks: 'Client picks', iPick: 'I pick', createSession: 'Create session & get link',
    open: 'Open', share: 'Share link', copy: 'Copy', copied: 'Link copied', text: 'Text', emailIt: 'Email',
    shareTitle: 'Send this link to {name}', shareMsg: 'Hi {name}! Here’s the link to your Sors reading with {reader}: {link}',
    statusOpen: 'Open', statusEnded: 'Ended', live: 'In the room', away: 'Not here yet',
    voice: 'Voice', voiceOff: 'Voice is off', joinVoice: 'Join voice', leaveVoice: 'Leave voice', mute: 'Mute', unmute: 'Unmute',
    voiceWaiting: 'Waiting for the other person to join voice…', voiceConnecting: 'Connecting…', voiceOn: 'Connected · you can talk',
    voiceFailed: 'Couldn’t connect voice on this network. Try Wi-Fi.', micDenied: 'Microphone access was blocked. Allow it in Safari settings.',
    noCamera: 'Voice only · no camera',
    cardsTitle: 'Cards', pickN: 'Tap {n} cards from the deck', yourTurn: 'Your turn: pick the cards',
    waitingPick: 'Waiting for {name} to pick the cards…', clearCards: 'Clear cards', endSession: 'End session',
    sessionEnded: 'This session has ended. Thank you!', chat: 'Chat', chatPh: 'Write a message…', sendMsg: 'Send',
    readerNotes: 'Reader notes', joining: 'Joining your reading…', welcomeClient: 'Your reading with {reader}',
    linkInUse: 'This link is already open on another device.', notFound: 'This session link isn’t valid.',
    you: 'You', back: 'Back', backSessions: 'Sessions', ofCards: '{a}/{b} cards', endSure: 'Tap again to end the session'
  });
  Object.assign(window.SORS_I18N.th, {
    howUse: 'คุณดูดวงให้ลูกค้าด้วยไหม?',
    useSelf: 'ใช้เองอย่างเดียว', useSelfSub: 'ดูดวง บันทึก และสิ่งที่จะทำเพื่อชีวิตของตัวเอง',
    useReader: 'ดูดวงให้ลูกค้าด้วย', useReaderSub: 'เพิ่มสมุดลูกค้า บันทึกเซสชัน และการ์ดคำทำนาย สมุดบันทึกของคุณยังอยู่เหมือนเดิม',
    readerTools: 'ดูดวงให้ลูกค้า', readerToolsOn: 'เปิดเครื่องมือหมอดูแล้ว แท็บลูกค้าจะอยู่ในเมนูด้านล่าง และรายการที่ต้องถามผลจะอยู่ในหน้าแรก',
    readerToolsOff: 'คุณดูดวงให้ลูกค้าไหมคะ? เปิดเครื่องมือหมอดูเพื่อใช้สมุดลูกค้าและส่งการ์ดคำทำนาย',
    turnOnReader: 'เปิดเครื่องมือหมอดู', turnOffReader: 'ปิดเครื่องมือหมอดู', editReaderPage: 'แก้ไขหน้าหมอดูของฉัน',
    notNow: 'ไว้ก่อน', leaveSure: 'แตะอีกครั้งเพื่อออกจากเซสชัน', clientsToday: 'ลูกค้าของคุณ', draftsLbl: 'ยังไม่ได้ส่ง',
    allSessions: 'เซสชันทั้งหมด', homeLbl: 'หน้าแรก',
    mode: 'โหมด', modeReaderNow: 'คุณอยู่ในโหมดหมอดู', modePersonalNow: 'คุณกำลังใช้สมุดบันทึกส่วนตัว',
    switchReader: 'เปลี่ยนเป็นโหมดหมอดู', switchPersonal: 'เปลี่ยนเป็นสมุดบันทึกส่วนตัว',
    tabSessions: 'เซสชัน', tabClients: 'ลูกค้า', tabMyPage: 'หน้าของฉัน', tabAccount: 'บัญชี',
    setupTitle: 'ตั้งค่าหน้าหมอดูของคุณ', setupIntro: 'นี่คือสิ่งที่ลูกค้าจะเห็นเมื่อเข้าร่วมเซสชัน',
    myPage: 'หน้าหมอดูของฉัน', avatar: 'รูปประจำตัว', readerName: 'ชื่อหมอดู', readerNamePh: 'เช่น แม่หมอนัน',
    bio: 'เกี่ยวกับคุณ', bioPh: 'แนะนำตัวสั้น ๆ: สไตล์ ประสบการณ์ และสิ่งที่ลูกค้าจะได้รับ',
    specialties: 'ความถนัด', languages: 'ภาษา', saveProfile: 'บันทึกหน้าของฉัน', saved: 'บันทึกแล้ว',
    deckTitle: 'สำรับไพ่', deckIntro: 'เลือกสำรับไพ่ที่ลูกค้าจะเห็นในเซสชันสด',
    deckClassic: 'Sors Classic', deckClassicSub: 'ตามแบบไรเดอร์–เวท–สมิธ พร้อมน้องแมวและน้องหมา รวมอยู่แล้ว',
    deckNight: 'Sors Night', deckNightSub: 'ฉบับกลางคืนบรรยากาศลึกลับ เร็ว ๆ นี้',
    deckCustom: 'สำรับไพ่เฉพาะของคุณ', deckCustomSub: 'ออกแบบไพ่ตามแบรนด์ของคุณ ทั้งสีและชื่อบนไพ่',
    free: 'ฟรี', priceTba: 'ราคาจะแจ้งภายหลัง', select: 'ใช้สำรับนี้', selected: 'เลือกอยู่',
    notifyMe: 'แจ้งเตือนฉัน', notified: 'เราจะแจ้งให้ทราบ ✓', request: 'ขอข้อมูล', requested: 'ส่งคำขอแล้ว ✓',
    customPh: 'เล่าเกี่ยวกับแบรนด์ สี สไตล์ และช่วงเวลาที่ต้องการ…', send: 'ส่งคำขอ',
    clients: 'ลูกค้า', addClient: 'เพิ่มลูกค้า', noClients: 'ยังไม่มีลูกค้า เพิ่มคนแรกได้เลย',
    clientName: 'ชื่อ', email: 'อีเมล', phone: 'เบอร์โทร', notes: 'โน้ต', notesPh: 'สิ่งที่อยากจำ เช่น ความชอบ หรือเรื่องที่เคยถาม…',
    birthday: 'วันเกิด', saveClient: 'บันทึกลูกค้า', deleteClient: 'ลบลูกค้า', confirmDelete: 'แตะอีกครั้งเพื่อลบ',
    sessions: 'เซสชัน', newSession: 'เซสชันใหม่', noSessions: 'ยังไม่มีเซสชัน เริ่มเซสชันแล้วส่งลิงก์ให้ลูกค้าได้เลย',
    forClient: 'ลูกค้า', someoneNew: 'ลูกค้าใหม่', newClientName: 'ชื่อลูกค้า', topic: 'หัวข้อ', spread: 'รูปแบบการวางไพ่',
    whoPicks: 'ใครเป็นคนเลือกไพ่?', clientPicks: 'ลูกค้าเลือก', iPick: 'ฉันเลือก', createSession: 'สร้างเซสชันและรับลิงก์',
    open: 'เปิด', share: 'แชร์ลิงก์', copy: 'คัดลอก', copied: 'คัดลอกลิงก์แล้ว', text: 'ข้อความ', emailIt: 'อีเมล',
    shareTitle: 'ส่งลิงก์นี้ให้ {name}', shareMsg: 'สวัสดีค่ะคุณ{name} นี่คือลิงก์ดูดวงกับ {reader} บน Sors ค่ะ: {link}',
    statusOpen: 'เปิดอยู่', statusEnded: 'จบแล้ว', live: 'อยู่ในห้อง', away: 'ยังไม่เข้าห้อง',
    voice: 'เสียง', voiceOff: 'ยังไม่ได้เปิดเสียง', joinVoice: 'เข้าร่วมด้วยเสียง', leaveVoice: 'ออกจากเสียง', mute: 'ปิดไมค์', unmute: 'เปิดไมค์',
    voiceWaiting: 'รออีกฝ่ายเข้าร่วมเสียง…', voiceConnecting: 'กำลังเชื่อมต่อ…', voiceOn: 'เชื่อมต่อแล้ว · พูดคุยได้เลย',
    voiceFailed: 'เชื่อมต่อเสียงบนเครือข่ายนี้ไม่ได้ ลองใช้ Wi-Fi', micDenied: 'ไมโครโฟนถูกบล็อก อนุญาตได้ในการตั้งค่า Safari',
    noCamera: 'เสียงอย่างเดียว · ไม่มีกล้อง',
    cardsTitle: 'ไพ่', pickN: 'แตะเลือกไพ่ {n} ใบจากสำรับ', yourTurn: 'ถึงตาคุณ: เลือกไพ่ได้เลย',
    waitingPick: 'รอ {name} เลือกไพ่…', clearCards: 'ล้างไพ่', endSession: 'จบเซสชัน',
    sessionEnded: 'เซสชันนี้จบแล้ว ขอบคุณค่ะ!', chat: 'แชท', chatPh: 'พิมพ์ข้อความ…', sendMsg: 'ส่ง',
    readerNotes: 'โน้ตสำหรับหมอดู', joining: 'กำลังเข้าห้องดูดวง…', welcomeClient: 'ดูดวงกับ {reader}',
    linkInUse: 'ลิงก์นี้ถูกเปิดอยู่บนอุปกรณ์อื่นแล้ว', notFound: 'ลิงก์เซสชันนี้ไม่ถูกต้อง',
    you: 'คุณ', back: 'ย้อนกลับ', backSessions: 'เซสชัน', ofCards: '{a}/{b} ใบ', endSure: 'แตะอีกครั้งเพื่อจบเซสชัน'
  });

  const AVATARS = ['🔮', '🌙', '✨', '🐱', '🐶', '🦉', '🌸', '⭐'];
  const TOPICS = ['love', 'work', 'education', 'general'];
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------- tab bar ----------
  const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONS = {
    sessions: svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 4v-4h0A2 2 0 0 1 4 14z"/>'),
    clients: svg('<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="8" r="2.5"/><path d="M16 13.2a4.5 4.5 0 0 1 4.5 4.3"/>'),
    me: svg('<path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.4 7.5 16.8l.9-5L4.8 8.3l5-.7z"/>'),
    account: svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>')
  };
  // Reader screens use the app's one tab bar (Home, Clients, Journal, Profile). Sessions live under Home, My page under Profile.
  function tabs(active) {
    A.tabs({ sessions: 'home', clients: 'clients', me: 'profile', account: 'profile', profile: 'profile' }[active] || active);
  }

  // ---------- reader page (CMS) ----------
  async function screenMe(isSetup) {
    tabs('me');
    const p = S.profile;
    let avatar = p.avatar_emoji || '🔮';
    const spec = new Set(p.specialties || []); const langs = new Set((p.languages && p.languages.length) ? p.languages : ['en']);
    const { data: reqs } = await sb.from('deck_requests').select('kind,deck').eq('user_id', S.session.user.id);
    const notified = (reqs || []).some(r => r.kind === 'notify' && r.deck === 'night');
    const requested = (reqs || []).some(r => r.kind === 'custom');
    const thumbs = ['major-00-the-fool', 'major-17-the-star', 'major-19-the-sun'].map(id => `<span style="background-image:url('${imgUrl(id)}')"></span>`).join('');
    const deck = p.deck_theme || 'classic';
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><button class="backbtn" id="meBack" type="button">${A.fa('chevron-left', '‹')} ${esc(isSetup ? t('notNow') : t('profile'))}</button><span class="badge">${esc(t('beta'))}</span></div>
      <h1>${esc(isSetup ? t('setupTitle') : t('myPage'))}</h1>
      ${isSetup ? `<p class="muted">${esc(t('setupIntro'))}</p>` : ''}
      <div class="panel stack-sm">
        <span class="lbl">${esc(t('avatar'))}</span>
        <div class="emoji-row" id="avatars">${AVATARS.map(e => `<button type="button" class="emoji ${e === avatar ? 'on' : ''}" data-e="${e}">${e}</button>`).join('')}</div>
        <label class="field"><span>${esc(t('readerName'))}</span><input id="dname" type="text" maxlength="60" placeholder="${esc(t('readerNamePh'))}" value="${esc(p.display_name || '')}"></label>
        <label class="field"><span>${esc(t('bio'))}</span><textarea id="bio" maxlength="400" placeholder="${esc(t('bioPh'))}">${esc(p.bio || '')}</textarea></label>
        <span class="lbl">${esc(t('specialties'))}</span>
        <div class="tags" id="spec">${TOPICS.map(k => `<button type="button" class="tag ${spec.has(k) ? 'on' : ''}" data-k="${k}">${esc(t(k))}</button>`).join('')}</div>
        <span class="lbl">${esc(t('languages'))}</span>
        <div class="tags" id="langs"><button type="button" class="tag ${langs.has('en') ? 'on' : ''}" data-k="en">English</button><button type="button" class="tag ${langs.has('th') ? 'on' : ''}" data-k="th">ไทย</button></div>
      </div>
      <div class="stack-sm">
        <h2>${esc(t('deckTitle'))}</h2>
        <p class="muted small">${esc(t('deckIntro'))}</p>
        <div class="deck ${deck === 'classic' ? 'on' : ''}">
          <div class="deck-art fan3">${thumbs}</div>
          <div class="deck-info"><div class="row between"><h3>${esc(t('deckClassic'))}</h3><span class="chip came_true">${esc(t('free'))}</span></div>
            <p class="muted small">${esc(t('deckClassicSub'))}</p>
            <button type="button" class="btn ${deck === 'classic' ? 'ghost' : ''} sm" id="useClassic" ${deck === 'classic' ? 'disabled' : ''}>${esc(deck === 'classic' ? '✓ ' + t('selected') : t('select'))}</button></div>
        </div>
        <div class="deck locked">
          <div class="deck-art night"><span style="background-image:url('${A.S.backUrl}')"></span><i>🔒</i></div>
          <div class="deck-info"><div class="row between"><h3>${esc(t('deckNight'))}</h3><span class="chip">${esc(t('priceTba'))}</span></div>
            <p class="muted small">${esc(t('deckNightSub'))}</p>
            <button type="button" class="btn ghost sm" id="notify" ${notified ? 'disabled' : ''}>${esc(notified ? t('notified') : t('notifyMe'))}</button></div>
        </div>
        <div class="deck custom">
          <div class="deck-art sparkle" aria-hidden="true">✨</div>
          <div class="deck-info"><div class="row between"><h3>${esc(t('deckCustom'))}</h3><span class="chip">${esc(t('priceTba'))}</span></div>
            <p class="muted small">${esc(t('deckCustomSub'))}</p>
            ${requested ? `<button type="button" class="btn ghost sm" disabled>${esc(t('requested'))}</button>` : `<button type="button" class="btn ghost sm" id="reqBtn">${esc(t('request'))}</button>
            <form id="reqForm" class="stack-sm" hidden><textarea id="reqTxt" maxlength="1000" aria-label="${esc(t('customPh'))}" placeholder="${esc(t('customPh'))}"></textarea><button class="btn sm" type="submit">${esc(t('send'))}</button></form>`}</div>
        </div>
      </div>
      <button class="btn gold" id="save" type="button">${esc(t('saveProfile'))}</button>
    </div>`;
    $app.querySelectorAll('#avatars .emoji').forEach(b => b.addEventListener('click', () => { avatar = b.dataset.e; $app.querySelectorAll('#avatars .emoji').forEach(x => x.classList.toggle('on', x === b)); }));
    const toggle = (sel, set) => $app.querySelectorAll(sel + ' .tag').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (set.has(k)) set.delete(k); else set.add(k); b.classList.toggle('on', set.has(k)); }));
    toggle('#spec', spec); toggle('#langs', langs);
    const notify = document.getElementById('notify');
    if (notify) notify.addEventListener('click', async () => {
      const { error } = await sb.from('deck_requests').insert({ kind: 'notify', deck: 'night' });
      if (error) { toast(t('errorGeneric')); return; }
      notify.textContent = t('notified'); notify.disabled = true;
    });
    const reqBtn = document.getElementById('reqBtn');
    if (reqBtn) {
      reqBtn.addEventListener('click', () => { reqBtn.hidden = true; document.getElementById('reqForm').hidden = false; document.getElementById('reqTxt').focus(); });
      document.getElementById('reqForm').addEventListener('submit', async e => {
        e.preventDefault(); const v = document.getElementById('reqTxt').value.trim();
        const { error } = await sb.from('deck_requests').insert({ kind: 'custom', deck: 'custom', details: v || null });
        if (error) { toast(t('errorGeneric')); return; }
        e.target.outerHTML = `<button type="button" class="btn ghost sm" disabled>${esc(t('requested'))}</button>`;
      });
    }
    const useClassic = document.getElementById('useClassic');
    if (useClassic && !useClassic.disabled) useClassic.addEventListener('click', async () => { await A.saveProfile({ deck_theme: 'classic' }); screenMe(isSetup); });
    document.getElementById('meBack').addEventListener('click', () => go(isSetup ? '#/home' : '#/profile'));
    document.getElementById('save').addEventListener('click', async () => {
      const name = document.getElementById('dname').value.trim();
      if (!name) { document.getElementById('dname').focus(); return; }
      try {
        await A.saveProfile({ display_name: name, bio: document.getElementById('bio').value.trim() || null, avatar_emoji: avatar,
          specialties: [...spec], languages: [...langs].length ? [...langs] : ['en'], deck_theme: 'classic', role: 'reader' });
        toast(t('saved')); if (isSetup) go('#/home'); else screenMe(false);
      } catch (e) { console.error(e); toast(t('errorGeneric')); }
    });
  }

  // ---------- clients ----------
  async function loadClients() {
    const { data, error } = await sb.from('clients').select('*').order('name');
    if (error) throw error; return data;
  }
  async function screenClients() {
    tabs('clients'); loading();
    const clients = await loadClients();
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><span class="logo-sm">Sors</span><a class="textbtn" href="#/pro/client/new">＋ ${esc(t('addClient'))}</a></div>
      <h1>${esc(t('clients'))}</h1>
      ${clients.length ? `<div class="list">${clients.map(c => {
        const sign = A.signFor(c.birth_date);
        return `<a class="litem" href="#/pro/client/${c.id}"><span class="initial" aria-hidden="true">${esc((c.name || '?').trim().charAt(0).toUpperCase())}</span>
          <span class="lmain"><span class="ltitle">${esc(c.name)}</span><span class="lsub">${esc([c.email, c.phone].filter(Boolean).join(' · ') || (sign ? sign[4] + ' ' + (S.lang === 'th' ? sign[3] : sign[2]) : ''))}</span></span><span class="chev" aria-hidden="true">›</span></a>`;
      }).join('')}</div>` : `<div class="panel center stack-sm"><p class="muted">${esc(t('noClients'))}</p><a class="btn" href="#/pro/client/new">${esc(t('addClient'))}</a></div>`}
    </div>`;
  }
  async function screenClient(id) {
    tabs('clients');
    let c = { name: '', email: '', phone: '', birth_date: '', notes: '' };
    if (id !== 'new') { const { data } = await sb.from('clients').select('*').eq('id', id).maybeSingle(); if (!data) { go('#/pro/clients'); return; } c = data; }
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(id === 'new' ? t('clients') : c.name)}</button></div>
      <h1>${esc(id === 'new' ? t('addClient') : t('contactDetails'))}</h1>
      <form id="f" class="panel stack-sm" novalidate>
        <label class="field"><span>${esc(t('clientName'))}</span><input id="n" type="text" maxlength="80" required value="${esc(c.name)}"></label>
        <label class="field"><span>${esc(t('email'))}</span><input id="e" type="email" inputmode="email" autocapitalize="off" value="${esc(c.email || '')}"></label>
        <label class="field"><span>${esc(t('phone'))}</span><input id="p" type="text" inputmode="tel" value="${esc(c.phone || '')}"></label>
        <label class="field"><span>${esc(t('birthday'))}</span><input id="b" type="date" max="${today()}" value="${esc(c.birth_date || '')}"></label>
        <label class="field"><span>${esc(t('notes'))}</span><textarea id="no" maxlength="1000" placeholder="${esc(t('notesPh'))}">${esc(c.notes || '')}</textarea></label>
        <button class="btn" type="submit">${esc(t('saveClient'))}</button>
      </form>
      ${id !== 'new' ? `<button class="btn danger" id="del" type="button">${esc(t('deleteClient'))}</button>` : ''}
    </div>`;
    document.getElementById('back').addEventListener('click', () => go(id === 'new' ? '#/pro/clients' : '#/pro/client/' + id));
    document.getElementById('f').addEventListener('submit', async e => {
      e.preventDefault();
      const row = { name: document.getElementById('n').value.trim(), email: document.getElementById('e').value.trim() || null, phone: document.getElementById('p').value.trim() || null,
        birth_date: document.getElementById('b').value || null, notes: document.getElementById('no').value.trim() || null };
      if (!row.name) { document.getElementById('n').focus(); return; }
      const q = id === 'new' ? sb.from('clients').insert(row).select().single() : sb.from('clients').update(row).eq('id', id).select().single();
      const { data: saved, error } = await q; if (error) { toast(t('errorGeneric')); return; }
      toast(t('saved')); go('#/pro/client/' + saved.id);
    });
    const del = document.getElementById('del');
    if (del) del.addEventListener('click', async () => {
      if (!del.classList.contains('armed')) { del.classList.add('armed'); del.textContent = t('confirmDelete'); return; }
      const { error } = await sb.from('clients').delete().eq('id', id); if (error) { toast(t('errorGeneric')); return; }
      go('#/pro/clients');
    });
  }

  // ---------- sessions ----------
  const linkFor = token => location.origin + location.pathname + '#/s/' + token;
  function shareBlock(s) {
    const name = s.client_name || '';
    const msg = t('shareMsg', { name, reader: S.profile.display_name || 'Sors', link: linkFor(s.token) });
    return `<div class="panel share stack-sm">
      <h3>${esc(t('shareTitle', { name: name || t('forClient') }))}</h3>
      <div class="linkbox">${esc(linkFor(s.token))}</div>
      <div class="share-row">
        ${navigator.share ? `<button type="button" class="btn sm" data-share>${esc(t('share'))}</button>` : ''}
        <button type="button" class="btn ghost sm" data-copy>${esc(t('copy'))}</button>
        <a class="btn ghost sm" href="sms:&body=${encodeURIComponent(msg)}">${esc(t('text'))}</a>
        <a class="btn ghost sm" href="mailto:?subject=${encodeURIComponent('Sors')}&body=${encodeURIComponent(msg)}">${esc(t('emailIt'))}</a>
      </div></div>`;
  }
  function bindShare(root, s) {
    const msg = t('shareMsg', { name: s.client_name || '', reader: S.profile.display_name || 'Sors', link: linkFor(s.token) });
    const sh = root.querySelector('[data-share]');
    if (sh) sh.addEventListener('click', () => navigator.share({ title: 'Sors', text: msg }).catch(() => {}));
    const cp = root.querySelector('[data-copy]');
    if (cp) cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(linkFor(s.token)); toast(t('copied')); } catch (e) { toast(linkFor(s.token)); }
    });
  }
  async function screenSessions() {
    tabs('sessions'); loading();
    const { data: list, error } = await sb.from('sessions').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    const p = S.profile;
    const openOnes = list.filter(s => s.status === 'open'); const ended = list.filter(s => s.status !== 'open');
    const row = s => `<div class="sitem">
      <div class="meta"><span class="date">${esc(A.fmtDate(s.created_at))} · ${esc(t(s.topic))}</span><span class="chip ${s.status === 'open' ? 'came_true' : ''}">${esc(s.status === 'open' ? t('statusOpen') : t('statusEnded'))}</span></div>
      <div class="q">${esc(s.client_name || '—')}</div>
      <div class="share-row">${s.status === 'open' ? `<a class="btn sm" href="#/pro/room/${s.id}">${esc(t('open'))}</a><button type="button" class="btn ghost sm" data-copy-id="${s.id}">${esc(t('copy'))}</button>` : `<a class="btn ghost sm" href="#/pro/room/${s.id}">${esc(t('open'))}</a>`}</div></div>`;
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><span class="row"><span class="avatar-sm" aria-hidden="true">${esc(p.avatar_emoji || '🔮')}</span><span class="logo-sm">${esc(p.display_name || 'Sors')}</span></span><span class="badge">${esc(t('beta'))}</span></div>
      <a class="btn gold" href="#/pro/new">＋ ${esc(t('newSession'))}</a>
      <h1>${esc(t('sessions'))}</h1>
      ${list.length ? openOnes.concat(ended).map(row).join('') : `<div class="panel center"><p class="muted">${esc(t('noSessions'))}</p></div>`}
    </div>`;
    $app.querySelectorAll('[data-copy-id]').forEach(b => b.addEventListener('click', async () => {
      const s = list.find(x => x.id === b.dataset.copyId);
      try { await navigator.clipboard.writeText(linkFor(s.token)); toast(t('copied')); } catch (e) { toast(linkFor(s.token)); }
    }));
  }
  async function screenNewSession(params) {
    tabs('sessions');
    const clients = await loadClients();
    const pre = params.get('client') || '';
    let topic = 'general', spread = 'three-card', picker = 'client';
    $app.innerHTML = `<div class="stack">
      <div class="topbar"><button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(t('backSessions'))}</button></div>
      <h1>${esc(t('newSession'))}</h1>
      <div class="panel stack-sm">
        <label class="field"><span>${esc(t('forClient'))}</span>
          <select id="cl" class="select">${clients.map(c => `<option value="${c.id}" ${c.id === pre ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="" ${!pre && !clients.length ? 'selected' : ''}>${esc(t('someoneNew'))}</option></select></label>
        <label class="field" id="nnWrap"><span>${esc(t('newClientName'))}</span><input id="nn" type="text" maxlength="80"></label>
        <span class="lbl">${esc(t('topic'))}</span>
        <div class="tags" id="tp">${TOPICS.map(k => `<button type="button" class="tag ${k === topic ? 'on' : ''}" data-k="${k}">${esc(t(k))}</button>`).join('')}</div>
        <span class="lbl">${esc(t('spread'))}</span>
        <div class="tags" id="sp">${S.spreads.map(s => `<button type="button" class="tag ${s.id === spread ? 'on' : ''}" data-k="${s.id}">${esc(L(s, 'name'))} · ${s.card_count}</button>`).join('')}</div>
        <span class="lbl">${esc(t('whoPicks'))}</span>
        <div class="seg" id="pk"><button type="button" data-k="client" class="on">${esc(t('clientPicks'))}</button><button type="button" data-k="reader">${esc(t('iPick'))}</button></div>
      </div>
      <button class="btn gold" id="go" type="button">${esc(t('createSession'))}</button></div>`;
    const sel = document.getElementById('cl'); const nnWrap = document.getElementById('nnWrap');
    const syncNew = () => { nnWrap.hidden = !!sel.value; }; sel.addEventListener('change', syncNew); syncNew();
    const single = (id, set) => $app.querySelectorAll(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { set(b.dataset.k); $app.querySelectorAll(id + ' [data-k]').forEach(x => x.classList.toggle(x.closest('.seg') ? 'on' : 'on', x === b)); }));
    single('#tp', v => { topic = v; }); single('#sp', v => { spread = v; }); single('#pk', v => { picker = v; });
    document.getElementById('back').addEventListener('click', () => go('#/pro'));
    document.getElementById('go').addEventListener('click', async () => {
      let clientId = sel.value || null; let clientName = '';
      if (clientId) clientName = clients.find(c => c.id === clientId).name;
      else {
        clientName = document.getElementById('nn').value.trim();
        if (!clientName) { document.getElementById('nn').focus(); return; }
        const { data: nc, error: ce } = await sb.from('clients').insert({ name: clientName }).select().single();
        if (ce) { toast(t('errorGeneric')); return; } clientId = nc.id;
      }
      const { data, error } = await sb.from('sessions').insert({ client_id: clientId, client_name: clientName, topic, spread, picker }).select().single();
      if (error) { console.error(error); toast(t('errorGeneric')); return; }
      sessionStorage.setItem('sors-just-created', data.id);
      go('#/pro/room/' + data.id);
    });
  }

  // ---------- live room (reader and client) ----------
  let room = null; // current room state
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
  function audioEl() {
    let a = document.getElementById('remoteAudio');
    if (!a) { a = document.createElement('audio'); a.id = 'remoteAudio'; a.autoplay = true; a.setAttribute('playsinline', ''); document.body.appendChild(a); }
    return a;
  }
  async function leaveRoom() {
    if (!room) return;
    try { if (room.voice.in) await voiceLeave(true); } catch (e) { /* ignore */ }
    try { await sb.removeChannel(room.ch); } catch (e) { /* ignore */ }
    room = null;
  }
  window.addEventListener('hashchange', () => { if (room && !location.hash.includes(room.id) && !location.hash.includes(room.token || '§')) leaveRoom(); });

  async function openRoom(session, role) {
    await leaveRoom();
    room = { id: session.id, token: session.token, s: session, role, cards: [], msgs: [], online: false,
      voice: { in: false, muted: false, pc: null, stream: null, queue: [], state: 'off' },
      otherName: role === 'reader' ? (session.client_name || t('forClient')) : (session.reader_name || 'Reader'),
      deck: A.shuffledDeck() };
    noTabs(); // a live session is a focused flow: no tab bar to tap out of it by mistake
    const justCreated = role === 'reader' && sessionStorage.getItem('sors-just-created') === session.id;
    if (justCreated) sessionStorage.removeItem('sors-just-created');
    const sp = S.spreads.find(x => x.id === session.spread);
    const avatar = role === 'reader' ? '🙂' : (session.reader_avatar || '🔮');
    $app.innerHTML = `<div class="stack room">
      <div class="topbar">
        ${role === 'reader' ? `<button class="backbtn" id="back" type="button">${A.fa('chevron-left', '‹')} ${esc(t('backSessions'))}</button>` : '<span class="logo-sm">Sors</span>'}
        <span class="presence" id="presence"><i></i><span></span></span></div>
      <div class="room-head"><span class="avatar-lg" aria-hidden="true">${esc(avatar)}</span>
        <div><h2>${esc(role === 'reader' ? room.otherName : t('welcomeClient', { reader: room.otherName }))}</h2>
        <p class="muted small">${esc(t(session.topic))} · ${esc(sp ? L(sp, 'name') : '')}</p></div></div>
      ${justCreated ? shareBlock(session) : ''}
      <div class="panel voice" id="voice"></div>
      <div class="panel stack-sm" id="cardsPanel"></div>
      <div class="panel chat" id="chatPanel">
        <h3>${esc(t('chat'))}</h3>
        <div class="msgs" id="msgs"></div>
        <form class="add-row" id="chatForm"><input id="chatIn" type="text" maxlength="2000" aria-label="${esc(t('chat'))}" placeholder="${esc(t('chatPh'))}" autocomplete="off"><button class="btn" type="submit">${esc(t('sendMsg'))}</button></form>
      </div>
      ${role === 'reader' ? `<a class="btn ghost" href="#/pro/session/${session.id}">${esc(t('writeCard'))}</a>` : ''}
      ${role === 'reader' && session.status === 'open' ? `<button class="btn ghost" id="clear" type="button">${esc(t('clearCards'))}</button><button class="btn danger" id="end" type="button">${esc(t('endSession'))}</button>` : ''}
      <p class="note">${esc(t('noCamera'))}</p>
    </div>`;
    if (justCreated) bindShare($app, session);
    const back = document.getElementById('back');
    if (back) back.addEventListener('click', () => {
      if (session.status === 'open' && !back.classList.contains('armed')) { back.classList.add('armed'); back.textContent = t('leaveSure'); setTimeout(() => { back.classList.remove('armed'); back.innerHTML = A.fa('chevron-left', '‹') + ' ' + A.esc(t('backSessions')); }, 4000); return; }
      go('#/pro');
    });
    // initial data
    const [{ data: cards }, { data: msgs }] = await Promise.all([
      sb.from('session_cards').select('*').eq('session_id', session.id).order('position'),
      sb.from('session_messages').select('*').eq('session_id', session.id).order('created_at')
    ]);
    room.cards = cards || []; room.msgs = msgs || [];
    renderCards(); renderMsgs(); renderVoice(); renderPresence();
    // chat
    document.getElementById('chatForm').addEventListener('submit', async e => {
      e.preventDefault(); const inp = document.getElementById('chatIn'); const body = inp.value.trim(); if (!body || !room) return;
      inp.value = '';
      const { data, error } = await sb.from('session_messages').insert({ session_id: room.id, sender_role: room.role, body }).select().single();
      if (error) { toast(t('errorGeneric')); inp.value = body; return; }
      if (!room.msgs.find(m => m.id === data.id)) { room.msgs.push(data); renderMsgs(); }
    });
    const clear = document.getElementById('clear');
    if (clear) clear.addEventListener('click', async () => {
      const { error } = await sb.from('session_cards').delete().eq('session_id', room.id);
      if (error) { toast(t('errorGeneric')); return; }
      room.cards = []; room.deck = A.shuffledDeck(); renderCards(); room.ch.send({ type: 'broadcast', event: 'cards', payload: { reload: true } });
    });
    const end = document.getElementById('end');
    if (end) end.addEventListener('click', async () => {
      if (!end.classList.contains('armed')) { end.classList.add('armed'); end.textContent = t('endSure'); return; }
      await sb.from('sessions').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', room.id);
      room.ch.send({ type: 'broadcast', event: 'ended', payload: {} });
      const sid = room.id; await leaveRoom(); go('#/pro/session/' + sid);
    });
    // realtime
    const ch = sb.channel('room:' + session.id, { config: { broadcast: { self: false }, presence: { key: room.role } } });
    room.ch = ch;
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'session_messages', filter: `session_id=eq.${session.id}` }, ({ new: m }) => {
      if (!room || room.msgs.find(x => x.id === m.id)) return; room.msgs.push(m); renderMsgs();
    });
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'session_cards', filter: `session_id=eq.${session.id}` }, ({ new: c }) => {
      if (!room || room.cards.find(x => x.id === c.id)) return; room.cards.push(c); room.cards.sort((a, b) => a.position - b.position); renderCards(true);
    });
    ch.on('broadcast', { event: 'cards' }, async () => {
      if (!room) return; const { data } = await sb.from('session_cards').select('*').eq('session_id', room.id).order('position');
      room.cards = data || []; room.deck = A.shuffledDeck(); renderCards();
    });
    ch.on('broadcast', { event: 'ended' }, () => { if (room && room.role === 'client') { room.s.status = 'ended'; leaveRoom(); clientEnded(); } });
    ch.on('broadcast', { event: 'voice' }, ({ payload }) => onVoice(payload));
    ch.on('presence', { event: 'sync' }, () => {
      if (!room) return; const st = ch.presenceState(); room.online = !!st[room.role === 'reader' ? 'client' : 'reader']; renderPresence();
    });
    ch.subscribe(async status => { if (status === 'SUBSCRIBED') await ch.track({ at: Date.now() }); });
  }

  function renderPresence() {
    const el = document.getElementById('presence'); if (!el || !room) return;
    el.classList.toggle('on', room.online);
    el.querySelector('span').textContent = room.online ? t('live') : t('away');
  }
  function renderMsgs() {
    const el = document.getElementById('msgs'); if (!el || !room) return;
    const me = S.session.user.id;
    el.innerHTML = room.msgs.map(m => `<div class="msg ${m.sender_id === me ? 'me' : 'reader'}"><div class="bubble">${esc(m.body)}</div></div>`).join('');
    el.scrollTop = el.scrollHeight;
  }
  function renderCards(animateLast) {
    const el = document.getElementById('cardsPanel'); if (!el || !room) return;
    const sp = S.spreads.find(x => x.id === room.s.spread); const need = sp ? sp.card_count : 3;
    const isPicker = room.s.picker === room.role;
    const ended = room.s.status !== 'open';
    const slots = room.cards.map((c, i) => {
      const card = S.cardById[c.card_id]; if (!card) return '';
      const pos = A.positionLabel(room.s.spread, c.position);
      return `<div class="rcard ${animateLast && i === room.cards.length - 1 ? 'flip-in' : ''}">
        <div class="img ${c.is_reversed ? 'rev' : ''}" style="background-image:url('${imgUrl(card.id)}')" role="img" aria-label="${esc(L(card, 'name'))}"></div>
        <div>${pos ? `<div class="pos">${esc(pos)}</div>` : ''}<div class="name">${esc(L(card, 'name'))}</div>
          <span class="orient ${c.is_reversed ? 'rev' : ''}">${esc(c.is_reversed ? t('reversed') : t('upright'))}</span>
          ${room.role === 'reader' ? `<div class="kw">${esc(L(card, c.is_reversed ? 'keywords_rev' : 'keywords_up'))}</div><div class="meaning"><b>${esc(t('readerNotes'))}:</b> ${esc(L(card, c.is_reversed ? 'meaning_rev' : 'meaning_up'))}</div>` : ''}
        </div></div>`;
    }).join('');
    const remaining = need - room.cards.length;
    let picker = '';
    if (!ended && remaining > 0) {
      if (isPicker) picker = `<p class="fan-status">${esc(t('yourTurn'))} · ${esc(t('ofCards', { a: room.cards.length, b: need }))}</p><div class="fan-wrap" id="fan"></div>`;
      else picker = `<p class="muted center waiting">${esc(t('waitingPick', { name: room.otherName }))}</p>`;
    }
    el.innerHTML = `<div class="row between"><h3>${esc(t('cardsTitle'))}</h3><span class="chip">${esc(t('ofCards', { a: room.cards.length, b: need }))}</span></div>
      ${slots ? `<div>${slots}</div>` : ''}${picker}`;
    if (isPicker && remaining > 0 && !ended) drawFan(document.getElementById('fan'), need);
  }
  function drawFan(fan, need) {
    const used = new Set(room.cards.map(c => c.card_id));
    const deck = room.deck.filter(c => !used.has(c.id));
    const n = deck.length; const span = 110;
    const width = fan.clientWidth || 360;
    const radius = Math.min(230, Math.max(170, (width / 2 - 26) / Math.sin((span / 2) * Math.PI / 180)));
    fan.innerHTML = '';
    deck.forEach((card, i) => {
      const a = -span / 2 + (span * i) / (n - 1);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fan-card';
      b.style.backgroundImage = S.backUrl ? `url('${S.backUrl}')` : '';
      b.style.transformOrigin = `50% ${radius}px`; b.style.transform = `rotate(${a}deg)`; b.style.zIndex = i;
      b.setAttribute('aria-label', 'Card'); b.dataset.i = i;
      fan.appendChild(b);
    });
    fan.style.height = (radius * (1 - Math.cos((span / 2) * Math.PI / 180)) + 82 + 28) + 'px';
    let busy = false;
    fan.onclick = async e => {
      const b = e.target.closest('.fan-card'); if (!b || busy || !room) return;
      busy = true; b.classList.add('picked'); b.style.transform += ' translateY(-22px)';
      const pickd = deck[+b.dataset.i];
      const position = (room.cards.reduce((m, c) => Math.max(m, c.position), 0)) + 1;
      if (navigator.vibrate) navigator.vibrate(8);
      const { data, error } = await sb.from('session_cards').insert({ session_id: room.id, position, card_id: pickd.id, is_reversed: pickd.rev }).select().single();
      busy = false;
      if (error) { console.error(error); toast(t('errorGeneric')); renderCards(); return; }
      if (!room.cards.find(x => x.id === data.id)) { room.cards.push(data); room.cards.sort((x, y) => x.position - y.position); }
      renderCards(true);
    };
  }

  // ----- voice (WebRTC audio only, signalling over the realtime channel) -----
  function renderVoice() {
    const el = document.getElementById('voice'); if (!el || !room) return;
    const v = room.voice;
    const status = { off: t('voiceOff'), waiting: t('voiceWaiting'), connecting: t('voiceConnecting'), on: t('voiceOn'), failed: t('voiceFailed'), denied: t('micDenied') }[v.state] || '';
    el.innerHTML = `<div class="row between"><h3>🎙 ${esc(t('voice'))}</h3><span class="vdot ${v.state}"></span></div>
      <p class="muted small">${esc(status)}</p>
      <div class="share-row">${v.in
        ? `<button type="button" class="btn ghost sm" id="vmute">${esc(v.muted ? t('unmute') : t('mute'))}</button><button type="button" class="btn danger sm" id="vleave">${esc(t('leaveVoice'))}</button>`
        : `<button type="button" class="btn sm" id="vjoin" ${room.s.status !== 'open' ? 'disabled' : ''}>${esc(t('joinVoice'))}</button>`}</div>`;
    const j = document.getElementById('vjoin'); if (j) j.addEventListener('click', voiceJoin);
    const l = document.getElementById('vleave'); if (l) l.addEventListener('click', () => voiceLeave(false));
    const m = document.getElementById('vmute'); if (m) m.addEventListener('click', () => {
      v.muted = !v.muted; if (v.stream) v.stream.getAudioTracks().forEach(tr => { tr.enabled = !v.muted; }); renderVoice();
    });
  }
  const sendVoice = payload => room && room.ch.send({ type: 'broadcast', event: 'voice', payload: { ...payload, from: room.role } });
  async function voiceJoin() {
    const v = room.voice;
    try {
      v.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    } catch (e) { console.error(e); v.state = 'denied'; renderVoice(); return; }
    const a = audioEl(); a.muted = false; a.play().catch(() => {}); // unlock audio playback on iOS within the tap
    v.in = true; v.state = 'waiting'; renderVoice();
    sendVoice({ type: 'ready' });
  }
  function newPC() {
    const v = room.voice;
    if (v.pc) { try { v.pc.close(); } catch (e) { /* ignore */ } }
    const pc = new RTCPeerConnection(ICE); v.pc = pc; v.queue = [];
    v.stream.getTracks().forEach(tr => pc.addTrack(tr, v.stream));
    pc.onicecandidate = e => { if (e.candidate) sendVoice({ type: 'ice', candidate: e.candidate.toJSON() }); };
    pc.ontrack = e => { const a = audioEl(); a.srcObject = e.streams[0]; a.play().catch(() => {}); };
    pc.onconnectionstatechange = () => {
      if (!room) return;
      const s = pc.connectionState;
      if (s === 'connected') v.state = 'on'; else if (s === 'failed') v.state = 'failed'; else if (s === 'connecting' || s === 'new') v.state = 'connecting'; else if (s === 'disconnected' || s === 'closed') v.state = v.in ? 'waiting' : 'off';
      renderVoice();
    };
    return pc;
  }
  async function makeOffer() {
    const pc = newPC(); room.voice.state = 'connecting'; renderVoice();
    const offer = await pc.createOffer({ offerToReceiveAudio: true }); await pc.setLocalDescription(offer);
    sendVoice({ type: 'offer', sdp: pc.localDescription.toJSON ? pc.localDescription.toJSON() : { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
  }
  async function flushIce() { const v = room.voice; while (v.queue.length) { try { await v.pc.addIceCandidate(v.queue.shift()); } catch (e) { /* ignore */ } } }
  async function onVoice(p) {
    if (!room || !p || p.from === room.role) return;
    const v = room.voice;
    try {
      if (p.type === 'ready') {
        if (!v.in) return;
        if (room.role === 'reader') await makeOffer(); else if (!v.pc) sendVoice({ type: 'ready' });
      } else if (p.type === 'offer' && v.in) {
        const pc = newPC(); v.state = 'connecting'; renderVoice();
        await pc.setRemoteDescription(p.sdp); await flushIce();
        const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
        sendVoice({ type: 'answer', sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
      } else if (p.type === 'answer' && v.pc) {
        await v.pc.setRemoteDescription(p.sdp); await flushIce();
      } else if (p.type === 'ice' && v.pc) {
        if (v.pc.remoteDescription) { try { await v.pc.addIceCandidate(p.candidate); } catch (e) { /* ignore */ } } else v.queue.push(p.candidate);
      } else if (p.type === 'bye') {
        if (v.pc) { try { v.pc.close(); } catch (e) { /* ignore */ } v.pc = null; }
        v.state = v.in ? 'waiting' : 'off'; renderVoice();
      }
    } catch (e) { console.error('voice', e); v.state = 'failed'; renderVoice(); }
  }
  async function voiceLeave(silent) {
    const v = room.voice;
    sendVoice({ type: 'bye' });
    if (v.pc) { try { v.pc.close(); } catch (e) { /* ignore */ } v.pc = null; }
    if (v.stream) v.stream.getTracks().forEach(tr => tr.stop());
    v.stream = null; v.in = false; v.muted = false; v.state = 'off';
    const a = document.getElementById('remoteAudio'); if (a) a.srcObject = null;
    if (!silent) renderVoice();
  }

  // ---------- client entry via link ----------
  function clientMessage(text) {
    noTabs();
    $app.innerHTML = `<div class="hero stack"><div class="moon" aria-hidden="true"></div><div class="logo">Sors</div><p class="muted">${esc(text)}</p></div>`;
  }
  function clientEnded() { clientMessage(t('sessionEnded')); }
  async function clientEntry(token) {
    token = (token || '').split(/[?&]/)[0];
    noTabs(); clientMessage(t('joining'));
    if (room && room.token === token) return; // already inside
    let { data: { session } } = await sb.auth.getSession();
    if (!session) {
      const { data, error } = await sb.auth.signInAnonymously();
      if (error) { console.error(error); clientMessage(t('errorGeneric')); return; }
      session = data.session;
    }
    S.session = session;
    try { await A.loadStatic(); } catch (e) { console.error(e); clientMessage(t('errorGeneric')); return; }
    const { data, error } = await sb.rpc('join_session', { p_token: token });
    if (error || !data || !data.length) {
      const msg = error && /already in use/.test(error.message) ? t('linkInUse') : t('notFound');
      clientMessage(msg); return;
    }
    const j = data[0];
    const { data: full } = await sb.from('sessions').select('*').eq('id', j.id).single();
    const role = full && full.reader_id === session.user.id ? 'reader' : 'client';
    if (role === 'reader') { go('#/pro/room/' + j.id); return; }
    if (j.status !== 'open') { clientEnded(); return; }
    await openRoom({ ...full, reader_name: j.reader_name }, 'client');
  }

  // ---------- router ----------
  async function route(h) {
    if (!S.profile.display_name && !h.startsWith('#/pro/setup')) { go('#/pro/setup'); return; }
    const [path, query] = h.split('?'); const params = new URLSearchParams(query || '');
    if (!path.startsWith('#/pro/room/')) await leaveRoom();
    if (path === '#/pro/setup') return screenMe(true);
    if (path === '#/pro/me') return screenMe(false);
    if (path === '#/pro/clients') return screenClients();
    if (path.startsWith('#/pro/client/')) return screenClient(path.split('/')[3]);
    if (path === '#/pro/new') return screenNewSession(params);
    if (path.startsWith('#/pro/room/')) {
      const id = path.split('/')[3];
      if (room && room.id === id) return;
      loading();
      const { data } = await sb.from('sessions').select('*').eq('id', id).maybeSingle();
      if (!data) { go('#/pro'); return; }
      return openRoom(data, 'reader');
    }
    return screenSessions();
  }

  window.SORS_PRO = { route, tabs, clientEntry, leaveRoom, screenClientForm: screenClient };
})();
