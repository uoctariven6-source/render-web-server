'use strict';

// 수다방 hand-drawn SVG icon / avatar / reaction / sticker library.
// Every UI glyph in the app comes from here — no system unicode emoji.
(function () {
  // -------------------------------------------------------------------------
  // UI icons (24x24, stroke = currentColor)
  // -------------------------------------------------------------------------
  const ICONS = {
    chat: '<path d="M4 5.5h16v10.5H11l-4.5 3.5v-3.5H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="9.5" r="2.2"/><path d="M16 14.2c2.4.2 4.5 1.9 4.5 4.8"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18"/><circle cx="12" cy="12" r="6.8"/>',
    search: '<circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6L20 20"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M4 11.5L20 4l-5.5 16-3.2-6.3z"/><path d="M11.3 13.7L20 4"/>',
    more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    back: '<path d="M14.5 5.5L8 12l6.5 6.5"/><path d="M8 12h11.5"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.6 14.2c.9 1.4 2 2.1 3.4 2.1s2.5-.7 3.4-2.1"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4.5 17l4.8-4.8 3.4 3.4 2.6-2.4 4.2 3.8"/>',
    file: '<path d="M13.5 4H7a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5V9z"/><path d="M13.5 4v5h5"/>',
    paperclip: '<path d="M18.5 11.5l-7.6 7.6a4 4 0 0 1-5.7-5.7l8-8a2.7 2.7 0 0 1 3.8 3.8l-7.8 7.8a1.4 1.4 0 0 1-2-2l7.1-7.1"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c.5-3.7 3.5-6 7.2-6s6.7 2.3 7.2 6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2"/><circle cx="12" cy="8" r="1"/>',
    key: '<circle cx="8" cy="15" r="3.5"/><path d="M10.6 12.4L19 4M15.5 7.5l2.5 2.5M13 10l2 2"/>',
    leave: '<path d="M10 5H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 19h4"/><path d="M14 8l4 4-4 4M18 12H9.5"/>',
    reply: '<path d="M9 7l-5 4.5L9 16"/><path d="M4.5 11.5H13c4 0 6.5 2 6.5 6"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M5 7h14M9.5 7V4.8h5V7M7 7l1 13h8l1-13"/><path d="M10.2 10.5v6M13.8 10.5v6"/>',
    shield: '<path d="M12 3.5l7 2.8v5.2c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6.3z"/><path d="M8.8 12.2l2.3 2.3 4.1-4.4"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    download: '<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 19.5h14"/>',
    bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.7 2-1.6 0-.9-.6-1.4-.6-2.2 0-1 .8-1.7 1.9-1.7h1.9a3.3 3.3 0 0 0 3.3-3.3C20.5 6.8 16.7 3.5 12 3.5z"/><circle cx="8" cy="10" r="1.1"/><circle cx="11.5" cy="7.5" r="1.1"/><circle cx="15.5" cy="9" r="1.1"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    room: '<path d="M4 5.5h16v10.5H11l-4.5 3.5v-3.5H4z"/><circle cx="9" cy="10.7" r="1"/><circle cx="12" cy="10.7" r="1"/><circle cx="15" cy="10.7" r="1"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.4"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    team: '<circle cx="12" cy="8" r="3"/><path d="M6 19c0-3.2 2.6-5.2 6-5.2s6 2 6 5.2"/><circle cx="5" cy="9.5" r="2"/><path d="M2.5 16.5c.2-2 1.8-3.3 4-3.3"/><circle cx="19" cy="9.5" r="2"/><path d="M21.5 16.5c-.2-2-1.8-3.3-4-3.3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
    heartLine: '<path d="M12 19.5S4.5 14.8 4.5 9.6A4.1 4.1 0 0 1 12 7.2a4.1 4.1 0 0 1 7.5 2.4c0 5.2-7.5 9.9-7.5 9.9z"/>',
    refresh: '<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4.5V9h-4.5"/>',
    adminCog: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18"/>',
    imagePlus: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M4.5 17l4.8-4.8 3.4 3.4 2.6-2.4 4.2 3.8"/><path d="M12 7.5v4M10 9.5h4"/>',
    single: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c.5-3.7 3.5-6 7.2-6s6.7 2.3 7.2 6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5s1.3-6.2 3.8-8.5z"/>'
  };

  function icon(name, size) {
    const s = size || 20;
    const body = ICONS[name] || ICONS.chat;
    return `<svg class="ico ico-${name}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  // -------------------------------------------------------------------------
  // Avatars (12 hand-drawn presets, 64x64)
  // -------------------------------------------------------------------------
  const AVATARS = {
    cat: '<path d="M14 22l2-10 8 6zM50 22l-2-10-8 6z" fill="#C98B3E"/><circle cx="32" cy="36" r="19" fill="#F2B45C"/><circle cx="25" cy="34" r="2.4" fill="#3A2A18"/><circle cx="39" cy="34" r="2.4" fill="#3A2A18"/><path d="M32 40l-3 3h6z" fill="#E58C8C"/><path d="M32 43c0 3 2 4 4 4M32 43c0 3-2 4-4 4" stroke="#3A2A18" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M14 36h9M14 41h9M41 36h9M41 41h9" stroke="#3A2A18" stroke-width="1.6" stroke-linecap="round"/>',
    dog: '<path d="M15 22c-6 3-8 12-4 18 4-2 6-5 7-9zM49 22c6 3 8 12 4 18-4-2-6-5-7-9z" fill="#8B5E3C"/><circle cx="32" cy="37" r="18" fill="#C99464"/><circle cx="25" cy="34" r="2.4" fill="#3A2A18"/><circle cx="39" cy="34" r="2.4" fill="#3A2A18"/><ellipse cx="32" cy="42" rx="6" ry="4.5" fill="#F4E3CF"/><ellipse cx="32" cy="40.5" rx="2.6" ry="2" fill="#3A2A18"/><path d="M32 42v3.5M32 45.5c-1.5 2-4 2-5 0M32 45.5c1.5 2 4 2 5 0" stroke="#3A2A18" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    fox: '<path d="M12 20l8 8-8 8zM52 20l-8 8 8 8z" fill="#D9772B"/><path d="M12 20l14 10-10 6zM52 20L38 30l10 6z" fill="#B45A1C"/><circle cx="32" cy="38" r="17" fill="#F08A3C"/><path d="M20 44c4 7 20 7 24 0-4 2-20 2-24 0z" fill="#FFF3E3"/><circle cx="25" cy="35" r="2.3" fill="#2B1B10"/><circle cx="39" cy="35" r="2.3" fill="#2B1B10"/><path d="M32 42l-2.5 2.5h5z" fill="#2B1B10"/><path d="M32 45c0 2.5-2 3.5-4 3.5M32 45c0 2.5 2 3.5 4 3.5" stroke="#2B1B10" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    bear: '<circle cx="16" cy="20" r="8" fill="#8A5A34"/><circle cx="48" cy="20" r="8" fill="#8A5A34"/><circle cx="16" cy="20" r="4" fill="#C99567"/><circle cx="48" cy="20" r="4" fill="#C99567"/><circle cx="32" cy="37" r="18" fill="#A96B3F"/><ellipse cx="32" cy="43" rx="8" ry="6" fill="#E8C9A5"/><ellipse cx="32" cy="41" rx="3" ry="2.2" fill="#3A2A18"/><path d="M32 43v3M32 46c-1.2 1.6-3.2 1.6-4.2 0M32 46c1.2 1.6 3.2 1.6 4.2 0" stroke="#3A2A18" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="25" cy="34" r="2.3" fill="#2B1B10"/><circle cx="39" cy="34" r="2.3" fill="#2B1B10"/>',
    rabbit: '<path d="M22 25C18 12 20 5 25 5s6 9 4 20zM42 25c4-13 2-20-3-20s-6 9-4 20z" fill="#F2E6EE"/><path d="M24.5 22c-2-8-1-12 0-12s3 5 1.5 12zM39.5 22c2-8 1-12 0-12s-3 5-1.5 12z" fill="#EFA9B8"/><circle cx="32" cy="38" r="17" fill="#F7F1F4"/><circle cx="25" cy="36" r="2.3" fill="#3A2A38"/><circle cx="39" cy="36" r="2.3" fill="#3A2A38"/><path d="M32 41l-2.5 2h5z" fill="#E8899B"/><path d="M32 43.5c0 2.2-2 3-3.5 3M32 43.5c0 2.2 2 3 3.5 3" stroke="#3A2A38" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="21" cy="42" r="3.2" fill="#F7C3CC" opacity=".8"/><circle cx="43" cy="42" r="3.2" fill="#F7C3CC" opacity=".8"/>',
    panda: '<circle cx="16" cy="20" r="8" fill="#2E2E34"/><circle cx="48" cy="20" r="8" fill="#2E2E34"/><circle cx="32" cy="37" r="18" fill="#FAFAFA"/><ellipse cx="24" cy="34" rx="5.5" ry="6.5" fill="#2E2E34"/><ellipse cx="40" cy="34" rx="5.5" ry="6.5" fill="#2E2E34"/><circle cx="24" cy="34" r="2" fill="#FAFAFA"/><circle cx="40" cy="34" r="2" fill="#FAFAFA"/><ellipse cx="32" cy="41" rx="2.6" ry="2" fill="#2E2E34"/><path d="M32 43v3M32 46c-1.5 1.8-4 1.5-4.5-.3M32 46c1.5 1.8 4 1.5 4.5-.3" stroke="#2E2E34" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    lion: '<circle cx="32" cy="36" r="22" fill="#C97B2B"/><g fill="#B5651B"><circle cx="32" cy="12" r="6"/><circle cx="48" cy="18" r="6"/><circle cx="54" cy="36" r="6"/><circle cx="48" cy="52" r="6"/><circle cx="32" cy="58" r="6"/><circle cx="16" cy="52" r="6"/><circle cx="10" cy="36" r="6"/><circle cx="16" cy="18" r="6"/></g><circle cx="32" cy="36" r="15" fill="#F4C15D"/><circle cx="26" cy="33" r="2.2" fill="#3A2A18"/><circle cx="38" cy="33" r="2.2" fill="#3A2A18"/><path d="M32 39l-2.5 2.5h5z" fill="#3A2A18"/><path d="M32 42c0 2.4-2 3.2-3.6 3.2M32 42c0 2.4 2 3.2 3.6 3.2" stroke="#3A2A18" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
    frog: '<circle cx="21" cy="20" r="8" fill="#6CBF6C"/><circle cx="43" cy="20" r="8" fill="#6CBF6C"/><circle cx="21" cy="20" r="4.2" fill="#FFFFFF"/><circle cx="43" cy="20" r="4.2" fill="#FFFFFF"/><circle cx="21" cy="20" r="2.2" fill="#1F3A1F"/><circle cx="43" cy="20" r="2.2" fill="#1F3A1F"/><ellipse cx="32" cy="38" rx="20" ry="17" fill="#7ED07E"/><path d="M18 37c5 9 23 9 28 0" stroke="#1F3A1F" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="22" cy="41" r="2.6" fill="#F2A0A8" opacity=".8"/><circle cx="42" cy="41" r="2.6" fill="#F2A0A8" opacity=".8"/>',
    star: '<path d="M32 7l7.4 15.6L56 25l-12 11.7 2.9 16.8L32 45.4 17.1 53.5 20 36.7 8 25l16.6-2.4z" fill="#F5C542" stroke="#D9A520" stroke-width="2" stroke-linejoin="round"/><circle cx="26" cy="31" r="2" fill="#5A4310"/><circle cx="38" cy="31" r="2" fill="#5A4310"/><path d="M26 37c2.5 3 9.5 3 12 0" stroke="#5A4310" stroke-width="2" fill="none" stroke-linecap="round"/>',
    coffee: '<path d="M14 22h32v14a16 16 0 0 1-32 0z" fill="#FFFFFF" stroke="#6B4A2E" stroke-width="2.5"/><path d="M46 25h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#6B4A2E" stroke-width="2.5"/><ellipse cx="30" cy="22" rx="16" ry="4" fill="#8A5A34"/><path d="M22 12c0-3 3-4 3-7M30 12c0-3 3-4 3-7M38 12c0-3 3-4 3-7" stroke="#B48A62" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M12 52h38" stroke="#6B4A2E" stroke-width="2.5" stroke-linecap="round"/>',
    game: '<rect x="8" y="20" width="48" height="26" rx="12" fill="#4C6FB8"/><path d="M20 33h8M24 29v8" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="41" cy="30" r="2.6" fill="#F5C542"/><circle cx="46" cy="36" r="2.6" fill="#E56B6B"/><circle cx="36" cy="36" r="2.6" fill="#7ED07E"/><path d="M16 46c0 4 3 7 7 7M48 46c0 4-3 7-7 7" stroke="#3A5694" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    book: '<path d="M12 14c7-2 14-2 20 1 6-3 13-3 20-1v36c-7-2-14-2-20 1-6-3-13-3-20-1z" fill="#5B7BD5"/><path d="M32 15v36" stroke="#3B5AA8" stroke-width="2.5"/><path d="M18 23c4-.7 8-.6 11 .4M18 30c4-.7 8-.6 11 .4M18 37c4-.7 8-.6 11 .4M35 23.4c3-1 7-1.1 11-.4M35 30.4c3-1 7-1.1 11-.4M35 37.4c3-1 7-1.1 11-.4" stroke="#DCE6FF" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
  };

  // -------------------------------------------------------------------------
  // Reactions (6): hearts / like / laugh / wow / sad / check
  // -------------------------------------------------------------------------
  const REACTIONS = {
    heart: { label: '하트', svg: '<path d="M32 55S9 41 9 25.5A12.5 12.5 0 0 1 32 18a12.5 12.5 0 0 1 23 7.5C55 41 32 55 32 55z" fill="#E5484D"/>' },
    like: { label: '좋아요', svg: '<path d="M20 29l9-17c2.6 0 5 2 5 5v10h14c3 0 5 2.6 4.4 5.4l-3 14A4.5 4.5 0 0 1 45 50H20z" fill="#F2A93B"/><rect x="7" y="29" width="10" height="22" rx="2" fill="#D98A24"/>' },
    laugh: { label: '웃음', svg: '<circle cx="32" cy="32" r="24" fill="#F7C948"/><path d="M20 27c3-4 7-4 10 0M34 27c3-4 7-4 10 0" stroke="#5A4310" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 36h28c0 8-6 13-14 13s-14-5-14-13z" fill="#5A4310"/><path d="M24 43c4 3 12 3 16 0" stroke="#E56B6B" stroke-width="3" fill="none" stroke-linecap="round"/>' },
    wow: { label: '놀람', svg: '<circle cx="32" cy="32" r="24" fill="#F2A93B"/><circle cx="23" cy="26" r="3.4" fill="#3A2A18"/><circle cx="41" cy="26" r="3.4" fill="#3A2A18"/><ellipse cx="32" cy="43" rx="7" ry="8.5" fill="#3A2A18"/><path d="M15 16c3-3 7-4 10-3M49 16c-3-3-7-4-10-3" stroke="#8A5A1C" stroke-width="2.6" fill="none" stroke-linecap="round"/>' },
    sad: { label: '슬픔', svg: '<circle cx="32" cy="32" r="24" fill="#6C9BE8"/><circle cx="23" cy="28" r="3.2" fill="#1E325C"/><circle cx="41" cy="28" r="3.2" fill="#1E325C"/><path d="M21 46c4-6 18-6 22 0" stroke="#1E325C" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M20 36c-3 4-5 6-5 9a5 5 0 0 0 10 0c0-3-2-5-5-9z" fill="#BFE0FF"/>' },
    check: { label: '체크', svg: '<circle cx="32" cy="32" r="24" fill="#3BA776"/><path d="M19 33l9 9 17-19" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' }
  };

  function reactionSvg(key, size) {
    const r = REACTIONS[key];
    const s = size || 20;
    if (!r) return '';
    return `<svg class="ico ico-reaction ico-reaction-${key}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true" focusable="false">${r.svg}</svg>`;
  }

  // -------------------------------------------------------------------------
  // Stickers: flat hand-drawn face / gesture / symbol illustrations
  // -------------------------------------------------------------------------
  const FACE = '#FFD166';
  const INK = '#3B2A14';

  const STICKERS = {
    // --- 표정 ---
    smile: { label: '웃음', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><circle cx="23" cy="27" r="3" fill="${INK}"/><circle cx="41" cy="27" r="3" fill="${INK}"/><path d="M20 38c3 6 8 9 12 9s9-3 12-9" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    laugh: { label: '빵 터짐', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><path d="M17 27c3-5 8-5 11 0M36 27c3-5 8-5 11 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16 36h32c0 10-7 16-16 16s-16-6-16-16z" fill="#7A3E1D"/><path d="M24 46c5 3 11 3 16 0" stroke="#F28B82" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 32c-3 2-4 5-4 7a4 4 0 0 0 8 0c0-2-1-5-4-7zM54 32c3 2 4 5 4 7a4 4 0 0 1-8 0c0-2 1-5 4-7z" fill="#7BC4F2"/>` },
    wink: { label: '윙크', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><circle cx="23" cy="27" r="3" fill="${INK}"/><path d="M36 27c3-3 8-3 11 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M21 39c4 5 18 5 22 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="16" cy="37" r="3.5" fill="#F59AA2" opacity=".75"/><circle cx="48" cy="37" r="3.5" fill="#F59AA2" opacity=".75"/>` },
    love: { label: '하트 눈', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><path d="M23 18c-3 0-5 2-5 5 0 4 5 7 5 7s5-3 5-7c0-3-2-5-5-5zM41 18c-3 0-5 2-5 5 0 4 5 7 5 7s5-3 5-7c0-3-2-5-5-5z" fill="#E5484D"/><path d="M21 39c3 5 7 7 11 7s8-2 11-7" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    cry: { label: '엉엉', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><path d="M17 27c3-3 7-3 10 0M37 27c3-3 7-3 10 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 33c-4 7-6 10-6 13a6 6 0 0 0 12 0c0-3-2-6-6-13zM40 33c-4 7-6 10-6 13a6 6 0 0 0 12 0c0-3-2-6-6-13z" fill="#7BC4F2"/><path d="M24 47c3-6 13-6 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    angry: { label: '화남', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="#F2987A"/><path d="M16 22l11 5M48 22l-11 5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle cx="23" cy="30" r="3" fill="${INK}"/><circle cx="41" cy="30" r="3" fill="${INK}"/><path d="M22 46c5-5 15-5 20 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M51 12l-3 6h5l-4 7" stroke="#E5484D" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
    surprise: { label: '깜짝', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><circle cx="23" cy="26" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><circle cx="41" cy="26" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><circle cx="23" cy="26" r="2" fill="${INK}"/><circle cx="41" cy="26" r="2" fill="${INK}"/><ellipse cx="32" cy="43" rx="6.5" ry="8" fill="${INK}"/>` },
    think: { label: '생각 중', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><circle cx="23" cy="25" r="3" fill="${INK}"/><circle cx="41" cy="25" r="3" fill="${INK}"/><path d="M16 18c3-3 8-4 12-3" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M24 45h16" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M52 14c2.5 0 4 2 4 4.5 0 3.5-4 5.5-4 5.5s-4-2-4-5.5c0-2.5 1.5-4.5 4-4.5z" fill="#6C9BE8"/><path d="M44 24c1.5 0 2.4 1.2 2.4 2.6 0 2-2.4 3.2-2.4 3.2s-2.4-1.2-2.4-3.2c0-1.4.9-2.6 2.4-2.6z" fill="#9EC3F2"/>` },
    cool: { label: '멋짐', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><path d="M13 24h38v4c0 5-4 8-9 8-3 0-5-2-6-5h-8c-1 3-3 5-6 5-5 0-9-3-9-8z" fill="#2E3440"/><path d="M17 28l5-3" stroke="#7C8AA5" stroke-width="2" stroke-linecap="round"/><path d="M23 43c4 4 14 4 18 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    sleepy: { label: '졸림', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><path d="M17 30c3 3 7 3 10 0M37 30c3 3 7 3 10 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="43" rx="4.5" ry="5" fill="${INK}"/><path d="M47 10h9l-9 10h9M40 22h6l-6 7h6" stroke="#6C9BE8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
    shy: { label: '부끄', cat: 'face', svg: `<circle cx="32" cy="32" r="25" fill="${FACE}"/><circle cx="23" cy="28" r="3" fill="${INK}"/><circle cx="41" cy="28" r="3" fill="${INK}"/><path d="M26 41c2 2 4 3 6 3s4-1 6-3" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="16" cy="36" r="4.5" fill="#F58A96" opacity=".7"/><circle cx="48" cy="36" r="4.5" fill="#F58A96" opacity=".7"/>` },
    party: { label: '축하', cat: 'face', svg: `<circle cx="32" cy="34" r="22" fill="${FACE}"/><path d="M20 14l14 8-16 6z" fill="#E56B6B"/><circle cx="34" cy="14" r="3" fill="#6C9BE8"/><path d="M20 34c3 4 7 4 10 0M36 34c3 4 7 4 10 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 43c5 7 15 7 20 0z" fill="${INK}"/><path d="M8 20l3 3M54 16l-3 3M56 34l-3-1M8 42l3-1" stroke="#3BA776" stroke-width="3" stroke-linecap="round"/>` },

    // --- 손짓·반응 ---
    like: { label: '좋아요', cat: 'gesture', svg: `<path d="M22 30l10-18c3 0 6 2 6 6v10h13c4 0 6 3 5 7l-4 15c-1 3-3 4-6 4H22z" fill="#F2A93B"/><rect x="8" y="30" width="11" height="24" rx="2.5" fill="#D98A24"/><path d="M29 24c1-4 1-8 0-11" stroke="#D98A24" stroke-width="2.4" stroke-linecap="round" fill="none"/>` },
    heartHands: { label: '하트 손', cat: 'gesture', svg: `<path d="M32 30S22 24 22 17a6.5 6.5 0 0 1 10-4 6.5 6.5 0 0 1 10 4c0 7-10 13-10 13z" fill="#E5484D"/><path d="M14 36c0-4 3-7 7-7l9 6c2 1.4 2 4.2 0 5.6l-6 4c-3 2-7 1-9-2z" fill="#F7C99B"/><path d="M50 36c0-4-3-7-7-7l-9 6c-2 1.4-2 4.2 0 5.6l6 4c3 2 7 1 9-2z" fill="#F7C99B"/>` },
    clap: { label: '박수', cat: 'gesture', svg: `<path d="M20 34c-4-7-5-12-3-14 2-1 4 1 6 4l-1-12c0-3 4-3 4 0l2 9 2-11c0-3 4-2 4 1l0 10 3-8c1-3 4-1 3 2l-3 10 5-4c3-2 5 1 2 4l-9 10c-2 7-7 11-13 9-4-2-4-6 0-9 4-3 8-2 10 0" fill="#F7C99B" stroke="#D9A272" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 12l-3-4M18 16l-5-2M44 8l3-4" stroke="#6C9BE8" stroke-width="2.6" stroke-linecap="round"/>` },
    wave: { label: '안녕', cat: 'gesture', svg: `<path d="M26 54V32l-4-10c-1-3 3-4 5-1l4 8V10c0-3 5-3 5 0v14l2-2V9c0-3 5-3 5 0v15l2-1v-8c0-3 5-3 5 0v12l1-4c1-3 5-2 5 1l-2 13c-1 8-6 13-13 13-5 0-8 1-15 4z" fill="#F7C99B" stroke="#D9A272" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 16c3 2 4 5 4 8M10 26c3 0 6 2 8 5" stroke="#6C9BE8" stroke-width="2.6" fill="none" stroke-linecap="round"/>` },
    ok: { label: '오케이', cat: 'gesture', svg: `<circle cx="27" cy="24" r="9" fill="none" stroke="#F7C99B" stroke-width="7"/><path d="M36 26l10-8c3-2 6 1 4 4L40 32c9 1 14 5 13 11-1 5-7 9-14 8-5-1-10-4-16-4z" fill="#F7C99B" stroke="#D9A272" stroke-width="1.4"/>` },
    fire: { label: '불꽃', cat: 'gesture', svg: `<path d="M32 6c4 10 14 15 14 28a14 14 0 0 1-28 0c0-7 4-10 6-17 3 4 4 6 5 10 3-6 4-13 3-21z" fill="#F2773B"/><path d="M32 30c2 5 7 8 7 14a7 7 0 0 1-14 0c0-4 2-6 3-10 1 2 2 3 2 5 2-3 2-6 2-9z" fill="#FFD166"/>` },
    star: { label: '별', cat: 'gesture', svg: `<path d="M32 6l8 17 18.5 2.6L45 39l3.2 18.5L32 48.6 15.8 57.5 19 39 5.5 25.6 24 23z" fill="#F7C948" stroke="#D9A520" stroke-width="2.5" stroke-linejoin="round"/>` },
    medal: { label: '최고', cat: 'gesture', svg: `<path d="M22 6l6 16 8-6-6-10zM42 6l-6 16-8-6 6-10z" fill="#6C9BE8"/><circle cx="32" cy="40" r="17" fill="#F7C948" stroke="#D9A520" stroke-width="2.5"/><path d="M32 30l3.2 6.5 7.2 .9-5.3 5 1.3 7.2L32 46.2 25.6 49.6l1.3-7.2-5.3-5 7.2-.9z" fill="#FFF4CC"/>` },
    coffee: { label: '커피', cat: 'gesture', svg: `<path d="M12 24h34v14a17 17 0 0 1-34 0z" fill="#FFFFFF" stroke="#6B4A2E" stroke-width="3"/><path d="M46 27h4a6.5 6.5 0 0 1 0 13h-4" fill="none" stroke="#6B4A2E" stroke-width="3"/><ellipse cx="29" cy="24" rx="17" ry="4.4" fill="#8A5A34"/><path d="M20 13c0-3 3-4 3-7M29 13c0-3 3-4 3-7M38 13c0-3 3-4 3-7" stroke="#B48A62" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M8 56h42" stroke="#6B4A2E" stroke-width="3" stroke-linecap="round"/>` },
    gift: { label: '선물', cat: 'gesture', svg: `<rect x="10" y="26" width="44" height="30" rx="2.5" fill="#E56B6B"/><rect x="7" y="18" width="50" height="11" rx="2.5" fill="#F2777A"/><rect x="28" y="18" width="8" height="38" fill="#F7C948"/><path d="M32 18c-4-8-14-8-14-2 0 2 3 3 7 2zM32 18c4-8 14-8 14-2 0 2-3 3-7 2z" fill="none" stroke="#F7C948" stroke-width="3.2" stroke-linejoin="round"/>` },

    // --- 하트·기호 ---
    heart: { label: '하트', cat: 'symbol', svg: `<path d="M32 56S8 42 8 25.5A13 13 0 0 1 32 17a13 13 0 0 1 24 8.5C56 42 32 56 32 56z" fill="#E5484D"/><path d="M18 26c1-5 5-7 8-6" stroke="#FFB3B6" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    heartPink: { label: '핑크 하트', cat: 'symbol', svg: `<path d="M32 56S8 42 8 25.5A13 13 0 0 1 32 17a13 13 0 0 1 24 8.5C56 42 32 56 32 56z" fill="#F58AA5"/><path d="M18 26c1-5 5-7 8-6" stroke="#FFD3DD" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    check: { label: '확인', cat: 'symbol', svg: `<circle cx="32" cy="32" r="25" fill="#3BA776"/><path d="M19 33l9 9 17-19" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
    cross: { label: '불가', cat: 'symbol', svg: `<circle cx="32" cy="32" r="25" fill="#E56B6B"/><path d="M21 21l22 22M43 21L21 43" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>` },
    bubble: { label: '말풍선', cat: 'symbol', svg: `<path d="M8 14h48v30H30L16 56V44H8z" fill="#6C9BE8"/><circle cx="22" cy="29" r="3.4" fill="#FFFFFF"/><circle cx="32" cy="29" r="3.4" fill="#FFFFFF"/><circle cx="42" cy="29" r="3.4" fill="#FFFFFF"/>` },
    moon: { label: '달', cat: 'symbol', svg: `<path d="M44 8a24 24 0 1 0 12 38A20 20 0 0 1 44 8z" fill="#F7C948"/><circle cx="20" cy="16" r="2" fill="#F7C948"/><circle cx="12" cy="34" r="1.6" fill="#F7C948"/><circle cx="54" cy="14" r="1.8" fill="#F7C948"/>` },
    sun: { label: '해', cat: 'symbol', svg: `<circle cx="32" cy="32" r="13" fill="#F7C948"/><g stroke="#F2A93B" stroke-width="4" stroke-linecap="round"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M14 14l5 5M45 45l5 5M50 14l-5 5M19 45l-5 5"/></g>` },
    music: { label: '음악', cat: 'symbol', svg: `<path d="M24 44V14l28-6v30" fill="none" stroke="#6C9BE8" stroke-width="4" stroke-linejoin="round"/><ellipse cx="18" cy="46" rx="8" ry="6" fill="#6C9BE8"/><ellipse cx="46" cy="40" rx="8" ry="6" fill="#6C9BE8"/><path d="M24 22l28-6" stroke="#6C9BE8" stroke-width="4"/>` },
    clover: { label: '클로버', cat: 'symbol', svg: `<g fill="#3BA776"><circle cx="32" cy="20" r="10"/><circle cx="20" cy="32" r="10"/><circle cx="44" cy="32" r="10"/><circle cx="32" cy="42" r="9"/></g><path d="M32 44c0 8-2 12-6 14" stroke="#2C7D58" stroke-width="3.5" fill="none" stroke-linecap="round"/>` },
    cake: { label: '케이크', cat: 'symbol', svg: `<rect x="10" y="34" width="44" height="20" rx="2.5" fill="#F292B0"/><rect x="10" y="28" width="44" height="10" rx="2.5" fill="#FFF3E3"/><path d="M10 38c5 5 10-5 15 0s10-5 15 0 10-5 14 0" stroke="#D9668A" stroke-width="2.5" fill="none"/><path d="M32 12c0 4 3 5 3 8 0 2-1.5 3-3 3s-3-1-3-3c0-3 3-4 3-8z" fill="#F7C948"/><rect x="29.5" y="20" width="5" height="10" fill="#6C9BE8"/>` }
  };

  function stickerSvg(id, size) {
    const st = STICKERS[id];
    const s = size || 64;
    if (!st) return '';
    return `<svg class="sticker-svg sticker-${id}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true" focusable="false">${st.svg}</svg>`;
  }

  function stickerCategories() {
    const groups = [
      { id: 'face', label: '표정' },
      { id: 'gesture', label: '손짓·반응' },
      { id: 'symbol', label: '하트·기호' }
    ];
    return groups.map((g) => ({
      id: g.id,
      label: g.label,
      items: Object.keys(STICKERS).filter((k) => STICKERS[k].cat === g.id).map((k) => ({
        id: k,
        label: STICKERS[k].label,
        token: `[[sticker:${k}]]`,
        svg: stickerSvg(k, 44)
      }))
    }));
  }

  function avatarSvg(id, size) {
    const body = AVATARS[id];
    const s = size || 36;
    if (!body) return '';
    return `<svg class="avatar-svg avatar-${id}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  window.SUDA = {
    icon,
    ICONS,
    AVATARS,
    REACTIONS,
    STICKERS,
    reactionSvg,
    stickerSvg,
    stickerCategories,
    avatarSvg,
    reactionKeys: ['heart', 'like', 'laugh', 'wow', 'sad', 'check']
  };
})();
