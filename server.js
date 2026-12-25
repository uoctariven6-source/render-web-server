'use strict';

const express = require('express');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const STARTED_AT = new Date();

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------------
// In-memory guestbook. Resets whenever the server restarts (Render Free spins
// the instance down after a period of inactivity).
// ---------------------------------------------------------------------------
let notes = [
  {
    id: 'seed-1',
    author: '서버',
    text: '이 메모는 Express 서버의 메모리에 저장되어 있습니다. 새 메모를 남겨 보세요!',
    createdAt: new Date().toISOString()
  }
];
let requestCount = 0;

app.use('/api', (req, res, next) => {
  requestCount += 1;
  next();
});

function publicStatus() {
  return {
    ok: true,
    service: 'render-web-server',
    message: 'Server is up and running',
    startedAt: STARTED_AT.toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
    time: new Date().toISOString(),
    requestCount,
    noteCount: notes.length
  };
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/status', (req, res) => {
  res.json(publicStatus());
});

app.get('/api/notes', (req, res) => {
  res.json({ notes });
});

app.post('/api/notes', (req, res) => {
  const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

  if (!text) {
    return res.status(400).json({ error: '메모 내용을 입력해 주세요.' });
  }
  if (text.length > 300) {
    return res.status(400).json({ error: '메모는 300자 이하로 입력해 주세요.' });
  }
  if (author.length > 40) {
    return res.status(400).json({ error: '이름은 40자 이하로 입력해 주세요.' });
  }

  const note = {
    id: crypto.randomUUID(),
    author: author || '익명',
    text,
    createdAt: new Date().toISOString()
  };
  notes.unshift(note);
  if (notes.length > 200) notes = notes.slice(0, 200);

  res.status(201).json({ note });
});

app.delete('/api/notes/:id', (req, res) => {
  const before = notes.length;
  notes = notes.filter((n) => n.id !== req.params.id);
  if (notes.length === before) {
    return res.status(404).json({ error: '메모를 찾을 수 없습니다.' });
  }
  res.json({ ok: true });
});

// Unknown API routes return JSON instead of the HTML page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`render-web-server listening on port ${PORT}`);
});
