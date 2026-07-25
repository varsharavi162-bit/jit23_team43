/* =========================================================
   AI INTEGRATION (optional, off by default)
   ---------------------------------------------------------
   Vocalis works fully offline with the built-in topic library
   in topics.js. If you want it to teach ANY topic, run the
   tiny proxy server in /server (see README) and point Vocalis
   at it from the Settings modal. The browser never talks to
   an AI API directly (that would expose your key) — it only
   talks to your own local proxy, which holds the real key.
   ========================================================= */

const AI = {
  proxyUrl: null,

  init(){
    this.proxyUrl = localStorage.getItem('vocalis_proxy_url') || null;
  },

  isEnabled(){
    return !!this.proxyUrl;
  },

  setProxyUrl(url){
    this.proxyUrl = url ? url.replace(/\/$/, '') : null;
    if (this.proxyUrl) localStorage.setItem('vocalis_proxy_url', this.proxyUrl);
    else localStorage.removeItem('vocalis_proxy_url');
  },

  // Ask the proxy to build a short spoken lesson for any topic.
  // Expected response: { segments: [{ text: "..." }, ...] }
  async generateLesson(topic){
    if (!this.isEnabled()) return null;
    try{
      const res = await fetch(`${this.proxyUrl}/api/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });
      if (!res.ok) throw new Error('proxy error ' + res.status);
      const data = await res.json();
      if (!data.segments || !data.segments.length) throw new Error('empty lesson');
      return data.segments.map(s => ({ text: s.text, scene: 'generic_mindmap' }));
    }catch(err){
      console.warn('[Vocalis] AI lesson generation failed, falling back:', err);
      return null;
    }
  },

  // Ask the proxy to answer a doubt raised mid-lesson.
  // Expected response: { answer: "..." }
  async answerDoubt(topic, question){
    if (!this.isEnabled()) return null;
    try{
      const res = await fetch(`${this.proxyUrl}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, question })
      });
      if (!res.ok) throw new Error('proxy error ' + res.status);
      const data = await res.json();
      return data.answer || null;
    }catch(err){
      console.warn('[Vocalis] AI doubt answer failed, falling back:', err);
      return null;
    }
  }
};

AI.init();
