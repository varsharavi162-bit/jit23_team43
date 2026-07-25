/* =========================================================
   APP — glue code for Vocalis.
   ========================================================= */

(() => {
  // ---------- element refs ----------
  const heroSection   = document.getElementById('heroSection');
  const stageSection  = document.getElementById('stageSection');
  const searchForm    = document.getElementById('searchForm');
  const topicInput    = document.getElementById('topicInput');
  const chipRow       = document.getElementById('chipRow');

  const stageSubject  = document.getElementById('stageSubject');
  const stageTitle    = document.getElementById('stageTitle');
  const canvas        = document.getElementById('chalkboard');
  const ctx           = canvas.getContext('2d');
  const segmentDots   = document.getElementById('segmentDots');
  const captionText   = document.getElementById('captionText');
  const listeningOverlay = document.getElementById('listeningOverlay');

  const orb           = document.getElementById('orb');
  const orbState      = document.getElementById('orbState');
  const orbBars       = document.getElementById('orbBars');

  const playPauseBtn  = document.getElementById('playPauseBtn');
  const playIcon      = document.getElementById('playIcon');
  const replayBtn      = document.getElementById('replayBtn');
  const doubtBtn       = document.getElementById('doubtBtn');
  const doubtTypeForm  = document.getElementById('doubtTypeForm');
  const doubtTypeInput = document.getElementById('doubtTypeInput');
  const rateSlider     = document.getElementById('rateSlider');
  const pitchSlider    = document.getElementById('pitchSlider');
  const transcript     = document.getElementById('transcript');
  const newTopicBtn    = document.getElementById('newTopicBtn');

  const supportPill    = document.getElementById('supportPill');
  const settingsBtn    = document.getElementById('settingsBtn');
  const settingsModal  = document.getElementById('settingsModal');
  const closeSettings  = document.getElementById('closeSettings');
  const saveSettings   = document.getElementById('saveSettings');
  const proxyUrlInput  = document.getElementById('proxyUrlInput');
  const aiStatus       = document.getElementById('aiStatus');

  // ---------- build ~12 animated orb bars ----------
  const BAR_COUNT = 14;
  for (let i=0;i<BAR_COUNT;i++){
    const s = document.createElement('span');
    orbBars.appendChild(s);
  }
  const barEls = [...orbBars.children];

  // ---------- state ----------
  const state = {
    topic: null,
    segIndex: 0,
    playback: 'idle',       // idle | speaking | paused | listening | answering | loading
    segStart: 0,
    segEstDuration: 1200,
    segFrozenProgress: 0,
    pausedForDoubtIndex: null,
    rafId: null,
  };

  // ---------- helpers ----------
  function estimateDuration(text, rate){
    const words = text.trim().split(/\s+/).length;
    const msPerWord = 380 / rate;
    return Math.max(900, words * msPerWord);
  }

  function setOrbState(mode, label){
    orb.classList.remove('speaking','listening');
    if (mode) orb.classList.add(mode);
    orbState.textContent = label;
  }

  function addTranscriptLine(kind, label, text){
    const empty = transcript.querySelector('.transcript-empty');
    if (empty) empty.remove();
    const div = document.createElement('div');
    div.className = 't-line' + (kind ? ' ' + kind : '');
    div.innerHTML = `<b>${label}</b>${text}`;
    transcript.appendChild(div);
    transcript.scrollTop = transcript.scrollHeight;
  }

  function renderSegmentDots(){
    segmentDots.innerHTML = '';
    state.topic.segments.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'seg-dot';
      segmentDots.appendChild(dot);
    });
  }
  function updateSegmentDots(){
    [...segmentDots.children].forEach((dot, i) => {
      dot.classList.toggle('done', i < state.segIndex);
      dot.classList.toggle('active', i === state.segIndex);
    });
  }

  // ---------- render loop (always runs while stage is visible) ----------
  function frame(now){
    const w = canvas.width, h = canvas.height;
    let progress = state.segFrozenProgress;

    if (state.playback === 'speaking'){
      const elapsed = now - state.segStart;
      progress = Math.min(0.98, elapsed / state.segEstDuration);
      state.segFrozenProgress = progress;
    }

    if (state.topic){
      const seg = state.topic.segments[state.segIndex];
      renderScene(seg.scene, ctx, w, h, progress, now, state.topic.title);
    } else {
      ctx.clearRect(0,0,w,h);
    }

    state.rafId = requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- orb bar animation ----------
  setInterval(() => {
    const active = state.playback === 'speaking' || state.playback === 'answering' || state.playback === 'listening';
    barEls.forEach((el, i) => {
      const h = active ? (6 + Math.random() * 18) : 4;
      el.style.height = h + 'px';
    });
  }, 110);

  // ---------- playback control ----------
  function startLesson(topic){
    state.topic = topic;
    state.segIndex = 0;
    stageSubject.textContent = topic.subject;
    stageTitle.textContent = topic.title;
    renderSegmentDots();
    heroSection.hidden = true;
    stageSection.hidden = false;
    transcript.innerHTML = '<p class="transcript-empty">Your lesson transcript and doubts will appear here.</p>';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    playSegment(0);
  }

  function playSegment(index){
    if (!state.topic) return;
    if (index >= state.topic.segments.length){
      finishLesson();
      return;
    }
    state.segIndex = index;
    state.segFrozenProgress = 0;
    updateSegmentDots();
    const seg = state.topic.segments[index];
    captionText.textContent = seg.text;
    addTranscriptLine('', 'Vocalis', seg.text);

    Voice.rate = parseFloat(rateSlider.value);
    Voice.pitch = parseFloat(pitchSlider.value);
    state.segEstDuration = estimateDuration(seg.text, Voice.rate);
    state.playback = 'speaking';
    setOrbState('speaking', 'Speaking');
    setPlayIcon('pause');

    Voice.speak(seg.text, {
      onStart: () => {
        state.segStart = performance.now();
      },
      onEnd: () => {
        state.segFrozenProgress = 1;
        if (state.playback === 'speaking'){
          setTimeout(() => playSegment(index + 1), 450);
        }
      },
      onError: () => {
        setTimeout(() => playSegment(index + 1), 300);
      }
    });
  }

  function finishLesson(){
    state.playback = 'idle';
    setOrbState(null, 'Lesson complete');
    setPlayIcon('play');
    captionText.textContent = "That's the full lesson! Ask a doubt, replay, or choose another topic.";
  }

  function setPlayIcon(mode){
    playIcon.innerHTML = mode === 'pause'
      ? '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>'
      : '<path d="M8 5v14l11-7z"/>';
  }

  function togglePlayPause(){
    if (!state.topic) return;
    if (state.playback === 'speaking'){
      Voice.synth.pause();
      state.playback = 'paused';
      setOrbState(null, 'Paused');
      setPlayIcon('play');
    } else if (state.playback === 'paused'){
      Voice.synth.resume();
      state.playback = 'speaking';
      state.segStart = performance.now() - state.segFrozenProgress * state.segEstDuration;
      setOrbState('speaking', 'Speaking');
      setPlayIcon('pause');
    } else if (state.playback === 'idle'){
      playSegment(0);
    }
  }

  function replaySegment(){
    if (!state.topic) return;
    playSegment(state.segIndex);
  }

  // ---------- doubt handling ----------
  function scoreDoubtMatch(question, doubts){
    const q = question.toLowerCase();
    let best = null, bestScore = 0;
    for (const key in doubts){
      if (q.includes(key.toLowerCase())){
        const score = key.length; // longer, more specific keyword wins
        if (score > bestScore){ bestScore = score; best = doubts[key]; }
      }
    }
    return best;
  }

  async function handleDoubtText(question){
    addTranscriptLine('doubt', 'You asked', question);
    state.playback = 'answering';
    setOrbState('speaking', 'Answering your doubt');
    listeningOverlay.hidden = true;

    let answer = scoreDoubtMatch(question, state.topic.doubts || {});

    if (!answer && AI.isEnabled()){
      captionText.textContent = 'Thinking about your question…';
      const aiAnswer = await AI.answerDoubt(state.topic.title, question);
      if (aiAnswer) answer = aiAnswer;
    }

    if (!answer) answer = state.topic.fallback || "That's a great question — let's keep going and I'll do my best to cover it as we move through the lesson.";

    addTranscriptLine('answer', 'Vocalis answered', answer);
    captionText.textContent = answer;

    Voice.speak(answer, {
      onEnd: () => {
        const resumeIndex = state.pausedForDoubtIndex ?? state.segIndex;
        state.pausedForDoubtIndex = null;
        playSegment(resumeIndex);
      }
    });
  }

  async function askDoubt(){
    if (!state.topic) return;
    // remember exactly where we were so we can continue afterwards
    state.pausedForDoubtIndex = state.segIndex;
    if (state.playback === 'speaking') Voice.synth.pause();
    state.playback = 'listening';
    setOrbState('listening', 'Listening…');
    doubtBtn.classList.add('active');

    if (Voice.recognitionSupported){
      listeningOverlay.hidden = false;
      try{
        const transcriptText = await Voice.listenOnce();
        listeningOverlay.hidden = true;
        doubtBtn.classList.remove('active');
        handleDoubtText(transcriptText);
      }catch(err){
        listeningOverlay.hidden = true;
        doubtBtn.classList.remove('active');
        // fall back to typed input if voice capture failed
        doubtTypeForm.hidden = false;
        doubtTypeInput.focus();
        setOrbState(null, 'Type your question below');
      }
    } else {
      doubtBtn.classList.remove('active');
      doubtTypeForm.hidden = false;
      doubtTypeInput.focus();
      setOrbState(null, 'Type your question below');
    }
  }

  // ---------- topic loading from search ----------
  function findTopicByText(text){
    const q = text.trim().toLowerCase();
    if (!q) return null;
    if (TOPICS[q]) return TOPICS[q];
    return Object.values(TOPICS).find(tp =>
      tp.title.toLowerCase().includes(q) || q.includes(tp.title.toLowerCase())
    ) || null;
  }

  async function handleSearchSubmit(text){
    const existing = findTopicByText(text);
    if (existing){
      startLesson(existing);
      return;
    }

    // Unknown topic — try AI mode, else a graceful, honest fallback lesson.
    heroSection.hidden = true;
    stageSection.hidden = false;
    stageSubject.textContent = AI.isEnabled() ? 'Custom · AI mode' : 'Custom topic';
    stageTitle.textContent = text;
    captionText.textContent = 'Preparing your lesson…';

    let segments = null;
    if (AI.isEnabled()){
      segments = await AI.generateLesson(text);
    }
    if (!segments){
      segments = [
        { text: `I don't have a full lesson on "${text}" in my library yet.`, scene: 'generic_mindmap' },
        { text: `You can teach me by adding it to topics.js, or turn on AI mode in Settings so I can generate a lesson for absolutely any topic. For now, try one of the suggested topics below.`, scene: 'generic_mindmap' }
      ];
    }

    const customTopic = {
      id: 'custom',
      title: text,
      subject: AI.isEnabled() ? 'Custom · AI mode' : 'Custom topic',
      segments,
      doubts: {},
      fallback: "I don't have a specific answer prepared for that yet, but you're welcome to keep exploring the lesson."
    };
    startLesson(customTopic);
  }

  // ---------- UI wiring ----------
  TOPIC_ORDER.forEach(id => {
    const tp = TOPICS[id];
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = `${tp.icon} ${tp.title}`;
    chip.addEventListener('click', () => startLesson(tp));
    chipRow.appendChild(chip);
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = topicInput.value;
    if (!text.trim()) return;
    handleSearchSubmit(text);
  });

  playPauseBtn.addEventListener('click', togglePlayPause);
  replayBtn.addEventListener('click', replaySegment);
  doubtBtn.addEventListener('click', askDoubt);

  doubtTypeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = doubtTypeInput.value.trim();
    if (!q) return;
    doubtTypeInput.value = '';
    doubtTypeForm.hidden = true;
    handleDoubtText(q);
  });

  rateSlider.addEventListener('input', () => { Voice.rate = parseFloat(rateSlider.value); });
  pitchSlider.addEventListener('input', () => { Voice.pitch = parseFloat(pitchSlider.value); });

  newTopicBtn.addEventListener('click', () => {
    Voice.stop();
    Voice.cancelListening();
    state.topic = null;
    state.playback = 'idle';
    setOrbState(null, 'Idle');
    setPlayIcon('play');
    stageSection.hidden = true;
    heroSection.hidden = false;
    topicInput.value = '';
    topicInput.focus();
  });

  // ---------- settings modal ----------
  function refreshAiStatus(){
    aiStatus.textContent = AI.isEnabled() ? `AI mode: on (${AI.proxyUrl})` : 'AI mode: off';
  }
  settingsBtn.addEventListener('click', () => {
    proxyUrlInput.value = AI.proxyUrl || '';
    settingsModal.hidden = false;
  });
  closeSettings.addEventListener('click', () => { settingsModal.hidden = true; });
  settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.hidden = true; });
  saveSettings.addEventListener('click', () => {
    AI.setProxyUrl(proxyUrlInput.value.trim());
    refreshAiStatus();
    settingsModal.hidden = true;
  });

  // ---------- support pill ----------
  if (Voice.recognitionSupported){
    supportPill.textContent = '🎙 voice doubts enabled';
    supportPill.classList.add('ok');
  } else {
    supportPill.textContent = '⌨ typed doubts only';
    supportPill.classList.add('warn');
  }

  refreshAiStatus();
})();
