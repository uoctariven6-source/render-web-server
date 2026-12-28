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
    authRemember: $('auth-remember'),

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
    notifyBannerClose: $('notify-banner-close'),

    // v3.6: PWA + Web Push
    pushEnabledToggle: $('push-enabled-toggle'),
    pushStatus: $('push-status'),
    pushTestBtn: $('push-test-btn'),
    pushInstallBtn: $('push-install-btn'),
    pushHint: $('push-hint'),
    // v3.8.1: 로그인 사용자 알림 권한 허용 배너
    pushPermissionBanner: $('push-permission-banner'),
    pushPermissionAllow: $('push-permission-allow'),
    pushPermissionDismiss: $('push-permission-dismiss'),

    // v3.5: 구름 공간 (Cloud Space)
    navCloud: $('nav-cloud'),
    cloudView: $('cloud-view'),
    cloudViewport: $('cloud-viewport'),
    cloudWorld: $('cloud-world'),
    cloudAvatars: $('cloud-avatars'),
    cloudCount: $('cloud-count'),
    cloudSubtitle: $('cloud-subtitle'),
    cloudLogToggle: $('cloud-log-toggle'),
    cloudLog: $('cloud-log'),
    cloudLogClose: $('cloud-log-close'),
    cloudLogList: $('cloud-log-list'),
    cloudLogEmpty: $('cloud-log-empty'),
    cloudRecenterBtn: $('cloud-recenter-btn'),
    cloudAvatarBtn: $('cloud-avatar-btn'),
    cloudModeTalk: $('cloud-mode-talk'),
    cloudModeThink: $('cloud-mode-think'),
    cloudInput: $('cloud-input'),
    cloudSendBtn: $('cloud-send-btn'),
    cloudComposerHint: $('cloud-composer-hint'),
    cloudStatus: $('cloud-status'),
    cloud3dRetry: $('cloud-3d-retry'),
    cloud3dRetryLabel: $('cloud-3d-retry-label'),
    cloudPopover: $('cloud-popover'),
    cloudJoinHint: $('cloud-join-hint'),
    cloudJoinHintText: $('cloud-join-hint-text'),
    cloudLayerFar: $('cloud-layer-far'),
    cloudLayerMid: $('cloud-layer-mid'),
    cloudLayerNear: $('cloud-layer-near'),
    cloudAvatarModal: $('cloud-avatar-modal'),
    cloudAvatarCloseBtn: $('cloud-avatar-close-btn'),
    cloudAvatarPreview: $('cloud-avatar-preview'),
    cloudAvatarOptions: $('cloud-avatar-options'),
    cloudAvatarRandomBtn: $('cloud-avatar-random-btn'),
    cloudAvatarResetBtn: $('cloud-avatar-reset-btn'),
    cloudAvatarCancelBtn: $('cloud-avatar-cancel-btn'),
    cloudAvatarSaveBtn: $('cloud-avatar-save-btn'),
    cloudAvatarError: $('cloud-avatar-error'),
    cloudInviteBanner: $('cloud-invite-banner'),
    cloudInviteTitle: $('cloud-invite-title'),
    cloudInviteBody: $('cloud-invite-body'),
    cloudInviteJoin: $('cloud-invite-join'),
    cloudInviteClose: $('cloud-invite-close'),
    settingsCloudAvatarBtn: $('settings-cloud-avatar-btn'),
    settingsCloudEnterBtn: $('settings-cloud-enter-btn'),
    // v4.0: 5층 구름 도시 HUD·패널
    cloudHud: $('cloud-hud'),
    cloudCoins: $('cloud-coins'),
    cloudCoinsBadge: $('cloud-coins-badge'),
    cloudTier: $('cloud-tier'),
    cloudEnergy: $('cloud-energy'),
    cloudEnergyFill: $('cloud-energy-fill'),
    cloudFloorBar: $('cloud-floor-bar'),
    cloudInventoryBtn: $('cloud-inventory-btn'),
    cloudTierUpBtn: $('cloud-tier-up-btn'),
    cloudLoginBtn: $('cloud-login-btn'),
    cloudPrompt: $('cloud-prompt'),
    cloudPanel: $('cloud-panel'),
    cloudPanelTitle: $('cloud-panel-title'),
    cloudPanelBody: $('cloud-panel-body'),
    cloudPanelClose: $('cloud-panel-close'),
    cloudWorkFx: $('cloud-work-fx'),
    // v4.1.0: 게임 시각 · 근무 진행 바
    cloudClock: $('cloud-clock'),
    cloudWorkStatus: $('cloud-work-status'),
    cloudWorkStatusText: $('cloud-work-status-text'),
    cloudWorkStatusFill: $('cloud-work-status-fill'),
    cloudWorkStatusTime: $('cloud-work-status-time'),
    // v4.2.0: 구름 결투장 전투 HUD (체력 바 · 공격 · KO 배너)
    cloudFightHud: $('cloud-fight-hud'),
    cloudHpFill: $('cloud-hp-fill'),
    cloudHpText: $('cloud-hp-text'),
    cloudAttackBtn: $('cloud-attack-btn'),
    cloudAttackLabel: $('cloud-attack-label'),
    cloudRespawnBtn: $('cloud-respawn-btn'),
    cloudKoBanner: $('cloud-ko-banner'),
    // v4.0.2: 실시간 미니맵 · 확장 도시 지도
    cloudMinimap: $('cloud-minimap'),
    cloudMinimapMap: $('cloud-minimap-map'),
    cloudMinimapZone: $('cloud-minimap-zone'),
    cloudFullmap: $('cloud-fullmap'),
    cloudFullmapClose: $('cloud-fullmap-close'),
    cloudFullmapSub: $('cloud-fullmap-sub'),
    cloudFullmapMap: $('cloud-fullmap-map'),
    cloudFullmapList: $('cloud-fullmap-list'),
    cloudRole: $('cloud-role'),
    cloudJoystick: $('cloud-joystick'),
    cloudJoystickKnob: $('cloud-joystick-knob'),
    cloudJumpBtn: $('cloud-jump-btn'),
    cloudHotbar: $('cloud-hotbar'),
    // v5.0.0: 전체화면 · 지상 · 1인칭(FPS) · 탈것 내구도 · 닥터 둠 · 뽑기 · 클래시 로얄 · 지상/천국
    cloudFullscreenBtn: $('cloud-fullscreen-btn'),
    cloudFullscreenLabel: $('cloud-fullscreen-label'),
    cloudGroundBtn: $('cloud-ground-btn'),
    cloudFpsToggle: $('cloud-fps-toggle'),
    cloudFpsToggleLabel: $('cloud-fps-toggle-label'),
    cloudCrosshair: $('cloud-crosshair'),
    cloudVehicleHud: $('cloud-vehicle-hud'),
    cloudVehicleName: $('cloud-vehicle-name'),
    cloudVehicleFill: $('cloud-vehicle-fill'),
    cloudVehicleHp: $('cloud-vehicle-hp'),
    cloudVehicleRepairBtn: $('cloud-vehicle-repair-btn'),
    cloudVehicleSummonBtn: $('cloud-vehicle-summon-btn'),
    cloudDoomHud: $('cloud-doom-hud'),
    cloudDoomHint: $('cloud-doom-hint'),
    cloudGachaOverlay: $('cloud-gacha-overlay'),
    cloudGachaCards: $('cloud-gacha-cards'),
    cloudGachaClose: $('cloud-gacha-close'),
    cloudGachaFireworks: $('cloud-gacha-fireworks'),
    cloudRoyaleOverlay: $('cloud-royale-overlay'),
    cloudRoyaleClose: $('cloud-royale-close'),
    cloudRoyaleAiBtn: $('cloud-royale-ai-btn'),
    cloudRoyaleCanvas: $('cloud-royale-canvas'),
    cloudRoyaleCards: $('cloud-royale-cards'),
    cloudRoyaleElixirFill: $('cloud-royale-elixir-fill'),
    cloudRoyaleElixirText: $('cloud-royale-elixir-text'),
    cloudRoyaleTowers: $('cloud-royale-towers'),
    cloudRoyaleLog: $('cloud-royale-log'),
    cloudRoyaleStatus: $('cloud-royale-status'),
    cloudGroundOverlay: $('cloud-ground-overlay'),
    cloudGroundCanvasHost: $('cloud-ground-canvas-host'),
    cloudGroundCredits: $('cloud-ground-credits'),
    cloudGroundGun: $('cloud-ground-gun'),
    cloudGroundKills: $('cloud-ground-kills'),
    cloudGroundUpgradeBtn: $('cloud-ground-upgrade-btn'),
    cloudHeavenBtn: $('cloud-heaven-btn'),
    cloudGroundLeaveBtn: $('cloud-ground-leave-btn'),
    cloudGroundHint: $('cloud-ground-hint'),
    cloudGroundTitle: $('cloud-ground-title'),
    cloudFallOverlay: $('cloud-fall-overlay'),
    cloudFallText: $('cloud-fall-text')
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
  const PUSH_ENABLED_KEY = 'sudabang-push-enabled';
  const PUSH_USER_DISABLED_KEY = 'sudabang-push-user-disabled';
  const PUSH_BANNER_DISMISS_KEY = 'sudabang-push-banner-dismissed';
  const GUEST_ID_KEY = 'sudabang-guest-id';
  const SESSION_TOKEN_KEY = 'sudabang-session-token';
  const CLOUD_AVATAR_KEY = 'sudabang-cloud-avatar';
  const CLOUD_FRIENDS_KEY = 'sudabang-friends';
  const CLOUD_DIRECT_ROOMS_KEY = 'sudabang-cloud-rooms';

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
    audioCtx: null,
    guestId: '',
    roomListLoaded: false,
    // v3.6: PWA + Web Push
    pushReady: false,
    // v3.5: 구름 공간 (Cloud Space)
    cloud: {
      open: false, joining: false, joined: false,
      ws: null, reconnectTimer: null, rejectedAt: 0,
      you: null, // { id, nickname, cloudAvatar, x, y }
      avatar: null, avatarLoaded: false,
      participants: new Map(), // id -> participant record
      bubbles: new Map(), // bubble id -> record
      log: [],
      mode: 'talk',
      myPos: { x: 1600, y: 1000 },
      myTarget: null,
      keys: new Set(),
      raf: null, lastFrame: 0, lastMoveSentAt: 0, lastSent: { x: 0, y: 0 },
      lastBubbleTick: 0,
      view: { scale: 1, cx: 1600, cy: 1000, panX: 0, panY: 0, vw: 0, vh: 0, drag: null, draggingActive: false, pinch: null },
      popoverId: null,
      logOpen: false,
      friends: [], friendsLoaded: false,
      invite: null, inviteTimer: null,
      keyBound: false, skyBuilt: false,
      lastInviteResult: null,
      // v3.8: Three.js 구름 마을 3D (WebGL) — 불가 환경에서는 기존 2D 월드로 폴백
      mode3d: false, three: null, preview: null, modLoading: null,
      lostSince: 0, rebuildCount: 0,
      // v4.0: 5층 구름 도시 · 경제 · 상호작용
      floor: 1, floorInfo: null, tier: 1,
      citizen: null, citizenGuest: true, catalog: null,
      sitting: null, vehicle: null, accessories: [], weapon: null,
      panel: null, panelBusy: false, panelFocus: null,
      prompt: null, promptKey: '', lastPromptCheck: 0,
      lastWork: null, workFxTimer: null,
      floorSwitching: false,
      // v4.0.2: 미니맵 · 확장 도시 지도 · 현재 위치(장소명)
      mapBuilt: false, mapFloor: 0, zoneId: '', zoneName: '', lastMapUpdate: 0,
      // v4.1.0: 앉아서 하는 근무 · 돌림판 도박장
      work: null, workFinishing: false, workRestoring: false,
      casino: null, casinoBet: 1000, casinoBetInput: '', casinoWheelRot: 0, casinoSpinAnim: null, casinoResult: null,
      rouletteAngle3d: 0, lastClockTick: 0, lastClockText: '',
      // v4.2.0: 결투장 전투 — 체력 100 · KO · 공격 쿨타임 · 무대 안/밖 · KO 선언 배너
      hp: 100, koUntil: 0, inArena: false, lastAttackSent: 0, attackCooldownUntil: 0,
      lastHitAt: 0, lastHitBy: '', lastDamage: 0, lastKo: null, fightBanner: '', fightBannerAt: 0,
      // v4.4.0: 6층 천상 궁전 — 스킨 · 역할(강도/귀족) · 귀족 금고/경찰 · 코인 시장 · 조이스틱/점프/하단 인벤토리
      skin: null, role: null, roleLabel: '', vaults: null, myVault: null, vaultFocusSlot: null, vaultBusy: false,
      markets: null, holdings: {}, coinQty: {}, coinBusy: false,
      joy: { x: 0, y: 0, active: false, pointerId: null },
      jumpUntil: 0, lastJumpAt: 0, lastFacing: null,
      hotbarKey: '', hotbarBound: false, joystickBound: false,
      // v4.4.0: 집(하우스) 프라이빗 입장 — 주인/초대받은 사람만
      house: null, houseData: null, houseBusy: false, lastHouseDenied: null,
      lastEnergySyncAt: 0, localEnergyAt: 0,
      // v5.0.0: 1인칭(FPS) · 조준점 · 탈것 내구도 · 뽑기 · 클래시 로얄 · 지상/천국
      fpsOverride: null, aimPoint: null, aimPointer: null, lastAimAt: 0,
      vehicleHp: null, vehicleDown: false, vehicleDownUntil: 0,
      firstPersonActive: false, crosshairVisible: false,
      gachaBusy: false, lastGacha: null, gachaOverlayOpen: false, enhanceBusy: false, transferBusy: false, lastEnhance: null,
      royale: { open: false, game: null, mode: 'idle', matchId: null, side: 'bottom', opponent: null, lastSnapshot: null, pendingStart: null },
      ground: { open: false, zone: 'ground', scene: null, heavenScene: null, state: null, config: null, gun: null, kills: 0, credits: 0, gunLevel: 1, heavenUnlocked: false, falling: false, lastKill: null },
      fullscreen: false, doom: null, doomHistory: [], lastError: null, lastDoomEvent: null, lastVehicleEvent: null, lastPvpLoot: null
    }
  };

  // 구름 도시 월드 상수 (서버 server.js의 CLOUD_WORLD / CLOUD_HEARING_RADIUS와 맞춤 — v4.0 5층 도시)
  const CLOUD_WORLD = { width: 6000, height: 3800 };
  // v4.0.1: 2D 폴백에서도 장소가 사라지지 않도록 3D 도시(cloud-city.js CITY_BLOCKS/CITY_ROADS)와
  // 같은 좌표·이름·층 테마로 그리는 2D 구름 도시 지도 데이터.
  const CLOUD_FLOOR_THEMES = [
    null,
    { id: 'day', name: '1층 · 구름 광장', ground: '#ded8f5', block: '#efeaff', lawn: '#9fe0b2', road: '#8b91b8', lane: '#fff7d6', accent: '#3b5bdb', ink: '#1a244f', labelBg: 'rgba(255,255,255,0.94)', tower: '#dfe6ff' },
    { id: 'mint', name: '2층 · 민트 가든', ground: '#d3f2e6', block: '#e2f8ee', lawn: '#86ddb3', road: '#7fa8a0', lane: '#fffbe6', accent: '#17997a', ink: '#14423a', labelBg: 'rgba(255,255,255,0.94)', tower: '#d7f4ea' },
    { id: 'sunset', name: '3층 · 노을 타운', ground: '#f5dfc8', block: '#fbe7d4', lawn: '#e8c97a', road: '#a88f86', lane: '#fff2cf', accent: '#e06b2d', ink: '#4d2a18', labelBg: 'rgba(255,252,246,0.95)', tower: '#ffe4c9' },
    { id: 'rose', name: '4층 · 로즈 힐', ground: '#f4d9e8', block: '#fae3ef', lawn: '#f0bfd4', road: '#9c8598', lane: '#fff0f6', accent: '#c53f7a', ink: '#4f2038', labelBg: 'rgba(255,249,252,0.95)', tower: '#ffe0ec' },
    { id: 'starlight', name: '5층 · 별빛 스카이', ground: '#2c3260', block: '#333a72', lawn: '#3f7f8f', road: '#4a518c', lane: '#ffe9a8', accent: '#c9a227', ink: '#f4f6ff', labelBg: 'rgba(20,26,62,0.95)', tower: '#3a4180' },
    // v4.4.0: 6층 천상 궁전 — 황금 대리석 · 크리스털 · 네온 랜드마크
    { id: 'celestial', name: '6층 · 천상 궁전', ground: '#f4e8cf', block: '#faf0da', lawn: '#c8ece4', road: '#c9a75c', lane: '#fff6d6', accent: '#ffd24d', ink: '#3a2b12', labelBg: 'rgba(255,251,236,0.96)', tower: '#ffe9b0' },
    // v5.0.0: 7층 클래시 아레나 · 8층 닥터 둠의 성
    { id: 'royale', name: '7층 · 클래시 아레나', ground: '#e6d9a8', block: '#efe2b0', lawn: '#7fd68e', road: '#b8a468', lane: '#fff4c8', accent: '#3b7bdb', ink: '#1a244f', labelBg: 'rgba(255,255,255,0.94)', tower: '#cfe4ff' },
    { id: 'doom', name: '8층 · 닥터 둠의 성', ground: '#2a2c3a', block: '#333648', lawn: '#3a5550', road: '#44485f', lane: '#8fe0a8', accent: '#4fd18b', ink: '#dfffee', labelBg: 'rgba(16,22,20,0.95)', tower: '#3a4a42' }
  ];
  const CLOUD_CITY_BLOCKS = [
    { id: 'restaurant', name: '구름 식당', wx: 735, wy: 440, w: 1160, d: 640, kind: 'restaurant' },
    { id: 'mart', name: '구름 마트', wx: 2250, wy: 440, w: 1180, d: 640, kind: 'mart' },
    { id: 'accessory', name: '악세서리 상점', wx: 3750, wy: 440, w: 1160, d: 640, kind: 'accessory' },
    { id: 'cafe', name: '구름 카페', wx: 5265, wy: 420, w: 1080, d: 600, kind: 'cafe' },
    { id: 'workA', name: '일터 A', wx: 735, wy: 1425, w: 1160, d: 640, kind: 'work', jobSlot: 0 },
    // v4.3.0: 공원 블록을 나눠 서쪽에 구름 공원(740), 동쪽에 19번째 장소 무기 매장(520)을 배치 (cloud-city.js 와 같은 좌표)
    { id: 'park', name: '구름 공원', wx: 1970, wy: 1425, w: 740, d: 740, kind: 'park' },
    { id: 'weapon', name: '무기 매장', wx: 2630, wy: 1425, w: 520, d: 640, kind: 'weapon' },
    { id: 'dealer', name: '자동차 전시장', wx: 3750, wy: 1425, w: 1160, d: 640, kind: 'dealer' },
    { id: 'workB', name: '일터 B', wx: 5265, wy: 1425, w: 1160, d: 640, kind: 'work', jobSlot: 1 },
    { id: 'sports', name: '구름 운동장', wx: 735, wy: 2375, w: 1300, d: 740, kind: 'sports' },
    { id: 'housing', name: '주거 단지', wx: 2250, wy: 2375, w: 1300, d: 740, kind: 'housing' },
    { id: 'library', name: '구름 도서관', wx: 3750, wy: 2375, w: 1160, d: 640, kind: 'library' },
    { id: 'towers', name: '구름 타워', wx: 5265, wy: 2375, w: 1200, d: 700, kind: 'towers' },
    { id: 'garden', name: '구름 정원', wx: 735, wy: 3340, w: 1300, d: 740, kind: 'garden' },
    { id: 'farm', name: '구름 농장', wx: 2250, wy: 3340, w: 1300, d: 740, kind: 'farm' },
    { id: 'casino', name: '구름 도박장', wx: 3460, wy: 3340, w: 620, d: 700, kind: 'casino' },
    { id: 'parking', name: '구름 주차장', wx: 4130, wy: 3340, w: 560, d: 700, kind: 'parking' },
    { id: 'hotel', name: '구름 호텔', wx: 4955, wy: 3340, w: 580, d: 700, kind: 'hotel' },
    // v4.2.0: 18번째 장소 — 구름 결투장 (cloud-city.js CITY_BLOCKS 와 같은 좌표)
    { id: 'arena', name: '구름 결투장', wx: 5560, wy: 3340, w: 590, d: 700, kind: 'arena' }
  ];
  // v4.4.0: 6층 천상 궁전 전용 블록 (cloud-city.js CITY_BLOCKS_6F 와 같은 좌표)
  const CLOUD_CITY_BLOCKS_6F = [
    { id: 'skydining', name: '천상 레스토랑', wx: 735, wy: 440, w: 1160, d: 640, kind: 'sky_dining' },
    { id: 'skyboutique', name: '천상 부티크', wx: 2250, wy: 440, w: 1180, d: 640, kind: 'sky_boutique' },
    { id: 'skyhousing', name: '천상 주거', wx: 3750, wy: 440, w: 1160, d: 640, kind: 'sky_housing' },
    { id: 'skyvault', name: '귀족 금고', wx: 735, wy: 1425, w: 1160, d: 640, kind: 'vault' },
    { id: 'coin', name: '구름 코인 거래소', wx: 3750, wy: 1425, w: 1160, d: 640, kind: 'coin' },
    { id: 'palace', name: '황금 궁전', wx: 5265, wy: 1425, w: 1160, d: 640, kind: 'palace' },
    { id: 'crystal', name: '크리스탈 정원', wx: 735, wy: 2375, w: 1300, d: 740, kind: 'crystal' },
    // v5.0.0: 6층 옆 매우매우 거대하고 화려한 뽑기 건물 (1회 500,000원)
    { id: 'gacha', name: '천상 뽑기 성', wx: 2900, wy: 2375, w: 1500, d: 740, kind: 'gacha' }
  ];
  const CLOUD_CITY_BLOCKS_7F = [
    { id: 'royale', name: '클래시 아레나', wx: 3000, wy: 2880, w: 2600, d: 1100, kind: 'royale' }
  ];
  const CLOUD_CITY_BLOCKS_8F = [
    { id: 'doom', name: '닥터 둠의 성', wx: 3000, wy: 1150, w: 2600, d: 1300, kind: 'doom' }
  ];
  const CLOUD_DOOM_SPOT = { x: 3000, y: 1200 };
  const CLOUD_ROYALE_SPOT = { x: 3000, y: 2880 };
  // v4.4.0: 6층 귀족 금고 슬롯 좌표 (server.js CLOUD_VAULT.slots · cloud-city.js VAULT_SLOTS 와 같은 값)
  const CLOUD_VAULT_SLOTS = [
    { x: 345, y: 1285 }, { x: 605, y: 1285 }, { x: 865, y: 1285 }, { x: 1125, y: 1285 },
    { x: 345, y: 1545 }, { x: 605, y: 1545 }, { x: 865, y: 1545 }, { x: 1125, y: 1545 }
  ];
  function cloudBlocksForFloor(floor) {
    const f = Number(floor);
    if (f === 6) return CLOUD_CITY_BLOCKS_6F;
    if (f === 7) return CLOUD_CITY_BLOCKS_7F;
    if (f === 8) return CLOUD_CITY_BLOCKS_8F;
    return CLOUD_CITY_BLOCKS;
  }
  // v4.1.0: 미니맵/지도용 직업 id (층별 cloud-city.js FLOOR_JOBS·server.js CLOUD_JOBS 순서와 같음)
  const CLOUD_JOB_IDS = [
    null,
    ['office', 'logistics'],
    ['finance', 'boutique'],
    ['tech', 'design'],
    ['gallery', 'law'],
    ['council', 'venture'],
    null, null, null
  ];
  const CLOUD_FLOOR_JOBS = [
    null,
    ['구름 오피스', '물류센터'],
    ['클라우드 금융', '부티크'],
    ['테크 랩', '디자인 스튜디오'],
    ['아트 갤러리', '하늘 법무법인'],
    ['하늘 의회', '벤처 캐피탈'],
    null, null, null
  ];
  const CLOUD_CITY_ROADS = {
    horizontal: [{ y: 950, w: 180 }, { y: 1900, w: 240 }, { y: 2850, w: 180 }],
    vertical: [{ x: 1500, w: 180 }, { x: 3000, w: 240 }, { x: 4500, w: 180 }]
  };
  // v4.0.2: 미니맵용 짧은 일터 이름 (층별 cloud-city.js FLOOR_JOBS 와 같은 직업)
  const CLOUD_MINIMAP_JOBS = [
    null,
    ['오피스', '물류'],
    ['금융', '부티크'],
    ['테크 랩', '디자인'],
    ['갤러리', '법무'],
    ['의회', '벤처'],
    null, null, null
  ];
  // v4.0.2: 장소 설명 (확장 도시 지도 · 목록)
  const CLOUD_PLACE_META = {
    restaurant: { short: '식당', tag: '식사', desc: '식사 · 기운 회복 · 일터 버프' },
    mart: { short: '마트', tag: '장보기', desc: '장보기 · 간식·생활용품·행운의 클로버' },
    accessory: { short: '악세', tag: '쇼핑', desc: '악세서리 쇼핑 · 사면 바로 장착' },
    cafe: { short: '카페', tag: '카페', desc: '카페 · 음료와 디저트' },
    workA: { short: '', tag: '일터', desc: '일터 · 업무용 의자에 앉아 근무하고 원 벌기' },
    workB: { short: '', tag: '일터', desc: '일터 · 업무용 의자에 앉아 근무하고 원 벌기' },
    park: { short: '공원', tag: '휴식', desc: '공원 · 연못·정자·벤치 산책' },
    dealer: { short: '전시장', tag: '차량', desc: '자동차 구매 · 탑승/하차' },
    sports: { short: '운동장', tag: '운동', desc: '운동장 · 축구·농구·관중석' },
    housing: { short: '주거', tag: '내 집', desc: '주거 단지 · 집 구매·휴식' },
    library: { short: '도서관', tag: '독서', desc: '도서관 · 독서와 휴식' },
    towers: { short: '타워', tag: '전망', desc: '구름 타워 · 스카이라인 구경' },
    garden: { short: '정원', tag: '산책', desc: '정원 · 산책로·벤치 휴식' },
    farm: { short: '농장', tag: '풍경', desc: '농장 · 풍차·텃밭 구경' },
    casino: { short: '도박', tag: '돌림판', desc: '구름 도박장 · 2명 이상 앉아 돌림판으로 판돈을 뺏기' },
    parking: { short: '주차', tag: '구경', desc: '주차장 · 자동차 구경' },
    hotel: { short: '호텔', tag: '휴식', desc: '호텔 · 휴식과 구경' },
    arena: { short: '결투', tag: '대결', desc: '결투장 · 1층은 이곳에서만 대결 · 2층 이상은 어디서나 자유 전투' },
    weapon: { short: '무기', tag: '2F+', desc: '무기 매장 · 2층 이상에서만 이용 (칼·총·폭탄·전투기)' },
    plaza: { short: '광장', tag: '분수대', desc: '중앙 광장 · 분수대·안내판' },
    elevator: { short: '엘리', tag: '층 이동', desc: '층 이동 · 1F~6F 엘리베이터 (6층은 2층 이상 입장)' },
    // v4.4.0: 6층 천상 궁전
    skydining: { short: '천상식당', tag: '6F', desc: '6층 천상 레스토랑 · 100만 원 이상 초고가 음식' },
    skyboutique: { short: '스킨', tag: '6F', desc: '6층 천상 부티크 · 5천만~5억 원대 화려한 스킨' },
    skyhousing: { short: '저택', tag: '6F', desc: '6층 천상 주거 · 억 단위 초호화 저택' },
    skyvault: { short: '금고', tag: '6F', desc: '귀족 금고 · 5층 귀족은 경찰 고용, 2~4층 강도는 경찰을 물리치고 20% 약탈' },
    coin: { short: '코인', tag: '6F', desc: '구름 코인 거래소 · 시세 변동 · 매수/매도' },
    palace: { short: '궁전', tag: '랜드마크', desc: '황금 궁전 · 6층 천상 궁전의 상징' },
    crystal: { short: '크리스탈', tag: '랜드마크', desc: '크리스탈 정원 · 하늘빛 크리스털 군락' },
    // v5.0.0: 6층 천상 뽑기 성 · 7층 클래시 아레나 · 8층 닥터 둠의 성
    gacha: { short: '뽑기', tag: '6F', desc: '천상 뽑기 성 · 1회 500,000원 · 희귀(1만)·초희귀(10만)·영웅(100만)·신화(1,000만)·전설(약 1억)' },
    royale: { short: '아레나', tag: '7F', desc: '7층 클래시 아레나 · 클래시 로얄 실시간 미니게임 (프린세스 타워 2 + 킹 타워 1 · 엘릭서 · 4장 덱 · AI/유저 대전)' },
    doom: { short: '닥터둠', tag: '8F', desc: '8층 닥터 둠의 성 · 무적 보스 닥터 둠 — 쓰러지면 잃는 것 없이 1층 귀환' }
  };
  // v4.0.2: 확장 지도에서 장소를 누를 때 자동으로 걸어갈 좌표 (시설 앞/안)
  function cloudPlaceTarget(id) {
    if (id === 'plaza') return { x: 3000, y: 2260 };
    if (id === 'elevator') return { x: 3100, y: 1966 };
    const b = cloudBlocksForFloor(state.cloud.floor).find((x) => x.id === id);
    if (!b) return null;
    // v4.4.0: 6층 장소별 도착 좌표
    if (b.kind === 'sky_dining') return { x: b.wx, y: b.wy - b.d / 2 + 140 };
    if (b.kind === 'sky_boutique') return { x: b.wx, y: b.wy + b.d / 2 - 60 };
    if (b.kind === 'sky_housing') return { x: b.wx, y: b.wy + b.d / 2 - 60 };
    if (b.kind === 'vault') return { x: b.wx, y: b.wy + b.d / 2 - 80 };
    if (b.kind === 'coin') return { x: b.wx, y: b.wy + b.d / 2 - 60 };
    if (b.kind === 'palace') return { x: b.wx, y: b.wy + 220 };
    if (b.kind === 'crystal') return { x: b.wx, y: b.wy + 40 };
    if (b.kind === 'gacha') return { x: b.wx, y: b.wy + b.d / 2 - 10 };
    if (b.kind === 'royale') return { x: b.wx, y: b.wy + b.d / 2 - 90 };
    if (b.kind === 'doom') return { x: b.wx, y: CLOUD_DOOM_SPOT.y + 160 };
    switch (b.kind) {
      case 'restaurant': return { x: b.wx + 140, y: b.wy - b.d / 2 + 128 };
      case 'cafe': return { x: b.wx - b.w / 2 + 170, y: b.wy + 70 };
      case 'mart': return { x: b.wx - 260, y: b.wy + b.d / 2 - 52 };
      case 'accessory': return { x: b.wx + 300, y: b.wy + b.d / 2 - 42 };
      case 'dealer': return { x: b.wx, y: b.wy + b.d / 2 - 42 };
      case 'work': return { x: b.wx, y: b.wy + b.d / 2 - 44 };
      case 'casino': return { x: b.wx, y: b.wy + b.d / 2 - 30 };
      case 'weapon': return { x: b.wx, y: b.wy + b.d / 2 - 50 };
      case 'arena': return { x: b.wx, y: b.wy + 40 };
      case 'housing': return { x: b.wx, y: b.wy - 50 };
      case 'hotel': return { x: b.wx, y: Math.min(3715, b.wy + 385) };
      case 'towers': return { x: b.wx, y: b.wy + 300 };
      default: return { x: b.wx, y: b.wy };
    }
  }
  const CLOUD_PLACE_FILL = {
    restaurant: '#fff0dc', cafe: '#f6e3cf', mart: '#e4f0ff', accessory: '#ffe6f2', work: '#e8ecff',
    dealer: '#e6edf7', library: '#fff6d9', towers: '#eae6ff', hotel: '#ffe9e2', parking: '#d7dcec',
    casino: '#fbe7b8',
    arena: '#ffe3e0',
    weapon: '#f2e2c9',
    housing: '#eafaf0', park: '#e2f8e8', sports: '#e3f4ff', garden: '#eefbe6', farm: '#fbf6dc',
    sky_dining: '#fff0c8', sky_boutique: '#ffe4f4', sky_housing: '#f6e8c8', vault: '#ffe8a8',
    coin: '#e6e0ff', palace: '#ffe0a0', crystal: '#dff6ff',
    gacha: '#ffd8f2', royale: '#dcecff', doom: '#cfe8dc'
  };
  const CLOUD_HEARING_RADIUS = 780;
  const CLOUD_CLOSE_RADIUS = 170; // world units — full clarity inside this distance
  const CLOUD_MOVE_SPEED = 190; // v4.0: 사람이 자연스럽게 걷는 속도 (기존 600 → 190)
  const CLOUD_VEHICLE_SPEED = 440; // 기본 차량 속도 (소형차 440 · 세단 540 · 스포츠카 720 · 구름 오픈카 920)
  // v4.4.0: 자동차 모델별 속도 버프 — 상위 모델일수록 훨씬 빠릅니다.
  const CLOUD_VEHICLE_SPEEDS = { compact: 440, sedan: 540, sports: 720, cloud_convertible: 920 };
  function cloudVehicleSpeedOf(vehicleId) { return CLOUD_VEHICLE_SPEEDS[vehicleId] || CLOUD_VEHICLE_SPEED; }
  // v4.4.0: 6층 진입 규칙 — tier 1 은 6층 예외 불가, tier 2 이상은 입장 가능 (2~4 강도 · 5 귀족)
  const CLOUD_FLOOR6_MIN_TIER = 2;
  const CLOUD_FLOOR7_MIN_TIER = 2;
  const CLOUD_FLOOR8_MIN_TIER = 3;
  function cloudFloorMinTierClient(floor) {
    const f = Number(floor) || 1;
    if (f === 6) return CLOUD_FLOOR6_MIN_TIER;
    if (f === 7) return CLOUD_FLOOR7_MIN_TIER;
    if (f === 8) return CLOUD_FLOOR8_MIN_TIER;
    return 1;
  }
  function cloudCanEnterFloorClient(tier, floor) {
    const t = Math.max(1, Math.min(5, Number(tier) || 1));
    const f = Math.floor(Number(floor) || 1);
    if (f < 1 || f > 8) return false;
    const minTier = cloudFloorMinTierClient(f);
    if (minTier > 1) return t >= minTier;
    return f <= t;
  }
  const CLOUD_SEAT_NEAR = 86; // 좌석 '앉기' 프롬프트 거리
  const CLOUD_INTERACT_NEAR = 160; // 시설 상호작용 프롬프트 거리
  const CLOUD_TALK_BUBBLE_MS = 9000;
  const CLOUD_THINK_BUBBLE_MS = 7600;
  // v4.1.0: 한국 돈(원) · 게임 1시간 = 실제 10초
  const CLOUD_GAME_HOUR_MS = 10000;
  const CLOUD_CASINO_COLORS = ['#3b5bdb', '#17997a', '#e06b2d', '#c53f7a', '#b78a00', '#6b5bd6'];
  const CLOUD_CASINO_PRESETS = [1000, 5000, 10000, 50000];
  // v4.3.0: 2층 이상 무기 매장 — 이 층부터 구매·장착·사용이 가능합니다 (1층 무효)
  const CLOUD_WEAPON_SHOP_MIN_FLOOR = 2;
  const CLOUD_JET_SPEED = 620;
  const CLOUD_ENERGY_REGEN_MS = 5000;
  // v4.3.0: 서버 CLOUD_ITEMS 의 무기와 같은 값 (카탈로그 로드 전 폴백)
  const CLOUD_WEAPON_FALLBACK = {
    combat_knife: { id: 'combat_knife', name: '기본 단검', kind: 'weapon', price: 35000, weapon: 'melee', damage: 5, range: 150, cooldownMs: 550, aoeRadius: 0, rideSpeed: 0, durability: 0 },
    pistol: { id: 'pistol', name: '권총', kind: 'weapon', price: 4500000, weapon: 'ranged', damage: 12, range: 520, cooldownMs: 650, aoeRadius: 0, rideSpeed: 0 },
    smg: { id: 'smg', name: '기관단총', kind: 'weapon', price: 9000000, weapon: 'ranged', damage: 8, range: 480, cooldownMs: 220, aoeRadius: 0, rideSpeed: 0 },
    shotgun: { id: 'shotgun', name: '샷건', kind: 'weapon', price: 12000000, weapon: 'ranged', damage: 28, range: 260, cooldownMs: 900, aoeRadius: 0, rideSpeed: 0 },
    rifle: { id: 'rifle', name: '돌격 소총', kind: 'weapon', price: 18000000, weapon: 'ranged', damage: 16, range: 650, cooldownMs: 420, aoeRadius: 0, rideSpeed: 0 },
    sniper: { id: 'sniper', name: '저격총', kind: 'weapon', price: 25000000, weapon: 'ranged', damage: 55, range: 1100, cooldownMs: 1600, aoeRadius: 0, rideSpeed: 0 },
    grenade: { id: 'grenade', name: '수류탄', kind: 'weapon', price: 800000, weapon: 'aoe', damage: 30, range: 420, cooldownMs: 1200, aoeRadius: 150, rideSpeed: 0 },
    bazooka: { id: 'bazooka', name: '바주카', kind: 'weapon', price: 45000000, weapon: 'launcher', damage: 70, range: 900, cooldownMs: 2200, aoeRadius: 180, rideSpeed: 0 },
    tank: { id: 'tank', name: '탱크', kind: 'weapon', price: 80000000, weapon: 'tank', damage: 45, range: 800, cooldownMs: 1400, aoeRadius: 120, rideSpeed: 300, durability: 900 },
    cloud_jet: { id: 'cloud_jet', name: '구름 전투기', kind: 'weapon', price: 65000000, weapon: 'jet', damage: 30, range: 850, cooldownMs: 500, aoeRadius: 0, rideSpeed: 620, durability: 500 }
  };
  // v5.0.0: 무기 강화 — 성공 시 +1 · 실패 시 -1(최소 1) · 상한 없음 · 레벨이 오를수록 비용 상승
  const CLOUD_ENHANCE = { maxLevel: 9999, minLevel: 1, damagePerLevel: 0.1, costBaseRate: 0.1, costExponent: 1.4, minCost: 1000, baseChance: 0.95, chanceDropPerLevel: 0.025, minChance: 0.3 };
  function cloudWeaponLevelOf(weaponId) {
    const cit = cloudCitizen();
    const lv = cit && cit.equipped && cit.equipped.weaponLevels ? cit.equipped.weaponLevels[weaponId] : 1;
    return Math.max(1, Math.floor(Number(lv) || 1));
  }
  function cloudWeaponDamageAtClient(item, level) {
    const lv = Math.max(1, Math.min(CLOUD_ENHANCE.maxLevel, Math.floor(Number(level) || 1)));
    return Math.max(1, Math.round((Number(item && item.damage) || 0) * (1 + CLOUD_ENHANCE.damagePerLevel * (lv - 1))));
  }
  function cloudEnhanceCostClient(item, level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    return Math.max(CLOUD_ENHANCE.minCost, Math.round((Number(item && item.price) || 0) * CLOUD_ENHANCE.costBaseRate * Math.pow(lv, CLOUD_ENHANCE.costExponent)));
  }
  function cloudEnhanceChanceClient(level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    return Math.max(CLOUD_ENHANCE.minChance, Math.round((CLOUD_ENHANCE.baseChance - CLOUD_ENHANCE.chanceDropPerLevel * (lv - 1)) * 1000) / 1000);
  }
  function cloudIsGunWeapon(item) {
    const k = item && item.weapon;
    return k === 'ranged' || k === 'launcher' || k === 'jet' || k === 'tank';
  }
  // v4.2.0: 구름 결투장 — 서버 CLOUD_ARENA/CLOUD_FIGHT_* 와 같은 값.
  // v4.3.0: 1층은 이 무대 안에서만 맨손 전투 · 2층 이상은 어디서나 자유 전투(장착 무기 또는 맨손).
  const CLOUD_ARENA_ZONE = { id: 'arena', x: 5560, y: 3340, w: 590, d: 700, halfW: 190, halfD: 190 };
  const CLOUD_FIGHT = {
    hpMax: 100, damage: 15, range: 140, cooldownMs: 650, koMs: 3000, knockback: 14,
    freeFromFloor: 2, weaponMinFloor: 2, aoeRadius: 150
  };
  function cloudInArena(x, y) {
    const px = Number(x);
    const py = Number(y);
    if (!Number.isFinite(px) || !Number.isFinite(py)) return false;
    return Math.abs(px - CLOUD_ARENA_ZONE.x) <= CLOUD_ARENA_ZONE.halfW && Math.abs(py - CLOUD_ARENA_ZONE.y) <= CLOUD_ARENA_ZONE.halfD;
  }
  function formatWon(n) {
    const v = Math.round(Number(n) || 0);
    return `${v < 0 ? '-' : ''}${String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`;
  }
  function formatMmSs(ms) {
    const total = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }
  const CLOUD_DEFAULT_AVATAR = (window.SUDA && window.SUDA.CLOUD_AVATAR_DEFAULT) || {
    v: 1, body: 'fairy', theme: 'sky', eyes: 'happy', hair: 'none', accessory: 'none', pedestal: 'puff', aura: 'none'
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
    if (pushRuntime.subscription) syncPushSubscription().catch(() => {});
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
      updatePushPermissionBanner();
      return;
    }
    if (perm === 'denied') {
      status.textContent = '차단됨 · 브라우저의 사이트 설정에서 알림을 허용해 주세요.';
      status.classList.add('denied');
      if (btn) { btn.disabled = false; btn.textContent = '다시 요청'; }
      updatePushPermissionBanner();
      return;
    }
    status.textContent = '아직 허용하지 않았어요. 허용하면 백그라운드에서도 알려 드려요.';
    if (btn) { btn.disabled = false; btn.textContent = '알림 허용'; }
    updatePushPermissionBanner();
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
      if (perm === 'granted') {
        showToast('브라우저 알림을 허용했어요.');
        // Granting the browser notification permission naturally turns on background web push too.
        if (state.account && pushConfig.loaded && pushConfig.enabled && pushSupport().ok) {
          enablePush({ silent: true }).catch(() => {});
        }
      } else if (perm === 'denied') showToast('브라우저 알림이 차단되어 있어요.');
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
    if (pushRuntime.subscription) syncPushSubscription().catch(() => {});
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
      sendWsPresence(currentPageActive());
    };
    ws.onmessage = (event) => {
      if (state.notifyWs !== ws) return;
      if (!pageAlive()) return;
      let msg;
      try { msg = JSON.parse(event.data); } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'room-notify') handleRoomNotify(msg);
      else if (msg.type === 'cloud-invite') handleCloudInviteReceived(msg);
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

  // ---------------------------------------------------------------------------
  // v3.6: PWA + Web Push (VAPID)
  //   - 서비스 워커 등록(/sw.js), PushManager.subscribe, 구독 정보를 서버에 저장
  //   - 설정의 백그라운드 푸시 알림 토글 · 테스트 알림 · 홈 화면에 앱 설치
  //   - 서비스 워커 알림 클릭 메시지 → 해당 방으로 바로 이동, /?room= 딥링크
  // ---------------------------------------------------------------------------
  const pushConfig = { loaded: false, enabled: false, publicKey: null };
  const pushRuntime = {
    supported: false,
    registration: null,
    subscription: null,
    busy: false,
    lastSyncKey: '',
    autoAttemptedAccount: '',
    autoInFlight: false,
    swReady: null,
    swListenerBound: false,
    installBound: false,
    deferredInstall: null,
    installed: false
  };

  function pushUserDisabled() {
    try { return localStorage.getItem(PUSH_USER_DISABLED_KEY) === '1'; } catch (_) { return false; }
  }

  function setPushUserDisabled(disabled) {
    try {
      if (disabled) localStorage.setItem(PUSH_USER_DISABLED_KEY, '1');
      else localStorage.removeItem(PUSH_USER_DISABLED_KEY);
    } catch (_) { /* storage unavailable */ }
  }

  function pushBannerDismissed() {
    try { return sessionStorage.getItem(PUSH_BANNER_DISMISS_KEY) === '1'; } catch (_) { return false; }
  }

  function ensureGuestId() {
    if (state.guestId) return state.guestId;
    let id = '';
    try { id = localStorage.getItem(GUEST_ID_KEY) || ''; } catch (_) { /* storage unavailable */ }
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') id = window.crypto.randomUUID();
        else id = `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      } catch (_) {
        id = `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      }
      id = id.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
      try { localStorage.setItem(GUEST_ID_KEY, id); } catch (_) { /* ignore */ }
    }
    state.guestId = id;
    return id;
  }

  function pushSupport() {
    const sw = typeof navigator !== 'undefined' && 'serviceWorker' in navigator && Boolean(navigator.serviceWorker);
    const pm = typeof window !== 'undefined' && 'PushManager' in window;
    const notif = notificationSupported();
    return { sw, push: pm, notif, ok: Boolean(sw && pm && notif) };
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
    return out;
  }

  function isStandaloneMode() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (_) { /* ignore */ }
    return Boolean(window.navigator && window.navigator.standalone);
  }

  function isIosSafari() {
    const nav = window.navigator || {};
    const ua = nav.userAgent || '';
    const iOS = /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && Number(nav.maxTouchPoints) > 1);
    return Boolean(iOS) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  }

  async function loadPushConfig(force) {
    if (pushConfig.loaded && !force) return pushConfig;
    try {
      const res = await authFetch('/api/push/vapid-public-key', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok) {
        pushConfig.enabled = Boolean(data.enabled);
        pushConfig.publicKey = typeof data.publicKey === 'string' && data.publicKey ? data.publicKey : null;
      } else {
        pushConfig.enabled = false;
        pushConfig.publicKey = null;
      }
    } catch (_) { /* offline: keep previous */ }
    pushConfig.loaded = true;
    return pushConfig;
  }

  async function registerServiceWorker() {
    if (!pushSupport().sw) return null;
    if (pushRuntime.swReady) return pushRuntime.swReady;
    pushRuntime.swReady = (async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        pushRuntime.registration = reg || pushRuntime.registration;
        try { if (reg && reg.waiting) reg.waiting.postMessage({ type: 'skip-waiting' }); } catch (_) { /* ignore */ }
        try {
          if (navigator.serviceWorker.ready) {
            const ready = await navigator.serviceWorker.ready;
            if (ready) pushRuntime.registration = ready;
          }
        } catch (_) { /* keep register result */ }
        return pushRuntime.registration;
      } catch (err) {
        console.warn('[push] service worker registration failed', err && err.message ? err.message : err);
        pushRuntime.swReady = null;
        return null;
      }
    })();
    return pushRuntime.swReady;
  }

  async function currentPushSubscription() {
    if (pushRuntime.subscription) return pushRuntime.subscription;
    try {
      let reg = pushRuntime.registration;
      if (!reg) reg = await registerServiceWorker();
      if (!reg || !reg.pushManager) return null;
      const sub = await reg.pushManager.getSubscription();
      pushRuntime.subscription = sub || null;
      return pushRuntime.subscription;
    } catch (_) {
      return null;
    }
  }

  function subscriptionToJSON(sub) {
    if (!sub) return null;
    let json = null;
    try { json = typeof sub.toJSON === 'function' ? sub.toJSON() : null; } catch (_) { json = null; }
    const endpoint = (json && json.endpoint) || sub.endpoint || '';
    const keys = (json && json.keys) || sub.keys || {};
    if (!endpoint || !keys || !keys.p256dh || !keys.auth) return null;
    return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
  }

  function updatePushUi() {
    const status = els.pushStatus;
    const toggle = els.pushEnabledToggle;
    const testBtn = els.pushTestBtn;
    const installBtn = els.pushInstallBtn;
    if (installBtn) installBtn.hidden = pushRuntime.installed || isStandaloneMode() || !pushSupport().sw;
    if (!status) return;
    const sup = pushSupport();
    status.classList.remove('granted', 'denied');
    const on = Boolean(pushRuntime.subscription);
    if (toggle) {
      toggle.setAttribute('aria-checked', on && Boolean(state.account) ? 'true' : 'false');
      toggle.disabled = false;
    }
    if (!sup.ok) {
      status.textContent = '이 브라우저는 백그라운드 푸시 알림을 지원하지 않아요. (Chrome·Safari 최신 버전에서 사용할 수 있어요)';
      if (toggle) toggle.disabled = true;
      if (testBtn) testBtn.disabled = true;
      return;
    }
    if (!pushConfig.loaded) {
      status.textContent = '상태 확인 중…';
      if (toggle) toggle.disabled = true;
      if (testBtn) testBtn.disabled = true;
      return;
    }
    // v3.8.1: 백그라운드 푸시는 로그인한 계정에서만 동작한다.
    if (!state.account) {
      status.textContent = '로그인하면 자동으로 켜져요 · 로그인한 계정에서만 알림을 받아요.';
      if (toggle) toggle.disabled = true;
      if (testBtn) testBtn.disabled = true;
      return;
    }
    if (!pushConfig.enabled) {
      status.textContent = '서버에 웹 푸시가 설정되지 않았어요.';
      if (toggle) toggle.disabled = true;
      if (testBtn) testBtn.disabled = true;
      return;
    }
    if (toggle) toggle.disabled = pushRuntime.busy;
    if (on) {
      status.textContent = '켜짐 · 앱을 닫아도 안드로이드 상단에 알림이 내려와요.';
      status.classList.add('granted');
      if (testBtn) testBtn.disabled = pushRuntime.busy || !pushRuntime.subscription;
      return;
    }
    const perm = notifyPermission();
    if (perm === 'denied') {
      status.textContent = '차단됨 · 브라우저 사이트 설정에서 알림을 허용해 주세요.';
      status.classList.add('denied');
    } else {
      status.textContent = '꺼짐 · 켜면 앱을 닫고 다른 앱을 보고 있어도 상단에 알림이 내려와요.';
    }
    if (testBtn) testBtn.disabled = true;
  }

  function requestPermissionPromise() {
    return new Promise((resolve) => {
      let settled = false;
      const done = (perm) => {
        if (settled) return;
        settled = true;
        resolve(perm || 'default');
      };
      try {
        const maybe = window.Notification.requestPermission(done);
        if (maybe && typeof maybe.then === 'function') maybe.then(done).catch(() => done('default'));
      } catch (_) {
        done(notifyPermission());
      }
    });
  }

  async function syncPushSubscription(force) {
    // v3.8.1: 구독은 로그인한 계정에만 연결한다.
    if (!state.account || !state.account.username) return false;
    const sub = pushRuntime.subscription || await currentPushSubscription();
    if (!sub) return false;
    const payload = subscriptionToJSON(sub);
    if (!payload) return false;
    const rooms = notifyRoomKeys();
    const muted = !state.notifyEnabled;
    const accountKey = state.account.username;
    const key = JSON.stringify({ endpoint: payload.endpoint, rooms, muted, accountKey });
    if (!force && key === pushRuntime.lastSyncKey) return true;
    try {
      const res = await authFetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ subscription: payload, rooms, muted })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.ok) {
        pushRuntime.lastSyncKey = key;
        return true;
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  async function currentPushEndpoint() {
    const sub = pushRuntime.subscription || await currentPushSubscription();
    if (!sub) return '';
    const json = subscriptionToJSON(sub);
    return (json && json.endpoint) || sub.endpoint || '';
  }

  function hidePushPermissionBanner() {
    if (els.pushPermissionBanner) els.pushPermissionBanner.hidden = true;
  }

  // v3.8.1: 로그인 상태인데 알림 권한이 아직 'default' 면 상단 배너로 한 번에 허용하게 한다.
  function updatePushPermissionBanner() {
    const banner = els.pushPermissionBanner;
    if (!banner) return;
    const show = Boolean(state.account) && pushSupport().ok && pushConfig.loaded && pushConfig.enabled
      && !pushUserDisabled() && !pushRuntime.subscription && notifyPermission() === 'default' && !pushBannerDismissed();
    banner.hidden = !show;
  }

  // v3.8.1: 앱 시작·로그인/회원가입 직후 자동으로 권한 요청 + 푸시 구독을 시도한다.
  // 사용자가 설정에서 직접 끈 적(pushUserDisabled)이 있으면 건드리지 않는다.
  async function autoEnablePushForLogin() {
    const username = state.account ? state.account.username : '';
    if (!username || pushUserDisabled()) {
      updatePushUi();
      updatePushPermissionBanner();
      return false;
    }
    if (pushRuntime.autoInFlight) return false;
    if (pushRuntime.autoAttemptedAccount === username && pushRuntime.subscription) {
      const synced = await syncPushSubscription(true);
      updatePushUi();
      updatePushPermissionBanner();
      return synced;
    }
    if (pushRuntime.autoAttemptedAccount === username) {
      if (notifyPermission() !== 'granted') {
        updatePushPermissionBanner();
        return Boolean(pushRuntime.subscription);
      }
      // 이미 권한은 있지만 구독이 빠진 경우 한 번 더 시도한다.
      pushRuntime.autoAttemptedAccount = '';
    }
    pushRuntime.autoAttemptedAccount = username;
    pushRuntime.autoInFlight = true;
    try {
      const sup = pushSupport();
      if (!sup.ok) {
        updatePushUi();
        updatePushPermissionBanner();
        return false;
      }
      await loadPushConfig();
      if (!pushConfig.enabled || !pushConfig.publicKey) {
        updatePushUi();
        updatePushPermissionBanner();
        return false;
      }
      let perm = notifyPermission();
      if (perm !== 'granted') {
        // 'default' → 권한 팝업 시도, 'denied' → 브라우저가 즉시 'denied' 를 돌려준다.
        // 사용자 제스처 없이 호출되면 브라우저가 팝업을 막을 수 있다 → 그때는 배너로 안내.
        const asked = await requestPermissionPromise();
        updateNotifyPermissionUi();
        if (asked === 'granted' || notifyPermission() === 'granted') perm = 'granted';
        else perm = asked === 'default' || notifyPermission() === 'default' ? 'default' : 'denied';
      }
      if (perm === 'granted') {
        const ok = await enablePush({ silent: true });
        updatePushPermissionBanner();
        return ok;
      }
      updatePushUi();
      updatePushPermissionBanner();
      return false;
    } catch (_) {
      updatePushUi();
      updatePushPermissionBanner();
      return false;
    } finally {
      pushRuntime.autoInFlight = false;
    }
  }

  async function enablePush(options = {}) {
    if (pushRuntime.busy) return false;
    if (!state.account) {
      if (!options.silent) showToast('로그인한 계정에서만 알림을 받을 수 있어요.');
      updatePushPermissionBanner();
      return false;
    }
    pushRuntime.busy = true;
    updatePushUi();
    try {
      await loadPushConfig();
      const sup = pushSupport();
      if (!sup.ok) {
        if (!options.silent) showToast('이 브라우저는 백그라운드 푸시 알림을 지원하지 않아요.');
        return false;
      }
      if (!pushConfig.enabled || !pushConfig.publicKey) {
        if (!options.silent) showToast('서버에 웹 푸시가 설정되어 있지 않아요.');
        return false;
      }
      let perm = notifyPermission();
      if (perm !== 'granted') perm = await requestPermissionPromise();
      updateNotifyPermissionUi();
      if (perm !== 'granted') {
        if (!options.silent) {
          showToast(perm === 'denied'
            ? '알림이 차단되어 있어요. 브라우저 사이트 설정에서 허용해 주세요.'
            : '알림 권한을 허용해야 푸시 알림을 받을 수 있어요.');
        }
        return false;
      }
      const reg = await registerServiceWorker();
      if (!reg || !reg.pushManager) {
        if (!options.silent) showToast('서비스 워커를 준비하지 못했어요. 잠시 후 다시 시도해 주세요.');
        return false;
      }
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(pushConfig.publicKey)
        });
      }
      pushRuntime.registration = reg;
      pushRuntime.subscription = sub || null;
      try { localStorage.setItem(PUSH_ENABLED_KEY, '1'); } catch (_) { /* ignore */ }
      setPushUserDisabled(false);
      if (state.account) pushRuntime.autoAttemptedAccount = state.account.username;
      const synced = await syncPushSubscription(true);
      if (!options.silent) {
        showToast(synced ? '백그라운드 푸시 알림을 켰어요.' : '푸시는 준비됐지만 서버에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
      }
      return synced;
    } catch (err) {
      console.warn('[push] subscribe failed', err && err.message ? err.message : err);
      if (!options.silent) {
        const msg = err && err.message ? String(err.message) : '';
        showToast(/denied/i.test(msg)
          ? '알림 권한이 차단되어 있어요. 브라우저 사이트 설정에서 허용해 주세요.'
          : '푸시 알림을 켜지 못했어요. 잠시 후 다시 시도해 주세요.');
      }
      return false;
    } finally {
      pushRuntime.busy = false;
      updatePushUi();
      updatePushPermissionBanner();
    }
  }

  async function disablePush() {
    if (pushRuntime.busy) return;
    pushRuntime.busy = true;
    updatePushUi();
    try {
      const sub = pushRuntime.subscription || await currentPushSubscription();
      let endpoint = '';
      if (sub) {
        const json = subscriptionToJSON(sub);
        endpoint = (json && json.endpoint) || sub.endpoint || '';
        try { await sub.unsubscribe(); } catch (_) { /* ignore */ }
      }
      pushRuntime.subscription = null;
      pushRuntime.lastSyncKey = '';
      if (endpoint) {
        try {
          await authFetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ endpoint })
          });
        } catch (_) { /* offline: local unsubscribe already done */ }
      }
      try { localStorage.setItem(PUSH_ENABLED_KEY, '0'); } catch (_) { /* ignore */ }
      setPushUserDisabled(true); // 사용자가 직접 껐다 → 자동으로 다시 켜지 않는다
      showToast('백그라운드 푸시 알림을 껐어요.');
    } finally {
      pushRuntime.busy = false;
      updatePushUi();
      updatePushPermissionBanner();
    }
  }

  async function sendTestPush() {
    if (pushRuntime.busy) return;
    let sub = pushRuntime.subscription || await currentPushSubscription();
    if (!sub) {
      const ok = await enablePush({ silent: true });
      if (!ok) return;
      sub = pushRuntime.subscription;
    }
    const payload = subscriptionToJSON(sub);
    if (!payload) {
      showToast('먼저 백그라운드 푸시 알림을 켜 주세요.');
      return;
    }
    if (els.pushTestBtn) els.pushTestBtn.disabled = true;
    try {
      const res = await authFetch('/api/push/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ endpoint: payload.endpoint })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.ok) {
        showToast('테스트 알림을 보냈어요. 잠시 후 상단 알림을 확인해 보세요.');
      } else if (data && data.code === 'subscription_expired') {
        pushRuntime.subscription = null;
        pushRuntime.lastSyncKey = '';
        showToast('구독이 만료되어 정리했어요. 푸시 알림을 다시 켜 주세요.');
      } else {
        showToast((data && data.error) || '테스트 알림을 보내지 못했어요.');
      }
    } catch (_) {
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      updatePushUi();
      if (els.pushTestBtn) els.pushTestBtn.disabled = pushRuntime.busy || !pushRuntime.subscription;
    }
  }

  function bindInstallPrompt() {
    if (pushRuntime.installBound) return;
    pushRuntime.installBound = true;
    window.addEventListener('beforeinstallprompt', (event) => {
      try { event.preventDefault(); } catch (_) { /* ignore */ }
      pushRuntime.deferredInstall = event;
      if (els.pushInstallBtn) els.pushInstallBtn.hidden = false;
    });
    window.addEventListener('appinstalled', () => {
      pushRuntime.deferredInstall = null;
      pushRuntime.installed = true;
      if (els.pushInstallBtn) els.pushInstallBtn.hidden = true;
      showToast('홈 화면에 수다방 앱을 설치했어요.');
    });
  }

  async function promptInstallApp() {
    if (pushRuntime.deferredInstall) {
      const promptEvent = pushRuntime.deferredInstall;
      pushRuntime.deferredInstall = null;
      try { promptEvent.prompt(); } catch (_) { /* ignore */ }
      let choice = null;
      try { choice = await promptEvent.userChoice; } catch (_) { /* ignore */ }
      if (choice && choice.outcome === 'accepted') {
        if (els.pushInstallBtn) els.pushInstallBtn.hidden = true;
        showToast('홈 화면에 앱을 설치하고 있어요.');
      } else {
        showToast('설치를 취소했어요. 설정에서 다시 누르면 설치할 수 있어요.');
      }
      return;
    }
    if (isStandaloneMode()) {
      showToast('이미 앱처럼 설치해서 사용 중이에요.');
      return;
    }
    if (isIosSafari()) {
      showToast('사파리 공유 버튼 → "홈 화면에 추가"를 누르면 앱처럼 설치돼요.');
      return;
    }
    showToast('브라우저 메뉴의 "앱 설치" 또는 "홈 화면에 추가"로 설치할 수 있어요.');
  }

  async function initPush() {
    ensureGuestId();
    bindInstallPrompt();
    const sup = pushSupport();
    await loadPushConfig();
    updatePushUi();
    if (!sup.ok) return;
    try {
      if (sup.sw && !pushRuntime.swListenerBound) {
        pushRuntime.swListenerBound = true;
        try {
          navigator.serviceWorker.addEventListener('message', (event) => {
            const data = event && event.data ? event.data : null;
            if (!data || data.type !== 'sudabang-open-room') return;
            openRoomFromPush(data.roomId);
          });
        } catch (_) { /* ignore */ }
        try { if (typeof navigator.serviceWorker.startMessages === 'function') navigator.serviceWorker.startMessages(); } catch (_) { /* ignore */ }
      }
      const reg = await registerServiceWorker();
      if (reg && reg.pushManager) {
        const existing = await reg.pushManager.getSubscription().catch(() => null);
        if (existing) {
          pushRuntime.subscription = existing;
          pushRuntime.registration = reg;
        }
      }
      updatePushUi();
      updatePushPermissionBanner();
      if (pushRuntime.subscription && state.account) syncPushSubscription(true).catch(() => {});
    } catch (_) {
      updatePushUi();
      updatePushPermissionBanner();
    }
  }

  function canOpenRoomInList(code) {
    if (code === 'free') return true;
    if (state.joinedRooms.some((r) => r && String(r.code || '').toUpperCase() === code)) return true;
    if (!state.account && guestRoomCodes().includes(code)) return true;
    return false;
  }

  async function canOpenTeamRoomFromPush(code) {
    if (canOpenRoomInList(code)) return true;
    if (!state.account) return guestRoomCodes().includes(code);
    try {
      const res = await authFetch('/api/account/rooms', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.rooms)) {
        return data.rooms.some((r) => r && String(r.code || '').toUpperCase() === code);
      }
    } catch (_) { /* offline */ }
    return false;
  }

  async function openRoomFromPush(rawRoomId) {
    const code = rawRoomId === 'free' ? 'free' : String(rawRoomId || '').toUpperCase();
    if (!/^(free|[A-Z0-9]{6})$/.test(code)) return;
    hideNotifyBanner();
    state.unreadCounts.delete(code);
    if (code !== 'free' && !(await canOpenTeamRoomFromPush(code))) {
      showToast('참여 중인 팀 채팅방이 아니에요. 6자리 코드로 입장해 주세요.');
      loadRoomList();
      return;
    }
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

  function initialRoomFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const raw = (params.get('room') || '').trim();
      if (!raw) return null;
      if (raw.toLowerCase() === 'free') return 'free';
      const code = raw.toUpperCase();
      return /^[A-Z0-9]{6}$/.test(code) ? code : null;
    } catch (_) {
      return null;
    }
  }

  function clearRoomQuery() {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has('room')) return;
      url.searchParams.delete('room');
      const next = url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '') + url.hash;
      window.history.replaceState(null, '', next || '/');
    } catch (_) { /* ignore */ }
  }

  async function handleInitialRoomFromUrl() {
    const target = initialRoomFromUrl();
    if (!target) return;
    clearRoomQuery();
    if (state.joined || state.joining) return;
    if (target !== 'free' && !(await canOpenTeamRoomFromPush(target))) {
      showToast('참여 중인 팀 채팅방이 아니에요. 6자리 코드로 입장해 주세요.');
      return;
    }
    switchNavTab('chat');
    connect({ roomKey: target, nickname: nicknameForJoin(), avatar: state.avatar }, { source: target === 'free' ? 'free' : 'team' });
  }

  // -------------------------------------------------------------------------
  // Left rail tabs (채팅 / 친구 / 설정)
  // -------------------------------------------------------------------------
  function switchNavTab(tab) {
    const next = tab === 'friends' || tab === 'settings' || tab === 'cloud' ? tab : 'chat';
    if (next !== 'cloud' && state.cloud && state.cloud.open) closeCloudSpace();
    state.navTab = next;
    const panels = { chat: els.panelChat, friends: els.panelFriends, settings: els.panelSettings };
    const buttons = { chat: els.navChat, friends: els.navFriends, cloud: els.navCloud, settings: els.navSettings };
    Object.keys(panels).forEach((key) => {
      if (panels[key]) panels[key].hidden = key !== next;
    });
    Object.keys(buttons).forEach((key) => {
      const btn = buttons[key];
      if (!btn) return;
      btn.classList.toggle('active', key === next);
      if (key === next) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (next === 'cloud') {
      openCloudSpace();
      return;
    }
    if (els.app) els.app.classList.remove('cloud-mode');
    if (next !== 'chat') ensureNotifySocket();
    if (next === 'friends') {
      if (!state.cloud.friendsLoaded) loadFriends();
      else renderFriends();
    }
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

  // v3.8.1: 화면 꺼짐/백그라운드 감지 → WebSocket 에 presence(active) 전송.
  // 서버는 active:false 인 소켓을 "방을 보고 있지 않음"으로 보고 즉시 웹 푸시를 보낸다.
  function sendWsPresence(active) {
    const payload = JSON.stringify({ type: 'presence', active: Boolean(active) });
    const send = (ws) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      try { ws.send(payload); } catch (_) { /* ignore */ }
    };
    send(state.ws);
    send(state.notifyWs);
  }

  function currentPageActive() {
    try { return !document.hidden; } catch (_) { return true; }
  }

  async function loadRoomList() {
    const seq = (state.roomListSeq = (state.roomListSeq || 0) + 1);
    let teamRooms = [];
    let freeListing = null;
    try {
      if (state.account) {
        const res = await authFetch('/api/account/rooms', { credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            teamRooms = Array.isArray(data.rooms) ? data.rooms : [];
            freeListing = data.free || null;
          }
        }
      } else {
        const codes = guestRoomCodes();
        const res = await authFetch('/api/rooms/browse', {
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
    state.roomListLoaded = true;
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
    const c = state.cloud;
    const friends = c && Array.isArray(c.friends) ? c.friends : [];
    const friendIds = new Set(friends.map((f) => f.friendId));
    const cloudById = new Map();
    if (c && c.participants) for (const p of c.participants.values()) cloudById.set(p.id, p);
    const known = Array.from(state.knownPeople.values()).filter((p) => !friendIds.has(p.id) && !(state.you && p.id === state.you.id));

    if (friends.length) {
      const title = document.createElement('li');
      title.className = 'friends-section-title';
      title.textContent = `내 친구 ${friends.length}`;
      els.friendsList.appendChild(title);
      for (const f of friends) {
        const li = document.createElement('li');
        li.className = 'friend-item is-friend';
        li.dataset.friendId = f.friendId;
        const av = document.createElement('span');
        av.className = 'friend-avatar-cloud';
        av.innerHTML = cloudAvatarMarkup(f.cloudAvatar || null, 38);
        const info = document.createElement('span');
        info.className = 'friend-info';
        const name = document.createElement('span');
        name.className = 'friend-name';
        name.textContent = f.nickname || '친구';
        const status = document.createElement('span');
        const p = cloudById.get(f.friendId);
        const online = Boolean(p) || Boolean(f.online);
        status.className = 'friend-status' + (online ? ' online' : '');
        if (p) status.textContent = `구름 공간에 있어요 · 거리 ${cloudDistanceTo(p)}`;
        else if (f.online) status.textContent = '구름 공간에 접속 중이에요';
        else status.textContent = '지금은 오프라인이에요';
        info.appendChild(name);
        info.appendChild(status);
        const actions = document.createElement('span');
        actions.className = 'friend-actions';
        const chatBtn = document.createElement('button');
        chatBtn.type = 'button';
        chatBtn.className = 'btn secondary small friend-chat-btn';
        chatBtn.dataset.friendId = f.friendId;
        chatBtn.textContent = '채팅하기';
        chatBtn.addEventListener('click', () => startFriendChat(f));
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'icon-btn small friend-remove-btn';
        delBtn.setAttribute('aria-label', `${f.nickname || '친구'} 친구 삭제`);
        delBtn.title = '친구 삭제';
        delBtn.innerHTML = window.SUDA ? window.SUDA.icon('close', 13) : '';
        delBtn.addEventListener('click', () => removeCloudFriend(f.friendId));
        actions.appendChild(chatBtn);
        actions.appendChild(delBtn);
        li.appendChild(av);
        li.appendChild(info);
        li.appendChild(actions);
        els.friendsList.appendChild(li);
      }
    }
    if (known.length) {
      const title = document.createElement('li');
      title.className = 'friends-section-title';
      title.textContent = '함께 대화한 사람';
      els.friendsList.appendChild(title);
      for (const person of known) {
        const li = document.createElement('li');
        li.className = 'friend-item';
        const av = document.createElement('span');
        av.className = 'avatar';
        fillAvatar(av, person.avatar, person.nickname, person.id);
        const info = document.createElement('span');
        info.className = 'friend-info';
        const name = document.createElement('span');
        name.className = 'friend-name';
        name.textContent = person.nickname;
        const status = document.createElement('span');
        status.className = 'friend-status';
        status.textContent = state.onlineIds.has(person.id) ? '지금 같은 방에 있어요' : '함께 대화했던 사람';
        info.appendChild(name);
        info.appendChild(status);
        li.appendChild(av);
        li.appendChild(info);
        const actions = document.createElement('span');
        actions.className = 'friend-actions';
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn secondary small friend-add-btn';
        addBtn.dataset.friendId = person.id;
        addBtn.textContent = '친구 추가';
        addBtn.addEventListener('click', () => addCloudFriend({ id: person.id, nickname: person.nickname, cloudAvatar: null }));
        actions.appendChild(addBtn);
        li.appendChild(actions);
        els.friendsList.appendChild(li);
      }
    }
    if (els.friendsEmpty) {
      els.friendsEmpty.hidden = friends.length + known.length > 0;
      els.friendsEmpty.textContent = '아직 친구가 없어요. 구름 공간에서 마음이 맞는 사람의 아바타를 누르고 친구로 추가해 보세요.';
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
    const wasLoggedIn = Boolean(state.account);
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
    // v3.8.1: 로그인하면 자동으로 알림 권한 요청·푸시 구독을 이어간다. 로그아웃하면 배너를 숨긴다.
    if (state.account && !wasLoggedIn) {
      window.setTimeout(() => { autoEnablePushForLogin().catch(() => {}); }, 0);
    } else if (!state.account && wasLoggedIn) {
      pushRuntime.lastSyncKey = '';
      pushRuntime.autoAttemptedAccount = '';
      hidePushPermissionBanner();
    }
    updatePushUi();
    updatePushPermissionBanner();
    // 구름 공간 아바타·친구 목록을 계정에 맞게 다시 불러옴
    state.cloud.avatarLoaded = false;
    state.cloud.friendsLoaded = false;
    ensureCloudAvatarLoaded().then(() => {
      if (state.cloud.you) {
        const nextAvatar = state.cloud.avatar || null;
        state.cloud.you.cloudAvatar = nextAvatar;
        const me = state.cloud.participants.get(state.cloud.you.id);
        if (me) { me.cloudAvatar = nextAvatar; renderCloudParticipantArt(me); }
      }
    });
    loadFriends();
    // v4.0: 구름 도시에 있는 동안 로그인/로그아웃하면 시민 신분(계정)을 다시 연결합니다.
    const cc = state.cloud;
    if (cc.open && cc.joined) {
      const wantGuest = !state.account;
      if (cc.citizenGuest !== wantGuest) {
        cc.citizen = null;
        cc.citizenGuest = wantGuest;
        cc.joined = false;
        try { closeCloudSocket(); } catch (_) {}
        connectCloud();
        ensureCloudCitizen(true).catch(() => {});
        ensureCloudCatalog().catch(() => {});
      }
    }
  }

  function updateAccountFromServer(account) {
    state.account = account || null;
    applyAccountHeader();
    refreshOwnAvatar();
  }

  async function persistAccountProfile(updates) {
    if (!state.account) return false;
    try {
      const res = await authFetch('/api/auth/profile', {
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

  // -------------------------------------------------------------------------
  // Login persistence (v3.7)
  //   - Primary session: HttpOnly `sudabang_sid` cookie (Max-Age 30일, 슬라이딩 연장).
  //   - “로그인 상태 유지” ON: the session token from the auth response is also
  //     kept in localStorage so a cookie lost on mobile browsers / PWAs / webviews
  //     is restored via `Authorization: Bearer`.
  //   - Explicit logout clears the stored token (and the server deletes it).
  // -------------------------------------------------------------------------
  function storedSessionToken() {
    try { return localStorage.getItem(SESSION_TOKEN_KEY) || ''; } catch (_) { return ''; }
  }

  function storeSessionToken(token) {
    try {
      if (token) localStorage.setItem(SESSION_TOKEN_KEY, token);
      else localStorage.removeItem(SESSION_TOKEN_KEY);
    } catch (_) { /* storage unavailable */ }
  }

  function authFetch(url, opts = {}) {
    const headers = Object.assign({}, opts.headers || {});
    const token = storedSessionToken();
    if (token && !headers.Authorization && !headers.authorization) headers.Authorization = `Bearer ${token}`;
    const init = Object.assign({ credentials: 'same-origin' }, opts);
    init.headers = headers;
    return fetch(url, init);
  }

  // Render 무료 인스턴스는 15분 유휴 후 잠들고 깨는 동안(콜드 스타트)
  // /api/auth/me 가 502/503/504 또는 네트워크 오류로 실패할 수 있다. 이때
  // 바로 게스트로 포기하지 않고 짧게 재시도해 로그인 상태를 복원한다.
  const ME_RETRY_DELAYS_MS = [1000, 1500, 2500, 3500, 5000, 6000, 8000, 10000, 10000, 10000];
  let meLoadPromise = null;
  let meRetrying = false;

  function sleepMs(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function isTransientMeResponse(res) {
    if (!res) return true;
    return res.status === 408 || res.status === 425 || res.status === 429 || res.status >= 500;
  }

  // 쿠키 유실 후 Bearer 토큰으로 계정이 복원되면 서버가 Set-Cookie도 다시
  // 내려준다. 게스트로 열려 있던 소켓(방·구름 공간·목록 알림)도 계정 상태로
  // 다시 연결해 WebSocket 인증까지 이어지게 한다.
  function refreshSocketsForRestoredAccount() {
    if (state.session && (state.ws || state.joined || state.joining)) {
      const roomKey = state.room ? roomKeyOf(state.room) : state.session.roomKey;
      connect({
        roomKey,
        nickname: nicknameForJoin() || state.session.nickname,
        avatar: state.avatar || state.session.avatar || null
      }, { source: roomKey === 'free' ? 'free' : 'team' });
      return;
    }
    if (state.cloud && state.cloud.open && (state.cloud.ws || state.cloud.joining)) {
      connectCloud();
    }
    if (!state.ws && !state.joined) {
      closeNotifySocket();
      ensureNotifySocket();
    }
  }

  async function loadMe() {
    if (meLoadPromise) return meLoadPromise;
    meLoadPromise = (async () => {
      const token = storedSessionToken();
      for (let attempt = 0; attempt <= ME_RETRY_DELAYS_MS.length; attempt += 1) {
        let res = null;
        let data = null;
        let transient = false;
        try {
          res = await authFetch('/api/auth/me');
          if (isTransientMeResponse(res)) {
            transient = true;
          } else {
            try { data = await res.json(); } catch (_) { data = null; }
            if (!data || data.ok !== true) transient = !res.ok;
          }
        } catch (_) {
          transient = true;
        }
        if (!transient) {
          if (data && data.ok && data.account) {
            applyAccount(data.account);
            if (data.sessionSource === 'header' && token) refreshSocketsForRestoredAccount();
            return data.account;
          }
          if (token) storeSessionToken(''); // 만료·로그아웃된 저장 토큰 정리
          return null;
        }
        if (!meRetrying) {
          meRetrying = true;
          if (token) showToast('서버를 깨우는 중이에요. 잠시만 기다려 주세요…');
        }
        if (attempt >= ME_RETRY_DELAYS_MS.length) {
          if (token) showToast('서버 연결이 늦어지고 있어요. 연결되면 로그인이 자동으로 이어져요.');
          return null;
        }
        await sleepMs(ME_RETRY_DELAYS_MS[attempt]);
      }
      return null;
    })().finally(() => {
      meRetrying = false;
      meLoadPromise = null;
    });
    return meLoadPromise;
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
    const remember = els.authRemember ? Boolean(els.authRemember.checked) : true;
    payload.remember = remember;

    setAuthBusy(true);
    try {
      const res = await authFetch(register ? '/api/auth/register' : '/api/auth/login', {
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
      // “로그인 상태 유지” ON일 때만 세션 토큰을 localStorage에 보관한다.
      // OFF로 로그인하면 브라우저 세션 쿠키만 쓰고 저장 토큰은 지운다.
      storeSessionToken(remember && data.token ? data.token : '');
      applyAccount(data.account);
      // 로그인/회원가입 버튼 클릭(사용자 제스처) 직후 바로 알림 권한 요청을 이어간다.
      autoEnablePushForLogin().catch(() => {});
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
    // v3.8.1: 로그아웃하면 이 브라우저의 푸시 구독을 서버에서 해제해 알림이 오지 않게 한다.
    let endpoint = '';
    try { endpoint = await currentPushEndpoint(); } catch (_) { endpoint = ''; }
    try {
      await authFetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(endpoint ? { endpoint } : {})
      });
    } catch (_) {
      if (endpoint) {
        try {
          await authFetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ endpoint })
          });
        } catch (_) { /* offline */ }
      }
    }
    // 명시적 로그아웃: localStorage에 보관한 세션 토큰도 즉시 삭제한다.
    storeSessionToken('');
    pushRuntime.lastSyncKey = '';
    pushRuntime.autoAttemptedAccount = '';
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
    const res = await authFetch(`/api/admin${path}`, {
      method: opts.method || 'GET',
      headers: opts.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      credentials: 'same-origin'
    });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (res.status === 401) {
      storeSessionToken('');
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
      const res = await authFetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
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
    if (state.cloud && (state.cloud.open || state.cloud.ws) && state.navTab !== 'cloud') closeCloudSpace();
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
        avatar: session.avatar || null,
        guestId: ensureGuestId()
      }));
      sendWsPresence(currentPageActive());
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
            const hadAccount = Boolean(state.account);
            state.account = msg.you.account;
            applyAccountHeader();
            updatePushUi();
            if (!hadAccount) window.setTimeout(() => { autoEnablePushForLogin().catch(() => {}); }, 0);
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
        case 'cloud-invite': {
          handleCloudInviteReceived(msg);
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
        authFetch(`/api/account/rooms/${encodeURIComponent(room.code)}/leave`, { method: 'POST', credentials: 'same-origin' }).catch(() => {});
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
      const res = await authFetch('/api/attachments', {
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
      if (state.cloud && state.cloud.open) cloudLayout();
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

  // =========================================================================
  // v3.5 · 구름 공간 (Cloud Space)
  //   - 1600×1000 월드 좌표계, 랜덤 스폰, float 부유 애니메이션, 패럴랙스 구름
  //   - 클릭/터치 이동 · WASD/방향키 이동 · 드래그 패닝 · 부드러운 카메라 추종
  //   - 입체 아바타 빌더(그라데이션·하이라이트·구름 받침대·2.5D 틸트)
  //   - 혼잣말(생각 풍선) / 거리 기반 입체 말풍선(크기·투명도·블러·응성거림)
  //   - 아바타 클릭 → 프로필 팝오버 → 친구 추가 · 채팅방 생성/실시간 초대
  // =========================================================================
  // ---- v3.8: Three.js 구름 마을 3D 어댑터 (public/cloud-3d.js ES 모듈) ----
  // v4.0.1: 모듈 로딩 타임아웃을 넉넉히(15초) 두고, script 오류 이벤트가 났을 때만 즉시 실패합니다.
  const CLOUD3D_LOAD_TIMEOUT_MS = 15000;
  let cloud3dScriptFailed = false;
  window.addEventListener('error', (event) => {
    const t = event && event.target;
    if (t && t.tagName === 'SCRIPT' && /\/cloud-3d\.js(\?|$)/.test(t.src || '')) {
      cloud3dScriptFailed = true;
      try { t.dataset.sudabangFailed = '1'; } catch (_) {}
    }
  }, true);

  function cloudGet3DModule() {
    const c = state.cloud;
    if (window.SUDACloud3D) return Promise.resolve(window.SUDACloud3D);
    if (c.modLoading) return c.modLoading;
    if (cloud3dScriptFailed) return Promise.resolve(null);
    c.modLoading = new Promise((resolve) => {
      let done = false;
      const finish = (mod) => {
        if (done) return;
        done = true;
        window.removeEventListener('sudabang:cloud3d-ready', onReady);
        window.removeEventListener('error', onResourceError, true);
        window.clearTimeout(timer);
        c.modLoading = null;
        resolve(mod || window.SUDACloud3D || null);
      };
      const onReady = (event) => finish((event && event.detail) || window.SUDACloud3D || null);
      const onResourceError = (event) => {
        const t = event && event.target;
        if (t && t.tagName === 'SCRIPT' && /\/cloud-3d\.js(\?|$)/.test(t.src || '')) finish(null);
      };
      window.addEventListener('sudabang:cloud3d-ready', onReady);
      window.addEventListener('error', onResourceError, true);
      // 모바일 실제 네트워크에서 5개 모듈(three 680KB + kit/avatar/city/3d) 다운로드·파싱이
      // 2.2초를 넘기면 2D로 영구 폴백되던 문제(v4.0.0) → 15초까지 기다립니다.
      const timer = window.setTimeout(() => finish(window.SUDACloud3D || null), CLOUD3D_LOAD_TIMEOUT_MS);
    });
    return c.modLoading;
  }

  function cloudRetryLoad3DModule() {
    if (window.SUDACloud3D) return;
    if (state.cloud.modLoading) return; // 이미 로딩 중
    cloud3dScriptFailed = false;
    try {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = `/cloud-3d.js?retry=${Date.now()}`;
      s.dataset.retry = '1';
      s.addEventListener('error', () => { cloud3dScriptFailed = true; });
      document.body.appendChild(s);
    } catch (_) {}
  }

  async function ensureCloud3D() {
    const c = state.cloud;
    if (c.three) return c.three;
    const mod = await cloudGet3DModule();
    if (!mod) return null;
    if (!mod.available && typeof mod.refreshAvailability === 'function') {
      try { mod.refreshAvailability(); } catch (_) {}
    }
    if (!mod.available || typeof mod.createWorld !== 'function') return null;
    try {
      const world = mod.createWorld(els.cloudViewport);
      if (!world) return null;
      mod.world = world;
      c.three = world;
      return world;
    } catch (err) {
      console.warn('[cloud3d] world init failed:', err && err.message);
      return null;
    }
  }

  // v4.0.1: 2D 폴백 상태에서도 상단에 3D 전환 재시도 버튼을 보여 줍니다.
  function showCloud3DRetry() {
    if (!state.cloud.open) return;
    if (els.cloud3dRetry) {
      els.cloud3dRetry.hidden = false;
      els.cloud3dRetry.disabled = false;
      if (els.cloud3dRetryLabel) els.cloud3dRetryLabel.textContent = '3D로 다시 시도';
    }
    if (els.cloudViewport) els.cloudViewport.classList.add('cloud-2d-fallback');
  }

  function hideCloud3DRetry() {
    if (els.cloud3dRetry) els.cloud3dRetry.hidden = true;
    if (els.cloudViewport) els.cloudViewport.classList.remove('cloud-2d-fallback');
  }

  // 2D 상태(!c.mode3d)에서 3D 월드가 준비되면(늦게 로드된 모듈·재시도 포함) 즉시 3D로 승격합니다.
  function cloudPromoteTo3D(world) {
    const c = state.cloud;
    if (!world || c.mode3d) return false;
    c.three = world;
    c.mode3d = true;
    c.rebuildCount = 0;
    c.lostSince = 0;
    if (window.SUDACloud3D) window.SUDACloud3D.world = world;
    if (els.cloudViewport) els.cloudViewport.classList.add('cloud-3d');
    hideCloud3DRetry();
    const placesEl = document.getElementById('cloud-places');
    if (placesEl) placesEl.hidden = true;
    try {
      const { vw, vh } = cloudViewportSize();
      world.resize(vw, vh);
      try { world.setFloor(c.floor || 1); } catch (_) {}
      world.syncParticipants(cloudSnapshotParticipants());
      if (c.you) world.setFocus(c.myPos.x, c.myPos.y);
    } catch (err) {
      console.warn('[cloud3d] promote init failed:', err && err.message);
    }
    for (const p of c.participants.values()) renderCloudParticipantArt(p);
    for (const p of c.participants.values()) updateCloudParticipantDom(p);
    cloudLayout();
    return true;
  }

  async function retryCloud3D() {
    const c = state.cloud;
    if (!c.open) return;
    if (c.mode3d && c.three) { hideCloud3DRetry(); return; }
    if (els.cloud3dRetry) els.cloud3dRetry.disabled = true;
    if (els.cloud3dRetryLabel) els.cloud3dRetryLabel.textContent = '3D 불러오는 중…';
    try {
      if (!window.SUDACloud3D && !c.modLoading) cloudRetryLoad3DModule();
      const mod = window.SUDACloud3D || await cloudGet3DModule();
      let world = null;
      if (mod) {
        if (!mod.available && typeof mod.refreshAvailability === 'function') {
          try { mod.refreshAvailability(); } catch (_) {}
        }
        world = await ensureCloud3D();
      }
      if (world && c.open && !c.mode3d) {
        cloudPromoteTo3D(world);
        for (const p of c.participants.values()) updateCloudParticipantDom(p);
        showToast('3D 구름 도시로 전환했어요.');
        return;
      }
      if (c.open && !c.mode3d) {
        showCloud3DRetry();
        showToast('아직 3D 화면을 열 수 없어요. 2D로 계속 보여 드려요.');
      }
    } catch (_) {
      if (c.open && !c.mode3d) showCloud3DRetry();
    } finally {
      if (els.cloud3dRetry) els.cloud3dRetry.disabled = false;
      if (els.cloud3dRetryLabel) els.cloud3dRetryLabel.textContent = '3D로 다시 시도';
    }
  }

  // 타임아웃 뒤 모듈이 늦게 도착해도, 구름 공간이 열려 있고 2D 상태라면 즉시 3D로 자동 승격합니다.
  window.addEventListener('sudabang:cloud3d-ready', () => {
    const c = state.cloud;
    if (!c.open || c.mode3d) return;
    ensureCloud3D().then((world) => {
      if (!c.open || c.mode3d) return;
      if (world) {
        cloudPromoteTo3D(world);
        for (const p of c.participants.values()) updateCloudParticipantDom(p);
      } else {
        showCloud3DRetry();
      }
    }).catch(() => { if (c.open && !c.mode3d) showCloud3DRetry(); });
  });

  // WebGL 컨텍스트를 더 이상 만들 수 없으면 기존 2D DOM 월드로 안전하게 폴백합니다.
  function cloudFallbackTo2D() {
    const c = state.cloud;
    // v3.9: 손실된 3D 캔버스를 반드시 정리해야 2D 월드가 그 위에 가려지지 않습니다.
    if (c.three && typeof c.three.dispose === 'function') { try { c.three.dispose(); } catch (_) {} }
    c.mode3d = false;
    c.three = null;
    c.lostSince = 0;
    if (window.SUDACloud3D) window.SUDACloud3D.world = null;
    if (els.cloudViewport) els.cloudViewport.classList.remove('cloud-3d');
    for (const p of c.participants.values()) {
      if (p.artEl) {
        p.artEl.className = 'cloud-avatar-art';
        p.artEl.innerHTML = cloudAvatarMarkup(p.cloudAvatar || null, 120);
      }
    }
    // v4.0.1: 2D 폴백에서도 장소들이 좌표에 맞게 보이도록 지도를 다시 그립니다.
    buildCloudPlaces();
    renderCloudPlacesForFloor(c.floor || 1);
    showCloud3DRetry();
    cloudLayout();
    for (const p of c.participants.values()) updateCloudParticipantDom(p);
  }

  // WebGL 컨텍스트가 복구되지 않을 때(모바일 배경 전환 등) 3D 월드를 다시 만듭니다.
  // v3.9: 새 월드를 먼저 만든 뒤 성공했을 때만 기존 월드를 정리합니다. 자동 복구
  // (webglcontextrestored)를 기다리고, 실패하면 다음 프레임에 재시도할 수 있게 둡니다.
  function rebuildCloud3D() {
    const c = state.cloud;
    const mod = window.SUDACloud3D;
    if (!c.rebuildLog) c.rebuildLog = [];
    if (!mod || typeof mod.createWorld !== 'function') { c.rebuildLog.push({ t: Date.now(), ok: false, why: 'no-module' }); cloudFallbackTo2D(); return false; }
    if (!mod.available && typeof mod.refreshAvailability === 'function') { try { mod.refreshAvailability(); } catch (_) {} }
    if (!mod.available) { c.rebuildLog.push({ t: Date.now(), ok: false, why: 'webgl-unavailable' }); cloudFallbackTo2D(); return false; }
    let world = null;
    try { world = mod.createWorld(els.cloudViewport); } catch (err) { console.warn('[cloud3d] rebuild failed:', err && err.message); world = null; }
    if (!world) {
      c.rebuildLog.push({ t: Date.now(), ok: false, why: 'createWorld-null', attempt: c.rebuildCount });
      if ((c.rebuildCount || 0) >= 5) cloudFallbackTo2D(); // 여러 번 실패하면 2D 폴백 (약 15초 유예)
      return false;
    }
    try { if (c.three) c.three.dispose(); } catch (_) {}
    c.three = null;
    try {
      mod.world = world;
      c.three = world;
      c.mode3d = true;
      c.lostSince = 0;
      const { vw, vh } = cloudViewportSize();
      world.resize(vw, vh);
      try { world.setFloor(c.floor || 1); } catch (_) {}
      world.syncParticipants(cloudSnapshotParticipants());
      if (c.you) world.setFocus(c.myPos.x, c.myPos.y);
      if (els.cloudViewport) els.cloudViewport.classList.add('cloud-3d');
      hideCloud3DRetry();
      c.rebuildLog.push({ t: Date.now(), ok: true, attempt: c.rebuildCount });
      return true;
    } catch (err) {
      console.warn('[cloud3d] rebuild failed:', err && err.message);
      c.rebuildLog.push({ t: Date.now(), ok: false, why: 'post-init:' + (err && err.message) });
      cloudFallbackTo2D();
      return false;
    }
  }

  function cloudNormalizeAvatar(cfg) {
    if (window.SUDA && typeof window.SUDA.normalizeCloudAvatar === 'function') return window.SUDA.normalizeCloudAvatar(cfg);
    return { ...CLOUD_DEFAULT_AVATAR };
  }

  function cloudAvatarMarkup(cfg, size) {
    if (window.SUDA && typeof window.SUDA.cloudAvatarSvg === 'function') return window.SUDA.cloudAvatarSvg(cloudNormalizeAvatar(cfg), size);
    return '';
  }

  function cloudGuestAvatar() {
    try {
      const raw = localStorage.getItem(CLOUD_AVATAR_KEY);
      if (!raw) return null;
      return cloudNormalizeAvatar(JSON.parse(raw));
    } catch (_) {
      return null;
    }
  }

  function saveCloudGuestAvatar(cfg) {
    try { localStorage.setItem(CLOUD_AVATAR_KEY, JSON.stringify(cfg)); } catch (_) { /* storage unavailable */ }
  }

  function isCloudAccountId(id) {
    return typeof id === 'string' && id.startsWith('acct:');
  }

  async function ensureCloudAvatarLoaded(force) {
    const c = state.cloud;
    if (c.avatarLoaded && !force) return;
    c.avatarLoaded = true;
    if (state.account) {
      try {
        const res = await authFetch('/api/cloud/avatar', { credentials: 'same-origin' });
        const data = await res.json();
        if (data && data.ok) c.avatar = data.cloudAvatar ? cloudNormalizeAvatar(data.cloudAvatar) : null;
      } catch (_) { /* keep current */ }
    } else {
      c.avatar = cloudGuestAvatar();
    }
  }

  // ---- 친구 저장소 (계정: Neon friends 테이블 / 게스트: localStorage) ----
  function loadGuestFriends() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLOUD_FRIENDS_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter((f) => f && f.friendId).map((f) => ({
        friendId: String(f.friendId).slice(0, 80),
        nickname: String(f.nickname || '친구').slice(0, 20),
        cloudAvatar: f.cloudAvatar ? cloudNormalizeAvatar(f.cloudAvatar) : null,
        createdAt: f.createdAt || new Date().toISOString(),
        online: false
      }));
    } catch (_) {
      return [];
    }
  }

  function saveGuestFriends(list) {
    try { localStorage.setItem(CLOUD_FRIENDS_KEY, JSON.stringify((list || []).slice(0, 200))); } catch (_) { /* storage unavailable */ }
  }

  async function loadFriends() {
    const c = state.cloud;
    if (state.account) {
      try {
        const res = await authFetch('/api/friends', { credentials: 'same-origin' });
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.friends)) {
          c.friends = data.friends.map((f) => ({ ...f, cloudAvatar: f.cloudAvatar ? cloudNormalizeAvatar(f.cloudAvatar) : null }));
        }
      } catch (_) { /* keep list */ }
    } else {
      c.friends = loadGuestFriends();
    }
    c.friendsLoaded = true;
    if (state.navTab === 'friends') renderFriends();
  }

  function isFriendId(friendId) {
    return state.cloud.friends.some((f) => f.friendId === friendId);
  }

  function cloudDirectRoomMap() {
    try {
      const m = JSON.parse(localStorage.getItem(CLOUD_DIRECT_ROOMS_KEY) || '{}');
      return m && typeof m === 'object' ? m : {};
    } catch (_) {
      return {};
    }
  }

  function rememberCloudDirectRoom(friendId, code) {
    try {
      const m = cloudDirectRoomMap();
      m[friendId] = code;
      localStorage.setItem(CLOUD_DIRECT_ROOMS_KEY, JSON.stringify(m));
    } catch (_) { /* storage unavailable */ }
  }

  async function addCloudFriend(p) {
    const c = state.cloud;
    if (!p || !p.id || isFriendId(p.id)) return;
    const record = {
      friendId: String(p.id).slice(0, 80),
      nickname: String(p.nickname || '친구').slice(0, 20),
      cloudAvatar: p.cloudAvatar ? cloudNormalizeAvatar(p.cloudAvatar) : null,
      createdAt: new Date().toISOString(),
      online: Boolean(c.participants && c.participants.has(p.id))
    };
    if (state.account) {
      try {
        const res = await authFetch('/api/friends', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ friendId: record.friendId, nickname: record.nickname, cloudAvatar: record.cloudAvatar })
        });
        const data = await res.json();
        if (!res.ok || !data || !data.ok || !data.friend) {
          showToast((data && data.error) || '친구를 추가하지 못했어요.');
          return;
        }
        record.createdAt = data.friend.createdAt || record.createdAt;
        record.online = Boolean(data.friend.online);
      } catch (_) {
        showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
        return;
      }
      c.friends = [record, ...c.friends.filter((f) => f.friendId !== record.friendId)];
    } else {
      const list = loadGuestFriends().filter((f) => f.friendId !== record.friendId);
      list.unshift(record);
      saveGuestFriends(list);
      c.friends = list;
    }
    c.friendsLoaded = true;
    if (c.popoverId) renderCloudPopoverContent();
    if (state.navTab === 'friends') renderFriends();
    showToast(`${record.nickname}님을 친구로 추가했어요. 친구 탭에서 볼 수 있어요.`);
  }

  async function removeCloudFriend(friendId) {
    const c = state.cloud;
    if (state.account) {
      try {
        const res = await authFetch(`/api/friends/${encodeURIComponent(friendId)}`, { method: 'DELETE', credentials: 'same-origin' });
        if (!res.ok) { showToast('친구를 삭제하지 못했어요.'); return; }
      } catch (_) {
        showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
        return;
      }
      c.friends = c.friends.filter((f) => f.friendId !== friendId);
    } else {
      const list = loadGuestFriends().filter((f) => f.friendId !== friendId);
      saveGuestFriends(list);
      c.friends = list;
    }
    if (c.popoverId) renderCloudPopoverContent();
    if (state.navTab === 'friends') renderFriends();
    showToast('친구를 삭제했어요.');
  }

  // ---- 1:1 팀 채팅방 생성 · 실시간 초대 ----
  async function createDirectRoomWith(target) {
    const myNick = nicknameForJoin() || '손님';
    const name = `${myNick} · ${(target && target.nickname) || '친구'}`.slice(0, 40);
    try {
      const res = await authFetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name,
          description: `${myNick}님이 함께 채팅하자고 만든 1:1 팀 채팅방이에요.`,
          wallpaper: { kind: 'preset', value: 'sky' },
          tag: '친구·모임',
          showJoinLeave: true
        })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.ok || !data.room) {
        showToast((data && data.error) || '채팅방을 만들지 못했어요. 잠시 후 다시 시도해 주세요.');
        return null;
      }
      return data.room;
    } catch (_) {
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
      return null;
    }
  }

  function sendCloudInviteFor(roomCode, targetId) {
    return new Promise((resolve) => {
      const c = state.cloud;
      const pick = [c.ws, state.ws, state.notifyWs].find((s) => s && s.readyState === WebSocket.OPEN);
      if (!pick || !targetId || !roomCode) return resolve(false);
      let done = false;
      const onMsg = (event) => {
        try {
          const m = JSON.parse(event.data);
          if (m && m.type === 'cloud-invite-sent' && m.roomCode === roomCode) finish(Boolean(m.delivered));
        } catch (_) { /* ignore */ }
      };
      const finish = (val) => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        pick.removeEventListener('message', onMsg);
        resolve(val);
      };
      const timer = window.setTimeout(() => finish(false), 1200);
      pick.addEventListener('message', onMsg);
      try {
        pick.send(JSON.stringify({ type: 'cloud-invite', targetId, roomCode }));
      } catch (_) {
        finish(false);
      }
    });
  }

  function joinTeamRoomFromCloud(code) {
    if (!code || !/^[A-Z0-9]{6}$/.test(code)) return;
    if (state.joining) return;
    switchNavTab('chat');
    connect({ roomKey: code, nickname: nicknameForJoin(), avatar: state.avatar }, { source: 'team' });
  }

  async function createChatWith(p, btn) {
    const c = state.cloud;
    if (!p) return;
    if (btn) btn.disabled = true;
    const room = await createDirectRoomWith(p);
    if (btn) btn.disabled = false;
    if (!room) return;
    rememberCloudDirectRoom(p.id, room.code);
    await sendCloudInviteFor(room.code, p.id);
    closeCloudPopover();
    joinTeamRoomFromCloud(room.code);
  }

  async function startFriendChat(f) {
    if (!f || state.joining) return;
    let code = cloudDirectRoomMap()[f.friendId] || null;
    if (code && !/^[A-Z0-9]{6}$/.test(code)) code = null;
    if (code) {
      try {
        const res = await authFetch(`/api/rooms/${code}`);
        if (!res.ok) code = null;
      } catch (_) { /* try creating a fresh one */ }
    }
    if (!code) {
      const room = await createDirectRoomWith(f);
      if (!room) return;
      code = room.code;
      rememberCloudDirectRoom(f.friendId, code);
      await sendCloudInviteFor(code, f.friendId);
    }
    state.unreadCounts.delete(code);
    joinTeamRoomFromCloud(code);
  }

  function handleCloudInviteReceived(msg) {
    if (!msg || !msg.roomCode) return;
    const code = String(msg.roomCode).toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) return;
    const fromName = (msg.from && msg.from.nickname) || '친구';
    const roomName = msg.roomName || '팀 채팅방';
    state.cloud.invite = { roomCode: code, roomName, fromName };
    els.cloudInviteTitle.textContent = `${fromName}님의 채팅방 초대`;
    els.cloudInviteBody.textContent = `[${roomName}] 함께 채팅하자고 초대했어요 · 코드 ${code}`;
    els.cloudInviteBanner.hidden = false;
    els.cloudInviteBanner.style.animation = 'none';
    void els.cloudInviteBanner.offsetWidth;
    els.cloudInviteBanner.style.animation = '';
    window.clearTimeout(state.cloud.inviteTimer);
    state.cloud.inviteTimer = window.setTimeout(() => hideCloudInvite(), 15000);
    if (state.notifySound) {
      cloudPlayVoiceSound(0, 0.7, 'invite');
      try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([50, 40, 50]); } catch (_) {}
    }
  }

  function hideCloudInvite() {
    window.clearTimeout(state.cloud.inviteTimer);
    state.cloud.inviteTimer = null;
    if (els.cloudInviteBanner) els.cloudInviteBanner.hidden = true;
  }

  function joinCloudInvite() {
    const inv = state.cloud.invite;
    hideCloudInvite();
    if (!inv) return;
    state.unreadCounts.delete(inv.roomCode);
    joinTeamRoomFromCloud(inv.roomCode);
  }

  // ---- 상태 표시 ----
  function showCloudStatus(text, withReconnect) {
    if (!els.cloudStatus) return;
    els.cloudStatus.textContent = '';
    const span = document.createElement('span');
    span.textContent = text;
    els.cloudStatus.appendChild(span);
    if (withReconnect) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary small';
      btn.id = 'cloud-reconnect-btn';
      btn.textContent = '다시 연결';
      els.cloudStatus.appendChild(btn);
    }
    els.cloudStatus.hidden = false;
  }

  function hideCloudStatus() {
    if (els.cloudStatus) els.cloudStatus.hidden = true;
  }

  // ---- 소리: 좌우 거리감이 있는 미세 팝 (StereoPannerNode, 알림음 설정 존중) ----
  function cloudPlayVoiceSound(pan, amp, kind) {
    if (!state.notifySound) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioCtor !== 'function') return;
    try {
      if (!state.audioCtx) state.audioCtx = new AudioCtor();
      const ctx = state.audioCtx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') { try { ctx.resume(); } catch (_) {} }
      const isThink = kind === 'think';
      const isInvite = kind === 'invite';
      const t0 = ctx.currentTime + 0.01;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isThink ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isInvite ? 740 : isThink ? 300 : 520, t0);
      if (typeof osc.frequency.exponentialRampToValueAtTime === 'function') {
        osc.frequency.exponentialRampToValueAtTime(isInvite ? 990 : isThink ? 260 : 670, t0 + 0.06);
      }
      const level = Math.max(0.02, Math.min(0.14, 0.11 * amp));
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(level, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (isThink ? 0.22 : 0.14));
      osc.connect(gain);
      let out = gain;
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        if (panner.pan && typeof panner.pan.setValueAtTime === 'function') panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
        gain.connect(panner);
        out = panner;
      }
      out.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    } catch (_) { /* audio unavailable: silent */ }
  }

  // ---- 구름 배경 (다층 패럴랙스) ----
  function cloudPuffSvg(fill, shade) {
    return `<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
      `<g fill="${fill}"><ellipse cx="60" cy="66" rx="48" ry="24"/><ellipse cx="104" cy="52" rx="44" ry="30"/><ellipse cx="146" cy="66" rx="40" ry="22"/><ellipse cx="100" cy="74" rx="78" ry="18"/></g>` +
      `<g fill="${shade}" opacity="0.5"><ellipse cx="100" cy="86" rx="70" ry="8"/></g></svg>`;
  }

  // ---- v4.0.1: 2D 폴백 구름 도시 지도 (장소가 사라지지 않게 3D와 같은 좌표·이름으로) ----
  function buildCloudPlaces() {
    const c = state.cloud;
    if (!els.cloudWorld) return;
    let layer = document.getElementById('cloud-places');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'cloud-places';
      layer.className = 'cloud-places';
      layer.setAttribute('aria-hidden', 'true');
      els.cloudWorld.insertBefore(layer, els.cloudWorld.firstChild);
    }
    renderCloudPlacesForFloor(c.floor || 1);
  }

  function renderCloudPlacesForFloor(floor) {
    const c = state.cloud;
    const layer = document.getElementById('cloud-places');
    if (!layer) return;
    if (c.mode3d) { layer.hidden = true; return; }
    layer.hidden = false;
    const f = Math.max(1, Math.min(6, Number(floor) || 1));
    const theme = CLOUD_FLOOR_THEMES[f] || CLOUD_FLOOR_THEMES[1];
    const blocks = cloudBlocksForFloor(f);
    layer.textContent = '';
    layer.dataset.floor = String(f);
    layer.dataset.theme = theme.id;
    layer.dataset.themeName = theme.name;
    layer.dataset.places = String(blocks.length + 2);
    layer.style.setProperty('--cp-ground', theme.ground);
    layer.style.setProperty('--cp-block', theme.block);
    layer.style.setProperty('--cp-lawn', theme.lawn);
    layer.style.setProperty('--cp-road', theme.road);
    layer.style.setProperty('--cp-lane', theme.lane);
    layer.style.setProperty('--cp-accent', theme.accent);
    layer.style.setProperty('--cp-ink', theme.ink);
    layer.style.setProperty('--cp-label-bg', theme.labelBg);
    layer.style.setProperty('--cp-tower', theme.tower);

    const mk = (tag, cls, styles) => {
      const el = document.createElement(tag);
      el.className = cls;
      if (styles) for (const k of Object.keys(styles)) el.style[k] = styles[k];
      return el;
    };
    const label = (text) => {
      const s = document.createElement('span');
      s.className = 'cloud-place-label';
      s.textContent = text;
      return s;
    };

    layer.appendChild(mk('div', 'cloud-place-ground'));
    // 대로 3 horizontal + 3 vertical · 중앙 차선
    for (const r of CLOUD_CITY_ROADS.horizontal) {
      layer.appendChild(mk('div', 'cloud-place-road h', { left: '0px', top: `${r.y - r.w / 2}px`, width: `${CLOUD_WORLD.width}px`, height: `${r.w}px` }));
      layer.appendChild(mk('div', 'cloud-place-lane h', { left: '0px', top: `${r.y - 4}px`, width: `${CLOUD_WORLD.width}px`, height: '8px' }));
    }
    for (const r of CLOUD_CITY_ROADS.vertical) {
      layer.appendChild(mk('div', 'cloud-place-road v', { left: `${r.x - r.w / 2}px`, top: '0px', width: `${r.w}px`, height: `${CLOUD_WORLD.height}px` }));
      layer.appendChild(mk('div', 'cloud-place-lane v', { left: `${r.x - 4}px`, top: '0px', width: '8px', height: `${CLOUD_WORLD.height}px` }));
    }

    const jobs = CLOUD_FLOOR_JOBS[f] || CLOUD_FLOOR_JOBS[1];
    for (const b of blocks) {
      const name = b.kind === 'work' ? (jobs[b.jobSlot || 0] || b.name) : (b.kind === 'housing' ? '주거 단지 · 집 5채' : b.name);
      const el = mk('div', `cloud-place cloud-place-block kind-${b.kind}`, {
        left: `${b.wx - b.w / 2}px`, top: `${b.wy - b.d / 2}px`, width: `${b.w}px`, height: `${b.d}px`,
        '--cp-fill': CLOUD_PLACE_FILL[b.kind] || theme.block
      });
      el.dataset.place = b.id;
      el.dataset.kind = b.kind;
      el.dataset.name = name;
      el.appendChild(label(name));
      if (b.kind === 'housing') {
        const houses = mk('div', 'cloud-place-houses');
        for (let i = 0; i < 5; i += 1) houses.appendChild(mk('span', 'cloud-place-house'));
        el.appendChild(houses);
      }
      layer.appendChild(el);
    }

    // 중앙 광장 다이얼 + 엘리베이터 타워 (3D와 같은 중심 3000,1900)
    const plaza = mk('div', 'cloud-place cloud-place-plaza', { left: '2600px', top: '1500px', width: '800px', height: '800px' });
    plaza.dataset.place = 'plaza';
    plaza.dataset.kind = 'plaza';
    plaza.dataset.name = '중앙 광장';
    const tower = mk('div', 'cloud-place-elevator', { left: '300px', top: '300px', width: '200px', height: '200px' });
    tower.dataset.place = 'elevator';
    tower.dataset.kind = 'elevator';
    tower.dataset.name = '층 이동 엘리베이터';
    tower.textContent = '엘리베이터';
    plaza.appendChild(tower);
    plaza.appendChild(label('중앙 광장'));
    layer.appendChild(plaza);
  }

  // ---- v4.0.2: 실시간 미니맵 · 확장 도시 지도 · 현재 위치(가장 가까운 장소) ----
  const cloudMapPeerDots = { mini: new Map(), full: new Map() };

  function cloudFloorTheme(f) {
    const n = Math.max(1, Math.min(6, Number(f) || 1));
    return CLOUD_FLOOR_THEMES[n] || CLOUD_FLOOR_THEMES[1];
  }

  function cloudPlaceName(b, floor) {
    if (!b) return '';
    const f = Math.max(1, Math.min(6, Number(floor) || state.cloud.floor || 1));
    if (b.kind === 'work') {
      const jobs = CLOUD_FLOOR_JOBS[f] || CLOUD_FLOOR_JOBS[1];
      return jobs[b.jobSlot || 0] || b.name;
    }
    if (b.kind === 'housing') return '주거 단지';
    return b.name;
  }

  function cloudPlaceShort(b, floor) {
    if (!b) return '';
    const f = Math.max(1, Math.min(6, Number(floor) || state.cloud.floor || 1));
    if (b.kind === 'work') {
      const jobs = CLOUD_MINIMAP_JOBS[f] || CLOUD_MINIMAP_JOBS[1];
      return jobs[b.jobSlot || 0] || b.name;
    }
    const meta = CLOUD_PLACE_META[b.id];
    return (meta && meta.short) || b.name;
  }

  function cloudPlaceNameForId(id, floor) {
    if (id === 'plaza') return '중앙 광장';
    if (id === 'elevator') return '엘리베이터';
    return cloudPlaceName(cloudBlocksForFloor(floor).find((b) => b.id === id), floor);
  }

  function cloudZoneAt(x, y) {
    const c = state.cloud;
    const dPlaza = Math.hypot(x - 3000, y - 1900);
    if (dPlaza <= 430) return { id: 'plaza', name: '중앙 광장' };
    let best = null;
    let bestD = Infinity;
    for (const b of cloudBlocksForFloor(c.floor)) {
      const dx = Math.max(Math.abs(x - b.wx) - b.w / 2, 0);
      const dy = Math.max(Math.abs(y - b.wy) - b.d / 2, 0);
      const d = Math.hypot(dx, dy);
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best && bestD <= 260) return { id: best.id, name: cloudPlaceName(best, c.floor) };
    if (dPlaza <= 900) return { id: 'plaza', name: '중앙 광장' };
    if (best && bestD <= 900) return { id: best.id, name: cloudPlaceName(best, c.floor) };
    return { id: '', name: '구름 대로' };
  }

  function cloudMapPctX(v) { return `${Math.max(0, Math.min(100, (v / CLOUD_WORLD.width) * 100)).toFixed(3)}%`; }
  function cloudMapPctY(v) { return `${Math.max(0, Math.min(100, (v / CLOUD_WORLD.height) * 100)).toFixed(3)}%`; }

  function applyCloudMapTheme(host, theme) {
    host.style.setProperty('--cm-ground', theme.ground);
    host.style.setProperty('--cm-block', theme.block);
    host.style.setProperty('--cm-lawn', theme.lawn);
    host.style.setProperty('--cm-road', theme.road);
    host.style.setProperty('--cm-lane', theme.lane);
    host.style.setProperty('--cm-accent', theme.accent);
    host.style.setProperty('--cm-ink', theme.ink);
    host.style.setProperty('--cm-label-bg', theme.labelBg);
  }

  function buildCloudMinimap(floor) {
    const host = els.cloudMinimapMap;
    if (!host) return;
    const f = Math.max(1, Math.min(6, Number(floor) || 1));
    const theme = cloudFloorTheme(f);
    const blocks = cloudBlocksForFloor(f);
    cloudMapPeerDots.mini.clear();
    host.textContent = '';
    host.dataset.floor = String(f);
    host.dataset.theme = theme.id;
    applyCloudMapTheme(host, theme);
    const span = (cls, styles) => {
      const el = document.createElement('span');
      el.className = cls;
      if (styles) for (const k of Object.keys(styles)) el.style[k] = styles[k];
      return el;
    };
    for (const r of CLOUD_CITY_ROADS.horizontal) {
      host.appendChild(span('cloud-minimap-road h', { left: cloudMapPctX(0), top: cloudMapPctY(r.y - r.w / 2), width: cloudMapPctX(CLOUD_WORLD.width), height: cloudMapPctY(r.w) }));
    }
    for (const r of CLOUD_CITY_ROADS.vertical) {
      host.appendChild(span('cloud-minimap-road v', { left: cloudMapPctX(r.x - r.w / 2), top: cloudMapPctY(0), width: cloudMapPctX(r.w), height: cloudMapPctY(CLOUD_WORLD.height) }));
    }
    for (const b of blocks) {
      const el = span(`cloud-minimap-block kind-${b.kind}`, {
        left: cloudMapPctX(b.wx - b.w / 2), top: cloudMapPctY(b.wy - b.d / 2),
        width: cloudMapPctX(b.w), height: cloudMapPctY(b.d)
      });
      const name = cloudPlaceName(b, f);
      el.dataset.place = b.id;
      el.dataset.name = name;
      el.title = name;
      const lb = document.createElement('span');
      lb.className = 'cloud-minimap-label';
      lb.textContent = cloudPlaceShort(b, f);
      el.appendChild(lb);
      host.appendChild(el);
    }
    const plaza = span('cloud-minimap-plaza', { left: cloudMapPctX(2600), top: cloudMapPctY(1500), width: cloudMapPctX(800), height: cloudMapPctY(800) });
    plaza.dataset.place = 'plaza';
    plaza.title = '중앙 광장';
    const pl = document.createElement('span');
    pl.className = 'cloud-minimap-plaza-label';
    pl.textContent = '광장';
    plaza.appendChild(pl);
    host.appendChild(plaza);
    const elev = span('cloud-minimap-elevator', { left: cloudMapPctX(3000), top: cloudMapPctY(1900) });
    elev.dataset.place = 'elevator';
    elev.title = '층 이동 엘리베이터';
    host.appendChild(elev);
    const pins = span('cloud-minimap-pins');
    pins.appendChild(span('cloud-map-peers'));
    const tg = span('cloud-minimap-target cloud-map-target');
    tg.id = 'cloud-minimap-target';
    tg.hidden = true;
    pins.appendChild(tg);
    const me = span('cloud-minimap-me cloud-map-me');
    me.id = 'cloud-minimap-me';
    me.appendChild(span('cloud-map-me-ping'));
    me.appendChild(span('cloud-map-me-core'));
    pins.appendChild(me);
    host.appendChild(pins);
  }

  function buildCloudFullMap(floor) {
    const host = els.cloudFullmapMap;
    const list = els.cloudFullmapList;
    if (!host) return;
    const f = Math.max(1, Math.min(6, Number(floor) || 1));
    const theme = cloudFloorTheme(f);
    const blocks = cloudBlocksForFloor(f);
    cloudMapPeerDots.full.clear();
    host.textContent = '';
    host.dataset.floor = String(f);
    host.dataset.theme = theme.id;
    applyCloudMapTheme(host, theme);
    if (els.cloudFullmapSub) {
      els.cloudFullmapSub.textContent = `${theme.name} · 장소를 누르면 그곳까지 자동으로 걸어가요`;
    }
    const span = (cls, styles) => {
      const el = document.createElement('span');
      el.className = cls;
      if (styles) for (const k of Object.keys(styles)) el.style[k] = styles[k];
      return el;
    };
    for (const r of CLOUD_CITY_ROADS.horizontal) {
      host.appendChild(span('cloud-fm-road h', { left: cloudMapPctX(0), top: cloudMapPctY(r.y - r.w / 2), width: cloudMapPctX(CLOUD_WORLD.width), height: cloudMapPctY(r.w) }));
      host.appendChild(span('cloud-fm-lane h', { left: cloudMapPctX(0), top: cloudMapPctY(r.y - 4), width: cloudMapPctX(CLOUD_WORLD.width), height: cloudMapPctY(8) }));
    }
    for (const r of CLOUD_CITY_ROADS.vertical) {
      host.appendChild(span('cloud-fm-road v', { left: cloudMapPctX(r.x - r.w / 2), top: cloudMapPctY(0), width: cloudMapPctX(r.w), height: cloudMapPctY(CLOUD_WORLD.height) }));
      host.appendChild(span('cloud-fm-lane v', { left: cloudMapPctX(r.x - 4), top: cloudMapPctY(0), width: cloudMapPctX(8), height: cloudMapPctY(CLOUD_WORLD.height) }));
    }
    const mkPlaceBtn = (cls, id, name, tag, style) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cloud-fm-place ${cls}`;
      btn.dataset.place = id;
      btn.dataset.name = name;
      btn.title = `${name}까지 걸어가기`;
      btn.setAttribute('aria-label', `${name}까지 걸어가기`);
      for (const k of Object.keys(style)) btn.style[k] = style[k];
      const nm = document.createElement('span');
      nm.className = 'cloud-fm-name';
      nm.textContent = name;
      btn.appendChild(nm);
      if (tag) {
        const tg = document.createElement('span');
        tg.className = 'cloud-fm-tag';
        tg.textContent = tag;
        btn.appendChild(tg);
      }
      btn.addEventListener('click', (event) => { event.stopPropagation(); cloudGoToPlace(id); });
      host.appendChild(btn);
      return btn;
    };
    for (const b of blocks) {
      const meta = CLOUD_PLACE_META[b.id] || {};
      mkPlaceBtn(`kind-${b.kind}`, b.id, cloudPlaceName(b, f), meta.tag || '', {
        left: cloudMapPctX(b.wx - b.w / 2), top: cloudMapPctY(b.wy - b.d / 2),
        width: cloudMapPctX(b.w), height: cloudMapPctY(b.d)
      });
    }
    mkPlaceBtn('cloud-fm-plaza', 'plaza', '중앙 광장', '분수대', {
      left: cloudMapPctX(2600), top: cloudMapPctY(1500), width: cloudMapPctX(800), height: cloudMapPctY(800)
    });
    mkPlaceBtn('cloud-fm-elevator', 'elevator', '엘리베이터', '', { left: cloudMapPctX(3000), top: cloudMapPctY(1900) });
    const pins = span('cloud-fullmap-pins');
    pins.appendChild(span('cloud-map-peers'));
    const tg = span('cloud-fullmap-target cloud-map-target');
    tg.id = 'cloud-fullmap-target';
    tg.hidden = true;
    pins.appendChild(tg);
    const me = span('cloud-fullmap-me cloud-map-me');
    me.id = 'cloud-fullmap-me';
    me.appendChild(span('cloud-map-me-ping'));
    me.appendChild(span('cloud-map-me-core'));
    pins.appendChild(me);
    host.appendChild(pins);
    if (list) {
      list.textContent = '';
      const rows = [];
      for (const b of blocks) {
        const meta = CLOUD_PLACE_META[b.id] || {};
        rows.push({ id: b.id, name: cloudPlaceName(b, f), tag: meta.tag || '', desc: meta.desc || '' });
      }
      rows.push({ id: 'plaza', name: '중앙 광장', tag: '분수대', desc: (CLOUD_PLACE_META.plaza || {}).desc || '' });
      rows.push({ id: 'elevator', name: '엘리베이터', tag: '층 이동', desc: (CLOUD_PLACE_META.elevator || {}).desc || '' });
      for (const row of rows) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cloud-fm-row';
        btn.dataset.place = row.id;
        btn.dataset.name = row.name;
        btn.title = `${row.name}까지 걸어가기`;
        const pin = document.createElement('span');
        pin.className = 'cloud-fm-row-pin';
        if (window.SUDA && typeof window.SUDA.icon === 'function') pin.innerHTML = window.SUDA.icon('pin', 13);
        const main = document.createElement('span');
        main.className = 'cloud-fm-row-main';
        const nm = document.createElement('span');
        nm.className = 'cloud-fm-row-name';
        const nmText = document.createElement('span');
        nmText.textContent = row.name;
        const here = document.createElement('span');
        here.className = 'cloud-fm-here-badge';
        here.textContent = '지금 여기';
        nm.appendChild(nmText);
        nm.appendChild(here);
        const ds = document.createElement('span');
        ds.className = 'cloud-fm-row-desc';
        ds.textContent = row.desc;
        main.appendChild(nm);
        main.appendChild(ds);
        const tag = document.createElement('span');
        tag.className = 'cloud-fm-row-tag';
        tag.textContent = row.tag;
        btn.appendChild(pin);
        btn.appendChild(main);
        btn.appendChild(tag);
        btn.addEventListener('click', (event) => { event.stopPropagation(); cloudGoToPlace(row.id); });
        li.appendChild(btn);
        list.appendChild(li);
      }
    }
  }

  function openCloudFullMap() {
    const c = state.cloud;
    if (!c.open || !els.cloudFullmap) return;
    ensureCloudMapsForFloor();
    if (c.popoverId) closeCloudPopover();
    els.cloudFullmap.hidden = false;
    if (els.cloudMinimap) els.cloudMinimap.setAttribute('aria-expanded', 'true');
    updateCloudZone(true);
    updateCloudMapMarkers();
    syncCloudMapPeers('full');
  }

  function closeCloudFullMap() {
    if (!els.cloudFullmap || els.cloudFullmap.hidden) return;
    els.cloudFullmap.hidden = true;
    if (els.cloudMinimap) els.cloudMinimap.setAttribute('aria-expanded', 'false');
  }

  function toggleCloudFullMap() {
    if (els.cloudFullmap && !els.cloudFullmap.hidden) closeCloudFullMap();
    else openCloudFullMap();
  }

  function ensureCloudMapsForFloor() {
    const c = state.cloud;
    const f = Math.max(1, Math.min(6, Number(c.floor) || 1));
    if (c.mapBuilt && c.mapFloor === f) return;
    c.mapBuilt = true;
    c.mapFloor = f;
    buildCloudMinimap(f);
    buildCloudFullMap(f);
    updateCloudZone(true);
    updateCloudMapMarkers();
    syncCloudMapPeers('mini');
    if (els.cloudFullmap && !els.cloudFullmap.hidden) syncCloudMapPeers('full');
  }

  function cloudGoToPlace(id) {
    const c = state.cloud;
    if (!c.open || !c.joined) return false;
    const target = cloudPlaceTarget(id);
    if (!target) return false;
    const name = cloudPlaceNameForId(id, c.floor);
    if (c.sitting) standUpFromSeat();
    c.keys.clear();
    c.view.panX = 0;
    c.view.panY = 0;
    c.myTarget = { x: target.x, y: target.y, placeId: id, label: name };
    closeCloudFullMap();
    showToast(`${name}까지 걸어가요.`);
    updateCloudZone(true);
    updateCloudMapMarkers();
    return true;
  }

  function updateCloudZone(force) {
    const c = state.cloud;
    const z = cloudZoneAt(c.myPos.x, c.myPos.y);
    if (!force && z.id === c.zoneId && z.name === c.zoneName) return z;
    c.zoneId = z.id;
    c.zoneName = z.name;
    if (els.cloudMinimapZone) els.cloudMinimapZone.textContent = z.name;
    if (els.cloudMinimap) {
      els.cloudMinimap.dataset.zone = z.id;
      els.cloudMinimap.setAttribute('aria-label', `도시 지도 열기 · 현재 위치 ${z.name}`);
    }
    if (els.cloudFullmapList) {
      for (const row of els.cloudFullmapList.querySelectorAll('.cloud-fm-row')) {
        const here = Boolean(z.id) && row.dataset.place === z.id;
        row.classList.toggle('is-here', here);
        if (here) row.setAttribute('aria-current', 'true'); else row.removeAttribute('aria-current');
      }
    }
    return z;
  }

  function setCloudMapPos(el, x, y) {
    const lx = cloudMapPctX(x);
    const ly = cloudMapPctY(y);
    if (el.dataset.mpx !== lx) { el.dataset.mpx = lx; el.style.left = lx; }
    if (el.dataset.mpy !== ly) { el.dataset.mpy = ly; el.style.top = ly; }
  }

  function updateCloudMapMarkers() {
    const c = state.cloud;
    if (!c.open) return;
    for (const id of ['cloud-minimap-me', 'cloud-fullmap-me']) {
      const el = document.getElementById(id);
      if (el) setCloudMapPos(el, c.myPos.x, c.myPos.y);
    }
    const target = c.myTarget;
    for (const id of ['cloud-minimap-target', 'cloud-fullmap-target']) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.hidden = !target;
      if (target) setCloudMapPos(el, target.x, target.y);
    }
  }

  function syncCloudMapPeers(kind) {
    const host = kind === 'full' ? els.cloudFullmapMap : els.cloudMinimapMap;
    if (!host) return;
    const layer = host.querySelector('.cloud-map-peers');
    if (!layer) return;
    const dots = cloudMapPeerDots[kind];
    const c = state.cloud;
    const seen = new Set();
    for (const p of c.participants.values()) {
      if (cloudIsMe(p.id)) continue;
      const x = Number.isFinite(Number(p.dx)) ? Number(p.dx) : Number(p.x);
      const y = Number.isFinite(Number(p.dy)) ? Number(p.dy) : Number(p.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      seen.add(p.id);
      let dot = dots.get(p.id);
      if (!dot) {
        dot = document.createElement('span');
        dot.className = `cloud-map-peer cloud-map-peer-${kind}${kind === 'mini' ? ' cloud-minimap-peer' : ''}`;
        layer.appendChild(dot);
        dots.set(p.id, dot);
      }
      setCloudMapPos(dot, x, y);
    }
    for (const [id, dot] of Array.from(dots.entries())) {
      if (!seen.has(id)) { dot.remove(); dots.delete(id); }
    }
  }

  function tickCloudMaps(ts) {
    const c = state.cloud;
    const now = ts || 0;
    if (now - (c.lastMapUpdate || 0) < 90) return;
    c.lastMapUpdate = now;
    if (!c.mapBuilt) ensureCloudMapsForFloor();
    updateCloudZone(false);
    updateCloudMapMarkers();
    syncCloudMapPeers('mini');
    if (els.cloudFullmap && !els.cloudFullmap.hidden) syncCloudMapPeers('full');
  }

  function positionCloudMinimap() {
    const mini = els.cloudMinimap;
    const vp = els.cloudViewport;
    const hud = els.cloudHud;
    if (!mini || !vp || !hud || !state.cloud.open) return;
    const vpr = vp.getBoundingClientRect();
    const hr = hud.getBoundingClientRect();
    if (!vpr.width || !vpr.height || !hr.height) return;
    const compact = vpr.width <= 720;
    mini.style.left = compact ? '6px' : '10px';
    mini.style.top = `${Math.max(6, Math.round(hr.bottom - vpr.top + 6))}px`;
  }

  function buildCloudSky() {
    const c = state.cloud;
    if (c.skyBuilt || !els.cloudLayerFar) return;
    c.skyBuilt = true;
    const layers = [
      { el: els.cloudLayerFar, fill: '#ffffff', shade: '#c9dcf7', puffs: [[4, 8, 210, 108], [34, 46, 170, 88], [62, 20, 230, 118], [88, 60, 190, 96], [16, 74, 150, 78]] },
      { el: els.cloudLayerMid, fill: '#ffffff', shade: '#bcd3f2', puffs: [[-6, 26, 280, 136], [26, 66, 230, 112], [56, 6, 260, 126], [84, 40, 250, 120], [40, 82, 200, 96]] },
      { el: els.cloudLayerNear, fill: '#f7fbff', shade: '#a9c4ea', puffs: [[-10, 52, 360, 170], [30, 16, 320, 150], [66, 70, 380, 180], [90, 12, 300, 140]] }
    ];
    for (const layer of layers) {
      if (!layer.el) continue;
      layer.el.textContent = '';
      layer.puffs.forEach((p, i) => {
        const div = document.createElement('div');
        div.className = 'cloud-puff';
        div.style.left = `${p[0]}%`;
        div.style.top = `${p[1]}%`;
        div.style.width = `${p[2]}px`;
        div.style.height = `${p[3]}px`;
        div.style.setProperty('--drift', `${14 + (i % 4) * 4}s`);
        div.style.setProperty('--drift-delay', `${-i * 2.3}s`);
        div.style.setProperty('--drift-x', `${18 + (i % 3) * 12}px`);
        div.innerHTML = cloudPuffSvg(layer.fill, layer.shade);
        layer.el.appendChild(div);
      });
    }
  }

  // ---- 참가자 / 말풍선 ----
  function makeCloudParticipant(p) {
    const x = Number(p.x) || 0;
    const y = Number(p.y) || 0;
    return {
      id: p.id,
      nickname: p.nickname || '손님',
      cloudAvatar: p.cloudAvatar ? cloudNormalizeAvatar(p.cloudAvatar) : null,
      floor: p.floor || state.cloud.floor || 1,
      tier: p.tier || 1,
      sitting: p.sitting || null,
      vehicle: p.vehicle || null,
      work: p.work || null,
      weapon: p.weapon || null,
      skin: p.skin || null,
      role: p.role || null,
      yaw: Number.isFinite(Number(p.yaw)) ? Number(p.yaw) : null,
      jumpAt: 0,
      accessories: Array.isArray(p.accessories) ? p.accessories.slice() : [],
      // v4.2.0: 결투장 전투 상태 (체력 · KO · 공격/피격 순간)
      hp: p.hp == null ? CLOUD_FIGHT.hpMax : Number(p.hp),
      ko: Boolean(p.ko), koUntil: p.koMs ? Date.now() + Number(p.koMs) : 0,
      attackAt: 0, hitAt: 0, lastDamageAt: 0,
      x, y, dx: x, dy: y,
      el: null, innerEl: null, artEl: null, bubbleSlot: null, nameEl: null, statusEl: null,
      hpBarEl: null, hpFillEl: null, dmgEl: null, dmgTimer: null,
      bubbleEl: null, lastBubble: null, lastBubbleAt: 0,
      floatDur: (4.8 + Math.random() * 1.8).toFixed(2),
      floatDelay: (-(Math.random() * 5)).toFixed(2)
    };
  }

  function cloudIsMe(id) {
    return Boolean(state.cloud.you && id === state.cloud.you.id);
  }

  function buildCloudParticipantDom(p) {
    const el = document.createElement('div');
    el.className = 'cloud-avatar' + (cloudIsMe(p.id) ? ' me' : '');
    el.dataset.id = p.id;
    el.dataset.me = cloudIsMe(p.id) ? '1' : '0';
    const inner = document.createElement('div');
    inner.className = 'cloud-avatar-inner';
    inner.style.setProperty('--float-dur', `${p.floatDur}s`);
    inner.style.setProperty('--float-delay', `${p.floatDelay}s`);
    const slot = document.createElement('div');
    slot.className = 'cloud-bubble-slot';
    const art = document.createElement('div');
    art.className = 'cloud-avatar-art';
    // v4.3.0: 내 아바타는 클릭해도 아바타 꾸미기 모달을 열지 않습니다 (꾸미기는 상단 전용 버튼만).
    // 3D 에서는 .cloud-avatar.me { pointer-events: none } 으로 의자·시설 클릭을 가리지 않게 했습니다.
    if (!cloudIsMe(p.id)) {
      art.setAttribute('role', 'button');
      art.setAttribute('tabindex', '0');
    }
    const shadow = document.createElement('div');
    shadow.className = 'cloud-avatar-shadow';
    const name = document.createElement('div');
    name.className = 'cloud-avatar-name';
    // v4.1.0: 머리 위 상태 배지 (업무 중 00:07 등)
    const status = document.createElement('div');
    status.className = 'cloud-avatar-status';
    status.hidden = true;
    inner.appendChild(slot);
    inner.appendChild(art);
    inner.appendChild(shadow);
    inner.appendChild(status);
    inner.appendChild(name);
    // v4.2.0: 머리 위 체력 바 + 피격 데미지 숫자 (-15)
    const hpBar = document.createElement('div');
    hpBar.className = 'cloud-avatar-hp';
    hpBar.hidden = true;
    hpBar.setAttribute('aria-hidden', 'true');
    const hpFill = document.createElement('i');
    hpBar.appendChild(hpFill);
    const dmg = document.createElement('div');
    dmg.className = 'cloud-avatar-dmg';
    dmg.hidden = true;
    inner.appendChild(hpBar);
    inner.appendChild(dmg);
    el.appendChild(inner);
    els.cloudAvatars.appendChild(el);
    p.el = el; p.innerEl = inner; p.artEl = art; p.bubbleSlot = slot; p.nameEl = name; p.statusEl = status;
    p.hpBarEl = hpBar; p.hpFillEl = hpFill; p.dmgEl = dmg;
    art.addEventListener('click', (event) => {
      event.stopPropagation();
      if (cloudIsMe(p.id)) return; // v4.4.0: 내 아바타 클릭으로는 꾸미기 창을 열지 않음
      openCloudPopover(p.id);
    });
    art.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (cloudIsMe(p.id)) return;
      event.preventDefault();
      art.click();
    });
  }

  const CLOUD_AVATAR_3D_HEIGHT = 65; // 월드 단위 — 3D 아바타 키(112×0.58, 오버레이/클릭 영역 오프셋)

  function cloudSnapshotParticipants() {
    const c = state.cloud;
    const out = [];
    for (const p of c.participants.values()) {
      const isMe = cloudIsMe(p.id);
      out.push({
        id: p.id,
        x: isMe ? c.myPos.x : p.dx,
        y: isMe ? c.myPos.y : p.dy,
        cloudAvatar: p.cloudAvatar || null,
        accessories: p.accessories || [],
        sitting: isMe ? (c.sitting || null) : (p.sitting || null),
        vehicle: isMe ? (c.vehicle || null) : (p.vehicle || null),
        work: isMe ? (c.work || null) : (p.work || null),
        // v4.3.0: 장착 무기 (2층 이상에서만 3D 로 활성화·전투기 탑승)
        weapon: isMe ? (c.weapon || null) : (p.weapon || null),
        // v4.4.0: 6층 전용 스킨 · 방향(회전) · 점프 시각
        skin: isMe ? (c.skin || null) : (p.skin || null),
        yaw: isMe ? c.lastFacing : (p.yaw == null ? null : p.yaw),
        jumpAt: p.jumpAt || 0,
        // v4.2.0: 결투장 전투 상태(체력·KO·공격/피격 모션 시각) 를 3D 에 전달
        hp: isMe ? c.hp : (p.hp == null ? CLOUD_FIGHT.hpMax : p.hp),
        ko: isMe ? (c.koUntil > Date.now()) : Boolean(p.ko),
        attackAt: p.attackAt || 0,
        hitAt: p.hitAt || 0,
        floor: c.floor,
        isMe
      });
    }
    return out;
  }

  function renderCloudParticipantArt(p) {
    if (!p || !p.artEl) return;
    const c = state.cloud;
    const norm = cloudNormalizeAvatar(p.cloudAvatar || null);
    if (c.mode3d) {
      // 3D: 실제 지오메트리는 WebGL이 그리고, HTML art 레이어는 클릭 판정과 상태 클래스만 맡는다.
      p.artEl.innerHTML = '';
      p.artEl.className = `cloud-avatar-art cav-3d-hit cav-body-${norm.body} cav-theme-${norm.theme}`;
      if (p.el) {
        p.el.className = 'cloud-avatar' + (cloudIsMe(p.id) ? ' me' : '') + ` cav-body-${norm.body} cav-theme-${norm.theme}`;
      }
      if (c.three) c.three.updateAvatar(p.id, norm, p.accessories || [], p.weapon || null);
    } else {
      p.artEl.className = 'cloud-avatar-art';
      p.artEl.innerHTML = cloudAvatarMarkup(norm, 120);
    }
    const label = cloudIsMe(p.id) ? `나 (${p.nickname})` : p.nickname;
    if (p.nameEl) p.nameEl.textContent = label;
    if (p.artEl) {
      p.artEl.setAttribute('aria-label', cloudIsMe(p.id) ? '내 구름 아바타 꾸미기' : `${p.nickname} 프로필 보기`);
      p.artEl.dataset.nickname = p.nickname;
    }
  }

  function cloudShowDamage(p, amount) {
    if (!p || !p.dmgEl) return;
    p.dmgEl.textContent = `-${Number(amount) || 0}`;
    p.dmgEl.hidden = false;
    p.dmgEl.classList.remove('show');
    void p.dmgEl.offsetWidth;
    p.dmgEl.classList.add('show');
    const at = Date.now();
    p.lastDamageAt = at;
    window.clearTimeout(p.dmgTimer);
    p.dmgTimer = window.setTimeout(() => {
      if (p.lastDamageAt === at && p.dmgEl) { p.dmgEl.hidden = true; p.dmgEl.classList.remove('show'); }
    }, 760);
  }

  function updateCloudParticipantDom(p) {
    if (!p || !p.el) return;
    const c = state.cloud;
    const isMe = cloudIsMe(p.id);
    const x = isMe ? c.myPos.x : p.dx;
    const y = isMe ? c.myPos.y : p.dy;
    p.el.dataset.wx = x.toFixed(1);
    p.el.dataset.wy = y.toFixed(1);
    // v4.2.0: 결투장 체력 바(머리 위) — 무대 안이거나 체력이 깎였거나 KO 일 때만 표시
    if (p.hpBarEl) {
      const hp = isMe ? c.hp : (p.hp == null ? CLOUD_FIGHT.hpMax : p.hp);
      const ko = isMe ? (c.koUntil > Date.now()) : Boolean(p.ko);
      const show = Boolean(ko || cloudInArena(x, y) || hp < CLOUD_FIGHT.hpMax);
      if (p.hpBarEl.hidden === show) p.hpBarEl.hidden = !show;
      const pct = Math.max(0, Math.min(100, (Number(hp) / CLOUD_FIGHT.hpMax) * 100));
      const key = String(Math.round(pct));
      if (p.hpFillEl && p.hpFillEl.dataset.pct !== key) {
        p.hpFillEl.dataset.pct = key;
        p.hpFillEl.style.width = `${pct}%`;
        p.hpBarEl.classList.toggle('low', pct <= 30);
      }
      p.hpBarEl.classList.toggle('ko', ko);
      p.el.classList.toggle('is-ko', ko);
      p.el.classList.toggle('in-arena', Boolean(cloudInArena(x, y)));
    }
    // v4.1.0: 머리 위 상태 배지 — 업무 중 00:07
    if (p.statusEl) {
      const w = isMe ? (c.work || null) : (p.work || null);
      const sitting = isMe ? c.sitting : p.sitting;
      const working = Boolean(w && sitting && sitting.seatId === w.seatId);
      if (working) {
        const remain = isMe && c.work ? workRemainingMs(c.work) : (Number(w.endsAt) - Date.now());
        const label = remain > 0 ? `업무 중 ${formatMmSs(remain)}` : '업무 완료';
        if (p.statusEl.textContent !== label) p.statusEl.textContent = label;
        if (p.statusEl.hidden) p.statusEl.hidden = false;
        p.el.classList.add('is-working');
      } else {
        if (!p.statusEl.hidden) p.statusEl.hidden = true;
        p.el.classList.remove('is-working');
      }
    }
    if (c.mode3d && c.three) {
      // 3D 좌표를 화면 픽셀로 투영(Project): 발밑 → 왼쪽/위, 키 → --av-h
      const foot = c.three.project(x, y, 0);
      const head = c.three.project(x, y, CLOUD_AVATAR_3D_HEIGHT + 6);
      p.el.style.left = `${foot.x.toFixed(1)}px`;
      p.el.style.top = `${foot.y.toFixed(1)}px`;
      const hpx = Math.max(26, Math.min(460, foot.y - head.y));
      p.el.style.setProperty('--av-h', `${hpx.toFixed(1)}px`);
      p.el.style.setProperty('--av-w', `${(hpx * 0.88).toFixed(1)}px`);
      p.el.style.opacity = foot.visible ? '' : '0';
      return;
    }
    p.el.style.left = `${x.toFixed(1)}px`;
    p.el.style.top = `${y.toFixed(1)}px`;
  }

  function renderCloudParticipants() {
    const c = state.cloud;
    if (!els.cloudAvatars) return;
    for (const el of Array.from(els.cloudAvatars.children)) {
      if (!c.participants.has(el.dataset.id)) {
        if (c.mode3d && c.three && el.dataset.id) c.three.removeAvatar(el.dataset.id);
        el.remove();
      }
    }
    for (const p of c.participants.values()) {
      if (!p.el) buildCloudParticipantDom(p);
      renderCloudParticipantArt(p);
      updateCloudParticipantDom(p);
      if (p.lastBubble && p.lastBubble.el) {
        // re-attach an existing bubble after a full rebuild
        if (p.bubbleSlot && p.bubbleEl !== p.lastBubble.el && p.bubbleEl === null) {
          p.bubbleSlot.appendChild(p.lastBubble.el);
          p.bubbleEl = p.lastBubble.el;
        }
      }
    }
    if (c.mode3d && c.three) c.three.syncParticipants(cloudSnapshotParticipants());
  }

  function updateCloudCount(n) {
    const count = Number(n) || 0;
    if (els.cloudCount) els.cloudCount.textContent = `${count}명 이 층에 있는 중`;
    if (state.navTab === 'friends') renderFriends();
  }

  function attachCloudBubbleDom(record, p) {
    const c = state.cloud;
    if (!p || !p.bubbleSlot) return;
    if (p.bubbleEl && p.bubbleEl.record && p.bubbleEl.record.id !== record.id) {
      removeCloudBubble(p.bubbleEl.record.id, { keepLog: true });
    }
    const el = document.createElement('div');
    el.className = `cloud-bubble ${record.mode === 'think' ? 'cloud-bubble-think' : 'cloud-bubble-talk pop'}`;
    el.dataset.bubbleId = record.id;
    el.dataset.senderId = record.senderId;
    el.dataset.mode = record.mode;
    const textEl = document.createElement('span');
    textEl.className = 'cloud-bubble-text';
    textEl.dataset.full = record.text;
    textEl.textContent = record.text;
    el.appendChild(textEl);
    p.bubbleSlot.appendChild(el);
    p.bubbleEl = el;
    p.lastBubble = record;
    p.lastBubbleAt = Date.now();
    el.record = record;
    record.el = el;
    record.participant = p;
    if (c.popoverId === p.id) renderCloudPopoverContent();
  }

  function removeCloudBubble(id, opts = {}) {
    const c = state.cloud;
    const record = c.bubbles.get(id);
    if (!record) return;
    window.clearTimeout(record.timer);
    c.bubbles.delete(id);
    const p = record.participant;
    if (record.el) {
      if (record.mode === 'think') {
        record.el.classList.add('is-fading');
        const el = record.el;
        window.setTimeout(() => { try { el.remove(); } catch (_) {} }, 240);
      } else {
        record.el.remove();
      }
    }
    if (p && p.bubbleEl === record.el) p.bubbleEl = null;
    if (!opts.keepLog && els.cloudLog) renderCloudLog();
  }

  function addCloudBubble(bubble, opts = {}) {
    const c = state.cloud;
    if (!bubble || !bubble.id || c.bubbles.has(bubble.id)) return;
    const record = {
      id: bubble.id,
      senderId: bubble.senderId || null,
      nickname: bubble.nickname || '손님',
      mode: bubble.mode === 'think' ? 'think' : 'talk',
      text: String(bubble.text || ''),
      createdAt: bubble.createdAt || new Date().toISOString()
    };
    if (!record.text) return;
    const created = Date.parse(record.createdAt) || Date.now();
    const age = Date.now() - created;
    const ttl = record.mode === 'think' ? CLOUD_THINK_BUBBLE_MS : CLOUD_TALK_BUBBLE_MS;
    if (age > ttl) return;
    c.bubbles.set(record.id, record);
    c.log.push(record);
    if (c.log.length > 40) c.log.shift();
    const p = c.participants.get(record.senderId);
    if (p) attachCloudBubbleDom(record, p);
    record.timer = window.setTimeout(() => removeCloudBubble(record.id), Math.max(400, ttl - age));
    renderCloudLog();
    if (!opts.fromHistory && record.senderId !== (c.you && c.you.id)) {
      const sender = c.participants.get(record.senderId);
      if (sender) {
        const relX = sender.dx - c.myPos.x;
        const d = Math.hypot(relX, sender.dy - c.myPos.y);
        const pan = Math.max(-1, Math.min(1, relX / 560));
        if (record.mode === 'talk') {
          if (d < CLOUD_HEARING_RADIUS) cloudPlayVoiceSound(pan, 0.2 + 0.8 * (1 - d / CLOUD_HEARING_RADIUS), 'talk');
        } else if (d < CLOUD_HEARING_RADIUS * 0.9) {
          cloudPlayVoiceSound(pan, 0.15 + 0.4 * (1 - d / CLOUD_HEARING_RADIUS), 'think');
        }
      }
    }
    updateCloudBubbleDistances(true);
  }

  function updateCloudBubbleDistances(force) {
    const c = state.cloud;
    const now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (!force && now - c.lastBubbleTick < 80) return;
    c.lastBubbleTick = now;
    const myId = c.you && c.you.id;
    for (const record of c.bubbles.values()) {
      const el = record.el;
      const p = record.participant;
      if (!el || !p) continue;
      const isMine = record.senderId === myId;
      const d = isMine ? 0 : Math.hypot(p.dx - c.myPos.x, p.dy - c.myPos.y);
      el.dataset.dist = String(Math.round(d));
      if (record.mode === 'think') {
        const t = Math.max(0, Math.min(1, (d - CLOUD_CLOSE_RADIUS) / (CLOUD_HEARING_RADIUS - CLOUD_CLOSE_RADIUS)));
        const thinkBlur = 1.4 * t;
        el.style.setProperty('--bd-scale', (0.86 + 0.14 * (1 - t)).toFixed(3));
        el.style.setProperty('--bd-filter', thinkBlur > 0.03 ? `blur(${thinkBlur.toFixed(2)}px)` : 'none');
        continue;
      }
      const textEl = el.querySelector('.cloud-bubble-text');
      if (isMine) {
        el.style.setProperty('--bd-scale', '1');
        el.style.setProperty('--bd-opacity', '1');
        el.style.setProperty('--bd-filter', 'none');
        el.classList.remove('murmur');
        if (textEl) textEl.textContent = textEl.dataset.full || record.text;
        continue;
      }
      const t = Math.max(0, Math.min(1, (d - CLOUD_CLOSE_RADIUS) / (CLOUD_HEARING_RADIUS - CLOUD_CLOSE_RADIUS)));
      const outOfRange = d > CLOUD_HEARING_RADIUS;
      const scale = 1 - 0.4 * t;
      const opacity = outOfRange ? (d > CLOUD_HEARING_RADIUS * 1.5 ? 0 : 0.3) : 1 - 0.68 * t;
      const blur = outOfRange ? 2.6 : 2.4 * t;
      el.style.setProperty('--bd-scale', scale.toFixed(3));
      el.style.setProperty('--bd-opacity', opacity.toFixed(3));
      el.style.setProperty('--bd-filter', blur > 0.03 ? `blur(${blur.toFixed(2)}px)` : 'none');
      if (outOfRange) {
        el.classList.add('murmur');
        if (textEl) textEl.textContent = '···';
      } else {
        el.classList.remove('murmur');
        if (textEl) textEl.textContent = textEl.dataset.full || record.text;
      }
    }
  }

  function renderCloudLog() {
    const c = state.cloud;
    if (!els.cloudLogList) return;
    els.cloudLogList.textContent = '';
    const items = c.log.slice(-30);
    if (els.cloudLogEmpty) els.cloudLogEmpty.hidden = items.length > 0;
    for (const b of items) {
      const li = document.createElement('li');
      li.className = 'cloud-log-item' + (b.mode === 'think' ? ' think' : '');
      li.dataset.bubbleId = b.id;
      const top = document.createElement('div');
      top.className = 'cloud-log-item-top';
      const name = document.createElement('span');
      name.className = 'cloud-log-item-name';
      name.textContent = b.nickname;
      const badge = document.createElement('span');
      badge.className = 'cloud-log-item-badge';
      badge.textContent = b.mode === 'think' ? '혼잣말' : '대화';
      top.appendChild(name);
      top.appendChild(badge);
      const text = document.createElement('div');
      text.className = 'cloud-log-item-text';
      text.textContent = b.text;
      li.appendChild(top);
      li.appendChild(text);
      els.cloudLogList.appendChild(li);
    }
    els.cloudLogList.scrollTop = els.cloudLogList.scrollHeight;
  }

  function toggleCloudLog(force) {
    const c = state.cloud;
    const open = typeof force === 'boolean' ? force : !c.logOpen;
    c.logOpen = open;
    if (els.cloudLog) els.cloudLog.hidden = !open;
    if (els.cloudLogToggle) els.cloudLogToggle.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (open) renderCloudLog();
  }

  // ---- 카메라 · 이동 ----
  function cloudViewportSize() {
    const rect = els.cloudViewport ? els.cloudViewport.getBoundingClientRect() : { width: 0, height: 0 };
    return { vw: Math.max(1, Math.round(rect.width || 0)), vh: Math.max(1, Math.round(rect.height || 0)) };
  }

  function cloudCameraBounds() {
    const { vw, vh, scale } = state.cloud.view;
    // World bigger than the viewport: the camera centre may travel all the way to
    // the world edges (showing a little soft sky beyond), so my own avatar stays
    // in view even when spawned right at an edge (important on narrow phones).
    // World smaller than the viewport on an axis: keep that axis centred.
    const fitsX = CLOUD_WORLD.width * scale <= vw;
    const fitsY = CLOUD_WORLD.height * scale <= vh;
    const minX = fitsX ? CLOUD_WORLD.width / 2 : 0;
    const maxX = fitsX ? CLOUD_WORLD.width / 2 : CLOUD_WORLD.width;
    const minY = fitsY ? CLOUD_WORLD.height / 2 : 0;
    const maxY = fitsY ? CLOUD_WORLD.height / 2 : CLOUD_WORLD.height;
    return { minX, maxX, minY, maxY };
  }

  function cloudLayout() {
    const c = state.cloud;
    if (!els.cloudViewport) return;
    const { vw, vh } = cloudViewportSize();
    c.view.vw = vw;
    c.view.vh = vh;
    positionCloudMinimap();
    if (c.mode3d && c.three) {
      c.three.resize(vw, vh);
      if (c.you) c.three.setFocus(c.myPos.x, c.myPos.y);
      for (const p of c.participants.values()) updateCloudParticipantDom(p);
      return;
    }
    const compact = vw <= 720;
    const fit = Math.min(vw / CLOUD_WORLD.width, vh / CLOUD_WORLD.height);
    const scale = compact ? Math.max(0.5, Math.min(0.8, vw / 620)) : Math.max(0.6, Math.min(1.05, fit * 1.16));
    c.view.scale = scale;
    clampCloudCamera(true);
    applyCloudCamera();
  }

  function clampCloudCamera(snap) {
    const c = state.cloud;
    const { vw, vh, scale } = c.view;
    if (!vw || !vh || !scale) return;
    const { minX, maxX, minY, maxY } = cloudCameraBounds();
    const tx = c.view.draggingActive ? c.view.cx : c.myPos.x + c.view.panX;
    const ty = c.view.draggingActive ? c.view.cy : c.myPos.y + c.view.panY;
    const clampedX = Math.max(minX, Math.min(maxX, tx));
    const clampedY = Math.max(minY, Math.min(maxY, ty));
    if (snap) {
      c.view.cx = clampedX;
      c.view.cy = clampedY;
      return;
    }
    c.view.cx += (clampedX - c.view.cx) * 0.14;
    c.view.cy += (clampedY - c.view.cy) * 0.14;
  }

  function applyCloudCamera() {
    const c = state.cloud;
    if (c.mode3d && c.three) return; // 3D: 카메라는 Three.js가 직접 갱신
    const { vw, vh, scale, cx, cy } = c.view;
    if (!els.cloudWorld) return;
    const tx = vw / 2 - cx * scale;
    const ty = vh / 2 - cy * scale;
    els.cloudWorld.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    const ox = (CLOUD_WORLD.width / 2 - cx) / CLOUD_WORLD.width;
    const oy = (CLOUD_WORLD.height / 2 - cy) / CLOUD_WORLD.height;
    if (els.cloudLayerFar) els.cloudLayerFar.style.transform = `translate3d(${(ox * 46).toFixed(1)}px, ${(oy * 26).toFixed(1)}px, 0)`;
    if (els.cloudLayerMid) els.cloudLayerMid.style.transform = `translate3d(${(ox * 96).toFixed(1)}px, ${(oy * 54).toFixed(1)}px, 0)`;
    if (els.cloudLayerNear) els.cloudLayerNear.style.transform = `translate3d(${(ox * 160).toFixed(1)}px, ${(oy * 90).toFixed(1)}px, 0)`;
  }

  function cloudWorldToScreen(wx, wy) {
    const { vw, vh, scale, cx, cy } = state.cloud.view;
    return { x: (wx - cx) * scale + vw / 2, y: (wy - cy) * scale + vh / 2 };
  }

  function cloudScreenToWorld(sx, sy) {
    const { vw, vh, scale, cx, cy } = state.cloud.view;
    return { x: (sx - vw / 2) / scale + cx, y: (sy - vh / 2) / scale + cy };
  }

  function startCloudLoop() {
    const c = state.cloud;
    if (c.raf) return;
    c.lastFrame = 0;
    const step = (ts) => {
      if (!c.open) { c.raf = null; return; }
      const dt = c.lastFrame ? Math.min(0.3, (ts - c.lastFrame) / 1000) : 0.016;
      c.lastFrame = ts;
      cloudFrame(dt, ts);
      c.raf = window.requestAnimationFrame(step);
    };
    c.raf = window.requestAnimationFrame(step);
  }

  function stopCloudLoop() {
    const c = state.cloud;
    if (c.raf) { window.cancelAnimationFrame(c.raf); c.raf = null; }
  }

  // v4.4.0: 기운 자동 회복 동기화 — 로그인은 5초마다 WS 로 서버 정산 요청(푸시를 놓쳐도 복구),
  //   게스트(비로그인)는 클라이언트 로컬에서 5초마다 +1 (근무 중에는 멈춤)
  function updateCloudEnergySync(ts) {
    const c = state.cloud;
    if (!c.joined) return;
    const nowReal = Date.now();
    if (c.citizenGuest) {
      const cit = cloudCitizen();
      const working = Boolean(c.work && workRemainingMs(c.work) > 0);
      if (!c.localEnergyAt) c.localEnergyAt = nowReal;
      if (working) { c.localEnergyAt = nowReal; return; }
      const maxE = Number(cit.maxEnergy) || 100;
      const cur = Number(cit.energy) || 0;
      if (cur < maxE) {
        if (nowReal - c.localEnergyAt >= 5000) {
          const steps = Math.floor((nowReal - c.localEnergyAt) / 5000);
          cit.energy = Math.min(maxE, cur + steps);
          c.localEnergyAt += steps * 5000;
          updateCloudHud();
          if (c.panel && (c.panel.kind === 'work' || c.panel.kind === 'inventory')) rerenderPanel();
        }
      } else {
        c.localEnergyAt = nowReal;
      }
      return;
    }
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) return;
    if (!c.lastEnergySyncAt) c.lastEnergySyncAt = nowReal;
    if (nowReal - c.lastEnergySyncAt >= 5000) {
      c.lastEnergySyncAt = nowReal;
      try { c.ws.send(JSON.stringify({ type: 'cloud-energy-sync' })); } catch (_) {}
    }
  }

  // v4.4.1: 화면 기준 이동 입력(오른쪽 +x · 아래 +y)을 현재 3D 카메라 기준 월드 (dx, dy)로 변환.
  //   forward = camera -> target 의 XZ 정규화 · right = forward × up 기준 (cloud-3d.js cameraBasis/screenDirToWorld).
  //   2D 폴백에서는 기존처럼 화면 = 월드 축 그대로 사용합니다.
  function cloudMoveInputToWorld(sx, sy) {
    const c = state.cloud;
    if (c.mode3d && c.three && typeof c.three.screenDirToWorld === 'function') {
      try {
        const w = c.three.screenDirToWorld(sx, sy);
        if (w && Number.isFinite(w.x) && Number.isFinite(w.y)) return w;
      } catch (_) {}
    }
    return { x: sx, y: sy };
  }

  function cloudFrame(dt, ts) {
    const c = state.cloud;
    if (!c.open || !els.cloudViewport) return;
    tickCloudLive(ts);
    updateCloudEnergySync(ts);
    const my = c.myPos;
    // v4.3.0: 2층 이상 구름 전투기 장착 중이면 이동 속도 대폭 증가 (620)
    const jetActive = (c.floor || 1) >= CLOUD_FIGHT.weaponMinFloor && c.weapon === 'cloud_jet';
    // v4.4.0: 차량 모델별 속도 버프 (소형차 440 · 세단 540 · 스포츠카 720 · 구름 오픈카 920)
    // 집 안에서는 걷기 속도로만 이동합니다.
    const moveSpeed = c.house ? CLOUD_MOVE_SPEED : (jetActive ? CLOUD_JET_SPEED : (c.vehicle ? cloudVehicleSpeedOf(c.vehicle) : CLOUD_MOVE_SPEED));
    let movedNow = false;
    const joyX = c.joy && c.joy.active ? Number(c.joy.x) || 0 : 0;
    const joyY = c.joy && c.joy.active ? Number(c.joy.y) || 0 : 0;
    const joyActive = Math.hypot(joyX, joyY) > 0.08;
    // v4.0: 앉아 있을 때 이동 입력이 들어오면 자동으로 기립
    if (c.sitting && (c.keys.size || joyActive)) standUpFromSeat();
    // v4.2.0: KO(쓰러짐) 동안에는 움직일 수 없습니다 — 3초 뒤 또는 다시 일어나기로 회복
    if (cloudFightKnockedOut()) { c.myTarget = null; c.keys.clear(); }
    if (!c.sitting && !cloudFightKnockedOut()) {
      if (c.keys.size || joyActive) {
        // v4.4.1: 입력은 화면 기준(오른쪽 +x · 아래 +y)으로 모은 뒤, 3D 카메라의 수평 전방/우측 벡터로 월드 (dx, dy) 변환
        let sx = 0;
        let sy = 0;
        if (c.keys.has('left')) sx -= 1;
        if (c.keys.has('right')) sx += 1;
        if (c.keys.has('up')) sy -= 1;
        if (c.keys.has('down')) sy += 1;
        if (joyActive) { sx += joyX; sy += joyY; }
        if (sx || sy) {
          const inputLen = Math.hypot(sx, sy) || 1;
          const world = cloudMoveInputToWorld(sx, sy);
          const dx = world.x;
          const dy = world.y;
          const len = Math.hypot(dx, dy) || 1; // 회전은 길이를 보존하므로 inputLen 과 같은 정규화 크기
          const sp = inputLen > 1 ? 1 : inputLen;
          my.x += (dx / len) * moveSpeed * sp * dt;
          my.y += (dy / len) * moveSpeed * sp * dt;
          c.myTarget = null;
          c.lastMoveInput = { sx, sy, wx: dx, wy: dy };
          movedNow = true;
        }
      } else if (c.myTarget) {
        const ddx = c.myTarget.x - my.x;
        const ddy = c.myTarget.y - my.y;
        const dist = Math.hypot(ddx, ddy);
        if (dist < 3) {
          const dest = c.myTarget;
          my.x = dest.x;
          my.y = dest.y;
          c.myTarget = null;
          if (dest && dest.placeId) showToast(`${dest.label || cloudPlaceNameForId(dest.placeId, c.floor)}에 도착했어요.`);
        } else {
          const stepLen = Math.min(dist, moveSpeed * 1.06 * dt);
          my.x += (ddx / dist) * stepLen;
          my.y += (ddy / dist) * stepLen;
          movedNow = true;
        }
      }
    }
    if (c.house) {
      // v4.4.0: 집 안 — 실내 방 경계로 클램프(입구/벽 강제 통과 방지)
      const room = c.house.room || { minX: 2440, maxX: 3560, minY: 1520, maxY: 2280 };
      my.x = Math.max(room.minX + 24, Math.min(room.maxX - 24, my.x));
      my.y = Math.max(room.minY + 30, Math.min(room.maxY - 26, my.y));
    } else {
      my.x = Math.max(60, Math.min(CLOUD_WORLD.width - 60, my.x));
      my.y = Math.max(90, Math.min(CLOUD_WORLD.height - 70, my.y));
    }

    if (c.joined && c.ws && c.ws.readyState === WebSocket.OPEN) {
      const now = ts || 0;
      const moved = Math.hypot(my.x - c.lastSent.x, my.y - c.lastSent.y) > 1.5;
      if (moved && now - c.lastMoveSentAt > 80) {
        c.lastMoveSentAt = now;
        c.lastSent.x = my.x;
        c.lastSent.y = my.y;
        try {
          if (c.house) c.ws.send(JSON.stringify({ type: 'cloud-house-move', x: Math.round(my.x), y: Math.round(my.y) }));
          else c.ws.send(JSON.stringify({ type: 'cloud-move', x: Math.round(my.x), y: Math.round(my.y), floor: c.floor }));
        } catch (_) {}
      }
    }
    if (c.you) {
      c.you.x = my.x;
      c.you.y = my.y;
      const me = c.participants.get(c.you.id);
      if (me) {
        me.x = my.x;
        me.y = my.y;
        me.dx = my.x;
        me.dy = my.y;
        updateCloudParticipantDom(me);
      }
    }

    const k = Math.min(1, dt * 9);
    for (const p of c.participants.values()) {
      if (cloudIsMe(p.id)) continue;
      if (Math.abs(p.x - p.dx) > 0.05 || Math.abs(p.y - p.dy) > 0.05) {
        p.dx += (p.x - p.dx) * k;
        p.dy += (p.y - p.dy) * k;
        if (!c.mode3d) updateCloudParticipantDom(p);
      }
    }

    if (c.mode3d && c.three) {
      const nowMs = ts || ((window.performance && performance.now) ? performance.now() : Date.now());
      if (typeof c.three.isContextLost === 'function' && c.three.isContextLost()) {
        // WebGL 컨텍스트 손실: 브라우저의 자동 복구(webglcontextrestored)를 먼저 기다리고,
        // 3초가 지나도 복구되지 않으면 3D 월드를 다시 만듭니다. (최대 5번, 약 15초 재시도 후 2D 폴백)
        if (!c.lostSince) {
          c.lostSince = nowMs;
          if (!c.lossLog) c.lossLog = [];
          c.lossLog.push({ t: Date.now(), rebuildCount: c.rebuildCount });
        }
        else if (nowMs - c.lostSince > 3000 && c.rebuildCount < 5) {
          c.rebuildCount += 1;
          c.lostSince = nowMs; // 다음 재시도까지 다시 대기
          if (rebuildCloud3D()) {
            for (const p of c.participants.values()) updateCloudParticipantDom(p);
          }
        }
      } else {
        c.lostSince = 0;
        c.three.frame(dt, ts || 0, { participants: cloudSnapshotParticipants() });
      }
      // v5.0.1: 1인칭 시선(fpsYaw/fpsPitch)을 앱 상태와 동기화 — 이동 입력은 이 시선을 바꾸지 않습니다.
      if (c.firstPersonActive && typeof c.three.getLook === 'function') {
        const look = c.three.getLook();
        if (look && look.active && Number.isFinite(look.yaw)) {
          c.lastFacing = look.yaw;
          const meLook = c.you ? c.participants.get(c.you.id) : null;
          if (meLook) { meLook.yaw = look.yaw; meLook.targetYaw = look.yaw; }
        }
      }
      // v5.0.0: 1인칭(FPS)이면 크로스헤어(화면 중앙)가 가리키는 곳을 조준점으로 유지
      if (c.firstPersonActive && cloudIsGunWeapon(cloudActiveWeapon()) && !c.house && typeof c.three.centerAimPoint === 'function') {
        const statsFps = cloudFightStats();
        const ap = c.three.centerAimPoint(statsFps.range);
        if (ap) { c.aimPoint = { x: ap.x, y: ap.y }; if (typeof c.three.setAimTarget === 'function') c.three.setAimTarget(ap.x, ap.y, statsFps.range); }
      }
      for (const p of c.participants.values()) updateCloudParticipantDom(p);
      updateCloudBubbleDistances(false);
      if (c.popoverId) positionCloudPopover();
      if ((ts || 0) - (c.lastPromptCheck || 0) > 140) { c.lastPromptCheck = ts || 0; updateCloudPrompt(); }
      tickCloudMaps(ts || 0);
      return;
    }

    if (!c.view.draggingActive) clampCloudCamera(false);
    applyCloudCamera();
    updateCloudBubbleDistances(false);
    if (c.popoverId) positionCloudPopover();
    if ((ts || 0) - (c.lastPromptCheck || 0) > 140) { c.lastPromptCheck = ts || 0; updateCloudPrompt(); }
    tickCloudMaps(ts || 0);
  }

  function cloudKeyName(event) {
    const key = event.key;
    if (!key) return null;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') return 'left';
    if (key === 'ArrowRight' || key === 'd' || key === 'D') return 'right';
    if (key === 'ArrowUp' || key === 'w' || key === 'W') return 'up';
    if (key === 'ArrowDown' || key === 's' || key === 'S') return 'down';
    return null;
  }

  function cloudTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName ? target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    return Boolean(target.isContentEditable);
  }

  function cloudModalOpen() {
    return Boolean(
      (els.cloudAvatarModal && !els.cloudAvatarModal.hidden) ||
      (els.cloudFullmap && !els.cloudFullmap.hidden) ||
      (els.authModal && !els.authModal.hidden) ||
      (els.adminModal && !els.adminModal.hidden) ||
      (els.createModal && !els.createModal.hidden) ||
      (els.profileModal && !els.profileModal.hidden) ||
      (els.teamCodeModal && !els.teamCodeModal.hidden)
    );
  }

  function bindCloudKeys() {
    const c = state.cloud;
    if (c.keyBound) return;
    c.keyBound = true;
    window.addEventListener('keydown', (event) => {
      if (!c.open || !c.joined) return;
      if (cloudModalOpen()) return;
      if (cloudTypingTarget(event.target)) return;
      const name = cloudKeyName(event);
      if (!name) {
        if ((event.key === 'e' || event.key === 'E') && c.prompt && !c.panel) {
          event.preventDefault();
          triggerCloudPrompt();
        } else if (event.key === 'f' || event.key === 'F') {
          // v4.3.0: 1층은 결투장 무대 안에서만 · 2층 이상은 어디서나 공격 단축키
          event.preventDefault();
          if (!c.house && (((c.floor || 1) >= CLOUD_FIGHT.freeFromFloor) || cloudInArena(c.myPos.x, c.myPos.y))) doCloudAttack();
        } else if (event.key === ' ' || event.code === 'Space') {
          // v4.4.0: Space 점프
          event.preventDefault();
          if (!c.house || true) doCloudJump();
        } else if (event.key === 'Escape' && c.house) {
          event.preventDefault();
          exitCloudHouse();
        } else if (event.key === 'Escape' && c.panel) {
          event.preventDefault();
          closeCityPanel();
        }
        return;
      }
      event.preventDefault();
      if (!c.joined) return;
      if (c.sitting) standUpFromSeat();
      c.keys.add(name);
      c.view.panX = 0;
      c.view.panY = 0;
      c.myTarget = null;
    });
    window.addEventListener('keyup', (event) => {
      const name = cloudKeyName(event);
      if (name) c.keys.delete(name);
    });
    window.addEventListener('blur', () => { c.keys.clear(); });
  }

  function bindCloudPointer() {
    const vp = els.cloudViewport;
    if (!vp || vp.dataset.bound === '1') return;
    vp.dataset.bound = '1';
    const pointers = new Map(); // v3.8: 핀치 줌(멀티터치) 추적
    vp.addEventListener('pointerdown', (event) => {
      const c = state.cloud;
      if (!c.open) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const target = event.target;
      if (target && target.closest && (target.closest('.cloud-avatar') || target.closest('.cloud-log') || target.closest('.cloud-popover') || target.closest('.cloud-status') || target.closest('.cloud-3d-retry') || target.closest('.cloud-join-hint') || target.closest('.cloud-hud') || target.closest('.cloud-prompt') || target.closest('.cloud-panel') || target.closest('.cloud-minimap') || target.closest('.cloud-fullmap') || target.closest('.cloud-fight-hud') || target.closest('.cloud-ko-banner') || target.closest('.cloud-joystick') || target.closest('.cloud-jump-btn') || target.closest('.cloud-hotbar') || target.closest('.cloud-floor-bar') || target.closest('.cloud-gacha-overlay') || target.closest('.cloud-royale-overlay') || target.closest('.cloud-ground-overlay') || target.closest('.cloud-vehicle-hud') || target.closest('.cloud-doom-hud'))) return;
      if (document.activeElement && typeof document.activeElement.blur === 'function' && cloudTypingTarget(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_) {}
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (c.mode3d && pointers.size === 2) {
        const pts = Array.from(pointers.values());
        c.view.pinch = { dist: Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)) };
        c.view.drag = null;
        c.view.draggingActive = false;
        vp.classList.remove('is-dragging');
        return;
      }
      c.view.drag = {
        pointerId: event.pointerId,
        startX: event.clientX, startY: event.clientY,
        lastX: event.clientX, lastY: event.clientY,
        moved: false
      };
      try { vp.setPointerCapture(event.pointerId); } catch (_) {}
    });
    vp.addEventListener('pointermove', (event) => {
      const c = state.cloud;
      if (pointers.has(event.pointerId)) pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (c.mode3d && pointers.size === 2 && c.view.pinch) {
        const pts = Array.from(pointers.values());
        const dist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
        if (c.three && dist > 0) {
          const factor = Math.max(0.8, Math.min(1.25, c.view.pinch.dist / dist));
          if (Math.abs(factor - 1) > 0.0015) c.three.zoomBy(factor);
        }
        c.view.pinch.dist = dist;
        return;
      }
      const drag = c.view.drag;
      if (!drag || drag.pointerId !== event.pointerId) {
        // v5.0.0: 드래그 중이 아닐 때 포인터 위치로 조준선 갱신
        if (c.open && c.joined && c.mode3d && c.three && cloudWeaponAutofireActive() && typeof c.three.groundPointAt === 'function') {
          const nowP = Date.now();
          if (nowP - (c.lastAimMoveAt || 0) > 40) {
            c.lastAimMoveAt = nowP;
            const gp = c.three.groundPointAt(event.clientX, event.clientY);
            if (gp) { c.aimPoint = { x: gp.x, y: gp.y }; if (typeof c.three.setAimTarget === 'function') c.three.setAimTarget(gp.x, gp.y, cloudFightStats().range); }
          }
        }
        return;
      }
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 6) {
        drag.moved = true;
        c.view.draggingActive = true;
        vp.classList.add('is-dragging');
        closeCloudPopover();
      }
      if (drag.moved) {
        if (c.mode3d && c.three) {
          // v5.0.1: 1인칭(FPS)에서는 드래그로 1인칭 시선(fpsYaw/fpsPitch)만 회전 — 조이스틱/WASD 이동은 시선을 덮어쓰지 않음
          const looked = (c.firstPersonActive && typeof c.three.lookBy === 'function') ? c.three.lookBy(dx, dy) : null;
          if (looked && Number.isFinite(looked.yaw)) {
            c.lastFacing = looked.yaw;
            const me = c.you ? c.participants.get(c.you.id) : null;
            if (me) { me.yaw = looked.yaw; me.targetYaw = looked.yaw; }
            const nowYaw = Date.now();
            if (c.ws && c.ws.readyState === WebSocket.OPEN && nowYaw - (c.lastYawSentAt || 0) > 90) {
              c.lastYawSentAt = nowYaw;
              try { c.ws.send(JSON.stringify({ type: 'cloud-face', yaw: Math.round(looked.yaw * 10000) / 10000 })); } catch (_) {}
            }
          } else {
            c.three.orbitBy(dx, dy); // 3D: 드래그로 카메라 회전(Orbit)
          }
        } else {
          const scale = c.view.scale || 1;
          const { minX, maxX, minY, maxY } = cloudCameraBounds();
          c.view.cx = Math.max(minX, Math.min(maxX, c.view.cx - dx / scale));
          c.view.cy = Math.max(minY, Math.min(maxY, c.view.cy - dy / scale));
          applyCloudCamera();
        }
      }
    });
    const endDrag = (event) => {
      const c = state.cloud;
      pointers.delete(event.pointerId);
      if (pointers.size < 2) c.view.pinch = null;
      const drag = c.view.drag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      c.view.drag = null;
      try { vp.releasePointerCapture(event.pointerId); } catch (_) {}
      if (drag.moved) {
        c.view.draggingActive = false;
        vp.classList.remove('is-dragging');
        if (!c.mode3d) {
          c.view.panX = c.view.cx - c.myPos.x;
          c.view.panY = c.view.cy - c.myPos.y;
        }
        return;
      }
      if (event.type === 'pointerup' && c.joined) {
        if (c.mode3d && c.three) {
          const hit = c.three.pick(event.clientX, event.clientY); // Raycaster: 바닥 / 좌석 / 시설
          if (hit) {
            closeCloudPopover();
            if (hit.type === 'seat' && hit.seat) {
              sitOnSeat(hit.seat);
            } else if (hit.type === 'interact' && hit.interact) {
              handleCloudInteract(hit.interact);
            } else if (hit.type === 'ground') {
              // v4.4.0: 무기를 들고 공격 가능한 상태면 클릭/터치한 3D 지점 방향으로 회전하며 자동 공격
              // (의자·시설 클릭은 위에서 이미 우선 처리됨 · 조이스틱/점프/미니맵/UI 버튼은 pointerdown 에서 제외)
              if (cloudWeaponAutofireActive()) {
                const gp = (typeof c.three.groundPointAt === 'function') ? c.three.groundPointAt(event.clientX, event.clientY) : null;
                cloudFaceAndAttackAt(gp || hit);
                return;
              }
              if (c.sitting) standUpFromSeat();
              c.myTarget = { x: hit.x, y: hit.y };
            }
          }
          return;
        }
        const rect = vp.getBoundingClientRect();
        const world = cloudScreenToWorld(event.clientX - rect.left, event.clientY - rect.top);
        const clickTarget = {
          x: Math.max(70, Math.min(CLOUD_WORLD.width - 70, world.x)),
          y: Math.max(120, Math.min(CLOUD_WORLD.height - 60, world.y))
        };
        if (cloudWeaponAutofireActive() && !c.house) {
          cloudFaceAndAttackAt(clickTarget);
          return;
        }
        c.myTarget = clickTarget;
        closeCloudPopover();
      }
    };
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);
    vp.addEventListener('wheel', (event) => {
      const c = state.cloud;
      if (!c.open || !c.mode3d || !c.three) return;
      event.preventDefault();
      const dy = Math.max(-140, Math.min(140, event.deltaY));
      c.three.zoomBy(Math.exp(dy * 0.0012));
    }, { passive: false });
  }

  // ---- 프로필 팝오버 (아바타 클릭) ----
  function cloudDistanceTo(p) {
    const c = state.cloud;
    return Math.round(Math.hypot(p.dx - c.myPos.x, p.dy - c.myPos.y));
  }

  function openCloudPopover(id) {
    const c = state.cloud;
    const p = c.participants.get(id);
    if (!p || cloudIsMe(id)) return;
    c.popoverId = id;
    els.cloudPopover.hidden = false;
    renderCloudPopoverContent();
    positionCloudPopover();
  }

  function closeCloudPopover() {
    const c = state.cloud;
    if (!c.popoverId) return;
    c.popoverId = null;
    if (els.cloudPopover) els.cloudPopover.hidden = true;
  }

  function renderCloudPopoverContent() {
    const c = state.cloud;
    if (!c.popoverId) return;
    const p = c.participants.get(c.popoverId);
    if (!p) { closeCloudPopover(); return; }
    const el = els.cloudPopover;
    el.textContent = '';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'icon-btn small cloud-popover-close';
    close.setAttribute('aria-label', '프로필 닫기');
    close.innerHTML = window.SUDA ? window.SUDA.icon('close', 13) : '';
    close.addEventListener('click', (event) => { event.stopPropagation(); closeCloudPopover(); });
    el.appendChild(close);

    const head = document.createElement('div');
    head.className = 'cloud-popover-head';
    const av = document.createElement('div');
    av.className = 'cloud-popover-avatar';
    av.innerHTML = cloudAvatarMarkup(p.cloudAvatar || null, 70);
    const idWrap = document.createElement('div');
    idWrap.className = 'cloud-popover-id';
    const name = document.createElement('div');
    name.className = 'cloud-popover-name';
    name.textContent = p.nickname;
    const dist = document.createElement('div');
    dist.className = 'cloud-popover-dist';
    dist.id = 'cloud-popover-dist';
    dist.textContent = `나와 거리 ${cloudDistanceTo(p)}`;
    const role = document.createElement('div');
    role.className = 'cloud-popover-role';
    role.textContent = isCloudAccountId(p.id) ? '로그인 계정' : '게스트';
    idWrap.appendChild(name);
    idWrap.appendChild(dist);
    idWrap.appendChild(role);
    head.appendChild(av);
    head.appendChild(idWrap);
    el.appendChild(head);

    const status = document.createElement('div');
    status.className = 'cloud-popover-status';
    status.id = 'cloud-popover-status';
    if (p.lastBubble && Date.now() - p.lastBubbleAt < 60000) {
      status.textContent = p.lastBubble.mode === 'think' ? `최근 혼잣말: ${p.lastBubble.text}` : `최근 한 말: ${p.lastBubble.text}`;
    } else {
      status.textContent = '지금 둥둥 떠다니는 중이에요.';
    }
    el.appendChild(status);

    const actions = document.createElement('div');
    actions.className = 'cloud-popover-actions';
    const friendBtn = document.createElement('button');
    friendBtn.type = 'button';
    friendBtn.id = 'cloud-popover-friend-btn';
    const already = isFriendId(p.id);
    friendBtn.className = 'btn small ' + (already ? 'secondary' : 'primary');
    friendBtn.innerHTML = (window.SUDA ? window.SUDA.icon(already ? 'userCheck' : 'userPlus', 14) : '') + `<span>${already ? '친구 추가됨' : '친구 추가'}</span>`;
    if (already) friendBtn.disabled = true;
    else friendBtn.addEventListener('click', (event) => { event.stopPropagation(); addCloudFriend(p); });
    const roomBtn = document.createElement('button');
    roomBtn.type = 'button';
    roomBtn.id = 'cloud-popover-room-btn';
    roomBtn.className = 'btn secondary small';
    roomBtn.innerHTML = (window.SUDA ? window.SUDA.icon('team', 14) : '') + '<span>채팅방 만들기</span>';
    roomBtn.addEventListener('click', (event) => { event.stopPropagation(); createChatWith(p, roomBtn); });
    actions.appendChild(friendBtn);
    actions.appendChild(roomBtn);
    el.appendChild(actions);
  }

  function positionCloudPopover() {
    const c = state.cloud;
    if (!c.popoverId || !els.cloudPopover || els.cloudPopover.hidden) return;
    const p = c.participants.get(c.popoverId);
    if (!p) return;
    const vw = c.view.vw;
    const vh = c.view.vh;
    const popW = els.cloudPopover.offsetWidth || 244;
    const popH = els.cloudPopover.offsetHeight || 190;
    let screen = null;
    let baseScale = c.view.scale;
    if (c.mode3d && c.three) {
      screen = c.three.project(p.dx, p.dy, CLOUD_AVATAR_3D_HEIGHT * 0.92);
      baseScale = 1;
    } else {
      screen = cloudWorldToScreen(p.dx, p.dy);
    }
    let left = screen.x - popW / 2;
    let top = screen.y - 92 * baseScale - popH - 14;
    if (top < 8) top = screen.y + 76 * baseScale + 12;
    left = Math.max(8, Math.min(vw - popW - 8, left));
    top = Math.max(8, Math.min(vh - popH - 8, top));
    els.cloudPopover.style.left = `${Math.round(left)}px`;
    els.cloudPopover.style.top = `${Math.round(top)}px`;
    const distEl = document.getElementById('cloud-popover-dist');
    if (distEl) distEl.textContent = `나와 거리 ${cloudDistanceTo(p)}`;
  }

  // ---- 입체 아바타 꾸미기 모달 ----
  let cloudAvatarDraft = null;

  function cloudAvatarError(message) {
    if (!els.cloudAvatarError) return;
    els.cloudAvatarError.textContent = message || '';
    els.cloudAvatarError.hidden = !message;
  }

  function cloudPreview3dActive() {
    const c = state.cloud;
    return Boolean(c.preview && c.preview.setAvatar);
  }

  function renderCloudAvatarModal() {
    if (!cloudAvatarDraft) return;
    const c = state.cloud;
    if (cloudPreview3dActive() && c.preview.setAvatar(cloudAvatarDraft)) {
      // v3.8: 실제 3D 회전 미리보기 (옵션을 바꾸면 즉시 지오메트리 재조립)
      els.cloudAvatarPreview.classList.add('cav-3d');
      els.cloudAvatarPreview.dataset.body = cloudAvatarDraft.body;
      els.cloudAvatarPreview.dataset.theme = cloudAvatarDraft.theme;
    } else {
      if (c.preview && els.cloudAvatarPreview.classList.contains('cav-3d')) {
        // 3D 미리보기를 만들 수 없으면 SVG 폴백
        try { c.preview.stop(); } catch (_) {}
        els.cloudAvatarPreview.classList.remove('cav-3d');
      }
      els.cloudAvatarPreview.innerHTML = cloudAvatarMarkup(cloudAvatarDraft, 156);
    }
    els.cloudAvatarOptions.textContent = '';
    const options = (window.SUDA && window.SUDA.CLOUD_AVATAR_OPTIONS) || {};
    const groups = [
      { key: 'body', title: '체형·스타일' },
      { key: 'theme', title: '컬러 테마' },
      { key: 'eyes', title: '표정·눈' },
      { key: 'hair', title: '헤어' },
      { key: 'accessory', title: '모자·액세서리' },
      { key: 'pedestal', title: '구름 받침대' },
      { key: 'aura', title: '오라 효과' }
    ];
    for (const g of groups) {
      const list = options[g.key] || [];
      const wrap = document.createElement('div');
      wrap.className = 'cav-group';
      wrap.dataset.group = g.key;
      const title = document.createElement('h3');
      title.className = 'cav-group-title';
      title.textContent = g.title;
      const selected = list.find((o) => o.id === cloudAvatarDraft[g.key]);
      if (selected) {
        const span = document.createElement('span');
        span.textContent = selected.label;
        title.appendChild(span);
      }
      const chips = document.createElement('div');
      chips.className = 'cav-chips';
      chips.setAttribute('role', 'radiogroup');
      chips.setAttribute('aria-label', g.title);
      for (const opt of list) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cav-chip' + (cloudAvatarDraft[g.key] === opt.id ? ' selected' : '');
        btn.dataset.group = g.key;
        btn.dataset.value = opt.id;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', cloudAvatarDraft[g.key] === opt.id ? 'true' : 'false');
        if (g.key === 'theme' && opt.swatch) {
          const sw = document.createElement('span');
          sw.className = 'cav-swatch';
          sw.style.background = opt.swatch;
          btn.appendChild(sw);
        }
        btn.appendChild(document.createTextNode(opt.label));
        btn.addEventListener('click', () => {
          cloudAvatarDraft[g.key] = opt.id;
          cloudAvatarError('');
          renderCloudAvatarModal();
        });
        chips.appendChild(btn);
      }
      wrap.appendChild(title);
      wrap.appendChild(chips);
      els.cloudAvatarOptions.appendChild(wrap);
    }
  }

  async function openCloudAvatarModal() {
    const c = state.cloud;
    if (c.open && !c.avatarLoaded) ensureCloudAvatarLoaded();
    cloudAvatarDraft = cloudNormalizeAvatar(c.avatar || null);
    cloudAvatarError('');
    // v3.8: WebGL이 있으면 3D 회전 미리보기 렌더러 준비 (없으면 기존 SVG 폴백)
    if (!c.preview) {
      const mod = await cloudGet3DModule();
      if (mod && mod.available && typeof mod.createAvatarPreview === 'function') {
        try {
          const prev = mod.createAvatarPreview(els.cloudAvatarPreview);
          if (prev) {
            c.preview = prev;
            mod.preview = prev;
          }
        } catch (err) {
          console.warn('[cloud3d] preview init failed:', err && err.message);
          c.preview = null;
        }
      }
    }
    els.cloudAvatarModal.hidden = false;
    if (c.preview) {
      let started = false;
      try { started = Boolean(c.preview.start(cloudAvatarDraft)); } catch (_) { started = false; }
      if (started) {
        els.cloudAvatarPreview.classList.add('cav-3d');
      } else {
        c.preview = null;
        els.cloudAvatarPreview.classList.remove('cav-3d');
      }
    }
    renderCloudAvatarModal();
    if (c.preview) window.requestAnimationFrame(() => { try { if (state.cloud.preview) state.cloud.preview.resize(); } catch (_) {} });
    try { els.cloudAvatarSaveBtn.focus(); } catch (_) {}
  }

  function disposeCloudPreview() {
    const c = state.cloud;
    if (!c.preview) return;
    try { c.preview.dispose(); } catch (_) {}
    c.preview = null;
    if (window.SUDACloud3D) window.SUDACloud3D.preview = null;
    if (els.cloudAvatarPreview) els.cloudAvatarPreview.classList.remove('cav-3d');
  }

  function closeCloudAvatarModal() {
    if (els.cloudAvatarModal) els.cloudAvatarModal.hidden = true;
    // 모달을 닫을 때 미리보기 WebGL 컨텍스트를 반환해 모바일/저사양에서도 컨텍스트를 아낍니다.
    disposeCloudPreview();
    cloudAvatarDraft = null;
  }

  async function saveCloudAvatar() {
    const c = state.cloud;
    if (!cloudAvatarDraft) return;
    const next = cloudNormalizeAvatar(cloudAvatarDraft);
    c.avatar = next;
    c.avatarLoaded = true;
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-avatar', cloudAvatar: next })); } catch (_) {}
    }
    if (state.account) {
      try {
        const res = await authFetch('/api/cloud/avatar', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ cloudAvatar: next })
        });
        const data = await res.json();
        if (!res.ok || !data || !data.ok) {
          cloudAvatarError((data && data.error) || '아바타를 저장하지 못했어요.');
          return;
        }
      } catch (_) {
        if (!(c.ws && c.ws.readyState === WebSocket.OPEN)) {
          cloudAvatarError('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
          return;
        }
      }
    } else {
      saveCloudGuestAvatar(next);
    }
    if (c.you) {
      c.you.cloudAvatar = next;
      const me = c.participants.get(c.you.id);
      if (me) {
        me.cloudAvatar = next;
        renderCloudParticipantArt(me);
      }
    }
    if (state.navTab === 'friends') renderFriends();
    closeCloudAvatarModal();
    showToast(state.account ? '구름 아바타를 저장했어요. 계정에 이어져요.' : '구름 아바타를 저장했어요.');
  }

  // ---- 구름 공간 연결 ----
  function closeCloudSocket() {
    const c = state.cloud;
    if (!c.ws) return;
    const ws = c.ws;
    c.ws = null;
    ws.onopen = null;
    ws.onmessage = null;
    ws.onclose = null;
    ws.onerror = () => {};
    try { ws.close(); } catch (_) {}
  }

  function closeCloudSpace(opts = {}) {
    const c = state.cloud;
    if (!c.open && !c.ws && !c.joined) return;
    c.open = false;
    c.joined = false;
    c.joining = false;
    window.clearTimeout(c.reconnectTimer);
    c.reconnectTimer = null;
    stopCloudLoop();
    if (c.ws) {
      const ws = c.ws;
      const openState = ws.readyState === WebSocket.OPEN;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onclose = null;
      ws.onerror = () => {};
      if (openState) { try { ws.send(JSON.stringify({ type: 'cloud-leave' })); } catch (_) {} }
      try { ws.close(); } catch (_) {}
      c.ws = null;
    }
    for (const record of c.bubbles.values()) window.clearTimeout(record.timer);
    c.bubbles.clear();
    c.participants.clear();
    if (c.three) { try { c.three.clearAvatars(); } catch (_) {} }
    c.log = [];
    c.you = null;
    c.myTarget = null;
    c.keys.clear();
    c.view.drag = null;
    c.view.draggingActive = false;
    c.view.pinch = null;
    c.view.panX = 0;
    c.view.panY = 0;
    c.popoverId = null;
    if (els.cloudPopover) els.cloudPopover.hidden = true;
    if (els.cloudAvatars) els.cloudAvatars.textContent = '';
    if (els.cloudLogList) els.cloudLogList.textContent = '';
    if (els.cloudViewport) els.cloudViewport.classList.remove('is-dragging');
    if (els.cloudLog) els.cloudLog.hidden = true;
    if (els.cloudModeTalk) { /* keep mode */ }
    c.logOpen = false;
    c.sitting = null;
    c.vehicle = null;
    c.accessories = [];
    c.panel = null;
    c.panelBusy = false;
    c.prompt = null;
    c.promptKey = '';
    c.floorSwitching = false;
    // v4.1.0: 화면을 떠나면 근무·도박장 상태 초기화 (서버는 cloud-leave에서 자동 취소·환불)
    c.work = null;
    c.workFinishing = false;
    c.casino = null;
    c.casinoSpinAnim = null;
    c.casinoSpinAnimSpin = null;
    c.roulette3dSpin = null;
    resetCloudFightState();
    updateCloudWorkStatus();
    if (els.cloudPanel) els.cloudPanel.hidden = true;
    if (els.cloudFullmap) els.cloudFullmap.hidden = true;
    if (els.cloudMinimap) els.cloudMinimap.setAttribute('aria-expanded', 'false');
    c.mapBuilt = false;
    c.mapFloor = 0;
    c.zoneId = '';
    c.zoneName = '';
    c.lastMapUpdate = 0;
    cloudMapPeerDots.mini.clear();
    cloudMapPeerDots.full.clear();
    if (els.cloudPrompt) els.cloudPrompt.hidden = true;
    if (els.cloudWorkFx) { els.cloudWorkFx.hidden = true; els.cloudWorkFx.classList.remove('show'); }
    if (els.cloudLogToggle) els.cloudLogToggle.setAttribute('aria-pressed', 'false');
    if (els.cloudView) els.cloudView.hidden = true;
    if (els.cloudJoinHint) els.cloudJoinHint.hidden = true;
    if (els.cloudAvatarModal) els.cloudAvatarModal.hidden = true;
    disposeCloudPreview();
    cloudAvatarDraft = null;
    hideCloudStatus();
    hideCloud3DRetry();
    if (els.app) els.app.classList.remove('cloud-mode');
    if (els.cloudCount) els.cloudCount.textContent = '0명 이 층에 있는 중';
    if (!opts.keepNotify) ensureNotifySocket();
  }

  async function openCloudSpace() {
    const c = state.cloud;
    if (c.open) return;
    if (state.joined || state.joining) leaveChat(false);
    c.open = true;
    closeNotifySocket();
    if (els.app) els.app.classList.add('cloud-mode');
    els.cloudView.hidden = false;
    els.cloudPopover.hidden = true;
    c.rebuildCount = 0;
    c.lostSince = 0;
    buildCloudSky();
    buildCloudPlaces();
    bindCloudKeys();
    bindCloudFightUi();
    bindCloudPointer();
    await ensureCloudAvatarLoaded();
    if (!c.open) return;
    ensureCloudCatalog().catch(() => {});
    ensureCloudCitizen().catch(() => {});
    updateCloudHud();
    // v3.8: Three.js 구름 마을(WebGL) 우선 — 불가 환경(jsdom 등)은 기존 2D 월드로 폴백
    if (!c.mode3d) {
      if (els.cloudJoinHint) els.cloudJoinHint.hidden = false;
      if (els.cloudJoinHintText) els.cloudJoinHintText.textContent = '구름 마을을 불러오는 중…';
      const world = await ensureCloud3D();
      if (!c.open) return;
      if (world) {
        cloudPromoteTo3D(world);
      } else {
        // v4.0.1: WebGL을 지금 쓸 수 없어도 2D 지도(장소·아바타)로 계속하고, 다시 시도 버튼을 보여 줍니다.
        buildCloudPlaces();
        renderCloudPlacesForFloor(c.floor || 1);
        showCloud3DRetry();
      }
    }
    connectCloud();
    window.requestAnimationFrame(() => { if (c.open) cloudLayout(); });
  }

  function connectCloud() {
    const c = state.cloud;
    if (!c.open) return;
    window.clearTimeout(c.reconnectTimer);
    closeCloudSocket();
    let ws;
    try {
      ws = new WebSocket(wsUrl());
    } catch (_) {
      showCloudStatus('연결할 수 없어요. 잠시 후 다시 시도해 주세요.', true);
      return;
    }
    c.ws = ws;
    c.joining = true;
    c.joined = false;
    if (els.cloudJoinHint) els.cloudJoinHint.hidden = false;
    if (els.cloudJoinHintText) els.cloudJoinHintText.textContent = '구름 위로 올라가는 중…';
    hideCloudStatus();

    const joinTimer = window.setTimeout(() => {
      if (c.ws !== ws || c.joined) return;
      c.joining = false;
      if (els.cloudJoinHint) els.cloudJoinHint.hidden = true;
      showCloudStatus('서버 응답이 없어요.', true);
    }, 12000);

    ws.onopen = () => {
      if (c.ws !== ws) return;
      try {
        ws.send(JSON.stringify({ type: 'cloud-join', nickname: nicknameForJoin(), cloudAvatar: c.avatar || null }));
      } catch (_) {}
    };
    ws.onmessage = (event) => {
      if (c.ws !== ws) return;
      if (!pageAlive()) return;
      let msg;
      try { msg = JSON.parse(event.data); } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;
      handleCloudMessage(ws, joinTimer, msg);
    };
    ws.onerror = () => {};
    ws.onclose = () => {
      window.clearTimeout(joinTimer);
      if (c.ws !== ws) return;
      c.ws = null;
      c.joining = false;
      const wasJoined = c.joined;
      c.joined = false;
      if (els.cloudJoinHint) els.cloudJoinHint.hidden = true;
      if (!c.open) return;
      if (c.rejectedAt && Date.now() - c.rejectedAt < 5000) return; // rejected join: do not loop
      if (wasJoined) showCloudStatus('구름 공간 연결이 끊어졌어요.', true);
      else showCloudStatus('연결이 끊어졌어요. 다시 연결하는 중…', false);
      window.clearTimeout(c.reconnectTimer);
      c.reconnectTimer = window.setTimeout(() => { if (c.open && !c.ws) connectCloud(); }, 2600);
    };
  }

  function handleCloudMessage(ws, joinTimer, msg) {
    const c = state.cloud;
    switch (msg.type) {
      case 'cloud-joined': {
        window.clearTimeout(joinTimer);
        c.joining = false;
        c.joined = true;
        c.rejectedAt = 0;
        if (els.cloudJoinHint) els.cloudJoinHint.hidden = true;
        hideCloudStatus();
        const you = msg.you || {};
        c.floor = Number(msg.floor) || Number(you.floor) || 1;
        c.floorInfo = msg.floorInfo || null;
        c.house = null;
        c.lastEnergySyncAt = Date.now();
        c.localEnergyAt = Date.now();
        c.tier = Number(you.tier) || 1;
        c.sitting = null;
        c.hp = CLOUD_FIGHT.hpMax;
        c.koUntil = 0;
        c.vehicle = you.vehicle || null;
        c.accessories = Array.isArray(you.accessories) ? you.accessories.slice() : [];
        c.weapon = you.weapon || null;
        c.skin = you.skin || null;
        c.role = msg.role || you.role || null;
        c.roleLabel = msg.roleLabel || '';
        c.vaults = Array.isArray(msg.vaults) ? msg.vaults : null;
        if (msg.citizen) {
          c.citizen = msg.citizen;
          c.citizenGuest = Boolean(msg.citizen.guest);
          c.tier = Number(msg.citizen.tier) || c.tier;
          if (!c.citizenGuest) {
            c.vehicle = (msg.citizen.equipped && msg.citizen.equipped.vehicle) || null;
            c.accessories = (msg.citizen.equipped && Array.isArray(msg.citizen.equipped.accessories)) ? msg.citizen.equipped.accessories.slice() : [];
            c.weapon = (msg.citizen.equipped && msg.citizen.equipped.weapon) || null;
            c.skin = (msg.citizen.equipped && msg.citizen.equipped.skin) || null;
          }
        }
        c.you = {
          id: you.id,
          nickname: you.nickname || '손님',
          cloudAvatar: you.cloudAvatar ? cloudNormalizeAvatar(you.cloudAvatar) : null,
          x: Number(you.x) || 3000,
          y: Number(you.y) || 1900,
          floor: c.floor, tier: c.tier,
          sitting: null, vehicle: c.vehicle, accessories: c.accessories.slice(), weapon: c.weapon, skin: c.skin, role: c.role
        };
        if (you.account) {
          const hadAccount = Boolean(state.account);
          state.account = you.account;
          applyAccountHeader();
          updatePushUi();
          if (!hadAccount) window.setTimeout(() => { autoEnablePushForLogin().catch(() => {}); }, 0);
        }
        if (c.three) {
          try {
            if (typeof c.three.setFloor === 'function') c.three.setFloor(c.floor);
            if (typeof c.three.setVaults === 'function') c.three.setVaults(c.floor === 6 ? (c.vaults || []) : []);
          } catch (_) {}
        }
        if (els.cloudJoystick) els.cloudJoystick.hidden = false;
        if (els.cloudJumpBtn) els.cloudJumpBtn.hidden = false;
        if (els.cloudHotbar) els.cloudHotbar.hidden = false;
        if (c.floor === 6) refreshCloudVaults();
        if (!c.mode3d) { buildCloudPlaces(); renderCloudPlacesForFloor(c.floor); }
        c.myPos.x = c.you.x;
        c.myPos.y = c.you.y;
        c.myTarget = null;
        c.lastSent.x = c.myPos.x;
        c.lastSent.y = c.myPos.y;
        c.participants.clear();
        const list = Array.isArray(msg.participants) ? msg.participants : [];
        for (const p of list) {
          if (p && p.id) c.participants.set(p.id, makeCloudParticipant(p));
        }
        if (!c.participants.has(c.you.id)) {
          c.participants.set(c.you.id, makeCloudParticipant({ id: c.you.id, nickname: c.you.nickname, cloudAvatar: c.you.cloudAvatar, x: c.you.x, y: c.you.y, floor: c.floor, tier: c.tier, vehicle: c.vehicle, accessories: c.accessories, weapon: c.weapon, skin: c.skin, role: c.role, hp: you.hp != null ? you.hp : CLOUD_FIGHT.hpMax, ko: false }));
        } else {
          const meP = c.participants.get(c.you.id);
          meP.vehicle = c.vehicle; meP.accessories = c.accessories.slice(); meP.weapon = c.weapon; meP.tier = c.tier; meP.floor = c.floor;
        }
        renderCloudParticipants();
        for (const record of c.bubbles.values()) window.clearTimeout(record.timer);
        c.bubbles.clear();
        c.log = [];
        if (Array.isArray(msg.recent)) {
          for (const b of msg.recent) addCloudBubble(b, { fromHistory: true });
        }
        renderCloudLog();
        updateCloudCount(msg.count != null ? msg.count : c.participants.size);
        cloudLayout();
        c.view.panX = 0;
        c.view.panY = 0;
        c.view.cx = c.myPos.x;
        c.view.cy = c.myPos.y;
        clampCloudCamera(true);
        applyCloudCamera();
        // v4.1.0: 도박장 상태 · 진행 중인 근무 복원
        c.casino = msg.casino || null;
        c.casinoResult = c.casino ? c.casino.lastResult : null;
        c.casinoSpinAnim = null;
        c.work = null;
        if (msg.you && msg.you.work) setMyWorkSession(msg.you.work, Date.parse(msg.serverTime) || Date.now());
        refreshCloudWork();
        updateCloudHud();
        updateCloudPrompt(true);
        startCloudLoop();
        break;
      }
      case 'cloud-floor-ok': {
        applyCloudFloorChange(Number(msg.floor) || 1, msg);
        break;
      }
      case 'cloud-attack': {
        handleCloudAttackEvent(msg);
        break;
      }
      case 'cloud-ko': {
        handleCloudKoEvent(msg);
        break;
      }
      case 'cloud-hp': {
        handleCloudHpEvent(msg);
        break;
      }
      case 'cloud-citizen': {
        if (msg.citizen) applyCitizenSnapshot(msg.citizen);
        break;
      }
      case 'cloud-energy': {
        // v4.3.0: 서버 권위 자연 기운 회복 (5초마다 +1) — HUD 기운 바를 새로고침 없이 갱신
        if (msg.energy != null) {
          c.citizen = c.citizen || cloudDefaultCitizen();
          c.citizen.energy = Math.max(0, Math.min(Number(c.citizen.maxEnergy) || 100, Math.floor(Number(msg.energy) || 0)));
          if (msg.energyRegenAt) c.citizen.energyRegenAt = Number(msg.energyRegenAt);
          updateCloudHud();
          if (c.panel && (c.panel.kind === 'work' || c.panel.kind === 'inventory')) rerenderPanel();
        }
        break;
      }
      case 'cloud-work': {
        // v4.1.0: 같은 층 참가자의 근무 상태(타이핑 모션 · 업무 중 배지) 동기화
        const p = msg.id ? c.participants.get(msg.id) : null;
        if (p) p.work = msg.work || null;
        if (msg.id && cloudIsMe(msg.id) && !msg.work && c.work) setMyWorkSession(null);
        if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
        break;
      }
      case 'cloud-casino-state': {
        c.casino = msg.state || null;
        if (c.panel && c.panel.kind === 'casino' && !c.casinoSpinAnim) renderCityPanel();
        break;
      }
      case 'cloud-casino-spin': {
        if (msg.state) c.casino = msg.state;
        const spin = msg.spin || (msg.state && msg.state.spin) || null;
        c.casinoSpinAnim = null;
        if (spin) startCasinoSpin(spin);
        break;
      }
      case 'cloud-casino-end': {
        if (msg.state) c.casino = msg.state;
        c.casinoResult = msg.result || (msg.state && msg.state.lastResult) || null;
        c.casinoSpinAnim = null;
        if (c.casinoResult) {
          const mine = c.you && c.casinoResult.winnerId === c.you.id;
          showToast(mine ? `돌림판 승리! +${formatWon(c.casinoResult.total)}을(를) 땄어요!` : `돌림판 결과: ${c.casinoResult.winnerNickname}님이 ${formatWon(c.casinoResult.total)}을(를) 가져갔어요.`);
        }
        if (c.panel && c.panel.kind === 'casino') renderCityPanel();
        break;
      }
      case 'cloud-pose': {
        const p = c.participants.get(msg.id);
        if (p) {
          p.sitting = msg.sitting || null;
          if (msg.sitting) { p.x = msg.sitting.x; p.y = msg.sitting.y; p.dx = msg.sitting.x; p.dy = msg.sitting.y; }
          if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
        }
        break;
      }
      case 'cloud-equip': {
        if (msg.id) {
          const p = c.participants.get(msg.id);
          if (p) {
            p.accessories = Array.isArray(msg.accessories) ? msg.accessories.slice() : [];
            p.vehicle = msg.vehicle || null;
            if (msg.weapon !== undefined) p.weapon = msg.weapon || null;
            if (msg.skin !== undefined) p.skin = msg.skin || null;
            renderCloudParticipantArt(p);
            if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
          }
          if (cloudIsMe(msg.id)) {
            c.accessories = Array.isArray(msg.accessories) ? msg.accessories.slice() : [];
            c.vehicle = msg.vehicle || null;
            if (msg.weapon !== undefined) c.weapon = msg.weapon || null;
            if (msg.skin !== undefined) c.skin = msg.skin || null;
            if (c.you) { c.you.accessories = c.accessories.slice(); c.you.vehicle = c.vehicle; c.you.weapon = c.weapon; c.you.skin = c.skin; }
            if (c.citizen && c.citizen.equipped) {
              c.citizen.equipped.accessories = c.accessories.slice();
              c.citizen.equipped.vehicle = c.vehicle;
              if (msg.weapon !== undefined) c.citizen.equipped.weapon = c.weapon;
              if (msg.skin !== undefined) c.citizen.equipped.skin = c.skin;
            }
            updateCloudHud();
            renderCloudHotbar();
          }
          if (c.popoverId === msg.id) renderCloudPopoverContent();
        }
        break;
      }
      case 'cloud-face': {
        if (msg.id) {
          const p = c.participants.get(msg.id);
          if (p) p.yaw = Number(msg.yaw);
          if (c.three && typeof c.three.setFacing === 'function') c.three.setFacing(msg.id, Number(msg.yaw));
        }
        break;
      }
      case 'cloud-jump': {
        if (msg.id) {
          const p = c.participants.get(msg.id);
          if (p) p.jumpAt = (window.performance && performance.now) ? performance.now() : Date.now();
          if (c.three && typeof c.three.startJump === 'function') c.three.startJump(msg.id);
        }
        break;
      }
      case 'cloud-vault-state': {
        c.vaults = Array.isArray(msg.vaults) ? msg.vaults : [];
        syncCloudVaultsTo3D();
        if (c.panel && c.panel.kind === 'vault') renderCityPanel();
        break;
      }
      case 'cloud-vault-hit': {
        handleCloudVaultHitEvent(msg);
        break;
      }
      case 'cloud-vault-robbed': {
        handleCloudVaultRobbedEvent(msg);
        break;
      }
      case 'cloud-vault-open-ok': {
        if (msg.vault) { c.vaults = (c.vaults || []).map((v) => (v.ownerId === msg.ownerId ? msg.vault : v)); syncCloudVaultsTo3D(); }
        showToast(msg.text || `금고를 열어 ${formatWon(msg.amount || 0)}을(를) 가져갔어요!`);
        if (c.panel && c.panel.kind === 'vault') renderCityPanel();
        break;
      }
      case 'cloud-market': {
        cloudApplyMarkets(msg.markets);
        break;
      }
      // v5.0.0: 탈것 내구도 · PvP 5% 약탈 · 닥터 둠 · 지상 · 클래시 로얄 · 송금
      case 'cloud-vehicle-hit': { handleCloudVehicleHit(msg); break; }
      case 'cloud-vehicle-destroyed': { handleCloudVehicleDestroyed(msg); break; }
      case 'cloud-vehicle-state': { handleCloudVehicleState(msg); break; }
      case 'cloud-pvp-loot': { handleCloudPvpLoot(msg); break; }
      case 'cloud-doom-hit': { handleCloudDoomHit(msg); break; }
      case 'cloud-doom-attack': { handleCloudDoomAttack(msg); break; }
      case 'cloud-doom-kill': { handleCloudDoomKill(msg); break; }
      case 'cloud-transfer': {
        if (msg.message) showToast(msg.message);
        ensureCloudCitizen(true);
        break;
      }
      case 'cloud-transfer-ok': {
        if (msg.citizen) applyCitizenSnapshot(msg.citizen);
        break;
      }
      case 'cloud-ground-joined': case 'cloud-ground-state': case 'cloud-ground-attack': case 'cloud-ground-move': case 'cloud-ground-left': case 'cloud-heaven-unlocked': case 'cloud-ground-respawn': case 'cloud-ground-peer-joined': {
        handleCloudGroundEvent(msg);
        break;
      }
      case 'cloud-royale-waiting': { handleCloudRoyaleWaiting(msg); break; }
      case 'cloud-royale-start': { handleCloudRoyaleStart(msg); break; }
      case 'cloud-royale-action': { handleCloudRoyaleAction(msg); break; }
      case 'cloud-royale-end': { handleCloudRoyaleEnd(msg); break; }
      case 'cloud-royale-left': { break; }
      case 'cloud-attack-ack': { break; }
      case 'cloud-house-entered': {
        handleCloudHouseEntered(msg);
        break;
      }
      case 'cloud-house-move': {
        const hp = c.participants.get(msg.id);
        if (hp) { hp.x = Number(msg.x) || hp.x; hp.y = Number(msg.y) || hp.y; }
        break;
      }
      case 'cloud-house-peer-joined': {
        if (msg.participant && msg.participant.id) {
          c.participants.set(msg.participant.id, makeCloudParticipant(msg.participant));
          renderCloudParticipants();
          if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
        }
        break;
      }
      case 'cloud-house-peer-left': {
        if (msg.id) {
          const hp = c.participants.get(msg.id);
          if (hp) {
            if (c.popoverId === msg.id) closeCloudPopover();
            if (hp.el) hp.el.remove();
            c.participants.delete(msg.id);
            if (c.three) { try { c.three.removeAvatar(msg.id); } catch (_) {} }
          }
        }
        break;
      }
      case 'cloud-house-denied': {
        handleCloudHouseDenied(msg);
        break;
      }
      case 'cloud-house-kicked': {
        showCloudFightBanner(msg.message || '집 주인이 내보내서 집 밖으로 나왔어요.');
        showToast(msg.message || '집 주인이 내보내서 집 밖으로 나왔어요.');
        break;
      }
      case 'cloud-house-left': {
        c.house = null;
        refreshCloudHouse();
        break;
      }
      case 'cloud-house-invite': {
        showToast(msg.message || '집에 초대받았어요!');
        showCloudFightBanner(msg.message || '집에 초대받았어요!');
        refreshCloudHouse();
        break;
      }
      case 'cloud-house-uninvited': {
        showToast(msg.message || '집 주인이 초대를 취소했어요.');
        refreshCloudHouse();
        break;
      }
      case 'cloud-tier': {
        if (msg.id && cloudIsMe(msg.id)) {
          c.tier = Number(msg.tier) || c.tier;
          if (c.citizen) c.citizen.tier = c.tier;
          updateCloudHud();
        }
        break;
      }
      case 'cloud-peer-joined': {
        if (msg.participant && msg.participant.id) {
          c.participants.set(msg.participant.id, makeCloudParticipant(msg.participant));
          renderCloudParticipants();
        }
        updateCloudCount(msg.count != null ? msg.count : c.participants.size);
        break;
      }
      case 'cloud-move': {
        const p = c.participants.get(msg.id);
        if (p) {
          p.x = Number(msg.x) || p.x;
          p.y = Number(msg.y) || p.y;
        }
        break;
      }
      case 'cloud-say': {
        if (msg.bubble) addCloudBubble(msg.bubble);
        break;
      }
      case 'cloud-avatar': {
        if (msg.id && msg.cloudAvatar) {
          const p = c.participants.get(msg.id);
          if (p) {
            p.cloudAvatar = cloudNormalizeAvatar(msg.cloudAvatar);
            renderCloudParticipantArt(p);
          }
          if (c.popoverId === msg.id) renderCloudPopoverContent();
          if (state.navTab === 'friends') renderFriends();
        }
        break;
      }
      case 'cloud-avatar-saved': {
        if (msg.cloudAvatar) {
          c.avatar = cloudNormalizeAvatar(msg.cloudAvatar);
          if (c.you) {
            c.you.cloudAvatar = c.avatar;
            const me = c.participants.get(c.you.id);
            if (me) {
              me.cloudAvatar = c.avatar;
              renderCloudParticipantArt(me);
            }
          }
        }
        break;
      }
      case 'cloud-left': {
        // Ignore a stale leave event carrying my own id (e.g. an older socket closing after reload).
        if (c.you && msg.id === c.you.id) {
          updateCloudCount(msg.count != null ? msg.count : c.participants.size);
          break;
        }
        if (msg.id) {
          const p = c.participants.get(msg.id);
          if (p) {
            if (c.popoverId === msg.id) closeCloudPopover();
            if (p.bubbleEl && p.bubbleEl.record) removeCloudBubble(p.bubbleEl.record.id, { keepLog: true });
            if (p.el) p.el.remove();
            c.participants.delete(msg.id);
            if (c.three) { try { c.three.removeAvatar(msg.id); } catch (_) {} }
          }
        }
        updateCloudCount(msg.count != null ? msg.count : c.participants.size);
        break;
      }
      case 'cloud-invite-sent': {
        c.lastInviteResult = msg;
        if (!msg.ok && msg.code !== 'invalid_invite') showToast('초대를 보내지 못했어요.');
        break;
      }
      case 'cloud-invite': {
        handleCloudInviteReceived(msg);
        break;
      }
      case 'cloud-error': {
        const text = msg.message || '구름 공간에 문제가 생겼어요.';
        c.lastError = { code: msg.code || '', message: text, at: Date.now() };
        if (c.joining) {
          c.joining = false;
          c.rejectedAt = Date.now();
          window.clearTimeout(joinTimer);
          if (els.cloudJoinHint) els.cloudJoinHint.hidden = true;
          showCloudStatus(text, true);
          showToast(text);
          closeCloudSocket();
        } else {
          showToast(text);
        }
        break;
      }
      default:
        break;
    }
  }

  function setCloudMode(mode) {
    const c = state.cloud;
    c.mode = mode === 'think' ? 'think' : 'talk';
    const think = c.mode === 'think';
    if (els.cloudModeTalk) {
      els.cloudModeTalk.classList.toggle('active', !think);
      els.cloudModeTalk.setAttribute('aria-checked', think ? 'false' : 'true');
    }
    if (els.cloudModeThink) {
      els.cloudModeThink.classList.toggle('active', think);
      els.cloudModeThink.classList.toggle('think-mode', think);
      els.cloudModeThink.setAttribute('aria-checked', think ? 'true' : 'false');
    }
    if (els.cloudInput) {
      els.cloudInput.placeholder = think ? '혼자 중얼거릴 말을 적어 보세요… (생각 풍선으로 살며시 떠요)' : '가까이 있는 사람에게 말을 걸어 보세요…';
    }
    if (els.cloudComposerHint) {
      els.cloudComposerHint.textContent = think
        ? '혼잣말은 아바타 위에 몽글몽글한 생각 풍선으로 떠 있다가 잠시 뒤 서서히 사라져요'
        : '가까울수록 또렷하게 들려요 · 멀어지면 작고 흐려져요 · 반경 밖이면 ··· 로 들려요 · 드래그 회전, 휠 줌, 클릭/터치·WASD 이동';
    }
  }

  function autoGrowCloudInput() {
    const input = els.cloudInput;
    if (!input) return;
    input.style.height = 'auto';
    const measured = Number(input.scrollHeight) || 0;
    const next = Math.min(Math.max(measured, 32), 84);
    input.style.height = `${next}px`;
  }

  function sendCloudMessage() {
    const c = state.cloud;
    const input = els.cloudInput;
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    if (!c.joined || !c.ws || c.ws.readyState !== WebSocket.OPEN) {
      showToast('구름 공간에 연결되는 중이에요. 잠시만 기다려 주세요.');
      return;
    }
    if (text.length > 200) {
      showToast('메시지는 200자 이하로 입력해 주세요.');
      return;
    }
    try { c.ws.send(JSON.stringify({ type: 'cloud-say', mode: c.mode, text })); } catch (_) { return; }
    input.value = '';
    autoGrowCloudInput();
    try { input.focus(); } catch (_) {}
  }

  function recenterCloudCamera() {
    const c = state.cloud;
    if (c.mode3d && c.three) {
      c.three.recenter(); // 3D: 기본 Orbit 각도·줌·내 위치로 부드럽게 복귀
      return;
    }
    c.view.panX = 0;
    c.view.panY = 0;
    if (c.you) {
      c.view.cx = c.myPos.x;
      c.view.cy = c.myPos.y;
    }
    clampCloudCamera(true);
    applyCloudCamera();
  }

  // =========================================================================
  // v4.0 · 구름 도시 생활 — HUD · 엘리베이터(층 이동) · 좌석 앉기 · 상점 · 일터(운) · 차량 · 내 집
  // =========================================================================
  const CLOUD_FLOORS_FALLBACK = [
    { floor: 1, name: '1층 · 구름 광장', payMult: 1.0, unlockAt: 0 },
    { floor: 2, name: '2층 · 민트 가든', payMult: 1.5, unlockAt: 100000 },
    { floor: 3, name: '3층 · 노을 타운', payMult: 2.2, unlockAt: 400000 },
    { floor: 4, name: '4층 · 로즈 힐', payMult: 3.0, unlockAt: 1500000 },
    { floor: 5, name: '5층 · 별빛 스카이', payMult: 4.2, unlockAt: 5000000 },
    { floor: 6, name: '6층 · 천상 궁전', payMult: 6.0, unlockAt: 100000, minTier: 2 },
    { floor: 7, name: '7층 · 클래시 아레나', payMult: 6.0, unlockAt: 100000, minTier: 2, kind: 'royale' },
    { floor: 8, name: '8층 · 닥터 둠의 성', payMult: 6.0, unlockAt: 400000, minTier: 3, kind: 'doom' }
  ];
  const CLOUD_ITEM_KIND_LABEL = { food: '음식', cafe: '카페', mart: '마트', accessory: '악세서리', vehicle: '자동차', home: '집', weapon: '무기', skin: '스킨', collectible: '수집품' };
  const CLOUD_PANEL_TITLES = {
    restaurant: '구름 식당', cafe: '구름 카페', mart: '구름 마트', accessory: '악세서리 상점',
    dealer: '자동차 전시장', housing: '주거 단지 · 내 집', work: '구름 일터 · 근무',
    inventory: '내 가방 · 자산', elevator: '엘리베이터 · 층 이동', info: '구름 도시 안내', casino: '구름 도박장 · 돌림판',
    weapon: '무기 매장',
    sky_dining: '천상 레스토랑', sky_boutique: '천상 부티크 · 스킨', sky_housing: '천상 주거 · 초호화 저택',
    coin: '구름 코인 거래소', vault: '귀족 금고 · 경찰',
    gacha: '천상 뽑기 성 · 1회 500,000원'
  };

  function cloudDefaultCitizen() {
    return {
      accountId: null, guest: true, coins: 0, totalEarned: 0, tier: 1, tierLabel: '1층 새내기', maxTier: 5, maxFloor: 8,
      currentFloor: 1, energy: 100, maxEnergy: 100, owned: [], holdings: {}, holdingsValue: 0,
      equipped: { accessories: [], vehicle: null, home: null, weapon: null, skin: null, weaponLevels: {}, buffs: { workMult: 1, workUses: 0, charm: 0, charmUses: 0 } },
      ground: { credits: 0, kills: 0, spiderKills: 0, weaponLevel: 1, heavenUnlocked: false },
      nextTierAt: 100000, canTierUp: false, thresholds: [100000, 400000, 1500000, 5000000], unlockedFloors: [1], workSession: null
    };
  }
  function cloudCitizen() { return state.cloud.citizen || cloudDefaultCitizen(); }
  // v5.0.1: 관리자(role === 'admin')는 구름 도시에서 돈 무제한 — 잔액 검사·원 부족 비활성화를 건너뛰고 HUD 에 ∞ 무제한 배지 표시
  function cloudAdminUnlimited() {
    const c = state.cloud;
    const cit = c.citizen;
    return Boolean(isAdmin() || (cit && (cit.isAdmin || cit.adminUnlimited)));
  }
  function cloudCoinsText(cit) {
    return cloudAdminUnlimited() ? '∞ (무제한)' : formatWon(cit ? cit.coins : 0);
  }
  function cloudFloorList() {
    const cat = state.cloud.catalog;
    return (cat && Array.isArray(cat.floors) && cat.floors.length) ? cat.floors : CLOUD_FLOORS_FALLBACK;
  }
  function cloudFloorLabel(n) {
    const f = cloudFloorList().find((x) => Number(x.floor) === Number(n));
    return f ? f.name : `${n}층`;
  }
  function cloudOwnedQty(itemId) {
    const entry = (cloudCitizen().owned || []).find((e) => e.id === itemId);
    return entry ? Number(entry.qty) || 0 : 0;
  }
  function cloudItemById(id) {
    const cat = state.cloud.catalog;
    return (cat && Array.isArray(cat.items)) ? cat.items.find((i) => i.id === id) || null : null;
  }

  function applyCitizenSnapshot(cit) {
    const c = state.cloud;
    if (!cit) return;
    c.citizen = cit;
    c.citizenGuest = Boolean(cit.guest);
    c.tier = Number(cit.tier) || 1;
    if (cit.equipped) {
      c.vehicle = cit.equipped.vehicle || null;
      c.accessories = Array.isArray(cit.equipped.accessories) ? cit.equipped.accessories.slice() : [];
      c.weapon = cit.equipped.weapon || null;
      c.skin = cit.equipped.skin || null;
      c.weaponLevels = cit.equipped.weaponLevels ? { ...cit.equipped.weaponLevels } : {};
      if (c.vehicleDown && Date.now() >= (c.vehicleDownUntil || 0)) { c.vehicleDown = false; c.vehicleDownUntil = 0; }
      if (c.you) { c.you.vehicle = c.vehicle; c.you.accessories = c.accessories.slice(); c.you.weapon = c.weapon; c.you.skin = c.skin; c.you.tier = c.tier; }
      const me = c.you ? c.participants.get(c.you.id) : null;
      if (me) { me.vehicle = c.vehicle; me.accessories = c.accessories.slice(); me.weapon = c.weapon; me.skin = c.skin; me.tier = c.tier; renderCloudParticipantArt(me); }
      if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
    }
    if (cit.ground) { c.groundState = cit.ground; }
    updateCloudHud();
    renderCloudHotbar();
    syncCloudFpsMode();
    if (c.panel) renderCityPanel();
  }

  async function ensureCloudCatalog() {
    const c = state.cloud;
    if (c.catalog) return c.catalog;
    try {
      const res = await authFetch('/api/cloud/catalog', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok && data.catalog) c.catalog = data.catalog;
    } catch (_) { /* offline */ }
    return c.catalog;
  }

  async function ensureCloudCitizen(force) {
    const c = state.cloud;
    if (c.citizen && !force) return c.citizen;
    try {
      const res = await authFetch('/api/cloud/citizen', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok && data.citizen) {
        c.citizen = data.citizen;
        c.citizenGuest = Boolean(data.guest);
        c.tier = Number(data.citizen.tier) || c.tier;
        if (data.citizen.equipped) {
          c.vehicle = data.citizen.equipped.vehicle || null;
          c.accessories = Array.isArray(data.citizen.equipped.accessories) ? data.citizen.equipped.accessories.slice() : [];
          c.weapon = data.citizen.equipped.weapon || null;
          c.skin = data.citizen.equipped.skin || null;
          if (c.you) { c.you.vehicle = c.vehicle; c.you.accessories = c.accessories.slice(); c.you.weapon = c.weapon; c.you.skin = c.skin; }
        }
      }
    } catch (_) { /* keep */ }
    if (!c.citizen) c.citizen = cloudDefaultCitizen();
    updateCloudHud();
    return c.citizen;
  }

  function updateCloudHud() {
    const c = state.cloud;
    const cit = cloudCitizen();
    const adminUnlim = cloudAdminUnlimited();
    if (els.cloudCoins) els.cloudCoins.textContent = adminUnlim ? '∞' : formatWon(cit.coins);
    if (els.cloudCoinsBadge) {
      els.cloudCoinsBadge.hidden = !adminUnlim;
      els.cloudCoinsBadge.textContent = adminUnlim ? '무제한' : '';
    }
    if (els.cloudTier) {
      const next = cit.nextTierAt;
      els.cloudTier.textContent = cit.tierLabel || `${cit.tier}층`;
      els.cloudTier.title = cit.tier >= 5 ? '최고 계급이에요' : `다음 승급: 누적 수익 ${next ? formatWon(next) : '?'} (지금 ${formatWon(cit.totalEarned)})`;
    }
    if (els.cloudEnergy) els.cloudEnergy.textContent = String(cit.energy == null ? 100 : cit.energy);
    if (els.cloudEnergyFill) els.cloudEnergyFill.style.width = `${Math.max(0, Math.min(100, Number(cit.energy) || 0))}%`;
    if (els.cloudTierUpBtn) {
      els.cloudTierUpBtn.hidden = !(c.joined && !c.citizenGuest && cit.canTierUp);
      if (cit.nextTierAt) els.cloudTierUpBtn.title = `${cit.tier + 1}층으로 승급할 수 있어요!`;
    }
    if (els.cloudLoginBtn) els.cloudLoginBtn.hidden = !(c.joined && c.citizenGuest);
    if (els.cloudInventoryBtn) {
      const count = (cit.owned || []).reduce((n, e) => n + (Number(e.qty) || 0), 0);
      els.cloudInventoryBtn.textContent = count ? `가방 ${count}` : '가방';
    }
    renderCloudFloorBar();
    if (els.cloudSubtitle) {
      const fi = c.floorInfo || cloudFloorList().find((x) => Number(x.floor) === c.floor);
      const nm = (fi && fi.name) || cloudFloorLabel(c.floor);
      const roleTxt = c.floor === 6 && c.role ? ` · ${c.role === 'noble' ? '귀족(금고 주인)' : '강도'}` : '';
      els.cloudSubtitle.textContent = c.floor === 6
        ? `${nm}${roleTxt} · 초고가 상점·코인 거래소·귀족 금고·뽑기 성`
        : c.floor === 7
          ? `${nm} · 클래시 로얄 미니게임 (프린세스 타워 2 + 킹 타워 1 · 엘릭서 · 4장 덱)`
          : c.floor === 8
            ? `${nm} · 무적 보스 닥터 둠 — 쓰러지면 잃는 것 없이 1층 귀환`
            : `${nm} · 일하고, 무기로 싸우고, 돌림판으로 돈을 뺏어요`;
    }
    renderCloudHotbar();
    // v4.0.2: 현재 층의 미니맵·확장 지도 갱신 + 미니맵을 HUD 바로 아래에 배치
    ensureCloudMapsForFloor();
    positionCloudMinimap();
  }

  function renderCloudFloorBar() {
    const c = state.cloud;
    const bar = els.cloudFloorBar;
    if (!bar) return;
    const floors = cloudFloorList();
    if (!bar.dataset.built) {
      bar.dataset.built = '1';
      bar.textContent = '';
      for (let n = 1; n <= 8; n += 1) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cloud-floor-btn';
        btn.dataset.floor = String(n);
        const num = document.createElement('span');
        num.className = 'cloud-floor-num';
        num.textContent = `${n}F`;
        const lock = document.createElement('span');
        lock.className = 'cloud-floor-lock';
        lock.setAttribute('aria-hidden', 'true');
        btn.appendChild(num);
        btn.appendChild(lock);
        btn.addEventListener('click', (event) => { event.stopPropagation(); requestCloudFloor(n); });
        bar.appendChild(btn);
      }
    }
    for (const btn of bar.querySelectorAll('.cloud-floor-btn')) {
      const n = Number(btn.dataset.floor);
      // v5.0.0: 6·7층은 2층 이상, 8층은 3층 이상 · 2~5층은 n <= tier
      const locked = !cloudCanEnterFloorClient(c.tier || 1, n);
      const active = n === c.floor;
      btn.classList.toggle('locked', locked);
      btn.classList.toggle('active', active);
      btn.classList.toggle('floor6', n === 6);
      btn.classList.toggle('floor7', n === 7);
      btn.classList.toggle('floor8', n === 8);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('aria-label', `${cloudFloorLabel(n)}${locked ? ' (잠김)' : ''}`);
      const f = floors.find((x) => Number(x.floor) === n);
      const minTier = cloudFloorMinTierClient(n);
      btn.title = n === 6
        ? (locked ? '6층 · 잠금 (2층 이상 입장 가능 · 2~4층 강도 / 5층 귀족)' : `${cloudFloorLabel(n)} · 2~4층 강도 / 5층 귀족(금고 주인) · 뽑기 성`)
        : n === 7
          ? (locked ? '7층 · 잠금 (2층 이상 입장 가능)' : '7층 · 클래시 아레나 — 클래시 로얄 미니게임')
          : n === 8
            ? (locked ? '8층 · 잠금 (3층 이상 입장 가능)' : '8층 · 닥터 둠의 성 — 무적 보스 닥터 둠')
            : (locked
              ? `${n}층 · 잠금 (${n}층 계급 필요 · 누적 수익 ${f && f.unlockAt ? formatWon(f.unlockAt) : '?'})`
              : `${cloudFloorLabel(n)}${f && f.payMult ? ` · 보상 ×${f.payMult}` : ''}`);
      if (minTier > 1 && locked) btn.title += ` · ${minTier}층 이상 필요`;
    }
    if (els.cloudRole) {
      const role = c.floor === 6 ? (c.role || (c.tier >= 5 ? 'noble' : c.tier >= 2 ? 'robber' : null)) : null;
      els.cloudRole.hidden = !role;
      if (role) {
        els.cloudRole.textContent = role === 'noble' ? '귀족 · 금고 주인' : '강도';
        els.cloudRole.dataset.role = role;
        els.cloudRole.title = role === 'noble' ? '6층 귀족(금고 주인): 자기 금고에 경찰을 배치하고 코인을 거래해요' : '6층 강도: 금고 경찰을 모두 물리치고 재산 20%를 약탈해요';
      } else {
        els.cloudRole.textContent = '';
        els.cloudRole.dataset.role = '';
      }
    }
  }

  async function requestCloudFloor(n) {
    const c = state.cloud;
    if (!c.open || !c.joined || c.floorSwitching) return;
    if (c.house) { showToast('집 안에서는 엘리베이터를 탈 수 없어요. 먼저 집 밖으로 나와 주세요.'); return; }
    if (n === c.floor) return;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (!cloudCanEnterFloorClient(c.tier || 1, n)) {
      const minTier = cloudFloorMinTierClient(n);
      if (minTier > 1) showToast(`${n}층은 ${minTier}층 이상부터 입장할 수 있어요.`);
      else { const f = cloudFloorList().find((x) => Number(x.floor) === n); showToast(`${n}층은 아직 잠겨 있어요. ${n}층 계급(누적 수익 ${f && f.unlockAt ? formatWon(f.unlockAt) : '?'})이 필요해요.`); }
      const btn = els.cloudFloorBar && els.cloudFloorBar.querySelector(`.cloud-floor-btn[data-floor="${n}"]`);
      if (btn) { btn.classList.add('shake'); window.setTimeout(() => btn.classList.remove('shake'), 450); }
      return;
    }
    c.floorSwitching = true;
    try {
      const res = await authFetch('/api/cloud/floor', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ floor: n })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.ok) {
        c.floorSwitching = false;
        showToast((data && data.error) || '층을 이동하지 못했어요.');
        return;
      }
      if (data.citizen) applyCitizenSnapshot(data.citizen);
      window.setTimeout(() => {
        if (state.cloud.floor !== n && state.cloud.floorSwitching) {
          applyCloudFloorChange(n, { participants: data.participants || [], count: data.count, floorInfo: data.floorInfo, role: data.role, vaults: data.vaults });
        } else {
          state.cloud.floorSwitching = false;
        }
      }, 1400);
    } catch (_) {
      c.floorSwitching = false;
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
  }

  function applyCloudFloorChange(floor, data) {
    const c = state.cloud;
    c.floorSwitching = false;
    if (!c.open) return;
    c.floor = floor;
    c.floorInfo = (data && data.floorInfo) || cloudFloorList().find((f) => Number(f.floor) === floor) || null;
    c.sitting = null;
    c.myTarget = null;
    c.keys.clear();
    // v4.1.0: 층을 옮기면 진행 중인 근무는 서버에서 취소됨 · 새 층의 돌림판 상태로 교체
    c.work = null;
    updateCloudWorkStatus();
    c.hp = CLOUD_FIGHT.hpMax;
    c.koUntil = 0;
    c.inArena = false;
    // v4.4.0: 6층 역할(강도/귀족) · 귀족 금고 목록 · 조이스틱 초기화
    c.house = null;
    c.role = (data && data.role) || (floor === 6 ? (c.tier >= 5 ? 'noble' : c.tier >= 2 ? 'robber' : null) : null);
    c.vaults = data && Array.isArray(data.vaults) ? data.vaults : null;
    c.myVault = null;
    c.vaultFocusSlot = null;
    c.joy = { x: 0, y: 0, active: false, pointerId: null };
    if (els.cloudJoystick) { els.cloudJoystick.hidden = false; const k = els.cloudJoystickKnob; if (k) k.style.transform = 'translate3d(0px, 0px, 0)'; }
    c.casino = (data && data.casino) || null;
    c.casinoResult = c.casino ? c.casino.lastResult : null;
    c.casinoSpinAnim = null;
    if (data && Number.isFinite(Number(data.x))) c.myPos.x = Number(data.x);
    if (data && Number.isFinite(Number(data.y))) c.myPos.y = Number(data.y);
    c.lastSent.x = c.myPos.x;
    c.lastSent.y = c.myPos.y;
    if (c.you) { c.you.floor = floor; c.you.x = c.myPos.x; c.you.y = c.myPos.y; }
    c.participants.clear();
    if (els.cloudAvatars) els.cloudAvatars.textContent = '';
    if (c.three) {
      try {
        c.three.setFloor(floor);
        c.three.clearAvatars();
        if (typeof c.three.setVaults === 'function') c.three.setVaults(floor === 6 ? (c.vaults || []) : []);
      } catch (_) {}
    }
    renderCloudPlacesForFloor(floor);
    const list = (data && Array.isArray(data.participants)) ? data.participants : [];
    for (const p of list) if (p && p.id) c.participants.set(p.id, makeCloudParticipant(p));
    if (c.you && !c.participants.has(c.you.id)) {
      c.participants.set(c.you.id, makeCloudParticipant({ id: c.you.id, nickname: c.you.nickname, cloudAvatar: c.you.cloudAvatar, x: c.myPos.x, y: c.myPos.y, floor, tier: c.tier, vehicle: c.vehicle, accessories: c.accessories, hp: c.hp, ko: false }));
    }
    for (const record of c.bubbles.values()) window.clearTimeout(record.timer);
    c.bubbles.clear();
    c.log = [];
    if (data && Array.isArray(data.recent)) for (const b of data.recent) addCloudBubble(b, { fromHistory: true });
    renderCloudLog();
    renderCloudParticipants();
    if (c.three) { c.three.setFocus(c.myPos.x, c.myPos.y); c.three.syncParticipants(cloudSnapshotParticipants()); }
    c.view.cx = c.myPos.x;
    c.view.cy = c.myPos.y;
    clampCloudCamera(true);
    applyCloudCamera();
    updateCloudCount(data && data.count != null ? data.count : c.participants.size);
    updateCloudHud();
    renderCloudHotbar();
    if (floor === 6) refreshCloudVaults();
    c.doom = (data && data.doom) || (floor === 8 ? { name: '닥터 둠', invincible: true, x: CLOUD_DOOM_SPOT.x, y: CLOUD_DOOM_SPOT.y } : null);
    syncCloudFpsMode();
    updateCloudFightHud(true);
    updateCloudPrompt(true);
    if (c.popoverId) closeCloudPopover();
    refreshCloudWork();
    if (floor === 7 && !c.royale.open) { showToast('7층 클래시 아레나 · 아레나 중앙의 클래시 로얄 시작대를 눌러 입장해요.'); }
    showToast(`${(c.floorInfo && c.floorInfo.name) || cloudFloorLabel(floor)}으로 이동했어요.`);
  }

  // ---- 좌석 앉기 / 일어나기 ----
  // v4.1.0: 업무용 의자(work0-chair-00 …)와 도박장 의자(casino-seat-0…5) 구분
  function cloudWorkChairInfo(seatId) {
    const m = /^work(\d)-chair-(\d)(\d)$/.exec(String(seatId || ''));
    if (!m) return null;
    const f = Math.max(1, Math.min(5, Number(state.cloud.floor) || 1));
    const slot = Number(m[1]);
    const ids = CLOUD_JOB_IDS[f] || CLOUD_JOB_IDS[1];
    const names = CLOUD_FLOOR_JOBS[f] || CLOUD_FLOOR_JOBS[1];
    return { slot, jobId: ids[slot] || null, jobName: names[slot] || '구름 일터', row: Number(m[2]), col: Number(m[3]) };
  }
  function isCloudWorkSeat(seatId) { return Boolean(cloudWorkChairInfo(seatId)); }
  function isCloudCasinoSeat(seatId) { return /^casino-seat-\d$/.test(String(seatId || '')); }
  function sitOnSeat(seat) {
    const c = state.cloud;
    if (!c.joined || !seat) return;
    if (c.sitting && c.sitting.seatId === seat.id) { standUpFromSeat(); return; }
    if (c.vehicle) exitCloudVehicle({ silent: true });
    c.myTarget = null;
    c.keys.clear();
    c.sitting = { seatId: seat.id, x: seat.x, y: seat.z, yaw: seat.yaw };
    c.myPos.x = seat.x;
    c.myPos.y = seat.z;
    c.lastSent.x = seat.x;
    c.lastSent.y = seat.z;
    const me = c.you ? c.participants.get(c.you.id) : null;
    if (me) { me.x = seat.x; me.y = seat.z; me.dx = seat.x; me.dy = seat.z; me.sitting = c.sitting; updateCloudParticipantDom(me); }
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-pose', sitting: c.sitting })); } catch (_) {}
    }
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
    updateCloudPrompt(true);
    // v4.1.0: 업무용 의자 → 근무 패널 / 도박장 의자 → 돌림판 패널
    if (seat.kind === 'office-chair' || isCloudWorkSeat(seat.id)) {
      const info = cloudWorkChairInfo(seat.id);
      if (info) openCityPanel('work', { job: info.jobId, jobName: info.jobName, seatId: seat.id });
    } else if (seat.kind === 'casino' || isCloudCasinoSeat(seat.id)) {
      openCityPanel('casino', { seatId: seat.id });
    }
  }
  function standUpFromSeat() {
    const c = state.cloud;
    if (!c.sitting) return;
    // v4.1.0: 근무 중에 일어나면 취소(미지급)
    if (c.work) cancelCloudWork({ silent: true });
    c.sitting = null;
    const me = c.you ? c.participants.get(c.you.id) : null;
    if (me) me.sitting = null;
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-pose', sitting: null })); } catch (_) {}
    }
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
    updateCloudPrompt(true);
    if (c.panel && (c.panel.kind === 'work' || c.panel.kind === 'casino')) rerenderPanel();
  }

  // ---- 근접 프롬프트 (앉기 / 시설 이용 / 일어나기) ----
  function cloudPromptState() {
    const c = state.cloud;
    if (!c.joined || !c.three) return null;
    if (c.sitting) return { kind: 'stand', actions: [] };
    const actions = [];
    const it = typeof c.three.nearestInteract === 'function' ? c.three.nearestInteract(c.myPos.x, c.myPos.y, CLOUD_INTERACT_NEAR) : null;
    if (it) {
      if (it.type === 'rest') {
        const home = cloudCitizen().equipped && cloudCitizen().equipped.home;
        if (home) actions.push({ kind: 'interact', label: '내 집에서 휴식하기', interact: it });
      } else {
        actions.push({ kind: 'interact', label: it.label || '이용하기', interact: it });
      }
    }
    const seat = typeof c.three.nearestSeat === 'function' ? c.three.nearestSeat(c.myPos.x, c.myPos.y, CLOUD_SEAT_NEAR) : null;
    if (seat) actions.push({ kind: 'seat', label: '앉기', seat });
    return { kind: 'actions', actions };
  }
  function updateCloudPrompt(force) {
    const c = state.cloud;
    const el = els.cloudPrompt;
    if (!el) return;
    const visible = c.joined && !c.panel;
    if (!visible) { if (!el.hidden) el.hidden = true; c.prompt = null; return; }
    const st = cloudPromptState();
    c.prompt = st;
    const key = !st ? '' : (st.kind === 'stand' ? 'stand' : st.actions.map((a) => (a.kind === 'interact' ? `i:${a.interact.type}:${a.interact.label || ''}:${a.interact.job || a.interact.shop || ''}` : `s:${a.seat.id}`)).join('|'));
    if (!force && key === c.promptKey) return;
    c.promptKey = key;
    el.textContent = '';
    if (!st || (st.kind === 'actions' && !st.actions.length)) { el.hidden = true; return; }
    el.hidden = false;
    const addBtn = (label, primary, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cloud-prompt-btn' + (primary ? ' primary' : '');
      b.textContent = label;
      b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
      el.appendChild(b);
    };
    if (st.kind === 'stand') { addBtn('일어나기 (이동키)', false, standUpFromSeat); return; }
    st.actions.forEach((a, i) => {
      if (a.kind === 'interact') addBtn(a.label, i === 0, () => handleCloudInteract(a.interact));
      else addBtn(a.label, false, () => sitOnSeat(a.seat));
    });
  }
  function triggerCloudPrompt() {
    const st = state.cloud.prompt;
    if (!st) return;
    if (st.kind === 'stand') { standUpFromSeat(); return; }
    const first = st.actions && st.actions[0];
    if (!first) return;
    if (first.kind === 'interact') handleCloudInteract(first.interact);
    else if (first.kind === 'seat') sitOnSeat(first.seat);
  }

  function handleCloudInteract(it) {
    if (!it) return;
    if (it.type === 'elevator') { openCityPanel('elevator'); return; }
    if (it.type === 'info') { openCityPanel('info'); return; }
    if (it.type === 'rest') { doCloudRest(); return; }
    if (it.type === 'work') { openCityPanel('work', { job: it.job, jobName: it.jobName, seatId: null }); return; }
    if (it.type === 'vault') {
      // v4.4.0: 6층 귀족 금고 문 → 금고 패널
      state.cloud.vaultFocusSlot = it.slot >= 0 ? it.slot : null;
      openCityPanel('vault', { slot: it.slot });
      refreshCloudVaults();
      refreshCloudMarkets();
      return;
    }
    if (it.type === 'house-exit') { exitCloudHouse(); return; }
    if (it.type === 'royale') { openCloudRoyale({ vsAI: true }); return; }
    if (it.type === 'shop') {
      openCityPanel(it.shop, it.shop === 'housing' ? { homeId: it.homeId } : null);
      if (it.shop === 'coin') refreshCloudMarkets();
      if (it.shop === 'sky_housing' || it.shop === 'housing') refreshCloudHouse();
      return;
    }
  }

  function needCloudLogin() {
    showToast('로그인하면 구름 도시에서 일하고 물건을 살 수 있어요.');
    try { openAuthModal('login'); } catch (_) {}
  }
  async function cloudApi(path, body) {
    try {
      const res = await authFetch(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body || {})
      });
      let json = null;
      try { json = await res.json(); } catch (_) {}
      return { ok: Boolean(res.ok && json && json.ok), status: res.status, json: json || {} };
    } catch (_) {
      return { ok: false, status: 0, json: { error: '서버에 연결할 수 없어요.' } };
    }
  }

  function mkEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  // ---- 시설 패널 ----
  function openCityPanel(kind, extra) {
    const c = state.cloud;
    if (!c.joined) return;
    c.panel = { kind, ...(extra || {}) };
    if (els.cloudPanel) els.cloudPanel.hidden = false;
    renderCityPanel();
    ensureCloudCatalog().then(() => { if (state.cloud.panel && state.cloud.panel.kind === kind) renderCityPanel(); });
    if (kind === 'coin') refreshCloudMarkets();
    if (kind === 'vault') refreshCloudVaults();
    if (kind === 'housing' || kind === 'sky_housing') refreshCloudHouse();
    updateCloudPrompt(true);
  }
  function closeCityPanel() {
    const c = state.cloud;
    c.panel = null;
    if (els.cloudPanel) els.cloudPanel.hidden = true;
    updateCloudPrompt(true);
  }

  function renderCityPanel() {
    const c = state.cloud;
    const panel = c.panel;
    if (!panel || !els.cloudPanelBody) return;
    const cit = cloudCitizen();
    const cat = c.catalog;
    const body = els.cloudPanelBody;
    if (els.cloudPanelTitle) els.cloudPanelTitle.textContent = CLOUD_PANEL_TITLES[panel.kind] || '구름 도시';
    body.textContent = '';
    const add = (el) => { body.appendChild(el); return el; };

    if (c.citizenGuest) {
      const notice = add(mkEl('div', 'cloud-panel-notice', '게스트로 구경 중이에요. 로그인하면 근무해서 원을 벌고 상점·자동차·집을 살 수 있어요.'));
      const lb = mkEl('button', 'btn primary small', '로그인 / 회원가입');
      lb.type = 'button';
      lb.addEventListener('click', () => needCloudLogin());
      notice.appendChild(lb);
      return;
    }

    if (panel.kind === 'elevator' || panel.kind === 'info') {
      if (panel.kind === 'info') {
        add(mkEl('p', 'cloud-panel-desc', '구름 도시는 1~5층과 6층 천상 궁전으로 이루어져 있어요. 1층에서 근무를 시작해 돈을 모으면 2층 → 5층으로 승급하고, 해금된 층(1 ≤ 층 ≤ 내 계급)은 언제든 자유롭게 오갈 수 있어요. 6층은 2층 이상이면 누구나 입장할 수 있고 2~4층은 강도, 5층 귀족은 금고 주인이에요. 실제 10초가 게임 1시간이고, 1층 시급은 10,000원이에요.'));
        const list = add(mkEl('ul', 'cloud-info-list'));
        list.appendChild(mkEl('li', '', '일터의 업무용 의자에 앉아 1~12시간(10~120초) 근무하면 기운을 쓰고 원을 벌어요. 근무 중이 아닐 땐 5초마다 기운이 +1 천천히 저절로 회복돼요! (최대 100)'));
        list.appendChild(mkEl('li', '', '구름 도박장의 돌림판 테이블에 2명 이상 앉아 서로 판돈을 걸면, 승자가 판돈 전체를 가져가요.'));
        list.appendChild(mkEl('li', '', '식당·카페 음식은 기운과 근무 보상 버프를, 마트의 네잎클로버는 운 보정을 줘요.'));
        list.appendChild(mkEl('li', '', '악세서리는 내 아바타에 즉시 장착되고, 자동차·탱크·전투기는 내구도가 있어 맞으면 부서지고 강제 하차돼요.'));
        list.appendChild(mkEl('li', '', '2층 이상에서는 무기 매장에서 기본 단검·권총·기관단총·샷건·돌격소총·저격총·수류탄·바주카·탱크·전투기를 사서 어디서나 싸울 수 있어요. 무기는 상한 없이 강화(성공 +1 · 실패 -1)되고, 총을 들면 기본 1인칭(FPS)으로 전환돼요.'));
        list.appendChild(mkEl('li', '', '사람을 쓰러뜨리면 상대 보유 현금의 5%를 얻어요. 돈은 층·위치와 상관없이 [가방]에서 누구에게나 송금할 수 있어요.'));
        list.appendChild(mkEl('li', '', '6층 천상 궁전에는 초고가 음식·억 단위 저택·화려한 스킨·귀족 금고(5층 귀족도 다른 귀족 금고 약탈 가능)·코인 거래소(차트/등락 설명)·1회 500,000원 뽑기 성이 있어요.'));
        list.appendChild(mkEl('li', '', '7층 클래시 아레나에서는 클래시 로얄 미니게임을, 8층 닥터 둠의 성에서는 무적 보스 닥터 둠을 만나요. [지상] 버튼으로 사막 서바이벌에 도전하고 10킬로 천국을 열어요.'));
      }
      const listEl = add(mkEl('div', 'cloud-floor-list'));
      for (const f of cloudFloorList()) {
        const n = Number(f.floor);
        const locked = !cloudCanEnterFloorClient(c.tier || 1, n);
        const minTier = cloudFloorMinTierClient(n);
        const row = mkEl('div', 'cloud-floor-row' + (n === c.floor ? ' current' : '') + (locked ? ' locked' : ''));
        const info = mkEl('div', 'cloud-floor-row-info');
        info.appendChild(mkEl('strong', '', f.name));
        if (n === 6) {
          info.appendChild(mkEl('span', '', locked ? '잠금 · 2층 이상 입장 가능 (1층 새내기 진입 불가)' : `2~4층 강도 · 5층 귀족(금고 주인) · 뽑기 성${n === c.floor ? ' · 지금 여기' : ''}`));
        } else if (n === 7 || n === 8) {
          const desc = n === 7 ? '클래시 로얄 미니게임 (프린세스 타워 2 + 킹 타워 1 · 엘릭서 · 4장 덱)' : '무적 보스 닥터 둠 — 쓰러지면 잃는 것 없이 1층 귀환';
          info.appendChild(mkEl('span', '', locked ? `잠금 · ${minTier}층 이상 입장 가능` : `${desc}${n === c.floor ? ' · 지금 여기' : ''}`));
        } else {
          info.appendChild(mkEl('span', '', locked ? `잠금 · ${n}층 계급 필요 (누적 수익 ${formatWon(f.unlockAt || 0)})` : `근무 보상 ×${f.payMult}${n === c.floor ? ' · 지금 여기' : ''}`));
        }
        row.appendChild(info);
        const btn = mkEl('button', 'btn small ' + (locked ? 'ghost' : (n === c.floor ? 'secondary' : 'primary')), locked ? '잠김' : (n === c.floor ? '현재 층' : '이동'));
        btn.type = 'button';
        btn.disabled = locked || n === c.floor;
        btn.dataset.floor = String(n);
        btn.addEventListener('click', () => { requestCloudFloor(n); });
        row.appendChild(btn);
        listEl.appendChild(row);
      }
      return;
    }

    if (panel.kind === 'work') {
      const jobs = (cat && cat.jobs) || [];
      const seatInfo = panel.seatId ? cloudWorkChairInfo(panel.seatId) : null;
      const wantJobId = panel.job || (seatInfo && seatInfo.jobId) || null;
      const job = jobs.find((j) => j.id === wantJobId) || jobs.find((j) => j.floor === c.floor) || null;
      const fi = cloudFloorList().find((f) => Number(f.floor) === c.floor);
      if (!job) { add(mkEl('p', 'cloud-panel-desc', '이 층의 일터 정보를 불러오는 중이에요…')); return; }
      const myWork = c.work;
      const seatedInfo = c.sitting ? cloudWorkChairInfo(c.sitting.seatId) : null;
      const seatedHere = Boolean(c.sitting && isCloudWorkSeat(c.sitting.seatId) && seatedInfo && seatedInfo.jobId === job.id);
      const card = add(mkEl('div', 'cloud-work-card'));
      card.appendChild(mkEl('h4', '', job.name));
      card.appendChild(mkEl('p', 'cloud-panel-desc', job.desc || ''));
      const meta = mkEl('div', 'cloud-work-meta');
      meta.appendChild(mkEl('span', 'cloud-chip', `시급 ${formatWon(job.base)} (게임 1시간 = 10초)`));
      meta.appendChild(mkEl('span', 'cloud-chip', `기운 -${job.energy}/시간`));
      meta.appendChild(mkEl('span', 'cloud-chip', `${job.floor}층 · 시급 ×${fi ? fi.payMult : 1} → ${formatWon(Math.round(job.base * (fi ? fi.payMult : 1)))}/시간`));
      card.appendChild(meta);
      const buffs = cit.equipped && cit.equipped.buffs ? cit.equipped.buffs : null;
      if (buffs && ((buffs.workUses > 0) || (buffs.charmUses > 0))) {
        const b = mkEl('div', 'cloud-buff-line', `적용 중인 버프: ${buffs.workUses > 0 ? `근무 보상 ×${buffs.workMult} (${buffs.workUses}회 남음) ` : ''}${buffs.charmUses > 0 ? `· 행운 보정 +${buffs.charm} (${buffs.charmUses}회 남음)` : ''}`);
        card.appendChild(b);
      }

      if (myWork && myWork.jobId === job.id) {
        // v4.1.0: 근무 중 — 진행 바·남은 시간 (실시간은 tick에서 갱신)
        const box = add(mkEl('div', 'cloud-work-session'));
        box.id = 'cloud-work-session';
        box.appendChild(mkEl('strong', '', `${myWork.jobName} · ${myWork.hours}시간 근무 중`));
        const bar = mkEl('div', 'cloud-work-bar');
        const fill = mkEl('i', '');
        fill.id = 'cloud-work-session-fill';
        bar.appendChild(fill);
        box.appendChild(bar);
        const time = mkEl('span', 'cloud-work-time', '00:00');
        time.id = 'cloud-work-session-time';
        box.appendChild(time);
        box.appendChild(mkEl('span', 'cloud-panel-hint', '의자에 앉은 채 끝까지 근무하면 급여가 지급돼요. 중간에 일어나면 취소되어 미지급!'));
        card.appendChild(box);
        updateWorkPanelLive();
      } else if (myWork) {
        add(mkEl('div', 'cloud-panel-notice', `${myWork.jobName}에서 ${myWork.hours}시간 근무 중이에요. 지금 근무를 먼저 마쳐 주세요.`));
      } else {
        add(mkEl('h5', 'cloud-panel-sub', '근무 시간 선택 (최대 12시간 = 120초)'));
        const optWrap = add(mkEl('div', 'cloud-work-hours'));
        const hourOptions = (cat && Array.isArray(cat.workHours) && cat.workHours.length) ? cat.workHours : [1,2,3,4,5,6,7,8,9,10,11,12];
        if (!Number.isInteger(c.panelHours) || !hourOptions.includes(c.panelHours)) c.panelHours = 1;
        for (const h of hourOptions) {
          const b = mkEl('button', 'cloud-work-hour' + (c.panelHours === h ? ' active' : ''), `${h}시간 (${h * 10}초)`);
          b.type = 'button';
          b.dataset.hours = String(h);
          b.setAttribute('aria-pressed', c.panelHours === h ? 'true' : 'false');
          b.addEventListener('click', () => { state.cloud.panelHours = h; rerenderPanel(); });
          optWrap.appendChild(b);
        }
        const hours = c.panelHours || 1;
        const payMult = fi ? fi.payMult : 1;
        const expect = Math.round(job.base * hours * payMult);
        add(mkEl('p', 'cloud-work-estimate', `예상 급여: ${formatWon(job.base)} × ${hours}시간 × 층 ${payMult} = ${formatWon(expect)}~ (운(Luck)·버프에 따라 달라져요) · 기운 -${job.energy * hours}`));
        const energyNeed = job.energy * hours;
        const workBtn = mkEl('button', 'btn primary cloud-work-btn', '');
        workBtn.type = 'button';
        workBtn.id = 'cloud-work-btn';
        let label;
        if (!seatedHere) label = '업무용 의자에 앉아야 시작할 수 있어요';
        else if (c.panelBusy) label = '근무 시작하는 중…';
        else if (Number(cit.energy) < energyNeed) label = `기운이 부족해요 (${cit.energy}/${energyNeed}) — 음식을 먹어요`;
        else label = `근무 시작 (${hours}시간 · ${hours * 10}초 · 기운 -${energyNeed})`;
        workBtn.textContent = label;
        workBtn.disabled = Boolean(c.panelBusy) || !seatedHere || Number(cit.energy) < energyNeed;
        workBtn.addEventListener('click', () => doCloudWorkStart(job.id, c.sitting ? c.sitting.seatId : null, hours));
        card.appendChild(workBtn);
        if (!seatedHere) add(mkEl('p', 'cloud-panel-hint', '일터 안 책상 앞 업무용 의자를 눌러 앉으면 근무를 시작할 수 있어요. 의자에 앉으면 이 패널이 열려요.'));
      }

      if (c.lastWork && c.lastWork.job === job.id) {
        const lw = add(mkEl('div', 'cloud-last-work' + (c.lastWork.luck.id === 'mishap' ? ' bad' : ''), ''));
        lw.appendChild(mkEl('strong', '', `최근 결과 · ${c.lastWork.luck.label}`));
        lw.appendChild(mkEl('span', '', `${c.lastWork.jobName}: 시급 ${formatWon(c.lastWork.base)} × ${c.lastWork.hours}시간 × 층 ${c.lastWork.floorMult} × 운 ${c.lastWork.luck.mult}${c.lastWork.buffMult > 1 ? ` × 버프 ${c.lastWork.buffMult}` : ''} = ${formatWon(c.lastWork.amount)}${c.lastWork.bonus ? ` + 보너스 ${formatWon(c.lastWork.bonus)}` : ''} → +${formatWon(c.lastWork.total)}`));
      }
      add(mkEl('h5', 'cloud-panel-sub', '운(Luck) 확률'));
      const luckList = add(mkEl('div', 'cloud-luck-list'));
      for (const l of ((cat && cat.luck) || [])) {
        const row = mkEl('div', 'cloud-luck-row luck-' + l.id);
        row.appendChild(mkEl('strong', '', l.label));
        row.appendChild(mkEl('span', '', `×${l.mult}${l.bonus ? ` + ${formatWon(l.bonus)} ×층` : ''}`));
        luckList.appendChild(row);
      }
      add(mkEl('p', 'cloud-panel-hint', '근무 중에는 의자에 앉아 타이핑하는 모습과 머리 위 "업무 중" 배지가 보여요. 게임 1시간 = 실제 10초! 근무 중이 아니면 기운이 5초마다 +1 저절로 회복돼요.'));
      return;
    }

    if (panel.kind === 'weapon') {
      // v4.3.0: 2층 이상 전용 무기 매장 — 1층에서는 이용 불가 잠금 안내
      const locked = (c.floor || 1) < CLOUD_WEAPON_SHOP_MIN_FLOOR;
      if (locked) {
        add(mkEl('div', 'cloud-panel-notice cloud-weapon-locked', '무기 매장은 2층 이상에서만 이용할 수 있어요. (1층에서는 구매·장착·사용 모두 무효)'));
      } else {
        add(mkEl('p', 'cloud-panel-desc', '기본 단검·권총·기관단총·샷건·돌격소총·저격총·수류탄·바주카·탱크·전투기 10종. 기본 단검 Lv1 공격력은 5(HP 100을 20번에)이고, 무기는 상한 없이 강화(성공 +1 · 실패 -1, 최소 1)할 수 있어요. 총을 들면 기본 1인칭(FPS) · 조준선 · 투사체 판정으로 바뀌어요.'));
      }
      const weaponItems = ((cat && cat.items) || []).filter((i) => i.kind === 'weapon');
      if (!weaponItems.length) { add(mkEl('p', 'cloud-panel-desc', '상품 목록을 불러오는 중이에요…')); return; }
      const list = add(mkEl('div', 'cloud-item-list'));
      for (const item of weaponItems) list.appendChild(buildShopRow(item, cit));
      add(mkEl('p', 'cloud-panel-hint', '강화 비용 = 무기 가격 × 0.1 × 레벨^1.4 · 성공 확률 = 95% - 2.5%×(레벨-1) (최소 30%) · 공격력 = 기본 × (1 + 0.1×(레벨-1)) · 상한 없음'));
      return;
    }

    if (panel.kind === 'gacha') {
      // v5.0.0: 6층 천상 뽑기 성 — 1회 500,000원
      const gcfg = (cat && cat.gacha) || null;
      if (!gcfg) { add(mkEl('p', 'cloud-panel-desc', '뽑기 정보를 불러오는 중이에요…')); return; }
      if ((c.floor || 1) !== (gcfg.floor || 6)) {
        add(mkEl('div', 'cloud-panel-notice', '천상 뽑기 성은 6층에 있어요. 6층에서 뽑을 수 있어요.'));
        return;
      }
      add(mkEl('p', 'cloud-panel-desc', `거대하고 화려한 천상 뽑기 성! 1회 ${formatWon(gcfg.cost)}으로 희귀(1만 원대) · 초희귀(10만 원대) · 영웅(100만 원대) · 신화(1,000만 원대) · 전설(약 1억 원대) 상품에 도전하세요. 전설에는 장착 가능한 특별 스킨 '플레이보이 팬티'가 있어요.`));
      const pullRow = add(mkEl('div', 'gacha-pull-row'));
      const pull1 = mkEl('button', 'btn primary gacha-pull-btn', `1회 뽑기 (${formatWon(gcfg.cost)})`);
      pull1.type = 'button'; pull1.id = 'cloud-gacha-pull-1';
      const adminUnlim = cloudAdminUnlimited();
      pull1.disabled = Boolean(c.gachaBusy) || (!adminUnlim && cit.coins < gcfg.cost);
      pull1.addEventListener('click', () => doCloudGachaPull(1));
      pullRow.appendChild(pull1);
      const pull10 = mkEl('button', 'btn secondary gacha-pull-btn', `10회 뽑기 (${formatWon(gcfg.cost * 10)})`);
      pull10.type = 'button'; pull10.id = 'cloud-gacha-pull-10';
      pull10.disabled = Boolean(c.gachaBusy) || (!adminUnlim && cit.coins < gcfg.cost * 10);
      pull10.addEventListener('click', () => doCloudGachaPull(10));
      pullRow.appendChild(pull10);
      add(mkEl('div', 'cloud-chip', `보유 현금 ${cloudCoinsText(cit)}`));
      const tiersWrap = add(mkEl('div', 'gacha-tiers'));
      for (const t of (gcfg.tiers || [])) {
        const sec = mkEl('div', 'gacha-tier');
        sec.dataset.rarity = t.id;
        const head = mkEl('div', 'gacha-tier-head');
        const badge = mkEl('strong', 'gacha-tier-name', t.label);
        badge.style.color = t.color || '#3b5bdb';
        head.appendChild(badge);
        head.appendChild(mkEl('span', 'gacha-tier-price', `${t.priceRange} · 확률 ${Math.round((Number(t.probability) || 0) * 1000) / 10}%`));
        sec.appendChild(head);
        const itemsWrap = mkEl('div', 'gacha-tier-items');
        for (const it of (t.items || [])) {
          const chip = mkEl('span', 'gacha-item-chip' + (it.id === 'playboy_panties' ? ' legend-item' : ''), `${it.name} (${formatWon(it.price)})`);
          itemsWrap.appendChild(chip);
        }
        sec.appendChild(itemsWrap);
        tiersWrap.appendChild(sec);
      }
      add(mkEl('p', 'cloud-panel-hint', '뽑기는 6층 천상 뽑기 성에서만 가능해요. 전설(플레이보이 팬티)은 내 아바타 꾸미기/가방에서 스킨처럼 장착할 수 있어요.'));
      return;
    }

    if (panel.kind === 'casino') {
      // v4.1.0: 2인 이상 돌림판 도박장 패널
      const st = c.casino || null;
      const mySeatId = c.sitting && isCloudCasinoSeat(c.sitting.seatId) ? c.sitting.seatId : null;
      const myId = c.you ? c.you.id : null;
      const minPlayers = (st && st.minPlayers) || 2;
      if (!st) { add(mkEl('p', 'cloud-panel-desc', '도박장 테이블 정보를 불러오는 중이에요…')); return; }
      const phase = st.phase || 'betting';
      const bets = Array.isArray(st.bets) ? st.bets : [];
      const total = Number(st.total) || 0;
      const presets = Array.isArray(st.presets) && st.presets.length ? st.presets : CLOUD_CASINO_PRESETS;
      const seated = Array.isArray(st.seated) ? st.seated : [];
      add(mkEl('p', 'cloud-panel-desc', '같은 테이블 의자에 2명 이상 앉아 판돈을 걸면 돌림판을 돌릴 수 있어요. 건 금액 비율만큼 섹터(당첨 확률)가 정해지고, 승자가 판돈 전체를 가져가요.'));
      const seatLine = add(mkEl('div', 'casino-seat-line'));
      seatLine.appendChild(mkEl('span', 'cloud-chip', `테이블 ${seated.length}명 착석`));
      if (seated.length < minPlayers) seatLine.appendChild(mkEl('span', 'cloud-chip warn', '2명 이상 앉아야 돌림판을 돌릴 수 있어요'));
      if (!mySeatId) seatLine.appendChild(mkEl('span', 'cloud-chip', '도박장 의자에 앉으면 참여'));

      const wheelWrap = add(mkEl('div', 'casino-wheel-wrap'));
      wheelWrap.id = 'casino-wheel-wrap';
      wheelWrap.appendChild(buildCasinoWheel(bets, total, myId));
      const rotor = wheelWrap.querySelector('.casino-wheel-rotor');
      if (rotor) {
        if (c.casinoSpinAnim) {
          const remain = Math.max(200, c.casinoSpinAnim.absEnd - Date.now());
          setCasinoRotor(rotor, c.casinoWheelRot, remain);
        } else {
          setCasinoRotor(rotor, c.casinoWheelRot, 0);
        }
      }
      const legend = add(mkEl('div', 'casino-legend'));
      if (!bets.length) {
        legend.appendChild(mkEl('p', 'cloud-panel-hint', phase === 'spinning' ? '돌림판이 돌아가는 중…' : '아직 판돈을 건 사람이 없어요. 아래에서 판돈을 걸어 보세요.'));
      } else {
        for (const b of bets) {
          const row = mkEl('div', 'casino-legend-row' + (b.id === myId ? ' me' : ''));
          const dot = mkEl('span', 'casino-dot');
          dot.style.background = b.color || '#3b5bdb';
          row.appendChild(dot);
          row.appendChild(mkEl('strong', 'casino-legend-name', b.nickname || '참가자'));
          row.appendChild(mkEl('span', 'casino-legend-amount', formatWon(b.amount)));
          row.appendChild(mkEl('span', 'casino-legend-prob', `${Math.round((Number(b.probability) || 0) * 1000) / 10}%`));
          legend.appendChild(row);
        }
        const sum = mkEl('div', 'casino-legend-total');
        sum.appendChild(mkEl('span', '', `총 판돈 ${bets.length}명`));
        sum.appendChild(mkEl('strong', '', formatWon(total)));
        legend.appendChild(sum);
      }

      if (phase === 'spinning' && st.spin) {
        const box = add(mkEl('div', 'casino-result spinning'));
        box.id = 'casino-result-box';
        const remainS = Math.max(0, Math.ceil((Number(st.spin.endsAt) - Date.now()) / 1000));
        box.appendChild(mkEl('span', 'casino-result-text', `돌림판이 돌아가는 중… ${remainS}초`));
      } else if (st.lastResult) {
        const res = st.lastResult;
        const meWon = res.winnerId === myId;
        const box = add(mkEl('div', 'casino-result' + (meWon ? ' won' : '')));
        box.id = 'casino-result-box';
        box.appendChild(mkEl('strong', '', meWon ? `내가 이겼어요! +${formatWon(res.total)}` : `${res.winnerNickname}님 승리 · 팟 ${formatWon(res.total)}`));
        box.appendChild(mkEl('span', '', meWon ? '다른 사람이 건 판돈까지 전부 가져갔어요.' : '건 판돈은 사라졌어요. 다음 판에 다시 도전!'));
      }

      if (phase === 'betting' && mySeatId && !c.citizenGuest) {
        const mine = bets.find((b) => b.id === myId) || null;
        if (mine) {
          const box = add(mkEl('div', 'casino-mine'));
          box.id = 'casino-mine';
          box.appendChild(mkEl('strong', '', `내 베팅: ${formatWon(mine.amount)} 확정`));
          box.appendChild(mkEl('span', '', `당첨 확률 ${Math.round((Number(mine.probability) || 0) * 1000) / 10}%`));
          const cancelBtn = mkEl('button', 'btn secondary small', '베팅 취소');
          cancelBtn.type = 'button';
          cancelBtn.id = 'casino-bet-cancel';
          cancelBtn.addEventListener('click', () => cancelCasinoBet());
          box.appendChild(cancelBtn);
          body.appendChild(box);
        }
        add(mkEl('h5', 'cloud-panel-sub', '판돈 걸기'));
        const betRow = add(mkEl('div', 'casino-bet-row'));
        for (const p of presets) {
          const b = mkEl('button', 'casino-bet-preset' + (c.casinoBet === p ? ' active' : ''), formatWon(p));
          b.type = 'button';
          b.dataset.bet = String(p);
          b.setAttribute('aria-pressed', c.casinoBet === p ? 'true' : 'false');
          b.addEventListener('click', () => { state.cloud.casinoBet = p; state.cloud.casinoBetInput = ''; rerenderPanel(); });
          betRow.appendChild(b);
        }
        const input = mkEl('input', 'casino-bet-input');
        input.type = 'number';
        input.min = '1';
        input.step = '100';
        input.inputMode = 'numeric';
        input.id = 'casino-bet-input';
        input.placeholder = '직접 입력';
        input.setAttribute('aria-label', '직접 판돈 입력');
        input.value = c.casinoBetInput || '';
        input.addEventListener('input', () => { state.cloud.casinoBetInput = input.value; const btn = document.getElementById('casino-bet-confirm'); if (btn) updateCasinoBetButton(btn); });
        betRow.appendChild(input);
        const confirmBtn = mkEl('button', 'btn primary small casino-bet-confirm', '');
        confirmBtn.type = 'button';
        confirmBtn.id = 'casino-bet-confirm';
        updateCasinoBetButton(confirmBtn);
        confirmBtn.addEventListener('click', () => placeCasinoBet(casinoBetAmount()));
        betRow.appendChild(confirmBtn);
      } else if (!mySeatId) {
        add(mkEl('p', 'cloud-panel-hint', '도박장 중앙 테이블 주위 의자(6석)에 앉으면 판돈을 걸고 돌림판을 돌릴 수 있어요.'));
      }

      const spinBtn = add(mkEl('button', 'btn primary casino-spin-btn', ''));
      spinBtn.type = 'button';
      spinBtn.id = 'casino-spin-btn';
      if (phase === 'spinning') {
        spinBtn.textContent = '돌림판이 돌아가는 중…';
        spinBtn.disabled = true;
      } else {
        const ready = Boolean(mySeatId) && bets.length >= minPlayers;
        spinBtn.textContent = ready ? `돌림판 돌리기 (팟 ${formatWon(total)})` : '돌림판 돌리기';
        spinBtn.disabled = !ready;
      }
      spinBtn.addEventListener('click', () => requestCasinoSpin());
      if (phase !== 'spinning' && bets.length < minPlayers) {
        add(mkEl('p', 'cloud-panel-hint', `2명 이상 앉아야 돌림판을 돌릴 수 있어요. (베팅 확정 ${bets.length}명 · 앉은 사람 ${seated.length}명)`));
      }
      return;
    }

    if (panel.kind === 'coin') {
      // v4.4.0: 구름 코인 거래소 — 시세 변동 · 매수/매도 · 보유 수량 · 수익률
      const markets = c.markets;
      if (!markets || !markets.length) {
        add(mkEl('p', 'cloud-panel-desc', '코인 시세를 불러오는 중이에요…'));
        refreshCloudMarkets();
        return;
      }
      add(mkEl('p', 'cloud-panel-desc', '구름 코인 거래소. 시세는 5초마다 변동하고 DB에 영속화돼요. 귀족(5층)은 어디서나, 2~4층은 6층 거래소에서만 거래할 수 있어요.'));
      const holdings = cit.holdings || c.holdings || {};
      const totalValue = markets.reduce((sum, m) => sum + (Number(holdings[m.symbol]) || 0) * (Number(m.price) || 0), 0);
      const summary = add(mkEl('div', 'cloud-inv-summary'));
      summary.appendChild(mkEl('span', 'cloud-chip', `보유 현금 ${cloudCoinsText(cit)}`));
      summary.appendChild(mkEl('span', 'cloud-chip', `코인 평가액 ${formatWon(totalValue)}`));
      const list = add(mkEl('div', 'coin-list'));
      for (const m of markets) {
        const row = mkEl('div', 'coin-row');
        row.dataset.symbol = m.symbol;
        const head = mkEl('div', 'coin-head');
        head.appendChild(mkEl('strong', 'coin-name', `${m.name} (${m.symbol})`));
        head.appendChild(mkEl('span', 'coin-price', formatWon(m.price)));
        const chg = Number(m.changePct) || 0;
        const chgEl = mkEl('span', 'coin-change ' + (chg > 0 ? 'up' : chg < 0 ? 'down' : 'flat'), `${chg > 0 ? '▲' : chg < 0 ? '▼' : '·'} ${Math.abs(chg).toFixed(2)}%`);
        head.appendChild(chgEl);
        row.appendChild(head);
        // v5.0.0: 실시간 시세 차트(꺾은선 + 영역) · 최근 등락 이유 설명
        row.appendChild(buildCoinChart(m));
        const hist = Array.isArray(m.history) ? m.history : [];
        const reasonLine = mkEl('div', 'coin-reason', `${m.direction === 'up' ? '상승' : m.direction === 'down' ? '하락' : '보합'} 이유: ${m.reason || '시장 상황에 따라 변동 중이에요.'}`);
        reasonLine.dataset.reason = m.reason || '';
        row.appendChild(reasonLine);
        if (hist.length > 1) {
          const recent = hist.slice(-5).reverse();
          const hlist = mkEl('ul', 'coin-history');
          for (const hpoint of recent) {
            const prev = hist[hist.indexOf(hpoint) - 1];
            const delta = prev ? hpoint.price - prev.price : 0;
            const li = mkEl('li', 'coin-history-item ' + (delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'), `${formatWon(hpoint.price)} ${delta > 0 ? '▲' : delta < 0 ? '▼' : '·'} ${hpoint.reason || ''}`);
            hlist.appendChild(li);
          }
          row.appendChild(hlist);
        }
        const held = Number(holdings[m.symbol]) || 0;
        const avgInfo = mkEl('div', 'coin-holding', held > 0 ? `보유 ${held}개 · 평가액 ${formatWon(held * m.price)}` : '보유 없음');
        row.appendChild(avgInfo);
        const actions = mkEl('div', 'coin-actions');
        const input = mkEl('input', 'coin-qty');
        input.type = 'number';
        input.min = '1';
        input.step = '1';
        input.inputMode = 'numeric';
        input.id = `coin-qty-${m.symbol}`;
        input.dataset.coinQty = m.symbol;
        input.placeholder = '수량';
        input.setAttribute('aria-label', `${m.name} 수량`);
        input.value = (c.coinQty && c.coinQty[m.symbol] != null && c.coinQty[m.symbol] !== '') ? c.coinQty[m.symbol] : '1';
        input.addEventListener('input', () => { state.cloud.coinQty[m.symbol] = input.value; });
        actions.appendChild(input);
        const buyBtn = mkEl('button', 'btn small primary', `매수 (${formatWon(m.price)})`);
        buyBtn.type = 'button';
        buyBtn.dataset.coinBuy = m.symbol;
        buyBtn.addEventListener('click', () => doCloudCoinTrade('buy', m.symbol));
        actions.appendChild(buyBtn);
        const sellBtn = mkEl('button', 'btn small secondary', `매도 (${formatWon(m.price)})`);
        sellBtn.type = 'button';
        sellBtn.dataset.coinSell = m.symbol;
        sellBtn.disabled = held <= 0;
        sellBtn.addEventListener('click', () => doCloudCoinTrade('sell', m.symbol));
        actions.appendChild(sellBtn);
        row.appendChild(actions);
        list.appendChild(row);
      }
      add(mkEl('p', 'cloud-panel-hint', '시세는 서버 권위로 5초마다 변동하며 cloud_markets 테이블에 저장돼요. 매수한 수량은 cloud_citizens.coin_holdings_json 에 영속화돼요.'));
      return;
    }

    if (panel.kind === 'vault') {
      // v4.4.0: 6층 귀족 금고 · 경찰 — 5층 귀족은 경찰 고용/추가/레벨업, 2~4층 강도는 경찰 처치 후 20% 약탈
      if (!c.vaults) {
        add(mkEl('p', 'cloud-panel-desc', '귀족 금고 정보를 불러오는 중이에요…'));
        refreshCloudVaults();
        return;
      }
      const role = c.floor === 6 ? (c.role || (cit.tier >= 5 ? 'noble' : cit.tier >= 2 ? 'robber' : null)) : null;
      if (c.floor !== 6) {
        add(mkEl('div', 'cloud-panel-notice', '귀족 금고는 6층에 있어요. 6층은 2층 이상이면 입장할 수 있어요.'));
        return;
      }
      if (role === 'noble') {
        add(mkEl('p', 'cloud-panel-desc', '6층 귀족(금고 주인)으로서 내 금고를 관리해요. 첫 경찰은 보유 현금의 20%, 추가 경찰은 1명당 10,000,000원, 레벨업은 1레벨당 1,000,000원(최대 10레벨)이에요.'));
      } else if (role === 'robber') {
        add(mkEl('p', 'cloud-panel-desc', '6층 강도(2~4층 주민)로서 귀족의 금고를 노려요. 금고 앞 경찰을 모두 물리쳐야 열 수 있고, 열면 그 귀족 보유 현금의 20%를 가져가요. (약탈 후 2분 쿨다운)'));
      } else {
        add(mkEl('div', 'cloud-panel-notice', '6층은 2층 이상부터 입장할 수 있어요.'));
        return;
      }
      const vaults = c.vaults || [];
      if (!vaults.length) {
        add(mkEl('p', 'cloud-panel-desc', '아직 6층 귀족의 금고가 없어요. 5층 귀족이 금고를 만들면 여기에 나타나요.'));
        refreshCloudVaults();
      }
      const focusSlot = panel.slot != null && panel.slot >= 0 ? Number(panel.slot) : null;
      const ordered = vaults.slice().sort((a, b) => ((a.slot === focusSlot ? -1 : 0) - (b.slot === focusSlot ? -1 : 0)) || (a.slot - b.slot));
      for (const v of ordered) {
        const isMine = c.you && v.ownerId === c.you.id;
        const card = add(mkEl('div', 'vault-card' + (isMine ? ' mine' : '')));
        card.dataset.vaultOwner = v.ownerId;
        card.dataset.vaultSlot = String(v.slot);
        const head = mkEl('div', 'vault-head');
        head.appendChild(mkEl('strong', '', `${v.ownerNickname || '귀족'}님의 금고 #${v.slot + 1}`));
        const stateTxt = v.inCooldown ? `쿨다운 ${Math.ceil((v.cooldownRemainingMs || 0) / 1000)}초` : (v.alivePolice > 0 ? `경찰 ${v.alivePolice}/${v.policeCount}명 방어` : '경찰 없음 · 약탈 가능');
        head.appendChild(mkEl('span', 'vault-state' + (v.inCooldown ? ' cooldown' : (v.alivePolice > 0 ? ' guarded' : ' open')), stateTxt));
        card.appendChild(head);
        const money = mkEl('div', 'vault-money', `보유 현금 ${formatWon(v.ownerCoins)} · 약탈 시 20% = ${formatWon(Math.floor(v.ownerCoins * 0.2))}`);
        card.appendChild(money);
        if (v.police && v.police.length) {
          const plist = mkEl('div', 'vault-police-list');
          for (const p of v.police) {
            const prow = mkEl('div', 'vault-police-row' + (p.ko ? ' ko' : ''));
            prow.dataset.policeIndex = String(p.index);
            prow.appendChild(mkEl('span', 'vault-police-name', `경찰 #${p.index + 1} · Lv.${p.level}`));
            prow.appendChild(mkEl('span', 'vault-police-hp', `HP ${p.hp}/${p.maxHp} · 공격력 ${p.attack}${p.ko ? ' · 쓰러짐' : ''}`));
            if (isMine && !p.ko) {
              const lvBtn = mkEl('button', 'btn small secondary', p.level >= 10 ? '최고 레벨' : `레벨업 (${formatWon(1000000)})`);
              lvBtn.type = 'button';
              lvBtn.dataset.vaultLevelup = String(p.index);
              lvBtn.disabled = p.level >= 10 || c.vaultBusy;
              lvBtn.addEventListener('click', () => doCloudVaultPolice('levelup', p.index));
              prow.appendChild(lvBtn);
            }
            plist.appendChild(prow);
          }
          card.appendChild(plist);
        }
        if (isMine) {
          const btns = mkEl('div', 'vault-actions');
          if (v.policeCount === 0) {
            const hire = mkEl('button', 'btn small primary', `경찰 고용 (보유 현금 20% = ${formatWon(v.hireCost)})`);
            hire.type = 'button';
            hire.dataset.vaultAction = 'hire';
            hire.disabled = c.vaultBusy;
            hire.addEventListener('click', () => doCloudVaultPolice('hire'));
            btns.appendChild(hire);
          } else {
            const addBtn = mkEl('button', 'btn small primary', `경찰 추가 (${formatWon(10000000)})`);
            addBtn.type = 'button';
            addBtn.dataset.vaultAction = 'add';
            addBtn.disabled = c.vaultBusy || v.policeCount >= 10;
            addBtn.addEventListener('click', () => doCloudVaultPolice('add'));
            btns.appendChild(addBtn);
          }
          card.appendChild(btns);
        } else if (role === 'robber') {
          const btns = mkEl('div', 'vault-actions');
          const atk = mkEl('button', 'btn small primary', v.alivePolice > 0 ? '경찰 공격' : '경찰 없음');
          atk.type = 'button';
          atk.dataset.vaultAttack = v.ownerId;
          atk.disabled = v.alivePolice <= 0;
          atk.addEventListener('click', () => doCloudVaultAttack(v.ownerId));
          btns.appendChild(atk);
          const open = mkEl('button', 'btn small secondary', v.inCooldown ? `쿨다운 ${Math.ceil((v.cooldownRemainingMs || 0) / 1000)}초` : `금고 열기 (20% = ${formatWon(Math.floor(v.ownerCoins * 0.2))})`);
          open.type = 'button';
          open.dataset.vaultOpen = v.ownerId;
          open.disabled = !v.canOpen;
          open.addEventListener('click', () => doCloudVaultOpen(v.ownerId));
          btns.appendChild(open);
          card.appendChild(btns);
        }
        if (isMine && !c.myVault) c.myVault = v;
        add(card);
      }
      add(mkEl('p', 'cloud-panel-hint', '6층 3D 귀족 금고 홀의 금고 문을 눌러도 이 패널이 열려요. 경찰을 모두 쓰러뜨린 뒤 [금고 열기]를 누르면 보유 현금의 20%를 가져가요.'));
      return;
    }

    if (panel.kind === 'inventory') {
      const buffs = cit.equipped && cit.equipped.buffs ? cit.equipped.buffs : null;
      const summary = add(mkEl('div', 'cloud-inv-summary'));
      summary.appendChild(mkEl('span', 'cloud-chip', `보유 ${cloudCoinsText(cit)}`));
      summary.appendChild(mkEl('span', 'cloud-chip', `누적 수익 ${formatWon(cit.totalEarned)}`));
      summary.appendChild(mkEl('span', 'cloud-chip', `기운 ${cit.energy}/${cit.maxEnergy}`));
      if (buffs && (buffs.workUses > 0 || buffs.charmUses > 0)) {
        add(mkEl('div', 'cloud-buff-line', `버프: ${buffs.workUses > 0 ? `일 보상 ×${buffs.workMult} (${buffs.workUses}회) ` : ''}${buffs.charmUses > 0 ? `행운 +${buffs.charm} (${buffs.charmUses}회)` : ''}`));
      }
      const owned = cit.owned || [];
      if (!owned.length) {
        add(mkEl('p', 'cloud-panel-desc', '가방이 비어 있어요. 식당·카페·마트에서 음식을 사거나 악세서리·자동차·집을 구경해 보세요.'));
      } else {
        const list = add(mkEl('div', 'cloud-item-list'));
        for (const entry of owned) {
          const item = cloudItemById(entry.id);
          if (!item) continue;
          list.appendChild(buildInventoryRow(item, entry.qty, cit));
        }
      }
      if (cit.equipped && cit.equipped.home) {
        const restBtn = mkEl('button', 'btn secondary cloud-rest-btn', '내 집에서 휴식하기 (기운 100)');
        restBtn.type = 'button';
        restBtn.addEventListener('click', () => doCloudRest());
        add(restBtn);
      }
      // v5.0.0: 어디서나 누구나 돈 교환(송금) — 층·위치 무관
      const txSection = add(mkEl('div', 'cloud-transfer-section'));
      txSection.id = 'cloud-transfer-section';
      txSection.appendChild(mkEl('h5', 'cloud-panel-sub', '돈 송금 · 어디서나 누구나에게'));
      txSection.appendChild(mkEl('p', 'cloud-panel-hint', '층과 위치에 상관없이 상대 계정 아이디로 보유 현금을 바로 보낼 수 있어요.'));
      const txRow = mkEl('div', 'cloud-transfer-row');
      const txTo = mkEl('input', 'cloud-transfer-to');
      txTo.type = 'text'; txTo.id = 'cloud-transfer-to'; txTo.placeholder = '보낼 상대 아이디'; txTo.maxLength = 20; txTo.autocomplete = 'off';
      txTo.setAttribute('aria-label', '보낼 상대 아이디');
      const txAmt = mkEl('input', 'cloud-transfer-amount');
      txAmt.type = 'number'; txAmt.id = 'cloud-transfer-amount'; txAmt.min = '1'; txAmt.step = '100'; txAmt.inputMode = 'numeric'; txAmt.placeholder = '금액(원)';
      txAmt.setAttribute('aria-label', '보낼 금액');
      const txBtn = mkEl('button', 'btn primary small', '송금');
      txBtn.type = 'button'; txBtn.id = 'cloud-transfer-btn';
      txBtn.disabled = Boolean(c.transferBusy);
      txBtn.addEventListener('click', () => doCloudTransfer(txTo.value, txAmt.value));
      txRow.appendChild(txTo); txRow.appendChild(txAmt); txRow.appendChild(txBtn);
      txSection.appendChild(txRow);
      return;
    }

    // shop kinds: restaurant / cafe / mart / accessory / dealer / housing / sky_dining / sky_boutique / sky_housing
    // v4.4.0: 상품의 shop 필드로 정확히 분류합니다 (6층 초고가 상품이 1층 상점에 섞이지 않게).
    const items = ((cat && cat.items) || []).filter((i) => i.shop === panel.kind);
    if (!items.length) { add(mkEl('p', 'cloud-panel-desc', '상품 목록을 불러오는 중이에요…')); return; }
    const descMap = {
      restaurant: '높은 천장의 오픈 주방에서 만든 따끈한 음식. 먹으면 기운이 차오르고 일 보상 버프도 받아요.',
      cafe: '달콤한 디저트와 커피. 기운을 채우고 다음 일의 보상을 올려 줘요.',
      mart: '간식·에너지 드링크·행운의 네잎클로버까지. 장바구니에 담아 가방에 넣어요.',
      accessory: '구매하면 내 아바타에게 즉시 장착돼요. 최대 4개까지 함께 착용!',
      dealer: '자동차를 사면 바로 탑승해 도로를 달릴 수 있어요. 소형차 440 · 세단 540 · 스포츠카 720 · 구름 오픈카 920 속도!',
      housing: '나만의 집을 사서 내 집으로 정하면 주거 단지에서 휴식해 기운을 회복할 수 있어요. 내 집 안에는 주인과 초대받은 사람만 들어갈 수 있어요.',
      sky_dining: '6층 천상 레스토랑 — 한 접시에 100만 원 이상인 초고가 요리와 샴페인. 기운과 근무 보상을 대폭 올려 줘요. (6층에서만 구매)',
      sky_boutique: '6층 천상 부티크 — 5천만~5억 원대의 화려한 스킨. 장착하면 3D 아바타의 외형·광택·오라·날개·파티클이 눈에 띄게 변해요. (6층에서만 구매)',
      sky_housing: '6층 천상 주거 — 억 단위의 초호화 저택(펜트하우스 1억 · 로열 팰리스 3억 · 황금 궁전 10억). (6층에서만 구매)'
    };
    add(mkEl('p', 'cloud-panel-desc', descMap[panel.kind] || ''));
    const list = add(mkEl('div', 'cloud-item-list'));
    for (const item of items) {
      list.appendChild(buildShopRow(item, cit));
    }
    if (panel.kind === 'restaurant' || panel.kind === 'cafe' || panel.kind === 'mart' || panel.kind === 'sky_dining') {
      add(mkEl('p', 'cloud-panel-hint', '산 음식은 [가방]이나 하단 퀵슬롯에서 바로 먹을 수 있어요.'));
    }
    if (panel.kind === 'sky_boutique') add(mkEl('p', 'cloud-panel-hint', '구매한 스킨은 하단 퀵슬롯이나 [가방]에서 장착/해제할 수 있어요.'));
    if (panel.kind === 'sky_housing') add(mkEl('p', 'cloud-panel-hint', '구매 후 [내 집으로 정하기]를 누르면 내 집이 되어 들어가고 초대할 수 있어요. (6층 전용)'));
    if (panel.kind === 'housing' || panel.kind === 'sky_housing') {
      // v4.4.0: 내 집 입장 · 초대 관리 · 초대받은 집 목록 (남의 집은 초대받아야만 입장)
      const hd = c.houseData || { invites: [], invitedTo: [], visitors: [] };
      const section = add(mkEl('div', 'house-section'));
      section.id = 'house-section';
      section.appendChild(mkEl('h5', 'cloud-panel-sub', '내 집 · 집 초대 (주인과 초대받은 사람만 입장)'));
      if (c.house) {
        const inside = mkEl('div', 'house-inside', `지금 ${c.house.isOwner ? '내 집' : `${c.house.ownerNickname}님의 집`} (${c.house.homeName}) 안에 있어요.`);
        inside.id = 'house-inside';
        section.appendChild(inside);
        const exitBtn = mkEl('button', 'btn secondary small', '집 밖으로 나가기');
        exitBtn.type = 'button';
        exitBtn.id = 'house-exit-btn';
        exitBtn.addEventListener('click', () => exitCloudHouse());
        section.appendChild(exitBtn);
      } else if (cit.equipped && cit.equipped.home) {
        const hm = cloudItemById(cit.equipped.home);
        const enterBtn = mkEl('button', 'btn primary small', `내 집 들어가기 (${hm ? hm.name : cit.equipped.home})`);
        enterBtn.type = 'button';
        enterBtn.id = 'house-enter-mine';
        enterBtn.dataset.houseEnter = c.you ? c.you.id : '';
        enterBtn.addEventListener('click', () => { if (c.you) enterCloudHouse(c.you.id); });
        section.appendChild(enterBtn);
      } else {
        section.appendChild(mkEl('p', 'cloud-panel-hint', '아직 내 집이 없어요. 위에서 집을 구매하고 [내 집으로 정하기]를 누르면 내 집이 생겨요. 구매 전에는 공용 모델하우스 전시장으로 자유롭게 구경할 수 있어요.'));
      }
      if (cit.equipped && cit.equipped.home) {
        const invRow = mkEl('div', 'house-invite-row');
        const invInput = mkEl('input', 'house-invite-input');
        invInput.type = 'text';
        invInput.id = 'house-invite-input';
        invInput.placeholder = '초대할 상대 아이디';
        invInput.maxLength = 20;
        invInput.autocomplete = 'off';
        invInput.setAttribute('aria-label', '초대할 상대 아이디');
        invRow.appendChild(invInput);
        const invBtn = mkEl('button', 'btn primary small', '초대하기');
        invBtn.type = 'button';
        invBtn.id = 'house-invite-btn';
        invBtn.disabled = Boolean(c.houseBusy);
        invBtn.addEventListener('click', () => doCloudHouseInvite(invInput.value));
        invRow.appendChild(invBtn);
        section.appendChild(invRow);
        const invites = Array.isArray(hd.invites) ? hd.invites : [];
        if (invites.length) {
          const list = mkEl('div', 'house-invites');
          for (const inv of invites) {
            const row = mkEl('div', 'house-invite-item');
            row.dataset.guestId = inv.guestId;
            row.appendChild(mkEl('span', 'house-invite-name', `${inv.nickname || inv.guestId} (${String(inv.guestId).replace(/^acct:/, '')})`));
            const insideNow = Array.isArray(hd.visitors) && hd.visitors.some((v) => v.id === inv.guestId);
            if (insideNow) row.appendChild(mkEl('span', 'cloud-chip', '집 안에 있음'));
            const kickBtn = mkEl('button', 'btn secondary small', '내보내기');
            kickBtn.type = 'button';
            kickBtn.dataset.houseKick = inv.guestId;
            kickBtn.disabled = Boolean(c.houseBusy);
            kickBtn.addEventListener('click', () => doCloudHouseRevoke(inv.guestId, 'kick'));
            row.appendChild(kickBtn);
            const cancelBtn = mkEl('button', 'btn ghost small', '초대 취소');
            cancelBtn.type = 'button';
            cancelBtn.dataset.houseUninvite = inv.guestId;
            cancelBtn.disabled = Boolean(c.houseBusy);
            cancelBtn.addEventListener('click', () => doCloudHouseRevoke(inv.guestId, 'uninvite'));
            row.appendChild(cancelBtn);
            list.appendChild(row);
          }
          section.appendChild(list);
        } else {
          section.appendChild(mkEl('p', 'cloud-panel-hint', '초대한 사람이 없어요. 다른 사람은 초대받아야만 내 집에 들어올 수 있어요.'));
        }
      }
      const invitedTo = Array.isArray(hd.invitedTo) ? hd.invitedTo : [];
      if (invitedTo.length) {
        section.appendChild(mkEl('h5', 'cloud-panel-sub', '초대받은 집'));
        const list = mkEl('div', 'house-invited-list');
        for (const inv of invitedTo) {
          const row = mkEl('div', 'house-invited-item');
          row.dataset.ownerId = inv.ownerId;
          row.appendChild(mkEl('span', '', `${inv.ownerNickname || '귀족'}님의 집 · ${inv.home ? inv.home.name : '집'}`));
          const go = mkEl('button', 'btn primary small', '초대된 집 들어가기');
          go.type = 'button';
          go.dataset.houseEnter = inv.ownerId;
          go.addEventListener('click', () => enterCloudHouse(inv.ownerId));
          row.appendChild(go);
          list.appendChild(row);
        }
        section.appendChild(list);
      }
      if (c.house) {
        const visitors = Array.isArray(hd.visitors) ? hd.visitors : [];
        if (c.house.isOwner) section.appendChild(mkEl('p', 'cloud-panel-hint', `지금 집 안: ${visitors.length ? visitors.map((v) => v.nickname).join(', ') : '나 혼자'}`));
      }
      section.appendChild(mkEl('p', 'cloud-panel-hint', '초대받지 않은 사람은 남의 집에 절대 들어갈 수 없어요. 초대를 취소하거나 내보내면 집 안에 있던 사람도 즉시 밖으로 나가요.'));
      if (!c.houseData) refreshCloudHouse();
      return;
    }
  }

  function buildItemInfo(item) {
    const wrap = mkEl('div', 'cloud-item-info');
    wrap.appendChild(mkEl('strong', 'cloud-item-name', item.name));
    const md = mkEl('span', 'cloud-item-desc', `${CLOUD_ITEM_KIND_LABEL[item.kind] || ''} · ${item.desc || ''}`);
    wrap.appendChild(md);
    return wrap;
  }

  function buildShopRow(item, cit) {
    const c = state.cloud;
    const row = mkEl('div', 'cloud-item-row');
    row.dataset.itemId = item.id;
    row.appendChild(buildItemInfo(item));
    const right = mkEl('div', 'cloud-item-actions');
    const owned = cloudOwnedQty(item.id);
    const unique = item.kind === 'accessory' || item.kind === 'vehicle' || item.kind === 'home' || item.kind === 'weapon' || item.kind === 'skin';
    const weaponFloorLocked = item.kind === 'weapon' && (state.cloud.floor || 1) < CLOUD_WEAPON_SHOP_MIN_FLOOR;
    const minFloorLocked = item.minFloor && (state.cloud.floor || 1) < item.minFloor;
    const locked = (item.minTier && cit.tier < item.minTier) || weaponFloorLocked || minFloorLocked;
    if (unique && owned) {
      const badge = mkEl('span', 'cloud-owned-badge', '보유 중');
      right.appendChild(badge);
      if (item.kind === 'accessory') {
        const on = (cit.equipped.accessories || []).includes(item.id);
        const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '착용 해제' : '장착');
        b.type = 'button';
        b.dataset.equip = item.id;
        b.addEventListener('click', () => doCloudEquip('accessory', item.id));
        right.appendChild(b);
      } else if (item.kind === 'vehicle') {
        const on = cit.equipped.vehicle === item.id;
        const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '하차' : '탑승');
        b.type = 'button';
        b.dataset.ride = item.id;
        b.addEventListener('click', () => (on ? exitCloudVehicle() : doCloudEquip('vehicle', item.id)));
        right.appendChild(b);
      } else if (item.kind === 'home') {
        const on = cit.equipped.home === item.id;
        const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '내 집 해제' : '내 집으로 정하기');
        b.type = 'button';
        b.dataset.home = item.id;
        b.addEventListener('click', () => doCloudEquip('home', on ? null : item.id));
        right.appendChild(b);
      } else if (item.kind === 'weapon') {
        const on = cit.equipped.weapon === item.id;
        const lvl = cloudWeaponLevelOf(item.id);
        right.appendChild(mkEl('span', 'cloud-owned-badge weapon-level', `Lv.${lvl} · 공격력 ${cloudWeaponDamageAtClient(item, lvl)}`));
        const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '장착 해제' : (weaponFloorLocked ? '2층 이상에서만' : '장착'));
        b.type = 'button';
        b.dataset.weapon = item.id;
        b.disabled = weaponFloorLocked && !on;
        b.addEventListener('click', () => doCloudEquip('weapon', on ? null : item.id));
        right.appendChild(b);
        const enh = mkEl('button', 'btn small secondary cloud-enhance-btn', `강화 (${formatWon(cloudEnhanceCostClient(item, lvl))} · ${Math.round(cloudEnhanceChanceClient(lvl) * 100)}%)`);
        enh.type = 'button';
        enh.dataset.enhance = item.id;
        enh.disabled = weaponFloorLocked || Boolean(c.enhanceBusy);
        enh.addEventListener('click', () => doCloudEnhance(item.id));
        right.appendChild(enh);
      } else if (item.kind === 'skin') {
        const on = cit.equipped.skin === item.id;
        const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '장착 해제' : '장착');
        b.type = 'button';
        b.dataset.skin = item.id;
        b.addEventListener('click', () => doCloudEquip('skin', on ? null : item.id));
        right.appendChild(b);
      }
    } else {
      const adminUnlim = cloudAdminUnlimited();
      const priceBtn = mkEl('button', 'btn small primary cloud-buy-btn', `${formatWon(item.price)} · 구매`);
      priceBtn.type = 'button';
      priceBtn.dataset.buy = item.id;
      priceBtn.disabled = locked || (!adminUnlim && cit.coins < item.price);
      if (weaponFloorLocked) priceBtn.textContent = '2층 이상에서만';
      else if (minFloorLocked) priceBtn.textContent = `${item.minFloor}층에서만`;
      else if (locked) priceBtn.textContent = `${item.minTier}층 계급 필요`;
      else if (!adminUnlim && cit.coins < item.price) priceBtn.textContent = `${formatWon(item.price)} (원 부족)`;
      priceBtn.addEventListener('click', () => doCloudBuy(item.id));
      right.appendChild(priceBtn);
      if (!unique && owned > 0) right.insertBefore(mkEl('span', 'cloud-owned-badge', `${owned}개 보유`), priceBtn);
    }
    row.appendChild(right);
    return row;
  }

  function buildInventoryRow(item, qty, cit) {
    const row = mkEl('div', 'cloud-item-row');
    row.dataset.itemId = item.id;
    row.appendChild(buildItemInfo(item));
    const right = mkEl('div', 'cloud-item-actions');
    if (item.kind === 'food' || item.kind === 'cafe' || item.kind === 'mart') {
      right.appendChild(mkEl('span', 'cloud-owned-badge', `×${qty}`));
      const use = mkEl('button', 'btn small primary', '먹기 / 사용');
      use.type = 'button';
      use.dataset.use = item.id;
      use.addEventListener('click', () => doCloudUseItem(item.id));
      right.appendChild(use);
    } else if (item.kind === 'accessory') {
      const on = (cit.equipped.accessories || []).includes(item.id);
      const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '착용 해제' : '장착');
      b.type = 'button';
      b.dataset.equip = item.id;
      b.addEventListener('click', () => doCloudEquip('accessory', item.id));
      right.appendChild(b);
    } else if (item.kind === 'vehicle') {
      const on = cit.equipped.vehicle === item.id;
      const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '하차' : '탑승');
      b.type = 'button';
      b.dataset.ride = item.id;
      b.addEventListener('click', () => (on ? exitCloudVehicle() : doCloudEquip('vehicle', item.id)));
      right.appendChild(b);
    } else if (item.kind === 'home') {
      const on = cit.equipped.home === item.id;
      const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '내 집 해제' : '내 집으로');
      b.type = 'button';
      b.dataset.home = item.id;
      b.addEventListener('click', () => doCloudEquip('home', on ? null : item.id));
      right.appendChild(b);
    } else if (item.kind === 'weapon') {
      const on = cit.equipped.weapon === item.id;
      const floorLocked = (state.cloud.floor || 1) < CLOUD_WEAPON_SHOP_MIN_FLOOR;
      const locked = floorLocked && !on;
      const lvl = cloudWeaponLevelOf(item.id);
      const dmg = cloudWeaponDamageAtClient(item, lvl);
      right.appendChild(mkEl('span', 'cloud-owned-badge weapon-level', `Lv.${lvl} · 공격력 ${dmg}`));
      const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '장착 해제' : (locked ? '2층 이상에서만' : '장착'));
      b.type = 'button';
      b.dataset.weapon = item.id;
      b.disabled = locked;
      b.addEventListener('click', () => doCloudEquip('weapon', on ? null : item.id));
      right.appendChild(b);
      const enh = mkEl('button', 'btn small secondary cloud-enhance-btn', `강화 (${formatWon(cloudEnhanceCostClient(item, lvl))} · ${Math.round(cloudEnhanceChanceClient(lvl) * 100)}%)`);
      enh.type = 'button';
      enh.dataset.enhance = item.id;
      enh.disabled = (state.cloud.floor || 1) < CLOUD_WEAPON_SHOP_MIN_FLOOR || Boolean(state.cloud.enhanceBusy);
      enh.addEventListener('click', () => doCloudEnhance(item.id));
      right.appendChild(enh);
    } else if (item.kind === 'skin') {
      const on = cit.equipped.skin === item.id;
      const b = mkEl('button', 'btn small ' + (on ? 'secondary' : 'primary'), on ? '장착 해제' : '장착');
      b.type = 'button';
      b.dataset.skin = item.id;
      b.addEventListener('click', () => doCloudEquip('skin', on ? null : item.id));
      right.appendChild(b);
    } else if (item.kind === 'collectible') {
      right.appendChild(mkEl('span', 'cloud-owned-badge', `×${qty} · 수집품`));
    }
    row.appendChild(right);
    return row;
  }

  // v5.0.0: 무기 무제한 강화 — 성공 +1 · 실패 -1(최소 1)
  async function doCloudEnhance(weaponId) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.enhanceBusy) return;
    c.enhanceBusy = true;
    const r = await cloudApi('/api/cloud/weapon/enhance', { weaponId });
    c.enhanceBusy = false;
    if (!r.ok) { showToast(r.json.error || '강화하지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    c.lastEnhance = { weaponId, success: Boolean(r.json.success), level: r.json.level, prevLevel: r.json.prevLevel, damage: r.json.damage, cost: r.json.cost, at: Date.now() };
    showToast(r.json.success
      ? `${r.json.name} 강화 성공! Lv.${r.json.prevLevel} → Lv.${r.json.level} (공격력 ${r.json.damage})`
      : `${r.json.name} 강화 실패… Lv.${r.json.prevLevel} → Lv.${r.json.level} (비용 ${formatWon(r.json.cost)})`);
    rerenderPanel();
  }

  // v5.0.0: 어디서나 돈 송금
  async function doCloudTransfer(to, amount) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    const target = String(to || '').trim().toLowerCase();
    const amt = Math.floor(Number(String(amount || '').replace(/[^0-9]/g, '')));
    if (!target) { showToast('보낼 상대 아이디를 입력해 주세요.'); return; }
    if (!Number.isFinite(amt) || amt < 1) { showToast('보낼 금액을 입력해 주세요.'); return; }
    if (c.transferBusy) return;
    c.transferBusy = true;
    const r = await cloudApi('/api/cloud/transfer', { to: target, amount: amt });
    c.transferBusy = false;
    if (!r.ok) { showToast(r.json.error || '송금하지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    showToast(`${r.json.to.nickname || r.json.to.username}님에게 ${formatWon(r.json.amount)}을(를) 보냈어요!`);
    rerenderPanel();
  }

  // v5.0.0: 6층 천상 뽑기 — 1회 500,000원 · 화려한 빛기둥/폭죽/등급별 카드 공개 연출
  function showCloudGachaOverlay(results) {
    const c = state.cloud;
    const ov = els.cloudGachaOverlay;
    if (!ov || !els.cloudGachaCards) return;
    c.gachaOverlayOpen = true;
    els.cloudGachaCards.textContent = '';
    (results || []).forEach((res, i) => {
      const card = mkEl('div', `gacha-card rarity-${res.rarity}`);
      card.dataset.rarity = res.rarity;
      card.dataset.itemId = res.item && res.item.id;
      card.style.animationDelay = `${i * 90}ms`;
      if (res.rarityColor) card.style.setProperty('--rarity', res.rarityColor);
      card.appendChild(mkEl('span', 'gacha-card-rarity', `${res.rarityLabel} · ${res.priceRange || ''}`));
      card.appendChild(mkEl('strong', 'gacha-card-name', (res.item && res.item.name) || '???'));
      card.appendChild(mkEl('span', 'gacha-card-price', formatWon((res.item && res.item.price) || 0)));
      card.appendChild(mkEl('span', 'gacha-card-desc', (res.item && res.item.desc) || ''));
      if (res.isNew) card.appendChild(mkEl('span', 'gacha-card-new', 'NEW'));
      els.cloudGachaCards.appendChild(card);
    });
    if (els.cloudGachaFireworks) {
      els.cloudGachaFireworks.textContent = '';
      const best = (results || []).reduce((m, r) => Math.max(m, ['rare', 'super_rare', 'hero', 'mythic', 'legend'].indexOf(r.rarity)), 0);
      const count = 14 + best * 10;
      for (let i = 0; i < count; i += 1) {
        const spark = mkEl('i', 'gacha-spark');
        spark.style.left = `${Math.round(Math.random() * 100)}%`;
        spark.style.top = `${Math.round(Math.random() * 100)}%`;
        spark.style.animationDelay = `${Math.round(Math.random() * 700)}ms`;
        spark.style.setProperty('--dx', `${Math.round((Math.random() * 2 - 1) * 160)}px`);
        spark.style.setProperty('--dy', `${Math.round((Math.random() * 2 - 1) * 160)}px`);
        els.cloudGachaFireworks.appendChild(spark);
      }
    }
    ov.hidden = false;
    ov.classList.remove('show');
    void ov.offsetWidth;
    ov.classList.add('show');
    ov.dataset.bestRarity = (results && results.length) ? results.reduce((b, r) => (['rare', 'super_rare', 'hero', 'mythic', 'legend'].indexOf(r.rarity) > ['rare', 'super_rare', 'hero', 'mythic', 'legend'].indexOf(b) ? r.rarity : b), results[0].rarity) : 'rare';
  }
  function closeCloudGachaOverlay() {
    if (els.cloudGachaOverlay) { els.cloudGachaOverlay.hidden = true; els.cloudGachaOverlay.classList.remove('show'); }
    state.cloud.gachaOverlayOpen = false;
  }
  async function doCloudGachaPull(count) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.gachaBusy) return;
    c.gachaBusy = true;
    const r = await cloudApi('/api/cloud/gacha/pull', { count: Number(count) || 1 });
    c.gachaBusy = false;
    if (!r.ok) { showToast(r.json.error || '뽑지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    c.lastGacha = r.json.results || [];
    const best = c.lastGacha.reduce((b, x) => (['rare', 'super_rare', 'hero', 'mythic', 'legend'].indexOf(x.rarity) > ['rare', 'super_rare', 'hero', 'mythic', 'legend'].indexOf(b) ? x.rarity : b), 'rare');
    showToast(`천상 뽑기 ${r.json.count}회 완료! 최고 등급: ${c.lastGacha.find((x) => x.rarity === best)?.rarityLabel || ''} - ${c.lastGacha.find((x) => x.rarity === best)?.item?.name || ''}`);
    showCloudGachaOverlay(c.lastGacha);
    rerenderPanel();
  }

  function rerenderPanel() {
    const c = state.cloud;
    if (c.panel) renderCityPanel();
  }

  // ---- v4.1.0: 앉아서 하는 근무 (게임 1시간 = 실제 10초) ----
  function workRemainingMs(work) {
    if (!work) return 0;
    if (work.endsAtLocal != null) return work.endsAtLocal - Date.now();
    return Number(work.endsAt || 0) - Date.now();
  }
  function setMyWorkSession(session, serverNow) {
    const c = state.cloud;
    if (!session) {
      c.work = null;
      const me = c.you ? c.participants.get(c.you.id) : null;
      if (me) me.work = null;
      updateCloudWorkStatus();
      if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
      return;
    }
    const nowSrv = Number(serverNow) || Date.now();
    const remaining = Math.max(0, Number(session.endsAt) - nowSrv);
    c.work = { ...session, endsAtLocal: Date.now() + remaining };
    const me = c.you ? c.participants.get(c.you.id) : null;
    if (me) me.work = session;
    updateCloudWorkStatus();
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
  }
  function updateCloudWorkStatus() {
    const c = state.cloud;
    const el = els.cloudWorkStatus;
    if (!el) return;
    const wasHidden = el.hidden;
    if (!c.work) {
      if (!el.hidden) el.hidden = true;
    } else {
      const w = c.work;
      const remain = Math.max(0, workRemainingMs(w));
      const dur = Math.max(1, Number(w.durationMs) || (Number(w.hours) || 1) * CLOUD_GAME_HOUR_MS);
      el.hidden = false;
      if (els.cloudWorkStatusText) els.cloudWorkStatusText.textContent = `${w.jobName} · ${w.hours}시간 근무 중`;
      if (els.cloudWorkStatusTime) els.cloudWorkStatusTime.textContent = remain > 0 ? `남은 ${formatMmSs(remain)}` : '완료!';
      if (els.cloudWorkStatusFill) els.cloudWorkStatusFill.style.width = `${Math.max(0, Math.min(100, (1 - remain / dur) * 100)).toFixed(1)}%`;
    }
    // HUD 높이가 바뀌면 바로 아래 미니맵을 다시 배치합니다.
    if (el.hidden !== wasHidden) { try { positionCloudMinimap(); } catch (_) {} }
  }
  function updateWorkPanelLive() {
    const c = state.cloud;
    const w = c.work;
    const fill = document.getElementById('cloud-work-session-fill');
    const time = document.getElementById('cloud-work-session-time');
    if (!w || !fill || !time) return;
    const remain = Math.max(0, workRemainingMs(w));
    const dur = Math.max(1, Number(w.durationMs) || (Number(w.hours) || 1) * CLOUD_GAME_HOUR_MS);
    fill.style.width = `${Math.max(0, Math.min(100, (1 - remain / dur) * 100)).toFixed(1)}%`;
    time.textContent = remain > 0 ? formatMmSs(remain) : '완료!';
  }
  function updateCasinoPanelLive() {
    const c = state.cloud;
    const st = c.casino;
    if (!st || st.phase !== 'spinning' || !st.spin) return;
    const el = document.querySelector('#casino-result-box .casino-result-text');
    if (!el) return;
    const remain = Math.max(0, Math.ceil((Number(st.spin.endsAt) - Date.now()) / 1000));
    el.textContent = `돌림판이 돌아가는 중… ${remain}초`;
  }
  function cloudGameClockText() {
    // 실제 10초 = 게임 1시간 · 하루 24시간 (자정 00:00부터 다시)
    const gh = Math.floor(Date.now() / CLOUD_GAME_HOUR_MS) % 24;
    return `게임 ${String(gh).padStart(2, '0')}:00`;
  }
  function tickCloudLive(ts) {
    const c = state.cloud;
    const nowMs = ts || ((window.performance && performance.now) ? performance.now() : Date.now());
    if (nowMs - (c.lastClockTick || 0) > 120) {
      c.lastClockTick = nowMs;
      const text = cloudGameClockText();
      if (text !== c.lastClockText) {
        c.lastClockText = text;
        if (els.cloudClock) els.cloudClock.textContent = text;
      }
      updateCloudWorkStatus();
      // v4.2.0: 결투장 KO 자동 회복(3초) · 공격 쿨타임 · 무대 진입/이탈 감지
      if (c.koUntil && Date.now() >= c.koUntil) {
        c.koUntil = 0;
        c.hp = CLOUD_FIGHT.hpMax;
        const me = c.you ? c.participants.get(c.you.id) : null;
        if (me) { me.hp = CLOUD_FIGHT.hpMax; me.ko = false; me.koUntil = 0; }
        if (c.ws && c.ws.readyState === WebSocket.OPEN) { try { c.ws.send(JSON.stringify({ type: 'cloud-respawn' })); } catch (_) {} }
      }
      if (c.joined) updateCloudFightHud(false);
      if (c.panel) {
        if (c.panel.kind === 'work') updateWorkPanelLive();
        else if (c.panel.kind === 'casino') updateCasinoPanelLive();
      }
    }
    // 돌림판 3D 휠을 같은 속도감(감속)으로 함께 회전시킵니다.
    if (c.roulette3dSpin) {
      const a = c.roulette3dSpin;
      const t = Math.min(1, Math.max(0, (Date.now() - a.startedAt) / a.dur));
      const ease = 1 - Math.pow(1 - t, 3);
      c.rouletteAngle3d = a.from + (a.to - a.from) * ease;
      if (t >= 1) c.roulette3dSpin = null;
      if (c.mode3d && c.three && typeof c.three.setRoulette === 'function') c.three.setRoulette(c.rouletteAngle3d);
    }
    if (c.work) {
      if (c.workFinishing) { /* 대기 */ }
      else if (workRemainingMs(c.work) <= 0) {
        const stillSeated = Boolean(c.sitting && c.sitting.seatId === c.work.seatId);
        if (stillSeated) finishCloudWork();
        else cancelCloudWork({ silent: true });
      }
    }
  }

  async function doCloudWorkStart(jobId, seatId, hours) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.panelBusy) return;
    if (!seatId || !isCloudWorkSeat(seatId)) { showToast('업무용 의자에 앉아야 근무를 시작할 수 있어요.'); return; }
    c.panelBusy = true;
    rerenderPanel();
    const r = await cloudApi('/api/cloud/work/start', { job: jobId, seatId, hours });
    c.panelBusy = false;
    if (!r.ok) {
      if (r.json && r.json.citizen) applyCitizenSnapshot(r.json.citizen);
      showToast(r.json.error || '근무를 시작하지 못했어요.');
      rerenderPanel();
      return;
    }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    setMyWorkSession(r.json.workSession, r.json.now || Date.now());
    showToast(`${r.json.workSession.jobName}에서 ${hours}시간 근무를 시작했어요. ${hours * 10}초 동안 의자에 앉아 있어요.`);
    rerenderPanel();
  }

  async function finishCloudWork() {
    const c = state.cloud;
    if (!c.work || c.workFinishing) return;
    c.workFinishing = true;
    const r = await cloudApi('/api/cloud/work/finish', {});
    c.workFinishing = false;
    if (!r.ok) {
      if (r.json && r.json.code === 'work_not_done') { rerenderPanel(); return; }
      if (r.json && (r.json.code === 'no_work_session' || r.json.code === 'work_expired')) setMyWorkSession(null);
      showToast(r.json.error || '급여를 받지 못했어요.');
      rerenderPanel();
      return;
    }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    c.lastWork = r.json.result;
    setMyWorkSession(null);
    showCloudWorkFx(r.json.result);
    showToast(`${r.json.result.jobName} ${r.json.result.hours}시간 근무 완료! +${formatWon(r.json.result.total)}`);
    rerenderPanel();
  }

  async function cancelCloudWork(opts = {}) {
    const c = state.cloud;
    if (!c.work) return;
    setMyWorkSession(null);
    await cloudApi('/api/cloud/work/cancel', {});
    if (!opts.silent) { showToast('근무를 취소했어요. 급여는 지급되지 않아요.'); rerenderPanel(); }
  }

  async function refreshCloudWork() {
    const c = state.cloud;
    if (!c.joined || c.citizenGuest || c.workRestoring) return;
    c.workRestoring = true;
    try {
      const res = await authFetch('/api/cloud/work/status', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok) {
        if (data.workSession) setMyWorkSession(data.workSession, data.now);
        else if (c.work) setMyWorkSession(null);
      }
    } catch (_) { /* keep */ }
    c.workRestoring = false;
  }

  function showCloudWorkFx(result) {
    const el = els.cloudWorkFx;
    if (!el || !result) return;
    el.textContent = '';
    el.className = `cloud-work-fx luck-${result.luck.id}`;
    const badge = mkEl('div', 'cloud-work-fx-badge', result.luck.label);
    const jobline = mkEl('div', 'cloud-work-fx-job', `${result.jobName} · ${result.hours || 1}시간 근무`);
    const amount = mkEl('div', 'cloud-work-fx-amount', `+${formatWon(result.total)}`);
    const detail = mkEl('div', 'cloud-work-fx-detail', `시급 ${formatWon(result.base)} × ${result.hours || 1}시간 × 층 ${result.floorMult} × 운 ${result.luck.mult}${result.buffMult > 1 ? ` × 버프 ${result.buffMult}` : ''}${result.bonus ? ` + 보너스 ${formatWon(result.bonus)}` : ''}`);
    const msg = mkEl('div', 'cloud-work-fx-msg', result.luck.message || '');
    el.appendChild(badge); el.appendChild(jobline); el.appendChild(amount); el.appendChild(detail); el.appendChild(msg);
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    window.clearTimeout(c_workFxTimer);
    c_workFxTimer = window.setTimeout(() => { el.hidden = true; el.classList.remove('show'); }, result.luck.id === 'fever' || result.luck.id === 'jackpot' ? 3600 : 2600);
  }
  let c_workFxTimer = null;

  // ---- v4.2.0: 구름 결투장 클라이언트 — v4.3.0: 1층은 무대 안 맨손 전투 · 2층 이상은 무기/맨손 자유 전투 ----
  function cloudFightKnockedOut() {
    const c = state.cloud;
    return c.koUntil > Date.now();
  }
  function cloudWeaponItem(id) {
    if (!id) return null;
    const cat = state.cloud.catalog;
    const fromCat = cat && Array.isArray(cat.items) ? cat.items.find((i) => i.id === id && i.kind === 'weapon') : null;
    return fromCat || CLOUD_WEAPON_FALLBACK[id] || null;
  }
  function cloudActiveWeapon() {
    const c = state.cloud;
    if ((c.floor || 1) < CLOUD_FIGHT.weaponMinFloor) return null; // 1층에서는 무기 무효
    return cloudWeaponItem(c.weapon);
  }
  function cloudFightStats() {
    const w = cloudActiveWeapon();
    if (w) {
      // v5.0.0: 강화 레벨에 따른 실제 공격력
      const lvl = cloudWeaponLevelOf(w.id);
      return {
        id: w.id, name: w.name, kind: w.weapon || 'melee', level: lvl, damage: cloudWeaponDamageAtClient(w, lvl),
        baseDamage: Number(w.damage) || CLOUD_FIGHT.damage,
        range: Number(w.range) || CLOUD_FIGHT.range, cooldownMs: Number(w.cooldownMs) || CLOUD_FIGHT.cooldownMs,
        aoeRadius: Number(w.aoeRadius) || 0, rideSpeed: Number(w.rideSpeed) || 0, durability: Number(w.durability) || 0, bare: false
      };
    }
    return { id: null, name: '맨손', kind: 'melee', level: 0, damage: CLOUD_FIGHT.damage, range: CLOUD_FIGHT.range, cooldownMs: CLOUD_FIGHT.cooldownMs, aoeRadius: 0, rideSpeed: 0, durability: 0, bare: true };
  }
  function cloudCanFightHere() {
    const c = state.cloud;
    if (!c.joined) return false;
    if ((c.floor || 1) >= CLOUD_FIGHT.freeFromFloor) return true;
    return cloudInArena(c.myPos.x, c.myPos.y);
  }
  function resetCloudFightState() {
    const c = state.cloud;
    c.hp = CLOUD_FIGHT.hpMax;
    c.koUntil = 0;
    c.inArena = false;
    c.lastAttackSent = 0;
    c.attackCooldownUntil = 0;
    c.lastHitAt = 0;
    c.lastHitBy = '';
    c.lastDamage = 0;
    if (els.cloudKoBanner) { els.cloudKoBanner.hidden = true; els.cloudKoBanner.textContent = ''; }
    if (els.cloudFightHud) { els.cloudFightHud.hidden = true; els.cloudFightHud.classList.remove('ko'); }
  }
  function cloudFightNearestTarget() {
    const c = state.cloud;
    const stats = cloudFightStats();
    const free = (c.floor || 1) >= CLOUD_FIGHT.freeFromFloor;
    const now = Date.now();
    let best = null;
    for (const p of c.participants.values()) {
      if (cloudIsMe(p.id)) continue;
      if (p.ko && (!p.koUntil || p.koUntil > now)) continue;
      const px = p.dx != null ? p.dx : p.x;
      const py = p.dy != null ? p.dy : p.y;
      if (!free && !cloudInArena(px, py)) continue;
      // 2층 이상: 일터 근무 중·도박장 착석 중인 상대는 제외
      if (free && (p.sitting || (p.work && (Number(p.work.endsAt) || 0) > now))) continue;
      const d = Math.hypot(px - c.myPos.x, py - c.myPos.y);
      if (d > stats.range) continue;
      if (!best || d < best.dist) best = { p, dist: d };
    }
    return best;
  }
  function doCloudAttack(aim) {
    const c = state.cloud;
    if (!c.open || !c.joined) return false;
    if (c.house) { showToast('집 안에서는 공격할 수 없어요.'); return false; }
    const free = (c.floor || 1) >= CLOUD_FIGHT.freeFromFloor;
    if (!free && !cloudInArena(c.myPos.x, c.myPos.y)) { showToast('구름 결투장 안에서만 공격할 수 있어요. (2층 이상은 어디서나 전투 가능)'); return false; }
    if (cloudFightKnockedOut()) { showToast('쓰러진 상태예요. 3초 뒤 다시 일어나요.'); return false; }
    if (c.work && workRemainingMs(c.work) > 0) { showToast('근무 중에는 공격할 수 없어요.'); return false; }
    const stats = cloudFightStats();
    const now = Date.now();
    if (now - c.lastAttackSent < stats.cooldownMs) return false;
    if (c.sitting) standUpFromSeat();
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) return false;
    // v5.0.0: 투사체 조준 방식 — 클릭/터치한 지점(aim) 또는 1인칭 크로스헤어/최근 조준점으로 발사
    let aimX = null; let aimY = null; let targetId = null;
    const gun = cloudIsGunWeapon(cloudActiveWeapon());
    if (aim && Number.isFinite(Number(aim.x)) && Number.isFinite(Number(aim.y))) {
      aimX = Number(aim.x); aimY = Number(aim.y);
    } else if (c.mode3d && c.three && gun && c.firstPersonActive && typeof c.three.centerAimPoint === 'function') {
      const ap = c.three.centerAimPoint(stats.range);
      if (ap) { aimX = ap.x; aimY = ap.y; }
    }
    if (aimX == null) {
      if (c.mode3d && c.three && gun && c.aimPoint) { aimX = c.aimPoint.x; aimY = c.aimPoint.y; }
    }
    if (aimX == null) {
      const t = cloudFightNearestTarget();
      if (!t) { showToast('사거리 안에 상대가 없어요. 가까이 다가가세요.'); return false; }
      const txx = t.p.dx != null ? t.p.dx : t.p.x;
      const tyy = t.p.dy != null ? t.p.dy : t.p.y;
      if (c.mode3d) { aimX = txx; aimY = tyy; }
      else { targetId = t.p.id; aimX = txx; aimY = tyy; }
    }
    c.lastAttackSent = now;
    c.attackCooldownUntil = now + stats.cooldownMs;
    const me = c.you ? c.participants.get(c.you.id) : null;
    if (me) me.attackAt = (window.performance && performance.now) ? performance.now() : Date.now();
    const payload = { type: 'cloud-attack', weaponId: stats.id || null, aimX: Math.round(aimX), aimY: Math.round(aimY) };
    if (targetId) payload.targetId = targetId;
    try { c.ws.send(JSON.stringify(payload)); } catch (_) { return false; }
    updateCloudFightHud(true);
    return true;
  }
  function doCloudRespawn() {
    const c = state.cloud;
    if (!c.joined) return;
    if (!cloudFightKnockedOut() && c.hp >= CLOUD_FIGHT.hpMax) return;
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-respawn' })); } catch (_) {}
    }
  }
  function showCloudFightBanner(text) {
    const c = state.cloud;
    if (!text) return;
    c.fightBanner = text;
    c.fightBannerAt = Date.now();
    const el = els.cloudKoBanner;
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    window.clearTimeout(c.fightBannerTimer);
    c.fightBannerTimer = window.setTimeout(() => { el.hidden = true; el.classList.remove('show'); }, 2800);
  }
  function updateCloudFightHud(force) {
    const c = state.cloud;
    const now = Date.now();
    const free = (c.floor || 1) >= CLOUD_FIGHT.freeFromFloor;
    const inside = Boolean(c.joined && cloudInArena(c.myPos.x, c.myPos.y));
    const canFight = Boolean(c.joined && (free || inside));
    if (inside !== c.inArena) c.inArena = inside;
    // 1층에서 무대 밖으로 나가면 체력·KO 를 100 으로 되돌립니다 (서버도 같은 규칙). 2층 이상은 어디서나 유지.
    if (!free && !inside && c.joined && (c.hp !== CLOUD_FIGHT.hpMax || c.koUntil)) {
      c.hp = CLOUD_FIGHT.hpMax;
      c.koUntil = 0;
      const me = c.you ? c.participants.get(c.you.id) : null;
      if (me) { me.hp = CLOUD_FIGHT.hpMax; me.ko = false; }
    }
    const ko = c.koUntil > now;
    const stats = cloudFightStats();
    const busy = Boolean(c.work && workRemainingMs(c.work) > 0);
    const show = Boolean(canFight && !c.panel && !c.house);
    const hud = els.cloudFightHud;
    if (hud) {
      if (hud.hidden === show) hud.hidden = !show;
      hud.classList.toggle('ko', ko);
      if (hud.dataset.inArena !== (inside ? '1' : '0')) hud.dataset.inArena = inside ? '1' : '0';
      if (hud.dataset.freeFight !== (free ? '1' : '0')) hud.dataset.freeFight = free ? '1' : '0';
      if (hud.dataset.weapon !== (stats.id || 'bare')) hud.dataset.weapon = stats.id || 'bare';
    }
    // v4.3.0: HUD 무기 정보 — 장착 무기(또는 맨손) 이름·공격력·사거리
    const wName = document.getElementById('cloud-weapon-name');
    const wStats = document.getElementById('cloud-weapon-stats');
    if (wName && wName.textContent !== stats.name) wName.textContent = stats.name;
    if (wStats) {
      const txt = `공격력 ${stats.damage} · 사거리 ${stats.range}${stats.aoeRadius ? ` · 폭발 ${stats.aoeRadius}` : ''}${stats.id === 'cloud_jet' ? ' · 속도 620' : ''}`;
      if (wStats.textContent !== txt) wStats.textContent = txt;
    }
    if (els.cloudHpText) {
      const hp = Math.max(0, Math.min(CLOUD_FIGHT.hpMax, Math.round(Number(c.hp) || 0)));
      const label = `${hp}/${CLOUD_FIGHT.hpMax}`;
      if (els.cloudHpText.textContent !== label) els.cloudHpText.textContent = label;
      if (els.cloudHpFill && els.cloudHpFill.dataset.pct !== String(hp)) {
        els.cloudHpFill.dataset.pct = String(hp);
        els.cloudHpFill.style.width = `${(hp / CLOUD_FIGHT.hpMax) * 100}%`;
      }
    }
    if (els.cloudAttackBtn) {
      const cool = Math.max(0, c.attackCooldownUntil - now);
      const disabled = ko || cool > 0 || !canFight || busy;
      if (els.cloudAttackBtn.disabled !== disabled) els.cloudAttackBtn.disabled = disabled;
      const label = ko ? '쓰러짐' : (busy ? '근무 중' : (cool > 0 ? `공격 (${(Math.ceil(cool / 100) / 10).toFixed(1)}s)` : '공격'));
      if (els.cloudAttackLabel && els.cloudAttackLabel.textContent !== label) els.cloudAttackLabel.textContent = label;
    }
    if (els.cloudRespawnBtn) {
      if (els.cloudRespawnBtn.hidden === ko) els.cloudRespawnBtn.hidden = !ko;
    }
    syncCloudFpsMode();
    updateCloudVehicleHud();
    if (els.cloudDoomHud) {
      const showDoom = Boolean(c.joined && !c.house && !c.ground.open && (c.floor || 1) === 8);
      if (els.cloudDoomHud.hidden === showDoom) els.cloudDoomHud.hidden = !showDoom;
    }
  }
  function handleCloudAttackEvent(msg) {
    const c = state.cloud;
    const nowPerf = (window.performance && performance.now) ? performance.now() : Date.now();
    const nowMs = Date.now();
    const attacker = c.participants.get(msg.attackerId);
    if (attacker) attacker.attackAt = nowPerf;
    // v5.0.0: 빗나간 투사체(miss) — 궤적 이펙트만 재생하고 피해 없음
    if (msg.miss) {
      if (c.three && typeof c.three.playAttackFx === 'function') {
        try {
          const aim = msg.aim || {};
          c.three.playAttackFx({ ...msg, type: 'cloud-attack', hits: [{ id: null, x: aim.endX != null ? aim.endX : msg.x, y: aim.endY != null ? aim.endY : msg.y }] });
        } catch (_) {}
      }
      if (cloudIsMe(msg.attackerId)) c.attackCooldownUntil = Math.max(c.attackCooldownUntil, nowMs + (Number(msg.cooldownMs) || cloudFightStats().cooldownMs));
      c.lastAttack = { ...msg };
      return;
    }
    c.lastAttack = { ...msg };
    const hits = Array.isArray(msg.hits) && msg.hits.length
      ? msg.hits
      : [{ id: msg.targetId, nickname: msg.targetNickname, damage: msg.damage, hp: msg.hp, hpBefore: msg.hpBefore, ko: msg.ko, koMs: msg.koMs, x: msg.x, y: msg.y }];
    const fallbackDmg = Number(msg.damage) || CLOUD_FIGHT.damage;
    for (const h of hits) {
      const target = c.participants.get(h.id);
      const hitDmg = Number(h.damage != null ? h.damage : fallbackDmg) || 0;
      if (target) {
        target.hitAt = nowPerf;
        target.hp = Number(h.hp) || 0;
        if (h.ko) { target.ko = true; target.koUntil = nowMs + (Number(h.koMs) || CLOUD_FIGHT.koMs); }
        cloudShowDamage(target, hitDmg);
        updateCloudParticipantDom(target);
      }
      if (cloudIsMe(h.id)) {
        c.hp = Number(h.hp) || 0;
        c.lastHitAt = nowMs;
        c.lastHitBy = msg.attackerNickname || '';
        c.lastDamage = hitDmg;
        c.myPos.x = Number(h.x) || c.myPos.x;
        c.myPos.y = Number(h.y) || c.myPos.y;
        c.lastSent.x = c.myPos.x;
        c.lastSent.y = c.myPos.y;
        c.myTarget = null;
        if (h.ko) {
          c.koUntil = nowMs + (Number(h.koMs) || CLOUD_FIGHT.koMs);
          if (c.sitting) standUpFromSeat();
        }
      }
    }
    if (cloudIsMe(msg.attackerId)) c.attackCooldownUntil = Math.max(c.attackCooldownUntil, nowMs + (Number(msg.cooldownMs) || cloudFightStats().cooldownMs));
    // v4.3.0: 무기 공격 이펙트 재생 (총알 궤적 · 폭발 · 미사일 · 근접 섬광)
    if (c.three && typeof c.three.playAttackFx === 'function') { try { c.three.playAttackFx(msg); } catch (_) {} }
    updateCloudFightHud(true);
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
  }
  function handleCloudKoEvent(msg) {
    const c = state.cloud;
    const text = msg.text || `${msg.attackerNickname || '누군가'}님이 ${msg.targetNickname || '상대'}님을 쓰러뜨렸어요!`;
    c.lastKo = { attackerId: msg.attackerId || '', attackerNickname: msg.attackerNickname || '', targetId: msg.targetId || '', targetNickname: msg.targetNickname || '', text, at: Date.now() };
    const target = c.participants.get(msg.targetId);
    if (target) { target.ko = true; target.koUntil = Date.now() + (Number(msg.koMs) || CLOUD_FIGHT.koMs); target.hp = 0; }
    showCloudFightBanner(text);
    showToast(text);
    updateCloudFightHud(true);
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
  }
  function handleCloudHpEvent(msg) {
    const c = state.cloud;
    const hp = Number(msg.hp);
    const value = Number.isFinite(hp) ? Math.max(0, Math.min(CLOUD_FIGHT.hpMax, hp)) : CLOUD_FIGHT.hpMax;
    const p = c.participants.get(msg.id);
    if (p) { p.hp = value; if (!msg.ko) { p.ko = false; p.koUntil = 0; } }
    if (cloudIsMe(msg.id)) {
      c.hp = value;
      if (!msg.ko) c.koUntil = 0;
    }
    updateCloudFightHud(true);
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
  }
  function bindCloudFightUi() {
    const c = state.cloud;
    if (c.fightBound) return;
    c.fightBound = true;
    if (els.cloudAttackBtn) els.cloudAttackBtn.addEventListener('click', (e) => { e.stopPropagation(); doCloudAttack(); });
    if (els.cloudRespawnBtn) els.cloudRespawnBtn.addEventListener('click', (e) => { e.stopPropagation(); doCloudRespawn(); });
  }

  // ---- v4.1.0: 돌림판 도박장 클라이언트 ----
  function casinoSectorPath(cx, cy, r, a0, a1) {
    const x0 = cx + r * Math.sin(a0), y0 = cy - r * Math.cos(a0);
    const x1 = cx + r * Math.sin(a1), y1 = cy - r * Math.cos(a1);
    const large = (a1 - a0) > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
  }
  function buildCasinoWheel(bets, total, myId) {
    const wrap = mkEl('div', 'casino-wheel');
    const pointer = mkEl('span', 'casino-wheel-pointer');
    pointer.setAttribute('aria-hidden', 'true');
    wrap.appendChild(pointer);
    const rotor = mkEl('div', 'casino-wheel-rotor');
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'casino-wheel-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', '돌림판');
    const cx = 100, cy = 100, r = 92;
    let segments;
    if (bets && bets.length && total > 0) {
      let acc = 0;
      segments = bets.map((b) => {
        const startFrac = acc / total;
        acc += Number(b.amount) || 0;
        return { startFrac, endFrac: acc / total, color: b.color, name: b.nickname, amount: b.amount, id: b.id };
      });
    } else {
      segments = CLOUD_CASINO_COLORS.map((col, i) => ({ startFrac: i / 6, endFrac: (i + 1) / 6, color: col, name: '', amount: 0, id: '' }));
    }
    for (const s of segments) {
      const a0 = s.startFrac * Math.PI * 2;
      const a1 = s.endFrac * Math.PI * 2;
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', casinoSectorPath(cx, cy, r, a0, a1));
      p.setAttribute('fill', s.color || '#3b5bdb');
      p.setAttribute('stroke', '#ffffff');
      p.setAttribute('stroke-width', '2');
      if (s.id && s.id === myId) p.setAttribute('stroke', '#ffe066');
      if (s.id && s.id === myId) p.setAttribute('stroke-width', '4');
      svg.appendChild(p);
      if (s.amount > 0 && (a1 - a0) > 0.14) {
        const mid = (a0 + a1) / 2;
        const lx = cx + Math.sin(mid) * 56, ly = cy - Math.cos(mid) * 56;
        const t1 = document.createElementNS(NS, 'text');
        t1.setAttribute('x', lx.toFixed(1));
        t1.setAttribute('y', (ly - 2).toFixed(1));
        t1.setAttribute('text-anchor', 'middle');
        t1.setAttribute('class', 'casino-sector-name');
        t1.textContent = String(s.name || '').slice(0, 5);
        svg.appendChild(t1);
        const t2 = document.createElementNS(NS, 'text');
        t2.setAttribute('x', lx.toFixed(1));
        t2.setAttribute('y', (ly + 11).toFixed(1));
        t2.setAttribute('text-anchor', 'middle');
        t2.setAttribute('class', 'casino-sector-amount');
        t2.textContent = formatWon(s.amount);
        svg.appendChild(t2);
      }
    }
    const hub = document.createElementNS(NS, 'circle');
    hub.setAttribute('cx', cx);
    hub.setAttribute('cy', cy);
    hub.setAttribute('r', '16');
    hub.setAttribute('fill', '#f7e6a8');
    hub.setAttribute('stroke', '#8a6a12');
    hub.setAttribute('stroke-width', '3');
    svg.appendChild(hub);
    rotor.appendChild(svg);
    wrap.appendChild(rotor);
    return wrap;
  }
  function setCasinoRotor(rotor, rot, transitionMs) {
    if (!rotor) return;
    const mod = ((rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (transitionMs && transitionMs > 0) rotor.style.transition = `transform ${Math.round(transitionMs)}ms cubic-bezier(0.12, 0.72, 0.18, 1)`;
    else rotor.style.transition = 'none';
    rotor.style.transform = `rotate(${mod.toFixed(5)}rad)`;
  }
  function casinoBetAmount() {
    const c = state.cloud;
    if (c.casinoBetInput !== '' && c.casinoBetInput != null) {
      const n = Math.floor(Number(String(c.casinoBetInput).replace(/[^0-9]/g, '')));
      if (Number.isFinite(n) && n > 0) return n;
    }
    return Number(c.casinoBet) || 1000;
  }
  function updateCasinoBetButton(btn) {
    if (!btn) return;
    const c = state.cloud;
    const amount = casinoBetAmount();
    const cit = cloudCitizen();
    const st = c.casino || {};
    const myId = c.you ? c.you.id : null;
    const mine = (st.bets || []).find((b) => b.id === myId) || null;
    const need = amount - (mine ? Number(mine.amount) || 0 : 0);
    const poor = !cloudAdminUnlimited() && need > Number(cit.coins || 0);
    btn.textContent = poor ? `${formatWon(amount)} (원 부족)` : `베팅 확정 (${formatWon(amount)})`;
    btn.disabled = !Number.isFinite(amount) || amount < 1 || poor;
  }
  function placeCasinoBet(amount) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) { showToast('연결이 끊겨 베팅하지 못했어요.'); return; }
    if (!c.sitting || !isCloudCasinoSeat(c.sitting.seatId)) { showToast('도박장 테이블 의자에 앉아야 베팅할 수 있어요.'); return; }
    if (!Number.isInteger(amount) || amount < 1) { showToast('판돈을 1원 이상 입력해 주세요.'); return; }
    try { c.ws.send(JSON.stringify({ type: 'cloud-casino-bet', amount })); } catch (_) {}
  }
  function cancelCasinoBet() {
    const c = state.cloud;
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) return;
    try { c.ws.send(JSON.stringify({ type: 'cloud-casino-cancel' })); } catch (_) {}
  }
  function requestCasinoSpin() {
    const c = state.cloud;
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) return;
    if (!c.sitting || !isCloudCasinoSeat(c.sitting.seatId)) { showToast('도박장 테이블 의자에 앉아야 돌림판을 돌릴 수 있어요.'); return; }
    try { c.ws.send(JSON.stringify({ type: 'cloud-casino-spin' })); } catch (_) {}
  }
  function startCasinoSpin(spin) {
    const c = state.cloud;
    if (!spin) return;
    const dur = Number(spin.durationMs) || 4200;
    const elapsed = Math.max(0, Date.now() - (Number(spin.startedAt) || Date.now()));
    const remain = Math.max(400, dur - elapsed);
    const from = c.casinoWheelRot;
    const curMod = ((from % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const stop = Number(spin.stopAngle) || 0;
    const delta = (((stop - curMod) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const turns = Math.PI * 2 * 5;
    const to = from + turns + delta;
    c.casinoWheelRot = to;
    c.casinoSpinAnim = { startedAt: Date.now(), dur: remain, from, to, absEnd: Date.now() + remain, roundId: spin.roundId };
    const from3d = c.rouletteAngle3d;
    c.roulette3dSpin = { startedAt: Date.now(), dur: remain, from: from3d, to: from3d + turns + delta };
    if (c.panel && c.panel.kind === 'casino') renderCityPanel();
  }

  async function doCloudBuy(itemId) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.panelBusy) return;
    c.panelBusy = true;
    const r = await cloudApi('/api/cloud/buy', { itemId });
    c.panelBusy = false;
    if (!r.ok) { showToast(r.json.error || '구매하지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    showToast(`${r.json.item.name}${r.json.qty > 1 ? ` ×${r.json.qty}` : ''}을(를) 샀어요! (-${formatWon(r.json.cost)})`);
    rerenderPanel();
  }

  async function doCloudEquip(type, itemId) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.panelBusy) return;
    c.panelBusy = true;
    if (type === 'vehicle' && itemId && c.sitting) standUpFromSeat();
    const r = await cloudApi('/api/cloud/equip', { type, itemId });
    c.panelBusy = false;
    if (!r.ok) { showToast(r.json.error || '장착하지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    const item = cloudItemById(itemId);
    if (type === 'accessory') {
      const on = (r.json.equipped.accessories || []).includes(itemId);
      showToast(on ? `${item ? item.name : '악세서리'}을(를) 착용했어요!` : `${item ? item.name : '악세서리'}을(를) 벗었어요.`);
    } else if (type === 'vehicle') {
      if (itemId) showToast(`${item ? item.name : '자동차'}에 탑승했어요! 이동 속도가 빨라져요.`);
      else showToast('자동차에서 내렸어요.');
    } else if (type === 'home') {
      showToast(itemId ? `${item ? item.name : '집'}을(를) 내 집으로 정했어요.` : '내 집을 해제했어요.');
    } else if (type === 'weapon') {
      showToast(itemId ? `${item ? item.name : '무기'}을(를) 장착했어요! 2층 이상에서 어디서나 싸울 수 있어요.` : '무기를 해제했어요. (맨손)');
    } else if (type === 'skin') {
      showToast(itemId ? `${item ? item.name : '스킨'}을(를) 장착했어요! 화려한 3D 스킨이 적용됐어요.` : '스킨을 해제했어요.');
    }
    renderCloudHotbar();
    rerenderPanel();
  }

  async function exitCloudVehicle(opts = {}) {
    const c = state.cloud;
    if (!c.vehicle) return;
    c.panelBusy = true;
    const r = await cloudApi('/api/cloud/equip', { type: 'vehicle', itemId: null });
    c.panelBusy = false;
    if (!r.ok) { if (!opts.silent) showToast(r.json.error || '하차하지 못했어요.'); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    if (!opts.silent) { showToast('자동차에서 내렸어요.'); rerenderPanel(); }
  }

  async function doCloudUseItem(itemId) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.panelBusy) return;
    c.panelBusy = true;
    const r = await cloudApi('/api/cloud/use-item', { itemId });
    c.panelBusy = false;
    if (!r.ok) { showToast(r.json.error || '사용하지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    const gain = Number(r.json.energyGained) || 0;
    showToast(`${r.json.name || '아이템'}을(를) 사용했어요.${gain > 0 ? ` 기운 +${gain}` : ''}`);
    rerenderPanel();
  }

  async function doCloudRest() {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    const r = await cloudApi('/api/cloud/use-item', { rest: true });
    if (!r.ok) { showToast(r.json.error || '쉴 수 없어요.'); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    showToast(`내 집에서 푹 쉬었어요. 기운이 ${r.json.citizen.energy}까지 회복됐어요.`);
    rerenderPanel();
  }

  async function doCloudTierUp() {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    const r = await cloudApi('/api/cloud/tier-up', {});
    if (!r.ok) { showToast(r.json.error || '아직 승급할 수 없어요.'); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    showToast(`${r.json.tier}층으로 승급했어요! ${r.json.tier}층 도시가 열렸어요.`);
    if (c.panel) rerenderPanel();
  }

  // =========================================================================
  // v4.4.0 · 6층 천상 궁전 — 하단 인벤토리 퀵슬롯 · 조이스틱 · 점프 · 화면 클릭 방향 자동 공격
  //          귀족 금고/경찰 · 구름 코인 거래소 · 스킨
  // =========================================================================
  function cloudHotbarEntries() {
    const c = state.cloud;
    const cit = cloudCitizen();
    const cat = c.catalog;
    const entries = [];
    const owned = cit.owned || [];
    const findItem = (id) => {
      const fromCat = cat && Array.isArray(cat.items) ? cat.items.find((i) => i.id === id) : null;
      return fromCat || CLOUD_WEAPON_FALLBACK[id] || null;
    };
    for (const e of owned) {
      const item = findItem(e.id);
      if (!item) continue;
      if (item.kind === 'weapon') {
        entries.push({ id: item.id, kind: 'weapon', name: item.name, label: item.name, active: c.weapon === item.id, qty: 1, action: 'equip' });
      } else if (item.kind === 'vehicle') {
        entries.push({ id: item.id, kind: 'vehicle', name: item.name, label: item.name, active: c.vehicle === item.id, qty: 1, action: 'ride' });
      } else if (item.kind === 'skin') {
        entries.push({ id: item.id, kind: 'skin', name: item.name, label: item.name, active: c.skin === item.id, qty: 1, action: 'equip' });
      } else if (item.kind === 'food' || item.kind === 'cafe' || item.kind === 'mart') {
        entries.push({ id: item.id, kind: item.kind, name: item.name, label: item.name, active: false, qty: Number(e.qty) || 0, action: 'use' });
      }
    }
    // 장착 중인 아이템이 앞쪽에 오도록 정렬 (무기 → 스킨 → 차량 → 소지품)
    const order = { weapon: 0, skin: 1, vehicle: 2, food: 3, cafe: 4, mart: 5 };
    entries.sort((a, b) => (order[a.kind] - order[b.kind]) || (Number(b.active) - Number(a.active)));
    return entries.slice(0, 12);
  }

  function renderCloudHotbar() {
    const c = state.cloud;
    const bar = els.cloudHotbar;
    if (!bar) return;
    const show = Boolean(c.open && c.joined);
    if (bar.hidden === show) bar.hidden = !show;
    if (!show) return;
    const entries = cloudHotbarEntries();
    const key = JSON.stringify(entries.map((e) => [e.id, e.kind, e.active, e.qty]));
    if (key === c.hotbarKey) return;
    c.hotbarKey = key;
    bar.textContent = '';
    if (!entries.length) {
      const hint = mkEl('span', 'cloud-hotbar-empty', '가방이 비어 있어요 · 상점에서 무기·차량·스킨·음식을 사 보세요');
      bar.appendChild(hint);
      return;
    }
    for (const e of entries) {
      const btn = mkEl('button', 'cloud-hotbar-slot' + (e.active ? ' active' : '') + ` kind-${e.kind}`);
      btn.type = 'button';
      btn.dataset.slotItem = e.id;
      btn.dataset.slotKind = e.kind;
      btn.dataset.slotAction = e.action;
      btn.setAttribute('aria-pressed', e.active ? 'true' : 'false');
      const kindGlyph = e.kind === 'weapon' ? '무기' : e.kind === 'vehicle' ? '차량' : e.kind === 'skin' ? '스킨' : '소지품';
      const badge = e.active ? (e.action === 'ride' ? '탑승 중' : '장착 중') : (e.action === 'use' ? `×${e.qty}` : kindGlyph);
      btn.title = e.action === 'use' ? `${e.name} 사용하기` : (e.active ? `${e.name} 해제` : `${e.name} 장착`);
      const nm = mkEl('span', 'cloud-hotbar-name', e.label);
      const bd = mkEl('span', 'cloud-hotbar-badge', badge);
      btn.appendChild(nm);
      btn.appendChild(bd);
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        cloudHotbarUse(e);
      });
      bar.appendChild(btn);
    }
  }

  function cloudHotbarUse(e) {
    const c = state.cloud;
    if (!e) return;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (e.kind === 'weapon') doCloudEquip('weapon', e.active ? null : e.id);
    else if (e.kind === 'skin') doCloudEquip('skin', e.active ? null : e.id);
    else if (e.kind === 'vehicle') { if (e.active) exitCloudVehicle(); else doCloudEquip('vehicle', e.id); }
    else doCloudUseItem(e.id);
  }

  // ---- 가상 조이스틱 (좌측 하단 · 360도 자유 이동) ----
  function setCloudJoystickFromPointer(event) {
    const c = state.cloud;
    const el = els.cloudJoystick;
    if (!el) return;
    const base = el.querySelector('.cloud-joystick-base') || el;
    const r = base.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = Math.max(18, r.width * 0.34);
    let dx = (event.clientX - cx) / maxR;
    let dy = (event.clientY - cy) / maxR;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    c.joy.x = dx;
    c.joy.y = dy;
    c.joy.active = true;
    if (els.cloudJoystickKnob) els.cloudJoystickKnob.style.transform = `translate3d(${(dx * maxR).toFixed(1)}px, ${(dy * maxR).toFixed(1)}px, 0)`;
    if (c.sitting) standUpFromSeat();
    if (c.myTarget) c.myTarget = null;
    c.view.panX = 0;
    c.view.panY = 0;
  }

  function resetCloudJoystick() {
    const c = state.cloud;
    c.joy.x = 0; c.joy.y = 0; c.joy.active = false; c.joy.pointerId = null;
    if (els.cloudJoystick) els.cloudJoystick.classList.remove('active');
    if (els.cloudJoystickKnob) els.cloudJoystickKnob.style.transform = 'translate3d(0px, 0px, 0)';
  }

  function bindCloudJoystick() {
    const c = state.cloud;
    const el = els.cloudJoystick;
    if (!el || c.joystickBound) return;
    c.joystickBound = true;
    el.addEventListener('pointerdown', (event) => {
      if (!c.open || !c.joined) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      // v5.0.1: 이미 다른 손가락이 조이스틱을 잡고 있으면 그 포인터만 조이스틱을 조작합니다 (점프 버튼 등 다른 손가락과 분리)
      if (c.joy.active && c.joy.pointerId != null && c.joy.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      c.joy.pointerId = event.pointerId;
      el.classList.add('active');
      // 캡처 범위는 조이스틱 요소로만 한정 — 다른 손가락(점프 버튼)의 포인터를 가로채지 않습니다.
      try { el.setPointerCapture(event.pointerId); } catch (_) {}
      setCloudJoystickFromPointer(event);
    });
    el.addEventListener('pointermove', (event) => {
      if (!c.joy.active || event.pointerId !== c.joy.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      setCloudJoystickFromPointer(event);
    });
    const up = (event) => {
      if (event.pointerId !== c.joy.pointerId) return;
      event.stopPropagation();
      try { el.releasePointerCapture(event.pointerId); } catch (_) {}
      resetCloudJoystick();
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', (event) => {
      if (c.joy.active && (c.joy.pointerId == null || event.pointerId === c.joy.pointerId)) resetCloudJoystick();
    });
  }

  // ---- 점프 (우측 하단 버튼 · Space) — 3D 포물선 점프 ----
  function doCloudJump() {
    const c = state.cloud;
    if (!c.open || !c.joined) return false;
    if (cloudFightKnockedOut()) return false;
    if (c.sitting) standUpFromSeat();
    const now = Date.now();
    if (now - (c.lastJumpAt || 0) < 400) return false;
    c.lastJumpAt = now;
    c.jumpUntil = now + 650;
    if (c.mode3d && c.three && typeof c.three.jump === 'function') c.three.jump();
    const me = c.you ? c.participants.get(c.you.id) : null;
    if (me) me.jumpAt = (window.performance && performance.now) ? performance.now() : now;
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-jump' })); } catch (_) {}
    }
    return true;
  }

  // ---- 화면 클릭/터치 방향 자동 공격 (무기를 들고 공격 가능할 때) ----
  function cloudWeaponAutofireActive() {
    const c = state.cloud;
    if (!c.joined || c.house || !cloudCanFightHere()) return false;
    if (cloudFightKnockedOut()) return false;
    if (c.work && workRemainingMs(c.work) > 0) return false;
    return Boolean(cloudActiveWeapon());
  }

  function cloudFaceAndAttackAt(hit) {
    const c = state.cloud;
    if (!hit) return false;
    const dx = Number(hit.x) - c.myPos.x;
    const dy = Number(hit.y) - c.myPos.y;
    if (Math.hypot(dx, dy) < 1) return doCloudAttack();
    const yaw = Math.atan2(dx, dy);
    c.lastFacing = yaw;
    c.aimPoint = { x: Number(hit.x), y: Number(hit.y) };
    const me = c.you ? c.participants.get(c.you.id) : null;
    if (me) { me.yaw = yaw; me.targetYaw = yaw; }
    if (c.three && typeof c.three.setFacing === 'function' && c.you) c.three.setFacing(c.you.id, yaw);
    if (c.three && typeof c.three.setAimTarget === 'function') { try { c.three.setAimTarget(hit.x, hit.y, cloudFightStats().range); } catch (_) {} }
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-face', yaw: Math.round(yaw * 10000) / 10000 })); } catch (_) {}
    }
    return doCloudAttack({ x: Number(hit.x), y: Number(hit.y) });
  }

  // =========================================================================
  // v5.0.0 · 1인칭(FPS) · 전체화면 · 탈것 내구도 · PvP 5% 약탈 · 닥터 둠 ·
  //          지상(사막) & 천국 · 클래시 로얄 · 뽑기 연출
  // =========================================================================
  function cloudHasGunEquipped() {
    const c = state.cloud;
    if ((c.floor || 1) < CLOUD_FIGHT.weaponMinFloor) return false;
    return cloudIsGunWeapon(cloudActiveWeapon());
  }
  function cloudFpsWanted() {
    const c = state.cloud;
    if (!c.joined || c.house) return false;
    if (!cloudHasGunEquipped()) return false;
    if (c.fpsOverride != null) return Boolean(c.fpsOverride);
    return true; // 총을 들면 기본 1인칭
  }
  function syncCloudFpsMode() {
    const c = state.cloud;
    const want = cloudFpsWanted();
    c.firstPersonActive = want;
    if (c.three && typeof c.three.setFirstPerson === 'function') { try { c.three.setFirstPerson(want); } catch (_) {} }
    // v5.0.1: 1인칭으로 전환하면 현재 3D 시선/아바타 방향을 유지, 해제하면 궤도 카메라 그대로
    if (!want) c.lastYawSentAt = 0;
    const hasGun = cloudHasGunEquipped();
    if (els.cloudFpsToggle) {
      els.cloudFpsToggle.hidden = !(c.joined && hasGun);
      els.cloudFpsToggle.setAttribute('aria-pressed', want ? 'true' : 'false');
    }
    if (els.cloudFpsToggleLabel) els.cloudFpsToggleLabel.textContent = want ? '1인칭' : '3인칭';
    const showCross = Boolean(c.open && c.joined && c.mode3d && !c.house && want && cloudWeaponAutofireActive() && !c.ground.open);
    c.crosshairVisible = showCross;
    if (els.cloudCrosshair) els.cloudCrosshair.hidden = !showCross;
    if (c.viewportEl) c.viewportEl.classList.toggle('fps-mode', showCross);
  }
  function toggleCloudFps() {
    const c = state.cloud;
    if (!cloudHasGunEquipped()) { showToast('총을 장착하면 1인칭(FPS)으로 조준할 수 있어요.'); return; }
    c.fpsOverride = !cloudFpsWanted();
    syncCloudFpsMode();
    showToast(c.fpsOverride === false ? '3인칭 시점으로 전환했어요.' : '1인칭(FPS) 시점으로 전환했어요.');
  }

  // ---- 전체화면 (게임 화면만 크게 — 3D 뷰 꽉 차게 + 나가기) ----
  function applyCloudFullscreenDom(on) {
    const c = state.cloud;
    c.fullscreen = Boolean(on);
    const view = els.cloudView;
    if (view) view.classList.toggle('cloud-fullscreen', c.fullscreen);
    if (els.cloudFullscreenBtn) els.cloudFullscreenBtn.setAttribute('aria-pressed', c.fullscreen ? 'true' : 'false');
    if (els.cloudFullscreenLabel) els.cloudFullscreenLabel.textContent = c.fullscreen ? '전체화면 나가기' : '전체화면';
    // 레이아웃 크기 변경 반영
    window.setTimeout(() => { try { cloudLayout(); } catch (_) {} const { vw, vh } = cloudViewportSize(); if (c.three && c.three.resize) c.three.resize(vw, vh); }, 60);
  }
  function toggleCloudFullscreen() {
    const c = state.cloud;
    const view = els.cloudView;
    const next = !c.fullscreen;
    applyCloudFullscreenDom(next);
    try {
      if (next) {
        if (view && view.requestFullscreen && !document.fullscreenElement) view.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
    showToast(next ? '게임 화면 전체화면 — 나가려면 [전체화면 나가기]' : '전체화면을 나왔어요.');
  }
  document.addEventListener('fullscreenchange', () => {
    const c = state.cloud;
    if (document.fullscreenElement && els.cloudView && document.fullscreenElement === els.cloudView) applyCloudFullscreenDom(true);
    else if (!document.fullscreenElement && c.fullscreen) applyCloudFullscreenDom(false);
  });

  // ---- 탈것 내구도 HUD · 수리/재소환 ----
  function cloudRidingVehicleClient() {
    const c = state.cloud;
    if (c.vehicleDown) return null;
    if (c.weapon === 'cloud_jet' || c.weapon === 'tank') return c.weapon;
    return c.vehicle || null;
  }
  function cloudVehicleMaxHpClient(id) {
    const item = cloudItemById(id) || CLOUD_WEAPON_FALLBACK[id] || null;
    if (item && item.durability) return Number(item.durability);
    return ({ compact: 120, sedan: 180, sports: 240, cloud_convertible: 300, tank: 900, cloud_jet: 500 }[id]) || 120;
  }
  function updateCloudVehicleHud() {
    const c = state.cloud;
    const hud = els.cloudVehicleHud;
    if (!hud) return;
    const riding = cloudRidingVehicleClient();
    const down = Boolean(c.vehicleDown);
    const show = Boolean(c.open && c.joined && !c.house && !c.ground.open && (riding || down));
    if (hud.hidden !== !show) hud.hidden = !show;
    if (!show) return;
    const vid = riding || c.lastVehicleId || 'compact';
    const item = cloudItemById(vid) || CLOUD_WEAPON_FALLBACK[vid] || null;
    const maxHp = cloudVehicleMaxHpClient(vid);
    if (!c.vehicleHp || c.vehicleHp.id !== vid) c.vehicleHp = { id: vid, hp: maxHp, maxHp };
    const hp = down ? 0 : Math.max(0, Math.min(c.vehicleHp.maxHp || maxHp, Number(c.vehicleHp.hp)));
    if (els.cloudVehicleName) els.cloudVehicleName.textContent = `${item ? item.name : '탈것'}${down ? ' · 파괴됨' : ''}`;
    if (els.cloudVehicleFill) els.cloudVehicleFill.style.width = `${Math.round((hp / (c.vehicleHp.maxHp || maxHp)) * 100)}%`;
    if (els.cloudVehicleHp) els.cloudVehicleHp.textContent = `${Math.round(hp)}/${c.vehicleHp.maxHp || maxHp}`;
    const now = Date.now();
    const cdLeft = Math.max(0, (c.vehicleDownUntil || 0) - now);
    if (els.cloudVehicleRepairBtn) {
      const repairCost = item ? Math.max(1000, Math.round(item.price * 0.1)) : 0;
      els.cloudVehicleRepairBtn.hidden = !down;
      els.cloudVehicleRepairBtn.textContent = `수리 (${formatWon(repairCost)})`;
      els.cloudVehicleRepairBtn.disabled = Boolean(c.vehicleBusy);
    }
    if (els.cloudVehicleSummonBtn) {
      els.cloudVehicleSummonBtn.hidden = !down;
      els.cloudVehicleSummonBtn.textContent = cdLeft > 0 ? `재소환 ${Math.ceil(cdLeft / 1000)}초` : '재소환';
      els.cloudVehicleSummonBtn.disabled = cdLeft > 0 || Boolean(c.vehicleBusy);
    }
  }
  async function doCloudVehicleRepair() {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.vehicleBusy) return;
    c.vehicleBusy = true;
    const r = await cloudApi('/api/cloud/vehicle/repair', { vehicleId: c.lastVehicleId || null });
    c.vehicleBusy = false;
    if (!r.ok) { showToast(r.json.error || '수리하지 못했어요.'); updateCloudVehicleHud(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    c.vehicleDown = false; c.vehicleDownUntil = 0; c.vehicleHp = null;
    showToast(`${(cloudItemById(r.json.vehicleId) || {}).name || '탈것'}을(를) 수리했어요! (${formatWon(r.json.cost)})`);
    syncCloudFpsMode();
    updateCloudVehicleHud();
  }
  function doCloudVehicleSummon() {
    const c = state.cloud;
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) return;
    try { c.ws.send(JSON.stringify({ type: 'cloud-vehicle-summon' })); } catch (_) {}
  }
  function handleCloudVehicleDestroyed(msg) {
    const c = state.cloud;
    const vid = msg.vehicleId || c.lastVehicleId || null;
    c.lastVehicleId = vid;
    c.vehicleDown = true;
    c.vehicleDownUntil = Date.now() + (Number(msg.cooldownMs) || 20000);
    c.vehicleHp = { id: vid, hp: 0, maxHp: cloudVehicleMaxHpClient(vid) };
    if (c.vehicle === vid) c.vehicle = null;
    if (c.weapon === vid) c.weapon = null;
    if (c.you) { if (c.you.vehicle === vid) c.you.vehicle = null; if (c.you.weapon === vid) c.you.weapon = null; }
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
    c.lastVehicleEvent = { type: 'destroyed', vehicleId: vid, at: Date.now() };
    const item = cloudItemById(vid) || CLOUD_WEAPON_FALLBACK[vid] || null;
    showCloudFightBanner(`${item ? item.name : '탈것'}이(가) 파괴돼 강제 하차했어요!`);
    showToast(`${item ? item.name : '탈것'}이(가) 부서졌어요. ${Math.ceil((Number(msg.cooldownMs) || 20000) / 1000)}초 뒤 재소환하거나 [수리]하세요.`);
    syncCloudFpsMode();
    updateCloudVehicleHud();
  }
  function handleCloudVehicleHit(msg) {
    const c = state.cloud;
    const v = msg.vehicle;
    if (!v) return;
    c.lastVehicleHit = { targetId: msg.targetId, vehicleId: v.id, hp: v.hp, maxHp: v.maxHp, destroyed: Boolean(msg.destroyed), at: Date.now() };
    if (cloudIsMe(msg.targetId)) {
      c.vehicleHp = { id: v.id, hp: v.hp, maxHp: v.maxHp };
      c.lastVehicleId = v.id;
      updateCloudVehicleHud();
    }
    if (msg.text) showToast(msg.text);
    if (c.three && typeof c.three.playAttackFx === 'function') { /* 피격 FX 는 cloud-attack 에서 처리 */ }
  }
  function handleCloudVehicleState(msg) {
    const c = state.cloud;
    if (msg.vehicleId) c.lastVehicleId = msg.vehicleId;
    if (c.vehicleDown && msg.cooldownUntil && msg.cooldownUntil > Date.now()) { c.vehicleDownUntil = msg.cooldownUntil; return; }
    c.vehicleDown = false; c.vehicleDownUntil = 0;
    if (msg.vehicleId) {
      c.vehicleHp = { id: msg.vehicleId, hp: Number(msg.hp) || cloudVehicleMaxHpClient(msg.vehicleId), maxHp: Number(msg.maxHp) || cloudVehicleMaxHpClient(msg.vehicleId) };
      if (msg.vehicleId === 'cloud_jet' || msg.vehicleId === 'tank') c.weapon = msg.vehicleId; else c.vehicle = msg.vehicleId;
    }
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
    if (msg.summoned || msg.repaired) showToast(`${(cloudItemById(msg.vehicleId) || {}).name || '탈것'}을(를) 다시 소환했어요!`);
    syncCloudFpsMode();
    updateCloudVehicleHud();
  }
  function handleCloudPvpLoot(msg) {
    const c = state.cloud;
    c.lastPvpLoot = { amount: Number(msg.amount) || 0, attackerId: msg.attackerId, victimId: msg.victimId, percent: msg.percent || 5, at: Date.now() };
    // KO 배너는 KO 문구를 유지하고, 약탈 안내는 토스트로만 알립니다.
    if (msg.text) showToast(msg.text);
    if (c.you && (msg.attackerId === c.you.id || msg.victimId === c.you.id)) ensureCloudCitizen(true);
  }

  function cloudPushDoomEvent(ev) {
    const c = state.cloud;
    c.lastDoomEvent = ev;
    c.doomHistory = (c.doomHistory || []).concat([ev]).slice(-20);
  }
  // ---- 8층 닥터 둠 ----
  function handleCloudDoomHit(msg) {
    const c = state.cloud;
    cloudPushDoomEvent({ type: 'hit', blocked: true, invincible: Boolean(msg.invincible), damage: 0, at: Date.now() });
    if (msg.attackerId && cloudIsMe(msg.attackerId)) {
      showToast(`${msg.text || '닥터 둠은 무적이에요! (공격력 0)'}`);
      if (c.three && typeof c.three.playAttackFx === 'function') { try { c.three.playAttackFx({ type: 'cloud-attack', attackerId: msg.attackerId, targetId: 'doom', weapon: msg.weapon, weaponKind: msg.weaponKind, x: CLOUD_DOOM_SPOT.x, y: CLOUD_DOOM_SPOT.y, hits: [{ id: 'doom', x: CLOUD_DOOM_SPOT.x, y: CLOUD_DOOM_SPOT.y }] }); } catch (_) {} }
    }
  }
  function handleCloudDoomAttack(msg) {
    const c = state.cloud;
    cloudPushDoomEvent({ type: 'attack', pattern: msg.pattern, damage: msg.damage, targetId: msg.targetId, ko: Boolean(msg.ko), at: Date.now() });
    if (cloudIsMe(msg.targetId)) {
      const nowMs = Date.now();
      c.hp = Number(msg.hp) || 0;
      c.lastHitAt = nowMs; c.lastHitBy = msg.bossName || '닥터 둠'; c.lastDamage = Number(msg.damage) || 0;
      const me = c.you ? c.participants.get(c.you.id) : null;
      if (me) { me.hp = c.hp; me.hitAt = (window.performance && performance.now) ? performance.now() : nowMs; }
      if (msg.ko) { showCloudFightBanner(msg.text || '닥터 둠에게 쓰러졌어요!'); }
      else showToast(`닥터 둠의 공격! -${msg.damage} (HP ${msg.hp})`);
      updateCloudFightHud(true);
    }
    if (c.three && typeof c.three.playAttackFx === 'function') { try { c.three.playAttackFx({ type: 'cloud-attack', attackerId: 'doom', targetId: msg.targetId, weaponKind: 'aoe', aoe: true, aoeRadius: 120, x: CLOUD_DOOM_SPOT.x, y: CLOUD_DOOM_SPOT.y, hits: [{ id: msg.targetId, x: CLOUD_DOOM_SPOT.x, y: CLOUD_DOOM_SPOT.y }] }); } catch (_) {} }
  }
  function handleCloudDoomKill(msg) {
    const c = state.cloud;
    cloudPushDoomEvent({ type: 'kill', noLoss: true, loss: 0, returnFloor: Number(msg.returnFloor) || 1, at: Date.now() });
    if (cloudIsMe(msg.targetId)) {
      showCloudFightBanner(msg.message || '닥터 둠에게 쓰러졌어요. 잃는 것 없이 1층으로 귀환합니다.');
      showToast(msg.message || '닥터 둠에게 쓰러졌어요. 잃는 것 없이 1층으로 귀환합니다.');
      c.hp = CLOUD_FIGHT.hpMax; c.koUntil = 0;
    }
  }

  // ---- v5.0.0: 7층 클래시 로얄 미니게임 ----
  function royaleUpdateUi(snap) {
    const c = state.cloud;
    if (!snap) return;
    c.royale.lastSnapshot = snap;
    if (els.cloudRoyaleElixirFill) els.cloudRoyaleElixirFill.style.width = `${Math.max(0, Math.min(100, (snap.elixirMine / 10) * 100))}%`;
    if (els.cloudRoyaleElixirText) els.cloudRoyaleElixirText.textContent = `${Math.floor(snap.elixirMine)}/10`;
    if (els.cloudRoyaleCards) {
      els.cloudRoyaleCards.textContent = '';
      (snap.cards || []).forEach((card, i) => {
        if (!card) return;
        const btn = mkEl('button', 'royale-card' + (snap.selectedCard === i ? ' active' : '') + (snap.elixirMine >= card.cost ? '' : ' disabled'));
        btn.type = 'button';
        btn.dataset.card = card.id;
        btn.dataset.cardIndex = String(i);
        btn.disabled = snap.elixirMine < card.cost;
        btn.appendChild(mkEl('strong', '', card.name));
        btn.appendChild(mkEl('span', '', `엘릭서 ${card.cost}`));
        btn.addEventListener('click', () => {
          if (c.royale.game) c.royale.game.setCard(i);
        });
        els.cloudRoyaleCards.appendChild(btn);
      });
    }
    if (els.cloudRoyaleTowers) {
      const mySide = snap.playerSide || 'bottom';
      const mine = snap.towers[mySide];
      const theirs = snap.towers[mySide === 'bottom' ? 'top' : 'bottom'];
      els.cloudRoyaleTowers.textContent = '';
      els.cloudRoyaleTowers.appendChild(mkEl('div', 'royale-tower-line', `내 타워: 프린세스 ${mine.filter((t) => t.kind === 'princess' && t.hp > 0).length}/2 · 킹 ${Math.max(0, Math.round((mine.find((t) => t.kind === 'king') || {}).hp || 0))}`));
      els.cloudRoyaleTowers.appendChild(mkEl('div', 'royale-tower-line', `상대 타워: 프린세스 ${theirs.filter((t) => t.kind === 'princess' && t.hp > 0).length}/2 · 킹 ${Math.max(0, Math.round((theirs.find((t) => t.kind === 'king') || {}).hp || 0))}`));
    }
    if (els.cloudRoyaleLog) {
      els.cloudRoyaleLog.textContent = '';
      for (const line of (snap.log || []).slice(-5).reverse()) els.cloudRoyaleLog.appendChild(mkEl('div', 'royale-log-line', line));
    }
  }
  function ensureRoyaleModule() {
    return new Promise((resolve) => {
      if (window.SUDACloudRoyale) { resolve(window.SUDACloudRoyale); return; }
      let done = false;
      const finish = () => { if (done) return; done = true; resolve(window.SUDACloudRoyale || null); };
      window.addEventListener('sudabang:cloudroyale-ready', finish, { once: true });
      const s = document.createElement('script');
      s.type = 'module'; s.src = '/cloud-royale.js';
      document.body.appendChild(s);
      window.setTimeout(finish, 6000);
    });
  }
  async function startCloudRoyaleBattle(opts = {}) {
    const c = state.cloud;
    const mod = window.SUDACloudRoyale || await ensureRoyaleModule();
    if (!mod) { showToast('클래시 로얄을 불러오지 못했어요.'); return null; }
    if (c.royale.game) { try { c.royale.game.destroy(); } catch (_) {} c.royale.game = null; }
    const vsAI = opts.vsAI !== false;
    const side = (opts.side === 'top' || opts.side === 'right') ? 'top' : 'bottom';
    c.royale.side = side;
    c.royale.mode = vsAI ? 'ai' : 'pvp';
    c.royale.opponent = opts.opponent || null;
    c.royale.matchId = opts.matchId || null;
    const game = mod.createGame(els.cloudRoyaleCanvas, {
      vsAI, side,
      onAction: (action) => {
        // 유저 대전: 서버 7층 릴레이로 상대에게 배치 전달
        if (!vsAI && c.ws && c.ws.readyState === WebSocket.OPEN) {
          try { c.ws.send(JSON.stringify({ type: 'cloud-royale-action', action })); } catch (_) {}
        }
      },
      onState: (snap) => royaleUpdateUi(snap),
      onEnd: (res) => {
        const text = res.won ? '승리! 상대 킹 타워를 무너뜨렸어요!' : '패배… 아군 킹 타워가 무너졌어요. 다시 도전!';
        if (els.cloudRoyaleStatus) els.cloudRoyaleStatus.textContent = text;
        showToast(text);
      }
    });
    c.royale.game = game;
    game.start({ vsAI, side });
    if (els.cloudRoyaleStatus) els.cloudRoyaleStatus.textContent = vsAI ? 'AI 대전 중 — 엘릭서가 차면 카드를 고르고 내 영역을 눌러 배치!' : `유저 대전 중 · 상대: ${(opts.opponent && opts.opponent.nickname) || '상대'}`;
    return game;
  }
  async function openCloudRoyale(opts = {}) {
    const c = state.cloud;
    if (!c.joined) return;
    if ((c.floor || 1) !== 7 && !opts.force) { showToast('클래시 로얄은 7층 클래시 아레나에서 즐길 수 있어요.'); return; }
    c.royale.open = true;
    if (els.cloudRoyaleOverlay) els.cloudRoyaleOverlay.hidden = false;
    if (c.panel) closeCityPanel();
    if (opts.vsAI !== false) {
      await startCloudRoyaleBattle({ vsAI: true });
    }
    // 같은 방 유저 대전 매칭 시도
    if (opts.matchmake !== false && c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-royale-join' })); } catch (_) {}
    }
    if (els.cloudRoyaleStatus && opts.vsAI === false) els.cloudRoyaleStatus.textContent = '상대를 기다리는 중…';
  }
  function closeCloudRoyale(sendLeave = true) {
    const c = state.cloud;
    c.royale.open = false;
    if (c.royale.game) { try { c.royale.game.destroy(); } catch (_) {} c.royale.game = null; }
    if (els.cloudRoyaleOverlay) els.cloudRoyaleOverlay.hidden = true;
    if (sendLeave && c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-royale-leave' })); } catch (_) {}
    }
    c.royale.mode = 'idle'; c.royale.matchId = null; c.royale.opponent = null;
  }
  function handleCloudRoyaleWaiting(msg) {
    const c = state.cloud;
    c.royale.queue = msg.queue || 1;
    if (els.cloudRoyaleStatus) els.cloudRoyaleStatus.textContent = '상대를 기다리는 중… AI와 바로 대전할 수도 있어요.';
  }
  async function handleCloudRoyaleStart(msg) {
    const c = state.cloud;
    c.royale.pendingStart = msg;
    if (!c.royale.open) return;
    await startCloudRoyaleBattle({ vsAI: false, side: (msg.side === 'right' || msg.side === 'top') ? 'top' : 'bottom', matchId: msg.matchId, opponent: msg.opponent });
  }
  function handleCloudRoyaleAction(msg) {
    const c = state.cloud;
    if (c.royale.game && msg && msg.action) { try { c.royale.game.applyRemoteAction(msg.action); } catch (_) {} }
  }
  function handleCloudRoyaleEnd(msg) {
    const c = state.cloud;
    if (els.cloudRoyaleStatus) els.cloudRoyaleStatus.textContent = msg.text || (msg.reason === 'opponent_left' ? '상대가 나가서 승리했어요!' : '대전이 끝났어요.');
    if (msg.text) showToast(msg.text);
    c.royale.matchId = null;
  }

  // ---- v5.0.0: 지상(사막 서바이벌) · 천국 ----
  function updateCloudGroundHud() {
    const g = state.cloud.ground;
    if (els.cloudGroundCredits) els.cloudGroundCredits.textContent = `지상 크레딧 ${Number(g.credits || 0).toLocaleString('ko-KR')}`;
    if (els.cloudGroundGun) els.cloudGroundGun.textContent = `기본 총 Lv.${g.gunLevel || 1} · 공격력 ${(g.gun && g.gun.damage) || (5 + ((g.gunLevel || 1) - 1))}`;
    if (els.cloudGroundKills) els.cloudGroundKills.textContent = `처치 ${Number(g.kills || 0)}/10${g.heavenUnlocked ? ' · 천국 해금!' : ''}`;
    const nextCost = g.gunLevel >= 20 ? null : 500 + ((g.gunLevel || 1) - 1) * 400;
    if (els.cloudGroundUpgradeBtn) {
      els.cloudGroundUpgradeBtn.textContent = nextCost == null ? '지상 총 최고 레벨' : `지상 총 강화 (${nextCost.toLocaleString('ko-KR')} 크레딧)`;
      els.cloudGroundUpgradeBtn.disabled = nextCost == null || Number(g.credits || 0) < nextCost || Boolean(g.busy);
    }
    if (els.cloudHeavenBtn) {
      els.cloudHeavenBtn.disabled = !g.heavenUnlocked && g.zone !== 'heaven';
      els.cloudHeavenBtn.textContent = g.zone === 'heaven' ? '천국에 있는 중' : (g.heavenUnlocked ? '천국 입장 (해금됨)' : `천국 입장 (${Number(g.kills || 0)}/10킬)`);
    }
    if (els.cloudGroundTitle) els.cloudGroundTitle.textContent = g.zone === 'heaven' ? '천국 · 바닷가 · 강 · 산 · 노을' : '지상 · 사막 서바이벌';
    if (els.cloudGroundHint) {
      els.cloudGroundHint.textContent = g.zone === 'heaven'
        ? '천국에 왔어요. 바닷가·강·산·노을을 바라보며 쉬어 가세요. [구름 도시로 복귀]로 돌아갈 수 있어요.'
        : '터치/클릭으로 기본 총을 쏴 자동으로 배회하는 거미 NPC를 처치하고 지상 크레딧을 모으세요. 사람을 10명 쓰러뜨리면 천국이 열려요. 기존 보유 자본·아이템은 지상에서 쓸 수 없어요.';
    }
  }
  function showCloudFallOverlay(show, text) {
    if (!els.cloudFallOverlay) return;
    els.cloudFallOverlay.hidden = !show;
    if (show && els.cloudFallText) els.cloudFallText.textContent = text || '구름 아래로 낙하 중…';
  }
  function ensureGroundModule() {
    return new Promise((resolve) => {
      if (window.SUDACloudGround) { resolve(window.SUDACloudGround); return; }
      let done = false;
      const finish = () => { if (done) return; done = true; resolve(window.SUDACloudGround || null); };
      window.addEventListener('sudabang:cloudground-ready', finish, { once: true });
      const s = document.createElement('script');
      s.type = 'module'; s.src = '/cloud-ground.js';
      document.body.appendChild(s);
      window.setTimeout(finish, 6000);
    });
  }
  async function doCloudGroundSpiderKill(spiderId) {
    const g = state.cloud.ground;
    try {
      const r = await cloudApi('/api/cloud/ground/spider', { spiderId });
      if (r.ok) {
        g.credits = r.json.credits; g.credits = Number(r.json.credits) || 0;
        g.spiderKills = r.json.spiderKills;
        g.lastKill = { spiderId, gained: r.json.gained, credits: g.credits, at: Date.now() };
        if (g.scene && g.scene.setGun) g.scene.setGun(g.gunLevel, g.gun ? g.gun.damage : 5);
        updateCloudGroundHud();
        showToast(`거미 처치! 지상 크레딧 +${(r.json.gained || 150).toLocaleString('ko-KR')} (보유 ${Number(g.credits).toLocaleString('ko-KR')})`);
      } else if (r.status !== 429) {
        showToast(r.json.error || '거미 처치를 기록하지 못했어요.');
      }
    } catch (_) {}
  }
  async function enterCloudGround(zone) {
    const c = state.cloud;
    if (!c.open || !c.joined) return;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.ground.falling || c.ground.open) return;
    c.ground.falling = true;
    showCloudFallOverlay(true, '구름 아래로 낙하 중…');
    try {
      const res = await authFetch('/api/cloud/ground', { credentials: 'same-origin' });
      const data = await res.json();
      if (!data || !data.ok) { c.ground.falling = false; showCloudFallOverlay(false); showToast('지상에 연결하지 못했어요.'); return; }
      c.ground.state = data;
      c.ground.config = data.config;
      c.ground.credits = Number(data.ground && data.ground.credits) || 0;
      c.ground.kills = Number(data.ground && data.ground.kills) || 0;
      c.ground.gunLevel = Number(data.ground && data.ground.weaponLevel) || 1;
      c.ground.heavenUnlocked = Boolean(data.heavenUnlocked);
      c.ground.gun = data.gun || { level: c.ground.gunLevel, damage: 5 + (c.ground.gunLevel - 1), range: 520 };
    } catch (_) {
      c.ground.falling = false; showCloudFallOverlay(false); showToast('지상에 연결하지 못했어요.'); return;
    }
    // 낙하 연출 (1.25초)
    await new Promise((r) => window.setTimeout(r, 1250));
    showCloudFallOverlay(false);
    c.ground.falling = false;
    if (c.sitting) standUpFromSeat();
    if (c.three && typeof c.three.setAimTarget === 'function') { try { c.three.setAimTarget(null); } catch (_) {} }
    if (els.cloudGroundOverlay) els.cloudGroundOverlay.hidden = false;
    c.ground.open = true;
    c.ground.zone = 'ground';
    if (els.cloudCrosshair) els.cloudCrosshair.hidden = true;
    const mod = window.SUDACloudGround || await ensureGroundModule();
    if (!mod) { showToast('지상 3D를 불러오지 못했어요.'); c.ground.open = false; if (els.cloudGroundOverlay) els.cloudGroundOverlay.hidden = true; return; }
    if (!c.ground.scene) {
      c.ground.scene = mod.createGroundScene(els.cloudGroundCanvasHost, {
        onSpiderKill: (spiderId) => { doCloudGroundSpiderKill(spiderId); },
        onShoot: (shot) => { c.ground.lastShot = { ...shot, at: Date.now() }; }
      });
    }
    if (c.ground.scene) {
      c.ground.scene.resetSpiders();
      c.ground.scene.setGun(c.ground.gunLevel, c.ground.gun.damage, c.ground.gun.range);
      c.ground.scene.start();
    }
    if (c.ws && c.ws.readyState === WebSocket.OPEN) { try { c.ws.send(JSON.stringify({ type: 'cloud-ground-join' })); } catch (_) {} }
    try { const ent = await cloudApi('/api/cloud/ground/enter', {}); if (ent.ok && ent.json.ground) { c.ground.credits = Number(ent.json.ground.credits) || c.ground.credits; c.ground.gunLevel = Number(ent.json.ground.weaponLevel) || c.ground.gunLevel; } } catch (_) {}
    updateCloudGroundHud();
    showToast('지상 사막에 도착했어요! 기본 총만으로 거미를 잡고 지상 크레딧을 모으세요.');
  }
  async function doCloudGroundUpgrade() {
    const g = state.cloud.ground;
    if (g.busy) return;
    g.busy = true;
    const r = await cloudApi('/api/cloud/ground/upgrade', {});
    g.busy = false;
    if (!r.ok) { showToast(r.json.error || '강화하지 못했어요.'); updateCloudGroundHud(); return; }
    g.gunLevel = r.json.level; g.credits = r.json.credits;
    g.gun = { ...(g.gun || {}), level: r.json.level, damage: r.json.damage };
    if (g.scene && g.scene.setGun) g.scene.setGun(g.gunLevel, r.json.damage, (g.gun && g.gun.range) || 520);
    showToast(`지상 기본 총 Lv.${r.json.level} · 공격력 ${r.json.damage}!`);
    updateCloudGroundHud();
  }
  async function doCloudHeavenEnter() {
    const g = state.cloud.ground;
    if (g.zone === 'heaven') return;
    if (!g.heavenUnlocked) { showToast(`천국은 지상에서 사람을 10명 쓰러뜨려야 열려요. (지금 ${g.kills || 0}명)`); return; }
    const r = await cloudApi('/api/cloud/heaven/enter', {});
    if (!r.ok) { showToast(r.json.error || '천국에 입장하지 못했어요.'); return; }
    await showCloudHeavenScene();
    showToast('천국에 입장했어요 — 바닷가·강·산·노을에서 쉬어 가세요.');
  }
  async function showCloudHeavenScene() {
    const g = state.cloud.ground;
    if (g.scene) { try { g.scene.stop(); } catch (_) {} }
    if (els.cloudGroundCanvasHost) els.cloudGroundCanvasHost.textContent = '';
    const mod = window.SUDACloudGround || await ensureGroundModule();
    if (!mod) return;
    g.heavenScene = mod.createHeavenScene(els.cloudGroundCanvasHost, {});
    if (g.heavenScene) g.heavenScene.start();
    g.zone = 'heaven';
    g.heaven = true;
    updateCloudGroundHud();
  }
  function leaveCloudGround() {
    const c = state.cloud;
    const g = c.ground;
    if (!g.open) return;
    if (g.scene) { try { g.scene.dispose(); } catch (_) {} g.scene = null; }
    if (g.heavenScene) { try { g.heavenScene.dispose(); } catch (_) {} g.heavenScene = null; }
    if (els.cloudGroundCanvasHost) els.cloudGroundCanvasHost.textContent = '';
    if (els.cloudGroundOverlay) els.cloudGroundOverlay.hidden = true;
    g.open = false; g.zone = 'ground'; g.heaven = false;
    if (c.ws && c.ws.readyState === WebSocket.OPEN) { try { c.ws.send(JSON.stringify({ type: 'cloud-ground-leave' })); } catch (_) {} }
    cloudApi('/api/cloud/ground/leave', {}).catch(() => {});
    syncCloudFpsMode();
    updateCloudVehicleHud();
    showToast('구름 도시로 복귀했어요.');
  }
  function handleCloudGroundEvent(msg) {
    const g = state.cloud.ground;
    if (!g.open && msg.type !== 'cloud-heaven-unlocked') return;
    if (msg.type === 'cloud-ground-state') {
      if (msg.ground) {
        g.credits = Number(msg.ground.credits) || g.credits;
        g.kills = Number(msg.ground.kills) || g.kills;
        g.gunLevel = Number(msg.ground.weaponLevel) || g.gunLevel;
        g.heavenUnlocked = Boolean(msg.ground.heavenUnlocked);
        updateCloudGroundHud();
      }
    } else if (msg.type === 'cloud-heaven-unlocked') {
      g.heavenUnlocked = true;
      updateCloudGroundHud();
      showCloudFightBanner(msg.text || '천국 입장을 해금했어요!');
      showToast(msg.text || '천국 입장을 해금했어요!');
    } else if (msg.type === 'cloud-ground-attack') {
      g.lastGroundAttack = { attackerId: msg.attackerId, targetId: msg.targetId, damage: msg.damage, ko: Boolean(msg.ko), at: Date.now() };
    } else if (msg.type === 'cloud-ground-joined') {
      if (msg.ground) {
        g.credits = Number(msg.ground.credits) || 0; g.kills = Number(msg.ground.kills) || 0;
        g.gunLevel = Number(msg.ground.weaponLevel) || 1; g.heavenUnlocked = Boolean(msg.ground.heavenUnlocked);
      }
      updateCloudGroundHud();
    }
  }

  // ---- 귀족 금고/경찰 클라이언트 ----
  function syncCloudVaultsTo3D() {
    const c = state.cloud;
    if (!c.three || typeof c.three.setVaults !== 'function') return;
    try { c.three.setVaults((c.floor || 1) === 6 ? (c.vaults || []) : []); } catch (_) {}
  }

  async function refreshCloudVaults() {
    const c = state.cloud;
    if (!c.joined || c.citizenGuest) return;
    try {
      const res = await authFetch('/api/cloud/vaults', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok) {
        c.vaults = Array.isArray(data.vaults) ? data.vaults : [];
        c.myVault = data.myVault || null;
        if (data.myRole !== undefined) c.role = data.myRole || c.role;
        syncCloudVaultsTo3D();
        if (c.panel && c.panel.kind === 'vault') renderCityPanel();
      }
    } catch (_) { /* keep */ }
  }

  async function doCloudVaultPolice(action, index) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.vaultBusy) return;
    c.vaultBusy = true;
    const r = await cloudApi('/api/cloud/vault/police', { action, index });
    c.vaultBusy = false;
    if (!r.ok) { showToast(r.json.error || '경찰을 관리하지 못했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    if (r.json.vault) {
      c.vaults = (c.vaults || []).map((v) => (v.ownerId === r.json.vault.ownerId ? r.json.vault : v));
      if (!(c.vaults || []).some((v) => v.ownerId === r.json.vault.ownerId)) c.vaults.push(r.json.vault);
      c.myVault = r.json.vault;
      syncCloudVaultsTo3D();
    }
    showToast(r.json.note || '금고를 관리했어요.');
    refreshCloudVaults();
    rerenderPanel();
  }

  function cloudVaultForOwner(ownerId) {
    return (state.cloud.vaults || []).find((v) => v.ownerId === ownerId) || null;
  }

  function doCloudVaultAttack(ownerId) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    const v = cloudVaultForOwner(ownerId);
    if (!v) { showToast('금고 정보를 불러오지 못했어요.'); return; }
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) { showToast('연결이 끊겨 공격하지 못했어요.'); return; }
    const dist = Math.hypot(v.x - c.myPos.x, v.y - c.myPos.y);
    if (dist > 360) {
      // 금고 앞으로 자동으로 걸어갑니다.
      if (c.sitting) standUpFromSeat();
      c.myTarget = { x: v.x, y: v.y + 44, placeId: 'skyvault', label: `${v.ownerNickname || '귀족'}의 금고` };
      showToast('금고 앞으로 다가가요. 가까워지면 다시 공격해 주세요.');
      return;
    }
    try { c.ws.send(JSON.stringify({ type: 'cloud-vault-hit', ownerId })); } catch (_) {}
  }

  function doCloudVaultOpen(ownerId) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    const v = cloudVaultForOwner(ownerId);
    if (!v) { showToast('금고 정보를 불러오지 못했어요.'); return; }
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) { showToast('연결이 끊겨 금고를 열지 못했어요.'); return; }
    const dist = Math.hypot(v.x - c.myPos.x, v.y - c.myPos.y);
    if (dist > 360) {
      if (c.sitting) standUpFromSeat();
      c.myTarget = { x: v.x, y: v.y + 44, placeId: 'skyvault', label: `${v.ownerNickname || '귀족'}의 금고` };
      showToast('금고 앞으로 다가가요. 가까워지면 다시 열어 보세요.');
      return;
    }
    try { c.ws.send(JSON.stringify({ type: 'cloud-vault-open', ownerId })); } catch (_) {}
  }

  function handleCloudVaultHitEvent(msg) {
    const c = state.cloud;
    const nowPerf = (window.performance && performance.now) ? performance.now() : Date.now();
    const nowMs = Date.now();
    if (msg.attackerId && cloudIsMe(msg.attackerId)) c.attackCooldownUntil = Math.max(c.attackCooldownUntil, nowMs + (Number(msg.cooldownMs) || 500));
    const meAttacker = c.you && msg.attackerId === c.you.id;
    if (meAttacker) c.lastVaultAttackAt = nowMs;
    // 경찰 HP 반영 + 3D 피격 이펙트
    if (c.three && typeof c.three.playVaultFx === 'function') { try { c.three.playVaultFx(msg); } catch (_) {} }
    if (msg.vault) {
      c.vaults = (c.vaults || []).map((v) => (v.ownerId === msg.ownerId ? msg.vault : v));
      syncCloudVaultsTo3D();
    }
    // 내가 강도(공격자)일 때: 피격/제압 처리
    if (meAttacker) {
      if (msg.policeDamage > 0) {
        c.lastHitAt = nowMs; c.lastHitBy = '경찰'; c.lastDamage = Number(msg.policeDamage) || 0;
      }
      if (msg.robberKo) {
        c.hp = 0;
        c.koUntil = nowMs + (Number(msg.koMs) || CLOUD_FIGHT.koMs);
        if (c.sitting) standUpFromSeat();
        showCloudFightBanner(`${c.you.nickname}님이 경찰에게 제압당했어요!`);
      } else if (Number.isFinite(Number(msg.robberHp))) {
        c.hp = Number(msg.robberHp);
      }
      const me = c.you ? c.participants.get(c.you.id) : null;
      if (me) { me.hp = c.hp; me.ko = c.koUntil > nowMs; }
    }
    if (msg.policeKo && msg.text) showToast(msg.text);
    else if (msg.policeHits && msg.policeHits.length) {
      const parts = msg.policeHits.map((h) => `Lv.${h.level} 경찰 HP ${h.hp}/${h.maxHp}${h.ko ? ' (쓰러짐)' : ''}`);
      showToast(`${msg.weaponName || '맨손'} 공격! ${parts.join(' · ')}${msg.policeDamage ? ` · 반격 -${msg.policeDamage}` : ''}`);
    }
    updateCloudFightHud(true);
    if (c.panel && c.panel.kind === 'vault') renderCityPanel();
    if (c.three) c.three.syncParticipants(cloudSnapshotParticipants());
  }

  function handleCloudVaultRobbedEvent(msg) {
    const c = state.cloud;
    const text = msg.text || `${msg.robberNickname || '강도'}님이 ${msg.ownerNickname || '귀족'}님의 금고를 열었어요!`;
    showCloudFightBanner(text);
    showToast(text);
    if (msg.vault) {
      c.vaults = (c.vaults || []).map((v) => (v.ownerId === msg.ownerId ? msg.vault : v));
      if (!(c.vaults || []).some((v) => v.ownerId === msg.ownerId)) c.vaults.push(msg.vault);
      syncCloudVaultsTo3D();
    }
    // 내 계정이 관련되면 시민 스냅샷 갱신
    if (c.you && (msg.robberId === c.you.id || msg.ownerId === c.you.id)) ensureCloudCitizen(true);
    if (c.panel && c.panel.kind === 'vault') renderCityPanel();
  }

  // ---- 구름 코인 거래소 클라이언트 ----
  // v5.0.0: 시세 히스토리 꺾은선 차트 (SVG) — 상승 파랑 / 하락 빨강 / 보합 회색
  function buildCoinChart(m) {
    const NS = 'http://www.w3.org/2000/svg';
    const hist = Array.isArray(m.history) ? m.history : [];
    const wrap = mkEl('div', 'coin-chart');
    wrap.dataset.symbol = m.symbol;
    wrap.dataset.points = String(hist.length);
    const W = 280, H = 64, pad = 4;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('class', 'coin-chart-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${m.name} 시세 차트 (${hist.length}개 시점)`);
    if (hist.length >= 2) {
      const prices = hist.map((h) => Number(h.price) || 0);
      const min = Math.min(...prices), max = Math.max(...prices);
      const span = Math.max(1, max - min);
      const pts = hist.map((h, i) => ({ x: pad + (i / (hist.length - 1)) * (W - pad * 2), y: H - pad - ((Number(h.price) - min) / span) * (H - pad * 2) }));
      const dLine = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      const up = Number(m.changePct) >= 0;
      const color = up ? '#3b7bdb' : '#e04a5a';
      const area = document.createElementNS(NS, 'path');
      area.setAttribute('d', `${dLine} L${pts[pts.length - 1].x.toFixed(1)} ${H - pad} L${pts[0].x.toFixed(1)} ${H - pad} Z`);
      area.setAttribute('fill', color);
      area.setAttribute('fill-opacity', '0.14');
      svg.appendChild(area);
      const line = document.createElementNS(NS, 'path');
      line.setAttribute('d', dLine);
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', color);
      line.setAttribute('stroke-width', '2');
      line.setAttribute('stroke-linejoin', 'round');
      line.setAttribute('stroke-linecap', 'round');
      svg.appendChild(line);
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', pts[pts.length - 1].x.toFixed(1));
      dot.setAttribute('cy', pts[pts.length - 1].y.toFixed(1));
      dot.setAttribute('r', '3');
      dot.setAttribute('fill', color);
      svg.appendChild(dot);
      const minT = document.createElementNS(NS, 'text'); minT.setAttribute('x', '2'); minT.setAttribute('y', H - 2); minT.setAttribute('class', 'coin-chart-axis'); minT.textContent = formatWon(min);
      svg.appendChild(minT);
      const maxT = document.createElementNS(NS, 'text'); maxT.setAttribute('x', '2'); maxT.setAttribute('y', '10'); maxT.setAttribute('class', 'coin-chart-axis'); maxT.textContent = formatWon(max);
      svg.appendChild(maxT);
    }
    wrap.appendChild(svg);
    return wrap;
  }

  function cloudApplyMarkets(list) {
    const c = state.cloud;
    if (!Array.isArray(list)) return;
    c.markets = list;
    if (c.panel && c.panel.kind === 'coin') renderCityPanel();
  }

  async function refreshCloudMarkets() {
    const c = state.cloud;
    try {
      const res = await authFetch('/api/cloud/markets', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok) {
        c.markets = data.markets || [];
        if (data.holdings) c.holdings = data.holdings;
        if (c.panel && c.panel.kind === 'coin') renderCityPanel();
      }
    } catch (_) { /* keep */ }
  }

  function coinQtyFor(symbol) {
    const c = state.cloud;
    const raw = c.coinQty && c.coinQty[symbol] != null ? c.coinQty[symbol] : '';
    const n = Math.floor(Number(String(raw).replace(/[^0-9]/g, '')));
    return Number.isFinite(n) && n > 0 ? n : 1;
  }

  async function doCloudCoinTrade(side, symbol) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    if (c.coinBusy) return;
    const qty = coinQtyFor(symbol);
    c.coinBusy = true;
    const r = await cloudApi(side === 'buy' ? '/api/cloud/coin/buy' : '/api/cloud/coin/sell', { symbol, qty });
    c.coinBusy = false;
    if (!r.ok) { showToast(r.json.error || '코인 거래에 실패했어요.'); rerenderPanel(); return; }
    if (r.json.citizen) applyCitizenSnapshot(r.json.citizen);
    if (r.json.holdings) { c.holdings = r.json.holdings; if (c.citizen) c.citizen.holdings = r.json.holdings; }
    if (r.json.markets) c.markets = r.json.markets;
    showToast(side === 'buy'
      ? `${r.json.name} ${r.json.qty}개를 ${formatWon(r.json.total)}에 샀어요! (1개당 ${formatWon(r.json.price)})`
      : `${r.json.name} ${r.json.qty}개를 ${formatWon(r.json.total)}에 팔았어요! (1개당 ${formatWon(r.json.price)})`);
    rerenderPanel();
  }

  // ---- v4.4.0: 집(하우스) 프라이빗 입장 · 초대 클라이언트 ----
  async function refreshCloudHouse() {
    const c = state.cloud;
    if (!c.joined) return;
    try {
      const res = await authFetch('/api/cloud/house', { credentials: 'same-origin' });
      const data = await res.json();
      if (data && data.ok) {
        c.houseData = data;
        if (c.panel && (c.panel.kind === 'housing' || c.panel.kind === 'sky_housing')) renderCityPanel();
      }
    } catch (_) { /* keep */ }
  }

  function enterCloudHouse(ownerId) {
    const c = state.cloud;
    if (!c.open || !c.joined) return false;
    if (c.citizenGuest) { needCloudLogin(); return false; }
    if (!ownerId || !String(ownerId).startsWith('acct:')) { showToast('들어갈 집을 찾을 수 없어요.'); return false; }
    if (!c.ws || c.ws.readyState !== WebSocket.OPEN) { showToast('연결이 끊겨 집에 들어가지 못했어요.'); return false; }
    if (c.sitting) standUpFromSeat();
    c.myTarget = null; c.keys.clear(); resetCloudJoystick();
    try { c.ws.send(JSON.stringify({ type: 'cloud-house-enter', ownerId })); } catch (_) { return false; }
    return true;
  }

  function exitCloudHouse() {
    const c = state.cloud;
    if (!c.house) return false;
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-house-leave' })); } catch (_) {}
    }
    return true;
  }

  async function doCloudHouseInvite(username) {
    const c = state.cloud;
    if (c.citizenGuest) { needCloudLogin(); return; }
    const name = String(username || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(name)) { showToast('초대할 상대의 아이디(영문·숫자·밑줄 3~20자)를 입력해 주세요.'); return; }
    if (c.houseBusy) return;
    c.houseBusy = true;
    const r = await cloudApi('/api/cloud/house/invite', { username: name });
    c.houseBusy = false;
    if (!r.ok) { showToast(r.json.error || '초대하지 못했어요.'); rerenderPanel(); return; }
    showToast(`${r.json.invite.nickname}님을 내 집에 초대했어요!`);
    refreshCloudHouse();
    rerenderPanel();
  }

  async function doCloudHouseRevoke(guestId, kind) {
    const c = state.cloud;
    if (c.houseBusy) return;
    c.houseBusy = true;
    const r = await cloudApi(kind === 'kick' ? '/api/cloud/house/kick' : '/api/cloud/house/uninvite', { guestId });
    c.houseBusy = false;
    if (!r.ok) { showToast(r.json.error || '처리하지 못했어요.'); rerenderPanel(); return; }
    showToast(kind === 'kick'
      ? `손님을 집 밖으로 내보냈어요.${r.json.kicked ? ' (초대도 취소됨)' : ''}`
      : '초대를 취소했어요.');
    refreshCloudHouse();
    rerenderPanel();
  }

  function handleCloudHouseDenied(msg) {
    const c = state.cloud;
    const denyMsg = msg.message || '초대받지 않은 사람은 남의 집에 들어갈 수 없어요.';
    c.myTarget = null; c.keys.clear(); resetCloudJoystick();
    // v4.4.0: 강제 진입 시도 → 입구(주거 단지) 앞에서 남쪽 바깥으로 밀려납니다.
    let pushed = null;
    const blocks = cloudBlocksForFloor(c.floor).filter((b) => b.kind === 'housing' || b.kind === 'sky_housing');
    for (const b of blocks) {
      const withinX = Math.abs(c.myPos.x - b.wx) <= b.w / 2 + 80;
      const withinY = c.myPos.y >= b.wy - b.d / 2 - 120 && c.myPos.y <= b.wy + b.d / 2 + 120;
      if (withinX && withinY) {
        c.myPos.x = Math.max(b.wx - b.w / 2 + 40, Math.min(b.wx + b.w / 2 - 40, c.myPos.x));
        c.myPos.y = Math.min(CLOUD_WORLD.height - 90, b.wy + b.d / 2 + 96);
        pushed = { x: Math.round(c.myPos.x), y: Math.round(c.myPos.y) };
        break;
      }
    }
    c.lastHouseDenied = { code: msg.code || 'house_locked', message: denyMsg, ownerId: msg.ownerId || '', at: Date.now(), pushed };
    if (c.three) {
      c.three.setFocus(c.myPos.x, c.myPos.y);
      c.three.syncParticipants(cloudSnapshotParticipants());
    }
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try {
        c.lastSent.x = c.myPos.x; c.lastSent.y = c.myPos.y;
        c.ws.send(JSON.stringify({ type: 'cloud-move', x: Math.round(c.myPos.x), y: Math.round(c.myPos.y), floor: c.floor }));
      } catch (_) {}
    }
    showCloudFightBanner(denyMsg);
    showToast(denyMsg);
  }

  function handleCloudHouseEntered(msg) {
    const c = state.cloud;
    c.house = {
      ownerId: msg.ownerId, ownerNickname: msg.ownerNickname || '', homeId: msg.homeId || 'studio',
      homeName: msg.homeName || '내 집', isOwner: Boolean(msg.isOwner), floor: Number(msg.floor) || c.floor,
      room: msg.room || { minX: 2440, maxX: 3560, minY: 1520, maxY: 2280 },
      x: Number(msg.x) || 3000, y: Number(msg.y) || 2050
    };
    c.myPos.x = c.house.x;
    c.myPos.y = c.house.y;
    c.lastSent.x = c.myPos.x; c.lastSent.y = c.myPos.y;
    c.myTarget = null; c.keys.clear(); resetCloudJoystick();
    c.sitting = null; c.work = null;
    c.participants.clear();
    if (c.house && c.you) {
      c.participants.set(c.you.id, makeCloudParticipant({
        id: c.you.id, nickname: c.you.nickname, cloudAvatar: c.you.cloudAvatar, x: c.house.x, y: c.house.y,
        floor: c.house.floor, tier: c.tier, vehicle: null, accessories: c.accessories, weapon: c.weapon, skin: c.skin, role: c.role, ko: false
      }));
    }
    for (const p of Array.isArray(msg.occupants) ? msg.occupants : []) if (p && p.id) c.participants.set(p.id, makeCloudParticipant(p));
    if (c.three) {
      try { if (typeof c.three.enterHouse === 'function') c.three.enterHouse({ ownerId: c.house.ownerId, ownerNickname: c.house.ownerNickname, homeId: c.house.homeId, homeName: c.house.homeName, isOwner: c.house.isOwner }); } catch (_) {}
      c.three.setFocus(c.myPos.x, c.myPos.y);
      c.three.syncParticipants(cloudSnapshotParticipants());
    }
    for (const record of c.bubbles.values()) window.clearTimeout(record.timer);
    c.bubbles.clear(); c.log = [];
    if (Array.isArray(msg.recent)) for (const b of msg.recent) addCloudBubble(b, { fromHistory: true });
    renderCloudLog();
    renderCloudParticipants();
    updateCloudHud();
    renderCloudHotbar();
    updateCloudPrompt(true);
    if (c.panel && (c.panel.kind === 'housing' || c.panel.kind === 'sky_housing')) renderCityPanel();
    refreshCloudHouse();
    showToast(c.house.isOwner ? `내 집(${c.house.homeName})에 들어왔어요. 초대한 사람만 함께 들어올 수 있어요.` : `${c.house.ownerNickname}님의 집(${c.house.homeName})에 초대받아 들어왔어요.`);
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
      const res = await authFetch('/api/rooms', {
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
  if (els.pushEnabledToggle) els.pushEnabledToggle.addEventListener('click', () => {
    if (pushRuntime.subscription) disablePush();
    else enablePush();
  });
  if (els.pushTestBtn) els.pushTestBtn.addEventListener('click', () => sendTestPush());
  if (els.pushInstallBtn) els.pushInstallBtn.addEventListener('click', () => promptInstallApp());
  if (els.pushPermissionAllow) els.pushPermissionAllow.addEventListener('click', async () => {
    await enablePush();
    updatePushPermissionBanner();
  });
  if (els.pushPermissionDismiss) els.pushPermissionDismiss.addEventListener('click', () => {
    try { sessionStorage.setItem(PUSH_BANNER_DISMISS_KEY, '1'); } catch (_) { /* ignore */ }
    hidePushPermissionBanner();
  });
  if (els.notifyBannerMain) els.notifyBannerMain.addEventListener('click', () => {
    if (state.notifyBannerCode) openRoomFromNotification(state.notifyBannerCode);
  });
  if (els.notifyBannerClose) els.notifyBannerClose.addEventListener('click', (event) => {
    event.stopPropagation();
    hideNotifyBanner();
  });
  if (els.navChat) els.navChat.addEventListener('click', () => switchNavTab('chat'));
  if (els.navFriends) els.navFriends.addEventListener('click', () => switchNavTab('friends'));
  if (els.navCloud) els.navCloud.addEventListener('click', () => switchNavTab('cloud'));
  if (els.navSettings) els.navSettings.addEventListener('click', () => switchNavTab('settings'));

  // v4.4.0: 조이스틱 · 점프 버튼 · 하단 인벤토리 퀵슬롯 wiring
  bindCloudJoystick();
  if (els.cloudJumpBtn) {
    // v5.0.1: 멀티터치 — 조이스틱을 누른 채 다른 손가락으로 점프 버튼을 눌러도 즉시 점프되도록
    //   click 대기 없이 pointerdown 에서 바로 반응하고, 조이스틱 포인터와 서로 간섭하지 않게 분리합니다.
    els.cloudJumpBtn.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      doCloudJump();
    });
    if (typeof window !== 'undefined' && !('PointerEvent' in window)) {
      els.cloudJumpBtn.addEventListener('touchstart', (event) => {
        event.preventDefault();
        event.stopPropagation();
        doCloudJump();
      }, { passive: false });
    }
    // 키보드(Enter/Space) 접근성용 click 만 처리 — 포인터 입력은 pointerdown 에서 이미 점프
    els.cloudJumpBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (event.detail === 0) doCloudJump();
    });
  }
  // v5.0.0: 전체화면 · 지상 · 1인칭(FPS) · 뽑기 · 클래시 로얄 · 지상/천국 · 탈것 수리/재소환
  if (els.cloudFullscreenBtn) els.cloudFullscreenBtn.addEventListener('click', (event) => { event.stopPropagation(); toggleCloudFullscreen(); });
  if (els.cloudGroundBtn) els.cloudGroundBtn.addEventListener('click', (event) => { event.stopPropagation(); enterCloudGround('ground'); });
  if (els.cloudFpsToggle) els.cloudFpsToggle.addEventListener('click', (event) => { event.stopPropagation(); toggleCloudFps(); });
  if (els.cloudGachaClose) els.cloudGachaClose.addEventListener('click', (event) => { event.stopPropagation(); closeCloudGachaOverlay(); });
  if (els.cloudRoyaleClose) els.cloudRoyaleClose.addEventListener('click', (event) => { event.stopPropagation(); closeCloudRoyale(); });
  if (els.cloudRoyaleAiBtn) els.cloudRoyaleAiBtn.addEventListener('click', (event) => { event.stopPropagation(); startCloudRoyaleBattle({ vsAI: true }); });
  if (els.cloudGroundUpgradeBtn) els.cloudGroundUpgradeBtn.addEventListener('click', (event) => { event.stopPropagation(); doCloudGroundUpgrade(); });
  if (els.cloudHeavenBtn) els.cloudHeavenBtn.addEventListener('click', (event) => { event.stopPropagation(); doCloudHeavenEnter(); });
  if (els.cloudGroundLeaveBtn) els.cloudGroundLeaveBtn.addEventListener('click', (event) => { event.stopPropagation(); leaveCloudGround(); });
  if (els.cloudVehicleRepairBtn) els.cloudVehicleRepairBtn.addEventListener('click', (event) => { event.stopPropagation(); doCloudVehicleRepair(); });
  if (els.cloudVehicleSummonBtn) els.cloudVehicleSummonBtn.addEventListener('click', (event) => { event.stopPropagation(); doCloudVehicleSummon(); });
  if (els.cloudHotbar) {
    els.cloudHotbar.addEventListener('pointerdown', (event) => event.stopPropagation());
    renderCloudHotbar();
  }
  // v3.5: 구름 공간 (Cloud Space) wiring
  if (els.cloudAvatarBtn) els.cloudAvatarBtn.addEventListener('click', openCloudAvatarModal);
  if (els.settingsCloudAvatarBtn) els.settingsCloudAvatarBtn.addEventListener('click', openCloudAvatarModal);
  if (els.settingsCloudEnterBtn) els.settingsCloudEnterBtn.addEventListener('click', () => switchNavTab('cloud'));
  if (els.cloudLogToggle) els.cloudLogToggle.addEventListener('click', () => toggleCloudLog());
  if (els.cloudLogClose) els.cloudLogClose.addEventListener('click', () => toggleCloudLog(false));
  if (els.cloudRecenterBtn) els.cloudRecenterBtn.addEventListener('click', recenterCloudCamera);
  if (els.cloud3dRetry) els.cloud3dRetry.addEventListener('click', retryCloud3D);
  if (els.cloudModeTalk) els.cloudModeTalk.addEventListener('click', () => setCloudMode('talk'));
  if (els.cloudModeThink) els.cloudModeThink.addEventListener('click', () => setCloudMode('think'));
  if (els.cloudSendBtn) els.cloudSendBtn.addEventListener('click', sendCloudMessage);
  if (els.cloudInput) {
    els.cloudInput.addEventListener('input', autoGrowCloudInput);
    els.cloudInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.shiftKey) return;
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      sendCloudMessage();
    });
  }
  if (els.cloudAvatarCloseBtn) els.cloudAvatarCloseBtn.addEventListener('click', closeCloudAvatarModal);
  if (els.cloudAvatarCancelBtn) els.cloudAvatarCancelBtn.addEventListener('click', closeCloudAvatarModal);
  if (els.cloudAvatarSaveBtn) els.cloudAvatarSaveBtn.addEventListener('click', saveCloudAvatar);
  if (els.cloudAvatarRandomBtn) els.cloudAvatarRandomBtn.addEventListener('click', () => {
    if (!window.SUDA || typeof window.SUDA.randomCloudAvatar !== 'function') return;
    cloudAvatarDraft = cloudNormalizeAvatar(window.SUDA.randomCloudAvatar());
    cloudAvatarError('');
    renderCloudAvatarModal();
  });
  if (els.cloudAvatarResetBtn) els.cloudAvatarResetBtn.addEventListener('click', () => {
    cloudAvatarDraft = cloudNormalizeAvatar(null);
    cloudAvatarError('');
    renderCloudAvatarModal();
  });
  if (els.cloudAvatarModal) els.cloudAvatarModal.addEventListener('click', (event) => {
    if (event.target === els.cloudAvatarModal) closeCloudAvatarModal();
  });
  if (els.cloudInviteJoin) els.cloudInviteJoin.addEventListener('click', joinCloudInvite);
  if (els.cloudInviteClose) els.cloudInviteClose.addEventListener('click', hideCloudInvite);
  // v4.0: 구름 도시 HUD · 패널 wiring
  if (els.cloudInventoryBtn) els.cloudInventoryBtn.addEventListener('click', (event) => { event.stopPropagation(); openCityPanel('inventory'); });
  if (els.cloudTierUpBtn) els.cloudTierUpBtn.addEventListener('click', (event) => { event.stopPropagation(); doCloudTierUp(); });
  if (els.cloudLoginBtn) els.cloudLoginBtn.addEventListener('click', (event) => { event.stopPropagation(); needCloudLogin(); });
  if (els.cloudPanelClose) els.cloudPanelClose.addEventListener('click', (event) => { event.stopPropagation(); closeCityPanel(); });
  // v4.0.2: 미니맵 탭 → 확장 도시 지도 · 닫기 · 바깥(배경) 탭 닫기
  if (els.cloudMinimap) els.cloudMinimap.addEventListener('click', (event) => { event.stopPropagation(); openCloudFullMap(); });
  if (els.cloudFullmapClose) els.cloudFullmapClose.addEventListener('click', (event) => { event.stopPropagation(); closeCloudFullMap(); });
  if (els.cloudFullmap) els.cloudFullmap.addEventListener('click', (event) => { if (event.target === els.cloudFullmap) closeCloudFullMap(); });
  if (els.cloudStatus) {
    els.cloudStatus.addEventListener('click', (event) => {
      if (event.target && event.target.id === 'cloud-reconnect-btn' && state.cloud.open) connectCloud();
    });
  }
  if (els.cloudViewport) {
    els.cloudViewport.addEventListener('pointerdown', (event) => {
      const target = event.target;
      if (target && target.closest && (target.closest('.cloud-popover') || target.closest('.cloud-avatar') || target.closest('.cloud-log') || target.closest('.cloud-status') || target.closest('.cloud-3d-retry') || target.closest('.cloud-hud') || target.closest('.cloud-prompt') || target.closest('.cloud-floor-bar') || target.closest('.cloud-panel') || target.closest('.cloud-work-fx') || target.closest('.cloud-minimap') || target.closest('.cloud-fullmap') || target.closest('.cloud-fight-hud') || target.closest('.cloud-ko-banner') || target.closest('.cloud-joystick') || target.closest('.cloud-jump-btn') || target.closest('.cloud-hotbar'))) return;
      if (state.cloud.popoverId) closeCloudPopover();
    }, true);
  }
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
    if (els.cloudAvatarModal && !els.cloudAvatarModal.hidden) {
      closeCloudAvatarModal();
      return;
    }
    if (els.cloudFullmap && !els.cloudFullmap.hidden) {
      closeCloudFullMap();
      return;
    }
    if (state.cloud && state.cloud.popoverId) {
      closeCloudPopover();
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

  // v3.8.1: 화면이 꺼지거나 앱이 백그라운드로 가면 즉시 presence active:false,
  // 다시 돌아오면 active:true 를 보내 화면 꺼짐 상태에서도 푸시가 오게 한다.
  document.addEventListener('visibilitychange', () => {
    const active = currentPageActive();
    sendWsPresence(active);
    if (active && state.account && !pushUserDisabled()) autoEnablePushForLogin().catch(() => {});
    updatePushPermissionBanner();
  });
  window.addEventListener('pagehide', () => sendWsPresence(false));
  window.addEventListener('pageshow', () => sendWsPresence(currentPageActive()));
  window.addEventListener('blur', () => sendWsPresence(false));
  window.addEventListener('focus', () => {
    sendWsPresence(currentPageActive());
    if (state.account && !pushUserDisabled()) autoEnablePushForLogin().catch(() => {});
    updatePushPermissionBanner();
  });

  // v3.8: 구름 마을 3D 디버그/검증 핸들 (읽기 전용 스냅샷)
  window.__sudabangCloud3d = () => {
    const c = state.cloud;
    const mod = window.SUDACloud3D || null;
    return {
      mode3d: Boolean(c.mode3d),
      moduleLoaded: Boolean(mod),
      moduleAvailable: mod ? Boolean(mod.available) : null,
      three: mod ? mod.three : null,
      contextLost: Boolean(c.three && typeof c.three.isContextLost === 'function' && c.three.isContextLost()),
      lostSince: c.lostSince || 0,
      rebuildCount: c.rebuildCount || 0,
      rebuildLog: c.rebuildLog || [],
      lossLog: c.lossLog || [],
      world: c.three ? c.three.debug() : null,
      preview: c.preview ? c.preview.debug() : null,
      // v4.0: 구름 도시 상태
      floor: c.floor, tier: c.tier, seated: c.sitting || null, vehicle: c.vehicle || null,
      accessories: c.accessories || [], panel: c.panel ? c.panel.kind : null, prompt: c.promptKey || '',
      citizen: c.citizen || null, citizenGuest: Boolean(c.citizenGuest),
      joined: Boolean(c.joined), myPos: { x: c.myPos.x, y: c.myPos.y },
      // v5.0.0: 1인칭/조준선/전체화면/탈것 내구도/뽑기/클래시 로얄/지상·천국/닥터 둠
      v5: {
        firstPerson: Boolean(c.firstPersonActive), fpsOverride: c.fpsOverride, crosshairVisible: Boolean(c.crosshairVisible),
        aimPoint: c.aimPoint || null, lastAttack: c.lastAttack || null,
        fullscreen: Boolean(c.fullscreen), maxFloor: 8,
        vehicle: { riding: cloudRidingVehicleClient(), hp: c.vehicleHp || null, down: Boolean(c.vehicleDown), downUntil: c.vehicleDownUntil || 0, lastHit: c.lastVehicleHit || null, lastEvent: c.lastVehicleEvent || null },
        pvpLoot: c.lastPvpLoot || null, doom: c.lastDoomEvent || null, doomHistory: c.doomHistory || [], lastError: c.lastError || null, keys: [...c.keys],
        enhance: { busy: Boolean(c.enhanceBusy), last: c.lastEnhance || null, weaponLevels: (c.citizen && c.citizen.equipped && c.citizen.equipped.weaponLevels) || {} },
        gacha: {
          overlayOpen: Boolean(c.gachaOverlayOpen && els.cloudGachaOverlay && !els.cloudGachaOverlay.hidden),
          cards: els.cloudGachaCards ? [...els.cloudGachaCards.querySelectorAll('.gacha-card')].map((el) => ({ rarity: el.dataset.rarity, itemId: el.dataset.itemId, text: el.textContent })) : [],
          bestRarity: els.cloudGachaOverlay ? els.cloudGachaOverlay.dataset.bestRarity || null : null,
          last: c.lastGacha || null
        },
        royale: {
          open: Boolean(c.royale.open && els.cloudRoyaleOverlay && !els.cloudRoyaleOverlay.hidden),
          mode: c.royale.mode, matchId: c.royale.matchId, side: c.royale.side,
          status: els.cloudRoyaleStatus ? els.cloudRoyaleStatus.textContent : '',
          cards: els.cloudRoyaleCards ? [...els.cloudRoyaleCards.querySelectorAll('.royale-card')].map((b) => ({ card: b.dataset.card, text: b.textContent, disabled: b.disabled, active: b.classList.contains('active') })) : [],
          snapshot: c.royale.lastSnapshot || null,
          live: c.royale.game ? c.royale.game.getSnapshot() : null,
          running: c.royale.game ? c.royale.game.isRunning() : false,
          debug: c.royale.game && c.royale.game.getDebug ? c.royale.game.getDebug() : null,
          moduleLoaded: Boolean(window.SUDACloudRoyale)
        },
        ground: {
          open: Boolean(c.ground.open && els.cloudGroundOverlay && !els.cloudGroundOverlay.hidden),
          zone: c.ground.zone, credits: c.ground.credits, kills: c.ground.kills, gunLevel: c.ground.gunLevel, gun: c.ground.gun || null,
          heavenUnlocked: Boolean(c.ground.heavenUnlocked), lastKill: c.ground.lastKill || null, lastShot: c.ground.lastShot || null,
          scene: c.ground.scene ? c.ground.scene.debug() : null, heavenScene: c.ground.heavenScene ? c.ground.heavenScene.debug() : null,
          moduleLoaded: Boolean(window.SUDACloudGround),
          falling: Boolean(c.ground.falling), fallOverlay: Boolean(els.cloudFallOverlay && !els.cloudFallOverlay.hidden)
        },
        transfer: { busy: Boolean(c.transferBusy), section: Boolean(document.getElementById('cloud-transfer-section')) },
        doomHudVisible: Boolean(els.cloudDoomHud && !els.cloudDoomHud.hidden),
        vehicleHudVisible: Boolean(els.cloudVehicleHud && !els.cloudVehicleHud.hidden)
      },
      moveSpeed: CLOUD_MOVE_SPEED, vehicleSpeed: CLOUD_VEHICLE_SPEED,
      // v4.4.0: 6층 역할 · 스킨 · 차량별 속도 · 금고/코인 · 하단 인벤토리/조이스틱/점프 · 집
      role: c.role || null, roleLabel: c.role === 'noble' ? '귀족 · 금고 주인' : c.role === 'robber' ? '강도' : '',
      skin: c.skin || null,
      vehicleSpeeds: { ...CLOUD_VEHICLE_SPEEDS },
      currentVehicleSpeed: c.vehicle ? cloudVehicleSpeedOf(c.vehicle) : null,
      vaults: c.vaults || null, myVaultOwnerId: c.you ? c.you.id : null,
      markets: c.markets || null, holdings: (c.citizen && c.citizen.holdings) || c.holdings || {},
      hotbar: (() => {
        const bar = els.cloudHotbar;
        if (!bar) return null;
        return {
          hidden: Boolean(bar.hidden), visible: !bar.hidden && bar.getBoundingClientRect().width > 0,
          slots: [...bar.querySelectorAll('.cloud-hotbar-slot')].map((b) => ({
            id: b.dataset.slotItem, kind: b.dataset.slotKind, action: b.dataset.slotAction,
            active: b.classList.contains('active'), label: b.querySelector('.cloud-hotbar-name') ? b.querySelector('.cloud-hotbar-name').textContent : '',
            badge: b.querySelector('.cloud-hotbar-badge') ? b.querySelector('.cloud-hotbar-badge').textContent : ''
          })),
          rect: (() => { const r = bar.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) }; })()
        };
      })(),
      joystick: (() => {
        const el = els.cloudJoystick;
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const k = els.cloudJoystickKnob;
        const world = (c.joy && c.joy.active) ? cloudMoveInputToWorld(c.joy.x, c.joy.y) : null;
        return {
          hidden: Boolean(el.hidden), visible: !el.hidden && r.width > 0,
          active: Boolean(c.joy && c.joy.active), x: c.joy ? c.joy.x : 0, y: c.joy ? c.joy.y : 0,
          world: world ? { x: Math.round(world.x * 10000) / 10000, y: Math.round(world.y * 10000) / 10000 } : null,
          knob: k ? k.style.transform : '',
          rect: { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) }
        };
      })(),
      // v4.4.1: 화면 기준 이동 변환 상태 — 현재 카메라 수평 전방/우측 벡터(월드 dx, dy) · 마지막 이동 입력
      moveBasis: (() => {
        const b = (c.mode3d && c.three && typeof c.three.cameraBasis === 'function') ? c.three.cameraBasis() : { fx: 0, fz: -1, rx: 1, rz: 0 };
        return {
          forward: { x: Math.round(b.fx * 1000) / 1000, y: Math.round(b.fz * 1000) / 1000 },
          right: { x: Math.round(b.rx * 1000) / 1000, y: Math.round(b.rz * 1000) / 1000 }
        };
      })(),
      lastMoveInput: c.lastMoveInput ? { ...c.lastMoveInput } : null,
      jump: (() => {
        const btn = els.cloudJumpBtn;
        const r = btn ? btn.getBoundingClientRect() : null;
        const me = c.you ? c.participants.get(c.you.id) : null;
        return {
          hidden: btn ? Boolean(btn.hidden) : null, visible: Boolean(btn && !btn.hidden && r && r.width > 0),
          lastJumpAt: c.lastJumpAt || 0, jumping: Math.max(0, (c.jumpUntil || 0) - Date.now()) > 0,
          worldJumping: Boolean(c.three && c.three.debug && c.three.debug().stats && c.three.debug().stats.me && c.three.debug().stats.me.jumping),
          worldJumpHeight: c.three && c.three.debug && c.three.debug().stats && c.three.debug().stats.me ? c.three.debug().stats.me.jumpHeight : 0,
          worldJumpPeak: c.three && c.three.debug && c.three.debug().stats && c.three.debug().stats.me ? c.three.debug().stats.me.jumpPeak : 0,
          rect: r ? { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) } : null
        };
      })(),
      energy: (() => {
        const cit = cloudCitizen();
        return { energy: cit.energy, maxEnergy: cit.maxEnergy || 100, regenAt: cit.energyRegenAt || null, regenMs: CLOUD_ENERGY_REGEN_MS, guest: Boolean(c.citizenGuest), lastSyncAt: c.lastEnergySyncAt || 0 };
      })(),
      autofire: cloudWeaponAutofireActive(), activeWeaponId: (cloudActiveWeapon() || {}).id || null,
      house: c.house ? { ...c.house } : null,
      houseData: c.houseData ? JSON.parse(JSON.stringify(c.houseData)) : null,
      lastHouseDenied: c.lastHouseDenied ? { ...c.lastHouseDenied } : null,
      roleBadge: els.cloudRole ? { hidden: Boolean(els.cloudRole.hidden), text: els.cloudRole.textContent, role: els.cloudRole.dataset.role || '' } : null,
      // v4.0.1: 2D 폴백 지도 · 3D 재시도 버튼 · 모듈 로딩 상태
      moduleLoading: Boolean(c.modLoading),
      retry3dVisible: Boolean(els.cloud3dRetry && !els.cloud3dRetry.hidden),
      places2d: (() => {
        const l = document.getElementById('cloud-places');
        if (!l) return null;
        const blocks = [...l.querySelectorAll('.cloud-place-block')];
        return {
          hidden: Boolean(l.hidden), floor: Number(l.dataset.floor) || 1, theme: l.dataset.theme || '',
          count: l.querySelectorAll('.cloud-place').length, blocks: blocks.length,
          names: blocks.map((e) => e.dataset.name || ''),
          plaza: Boolean(l.querySelector('.cloud-place-plaza')), elevator: Boolean(l.querySelector('.cloud-place-elevator'))
        };
      })(),
      spots: (c.three && c.three.spots) || (mod && mod.SPOTS) || null,
      // v4.0.2: 실시간 미니맵 · 확장 도시 지도 · 현재 위치(가장 가까운 장소)
      minimap: (() => {
        const m = els.cloudMinimap;
        const map = els.cloudMinimapMap;
        if (!m || !map) return null;
        const r = m.getBoundingClientRect();
        const mr = map.getBoundingClientRect();
        const meEl = document.getElementById('cloud-minimap-me');
        const mer = meEl ? meEl.getBoundingClientRect() : null;
        const blocks = [...map.querySelectorAll('.cloud-minimap-block')];
        const tEl = document.getElementById('cloud-minimap-target');
        return {
          visible: !m.hidden && r.width > 0 && r.height > 0 && getComputedStyle(m).display !== 'none',
          floor: Number(map.dataset.floor) || 0, theme: map.dataset.theme || '',
          blocks: blocks.length,
          names: blocks.map((e) => e.dataset.name || ''),
          labels: blocks.map((e) => { const l = e.querySelector('.cloud-minimap-label'); return l ? l.textContent : ''; }),
          roads: map.querySelectorAll('.cloud-minimap-road').length,
          plaza: Boolean(map.querySelector('.cloud-minimap-plaza')),
          elevator: Boolean(map.querySelector('.cloud-minimap-elevator')),
          peers: map.querySelectorAll('.cloud-map-peer').length,
          hasPing: Boolean(map.querySelector('.cloud-map-me-ping')),
          me: meEl ? { left: meEl.style.left, top: meEl.style.top } : null,
          target: tEl && !tEl.hidden ? { left: tEl.style.left, top: tEl.style.top } : null,
          zone: els.cloudMinimapZone ? els.cloudMinimapZone.textContent : '',
          zoneId: m.dataset.zone || '',
          rect: { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) },
          mapRect: { left: Math.round(mr.left), top: Math.round(mr.top), width: Math.round(mr.width), height: Math.round(mr.height), right: Math.round(mr.right), bottom: Math.round(mr.bottom) },
          mePos: mer ? { left: Math.round(mer.left + mer.width / 2), top: Math.round(mer.top + mer.height / 2) } : null
        };
      })(),
      fullmap: (() => {
        const fm = els.cloudFullmap;
        const map = els.cloudFullmapMap;
        const list = els.cloudFullmapList;
        if (!fm || !map) return null;
        const card = fm.querySelector('.cloud-fullmap-card');
        const cr = card ? card.getBoundingClientRect() : null;
        const mr = map.getBoundingClientRect();
        const places = [...map.querySelectorAll('.cloud-fm-place')];
        const rows = list ? [...list.querySelectorAll('.cloud-fm-row')] : [];
        return {
          open: !fm.hidden,
          floor: Number(map.dataset.floor) || 0, theme: map.dataset.theme || '',
          places: places.length,
          names: places.map((e) => e.dataset.name || ''),
          rows: rows.length,
          rowNames: rows.map((e) => e.dataset.name || ''),
          descriptions: list ? [...list.querySelectorAll('.cloud-fm-row-desc')].map((e) => e.textContent) : [],
          tags: places.map((e) => { const t = e.querySelector('.cloud-fm-tag'); return t ? t.textContent : ''; }),
          here: rows.filter((r) => r.classList.contains('is-here')).map((r) => r.dataset.place || ''),
          me: (() => { const e = document.getElementById('cloud-fullmap-me'); return e ? { left: e.style.left, top: e.style.top } : null; })(),
          zone: c.zoneName || '', zoneId: c.zoneId || '',
          cardRect: cr && !fm.hidden ? { left: Math.round(cr.left), top: Math.round(cr.top), width: Math.round(cr.width), height: Math.round(cr.height), right: Math.round(cr.right), bottom: Math.round(cr.bottom) } : null,
          mapRect: { left: Math.round(mr.left), top: Math.round(mr.top), width: Math.round(mr.width), height: Math.round(mr.height), right: Math.round(mr.right), bottom: Math.round(mr.bottom) }
        };
      })(),
      myTarget: c.myTarget ? { x: Math.round(c.myTarget.x), y: Math.round(c.myTarget.y), placeId: c.myTarget.placeId || null, label: c.myTarget.label || '' } : null,
      zone: c.zoneName || '', zoneId: c.zoneId || '',
      mapFloor: c.mapFloor || 0,
      // v4.1.0: 앉아서 하는 근무 · 돌림판 도박장 · 게임 시각 (검증용)
      work: c.work ? {
        jobId: c.work.jobId, jobName: c.work.jobName, seatId: c.work.seatId, hours: c.work.hours,
        startedAt: c.work.startedAt, endsAt: c.work.endsAt, remainingMs: Math.round(workRemainingMs(c.work)), durationMs: c.work.durationMs
      } : null,
      workStatus: (() => {
        const el = els.cloudWorkStatus;
        if (!el) return null;
        return {
          hidden: Boolean(el.hidden),
          text: els.cloudWorkStatusText ? els.cloudWorkStatusText.textContent : '',
          time: els.cloudWorkStatusTime ? els.cloudWorkStatusTime.textContent : '',
          fill: els.cloudWorkStatusFill ? els.cloudWorkStatusFill.style.width : ''
        };
      })(),
      clock: els.cloudClock ? els.cloudClock.textContent : '',
      coinsText: els.cloudCoins ? els.cloudCoins.textContent : '',
      casino: c.casino ? JSON.parse(JSON.stringify(c.casino)) : null,
      casinoUI: (() => {
        const wrap = document.getElementById('casino-wheel-wrap');
        if (!wrap) return null;
        const rotor = wrap.querySelector('.casino-wheel-rotor');
        const svg = wrap.querySelector('.casino-wheel-svg');
        const spinBtn = document.getElementById('casino-spin-btn');
        const confirmBtn = document.getElementById('casino-bet-confirm');
        const resultBox = document.getElementById('casino-result-box');
        return {
          wheel: Boolean(svg), sectors: svg ? svg.querySelectorAll('path').length : 0,
          rotorTransform: rotor ? rotor.style.transform : '', rotorTransition: rotor ? rotor.style.transition : '',
          spinDisabled: spinBtn ? spinBtn.disabled : null, spinText: spinBtn ? spinBtn.textContent : '',
          confirmText: confirmBtn ? confirmBtn.textContent : '', confirmDisabled: confirmBtn ? confirmBtn.disabled : null,
          legend: [...document.querySelectorAll('#cloud-panel-body .casino-legend-row')].map((r) => r.textContent),
          result: resultBox ? resultBox.textContent : '',
          panelText: els.cloudPanelBody ? els.cloudPanelBody.textContent : '',
          spinAnim: c.casinoSpinAnim ? { remaining: Math.round(c.casinoSpinAnim.absEnd - Date.now()), to: c.casinoSpinAnim.to } : null,
          rot: c.casinoWheelRot
        };
      })(),
      spinAnims: { wheelRot: c.casinoWheelRot, roulette3d: c.rouletteAngle3d, spinning: Boolean(c.roulette3dSpin) },
      // v4.3.0: 장착 무기 · 아바타 꾸미기 모달 상태 (검증용)
      weapon: c.weapon || null,
      avatarModalOpen: Boolean(els.cloudAvatarModal && !els.cloudAvatarModal.hidden),
      energy: { energy: c.citizen ? c.citizen.energy : null, maxEnergy: c.citizen ? (c.citizen.maxEnergy || 100) : 100, regenMs: CLOUD_ENERGY_REGEN_MS, regenAt: c.citizen ? c.citizen.energyRegenAt || null : null, guest: Boolean(c.citizenGuest), lastSyncAt: c.lastEnergySyncAt || 0 },
      // v4.2.0: 구름 결투장 전투 상태 (체력·KO·쿨타임·HUD·무대 경계·대상·데미지 표시) — v4.3.0: 무기·2층 이상 자유 전투
      fight: (() => {
        const now = Date.now();
        const inside = cloudInArena(c.myPos.x, c.myPos.y);
        const free = (c.floor || 1) >= CLOUD_FIGHT.freeFromFloor;
        const hud = els.cloudFightHud;
        const btn = els.cloudAttackBtn;
        const hp = Math.max(0, Math.min(CLOUD_FIGHT.hpMax, Math.round(Number(c.hp) || 0)));
        const target = cloudFightNearestTarget();
        const stats = cloudFightStats();
        const wName = document.getElementById('cloud-weapon-name');
        const wStats = document.getElementById('cloud-weapon-stats');
        return {
          hp, hpMax: CLOUD_FIGHT.hpMax, ko: c.koUntil > now, koRemainingMs: Math.max(0, c.koUntil - now),
          inArena: inside, freeFight: free, canFight: cloudCanFightHere(), zone: { ...CLOUD_ARENA_ZONE }, rule: { ...CLOUD_FIGHT },
          stats: { id: stats.id, name: stats.name, kind: stats.kind, damage: stats.damage, range: stats.range, cooldownMs: stats.cooldownMs, aoeRadius: stats.aoeRadius },
          weaponEquipped: c.weapon || null,
          hudWeapon: { name: wName ? wName.textContent : '', stats: wStats ? wStats.textContent : '' },
          hudHidden: hud ? Boolean(hud.hidden) : null,
          hudVisible: Boolean(hud && !hud.hidden && hud.getBoundingClientRect().width > 0),
          hpText: els.cloudHpText ? els.cloudHpText.textContent : '',
          hpFill: els.cloudHpFill ? els.cloudHpFill.style.width : '',
          attackDisabled: btn ? Boolean(btn.disabled) : null,
          attackLabel: els.cloudAttackLabel ? els.cloudAttackLabel.textContent : '',
          respawnHidden: els.cloudRespawnBtn ? Boolean(els.cloudRespawnBtn.hidden) : null,
          cooldownMs: Math.max(0, c.attackCooldownUntil - now),
          lastDamage: c.lastDamage, lastHitBy: c.lastHitBy,
          banner: els.cloudKoBanner && !els.cloudKoBanner.hidden ? els.cloudKoBanner.textContent : '',
          lastKo: c.lastKo ? { ...c.lastKo } : null,
          target: target ? { id: target.p.id, nickname: target.p.nickname, dist: Math.round(target.dist) } : null,
          peers: [...c.participants.values()].filter((p) => !cloudIsMe(p.id)).map((p) => ({
            id: p.id, nickname: p.nickname, hp: p.hp,
            ko: Boolean(p.ko && (!p.koUntil || p.koUntil > now)),
            x: Math.round(p.dx), y: Math.round(p.dy), inArena: cloudInArena(p.dx, p.dy), weapon: p.weapon || null
          })),
          damageEls: [...document.querySelectorAll('.cloud-avatar-dmg')].filter((e) => !e.hidden).map((e) => e.textContent),
          hpBars: [...document.querySelectorAll('.cloud-avatar')].map((el) => {
            const b = el.querySelector('.cloud-avatar-hp');
            const i = b ? b.querySelector('i') : null;
            return { id: el.dataset.id, hidden: b ? b.hidden : null, width: i ? i.style.width : '' };
          })
        };
      })(),
      statusBadges: [...document.querySelectorAll('.cloud-avatar')].map((el) => { const s = el.querySelector('.cloud-avatar-status'); return { id: el.dataset.id, hidden: s ? s.hidden : null, text: s ? s.textContent : '' }; }),
      project: (wx, wy, h) => (c.three ? c.three.project(wx, wy, h || 0) : null),
      viewport: (() => { const r = els.cloudViewport ? els.cloudViewport.getBoundingClientRect() : null; return r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null; })()
    };
  };
  // v4.0 검증·스크린샷 보조: 월드 좌표로 순간이동 / 좌석 앉기 / 시설 패널 열기
  window.__sudabangCloudTeleport = (wx, wy) => {
    const c = state.cloud;
    if (!c.open || !c.joined) return false;
    if (c.sitting) standUpFromSeat();
    c.myPos.x = wx; c.myPos.y = wy; c.myTarget = null;
    c.lastSent.x = wx; c.lastSent.y = wy;
    if (c.three) {
      c.three.setFocus(wx, wy);
      for (const p of c.participants.values()) updateCloudParticipantDom(p);
    }
    if (c.ws && c.ws.readyState === WebSocket.OPEN) {
      try { c.ws.send(JSON.stringify({ type: 'cloud-move', x: Math.round(wx), y: Math.round(wy), floor: c.floor })); } catch (_) {}
    }
    if (c.mapBuilt) { updateCloudZone(true); updateCloudMapMarkers(); }
    updateCloudPrompt(true);
    return true;
  };
  window.__sudabangCloudSit = (seatId) => {
    const c = state.cloud;
    if (!c.three || typeof c.three.seats !== 'function') return false;
    const seat = c.three.seats().find((s) => s.id === seatId);
    if (!seat) return false;
    sitOnSeat(seat);
    return true;
  };
  window.__sudabangCloudPanel = (kind) => { openCityPanel(kind); return true; };
  // v4.1.0: 검증용 — 픽스처로 바뀐 시민 정보(보유 금액·기력·계급)를 새로고침 없이 다시 불러옵니다.
  window.__sudabangCloudRefreshCitizen = async () => { await ensureCloudCitizen(true); return state.cloud.citizen; };
  // v4.4.0: 검증용 — 집 입장/퇴장 · 집 정보 새로고침 · 금고/코인 새로고침
  window.__sudabangCloudEnterHouse = (ownerId) => enterCloudHouse(ownerId);
  window.__sudabangCloudExitHouse = () => exitCloudHouse();
  window.__sudabangCloudRefreshHouse = async () => { await refreshCloudHouse(); return state.cloud.houseData; };
  window.__sudabangCloudRefreshVaults = async () => { await refreshCloudVaults(); return state.cloud.vaults; };
  window.__sudabangCloudRefreshMarkets = async () => { await refreshCloudMarkets(); return state.cloud.markets; };
  // v5.0.0 검증 헬퍼
  window.__sudabangCloudAttackAt = (x, y) => cloudFaceAndAttackAt({ x: Number(x), y: Number(y) });
  window.__sudabangCloudOpenRoyale = (opts) => openCloudRoyale(opts || {});
  window.__sudabangCloudGroundEnter = (zone) => enterCloudGround(zone || 'ground');
  window.__sudabangCloudLeaveGround = () => leaveCloudGround();
  window.__sudabangCloudRoyaleGame = () => state.cloud.royale.game || null;
  window.__sudabangCloudEnhance = (weaponId) => doCloudEnhance(weaponId);
  window.__sudabangCloudGachaPull = (count) => doCloudGachaPull(count);
  window.__sudabangCloudTransfer = (to, amount) => doCloudTransfer(to, amount);
  window.__sudabangCloudFullscreen = () => toggleCloudFullscreen();
  window.__sudabangCloudVehicleRepair = () => doCloudVehicleRepair();
  window.__sudabangCloudGroundShootTarget = (id) => {
    const g = state.cloud.ground;
    if (!g || !g.scene) return null;
    const dbg = g.scene.debug();
    const sp = (dbg.spiders || []).find((s) => Number(s.id) === Number(id));
    if (!sp) return null;
    return g.scene.shootAt(sp.x, sp.y, Number(id));
  };
  window.__sudabangCloudGroundInfo = () => {
    const g = state.cloud.ground;
    return { open: g.open, zone: g.zone, credits: g.credits, kills: g.kills, gunLevel: g.gunLevel, heavenUnlocked: g.heavenUnlocked, lastKill: g.lastKill || null, lastShot: g.lastShot || null, scene: g.scene ? g.scene.debug() : null, heavenScene: g.heavenScene ? g.heavenScene.debug() : null };
  };

  // Initial state
  setupViewport();
  setupDragDrop();
  initTheme();
  initChatBg();
  initNotifications();
  initPush();
  switchNavTab('chat');
  refreshProfileCard();
  renderRecentRooms();
  renderFriends();
  showHomeView();
  updateCharCount();
  loadMe().then(() => { handleInitialRoomFromUrl().catch(() => {}); });
  ensureNotifySocket();

  // 콜드 스타트 재시도가 끝난 뒤에도, 탭으로 돌아오거나 네트워크가 다시 연결될 때
  // 저장된 로그인 토큰이 있으면 계정 복원을 한 번 더 시도한다.
  window.addEventListener('online', () => {
    if (!state.account && storedSessionToken()) loadMe().catch(() => {});
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !state.account && storedSessionToken()) loadMe().catch(() => {});
  });
})();
