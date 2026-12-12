/* Sors AI reflection chat on a saved reading: Tom or Jasper, powered by the ai-chat edge function.
   The model key stays on the server. Free limit per month, shown up front. */
(() => {
  'use strict';
  const A = window.SORS;
  const { S, sb, t, esc, toast } = A;

  Object.assign(window.SORS_I18N.en, {
    aiTitle: 'Talk it through with {name}', aiPh: 'Ask {name} about your cards…', aiSend: 'Send',
    aiStart_tom: '*paws at the spread* Mm, these cards still have more to say. What caught your eye? Ask me anything. Meow.',
    aiStart_jasper: 'Ooh ooh, you’re back! I’ve been sniffing around your cards! What do you want to know? Woof!',
    aiUsage: '{a} of {b} free this month', aiLimit: 'You’ve used your {b} free messages this month. More are coming after the beta.',
    aiOff: 'AI chat isn’t switched on yet in this beta.', aiError: 'Couldn’t reach {name}. Try again in a moment.',
    aiNote: '{name} is an AI reader, not a psychic or a professional. Don’t share anything you wouldn’t want stored.',
    aiThinking: '{name} is thinking…'
  });
  Object.assign(window.SORS_I18N.th, {
    aiTitle: 'คุยต่อกับ {name}', aiPh: 'ถาม {name} เรื่องไพ่ของคุณ…', aiSend: 'ส่ง',
    aiStart_tom: '*เขี่ยไพ่เบา ๆ* อืมม ไพ่ชุดนี้ยังมีเรื่องอยากเล่าอีกนะคะ ตรงไหนสะดุดใจบ้างคะ ถามได้ทุกอย่างเลย เมี้ยว~',
    aiStart_jasper: 'โอ้ โอ้ กลับมาแล้ว! ดมไพ่ของคุณรออยู่เลยค่ะ! อยากรู้อะไรถามมาได้เลย! โฮ่ง!',
    aiUsage: 'ฟรี {a}/{b} เดือนนี้', aiLimit: 'คุณใช้ข้อความฟรี {b} ข้อความของเดือนนี้ครบแล้วค่ะ หลังช่วงทดลองจะมีเพิ่มนะคะ',
    aiOff: 'แชท AI ยังไม่เปิดใช้ในช่วงทดลองนี้ค่ะ', aiError: 'ติดต่อ {name} ไม่ได้ ลองใหม่อีกครั้งนะคะ',
    aiNote: '{name} เป็นหมอดู AI ไม่ใช่หมอดูจริงหรือผู้เชี่ยวชาญ อย่าแชร์ข้อมูลที่ไม่อยากให้ถูกเก็บไว้นะคะ',
    aiThinking: '{name} กำลังคิด…'
  });

  async function readError(error) {
    try { if (error && error.context && error.context.json) return await error.context.json(); } catch (e) { /* ignore */ }
    return { error: 'server' };
  }

  async function mount(slot, reading) {
    if (!slot) return;
    const p = A.persona(); const name = A.personaName(p); const emoji = A.personaAvatar(p);
    const st = { msgs: [], used: 0, limit: 10, configured: true, busy: false, blocked: '' };
    const [{ data: hist }, status] = await Promise.all([
      sb.from('ai_messages').select('id,role,content,created_at').eq('reading_id', reading.id).order('created_at'),
      sb.functions.invoke('ai-chat', { body: { status_only: true } })
    ]);
    st.msgs = hist || [];
    if (status && status.data) { st.used = status.data.used; st.limit = status.data.limit; st.configured = status.data.configured; }
    if (!st.configured) st.blocked = 'off'; else if (st.used >= st.limit) st.blocked = 'limit';
    const draw = () => {
      if (!document.body.contains(slot)) return;
      const all = [{ role: 'assistant', content: t('aiStart_' + p) }].concat(st.msgs);
      const lastA = st.busy ? -1 : all.map(m => m.role).lastIndexOf('assistant');
      const fresh = lastA === all.length - 1 && lastA !== st._animated;
      if (fresh) st._animated = lastA;
      const bubbles = all.map((m, i) => m.role === 'assistant'
        ? window.SORS.readerMsg(m.content, emoji, { fresh: fresh && i === lastA, speaking: i === lastA })
        : `<div class="msg me"><div class="bubble">${esc(m.content)}</div></div>`).join('');
      const blockedMsg = st.blocked === 'off' ? t('aiOff') : st.blocked === 'limit' ? t('aiLimit', { b: st.limit }) : '';
      slot.innerHTML = `<div class="panel stack-sm aichat">
        <div class="row between"><h3>${esc(t('aiTitle', { name }))}</h3>${st.configured ? `<span class="chip">${esc(t('aiUsage', { a: Math.min(st.used, st.limit), b: st.limit }))}</span>` : ''}</div>
        ${st.crisis ? A.crisisPanel() : ''}
        <div class="thread">${bubbles}${st.busy ? `<div class="msg reader"><div class="avatar" aria-hidden="true">${emoji}</div><div class="bubble typing" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">${esc(t('aiThinking', { name }))}</span></div></div>` : ''}</div>
        ${blockedMsg ? `<p class="muted small">${esc(blockedMsg)}</p>` : `<form class="add-row" id="aiForm"><input id="aiIn" type="text" maxlength="1000" autocomplete="off" aria-label="${esc(t('aiPh', { name }))}" placeholder="${esc(t('aiPh', { name }))}" ${st.busy ? 'disabled' : ''}><button class="btn" type="submit" ${st.busy ? 'disabled' : ''}>${esc(t('aiSend'))}</button></form>`}
        <p class="note">${esc(t('aiNote', { name }))}</p></div>`;
      const f = slot.querySelector('#aiForm');
      if (f) f.addEventListener('submit', send);
    };
    async function send(e) {
      e.preventDefault();
      const inp = slot.querySelector('#aiIn'); const text = inp.value.trim(); if (!text || st.busy) return;
      if (A.isCrisis(text)) st.crisis = true;
      st.msgs.push({ role: 'user', content: text }); st.busy = true; draw();
      const { data, error } = await sb.functions.invoke('ai-chat', { body: { reading_id: reading.id, message: text, lang: S.lang } });
      st.busy = false;
      if (error || !data || !data.reply) {
        const d = error ? await readError(error) : (data || {});
        st.msgs.pop();
        if (d.error === 'limit') { st.used = d.used; st.blocked = 'limit'; }
        else if (d.error === 'not_configured') { st.configured = false; st.blocked = 'off'; }
        else toast(t('aiError', { name }));
        draw(); const i2 = slot.querySelector('#aiIn'); if (i2) i2.value = text; return;
      }
      st.msgs.push({ role: 'assistant', content: data.reply });
      st.used = data.used; st.limit = data.limit; if (st.used >= st.limit) st.blocked = 'limit';
      draw(); const i3 = slot.querySelector('#aiIn'); if (i3) i3.focus();
    }
    draw();
  }

  window.SORS_AI = { mount };
})();
