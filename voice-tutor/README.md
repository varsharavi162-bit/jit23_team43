# Vocalis — a voice-and-visual tutor

Vocalis explains a topic out loud, sentence by sentence, while drawing a
matching diagram live on a glowing "chalkboard" canvas — no video files,
no external links, everything is generated in the browser. If you raise
a doubt mid-lesson (by voice or by typing), Vocalis pauses, answers your
exact question, then picks the lesson back up where it left off.

It's built with plain HTML/CSS/JS — no build step, no framework, no
paid API required to run the core experience.

## Quick start

**Option A — just open it**
Double‑click `index.html`. Chrome or Edge on desktop is recommended
(best Web Speech API support).

**Option B — VS Code Live Server (recommended)**
1. Open the `voice-tutor` folder in VS Code.
2. Install the "Live Server" extension if you don't have it.
3. Right-click `index.html` → **Open with Live Server**.

Speech synthesis needs a real HTTP origin on some browsers, so Live
Server (or any local static server) is a bit more reliable than a bare
`file://` double-click if voices don't seem to load.

## How it works

- **Pick a topic** from the suggestion chips or the search bar.
- Vocalis speaks the first sentence using the browser's built-in
  text‑to‑speech (`speechSynthesis`) while the canvas draws the matching
  diagram stroke by stroke, in sync with the narration.
- Click **Ask a doubt** any time. Vocalis pauses, listens (or shows a
  type‑in box if your browser can't do speech recognition), answers
  your specific question, and then automatically continues the lesson
  from the exact sentence it paused on.
- **Replay** re-plays the current sentence. **Play/Pause** freezes and
  resumes the whole lesson. The speed and pitch sliders tune the voice.

Five full lessons ship out of the box: Photosynthesis, the Water Cycle,
the Solar System, the Pythagorean Theorem, and Newton's Laws of Motion.

## Project structure

```
voice-tutor/
├── index.html              Page markup — hero search screen + lesson stage
├── README.md                This file
├── css/
│   └── style.css            All styling (aurora background, chalkboard,
│                             orb avatar, transcript, modal, responsive rules)
├── js/
│   ├── topics.js             Lesson content: segments (what Vocalis says) and
│   │                         doubts (keyword → spoken answer) per topic
│   ├── draw.js                The "living chalkboard" — canvas scene
│   │                         functions, one per narration step, plus a
│   │                         generic mind-map fallback for unlisted topics
│   ├── voice.js               Thin wrapper around SpeechSynthesis (talking)
│   │                         and SpeechRecognition (listening for doubts)
│   ├── aiIntegration.js       Optional hook that calls your own local proxy
│   │                         server for open-topic lessons (off by default)
│   └── app.js                 Glue code: UI wiring, playback sequencing,
│                             doubt handling, transcript, settings modal
└── server/                  OPTIONAL — only needed for open-topic "AI mode"
    ├── server.js              Tiny Express proxy that calls an LLM API
    │                         server-side, so your key is never exposed
    │                         to the browser
    ├── package.json
    └── .env.example           Copy to .env and add your own API key
```

## Extending the lesson library

Every topic lives in `js/topics.js` as a plain object:

```js
mytopic: {
  id: 'mytopic',
  title: 'My Topic',
  subject: 'Some Subject',
  icon: '🔬',
  segments: [
    { text: "First sentence Vocalis will say.", scene: 'generic_mindmap' },
    { text: "Second sentence…", scene: 'generic_mindmap' }
  ],
  doubts: {
    'keyword': "The answer Vocalis gives if the student's question contains this word."
  },
  fallback: "A generic answer if nothing matches."
}
```

Add the new key to `TOPIC_ORDER` in the same file to give it a
suggestion chip on the home screen. `scene` can point at any function
name defined in `js/draw.js` — copy an existing one (like
`S.photo_intro`) as a starting template, or just reuse
`'generic_mindmap'` if you don't want to build custom art yet.

## Optional: teaching *any* topic with AI mode

By default, typing a topic that isn't in the library gives an honest
message inviting you to add it, or pick a suggested one. If you'd
rather have Vocalis generate a real lesson for anything you type:

1. `cd server`
2. `npm install`
3. `cp .env.example .env` and paste in your own Anthropic API key
4. `npm start` (runs on `http://localhost:8787`)
5. In the app, click **⚙ Settings**, set the proxy URL to
   `http://localhost:8787`, and save.

The browser never sees your API key — it only talks to your local
proxy, which talks to the AI provider. Doubts on AI-generated lessons
are answered the same way, through `/api/ask`.

## Browser support notes

- **Speaking (text-to-speech)** works in all modern browsers.
- **Listening (voice doubts)** uses `SpeechRecognition`, which is
  well-supported in Chrome/Edge but not in Firefox or Safari at the
  time of writing. Vocalis detects this automatically and swaps in a
  typed question box so doubts still work everywhere.
- Nothing is uploaded anywhere by default — all speech processing
  happens using the browser's own built-in engine.

## Customizing the look

All design tokens (colors, fonts, radii) live at the top of
`css/style.css` as CSS custom properties, so you can re-theme the
whole app by editing the `:root` block.
