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
    // v4.2.0: 결투장 공격 버튼 — 주먹 아이콘
    fist: '<path d="M6.2 12V9a1.8 1.8 0 0 1 3.6 0v1"/><path d="M9.8 10V7.8a1.8 1.8 0 0 1 3.6 0V10"/><path d="M13.4 10.2V8.6a1.8 1.8 0 0 1 3.6 0v4.6c0 3.1-2.4 5.6-5.6 5.6h-1.2c-2.3 0-4.2-1.4-5.1-3.5l-1-2.4a1.5 1.5 0 0 1 2.5-1.5l1.4 1.5"/><path d="M8.2 14.6h5"/>',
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
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5s1.3-6.2 3.8-8.5z"/>',
    cloud: '<path d="M7.2 18.2h9.6a4.1 4.1 0 0 0 .8-8.12 6.1 6.1 0 0 0-11.6 1.5 3.5 3.5 0 0 0 1.2 6.62z"/><path d="M8.4 14.8h2.2M12 14.8h3.6"/>',
    thought: '<path d="M5 12.2a3.8 3.8 0 0 1 3.6-3.8 4.8 4.8 0 0 1 9.1 1.1 3.2 3.2 0 0 1 .5 6.3H5.6A3.5 3.5 0 0 1 5 12.2z"/><circle cx="7.4" cy="18.2" r="1"/><circle cx="4.8" cy="20.8" r=".6"/>',
    userPlus: '<circle cx="10" cy="8.5" r="3.4"/><path d="M3.5 19.5c.4-3.4 3.1-5.4 6.5-5.4 1 0 2 .2 2.8.6"/><path d="M18.5 13.5v6M15.5 16.5h6"/>',
    userCheck: '<circle cx="10" cy="8.5" r="3.4"/><path d="M3.5 19.5c.4-3.4 3.1-5.4 6.5-5.4 1 0 2 .2 2.8.6"/><path d="M15 17l2.3 2.3L21 15.5"/>',
    sparkle: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.2 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    shuffle: '<path d="M4 7h3.5l8 10H20"/><path d="M4 17h3.5l2.2-2.8M14.3 9.8L15.5 7H20"/><path d="M17.8 4.5L20 7l-2.2 2.5M17.8 14.5L20 17l-2.2 2.5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor" stroke="none"/>',
    target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
    map: '<path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    pin: '<path d="M12 21s-6.2-5.3-6.2-10.4a6.2 6.2 0 1 1 12.4 0C18.2 15.7 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.2"/>'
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

  // -------------------------------------------------------------------------
  // Cloud Space (구름 공간) 3D-feel avatar builder
  //   Every avatar is composed from gradients / highlights / rim shadows /
  //   perspective tilt and a cloud pedestal — drawn entirely in SVG.
  // -------------------------------------------------------------------------
  const CLOUD_AVATAR_OPTIONS = {
    body: [
      { id: 'fairy', label: '구름 요정' },
      { id: 'round', label: '둥근 구름' },
      { id: 'star', label: '별구름' },
      { id: 'moon', label: '달구름' }
    ],
    theme: [
      { id: 'sky', label: '하늘', from: '#d9edff', mid: '#8ec5ff', to: '#4f7fe0', deep: '#3554b8', accent: '#3b5bdb', swatch: '#7fb3f5' },
      { id: 'peach', label: '복숭아', from: '#ffe6d4', mid: '#ffb38f', to: '#f4794f', deep: '#c2552f', accent: '#e8663d', swatch: '#ffa07f' },
      { id: 'mint', label: '민트', from: '#d6fbe9', mid: '#8fe6c2', to: '#37b48b', deep: '#1e8e6b', accent: '#1e8e6b', swatch: '#7fe0bd' },
      { id: 'lilac', label: '라일락', from: '#efe4ff', mid: '#c3a6ff', to: '#8b6fe8', deep: '#6347c4', accent: '#6b4fd8', swatch: '#b79bf7' },
      { id: 'sunset', label: '노을', from: '#fff0c8', mid: '#ffc172', to: '#ff8a4c', deep: '#cc5f2a', accent: '#e8683d', swatch: '#ffb070' },
      { id: 'ocean', label: '바다', from: '#cdf3fb', mid: '#74cbe9', to: '#2e86c1', deep: '#1b5f8f', accent: '#1f6fa8', swatch: '#65bde0' },
      { id: 'rose', label: '장미', from: '#ffe1ea', mid: '#ffa3c0', to: '#ef6396', deep: '#bf3c72', accent: '#d8437a', swatch: '#ff9dbb' },
      { id: 'midnight', label: '미드나잇', from: '#8f9be6', mid: '#5a63b8', to: '#33397e', deep: '#23275e', accent: '#aeb9ff', swatch: '#5a63b8' }
    ],
    eyes: [
      { id: 'happy', label: '웃는 눈' },
      { id: 'sparkle', label: '반짝눈' },
      { id: 'wink', label: '윙크' },
      { id: 'sleepy', label: '졸린 눈' },
      { id: 'surprised', label: '놀란 눈' },
      { id: 'closed', label: '감은 눈' }
    ],
    hair: [
      { id: 'none', label: '없음' },
      { id: 'tuft', label: '삐죽머리' },
      { id: 'bangs', label: '앞머리' },
      { id: 'twin', label: '양갈래' },
      { id: 'bun', label: '동그리' }
    ],
    accessory: [
      { id: 'none', label: '없음' },
      { id: 'sunglasses', label: '선글라스' },
      { id: 'headphones', label: '헤드폰' },
      { id: 'ribbon', label: '리본' },
      { id: 'crown', label: '왕관' },
      { id: 'hat', label: '구름 모자' },
      { id: 'flower', label: '꽃' },
      { id: 'halo', label: '후광' }
    ],
    pedestal: [
      { id: 'none', label: '없음' },
      { id: 'puff', label: '뽀송 구름' },
      { id: 'rainbow', label: '무지개 구름' },
      { id: 'starlight', label: '별빛 구름' },
      { id: 'ring', label: '고리 구름' }
    ],
    aura: [
      { id: 'none', label: '없음' },
      { id: 'glow', label: '은은한 빛' },
      { id: 'sparkles', label: '반짝별' },
      { id: 'orbit', label: '궤도 고리' }
    ]
  };

  const CLOUD_AVATAR_DEFAULT = {
    v: 1, body: 'fairy', theme: 'sky', eyes: 'happy', hair: 'none', accessory: 'none', pedestal: 'puff', aura: 'none'
  };
  const CLOUD_AVATAR_KEYS = ['body', 'theme', 'eyes', 'hair', 'accessory', 'pedestal', 'aura'];

  function normalizeCloudAvatar(cfg) {
    const out = { ...CLOUD_AVATAR_DEFAULT };
    if (cfg && typeof cfg === 'object') {
      for (const key of CLOUD_AVATAR_KEYS) {
        const val = cfg[key];
        if (typeof val === 'string' && CLOUD_AVATAR_OPTIONS[key].some((o) => o.id === val)) out[key] = val;
      }
    }
    return out;
  }

  function cloudThemeOf(id) {
    return CLOUD_AVATAR_OPTIONS.theme.find((t) => t.id === id) || CLOUD_AVATAR_OPTIONS.theme[0];
  }

  let cavUid = 0;
  function cavStar(cx, cy, r, fill, opacity) {
    const k = Math.round(r * 0.3 * 100) / 100;
    return `<path d="M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z" fill="${fill}" opacity="${opacity}"/>`;
  }

  function cloudAvatarSvg(cfg, size) {
    const c = normalizeCloudAvatar(cfg);
    const th = cloudThemeOf(c.theme);
    const s = size || 84;
    cavUid += 1;
    const u = `cav${cavUid}`;
    const face = c.theme === 'midnight' ? '#f3f5ff' : '#2a2f4a';
    const dark = th.deep;
    const p = [];

    p.push(`<defs>` +
      `<linearGradient id="${u}-body" x1="0.15" y1="0" x2="0.75" y2="1"><stop offset="0" stop-color="${th.from}"/><stop offset="0.55" stop-color="${th.mid}"/><stop offset="1" stop-color="${th.to}"/></linearGradient>` +
      `<linearGradient id="${u}-ped" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d8f2"/></linearGradient>` +
      `<linearGradient id="${u}-pednight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8ad6"/><stop offset="1" stop-color="#3b4380"/></linearGradient>` +
      `<radialGradient id="${u}-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${th.accent}" stop-opacity="0.55"/><stop offset="1" stop-color="${th.accent}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${u}-rainbow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8fa3"/><stop offset="0.25" stop-color="#ffc46b"/><stop offset="0.5" stop-color="#ffe66d"/><stop offset="0.75" stop-color="#7fe0b0"/><stop offset="1" stop-color="#7fb8ff"/></linearGradient>` +
      `<linearGradient id="${u}-crown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#e8b12c"/></linearGradient>` +
      `</defs>`);

    // soft contact shadow under the cloud pedestal (depth)
    p.push(`<ellipse cx="60" cy="132" rx="38" ry="7" fill="#1b2a52" opacity="0.16"/>`);

    // aura behind the body
    if (c.aura === 'glow') {
      p.push(`<circle cx="60" cy="74" r="54" fill="url(#${u}-glow)"/>`);
    } else if (c.aura === 'sparkles') {
      p.push(`<circle cx="60" cy="74" r="46" fill="url(#${u}-glow)" opacity="0.55"/>` +
        cavStar(20, 52, 6, '#ffe58a', '.95') + cavStar(101, 46, 5, '#ffffff', '.9') + cavStar(106, 90, 4, '#ffe58a', '.85') + cavStar(16, 96, 4, '#ffffff', '.8') + cavStar(86, 22, 3.5, '#ffe58a', '.9'));
    } else if (c.aura === 'orbit') {
      p.push(`<ellipse cx="60" cy="80" rx="52" ry="15" fill="none" stroke="${th.accent}" stroke-width="2" stroke-opacity="0.55" stroke-dasharray="3 6" transform="rotate(-14 60 80)"/>` +
        `<circle cx="107" cy="68" r="3.5" fill="${th.accent}"/>`);
    }

    // cloud pedestal
    if (c.pedestal === 'puff' || c.pedestal === 'rainbow') {
      if (c.pedestal === 'rainbow') p.push(`<path d="M27 121 A33 30 0 0 1 93 121" fill="none" stroke="url(#${u}-rainbow)" stroke-width="7" stroke-linecap="round"/>`);
      p.push(`<circle cx="33" cy="124" r="11" fill="url(#${u}-ped)"/><circle cx="52" cy="119" r="13" fill="url(#${u}-ped)"/><circle cx="72" cy="120" r="12" fill="url(#${u}-ped)"/><circle cx="88" cy="125" r="9" fill="url(#${u}-ped)"/>` +
        `<ellipse cx="60" cy="128" rx="38" ry="8" fill="url(#${u}-ped)"/>` +
        `<ellipse cx="60" cy="132" rx="34" ry="5" fill="#8fa8d6" opacity="0.35"/>` +
        `<circle cx="44" cy="115" r="6" fill="#ffffff" opacity="0.75"/>`);
    } else if (c.pedestal === 'starlight') {
      p.push(`<circle cx="34" cy="124" r="10" fill="url(#${u}-pednight)"/><circle cx="52" cy="119" r="12" fill="url(#${u}-pednight)"/><circle cx="72" cy="120" r="11" fill="url(#${u}-pednight)"/><circle cx="87" cy="125" r="8" fill="url(#${u}-pednight)"/>` +
        `<ellipse cx="60" cy="128" rx="37" ry="8" fill="url(#${u}-pednight)"/>` +
        cavStar(44, 118, 4, '#ffe58a', '.95') + cavStar(70, 121, 3.2, '#ffffff', '.9') + cavStar(84, 126, 2.6, '#ffe58a', '.9'));
    } else if (c.pedestal === 'ring') {
      p.push(`<ellipse cx="60" cy="126" rx="38" ry="9" fill="none" stroke="url(#${u}-ped)" stroke-width="8"/>` +
        `<ellipse cx="60" cy="126" rx="38" ry="9" fill="none" stroke="#9db6e4" stroke-width="1.5" opacity="0.5"/>` +
        `<circle cx="24" cy="124" r="6" fill="#ffffff"/><circle cx="97" cy="122" r="5" fill="#ffffff"/>`);
    }

    // wings for the cloud fairy
    if (c.body === 'fairy') {
      p.push(`<path d="M30 66 q-16-10-10-24 q14 4 16 16z" fill="${th.from}" opacity="0.92"/><path d="M90 66 q16-10 10-24 q-14 4-16 16z" fill="${th.from}" opacity="0.92"/>`);
    }

    // body silhouette — gradient fill + specular highlight + rim shadow
    if (c.body === 'round') {
      p.push(`<circle cx="60" cy="76" r="31" fill="url(#${u}-body)"/>` +
        `<path d="M60 45 q1-10 8-10 q-3 4-2 9" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>` +
        `<ellipse cx="43" cy="57" rx="13" ry="7" fill="#ffffff" opacity="0.34" transform="rotate(-24 43 57)"/>` +
        `<circle cx="38" cy="53" r="3.6" fill="#ffffff" opacity="0.7"/>` +
        `<path d="M32 92 a30 30 0 0 0 56 0 a36 30 0 0 1-56 0z" fill="#0b1633" opacity="0.16"/>`);
    } else if (c.body === 'star') {
      p.push(`<path d="M60 34 L72 58 L98 61 L79 80 L84 106 L60 93 L36 106 L41 80 L22 61 L48 58 Z" fill="url(#${u}-body)" stroke="${th.from}" stroke-width="3" stroke-linejoin="round"/>` +
        `<ellipse cx="46" cy="56" rx="10" ry="5" fill="#ffffff" opacity="0.35" transform="rotate(-28 46 56)"/>` +
        `<circle cx="42" cy="53" r="3" fill="#ffffff" opacity="0.75"/>` +
        `<path d="M42 98 L60 86 L78 98 L74 104 L60 97 L46 104 Z" fill="#0b1633" opacity="0.14"/>`);
    } else if (c.body === 'moon') {
      p.push(`<circle cx="60" cy="76" r="31" fill="url(#${u}-body)"/>` +
        `<path d="M78 50 a31 31 0 0 1 0 52 a26 26 0 0 0 0-52z" fill="#0b1633" opacity="0.18"/>` +
        `<ellipse cx="44" cy="57" rx="12" ry="6.5" fill="#ffffff" opacity="0.34" transform="rotate(-24 44 57)"/>` +
        `<circle cx="39" cy="53" r="3.2" fill="#ffffff" opacity="0.7"/>` +
        `<circle cx="82" cy="93" r="4" fill="#0b1633" opacity="0.1"/><circle cx="72" cy="53" r="2.4" fill="#0b1633" opacity="0.1"/>`);
    } else {
      p.push(`<g fill="url(#${u}-body)">` +
        `<circle cx="60" cy="64" r="27"/><circle cx="36" cy="77" r="17"/><circle cx="84" cy="77" r="17"/><circle cx="46" cy="93" r="15"/><circle cx="74" cy="93" r="15"/><circle cx="60" cy="98" r="14"/>` +
        `</g>` +
        `<ellipse cx="45" cy="55" rx="13" ry="7" fill="#ffffff" opacity="0.36" transform="rotate(-24 45 55)"/>` +
        `<circle cx="39" cy="51" r="3.6" fill="#ffffff" opacity="0.72"/>` +
        `<path d="M32 92 q10 12 28 12 q18 0 28-12 q-12 10-28 10 q-16 0-28-10z" fill="#0b1633" opacity="0.14"/>`);
    }

    // eyes / expression
    const eyeL = 49;
    const eyeR = 71;
    const eyeY = 72;
    if (c.eyes === 'sparkle') {
      p.push(`<circle cx="${eyeL}" cy="${eyeY}" r="4.6" fill="${face}"/><circle cx="${eyeR}" cy="${eyeY}" r="4.6" fill="${face}"/>` +
        `<circle cx="${eyeL - 1.5}" cy="${eyeY - 1.6}" r="1.7" fill="#ffffff"/><circle cx="${eyeR - 1.5}" cy="${eyeY - 1.6}" r="1.7" fill="#ffffff"/>` +
        `<circle cx="${eyeL + 1.6}" cy="${eyeY + 1.6}" r="0.8" fill="#ffffff"/><circle cx="${eyeR + 1.6}" cy="${eyeY + 1.6}" r="0.8" fill="#ffffff"/>`);
    } else if (c.eyes === 'wink') {
      p.push(`<circle cx="${eyeL}" cy="${eyeY}" r="4.2" fill="${face}"/><circle cx="${eyeL - 1.4}" cy="${eyeY - 1.4}" r="1.4" fill="#ffffff"/>` +
        `<path d="M${eyeR - 6} ${eyeY + 1} q6-7 12 0" stroke="${face}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
    } else if (c.eyes === 'sleepy') {
      p.push(`<path d="M${eyeL - 6} ${eyeY - 1} h12 M${eyeR - 6} ${eyeY - 1} h12" stroke="${face}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${eyeL - 5} ${eyeY + 1} q5 4 10 0 M${eyeR - 5} ${eyeY + 1} q5 4 10 0" stroke="${face}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    } else if (c.eyes === 'surprised') {
      p.push(`<circle cx="${eyeL}" cy="${eyeY}" r="5" fill="#ffffff" stroke="${face}" stroke-width="2.4"/><circle cx="${eyeR}" cy="${eyeY}" r="5" fill="#ffffff" stroke="${face}" stroke-width="2.4"/>` +
        `<circle cx="${eyeL}" cy="${eyeY}" r="2" fill="${face}"/><circle cx="${eyeR}" cy="${eyeY}" r="2" fill="${face}"/>`);
    } else if (c.eyes === 'closed') {
      p.push(`<path d="M${eyeL - 6} ${eyeY} q6 5 12 0 M${eyeR - 6} ${eyeY} q6 5 12 0" stroke="${face}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
    } else {
      p.push(`<path d="M${eyeL - 6} ${eyeY + 1} q6-7 12 0 M${eyeR - 6} ${eyeY + 1} q6-7 12 0" stroke="${face}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
    }
    // mouth + blush
    if (c.eyes === 'surprised') p.push(`<ellipse cx="60" cy="85" rx="3.2" ry="4" fill="${face}"/>`);
    else if (c.eyes === 'sleepy' || c.eyes === 'closed') p.push(`<path d="M56 84 q4 2.4 8 0" stroke="${face}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    else p.push(`<path d="M54.5 83 q5.5 5 11 0" stroke="${face}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    p.push(`<circle cx="39" cy="82" r="4.4" fill="#ff8fa3" opacity="0.45"/><circle cx="81" cy="82" r="4.4" fill="#ff8fa3" opacity="0.45"/>`);

    // hair
    if (c.hair === 'tuft') p.push(`<path d="M57 44 q0-13 11-14 q-4 5-2 13" fill="none" stroke="${dark}" stroke-width="3.4" stroke-linecap="round"/>`);
    else if (c.hair === 'bangs') p.push(`<path d="M35 67 q2-22 25-22 q23 0 25 22 q-7-7-13-5 q-4 5-8 0 q-4-5-9 0 q-4 5-8 0 q-5-2-12 5z" fill="${dark}"/>`);
    else if (c.hair === 'twin') p.push(`<circle cx="26" cy="74" r="10" fill="${th.mid}"/><circle cx="94" cy="74" r="10" fill="${th.mid}"/><circle cx="34" cy="63" r="4.4" fill="${th.accent}"/><circle cx="86" cy="63" r="4.4" fill="${th.accent}"/>`);
    else if (c.hair === 'bun') p.push(`<circle cx="60" cy="36" r="10" fill="${th.mid}" stroke="${dark}" stroke-width="2.4"/><rect x="53" y="43" width="14" height="4.5" rx="2.2" fill="${th.accent}"/>`);

    // accessory / hat
    if (c.accessory === 'sunglasses') {
      p.push(`<rect x="38" y="65" width="19" height="12" rx="5" fill="#1d2238"/><rect x="63" y="65" width="19" height="12" rx="5" fill="#1d2238"/>` +
        `<path d="M57 69 q3-3 6 0" stroke="#1d2238" stroke-width="3" fill="none"/><path d="M38 67 l-6-2 M82 67 l6-2" stroke="#1d2238" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M43 68 h4 M67 68 h4" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>`);
    } else if (c.accessory === 'headphones') {
      p.push(`<path d="M31 72 a29 29 0 0 1 58 0" fill="none" stroke="${th.accent}" stroke-width="5" stroke-linecap="round"/>` +
        `<rect x="23" y="66" width="13" height="20" rx="6" fill="${th.accent}"/><rect x="84" y="66" width="13" height="20" rx="6" fill="${th.accent}"/>` +
        `<rect x="26" y="70" width="7" height="12" rx="3.5" fill="#ffffff" opacity="0.35"/><rect x="87" y="70" width="7" height="12" rx="3.5" fill="#ffffff" opacity="0.35"/>`);
    } else if (c.accessory === 'ribbon') {
      p.push(`<g transform="rotate(14 80 38)"><path d="M80 38 l-14-8 v16z" fill="#ff7d9c"/><path d="M80 38 l14-8 v16z" fill="#ff7d9c"/><circle cx="80" cy="38" r="4.5" fill="#ffd1dc" stroke="#e8587a" stroke-width="1.5"/></g>`);
    } else if (c.accessory === 'crown') {
      p.push(`<path d="M42 44 l3-15 7 9 8-13 8 13 7-9 3 15z" fill="url(#${u}-crown)" stroke="#d9a520" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<circle cx="60" cy="40" r="2.4" fill="#e5484d"/><circle cx="50" cy="41" r="1.8" fill="#3b5bdb"/><circle cx="70" cy="41" r="1.8" fill="#2e86c1"/>`);
    } else if (c.accessory === 'hat') {
      p.push(`<ellipse cx="60" cy="45" rx="23" ry="7" fill="#ffffff"/><circle cx="46" cy="37" r="10" fill="#ffffff"/><circle cx="60" cy="31" r="12" fill="#ffffff"/><circle cx="74" cy="37" r="10" fill="#ffffff"/><ellipse cx="60" cy="46" rx="23" ry="6" fill="#b9cdf0" opacity="0.55"/>`);
    } else if (c.accessory === 'flower') {
      p.push(`<g transform="rotate(18 88 48)"><circle cx="88" cy="38" r="6" fill="#ff8fa3"/><circle cx="97" cy="46" r="6" fill="#ff8fa3"/><circle cx="92" cy="56" r="6" fill="#ff8fa3"/><circle cx="82" cy="55" r="6" fill="#ff8fa3"/><circle cx="79" cy="45" r="6" fill="#ff8fa3"/><circle cx="88" cy="47" r="4.5" fill="#ffe066"/></g>`);
    } else if (c.accessory === 'halo') {
      p.push(`<ellipse cx="60" cy="27" rx="19" ry="5.5" fill="none" stroke="#ffe066" stroke-width="4"/><ellipse cx="60" cy="27" rx="19" ry="5.5" fill="none" stroke="#fff6c9" stroke-width="1.5"/>`);
    }

    return `<svg class="cloud-avatar-svg cav-body-${c.body} cav-theme-${c.theme}" viewBox="0 0 120 140" width="${s}" height="${Math.round((s * 140) / 120)}" aria-hidden="true" focusable="false">${p.join('')}</svg>`;
  }

  function randomCloudAvatar() {
    const pick = (key) => {
      const list = CLOUD_AVATAR_OPTIONS[key];
      return list[Math.floor(Math.random() * list.length)].id;
    };
    return {
      v: 1,
      body: pick('body'),
      theme: pick('theme'),
      eyes: pick('eyes'),
      hair: pick('hair'),
      accessory: pick('accessory'),
      pedestal: pick('pedestal'),
      aura: pick('aura')
    };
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
    cloudAvatarSvg,
    normalizeCloudAvatar,
    randomCloudAvatar,
    CLOUD_AVATAR_OPTIONS,
    CLOUD_AVATAR_DEFAULT,
    reactionKeys: ['heart', 'like', 'laugh', 'wow', 'sad', 'check']
  };
})();
