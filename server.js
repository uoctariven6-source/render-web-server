'use strict';

const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// Chat configuration
// ---------------------------------------------------------------------------
// One shared chat room, protected by a single password. Anyone who knows the
// password gets into the same room and can talk with everyone else in real time.
// The password can be changed with the CHAT_PASSWORD environment variable.
const CHAT_PASSWORD = process.env.CHAT_PASSWORD || '1234';
const PASSWORD_HASH = crypto.createHash('sha256').update(CHAT_PASSWORD, 'utf8').digest();
// The room key is derived from the password with SHA-256. The raw password is
// never logged, stored in responses, or sent to clients.
const ROOM_KEY = PASSWORD_HASH.toString('hex');

const MAX_HISTORY = 50;
const MAX_MESSAGE_LENGTH = 500;
const MAX_NICKNAME_LENGTH = 20;
const MAX_PASSWORD_LENGTH = 100;
const MAX_PAYLOAD_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 5000;
const RATE_MAX_MESSAGES = 10;

const startedAt = new Date();

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------------
// In-memory room state. Resets whenever the server restarts (Render Free spins
// the instance down after a period of inactivity).
// ---------------------------------------------------------------------------
const room = {
  key: ROOM_KEY,
  history: [], // last MAX_HISTORY chat messages
  clients: new Set() // connected, joined sockets
};
let totalMessages = 0;

function hashPassword(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function isCorrectPassword(candidate) {
  if (typeof candidate !== 'string') return false;
  const candidateHash = hashPassword(candidate);
  return crypto.timingSafeEqual(candidateHash, PASSWORD_HASH);
}

// ---------------------------------------------------------------------------
// HTTP API
// ---------------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/status', (req, res) => {
  res.json({
    ok: true,
    service: 'render-web-server',
    mode: 'chat',
    startedAt: startedAt.toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
    time: new Date().toISOString(),
    onlineCount: room.clients.size,
    historyCount: room.history.length
  });
});

// Unknown API routes return JSON instead of the HTML page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---------------------------------------------------------------------------
// WebSocket chat
// ---------------------------------------------------------------------------
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD_BYTES });

server.on('upgrade', (req, socket, head) => {
  let pathname = '';
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch (_) {
    socket.destroy();
    return;
  }
  if (pathname !== '/ws') {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req);
  });
});

function safeSend(ws, payload) {
  if (ws.readyState !== ws.OPEN) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch (_) {
    /* ignore broken socket */
  }
}

// Graceful close, plus a forced TCP teardown in case a reverse proxy (e.g. Render's)
// delays or drops the WebSocket close frame.
function closeSocketSoon(ws, code, reason) {
  try {
    ws.close(code, reason);
  } catch (_) {}
  const timer = setTimeout(() => {
    try {
      ws.terminate();
    } catch (_) {}
  }, 250);
  if (typeof timer.unref === 'function') timer.unref();
  ws.once('close', () => clearTimeout(timer));
}

function broadcast(payload, { except = null } = {}) {
  const data = JSON.stringify(payload);
  for (const client of room.clients) {
    if (client === except) continue;
    if (client.ws.readyState === client.ws.OPEN) {
      try {
        client.ws.send(data);
      } catch (_) {
        /* ignore broken socket */
      }
    }
  }
}

function participantsList() {
  return Array.from(room.clients, (c) => ({ id: c.id, nickname: c.nickname }));
}

function broadcastPresence() {
  broadcast({
    type: 'presence',
    count: room.clients.size,
    participants: participantsList()
  });
}

function sanitizeNickname(raw, fallbackSeed) {
  let nickname = typeof raw === 'string'
    ? raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_NICKNAME_LENGTH)
    : '';
  if (!nickname) {
    nickname = `손님${String(1000 + ((fallbackSeed * 7919 + Date.now()) % 9000)).slice(0, 4)}`;
  }
  // Avoid duplicate display names inside the room for clarity.
  const taken = new Set(Array.from(room.clients, (c) => c.nickname));
  if (taken.has(nickname)) {
    for (let n = 2; n < 100; n += 1) {
      const suffix = ` (${n})`;
      const candidate = nickname.slice(0, MAX_NICKNAME_LENGTH - suffix.length) + suffix;
      if (!taken.has(candidate)) return candidate;
    }
  }
  return nickname;
}

