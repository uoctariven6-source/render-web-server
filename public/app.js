'use strict';

const els = {
  pill: document.getElementById('live-pill'),
  liveLabel: document.getElementById('live-label'),
  statState: document.getElementById('stat-state'),
  statUptime: document.getElementById('stat-uptime'),
  statStarted: document.getElementById('stat-started'),
  statRequests: document.getElementById('stat-requests'),
  statNotes: document.getElementById('stat-notes'),
  statNode: document.getElementById('stat-node'),
  list: document.getElementById('note-list'),
  form: document.getElementById('note-form'),
  author: document.getElementById('note-author'),
  text: document.getElementById('note-text'),
  submit: document.getElementById('submit-btn'),
  error: document.getElementById('form-error'),
  charCount: document.getElementById('char-count'),
  refresh: document.getElementById('refresh-btn')
};

function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return `${h}시간 ${m}분`;
  if (m > 0) return `${m}분 ${sec}초`;
  return `${sec}초`;
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString('ko-KR', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  } catch (_) {
    return iso;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function loadStatus() {
  try {
    const res = await fetch('/api/status', { cache: 'no-store' });
    if (!res.ok) throw new Error('status ' + res.status);
    const data = await res.json();

    els.pill.classList.remove('offline');
    els.pill.classList.add('online');
    els.liveLabel.textContent = '서버 온라인';
    els.statState.textContent = data.ok ? '정상 ✅' : '확인 필요';
    els.statNode.textContent = `Node.js ${data.nodeVersion}`;
    els.statUptime.textContent = formatDuration(data.uptimeSeconds);
    els.statStarted.textContent = `시작: ${formatTime(data.startedAt)}`;
    els.statRequests.textContent = String(data.requestCount);
    els.statNotes.textContent = String(data.noteCount);
  } catch (err) {
    els.pill.classList.remove('online');
    els.pill.classList.add('offline');
    els.liveLabel.textContent = '서버 연결 불가';
    els.statState.textContent = '오프라인';
  }
}

async function loadNotes() {
  try {
    const res = await fetch('/api/notes', { cache: 'no-store' });
    if (!res.ok) throw new Error('status ' + res.status);
    const data = await res.json();
    renderNotes(data.notes || []);
    els.statNotes.textContent = String((data.notes || []).length);
  } catch (err) {
    els.list.innerHTML = '<li class="note empty">메모를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</li>';
  }
}

function renderNotes(notes) {
  if (!notes.length) {
    els.list.innerHTML = '<li class="note empty">아직 메모가 없어요. 첫 번째 메모를 남겨 보세요!</li>';
    return;
  }
  els.list.innerHTML = notes
    .map(
      (n) => `
      <li class="note">
        <div class="note-meta">
          <span class="note-author">${escapeHtml(n.author || '익명')}</span>
          <span>${escapeHtml(formatTime(n.createdAt))}</span>
          <button class="note-del" type="button" data-id="${escapeHtml(n.id)}" title="삭제">삭제</button>
        </div>
        <div class="note-text">${escapeHtml(n.text)}</div>
      </li>`
    )
    .join('');
}

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.error.hidden = true;

  const text = els.text.value.trim();
  const author = els.author.value.trim();
  if (!text) {
    els.error.textContent = '메모 내용을 입력해 주세요.';
    els.error.hidden = false;
    return;
  }

  els.submit.disabled = true;
  els.submit.textContent = '저장 중…';
  try {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, text })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || '메모를 저장하지 못했어요.');

    els.text.value = '';
    els.charCount.textContent = '0 / 300';
    await Promise.all([loadNotes(), loadStatus()]);
  } catch (err) {
    els.error.textContent = err.message || '메모를 저장하지 못했어요.';
    els.error.hidden = false;
  } finally {
    els.submit.disabled = false;
    els.submit.textContent = '메모 등록';
  }
});

els.list.addEventListener('click', async (e) => {
  const btn = e.target.closest('.note-del');
  if (!btn) return;
  const id = btn.dataset.id;
  btn.disabled = true;
  try {
    const res = await fetch(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 404) throw new Error('삭제 실패');
    await Promise.all([loadNotes(), loadStatus()]);
  } catch (_) {
    btn.disabled = false;
  }
});

els.text.addEventListener('input', () => {
  els.charCount.textContent = `${els.text.value.length} / 300`;
});

els.refresh.addEventListener('click', () => {
  loadStatus();
  loadNotes();
});

document.getElementById('year').textContent = String(new Date().getFullYear());

loadStatus();
loadNotes();
// Keep the uptime / request counters fresh while the page is open.
setInterval(loadStatus, 15000);
