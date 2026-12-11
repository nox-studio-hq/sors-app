/* Reader dialogue for the guided reading. {q} question, {topic}, {pos}, {name}, {kw}, {n}, {card} are filled in by app.js. */
window.SORS_CHAT = {
  en: {
    tom: {
      introQ: 'Welcome. Let’s sit with your question for a moment: “{q}”. We’ll turn your cards one at a time.',
      intro: 'Welcome. Let’s look at what surrounds your {topic} right now, one card at a time.',
      fits: ['Mm, I sensed that too.', 'Trust that feeling.', 'Yes. Let that settle.'],
      notSure: 'That’s okay. Another way to see it: {kw}. Notice which part feels true, even a little.',
      sumIntro: 'Let me put it all together for you.',
      moodAsk: 'How does this sit with you?',
      mood: {
        hopeful: 'That hope is worth holding on to. Let’s turn it into something you can do.',
        unsure: 'Uncertainty is okay. Small steps usually make things clearer.',
        worried: 'I hear you. The cards show possibilities, not a fixed fate. You still choose your path. If this is weighing on you, talking with someone you trust can help too.'
      },
      stepsAsk: 'What’s one small step you’d like to try? Here are a few ideas from your cards.',
      done: 'Saved. Come back and tell me how it went.'
    },
    jasper: {
      introQ: 'Hi! You asked: “{q}”. Let’s flip these one by one. I’m excited!',
      intro: 'Hi! Let’s see what’s going on with your {topic}. One card at a time!',
      fits: ['Yes! I knew it!', 'Ooh, that clicks!', 'Love when that happens!'],
      notSure: 'No worries! In short: {kw}. Does any one of those ring a bell?',
      sumIntro: 'Okay, here’s the big picture!',
      moodAsk: 'So… how are you feeling about all this?',
      mood: {
        hopeful: 'Love that! Let’s turn that energy into a plan.',
        unsure: 'Totally fair! One small step usually clears things up.',
        worried: 'I’ve got you. Cards show possibilities, not a fixed future, and you’re still in charge. If it feels heavy, talking to someone you trust really helps.'
      },
      stepsAsk: 'Pick a step, or write your own! Here are ideas from your cards:',
      done: 'Saved! Can’t wait to hear how it goes!'
    },
    turnFirst: 'Turn the first card',
    nextCard: 'Next card',
    together: 'What does it all mean?',
    replyFits: 'That fits',
    replyNotSure: 'Not sure',
    cardLine: '{pos}: {card}. {meaning}',
    revSuffix: ' (reversed)',
    majorsMany: '{n} of your cards are Major Arcana, so this is about a bigger life lesson, not just a passing moment.',
    majorOne: '{name} is your strongest card here. It sets the tone for everything else.',
    suit: {
      wands: 'Wands lead here: this is about energy, drive and taking action.',
      cups: 'Cups lead here: feelings and relationships are at the heart of it.',
      swords: 'Swords lead here: your thoughts, choices and honest conversations matter most.',
      pentacles: 'Pentacles lead here: money, work, health or practical steps are the key.'
    },
    revNone: 'Every card is upright, so the energy is flowing your way.',
    revMany: 'Several cards are reversed, so something may be blocked inside you first. Be gentle with yourself.',
    revSome: 'A reversed card points to something small to work through.',
    tie: 'For your {topic} question, your last card, {name}, points toward {kw}.',
    tieOne: 'For your {topic} question, {name} points toward {kw}.',
    moods: { hopeful: '😊 Hopeful', unsure: '😐 Unsure', worried: '😟 Worried' },
    stepsDone: 'Save to my journal',
    sugg: {
      wands: 'Take one bold step on this before the weekend',
      cups: 'Tell someone how you really feel about this',
      swords: 'Write down the facts vs. my fears',
      pentacles: 'Make a simple plan with one practical next step',
      major: 'Spend 10 minutes journaling about what this means for me',
      reversed: 'Rest and slow down before deciding',
      love: 'Do one kind thing for someone I care about',
      work: 'Block 30 minutes this week to work on this',
      education: 'Study for 25 minutes a day this week',
      general: 'Check in with myself on Sunday about this'
    }
  },
  th: {
    tom: {
      introQ: 'ยินดีต้อนรับค่ะ ลองอยู่กับคำถามของคุณสักครู่นะคะ “{q}” เราจะเปิดไพ่ทีละใบไปด้วยกัน',
      intro: 'ยินดีต้อนรับค่ะ มาดูกันว่าเรื่อง{topic}ของคุณตอนนี้เป็นอย่างไร เปิดไพ่ทีละใบนะคะ',
      fits: ['ค่ะ รู้สึกได้เหมือนกัน', 'เชื่อความรู้สึกนั้นนะคะ', 'ใช่ค่ะ ปล่อยให้มันค่อย ๆ ซึมเข้าไป'],
      notSure: 'ไม่เป็นไรค่ะ ลองมองอีกแบบ: {kw} ลองสังเกตว่าส่วนไหนที่รู้สึกว่าจริง แม้เพียงนิดเดียวก็ได้',
      sumIntro: 'ขอสรุปภาพรวมให้นะคะ',
      moodAsk: 'ตอนนี้รู้สึกอย่างไรกับคำทำนายนี้คะ?',
      mood: {
        hopeful: 'ความหวังนั้นมีค่ามากค่ะ มาเปลี่ยนมันเป็นสิ่งที่ลงมือทำได้กัน',
        unsure: 'ไม่แน่ใจก็ไม่เป็นไรค่ะ ก้าวเล็ก ๆ มักทำให้อะไร ๆ ชัดขึ้น',
        worried: 'เข้าใจค่ะ ไพ่บอกความเป็นไปได้ ไม่ใช่โชคชะตาที่ตายตัว คุณยังเลือกทางเดินของตัวเองได้เสมอ ถ้าเรื่องนี้หนักใจ ลองคุยกับคนที่ไว้ใจดูนะคะ'
      },
      stepsAsk: 'อยากลองทำก้าวเล็ก ๆ อะไรดีคะ? นี่คือไอเดียจากไพ่ของคุณ',
      done: 'บันทึกแล้วค่ะ แล้วกลับมาเล่าให้ฟังนะคะว่าเป็นอย่างไร'
    },
    jasper: {
      introQ: 'สวัสดีค่ะ! คุณถามว่า “{q}” มาเปิดไพ่ทีละใบกันเลย ตื่นเต้นจัง!',
      intro: 'สวัสดีค่ะ! มาดูกันว่าเรื่อง{topic}ของคุณเป็นยังไงบ้าง เปิดทีละใบเลย!',
      fits: ['ใช่เลย! ว่าแล้วเชียว!', 'โอ้ ตรงเป๊ะ!', 'ชอบจังเวลาที่มันตรงแบบนี้!'],
      notSure: 'ไม่เป็นไรเลยค่ะ! สรุปสั้น ๆ คือ {kw} มีคำไหนที่สะกิดใจไหมคะ?',
      sumIntro: 'โอเค! มาดูภาพรวมกันเลย!',
      moodAsk: 'แล้ว… ตอนนี้รู้สึกยังไงบ้างคะ?',
      mood: {
        hopeful: 'ชอบมาก! มาเปลี่ยนพลังนี้เป็นแผนกันเลย',
        unsure: 'เข้าใจเลยค่ะ! ก้าวเล็ก ๆ หนึ่งก้าวมักช่วยให้เห็นทางชัดขึ้น',
        worried: 'อยู่ข้างคุณนะคะ ไพ่บอกความเป็นไปได้ ไม่ใช่อนาคตที่ตายตัว คุณยังเป็นคนกำหนดเอง ถ้ารู้สึกหนักใจ ลองคุยกับคนที่ไว้ใจดูนะคะ ช่วยได้จริง ๆ'
      },
      stepsAsk: 'เลือกสิ่งที่จะลองทำ หรือเขียนเองก็ได้! นี่คือไอเดียจากไพ่ของคุณ',
      done: 'บันทึกแล้ว! อยากรู้จังว่าจะเป็นยังไง!'
    },
    turnFirst: 'เปิดไพ่ใบแรก',
    nextCard: 'ใบถัดไป',
    together: 'สรุปแล้วหมายถึงอะไร?',
    replyFits: 'ตรงเลย',
    replyNotSure: 'ไม่แน่ใจ',
    cardLine: '{pos}: {card} {meaning}',
    revSuffix: ' (กลับหัว)',
    majorsMany: 'ไพ่ของคุณ {n} ใบเป็นไพ่ชุดใหญ่ (Major Arcana) เรื่องนี้จึงเป็นบทเรียนสำคัญของชีวิต ไม่ใช่แค่เรื่องชั่วคราว',
    majorOne: '{name} คือไพ่ที่มีพลังมากที่สุดในครั้งนี้ และเป็นตัวกำหนดภาพรวมทั้งหมด',
    suit: {
      wands: 'ไพ่ไม้เท้าเด่น: เรื่องนี้เกี่ยวกับพลัง แรงขับ และการลงมือทำ',
      cups: 'ไพ่ถ้วยเด่น: ความรู้สึกและความสัมพันธ์คือหัวใจของเรื่องนี้',
      swords: 'ไพ่ดาบเด่น: ความคิด การตัดสินใจ และการพูดคุยอย่างตรงไปตรงมาสำคัญที่สุด',
      pentacles: 'ไพ่เหรียญเด่น: เงิน งาน สุขภาพ หรือการลงมือทำจริงคือกุญแจสำคัญ'
    },
    revNone: 'ไพ่ทุกใบตั้งตรง พลังกำลังไหลไปในทางที่ดีสำหรับคุณ',
    revMany: 'มีไพ่กลับหัวหลายใบ อาจมีบางอย่างติดขัดอยู่ในใจก่อน ใจดีกับตัวเองนะคะ',
    revSome: 'ไพ่กลับหัวบอกถึงเรื่องเล็ก ๆ ที่ต้องค่อย ๆ จัดการ',
    tie: 'สำหรับคำถามเรื่อง{topic} ไพ่ใบสุดท้ายคือ {name} ชี้ไปที่ {kw}',
    tieOne: 'สำหรับคำถามเรื่อง{topic} ไพ่ {name} ชี้ไปที่ {kw}',
    moods: { hopeful: '😊 มีความหวัง', unsure: '😐 ไม่แน่ใจ', worried: '😟 กังวล' },
    stepsDone: 'บันทึกลงสมุด',
    sugg: {
      wands: 'ลงมือทำเรื่องนี้อย่างกล้าหาญหนึ่งอย่างก่อนสุดสัปดาห์',
      cups: 'บอกความรู้สึกจริง ๆ เรื่องนี้กับใครสักคน',
      swords: 'เขียนแยกข้อเท็จจริงกับความกลัวของตัวเอง',
      pentacles: 'วางแผนง่าย ๆ พร้อมก้าวต่อไปที่ทำได้จริงหนึ่งข้อ',
      major: 'ใช้เวลา 10 นาทีเขียนบันทึกว่าเรื่องนี้มีความหมายกับฉันอย่างไร',
      reversed: 'พักและช้าลงก่อนตัดสินใจ',
      love: 'ทำสิ่งดี ๆ หนึ่งอย่างให้คนที่ฉันแคร์',
      work: 'กันเวลา 30 นาทีในสัปดาห์นี้เพื่อทำเรื่องนี้',
      education: 'อ่านหนังสือวันละ 25 นาทีในสัปดาห์นี้',
      general: 'ทบทวนใจตัวเองเรื่องนี้ในวันอาทิตย์'
    }
  }
};
