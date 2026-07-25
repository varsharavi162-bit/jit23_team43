/* =========================================================
   VOICE — thin wrapper around the Web Speech API.
   Handles:
     - speaking narration sentences with callbacks for
       start / word-boundary progress / end
     - listening for a spoken doubt (with a typed fallback
       for browsers without SpeechRecognition)
   ========================================================= */

const Voice = {
  synth: window.speechSynthesis,
  recognition: null,
  recognitionSupported: false,
  voice: null,
  rate: 1,
  pitch: 1,

  init(){
    // pick a pleasant voice once voices are loaded
    const pick = () => {
      const voices = this.synth.getVoices();
      if (!voices.length) return;
      this.voice =
        voices.find(v => /en-US|en_US/.test(v.lang) && /Female|Samantha|Google US English/i.test(v.name)) ||
        voices.find(v => /en-GB|en_GB/.test(v.lang)) ||
        voices.find(v => v.lang.startsWith('en')) ||
        voices[0];
    };
    pick();
    if (this.synth.onvoiceschanged !== undefined) this.synth.onvoiceschanged = pick;

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR){
      this.recognitionSupported = true;
      this.recognition = new SR();
      this.recognition.lang = 'en-US';
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
    }
  },

  // Speak one sentence. Returns nothing; use callbacks.
  speak(text, { onStart, onEnd, onError } = {}){
    this.synth.cancel(); // ensure a clean queue
    const utter = new SpeechSynthesisUtterance(text);
    if (this.voice) utter.voice = this.voice;
    utter.rate = this.rate;
    utter.pitch = this.pitch;
    utter.onstart = () => onStart && onStart();
    utter.onend = () => onEnd && onEnd();
    utter.onerror = (e) => onError && onError(e);
    this.synth.speak(utter);
    return utter;
  },

  stop(){
    this.synth.cancel();
  },

  // Listen once for a spoken doubt. Resolves with the transcript
  // string, or rejects if unsupported / no speech detected.
  listenOnce({ onNoMatch } = {}){
    return new Promise((resolve, reject) => {
      if (!this.recognitionSupported){
        reject(new Error('SpeechRecognition not supported'));
        return;
      }
      const rec = this.recognition;
      let done = false;
      rec.onresult = (event) => {
        done = true;
        const transcript = event.results[0][0].transcript;
        resolve(transcript);
      };
      rec.onerror = (event) => {
        if (done) return;
        done = true;
        reject(event.error || new Error('recognition error'));
      };
      rec.onend = () => {
        if (!done){
          done = true;
          onNoMatch && onNoMatch();
          reject(new Error('no speech detected'));
        }
      };
      try{
        rec.start();
      }catch(err){
        reject(err);
      }
    });
  },

  cancelListening(){
    if (this.recognitionSupported){
      try{ this.recognition.abort(); }catch(e){}
    }
  }
};

Voice.init();
