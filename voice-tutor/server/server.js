/* =========================================================
   OPTIONAL proxy server for Vocalis's "AI mode".
   ---------------------------------------------------------
   Vocalis's website works completely without this. Run it only
   if you want Vocalis to teach topics outside its built-in
   library by calling a real LLM. This server keeps your API
   key safely on the server side — the browser only ever
   talks to this proxy, never to the AI provider directly.

   Setup:
     cd server
     npm install
     cp .env.example .env      # then paste your API key in .env
     npm start                 # runs on http://localhost:8787

   Then open Vocalis, click Settings, and set the proxy URL to
   http://localhost:8787
   ========================================================= */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8787;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

async function callClaude(systemPrompt, userPrompt){
  if (!ANTHROPIC_API_KEY){
    throw new Error('ANTHROPIC_API_KEY is not set in server/.env');
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 800,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  });
  if (!res.ok){
    const text = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const textBlock = data.content.find(b => b.type === 'text');
  return textBlock ? textBlock.text : '';
}

// Build a short spoken lesson, broken into sentences the front end can narrate one at a time.
app.post('/api/explain', async (req, res) => {
  try{
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ error: 'topic is required' });

    const system = `You are a warm, clear spoken-voice tutor for students. Explain topics in short, plain, conversational sentences — no markdown, no lists, no headings. Return ONLY valid JSON of the form {"segments":[{"text":"..."},{"text":"..."}]} with 4 to 7 segments, each one or two sentences long, building the explanation step by step.`;
    const user = `Teach me about: ${topic}`;

    const raw = await callClaude(system, user);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    res.json(parsed);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Answer a doubt raised mid-lesson, then hand control back to the lesson.
app.post('/api/ask', async (req, res) => {
  try{
    const { topic, question } = req.body;
    if (!question) return res.status(400).json({ error: 'question is required' });

    const system = `You are a warm spoken-voice tutor mid-lesson on "${topic}". The student just interrupted with a question. Answer it directly and briefly (2 to 4 sentences, plain conversational spoken style, no markdown), then the lesson will resume automatically. Return ONLY valid JSON of the form {"answer":"..."}.`;
    const user = question;

    const raw = await callClaude(system, user);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    res.json(parsed);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Vocalis proxy server running on http://localhost:${PORT}`));