function handleJoin(client, msg) {
  if (client.joined) return;

  const password = typeof msg.password === 'string' ? msg.password.trim() : '';
  if (!password || password.length > MAX_PASSWORD_LENGTH || !isCorrectPassword(password)) {
    safeSend(client.ws, {
      type: 'join-error',
      code: 'invalid_password',
      message: '비밀번호가 올바르지 않습니다.'
    });
    // Reject entry: close without ever adding the socket to the room.
    closeSocketSoon(client.ws, 4001, 'invalid password');
    return;
  }

  client.id = crypto.randomUUID();
  client.nickname = sanitizeNickname(msg.nickname, room.history.length + room.clients.size + 1);
  client.joined = true;
  client.recentMessages = [];
  room.clients.add(client);

  safeSend(client.ws, {
    type: 'joined',
    you: { id: client.id, nickname: client.nickname },
    history: room.history.slice(-MAX_HISTORY),
    count: room.clients.size,
    participants: participantsList(),
    serverTime: new Date().toISOString()
  });

  broadcast({
    type: 'system',
    message: {
      id: crypto.randomUUID(),
      system: true,
      text: `${client.nickname}님이 입장했습니다.`,
      createdAt: new Date().toISOString()
    }
  }, { except: client });

  broadcastPresence();
}

function handleChatMessage(client, msg) {
  if (!client.joined) return;

  const text = typeof msg.text === 'string' ? msg.text.replace(/\r/g, '').trim() : '';
  if (!text) return;
  if (text.length > MAX_MESSAGE_LENGTH) {
    safeSend(client.ws, {
      type: 'error',
      code: 'message_too_long',
      message: `메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.`
    });
    return;
  }

  const now = Date.now();
  client.recentMessages = (client.recentMessages || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (client.recentMessages.length >= RATE_MAX_MESSAGES) {
    safeSend(client.ws, {
      type: 'error',
      code: 'rate_limited',
      message: '메시지를 너무 빠르게 보내고 있어요. 잠시 후 다시 시도해 주세요.'
    });
    return;
  }
  client.recentMessages.push(now);

  const message = {
    id: crypto.randomUUID(),
    senderId: client.id,
    nickname: client.nickname,
    text,
    createdAt: new Date(now).toISOString()
  };

  room.history.push(message);
  if (room.history.length > MAX_HISTORY) {
    room.history.splice(0, room.history.length - MAX_HISTORY);
  }
  totalMessages += 1;

  broadcast({ type: 'message', message });
}

function leaveRoom(client) {
  if (!client.joined) return;
  client.joined = false;
  room.clients.delete(client);

  broadcast({
    type: 'system',
    message: {
      id: crypto.randomUUID(),
      system: true,
      text: `${client.nickname}님이 나갔습니다.`,
      createdAt: new Date().toISOString()
    }
  });
  broadcastPresence();
}

wss.on('connection', (ws) => {
  const client = {
    ws,
    id: null,
    nickname: null,
    joined: false,
    isAlive: true,
    recentMessages: []
  };

  ws.on('pong', () => {
    client.isAlive = true;
  });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch (_) {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    switch (msg.type) {
      case 'join':
        handleJoin(client, msg);
        break;
      case 'message':
        handleChatMessage(client, msg);
        break;
      case 'leave':
        leaveRoom(client);
        closeSocketSoon(ws, 1000, 'leave');
        break;
      default:
        break;
    }
  });

  ws.on('close', () => {
    leaveRoom(client);
  });

  ws.on('error', () => {
    try {
      ws.terminate();
    } catch (_) {}
  });
});

// Drop dead connections so participant counts stay accurate.
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    const client = Array.from(room.clients).find((c) => c.ws === ws);
    if (client) {
      if (client.isAlive === false) {
        ws.terminate();
        continue;
      }
      client.isAlive = false;
    }
    try {
      ws.ping();
    } catch (_) {}
  }
}, 30000);

server.listen(PORT, () => {
  console.log(`render-web-server chat listening on port ${PORT}`);
});

function shutdown() {
  clearInterval(heartbeat);
  for (const ws of wss.clients) {
    try {
      ws.close(1001, 'server shutting down');
    } catch (_) {}
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
