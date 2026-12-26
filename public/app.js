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

    // account / auth
    authGuest: $('auth-guest'),
    authUser: $('auth-user'),
    openLoginBtn: $('open-login-btn'),
    openRegisterBtn: $('open-register-btn'),
    logoutBtn: $('logout-btn'),
    headerAvatar: $('header-avatar'),
    headerUsername: $('header-username'),
    adminBadge: $('admin-badge'),
    openAdminBtn: $('open-admin-btn'),
    chatAdminBadge: $('chat-admin-badge'),
    profileAccountNote: $('profile-account-note'),

    // auth modal
    authModal: $('auth-modal'),
    authModalTitle: $('auth-modal-title'),
    authCloseBtn: $('auth-close-btn'),
    authTabLogin: $('auth-tab-login'),
    authTabRegister: $('auth-tab-register'),
    authForm: $('auth-form'),
    authUsername: $('auth-username'),
    authPw: $('auth-pw'),
    authPw2: $('auth-pw2'),
    authPw2Field: $('auth-pw2-field'),
    authNickname: $('auth-nickname'),
    authNicknameField: $('auth-nickname-field'),
    authError: $('auth-error'),
    authSubmitBtn: $('auth-submit-btn'),
    authCancelBtn: $('auth-cancel-btn'),
    authSwitchBtn: $('auth-switch-btn'),

    // admin modal
    adminModal: $('admin-modal'),
    adminCloseBtn: $('admin-close-btn'),
    adminTabOverview: $('admin-tab-overview'),
    adminTabRooms: $('admin-tab-rooms'),
    adminTabAccounts: $('admin-tab-accounts'),
    adminPanelOverview: $('admin-panel-overview'),
    adminPanelRooms: $('admin-panel-rooms'),
    adminPanelAccounts: $('admin-panel-accounts'),
    adminError: $('admin-error'),
    adminStats: $('admin-stats'),
    adminFreeNotice: $('admin-free-notice'),
    adminFreeNoticeSave: $('admin-free-notice-save'),
    adminFreeClear: $('admin-free-clear'),
    adminOnlineList: $('admin-online-list'),
    adminRoomsList: $('admin-rooms-list'),
    adminRoomsRefresh: $('admin-rooms-refresh'),
    adminAccountsList: $('admin-accounts-list'),
    adminAccountsRefresh: $('admin-accounts-refresh'),

    toast: $('toast'),

    // redesign: app shell / rail / list / chat extras
    app: $('app'),
    chatPane: $('chat-pane'),
    chatPlaceholder: $('chat-placeholder'),
    chatRoomIcon: $('chat-room-icon'),
    chatRoomSubtitle: $('chat-room-subtitle'),
    navChat: $('nav-chat'),
    navFriends: $('nav-friends'),
    navSettings: $('nav-settings'),
    panelChat: $('panel-chat'),
    panelFriends: $('panel-friends'),
    panelSettings: $('panel-settings'),
    roomSearch: $('room-search'),
    listNewRoomBtn: $('list-new-room-btn'),
    listBannerBtn: $('list-banner-btn'),
    listProfileCard: $('list-profile-card'),
    listProfileAvatar: $('list-profile-avatar'),
    listProfileName: $('list-profile-name'),
    listProfileSub: $('list-profile-sub'),
    listProfileBadge: $('list-profile-badge'),
    freeEnterLabel: $('free-enter-label'),
    teamJoinLabel: $('team-join-label'),
    teamCard: $('team-card'),
    recentRoomsSection: $('recent-rooms-section'),
    recentRoomsList: $('recent-rooms-list'),
    recentRoomsEmpty: $('recent-rooms-empty'),
    friendsList: $('friends-list'),
    friendsEmpty: $('friends-empty'),
    settingsAccountStatus: $('settings-account-status'),
    settingsGuestActions: $('settings-guest-actions'),
    settingsUserActions: $('settings-user-actions'),
    settingsLoginBtn: $('settings-login-btn'),
    settingsRegisterBtn: $('settings-register-btn'),
    settingsLogoutBtn: $('settings-logout-btn'),
    settingsAdminBtn: $('settings-admin-btn'),
    chatSearchBtn: $('chat-search-btn'),
    chatMenuBtn: $('chat-menu-btn'),
    chatSearchBar: $('chat-search-bar'),
    chatSearchInput: $('chat-search-input'),
    chatSearchClose: $('chat-search-close'),
    plusBtn: $('plus-btn'),
    plusMenu: $('plus-menu'),
    plusProfileBtn: $('plus-profile-btn'),
    plusInfoBtn: $('plus-info-btn'),
    plusCodeBtn: $('plus-code-btn'),
    plusLeaveBtn: $('plus-leave-btn'),

    // v3: room list pills, message actions, attachments, lightbox, team-code modal
    pillCreateRoom: $('pill-create-room'),
    pillJoinCode: $('pill-join-code'),
    roomList: $('room-list'),
    roomListEmpty: $('room-list-empty'),
    teamCodeModal: $('team-code-modal'),
    teamCodeModalHint: $('team-code-modal-hint'),
    teamCodeCloseBtn: $('team-code-close-btn'),
    teamCodeCancelBtn: $('team-code-cancel-btn'),
    replyPreview: $('reply-preview'),
    replyPreviewAuthor: $('reply-preview-author'),
    replyPreviewText: $('reply-preview-text'),
    replyCancelBtn: $('reply-cancel-btn'),
    editPreview: $('edit-preview'),
    editPreviewText: $('edit-preview-text'),
    editCancelBtn: $('edit-cancel-btn'),
    attachPreview: $('attach-preview'),
    attachPreviewImg: $('attach-preview-img'),
    attachPreviewKind: $('attach-preview-kind'),
    attachPreviewName: $('attach-preview-name'),
    attachPreviewSize: $('attach-preview-size'),
    attachCancelBtn: $('attach-cancel-btn'),
    plusImageBtn: $('plus-image-btn'),
    plusFileBtn: $('plus-file-btn'),
    imageFileInput: $('image-file-input'),
    fileFileInput: $('file-file-input'),
    msgMenu: $('msg-menu'),
    msgMenuReactions: $('msg-menu-reactions'),
    msgMenuReply: $('msg-menu-reply'),
    msgMenuCopy: $('msg-menu-copy'),
    msgMenuEdit: $('msg-menu-edit'),
    msgMenuDelete: $('msg-menu-delete'),
    msgMenuAdminDelete: $('msg-menu-admin-delete'),
    lightbox: $('lightbox'),
    lightboxImg: $('lightbox-img'),
    lightboxClose: $('lightbox-close'),
    lightboxDownload: $('lightbox-download'),

    // v3.1: settings theme / chat background
    themeOptionLight: $('theme-option-light'),
    themeOptionDark: $('theme-option-dark'),
    chatBgGrid: $('chat-bg-grid'),

    // v3.2: notifications
    notifyEnabledToggle: $('notify-enabled-toggle'),
    notifySoundToggle: $('notify-sound-toggle'),
    notifyPermissionBtn: $('notify-permission-btn'),
    notifyPermissionStatus: $('notify-permission-status'),
    notifyBanner: $('notify-banner'),
    notifyBannerMain: $('notify-banner-main'),
    notifyBannerRoom: $('notify-banner-room'),
    notifyBannerBody: $('notify-banner-body'),
    notifyBannerClose: $('notify-banner-close')
  };

  // Hydrate every static [data-icon] slot in index.html with a hand-drawn SVG icon.
  function hydrateIcons(root) {
    const scope = root || document;
    const slots = scope.querySelectorAll('[data-icon]');
    for (const slot of slots) {
      const name = slot.dataset.icon;
      const size = Number(slot.dataset.size) || 18;
      if (window.SUDA && typeof window.SUDA.icon === 'function') {
        slot.innerHTML = window.SUDA.icon(name, size);
      }
      slot.removeAttribute('data-icon');
    }
  }
  hydrateIcons(document);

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

  // 12 hand-drawn SVG avatar presets (no unicode emoji).
  const AVATAR_PRESETS = [
    { id: 'cat', label: '고양이', bg: '#FEF3C7' },
    { id: 'dog', label: '강아지', bg: '#FDE7CF' },
    { id: 'fox', label: '여우', bg: '#FDE2D2' },
    { id: 'bear', label: '곰', bg: '#E9DCCF' },
    { id: 'rabbit', label: '토끼', bg: '#FCE7F3' },
    { id: 'panda', label: '판다', bg: '#E5E7EB' },
    { id: 'lion', label: '사자', bg: '#FEF0C7' },
    { id: 'frog', label: '개구리', bg: '#DCFCE7' },
    { id: 'star', label: '별', bg: '#FEF9C3' },
    { id: 'coffee', label: '커피', bg: '#F1E4D8' },
    { id: 'game', label: '게임', bg: '#DBEAFE' },
    { id: 'book', label: '책', bg: '#E0E7FF' }
  ];

  // Personal chat backgrounds available in Settings (stored in localStorage).
  const CHAT_BG_PRESETS = [
    { id: 'plain', label: '기본 단색', swatch: '#ffffff' },
    { id: 'cool-gray', label: '쿨 그레이', swatch: '#eef0f4' },
    { id: 'olive-tint', label: '올리브 틴트', swatch: '#f0f2e7' },
    { id: 'deep-navy', label: '딥 네이비', swatch: '#182233' },
    {
      id: 'midnight-grid',
      label: '미드나잇 그리드',
      swatch: 'linear-gradient(#1d2739 1px, transparent 1px), linear-gradient(90deg, #1d2739 1px, transparent 1px), #111827',
      size: '20px 20px, 20px 20px, auto'
    },
    { id: 'night-sky', label: '밤하늘 야경', swatch: 'url("/night-sky.jpg")', size: 'cover' }
  ];
  const CHAT_BG_KEY = 'sudabang-chat-bg';

  const AVATAR_COLORS = [
    '#4c6be0', '#d99a3c', '#3a9d76', '#cf6c96', '#7c6fd6',
    '#d2645c', '#3f8dbf', '#cc7d4a', '#3a9a94', '#6370d4'
  ];

  // Sticker picker categories come from the hand-drawn SVG library (icons.js).
  const EMOTICON_CATEGORIES = window.SUDA ? window.SUDA.stickerCategories() : [];

  const TOAST_MS = 2400;
  const REACTION_ORDER = window.SUDA ? window.SUDA.reactionKeys : ['heart', 'like', 'laugh', 'wow', 'sad', 'check'];
  const REACTION_LABELS = window.SUDA ? Object.fromEntries(Object.entries(window.SUDA.REACTIONS).map(([k, v]) => [k, v.label])) : {};
  const MAX_MESSAGE_LENGTH = 500;
  const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
  const MAX_FILE_BYTES = 2 * 1024 * 1024;
  const MAX_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  const GUEST_ROOMS_KEY = 'sudabang-joined-rooms';
  const NOTIFY_ENABLED_KEY = 'sudabang-notify-enabled';
  const NOTIFY_SOUND_KEY = 'sudabang-notify-sound';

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
    toastTimer: null,
    account: null, // logged-in account { username, senderId, nickname, avatar, role }
    authMode: 'login', // 'login' | 'register'
    authBusy: false,
    adminTab: 'overview',
    adminBusy: false,
    navTab: 'chat', // 'chat' | 'friends' | 'settings'
    recentRooms: [], // in-memory only [{ code, name, description, tag, at }] — never persisted
    knownPeople: new Map(), // id -> { id, nickname, avatar } (people met this session)
    onlineIds: new Set(),
    chatSearch: '',
    dark: false,
    chatBg: 'default', // 'default' = room wallpaper, otherwise a CHAT_BG_PRESETS id
    // v3
    messages: new Map(), // message id -> message
    readState: new Map(), // userId -> lastReadSeq
    readers: new Map(), // room audience (members + live sockets) -> lastReadSeq, from server `reads`
    participants: [],
    replyTarget: null,
    editing: null,
    pendingAttachment: null,
    uploading: false,
    uploadToken: null,
    msgMenuTargetId: null,
    joinedRooms: [], // [{ code, room, lastMessage, onlineCount }]
    freeListing: null,
    lastSentReadSeq: 0,
    // v3.2: real-time notifications
    notifyWs: null, // lightweight socket used while outside a chat room
    notifyEnabled: true,
    notifySound: true,
    unreadCounts: new Map(), // room key -> unread message count
    notifyBannerTimer: null,
    notifyBannerCode: null,
    audioCtx: null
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

  // -------------------------------------------------------------------------
  // Motion helpers (v3.4) — 자연스러운 등장·퇴장·화면 전환
  // jsdom 등 Web Animations API가 없는 환경에서는 퇴장 모션 없이 즉시 처리해
  // 기존 동작·테스트 타이밍을 그대로 유지한다.
  // -------------------------------------------------------------------------
  function prefersReducedMotion() {
    try {
      return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  }

  function isMobileViewport() {
    try {
      return typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 880px)').matches;
    } catch (_) {
      return false;
    }
  }

  function canAnimateExit() {
    return typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function' && !prefersReducedMotion();
  }

  // 같은 등장 클래스를 다시 붙여 CSS 애니메이션을 처음부터 재생
  function retriggerEnterClass(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function cancelExitAnimation(el) {
    if (!el || !el._exitAnim) return;
    const anim = el._exitAnim;
    el._exitAnim = null;
    try { anim.cancel(); } catch (_) {}
    el.classList.remove('is-leaving');
  }

  function animateOutAndHide(el, keyframes, options) {
    if (!el || el.hidden) return;
    cancelExitAnimation(el);
    if (!canAnimateExit()) {
      el.hidden = true;
      return;
    }
    el.classList.add('is-leaving');
    let anim;
    try {
      anim = el.animate(keyframes, Object.assign({ duration: 160, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }, options));
    } catch (_) {
      el.classList.remove('is-leaving');
      el.hidden = true;
      return;
    }
    const finish = () => {
      if (el._exitAnim !== anim) return;
      el._exitAnim = null;
      el.classList.remove('is-leaving');
      el.hidden = true;
    };
    el._exitAnim = anim;
    anim.onfinish = finish;
    anim.oncancel = () => {
      if (el._exitAnim === anim) {
        el._exitAnim = null;
        el.classList.remove('is-leaving');
      }
    };
  }

  function showNewMessagePill() {
    if (!els.newMessagePill || !els.newMessagePill.hidden) return;
    cancelExitAnimation(els.newMessagePill);
    els.newMessagePill.hidden = false;
  }

  function hideNewMessagePill(instant) {
    const pill = els.newMessagePill;
    if (!pill || pill.hidden) return;
    if (instant) {
      cancelExitAnimation(pill);
      pill.hidden = true;
      return;
    }
    animateOutAndHide(pill, [
      { opacity: 1, transform: 'translate(-50%, 0)' },
      { opacity: 0, transform: 'translate(-50%, 10px)' }
    ], { duration: 150 });
  }

  function showToast(text) {
    els.toast.textContent = text;
    cancelExitAnimation(els.toast);
    els.toast.hidden = false;
    retriggerEnterClass(els.toast, 'toast-enter');
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      hideToast();
    }, 2200);
  }

  function hideToast() {
    if (!els.toast || els.toast.hidden) return;
    animateOutAndHide(els.toast, [
      { opacity: 1, transform: 'translate(-50%, 0)' },
      { opacity: 0, transform: 'translate(-50%, 10px)' }
    ], { duration: 160 });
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
  // Theme (라이트 ↔ 다크) — 설정 탭에서 전환, localStorage 저장
  // -------------------------------------------------------------------------
  const THEME_KEY = 'sudabang-theme';

  function applyDarkMode(dark, persist) {
    state.dark = Boolean(dark);
    document.documentElement.classList.toggle('dark', state.dark);
    for (const btn of [els.themeOptionLight, els.themeOptionDark]) {
      if (!btn) continue;
      const isActive = (btn.dataset.theme === 'dark') === state.dark;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.dark ? '#1a1d21' : '#ffffff');
    if (persist) {
      try { localStorage.setItem(THEME_KEY, state.dark ? 'dark' : 'light'); } catch (_) {}
    }
  }

  function initTheme() {
    let dark = false;
    try { dark = localStorage.getItem(THEME_KEY) === 'dark'; } catch (_) { /* default light */ }
    applyDarkMode(dark, false);
  }

  // -------------------------------------------------------------------------
  // Personal chat background (설정 → 채팅 배경) — localStorage 저장
  // -------------------------------------------------------------------------
  function buildChatBgGrid() {
    if (!els.chatBgGrid) return;
    els.chatBgGrid.textContent = '';
    for (const preset of CHAT_BG_PRESETS) {
      const selected = state.chatBg === preset.id;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'chat-bg-tile' + (selected ? ' selected' : '');
      tile.id = `chat-bg-${preset.id}`;
      tile.dataset.bg = preset.id;
      tile.setAttribute('role', 'radio');
      tile.setAttribute('aria-checked', selected ? 'true' : 'false');
      tile.setAttribute('aria-label', `채팅 배경 ${preset.label}`);
      const sw = document.createElement('span');
      sw.className = 'chat-bg-swatch';
      sw.style.background = preset.swatch;
      if (preset.size) sw.style.backgroundSize = preset.size;
      const label = document.createElement('span');
      label.className = 'chat-bg-label';
      label.textContent = preset.label;
      tile.appendChild(sw);
      tile.appendChild(label);
      tile.addEventListener('click', () => applyChatBg(preset.id, true));
      els.chatBgGrid.appendChild(tile);
    }
  }

  function applyChatBg(id, persist) {
    const known = CHAT_BG_PRESETS.some((p) => p.id === id);
    state.chatBg = known ? id : 'default';
    if (persist) {
      try {
        if (state.chatBg === 'default') localStorage.removeItem(CHAT_BG_KEY);
        else localStorage.setItem(CHAT_BG_KEY, state.chatBg);
      } catch (_) { /* storage unavailable */ }
    }
    if (els.messagesWrap) {
      for (const preset of CHAT_BG_PRESETS) els.messagesWrap.classList.remove(`chat-bg-${preset.id}`);
      if (state.chatBg !== 'default') els.messagesWrap.classList.add(`chat-bg-${state.chatBg}`);
    }
    buildChatBgGrid();
  }

  function initChatBg() {
    let saved = 'default';
    try { saved = localStorage.getItem(CHAT_BG_KEY) || 'default'; } catch (_) { /* default */ }
    if (!CHAT_BG_PRESETS.some((p) => p.id === saved)) saved = 'default';
    state.chatBg = saved;
    applyChatBg(state.chatBg, false);
  }

  // ---------------------------------------------------------------------------
  // Real-time notifications (v3.2)
  //   - multi-room subscription: `subscribe-rooms` → server pushes `room-notify`
  //   - in-app banner, browser Notification (when allowed), Web Audio chime + vibrate
  //   - settings: new-message notifications / sound / browser permission
  // ---------------------------------------------------------------------------
  function roomKeyOf(room) {
    if (!room) return null;
    return room.isFree ? 'free' : String(room.code || '').toUpperCase();
  }

  function applyNotifyPrefsToUi() {
    if (els.notifyEnabledToggle) els.notifyEnabledToggle.setAttribute('aria-checked', state.notifyEnabled ? 'true' : 'false');
    if (els.notifySoundToggle) els.notifySoundToggle.setAttribute('aria-checked', state.notifySound ? 'true' : 'false');
  }

  function initNotifications() {
    try {
      if (localStorage.getItem(NOTIFY_ENABLED_KEY) === '0') state.notifyEnabled = false;
      if (localStorage.getItem(NOTIFY_SOUND_KEY) === '0') state.notifySound = false;
    } catch (_) { /* storage unavailable: defaults stay on */ }
    applyNotifyPrefsToUi();
    updateNotifyPermissionUi();
  }

  function setNotifyEnabled(on) {
    state.notifyEnabled = Boolean(on);
    try { localStorage.setItem(NOTIFY_ENABLED_KEY, state.notifyEnabled ? '1' : '0'); } catch (_) {}
    applyNotifyPrefsToUi();
    if (!state.notifyEnabled) hideNotifyBanner();
    else ensureNotifySocket();
    showToast(state.notifyEnabled ? '새 메시지 알림을 켰어요.' : '새 메시지 알림을 껐어요.');
  }

  function setNotifySound(on) {
    state.notifySound = Boolean(on);
    try { localStorage.setItem(NOTIFY_SOUND_KEY, state.notifySound ? '1' : '0'); } catch (_) {}
    applyNotifyPrefsToUi();
    showToast(state.notifySound ? '알림음을 켰어요.' : '알림음을 껐어요.');
  }

  function notificationSupported() {
    return typeof window !== 'undefined' && typeof window.Notification === 'function';
  }

  function notifyPermission() {
    if (!notificationSupported()) return 'unsupported';
    try { return window.Notification.permission || 'default'; } catch (_) { return 'unsupported'; }
  }

  function updateNotifyPermissionUi() {
    const status = els.notifyPermissionStatus;
    const btn = els.notifyPermissionBtn;
    if (!status) return;
    const perm = notifyPermission();
    status.classList.remove('granted', 'denied');
    if (perm === 'unsupported') {
      status.textContent = '이 브라우저는 시스템 알림을 지원하지 않아요. 인앱 배너로 알려 드려요.';
      if (btn) { btn.disabled = true; btn.textContent = '지원 안 함'; }
      return;
    }
    if (perm === 'granted') {
      status.textContent = '허용됨 · 탭이 백그라운드이거나 다른 방에 있을 때 시스템 알림이 떠요.';
      status.classList.add('granted');
      if (btn) { btn.disabled = true; btn.textContent = '허용됨'; }
      return;
    }
    if (perm === 'denied') {
      status.textContent = '차단됨 · 브라우저의 사이트 설정에서 알림을 허용해 주세요.';
      status.classList.add('denied');
      if (btn) { btn.disabled = false; btn.textContent = '다시 요청'; }
      return;
    }
    status.textContent = '아직 허용하지 않았어요. 허용하면 백그라운드에서도 알려 드려요.';
    if (btn) { btn.disabled = false; btn.textContent = '알림 허용'; }
  }

  function requestNotifyPermission() {
    if (!notificationSupported()) {
      updateNotifyPermissionUi();
      showToast('이 브라우저는 시스템 알림을 지원하지 않아 인앱 배너로 알려 드려요.');
      return;
    }
    let done = false;
    const finish = (perm) => {
      if (done) return;
      done = true;
      updateNotifyPermissionUi();
      if (perm === 'granted') showToast('브라우저 알림을 허용했어요.');
      else if (perm === 'denied') showToast('브라우저 알림이 차단되어 있어요.');
    };
    try {
      const maybe = window.Notification.requestPermission(finish);
      if (maybe && typeof maybe.then === 'function') maybe.then(finish).catch(() => {});
    } catch (_) {
      updateNotifyPermissionUi();
    }
  }

  function notifyRoomKeys() {
    const keys = new Set(['free']);
    for (const r of state.joinedRooms) {
      if (r && r.code) keys.add(String(r.code).toUpperCase());
    }
    if (!state.account) {
      for (const c of guestRoomCodes()) keys.add(c);
    }
    return Array.from(keys);
  }

  // Ask the server (on the in-room socket or the list-screen notify socket) to push
  // `room-notify` events for every room this user participates in.
  function sendNotifySubscription() {
    const rooms = notifyRoomKeys();
    const send = (ws) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      try { ws.send(JSON.stringify({ type: 'subscribe-rooms', rooms })); } catch (_) {}
    };
    if (state.ws && state.joined) send(state.ws);
    if (state.notifyWs) send(state.notifyWs);
  }

  function closeNotifySocket() {
    if (!state.notifyWs) return;
    const ws = state.notifyWs;
    state.notifyWs = null;
    ws.onopen = null;
    ws.onmessage = null;
    ws.onclose = null;
    ws.onerror = () => {};
    try { ws.close(); } catch (_) {}
  }

  function ensureNotifySocket() {
    if (state.ws || state.joined || state.joining) return; // the in-room socket already subscribes
    if (state.notifyWs && (state.notifyWs.readyState === 0 || state.notifyWs.readyState === 1)) {
      sendNotifySubscription();
      return;
    }
    let ws;
    try { ws = new WebSocket(wsUrl()); } catch (_) { return; }
    state.notifyWs = ws;
    ws.onopen = () => {
      if (state.notifyWs !== ws) return;
      try { ws.send(JSON.stringify({ type: 'subscribe-rooms', rooms: notifyRoomKeys() })); } catch (_) {}
    };
    ws.onmessage = (event) => {
      if (state.notifyWs !== ws) return;
      if (!pageAlive()) return;
      let msg;
      try { msg = JSON.parse(event.data); } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'room-notify') handleRoomNotify(msg);
    };
    ws.onerror = () => {};
    ws.onclose = () => {
      if (state.notifyWs !== ws) return;
      state.notifyWs = null;
      if (state.ws || state.joined) return;
      window.setTimeout(() => {
        if (pageAlive() && !state.ws && !state.joined) ensureNotifySocket();
      }, 4000);
    };
  }

  function updateRoomListPreview(code, preview, createdAt) {
    const iso = createdAt || new Date().toISOString();
    if (code === 'free') {
      state.freeListing = Object.assign({}, state.freeListing || {}, { lastMessage: { text: preview, createdAt: iso } });
      return;
    }
    const entry = state.joinedRooms.find((r) => r && String(r.code || '').toUpperCase() === code);
    if (entry) entry.lastMessage = { text: preview, createdAt: iso };
  }

  function handleRoomNotify(msg) {
    const code = msg.roomCode === 'free' ? 'free' : String(msg.roomCode || '').toUpperCase();
    if (!/^(free|[A-Z0-9]{6})$/.test(code)) return;
    // The room open in the chat pane already renders its messages directly.
    if (state.joined && state.room && !els.chatView.hidden && roomKeyOf(state.room) === code) return;
    state.unreadCounts.set(code, (state.unreadCounts.get(code) || 0) + 1);
    const roomName = msg.roomName || (code === 'free' ? '자유채팅' : '팀 채팅방');
    const sender = msg.sender || '익명';
    const preview = msg.preview || '';
    updateRoomListPreview(code, preview, msg.createdAt);
    renderRoomList();
    if (!state.notifyEnabled) return;
    showNotifyBanner({ roomCode: code, roomName, sender, preview });
    playNotifySound();
    vibrateNotify();
    const viewingOtherRoom = Boolean(state.joined && state.room && !els.chatView.hidden && roomKeyOf(state.room) !== code);
    if (document.hidden || viewingOtherRoom) {
      showSystemNotification({ roomCode: code, roomName, sender, preview });
    }
  }

  function showNotifyBanner(payload) {
    if (!els.notifyBanner) return;
    cancelExitAnimation(els.notifyBanner);
    state.notifyBannerCode = payload.roomCode;
    if (els.notifyBannerRoom) els.notifyBannerRoom.textContent = `[${payload.roomName}]`;
    if (els.notifyBannerBody) els.notifyBannerBody.textContent = `${payload.sender}: ${payload.preview}`;
    els.notifyBanner.hidden = false;
    retriggerEnterClass(els.notifyBanner, 'is-entering');
    window.clearTimeout(state.notifyBannerTimer);
    state.notifyBannerTimer = window.setTimeout(() => { hideNotifyBanner(); }, 4500);
  }

  function hideNotifyBanner() {
    window.clearTimeout(state.notifyBannerTimer);
    state.notifyBannerTimer = null;
    if (!els.notifyBanner || els.notifyBanner.hidden) return;
    animateOutAndHide(els.notifyBanner, [
      { opacity: 1, transform: 'translate(-50%, 0)' },
      { opacity: 0, transform: 'translate(-50%, -14px)' }
    ], { duration: 170 });
  }

  function openRoomFromNotification(rawCode) {
    const code = rawCode === 'free' ? 'free' : String(rawCode || '').toUpperCase();
    if (!/^(free|[A-Z0-9]{6})$/.test(code)) return;
    hideNotifyBanner();
    state.unreadCounts.delete(code);
    if (state.joining) return;
    if (state.joined && state.room && roomKeyOf(state.room) === code) {
      switchNavTab('chat');
      renderRoomList();
      return;
    }
    clearEntryErrors();
    switchNavTab('chat');
    connect({ roomKey: code, nickname: nicknameForJoin(), avatar: state.avatar }, { source: code === 'free' ? 'free' : 'team' });
  }

  function playNotifySound() {
    if (!state.notifySound) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioCtor !== 'function') return;
    try {
      if (!state.audioCtx) state.audioCtx = new AudioCtor();
      const ctx = state.audioCtx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try { ctx.resume(); } catch (_) {}
      }
      const base = ctx.currentTime + 0.01;
      const tones = [880, 1174.66];
      tones.forEach((freq, i) => {
        const at = base + i * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, at);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.16, at + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.24);
      });
    } catch (_) { /* audio unavailable: silent */ }
  }

  function vibrateNotify() {
    if (!state.notifySound) return;
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([60, 40, 60]);
    } catch (_) {}
  }

  function showSystemNotification(payload) {
    if (!notificationSupported() || notifyPermission() !== 'granted') return;
    try {
      const note = new window.Notification(`${payload.roomName} · ${payload.sender}`, {
        body: payload.preview,
        tag: `sudabang-${payload.roomCode}`,
        renotify: true
      });
      note.onclick = () => {
        if (document.hidden) {
          try { window.focus(); } catch (_) {}
        }
        try { note.close(); } catch (_) {}
        openRoomFromNotification(payload.roomCode);
      };
    } catch (_) {
      /* in-app browsers may expose Notification but refuse to construct it: banner already covers this */
    }
  }

  // -------------------------------------------------------------------------
  // Left rail tabs (채팅 / 친구 / 설정)
  // -------------------------------------------------------------------------
  function switchNavTab(tab) {
    const next = tab === 'friends' || tab === 'settings' ? tab : 'chat';
    state.navTab = next;
    const panels = { chat: els.panelChat, friends: els.panelFriends, settings: els.panelSettings };
    const buttons = { chat: els.navChat, friends: els.navFriends, settings: els.navSettings };
    Object.keys(panels).forEach((key) => {
      if (panels[key]) panels[key].hidden = key !== next;
      if (buttons[key]) {
        buttons[key].classList.toggle('active', key === next);
        if (key === next) buttons[key].setAttribute('aria-current', 'page');
        else buttons[key].removeAttribute('aria-current');
      }
    });
    if (next === 'friends') renderFriends();
    if (next === 'settings') refreshProfileCard();
  }

  // -------------------------------------------------------------------------
  // List panel: room list (자유채팅 + 내가 참여 중인 팀 채팅방), search, friends
  // -------------------------------------------------------------------------
  function applyRoomSearch() {
    const q = (els.roomSearch ? els.roomSearch.value : '').trim().toLowerCase();
    const items = document.querySelectorAll('#room-list .room-item');
    for (const item of items) {
      const hay = (item.dataset.search || item.textContent || '').toLowerCase();
      item.hidden = Boolean(q) && !hay.includes(q);
    }
  }

  function refreshProfileCard() {
    if (!els.listProfileAvatar) return;
    const loggedIn = Boolean(state.account);
    const typed = getNickname();
    const nick = loggedIn ? accountNickname() : (typed || '나');
    fillAvatar(els.listProfileAvatar, state.avatar, nick, loggedIn ? state.account.senderId : 'list-profile');
  }

  // ---- Guest room memberships (localStorage) ----
  function guestRoomCodes() {
    try {
      const raw = JSON.parse(localStorage.getItem(GUEST_ROOMS_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      const out = [];
      for (const c of raw) {
        const code = String(c || '').toUpperCase();
        if (/^[A-Z0-9]{6}$/.test(code) && !out.includes(code)) out.push(code);
      }
      return out;
    } catch (_) {
      return [];
    }
  }

  function saveGuestRoomCodes(codes) {
    try {
      if (codes && codes.length) localStorage.setItem(GUEST_ROOMS_KEY, JSON.stringify(codes.slice(0, 30)));
      else localStorage.removeItem(GUEST_ROOMS_KEY);
    } catch (_) { /* storage unavailable */ }
  }

  function addGuestRoom(code) {
    const clean = String(code || '').toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(clean)) return;
    const codes = guestRoomCodes().filter((c) => c !== clean);
    codes.unshift(clean);
    saveGuestRoomCodes(codes);
  }

  function removeGuestRoom(code) {
    const clean = String(code || '').toUpperCase();
    if (!clean) return;
    saveGuestRoomCodes(guestRoomCodes().filter((c) => c !== clean));
  }

  function rememberRoom(room) {
    if (!room || room.isFree || !room.code) return;
    // Guests keep the room code in this browser so the room stays in the list
    // until they explicitly leave. Logged-in accounts are stored in Postgres.
    if (!state.account) addGuestRoom(room.code);
    loadRoomList();
  }

  function formatRoomTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    if (dateKey(d) === dateKey(now)) return formatTime(d);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }

  function pageAlive() {
    return typeof document !== 'undefined' && Boolean(document) && Boolean(document.body);
  }

  async function loadRoomList() {
    const seq = (state.roomListSeq = (state.roomListSeq || 0) + 1);
    let teamRooms = [];
    let freeListing = null;
    try {
      if (state.account) {
        const res = await fetch('/api/account/rooms', { credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            teamRooms = Array.isArray(data.rooms) ? data.rooms : [];
            freeListing = data.free || null;
          }
        }
      } else {
        const codes = guestRoomCodes();
        const res = await fetch('/api/rooms/browse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ codes })
        });
        const data = await res.json();
        if (data && data.ok) {
          teamRooms = Array.isArray(data.rooms) ? data.rooms : [];
          freeListing = data.free || null;
          const missing = Array.isArray(data.missing) ? data.missing : [];
          if (missing.length) {
            const alive = new Set(teamRooms.map((r) => r.code));
            saveGuestRoomCodes(codes.filter((c) => alive.has(c)));
          }
        }
      }
    } catch (_) { /* offline: keep whatever is shown */ }
    if (!pageAlive()) return;
    if (seq !== state.roomListSeq) return; // a newer refresh already won
    state.joinedRooms = teamRooms;
    if (freeListing) state.freeListing = freeListing;
    renderRoomList();
    sendNotifySubscription();
  }

  function renderRoomList() {
    if (!pageAlive() || !els.roomList) return;
    els.roomList.textContent = '';
    const currentKey = state.room ? (state.room.isFree ? 'free' : state.room.code) : null;
    const inChat = !els.chatView.hidden;

    const entries = [];
    entries.push(Object.assign({
      code: 'free',
      room: { isFree: true, name: '자유채팅', description: '누구나 바로 들어와 이야기해요' },
      lastMessage: null,
      onlineCount: 0
    }, state.freeListing || {}));
    for (const r of state.joinedRooms) entries.push(r);

    if (els.roomListEmpty) els.roomListEmpty.hidden = entries.length > 0;
    for (const entry of entries) {
      const room = entry.room || {};
      const isFree = Boolean(room.isFree || entry.code === 'free');
      const key = isFree ? 'free' : entry.code;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'room-item' + (inChat && currentKey === key ? ' active-room' : '');
      btn.id = isFree ? 'room-item-free' : `room-item-${entry.code}`;
      btn.dataset.room = key;
      btn.dataset.search = `${room.name || ''} ${room.description || ''} ${room.tag || ''} ${isFree ? '자유채팅 공개' : '팀 채팅방'}`.toLowerCase();

      const av = document.createElement('span');
      av.className = 'room-item-avatar' + (isFree ? '' : ' team');
      av.setAttribute('aria-hidden', 'true');
      if (isFree) av.innerHTML = window.SUDA ? window.SUDA.icon('room', 20) : '';
      else av.textContent = initialOf(room.name || '팀');

      const body = document.createElement('span');
      body.className = 'room-item-body';
      const top = document.createElement('span');
      top.className = 'room-item-top';
      const name = document.createElement('span');
      name.className = 'room-item-name';
      name.textContent = room.name || (isFree ? '자유채팅' : '팀 채팅방');
      const time = document.createElement('span');
      time.className = 'room-item-time';
      time.textContent = formatRoomTime(entry.lastMessage && entry.lastMessage.createdAt);
      top.appendChild(name);
      top.appendChild(time);
      const preview = document.createElement('span');
      preview.className = 'room-item-preview';
      preview.textContent = entry.lastMessage && entry.lastMessage.text
        ? textToPlain(entry.lastMessage.text)
        : (room.description || (isFree ? '누구나 바로 들어와 실시간으로 이야기해요' : '팀 채팅방'));
      body.appendChild(top);
      body.appendChild(preview);

      btn.appendChild(av);
      btn.appendChild(body);
      if (Number(entry.onlineCount) > 0) {
        const badge = document.createElement('span');
        badge.className = 'room-item-badge' + (isFree ? ' free' : '');
        badge.textContent = String(entry.onlineCount);
        badge.title = '지금 접속 중인 인원';
        btn.appendChild(badge);
      }

      const unread = state.unreadCounts.get(key) || 0;
      if (unread > 0) {
        const unreadBadge = document.createElement('span');
        unreadBadge.className = 'room-item-unread';
        unreadBadge.id = `room-unread-${key}`;
        unreadBadge.textContent = unread > 99 ? '99+' : String(unread);
        unreadBadge.title = `안 읽은 메시지 ${unread}개`;
        unreadBadge.setAttribute('aria-label', `안 읽은 메시지 ${unread}개`);
        btn.appendChild(unreadBadge);
      }

      btn.addEventListener('click', () => {
        state.unreadCounts.delete(key);
        if (isFree) {
          if (state.room && state.room.isFree && !els.chatView.hidden) { switchNavTab('chat'); return; }
          if (state.joining) return;
          clearEntryErrors();
          switchNavTab('chat');
          connect({ roomKey: 'free', nickname: nicknameForJoin(), avatar: state.avatar }, { source: 'free' });
        } else {
          if (state.room && !state.room.isFree && state.room.code === entry.code && !els.chatView.hidden) { switchNavTab('chat'); return; }
          if (state.joining) return;
          clearEntryErrors();
          switchNavTab('chat');
          connect({ roomKey: entry.code, nickname: nicknameForJoin(), avatar: state.avatar }, { source: 'team' });
        }
      });
      els.roomList.appendChild(btn);
    }
    applyRoomSearch();
  }

  function renderRecentRooms() {
    renderRoomList();
  }

  function rememberPeople(list) {
    if (!Array.isArray(list)) return false;
    let changed = false;
    for (const p of list) {
      if (!p || !p.id) continue;
      const prev = state.knownPeople.get(p.id);
      const nextAvatar = p.avatar || null;
      if (!prev || prev.nickname !== p.nickname || JSON.stringify(prev.avatar || null) !== JSON.stringify(nextAvatar)) {
        state.knownPeople.set(p.id, { id: p.id, nickname: p.nickname || '익명', avatar: nextAvatar });
        changed = true;
      }
    }
    if (changed && state.navTab === 'friends') renderFriends();
    return changed;
  }

  function renderFriends() {
    if (!els.friendsList) return;
    els.friendsList.textContent = '';
    const people = Array.from(state.knownPeople.values());
    if (els.friendsEmpty) els.friendsEmpty.hidden = people.length > 0;
    for (const person of people) {
      const li = document.createElement('li');
      li.className = 'friend-item';
      const av = document.createElement('span');
      av.className = 'avatar';
      fillAvatar(av, person.avatar, person.nickname, person.id);
      const info = document.createElement('span');
      info.className = 'friend-info';
      const name = document.createElement('span');
      name.className = 'friend-name';
      const isMe = state.you && person.id === state.you.id;
      name.textContent = isMe ? `${person.nickname} (나)` : person.nickname;
      const status = document.createElement('span');
      status.className = 'friend-status';
      status.textContent = state.onlineIds.has(person.id) ? '지금 같은 방에 있어요' : '함께 대화했던 사람';
      info.appendChild(name);
      info.appendChild(status);
      li.appendChild(av);
      li.appendChild(info);
      if (state.onlineIds.has(person.id)) {
        const dot = document.createElement('span');
        dot.className = 'friend-online';
        dot.title = '접속 중';
        li.appendChild(dot);
      }
      els.friendsList.appendChild(li);
    }
  }

  // -------------------------------------------------------------------------
  // Chat header helpers: info panel, in-room search, plus menu
  // -------------------------------------------------------------------------
  function toggleInfoPanel(force) {
    const open = typeof force === 'boolean' ? force : els.infoPanel.hidden;
    els.infoPanel.hidden = !open;
    els.presencePill.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (els.chatMenuBtn) els.chatMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function applyChatSearch() {
    const q = (els.chatSearchInput ? els.chatSearchInput.value : '').trim().toLowerCase();
    state.chatSearch = q;
    const rows = els.messages.querySelectorAll('.msg-row');
    for (const row of rows) {
      row.hidden = Boolean(q) && !(row.textContent || '').toLowerCase().includes(q);
    }
  }

  function toggleChatSearch(force) {
    if (!els.chatSearchBar) return;
    const open = typeof force === 'boolean' ? force : els.chatSearchBar.hidden;
    els.chatSearchBar.hidden = !open;
    if (open) {
      window.setTimeout(() => { try { els.chatSearchInput.focus(); } catch (_) {} }, 30);
    } else {
      els.chatSearchInput.value = '';
      applyChatSearch();
    }
  }

  function closePlusMenu() {
    if (!els.plusMenu || els.plusMenu.hidden) return;
    els.plusMenu.hidden = true;
    els.plusBtn.setAttribute('aria-expanded', 'false');
  }

  function togglePlusMenu(force) {
    if (!els.plusMenu) return;
    const open = typeof force === 'boolean' ? force : els.plusMenu.hidden;
    els.plusMenu.hidden = !open;
    if (open) retriggerEnterClass(els.plusMenu, 'pop-enter');
    els.plusBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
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
        node.innerHTML = window.SUDA ? window.SUDA.avatarSvg(preset.id, 44) : '';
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
    fillAvatar(els.headerAvatar, state.avatar, state.account ? accountNickname() : '', state.account ? state.account.senderId : 'header-avatar');
    if (!els.profileModal.hidden) updateProfilePreview();
    refreshProfileCard();
  }

  // -------------------------------------------------------------------------
  // Account: login / register / logout / admin mode
  // -------------------------------------------------------------------------
  function cloneAvatar(avatar) {
    return avatar ? JSON.parse(JSON.stringify(avatar)) : null;
  }

  function isAdmin() {
    return Boolean(state.account && state.account.role === 'admin');
  }

  function accountNickname() {
    return state.account ? (state.account.nickname || state.account.username) : '';
  }

  function applyAccountHeader() {
    const account = state.account;
    const loggedIn = Boolean(account);
    els.authGuest.hidden = loggedIn;
    els.authUser.hidden = !loggedIn;
    const admin = loggedIn && account.role === 'admin';
    els.adminBadge.hidden = !admin;
    els.openAdminBtn.hidden = !admin;
    els.chatAdminBadge.hidden = !admin;
    if (loggedIn) {
      els.headerUsername.textContent = '@' + account.username;
      els.profileAccountNote.textContent = admin
        ? `관리자 계정 @${account.username}으로 로그인됨 · 관리자 모드가 활성화되어 있어요`
        : `@${account.username} 계정으로 로그인됨 · 닉네임과 프로필 사진이 계정에 저장돼요`;
      els.profileAccountNote.classList.add('logged-in');
    } else {
      els.headerUsername.textContent = '';
      els.profileAccountNote.textContent = '로그인하면 닉네임과 프로필 사진이 계정에 저장되고, 다른 기기에서도 이어서 쓸 수 있어요.';
      els.profileAccountNote.classList.remove('logged-in');
    }
    if (els.settingsAccountStatus) {
      els.settingsAccountStatus.textContent = loggedIn
        ? (admin
          ? `관리자 계정 @${account.username}(으)로 로그인됨 · 관리자 모드가 활성화되어 있어요`
          : `@${account.username} 계정으로 로그인됨 · 닉네임과 프로필 사진이 계정에 저장돼요`)
        : '로그인하지 않았어요. 로그인하면 닉네임·프로필 사진과 대화 내역이 계정에 이어져요.';
    }
    if (els.settingsGuestActions) els.settingsGuestActions.hidden = loggedIn;
    if (els.settingsUserActions) els.settingsUserActions.hidden = !loggedIn;
    if (els.settingsAdminBtn) els.settingsAdminBtn.hidden = !admin;
    fillAvatar(els.headerAvatar, state.avatar, loggedIn ? accountNickname() : '', loggedIn ? account.senderId : 'header-avatar');
  }

  function applyAccount(account) {
    state.account = account || null;
    if (state.account) {
      state.avatar = cloneAvatar(state.account.avatar);
      els.globalNickname.value = state.account.nickname || state.account.username;
    } else {
      state.avatar = null;
      els.globalNickname.value = '';
    }
    if (!isAdmin() && !els.adminModal.hidden) closeAdminModal();
    applyAccountHeader();
    refreshOwnAvatar();
    loadRoomList();
  }

  function updateAccountFromServer(account) {
    state.account = account || null;
    applyAccountHeader();
    refreshOwnAvatar();
  }

  async function persistAccountProfile(updates) {
    if (!state.account) return false;
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(updates)
      });
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (!res.ok || !data || !data.ok) {
        showToast((data && data.error) || '계정 정보를 저장하지 못했어요.');
        return false;
      }
      updateAccountFromServer(data.account);
      if (Object.prototype.hasOwnProperty.call(updates, 'avatar')) {
        state.avatar = cloneAvatar(data.account.avatar);
      }
      refreshOwnAvatar();
      return true;
    } catch (_) {
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
      return false;
    }
  }

  async function loadMe() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok && data.account) applyAccount(data.account);
    } catch (_) {
      /* offline: stay as guest */
    }
  }

  function clearAuthError() {
    els.authError.hidden = true;
    els.authError.textContent = '';
  }

  function showAuthError(message) {
    els.authError.textContent = message;
    els.authError.hidden = false;
  }

  function setAuthMode(mode) {
    state.authMode = mode === 'register' ? 'register' : 'login';
    const register = state.authMode === 'register';
    els.authTabLogin.classList.toggle('active', !register);
    els.authTabRegister.classList.toggle('active', register);
    els.authTabLogin.setAttribute('aria-selected', register ? 'false' : 'true');
    els.authTabRegister.setAttribute('aria-selected', register ? 'true' : 'false');
    els.authModalTitle.textContent = register ? '회원가입' : '로그인';
    els.authPw2Field.hidden = !register;
    els.authNicknameField.hidden = !register;
    els.authSubmitBtn.textContent = register ? '계정 만들기' : '로그인';
    els.authSwitchBtn.textContent = register ? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입';
    els.authPw.setAttribute('autocomplete', register ? 'new-password' : 'current-password');
    els.authPw.placeholder = register ? '4자 이상' : '비밀번호';
  }

  function openAuthModal(mode) {
    closePicker();
    clearAuthError();
    els.authForm.reset();
    setAuthMode(mode || 'login');
    els.authModal.hidden = false;
    window.setTimeout(() => {
      try { els.authUsername.focus(); } catch (_) {}
    }, 30);
  }

  function closeAuthModal() {
    els.authModal.hidden = true;
    els.authForm.reset();
    clearAuthError();
  }

  function setAuthBusy(busy) {
    state.authBusy = Boolean(busy);
    els.authSubmitBtn.disabled = state.authBusy;
    els.authSubmitBtn.textContent = state.authBusy
      ? (state.authMode === 'register' ? '만드는 중…' : '로그인 중…')
      : (state.authMode === 'register' ? '계정 만들기' : '로그인');
  }

  async function submitAuthForm() {
    if (state.authBusy) return;
    clearAuthError();
    const register = state.authMode === 'register';
    const username = els.authUsername.value.trim().toLowerCase();
    const password = els.authPw.value;

    if (!username) {
      showAuthError('아이디를 입력해 주세요.');
      shake(els.authUsername); els.authUsername.focus(); return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      showAuthError('아이디는 영문·숫자·밑줄(_) 3~20자로 입력해 주세요.');
      shake(els.authUsername); els.authUsername.focus(); return;
    }
    if (!password) {
      showAuthError('비밀번호를 입력해 주세요.');
      shake(els.authPw); els.authPw.focus(); return;
    }
    if (password.length < 4) {
      showAuthError('비밀번호는 4자 이상 입력해 주세요.');
      shake(els.authPw); els.authPw.focus(); return;
    }

    const payload = { username, password };
    if (register) {
      if (els.authPw2.value !== password) {
        showAuthError('비밀번호 확인이 일치하지 않아요. 다시 입력해 주세요.');
        shake(els.authPw2); els.authPw2.focus(); return;
      }
      const nickname = els.authNickname.value.trim();
      if (nickname) payload.nickname = nickname;
    }

    setAuthBusy(true);
    try {
      const res = await fetch(register ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (!res.ok || !data || !data.ok) {
        showAuthError((data && data.error) || '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
        setAuthBusy(false);
        return;
      }
      setAuthBusy(false);
      applyAccount(data.account);
      closeAuthModal();
      const name = data.account.nickname || data.account.username;
      showToast(register ? `회원가입을 마쳤어요. ${name}님, 반가워요!` : `${name}님, 다시 오신 걸 환영해요!`);
      if (data.account.role === 'admin') {
        window.setTimeout(() => {
          showToast('관리자 모드가 활성화되었어요. 헤더의 [관리자 모드] 버튼을 눌러 보세요.');
        }, 1400);
      }
    } catch (_) {
      showAuthError('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
      setAuthBusy(false);
    }
  }

  async function logoutAccount() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch (_) {
      /* ignore */
    }
    if (!els.adminModal.hidden) closeAdminModal();
    applyAccount(null);
    showToast('로그아웃했어요.');
  }

  // -------------------------------------------------------------------------
  // Admin mode panel (role === 'admin' only; the server enforces 403)
  // -------------------------------------------------------------------------
  function clearAdminError() {
    els.adminError.hidden = true;
    els.adminError.textContent = '';
  }

  function showAdminError(message) {
    if (!message) return;
    els.adminError.textContent = message;
    els.adminError.hidden = false;
  }

  async function adminRequest(path, opts = {}) {
    const res = await fetch(`/api/admin${path}`, {
      method: opts.method || 'GET',
      headers: opts.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      credentials: 'same-origin'
    });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (res.status === 401) {
      applyAccount(null);
      closeAdminModal();
      showToast('다시 로그인해 주세요.');
      throw new Error('login_required');
    }
    if (!res.ok || !data || !data.ok) {
      const message = (data && data.error) || '요청을 처리하지 못했어요.';
      if (res.status === 403 && data && data.code === 'admin_required') {
        closeAdminModal();
      }
      showToast(message);
      throw new Error(message);
    }
    return data;
  }

  function adminEmptyItem(text) {
    const li = document.createElement('li');
    li.className = 'admin-empty';
    li.textContent = text;
    return li;
  }

  function adminStat(label, value) {
    const box = document.createElement('div');
    box.className = 'admin-stat';
    const strong = document.createElement('strong');
    strong.textContent = String(value);
    const span = document.createElement('span');
    span.textContent = label;
    box.appendChild(strong);
    box.appendChild(span);
    return box;
  }

  function formatDateShort(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
  }

  async function loadAdminOverview() {
    try {
      const data = await adminRequest('/overview');
      const s = data.stats || {};
      els.adminStats.textContent = '';
      els.adminStats.appendChild(adminStat('전체 계정', s.accounts || 0));
      els.adminStats.appendChild(adminStat('차단된 계정', s.banned || 0));
      els.adminStats.appendChild(adminStat('팀 채팅방', s.teamRooms || 0));
      els.adminStats.appendChild(adminStat('전체 메시지', s.totalMessages || 0));
      els.adminStats.appendChild(adminStat('자유채팅 메시지', s.freeMessages || 0));
      els.adminStats.appendChild(adminStat('접속자', (s.freeOnline || 0) + (s.teamOnline || 0)));
      if (document.activeElement !== els.adminFreeNotice) {
        els.adminFreeNotice.value = (data.freeRoom && data.freeRoom.notice) || '';
      }
      els.adminOnlineList.textContent = '';
      const online = Array.isArray(data.online) ? data.online : [];
      if (!online.length) els.adminOnlineList.appendChild(adminEmptyItem('지금 접속 중인 사람이 없어요.'));
      for (const p of online) {
        const li = document.createElement('li');
        const main = document.createElement('div');
        main.className = 'admin-item-main';
        const title = document.createElement('span');
        title.className = 'admin-item-title';
        title.textContent = `${p.nickname}${p.account ? ` (@${p.account})` : ' (손님)'}`;
        const sub = document.createElement('span');
        sub.className = 'admin-item-sub';
        sub.textContent = `방: ${p.roomName}`;
        main.appendChild(title);
        main.appendChild(sub);
        li.appendChild(main);
        els.adminOnlineList.appendChild(li);
      }
    } catch (err) {
      if (err && err.message !== 'login_required') showAdminError(err.message);
    }
  }

  async function loadAdminRooms() {
    try {
      const data = await adminRequest('/rooms');
      els.adminRoomsList.textContent = '';
      const list = Array.isArray(data.rooms) ? data.rooms : [];
      if (!list.length) {
        els.adminRoomsList.appendChild(adminEmptyItem('만들어진 팀 채팅방이 없어요.'));
        return;
      }
      for (const room of list) {
        const li = document.createElement('li');
        const main = document.createElement('div');
        main.className = 'admin-item-main';
        const title = document.createElement('span');
        title.className = 'admin-item-title';
        title.textContent = `${room.name} · ${room.code}`;
        const sub = document.createElement('span');
        sub.className = 'admin-item-sub';
        sub.textContent = `메시지 ${room.totalMessages}개 · 접속 ${room.onlineCount}명${room.tag ? ` · ${room.tag}` : ''}`;
        main.appendChild(title);
        main.appendChild(sub);
        const actions = document.createElement('div');
        actions.className = 'admin-item-actions';
        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'btn secondary small';
        clearBtn.textContent = '메시지 초기화';
        clearBtn.addEventListener('click', () => adminClearRoom(room, clearBtn));
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn danger small';
        delBtn.textContent = '방 닫기';
        delBtn.addEventListener('click', () => adminDeleteRoom(room, delBtn));
        actions.appendChild(clearBtn);
        actions.appendChild(delBtn);
        li.appendChild(main);
        li.appendChild(actions);
        els.adminRoomsList.appendChild(li);
      }
    } catch (err) {
      if (err && err.message !== 'login_required') showAdminError(err.message);
    }
  }

  async function adminClearRoom(room, btn) {
    if (state.adminBusy) return;
    if (!window.confirm(`‘${room.name}’ 팀 채팅방의 모든 메시지를 초기화할까요?`)) return;
    state.adminBusy = true;
    btn.disabled = true;
    try {
      await adminRequest(`/rooms/${encodeURIComponent(room.code)}/clear`, { method: 'POST' });
      showToast('팀 채팅방 메시지를 초기화했어요.');
      await loadAdminRooms();
    } catch (err) {
      btn.disabled = false;
    }
    state.adminBusy = false;
  }

  async function adminDeleteRoom(room, btn) {
    if (state.adminBusy) return;
    if (!window.confirm(`‘${room.name}’ (${room.code}) 팀 채팅방을 닫을까요? 방 안의 사람들은 나가게 되고 메시지도 삭제돼요.`)) return;
    state.adminBusy = true;
    btn.disabled = true;
    try {
      await adminRequest(`/rooms/${encodeURIComponent(room.code)}`, { method: 'DELETE' });
      showToast('팀 채팅방을 닫았어요.');
      await loadAdminRooms();
    } catch (err) {
      btn.disabled = false;
    }
    state.adminBusy = false;
  }

  async function loadAdminAccounts() {
    try {
      const data = await adminRequest('/accounts');
      els.adminAccountsList.textContent = '';
      const list = Array.isArray(data.accounts) ? data.accounts : [];
      if (!list.length) {
        els.adminAccountsList.appendChild(adminEmptyItem('등록된 계정이 없어요.'));
        return;
      }
      for (const acc of list) {
        const li = document.createElement('li');
        const main = document.createElement('div');
        main.className = 'admin-item-main';
        const title = document.createElement('span');
        title.className = 'admin-item-title';
        title.textContent = `@${acc.username}`;
        if (acc.role === 'admin') {
          const tag = document.createElement('span');
          tag.className = 'admin-tag admin';
          tag.textContent = '관리자';
          title.appendChild(tag);
        }
        if (acc.isBanned) {
          const tag = document.createElement('span');
          tag.className = 'admin-tag banned';
          tag.textContent = '차단됨';
          title.appendChild(tag);
        }
        const sub = document.createElement('span');
        sub.className = 'admin-item-sub';
        sub.textContent = `닉네임: ${acc.nickname || acc.username} · 가입 ${formatDateShort(acc.createdAt)}`;
        main.appendChild(title);
        main.appendChild(sub);
        li.appendChild(main);
        if (acc.role !== 'admin') {
          const actions = document.createElement('div');
          actions.className = 'admin-item-actions';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = acc.isBanned ? 'btn secondary small' : 'btn danger small';
          btn.textContent = acc.isBanned ? '차단 해제' : '차단';
          btn.addEventListener('click', () => adminToggleBan(acc, btn));
          actions.appendChild(btn);
          li.appendChild(actions);
        }
        els.adminAccountsList.appendChild(li);
      }
    } catch (err) {
      if (err && err.message !== 'login_required') showAdminError(err.message);
    }
  }

  async function adminToggleBan(acc, btn) {
    if (state.adminBusy) return;
    const ban = !acc.isBanned;
    const message = ban
      ? `@${acc.username} 계정을 차단할까요? 로그인과 채팅이 막히고 현재 접속 중인 세션도 끊어져요.`
      : `@${acc.username} 계정의 차단을 해제할까요?`;
    if (!window.confirm(message)) return;
    state.adminBusy = true;
    btn.disabled = true;
    try {
      await adminRequest(`/accounts/${encodeURIComponent(acc.username)}/ban`, { method: 'POST', body: { banned: ban } });
      showToast(ban ? `@${acc.username} 계정을 차단했어요.` : `@${acc.username} 계정의 차단을 해제했어요.`);
      await loadAdminAccounts();
    } catch (err) {
      btn.disabled = false;
    }
    state.adminBusy = false;
  }

  function switchAdminTab(tab) {
    state.adminTab = tab;
    const panels = { overview: els.adminPanelOverview, rooms: els.adminPanelRooms, accounts: els.adminPanelAccounts };
    const tabs = { overview: els.adminTabOverview, rooms: els.adminTabRooms, accounts: els.adminTabAccounts };
    for (const key of Object.keys(panels)) {
      const active = key === tab;
      panels[key].hidden = !active;
      tabs[key].classList.toggle('active', active);
      tabs[key].setAttribute('aria-selected', active ? 'true' : 'false');
    }
    clearAdminError();
    if (tab === 'overview') loadAdminOverview();
    else if (tab === 'rooms') loadAdminRooms();
    else if (tab === 'accounts') loadAdminAccounts();
  }

  function openAdminModal() {
    if (!isAdmin()) return;
    closePicker();
    clearAdminError();
    els.adminModal.hidden = false;
    switchAdminTab('overview');
  }

  function closeAdminModal() {
    els.adminModal.hidden = true;
  }

  async function adminSaveFreeNotice() {
    if (!isAdmin() || state.adminBusy) return;
    const notice = els.adminFreeNotice.value;
    state.adminBusy = true;
    els.adminFreeNoticeSave.disabled = true;
    try {
      await adminRequest('/free/notice', { method: 'PUT', body: { notice } });
      showToast(notice.trim() ? '자유채팅 공지를 저장했어요.' : '자유채팅 공지를 비웠어요.');
      loadAdminOverview();
    } catch (err) {
      if (err && err.message !== 'login_required') showAdminError(err.message);
    }
    state.adminBusy = false;
    els.adminFreeNoticeSave.disabled = false;
  }

  async function adminClearFree() {
    if (!isAdmin() || state.adminBusy) return;
    if (!window.confirm('자유채팅의 모든 메시지를 초기화할까요? 접속 중인 사람들의 화면에서도 바로 사라져요.')) return;
    state.adminBusy = true;
    els.adminFreeClear.disabled = true;
    try {
      const data = await adminRequest('/free/clear', { method: 'POST' });
      showToast(`자유채팅을 초기화했어요. (${data.removed || 0}개 삭제)`);
      loadAdminOverview();
    } catch (err) {
      if (err && err.message !== 'login_required') showAdminError(err.message);
    }
    state.adminBusy = false;
    els.adminFreeClear.disabled = false;
  }

  function removeMessageFromDom(id) {
    if (!id) return;
    state.messages.delete(id);
    const rows = els.messages.querySelectorAll('.msg-row');
    for (const row of rows) {
      if (row.dataset.messageId === id) row.remove();
    }
    if (state.replyTarget && state.replyTarget.id === id) cancelReply();
    if (state.editing && state.editing.id === id) cancelEdit();
    if (state.msgMenuTargetId === id) closeMsgMenu();
    if (!els.messages.querySelector('.msg-row')) {
      state.hasMessages = false;
      state.lastSenderId = null;
      state.lastMessageAt = 0;
      els.messages.textContent = '';
      showEmptyState(state.room);
    }
    updateReadIndicators();
  }

  async function adminDeleteMessage(id, btn) {
    if (!isAdmin() || !id || !state.joined) return;
    btn.disabled = true;
    try {
      const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin'
      });
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (!res.ok || !data || !data.ok) {
        btn.disabled = false;
        showToast((data && data.error) || '메시지를 삭제하지 못했어요.');
        return;
      }
      removeMessageFromDom(id);
      showToast('메시지를 삭제했어요.');
    } catch (_) {
      btn.disabled = false;
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
  }

  function nicknameForJoin() {
    const typed = getNickname();
    if (typed) return typed;
    return state.account ? (state.account.nickname || state.account.username) : '';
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
      tile.setAttribute('aria-label', `기본 아바타 ${preset.label}`);
      tile.title = preset.label;
      const av = document.createElement('span');
      av.className = 'avatar';
      fillAvatar(av, { type: 'preset', id: preset.id }, preset.label, preset.id);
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
    if (state.account) {
      persistAccountProfile({ avatar: state.avatar }).then((ok) => {
        if (ok) showToast('프로필 사진을 계정에 저장했어요.');
      });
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
    if (els.freeEnterBtn) els.freeEnterBtn.disabled = state.joining;
    els.teamJoinBtn.disabled = state.joining;
    els.successEnterBtn.disabled = state.joining;
    if (els.freeEnterLabel) els.freeEnterLabel.textContent = state.joining && source === 'free' ? '연결 중…' : '자유채팅 입장';
    if (els.teamJoinLabel) els.teamJoinLabel.textContent = state.joining && source === 'team' ? '입장하는 중…' : '팀 채팅 입장';
  }

  function showHomeView() {
    els.chatView.hidden = true;
    els.homeView.hidden = false;
    if (els.chatPlaceholder) els.chatPlaceholder.hidden = false;
    if (els.app) {
      els.app.classList.remove('chat-open');
      els.app.classList.remove('chat-leaving');
    }
    els.infoPanel.hidden = true;
    els.presencePill.setAttribute('aria-expanded', 'false');
    if (els.chatMenuBtn) els.chatMenuBtn.setAttribute('aria-expanded', 'false');
    closePlusMenu();
    els.connectionBanner.hidden = true;
    document.title = '수다방 · 실시간 채팅';
    refreshOwnAvatar();
    refreshProfileCard();
    renderRecentRooms();
    renderFriends();
    loadRoomList();
  }

  function showChatView() {
    state.leaveSeq = (state.leaveSeq || 0) + 1;
    if (els.app) els.app.classList.remove('chat-leaving');
    els.homeView.hidden = false;
    els.chatView.hidden = false;
    if (els.chatPlaceholder) els.chatPlaceholder.hidden = true;
    if (els.app) els.app.classList.add('chat-open');
    retriggerEnterClass(els.chatView, 'room-enter');
    toggleChatSearch(false);
    closePlusMenu();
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
    state.messages = new Map();
    state.lastSentReadSeq = 0;
    hideNewMessagePill(true);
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
    emoji.innerHTML = window.SUDA ? window.SUDA.icon('chat', 34) : '';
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
    for (const preset of CHAT_BG_PRESETS) el.classList.remove(`chat-bg-${preset.id}`);
    if (state.chatBg !== 'default') el.classList.add(`chat-bg-${state.chatBg}`);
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

    if (els.chatRoomIcon) {
      if (r.isFree) els.chatRoomIcon.innerHTML = window.SUDA ? window.SUDA.icon('room', 19) : '';
      else els.chatRoomIcon.textContent = initialOf(r.name);
      els.chatRoomIcon.classList.toggle('free', Boolean(r.isFree));
    }
    if (els.chatRoomSubtitle) {
      els.chatRoomSubtitle.textContent = r.notice || r.description || (r.isFree ? '누구나 자유롭게 이야기하는 공간이에요' : '팀 채팅방');
    }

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
    state.participants = list;
    state.onlineIds = new Set(list.map((p) => p && p.id).filter(Boolean));
    for (const p of list) {
      if (!p || !p.id) continue;
      const seq = Number(p.lastReadSeq) || 0;
      state.readState.set(p.id, Math.max(state.readState.get(p.id) || 0, seq));
    }
    if (Array.isArray(payload.reads)) {
      // The server's `reads` list is authoritative for who is in the audience now.
      const next = new Map();
      for (const r of payload.reads) {
        if (r && r.userId) next.set(r.userId, Number(r.lastReadSeq) || 0);
      }
      state.readers = next;
    }
    rememberPeople(list);
    if (state.navTab === 'friends') renderFriends();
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
    updateReadIndicators();
  }

  // -------------------------------------------------------------------------
  // Rendering messages
  // -------------------------------------------------------------------------
  function isStickerOnly(text) {
    const m = STICKER_ONLY_RE.exec(String(text || '').trim());
    return Boolean(m && stickerById(m[1]));
  }

  // Render message text with inline SVG stickers in place of [[sticker:id]] tokens.
  function renderTextWithStickers(container, text) {
    const raw = String(text || '');
    let last = 0;
    let match;
    STICKER_TOKEN_RE.lastIndex = 0;
    while ((match = STICKER_TOKEN_RE.exec(raw))) {
      if (match.index > last) {
        const span = document.createElement('span');
        span.textContent = raw.slice(last, match.index);
        container.appendChild(span);
      }
      const st = stickerById(match[1]);
      if (st && window.SUDA) {
        const wrap = document.createElement('span');
        wrap.className = 'sticker-inline';
        wrap.innerHTML = window.SUDA.stickerSvg(match[1], 30);
        container.appendChild(wrap);
      }
      last = match.index + match[0].length;
    }
    if (last < raw.length) {
      const span = document.createElement('span');
      span.textContent = raw.slice(last);
      container.appendChild(span);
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
    el.className = 'system-notice msg-enter';
    el.textContent = text;
    els.messages.appendChild(el);
    state.lastSenderId = null;
    state.lastMessageAt = 0;

    if (nearBottom || !state.hasMessages) {
      scrollToBottom(false);
    } else {
      showNewMessagePill();
    }
    return el;
  }

  // -------------------------------------------------------------------------
  // v3 message helpers: attachments, reactions, read receipts, bubble render
  // -------------------------------------------------------------------------
  function attachmentUrl(id) {
    return `/api/attachments/${encodeURIComponent(id)}`;
  }

  function formatBytes(n) {
    const size = Number(n) || 0;
    if (size < 1024) return `${size}B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)}KB`;
    return `${(size / 1024 / 1024).toFixed(2)}MB`;
  }

  // Sticker tokens are stored in message text as [[sticker:id]].
  const STICKER_TOKEN_RE = /\[\[sticker:([a-z0-9_-]+)\]\]/g;
  const STICKER_ONLY_RE = /^\[\[sticker:([a-z0-9_-]+)\]\]$/;

  function stickerById(id) {
    return window.SUDA && window.SUDA.STICKERS ? window.SUDA.STICKERS[id] : null;
  }

  function stickerToken(id) {
    return `[[sticker:${id}]]`;
  }

  function textToPlain(text) {
    return String(text || '').replace(STICKER_TOKEN_RE, (m, id) => {
      const st = stickerById(id);
      return st ? `[스티커] ${st.label}` : '';
    });
  }

  function messagePreviewText(msg) {
    if (!msg) return '';
    if (msg.text) return textToPlain(msg.text);
    if (msg.attachment) return msg.attachment.kind === 'image' ? '사진' : `파일: ${msg.attachment.name || '파일'}`;
    return '';
  }

  function findMessageRow(id) {
    if (!id) return null;
    const rows = els.messages.querySelectorAll('.msg-row');
    for (const row of rows) {
      if (row.dataset.messageId === id) return row;
    }
    return null;
  }

  function renderBubbleContent(bubble, msg) {
    bubble.textContent = '';
    const stickerOnly = !msg.attachment && isStickerOnly(msg.text);
    bubble.classList.toggle('emoji-only', stickerOnly);

    if (msg.reply_to) {
      const quote = document.createElement('button');
      quote.type = 'button';
      quote.className = 'reply-quote';
      quote.title = '원본 메시지로 이동';
      const author = document.createElement('strong');
      author.textContent = `${msg.reply_to.nickname || '익명'}님에게 답장`;
      const summary = document.createElement('span');
      summary.textContent = textToPlain(msg.reply_to.text || '');
      quote.appendChild(author);
      quote.appendChild(summary);
      quote.addEventListener('click', (event) => {
        event.stopPropagation();
        scrollToMessage(msg.reply_to.id);
      });
      bubble.appendChild(quote);
    }

    if (msg.attachment) {
      const att = msg.attachment;
      if (att.kind === 'image') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'msg-image-btn';
        btn.setAttribute('aria-label', '사진 크게 보기');
        const img = document.createElement('img');
        img.src = attachmentUrl(att.id);
        img.alt = att.name || '첨부 사진';
        img.loading = 'lazy';
        img.decoding = 'async';
        btn.appendChild(img);
        btn.addEventListener('click', (event) => {
          event.stopPropagation();
          openLightbox(att);
        });
        bubble.appendChild(btn);
      } else {
        const link = document.createElement('a');
        link.className = 'msg-file';
        link.href = attachmentUrl(att.id);
        link.setAttribute('download', att.name || 'file');
        link.target = '_blank';
        link.rel = 'noopener';
        link.addEventListener('click', (event) => event.stopPropagation());
        const icon = document.createElement('span');
        icon.className = 'msg-file-icon';
        icon.innerHTML = window.SUDA ? window.SUDA.icon('paperclip', 16) : '';
        const info = document.createElement('span');
        info.className = 'msg-file-info';
        const nameEl = document.createElement('span');
        nameEl.className = 'msg-file-name';
        nameEl.textContent = att.name || '파일';
        const sizeEl = document.createElement('span');
        sizeEl.className = 'msg-file-size';
        sizeEl.textContent = formatBytes(att.size);
        info.appendChild(nameEl);
        info.appendChild(sizeEl);
        const dl = document.createElement('span');
        dl.className = 'msg-file-download';
        dl.textContent = '다운로드';
        link.appendChild(icon);
        link.appendChild(info);
        link.appendChild(dl);
        bubble.appendChild(link);
      }
    }

    if (msg.text) {
      const textEl = document.createElement('span');
      textEl.className = 'msg-text';
      if (stickerOnly) {
        const m = STICKER_ONLY_RE.exec(msg.text.trim());
        textEl.innerHTML = window.SUDA ? window.SUDA.stickerSvg(m[1], 88) : '';
      } else {
        renderTextWithStickers(textEl, msg.text);
      }
      bubble.appendChild(textEl);
    }

    if (msg.editedAt) {
      const edited = document.createElement('span');
      edited.className = 'msg-edited';
      edited.textContent = '(수정됨)';
      bubble.appendChild(edited);
    }
  }

  function renderReactions(container, msg) {
    container.textContent = '';
    const reactions = msg.reactions && typeof msg.reactions === 'object' ? msg.reactions : {};
    const me = state.you && state.you.id;
    const keys = Object.keys(reactions).filter((k) => Array.isArray(reactions[k]) && reactions[k].length);
    keys.sort((a, b) => {
      const ia = REACTION_ORDER.indexOf(a);
      const ib = REACTION_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    for (const emoji of keys) {
      const users = reactions[emoji];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reaction-badge' + (me && users.includes(me) ? ' mine' : '');
      btn.dataset.emoji = emoji;
      btn.dataset.messageId = msg.id;
      const label = REACTION_LABELS[emoji] || '공감';
      btn.setAttribute('aria-label', `${label} 공감 ${users.length}명`);
      btn.title = '공감 추가/취소';
      const e = document.createElement('span');
      e.className = 'reaction-icon';
      e.innerHTML = window.SUDA ? window.SUDA.reactionSvg(emoji, 16) : '';
      if (!e.innerHTML) e.textContent = label;
      const c = document.createElement('span');
      c.className = 'reaction-count';
      c.textContent = String(users.length);
      btn.appendChild(e);
      btn.appendChild(c);
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        sendReaction(msg.id, emoji);
      });
      container.appendChild(btn);
    }
  }

  function updateMessageReactions(messageId, reactions) {
    const msg = state.messages.get(messageId);
    if (!msg) return;
    const prev = msg.reactions && typeof msg.reactions === 'object' ? msg.reactions : {};
    msg.reactions = reactions && typeof reactions === 'object' ? reactions : {};
    const row = findMessageRow(messageId);
    if (!row) return;
    const body = row.querySelector('.msg-body');
    if (!body) return;
    let box = row.querySelector('.msg-reactions');
    if (!box) {
      box = document.createElement('div');
      box.className = 'msg-reactions';
      body.appendChild(box);
    }
    renderReactions(box, msg);
    // 방금 추가·변경된 공감 배지에만 살짝 튀었다 안착하는 pop 모션
    const changed = new Set();
    for (const key of Object.keys(msg.reactions)) {
      const cur = Array.isArray(msg.reactions[key]) ? msg.reactions[key] : [];
      const old = Array.isArray(prev[key]) ? prev[key] : [];
      if (!cur.length) continue;
      if (cur.length !== old.length || cur.join('|') !== old.join('|') || (!old.length)) changed.add(key);
    }
    if (!changed.size) return;
    for (const badge of box.querySelectorAll('.reaction-badge')) {
      if (!changed.has(badge.dataset.emoji)) continue;
      badge.classList.remove('pop');
      void badge.offsetWidth;
      badge.classList.add('pop');
      const clear = () => badge.classList.remove('pop');
      if (typeof badge.addEventListener === 'function') {
        badge.addEventListener('animationend', clear, { once: true });
        window.setTimeout(clear, 500);
      }
    }
  }

  // Read receipts only count what the server reports in `reads` (room members +
  // sockets actually inside the room). Being logged in or on the home screen is
  // not enough — a member's lastReadSeq moves only when they really enter the room.
  // If nobody else is in the audience yet, the message stays unconfirmed ("1").
  function updateReadIndicators() {
    const rows = els.messages.querySelectorAll('.msg-row');
    const audience = new Map(state.readers);
    for (const p of state.participants) {
      if (!p || !p.id) continue;
      const seq = Number(p.lastReadSeq) || 0;
      audience.set(p.id, Math.max(audience.get(p.id) || 0, seq));
    }
    for (const row of rows) {
      const msg = state.messages.get(row.dataset.messageId);
      const readEl = row.querySelector('.msg-read');
      if (!msg || !readEl) continue;
      const seq = Number(msg.seq) || 0;
      let unread = 0;
      let others = 0;
      for (const [uid, readSeq] of audience) {
        if (uid === msg.senderId) continue;
        others += 1;
        if ((Number(readSeq) || 0) < seq) unread += 1;
      }
      if (others === 0) {
        // 아직 이 방을 실제로 열어본 다른 사람이 없음 — 미확인 상태
        unread = 1;
        readEl.title = '아직 확인한 사람이 없어요';
      } else if (unread > 0) {
        readEl.title = `${unread}명이 아직 읽지 않았어요`;
      } else {
        readEl.title = '상대가 이 방에 들어가 읽었어요';
      }
      if (unread > 0) {
        readEl.textContent = String(unread);
        readEl.classList.add('unread');
      } else {
        readEl.textContent = '읽음';
        readEl.classList.remove('unread');
      }
    }
  }

  function applyMessageEdit(id, text, editedAt) {
    const msg = state.messages.get(id);
    if (msg) {
      msg.text = text;
      msg.editedAt = editedAt;
    }
    const row = findMessageRow(id);
    if (row && msg) {
      const bubble = row.querySelector('.bubble');
      if (bubble) renderBubbleContent(bubble, msg);
    }
  }

  function scrollToMessage(id) {
    if (!id) return;
    const row = findMessageRow(id);
    if (!row) {
      showToast('원본 메시지를 찾을 수 없어요. 삭제되었을 수 있어요.');
      return;
    }
    if (typeof row.scrollIntoView === 'function') {
      row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    row.classList.remove('flash');
    void row.offsetWidth;
    row.classList.add('flash');
    window.setTimeout(() => row.classList.remove('flash'), 1700);
  }

  function maybeSendRead(force) {
    if (!state.joined || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    // Only a visible room screen counts as "actually in the room".
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (!els.chatView || els.chatView.hidden) return;
    if (!force && !isNearBottom()) return;
    let maxSeq = 0;
    for (const msg of state.messages.values()) {
      if ((Number(msg.seq) || 0) > maxSeq) maxSeq = Number(msg.seq) || 0;
    }
    if (maxSeq > 0 && maxSeq > state.lastSentReadSeq) {
      state.lastSentReadSeq = maxSeq;
      try { state.ws.send(JSON.stringify({ type: 'read', seq: maxSeq })); } catch (_) {}
    }
  }

  function appendChatMessage(msg, opts) {
    if (!msg || !msg.id) return;
    if (state.messages.has(msg.id)) return;
    // opts.animate === false: 초기 히스토리 대량 렌더에서는 등장 모션을 붙이지 않는다.
    const animateIn = !(opts && opts.animate === false);
    state.messages.set(msg.id, msg);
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
    row.className = 'msg-row' + (mine ? ' mine' : '') + (isGrouped ? ' grouped' : '') + (animateIn ? ' msg-enter' : '');
    row.dataset.senderId = msg.senderId || '';
    row.dataset.messageId = msg.id || '';
    if (msg.senderId) {
      rememberPeople([{ id: msg.senderId, nickname: msg.nickname, avatar: msg.avatar || null }]);
    }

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
    renderBubbleContent(bubble, msg);

    const meta = document.createElement('span');
    meta.className = 'msg-meta';
    const time = document.createElement('span');
    time.className = 'msg-time';
    time.textContent = formatTime(date);
    const read = document.createElement('span');
    read.className = 'msg-read';
    meta.appendChild(time);
    meta.appendChild(read);

    line.appendChild(bubble);
    line.appendChild(meta);
    body.appendChild(line);

    const reactionsEl = document.createElement('div');
    reactionsEl.className = 'msg-reactions';
    if (msg.reactions && Object.keys(msg.reactions).length) {
      renderReactions(reactionsEl, msg);
      body.appendChild(reactionsEl);
    }

    row.appendChild(body);

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'msg-more-btn';
    moreBtn.textContent = '⋯';
    moreBtn.setAttribute('aria-label', '메시지 메뉴');
    moreBtn.title = '메시지 메뉴 (답장·공감·복사·수정·삭제)';
    moreBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      openMsgMenu(msg.id, moreBtn);
    });
    row.appendChild(moreBtn);

    // Double click / double tap on the bubble replies; long press opens the menu.
    bubble.addEventListener('dblclick', (event) => {
      if (typeof window.getSelection === 'function' && String(window.getSelection())) return;
      event.stopPropagation();
      startReply(msg);
    });
    let pressTimer = null;
    bubble.addEventListener('touchstart', () => {
      pressTimer = window.setTimeout(() => { openMsgMenu(msg.id, bubble); }, 520);
    }, { passive: true });
    const cancelPress = () => { window.clearTimeout(pressTimer); };
    bubble.addEventListener('touchend', cancelPress);
    bubble.addEventListener('touchmove', cancelPress);
    bubble.addEventListener('touchcancel', cancelPress);

    els.messages.appendChild(row);

    state.lastSenderId = msg.senderId || null;
    state.lastMessageAt = date.getTime();
    state.hasMessages = true;

    updateReadIndicators();
    if (mine || nearBottom) {
      hideNewMessagePill(true);
      scrollToBottom(false);
      maybeSendRead();
    } else {
      showNewMessagePill();
    }
  }

  function renderHistory(history) {
    clearMessages();
    state.messages = new Map();
    if (Array.isArray(history)) {
      // 초기 히스토리는 산만하지 않게 등장 모션 없이 한 번에 그린다.
      for (const msg of history) appendChatMessage(msg, { animate: false });
    }
    if (!state.hasMessages) {
      showEmptyState(state.room);
    } else {
      scrollToBottom(false);
    }
    applyChatSearch();
    updateReadIndicators();
    maybeSendRead(true);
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
    for (const item of cat.items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-item';
      btn.dataset.sticker = item.id;
      btn.innerHTML = item.svg;
      btn.title = item.label;
      btn.setAttribute('aria-label', `${item.label} 스티커`);
      btn.addEventListener('click', () => insertEmoticon(item.token));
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
      retriggerEnterClass(els.emoticonPicker, 'pop-enter');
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
    ws.onerror = () => {};
    try { ws.close(); } catch (_) {}
  }

  function connect(session, opts = {}) {
    closeNotifySocket();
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
      if (!pageAlive()) return;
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
          state.uploadToken = msg.you && msg.you.uploadToken ? msg.you.uploadToken : null;
          state.avatar = (msg.you && msg.you.avatar) ? msg.you.avatar : null;
          state.joined = true;
          state.room = msg.room || null;
          state.createdRoom = null;
          state.replyTarget = null;
          state.editing = null;
          state.lastSentReadSeq = 0;
          state.readState = new Map();
          state.readers = new Map();
          if (Array.isArray(msg.reads)) {
            for (const r of msg.reads) {
              if (r && r.userId) state.readers.set(r.userId, Number(r.lastReadSeq) || 0);
            }
          }
          if (els.replyPreview) els.replyPreview.hidden = true;
          if (els.editPreview) els.editPreview.hidden = true;
          cancelPendingAttachment();
          hideCreatedBanner();
          rememberRoom(msg.room);
          if (state.you) state.you.avatar = state.avatar;
          if (msg.you && msg.you.account) {
            state.account = msg.you.account;
            applyAccountHeader();
          }
          setJoiningUi(false);
          clearEntryErrors();
          els.teamCodeInput.value = '';
          closeTeamCodeModal();
          applyRoom(msg.room);
          updatePresence(msg);
          showChatView();
          renderHistory(msg.history || []);
          refreshOwnAvatar();
          els.messageInput.value = '';
          updateCharCount();
          els.sendBtn.disabled = false;
          els.messageInput.disabled = false;
          closePicker();
          sendNotifySubscription();
          loadRoomList();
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
        case 'room-notify': {
          handleRoomNotify(msg);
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
            if (state.account && state.account.senderId === user.id) {
              state.account.avatar = cloneAvatar(state.avatar);
            }
            refreshOwnAvatar();
          }
          updateAvatarsInMessages(user.id, user.avatar || null, user.nickname);
          break;
        }
        case 'message-deleted': {
          if (msg.id) removeMessageFromDom(msg.id);
          break;
        }
        case 'message-edited': {
          applyMessageEdit(msg.id || msg.messageId, msg.text, msg.editedAt);
          break;
        }
        case 'reaction-update': {
          if (msg.messageId) updateMessageReactions(msg.messageId, msg.reactions);
          break;
        }
        case 'read-update': {
          if (msg.userId) {
            const prev = state.readState.get(msg.userId) || 0;
            state.readState.set(msg.userId, Math.max(prev, Number(msg.lastReadSeq) || 0));
            state.readers.set(msg.userId, Math.max(state.readers.get(msg.userId) || 0, Number(msg.lastReadSeq) || 0));
            for (const p of state.participants) {
              if (p && p.id === msg.userId) p.lastReadSeq = Math.max(Number(p.lastReadSeq) || 0, Number(msg.lastReadSeq) || 0);
            }
            updateReadIndicators();
          }
          break;
        }
        case 'room-cleared': {
          state.hasMessages = false;
          clearMessages();
          showEmptyState(state.room);
          showToast('관리자가 대화 내용을 초기화했어요.');
          break;
        }
        case 'room-settings': {
          if (msg.room && state.room) {
            state.room = { ...state.room, ...msg.room };
            if (msg.room.notice) {
              els.noticeText.textContent = msg.room.notice;
              els.noticeBar.hidden = false;
            } else {
              els.noticeText.textContent = '';
              els.noticeBar.hidden = true;
            }
            if (els.chatRoomSubtitle) {
              els.chatRoomSubtitle.textContent = msg.room.notice || state.room.description || (state.room.isFree ? '누구나 자유롭게 이야기하는 공간이에요' : '팀 채팅방');
            }
            renderRecentRooms();
          }
          break;
        }
        case 'room-closed': {
          const closedText = msg.message || '관리자가 이 채팅방을 닫았어요.';
          if (msg.room && /^[A-Z0-9]{6}$/.test(String(msg.room))) removeGuestRoom(msg.room);
          leaveChat();
          showToast(closedText);
          loadRoomList();
          break;
        }
        case 'account-banned': {
          const bannedText = msg.message || '관리자에 의해 차단된 계정이에요.';
          applyAccount(null);
          if (state.joined || !els.chatView.hidden) leaveChat();
          showToast(bannedText);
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
    if (!state.joined || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    const text = els.messageInput.value.trim();
    if (state.editing) {
      if (!text) {
        showToast('수정할 내용을 입력해 주세요.');
        return;
      }
      if (text.length > MAX_MESSAGE_LENGTH) {
        appendSystemNotice(`메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.`);
        return;
      }
      state.ws.send(JSON.stringify({ type: 'edit', messageId: state.editing.id, text }));
      cancelEdit();
      closePicker();
      els.messageInput.focus();
      return;
    }
    if (state.pendingAttachment) {
      uploadPendingAttachment(text);
      return;
    }
    if (!text) return;
    if (text.length > MAX_MESSAGE_LENGTH) {
      appendSystemNotice(`메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.`);
      return;
    }
    const payload = { type: 'message', text };
    if (state.replyTarget) payload.replyTo = state.replyTarget.id;
    state.ws.send(JSON.stringify(payload));
    els.messageInput.value = '';
    updateCharCount();
    cancelReply();
    closePicker();
    els.messageInput.focus();
  }

  function updateCharCount() {
    const len = els.messageInput.value.length;
    els.charCount.textContent = `${len} / 500`;
    autoGrowMessageInput();
  }

  function autoGrowMessageInput() {
    const input = els.messageInput;
    if (!input || input.tagName !== 'TEXTAREA') return;
    input.style.height = 'auto';
    const measured = Number(input.scrollHeight) || 0;
    const next = Math.min(Math.max(measured, 32), 96);
    input.style.height = `${next}px`;
  }

  // -------------------------------------------------------------------------
  // Leaving: backToList() just closes the room view (membership stays);
  // requestLeave() is the explicit "방 나가기" that removes the room from my list.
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

  function confirmLeave() {
    els.leaveModal.hidden = true;
    leaveChat(true);
  }

  function backToList() {
    leaveChat(false);
  }

  function leaveChat(explicit) {
    const room = state.room;
    const wasTeam = Boolean(room && !room.isFree);
    state.intentionalClose = true;
    if (explicit && wasTeam && room.code) {
      if (state.ws && state.ws.readyState === WebSocket.OPEN) {
        try { state.ws.send(JSON.stringify({ type: 'leave-room' })); } catch (_) {}
      } else if (state.account) {
        fetch(`/api/account/rooms/${encodeURIComponent(room.code)}/leave`, { method: 'POST', credentials: 'same-origin' }).catch(() => {});
      }
      if (!state.account) removeGuestRoom(room.code);
      state.unreadCounts.delete(room.code);
      // Remove it from the visible list right away, then refresh from the server.
      state.joinedRooms = state.joinedRooms.filter((r) => r.code !== room.code);
      renderRoomList();
      window.setTimeout(() => { if (pageAlive()) loadRoomList(); }, 600);
    }
    state.joined = false;
    state.you = null;
    state.uploadToken = null;
    state.session = null;
    state.room = null;
    state.createdRoom = null;
    state.replyTarget = null;
    state.editing = null;
    state.participants = [];
    state.readers = new Map();
    state.readState = new Map();
    if (els.replyPreview) els.replyPreview.hidden = true;
    if (els.editPreview) els.editPreview.hidden = true;
    cancelPendingAttachment();
    closeMsgMenu();
    hideCreatedBanner();
    closeSocket();
    setJoiningUi(false);
    els.sendBtn.disabled = false;
    els.messageInput.disabled = false;
    els.messageInput.value = '';
    updateCharCount();
    closePicker();
    state.pickedEmoticon = null;
    clearEntryErrors();
    els.teamCodeInput.value = '';
    const resetChatDom = () => {
      clearMessages();
      els.participantsList.textContent = '';
      els.participantCount.textContent = '1명 접속 중';
      els.infoPanel.hidden = true;
      els.presencePill.setAttribute('aria-expanded', 'false');
      els.connectionBanner.hidden = true;
      els.noticeBar.hidden = true;
      els.roomCodeChip.hidden = true;
      els.leaveModal.hidden = true;
      applyWallpaper({ kind: 'preset', value: 'white' });
    };
    const leaveSeq = (state.leaveSeq = (state.leaveSeq || 0) + 1);
    const finishLeave = () => {
      if (state.leaveSeq !== leaveSeq) return; // 그사이 다른 방으로 다시 들어간 경우
      if (els.app) els.app.classList.remove('chat-leaving');
      resetChatDom();
      showHomeView();
    };
    // 모바일: 채팅 패널이 오른쪽으로 빠지며 목록으로 돌아가는 슬라이드 전환
    const slideOut = Boolean(els.app && els.app.classList.contains('chat-open')) && isMobileViewport() && !prefersReducedMotion();
    if (slideOut) {
      els.app.classList.add('chat-leaving');
      window.setTimeout(finishLeave, 220);
    } else {
      finishLeave();
    }
    ensureNotifySocket();
    loadRoomList();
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
    rememberRoom(room);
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
  // v3 interactions: team-code modal, message menu, reply, edit, reactions,
  // copy, attachments (file picker / paste / drag & drop), lightbox, viewport
  // -------------------------------------------------------------------------
  function openTeamCodeModal(hint) {
    closePicker();
    closePlusMenu();
    if (els.teamJoinError) els.teamJoinError.hidden = true;
    if (els.teamCodeModalHint) {
      els.teamCodeModalHint.textContent = hint || '6자리 팀 코드를 입력하면 팀 채팅방에 입장해요.';
    }
    els.teamCodeModal.hidden = false;
    window.setTimeout(() => { try { els.teamCodeInput.focus(); } catch (_) {} }, 30);
  }

  function closeTeamCodeModal() {
    if (els.teamCodeModal) els.teamCodeModal.hidden = true;
  }

  function openMsgMenu(messageId, anchor) {
    const msg = state.messages.get(messageId);
    if (!msg) return;
    closePicker();
    closePlusMenu();
    state.msgMenuTargetId = messageId;
    const mine = Boolean(state.you && msg.senderId === state.you.id);
    const admin = isAdmin();
    if (els.msgMenuEdit) els.msgMenuEdit.hidden = !mine;
    if (els.msgMenuDelete) els.msgMenuDelete.hidden = !mine && !admin;
    if (els.msgMenuAdminDelete) els.msgMenuAdminDelete.hidden = !(admin && !mine);
    els.msgMenu.hidden = false;
    let left = 12;
    let top = 80;
    const rect = anchor && typeof anchor.getBoundingClientRect === 'function' ? anchor.getBoundingClientRect() : null;
    const menuRect = typeof els.msgMenu.getBoundingClientRect === 'function' ? els.msgMenu.getBoundingClientRect() : { width: 200, height: 260 };
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    if (rect) {
      left = Math.min(Math.max(8, rect.right - (menuRect.width || 200)), vw - (menuRect.width || 200) - 8);
      top = rect.bottom + 6;
      if (top + (menuRect.height || 260) > vh - 8) top = Math.max(8, rect.top - (menuRect.height || 260) - 6);
    }
    els.msgMenu.style.left = `${left}px`;
    els.msgMenu.style.top = `${top}px`;
    retriggerEnterClass(els.msgMenu, 'pop-enter');
  }

  function closeMsgMenu() {
    state.msgMenuTargetId = null;
    if (els.msgMenu) els.msgMenu.hidden = true;
  }

  function sendReaction(messageId, emoji) {
    if (!state.joined || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    state.ws.send(JSON.stringify({ type: 'reaction', messageId, emoji }));
  }

  function startReply(msg) {
    if (!msg) return;
    cancelEdit();
    state.replyTarget = { id: msg.id, nickname: msg.nickname || '익명', text: messagePreviewText(msg) };
    els.replyPreviewAuthor.textContent = `${state.replyTarget.nickname}님에게 답장`;
    els.replyPreviewText.textContent = state.replyTarget.text;
    els.replyPreview.hidden = false;
    try { els.messageInput.focus(); } catch (_) {}
  }

  function cancelReply() {
    state.replyTarget = null;
    if (els.replyPreview) els.replyPreview.hidden = true;
  }

  function startEdit(msg) {
    if (!msg) return;
    if (!state.you || msg.senderId !== state.you.id) {
      showToast('본인 메시지만 수정할 수 있어요.');
      return;
    }
    cancelReply();
    cancelPendingAttachment();
    state.editing = { id: msg.id };
    els.editPreview.hidden = false;
    els.editPreviewText.textContent = messagePreviewText(msg);
    els.messageInput.value = msg.text || '';
    updateCharCount();
    els.messageInput.focus();
    try { els.messageInput.setSelectionRange(els.messageInput.value.length, els.messageInput.value.length); } catch (_) {}
  }

  function cancelEdit() {
    if (!state.editing) return;
    state.editing = null;
    if (els.editPreview) els.editPreview.hidden = true;
    els.messageInput.value = '';
    updateCharCount();
  }

  async function copyMessage(msg) {
    if (!msg) return;
    let text = msg.text || '';
    if (!text && msg.attachment) text = `${window.location.origin}${attachmentUrl(msg.attachment.id)}`;
    if (!text) return;
    const ok = await copyText(text);
    showToast(ok ? '메시지를 복사했어요.' : '복사하지 못했어요. 텍스트를 길게 눌러 복사해 주세요.');
  }

  function sendDeleteMessage(messageId) {
    if (!state.joined || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    state.ws.send(JSON.stringify({ type: 'delete', messageId }));
  }

  function cancelPendingAttachment() {
    state.pendingAttachment = null;
    if (els.attachPreview) els.attachPreview.hidden = true;
    if (els.attachPreviewImg) {
      els.attachPreviewImg.hidden = true;
      els.attachPreviewImg.removeAttribute('src');
    }
    if (els.imageFileInput) els.imageFileInput.value = '';
    if (els.fileFileInput) els.fileFileInput.value = '';
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('파일을 읽지 못했어요. 다른 파일을 선택해 주세요.'));
      reader.onload = () => {
        const result = String(reader.result || '');
        const comma = result.indexOf(',');
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function stageAttachment(file, forcedKind) {
    if (!file) return;
    if (!state.joined) return;
    const isImage = /^image\//.test(file.type || '');
    const kind = forcedKind === 'file' ? 'file' : (forcedKind === 'image' || isImage ? 'image' : 'file');
    const name = file.name || (kind === 'image' ? 'photo.png' : 'file');
    if (kind === 'image') {
      if (!MAX_IMAGE_TYPES.includes((file.type || '').toLowerCase())) {
        showToast('사진은 PNG·JPEG·WebP·GIF 형식만 첨부할 수 있어요.');
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        showToast('사진은 3MB 이하만 첨부할 수 있어요.');
        return;
      }
    } else if (file.size > MAX_FILE_BYTES) {
      showToast('파일은 2MB 이하만 첨부할 수 있어요.');
      return;
    }
    if (!file.size) {
      showToast('빈 파일은 첨부할 수 없어요.');
      return;
    }
    cancelEdit();
    try {
      const data = await readFileAsBase64(file);
      state.pendingAttachment = {
        kind,
        name,
        mime: file.type || (kind === 'image' ? 'image/png' : 'application/octet-stream'),
        size: file.size,
        data
      };
      els.attachPreviewKind.textContent = kind === 'image' ? '사진' : '파일';
      els.attachPreviewName.textContent = name;
      els.attachPreviewSize.textContent = formatBytes(file.size);
      if (kind === 'image') {
        els.attachPreviewImg.src = `data:${file.type || 'image/png'};base64,${data}`;
        els.attachPreviewImg.hidden = false;
      } else {
        els.attachPreviewImg.hidden = true;
        els.attachPreviewImg.removeAttribute('src');
      }
      els.attachPreview.hidden = false;
      showToast('첨부할 내용을 확인하고 전송을 눌러 주세요.');
      try { els.messageInput.focus(); } catch (_) {}
    } catch (err) {
      showToast(err && err.message ? err.message : '파일을 읽지 못했어요.');
    }
  }

  async function uploadPendingAttachment(caption) {
    const att = state.pendingAttachment;
    if (!att || !state.you || state.uploading) return;
    state.uploading = true;
    els.sendBtn.disabled = true;
    try {
      const payload = {
        room: state.room && !state.room.isFree && state.room.code ? state.room.code : 'free',
        senderId: state.you.id,
        uploadToken: state.uploadToken || '',
        kind: att.kind,
        name: att.name,
        mime: att.mime,
        size: att.size,
        data: att.data,
        text: caption || ''
      };
      if (state.replyTarget) payload.replyTo = state.replyTarget.id;
      const res = await fetch('/api/attachments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      let data = null;
      try { data = await res.json(); } catch (_) {}
      if (!res.ok || !data || !data.ok) {
        showToast((data && data.error) || '첨부를 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
        return;
      }
      if (data.message && !state.messages.has(data.message.id)) appendChatMessage(data.message);
      els.messageInput.value = '';
      updateCharCount();
      cancelReply();
      cancelPendingAttachment();
      closePicker();
      try { els.messageInput.focus(); } catch (_) {}
    } catch (_) {
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      state.uploading = false;
      els.sendBtn.disabled = false;
    }
  }

  function handlePaste(event) {
    if (event.defaultPrevented) return;
    if (!state.joined) return;
    const cd = event.clipboardData;
    if (!cd) return;
    const files = [];
    if (cd.files && cd.files.length) {
      for (const f of cd.files) files.push(f);
    } else if (cd.items) {
      for (const item of cd.items) {
        if (item && item.kind === 'file' && typeof item.getAsFile === 'function') {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
    }
    if (files.length) {
      event.preventDefault();
      const img = files.find((f) => /^image\//.test(f.type || ''));
      if (img) stageAttachment(img, 'image');
      else stageAttachment(files[0], 'file');
      return;
    }
    const text = typeof cd.getData === 'function' ? cd.getData('text/plain') : '';
    if (text) {
      event.preventDefault();
      const input = els.messageInput;
      const start = typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
      const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : input.value.length;
      const next = (input.value.slice(0, start) + text + input.value.slice(end)).slice(0, MAX_MESSAGE_LENGTH);
      input.value = next;
      const pos = Math.min(start + text.length, next.length);
      try { input.setSelectionRange(pos, pos); } catch (_) {}
      updateCharCount();
    }
  }

  function setupDragDrop() {
    const area = els.chatPane || els.chatView;
    if (!area) return;
    const hasFiles = (event) => {
      const dt = event.dataTransfer;
      if (!dt) return false;
      const types = dt.types ? Array.from(dt.types) : [];
      return types.includes('Files');
    };
    area.addEventListener('dragover', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      area.classList.add('drag-over');
    });
    area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
    area.addEventListener('drop', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      area.classList.remove('drag-over');
      if (!state.joined) return;
      const files = event.dataTransfer.files ? Array.from(event.dataTransfer.files) : [];
      if (!files.length) return;
      const img = files.find((f) => /^image\//.test(f.type || ''));
      if (img) stageAttachment(img, 'image');
      else stageAttachment(files[0], 'file');
    });
  }

  function openLightbox(att) {
    if (!att) return;
    els.lightboxImg.src = attachmentUrl(att.id);
    els.lightboxImg.alt = att.name || '첨부 사진';
    els.lightboxDownload.href = attachmentUrl(att.id);
    els.lightboxDownload.setAttribute('download', att.name || 'photo');
    els.lightbox.hidden = false;
  }

  function closeLightbox() {
    if (!els.lightbox) return;
    els.lightbox.hidden = true;
    els.lightboxImg.removeAttribute('src');
  }

  function setupViewport() {
    const root = document.documentElement;
    const apply = () => {
      const vv = window.visualViewport;
      const h = vv && vv.height ? vv.height : window.innerHeight;
      if (h) root.style.setProperty('--app-height', `${Math.round(h)}px`);
      if (!els.chatView.hidden) {
        window.setTimeout(() => scrollToBottom(false), 40);
      }
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', apply);
      window.visualViewport.addEventListener('scroll', apply);
    }
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', apply);
    apply();
  }

  // -------------------------------------------------------------------------
  // Event wiring
  // -------------------------------------------------------------------------
  els.globalNickname.addEventListener('input', () => {
    refreshOwnAvatar();
    refreshProfileCard();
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

  els.teamJoinForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.joining) return;
    if (els.teamJoinError) els.teamJoinError.hidden = true;
    const code = els.teamCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    els.teamCodeInput.value = code;
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      showTeamJoinError('팀 코드는 영문 대문자와 숫자 6자리예요.');
      shake(els.teamCodeInput);
      els.teamCodeInput.focus();
      return;
    }
    connect({ roomKey: code, nickname: nicknameForJoin(), avatar: state.avatar }, { source: 'team' });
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

  if (els.openCreateBtn) els.openCreateBtn.addEventListener('click', openCreateModal);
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
    els.copyCodeBtn.textContent = ok ? '복사됨' : '복사 실패';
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
    connect({ roomKey: room.code, nickname: nicknameForJoin(), avatar: state.avatar }, { source: 'team' });
  });

  els.sendBtn.addEventListener('click', () => sendMessage());
  els.messageInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    if (event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    sendMessage();
  });
  els.messageInput.addEventListener('input', updateCharCount);

  els.emoticonBtn.addEventListener('click', () => togglePicker());
  els.pickerClose.addEventListener('click', closePicker);
  els.pickerSendBtn.addEventListener('click', sendPickedEmoticonDirect);

  els.leaveBtn.addEventListener('click', backToList);
  els.leaveBtnText.addEventListener('click', requestLeave);
  els.leaveCancelX.addEventListener('click', () => { els.leaveModal.hidden = true; });
  els.leaveCancelBtn.addEventListener('click', () => { els.leaveModal.hidden = true; });
  els.leaveConfirmBtn.addEventListener('click', confirmLeave);

  els.reconnectBtn.addEventListener('click', reconnect);

  // Account / auth / admin wiring
  els.openLoginBtn.addEventListener('click', () => openAuthModal('login'));
  els.openRegisterBtn.addEventListener('click', () => openAuthModal('register'));
  els.authTabLogin.addEventListener('click', () => { clearAuthError(); setAuthMode('login'); });
  els.authTabRegister.addEventListener('click', () => { clearAuthError(); setAuthMode('register'); });
  els.authSwitchBtn.addEventListener('click', () => {
    clearAuthError();
    setAuthMode(state.authMode === 'register' ? 'login' : 'register');
  });
  els.authCloseBtn.addEventListener('click', closeAuthModal);
  els.authCancelBtn.addEventListener('click', closeAuthModal);
  els.authUsername.addEventListener('input', () => {
    const cleaned = els.authUsername.value.toLowerCase().replace(/\s+/g, '');
    if (cleaned !== els.authUsername.value) els.authUsername.value = cleaned;
    els.authUsername.classList.remove('shake');
  });
  els.authForm.addEventListener('submit', (event) => {
    event.preventDefault();
    submitAuthForm();
  });
  els.logoutBtn.addEventListener('click', logoutAccount);
  els.globalNickname.addEventListener('change', () => {
    if (!state.account) return;
    persistAccountProfile({ nickname: els.globalNickname.value.trim() });
  });
  els.openAdminBtn.addEventListener('click', openAdminModal);
  els.adminCloseBtn.addEventListener('click', closeAdminModal);
  els.adminTabOverview.addEventListener('click', () => switchAdminTab('overview'));
  els.adminTabRooms.addEventListener('click', () => switchAdminTab('rooms'));
  els.adminTabAccounts.addEventListener('click', () => switchAdminTab('accounts'));
  els.adminRoomsRefresh.addEventListener('click', loadAdminRooms);
  els.adminAccountsRefresh.addEventListener('click', loadAdminAccounts);
  els.adminFreeNoticeSave.addEventListener('click', adminSaveFreeNotice);
  els.adminFreeClear.addEventListener('click', adminClearFree);

  els.presencePill.addEventListener('click', () => toggleInfoPanel());

  // Settings: theme (light/dark) + personal chat background
  if (els.themeOptionLight) {
    els.themeOptionLight.addEventListener('click', () => {
      if (!state.dark) return;
      applyDarkMode(false, true);
      showToast('라이트 테마로 바꿨어요.');
    });
  }
  if (els.themeOptionDark) {
    els.themeOptionDark.addEventListener('click', () => {
      if (state.dark) return;
      applyDarkMode(true, true);
      showToast('다크 테마로 바꿨어요.');
    });
  }
  for (const pick of document.querySelectorAll('#msg-menu-reactions .reaction-pick')) {
    const key = pick.dataset.emoji;
    pick.innerHTML = window.SUDA ? window.SUDA.reactionSvg(key, 22) : '';
  }
  if (els.notifyEnabledToggle) els.notifyEnabledToggle.addEventListener('click', () => setNotifyEnabled(!state.notifyEnabled));
  if (els.notifySoundToggle) els.notifySoundToggle.addEventListener('click', () => setNotifySound(!state.notifySound));
  if (els.notifyPermissionBtn) els.notifyPermissionBtn.addEventListener('click', requestNotifyPermission);
  if (els.notifyBannerMain) els.notifyBannerMain.addEventListener('click', () => {
    if (state.notifyBannerCode) openRoomFromNotification(state.notifyBannerCode);
  });
  if (els.notifyBannerClose) els.notifyBannerClose.addEventListener('click', (event) => {
    event.stopPropagation();
    hideNotifyBanner();
  });
  if (els.navChat) els.navChat.addEventListener('click', () => switchNavTab('chat'));
  if (els.navFriends) els.navFriends.addEventListener('click', () => switchNavTab('friends'));
  if (els.navSettings) els.navSettings.addEventListener('click', () => switchNavTab('settings'));
  if (els.roomSearch) els.roomSearch.addEventListener('input', applyRoomSearch);
  if (els.listNewRoomBtn) els.listNewRoomBtn.addEventListener('click', openCreateModal);
  if (els.pillCreateRoom) els.pillCreateRoom.addEventListener('click', openCreateModal);
  if (els.pillJoinCode) els.pillJoinCode.addEventListener('click', () => openTeamCodeModal());
  if (els.teamCodeCloseBtn) els.teamCodeCloseBtn.addEventListener('click', closeTeamCodeModal);
  if (els.teamCodeCancelBtn) els.teamCodeCancelBtn.addEventListener('click', closeTeamCodeModal);
  if (els.plusImageBtn) els.plusImageBtn.addEventListener('click', () => { closePlusMenu(); if (els.imageFileInput) els.imageFileInput.click(); });
  if (els.plusFileBtn) els.plusFileBtn.addEventListener('click', () => { closePlusMenu(); if (els.fileFileInput) els.fileFileInput.click(); });
  if (els.imageFileInput) els.imageFileInput.addEventListener('change', () => {
    const file = els.imageFileInput.files && els.imageFileInput.files[0];
    if (file) stageAttachment(file, 'image');
  });
  if (els.fileFileInput) els.fileFileInput.addEventListener('change', () => {
    const file = els.fileFileInput.files && els.fileFileInput.files[0];
    if (file) stageAttachment(file, 'file');
  });
  if (els.attachCancelBtn) els.attachCancelBtn.addEventListener('click', cancelPendingAttachment);
  if (els.replyCancelBtn) els.replyCancelBtn.addEventListener('click', cancelReply);
  if (els.editCancelBtn) els.editCancelBtn.addEventListener('click', () => { cancelEdit(); els.messageInput.focus(); });
  if (els.msgMenuReactions) {
    els.msgMenuReactions.addEventListener('click', (event) => {
      const btn = event.target && event.target.closest ? event.target.closest('.reaction-pick') : null;
      if (!btn || !state.msgMenuTargetId) return;
      const emoji = btn.dataset.emoji;
      if (emoji) sendReaction(state.msgMenuTargetId, emoji);
      closeMsgMenu();
    });
  }
  if (els.msgMenuReply) els.msgMenuReply.addEventListener('click', () => {
    const msg = state.msgMenuTargetId ? state.messages.get(state.msgMenuTargetId) : null;
    closeMsgMenu();
    if (msg) startReply(msg);
  });
  if (els.msgMenuCopy) els.msgMenuCopy.addEventListener('click', () => {
    const msg = state.msgMenuTargetId ? state.messages.get(state.msgMenuTargetId) : null;
    closeMsgMenu();
    if (msg) copyMessage(msg);
  });
  if (els.msgMenuEdit) els.msgMenuEdit.addEventListener('click', () => {
    const msg = state.msgMenuTargetId ? state.messages.get(state.msgMenuTargetId) : null;
    closeMsgMenu();
    if (msg) startEdit(msg);
  });
  if (els.msgMenuDelete) els.msgMenuDelete.addEventListener('click', () => {
    const id = state.msgMenuTargetId;
    closeMsgMenu();
    if (id) sendDeleteMessage(id);
  });
  if (els.msgMenuAdminDelete) els.msgMenuAdminDelete.addEventListener('click', () => {
    const id = state.msgMenuTargetId;
    closeMsgMenu();
    if (id) adminDeleteMessage(id, els.msgMenuAdminDelete);
  });
  if (els.lightboxClose) els.lightboxClose.addEventListener('click', closeLightbox);
  if (els.lightbox) els.lightbox.addEventListener('click', (event) => { if (event.target === els.lightbox) closeLightbox(); });
  if (els.messageInput) els.messageInput.addEventListener('paste', handlePaste);
  if (els.composer) els.composer.addEventListener('paste', handlePaste);
  if (els.listProfileCard) els.listProfileCard.addEventListener('click', () => switchNavTab('settings'));
  if (els.listBannerBtn) {
    els.listBannerBtn.addEventListener('click', () => {
      switchNavTab('chat');
      if (els.roomSearch) {
        els.roomSearch.value = '';
        applyRoomSearch();
        try { els.roomSearch.focus(); } catch (_) {}
      }
    });
  }
  if (els.settingsLoginBtn) els.settingsLoginBtn.addEventListener('click', () => openAuthModal('login'));
  if (els.settingsRegisterBtn) els.settingsRegisterBtn.addEventListener('click', () => openAuthModal('register'));
  if (els.settingsLogoutBtn) els.settingsLogoutBtn.addEventListener('click', logoutAccount);
  if (els.settingsAdminBtn) els.settingsAdminBtn.addEventListener('click', openAdminModal);

  if (els.chatMenuBtn) els.chatMenuBtn.addEventListener('click', () => toggleInfoPanel());
  if (els.chatSearchBtn) els.chatSearchBtn.addEventListener('click', () => toggleChatSearch());
  if (els.chatSearchClose) els.chatSearchClose.addEventListener('click', () => toggleChatSearch(false));
  if (els.chatSearchInput) els.chatSearchInput.addEventListener('input', applyChatSearch);
  if (els.plusBtn) els.plusBtn.addEventListener('click', (event) => { event.stopPropagation(); closePicker(); togglePlusMenu(); });
  if (els.plusProfileBtn) els.plusProfileBtn.addEventListener('click', () => { closePlusMenu(); openProfileModal(); });
  if (els.plusInfoBtn) els.plusInfoBtn.addEventListener('click', () => { closePlusMenu(); toggleInfoPanel(true); });
  if (els.plusCodeBtn) {
    els.plusCodeBtn.addEventListener('click', async () => {
      closePlusMenu();
      const code = state.room && state.room.code ? state.room.code : '';
      if (!code) { showToast('자유채팅에는 팀 코드가 없어요.'); return; }
      const ok = await copyText(code);
      showToast(ok ? '팀 코드를 복사했어요.' : '복사하지 못했어요.');
    });
  }
  if (els.plusLeaveBtn) els.plusLeaveBtn.addEventListener('click', () => { closePlusMenu(); requestLeave(); });

  els.roomCodeChip.addEventListener('click', async () => {
    const code = els.roomCodeChip.textContent;
    if (!code) return;
    const ok = await copyText(code);
    showToast(ok ? '팀 코드를 복사했어요.' : '복사하지 못했어요.');
  });

  els.newMessagePill.addEventListener('click', () => {
    hideNewMessagePill(true);
    scrollToBottom(true);
    maybeSendRead(true);
  });

  els.messages.addEventListener('scroll', () => {
    if (isNearBottom()) {
      hideNewMessagePill(false);
      maybeSendRead();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) maybeSendRead(true);
  });
  window.addEventListener('focus', () => maybeSendRead(true));

  document.addEventListener('click', (event) => {
    if (els.msgMenu && !els.msgMenu.hidden) {
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (!path.includes(els.msgMenu)) closeMsgMenu();
    }
    if (els.plusMenu && !els.plusMenu.hidden) {
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (!path.includes(els.plusMenu) && !path.includes(els.plusBtn)) closePlusMenu();
    }
    if (els.emoticonPicker.hidden) return;
    // composedPath() keeps the original path even if a click handler rebuilt part of the picker.
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    if (path.includes(els.emoticonPicker) || path.includes(els.emoticonBtn)) return;
    closePicker();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (els.lightbox && !els.lightbox.hidden) {
      closeLightbox();
      return;
    }
    if (els.msgMenu && !els.msgMenu.hidden) {
      closeMsgMenu();
      return;
    }
    if (els.teamCodeModal && !els.teamCodeModal.hidden) {
      closeTeamCodeModal();
      return;
    }
    if (!els.authModal.hidden) {
      closeAuthModal();
      return;
    }
    if (!els.adminModal.hidden) {
      closeAdminModal();
      return;
    }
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
      return;
    }
    if (els.plusMenu && !els.plusMenu.hidden) closePlusMenu();
  });

  window.addEventListener('beforeunload', () => {
    state.intentionalClose = true;
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      try { state.ws.send(JSON.stringify({ type: 'leave' })); } catch (_) {}
    }
    closeSocket();
  });

  // Initial state
  setupViewport();
  setupDragDrop();
  initTheme();
  initChatBg();
  initNotifications();
  switchNavTab('chat');
  refreshProfileCard();
  renderRecentRooms();
  renderFriends();
  showHomeView();
  updateCharCount();
  loadMe();
  ensureNotifySocket();
})();
