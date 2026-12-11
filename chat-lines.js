/* Reader dialogue for the guided reading. {q} question, {topic}, {pos}, {name}, {kw}, {n}, {card} are filled in by app.js. */
window.SORS_CHAT = {
  en: {
    tom: {
      moodFirst: 'Before we turn anything, how are you feeling right now?',
      moodStart: {
        hopeful: 'Lovely. Let’s see what the cards add to that hope. Meow.',
        unsure: 'That’s alright. The cards are good company when things feel unclear.',
        worried: 'Thank you for telling me. We’ll go gently, one card at a time. The cards show possibilities, not a fixed fate.'
      },
      askNotice: '*leans in* Look closely first. What do you notice in this card?',
      noticeAck: { picture: 'Good eye. The little details often carry the message.', colours: 'Mm, the colours. They set a card’s mood before any words do.', feeling: '*tail swish* Feelings first. That’s how the best readers start.' },
      introQ: 'Ah, there you are. Sit, sit. The candle’s lit and the cards are warm. You asked: “{q}”. Let’s see what they whisper, one card at a time. Meow.',
      intro: 'Ah, there you are. Sit, sit. The cards have been waiting to talk about your {topic}. Paws on the deck… let’s turn them one by one. Meow.',
      fits: ['Mm-hm. My whiskers felt that too.', 'Purr… yes. Let that settle in.', 'Good. Hold onto that thought.'],
      neither: 'That’s alright. Some cards make more sense later, once life catches up with them.',
      notSure: 'That’s alright, the cards can be shy. Another way to see it: {kw}. Which part tugs at you, even a little?',
      sumIntro: 'Now, let me gaze at the whole spread… *tail swish* Here’s what I see.',
      moodAsk: 'So tell me, how does this sit with you?',
      mood: {
        hopeful: 'Good. Hold that hope gently, like a warm sunbeam. Let’s turn it into something you can do.',
        unsure: 'Uncertainty is okay. Even cats test the floor before they jump. Small steps make things clearer.',
        worried: 'I hear you. The cards show possibilities, not a fixed fate. You still choose your path. If this is weighing on you, talking with someone you trust can help too.'
      },
      stepsAsk: 'Before you go, pick one small step to try. Here are a few the cards suggested.',
      done: 'Saved. Come back and tell me how it went. Meow.'
    },
    jasper: {
      moodFirst: 'Wait wait! First, how are you feeling right now?',
      moodStart: {
        hopeful: 'Yay! Let’s sniff out what’s helping you! Woof!',
        unsure: 'Totally okay! Let’s look together, one card at a time.',
        worried: 'I’m right here with you. We’ll go slowly, one card at a time. The cards show possibilities, not a fixed future.'
      },
      askNotice: 'Ooh, look look! What jumps out at you first?',
      noticeAck: { picture: 'Ooh, you spotted the picture! The details are my favourite part!', colours: 'Yes! The colours say so much about a card!', feeling: 'Ooh, going by feel! I love that!' },
      introQ: 'Hi hi HI! You came! You asked: “{q}”. I shuffled SO fast. Let’s flip them one by one! Woof!',
      intro: 'Hi hi HI! Let’s sniff out what’s going on with your {topic}! I already shuffled. Ready? Woof!',
      fits: ['Ooh ooh, that clicks!', 'Tail’s wagging! Good pick!', 'Yes! Hold onto that!'],
      neither: 'No worries! Some cards click later, when you’re not looking!',
      notSure: 'No worries! Quick version: {kw}. Does any of that ring a bell?',
      sumIntro: 'Okay okay okay, here’s the big picture! Woof!',
      moodAsk: 'So… how are you feeling about all this?',
      mood: {
        hopeful: 'Love that! Let’s turn that energy into a plan!',
        unsure: 'Totally fair! One small step usually clears things up.',
        worried: 'I’m right here with you. Cards show possibilities, not a fixed future, and you’re still in charge. If it feels heavy, talking to someone you trust really helps.'
      },
      stepsAsk: 'Pick a step, or write your own! Here are ideas from your cards:',
      done: 'Saved! I can’t wait to hear how it goes! Woof!'
    },
    notice: { picture: 'The picture', colours: 'The colours', feeling: 'A feeling', tell: 'Just tell me' },
    calmAsk: 'Take a look. What do you notice in this card?',
    calmAck: 'Thank you for sharing that.',
    calmNotice: { picture: 'Thank you. The picture is a good place to start.', colours: 'Thank you. The colours are a good place to start.', feeling: 'Thank you for sharing that feeling.' },
    calmNeither: 'That’s okay. Some cards make more sense later.',
    turnFirst: 'Turn the first card',
    nextCard: 'Next card',
    together: 'What does it all mean?',
    replyFits: 'That fits',
    replyNotSure: 'Not sure',
    replyFirst: 'The first', replySecond: 'The second', replyNeither: 'Neither',
    cardLine: '{pos}: {card}. One way to read it: {meaning} Another way: turned inward, it may be about {kw} in how you feel right now. Which feels closer?',
    revSuffix: ' (reversed)',
    majorsMany: '{n} of your cards are Major Arcana, which often points to a bigger life lesson, not just a passing moment.',
    majorOne: '{name} may be the strongest card here. It can set the tone for the rest.',
    suit: {
      wands: 'Wands lead here: this is about energy, drive and taking action.',
      cups: 'Cups lead here: feelings and relationships are at the heart of it.',
      swords: 'Swords lead here: your thoughts, choices and honest conversations matter most.',
      pentacles: 'Pentacles lead here: money, work, health or practical steps may be the key.'
    },
    revNone: 'Every card is upright, which often points to things moving more easily.',
    revMany: 'Several cards are reversed, which can point to something to work through first. Go gently with yourself.',
    revSome: 'A reversed card may point to something small to work through.',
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
      moodFirst: 'ก่อนเปิดไพ่ ตอนนี้รู้สึกอย่างไรบ้างคะ?',
      moodStart: {
        hopeful: 'ดีจังค่ะ มาดูกันว่าไพ่จะเติมความหวังนี้อย่างไร เมี้ยว~',
        unsure: 'ไม่เป็นไรเลยค่ะ เวลาที่อะไร ๆ ยังไม่ชัด ไพ่เป็นเพื่อนที่ดีนะคะ',
        worried: 'ขอบคุณที่บอกนะคะ เราจะค่อย ๆ ดูไปทีละใบ ไพ่บอกความเป็นไปได้ ไม่ใช่โชคชะตาที่ตายตัวค่ะ'
      },
      askNotice: '*เอนตัวเข้าไปใกล้* ลองมองดูก่อนนะคะ เห็นอะไรในไพ่ใบนี้บ้างคะ?',
      noticeAck: { picture: 'ตาไวมากค่ะ รายละเอียดเล็ก ๆ มักซ่อนข้อความไว้', colours: 'อืม สีของไพ่นะคะ สีบอกอารมณ์ของไพ่ก่อนคำพูดใด ๆ เลยค่ะ', feeling: '*สะบัดหาง* เริ่มจากความรู้สึก หมอดูเก่ง ๆ ก็เริ่มแบบนี้ค่ะ' },
      introQ: 'อ้าว มาแล้วเหรอคะ นั่งก่อนสิคะ จุดเทียนไว้แล้ว ไพ่ก็อุ่นพอดี คุณถามว่า “{q}” มาฟังกันว่าไพ่จะกระซิบอะไร ทีละใบนะคะ เมี้ยว~',
      intro: 'อ้าว มาแล้วเหรอคะ นั่งก่อนสิคะ ไพ่รออยากเล่าเรื่อง{topic}ของคุณอยู่เลย วางอุ้งเท้าบนสำรับแล้ว… เปิดทีละใบกันนะคะ เมี้ยว~',
      fits: ['อืมม หนวดของเรารู้สึกได้เหมือนกันค่ะ', 'ครืดดด… ใช่ค่ะ ปล่อยให้มันค่อย ๆ ซึมเข้าไปนะคะ', 'ดีค่ะ เก็บความคิดนี้ไว้นะคะ'],
      neither: 'ไม่เป็นไรค่ะ บางใบจะเข้าใจได้ทีหลัง เมื่อชีวิตเดินไปถึงตรงนั้น',
      notSure: 'ไม่เป็นไรค่ะ บางทีไพ่ก็ขี้อาย ลองมองอีกแบบ: {kw} ส่วนไหนที่สะกิดใจบ้างคะ แม้นิดเดียวก็ได้',
      sumIntro: 'ขอมองไพ่ทั้งชุดสักครู่นะคะ… *สะบัดหาง* เห็นภาพแล้วค่ะ',
      moodAsk: 'แล้วตอนนี้รู้สึกอย่างไรกับคำทำนายนี้คะ?',
      mood: {
        hopeful: 'ดีค่ะ เก็บความหวังนั้นไว้เบา ๆ เหมือนแดดอุ่น ๆ ตอนบ่าย แล้วมาเปลี่ยนเป็นสิ่งที่ลงมือทำได้กันนะคะ',
        unsure: 'ไม่แน่ใจก็ไม่เป็นไรค่ะ แมวยังต้องลองแตะพื้นก่อนกระโดดเลย ก้าวเล็ก ๆ จะทำให้อะไร ๆ ชัดขึ้นค่ะ',
        worried: 'เข้าใจค่ะ ไพ่บอกความเป็นไปได้ ไม่ใช่โชคชะตาที่ตายตัว คุณยังเลือกทางเดินของตัวเองได้เสมอ ถ้าเรื่องนี้หนักใจ ลองคุยกับคนที่ไว้ใจดูนะคะ'
      },
      stepsAsk: 'ก่อนไป ลองเลือกก้าวเล็ก ๆ สักอย่างนะคะ นี่คือไอเดียจากไพ่ของคุณค่ะ',
      done: 'บันทึกแล้วค่ะ แล้วกลับมาเล่าให้ฟังนะคะว่าเป็นอย่างไร เมี้ยว~'
    },
    jasper: {
      moodFirst: 'เดี๋ยวก่อน ๆ! ก่อนเปิดไพ่ ตอนนี้รู้สึกยังไงบ้างคะ?',
      moodStart: {
        hopeful: 'เย้! มาดมหากันว่าอะไรกำลังช่วยคุณอยู่! โฮ่ง!',
        unsure: 'ไม่เป็นไรเลยค่ะ! มาดูไปด้วยกันทีละใบนะคะ',
        worried: 'อยู่ข้างคุณนะคะ เราจะค่อย ๆ ดูทีละใบ ไพ่บอกความเป็นไปได้ ไม่ใช่อนาคตที่ตายตัวค่ะ'
      },
      askNotice: 'โอ้ ดูสิ ดูสิ! อะไรสะดุดตาคุณก่อนคะ?',
      noticeAck: { picture: 'โอ้ เห็นภาพในไพ่ด้วย! รายละเอียดคือส่วนที่ชอบที่สุดเลยค่ะ!', colours: 'ใช่เลย! สีบอกอะไรเกี่ยวกับไพ่ได้เยอะมาก!', feeling: 'โอ้ ใช้ความรู้สึกนำ! ชอบมากค่ะ!' },
      introQ: 'สวัสดีค่ะ! มาแล้ว มาแล้ว! คุณถามว่า “{q}” สับไพ่เสร็จไวมาก! เปิดทีละใบกันเลย! โฮ่ง!',
      intro: 'สวัสดีค่ะ! มาดมหากันว่าเรื่อง{topic}ของคุณเป็นยังไงบ้าง! สับไพ่รอไว้แล้ว พร้อมไหมคะ? โฮ่ง!',
      fits: ['โอ้ โอ้ เข้าใจแล้ว!', 'หางกระดิกเลยค่ะ! เลือกได้ดี!', 'ใช่! เก็บไว้เลยค่ะ!'],
      neither: 'ไม่เป็นไรเลยค่ะ! บางใบจะเข้าใจเองตอนที่ไม่ทันตั้งตัว!',
      notSure: 'ไม่เป็นไรเลยค่ะ! สรุปสั้น ๆ คือ {kw} มีคำไหนที่สะกิดใจไหมคะ?',
      sumIntro: 'โอเค โอเค! มาดูภาพรวมกันเลย! โฮ่ง!',
      moodAsk: 'แล้ว… ตอนนี้รู้สึกยังไงบ้างคะ?',
      mood: {
        hopeful: 'ชอบมาก! มาเปลี่ยนพลังนี้เป็นแผนกันเลยค่ะ!',
        unsure: 'เข้าใจเลยค่ะ! ก้าวเล็ก ๆ หนึ่งก้าวมักช่วยให้เห็นทางชัดขึ้น',
        worried: 'อยู่ข้างคุณนะคะ ไพ่บอกความเป็นไปได้ ไม่ใช่อนาคตที่ตายตัว คุณยังเป็นคนกำหนดเอง ถ้ารู้สึกหนักใจ ลองคุยกับคนที่ไว้ใจดูนะคะ ช่วยได้จริง ๆ'
      },
      stepsAsk: 'เลือกสิ่งที่จะลองทำ หรือเขียนเองก็ได้! นี่คือไอเดียจากไพ่ของคุณค่ะ',
      done: 'บันทึกแล้ว! อยากรู้จังว่าจะเป็นยังไง! โฮ่ง!'
    },
    notice: { picture: 'ภาพในไพ่', colours: 'สีของไพ่', feeling: 'ความรู้สึก', tell: 'เล่าเลยค่ะ' },
    calmAsk: 'ลองดูไพ่ใบนี้นะคะ สังเกตเห็นอะไรบ้างคะ?',
    calmAck: 'ขอบคุณที่เล่าให้ฟังนะคะ',
    calmNotice: { picture: 'ขอบคุณค่ะ เริ่มจากภาพในไพ่เป็นจุดเริ่มต้นที่ดีนะคะ', colours: 'ขอบคุณค่ะ เริ่มจากสีของไพ่เป็นจุดเริ่มต้นที่ดีนะคะ', feeling: 'ขอบคุณที่เล่าความรู้สึกให้ฟังนะคะ' },
    calmNeither: 'ไม่เป็นไรค่ะ บางใบจะเข้าใจได้ทีหลัง',
    turnFirst: 'เปิดไพ่ใบแรก',
    nextCard: 'ใบถัดไป',
    together: 'สรุปแล้วหมายถึงอะไร?',
    replyFits: 'ตรงเลย',
    replyNotSure: 'ไม่แน่ใจ',
    replyFirst: 'แบบแรก', replySecond: 'แบบที่สอง', replyNeither: 'ไม่ใช่ทั้งคู่',
    cardLine: '{pos}: {card} มองแบบหนึ่ง: {meaning} อีกแบบหนึ่ง: ถ้ามองเข้ามาในใจ ไพ่ใบนี้อาจหมายถึง {kw} ในความรู้สึกของคุณตอนนี้ แบบไหนใกล้เคียงกว่าคะ?',
    revSuffix: ' (กลับหัว)',
    majorsMany: 'ไพ่ของคุณ {n} ใบเป็นไพ่ชุดใหญ่ (Major Arcana) ซึ่งมักชี้ถึงบทเรียนสำคัญของชีวิต ไม่ใช่แค่เรื่องชั่วคราว',
    majorOne: '{name} อาจเป็นไพ่ที่มีพลังมากที่สุดในครั้งนี้ และอาจกำหนดโทนของภาพรวมได้',
    suit: {
      wands: 'ไพ่ไม้เท้าเด่น: เรื่องนี้เกี่ยวกับพลัง แรงขับ และการลงมือทำ',
      cups: 'ไพ่ถ้วยเด่น: ความรู้สึกและความสัมพันธ์คือหัวใจของเรื่องนี้',
      swords: 'ไพ่ดาบเด่น: ความคิด การตัดสินใจ และการพูดคุยอย่างตรงไปตรงมาสำคัญที่สุด',
      pentacles: 'ไพ่เหรียญเด่น: เงิน งาน สุขภาพ หรือการลงมือทำจริงอาจเป็นกุญแจสำคัญ'
    },
    revNone: 'ไพ่ทุกใบตั้งตรง ซึ่งมักชี้ว่าอะไร ๆ อาจเดินไปได้ง่ายขึ้น',
    revMany: 'มีไพ่กลับหัวหลายใบ อาจมีบางเรื่องที่ต้องค่อย ๆ จัดการก่อน ใจดีกับตัวเองนะคะ',
    revSome: 'ไพ่กลับหัวอาจบอกถึงเรื่องเล็ก ๆ ที่ต้องค่อย ๆ จัดการ',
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
