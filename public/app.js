'use strict';

(function () {
  // -------------------------------------------------------------------------
  // Elements
  // -------------------------------------------------------------------------
  const els = {
    entryView: document.getElementById('entry-view'),
    entryForm: document.getElementById('entry-form'),
    passwordInput: document.getElementById('password-input'),
    togglePassword: document.getElementById('toggle-password'),
    nicknameInput: document.getElementById('nickname-input'),
    entryError: document.getElementById('entry-error'),
    enterBtn: document.getElementById('enter-btn'),
    enterBtnLabel: document.getElementById('enter-btn-label'),
    enterSpinner: document.getElementById('enter-spinner'),

    chatView: document.getElementById('chat-view'),
    participantCount: document.getElementById('participant-count'),
    presencePill: document.getElementById('presence-pill'),
    participantsPanel: document.getElementById('participants-panel'),
    participantsList: document.getElementById('participants-list'),
    leaveBtn: document.getElementById('leave-btn'),

    connectionBanner: document.getElementById('connection-banner'),
    connectionText: document.getElementById('connection-text'),
    reconnectBtn: document.getElementById('reconnect-btn'),

    messages: document.getElementById('messages'),
    newMessagePill: document.getElementById('new-message-pill'),

    composer: document.getElementById('composer'),
    messageInput: document.getElementById('message-input'),
    sendBtn: document.getElementById('send-btn'),
    charCount: document.getElementById('char-count')
  };

  // -------------------------------------------------------------------------
  // State (password stays in memory only, never in storage)
  // -------------------------------------------------------------------------
  const state = {
    ws: null,
    session: null, // { password, nickname }
    you: null, // { id, nickname }
    joined: false,
    joining: false,
    intentionalClose: false,
    lastRenderKey: null, // date key for divider
    lastSenderId: null,
    lastMessageAt: 0,
    hasMessages: false
  };

  const AVATAR_COLORS = [
    'linear-gradient(135deg,#7c6cff,#a78bfa)',
    'linear-gradient(135deg,#f97316,#fb923c)',
    'linear-gradient(135deg,#0ea5e9,#38bdf8)',
    'linear-gradient(135deg,#10b981,#34d399)',
    'linear-gradient(135deg,#ec4899,#f472b6)',
    'linear-gradient(135deg,#eab308,#facc15)',
    'linear-gradient(135deg,#8b5cf6,#d946ef)',
    'linear-gradient(135deg,#ef4444,#f87171)'
  ];

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function dateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function formatDateDivider(date) {
    const weekdays = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${weekdays[date.getDay()]}`;
  }

  function formatTime(date) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function avatarColor(seed) {
    let hash = 0;
    const str = String(seed || '');
    for (let i = 0; i < str.length; i += 1) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  }

  function initialOf(name) {
    const trimmed = String(name || '').trim();
    return trimmed ? Array.from(trimmed)[0].toUpperCase() : '?';
  }

  function isNearBottom() {
    const el = els.messages;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  }

  function scrollToBottom(smooth) {
    const el = els.messages;
    if (smooth && 'scrollTo' in el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }

  function showEntryError(message) {
    els.entryError.textContent = message;
    els.entryError.hidden = false;
  }

  function clearEntryError() {
    els.entryError.hidden = true;
    els.entryError.textContent = '';
  }

  function setJoiningUi(joining) {
    state.joining = joining;
    els.enterBtn.disabled = joining;
    els.enterSpinner.hidden = !joining;
    els.enterBtnLabel.textContent = joining ? '들어가는 중…' : '입장하기';
  }

  function showEntryView() {
    els.chatView.hidden = true;
    els.entryView.hidden = false;
    els.participantsPanel.hidden = true;
    els.presencePill.setAttribute('aria-expanded', 'false');
    els.connectionBanner.hidden = true;
    els.passwordInput.value = '';
    document.title = '수다방 · 비밀번호 실시간 채팅';
    window.setTimeout(() => {
      try { els.passwordInput.focus(); } catch (_) {}
    }, 30);
  }

  function showChatView() {
    els.entryView.hidden = true;
    els.chatView.hidden = false;
    document.title = '수다방 · 실시간 채팅 중';
    window.setTimeout(() => {
      try { els.messageInput.focus(); } catch (_) {}
    }, 30);
  }

  function clearMessages() {
    els.messages.textContent = '';
    state.lastRenderKey = null;
    state.lastSenderId = null;
    state.lastMessageAt = 0;
    state.hasMessages = false;
  }

  function ensureNotEmpty() {
    const empty = els.messages.querySelector('.empty-state');
    if (empty) empty.remove();
  }

  function showEmptyState() {
    if (state.hasMessages) return;
    if (els.messages.querySelector('.empty-state')) return;
    const wrap = document.createElement('div');
    wrap.className = 'empty-state';
    const emoji = document.createElement('span');
    emoji.className = 'empty-emoji';
    emoji.textContent = '👋';
    const p = document.createElement('p');
    p.textContent = '아직 메시지가 없어요.\n첫 번째 인사를 건네 보세요!';
    p.style.whiteSpace = 'pre-line';
    wrap.appendChild(emoji);
    wrap.appendChild(p);
    els.messages.appendChild(wrap);
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------
  function appendDateDividerIfNeeded(date) {
    const key = dateKey(date);
    if (key === state.lastRenderKey) return;
    state.lastRenderKey = key;
    state.lastSenderId = null;
    state.lastMessageAt = 0;

    const divider = document.createElement('div');
    divider.className = 'date-divider';
    divider.textContent = formatDateDivider(date);
    els.messages.appendChild(divider);
  }

  function appendSystemNotice(text, createdAt) {
    const nearBottom = isNearBottom();
    ensureNotEmpty();
    const el = document.createElement('div');
    el.className = 'system-notice';
    el.textContent = text;
    els.messages.appendChild(el);
    state.lastSenderId = null;
    state.lastMessageAt = 0;

    if (nearBottom || !state.hasMessages) {
      scrollToBottom(false);
    } else {
      els.newMessagePill.hidden = false;
    }
    return el;
  }

  function appendChatMessage(msg) {
    const date = new Date(msg.createdAt || Date.now());
    const mine = Boolean(state.you && msg.senderId === state.you.id);
    const isGrouped =
      !mine &&
      state.lastSenderId === msg.senderId &&
      date.getTime() - state.lastMessageAt < 2 * 60 * 1000 &&
      dateKey(date) === state.lastRenderKey;

    const nearBottom = isNearBottom();
    ensureNotEmpty();
    appendDateDividerIfNeeded(date);

    const row = document.createElement('div');
    row.className = 'msg-row' + (mine ? ' mine' : '') + (isGrouped ? ' grouped' : '');

    if (!mine) {
      const avatar = document.createElement('span');
      avatar.className = 'avatar';
      avatar.style.background = avatarColor(msg.senderId || msg.nickname);
      avatar.textContent = initialOf(msg.nickname);
      avatar.setAttribute('aria-hidden', 'true');
      row.appendChild(avatar);
    }

    const body = document.createElement('div');
    body.className = 'msg-body';

    if (!mine) {
      const sender = document.createElement('span');
      sender.className = 'msg-sender';
      sender.textContent = msg.nickname || '익명';
      body.appendChild(sender);
    }

    const line = document.createElement('div');
    line.className = 'msg-bubble-line';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = msg.text;

    const time = document.createElement('span');
    time.className = 'msg-time';
    time.textContent = formatTime(date);

    line.appendChild(bubble);
    line.appendChild(time);
    body.appendChild(line);
    row.appendChild(body);
    els.messages.appendChild(row);

    state.lastSenderId = msg.senderId || null;
    state.lastMessageAt = date.getTime();
    state.hasMessages = true;

    if (mine || nearBottom) {
      els.newMessagePill.hidden = true;
      scrollToBottom(false);
    } else {
      els.newMessagePill.hidden = false;
    }
  }

  function renderHistory(history) {
    clearMessages();
    if (Array.isArray(history)) {
      for (const msg of history) appendChatMessage(msg);
    }
    state.lastRenderKey = null;
    if (!state.hasMessages) {
      showEmptyState();
    } else {
      scrollToBottom(false);
    }
  }

  function updatePresence(payload) {
    const count = typeof payload.count === 'number'
      ? payload.count
      : Array.isArray(payload.participants) ? payload.participants.length : 0;
    els.participantCount.textContent = `${count}명 접속 중`;

    const list = Array.isArray(payload.participants) ? payload.participants : [];
    els.participantsList.textContent = '';
    for (const p of list) {
      const li = document.createElement('li');
      const isMe = state.you && p.id === state.you.id;
      li.textContent = isMe ? `${p.nickname} (나)` : p.nickname;
      if (isMe) li.className = 'me';
      els.participantsList.appendChild(li);
    }

    if (!els.participantsPanel.hidden) {
      // keep panel fresh; if it becomes empty it will simply show nothing
    }
  }

  // -------------------------------------------------------------------------
  // WebSocket
  // -------------------------------------------------------------------------
  function wsUrl() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  function closeSocket() {
    if (!state.ws) return;
    const ws = state.ws;
    state.ws = null;
    ws.onopen = null;
    ws.onmessage = null;
    ws.onclose = null;
    ws.onerror = null;
    try { ws.close(); } catch (_) {}
  }

  function connect(session) {
    closeSocket();
    state.session = session;
    state.intentionalClose = false;
    setJoiningUi(true);
    els.connectionBanner.hidden = true;

    let ws;
    try {
      ws = new WebSocket(wsUrl());
    } catch (_) {
      setJoiningUi(false);
      handleConnectFailure('연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }
    state.ws = ws;
    let joinRejected = false;

    ws.onopen = () => {
      if (state.ws !== ws) return;
      ws.send(JSON.stringify({
        type: 'join',
        password: session.password,
        nickname: session.nickname
      }));
    };

    ws.onmessage = (event) => {
      if (state.ws !== ws) return;
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch (_) {
        return;
      }
      if (!msg || typeof msg !== 'object') return;

      switch (msg.type) {
        case 'joined': {
          state.you = msg.you || null;
          state.joined = true;
          setJoiningUi(false);
          clearEntryError();
          els.passwordInput.value = '';
          updatePresence(msg);
          showChatView();
          renderHistory(msg.history || []);
          els.composer.reset();
          updateCharCount();
          els.sendBtn.disabled = false;
          els.messageInput.disabled = false;
          break;
        }
        case 'join-error': {
          joinRejected = true;
          state.joined = false;
          state.session = null;
          setJoiningUi(false);
          showEntryError(msg.message || '비밀번호가 올바르지 않습니다.');
          els.passwordInput.classList.remove('shake');
          // force reflow to replay animation
          void els.passwordInput.offsetWidth;
          els.passwordInput.classList.add('shake');
          els.passwordInput.focus();
          els.passwordInput.select();
          closeSocket();
          break;
        }
        case 'message': {
          if (msg.message) appendChatMessage(msg.message);
          break;
        }
        case 'system': {
          if (msg.message && msg.message.text) {
            appendSystemNotice(msg.message.text, msg.message.createdAt);
          }
          break;
        }
        case 'presence': {
          updatePresence(msg);
          break;
        }
        case 'error': {
          appendSystemNotice(msg.message || '문제가 발생했습니다.');
          break;
        }
        default:
          break;
      }
    };

    ws.onerror = () => {
      // onclose will follow and handle the UI.
    };

    ws.onclose = (event) => {
      if (state.ws !== ws) return;
      state.ws = null;
      if (joinRejected) return;
      if (state.intentionalClose) return;
      setJoiningUi(false);
      if (state.joined) {
        handleConnectFailure('연결이 끊어졌습니다. 다시 연결해 주세요.');
      } else {
        handleConnectFailure('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
      }
    };
  }

  function handleConnectFailure(message) {
    if (state.joined) {
      els.connectionText.textContent = message;
      els.connectionBanner.hidden = false;
      els.sendBtn.disabled = true;
      els.messageInput.disabled = true;
    } else {
      showEntryError(message);
    }
  }

  function sendMessage() {
    const text = els.messageInput.value.trim();
    if (!text) return;
    if (!state.joined || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    if (text.length > 500) {
      appendSystemNotice('메시지는 500자 이하로 입력해 주세요.');
      return;
    }
    state.ws.send(JSON.stringify({ type: 'message', text }));
    els.messageInput.value = '';
    updateCharCount();
    els.messageInput.focus();
  }

  function leaveChat() {
    state.intentionalClose = true;
    state.joined = false;
    state.you = null;
    state.session = null;
    // Tell the server explicitly so the leave notice/presence update is instant
    // even when a proxy delays the WebSocket close frame.
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      try { state.ws.send(JSON.stringify({ type: 'leave' })); } catch (_) {}
    }
    closeSocket();
    els.sendBtn.disabled = false;
    els.messageInput.disabled = false;
    els.composer.reset();
    updateCharCount();
    setJoiningUi(false);
    clearMessages();
    clearEntryError();
    els.participantsList.textContent = '';
    els.participantCount.textContent = '1명 접속 중';
    showEntryView();
  }

  function reconnect() {
    if (!state.session) {
      leaveChat();
      return;
    }
    els.connectionBanner.hidden = true;
    connect(state.session);
  }

  function updateCharCount() {
    const len = els.messageInput.value.length;
    els.charCount.textContent = `${len} / 500`;
  }

  // -------------------------------------------------------------------------
  // Event wiring
  // -------------------------------------------------------------------------
  els.entryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.joining) return;
    clearEntryError();

    const password = els.passwordInput.value.trim();
    const nickname = els.nicknameInput.value.trim();

    if (!password) {
      showEntryError('비밀번호를 입력해 주세요.');
      els.passwordInput.focus();
      return;
    }
    connect({ password, nickname });
  });

  els.togglePassword.addEventListener('click', () => {
    const isPassword = els.passwordInput.type === 'password';
    els.passwordInput.type = isPassword ? 'text' : 'password';
    els.togglePassword.textContent = isPassword ? '🙈' : '👁️';
    els.togglePassword.setAttribute('aria-label', isPassword ? '비밀번호 숨기기' : '비밀번호 보기');
    els.togglePassword.title = isPassword ? '비밀번호 숨기기' : '비밀번호 보기';
    els.passwordInput.focus();
  });

  els.composer.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage();
  });

  els.messageInput.addEventListener('input', updateCharCount);

  els.leaveBtn.addEventListener('click', leaveChat);
  els.reconnectBtn.addEventListener('click', reconnect);

  els.presencePill.addEventListener('click', () => {
    const open = els.participantsPanel.hidden;
    els.participantsPanel.hidden = !open;
    els.presencePill.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  els.newMessagePill.addEventListener('click', () => {
    els.newMessagePill.hidden = true;
    scrollToBottom(true);
  });

  els.messages.addEventListener('scroll', () => {
    if (isNearBottom()) els.newMessagePill.hidden = true;
  });

  window.addEventListener('beforeunload', () => {
    state.intentionalClose = true;
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      try { state.ws.send(JSON.stringify({ type: 'leave' })); } catch (_) {}
    }
    closeSocket();
  });

  // Initial state
  showEntryView();
})();
