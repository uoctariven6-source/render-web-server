'use strict';

(function () {
  // -------------------------------------------------------------------------
  // Elements
  // -------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const els = {
    // home
    homeView: $('home-view'),
    globalNickname: $('global-nickname'),
    homeAvatarBtn: $('home-avatar-btn'),
    homeAvatarPreview: $('home-avatar-preview'),
    openProfileBtn: $('open-profile-btn'),
    createdBanner: $('created-banner'),
    createdName: $('created-name'),
    createdCode: $('created-code'),
    createdCopyBtn: $('created-copy-btn'),
    freeEnterBtn: $('free-enter-btn'),
    freeError: $('free-error'),
    teamJoinForm: $('team-join-form'),
    teamCodeInput: $('team-code-input'),
    teamJoinBtn: $('team-join-btn'),
    teamJoinError: $('team-join-error'),
    openCreateBtn: $('open-create-btn'),

    // chat
    chatView: $('chat-view'),
    chatShell: $('chat-shell'),
    chatRoomTitle: $('chat-room-title'),
    chatRoomTag: $('chat-room-tag'),
    presencePill: $('presence-pill'),
    participantCount: $('participant-count'),
    chatProfileBtn: $('chat-profile-btn'),
    chatAvatarPreview: $('chat-avatar-preview'),
    roomCodeChip: $('room-code-chip'),
    leaveBtn: $('leave-btn'),
    leaveBtnText: $('leave-btn-text'),
    infoPanel: $('room-info-panel'),
    roomInfoDesc: $('room-info-desc'),
    roomInfoMeta: $('room-info-meta'),
    participantsList: $('participants-list'),
    noticeBar: $('notice-bar'),
    noticeText: $('notice-text'),
    connectionBanner: $('connection-banner'),
    connectionText: $('connection-text'),
    reconnectBtn: $('reconnect-btn'),
    messagesWrap: $('messages-wrap'),
    messages: $('messages'),
    newMessagePill: $('new-message-pill'),

    composer: $('composer'),
    messageInput: $('message-input'),
    sendBtn: $('send-btn'),
    charCount: $('char-count'),
    emoticonBtn: $('emoticon-btn'),
    emoticonPicker: $('emoticon-picker'),
    pickerTabs: $('picker-tabs'),
    pickerGrid: $('picker-grid'),
    pickerClose: $('picker-close'),
    pickerHint: $('picker-hint'),
    pickerSendBtn: $('picker-send-btn'),

    // create modal
    createModal: $('create-modal'),
    createCloseBtn: $('create-close-btn'),
    createCancelBtn: $('create-cancel-btn'),
    createForm: $('create-form'),
    createName: $('create-name'),
    createDesc: $('create-desc'),
    wallpaperGrid: $('wallpaper-grid'),
    customColor: $('custom-color'),
    customImage: $('custom-image'),
    createNotice: $('create-notice'),
    createMax: $('create-max'),
    createTag: $('create-tag'),
    createJoinLeave: $('create-joinleave'),
    createError: $('create-error'),
    createSubmitBtn: $('create-submit-btn'),
    createSubmitLabel: $('create-submit-label'),
    createSpinner: $('create-spinner'),
    createSuccess: $('create-success'),
    successRoomName: $('success-room-name'),
    successCode: $('success-code'),
    copyCodeBtn: $('copy-code-btn'),
    successCloseBtn: $('success-close-btn'),
    successEnterBtn: $('success-enter-btn'),

    // profile modal
    profileModal: $('profile-modal'),
    profileCloseBtn: $('profile-close-btn'),
    profilePreview: $('profile-preview'),
    profilePreviewName: $('profile-preview-name'),
    avatarGrid: $('avatar-grid'),
    profileUploadBtn: $('profile-upload-btn'),
    profileUploadName: $('profile-upload-name'),
    profileFileInput: $('profile-file-input'),
    profileUrl: $('profile-url'),
    profileError: $('profile-error'),
    profileResetBtn: $('profile-reset-btn'),
    profileCancelBtn: $('profile-cancel-btn'),
    profileSaveBtn: $('profile-save-btn'),

    // leave modal
    leaveModal: $('leave-modal'),
    leaveCancelX: $('leave-cancel-x'),
    leaveCancelBtn: $('leave-cancel-btn'),
    leaveConfirmBtn: $('leave-confirm-btn'),

    toast: $('toast')
  };

  // -------------------------------------------------------------------------
  // Static metadata (mirrored on the server for validation)
  // -------------------------------------------------------------------------
  const WALLPAPER_PRESETS = [
    { id: 'white', label: '기본 화이트', css: '#FFFFFF' },
    { id: 'cream', label: '따뜻한 미색', css: '#FAF6EC' },
    { id: 'mint', label: '소프트 민트', css: '#EEF7F2' },
    { id: 'sky', label: '스카이 블루', css: '#EEF5FC' },
    { id: 'dark', label: '다크 슬레이트', css: '#1E2330' },
    { id: 'dots', label: '은은한 도트', css: 'radial-gradient(#C9D0DB 1.2px, transparent 1.4px) 0 0 / 12px 12px, #F7F8FA' },
    {
      id: 'grid',
      label: '은은한 격자',
      css: 'linear-gradient(#DDE2EA 1px, transparent 1px) 0 0 / 14px 14px, linear-gradient(90deg, #DDE2EA 1px, transparent 1px) 0 0 / 14px 14px, #F7F8FA'
    }
  ];

  const WALLPAPER_CLASSES = [
    'theme-white', 'theme-cream', 'theme-mint', 'theme-sky', 'theme-dark',
    'theme-dots', 'theme-grid', 'theme-color', 'theme-image', 'theme-dark-mode'
  ];

  const AVATAR_PRESETS = [
    { id: 'cat', emoji: '🐱', bg: '#FEF3C7' },
    { id: 'dog', emoji: '🐶', bg: '#FDE7CF' },
    { id: 'fox', emoji: '🦊', bg: '#FDE2D2' },
    { id: 'bear', emoji: '🐻', bg: '#E9DCCF' },
    { id: 'rabbit', emoji: '🐰', bg: '#FCE7F3' },
    { id: 'panda', emoji: '🐼', bg: '#E5E7EB' },
    { id: 'lion', emoji: '🦁', bg: '#FEF0C7' },
    { id: 'frog', emoji: '🐸', bg: '#DCFCE7' },
    { id: 'star', emoji: '⭐', bg: '#FEF9C3' },
    { id: 'coffee', emoji: '☕', bg: '#F1E4D8' },
    { id: 'game', emoji: '🎮', bg: '#DBEAFE' },
    { id: 'book', emoji: '📚', bg: '#E0E7FF' }
  ];

  const AVATAR_COLORS = [
    '#3B82F6', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6',
    '#EF4444', '#0EA5E9', '#F97316', '#14B8A6', '#6366F1'
  ];

  const EMOTICON_CATEGORIES = [
    {
      id: 'face',
      label: '표정',
      type: 'emoji',
      items: [
        '😀', '😄', '😁', '😂', '🤣', '😊', '😍', '🥰', '😎', '🤔',
        '😅', '🥲', '😭', '😡', '😱', '🙄', '😴', '🤗', '🤭', '😏',
        '🥳', '😳', '😬', '😇', '🫠', '😌', '🧐', '🥺', '😤', '🤯'
      ]
    },
    {
      id: 'gesture',
      label: '손짓·반응',
      type: 'emoji',
      items: [
        '👍', '👎', '👏', '🙌', '🙏', '🤝', '💪', '✌️', '👌', '👋',
        '🫶', '🤟', '👀', '🫡', '🙇', '🙋', '🙆', '🤦', '🤷', '💯',
        '🔥', '🎉', '🎊', '✨', '⭐', '🌟', '💬', '💡', '⏰', '☕'
      ]
    },
    {
      id: 'symbol',
      label: '하트·기호',
      type: 'emoji',
      items: [
        '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💖', '💘',
        '💕', '✅', '❌', '⭕', '❗', '❓', '💤', '🎵', '🎶', '🍀',
        '🌈', '☀️', '🌙', '🍕', '🍰', '🍜', '⚽', '🏀', '🎂', '🎁'
      ]
    },
    {
      id: 'kaomoji',
      label: '카오모지',
      type: 'kaomoji',
      items: [
        '(｡•̀ᴗ-)✧', '(๑˃̵ᴗ˂̵)و', '(≧▽≦)', '(⁄ ⁄•⁄ω⁄•⁄ ⁄)', '(╥﹏╥)',
        '(＾▽＾)/', '(•̀ᴗ•́)و', '(¬‿¬)', '(￣▽￣)ノ', '(｡>﹏<｡)',
        '(o^^o)', '(・ω・)ノ', '(๑•̀ㅂ•́)و✧', '(づ｡◕‿‿◕｡)づ', '(｡･д･)ﾉ',
        '(〃ω〃)', '(￣ー￣)', '(๑╹◡╹)ﾉ', '(╯°□°)╯︵ ┻━┻', '¯\\_(ツ)_/¯',
        '(´・ω・`)', '(´｡• ᵕ •｡`)', '♡( ◡‿◡ )'
      ]
    }
  ];

  // -------------------------------------------------------------------------
  // State — kept in memory only. Team room access is never stored in
  // localStorage/sessionStorage, so leaving a team room always requires the
  // 6-character code again.
  // -------------------------------------------------------------------------
  const state = {
    ws: null,
    session: null, // { roomKey: 'free' | CODE, nickname, avatar }
    joinSource: 'free', // 'free' | 'team'
    you: null, // { id, nickname, avatar }
    joined: false,
    joining: false,
    intentionalClose: false,
    room: null, // public room info from server
    avatar: null, // current profile photo selection (null = default initial)
    lastRenderKey: null,
    lastSenderId: null,
    lastMessageAt: 0,
    hasMessages: false,
    pickerCategory: 0,
    pickedEmoticon: null,
    lastInsert: null,
    createdRoom: null,
    creating: false,
    selectedPreset: 'white',
    customColorTouched: false,
    profileDraft: null,
    toastTimer: null
  };

  // -------------------------------------------------------------------------
  // Small helpers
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

  function initialOf(name) {
    const trimmed = String(name || '').trim();
    return trimmed ? Array.from(trimmed)[0].toUpperCase() : '?';
  }

  function avatarColor(seed) {
    let hash = 0;
    const str = String(seed || '');
    for (let i = 0; i < str.length; i += 1) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  }

  function isDarkColor(hex) {
    const h = String(hex || '').replace('#', '');
    if (h.length !== 6) return false;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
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

  function shake(el) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  function getNickname() {
    return els.globalNickname.value.trim();
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      /* fall through to legacy copy */
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  // -------------------------------------------------------------------------
  // Avatars
  // -------------------------------------------------------------------------
  function fillAvatar(node, avatar, name, seed) {
    if (!node) return;
    node.textContent = '';
    node.style.background = '';
    node.classList.remove('avatar-img');
    node.removeAttribute('title');

    if (avatar && avatar.type === 'image' && typeof avatar.value === 'string' && avatar.value) {
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.src = avatar.value;
      img.addEventListener('error', () => {
        fillInitialAvatar(node, name, seed);
      });
      node.appendChild(img);
      node.style.background = '#E5E7EB';
      node.classList.add('avatar-img');
      node.title = name ? String(name) : '';
      return;
    }

    if (avatar && avatar.type === 'preset') {
      const preset = AVATAR_PRESETS.find((p) => p.id === avatar.id);
      if (preset) {
        node.textContent = preset.emoji;
        node.style.background = preset.bg;
        if (name) node.title = String(name);
        return;
      }
    }

    fillInitialAvatar(node, name, seed);
  }

  function fillInitialAvatar(node, name, seed) {
    node.textContent = initialOf(name);
    node.style.background = avatarColor(seed || name);
    node.classList.remove('avatar-img');
    if (name) node.title = String(name);
  }

  function refreshOwnAvatar() {
    const nick = state.you ? state.you.nickname : getNickname();
    fillAvatar(els.homeAvatarPreview, state.avatar, getNickname() || '나', 'home-avatar');
    fillAvatar(els.chatAvatarPreview, state.avatar, nick || '나', state.you ? state.you.id : 'me');
    if (!els.profileModal.hidden) updateProfilePreview();
  }

  function updateAvatarsInMessages(userId, avatar, nickname) {
    if (!userId) return;
    const rows = els.messages.querySelectorAll('.msg-row');
    for (const row of rows) {
      if (row.dataset.senderId !== userId) continue;
      const av = row.querySelector('.avatar');
      if (av) fillAvatar(av, avatar, nickname, userId);
    }
  }

  // -------------------------------------------------------------------------
  // Profile photo modal
  // -------------------------------------------------------------------------
  function clearProfileError() {
    els.profileError.hidden = true;
    els.profileError.textContent = '';
  }

  function showProfileError(message) {
    els.profileError.textContent = message;
    els.profileError.hidden = false;
  }

  function profileName() {
    return state.you ? state.you.nickname : (getNickname() || '나');
  }

  function updateProfilePreview() {
    fillAvatar(els.profilePreview, state.profileDraft, profileName(), 'profile-preview');
    els.profilePreviewName.textContent = profileName();
  }

  function buildAvatarGrid() {
    els.avatarGrid.textContent = '';
    const draft = state.profileDraft;

    // default initial avatar tile
    const defaultTile = document.createElement('button');
    defaultTile.type = 'button';
    defaultTile.className = 'avatar-tile' + (draft === null ? ' selected' : '');
    defaultTile.setAttribute('role', 'radio');
    defaultTile.setAttribute('aria-checked', draft === null ? 'true' : 'false');
    defaultTile.setAttribute('aria-label', '기본 아바타 (이름 이니셜)');
    defaultTile.title = '기본 아바타';
    const defaultAvatar = document.createElement('span');
    defaultAvatar.className = 'avatar';
    fillAvatar(defaultAvatar, null, profileName(), 'profile-preview');
    defaultTile.appendChild(defaultAvatar);
    defaultTile.addEventListener('click', () => {
      state.profileDraft = null;
      els.profileUrl.value = '';
      clearProfileError();
      buildAvatarGrid();
      updateProfilePreview();
    });
    els.avatarGrid.appendChild(defaultTile);

    for (const preset of AVATAR_PRESETS) {
      const tile = document.createElement('button');
      tile.type = 'button';
      const selected = Boolean(draft && draft.type === 'preset' && draft.id === preset.id);
      tile.className = 'avatar-tile' + (selected ? ' selected' : '');
      tile.setAttribute('role', 'radio');
      tile.setAttribute('aria-checked', selected ? 'true' : 'false');
      tile.setAttribute('aria-label', `기본 아바타 ${preset.id}`);
      tile.title = preset.emoji;
      const av = document.createElement('span');
      av.className = 'avatar';
      fillAvatar(av, { type: 'preset', id: preset.id }, preset.emoji, preset.id);
      tile.appendChild(av);
      tile.addEventListener('click', () => {
        state.profileDraft = { type: 'preset', id: preset.id };
        els.profileUrl.value = '';
        clearProfileError();
        buildAvatarGrid();
        updateProfilePreview();
      });
      els.avatarGrid.appendChild(tile);
    }
  }

  function openProfileModal() {
    closePicker();
    state.profileDraft = state.avatar ? JSON.parse(JSON.stringify(state.avatar)) : null;
    els.profileUrl.value = (state.avatar && state.avatar.type === 'image' && !String(state.avatar.value).startsWith('data:'))
      ? state.avatar.value
      : '';
    els.profileUploadName.textContent = '정사각형으로 자동 잘라 96×96으로 줄여요 (최대 40KB)';
    els.profileFileInput.value = '';
    clearProfileError();
    buildAvatarGrid();
    updateProfilePreview();
    els.profileModal.hidden = false;
  }

  function closeProfileModal() {
    els.profileModal.hidden = true;
    els.profileFileInput.value = '';
  }

  function validateImageUrl(value) {
    try {
      const u = new URL(value);
      return u.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function applyProfileUrlField() {
    const url = els.profileUrl.value.trim();
    if (!url) return;
    if (!validateImageUrl(url)) {
      showProfileError('이미지 URL은 https://로 시작하는 올바른 주소를 입력해 주세요.');
      return;
    }
    clearProfileError();
    state.profileDraft = { type: 'image', value: url };
    buildAvatarGrid();
    updateProfilePreview();
  }

  function resizeImageToDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('사진 파일을 선택해 주세요.'));
        return;
      }
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
        reject(new Error('PNG, JPEG, WebP 형식의 사진만 올릴 수 있어요.'));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error('8MB 이하의 사진을 선택해 주세요.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('사진을 읽지 못했어요. 다른 사진을 선택해 주세요.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.'));
        img.onload = () => {
          const size = 96;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('사진을 처리할 수 없어요.'));
            return;
          }
          const width = img.naturalWidth || img.width;
          const height = img.naturalHeight || img.height;
          const side = Math.min(width, height);
          const sx = Math.floor((width - side) / 2);
          const sy = Math.floor((height - side) / 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

          let dataUrl = '';
          try {
            dataUrl = canvas.toDataURL('image/webp', 0.82);
          } catch (_) {
            dataUrl = '';
          }
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          }
          if (dataUrl.length > 40 * 1024) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.62);
          }
          if (dataUrl.length > 40 * 1024) {
            reject(new Error('사진 용량이 너무 커요. 다른 사진을 선택해 주세요.'));
            return;
          }
          resolve(dataUrl);
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleProfileFile(file) {
    clearProfileError();
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      state.profileDraft = { type: 'image', value: dataUrl };
      els.profileUrl.value = '';
      els.profileUploadName.textContent = `사진 준비 완료 (${Math.max(1, Math.round(dataUrl.length / 1024))}KB)`;
      buildAvatarGrid();
      updateProfilePreview();
    } catch (err) {
      showProfileError(err && err.message ? err.message : '사진을 처리하지 못했어요.');
    }
  }

  function saveProfile() {
    clearProfileError();
    let draft = state.profileDraft;
    const urlText = els.profileUrl.value.trim();
    if (urlText) {
      if (!validateImageUrl(urlText)) {
        showProfileError('이미지 URL은 https://로 시작하는 올바른 주소를 입력해 주세요.');
        return;
      }
      draft = { type: 'image', value: urlText };
    }

    state.avatar = draft ? JSON.parse(JSON.stringify(draft)) : null;

    if (state.joined && state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify({ type: 'profile', avatar: state.avatar }));
      if (state.you) state.you.avatar = state.avatar;
      refreshOwnAvatar();
      updateAvatarsInMessages(state.you && state.you.id, state.avatar, state.you && state.you.nickname);
      showToast('프로필 사진을 변경했어요.');
    } else {
      refreshOwnAvatar();
      showToast('프로필 사진이 저장되었어요.');
    }
    closeProfileModal();
  }

  // -------------------------------------------------------------------------
  // Views
  // -------------------------------------------------------------------------
  function clearEntryErrors() {
    els.freeError.hidden = true;
    els.freeError.textContent = '';
    els.teamJoinError.hidden = true;
    els.teamJoinError.textContent = '';
  }

  function showFreeError(message) {
    els.freeError.textContent = message;
    els.freeError.hidden = false;
  }

  function showTeamJoinError(message) {
    els.teamJoinError.textContent = message;
    els.teamJoinError.hidden = false;
  }

  function setJoiningUi(busy, source) {
    state.joining = Boolean(busy);
    els.freeEnterBtn.disabled = state.joining;
    els.teamJoinBtn.disabled = state.joining;
    els.successEnterBtn.disabled = state.joining;
    els.freeEnterBtn.textContent = state.joining && source === 'free' ? '연결 중…' : '자유채팅 입장';
    els.teamJoinBtn.textContent = state.joining && source === 'team' ? '입장하는 중…' : '팀 채팅 입장';
  }

  function showHomeView() {
    els.chatView.hidden = true;
    els.homeView.hidden = false;
    els.infoPanel.hidden = true;
    els.presencePill.setAttribute('aria-expanded', 'false');
    els.connectionBanner.hidden = true;
    document.title = '수다방 · 실시간 채팅';
    refreshOwnAvatar();
  }

  function showChatView() {
    els.homeView.hidden = true;
    els.chatView.hidden = false;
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
    els.newMessagePill.hidden = true;
  }

  function ensureNotEmpty() {
    const empty = els.messages.querySelector('.empty-state');
    if (empty) empty.remove();
  }

  function showEmptyState(room) {
    if (state.hasMessages) return;
    if (els.messages.querySelector('.empty-state')) return;
    const wrap = document.createElement('div');
    wrap.className = 'empty-state';
    const emoji = document.createElement('span');
    emoji.className = 'empty-emoji';
    emoji.textContent = '👋';
    const p = document.createElement('p');
    p.textContent = room && room.isFree
      ? '아직 메시지가 없어요.\n첫 번째 인사를 건네 보세요!'
      : '아직 메시지가 없어요.\n팀원에게 팀 코드를 알려 주고 대화를 시작해 보세요!';
    wrap.appendChild(emoji);
    wrap.appendChild(p);
    els.messages.appendChild(wrap);
  }

  // -------------------------------------------------------------------------
  // Room presentation (wallpaper, notice, info panel)
  // -------------------------------------------------------------------------
  function applyWallpaper(wp) {
    const el = els.messagesWrap;
    el.classList.remove(...WALLPAPER_CLASSES);
    el.style.removeProperty('--custom-bg');
    el.style.removeProperty('--custom-image');

    const w = wp && typeof wp === 'object' ? wp : { kind: 'preset', value: 'white' };

    if (w.kind === 'preset') {
      const known = WALLPAPER_PRESETS.some((p) => p.id === w.value);
      el.classList.add(`theme-${known ? w.value : 'white'}`);
    } else if (w.kind === 'color' && /^#[0-9a-fA-F]{6}$/.test(String(w.value || ''))) {
      el.classList.add('theme-color');
      el.style.setProperty('--custom-bg', w.value);
      if (isDarkColor(w.value)) el.classList.add('theme-dark-mode');
    } else if (w.kind === 'image' && /^https?:\/\//i.test(String(w.value || ''))) {
      el.classList.add('theme-image');
      el.style.setProperty('--custom-image', `url("${encodeURI(String(w.value))}")`);
    } else {
      el.classList.add('theme-white');
    }
  }

  function applyRoom(room) {
    const r = room || {
      isFree: true,
      name: '자유채팅',
      description: '',
      wallpaper: { kind: 'preset', value: 'white' },
      notice: '',
      maxMembers: 0,
      tag: ''
    };

    els.chatRoomTitle.textContent = r.name;
    document.title = `${r.name} · 수다방`;

    if (r.tag) {
      els.chatRoomTag.textContent = r.tag;
      els.chatRoomTag.hidden = false;
    } else {
      els.chatRoomTag.hidden = true;
    }

    if (!r.isFree && r.code) {
      els.roomCodeChip.textContent = r.code;
      els.roomCodeChip.hidden = false;
    } else {
      els.roomCodeChip.hidden = true;
      els.roomCodeChip.textContent = '';
    }

    if (r.notice) {
      els.noticeText.textContent = r.notice;
      els.noticeBar.hidden = false;
    } else {
      els.noticeText.textContent = '';
      els.noticeBar.hidden = true;
    }

    if (r.description) {
      els.roomInfoDesc.textContent = r.description;
      els.roomInfoDesc.classList.remove('empty');
    } else if (r.isFree) {
      els.roomInfoDesc.textContent = '누구나 바로 들어와 이야기할 수 있는 공개 채팅방이에요.';
      els.roomInfoDesc.classList.remove('empty');
    } else {
      els.roomInfoDesc.textContent = '등록된 소개글이 없어요.';
      els.roomInfoDesc.classList.add('empty');
    }

    els.roomInfoMeta.textContent = '';
    const chips = [];
    if (r.isFree) chips.push('공개 채팅방');
    else if (r.code) chips.push(`팀 코드 ${r.code}`);
    if (r.tag) chips.push(`성격 ${r.tag}`);
    chips.push(r.maxMembers > 0 ? `최대 ${r.maxMembers}명` : '인원 제한 없음');
    for (const text of chips) {
      const span = document.createElement('span');
      span.className = 'info-chip';
      span.textContent = text;
      els.roomInfoMeta.appendChild(span);
    }

    applyWallpaper(r.wallpaper);
    updatePresence({ count: 1, participants: [] });
  }

  function updatePresence(payload) {
    const count = typeof payload.count === 'number'
      ? payload.count
      : Array.isArray(payload.participants) ? payload.participants.length : 0;
    const max = state.room && state.room.maxMembers ? state.room.maxMembers : 0;
    els.participantCount.textContent = max > 0 ? `${count} / ${max}명 접속 중` : `${count}명 접속 중`;

    const list = Array.isArray(payload.participants) ? payload.participants : [];
    els.participantsList.textContent = '';
    for (const p of list) {
      const li = document.createElement('li');
      const isMe = state.you && p.id === state.you.id;
      if (isMe) li.className = 'me';
      const av = document.createElement('span');
      av.className = 'avatar';
      fillAvatar(av, p.avatar || null, p.nickname, p.id);
      const name = document.createElement('span');
      name.textContent = isMe ? `${p.nickname} (나)` : p.nickname;
      li.appendChild(av);
      li.appendChild(name);
      els.participantsList.appendChild(li);
    }
  }

  // -------------------------------------------------------------------------
  // Rendering messages
  // -------------------------------------------------------------------------
  function isEmojiOnly(text) {
    try {
      const cleaned = String(text || '').replace(/\s/g, '');
      if (!cleaned) return false;
      if (/[A-Za-z0-9#*]/.test(cleaned)) return false;
      if (Array.from(cleaned).length > 12) return false;
      return /^[\p{Emoji}\p{Emoji_Component}\p{Emoji_Modifier}\p{Emoji_Presentation}\u200d\ufe0f]+$/u.test(cleaned);
    } catch (_) {
      return false;
    }
  }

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

  function appendSystemNotice(text) {
    if (!text) return;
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
    row.dataset.senderId = msg.senderId || '';

    if (!mine) {
      const avatar = document.createElement('span');
      avatar.className = 'avatar';
      fillAvatar(avatar, msg.avatar || null, msg.nickname, msg.senderId || msg.nickname);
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
    if (isEmojiOnly(msg.text)) bubble.classList.add('emoji-only');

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
      showEmptyState(state.room);
    } else {
      scrollToBottom(false);
    }
  }

  // -------------------------------------------------------------------------
  // Emoticon picker
  // -------------------------------------------------------------------------
  function buildPicker() {
    els.pickerTabs.textContent = '';
    EMOTICON_CATEGORIES.forEach((cat, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-tab' + (idx === state.pickerCategory ? ' active' : '');
      btn.textContent = cat.label;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === state.pickerCategory ? 'true' : 'false');
      btn.addEventListener('click', (event) => {
        // Rebuilding the tabs removes this button from the DOM, so stop the click
        // here instead of letting the document-level outside-click handler see it.
        event.stopPropagation();
        state.pickerCategory = idx;
        buildPicker();
        els.pickerGrid.scrollTop = 0;
      });
      els.pickerTabs.appendChild(btn);
    });

    const cat = EMOTICON_CATEGORIES[state.pickerCategory];
    els.pickerGrid.textContent = '';
    els.pickerGrid.classList.toggle('kaomoji', cat.type === 'kaomoji');
    for (const item of cat.items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-item';
      btn.textContent = item;
      btn.title = item;
      btn.setAttribute('aria-label', item);
      btn.addEventListener('click', () => insertEmoticon(item));
      els.pickerGrid.appendChild(btn);
    }
  }

  function togglePicker(force) {
    const open = typeof force === 'boolean' ? force : els.emoticonPicker.hidden;
    if (open) {
      state.pickedEmoticon = null;
      state.lastInsert = null;
      els.pickerSendBtn.disabled = true;
      buildPicker();
      els.emoticonPicker.hidden = false;
      els.emoticonBtn.setAttribute('aria-expanded', 'true');
    } else {
      els.emoticonPicker.hidden = true;
      els.emoticonBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function closePicker() {
    if (!els.emoticonPicker.hidden) togglePicker(false);
  }

  function insertEmoticon(item) {
    const input = els.messageInput;
    const value = input.value;
    const start = typeof input.selectionStart === 'number' ? input.selectionStart : value.length;
    const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);

    let insertion = item;
    if (before && !/\s$/.test(before)) insertion = ` ${insertion}`;
    if (after && !/^\s/.test(after)) insertion = `${insertion} `;

    const at = before.length;
    let next = before + insertion + after;
    let keptLen = insertion.length;
    if (next.length > 500) {
      next = next.slice(0, 500);
      keptLen = Math.max(0, next.length - at);
    }
    input.value = next;

    const pos = Math.min(at + keptLen, next.length);
    input.focus();
    try { input.setSelectionRange(pos, pos); } catch (_) {}

    state.pickedEmoticon = item;
    state.lastInsert = { item, at, len: keptLen, result: next };
    els.pickerSendBtn.disabled = false;
    updateCharCount();
  }

  function sendEmoticonDirect(item) {
    if (!item) return;
    if (!state.joined || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    state.ws.send(JSON.stringify({ type: 'message', text: item }));
    closePicker();
    els.messageInput.focus();
  }

  // "바로 보내기": send the picked emoticon on its own. If it is still sitting in
  // the input exactly as we inserted it (user didn't edit around it), take it back
  // out so the message is not duplicated when they continue typing.
  function sendPickedEmoticonDirect() {
    const item = state.pickedEmoticon;
    if (!item) return;
    const input = els.messageInput;
    const ins = state.lastInsert;
    if (ins && ins.item === item && ins.len > 0 && input.value === ins.result) {
      const restored = input.value.slice(0, ins.at) + input.value.slice(ins.at + ins.len);
      input.value = restored.slice(0, 500);
      const pos = Math.min(ins.at, input.value.length);
      try { input.setSelectionRange(pos, pos); } catch (_) {}
      updateCharCount();
      state.lastInsert = null;
    }
    sendEmoticonDirect(item);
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

  function connect(session, opts = {}) {
    closeSocket();
    state.session = session;
    state.joinSource = opts.source || (session.roomKey === 'free' ? 'free' : 'team');
    state.intentionalClose = false;
    setJoiningUi(true, state.joinSource);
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

    const joinTimer = window.setTimeout(() => {
      if (state.ws !== ws || state.joined) return;
      state.ws = null;
      try { ws.close(); } catch (_) {}
      state.session = null;
      setJoiningUi(false);
      handleConnectFailure('서버 응답이 없습니다. 잠시 후 다시 시도해 주세요.');
    }, 12000);

    ws.onopen = () => {
      if (state.ws !== ws) return;
      ws.send(JSON.stringify({
        type: 'join',
        room: session.roomKey,
        nickname: session.nickname,
        avatar: session.avatar || null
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
          window.clearTimeout(joinTimer);
          state.you = msg.you || null;
          state.avatar = (msg.you && msg.you.avatar) ? msg.you.avatar : null;
          state.joined = true;
          state.room = msg.room || null;
          state.createdRoom = null;
          hideCreatedBanner();
          if (state.you) state.you.avatar = state.avatar;
          setJoiningUi(false);
          clearEntryErrors();
          els.teamCodeInput.value = '';
          applyRoom(msg.room);
          updatePresence(msg);
          showChatView();
          renderHistory(msg.history || []);
          refreshOwnAvatar();
          els.composer.reset();
          updateCharCount();
          els.sendBtn.disabled = false;
          els.messageInput.disabled = false;
          closePicker();
          break;
        }
        case 'join-error': {
          window.clearTimeout(joinTimer);
          joinRejected = true;
          state.joined = false;
          const wasInChat = !els.chatView.hidden;
          const source = state.joinSource;
          const attempted = session.roomKey;
          state.session = null;
          state.you = null;
          state.room = null;
          setJoiningUi(false);
          closeSocket();
          if (wasInChat) leaveChat();
          const message = msg.message || '입장할 수 없습니다.';
          if (source === 'team' && attempted && attempted !== 'free') {
            els.teamCodeInput.value = attempted;
            showTeamJoinError(message);
            shake(els.teamCodeInput);
            els.teamCodeInput.focus();
          } else {
            showFreeError(message);
          }
          showToast(message);
          break;
        }
        case 'message': {
          if (msg.message) appendChatMessage(msg.message);
          break;
        }
        case 'system': {
          if (msg.message && msg.message.text) appendSystemNotice(msg.message.text);
          break;
        }
        case 'presence': {
          updatePresence(msg);
          break;
        }
        case 'profile-update': {
          const user = msg.user || {};
          if (state.you && user.id === state.you.id) {
            state.avatar = user.avatar || null;
            state.you.avatar = state.avatar;
            refreshOwnAvatar();
          }
          updateAvatarsInMessages(user.id, user.avatar || null, user.nickname);
          break;
        }
        case 'error': {
          const text = msg.message || '문제가 발생했습니다.';
          if (!els.chatView.hidden) appendSystemNotice(text);
          showToast(text);
          break;
        }
        default:
          break;
      }
    };

    ws.onerror = () => {
      /* onclose follows and handles the UI */
    };

    ws.onclose = () => {
      window.clearTimeout(joinTimer);
      if (state.ws !== ws) return;
      state.ws = null;
      if (joinRejected) return;
      if (state.intentionalClose) return;
      setJoiningUi(false);
      if (state.joined) {
        handleConnectFailure('연결이 끊어졌습니다. 다시 연결해 주세요.');
      } else {
        state.session = null;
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
    } else if (state.joinSource === 'team') {
      showTeamJoinError(message);
      showToast(message);
    } else {
      showFreeError(message);
      showToast(message);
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
    closePicker();
    els.messageInput.focus();
  }

  function updateCharCount() {
    const len = els.messageInput.value.length;
    els.charCount.textContent = `${len} / 500`;
  }

  // -------------------------------------------------------------------------
  // Leaving
  // -------------------------------------------------------------------------
  function requestLeave() {
    if (!state.joined) {
      leaveChat();
      return;
    }
    if (state.room && !state.room.isFree) {
      els.leaveModal.hidden = false;
      els.leaveConfirmBtn.focus();
    } else {
      leaveChat();
    }
  }

  function leaveChat() {
    state.intentionalClose = true;
    state.joined = false;
    state.you = null;
    state.session = null;
    state.room = null;
    state.createdRoom = null;
    hideCreatedBanner();
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      try { state.ws.send(JSON.stringify({ type: 'leave' })); } catch (_) {}
    }
    closeSocket();
    setJoiningUi(false);
    els.sendBtn.disabled = false;
    els.messageInput.disabled = false;
    els.composer.reset();
    updateCharCount();
    closePicker();
    state.pickedEmoticon = null;
    clearMessages();
    clearEntryErrors();
    els.teamCodeInput.value = '';
    els.participantsList.textContent = '';
    els.participantCount.textContent = '1명 접속 중';
    els.infoPanel.hidden = true;
    els.presencePill.setAttribute('aria-expanded', 'false');
    els.connectionBanner.hidden = true;
    els.noticeBar.hidden = true;
    els.roomCodeChip.hidden = true;
    els.leaveModal.hidden = true;
    applyWallpaper({ kind: 'preset', value: 'white' });
    showHomeView();
  }

  function reconnect() {
    if (!state.session) {
      leaveChat();
      return;
    }
    els.connectionBanner.hidden = true;
    connect(state.session, { source: state.session.roomKey === 'free' ? 'free' : 'team' });
  }

  // -------------------------------------------------------------------------
  // Team room creation modal
  // -------------------------------------------------------------------------
  function buildWallpaperTiles() {
    els.wallpaperGrid.textContent = '';
    for (const preset of WALLPAPER_PRESETS) {
      const selected = !state.customColorTouched && state.selectedPreset === preset.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wp-tile' + (selected ? ' selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', selected ? 'true' : 'false');
      const swatch = document.createElement('span');
      swatch.className = 'wp-swatch';
      swatch.style.background = preset.css;
      const label = document.createElement('span');
      label.textContent = preset.label;
      btn.appendChild(swatch);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        state.selectedPreset = preset.id;
        state.customColorTouched = false;
        buildWallpaperTiles();
      });
      els.wallpaperGrid.appendChild(btn);
    }
  }

  function clearCreateError() {
    els.createError.hidden = true;
    els.createError.textContent = '';
  }

  function showCreateError(message) {
    els.createError.textContent = message;
    els.createError.hidden = false;
  }

  function setCreatingUi(busy) {
    state.creating = busy;
    els.createSubmitBtn.disabled = busy;
    els.createSpinner.hidden = !busy;
    els.createSubmitLabel.textContent = busy ? '만드는 중…' : '팀 채팅 만들기';
  }

  function openCreateModal() {
    closePicker();
    els.createForm.reset();
    els.createJoinLeave.checked = true;
    els.customColor.value = '#EEF2FF';
    els.customImage.value = '';
    state.selectedPreset = 'white';
    state.customColorTouched = false;
    setCreatingUi(false);
    clearCreateError();
    els.createForm.hidden = false;
    els.createSuccess.hidden = true;
    buildWallpaperTiles();
    els.createModal.hidden = false;
    window.setTimeout(() => {
      try { els.createName.focus(); } catch (_) {}
    }, 30);
  }

  function closeCreateModal() {
    els.createModal.hidden = true;
    els.createForm.hidden = false;
    els.createSuccess.hidden = true;
    state.createdRoom = null;
  }

  function collectWallpaper() {
    const imageUrl = els.customImage.value.trim();
    if (imageUrl) {
      if (imageUrl.length > 500) {
        return { error: '배경 이미지 URL이 너무 길어요.' };
      }
      try {
        const u = new URL(imageUrl);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad protocol');
      } catch (_) {
        return { error: '배경 이미지 URL은 http:// 또는 https://로 시작하는 올바른 주소를 입력해 주세요.' };
      }
      return { value: { kind: 'image', value: imageUrl } };
    }
    if (state.customColorTouched) {
      return { value: { kind: 'color', value: els.customColor.value.toUpperCase() } };
    }
    return { value: { kind: 'preset', value: state.selectedPreset } };
  }

  function showCreateSuccess(room) {
    hideCreatedBanner();
    els.successRoomName.textContent = room.name;
    els.successCode.textContent = room.code;
    els.copyCodeBtn.textContent = '코드 복사';
    els.createForm.hidden = true;
    els.createSuccess.hidden = false;
  }

  function showCreatedBanner(room) {
    if (!room || !room.code) return;
    els.createdName.textContent = room.name;
    els.createdCode.textContent = room.code;
    els.createdBanner.hidden = false;
  }

  function hideCreatedBanner() {
    els.createdBanner.hidden = true;
    els.createdName.textContent = '';
    els.createdCode.textContent = '';
  }

  // -------------------------------------------------------------------------
  // Event wiring
  // -------------------------------------------------------------------------
  els.globalNickname.addEventListener('input', () => {
    if (els.chatView.hidden) refreshOwnAvatar();
  });

  els.homeAvatarBtn.addEventListener('click', openProfileModal);
  els.openProfileBtn.addEventListener('click', openProfileModal);
  els.chatProfileBtn.addEventListener('click', openProfileModal);

  els.profileCloseBtn.addEventListener('click', closeProfileModal);
  els.profileCancelBtn.addEventListener('click', closeProfileModal);
  els.profileResetBtn.addEventListener('click', () => {
    state.profileDraft = null;
    els.profileUrl.value = '';
    els.profileFileInput.value = '';
    els.profileUploadName.textContent = '기본 아바타로 초기화했어요. 저장을 누르면 적용돼요.';
    clearProfileError();
    buildAvatarGrid();
    updateProfilePreview();
  });
  els.profileUploadBtn.addEventListener('click', () => els.profileFileInput.click());
  els.profileFileInput.addEventListener('change', () => {
    const file = els.profileFileInput.files && els.profileFileInput.files[0];
    if (file) handleProfileFile(file);
  });
  els.profileUrl.addEventListener('change', applyProfileUrlField);
  els.profileSaveBtn.addEventListener('click', saveProfile);

  els.freeEnterBtn.addEventListener('click', () => {
    if (state.joining) return;
    clearEntryErrors();
    connect({ roomKey: 'free', nickname: getNickname(), avatar: state.avatar }, { source: 'free' });
  });

  els.teamJoinForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.joining) return;
    clearEntryErrors();
    const code = els.teamCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    els.teamCodeInput.value = code;
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      showTeamJoinError('팀 코드는 영문 대문자와 숫자 6자리예요.');
      shake(els.teamCodeInput);
      els.teamCodeInput.focus();
      return;
    }
    connect({ roomKey: code, nickname: getNickname(), avatar: state.avatar }, { source: 'team' });
  });

  els.teamCodeInput.addEventListener('input', () => {
    const cleaned = els.teamCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (cleaned !== els.teamCodeInput.value) {
      els.teamCodeInput.value = cleaned;
      try { els.teamCodeInput.setSelectionRange(cleaned.length, cleaned.length); } catch (_) {}
    }
    els.teamCodeInput.classList.remove('shake');
    els.teamJoinError.hidden = true;
  });

  els.createdCopyBtn.addEventListener('click', async () => {
    const ok = await copyText(els.createdCode.textContent);
    showToast(ok ? '팀 코드를 복사했어요.' : '복사하지 못했어요. 코드를 길게 눌러 복사해 주세요.');
  });

  els.openCreateBtn.addEventListener('click', openCreateModal);
  els.createCloseBtn.addEventListener('click', closeCreateModal);
  els.createCancelBtn.addEventListener('click', closeCreateModal);

  els.customColor.addEventListener('input', () => {
    state.customColorTouched = true;
    buildWallpaperTiles();
  });
  els.customImage.addEventListener('input', clearCreateError);

  els.createForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state.creating) return;
    clearCreateError();

    const name = els.createName.value.trim();
    if (!name) {
      showCreateError('채팅명을 입력해 주세요.');
      els.createName.focus();
      return;
    }

    let maxMembers = null;
    const maxRaw = els.createMax.value.trim();
    if (maxRaw !== '') {
      const n = Number(maxRaw);
      if (!Number.isInteger(n) || n < 2 || n > 200) {
        showCreateError('최대 인원은 2명에서 200명 사이로 입력해 주세요.');
        els.createMax.focus();
        return;
      }
      maxMembers = n;
    }

    const wallpaper = collectWallpaper();
    if (wallpaper.error) {
      showCreateError(wallpaper.error);
      els.customImage.focus();
      return;
    }

    const payload = {
      name,
      description: els.createDesc.value.trim(),
      wallpaper: wallpaper.value,
      notice: els.createNotice.value.trim(),
      showJoinLeave: els.createJoinLeave.checked,
      maxMembers,
      tag: els.createTag.value
    };

    setCreatingUi(true);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (!res.ok || !data || !data.ok) {
        showCreateError((data && data.error) || '팀 채팅을 만들지 못했어요. 잠시 후 다시 시도해 주세요.');
        setCreatingUi(false);
        return;
      }
      state.createdRoom = data.room;
      setCreatingUi(false);
      showCreateSuccess(data.room);
    } catch (_) {
      setCreatingUi(false);
      showCreateError('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
  });

  els.copyCodeBtn.addEventListener('click', async () => {
    const code = els.successCode.textContent;
    const ok = await copyText(code);
    els.copyCodeBtn.textContent = ok ? '복사됨 ✓' : '복사 실패';
    showToast(ok ? '팀 코드를 복사했어요.' : '복사하지 못했어요. 코드를 길게 눌러 복사해 주세요.');
    window.setTimeout(() => { els.copyCodeBtn.textContent = '코드 복사'; }, 1600);
  });

  els.successCloseBtn.addEventListener('click', () => {
    const room = state.createdRoom;
    closeCreateModal();
    if (room) showCreatedBanner(room);
  });

  els.successEnterBtn.addEventListener('click', () => {
    const room = state.createdRoom;
    if (!room || !room.code) return;
    closeCreateModal();
    hideCreatedBanner();
    if (state.joining) return;
    clearEntryErrors();
    connect({ roomKey: room.code, nickname: getNickname(), avatar: state.avatar }, { source: 'team' });
  });

  els.composer.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage();
  });
  els.messageInput.addEventListener('input', updateCharCount);

  els.emoticonBtn.addEventListener('click', () => togglePicker());
  els.pickerClose.addEventListener('click', closePicker);
  els.pickerSendBtn.addEventListener('click', sendPickedEmoticonDirect);

  els.leaveBtn.addEventListener('click', requestLeave);
  els.leaveBtnText.addEventListener('click', requestLeave);
  els.leaveCancelX.addEventListener('click', () => { els.leaveModal.hidden = true; });
  els.leaveCancelBtn.addEventListener('click', () => { els.leaveModal.hidden = true; });
  els.leaveConfirmBtn.addEventListener('click', () => {
    els.leaveModal.hidden = true;
    leaveChat();
  });

  els.reconnectBtn.addEventListener('click', reconnect);

  els.presencePill.addEventListener('click', () => {
    const open = els.infoPanel.hidden;
    els.infoPanel.hidden = !open;
    els.presencePill.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  els.roomCodeChip.addEventListener('click', async () => {
    const code = els.roomCodeChip.textContent;
    if (!code) return;
    const ok = await copyText(code);
    showToast(ok ? '팀 코드를 복사했어요.' : '복사하지 못했어요.');
  });

  els.newMessagePill.addEventListener('click', () => {
    els.newMessagePill.hidden = true;
    scrollToBottom(true);
  });

  els.messages.addEventListener('scroll', () => {
    if (isNearBottom()) els.newMessagePill.hidden = true;
  });

  document.addEventListener('click', (event) => {
    if (els.emoticonPicker.hidden) return;
    // composedPath() keeps the original path even if a click handler rebuilt part of the picker.
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    if (path.includes(els.emoticonPicker) || path.includes(els.emoticonBtn)) return;
    closePicker();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!els.leaveModal.hidden) {
      els.leaveModal.hidden = true;
      return;
    }
    if (!els.createModal.hidden) {
      closeCreateModal();
      return;
    }
    if (!els.profileModal.hidden) {
      closeProfileModal();
      return;
    }
    if (!els.emoticonPicker.hidden) {
      closePicker();
    }
  });

  window.addEventListener('beforeunload', () => {
    state.intentionalClose = true;
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      try { state.ws.send(JSON.stringify({ type: 'leave' })); } catch (_) {}
    }
    closeSocket();
  });

  // Initial state
  showHomeView();
  updateCharCount();
})();
