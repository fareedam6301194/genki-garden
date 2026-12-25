/* Genki Garden: vanilla JS, local-first, compatible with GitHub Project Pages and file:// */
(() => {
  'use strict';
  const STORAGE_KEY = 'genki-garden-l6-l10-progress-v1';
  const SETTINGS_KEY = 'genki-garden-l6-l10-settings-v1';
  const WORDS = Array.isArray(window.GENKI_DATA) ? window.GENKI_DATA : [];
  const $ = id => document.getElementById(id);
  const el = {};
  const ids = ['themeBtn','selectedCount','lessonFilters','search','posFilter','cardsMode','quizMode','furiganaBtn','shuffleBtn','flashcardsView','quizView','flashcard','cardFront','cardBack','cardPosition','cardLesson','cardJapanese','cardRomaji','cardThai','cardEnglish','cardExample','cardExampleThai','cardPos','speakBtn','speechStatus','reviewBtn','knownBtn','prevBtn','nextBtn','overallStats','lessonStats','resetBtn','quizCounter','quizBody','quizFeedback','quizNextBtn','quizRestartBtn'];
  ids.forEach(id => { el[id] = $(id); });
  const safeLoad = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key)); return value && typeof value === 'object' ? value : fallback; }
    catch { return fallback; }
  };
  const progress = safeLoad(STORAGE_KEY, {});
  const saved = safeLoad(SETTINGS_KEY, {});
  const state = {
    lessons: new Set(Array.isArray(saved.lessons) ? saved.lessons.filter(n => n >= 6 && n <= 10) : [6,7,8,9,10]),
    furigana: saved.furigana !== false, dark: saved.dark === true,
    mode: 'cards', filtered: [], index: 0, reversed: false, quiz: [], quizIndex: 0,
    quizAnswered: false, quizScore: 0
  };
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
    catch { /* private mode or storage disabled: session still works */ }
  };
  const saveSettings = () => {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({lessons:[...state.lessons],furigana:state.furigana,dark:state.dark})); }
    catch { /* ignore storage errors */ }
  };
  const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuffle = array => {
    const copy = [...array];
    for (let i = copy.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  };
  const setText = (node,text) => { node.textContent = text; };
  const getStatus = id => progress[id] === 'known' ? 'known' : progress[id] === 'review' ? 'review' : null;
  const selectedVocabulary = () => WORDS.filter(w => {
    const q = el.search.value.trim().toLocaleLowerCase();
    const matches = [w.word,w.kana,w.romaji,w.th,w.en,w.example,w.pos].some(v => String(v).toLocaleLowerCase().includes(q));
    return state.lessons.has(w.lesson) && (el.posFilter.value === 'all' || el.posFilter.value === w.pos) && matches;
  });
  function renderLessons() {
    el.lessonFilters.replaceChildren();
    for (let n=6; n<=10; n++) {
      const label=document.createElement('label'); label.className='lesson-toggle';
      const input=document.createElement('input'); input.type='checkbox'; input.checked=state.lessons.has(n); input.value=String(n); input.setAttribute('aria-label',`Lesson ${n}`);
      const text=document.createElement('span'); text.textContent=`Lesson ${n}`;
      input.addEventListener('change', () => {
        input.checked ? state.lessons.add(n) : state.lessons.delete(n);
        saveSettings(); refresh();
      });
      label.append(input,text);el.lessonFilters.append(label);
    }
  }
  function refresh() {
    state.filtered=selectedVocabulary(); state.index=0; state.reversed=false;
    setText(el.selectedCount, `${state.filtered.length} คำที่เลือก`);
    renderCard(); renderStats();
    if(state.mode==='quiz') startQuiz();
  }
  function frontMarkup(word) {
    if (!state.furigana || word.word === word.kana) return escapeHtml(word.word);
    // A single ruby annotation gives readable kana for the full expression.
    return `<ruby>${escapeHtml(word.word)}<rt>${escapeHtml(word.kana)}</rt></ruby>`;
  }
  function renderCard() {
    const word=state.filtered[state.index];
    el.flashcard.disabled=!word;
    ['reviewBtn','knownBtn','prevBtn','nextBtn','speakBtn'].forEach(id => el[id].disabled=!word);
    if(!word) {
      setText(el.cardPosition,'ไม่มีคำศัพท์');setText(el.cardLesson,'–');
      el.cardJapanese.textContent='🌸'; el.cardHint.textContent='ลองเลือกบทอื่นหรือเปลี่ยนคำค้นหา';
      el.cardFront.hidden=false;el.cardBack.hidden=true;return;
    }
    setText(el.cardPosition,`การ์ด ${state.index+1} / ${state.filtered.length}`);
    setText(el.cardLesson,`Lesson ${word.lesson}${getStatus(word.id)==='known'?' · ✓ จำได้':getStatus(word.id)==='review'?' · ↺ ทบทวน':''}`);
    el.cardJapanese.innerHTML=frontMarkup(word);
    setText(el.cardRomaji,word.romaji);setText(el.cardThai,word.th);setText(el.cardEnglish,word.en);
    setText(el.cardExample,word.example);setText(el.cardExampleThai,word.exampleTh);setText(el.cardPos,word.pos);
    el.cardFront.hidden=state.reversed;el.cardBack.hidden=!state.reversed;
    el.flashcard.setAttribute('aria-label',state.reversed?'แสดงด้านหน้าการ์ด':'พลิกดูคำแปล');
  }
  function move(step) {
    if(!state.filtered.length)return;
    state.index=(state.index+step+state.filtered.length)%state.filtered.length;
    state.reversed=false;renderCard();
  }
  function mark(value) {
    const word=state.filtered[state.index];if(!word)return;
    progress[word.id]=value;save();renderStats();move(1);
  }
  function renderStats() {
    let known=WORDS.filter(w=>getStatus(w.id)==='known').length;
    let review=WORDS.filter(w=>getStatus(w.id)==='review').length;
    el.overallStats.innerHTML=`<div class="metric"><strong>${known}</strong><span>จำได้แล้ว</span></div><div class="metric"><strong>${review}</strong><span>ต้องทบทวน</span></div>`;
    el.lessonStats.replaceChildren();
    for(let n=6;n<=10;n++) {
      const all=WORDS.filter(w=>w.lesson===n), k=all.filter(w=>getStatus(w.id)==='known').length;
      const wrap=document.createElement('div');wrap.className='lesson-stat';
      wrap.innerHTML=`<div class="stat-head"><strong>Lesson ${n}</strong><span>${k} / ${all.length} คำ</span></div><div class="bar" role="progressbar" aria-label="Lesson ${n}" aria-valuenow="${k}" aria-valuemin="0" aria-valuemax="${all.length}"><div class="bar-fill" style="width:${all.length?100*k/all.length:0}%"></div></div>`;
      el.lessonStats.append(wrap);
    }
  }
  function speak() {
    const word=state.filtered[state.index]; if(!word)return;
    if(!('speechSynthesis' in window)) {setText(el.speechStatus,'เบราว์เซอร์ไม่รองรับเสียง');return;}
    speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(word.kana);
    voice.lang='ja-JP';voice.rate=.85;voice.onerror=()=>setText(el.speechStatus,'ไม่สามารถเล่นเสียงได้');
    voice.onend=()=>setText(el.speechStatus,'');speechSynthesis.speak(voice);
    setText(el.speechStatus,'กำลังอ่าน...');
  }
  function setMode(mode) {
    state.mode=mode;el.flashcardsView.hidden=mode!=='cards';el.quizView.hidden=mode!=='quiz';
    el.cardsMode.classList.toggle('active',mode==='cards');el.quizMode.classList.toggle('active',mode==='quiz');
    if(mode==='quiz')startQuiz();
  }
  function startQuiz() {
    state.quiz=shuffle(state.filtered).slice(0,10);state.quizIndex=0;state.quizScore=0;state.quizAnswered=false;renderQuiz();
  }
  function renderQuiz() {
    el.quizFeedback.replaceChildren();el.quizNextBtn.hidden=true;
    const word=state.quiz[state.quizIndex];
    if(!word) {
      setText(el.quizCounter,`${state.quiz.length} / ${state.quiz.length}`);
      el.quizBody.innerHTML=`<div class="empty"><h3>${state.quiz.length?'Quiz จบแล้ว! 🎉':'ยังไม่มีคำศัพท์สำหรับ Quiz'}</h3><p>${state.quiz.length?`ตอบถูก ${state.quizScore} / ${state.quiz.length} ข้อ`:'เลือกบทเรียนหรือเปลี่ยนตัวกรองก่อนนะ'}</p></div>`;
      return;
    }
    setText(el.quizCounter,`${state.quizIndex+1} / ${state.quiz.length}`);
    el.quizBody.replaceChildren();
    const prompt=document.createElement('div');prompt.className='quiz-question';prompt.textContent=word.word;
    const reading=document.createElement('div');reading.className='quiz-reading';reading.textContent=state.furigana?word.kana:'คำอ่านถูกซ่อน';
    el.quizBody.append(prompt,reading);
    const choices=document.createElement('div');choices.className='quiz-options';
    const others=shuffle(WORDS.filter(w=>w.id!==word.id && w.th!==word.th)).slice(0,3);
    shuffle([word,...others]).forEach(option => {
      const button=document.createElement('button');button.type='button';button.className='quiz-option';button.textContent=option.th;
      button.addEventListener('click',()=>{
        if(state.quizAnswered)return;
        state.quizAnswered=true;
        if(option.id===word.id)state.quizScore++;
        [...choices.children].forEach(b=>{b.disabled=true;if(b.dataset.id===word.id)b.classList.add('correct');else if(b===button)b.classList.add('wrong');});
        const feedback=document.createElement('p');feedback.className='feedback';feedback.textContent=option.id===word.id?'✅ ถูกต้อง!':'↺ คำตอบที่ถูก: '+word.th;
        el.quizFeedback.replaceChildren(feedback);el.quizNextBtn.hidden=false;
        el.quizNextBtn.textContent=state.quizIndex+1===state.quiz.length?'ดูคะแนน →':'คำถามถัดไป →';
      });
      button.dataset.id=option.id;choices.append(button);
    });
    el.quizBody.append(choices);
  }
  function init() {
    if(!WORDS.length) {el.cardJapanese.textContent='ไม่พบข้อมูลคำศัพท์';return;}
    document.documentElement.dataset.theme=state.dark?'dark':'light';
    el.themeBtn.innerHTML=state.dark?'☀️ <span class="theme-label">Light</span>':'🌙 <span class="theme-label">Dark</span>';
    el.furiganaBtn.textContent=state.furigana?'あ คำอ่าน: เปิด':'あ คำอ่าน: ปิด';
    el.furiganaBtn.setAttribute('aria-pressed',String(state.furigana));
    renderLessons();refresh();
    el.search.addEventListener('input',refresh);el.posFilter.addEventListener('change',refresh);
    el.flashcard.addEventListener('click',()=>{state.reversed=!state.reversed;renderCard();});
    el.prevBtn.addEventListener('click',()=>move(-1));el.nextBtn.addEventListener('click',()=>move(1));
    el.reviewBtn.addEventListener('click',()=>mark('review'));el.knownBtn.addEventListener('click',()=>mark('known'));
    el.speakBtn.addEventListener('click',speak);
    el.shuffleBtn.addEventListener('click',()=>{state.filtered=shuffle(state.filtered);state.index=0;state.reversed=false;renderCard();if(state.mode==='quiz')startQuiz();});
    el.furiganaBtn.addEventListener('click',()=>{state.furigana=!state.furigana;el.furiganaBtn.textContent=state.furigana?'あ คำอ่าน: เปิด':'あ คำอ่าน: ปิด';el.furiganaBtn.setAttribute('aria-pressed',String(state.furigana));saveSettings();renderCard();if(state.mode==='quiz')renderQuiz();});
    el.cardsMode.addEventListener('click',()=>setMode('cards'));el.quizMode.addEventListener('click',()=>setMode('quiz'));
    el.quizRestartBtn.addEventListener('click',startQuiz);
    el.quizNextBtn.addEventListener('click',()=>{state.quizIndex++;state.quizAnswered=false;renderQuiz();});
    el.themeBtn.addEventListener('click',()=>{state.dark=!state.dark;document.documentElement.dataset.theme=state.dark?'dark':'light';el.themeBtn.innerHTML=state.dark?'☀️ <span class="theme-label">Light</span>':'🌙 <span class="theme-label">Dark</span>';saveSettings();});
    el.resetBtn.addEventListener('click',()=>{if(!window.confirm('ต้องการลบความคืบหน้าที่บันทึกไว้ทั้งหมดหรือไม่?'))return;Object.keys(progress).forEach(k=>delete progress[k]);save();renderStats();renderCard();});
    document.addEventListener('keydown',e=>{
      const tag=document.activeElement?.tagName;
      if(['INPUT','TEXTAREA','SELECT'].includes(tag)||e.altKey||e.ctrlKey||e.metaKey)return;
      const key=e.key.toLowerCase();
      if(key==='q'){e.preventDefault();setMode(state.mode==='cards'?'quiz':'cards');return;}
      if(key==='f'){e.preventDefault();el.furiganaBtn.click();return;}
      if(state.mode!=='cards')return;
      if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}
      if(e.key==='ArrowRight'){e.preventDefault();move(1);}
      if(e.key===' '){e.preventDefault();el.flashcard.click();}
      if(key==='1'){e.preventDefault();mark('review');}
      if(key==='2'){e.preventDefault();mark('known');}
    });
  }
  init();
})();
