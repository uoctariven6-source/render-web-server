/* 수다방 서비스 워커 (PWA + Web Push) v3.7.0
 * - install/activate: 새 버전을 바로 활성화하고 열린 탭을 즉시 제어 (clients.claim)
 * - push: 서버가 보낸 JSON 페이로드로 상단(heads-up) 알림 표시
 * - notificationclick: 열린 탭이 있으면 포커스 + 해당 방으로 이동 메시지, 없으면 /?room=... 열기
 * - message: 페이지에서 { type: 'skip-waiting' } 요청 시 대기 없이 활성화
 */
const SW_VERSION = '3.7.0';
const DEFAULT_ICON = '/icons/icon-192.png';
const DEFAULT_BADGE = '/icons/badge-72.png';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      if (self.registration && self.registration.navigationPreload && self.registration.navigationPreload.disable) {
        // no-op: navigation preload is not used; keep activation fast
      }
    } catch (_) { /* ignore */ }
    await self.clients.claim();
  })());
});

// A lightweight fetch listener keeps the app installable on browsers that still
// require one. It never intercepts requests, so the app stays network-first.
self.addEventListener('fetch', (event) => {
  // Intentionally empty: the browser performs the request as usual.
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'skip-waiting' && self.skipWaiting) {
    self.skipWaiting();
  }
});

function normalizeRoomId(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (value.toLowerCase() === 'free') return 'free';
  const upper = value.toUpperCase();
  return /^[A-Z0-9]{6}$/.test(upper) ? upper : 'free';
}

function urlForRoom(roomId, given) {
  if (typeof given === 'string' && given) {
    try {
      const u = new URL(given, self.location.origin);
      if (u.origin === self.location.origin) return u.href;
    } catch (_) { /* fall through */ }
  }
  return `${self.location.origin}/?room=${encodeURIComponent(roomId)}`;
}

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    if (event.data) {
      try { payload = event.data.json(); } catch (_) { payload = { body: event.data.text() }; }
    }
  } catch (_) { payload = {}; }
  if (!payload || typeof payload !== 'object') payload = {};

  const roomId = normalizeRoomId(payload.roomId || payload.room || payload.data && payload.data.roomId);
  const title = typeof payload.title === 'string' && payload.title ? payload.title : '수다방';
  const body = typeof payload.body === 'string' && payload.body ? payload.body : '새 메시지가 도착했어요.';
  const url = urlForRoom(roomId, payload.url || (payload.data && payload.data.url));
  const icon = typeof payload.icon === 'string' && payload.icon ? payload.icon : DEFAULT_ICON;
  const badge = typeof payload.badge === 'string' && payload.badge ? payload.badge : DEFAULT_BADGE;
  const tag = typeof payload.tag === 'string' && payload.tag ? payload.tag : `sudabang-${roomId}`;
  const vibrate = Array.isArray(payload.vibrate) && payload.vibrate.length ? payload.vibrate : [90, 50, 90];

  const options = {
    body,
    icon,
    badge,
    tag,
    renotify: true,
    vibrate,
    requireInteraction: false,
    silent: false,
    data: {
      roomId,
      url,
      roomName: payload.roomName || '',
      sender: payload.sender || '',
      senderId: payload.senderId || null,
      seq: payload.seq || 0,
      createdAt: payload.createdAt || new Date().toISOString(),
      swVersion: SW_VERSION
    }
  };

  event.waitUntil(Promise.resolve().then(() => self.registration.showNotification(title, options)));
});

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  try { notification.close(); } catch (_) { /* ignore */ }
  const data = (notification && notification.data) || {};
  const roomId = normalizeRoomId(data.roomId);
  const targetUrl = urlForRoom(roomId, data.url);

  event.waitUntil((async () => {
    let clientList = [];
    try {
      clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    } catch (_) { clientList = []; }
    const sameOrigin = [];
    for (const client of clientList) {
      try {
        const u = new URL(client.url);
        if (u.origin === self.location.origin) sameOrigin.push(client);
      } catch (_) { /* ignore */ }
    }
    // Prefer a tab that already shows the same room.
    sameOrigin.sort((a, b) => {
      const aMatch = (() => { try { return new URL(a.url).searchParams.get('room') === roomId ? 1 : 0; } catch (_) { return 0; } })();
      const bMatch = (() => { try { return new URL(b.url).searchParams.get('room') === roomId ? 1 : 0; } catch (_) { return 0; } })();
      return bMatch - aMatch;
    });
    for (const client of sameOrigin) {
      try {
        if (typeof client.postMessage === 'function') {
          client.postMessage({ type: 'sudabang-open-room', roomId, url: targetUrl });
        }
      } catch (_) { /* ignore */ }
      try {
        if (typeof client.focus === 'function') {
          const focused = await client.focus();
          if (focused) return;
        }
      } catch (_) { /* try navigate */ }
      try {
        if (typeof client.navigate === 'function') {
          await client.navigate(targetUrl);
          if (typeof client.focus === 'function') await client.focus();
          return;
        }
      } catch (_) { /* fall through to openWindow */ }
      return;
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  })());
});
