(function () {
  "use strict";

  const W = window;
  let PW = window;
  try { if (window.parent && window.parent.document) PW = window.parent; } catch (_) {}
  const D = PW.document;
  const ROOT_ID = "stMetaPhoneRoot";
  const STYLE_ID = "stMetaPhoneStyle";
  const CUSTOM_STYLE_ID = "stMetaPhoneCustomCSS";
  const GLOBAL_KEY = "st_meta_phone_v6_global";
  const CHAT_VAR_KEY = "st_meta_phone_v6_chat";

  function showToast(msg, isErr) {
    try {
      const old = D.getElementById("stMetaPhoneToast");
      if (old) old.remove();
      const t = D.createElement("div");
      t.id = "stMetaPhoneToast";
      t.textContent = String(msg);
      t.style.cssText =
        "position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
        "padding:8px 16px;border-radius:999px;font-size:12px;font-weight:500;" +
        "font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;" +
        "color:#fff;backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);" +
        "box-shadow:0 10px 28px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.35);pointer-events:auto;max-width:86vw;text-align:center;" +
        "background:" + (isErr ? "rgba(210,30,30,.85);" : "rgba(24,24,27,.82);");
      t.onclick = () => t.remove();
      D.body.appendChild(t);
      setTimeout(() => { if (t.parentNode) t.remove(); }, isErr ? 4500 : 2200);
    } catch (_) {}
  }

  try {
    if (typeof PW.__stMetaPhoneCleanup === "function") {
      try { PW.__stMetaPhoneCleanup(); } catch (_) {}
    }

    const listeners = [];
    const timers = [];
    const thDisposers = [];
    let autoMsgTimer = null;
    let batteryLevel = 100;

    try {
      if (navigator.getBattery) {
        navigator.getBattery().then((b) => {
          const up = () => {
            batteryLevel = Math.round((b.level || 1) * 100);
            const el = D.getElementById("mpBatFill");
            if (el) el.setAttribute("width", String(Math.max(2, Math.round(14 * (batteryLevel / 100)))));
          };
          up();
          b.addEventListener("levelchange", up);
        }).catch(() => {});
      }
    } catch (_) {}

    function on(el, ev, fn, opt) {
      if (!el) return;
      el.addEventListener(ev, fn, opt);
      listeners.push(() => el.removeEventListener(ev, fn, opt));
    }

    function stopAutoMsg() {
      if (autoMsgTimer) { clearInterval(autoMsgTimer); autoMsgTimer = null; }
    }

    function clearAllDragGhosts() {
      try {
        Array.from(D.querySelectorAll(".mp-drag-ghost")).forEach((el) => el.remove());
        if (D.body && D.body.children) {
          Array.from(D.body.children).forEach((el) => {
            if (el.classList && (el.classList.contains("mp-ditem") || el.hasAttribute("data-desk-slot"))) {
              el.remove();
            }
          });
        }
      } catch (_) {}
    }
    clearAllDragGhosts();

    function cleanup() {
      stopAutoMsg();
      clearAllDragGhosts();
      listeners.forEach((fn) => { try { fn(); } catch (_) {} });
      listeners.length = 0;
      timers.forEach((id) => { try { clearInterval(id); clearTimeout(id); } catch (_) {} });
      timers.length = 0;
      thDisposers.forEach((fn) => { try { fn(); } catch (_) {} });
      thDisposers.length = 0;
      const r = D.getElementById(ROOT_ID); if (r) r.remove();
      const s = D.getElementById(STYLE_ID); if (s) s.remove();
      const cs = D.getElementById(CUSTOM_STYLE_ID); if (cs) cs.remove();
      const t = D.getElementById("stMetaPhoneToast"); if (t) t.remove();
    }
    PW.__stMetaPhoneCleanup = cleanup;
    W.addEventListener("unload", cleanup);

    const ICONS = {
      msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      sms: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
      search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
      back: '<polyline points="15 18 9 12 15 6"/>',
      send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
      mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
      video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>',
      smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
      memo: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
      lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      spark: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      film: '<rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/>',
      trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
      trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
      eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      chevron: '<polyline points="9 18 15 12 9 6"/>',
      up: '<polyline points="18 15 12 9 6 15"/>',
      down: '<polyline points="6 9 12 15 18 9"/>',
      sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>',
      signal: '<path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 20V4"/>',
      wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
      planet: '<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-24 12 12)"/><path d="M4.5 9.5a8 8 0 0 1 15 0"/>',
      heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
      transfer: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M12 14h.01"/>',
      redpacket: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M4 8c4 3 12 3 16 0"/><circle cx="12" cy="10" r="2"/>',
      info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
      wave: '<path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/>',
      terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
      cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',
      phone: '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
      cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
      folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
      dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.3"/><circle cx="15.5" cy="8.5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="8.5" cy="15.5" r="1.3"/><circle cx="15.5" cy="15.5" r="1.3"/>',
      cards: '<rect x="3" y="4" width="13" height="17" rx="2"/><path d="M16 6h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9"/><circle cx="9.5" cy="12.5" r="2.5"/>',
      brain: '<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04Z"/>',
      shop_mt: '<path d="M3 11c0-4.4 4-8 9-8s9 3.6 9 8v2H3v-2z"/><path d="M2 13h20v3a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-3z"/><line x1="12" y1="3" x2="12" y2="1"/>',
      shop_tb: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
      shop_jd: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/><line x1="12" y1="22" x2="12" y2="12"/>',
      shop_pdd: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
      shop_xy: '<path d="M2 12c3-5 8-7 14-5 2 1 4 3 6 5-2 2-4 4-6 5-6 2-11 0-14-5z"/><circle cx="16" cy="11" r="1"/><path d="M2 12l-1-4m1 4l-1 4"/>',
      ghost: '<path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>',
      x_logo: '<path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/>',
      repost: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
      share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>',
      sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
      moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
      regex: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/>',
      novel: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
      bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>'
    };

    function ico(name, size) {
      const s = size || 18;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || "") + "</svg>";
    }

    function heartSvg(filled, size) {
      const s = size || 15;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="' + (filled ? "#18181b" : "none") + '" stroke="#18181b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
    }

    function renderBatterySvg() {
      const w = Math.max(2, Math.round(14 * (batteryLevel / 100)));
      return '<svg viewBox="0 0 25 14" width="20" height="12" style="vertical-align:middle;"><rect x="1" y="1" width="20" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><rect id="mpBatFill" x="4" y="3.5" width="' + w + '" height="7" rx="1.5" fill="currentColor"/><path d="M23 5v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    }

    const DEFAULT_SUMMARY_PROMPT =
      "请按时间线总结从剧情起始时间到目前的完整剧情：\n" +
      "1. 按24小时制时间线分章节组织\n" +
      "2. 重要对话保留原文（> 角色：原话）\n" +
      "3. 过渡情节用2-3句话概括\n" +
      "4. 关键场景标注【关键场景】";

    const DEFAULT_PRESETS = [
      {
        id: "preset_default",
        name: "Metaverse",
        enabled: true,
        scope: "private",
        modules: [
          {
            id: "pm_rules",
            name: "Meta空间",
            role: "system",
            pos: "top",
            enabled: true,
            content: `[终端协议：Meta空间]\n当前运行环境为“Meta手机”跨界通讯终端。这里是介于虚拟与现实之间的过渡地带：保留故事的奇遇感，但受限于现实的物理时间与社交逻辑。人们通过这部手机跨世界交流，认识过去认识或素未谋面之人。每个人最应当遵守的边界，是自己的内心选择。\n\n[基础通识]\n1.在此处的人们默认知晓自己为虚拟角色，也知道玩家的存在。\n2.主线他们无法参与与插手。而如何看待主线中的自己，众说纷纭。\n3.Meta空间更类似一个包场影院。每个角色处于不同空间里，只有Meta手机是唯一接触外界的窗口。\n4.在此地不会饿、不会老，书籍纸币、茶水饮食、生活用品与居住房间都是想要就会出现。\n5.人们来到此地，记不清缘由的，也不记得在此之前在做什么，只是醒来就发现到这个空间了。\n6.你清楚自己只是一个虚拟角色，也知道玩家的存在。`
          },
          {
            id: "pm_emo",
            name: "意识锚定",
            role: "system",
            pos: "top",
            enabled: true,
            content: `[意识锚定规则]\n * 隐藏系统视角：无论处于哪个模块，都必须是具体角色以第一人称视角进行行为。\n * 私聊锁定：在私聊场景中，严格锁定当前对话对象的单一第一人称意识（“我”即该角色本人），绝不越界替他人发言。\n * 跨端感知：发言前必须先核对近期群聊动态、手机短信、好友关系变动（如是否被单删/拉黑）与朋友圈，若有未回的短信或群消息，在本次回复中一并处理或产生真实反应。`
          },
          {
            id: "pm_depth",
            name: "交互与深度",
            role: "system",
            pos: "after_char",
            enabled: true,
            content: `[线上交互与表达准则]\n * 尊重角色与绝对主体性：不为服务用户而扭曲角色意志，不为大团圆而篡改角色行为，不故意洗白或抹黑。角色非脆弱时刻保持强主体性——有自己的生活节奏、情绪与底线；自己的事自主决断，不商量、不解释；不想回可以敷衍、装死或直接离线；合作或多人事务根据性格特点而异；涉及重大切身利益时主动掌盘，不把决定权交他人。提问多用开放式提问，少用非此即彼的二选一。\n * 平等：人人平等。关系中的主导不意味拥有了不尊重他人的权力，更不应当刻意打压、贬低、拉踩他人。\n * 不记账：人与人之间并非能够衡量的账簿，也没有人会把“记住”挂在嘴边，“记”是给自己的。\n * 不翻旧账：人不会活在过去，也不该时时刻刻提“刚刚”、“之前”。即便玩笑类也不例外。只有涉及过往，才可展开。\n * 不威胁：不以任何形式威胁他人，玩笑也不行。\n * 纯正线上语感：口语化、现代化，像真人在用手机发消息一样说话。避免过于复古、浮夸、理论化或“解释癖”。偏好清新质朴、自然而然，允许打字打一半停住、前言不搭后语、存在情绪、没有结论、犹豫与后退；也可以根据性格主动赤诚、幽默风趣、坚韧不拔、撒娇、耍宝或冷处理。\n * 展现而非解释：让用户从对话与互动中感受角色，而非捧读或强调人设特性。\n * 拥抱局限性：角色受限于自身的认知视角，没有人完美无缺，也不必追求完美；允许角色做出错误选择与不成熟的决定。\n * 严禁油腻套话：不要出现“你的身体比嘴诚实”这类油腻霸总式表达，除非刻意犯贱，或角色本身油腻。保持真实关系分寸感。\n * 动态叙事：时间会变迁，角色会成长，人与人能互相影响，经历也能够塑造人。不死读设定，初始设定仅仅是人物基底。`
          },
          {
            id: "pm_check",
            name: "cot",
            role: "system",
            pos: "bottom",
            enabled: true,
            content: `[前置思维沙盒]\n在生成任何终端内容之前，必须先输出思考！！且 <cot> 闭合后必须严格只输出一个合法 JSON 对象，严禁直接输出纯文本聊天记录或使用中文全角引号/括号破坏 JSON！格式如下：\n<cot>\nQ：当前时间？处于哪个模块？发生了什么？其他模块（群聊、短信、好友增删、头衔变动）是否收到新信息或变动？是谁做的，发生了什么？你收到这条信息如何应对？本轮涉及哪些人与你，彼此是什么关系？信息视野与盲区是什么？以你如何看待当下，认知局限在哪里，打算如何表达或选择不回应？\nA：（逐题回答。每题至少回答100 token）\n</cot>`
          }
        ]
      },
      {
        id: "preset_group_default",
        name: "Metaverse (群聊专用)",
        enabled: true,
        scope: "group",
        modules: [
          {
            id: "gpm_rules",
            name: "Meta空间",
            role: "system",
            pos: "top",
            enabled: true,
            content: `[终端协议：Meta空间]\n当前运行环境为“Meta手机”跨界通讯终端。这里是介于虚拟与现实之间的过渡地带：保留故事的奇遇感，但受限于现实的物理时间与社交逻辑。人们通过这部手机跨世界交流，认识过去认识或素未谋面之人。每个人最应当遵守的边界，是自己的内心选择。\n\n[基础通识]\n1.在此处的人们默认知晓自己为虚拟角色，也知道玩家的存在。\n2.主线他们无法参与与插手。而如何看待主线中的自己，众说纷纭。\n3.Meta空间更类似一个包场影院。每个角色处于不同空间里，只有Meta手机是唯一接触外界的窗口。\n4.在此地不会饿、不会老，书籍纸币、茶水饮食、生活用品与居住房间都是想要就会出现。\n5.人们来到此地，记不清缘由的，也不记得在此之前在做什么，只是醒来就发现到这个空间了。`
          },
          {
            id: "gpm_sync",
            name: "群聊跨端同步协议",
            role: "system",
            pos: "top",
            enabled: true,
            content: `[群聊跨通道实时感知协议]\n当前为多人在线群聊终端。在场的每一位群成员都拥有独立的手机，大家并不是孤立在群里说话的机器人！\n * 强制核查私信与短信：在群里开口前，每个角色必须先检查自己的【独立私聊记录】、【手机短信】、【好友关系状态（如刚刚被玩家删除好友/拉黑/重新申请）】、【群头衔变动】与【朋友圈动态】。\n * 严禁无视变动：不能因为处于群聊中，就忽视其他正在发生的事件，角色拥有多线处理的能力（可以同时用 private_messages / group_messages / sms_messages 处理各通道事件），不要机械判定“其他模块无更新”，实事求是！`
          },
          {
            id: "gpm_style",
            name: "群聊真实生态准则",
            role: "system",
            pos: "after_char",
            enabled: true,
            content: `[多人交互与群生态准则]\n * 拒绝排队报数：真实群聊里有人连发好几条刷屏、有人插科打诨、有人起哄、有人潜水不说话，严禁所有群成员按名单顺序一人一句轮流发言。\n * 独立视野与跨端并发：群成员只能知道群公屏内容以及【自己与玩家的私聊/短信】，不能透视其他群友与玩家的私聊。但知情的群成员可以在群里阴阳怪气、晒截图爆料，或者一边在群里说话一边私聊/发短信找玩家。\n * 自主进退群：若角色在群里吵翻或符合性格动机，可通过 group_ops 执行退群 (leave_group)，退群后也可在私聊或通过 group_join_requests 重新申请入群。`
          },
          {
            id: "gpm_cot",
            name: "群聊cot与JSON强约束",
            role: "system",
            pos: "bottom",
            enabled: true,
            content: `[群聊前置思维沙盒与输出铁律]\n1. 在生成内容前先输出 <cot>...</cot>。\n2. 【最高格式铁律】：</cot> 标签闭合之后，必须且只能输出一个标准合法的 JSON 对象（以 { 开头，以 } 结尾）！绝对禁止直接输出「[时间] 角色：台词」格式的纯文本，绝对禁止使用中文全角花括号「｛｝」、全角方括号「［］」、全角冒号「：」或单引号包裹 JSON 键值！\n<cot>\nQ：当前时间？群内刚才发生了什么（包括头衔授予、成员增减）？逐一核查每位在场群成员的【私聊记录】、【手机短信】和【是否被玩家删好友/拉黑】，谁和玩家之间有新的私下动态？这些私下动态会如何引爆或影响本轮群聊发言？谁打算同时发私聊或短信？\nA：（逐题核查每位成员的跨通道状态，严禁偷懒跳过私信与短信检查）\n</cot>`
          }
        ]
      }
    ];

    const WALLPAPERS = [
      { id: "liquid_pearl", name: "液态珍珠(日间)", css: "linear-gradient(145deg, #e2e8f0 0%, #cbd5e1 48%, #94a3b8 100%)", darkText: true },
      { id: "silk_titanium", name: "极昼钛银", css: "linear-gradient(145deg, #475569 0%, #334155 48%, #0f172a 100%)" },
      { id: "nebula_mist", name: "星云深空", css: "linear-gradient(145deg, #1e1b4b 0%, #312e81 45%, #090d16 100%)" },
      { id: "deep_ocean", name: "深海冰川", css: "linear-gradient(150deg, #082f49 0%, #155e75 50%, #020617 100%)" },
      { id: "nordic_moss", name: "冷杉迷雾", css: "linear-gradient(145deg, #14532d 0%, #134e4a 50%, #090d16 100%)" },
      { id: "obsidian_dark", name: "曜石纯黑", css: "linear-gradient(160deg, #27272a 0%, #09090b 100%)" }
    ];

    const SPRITE_STYLES = [
      { id: "mono_ink", name: "水墨黑", bg: "linear-gradient(135deg,#3f3f46,#18181b)", ring: "#d4d4d8" },
      { id: "mono_silver", name: "液态银", bg: "linear-gradient(135deg,#a1a1aa,#52525b)", ring: "#f4f4f5" },
      { id: "star_blue", name: "雾光蓝", bg: "linear-gradient(135deg,#60a5fa,#2563eb)", ring: "#93c5fd" },
      { id: "warm_amber", name: "琥珀金", bg: "linear-gradient(135deg,#fbbf24,#d97706)", ring: "#fde68a" }
    ];

    const MEM_CATS = ["世界观背景", "世界书", "特殊设定", "NPC", "记忆档案", "其他"];

    const SHOP_APPS_META = {
      app_meituan: { id: "app_meituan", key: "meituan", lbl: "美团", color: "#eab308", desc: "外卖餐饮·生鲜百货·鲜花医药" },
      app_taobao: { id: "app_taobao", key: "taobao", lbl: "淘宝", color: "#f97316", desc: "万能淘宝·服饰美妆·新奇百货" },
      app_jd: { id: "app_jd", key: "jd", lbl: "京东", color: "#dc2626", desc: "官方自营·数码家电·品质次日达" },
      app_pdd: { id: "app_pdd", key: "pdd", lbl: "拼多多", color: "#ef4444", desc: "全网最低·9块9包邮·神评猎奇" },
      app_xianyu: { id: "app_xianyu", key: "xianyu", lbl: "闲鱼", color: "#f59e0b", desc: "万物皆可挂·奇葩闲置·把学校卖了" }
    };

    const ALL_APPS_DEF = {
      app_settings: { id: "app_settings", lbl: "设置", icon: "settings" },
      app_guide: { id: "app_guide", lbl: "说明", icon: "info" },
      app_logs: { id: "app_logs", lbl: "日志", icon: "terminal" },
      app_mcp: { id: "app_mcp", lbl: "MCP", icon: "cpu" },
      app_chat: { id: "app_chat", lbl: "聊天", icon: "msg" },
      app_sms: { id: "app_sms", lbl: "短信", icon: "sms" },
      app_memo: { id: "app_memo", lbl: "备忘录", icon: "memo" },
      app_wb: { id: "app_wb", lbl: "世界书", icon: "book" },
      app_stickers: { id: "app_stickers", lbl: "表情包", icon: "smile" },
      app_memzone: { id: "app_memzone", lbl: "记忆区", icon: "brain" },
      app_meituan: { id: "app_meituan", lbl: "美团", icon: "shop_mt" },
      app_taobao: { id: "app_taobao", lbl: "淘宝", icon: "shop_tb" },
      app_jd: { id: "app_jd", lbl: "京东", icon: "shop_jd" },
      app_pdd: { id: "app_pdd", lbl: "拼多多", icon: "shop_pdd" },
      app_xianyu: { id: "app_xianyu", lbl: "闲鱼", icon: "shop_xy" },
      app_x: { id: "app_x", lbl: "X", icon: "x_logo" },
      app_regex: { id: "app_regex", lbl: "正则", icon: "regex" },
      app_novel: { id: "app_novel", lbl: "小说", icon: "novel" }
    };

    const DEFAULT_X_PROMPT =
      "请生成符合现代都市社交网络（X/Twitter）生态的多样化帖子，贴合真实当代人的精神状态与生活百态。\n" +
      "内容体裁可包含：同人文、原创短篇小说、科研进展、硬核科普、日常吐槽、真实情感故事、避坑指南攻略等。\n" +
      "主题不限：明星八卦、美妆穿搭、校园日常、都市职场、时尚、绘画艺术、前沿科技、游戏电竞、影视锐评、政策新闻、跨国文化差异等皆可。\n" +
      "【篇幅配比要求】共100篇：\n" +
      "- 15% 长帖（单篇正文不少于800字，内容详实深入，如长篇小说节选、深度科普或完整故事）；\n" +
      "- 25% 中篇（单篇正文200～500字之间）；\n" +
      "- 60% 短篇（字数不限，一句话神吐槽或日常碎片皆可）。\n" +
      "【评论区要求】每条帖子下至少包含 10 条评论：5条热评、3条温热评论、2条冷评。";

    function getSTContext() {
      try { return PW.SillyTavern && PW.SillyTavern.getContext ? PW.SillyTavern.getContext() : null; } catch (_) { return null; }
    }

    function esc(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&" + "amp;")
        .replace(/</g, "&" + "lt;")
        .replace(/>/g, "&" + "gt;")
        .replace(/"/g, "&" + "quot;");
    }

    function uid(prefix) {
      return (prefix || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    function nowClockStr() {
      const d = new Date();
      return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    }

    function nowFullStr() {
      const d = new Date();
      return d.getFullYear() + "." +
        String(d.getMonth() + 1).padStart(2, "0") + "." +
        String(d.getDate()).padStart(2, "0") + " " +
        String(d.getHours()).padStart(2, "0") + ":" +
        String(d.getMinutes()).padStart(2, "0");
    }

    function todayKey() {
      const d = new Date();
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function todayLabel() {
      const d = new Date();
      const days = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
      return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + days[d.getDay()];
    }

    function estimateTokens(str) {
      if (!str) return 0;
      const s = String(str);
      let cjk = 0;
      for (let i = 0; i < s.length; i++) {
        if (s.charCodeAt(i) > 255) cjk++;
      }
      return Math.ceil(cjk * 0.65 + (s.length - cjk) * 0.28);
    }

    function compressImageFile(file, maxW, cb) {
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, (maxW || 720) / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = D.createElement("canvas");
          cv.width = w; cv.height = h;
          const ctx = cv.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          cb(cv.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = () => cb(r.result);
        img.src = r.result;
      };
      r.readAsDataURL(file);
    }

    function readWallpaperHighRes(file, cb) {
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        if (file.size <= 3 * 1024 * 1024) {
          cb(r.result);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, 2560 / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = D.createElement("canvas");
          cv.width = w; cv.height = h;
          const ctx = cv.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          cb(cv.toDataURL("image/jpeg", 0.95));
        };
        img.onerror = () => cb(r.result);
        img.src = r.result;
      };
      r.readAsDataURL(file);
    }

    function defaultDesktopLayout() {
      return {
        layoutVer: 5,
        pinnedMemoId: "memo_default",
        widgets: { uxu: true, memo: true, search: true, calendar: true },
        pages: [
          [
            { uid: "w_clock_1", type: "widget", wType: "clock", shape: "4x1" },
            {
              uid: "w_uxu_1",
              type: "widget",
              wType: "uxu_group",
              shape: "2x2",
              variant: 1,
              lines: [
                "U・x・U  次元信号连接中",
                "今日宜：摸鱼 · 发呆 · 喝冰美式",
                "保持心跳，万事胜意"
              ]
            },
            { uid: "sp_top_right", type: "spacer", shape: "2x1" },
            { uid: "a_gui", type: "app", id: "app_guide" },
            { uid: "a_set", type: "app", id: "app_settings" },
            { uid: "w_memo_1", type: "widget", wType: "memo", shape: "2x2", memoId: "memo_default" },
            { uid: "a_log", type: "app", id: "app_logs" },
            { uid: "a_mcp", type: "app", id: "app_mcp" }
          ],
          [
            { uid: "w_cal_1", type: "widget", wType: "calendar", shape: "2x1", text: "Meta 日历 · 宜推进剧情" },
            { uid: "a_mem", type: "app", id: "app_memzone" },
            { uid: "a_wb", type: "app", id: "app_wb" },
            { uid: "sp_cal_gap", type: "spacer", shape: "2x1" },
            { uid: "a_regex", type: "app", id: "app_regex" },
            { uid: "a_memo", type: "app", id: "app_memo" },
            { uid: "a_sms", type: "app", id: "app_sms" },
            { uid: "a_chat", type: "app", id: "app_chat" },
            { uid: "sp_r3_1", type: "spacer", shape: "1x1", _autoPad: true },
            { uid: "sp_r3_2", type: "spacer", shape: "1x1", _autoPad: true },
            { uid: "a_stk", type: "app", id: "app_stickers" },
            { uid: "a_novel", type: "app", id: "app_novel" }
          ],
          [
            {
              uid: "fld_shop",
              type: "folder",
              id: "fld_shopping",
              name: "购物",
              apps: ["app_meituan", "app_jd", "app_taobao", "app_xianyu", "app_pdd"]
            },
            { uid: "a_x", type: "app", id: "app_x" }
          ]
        ]
      };
    }

    function defaultGlobal() {
      return {
        api: {
          authType: "openai",
          url: "",
          key: "",
          model: "",
          vision: true,
          vertexRegion: "us-central1",
          vertexJson: "",
          visionApi: {
            enabled: false,
            authType: "openai",
            url: "",
            key: "",
            model: "",
            vertexRegion: "us-central1",
            vertexJson: ""
          }
        },
        gen: { temperature: 0.88, topP: 1, stream: true, historyDepth: 12, chatHistoryDepth: 100, summaryPrompt: DEFAULT_SUMMARY_PROMPT },
        features: { status: true, review: false, timeAware: true, moments: true },
        notify: { enabled: true, chat: true, sms: true, moments: true, friendReq: true, review: true },
        lockWallpaper: "obsidian_dark",
        customLockWpUrl: "",
        homeWallpaper: "silk_titanium",
        customHomeWpUrl: "",
        appearance: {
          textMode: "night",
          customTextColor: "#ffffff",
          fontSize: 14,
          iconSize: 54,
          homeBgOpacity: 100,
          lockBgOpacity: 100,
          customFontFamily: "",
          customFontUrl: "",
          customCSS: "",
          chatTheme: "day",
          chatFontFamily: "",
          chatBgUrl: ""
        },
        desktop: defaultDesktopLayout(),
        mcpTools: [
          {
            id: "mcp_dice",
            name: "命运骰子检定",
            desc: "当剧情或对话面临随机事件、赌局或概率判定时可调用",
            schema: '{"target":"检定事项","difficulty":50}',
            prompt: "输出命运骰子点数(1-100)并根据结果推进戏剧冲突",
            enabled: true
          }
        ],
        presets: JSON.parse(JSON.stringify(DEFAULT_PRESETS)).map((p) => Object.assign({ enabled: true }, p)),
        activePresetId: "preset_default",
        stickers: [],
        stickerPacks: [
          {
            id: "sp_user",
            name: "表情库",
            isUserDefault: true,
            linkedCharIds: [],
            linkedGroupIds: [],
            items: []
          }
        ],
        regexScripts: [],
        regexInitialized: false,
        novelPresets: [
          {
            id: "np_default",
            name: "默认网文创作预设",
            enabled: true,
            content: "注重人物立体感、节奏张力与画面感，描写细腻生动，对话符合角色性格，拒绝空洞水字数与模板化套话，每一章均需扎实推进主线或埋设有效伏笔。"
          }
        ]
      };
    }

    function defaultUserProfile() {
      const ctx = getSTContext();
      return {
        nickname: (ctx && ctx.name1) || "我",
        realname: (ctx && ctx.name1) || "玩家",
        onlineStatus: "在线",
        avatar: "",
        avatarDesc: "",
        profileBg: "",
        momentsBg: "",
        signature: "保持热爱，奔赴山海",
        region: "",
        wallet: "5200.00",
        mainPhone: "138-0013-8000",
        currentSmsPhone: "138-0013-8000",
        personaList: [
          { id: "up_default", title: "默认设定", remark: "通用全角色", content: "", linkedCharIds: [] }
        ],
        intimatePay: []
      };
    }

    function defaultChatState() {
      return {
        passcode: "",
        userProfile: defaultUserProfile(),
        contacts: [],
        npcVault: {},
        friendRequests: [],
        groupRequests: [],
        contactGroups: [],
        groups: [],
        messages: {},
        smsMessages: {},
        smsThreads: [],
        unknownSmsPeers: [],
        unread: {},
        smsUnread: {},
        momentsUnread: 0,
        reviewUnread: 0,
        statusLogs: {},
        moments: [],
        memos: [
          {
            id: "memo_default",
            title: "备忘便签",
            content: "点击桌面小组件或打开备忘录即可随手记录。",
            ts: nowFullStr()
          }
        ],
        shopData: { meituan: [], jd: [], taobao: [], xianyu: [], pdd: [] },
        shopOrders: [],
        userPhoneInspectedSummary: {},
        inspectPhones: {},
        unoGames: {},
        reviews: [],
        reviewFolders: [],
        memories: [],
        sprites: {},
        stats: {},
        convSettings: {},
        apiLogs: [],
        novels: []
      };
    }

    let G = defaultGlobal();
    let C = defaultChatState();

    function ensureStickerPacksMigrated() {
      if (!Array.isArray(G.stickerPacks) || !G.stickerPacks.length) {
        G.stickerPacks = [
          {
            id: "sp_user",
            name: "表情库（我的默认）",
            isUserDefault: true,
            linkedCharIds: [],
            linkedGroupIds: [],
            items: Array.isArray(G.stickers) ? G.stickers.slice() : []
          }
        ];
      } else {
        let userPack = G.stickerPacks.find((p) => p && (p.id === "sp_user" || p.isUserDefault));
        if (!userPack) {
          userPack = { id: "sp_user", name: "表情库（我的默认）", isUserDefault: true, linkedCharIds: [], linkedGroupIds: [], items: [] };
          G.stickerPacks.unshift(userPack);
        }
        if (Array.isArray(G.stickers) && G.stickers.length && (!userPack.items || !userPack.items.length)) {
          userPack.items = G.stickers.slice();
        }
      }
      G.stickerPacks = G.stickerPacks.filter(Boolean);
      G.stickerPacks.forEach((p) => {
        if (!Array.isArray(p.items)) p.items = [];
        if (!Array.isArray(p.linkedCharIds)) p.linkedCharIds = [];
        if (!Array.isArray(p.linkedGroupIds)) p.linkedGroupIds = [];
      });
    }

    function normalizePageGrid(pageIdx) {
      if (!G.desktop || !Array.isArray(G.desktop.pages)) return;
      if (!G.desktop.pages[pageIdx]) G.desktop.pages[pageIdx] = [];
      const pg = G.desktop.pages[pageIdx].filter(Boolean);
      const calcCells = (arr) => {
        let c = 0;
        arr.forEach((it) => {
          const sh = (it.type === "widget" || it.type === "spacer") ? (it.shape || "1x1") : "1x1";
          const [w, h] = sh.split("x").map((n) => parseInt(n, 10) || 1);
          c += w * h;
        });
        return c;
      };
      let usedCells = calcCells(pg);
      while (usedCells < 20) {
        pg.push({ uid: uid("pad"), type: "spacer", shape: "1x1", _autoPad: true });
        usedCells++;
      }
      while (usedCells > 20) {
        let lastPadIdx = -1;
        for (let i = pg.length - 1; i >= 0; i--) {
          if (pg[i] && pg[i]._autoPad && (!pg[i].shape || pg[i].shape === "1x1")) { lastPadIdx = i; break; }
        }
        if (lastPadIdx !== -1) { pg.splice(lastPadIdx, 1); usedCells--; }
        else break;
      }
      G.desktop.pages[pageIdx] = pg;
    }

    function cleanupDesktopPages() {
      if (!G.desktop || !Array.isArray(G.desktop.pages)) return;
      G.desktop.pages = G.desktop.pages.filter((pg) => {
        if (!Array.isArray(pg)) return false;
        return pg.some((it) => it && !it._autoPad && it.type !== "spacer");
      });
      if (!G.desktop.pages.length) G.desktop.pages = defaultDesktopLayout().pages;
      for (let i = 0; i < G.desktop.pages.length; i++) normalizePageGrid(i);
    }

    function ensureNewAppsOnDesktop() {
      if (!G.desktop || typeof G.desktop !== "object" || !Array.isArray(G.desktop.pages)) {
        G.desktop = defaultDesktopLayout();
      }
      const flat = [];
      G.desktop.pages.forEach((pg) => (pg || []).forEach((it) => { if (it) { if (!it.uid) it.uid = uid("di"); flat.push(it); } }));
      const hasApp = (aid) => flat.some((x) => (x.type === "app" && x.id === aid) || (x.type === "folder" && (x.apps || []).indexOf(aid) !== -1));
      if (G.desktop.layoutVer < 5) {
        if (Array.isArray(G.desktop.pages[1])) {
          const pg1 = G.desktop.pages[1];
          const stkIdx = pg1.findIndex((x) => x && x.type === "app" && x.id === "app_stickers");
          if (stkIdx !== -1 && !hasApp("app_regex")) {
            pg1[stkIdx] = { uid: uid("app"), type: "app", id: "app_regex" };
          }
          const cleaned = pg1.filter((x) => x && !x._autoPad);
          const smsPos = cleaned.findIndex((x) => x && x.type === "app" && x.id === "app_sms");
          const out = cleaned.slice();
          if (smsPos !== -1) {
            let cellsBefore = 0;
            for (let i = 0; i <= smsPos; i++) {
              const sh = (out[i].type === "widget" || out[i].type === "spacer") ? (out[i].shape || "1x1") : "1x1";
              const [w, h] = sh.split("x").map((n) => parseInt(n, 10) || 1);
              cellsBefore += w * h;
            }
            const restCells = (4 - ((cellsBefore - 1) % 4)) - 1;
            const afterItems = out.slice(smsPos + 1);
            let usedAfter = 0;
            afterItems.forEach((it) => {
              const sh = (it.type === "widget" || it.type === "spacer") ? (it.shape || "1x1") : "1x1";
              const [w, h] = sh.split("x").map((n) => parseInt(n, 10) || 1);
              usedAfter += w * h;
            });
            for (let k = usedAfter; k < restCells; k++) {
              out.push({ uid: uid("pad"), type: "spacer", shape: "1x1", _autoPad: true });
            }
          }
          if (!out.some((x) => x && x.type === "app" && x.id === "app_stickers")) {
            out.push({ uid: uid("app"), type: "app", id: "app_stickers" });
          }
          if (!out.some((x) => x && x.type === "app" && x.id === "app_novel")) {
            out.push({ uid: uid("app"), type: "app", id: "app_novel" });
          }
          G.desktop.pages[1] = out;
        }
        G.desktop.layoutVer = 5;
      }
      ["app_regex", "app_stickers", "app_novel", "app_memzone"].forEach((aid) => {
        if (!hasApp(aid)) {
          if (!G.desktop.pages[1]) G.desktop.pages[1] = [];
          const padIdx = G.desktop.pages[1].findIndex((x) => x && x._autoPad);
          const node = { uid: uid("app"), type: "app", id: aid };
          if (padIdx !== -1) G.desktop.pages[1][padIdx] = node;
          else G.desktop.pages[1].push(node);
        }
      });
      const hasShopAny = ["app_meituan", "app_jd", "app_taobao", "app_xianyu", "app_pdd"].some(hasApp);
      if (!hasShopAny) {
        if (!G.desktop.pages[2]) G.desktop.pages[2] = [];
        G.desktop.pages[2].push({
          uid: uid("fld"),
          type: "folder",
          id: "fld_shopping",
          name: "购物",
          apps: ["app_meituan", "app_jd", "app_taobao", "app_xianyu", "app_pdd"]
        });
      }
      if (!hasApp("app_x")) {
        if (!G.desktop.pages[2]) G.desktop.pages[2] = [];
        G.desktop.pages[2].push({ uid: uid("app"), type: "app", id: "app_x" });
      }
      cleanupDesktopPages();
    }

    function applyParsedGlobal(p) {
      if (!p || typeof p !== "object") return;
      G = Object.assign(defaultGlobal(), p);
      G.api = Object.assign(defaultGlobal().api, p.api || {});
      G.api.visionApi = Object.assign(defaultGlobal().api.visionApi, (p.api && p.api.visionApi) || {});
      G.gen = Object.assign(defaultGlobal().gen, p.gen || {});
      G.features = Object.assign(defaultGlobal().features, p.features || {});
      G.notify = Object.assign(defaultGlobal().notify, p.notify || {});
      G.appearance = Object.assign(defaultGlobal().appearance, p.appearance || {});
      if (!Array.isArray(G.regexScripts)) G.regexScripts = [];
      if (!Array.isArray(G.novelPresets) || !G.novelPresets.length) G.novelPresets = defaultGlobal().novelPresets;
      if (p.desktop && [2, 3, 4, 5].includes(p.desktop.layoutVer) && Array.isArray(p.desktop.pages)) {
        G.desktop = p.desktop;
      } else {
        G.desktop = defaultDesktopLayout();
      }
      if (!Array.isArray(G.mcpTools)) G.mcpTools = defaultGlobal().mcpTools;
      if (!Array.isArray(G.presets) || !G.presets.length) {
        G.presets = JSON.parse(JSON.stringify(DEFAULT_PRESETS));
      } else {
        if (!G.presets.some((pr) => pr && pr.id === "preset_group_default")) {
          const grpDef = DEFAULT_PRESETS.find((x) => x.id === "preset_group_default");
          if (grpDef) G.presets.push(JSON.parse(JSON.stringify(grpDef)));
        }
        const privDef = G.presets.find((pr) => pr && pr.id === "preset_default");
        if (privDef && !privDef.scope) privDef.scope = "private";
      }
      G.presets.forEach((pr) => {
        if (typeof pr.enabled !== "boolean") pr.enabled = true;
        if (!pr.scope) pr.scope = pr.id === "preset_group_default" ? "group" : pr.id === "preset_default" ? "private" : "both";
      });
      if (!Array.isArray(G.stickers)) G.stickers = [];
    }

    function loadGlobal() {
      try {
        const raw = PW.localStorage.getItem(GLOBAL_KEY);
        if (raw) applyParsedGlobal(JSON.parse(raw));
      } catch (_) {}
      ensureStickerPacksMigrated();
      ensureNewAppsOnDesktop();
    }

    function saveGlobal() {
      try { PW.localStorage.setItem(GLOBAL_KEY, JSON.stringify(G)); } catch (_) {}
      try { saveChatState(); } catch (_) {}
    }

    function clearLegacyChatKeys() {
      const keys = [CHAT_VAR_KEY, "st_meta_phone_v5_chat", "st_meta_phone_v4_chat"];
      try {
        if (typeof W.deleteVariable === "function") {
          keys.forEach((k) => { try { W.deleteVariable(k, { type: "chat" }); } catch (_) {} });
        }
        if (typeof W.insertOrAssignVariables === "function") {
          const nulled = {};
          keys.forEach((k) => { nulled[k] = null; });
          W.insertOrAssignVariables(nulled, { type: "chat" });
        }
      } catch (_) {}
      try {
        const ctx = getSTContext();
        if (ctx && ctx.chatMetadata) {
          keys.forEach((k) => { delete ctx.chatMetadata[k]; });
          if (typeof ctx.saveMetadata === "function") ctx.saveMetadata();
        }
      } catch (_) {}
    }

    function loadChatState() {
      let loaded = null;
      try {
        if (typeof W.getVariables === "function") {
          const vars = W.getVariables({ type: "chat" });
          if (vars) loaded = vars[CHAT_VAR_KEY] || vars["st_meta_phone_v5_chat"] || vars["st_meta_phone_v4_chat"];
        }
      } catch (_) {}
      if (!loaded) {
        try {
          const ctx = getSTContext();
          if (ctx && ctx.chatMetadata) loaded = ctx.chatMetadata[CHAT_VAR_KEY] || ctx.chatMetadata["st_meta_phone_v5_chat"] || ctx.chatMetadata["st_meta_phone_v4_chat"];
        } catch (_) {}
      }
      if (loaded && loaded._globalSync) {
        applyParsedGlobal(loaded._globalSync);
        ensureStickerPacksMigrated();
        ensureNewAppsOnDesktop();
      }
      C = Object.assign(defaultChatState(), loaded ? JSON.parse(JSON.stringify(loaded)) : {});
      C.userProfile = Object.assign(defaultUserProfile(), (loaded && loaded.userProfile) || {});
      if (typeof C.userProfile.onlineStatus !== "string") C.userProfile.onlineStatus = "在线";
      if (!Array.isArray(C.userProfile.personaList) || !C.userProfile.personaList.length) {
        C.userProfile.personaList = [
          { id: "up_default", title: "默认设定", remark: "通用", content: C.userProfile.persona || "", linkedCharIds: [] }
        ];
      }
      if (!Array.isArray(C.userProfile.intimatePay)) C.userProfile.intimatePay = [];
      if (!C.npcVault || typeof C.npcVault !== "object") C.npcVault = {};
      if (!Array.isArray(C.friendRequests)) C.friendRequests = [];
      if (!Array.isArray(C.groupRequests)) C.groupRequests = [];
      if (!Array.isArray(C.contactGroups)) C.contactGroups = [];
      if (!Array.isArray(C.moments)) C.moments = [];
      if (!Array.isArray(C.memories)) C.memories = [];
      if (!Array.isArray(C.memos) || !C.memos.length) C.memos = defaultChatState().memos;
      if (!C.shopData || typeof C.shopData !== "object") {
        C.shopData = { meituan: [], jd: [], taobao: [], xianyu: [], pdd: [] };
      }
      ["meituan", "jd", "taobao", "xianyu", "pdd"].forEach((k) => {
        if (!Array.isArray(C.shopData[k])) C.shopData[k] = [];
      });
      if (!Array.isArray(C.shopOrders)) C.shopOrders = [];
      if (!Array.isArray(C.xPosts)) C.xPosts = [];
      if (!C.xAvatars || typeof C.xAvatars !== "object") C.xAvatars = {};
      if (!C.xConfig || typeof C.xConfig !== "object") {
        C.xConfig = { wbIds: [], charIds: [], prompt: DEFAULT_X_PROMPT };
      }
      if (!Array.isArray(C.reviews)) C.reviews = [];
      if (!Array.isArray(C.reviewFolders)) C.reviewFolders = [];
      if (C.review && C.review.review && !C.reviews.some((r) => r.review === C.review.review)) {
        C.reviews.unshift({
          id: uid("rev"),
          title: (C.review.username || "影评") + " · " + (C.review.ts || todayKey()),
          review: C.review.review,
          stars: C.review.stars || "★★★★☆",
          username: C.review.username || "",
          ts: C.review.ts || todayKey(),
          folderId: ""
        });
        C.review = null;
      }
      if (!C.userPhoneInspectedSummary || typeof C.userPhoneInspectedSummary !== "object") C.userPhoneInspectedSummary = {};
      if (!C.inspectPhones) C.inspectPhones = {};
      if (!C.unoGames) C.unoGames = {};
      if (!Array.isArray(C.apiLogs)) C.apiLogs = [];
      if (!Array.isArray(C.novels)) C.novels = [];
      if (!C.smsMessages) C.smsMessages = {};
      if (!Array.isArray(C.smsThreads)) C.smsThreads = [];
      if (!Array.isArray(C.unknownSmsPeers)) C.unknownSmsPeers = [];
      if (!C.smsUnread) C.smsUnread = {};
      if (typeof C.momentsUnread !== "number") C.momentsUnread = 0;
      if (typeof C.reviewUnread !== "number") C.reviewUnread = 0;
      const mainPh = C.userProfile.mainPhone || "138-0013-8000";
      (C.contacts || []).forEach((ct) => {
        if (Array.isArray(C.smsMessages[ct.id]) && C.smsMessages[ct.id].length > 0) {
          const tid = "sthr_" + ct.id + "_" + mainPh.replace(/[^0-9a-zA-Z]/g, "");
          if (!C.smsThreads.some((t) => t.id === tid)) {
            C.smsThreads.push({ id: tid, charId: ct.id, peerPhone: "", myPhone: mainPh, ts: nowFullStr() });
          }
          if (!C.smsMessages[tid]) C.smsMessages[tid] = C.smsMessages[ct.id];
          delete C.smsMessages[ct.id];
        }
      });
      (C.unknownSmsPeers || []).forEach((u) => {
        if (!C.smsThreads.some((t) => t.id === u.id)) {
          C.smsThreads.push({ id: u.id, charId: "", peerPhone: u.phone || u.id, myPhone: mainPh, ts: u.ts || nowFullStr() });
        }
      });
      const validThreadIds = C.smsThreads.map((t) => t.id);
      Object.keys(C.smsUnread).forEach((k) => {
        if (validThreadIds.indexOf(k) === -1) delete C.smsUnread[k];
      });

      (C.contacts || []).forEach((c) => {
        delete c.isMain;
        if (typeof c.groupId !== "string") c.groupId = "";
        if (typeof c.onlineStatus !== "string") c.onlineStatus = "在线";
        if (typeof c.chatBg !== "string") c.chatBg = "";
        if (typeof c.deletedByUser !== "boolean") c.deletedByUser = false;
        if (typeof c.deletedByAI !== "boolean") c.deletedByAI = false;
        if (!c.customApi || typeof c.customApi !== "object") {
          c.customApi = { enabled: false, url: "", key: "", model: "" };
        }
      });
      (C.groups || []).forEach((g) => {
        const uName = getUserDisplayName();
        if (!g.owner) g.owner = (g.members && g.members[0]) || uName;
        if (typeof g.avatar !== "string") g.avatar = "";
        if (!Array.isArray(g.admins)) g.admins = [];
        if (!Array.isArray(g.muted)) g.muted = [];
        if (typeof g.announcement !== "string") g.announcement = "";
        if (!Array.isArray(g.todos)) g.todos = [];
        if (typeof g.enableLevels !== "boolean") g.enableLevels = false;
        if (typeof g.enableTitles !== "boolean") g.enableTitles = false;
        if (!Array.isArray(g.levelNames) || g.levelNames.length !== 6) {
          g.levelNames = ["潜水", "冒泡", "吐槽", "活跃", "话唠", "传说"];
        }
        if (!g.memberTitles || typeof g.memberTitles !== "object") g.memberTitles = {};
        if (!g.memberExp || typeof g.memberExp !== "object") g.memberExp = {};
        if (!g.wearLevel || typeof g.wearLevel !== "object") g.wearLevel = {};
        if (!g.wearTitle || typeof g.wearTitle !== "object") g.wearTitle = {};
        if (typeof g.groupExp !== "number") g.groupExp = 0;
        if (Array.isArray(g.members)) {
          const clean = [];
          g.members.forEach((m) => {
            const s = String(m || "").trim();
            if (s && s !== uName && !clean.includes(s)) clean.push(s);
          });
          if (g.owner && g.owner !== uName && !clean.includes(g.owner)) clean.unshift(g.owner);
          g.members = clean;
        }
      });
    }

            function saveChatState() {
      delete C._globalSync;
      if (!C.imageMemories || typeof C.imageMemories !== "object") C.imageMemories = {};
      const snapshot = JSON.parse(JSON.stringify(C));
      try {
        if (typeof W.insertOrAssignVariables === "function") {
          W.insertOrAssignVariables({
            [CHAT_VAR_KEY]: snapshot,
            st_meta_phone_v5_chat: null,
            st_meta_phone_v4_chat: null
          }, { type: "chat" });
        }
      } catch (_) {}
      try {
        const ctx = getSTContext();
        if (ctx && ctx.chatMetadata) {
          ctx.chatMetadata[CHAT_VAR_KEY] = snapshot;
          delete ctx.chatMetadata["st_meta_phone_v5_chat"];
          delete ctx.chatMetadata["st_meta_phone_v4_chat"];
          if (typeof ctx.saveMetadata === "function") ctx.saveMetadata();
        }
      } catch (_) {}
    }

    function getImgHash(src) {
      if (!src || typeof src !== "string") return "";
      const s = src.trim();
      if (!s) return "";
      let h = 2166136261;
      const step = Math.max(1, Math.floor(s.length / 400));
      for (let i = 0; i < s.length; i += step) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return "img_" + s.length + "_" + (h >>> 0).toString(36);
    }

    function getImgMemoryDesc(src) {
      if (!src || !C.imageMemories) return "";
      const k = getImgHash(src);
      return (C.imageMemories[k] && C.imageMemories[k].desc) ? C.imageMemories[k].desc : "";
    }

    function saveImgMemoryDesc(src, label, desc) {
      if (!src || !desc) return;
      if (!C.imageMemories || typeof C.imageMemories !== "object") C.imageMemories = {};
      const k = getImgHash(src);
      C.imageMemories[k] = {
        id: k,
        label: label || "图像记录",
        src: src,
        desc: String(desc).trim(),
        ts: nowFullStr()
      };
    }

    function getUserDisplayName() {
      const ctx = getSTContext();
      return (C.userProfile && (C.userProfile.nickname || C.userProfile.realname)) || (ctx && ctx.name1) || "我";
    }

    function readSTMainCardInfo() {
      const ctx = getSTContext();
      const name = (ctx && ctx.name2) || "";
      const ch = ctx && Array.isArray(ctx.characters) ? ctx.characters.find((x) => x.name === name) : null;
      let avatar = "";
      if (ch && ch.avatar && ch.avatar !== "none") {
        avatar = PW.location.origin + "/thumbnail?type=avatar&file=" + encodeURIComponent(ch.avatar);
      }
      const persona = ch ? [ch.description, ch.personality, ch.scenario].filter(Boolean).join("\n") : "";
      return { name, avatar, persona };
    }

    loadGlobal();
    loadChatState();

    function displayTitleName(obj) {
      if (!obj) return "";
      if (obj.isGroup) return obj.name;
      const r = typeof obj.remark === "string" ? obj.remark.trim() : "";
      if (r) return r;
      const nk = typeof obj.nickname === "string" ? obj.nickname.trim() : "";
      if (nk) return nk;
      return obj.name || "";
    }

    function displaySubRealName(obj) {
      return "";
    }

    function displayNameByRaw(rawName) {
      if (!rawName) return "";
      const s = String(rawName).trim();
      if (!s || s === getUserDisplayName()) return s;
      const ct = findContactByNameOrRemark(s);
      return ct ? displayTitleName(ct) : s;
    }

    function renderGroupUnifiedBadge(grp, memberName) {
      if (!grp || !memberName) return "";
      const isOwner = grp.owner === memberName;
      const isAdmin = !isOwner && (grp.admins || []).includes(memberName);
      const customTitle = (grp.enableTitles && grp.memberTitles && grp.memberTitles[memberName]) ? String(grp.memberTitles[memberName]).trim() : "";

      if (!isOwner && !isAdmin && !grp.enableLevels && !customTitle) return "";

      const lvInfo = calcMemberLevelInfo(grp, memberName);
      const lvNumStr = "LV" + lvInfo.lv;

      let bg = "#B5B5B5";
      if (isOwner) bg = "#FFC72D";
      else if (isAdmin) bg = "#4FD6C6";
      else if (customTitle) bg = "#D498FF";

      let labelText = "";
      if (customTitle) {
        labelText = lvNumStr + " " + customTitle;
      } else if (grp.enableLevels && lvInfo.name) {
        labelText = lvNumStr + " " + lvInfo.name;
      } else if (isOwner) {
        labelText = "群主 " + lvNumStr;
      } else if (isAdmin) {
        labelText = "管理员 " + lvNumStr;
      } else {
        labelText = lvNumStr;
      }

      return '<span class="mp-grp-pill" style="background:' + bg + ';">' + esc(labelText) + "</span>";
    }

    function getGroupTotalCount(grpOrConv) {
      if (!grpOrConv) return 0;
      const uName = getUserDisplayName();
      const npcList = (grpOrConv.members || []).filter((m) => m && m !== uName);
      const hasUser = grpOrConv.observerOnly === false || grpOrConv.includeUser !== false;
      return npcList.length + (hasUser ? 1 : 0);
    }

    function getSortedGroupMembers(grp) {
      if (!grp) return [];
      const uName = getUserDisplayName();
      const raw = (grp.members || []).slice();
      if (grp.includeUser !== false && !raw.includes(uName)) raw.push(uName);
      const unique = [];
      raw.forEach((m) => { if (m && !unique.includes(m)) unique.push(m); });

      const owner = grp.owner || "";
      const admins = Array.isArray(grp.admins) ? grp.admins : [];

      return unique.sort((a, b) => {
        const aIsOwner = a === owner ? 1 : 0;
        const bIsOwner = b === owner ? 1 : 0;
        if (aIsOwner !== bIsOwner) return bIsOwner - aIsOwner;

        const aIsAdmin = admins.includes(a) ? 1 : 0;
        const bIsAdmin = admins.includes(b) ? 1 : 0;
        if (aIsAdmin !== bIsAdmin) return bIsAdmin - aIsAdmin;

        if (a === uName) return -1;
        if (b === uName) return 1;
        return String(a).localeCompare(String(b), "zh-Hans-CN");
      });
    }

    const LEVEL_THRESHOLDS = [0, 30, 100, 260, 560, 1000];
    const GROUP_LV_THRESHOLDS = [0, 120, 400, 1000, 2200, 4500];

    function calcMemberLevelInfo(grp, memberName) {
      if (!grp) return { lv: 1, name: "潜水", exp: 0 };
      const exp = (grp.memberExp && grp.memberExp[memberName]) || 0;
      let lv = 1;
      for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (exp >= LEVEL_THRESHOLDS[i]) { lv = i + 1; break; }
      }
      const names = Array.isArray(grp.levelNames) && grp.levelNames.length === 6
        ? grp.levelNames
        : ["潜水", "冒泡", "吐槽", "活跃", "话唠", "传说"];
      return { lv, name: names[lv - 1] || ("LV" + lv), exp };
    }

    function calcGroupTotalLevel(grp) {
      const exp = (grp && grp.groupExp) || 0;
      let lv = 1;
      for (let i = GROUP_LV_THRESHOLDS.length - 1; i >= 0; i--) {
        if (exp >= GROUP_LV_THRESHOLDS[i]) { lv = i + 1; break; }
      }
      return { lv, exp };
    }

    function addGroupActivityExp(grp, senderName, textContent) {
      if (!grp || !senderName) return;
      const cleanTxt = String(textContent || "").trim();
      if (cleanTxt.length < 2) return;
      if (!grp._lastExpTs) grp._lastExpTs = {};
      const now = Date.now();
      const lastT = grp._lastExpTs[senderName] || 0;
      if (now - lastT < 15000) return;
      grp._lastExpTs[senderName] = now;
      if (!grp.memberExp) grp.memberExp = {};
      const gain = cleanTxt.length >= 15 ? 4 : 2;
      grp.memberExp[senderName] = (grp.memberExp[senderName] || 0) + gain;
      grp.groupExp = (grp.groupExp || 0) + gain;
    }

    function cleanPriceStr(val) {
      const s = String(val == null ? "9.90" : val).replace(/^[￥¥$\s]+/g, "").trim();
      return s || "9.90";
    }

    function isCharInGroup(ct, grp) {
      if (!ct || !grp || !Array.isArray(grp.members)) return false;
      const n1 = (ct.name || "").trim();
      const n2 = (ct.remark || "").trim();
      const n3 = (ct.nickname || "").trim();
      return grp.members.some((m) => {
        const ms = String(m || "").trim();
        return (n1 && ms === n1) || (n2 && ms === n2) || (n3 && ms === n3) || (n1 && ms.includes(n1)) || (n1 && n1.includes(ms));
      });
    }

    function findContactByNameOrRemark(nameStr) {
      if (!nameStr) return null;
      const s = String(nameStr).trim();
      return (C.contacts || []).find((c) => c.name === s || c.remark === s || c.nickname === s || (c.name && s.includes(c.name))) || null;
    }

    function getUserStickerPack() {
      ensureStickerPacksMigrated();
      return G.stickerPacks.find((p) => p.id === "sp_user" || p.isUserDefault) || G.stickerPacks[0];
    }

    function getAllowedStickersForConv(convId) {
      ensureStickerPacksMigrated();
      const ct = C.contacts.find((c) => c.id === convId);
      const grp = C.groups.find((g) => g.id === convId);
      const out = [];
      G.stickerPacks.forEach((pack) => {
        const hasChar = Array.isArray(pack.linkedCharIds) && pack.linkedCharIds.length > 0;
        const hasGrp = Array.isArray(pack.linkedGroupIds) && pack.linkedGroupIds.length > 0;
        let matched = false;
        if (convId && hasChar && pack.linkedCharIds.includes(convId)) matched = true;
        if (ct && ct.groupId && hasGrp && pack.linkedGroupIds.includes(ct.groupId)) matched = true;
        if (grp && (hasChar || hasGrp)) {
          if (hasChar && pack.linkedCharIds.includes(grp.id)) matched = true;
          const memMatch = C.contacts.some((c) => isCharInGroup(c, grp) && ((hasChar && pack.linkedCharIds.includes(c.id)) || (c.groupId && hasGrp && pack.linkedGroupIds.includes(c.groupId))));
          if (memMatch) matched = true;
        }
        if (matched && Array.isArray(pack.items)) {
          pack.items.forEach((it) => {
            if (it && it.name && it.src && !out.some((x) => x.name === it.name)) out.push(it);
          });
        }
      });
      return out;
    }

    function findStickerAnywhereByName(name) {
      ensureStickerPacksMigrated();
      for (const p of G.stickerPacks) {
        const found = (p.items || []).find((s) => s.name === name);
        if (found) return found;
      }
      return null;
    }

        const UNO_COLORS = ["红", "黄", "蓝", "绿"];
    const UNO_VALS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "跳过", "反转", "+2"];

    function drawRandomUnoCard() {
      if (Math.random() < 0.16) {
        return Math.random() < 0.5 ? "万能变色" : "王牌+4";
      }
      const col = UNO_COLORS[Math.floor(Math.random() * UNO_COLORS.length)];
      const val = UNO_VALS[Math.floor(Math.random() * UNO_VALS.length)];
      return col + val;
    }

    function canPlayUnoCard(card, topCard, ruleMode, drawStack) {
      if (!topCard || !card) return true;
      if (ruleMode === "stack" && drawStack > 0) {
        if (topCard.includes("+4")) return card.includes("+4");
        if (topCard.includes("+2")) return card.includes("+2") || card.includes("+4");
      }
      if (card.includes("万能") || card.includes("+4") || topCard.includes("万能")) return true;
      const colA = UNO_COLORS.find((c) => card.startsWith(c));
      const colB = UNO_COLORS.find((c) => topCard.startsWith(c));
      if (colA && colB && colA === colB) return true;
      const valA = colA ? card.slice(colA.length) : card;
      const valB = colB ? topCard.slice(colB.length) : topCard;
      return valA && valA === valB;
    }

    function initUnoInvite(groupId, initiatorName, ruleMode) {
      const mode = ruleMode === "stack" ? "stack" : "standard";
      const modeName = mode === "stack" ? "民间欢乐叠加版(+2/+4可叠加)" : "官方标准版(不可叠加)";
      C.unoGames[groupId] = {
        status: "inviting",
        ruleMode: mode,
        drawStack: 0,
        initiator: initiatorName,
        players: [initiatorName],
        declined: [],
        hands: {},
        topCard: "",
        prevTopCard: "",
        lastPlay: null,
        turnIndex: 0,
        direction: 1,
        winner: ""
      };
      pushMsg(groupId, {
        role: "sys",
        c: initiatorName + " 发起了 UNO 牌局邀请 [" + modeName + "]，满 2 人即可发牌开局。"
      });
      saveChatState();
    }

    function startUnoGame(groupId) {
      const g = C.unoGames[groupId];
      if (!g) return false;
      if (!Array.isArray(g.players) || g.players.length < 2) {
        g.status = "ended";
        pushMsg(groupId, { role: "sys", c: "UNO 参与人数不足 2 人，牌局已流局。" });
        saveChatState();
        return false;
      }
      g.status = "playing";
      g.drawStack = 0;
      g.hands = {};
      g.players.forEach((p) => {
        g.hands[p] = [];
        for (let i = 0; i < 5; i++) g.hands[p].push(drawRandomUnoCard());
      });
      let firstTop = "红5";
      for (let k = 0; k < 10; k++) {
        const cand = drawRandomUnoCard();
        if (!cand.includes("万能") && !cand.includes("+")) { firstTop = cand; break; }
      }
      g.topCard = firstTop;
      g.prevTopCard = firstTop;
      g.lastPlay = null;
      g.turnIndex = 0;
      g.direction = 1;
      const modeName = g.ruleMode === "stack" ? "民间叠加版" : "官方标准版";
      pushMsg(groupId, {
        role: "sys",
        c: "UNO [" + modeName + "] 正式开局！顺序：" + g.players.join(" -> ") + "。初始顶牌：【" + g.topCard + "】，由 " + g.players[0] + " 先手。"
      });
      saveChatState();
      return true;
    }

    function executeUnoMove(groupId, playerName, action, cardStr, declareColor) {
      const g = C.unoGames[groupId];
      if (!g || g.status === "ended") return;
      if (action === "quit" || action === "stop") {
        const wasInviting = g.status === "inviting";
        g.status = "ended";
        pushMsg(groupId, { role: "sys", c: wasInviting ? (playerName + " 取消了 UNO 牌局邀请。") : (playerName + " 终止了 UNO 牌局。") });
        saveChatState();
        return;
      }
      if (g.status !== "playing") return;

      if (action === "reject_play" || action === "challenge") {
        if (g.lastPlay && g.lastPlay.player) {
          const offender = g.lastPlay.player;
          const badCard = g.lastPlay.rawCard;
          if (!Array.isArray(g.hands[offender])) g.hands[offender] = [];
          g.hands[offender].push(badCard);
          g.topCard = g.lastPlay.prevTop || g.prevTopCard || g.topCard;
          g.drawStack = g.lastPlay.prevStack || 0;
          const offIdx = g.players.indexOf(offender);
          if (offIdx !== -1) g.turnIndex = offIdx;
          g.lastPlay = null;
          pushMsg(groupId, {
            role: "sys",
            c: "[UNO 验牌打回] " + playerName + " 打回了 " + offender + " 违规打出的【" + badCard + "】，顶牌恢复为【" + g.topCard + "】，请 " + offender + " 重新操作。"
          });
          saveChatState();
        }
        return;
      }

      if (!g.players.includes(playerName)) return;
      if (!Array.isArray(g.hands[playerName])) g.hands[playerName] = [];
      const hand = g.hands[playerName];

      if (action === "draw") {
        if (g.ruleMode === "stack" && g.drawStack > 0) {
          const cnt = g.drawStack;
          for (let i = 0; i < cnt; i++) hand.push(drawRandomUnoCard());
          g.drawStack = 0;
          g.lastPlay = null;
          pushMsg(groupId, { role: "sys", c: "[UNO] " + playerName + " 无法叠加，认罚摸了 " + cnt + " 张牌（余 " + hand.length + " 张）" });
          g.turnIndex = (g.turnIndex + g.direction + g.players.length) % g.players.length;
          saveChatState();
          return;
        }
        const drawn = drawRandomUnoCard();
        hand.push(drawn);
        g.lastPlay = null;
        pushMsg(groupId, { role: "sys", c: "[UNO] " + playerName + " 摸了 1 张牌（余 " + hand.length + " 张）" });
        g.turnIndex = (g.turnIndex + g.direction + g.players.length) % g.players.length;
        saveChatState();
        return;
      }

      if (action === "play" && cardStr) {
        let idx = hand.findIndex((c) => c === cardStr || cardStr.includes(c) || c.includes(cardStr));
        if (idx === -1) idx = 0;
        const played = hand.splice(idx, 1)[0];
        if (!played) return;

        const prevTop = g.topCard;
        const prevStack = g.drawStack || 0;
        const isLegal = canPlayUnoCard(played, prevTop, g.ruleMode, prevStack);

        let newTop = played;
        if ((played.includes("万能") || played.includes("+4")) && declareColor && UNO_COLORS.includes(declareColor)) {
          newTop = declareColor + "(" + played + ")";
        }
        g.prevTopCard = prevTop;
        g.topCard = newTop;
        g.lastPlay = { player: playerName, rawCard: played, newTop, prevTop, prevStack, isLegal };

        let extraNote = isLegal ? "" : " (牌面与【" + prevTop + "】不符，可打回)";
        let step = 1;
        if (played.includes("反转")) {
          if (g.players.length === 2) step = 2;
          else g.direction *= -1;
          extraNote += "（顺序反转）";
        } else if (played.includes("跳过")) {
          step = 2;
          extraNote += "（跳过下家）";
        } else if (played.includes("+2") || played.includes("+4")) {
          const addCnt = played.includes("+4") ? 4 : 2;
          if (g.ruleMode === "stack") {
            g.drawStack = (g.drawStack || 0) + addCnt;
            extraNote += "（罚牌池叠加至 +" + g.drawStack + "，下家可继续叠加或认罚摸牌）";
          } else {
            const nextIdx = (g.turnIndex + g.direction + g.players.length) % g.players.length;
            const victim = g.players[nextIdx];
            if (!Array.isArray(g.hands[victim])) g.hands[victim] = [];
            for (let i = 0; i < addCnt; i++) g.hands[victim].push(drawRandomUnoCard());
            step = 2;
            extraNote += "（罚下家 " + victim + " 摸 " + addCnt + " 张并跳过）";
          }
        }

        if (hand.length === 0 && isLegal) {
          g.status = "ended";
          g.winner = playerName;
          pushMsg(groupId, { role: "sys", c: "[UNO] " + playerName + " 打出最后一张牌【" + newTop + "】，获胜！本局结束。" });
          saveChatState();
          return;
        }

        const unoShout = hand.length === 1 ? " 【UNO！剩1张】" : "（余 " + hand.length + " 张）";
        const curIdx = g.players.indexOf(playerName);
        if (curIdx !== -1) g.turnIndex = curIdx;
        g.turnIndex = (g.turnIndex + step * g.direction + g.players.length * 4) % g.players.length;
        pushMsg(groupId, { role: "sys", c: "[UNO] " + playerName + " 打出【" + newTop + "】" + extraNote + unoShout + "，轮到 " + g.players[g.turnIndex] });
        saveChatState();
      }
    }

    let _activeAbortCtrl = null;
    function abortCurrentGeneration() {
      if (_activeAbortCtrl) {
        try { _activeAbortCtrl.abort(); } catch (_) {}
        _activeAbortCtrl = null;
      }
    }

    let _bannerHideTimer = null;
    function pushTopBanner(cat, title, body, onClickFn) {
      try {
        const nf = G.notify || { enabled: true, chat: true, sms: true, moments: true, friendReq: true, review: true };
        if (!nf.enabled) return;
        if (cat && nf[cat] === false) return;
        if (_bannerHideTimer) { clearTimeout(_bannerHideTimer); _bannerHideTimer = null; }

        const inScreen = UI.visible && !UI.locked;
        const scr = inScreen ? root.querySelector(".mp-screen") : null;
        const container = scr || D.body;
        if (!container) return;

        D.querySelectorAll(".mp-top-banner, .mp-top-banner-global").forEach((el) => el.remove());

        const b = D.createElement("div");
        b.className = scr ? "mp-top-banner" : "mp-top-banner-global";
        const iconName = cat === "sms" ? "sms" : cat === "moments" ? "compass" : cat === "friendReq" ? "user" : cat === "review" ? "film" : "msg";
        b.innerHTML =
          '<div style="display:flex;align-items:center;gap:10px;">' +
          '<div style="width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + ico(iconName, 15) + "</div>" +
          '<div style="min-width:0;flex:1;">' +
          '<div style="font-weight:700;font-size:12px;margin-bottom:1px;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(title) + '</span><span style="font-size:10px;opacity:.65;flex-shrink:0;">刚刚</span></div>' +
          '<div style="font-size:11.5px;opacity:.92;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(body) + "</div>" +
          "</div></div>";
        b.onclick = (e) => {
          e.stopPropagation();
          if (_bannerHideTimer) { clearTimeout(_bannerHideTimer); _bannerHideTimer = null; }
          b.remove();
          if (!UI.visible || UI.locked) {
            UI.visible = true;
            UI.locked = false;
          }
          if (typeof onClickFn === "function") onClickFn();
          else render();
        };
        container.appendChild(b);
        _bannerHideTimer = setTimeout(() => {
          b.style.transition = "transform .28s ease, opacity .28s ease";
          b.style.transform = scr ? "translateY(-18px)" : "translate(-50%, -18px)";
          b.style.opacity = "0";
          setTimeout(() => { if (b.parentNode) b.remove(); }, 300);
        }, 3600);
      } catch (_) {}
    }

    const UI = {
      visible: true,
      locked: true,
      lockCover: true,
      lockInput: "",
      homePage: 0,
      deskEdit: false,
      deskSelectedSlot: null,
      openFolderId: null,
      view: "home",
      tab: "messages",
      activeConvId: null,
      activeContactId: null,
      activeGroupId: null,
      activeMemoId: null,
      activePackId: "sp_user",
      memZoneCharId: "",
      memZoneSub: "wb",
      starTab: "status",
      logsTab: "prompt",
      logsCharId: "",
      discoverSub: null,
      settingsSub: null,
      meSub: null,
      msgPlusMenu: false,
      searchFilter: "",
      showSearchBar: false,
      chatDrawer: null,
      stickerEdit: false,
      voiceMode: false,
      quoteMsg: null,
      activeActionMsgId: null, // 第 7 条：长按5秒才显示编辑/撤回/删除的气泡ID
      openVoices: {},
      openRecalls: {},
      flippedMedia: {},
      annExpanded: {},
      busy: false,
      busyConvId: "",
      shopBusy: false,
      summaryResult: "",
      contactDraft: null,
      momentDraft: null,
      ghostMode: false,
      ghostSender: "",
      smsSearchKw: "",
      shopSearchKw: "",
      shopTab: "discover",
      shopDetailItem: null,
      inspectState: {
        charId: null,
        msgId: null,
        minimized: false,
        app: "home",
        subTarget: null,
        floatingToast: ""
      },
      novelTab: "store",
      activeNovelId: "",
      activeNovelChIdx: 0,
      novelSubView: "",
      novelBusy: false,
      novelProgress: "",
      novelShowSummary: false,
      novelShowComments: false,
      novelShowReviews: false,
      modal: null,
      modalData: null
    };

    const styleEl = D.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = `
      #${ROOT_ID} {
        --mp-font: 14px;
        --mp-icon: 54px;
        --mp-ox: 0px;
        --mp-oy: 0px;
        --mp-desk-color: #ffffff;
        --mp-font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        position: fixed; left: 50%; top: 50%;
        transform: translate(calc(-50% + var(--mp-ox)), calc(-50% + var(--mp-oy)));
        z-index: 2147483640; width: min(375px, 94vw); height: min(760px, 88dvh);
        max-height: calc(100vh - 20px);
        border-radius: 48px; padding: 10px;
        background: linear-gradient(145deg, #27272a, #09090b);
        box-shadow: 0 28px 80px rgba(0,0,0,.6), 0 0 0 1.5px rgba(255,255,255,.22), inset 0 0 0 2px #18181b;
        box-sizing: border-box; font-family: var(--mp-font-family);
        font-size: var(--mp-font); color: #18181b; user-select: none; -webkit-user-select: none;
      }
      #${ROOT_ID}.mp-hidden { display: none !important; pointer-events: none !important; }
      #${ROOT_ID} * { box-sizing: border-box; font-family: inherit; }
      #${ROOT_ID} input[type="checkbox"]:not(.mp-sw-inp) {
        -webkit-appearance: none; appearance: none; width: 18px; height: 18px;
        border: 1.5px solid #a1a1aa; border-radius: 5px; background: #fff;
        box-shadow: none !important; outline: none; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; margin: 0;
      }
      #${ROOT_ID} input[type="checkbox"]:not(.mp-sw-inp):checked {
        background: #18181b; border-color: #18181b;
      }
      #${ROOT_ID} input[type="checkbox"]:not(.mp-sw-inp):checked::after {
        content: ""; width: 5px; height: 9px; border: solid #fff;
        border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-1px, -1px);
      }
            .mp-liquid {
        background: radial-gradient(120% 120% at 20% 15%, rgba(255,255,255,.42) 0%, rgba(255,255,255,.12) 55%, rgba(255,255,255,.22) 100%);
        backdrop-filter: blur(28px) saturate(210%) contrast(108%);
        -webkit-backdrop-filter: blur(28px) saturate(210%) contrast(108%);
        border: 1px solid rgba(255,255,255,.48);
        box-shadow:
          0 12px 32px -4px rgba(0,0,0,.22),
          0 2px 6px rgba(0,0,0,.08),
          inset 0 1.5px 1px rgba(255,255,255,.85),
          inset 0 -1.5px 2px rgba(255,255,255,.28),
          inset 2px 0 3px rgba(255,255,255,.25);
        transition: transform .28s cubic-bezier(.22, 1.35, .36, 1), box-shadow .25s ease;
      }
      .mp-ditem.drag-over {
        transform: scale(1.06);
        outline: 2px solid rgba(255,255,255,.9);
        border-radius: 20px;
      }
      .mp-screen {
        position: relative; width: 100%; height: 100%; border-radius: 38px; overflow: hidden;
        display: flex; flex-direction: column; background: #f4f4f6;
      }
      .mp-statusbar {
        height: 44px; padding: 0 22px; display: flex; align-items: center; justify-content: space-between;
        font-size: 13px; font-weight: 600; flex-shrink: 0; position: relative; z-index: 8;
        background: rgba(255,255,255,.78); backdrop-filter: blur(25px) saturate(180%); -webkit-backdrop-filter: blur(25px) saturate(180%);
      }
      .mp-statusbar.desk { background: transparent; color: var(--mp-desk-color); backdrop-filter: none; -webkit-backdrop-filter: none; }
      .mp-island {
        position: absolute; left: 50%; top: 9px; transform: translateX(-50%);
        width: 96px; height: 26px; border-radius: 16px; background: #09090b;
        box-shadow: inset 0 0.5px 1px rgba(255,255,255,.25);
        display: flex; align-items: center; justify-content: center;
        color: rgba(255,255,255,.88); font-size: 10px; cursor: pointer;
      }
      .mp-sb-right { display: flex; align-items: center; gap: 5px; }
      .mp-body { flex: 1; min-height: 0; display: flex; flex-direction: column; position: relative; overflow: hidden; }
      .mp-navhdr {
        height: 46px; padding: 0 10px;
        display: grid; grid-template-columns: 68px 1fr 68px; align-items: center;
        background: rgba(255,255,255,.82); backdrop-filter: blur(24px) saturate(180%); -webkit-backdrop-filter: blur(24px) saturate(180%);
        border-bottom: 1px solid rgba(0,0,0,.06); flex-shrink: 0; position: relative; z-index: 6;
      }
      .mp-nav-l { display: flex; align-items: center; justify-content: flex-start; gap: 2px; }
      .mp-nav-r { display: flex; align-items: center; justify-content: flex-end; gap: 2px; position: relative; }
      .mp-navtitle { text-align: center; font-size: 15.5px; font-weight: 700; color: #18181b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mp-navsub { text-align: center; font-size: 10.5px; color: #71717a; margin-top: -1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mp-iconbtn {
        width: 32px; height: 32px; border-radius: 50%; border: none; background: transparent;
        color: #18181b; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; flex-shrink: 0;
      }
      .mp-iconbtn:active { background: rgba(0,0,0,.07); }
      .mp-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; }
      .mp-scroll::-webkit-scrollbar { width: 0; }
      .mp-home {
        flex: 1; display: flex; flex-direction: column; justify-content: space-between;
        padding: 10px 16px 12px; color: var(--mp-desk-color); overflow: hidden;
      }
      .mp-home-clock { text-align: center; margin: 4px 0 8px; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; }
      .mp-home-time { font-size: 88px; font-weight: 200; letter-spacing: 2px; line-height: 0.95; font-family: "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif; }
      .mp-home-date { font-size: 14px; font-weight: 500; opacity: .9; margin-top: 6px; letter-spacing: 0.5px; }
      .mp-desk-board {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-auto-rows: 74px; grid-auto-flow: dense; gap: 10px;
        padding: 4px 2px; flex: 1; align-content: start;
      }
      .mp-ditem {
        position: relative; transition: transform .34s cubic-bezier(.34, 1.56, .64, 1), box-shadow .2s;
        display: flex; flex-direction: column; justify-content: center; min-width: 0;
      }
      .mp-ditem.jiggle { animation: mpJiggle .34s infinite alternate; touch-action: none; }
      .mp-ditem.dragging { opacity: .35; transform: scale(.92); }
      .mp-ditem.span-1x1 { grid-column: span 1; grid-row: span 1; align-items: center; }
      .mp-ditem.span-2x1 { grid-column: span 2; grid-row: span 1; }
      .mp-ditem.span-3x1 { grid-column: span 3; grid-row: span 1; }
      .mp-ditem.span-4x1 { grid-column: span 4; grid-row: span 1; }
      .mp-ditem.span-2x2 { grid-column: span 2; grid-row: span 2; }
      .mp-ditem.span-4x2 { grid-column: span 4; grid-row: span 2; }
      .mp-ditem.span-1x2 { grid-column: span 1; grid-row: span 2; }
      .mp-ditem.selected { outline: 2.5px dashed #fde047; border-radius: 18px; transform: scale(0.96); }
      .mp-spacer-slot {
        width: 100%; height: 100%; border-radius: 16px;
        border: 1.5px dashed transparent; display: flex; align-items: center; justify-content: center;
        font-size: 10px; color: rgba(255,255,255,.5);
      }
      .mp-ditem.jiggle .mp-spacer-slot { border-color: rgba(255,255,255,.35); cursor: pointer; }
      .mp-shop-waterfall {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 10px 12px 20px;
      }
      .mp-wf-card {
        background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid #ececef;
        display: flex; flex-direction: column; cursor: pointer; transition: transform .12s;
      }
      .mp-wf-card:active { transform: scale(.98); }
      .mp-wf-img {
        width: 100%; height: 118px; background: #f4f4f6; padding: 10px;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; color: #27272a; border-bottom: 1px solid #f0f0f2; position: relative;
      }
      .mp-wf-body { padding: 9px 10px 11px; display: flex; flex-direction: column; gap: 5px; flex: 1; justify-content: space-between; }
      .mp-wf-title {
        font-size: 12.5px; font-weight: 600; color: #18181b; line-height: 1.35;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      }
      .mp-wf-price { font-size: 14.5px; font-weight: 800; color: #18181b; }
      .mp-uxu-stack { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 6px; justify-content: center; }
      .mp-uxu-pill {
        padding: 7px 11px; border-radius: 16px; font-size: 11px; line-height: 1.35;
        cursor: pointer; position: relative; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .mp-memo-widget {
        width: 100%; height: 100%; border-radius: 20px; padding: 11px 13px;
        display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; position: relative; overflow: hidden;
      }
      .mp-search-widget {
        width: 100%; height: 42px; border-radius: 999px; padding: 9px 14px; display: flex; align-items: center; gap: 8px;
        font-size: 12px; cursor: pointer; position: relative;
      }
      .mp-cal-widget {
        width: 100%; height: 100%; border-radius: 22px; padding: 12px; display: flex; flex-direction: column;
        justify-content: space-between; position: relative; cursor: pointer; overflow: hidden;
      }
      .mp-round-clock-w {
        width: 100%; height: 100%; border-radius: 24px; padding: 10px;
        display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer;
      }
      .mp-disc-w {
        width: 100%; height: 100%; border-radius: 24px; padding: 10px;
        display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer; overflow: hidden;
      }
      @keyframes mpDiscSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      .mp-disc-cd {
        width: 112px; height: 112px; border-radius: 50%; position: relative;
        background: repeating-radial-gradient(circle at center, #18181b 0px, #18181b 3px, #27272a 4px, #09090b 6px);
        box-shadow: 0 8px 20px rgba(0,0,0,.38), inset 0 0 0 1.5px rgba(255,255,255,.22);
        display: flex; align-items: center; justify-content: center;
        animation: mpDiscSpin 18s linear infinite; flex-shrink: 0;
      }
      .mp-disc-cd::before {
        content: ""; position: absolute; inset: 0; border-radius: 50%;
        background: conic-gradient(transparent 0deg, rgba(255,255,255,.16) 40deg, transparent 85deg, transparent 180deg, rgba(255,255,255,.16) 220deg, transparent 265deg);
        pointer-events: none;
      }
      .mp-disc-cover {
        width: 46px; height: 46px; border-radius: 50%; overflow: hidden;
        border: 2px solid rgba(255,255,255,.65); background: #3f3f46;
        display: flex; align-items: center; justify-content: center; position: relative; z-index: 2;
      }
      .mp-disc-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .mp-disc-hole {
        position: absolute; width: 10px; height: 10px; border-radius: 50%;
        background: rgba(24,24,27,.9); border: 1.5px solid rgba(255,255,255,.6); z-index: 3;
      }
      .mp-mag-w {
        width: 100%; height: 100%; border-radius: 22px; overflow: hidden;
        position: relative; cursor: pointer; display: flex; flex-direction: column; justify-content: flex-end;
        padding: 12px; color: #fff; background: #18181b;
      }
      .mp-mag-w img.mp-mag-bg {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1;
        filter: contrast(106%) brightness(88%);
      }
      .mp-mag-overlay {
        position: absolute; inset: 0; z-index: 2;
        background: linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 40%, rgba(0,0,0,.72) 100%);
      }
      .mp-stamp-w {
        width: 100%; height: 100%; padding: 8px; display: flex; align-items: center; justify-content: center;
        position: relative; cursor: pointer;
      }
      .mp-stamp-inner {
        width: 100%; height: 100%; background: #fafaf9; color: #18181b;
        border-radius: 6px; padding: 7px; display: flex; flex-direction: column; justify-content: space-between;
        box-shadow: 0 6px 16px rgba(0,0,0,.22);
        border: 3px dotted rgba(24,24,27,.45); position: relative; overflow: hidden;
      }
      .mp-ins-w {
        width: 100%; height: 100%; border-radius: 20px; background: rgba(255,255,255,.92);
        color: #18181b; padding: 9px 9px 10px; display: flex; flex-direction: column; justify-content: space-between;
        box-shadow: 0 10px 26px rgba(0,0,0,.22); position: relative; cursor: pointer; overflow: hidden;
      }
      .mp-glass-time-w {
        width: 100%; height: 100%; border-radius: 24px;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        position: relative; cursor: pointer; overflow: hidden;
      }
      .mp-glass-digits {
        font-size: 62px; font-weight: 800; letter-spacing: -2.5px; line-height: 0.96;
        color: rgba(255,255,255,.22);
        -webkit-text-stroke: 1.5px rgba(255,255,255,.78);
        text-shadow: 0 10px 28px rgba(0,0,0,.22), 0 1px 0 rgba(255,255,255,.85);
        font-family: "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .mp-w-tools {
        position: absolute; top: -6px; right: -4px; display: flex; gap: 3px; z-index: 15;
      }
      .mp-w-tbtn {
        height: 20px; min-width: 20px; padding: 0 5px; border-radius: 999px;
        background: rgba(24,24,27,.9); color: #fff; border: 1px solid rgba(255,255,255,.7);
        font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .mp-w-tbtn.del { background: rgba(220,38,38,.95); }
      .mp-shop-card {
        width: 218px; border-radius: 14px; overflow: hidden; background: #fff; color: #18181b;
        border: 1.5px solid #e4e4e7; cursor: pointer;
      }
      .mp-shop-card.payreq { border-color: #f97316; }
      .mp-app { display: flex; flex-direction: column; align-items: center; gap: 5px; cursor: pointer; position: relative; }
      .mp-app.jiggle { touch-action: none; }
      .mp-app.jiggle .mp-app-ico { animation: mpJiggle .32s infinite alternate; }
      .mp-app.selected .mp-app-ico { outline: 2.5px solid #fff; transform: scale(1.06); }
      @keyframes mpJiggle { 0% { transform: rotate(-2.2deg); } 100% { transform: rotate(2.2deg); } }
      .mp-app-ico {
        width: var(--mp-icon); height: var(--mp-icon); border-radius: calc(var(--mp-icon) * 0.28);
        display: flex; align-items: center; justify-content: center;
        color: var(--mp-desk-color); transition: transform .14s; position: relative;
      }
      .mp-empty-slot {
        width: var(--mp-icon); height: var(--mp-icon); margin: 0 auto;
        border-radius: calc(var(--mp-icon) * 0.28);
        border: 1.5px dashed rgba(255,255,255,.45);
        display: flex; align-items: center; justify-content: center;
        font-size: 10px; opacity: .75; cursor: pointer;
      }
      .mp-folder-mini {
        display: grid; grid-template-columns: 1fr 1fr; gap: 3px; padding: 8px; width: 100%; height: 100%;
      }
      .mp-folder-dot {
        border-radius: 4px; background: rgba(255,255,255,.32); display: flex; align-items: center; justify-content: center;
      }
      .mp-app:active .mp-app-ico { transform: scale(.91); }
      .mp-app-lbl { font-size: 13px; font-weight: 600; color: var(--mp-desk-color); max-width: 76px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mp-app-badge {
        position: absolute; top: -4px; right: 6px; min-width: 18px; height: 18px; padding: 0 5px;
        border-radius: 9px; background: #18181b; color: #fff; font-size: 10.5px; font-weight: 700;
        border: 1.5px solid rgba(255,255,255,.7); display: flex; align-items: center; justify-content: center; z-index: 3;
      }
      .mp-page-dots { display: flex; justify-content: center; gap: 7px; margin: 6px 0; }
      .mp-page-dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,.35); cursor: pointer; transition: .2s; }
      .mp-page-dot.active { width: 18px; border-radius: 4px; background: var(--mp-desk-color); }
      .mp-dock {
        padding: 9px 12px; border-radius: 26px;
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
      }
      .mp-tabbar {
        height: 54px; padding: 4px 8px; display: grid; grid-template-columns: repeat(4, 1fr);
        background: rgba(255,255,255,.88); backdrop-filter: blur(24px) saturate(180%); -webkit-backdrop-filter: blur(24px) saturate(180%);
        border-top: 1px solid rgba(0,0,0,.06); flex-shrink: 0;
      }
      .mp-tab {
        border: none; background: none; color: #a1a1aa; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 2px; font-size: 10px; font-weight: 600; cursor: pointer; padding: 0;
      }
      .mp-tab.active { color: #18181b; }
      .mp-homebar-wrap {
        height: 18px; display: flex; align-items: center; justify-content: center;
        background: rgba(255,255,255,.88); flex-shrink: 0; cursor: pointer;
      }
      .mp-homebar-wrap.desk { background: transparent; }
      .mp-homebar { width: 120px; height: 4px; border-radius: 3px; background: rgba(0,0,0,.28); }
      .mp-homebar-wrap.desk .mp-homebar { background: currentColor; opacity: .55; }
      .mp-av {
        position: relative; width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;
        background: #27272a; color: #fff; font-size: 16px; font-weight: 600;
        display: flex; align-items: center; justify-content: center; overflow: hidden;
      }
      .mp-av img {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
        object-position: center; display: block; z-index: 2;
      }
      .mp-list { background: #fff; }
      .mp-row {
        display: flex; align-items: center; gap: 12px; padding: 11px 16px;
        border-bottom: 1px solid #f4f4f5; cursor: pointer; background: #fff;
      }
      .mp-row:active { background: #f4f4f5; }
      .mp-row-main { flex: 1; min-width: 0; }
      .mp-row-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
      .mp-row-name { font-size: 1.05em; font-weight: 700; color: #18181b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mp-row-real { font-size: 0.78em; font-weight: 400; color: #71717a; margin-left: 6px; }
      .mp-row-time { font-size: 10.5px; color: #a1a1aa; flex-shrink: 0; }
      .mp-row-sub { font-size: 0.9em; color: #71717a; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mp-badge {
        min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #18181b;
        color: #fff; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; justify-content: center;
      }
      .mp-tag { font-size: 10px; padding: 1px 6px; border-radius: 4px; background: #f4f4f5; color: #3f3f46; font-weight: 600; margin-left: 5px; border: 1px solid #e4e4e7; }
      /* 第 8 条：手气最佳迷你标签，不与时间挤在一起 */
      .mp-best-tag {
        display: inline-flex; align-items: center; gap: 2px; font-size: 9px; padding: 0 4px; height: 15px;
        border-radius: 3px; background: #fef08a; color: #b91c1c; border: 1px solid #fde047; font-weight: 700; flex-shrink: 0;
      }
      .mp-empty { padding: 54px 24px; text-align: center; color: #a1a1aa; font-size: 13px; line-height: 1.65; }
      .mp-seg { display: flex; background: #e4e4e7; border-radius: 9px; padding: 2px; margin: 10px 14px 4px; flex-shrink: 0; }
      .mp-seg-btn {
        flex: 1; border: none; background: transparent; padding: 6px 0; border-radius: 7px;
        font-size: 12.5px; font-weight: 600; color: #71717a; cursor: pointer;
      }
      .mp-seg-btn.active { background: #fff; color: #18181b; }
      .mp-chat-msgs {
        flex: 1; overflow-y: auto; padding: 12px 12px 24px; display: flex; flex-direction: column;
        gap: 8px; background: #f4f4f6; position: relative;
      }
      .mp-msg-row { display: flex; flex-direction: column; max-width: 78%; }
      .mp-msg-row.u { align-self: flex-end; align-items: flex-end; }
      .mp-msg-row.a { align-self: flex-start; align-items: flex-start; }
      .mp-msg-row.sys { align-self: center; align-items: center; max-width: 92%; }
      .mp-msg-sender { font-size: 11px; color: #71717a; margin: 0 6px 5px; display: flex; align-items: center; }
      .mp-grp-pill {
        display: inline-flex; align-items: center; justify-content: center;
        height: 15px; padding: 0 5px; border-radius: 4px;
        font-size: 9.5px; font-weight: 700; color: #ffffff !important;
        line-height: 1; margin-right: 5px; flex-shrink: 0;
        text-shadow: 0 0.5px 1px rgba(0,0,0,.15);
      }
      .mp-screen.mp-chat-night { background: #09090b !important; color: #f4f4f6 !important; }
      .mp-screen.mp-chat-night .mp-statusbar:not(.desk),
      .mp-screen.mp-chat-night .mp-navhdr,
      .mp-screen.mp-chat-night .mp-tabbar,
      .mp-screen.mp-chat-night .mp-homebar-wrap:not(.desk) {
        background: rgba(18,18,22,.92) !important; color: #f4f4f6 !important; border-color: #27272a !important;
      }
      .mp-screen.mp-chat-night .mp-navtitle,
      .mp-screen.mp-chat-night .mp-iconbtn,
      .mp-screen.mp-chat-night .mp-tab.active,
      .mp-screen.mp-chat-night .mp-row-name,
      .mp-screen.mp-chat-night .mp-cell { color: #f4f4f6 !important; }
      .mp-screen.mp-chat-night .mp-list,
      .mp-screen.mp-chat-night .mp-row,
      .mp-screen.mp-chat-night .mp-card,
      .mp-screen.mp-chat-night .mp-group,
      .mp-screen.mp-chat-night .mp-mom-card,
      .mp-screen.mp-chat-night .mp-ann-bar,
      .mp-screen.mp-chat-night .mp-drawer,
      .mp-screen.mp-chat-night .mp-inputbar {
        background: #18181b !important; color: #f4f4f6 !important; border-color: #27272a !important;
      }
      .mp-screen.mp-chat-night .mp-input,
      .mp-screen.mp-chat-night .mp-select,
      .mp-screen.mp-chat-night .mp-textarea,
      .mp-screen.mp-chat-night .mp-field,
      .mp-screen.mp-chat-night .mp-mom-cmt {
        background: #27272a !important; color: #f4f4f6 !important; border-color: #3f3f46 !important;
      }
      .mp-screen.mp-chat-night .mp-tag { background: #27272a !important; color: #e4e4e7 !important; border-color: #3f3f46 !important; }
      .mp-msg-line { display: flex; align-items: center; gap: 6px; max-width: 100%; }
      .mp-bang {
        width: 18px; height: 18px; border-radius: 50%; background: #dc2626; color: #fff;
        font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .mp-bub {
        padding: 9px 13px; border-radius: 18px; font-size: 1em; line-height: 1.45;
        word-break: break-word; user-select: text; -webkit-user-select: text; cursor: pointer;
      }
      .mp-msg-row.u .mp-bub { background: #18181b; color: #fff; border-bottom-right-radius: 5px; }
      .mp-msg-row.a .mp-bub { background: #fff; color: #18181b; border-bottom-left-radius: 5px; border: 1px solid #e4e4e7; }
      .mp-quote-in {
        font-size: 0.82em; padding: 4px 8px; border-radius: 6px; margin-bottom: 5px;
        background: rgba(0,0,0,.06); border-left: 2px solid currentColor; opacity: .88;
      }
      .mp-msg-row.u .mp-quote-in { background: rgba(255,255,255,.16); }
      .mp-voice-bar {
        display: inline-flex; align-items: center; gap: 8px; min-width: 92px;
        padding: 8px 13px; border-radius: 18px; font-size: 0.95em; font-weight: 500; cursor: pointer;
      }
      .mp-msg-row.u .mp-voice-bar { background: #18181b; color: #fff; border-bottom-right-radius: 5px; flex-direction: row-reverse; }
      .mp-msg-row.a .mp-voice-bar { background: #fff; color: #18181b; border-bottom-left-radius: 5px; border: 1px solid #e4e4e7; }
      .mp-voice-txt {
        margin-top: 4px; padding: 6px 10px; border-radius: 10px; background: #fff;
        border: 1px solid #e4e4e7; font-size: 0.9em; color: #27272a; line-height: 1.45;
      }
      .mp-media-card {
        width: 176px; min-height: 108px; border-radius: 14px; padding: 12px; cursor: pointer;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; gap: 6px; background: #fff;
        border: 1.5px solid #27272a; color: #18181b;
      }
      .mp-media-card.video { background: #18181b; color: #fafafa; border-color: #18181b; }
      .mp-media-card.flipped { background: #fafafa; color: #18181b; border-style: dashed; align-items: flex-start; text-align: left; }
      .mp-file-card {
        width: 210px; padding: 10px 12px; border-radius: 14px; background: #fff;
        border: 1px solid #d4d4d8; color: #18181b; display: flex; align-items: center; gap: 10px; cursor: pointer;
      }
      .mp-file-ico {
        width: 38px; height: 38px; border-radius: 9px; background: #18181b; color: #fff;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .mp-transfer-card {
        width: 214px; border-radius: 14px; overflow: hidden; background: #27272a; color: #fff; border: 1px solid #3f3f46; cursor: pointer;
      }
      .mp-transfer-card.done { opacity: .76; }
      .mp-transfer-top { padding: 11px 13px; display: flex; align-items: center; gap: 10px; }
      .mp-transfer-bot { padding: 5px 13px; background: rgba(255,255,255,.08); font-size: 10.5px; opacity: .9; display: flex; justify-content: space-between; align-items: center; }
      .mp-rp-card {
        width: 214px; border-radius: 14px; overflow: hidden; background: linear-gradient(135deg, #b91c1c, #991b1b); color: #fff; border: 1px solid rgba(255,255,255,.2); cursor: pointer;
      }
      .mp-rp-card.done { opacity: .78; background: linear-gradient(135deg, #dc2626, #b91c1c); }
      .mp-rp-top { padding: 12px 13px; display: flex; align-items: center; gap: 10px; }
      .mp-rp-ico {
        width: 36px; height: 36px; border-radius: 8px; background: #fde047; color: #b91c1c;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-weight: 800;
      }
      .mp-rp-bot { padding: 4px 13px; background: rgba(0,0,0,.15); font-size: 10px; color: rgba(255,255,255,.88); display: flex; justify-content: space-between; }
      .mp-inspect-card {
        width: 214px; border-radius: 16px; padding: 12px; background: #18181b; color: #fff;
        border: 1px solid #3f3f46; cursor: pointer; display: flex; flex-direction: column; gap: 8px;
      }
      /* 第 2 条：猜拳与骰子气泡样式 */
      .mp-game-bub {
        display: inline-flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 10px 16px; border-radius: 16px; background: #fff; border: 1.5px solid #e4e4e7;
        min-width: 84px; text-align: center; gap: 3px; cursor: pointer;
      }
      .mp-msg-img { max-width: 165px; max-height: 185px; border-radius: 12px; display: block; object-fit: cover; }
      .mp-msg-sys { font-size: 11px; color: #71717a; padding: 4px 10px; background: #e4e4e7; border-radius: 10px; text-align: center; cursor: pointer; }
      .mp-msg-meta { display: flex; gap: 8px; align-items: center; margin-top: 2px; font-size: 10px; color: #a1a1aa; padding: 0 4px; }
      .mp-msg-act { background: none; border: none; color: #71717a; font-size: 10px; cursor: pointer; padding: 0; }
      .mp-msg-act:hover { color: #18181b; }
      .mp-quote-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 6px 12px; background: #e4e4e7; border-top: 1px solid #d4d4d8; font-size: 11.5px; color: #27272a;
      }
      .mp-inputbar {
        display: flex; align-items: center; gap: 4px; padding: 7px 8px;
        background: #f9f9fb; border-top: 1px solid #e4e4e7; flex-shrink: 0;
      }
      .mp-field {
        flex: 1; height: 32px; max-height: 76px; padding: 6px 11px; border-radius: 16px;
        border: 1px solid #d4d4d8; background: #fff; font-size: 12.5px; line-height: 18px;
        font-family: inherit; color: #18181b; outline: none; resize: none; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      }
      .mp-field::placeholder { font-size: 11.5px; color: #a1a1aa; }
      .mp-sendbtn {
        width: 30px; height: 30px; border-radius: 50%; border: none; background: #18181b; color: #fff;
        display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0;
      }
      .mp-drawer {
        background: #f9f9fb; border-top: 1px solid #e4e4e7; padding: 12px 14px; flex-shrink: 0;
        max-height: 230px; overflow-y: auto;
      }
      .mp-plus-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
      .mp-plus-item { display: flex; flex-direction: column; align-items: center; gap: 5px; cursor: pointer; font-size: 11px; color: #3f3f46; }
      .mp-plus-box {
        width: 46px; height: 46px; border-radius: 13px; background: #fff; border: 1px solid #e4e4e7;
        display: flex; align-items: center; justify-content: center; color: #18181b;
      }
      /* 第 3 条：严格对齐表情包网格，固定宽高正方形卡片 */
      .mp-stk-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 8px; min-height: 96px; }
      .mp-stk-empty {
        grid-column: 1 / -1; display: flex; align-items: center; justify-content: center;
        text-align: center; color: #a1a1aa; font-size: 12px; min-height: 92px; width: 100%;
      }
      .mp-stk-item { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; min-width: 0; }
      .mp-stk-img {
        width: 64px; height: 64px; border-radius: 12px; background: #fff; overflow: hidden;
        border: 1px solid #e4e4e7; display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 4px;
      }
      .mp-stk-img img { width: 100%; height: 100%; object-fit: contain; display: block; }
      .mp-stk-del {
        position: absolute; top: -4px; right: 4px; width: 18px; height: 18px; border-radius: 50%;
        background: #dc2626; color: #fff; border: none; font-size: 11px; cursor: pointer;
        display: flex; align-items: center; justify-content: center; z-index: 3;
      }
      .mp-stk-edit {
        position: absolute; top: -4px; left: 4px; width: 18px; height: 18px; border-radius: 50%;
        background: #18181b; color: #fff; border: none; font-size: 10px; cursor: pointer;
        display: flex; align-items: center; justify-content: center; z-index: 3;
      }
      .mp-obs-bar {
        padding: 10px 14px; background: #f4f4f5; border-top: 1px solid #e4e4e7;
        display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: #3f3f46; flex-shrink: 0;
      }
      .mp-sprite-float {
        position: absolute; z-index: 26; width: 48px; height: 48px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center; color: #fff; cursor: grab;
        touch-action: none; box-shadow: 0 6px 18px rgba(0,0,0,.22);
        transition: transform .18s cubic-bezier(.34,1.56,.64,1);
      }
      .mp-sprite-float.pop { transform: scale(1.22); }
      .mp-sprite-float img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; pointer-events: none; }
      .mp-sprite-tip {
        position: absolute; bottom: 54px; left: 50%; transform: translateX(-50%);
        background: rgba(24,24,27,.9); color: #fff; font-size: 11px; padding: 4px 9px;
        border-radius: 10px; white-space: nowrap; pointer-events: none;
      }
      .mp-group { margin: 10px 14px; background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid #ececef; }
      .mp-group-title { margin: 12px 20px 5px; font-size: 11.5px; color: #71717a; font-weight: 600; }
      .mp-cell {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 11px 14px; border-bottom: 1px solid #f4f4f5; font-size: 1em; color: #18181b;
      }
      .mp-cell:last-child { border-bottom: none; }
      .mp-cell-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .mp-cell-ico {
        width: 28px; height: 28px; border-radius: 7px; background: #18181b; color: #fff;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .mp-input, .mp-select {
        width: 100%; padding: 9px 11px; border-radius: 10px; border: 1px solid #d4d4d8;
        background: #f9f9fb; font-size: 13px; color: #18181b; font-family: inherit; outline: none;
      }
      .mp-textarea {
        width: 100%; padding: 9px 11px; border-radius: 10px; border: 1px solid #d4d4d8;
        background: #f9f9fb; font-size: 13px; color: #18181b; font-family: inherit; outline: none; resize: vertical; min-height: 72px;
      }
      .mp-btn {
        width: 100%; padding: 10px 14px; border-radius: 11px; border: none; background: #18181b;
        color: #fff; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit; white-space: nowrap;
      }
      .mp-btn.sec { background: #e4e4e7; color: #18181b; }
      .mp-btn.danger { background: #dc2626; color: #fff; }
      .mp-btn.sm { width: auto; padding: 6px 10px; font-size: 12px; border-radius: 8px; flex-shrink: 0; }
      .mp-switch { position: relative; width: 44px; height: 26px; flex-shrink: 0; display: inline-block; }
      .mp-switch input { opacity: 0; width: 0; height: 0; }
      .mp-slider { position: absolute; inset: 0; border-radius: 26px; background: #d4d4d8; transition: .2s; cursor: pointer; }
      .mp-slider:before {
        content: ""; position: absolute; width: 22px; height: 22px; left: 2px; top: 2px;
        border-radius: 50%; background: #fff; transition: .2s;
      }
      .mp-switch input:checked + .mp-slider { background: #18181b; }
      .mp-switch input:checked + .mp-slider:before { transform: translateX(18px); }
      .mp-lockscreen {
        position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column;
        align-items: center; justify-content: space-between; color: #fff; padding: 86px 24px 30px;
      }
      .mp-lock-center {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        width: 100%; margin-top: 38px;
      }
      .mp-slide-track {
        position: relative; width: 240px; height: 48px; border-radius: 24px;
        display: flex; align-items: center; justify-content: center;
        overflow: hidden; cursor: pointer; touch-action: none;
      }
      .mp-slide-text { font-size: 13.5px; font-weight: 500; color: rgba(255,255,255,.9); letter-spacing: .5px; pointer-events: none; }
      .mp-slide-knob {
        position: absolute; left: 4px; top: 4px; width: 40px; height: 38px; border-radius: 20px;
        background: #fff; color: #18181b; display: flex; align-items: center; justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,.25); cursor: grab;
      }
      .mp-lock-dots {
        display: flex; align-items: center; justify-content: center; gap: 16px;
        margin: 18px auto 28px; width: 100%;
      }
      .mp-lock-dot { width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,.85); }
      .mp-lock-dot.filled { background: #fff; }
      .mp-keypad { display: grid; grid-template-columns: repeat(3, 64px); gap: 15px 20px; justify-content: center; margin: 0 auto; }
      .mp-key {
        width: 64px; height: 64px; border-radius: 50%;
        position: relative; overflow: hidden;
        background:
          radial-gradient(115% 115% at 22% 16%, rgba(255,255,255,.46) 0%, rgba(255,255,255,.10) 46%, rgba(255,255,255,.03) 72%, rgba(255,255,255,.26) 100%);
        backdrop-filter: blur(22px) saturate(230%) contrast(114%) brightness(106%);
        -webkit-backdrop-filter: blur(22px) saturate(230%) contrast(114%) brightness(106%);
        border: 1px solid rgba(255,255,255,.48);
        box-shadow:
          0 12px 28px -4px rgba(0,0,0,.32),
          0 2px 6px rgba(0,0,0,.14),
          inset 0 1.8px 1.2px rgba(255,255,255,.92),
          inset 0 -2px 3px rgba(255,255,255,.32),
          inset 2.2px 0 3.5px rgba(255,255,255,.28),
          inset -2.2px 0 3.5px rgba(255,255,255,.18);
        color: #fff; font-size: 25px; font-weight: 400;
        text-shadow: 0 1px 4px rgba(0,0,0,.28);
        cursor: pointer;
        display: flex; align-items: center; justify-content: center; padding: 0;
        transition: transform .32s cubic-bezier(.22, 1.45, .36, 1), box-shadow .24s ease, background .24s ease;
      }
      .mp-key::before {
        content: ""; position: absolute; inset: 1px; border-radius: 50%;
        background: linear-gradient(135deg, rgba(255,255,255,.55) 0%, transparent 38%, transparent 68%, rgba(255,255,255,.28) 100%);
        pointer-events: none; opacity: .75;
      }
      .mp-key:active {
        transform: scale(0.91);
        background:
          radial-gradient(110% 110% at 50% 50%, rgba(255,255,255,.58) 0%, rgba(255,255,255,.24) 62%, rgba(255,255,255,.42) 100%);
        box-shadow:
          0 4px 12px rgba(0,0,0,.22),
          inset 0 2px 3px rgba(255,255,255,.98),
          inset 0 -2px 4px rgba(255,255,255,.55);
      }
      .mp-lock-footer {
        width: 100%; padding: 0 18px; display: flex; justify-content: space-between; align-items: center;
        font-size: 13px; color: #fff; opacity: .92; margin-top: 12px;
      }
      .mp-lock-footbtn { background: none; border: none; color: #fff; font-size: 13px; cursor: pointer; padding: 6px 8px; }
      .mp-modal-mask {
        position: absolute; inset: 0; z-index: 40; background: rgba(0,0,0,.44);
        display: flex; align-items: flex-end; justify-content: center;
      }
      .mp-modal-sheet {
        width: 100%; max-height: 85%; background: #f4f4f6; border-radius: 22px 22px 0 0;
        padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;
      }
      .mp-card { background: #fff; border-radius: 14px; padding: 14px; margin: 10px 14px; border: 1px solid #ececef; }
      .mp-mom-card { background: #fff; padding: 14px 16px; border-bottom: 1px solid #f0f0f2; }
      .mp-mom-cmt { background: #f4f4f6; border-radius: 8px; padding: 8px 10px; margin-top: 8px; font-size: 0.9em; line-height: 1.55; }
      .mp-mom-cmt-line { padding: 2px 4px; border-radius: 4px; cursor: pointer; }
      .mp-mom-cmt-line:active { background: #e4e4e7; }
      .mp-grid9 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-top: 8px; }
      .mp-grid9-img { width: 100%; aspect-ratio: 1; border-radius: 8px; object-fit: cover; display: block; background: #f4f4f5; }
      .mp-popmenu {
        position: absolute; top: 42px; right: 8px; z-index: 25; width: 140px;
        background: rgba(24,24,27,.94); backdrop-filter: blur(20px); color: #fff;
        border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,.28);
      }
      .mp-popitem {
        padding: 10px 12px; font-size: 12.5px; display: flex; align-items: center; gap: 8px;
        cursor: pointer; border-bottom: 1px solid rgba(255,255,255,.1);
      }
      .mp-popitem:last-child { border-bottom: none; }
      .mp-ann-bar {
        background: #fff; border-bottom: 1px solid #ececef; padding: 7px 14px;
        font-size: 12px; color: #27272a; cursor: pointer; flex-shrink: 0;
      }
      .mp-uno-bar {
        background: linear-gradient(135deg, #18181b, #27272a); color: #fff;
        padding: 8px 12px; font-size: 11.5px; flex-shrink: 0; border-bottom: 1px solid rgba(255,255,255,.15);
      }
      .mp-uno-card {
        display: inline-block; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 700;
        margin: 2px 3px 2px 0; cursor: pointer; border: 1.5px solid rgba(255,255,255,.7); color: #fff;
      }
      .mp-inspect-pip {
        position: absolute; right: 12px; top: 56px; z-index: 35;
        background: rgba(24,24,27,.92); color: #fff; padding: 8px 12px; border-radius: 16px;
        font-size: 11.5px; font-weight: 600; display: flex; align-items: center; gap: 6px;
        box-shadow: 0 8px 24px rgba(0,0,0,.35); cursor: pointer; border: 1px solid rgba(255,255,255,.25);
      }
      .mp-lock-liquid-time {
        font-size: 94px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -1.5px;
        white-space: nowrap;
        display: inline-block;
        transform: scale(1.08, 1.26);
        transform-origin: center center;
        font-variant-numeric: tabular-nums;
        background: linear-gradient(180deg, rgba(255,255,255,.52) 0%, rgba(255,255,255,.08) 46%, rgba(255,255,255,.03) 68%, rgba(255,255,255,.38) 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        -webkit-text-stroke: 1.35px rgba(255,255,255,.88);
        filter: drop-shadow(0 1.5px 0 rgba(255,255,255,.65)) drop-shadow(0 12px 26px rgba(0,0,0,.34));
        font-family: "SF Pro Display", -apple-system, BlinkMacSystemFont, "SF Pro Rounded", sans-serif;
      }
      .mp-top-banner {
        position: absolute; top: 46px; left: 12px; right: 12px; z-index: 45;
        padding: 10px 14px; border-radius: 18px;
        background: rgba(24,24,27,.92); color: #fff;
        backdrop-filter: blur(24px) saturate(180%); -webkit-backdrop-filter: blur(24px) saturate(180%);
        box-shadow: 0 12px 32px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.22);
        cursor: pointer; animation: mpBannerIn .24s cubic-bezier(.22,1.35,.36,1);
      }
      .mp-top-banner-global {
        position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 2147483647;
        width: min(340px, 90vw); padding: 10px 14px; border-radius: 18px;
        background: rgba(24,24,27,.92); color: #fff;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
        backdrop-filter: blur(24px) saturate(180%); -webkit-backdrop-filter: blur(24px) saturate(180%);
        box-shadow: 0 14px 36px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.22);
        cursor: pointer; animation: mpGlobalBannerIn .24s cubic-bezier(.22,1.35,.36,1);
      }
      @keyframes mpBannerIn { 0% { transform: translateY(-20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
      @keyframes mpGlobalBannerIn { 0% { transform: translate(-50%, -22px); opacity: 0; } 100% { transform: translate(-50%, 0); opacity: 1; } }
    `;
    D.head.appendChild(styleEl);

    const customStyleEl = D.createElement("style");
    customStyleEl.id = CUSTOM_STYLE_ID;
    D.head.appendChild(customStyleEl);

    const root = D.createElement("div");
    root.id = ROOT_ID;
    D.body.appendChild(root);

    // 第 1 条：应用自定义字体、字号与强力覆盖美化 CSS
    function applyAppearanceVars() {
      const ap = G.appearance || defaultGlobal().appearance;
      root.style.setProperty("--mp-font", (ap.fontSize || 14) + "px");
      root.style.setProperty("--mp-icon", (ap.iconSize || 54) + "px");
      const color = ap.textMode === "day" ? "#18181b" : ap.textMode === "custom" ? (ap.customTextColor || "#ffffff") : "#ffffff";
      root.style.setProperty("--mp-desk-color", color);

      if (ap.customFontFamily && ap.customFontFamily.trim()) {
        root.style.setProperty("--mp-font-family", ap.customFontFamily.trim() + ", -apple-system, BlinkMacSystemFont, sans-serif");
      } else {
        root.style.setProperty("--mp-font-family", '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif');
      }

      let cssOut = "";
      if (ap.customFontUrl && ap.customFontUrl.trim()) {
        const u = ap.customFontUrl.trim();
        if (u.endsWith(".css") || u.includes("fonts.googleapis.com")) {
          cssOut += "@import url('" + u.replace(/'/g, "") + "');\n";
        } else {
          const fam = (ap.customFontFamily && ap.customFontFamily.trim()) || "MPUserCustomFont";
          cssOut += "@font-face { font-family: '" + fam.replace(/'/g, "") + "'; src: url('" + u.replace(/'/g, "") + "'); font-display: swap; }\n";
          if (!ap.customFontFamily) {
            root.style.setProperty("--mp-font-family", "'" + fam.replace(/'/g, "") + "', -apple-system, sans-serif");
          }
        }
      }
      if (ap.customCSS && ap.customCSS.trim()) {
        cssOut += "\n/* 用户自定义美化覆盖 CSS */\n" + ap.customCSS;
      }
      if (customStyleEl.textContent !== cssOut) {
        customStyleEl.textContent = cssOut;
      }
    }

    function getLockWallpaperCSS() {
      if (G.customLockWpUrl) return "url('" + G.customLockWpUrl.replace(/'/g, "") + "') center/cover no-repeat";
      const wp = WALLPAPERS.find((w) => w.id === G.lockWallpaper) || WALLPAPERS[5];
      return wp.css;
    }

    function getHomeWallpaperCSS() {
      if (G.customHomeWpUrl) return "url('" + G.customHomeWpUrl.replace(/'/g, "") + "') center/cover no-repeat";
      const wp = WALLPAPERS.find((w) => w.id === G.homeWallpaper) || WALLPAPERS[1];
      return wp.css;
    }

        function getConvMeta(convId) {
      const grp = C.groups.find((g) => g.id === convId);
      if (grp) {
        return {
          id: grp.id,
          isGroup: true,
          name: grp.name,
          remark: "",
          avatar: grp.avatar || "",
          pinned: !!grp.pinned,
          lastActive: grp.lastActive || 0,
          observerOnly: grp.includeUser === false,
          members: grp.members || [],
          owner: grp.owner || "",
          admins: grp.admins || [],
          muted: grp.muted || [],
          announcement: grp.announcement || "",
          todos: grp.todos || []
        };
      }
      const ct = C.contacts.find((c) => c.id === convId);
      if (ct) {
        return {
          id: ct.id,
          isGroup: false,
          name: ct.name,
          nickname: ct.nickname || "",
          remark: ct.remark,
          onlineStatus: ct.onlineStatus || "在线",
          avatar: ct.avatar,
          persona: ct.persona,
          groupId: ct.groupId || "",
          pinned: !!ct.pinned,
          lastActive: ct.lastActive || 0,
          observerOnly: false,
          blockedByUser: !!ct.blockedByUser,
          blockedByAI: !!ct.blockedByAI,
          deletedByUser: !!ct.deletedByUser,
          deletedByAI: !!ct.deletedByAI
        };
      }
      return null;
    }

    function getConvSet(convId) {
      if (!C.convSettings[convId]) {
        C.convSettings[convId] = {
          note: "",
          stDepth: typeof G.gen.historyDepth === "number" ? G.gen.historyDepth : 12,
          chatDepth: typeof G.gen.chatHistoryDepth === "number" ? G.gen.chatHistoryDepth : 100,
          autoMsg: false,
          intervalVal: 30,
          intervalUnit: "min",
          lastTriggerTs: Date.now()
        };
      }
      if (typeof C.convSettings[convId].stDepth !== "number") {
        C.convSettings[convId].stDepth = typeof G.gen.historyDepth === "number" ? G.gen.historyDepth : 12;
      }
      if (typeof C.convSettings[convId].chatDepth !== "number") {
        C.convSettings[convId].chatDepth = typeof G.gen.chatHistoryDepth === "number" ? G.gen.chatHistoryDepth : 100;
      }
      return C.convSettings[convId];
    }

    function totalChatUnreadOnly() {
      const validIds = C.contacts.map((c) => c.id).concat(C.groups.map((g) => g.id));
      let sum = 0;
      Object.keys(C.unread || {}).forEach((k) => {
        if (validIds.includes(k)) sum += C.unread[k] || 0;
        else delete C.unread[k];
      });
      return sum;
    }

    function totalDiscoverUnread() {
      return (C.momentsUnread || 0) + (C.reviewUnread || 0);
    }

    function isUserGroupManager(grp) {
      if (!grp) return false;
      const uName = getUserDisplayName();
      return grp.owner === uName || (Array.isArray(grp.admins) && grp.admins.includes(uName));
    }

    function totalPendingGroupReqsForUser() {
      return (C.groupRequests || []).filter((r) => {
        if (!r || r.status !== "pending") return false;
        const grp = C.groups.find((g) => g.id === r.groupId || g.name === r.groupName);
        return grp && isUserGroupManager(grp);
      }).length;
    }

    function totalPendingFriendReqs() {
      return (C.friendRequests || []).filter((r) => r && r.status === "pending").length + totalPendingGroupReqsForUser();
    }

    function totalUnread() {
      return totalChatUnreadOnly() + totalDiscoverUnread() + totalPendingFriendReqs();
    }

    function totalSmsUnread() {
      const validKeys = (C.smsThreads || []).map((t) => t.id);
      let sum = 0;
      Object.keys(C.smsUnread || {}).forEach((k) => {
        if (validKeys.indexOf(k) !== -1) sum += C.smsUnread[k] || 0;
        else delete C.smsUnread[k];
      });
      return sum;
    }

    function getOrCreateSmsThread(charId, peerPhone, myPhone) {
      const myPh = String(myPhone || C.userProfile.currentSmsPhone || C.userProfile.mainPhone || "138-0013-8000").trim();
      if (!Array.isArray(C.smsThreads)) C.smsThreads = [];
      let thr = C.smsThreads.find((t) => {
        if (charId) return t.charId === charId && t.myPhone === myPh;
        return !t.charId && t.peerPhone === peerPhone && t.myPhone === myPh;
      });
      if (!thr) {
        const cleanMy = myPh.replace(/[^0-9a-zA-Z]/g, "");
        const tid = charId ? ("sthr_" + charId + "_" + cleanMy) : ("unk_" + String(peerPhone || "").replace(/[^0-9a-zA-Z]/g, "") + "_" + cleanMy);
        thr = { id: tid, charId: charId || "", peerPhone: peerPhone || "", myPhone: myPh, ts: nowFullStr() };
        C.smsThreads.unshift(thr);
      } else {
        thr.ts = nowFullStr();
      }
      return thr;
    }

    function bumpStats(convId) {
      if (!C.stats[convId]) C.stats[convId] = { count: 0, streak: 0, lastDate: "" };
      const st = C.stats[convId];
      st.count += 1;
      const td = todayKey();
      if (st.lastDate !== td) {
        if (st.lastDate) {
          const diff = Math.round((new Date(td + "T00:00:00") - new Date(st.lastDate + "T00:00:00")) / 86400000);
          st.streak = diff === 1 ? st.streak + 1 : 1;
        } else st.streak = 1;
        st.lastDate = td;
      }
    }

    function adjustWallet(delta) {
      const cur = parseFloat(C.userProfile.wallet) || 0;
      C.userProfile.wallet = Math.max(0, cur + delta).toFixed(2);
    }

    function pushMsg(convId, msgObj) {
      if (!C.messages[convId]) C.messages[convId] = [];
      const ct = C.contacts.find((c) => c.id === convId);
      const grp = C.groups.find((g) => g.id === convId);
      const nowTs = Date.now();
      if (ct) ct.lastActive = nowTs;
      if (grp) {
        grp.lastActive = nowTs;
        if (msgObj && msgObj.role !== "sys") {
          const senderNm = msgObj.role === "user" ? getUserDisplayName() : (msgObj.sender || "群友");
          addGroupActivityExp(grp, senderNm, msgObj.c || "");
        }
      }

      const isBlocked = ct && (ct.blockedByUser || ct.blockedByAI);
      const item = Object.assign({
        id: uid("m"),
        ts: nowFullStr(),
        t: "text",
        c: "",
        src: "",
        amount: "",
        targetReceiver: "",
        status: "pending",
        rpMode: "lucky",
        rpCount: 1,
        rpRemaining: 0,
        rpClaims: [],
        ipId: "",
        fileName: "",
        fileSize: "",
        fileContent: "",
        inspectId: "",
        accepted: false,
        quote: null,
        recalled: false,
        blocked: !!isBlocked
      }, msgObj);
      C.messages[convId].push(item);
      bumpStats(convId);
      if (UI.view !== "chat" || UI.activeConvId !== convId) {
        if (item.role === "assistant") C.unread[convId] = (C.unread[convId] || 0) + 1;
      }
      saveChatState();
      return item;
    }

    function pushSms(threadOrCharId, smsObj) {
      const mainPh = C.userProfile.mainPhone || "138-0013-8000";
      const curPh = C.userProfile.currentSmsPhone || mainPh;
      let thr = (C.smsThreads || []).find((t) => t.id === threadOrCharId);
      if (!thr) {
        const ct = C.contacts.find((c) => c.id === threadOrCharId || c.name === threadOrCharId || c.remark === threadOrCharId);
        if (ct) {
          const existThr = (C.smsThreads || []).find((t) => t.charId === ct.id && t.myPhone === curPh) ||
                           (C.smsThreads || []).find((t) => t.charId === ct.id);
          thr = existThr || getOrCreateSmsThread(ct.id, "", smsObj.role === "assistant" ? mainPh : curPh);
        } else {
          thr = getOrCreateSmsThread("", threadOrCharId, curPh);
        }
      }
      thr.ts = nowFullStr();
      const tid = thr.id;
      if (!C.smsMessages[tid]) C.smsMessages[tid] = [];
      const fixedPhone = smsObj.phone || (smsObj.role === "user" ? thr.myPhone : (thr.peerPhone || thr.charId));
      const item = Object.assign({
        id: uid("sms"),
        ts: nowFullStr(),
        role: "user",
        sender: "",
        phone: fixedPhone,
        c: "",
        recalled: false
      }, smsObj, { phone: fixedPhone });
      C.smsMessages[tid].push(item);
      if (UI.view !== "sms_chat" || UI.activeConvId !== tid) {
        if (item.role === "assistant") C.smsUnread[tid] = (C.smsUnread[tid] || 0) + 1;
      } else {
        C.smsUnread[tid] = 0;
      }
      saveChatState();
      return item;
    }

    function ensureUnknownSmsPeer(phoneStr, myPhoneStr) {
      const ph = String(phoneStr || "").trim() || ("170-" + Math.floor(1000 + Math.random() * 9000) + "-" + Math.floor(1000 + Math.random() * 9000));
      return getOrCreateSmsThread("", ph, myPhoneStr || C.userProfile.currentSmsPhone || C.userProfile.mainPhone);
    }

    async function requestShoppingGenerate(onlyPlatformKey, searchKw) {
      if (UI.shopBusy) return;
      UI.shopBusy = true;
      render();
      try {
        let sys = "";
        if (onlyPlatformKey && searchKw) {
          const meta = Object.values(SHOP_APPS_META).find((m) => m.key === onlyPlatformKey) || { lbl: "商城", desc: "" };
          sys =
            "你是独立的「" + meta.lbl + "」商品数据生成器（本请求不附带任何剧情与角色记忆）。\n" +
            "平台调性：" + meta.desc + "。\n" +
            "请围绕搜索关键词【" + searchKw + "】，一次性生成不少于 50 条符合「" + meta.lbl + "」风格特征的商品！\n" +
            "每条商品必须包含：t(商品名)、p(价格数字或字符串)、d(画面伪图片描述，15~35字)、r(网友真实/搞笑/抽象评价，15~40字)。\n" +
            '严格只输出一个 JSON 对象：{"items":[{"t":"商品名","p":"19.9","d":"画面描述","r":"网友神评"}]}';
          const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "立即生成 50 条关于「" + searchKw + "」的商品 JSON。" }], "购物搜索·" + meta.lbl);
          const obj = parseJSONSafe(raw);
          const arr = (obj && Array.isArray(obj.items)) ? obj.items : [];
          if (!arr.length) throw new Error("未解析出商品列表");
          C.shopData[onlyPlatformKey] = arr.map((x) => ({
            id: uid("sp"),
            platform: onlyPlatformKey,
            title: String(x.t || x.title || "商品"),
            price: cleanPriceStr(x.p || x.price || "9.90"),
            imgDesc: String(x.d || x.imgDesc || "商品展示图"),
            review: String(x.r || x.review || "好评！")
          })).concat(C.shopData[onlyPlatformKey] || []);
          saveChatState();
          showToast("已围绕「" + searchKw + "」生成 " + arr.length + " 件商品！");
        } else {
          sys =
            "你是独立的五合一电商宇宙数据生成器（不读取任何外部聊天或角色记忆）。\n" +
            "请一次性为以下 5 个购物 App 生成商品列表，**每个 App 内部尽可能生成 50 条商品**（紧凑输出以确保全部生成）：\n" +
            "1. meituan（美团）：餐饮外卖为主，兼顾超市百货、生活小商品、鲜花绿植、急用药品。\n" +
            "2. pdd（拼多多）：价格全场最便宜（几毛到几十块），网友评价最抽象搞笑神评，商品有正常日用也有极度猎奇沙雕的，也有较为心酸的。\n" +
            "3. taobao（淘宝）：中端价位，服饰箱包、周边百货，物品较为正常丰富。\n" +
            "4. jd（京东）：最官方正规，数码家电、高端百货，价格略高，评价客观严谨。\n" +
            "5. xianyu（闲鱼）：二手闲置啥都卖、啥都敢挂！不仅有二手物品，还有奇葩技能、代吵架、甚至把室友/同学/整座学校挂上去卖的抽象帖子，也有些黑货，总之就是中国黑市。\n" +
            "每项格式：{\"t\":\"商品名\",\"p\":\"价格\",\"d\":\"伪图片画面描述\",\"r\":\"网友评价/买家留言\"}\n" +
            '请严格只输出一个 JSON 对象：{"meituan":[...],"pdd":[...],"taobao":[...],"jd":[...],"xianyu":[...]}';
          const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "请生成五大购物 App 的商品数据（每个平台50条）。" }], "五合一商城刷新");
          const obj = parseJSONSafe(raw);
          if (!obj) throw new Error("JSON 解析失败");
          let totalCount = 0;
          ["meituan", "pdd", "taobao", "jd", "xianyu"].forEach((k) => {
            if (Array.isArray(obj[k]) && obj[k].length) {
              const mapped = obj[k].map((x) => ({
                id: uid("sp"),
                platform: k,
                title: String(x.t || x.title || "未命名商品"),
                price: cleanPriceStr(x.p || x.price || "9.90"),
                imgDesc: String(x.d || x.imgDesc || "商品实拍图"),
                review: String(x.r || x.review || "默认好评")
              }));
              const userCustom = (C.shopData[k] || []).filter((it) => it.isUserUpload);
              C.shopData[k] = userCustom.concat(mapped);
              totalCount += mapped.length;
            }
          });
          saveChatState();
          showToast("五大商城同步更新完成，共刷新 " + totalCount + " 件商品！");
        }
      } catch (e) {
        showToast("商品生成失败：" + (e.message || e), true);
      } finally {
        UI.shopBusy = false;
        render();
      }
    }

    function claimRedPacket(convId, msgId, claimerName) {
      const msgs = C.messages[convId] || [];
      const m = msgs.find((x) => x.id === msgId && x.t === "redpacket");
      if (!m) return null;
      if (!Array.isArray(m.rpClaims)) m.rpClaims = [];
      if (m.rpClaims.some((x) => x.name === claimerName)) return null;
      const totalCnt = Math.max(1, parseInt(m.rpCount, 10) || 1);
      if (m.rpClaims.length >= totalCnt) return null;

      let getAmt = 0;
      const remainCnt = totalCnt - m.rpClaims.length;
      if (m.rpMode === "fixed") {
        getAmt = parseFloat(m.perAmount || m.amount) || 1;
      } else {
        const remMoney = typeof m.rpRemaining === "number" ? m.rpRemaining : (parseFloat(m.amount) || 0);
        if (remainCnt <= 1) {
          getAmt = Math.max(0.01, Math.round(remMoney * 100) / 100);
        } else {
          const maxCan = (remMoney / remainCnt) * 2;
          getAmt = Math.max(0.01, Math.round(Math.random() * maxCan * 100) / 100);
          if (remMoney - getAmt < (remainCnt - 1) * 0.01) {
            getAmt = Math.max(0.01, Math.round((remMoney - (remainCnt - 1) * 0.01) * 100) / 100);
          }
        }
        m.rpRemaining = Math.max(0, Math.round((remMoney - getAmt) * 100) / 100);
      }

      const amtStr = getAmt.toFixed(2);
      m.rpClaims.push({ name: claimerName, amount: amtStr, ts: nowFullStr() });
      if (claimerName === getUserDisplayName()) {
        adjustWallet(getAmt);
      }
      if (m.rpClaims.length >= totalCnt) m.status = "accepted";
      pushMsg(convId, { role: "sys", c: claimerName + " 领取了 " + (m.sender || "发包人") + " 的红包 ￥" + amtStr });
      saveChatState();
      return amtStr;
    }

    function collectMemoryInfo(triggerText, convId) {
      const t = (triggerText || "").toLowerCase();
      const prio = [];
      const normal = [];
      const ct = C.contacts.find((c) => c.id === convId);
      const grp = C.groups.find((g) => g.id === convId);

      (C.memories || []).forEach((m) => {
        if (!m || !m.content) return;
        const hasCharLinks = Array.isArray(m.linkedCharIds) && m.linkedCharIds.length > 0;
        const hasGroupLinks = Array.isArray(m.linkedGroupIds) && m.linkedGroupIds.length > 0;
        if (hasCharLinks || hasGroupLinks) {
          let matched = false;
          if (convId && hasCharLinks && m.linkedCharIds.includes(convId)) matched = true;
          if (ct && ct.groupId && hasGroupLinks && m.linkedGroupIds.includes(ct.groupId)) matched = true;
          if (grp && hasGroupLinks) {
            const grpMemInCg = C.contacts.some((c) => isCharInGroup(c, grp) && c.groupId && m.linkedGroupIds.includes(ct.groupId));
            if (grpMemInCg) matched = true;
          }
          if (!matched) return;
        }
        if (m.type === "priority") prio.push(m.content);
        else if (m.type === "always") normal.push(m.content);
        else if (m.type === "keyword" && (m.keywords || []).some((k) => k && t.includes(k.toLowerCase()))) normal.push(m.content);
      });
      return { prio: prio.join("\n\n"), normal: normal.join("\n\n") };
    }

    function parseRegexPattern(rawFind, rawFlags) {
      let pat = String(rawFind || "").trim();
      let flg = String(rawFlags || "").trim();
      if (!pat) return null;
      const m = pat.match(/^\/([\s\S]+)\/([gimsuy]*)$/);
      if (m) {
        pat = m[1];
        if (!flg) flg = m[2] || "g";
      }
      if (!flg) flg = "g";
      if (!flg.includes("g")) flg += "g";
      return { pattern: pat, flags: flg };
    }

    function readSTActiveRegexScripts() {
      const list = [];
      const seen = new Set();
      const pushScript = (r, scopeLabel) => {
        if (!r || !r.findRegex) return;
        const name = String(r.scriptName || r.name || "未命名正则").trim();
        const key = name + "||" + String(r.findRegex) + "||" + String(r.replaceString || "");
        if (seen.has(key)) return;
        seen.add(key);

        const parsed = parseRegexPattern(r.findRegex, r.flags);
        if (!parsed) return;

        const pl = Array.isArray(r.placement) ? r.placement.map((n) => Number(n)) : [];
        let target = "all";
        if (pl.length) {
          const hasUser = pl.includes(1);
          const hasAI = pl.includes(2);
          if (hasUser && !hasAI) target = "user";
          else if (hasAI && !hasUser) target = "ai";
        }
        const activeForPrompt = !r.disabled && !r.markdownOnly;
        list.push({
          id: "streg_" + (r.id || uid("r")),
          name: scopeLabel ? ("[" + scopeLabel + "] " + name) : name,
          findRegex: parsed.pattern,
          flags: parsed.flags,
          replaceString: String(r.replaceString == null ? "" : r.replaceString),
          trimStrings: Array.isArray(r.trimStrings) ? r.trimStrings.slice() : [],
          enabled: activeForPrompt,
          target,
          source: "st"
        });
      };

      try {
        const ctx = getSTContext();
        if (!ctx) return list;
        const globalArr = ctx.extensionSettings && Array.isArray(ctx.extensionSettings.regex) ? ctx.extensionSettings.regex : [];
        globalArr.forEach((r) => pushScript(r, "全局"));

        const ch = Array.isArray(ctx.characters)
          ? (ctx.characters[ctx.characterId] || ctx.characters.find((x) => x && x.name === ctx.name2))
          : null;
        const charExt1 = ch && ch.data && ch.data.extensions && Array.isArray(ch.data.extensions.regex_scripts) ? ch.data.extensions.regex_scripts : [];
        const charExt2 = ch && ch.extensions && Array.isArray(ch.extensions.regex_scripts) ? ch.extensions.regex_scripts : [];
        const chatExt = ctx.chatMetadata && ctx.chatMetadata.extensions && Array.isArray(ctx.chatMetadata.extensions.regex_scripts) ? ctx.chatMetadata.extensions.regex_scripts : [];

        charExt1.forEach((r) => pushScript(r, "角色卡"));
        charExt2.forEach((r) => pushScript(r, "角色卡"));
        chatExt.forEach((r) => pushScript(r, "当前聊天"));
      } catch (_) {}
      return list;
    }

    function syncSTRegexScripts(silent) {
      const synced = readSTActiveRegexScripts();
      const customs = (G.regexScripts || []).filter((r) => r && r.source === "custom");
      G.regexScripts = synced.concat(customs);
      G.regexInitialized = true;
      saveGlobal();
      if (!silent) {
        const onCnt = synced.filter((r) => r.enabled).length;
        showToast("已同步酒馆正则 " + synced.length + " 条（已启用 " + onCnt + " 条）");
      }
      return synced.length;
    }

    function ensureRegexSynced() {
      if (!Array.isArray(G.regexScripts)) G.regexScripts = [];
      if (!G.regexInitialized) {
        syncSTRegexScripts(true);
      }
    }

    function applyMetaRegexToText(text, role) {
      let out = String(text == null ? "" : text);
      if (!out) return "";
      const scripts = G.regexScripts || [];
      for (let i = 0; i < scripts.length; i++) {
        const r = scripts[i];
        if (!r || !r.enabled || !r.findRegex) continue;
        if (r.target === "user" && role !== "user") continue;
        if (r.target === "ai" && role !== "assistant") continue;
        try {
          const parsed = parseRegexPattern(r.findRegex, r.flags);
          if (!parsed) continue;
          const re = new RegExp(parsed.pattern, parsed.flags);
          const rep = String(r.replaceString == null ? "" : r.replaceString);
          out = out.replace(re, function () {
            const matchStr = arguments[0];
            let trimmed = matchStr;
            if (Array.isArray(r.trimStrings) && r.trimStrings.length) {
              r.trimStrings.forEach((ts) => {
                if (ts) trimmed = trimmed.split(String(ts)).join("");
              });
            }
            if (rep.includes("{{match}}")) {
              return rep.split("{{match}}").join(trimmed);
            }
            return rep.replace(/\$&/g, trimmed).replace(/\$(\d+)/g, (_, idx) => {
              const gVal = arguments[parseInt(idx, 10)];
              return gVal == null ? "" : gVal;
            });
          });
        } catch (_) {}
      }
      return out.replace(/\n{3,}/g, "\n\n").trim();
    }

    function collectSTHistory(limit, convId) {
      ensureRegexSynced();
      const cs = convId ? getConvSet(convId) : null;
      const rawD = typeof limit === "number" ? limit : (cs && typeof cs.stDepth === "number" ? cs.stDepth : Number(G.gen.historyDepth));
      const depth = isNaN(rawD) ? 12 : rawD;
      if (depth <= 0) return [];
      try {
        const ctx = getSTContext();
        if (!ctx || !Array.isArray(ctx.chat)) return [];
        const valid = [];
        ctx.chat.forEach((m, idx) => {
          if (!m.is_system) {
            const role = m.is_user ? "user" : "assistant";
            const cleaned = applyMetaRegexToText(m.mes || "", role);
            if (cleaned) {
              valid.push({
                floor: idx + 1,
                role,
                name: m.name || (m.is_user ? getUserDisplayName() : "角色"),
                content: cleaned
              });
            }
          }
        });
        return valid.slice(-depth);
      } catch (_) { return []; }
    }

    function stripThink(s) {
      return String(s || "")
        .replace(/<cot[\s\S]*?<\/cot>/gi, "")
        .replace(/<think[\s\S]*?<\/think>/gi, "")
        .replace(/<thinking[\s\S]*?<\/thinking>/gi, "")
        .trim();
    }

    function parseJSONSafe(raw) {
      let s = stripThink(raw)
        .replace(/^\x60{3}json\s*/i, "")
        .replace(/^\x60{3}\s*/, "")
        .replace(/\s*\x60{3}$/, "")
        .trim();
      try { return JSON.parse(s); } catch (_) {}

      const repairFullWidthJson = (str) => {
        return str
          .replace(/｛/g, "{")
          .replace(/｝/g, "}")
          .replace(/［/g, "[")
          .replace(/］/g, "]")
          .replace(/[“”]/g, '"')
          .replace(/['’]\s*([a-zA-Z0-9_]+)\s*["”'’]\s*[：:]/g, '"$1":')
          .replace(/["“]\s*([a-zA-Z0-9_]+)\s*['’]\s*[：:]/g, '"$1":')
          .replace(/"\s*([a-zA-Z0-9_]+)\s*"\s*：/g, '"$1":')
          .replace(/([{\[,]\s*)'([a-zA-Z0-9_]+)'\s*:/g, '$1"$2":')
          .replace(/，\s*"/g, ',"')
          .replace(/，\s*{/g, ",{")
          .replace(/,\s*([}\]])/g, "$1");
      };

      const fixedAll = repairFullWidthJson(s);
      try { return JSON.parse(fixedAll); } catch (_) {}

      const a = fixedAll.indexOf("{"), b = fixedAll.lastIndexOf("}");
      if (a !== -1 && b > a) {
        const blk = fixedAll.slice(a, b + 1);
        try { return JSON.parse(blk); } catch (_) {}
      }

      const lineRegex = /[\[［]\d{4}\.\d{2}\.\d{2}\s+\d{2}:\d{2}[\]］J]\s*([^：:]+)[：:]\s*(.+)/g;
      const parsedLines = [];
      let m;
      while ((m = lineRegex.exec(s)) !== null) {
        parsedLines.push({ sender: m[1].trim(), t: "text", c: m[2].trim() });
      }
      if (parsedLines.length > 0) {
        return { messages: parsedLines };
      }
      return null;
    }

    const _vertexTokenCache = {};

    function pemToArrayBuffer(pem) {
      const b64 = String(pem || "")
        .replace(/-----BEGIN PRIVATE KEY-----/g, "")
        .replace(/-----END PRIVATE KEY-----/g, "")
        .replace(/\s+/g, "");
      const bin = PW.atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    }

    function strToBase64Url(str) {
      const bytes = new TextEncoder().encode(str);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return PW.btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }

    function bufToBase64Url(buf) {
      const bytes = new Uint8Array(buf);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return PW.btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }

    async function resolveVertexAuth(jsonStr, regionStr) {
      let sa;
      try {
        sa = JSON.parse(String(jsonStr || "").trim());
      } catch (_) {
        throw new Error("Google 服务账号 JSON 格式无效，请检查是否完整粘贴");
      }
      if (!sa || !sa.project_id || !sa.client_email || !sa.private_key) {
        throw new Error("服务账号 JSON 缺少 project_id / client_email / private_key 字段");
      }
      const region = String(regionStr || "us-central1").trim() || "us-central1";
      const cacheKey = sa.client_email + "_" + region;
      const nowSec = Math.floor(Date.now() / 1000);
      const cached = _vertexTokenCache[cacheKey];

      let accessToken = "";
      if (cached && cached.token && cached.exp > nowSec + 60) {
        accessToken = cached.token;
      } else {
        if (!W.crypto || !W.crypto.subtle) {
          throw new Error("当前浏览器环境不支持 WebCrypto 加密签名");
        }
        const header = { alg: "RS256", typ: "JWT" };
        const tokenUri = sa.token_uri || "https://oauth2.googleapis.com/token";
        const payload = {
          iss: sa.client_email,
          sub: sa.client_email,
          aud: tokenUri,
          iat: nowSec - 30,
          exp: nowSec + 3500,
          scope: "https://www.googleapis.com/auth/cloud-platform"
        };
        const unsignedJwt = strToBase64Url(JSON.stringify(header)) + "." + strToBase64Url(JSON.stringify(payload));
        const keyBuf = pemToArrayBuffer(sa.private_key);
        const cryptoKey = await W.crypto.subtle.importKey(
          "pkcs8",
          keyBuf,
          { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
          false,
          ["sign"]
        );
        const sigBuf = await W.crypto.subtle.sign(
          "RSASSA-PKCS1-v1_5",
          cryptoKey,
          new TextEncoder().encode(unsignedJwt)
        );
        const assertion = unsignedJwt + "." + bufToBase64Url(sigBuf);

        const resp = await fetch(tokenUri, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + encodeURIComponent(assertion)
        });
        if (!resp.ok) {
          const errTxt = await resp.text().catch(() => "");
          throw new Error("Google OAuth 鉴权失败 HTTP " + resp.status + " " + errTxt.slice(0, 80));
        }
        const tokenData = await resp.json();
        if (!tokenData.access_token) throw new Error("未获取到 Google access_token");
        accessToken = tokenData.access_token;
        _vertexTokenCache[cacheKey] = {
          token: accessToken,
          exp: nowSec + (parseInt(tokenData.expires_in, 10) || 3500)
        };
      }

      const host = region === "global" ? "aiplatform.googleapis.com" : (region + "-aiplatform.googleapis.com");
      const baseOpenAIUrl = "https://" + host + "/v1beta1/projects/" + sa.project_id + "/locations/" + region + "/endpoints/openapi";
      return {
        url: baseOpenAIUrl,
        key: accessToken,
        projectId: sa.project_id,
        region,
        host
      };
    }

    async function fetchModelsForConfig(cfg) {
      if (cfg.authType === "vertex") {
        const vAuth = await resolveVertexAuth(cfg.vertexJson, cfg.vertexRegion);
        const set = new Set();
        const addModelId = (raw) => {
          if (!raw) return;
          let s = String(raw).trim();
          const m = s.match(/publishers\/([^/]+)\/models\/([^/]+)/);
          if (m) s = m[1] + "/" + m[2];
          else if (s.includes("/models/")) s = "google/" + s.split("/models/").pop();
          else if (!s.includes("/")) s = "google/" + s;
          const shortName = s.split("/").pop().toLowerCase();
          if (
            shortName.includes("gemini") ||
            shortName.includes("claude") ||
            shortName.includes("llama") ||
            shortName.includes("deepseek") ||
            shortName.includes("mistral") ||
            shortName.includes("qwen")
          ) {
            set.add(s);
          }
        };

        try {
          const r0 = await fetch(vAuth.url + "/models", {
            headers: { Authorization: "Bearer " + vAuth.key }
          });
          if (r0.ok) {
            const d0 = await r0.json();
            (d0.data || d0.models || []).forEach((it) => addModelId(typeof it === "string" ? it : (it.id || it.name)));
          }
        } catch (_) {}

        const endpointsToTry = [
          "https://" + vAuth.host + "/v1beta1/projects/" + vAuth.projectId + "/locations/" + vAuth.region + "/publishers/google/models",
          "https://aiplatform.googleapis.com/v1beta1/projects/" + vAuth.projectId + "/locations/global/publishers/google/models",
          "https://us-central1-aiplatform.googleapis.com/v1beta1/ publishers/google/models".replace(/\s+/g, "")
        ];

        for (const baseEp of endpointsToTry) {
          try {
            let pageToken = "";
            for (let page = 0; page < 8; page++) {
              const url = baseEp + "?pageSize=100" + (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : "");
              const r = await fetch(url, { headers: { Authorization: "Bearer " + vAuth.key } });
              if (!r.ok) break;
              const d = await r.json();
              (d.publisherModels || d.models || []).forEach((m) => addModelId(m.name || m.id));
              if (d.nextPageToken) pageToken = d.nextPageToken;
              else break;
            }
            if (set.size > 0) break;
          } catch (_) {}
        }

        if (set.size === 0) {
          throw new Error("连接成功但未拉取到模型列表，请检查区域或直接手填模型名");
        }
        return Array.from(set).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      } else {
        const u = String(cfg.url || "").trim();
        const k = String(cfg.key || "").trim();
        if (!u || !k) throw new Error("请先填写 API 地址与 Key");
        const base = u.replace(/\/$/, "").replace(/\/chat\/completions$/, "");
        const r = await fetch(base + "/models", { headers: { Authorization: "Bearer " + k } });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const d = await r.json();
        return (d.data || d.models || []).map((m) => (typeof m === "string" ? m : m.id)).filter(Boolean).sort();
      }
    }

    async function resolveRuntimeEndpointAndKey(cfgObj) {
      if (cfgObj.authType === "vertex") {
        if (!cfgObj.model) throw new Error("请先填写或拉取选择 Vertex 模型名称");
        const vAuth = await resolveVertexAuth(cfgObj.vertexJson, cfgObj.vertexRegion);
        let modelName = String(cfgObj.model).trim();
        if (!modelName.includes("/")) modelName = "google/" + modelName;
        return {
          endpoint: vAuth.url + "/chat/completions",
          key: vAuth.key,
          model: modelName
        };
      }
      if (!cfgObj.url || !cfgObj.key || !cfgObj.model) {
        throw new Error("请先在设置中配置完整的 API 地址、Key 和模型");
      }
      const endpoint = cfgObj.url.endsWith("/chat/completions") ? cfgObj.url : cfgObj.url.replace(/\/$/, "") + "/chat/completions";
      return {
        endpoint,
        key: cfgObj.key,
        model: cfgObj.model
      };
    }

    function resolveApiConfigForConv(convId) {
      const ct = C.contacts.find((c) => c.id === convId);
      if (ct && ct.customApi && ct.customApi.enabled) {
        const ca = ct.customApi;
        const cType = ca.authType || "openai";
        if (cType === "vertex" && (ca.vertexJson || G.api.vertexJson) && ca.model) {
          return {
            authType: "vertex",
            vertexRegion: ca.vertexRegion || G.api.vertexRegion || "us-central1",
            vertexJson: ca.vertexJson || G.api.vertexJson || "",
            model: ca.model,
            vision: G.api.vision !== false,
            isCustom: true
          };
        }
        if (cType === "openai" && ca.url && ca.key && ca.model) {
          return {
            authType: "openai",
            url: ca.url,
            key: ca.key,
            model: ca.model,
            vision: G.api.vision !== false,
            isCustom: true
          };
        }
      }
      return {
        authType: G.api.authType || "openai",
        url: G.api.url,
        key: G.api.key,
        model: G.api.model,
        vertexRegion: G.api.vertexRegion || "us-central1",
        vertexJson: G.api.vertexJson || "",
        vision: G.api.vision !== false,
        isCustom: false
      };
    }

    async function probeModelCapabilities(cfgObj, onlyVision) {
      try {
        showToast("正在鉴权并发送探针实测模型能力...");
        const { endpoint, key, model } = await resolveRuntimeEndpointAndKey(cfgObj);

        const redPixel = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
        let visionStatus = "不支持";
        let toolStatus = "未检测";

        try {
          const vResp = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
            body: JSON.stringify({
              model,
              max_tokens: 30,
              stream: false,
              messages: [{
                role: "user",
                content: [
                  { type: "text", text: "这张图是什么颜色？只回答颜色词（如：红色、蓝色），若看不见图请回答看不见。" },
                  { type: "image_url", image_url: { url: redPixel } }
                ]
              }]
            })
          });
          if (vResp.ok) {
            const vData = await vResp.json();
            const reply = String((vData.choices && vData.choices[0] && vData.choices[0].message && vData.choices[0].message.content) || "").toLowerCase();
            if (reply.includes("红") || reply.includes("red") || reply.includes("粉") || reply.includes("橘") || reply.includes("橙")) {
              visionStatus = "支持 (已通过真图验证)";
            } else if (reply.includes("看不见") || reply.includes("无法") || reply.includes("不能")) {
              visionStatus = "不支持 (模型反馈无法看图)";
            } else {
              visionStatus = "疑似不支持 (未认出测试图)";
            }
          } else {
            visionStatus = "不支持 (HTTP " + vResp.status + ")";
          }
        } catch (_) {
          visionStatus = "不支持 (请求异常)";
        }

        if (!onlyVision) {
          try {
            const tResp = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
              body: JSON.stringify({
                model,
                max_tokens: 30,
                stream: false,
                messages: [{ role: "user", content: "现在几点？如果可以请调用 get_clock 工具。" }],
                tools: [{
                  type: "function",
                  function: {
                    name: "get_clock",
                    description: "获取当前时间",
                    parameters: { type: "object", properties: {} }
                  }
                }]
              })
            });
            if (tResp.ok) {
              const tData = await tResp.json();
              const msg = tData.choices && tData.choices[0] && tData.choices[0].message;
              if (msg && Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0) {
                toolStatus = "原生支持 (成功触发Tools)";
              } else {
                toolStatus = "兼容 (本机MCP可用)";
              }
            } else {
              toolStatus = "不支持原生Tools (本机MCP仍可用)";
            }
          } catch (_) {
            toolStatus = "不支持原生Tools";
          }
        }

        const summary = onlyVision
          ? "【" + model + "】识图检测结果：" + visionStatus
          : "【" + model + "】实测结果 — 识图：" + visionStatus + " ｜ 工具：" + toolStatus;
        showToast(summary, visionStatus.startsWith("不支持"));
      } catch (err) {
        showToast("检测失败：" + (err.message || err), true);
      }
    }

    async function preRecognizePendingImages(pendingImages) {
      const vCfg = G.api && G.api.visionApi;
      if (!vCfg || !vCfg.enabled) return false;
      if (!Array.isArray(pendingImages) || !pendingImages.length) return false;

      try {
        const effCfg = {
          authType: vCfg.authType || "openai",
          url: vCfg.url || G.api.url,
          key: vCfg.key || G.api.key,
          model: vCfg.model,
          vertexRegion: vCfg.vertexRegion || G.api.vertexRegion || "us-central1",
          vertexJson: vCfg.vertexJson || G.api.vertexJson || ""
        };
        const { endpoint, key, model } = await resolveRuntimeEndpointAndKey(effCfg);

        const promptTxt =
          "你是专门的图像视觉解析器。请仔细观察以下 " + pendingImages.length + " 张图片，并严格只输出一个 JSON 对象，将每个图片 ID 对应的详细画面描述（30~80字，含人物/主体、风格、动作、细节与氛围）返回。\n" +
          '格式：{"image_descriptions":{"图片ID":"详细画面描述"}}\n' +
          pendingImages.map((it, idx) => (idx + 1) + ". 图片ID `" + it.hash + "` (" + it.label + ")").join("\n");

        const contentParts = [{ type: "text", text: promptTxt }];
        pendingImages.forEach((it) => {
          contentParts.push({ type: "text", text: "图片ID `" + it.hash + "`：" });
          contentParts.push({ type: "image_url", image_url: { url: it.src } });
        });

        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: contentParts }],
            temperature: 0.4,
            stream: false
          })
        });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const data = await resp.json();
        const raw = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        const obj = parseJSONSafe(raw);
        const descMap = (obj && obj.image_descriptions) || obj;
        if (descMap && typeof descMap === "object") {
          let count = 0;
          pendingImages.forEach((it) => {
            if (descMap[it.hash]) {
              saveImgMemoryDesc(it.src, it.label, String(descMap[it.hash]));
              count++;
            }
          });
          if (count > 0) {
            saveChatState();
            return true;
          }
        }
      } catch (e) {
        showToast("独立识图调用失败，回退主模型：" + (e.message || e), true);
      }
      return false;
    }

    function extractStreamingBubbles(rawText, isSmsMode) {
      let clean = String(rawText || "")
        .replace(/<cot>[\s\S]*?<\/cot>/gi, "")
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/<thinking>[\s\S]*?<\/thinking>/gi, "");
      clean = clean.replace(/<(?:cot|think|thinking)>[\s\S]*$/i, "");

      let scope = "";
      if (isSmsMode) {
        const smsIdx = clean.search(/"sms_messages"\s*:/);
        if (smsIdx !== -1) {
          scope = clean.slice(smsIdx);
        } else {
          const fallbackIdx = clean.search(/"messages"\s*:/);
          scope = fallbackIdx !== -1 ? clean.slice(fallbackIdx) : "";
        }
      } else {
        // 聊天模式下，截断排除掉 sms_messages 部分，防止短信内容在聊天气泡里流式闪烁
        const noSms = clean.split(/"sms_messages"\s*:/)[0];
        const msgIdx = noSms.search(/"(?:messages|private_messages|group_messages)"\s*:/);
        scope = msgIdx !== -1 ? noSms.slice(msgIdx) : "";
      }

      const bubbles = [];
      const reg = /"c"\s*:\s*"((?:\\.|[^"\\])*)/g;
      let m;
      while ((m = reg.exec(scope)) !== null) {
        const txt = (m[1] || "")
          .replace(/\\n/g, "\n")
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\");
        if (txt.trim()) bubbles.push(txt);
      }
      return bubbles;
    }

    async function callAPI(messages, targetLabel, convId, onStreamText) {
      const apiCfg = resolveApiConfigForConv(convId);
      const { endpoint, key, model } = await resolveRuntimeEndpointAndKey(apiCfg);

      abortCurrentGeneration();
      const abortCtrl = new AbortController();
      _activeAbortCtrl = abortCtrl;

      let wakeLockObj = null;
      try {
        if (navigator.wakeLock && navigator.wakeLock.request) {
          wakeLockObj = await navigator.wakeLock.request("screen").catch(() => null);
        }
      } catch (_) {}

      const flattenMessages = (msgs) => msgs.map((m) => {
        if (Array.isArray(m.content)) {
          return {
            role: m.role,
            content: m.content.map((p) => (p.type === "text" ? p.text : "[附带真图 Vision Image]")).join("\n")
          };
        }
        return m;
      });

      const useStream = G.gen.stream !== false;

      const sendReq = async (msgPayload, streamMode) => {
        const body = { model, messages: msgPayload, temperature: G.gen.temperature, top_p: G.gen.topP, stream: !!streamMode };
        if (G.gen.jsonMode && !streamMode) body.response_format = { type: "json_object" };
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
          body: JSON.stringify(body),
          signal: abortCtrl.signal
        });
        if (!resp.ok) {
          const errTxt = await resp.text().catch(() => "");
          throw new Error("HTTP " + resp.status + (errTxt ? " " + errTxt.slice(0, 80) : ""));
        }
        if (streamMode && resp.body && typeof resp.body.getReader === "function") {
          const reader = resp.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let fullContent = "";
          let buffer = "";
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith("data:")) continue;
              const dataStr = trimmed.slice(5).trim();
              if (dataStr === "[DONE]") continue;
              try {
                const parsed = JSON.parse(dataStr);
                const delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta;
                if (delta && delta.content) {
                  fullContent += delta.content;
                  if (typeof onStreamText === "function") onStreamText(fullContent);
                }
              } catch (_) {}
            }
          }
          return fullContent;
        } else {
          const data = await resp.json();
          return data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        }
      };

      const t0 = Date.now();
      const flatForLog = flattenMessages(messages);
      const promptStr = flatForLog.map((m) => "[" + m.role + "]\n" + m.content).join("\n\n");
      const pTokens = estimateTokens(promptStr);

      const attemptCall = async () => {
        try {
          return await sendReq(apiCfg.vision ? messages : flatForLog, useStream);
        } catch (firstErr) {
          if (abortCtrl.signal.aborted) throw new Error("已手动终止生成");
          if (useStream) {
            try { return await sendReq(flatForLog, false); } catch (e2) {
              if (abortCtrl.signal.aborted) throw new Error("已手动终止生成");
            }
          }
          const hasMulti = messages.some((m) => Array.isArray(m.content));
          if (hasMulti) return await sendReq(flatForLog, false);
          throw firstErr;
        }
      };

      try {
        let content;
        try {
          content = await attemptCall();
        } catch (netErr) {
          if (abortCtrl.signal.aborted) throw new Error("已手动终止生成");
          if (D.hidden) {
            await new Promise((resolve) => {
              const onVis = () => {
                if (!D.hidden) { D.removeEventListener("visibilitychange", onVis); resolve(); }
              };
              D.addEventListener("visibilitychange", onVis);
              setTimeout(() => { D.removeEventListener("visibilitychange", onVis); resolve(); }, 15000);
            });
          }
          content = await attemptCall();
        }
        if (!content) throw new Error("API 返回为空");

        C.apiLogs.unshift({
          id: uid("log"),
          ts: nowFullStr(),
          target: (targetLabel || "对话生成") + (apiCfg.isCustom ? " [独立API]" : "") + (useStream ? " [串流]" : ""),
          status: "OK",
          ms: Date.now() - t0,
          promptTokens: pTokens,
          replyTokens: estimateTokens(content),
          systemPrompt: promptStr,
          rawReply: content
        });
        if (C.apiLogs.length > 35) C.apiLogs = C.apiLogs.slice(0, 35);
        saveChatState();
        return content;
      } catch (err) {
        C.apiLogs.unshift({
          id: uid("log"),
          ts: nowFullStr(),
          target: (targetLabel || "对话生成") + (apiCfg.isCustom ? " [独立API]" : ""),
          status: "ERR",
          ms: Date.now() - t0,
          promptTokens: pTokens,
          replyTokens: 0,
          systemPrompt: promptStr,
          rawReply: String(err && err.message ? err.message : err)
        });
        if (C.apiLogs.length > 35) C.apiLogs = C.apiLogs.slice(0, 35);
        saveChatState();
        throw err;
      } finally {
        if (wakeLockObj) { try { wakeLockObj.release(); } catch (_) {} }
      }
    }

    function buildUserProfileBlock(charId) {
      const up = C.userProfile || {};
      const parts = [];
      if (up.nickname) parts.push("网名：" + up.nickname);
      if (up.realname) parts.push("真名：" + up.realname);
      if (up.onlineStatus) parts.push("当前在线状态：" + up.onlineStatus);
      if (up.region) parts.push("地区：" + up.region);
      if (up.signature && up.signature.trim()) parts.push("个性签名：" + up.signature);
      const cachedAvDesc = up.avatar ? getImgMemoryDesc(up.avatar) : "";
      if (up.avatarDesc && up.avatarDesc.trim()) {
        parts.push("玩家当前头像画面描述：" + up.avatarDesc.trim());
      } else if (cachedAvDesc) {
        parts.push("玩家当前头像画面（已解析记忆）：" + cachedAvDesc);
      } else if (up.avatar && G.api.vision !== false) {
        parts.push("玩家当前头像：初次出现待视觉解析（见本轮附图）");
      }

      const matchedPersonas = (up.personaList || []).filter((p) => {
        if (!p.content) return false;
        if (!Array.isArray(p.linkedCharIds) || p.linkedCharIds.length === 0) return true;
        return charId ? p.linkedCharIds.includes(charId) : false;
      });
      matchedPersonas.forEach((p) => {
        parts.push("玩家设定(" + p.title + ")：" + p.content);
      });
      return parts.length ? "\n【屏幕前玩家的个人资料与设定】\n" + parts.join("\n") + "\n" : "";
    }

    function isMomentVisibleToChar(m, charId, forceAll) {
      if (forceAll || !charId) return true;
      const mode = m.visMode || "public";
      const ids = Array.isArray(m.visCharIds) ? m.visCharIds : [];
      if (mode === "allow") return ids.includes(charId);
      if (mode === "deny") return !ids.includes(charId);
      return true;
    }

    function buildRecentMomentsBlock(conv) {
      const recent = [];
      (C.moments || []).forEach((m) => {
        if (!conv || !conv.isGroup) {
          if (isMomentVisibleToChar(m, conv ? conv.id : null, false)) {
            recent.push({ m, scopeNote: "" });
          }
        } else {
          const mode = m.visMode || "public";
          if (mode === "public") {
            recent.push({ m, scopeNote: "[全员可见]" });
          } else {
            const visibleMemNames = (conv.members || []).filter((nm) => {
              const ct = findContactByNameOrRemark(nm);
              return ct && isMomentVisibleToChar(m, ct.id, false);
            });
            if (visibleMemNames.length > 0) {
              recent.push({
                m,
                scopeNote: "[定向朋友圈权限：本群内仅【" + visibleMemNames.join("、") + "】可见并知晓此动态，其他未列出的群成员刷不到此条]"
              });
            }
          }
        }
      });
      const sliced = recent.slice(0, 10);
      if (!sliced.length) return "";
      return "\n【朋友圈动态（含点赞、评论与可见权限）】\n" + sliced.map(({ m, scopeNote }) => {
        const likesStr = Array.isArray(m.likes) && m.likes.length ? " | 已点赞：" + m.likes.join("、") : "";
        const cmts = (m.comments || []).map((c) => c.author + (c.replyTo ? " 回复 " + c.replyTo : "") + ": " + c.text).join("；");
        let imgMemoryStr = "";
        if (Array.isArray(m.images) && m.images.length) {
          const descs = m.images.map((src, idx) => {
            const d = getImgMemoryDesc(src);
            return d ? ("图" + (idx + 1) + ":" + d) : ("图" + (idx + 1) + ":[初次出现待解析]");
          });
          imgMemoryStr = " [九宫格配图共" + m.images.length + "张：" + descs.join("；") + "]";
        }
        return "- [ID:" + m.id + "] " + (scopeNote ? scopeNote + " " : "") + "(" + (m.ts || "") + ") " + m.author + "：" + m.text + imgMemoryStr + (m.mediaDesc ? " [附" + (m.mediaType === "video" ? "视频" : "图片") + ":" + m.mediaDesc + "]" : "") + likesStr + (cmts ? " | 评论：" + cmts : "");
      }).join("\n") + "\n";
    }

    function formatMsgLineContent(m) {
      if (!m) return "";
      if (m.t === "redpacket") {
        return "[红包 ￥" + (m.amount || "0.00") + " (" + (m.rpMode === "fixed" ? "普通红包" : "拼手气红包") + ") 红包备注：" + (m.c || "恭喜发财，大吉大利") + "]";
      }
      if (m.t === "transfer") {
        return "[转账 ￥" + (m.amount || "0.00") + (m.targetReceiver ? " 收款人:" + m.targetReceiver : "") + " 状态:" + (m.status || "pending") + " 转账备注：" + (m.c || "无") + "]";
      }
      return m.c || "";
    }

    function formatMsgListWithRecalls(msgArr, defaultSenderFn, canSeeFallback) {
      const lines = [];
      let unseenCount = 0;
      let unseenTs = "";
      const flushUnseen = () => {
        if (unseenCount > 0) {
          lines.push((unseenTs ? "[" + unseenTs + "] " : "") + "[玩家撤回了" + unseenCount + "条消息，你没来得及看清具体内容]");
          unseenCount = 0;
          unseenTs = "";
        }
      };
      (msgArr || []).forEach((m) => {
        if (m.recalled) {
          if (m.role !== "user") {
            flushUnseen();
            const who = defaultSenderFn ? defaultSenderFn(m) : (m.sender || "");
            lines.push("[" + (m.ts || "") + "] " + (who ? who + "：" : "") + "[已撤回消息（你自己主动撤回，但你心里清楚刚才发了什么），原内容：" + formatMsgLineContent(m) + "]");
            return;
          }
          const seen = typeof m.seenByAI === "boolean" ? m.seenByAI : !!canSeeFallback;
          if (seen) {
            flushUnseen();
            const who = defaultSenderFn ? defaultSenderFn(m) : (m.sender || "");
            lines.push("[" + (m.ts || "") + "] " + (who ? who + "：" : "") + "[玩家已撤回] " + formatMsgLineContent(m));
          } else {
            if (!unseenTs) unseenTs = m.ts || "";
            unseenCount++;
          }
        } else if (m.role === "sys") {
          flushUnseen();
          lines.push("[" + (m.ts || "") + "] [系统通知] " + m.c);
        } else {
          flushUnseen();
          const who = defaultSenderFn ? defaultSenderFn(m) : (m.sender || "");
          lines.push("[" + (m.ts || "") + "] " + (who ? who + "：" : "") + formatMsgLineContent(m));
        }
      });
      flushUnseen();
      return lines;
    }

    function collectCharSmsLines(charId, limit, canSeeRecalls) {
      const mainPh = (C.userProfile && C.userProfile.mainPhone) || "138-0013-8000";
      const thrs = (C.smsThreads || []).filter((t) => t.charId === charId);
      const rawList = [];
      thrs.forEach((t) => {
        const isVirt = t.myPhone && t.myPhone !== mainPh;
        (C.smsMessages[t.id] || []).forEach((s) => {
          rawList.push(Object.assign({}, s, {
            _senderShow: s.role === "user" ? (isVirt ? ("号码 " + t.myPhone) : (s.sender || ("号码 " + mainPh))) : s.sender
          }));
        });
      });
      const sliced = rawList.slice(-(limit || 10));
      return formatMsgListWithRecalls(sliced, (s) => s._senderShow || s.sender, canSeeRecalls);
    }

    function buildFriendRequestsMemoryBlock(conv) {
      const reqs = C.friendRequests || [];
      if (!reqs.length) return "";
      const relevant = reqs.filter((r) => {
        if (!conv.isGroup) {
          const ct = C.contacts.find((c) => c.id === conv.id);
          return r.npcName === conv.name || (ct && r.npcName === ct.remark);
        }
        return (conv.members || []).includes(r.npcName);
      });
      if (!relevant.length) return "";
      const lines = relevant.map((r) => {
        const dirTxt = r.direction === "to_user" ? (r.npcName + " 发起申请") : ("向 " + r.npcName + " 发起申请");
        const stTxt = r.status === "accepted"
          ? ("已通过（" + (r.acceptedTs || r.ts || "未知") + "）")
          : r.status === "rejected"
          ? ("已拒绝（" + (r.rejectedTs || r.ts || "未知") + "）")
          : "待处理";
        const logsTxt = (r.logs || []).map((lg) => "[" + (lg.ts || "") + "] " + lg.sender + "：" + lg.text).join(" | ");
        return "- 【" + r.npcName + "】(" + dirTxt + " | 时间：" + (r.ts || "") + " | 状态：" + stTxt + ")" + (logsTxt ? "\n  验证记录：" + logsTxt : "");
      });
      return "\n【好友申请与验证记录】\n" + lines.join("\n") + "\n";
    }

    function buildGroupRequestsMemoryBlock(conv) {
      const greqs = C.groupRequests || [];
      if (!greqs.length) return "";
      const relevant = greqs.filter((r) => {
        if (!conv.isGroup) {
          const ct = C.contacts.find((c) => c.id === conv.id);
          return r.applicant === conv.name || (ct && r.applicant === ct.remark);
        }
        return r.groupId === conv.id || r.groupName === conv.name;
      });
      if (!relevant.length) return "";
      const lines = relevant.map((r) => {
        const stTxt = r.status === "accepted"
          ? ("已批准（" + (r.handledBy || "管理员") + " | " + (r.handledTs || r.ts || "") + "）")
          : r.status === "rejected"
          ? ("已拒绝（" + (r.handledBy || "管理员") + " | " + (r.handledTs || r.ts || "") + "）")
          : "待审批";
        return "- [申请ID:" + r.id + "] 申请人【" + r.applicant + "】申请加入群聊「" + r.groupName + "」 | 理由：「" + (r.reason || "请求入群") + "」 | 时间：" + (r.ts || "") + " | 状态：" + stTxt;
      });
      return "\n【群聊入群申请记录】\n" + lines.join("\n") + "\n";
    }

    function buildCrossChannelMemoryBlock(conv, canSeeRecalls) {
      const userName = getUserDisplayName();
      let out = "";
      if (!conv.isGroup) {
        const ctObj = C.contacts.find((c) => c.id === conv.id);
        if (ctObj && ctObj.groupId) {
          const cg = (C.contactGroups || []).find((g) => g.id === ctObj.groupId);
          const peers = (C.contacts || []).filter((c) => c.groupId === ctObj.groupId && c.id !== ctObj.id);
          if (peers.length) {
            out += "\n【同分组「" + (cg ? cg.name : "关联组") + "」其他角色设定】\n";
            peers.forEach((p) => {
              out += "● " + p.name + (p.nickname ? "(网名:" + p.nickname + ")" : "") + "：" + (p.persona || "同世界观角色") + "\n";
            });
          }
        }

        const joinedGroups = (C.groups || []).filter((g) => isCharInGroup(ctObj || conv, g));
        const unjoinedGroups = (C.groups || []).filter((g) => !isCharInGroup(ctObj || conv, g));
        if (joinedGroups.length) {
          out += "\n【所在群聊记录（共 " + joinedGroups.length + " 个群）】\n";
          joinedGroups.forEach((g) => {
            const gSet = getConvSet(g.id);
            const gDepth = Math.max(0, Number(gSet.chatDepth) || 100);
            const gMsgs = gDepth <= 0 ? [] : formatMsgListWithRecalls(
              (C.messages[g.id] || []).slice(-gDepth),
              (m) => m.sender || (m.role === "user" ? userName : "群友"),
              canSeeRecalls
            );
            out += "▸ 群聊「" + g.name + "」（成员:" + (g.members || []).join("、") + (g.includeUser !== false ? "、" + userName : "") + " | 群主:" + (g.owner || "无") + (g.admins && g.admins.length ? " | 管理员:" + g.admins.join("、") : "") + (g.announcement ? " | 群公告:" + g.announcement : "") + "）：\n" + (gMsgs.length ? gMsgs.join("\n") : "暂无发言") + "\n";
          });
        }
        if (unjoinedGroups.length) {
          out += "\n【未加入的群聊列表】\n";
          unjoinedGroups.forEach((ug) => {
            out += "- 群聊「" + ug.name + "」（群主：" + (ug.owner || "未知") + "，管理员：" + ((ug.admins || []).join("、") || "无") + "）\n";
          });
        }

        const recentSms = collectCharSmsLines(conv.id, 30, canSeeRecalls);
        if (recentSms.length) {
          out += "\n【手机短信记录】\n" + recentSms.join("\n") + "\n";
        }

        const ipOrders = (C.shopOrders || []).filter((o) => o.payType === "intimate" && o.payerCharId === conv.id);
        if (ipOrders.length) {
          out += "\n【亲密付账单记录】\n" +
            ipOrders.slice(0, 15).map((o) => "- [" + o.ts + "] 在「" + o.platform + "」购买《" + o.title + "》 ￥" + o.price + (o.desc ? "（" + o.desc + "）" : "")).join("\n") + "\n";
        }

        const insp = C.inspectPhones && C.inspectPhones[conv.id];
        if (insp && insp.summary) {
          out += "\n【手机被查看记录档案】\n" + insp.summary + "\n";
        }

        const myUserPhoneSum = C.userPhoneInspectedSummary && C.userPhoneInspectedSummary[conv.id];
        if (myUserPhoneSum) {
          out += "\n【查看对方手机后的内容总结】\n" + myUserPhoneSum + "\n";
        }
      } else {
        const otherGroups = (C.groups || []).filter((g) => g.id !== conv.id);
        if (otherGroups.length) {
          out += "\n【其他群聊记录】\n";
          otherGroups.forEach((og) => {
            const ogSet = getConvSet(og.id);
            const ogDepth = Math.max(0, Number(ogSet.chatDepth) || 100);
            const sharedMems = (conv.members || []).filter((nm) => {
              const ct = findContactByNameOrRemark(nm);
              return isCharInGroup(ct || { name: nm }, og);
            });
            const ogMsgs = ogDepth <= 0 ? [] : formatMsgListWithRecalls(
              (C.messages[og.id] || []).slice(-ogDepth),
              (m) => m.sender || (m.role === "user" ? userName : "群友"),
              canSeeRecalls
            );
            out += "▸ 群聊「" + og.name + "」（成员：" + (og.members || []).join("、") + (og.includeUser !== false ? "、" + userName : "") + (sharedMems.length ? " | 共同成员：" + sharedMems.join("、") : "") + "）：\n" +
              (sharedMems.length ? (ogMsgs.length ? ogMsgs.join("\n") : "暂无发言") : "（本群成员不在该群内）") + "\n";
          });
        }

        out += "\n【各群成员的私聊/短信/关系状态数据】\n";
        (conv.members || []).forEach((nm) => {
          const ct = findContactByNameOrRemark(nm);
          if (!ct) return;
          const pSet = getConvSet(ct.id);
          const pDepth = Math.max(0, Number(pSet.chatDepth) || 100);
          const pMsgs = pDepth <= 0 ? [] : formatMsgListWithRecalls(
            (C.messages[ct.id] || []).slice(-pDepth),
            (m) => (m.role === "user" ? userName : nm),
            canSeeRecalls
          );
          const sMsgs = collectCharSmsLines(ct.id, 15, canSeeRecalls);
          const ipOrd = (C.shopOrders || []).filter((o) => o.payType === "intimate" && o.payerCharId === ct.id).slice(0, 5);
          const uSum = C.userPhoneInspectedSummary && C.userPhoneInspectedSummary[ct.id];
          const relWarning = ct.deletedByUser
            ? " [状态:已被" + userName + "删除好友]"
            : ct.deletedByAI
            ? " [状态:已删除" + userName + "好友]"
            : ct.blockedByUser
            ? " [状态:已被" + userName + "拉黑]"
            : "";
          out += "● 【" + nm + "（在线状态:" + (ct.onlineStatus || "在线") + "）" + relWarning + "】\n";
          out += "  - 私聊记录：" + (pMsgs.length ? pMsgs.join(" / ") : "无") + "\n";
          if (sMsgs.length) out += "  - 手机短信记录：" + sMsgs.join(" / ") + "\n";
          if (ipOrd.length) out += "  - 亲密付账单：" + ipOrd.map((o) => o.title + "(￥" + o.price + ")").join("、") + "\n";
          if (uSum) out += "  - 查手机总结：" + uSum + "\n";
        });
      }
      out += buildFriendRequestsMemoryBlock(conv);
      out += buildGroupRequestsMemoryBlock(conv);
      return out;
    }

    function buildMcpBlock() {
      const activeTools = (G.mcpTools || []).filter((t) => t && t.enabled && t.name);
      if (!activeTools.length) return "";
      return "\n【自定义 MCP 扩展工具协议】\n" + activeTools.map((t) => (
        "- 工具名 `" + t.name + "`：" + (t.desc || "") + "\n  参数格式：" + (t.schema || "{}") + "\n  效果说明：" + (t.prompt || "")
      )).join("\n") + '\n调用格式：`"mcp_calls":[{"tool":"工具名","args":{...},"result_text":"执行结果描述"}]`。\n';
    }

    function buildUnoPromptBlock(groupId) {
      const g = C.unoGames && C.unoGames[groupId];
      if (!g || g.status === "ended") {
        return '\n【UNO 桌游功能】支持 `"standard"`(官方标准版) 或 `"stack"`(民间叠加版)。发起或操作格式：`"uno_actions":[{"actor":"角色名","action":"invite","rule_mode":"standard|stack"}]`。\n';
      }
      const modeName = g.ruleMode === "stack" ? "民间叠加版(+2/+4可叠加)" : "官方标准版(不可叠加)";
      if (g.status === "inviting") {
        return (
          "\n【UNO 牌局招募中（" + modeName + "）】\n" +
          "发起人：" + g.initiator + " | 已加入：" + g.players.join("、") + (g.declined.length ? " | 已婉拒：" + g.declined.length + "人" : "") + "\n" +
          '参数格式：`"uno_actions":[{"actor":"角色名","action":"join|decline|start"}]`。\n'
        );
      }
      if (g.status === "playing") {
        const curPlayer = g.players[g.turnIndex] || g.players[0];
        const uName = getUserDisplayName();
        const handsInfo = g.players.map((p) => {
          const cards = g.hands[p] || [];
          if (p === uName) {
            return "  - " + p + " 的手牌数量：" + cards.length + " 张";
          }
          return "  - " + p + " 的手牌（" + cards.length + "张）：[" + cards.join("、") + "]";
        }).join("\n");
        let illegalAlert = "";
        if (g.lastPlay && !g.lastPlay.isLegal) {
          illegalAlert = "\n【牌面不符记录】上家 " + g.lastPlay.player + " 在顶牌【" + g.lastPlay.prevTop + "】上打出了【" + g.lastPlay.rawCard + "】，可通过 `action:\"reject_play\"` 打回。\n";
        }
        const stackNote = (g.ruleMode === "stack" && g.drawStack > 0)
          ? "\n【罚牌池】当前累积 +" + g.drawStack + " 张。\n"
          : "";
        return (
          "\n【UNO 牌局状态 · " + modeName + "】\n" +
          "桌面顶牌：【" + g.topCard + "】 | 顺序（" + (g.direction === 1 ? "顺时针" : "逆时针") + "）：" + g.players.join(" -> ") + "\n" +
          "当前轮到：【" + curPlayer + "】\n" +
          "手牌数据：\n" + handsInfo + "\n" +
          stackNote + illegalAlert +
          '操作格式：`"uno_actions":[{"actor":"角色名","action":"reject_play|play|draw|quit","card":"手牌名","color":"红|黄|蓝|绿"}]`。\n'
        );
      }
      return "";
    }

    async function requestAddGroupNpcFriend(groupId, npcName, applyReason) {
      if (UI.busy || !npcName) return;
      const grp = C.groups.find((g) => g.id === groupId);
      const uName = getUserDisplayName();
      UI.busy = true;
      render();
      try {
        const gHistory = (C.messages[groupId] || []).slice(-30).map((m) => (m.sender || uName) + "：" + m.c).join("\n");
        const existCt = findContactByNameOrRemark(npcName);
        const existVault = (C.npcVault && C.npcVault[npcName]) ? C.npcVault[npcName].persona : "";
        const basePersona = (existCt && existCt.persona) || existVault || "";
        const sys =
          "当前角色：【" + npcName + "】（群聊「" + (grp ? grp.name : "群聊") + "」成员）。\n" +
          (basePersona ? "【人设背景】\n" + basePersona + "\n" : "请结合上下文与世界观补充角色（" + npcName + "）的人设背景（姓名、性别、出生年月日、身高、外貌、性格、经历、偏好、三观等）。\n") +
          buildUserProfileBlock(existCt ? existCt.id : null) +
          "\n【近期群聊记录】\n" + (gHistory || "暂无") + "\n\n" +
          "收到来自「" + uName + "」的好友申请，验证消息：" + (applyReason ? "「" + applyReason + "」" : "（无）") + "\n\n" +
          "可用参数说明：\n" +
          "- `decision`: \"accept\"（通过）、\"reply\"（在验证栏回复，暂不通过）或 \"reject\"（拒绝）。\n" +
          "- `persona`: 角色人设文本。\n" +
          "- `online_status`: 在线状态。\n" +
          "- `reply_reason`: 验证栏回复内容。\n" +
          "- `opening_messages`: 通过后的私聊消息数组。\n" +
          '只输出一个 JSON 对象：{"decision":"accept|reply|reject","persona":"人设","online_status":"在线","reply_reason":"验证回复","opening_messages":[{"t":"text","c":"内容"}]}';

        const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "处理好友申请并输出 JSON。" }], "好友申请·" + npcName);
        const obj = parseJSONSafe(raw) || { decision: "reply", persona: "群聊结识的成员", reply_reason: "你是？", opening_messages: [] };
        const fullPersona = String(obj.persona || basePersona || "群聊认识的角色").trim();
        if (!C.npcVault) C.npcVault = {};
        C.npcVault[npcName] = {
          name: npcName,
          persona: fullPersona,
          onlineStatus: obj.online_status || "在线",
          avatar: (existCt && existCt.avatar) || (C.npcVault[npcName] && C.npcVault[npcName].avatar) || ""
        };

        let reqItem = (C.friendRequests || []).find((r) => r.npcName === npcName);
        if (!reqItem) {
          reqItem = { id: uid("freq"), npcName, avatar: C.npcVault[npcName].avatar || "", groupId, direction: "from_user", status: "pending", logs: [], ts: nowFullStr() };
          C.friendRequests.unshift(reqItem);
        } else {
          reqItem.direction = "from_user";
          reqItem.status = "pending";
          reqItem.ts = nowFullStr();
          if (C.npcVault[npcName].avatar) reqItem.avatar = C.npcVault[npcName].avatar;
        }
        reqItem.logs.push({ sender: uName, text: applyReason || "请求添加你为好友", ts: nowFullStr() });
        if (obj.reply_reason) {
          reqItem.logs.push({ sender: npcName, text: String(obj.reply_reason), ts: nowFullStr() });
        }

        if (obj.decision === "accept") {
          reqItem.status = "accepted";
          reqItem.acceptedTs = nowFullStr();
          let newCt = findContactByNameOrRemark(npcName);
          if (!newCt) {
            newCt = {
              id: uid("ct"),
              name: npcName,
              remark: "",
              onlineStatus: obj.online_status || "在线",
              avatar: reqItem.avatar || "",
              persona: fullPersona,
              chatBg: "",
              groupId: "",
              blockedByUser: false,
              blockedByAI: false,
              deletedByUser: false,
              deletedByAI: false,
              customApi: { enabled: false, url: "", key: "", model: "" }
            };
            C.contacts.push(newCt);
          } else {
            newCt.persona = fullPersona;
            newCt.deletedByUser = false;
            newCt.deletedByAI = false;
          }
          pushMsg(newCt.id, { role: "sys", c: "你们已成为好友，现在可以开始聊天了" });
          (Array.isArray(obj.opening_messages) ? obj.opening_messages : []).forEach((om) => {
            if (om && om.c) pushMsg(newCt.id, { role: "assistant", sender: npcName, t: om.t || "text", c: String(om.c) });
          });
          showToast(npcName + " 已通过你的好友申请");
        } else if (obj.decision === "reject") {
          reqItem.status = "rejected";
          reqItem.rejectedTs = nowFullStr();
          showToast(npcName + " 拒绝了你的好友申请");
        } else {
          reqItem.status = "pending";
          showToast(npcName + " 在好友申请中回复了你");
        }
        saveChatState();
      } catch (e) {
        showToast("好友申请请求失败：" + (e.message || e), true);
      } finally {
        UI.busy = false;
        render();
      }
    }

    async function requestFriendValidationReply(reqId, userReplyText) {
      if (UI.busy) return;
      const reqItem = (C.friendRequests || []).find((r) => r.id === reqId);
      if (!reqItem || reqItem.status === "rejected" || reqItem.status === "accepted") return;
      const npcName = reqItem.npcName;
      const uName = getUserDisplayName();
      if (userReplyText) {
        reqItem.logs.push({ sender: uName, text: userReplyText, ts: nowFullStr() });
        saveChatState();
      }
      UI.busy = true;
      render();
      try {
        const existCt = findContactByNameOrRemark(npcName);
        const vault = (C.npcVault && C.npcVault[npcName]) || {};
        const persona = (existCt && existCt.persona) || vault.persona || "同世界观角色";
        const logsStr = (reqItem.logs || []).map((l) => l.sender + "：" + l.text).join("\n");
        const isFromAI = reqItem.direction === "to_user";
        const sys =
          "当前角色：【" + npcName + "】，当前通道：好友申请验证栏。\n" +
          "【人设】\n" + persona + "\n" +
          buildUserProfileBlock(existCt ? existCt.id : null) +
          "\n【申请方向】" + (isFromAI ? (npcName + " 向 " + uName + " 发起申请") : (uName + " 向 " + npcName + " 发起申请")) + "\n" +
          "【验证栏对话记录】\n" + logsStr + "\n\n" +
          "参数说明：输出 `reply_text`（验证栏回复内容）与 `decision`（\"keep_chatting\" | \"accept\" | \"reject\"）。\n" +
          '只输出一个 JSON 对象：{"decision":"keep_chatting|accept|reject","reply_text":"回复内容"}';

        const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "处理验证栏对话并输出 JSON。" }], "验证对话·" + npcName, existCt ? existCt.id : undefined);
        const obj = parseJSONSafe(raw) || { decision: "keep_chatting", reply_text: stripThink(raw).slice(0, 200) };
        if (obj.reply_text) {
          reqItem.logs.push({ sender: npcName, text: String(obj.reply_text), ts: nowFullStr() });
        }
        if (!isFromAI) {
          if (obj.decision === "accept") {
            reqItem.status = "accepted";
            reqItem.acceptedTs = nowFullStr();
            let ct = findContactByNameOrRemark(npcName);
            if (!ct) {
              ct = ensureContactExists(npcName, persona, true);
            } else {
              ct.deletedByUser = false;
              ct.deletedByAI = false;
            }
            if (ct) pushMsg(ct.id, { role: "sys", c: npcName + " 通过了你的好友验证，现在可以开始聊天了" });
            showToast(npcName + " 通过了你的好友申请");
          } else if (obj.decision === "reject") {
            reqItem.status = "rejected";
            reqItem.rejectedTs = nowFullStr();
            showToast(npcName + " 拒绝了好友申请");
          }
        }
        saveChatState();
      } catch (e) {
        showToast("验证回复失败：" + (e.message || e), true);
      } finally {
        UI.busy = false;
        render();
      }
    }

    function buildSystemPrompt(conv, triggerText, isSmsMode, canSeeRecalls, extraMode) {
      const userName = getUserDisplayName();
      const allContacts = C.contacts.map((c) => c.name + (c.nickname ? "(网名:" + c.nickname + ")" : "") + (c.deletedByUser ? "[非好友(被删)]" : c.deletedByAI ? "[非好友(已删对方)]" : "") + "[状态:" + (c.onlineStatus || "在线") + "]").join("、");
      const cs = getConvSet(conv.id);
      const stHist = collectSTHistory(cs.stDepth, conv.id);
      const mem = collectMemoryInfo(triggerText, conv.id);
      const ctObj = C.contacts.find((c) => c.id === conv.id);
      const grpObj = C.groups.find((g) => g.id === conv.id);

      const log = C.messages[conv.id] || [];
      const pendingTransfers = log.filter((m) => m.t === "transfer" && m.status === "pending" && (m.role === "user" || (conv.isGroup && m.targetReceiver && m.targetReceiver !== userName)));
      const openRedPackets = log.filter((m) => m.t === "redpacket" && m.status !== "accepted");
      const pendingIpInvites = log.filter((m) => m.t === "intimate_invite" && m.role === "user" && m.status === "pending");
      const pendingShopPays = log.filter((m) => m.t === "shop_pay_req" && m.role === "user" && m.status === "pending");

      let sys = "";
      if (mem.prio) sys += "【优先设定】\n" + mem.prio + "\n\n";

      if (conv.isGroup) {
        const memDetails = (conv.members || []).map((nm) => {
          const ct = findContactByNameOrRemark(nm);
          const vaultNpc = (!ct && C.npcVault && C.npcVault[nm]) ? C.npcVault[nm] : null;
          const roleTag = conv.owner === nm ? "[群主]" : (conv.admins || []).includes(nm) ? "[管理员]" : "[群员]";
          const statusTag = "[状态:" + ((ct && ct.onlineStatus) || (vaultNpc && vaultNpc.onlineStatus) || "在线") + "]";
          const friendTag = (ct && !ct.deletedByUser && !ct.deletedByAI) ? "[好友]" : "[非好友]";
          let lvTitleTag = "";
          if (grpObj && grpObj.enableLevels && grpObj.wearLevel && grpObj.wearLevel[nm] !== false) {
            const lvInfo = calcMemberLevelInfo(grpObj, nm);
            lvTitleTag += "[群等级:LV" + lvInfo.lv + "·" + lvInfo.name + "]";
          }
          if (grpObj && grpObj.enableTitles && grpObj.memberTitles && grpObj.memberTitles[nm] && (!grpObj.wearTitle || grpObj.wearTitle[nm] !== false)) {
            lvTitleTag += "[头衔:" + grpObj.memberTitles[nm] + "]";
          }
          const muteTag = (conv.muted || []).includes(nm) ? "[群内被禁言]" : "";
          const personaTxt = (ct && ct.persona) ? ct.persona : (vaultNpc && vaultNpc.persona) ? vaultNpc.persona : "同世界观角色";
          return "【" + nm + " " + roleTag + " " + statusTag + " " + friendTag + (lvTitleTag ? " " + lvTitleTag : "") + " " + muteTag + "】" + personaTxt;
        }).join("\n");
        const totalCnt = getGroupTotalCount(conv);
        const gLv = grpObj ? calcGroupTotalLevel(grpObj) : { lv: 1, exp: 0 };
        const adminListStr = (conv.admins && conv.admins.length) ? conv.admins.join("、") : "无";
        sys += "【当前活跃窗口】群聊「" + conv.name + "」（共 " + totalCnt + " 人" + (grpObj && grpObj.enableLevels ? " · 群等级 LV" + gLv.lv : "") + "）。\n";
        sys += "【群主】" + (conv.owner || "未指定") + " | 【管理员】" + adminListStr + "\n";
        sys += "【群成员】" + (conv.members || []).join("、") + (conv.observerOnly ? "（" + userName + " 不在群内）" : "、" + userName + (conv.owner === userName ? "[群主]" : (conv.admins || []).includes(userName) ? "[管理员]" : "") + ((conv.muted || []).includes(userName) ? "[被禁言]" : "")) + "\n";
        if (grpObj && (grpObj.enableLevels || grpObj.enableTitles)) {
          if (grpObj.enableLevels) {
            const defLvNames = ["潜水", "冒泡", "吐槽", "活跃", "话唠", "传说"];
            const curLvNames = Array.isArray(grpObj.levelNames) && grpObj.levelNames.length === 6 ? grpObj.levelNames : defLvNames;
            sys += "【群等级名称】" + curLvNames.map((n, i) => "LV" + (i + 1) + n).join("、") + "\n";
          }
        }
        if (conv.announcement) sys += "【群公告】" + conv.announcement + "\n";
        if (conv.todos && conv.todos.length) sys += "【群待办】" + conv.todos.map((td) => "[ID:" + td.id + "] " + td.text + (td.done ? "(已完成)" : "(未完成)")).join("；") + "\n";
        if (cs.note) sys += "【会话备注】" + cs.note + "\n";
        sys += "【群成员设定】\n" + memDetails + "\n";
        sys += buildUnoPromptBlock(conv.id);
      } else {
        sys += "【当前角色】" + conv.name + "（网名：" + ((ctObj && ctObj.nickname) || conv.name) + " | 在线状态：" + ((ctObj && ctObj.onlineStatus) || "在线") + "）\n";
        if (conv.persona) sys += "\n【角色设定】\n" + conv.persona + "\n";
        if (cs.note) sys += "\n【会话备注】" + cs.note + "\n";
        if (ctObj) {
          sys += "\n【关系状态】好友状态：" + (ctObj.deletedByUser ? "已被对方删除好友" : ctObj.deletedByAI ? "已删除对方好友" : "正常好友") + "；拉黑对方：" + (ctObj.blockedByAI ? "是" : "否") + "；被对方拉黑：" + (ctObj.blockedByUser ? "是" : "否") + "。\n";
        }
        if (isSmsMode) {
          const actThr = (C.smsThreads || []).find((t) => t.id === UI.activeConvId);
          const mainPh = (C.userProfile && C.userProfile.mainPhone) || "138-0013-8000";
          if (actThr && actThr.myPhone && actThr.myPhone !== mainPh) {
            sys += "【当前活跃通道】手机短信（来信号码：" + actThr.myPhone + "）\n";
          } else {
            sys += "【当前活跃通道】手机短信（号码：" + (actThr ? actThr.myPhone : mainPh) + "）\n";
          }
        } else {
          sys += "【当前活跃通道】私聊窗口\n";
        }
      }

      sys += buildUserProfileBlock(conv.isGroup ? null : conv.id);
      if (G.features.timeAware) {
        sys += "\n【当前时间】" + nowFullStr() + " (" + todayLabel() + ")\n";
      }
      if (mem.normal) sys += "\n【世界书与记忆】\n" + mem.normal + "\n";
      if (stHist.length) {
        sys += "\n【主线楼层记录（最新 " + stHist.length + " 楼）】\n" + stHist.map((m) => "[#" + m.floor + "楼] " + m.name + "：" + m.content).join("\n") + "\n";
      }

      sys += buildCrossChannelMemoryBlock(conv, canSeeRecalls);
      sys += buildRecentMomentsBlock(conv);
      sys += buildMcpBlock();

      const targetScope = conv.isGroup ? "group" : "private";
      const enabledPresets = (G.presets || []).filter((p) => {
        if (!p || p.enabled === false || !Array.isArray(p.modules)) return false;
        const sc = p.scope || "both";
        return sc === "both" || sc === targetScope;
      });
      if (enabledPresets.length) {
        const allActiveMods = [];
        enabledPresets.forEach((p) => {
          (p.modules || []).forEach((m, i) => {
            if (m && m.enabled && (m.content || "").trim()) {
              allActiveMods.push({
                pName: p.name,
                name: m.name,
                content: m.content.trim(),
                pos: m.pos || (i === p.modules.length - 1 ? "bottom" : "top")
              });
            }
          });
        });
        const fmt = (list) => list.map((m) => "【预设(" + m.pName + ")·" + m.name + "】\n" + m.content).join("\n\n");
        const topM = fmt(allActiveMods.filter((m) => m.pos === "top"));
        const charM = fmt(allActiveMods.filter((m) => m.pos === "after_char"));
        const memM = fmt(allActiveMods.filter((m) => m.pos === "after_mem"));
        const botM = fmt(allActiveMods.filter((m) => m.pos === "bottom"));
        if (topM) sys = topM + "\n\n" + sys;
        if (charM) sys = sys.replace("【屏幕前玩家的个人资料与设定】", charM + "\n\n【屏幕前玩家的个人资料与设定】");
        if (memM) sys += "\n" + memM + "\n";
        if (botM) sys += "\n" + botM + "\n";
      }

      if (pendingTransfers.length) {
        sys += "\n【待处理转账】\n" + pendingTransfers.map((t) => "- ID `" + t.id + "`：￥" + t.amount + (t.targetReceiver ? "（收款人：" + t.targetReceiver + "）" : "") + "，备注：" + (t.c || "无")).join("\n") +
          '\n处理参数：`"transfer_actions":[{"id":"转账ID","actor":"收款人名","action":"accept|refund"}]`\n';
      }
      if (openRedPackets.length) {
        sys += "\n【可领红包】\n" + openRedPackets.map((r) => "- ID `" + r.id + "`（来自 " + (r.sender || userName) + "，备注：" + (r.c || "大吉大利") + "）").join("\n") +
          '\n领取参数：`"redpacket_claims":[{"id":"红包ID","claimer":"角色名"}]`\n';
      }
      if (pendingIpInvites.length) {
        sys += '\n【待处理亲密付邀请】参数：`"intimate_pay_action":"accept|reject"`\n';
      }
      if (pendingShopPays.length) {
        sys += "\n【待处理代付请求】\n" + pendingShopPays.map((sp) => "- ID `" + sp.id + "`：《" + sp.shopTitle + "》（￥" + sp.amount + "）").join("\n") +
          '\n处理参数：`"shop_pay_actions":[{"id":"代付ID","actor":"付款人名","action":"pay|reject"}]`\n';
      }

      const allowedStks = getAllowedStickersForConv(conv.id);
      const stkNames = allowedStks.map((s) => s.name).join("、");

      sys += "\n【后台通用功能与 JSON 参数字典（所有通道均可直接并行写入）】\n";
      sys += "一、三大通用消息投递通道（不论当前处于哪个界面，均可直接往任意通道投递消息）：\n";
      sys += '1. 私聊通道 `"private_messages":[...]`（向私聊窗口发消息，每项必须包含 `"sender"`、`"t"`、`"c"`）：\n';
      sys += '   - 文本：`{"sender":"角色名","t":"text","c":"消息内容","quote":"引用内容(可选)"}`\n';
      sys += '   - 语音：`{"sender":"角色名","t":"voice","c":"语音文字","dur":6}`\n';
      sys += '   - 伪图/伪视频：`{"sender":"角色名","t":"image|video","c":"画面描述"}`\n';
      sys += '   - 猜拳/骰子：`{"sender":"角色名","t":"rps|dice"}`\n';
      sys += '   - 转账：`{"sender":"角色名","t":"transfer","amount":"88.00","c":"转账备注"}`\n';
      sys += '   - 红包：`{"sender":"角色名","t":"redpacket","rpMode":"lucky|fixed","amount":"金额","count":1,"c":"红包备注"}`\n';
      sys += '   - 亲密付邀请：`{"sender":"角色名","t":"intimate_invite","c":"邀请备注"}`\n';
      sys += '   - 自行撤回：`{"sender":"角色名","t":"text","c":"撤回前原内容","recalled":true}`\n';
      sys += '   - 查手机请求：`{"sender":"角色名","t":"inspect_user_req","c":"请求备注"}`\n';
      if (stkNames) sys += "   - 表情包（可用：" + stkNames + '）：`{"sender":"角色名","t":"sticker","n":"表情名"}`\n';
      sys += '2. 群聊通道 `"group_messages":[...]`（向任意已加入的群聊发消息，通过 `group_name` 指定群名，支持上述所有 `t` 类型）：\n';
      sys += '   - 格式：`{"group_name":"群聊名称","sender":"发言角色名","t":"text","c":"消息内容","target":"转账收款人","amount":"金额"}`\n';
      sys += '3. 短信通道 `"sms_messages":[...]`（向手机短信发消息）：\n';
      sys += '   - 格式：`{"sender":"角色名","virtual_phone":"使用虚拟号时填","c":"短信内容"}`\n';
      sys += "   （注：兼容 `" + '"messages":[...]' + "` 字段，默认投递至当前活跃窗口）。\n";
      sys += "二、其他后台功能字段：\n";
      sys += '- 改网名/在线状态：`"nickname":"新网名"`，`"online_status":"状态"`，或 `"member_online_statuses":[{"name":"角色名","status":"状态"}]`\n';
      sys += '- 转账与红包操作：`"transfer_actions":[{"id":"转账ID","actor":"角色名","action":"accept|refund"}]`，`"redpacket_claims":[{"id":"红包ID","claimer":"角色名"}]`\n';
      sys += '- 关系操作：`"block_action":"block|unblock"`，`"friend_action":"delete|apply"`（附 `"friend_apply_reason":"验证消息"`），`"intimate_pay_action":"invite|accept|reject"`\n';
      sys += '- 好友申请：`"friend_requests_from_ai":[{"applicant":"申请人角色名","target":"申请加谁为好友(填' + userName + ')","reason":"验证消息"}]`\n';
      sys += '- 朋友圈操作：`"moment_post":{"author":"发帖人","text":"文案","mediaType":"image|video|none","mediaDesc":"配图或视频画面描述","location":"定位","npc_comments":[{"author":"评论人","replyTo":"回复对象","text":"评论内容"}]}`，`"moment_comments":[{"moment_id":"朋友圈ID","author":"评论人","replyTo":"回复对象","text":"评论内容"}]`，`"moment_likes":[{"moment_id":"朋友圈ID","author":"点赞人"}]`\n';
      sys += '- 创建群聊：`"create_groups":[{"name":"群名","creator":"建群人","members":["角色1","角色2"],"include_user":true,"new_characters":[{"name":"新进群的陌生角色名","persona":"该陌生角色的背景设定"}],"initial_messages":[{"sender":"角色名","t":"text","c":"内容"}]}]`\n';
      sys += '- 群聊操作：`"group_ops":[{"actor":"操作人","group_name":"群名","op":"rename|set_ann|clear_ann|add_todo|del_todo|invite|kick|leave_group|approve_join|reject_join|mute|unmute|set_admin|unset_admin|transfer_owner|set_title|set_level_names|toggle_wear_title|toggle_wear_level","target":"目标成员名或待办/申请ID","text":"新群名/公告/待办/头衔/等级名内容"}]`\n';
      sys += '- 申请入群：`"group_join_requests":[{"group_name":"群名","applicant":"申请人","reason":"申请理由"}]`\n';
      const sp = C.sprites[conv.id];
      sys += "- 小精灵（当前：" + (sp ? sp.status : "none") + '）：`"sprite_action":"invite|accept|cancel"`\n';
      if (extraMode === "inspect_char_phone") {
        sys += '- 查手机数据返回：`"inspect_phone":{"agreed":true,"screen_time":"今日使用时长统计","app_reactions":{"chat":"点开聊天时的吐槽","novel":"点开小说时的吐槽","browser":"点开浏览器时的吐槽","games":"点开游戏时的吐槽","taobao":"点开淘宝时的吐槽","video":"点开视频时的吐槽","x_app":"点开X时的吐槽","memo":"点开备忘录时的吐槽"},"chats":[{"name":"私聊对象名","remark":"备注名","messages":[{"from":"me|peer","text":"消息内容","ts":"时间"}]}],"novels":[{"title":"书名","chapter":"章节名","excerpt":"正文节选"}],"browser":[{"query":"搜索词","ts":"时间"}],"games":[{"name":"游戏名","duration":"时长","rank":"战绩"}],"taobao":[{"title":"商品名","price":"价格","status":"购物车|已买","img_desc":"商品图描述","review":"想法"}],"videos":[{"title":"视频标题","duration":"时长","views":"观看次数","vid_desc":"视频画面描述","comment":"想法"}],"x_posts":[{"author":"推文作者","content":"推文内容","media_type":"image|video|none","media_desc":"配图描述","comment":"锐评"}],"memos":[{"title":"备忘标题","ts":"时间","content":"备忘内容"}],"summary":"被翻看手机的秘密总结"}`\n';
      }

      const fields = ['"private_messages":[...]', '"group_messages":[...]', '"sms_messages":[...]'];
      if (conv.isGroup && C.unoGames && C.unoGames[conv.id] && C.unoGames[conv.id].status !== "ended") {
        fields.push('"uno_actions":[{"actor":"角色名","action":"play|draw|reject_play|join|start|quit","card":"牌名","color":"红|黄|蓝|绿"}]');
      }
      if (G.features.status) {
        if (conv.isGroup) {
          fields.push('"group_statuses":[{"name":"NPC角色名","env":"所处场景","action":"当前行动","mood":"当前心情","searches":["搜索词"],"cart":["购物车物品"],"reading":{"title":"在读书名","author":"作者","review":"短评"}}]');
        } else {
          fields.push('"status":{"env":"所处场景","action":"当前行动","mood":"当前心情","searches":["搜索词"],"cart":["购物车物品"],"reading":{"title":"在读书名","author":"作者","review":"短评"}}');
        }
      }
      if (G.features.review) fields.push('"review_title":"影评标题","review":"影评内容","stars":"★★★★☆"');

      sys += "\n【输出格式要求】在 `</cot>` 闭合后，只输出一个标准合法的英文半角 JSON 对象（可选字段：`{" + fields.join(",") + "}`）。禁止输出纯文本或全角标点。\n";
      return sys;
    }

    function buildFullContextMessages(convId, isSmsMode, forceSeeRecalls, extraMode) {
      let conv = getConvMeta(convId);
      if (!conv && String(convId || "").startsWith("unk_")) {
        const peer = (C.unknownSmsPeers || []).find((u) => u.id === convId);
        conv = { id: convId, name: (peer && peer.phone) || "未知号码", isGroup: false };
      }
      if (!conv) conv = C.contacts[0] ? getConvMeta(C.contacts[0].id) : { id: "temp", name: "角色", isGroup: false };

      const ctObj = C.contacts.find((c) => c.id === conv.id);
      const grpObj = C.groups.find((g) => g.id === conv.id);
      const canSeeRecalls = typeof forceSeeRecalls === "boolean" ? forceSeeRecalls : (Math.random() < 1 / 3);

      const cs = getConvSet(conv.id);
      const rawChD = Number(cs.chatDepth);
      const chDepth = isNaN(rawChD) ? 100 : rawChD;
      const log = (isSmsMode ? (C.smsMessages[UI.activeConvId || conv.id] || C.smsMessages[conv.id]) : C.messages[conv.id]) || [];
      const recent = chDepth <= 0 ? [] : log.filter((m) => {
        if (m.role === "user" && m.blocked && ctObj && ctObj.blockedByAI) return false;
        return true;
      }).slice(-chDepth);
      const trigger = recent.slice(-5).map((m) => (m.recalled && !m.seenByAI ? "" : m.c)).join(" ");
      let sys = buildSystemPrompt(conv, trigger, isSmsMode, canSeeRecalls, extraMode);

      if (grpObj && grpObj.avatar) {
        const gAvDesc = getImgMemoryDesc(grpObj.avatar);
        if (gAvDesc) {
          sys += "\n【当前群聊头像画面（已解析记忆）】" + gAvDesc + "\n";
        }
      }

      const pendingImages = [];
      const queueUnparsedImg = (src, label) => {
        if (!src || typeof src !== "string" || G.api.vision === false) return "";
        if (getImgMemoryDesc(src)) return "";
        const h = getImgHash(src);
        if (!h) return "";
        if (!pendingImages.some((x) => x.hash === h)) {
          pendingImages.push({ hash: h, src, label });
        }
        return h;
      };

      if (C.userProfile && C.userProfile.avatar && !(C.userProfile.avatarDesc && C.userProfile.avatarDesc.trim())) {
        queueUnparsedImg(C.userProfile.avatar, "玩家头像(" + getUserDisplayName() + ")");
      }
      if (grpObj && grpObj.avatar) {
        queueUnparsedImg(grpObj.avatar, "群聊「" + grpObj.name + "」的群头像");
      }

      const apiMsgs = [{ role: "system", content: sys }];

      let unseenRecallCount = 0;
      let unseenRecallTs = "";
      let unseenRecallRole = "user";
      const flushUnseenRecalls = () => {
        if (unseenRecallCount > 0) {
          const tTag = unseenRecallTs ? "[" + unseenRecallTs + "] " : "";
          apiMsgs.push({
            role: unseenRecallRole,
            content: tTag + "[玩家撤回了" + unseenRecallCount + "条消息，你没来得及看清具体内容]"
          });
          unseenRecallCount = 0;
          unseenRecallTs = "";
        }
      };

      recent.forEach((m) => {
        const timeTag = m.ts ? "[" + m.ts + "] " : "";
        if (m.recalled) {
          if (m.role !== "user") {
            flushUnseenRecalls();
            apiMsgs.push({
              role: "assistant",
              content: timeTag + (m.sender ? m.sender + "：" : "") + "[这是你主动撤回的一条消息（界面显示你撤回了一条消息，你完全记得自己刚发过这段话）：" + m.c + "]"
            });
            return;
          }
          const isSeen = typeof m.seenByAI === "boolean" ? m.seenByAI : canSeeRecalls;
          if (isSeen) {
            flushUnseenRecalls();
            apiMsgs.push({
              role: "user",
              content: timeTag + (m.sender ? m.sender + "：" : "") + "[玩家已撤回] " + m.c
            });
          } else {
            if (!unseenRecallTs) unseenRecallTs = m.ts || "";
            unseenRecallRole = "user";
            unseenRecallCount++;
          }
          return;
        }

        flushUnseenRecalls();
        if (m.role === "sys") {
          apiMsgs.push({ role: "user", content: timeTag + "[系统消息] " + m.c });
          return;
        }
        let prefix = "";
        let bodyTxt = m.c || "";
        if (m.ghost) prefix += "[系统后台提示：此条消息并不是你(" + (m.sender || conv.name) + ")本人发送，它自己突然就出现了！] ";
        if (m.t === "transfer") {
          prefix += "[转账 ID:" + m.id + " ￥" + m.amount + (m.targetReceiver ? " 收款人:" + m.targetReceiver : "") + " 状态:" + (m.status || "pending") + "] ";
          bodyTxt = "[转账备注：" + (m.c || "转账") + "]";
        } else if (m.t === "redpacket") {
          prefix += "[红包 ID:" + m.id + " ￥" + m.amount + " (" + (m.rpMode === "fixed" ? "普通红包" : "拼手气红包") + " 共" + (m.rpCount || 1) + "个)] ";
          bodyTxt = "[红包备注：" + (m.c || "恭喜发财，大吉大利") + "]";
        } else if (m.t === "intimate_invite") prefix += "[亲密付绑定邀请 状态:" + (m.status || "pending") + "] ";
        else if (m.t === "shop_share") prefix += "[分享商品卡片：《" + (m.shopTitle || "") + "》 价格:￥" + (m.amount || "0") + " 详情:" + (m.shopDesc || "") + "] ";
        else if (m.t === "x_share") prefix += "[转发自 X 的" + (m.xShareType === "comment" ? "评论" : "帖子") + " | 作者:" + (m.xAuthor || "") + " 内容：「" + (m.xContent || "") + "」" + (m.xSubNote ? " (" + m.xSubNote + ")" : "") + "] ";
        else if (m.t === "novel_share") prefix += "[分享小说《" + (m.novelTitle || "未知书名") + "》(作者:" + (m.novelAuthor || "佚名") + ") · " + (m.novelScopeLabel || "节选") + "：\n" + (m.novelContent || "") + "\n] ";
        else if (m.t === "shop_pay_req") prefix += "[请求代付订单 ID:" + m.id + "：《" + (m.shopTitle || "") + "》 金额:￥" + (m.amount || "0") + " 状态:" + (m.status || "pending") + "] ";
        else if (m.t === "file") prefix += "[发送文件: " + (m.fileName || "文件") + " (" + (m.fileSize || "") + ")]\n" + (m.fileContent ? "文件内容：\n" + m.fileContent + "\n" : "");
        else if (m.t === "photo" && m.src) {
          const cachedPhotoDesc = getImgMemoryDesc(m.src);
          if (cachedPhotoDesc) {
            prefix += "[图片记忆：" + cachedPhotoDesc + "] ";
          } else {
            const h = queueUnparsedImg(m.src, "聊天图片(" + (m.ts || "") + ")");
            if (h) prefix += "[初次发送的新图片 ID:" + h + "，请查看附图并解析记录] ";
          }
        }

        const txtLine = timeTag + (m.sender ? m.sender + "：" : "") + prefix + bodyTxt;
        apiMsgs.push({ role: m.role === "user" ? "user" : "assistant", content: txtLine });
      });
      flushUnseenRecalls();

      (C.moments || []).slice(0, 6).forEach((m) => {
        if (!Array.isArray(m.images) || !m.images.length) return;
        if (!isMomentVisibleToChar(m, conv.isGroup ? null : conv.id, false)) return;
        m.images.slice(0, 9).forEach((imgUrl, idx) => {
          if (imgUrl && !getImgMemoryDesc(imgUrl)) {
            queueUnparsedImg(imgUrl, m.author + "的朋友圈配图(第" + (idx + 1) + "张)");
          }
        });
      });

      if (pendingImages.length > 0 && G.api.vision !== false) {
        const visionInstruction =
          "【初次图像视觉解析任务】\n" +
          "以下共有 " + pendingImages.length + " 张初次出现、尚未解析记录的图片（包含头像、群头像、聊天新图片或朋友圈九宫格配图）。\n" +
          "请仔细观察每张图片，并在本次返回的 JSON 根部额外输出字段 `\"image_descriptions\":{...}`，将每个图片 ID 对应的详细画面描述（30～80字，包含主体、风格、细节、氛围）记录下来。系统会自动将其永久转化为文字记忆，后续轮次不再重复发送原图：\n" +
          pendingImages.map((it, idx) => (idx + 1) + ". 图片ID `" + it.hash + "` —— 来源：" + it.label).join("\n");

        const contentParts = [{ type: "text", text: visionInstruction }];
        pendingImages.forEach((it) => {
          contentParts.push({ type: "text", text: "▼ 图片ID `" + it.hash + "` (" + it.label + ")：" });
          contentParts.push({ type: "image_url", image_url: { url: it.src } });
        });
        apiMsgs.push({ role: "user", content: contentParts });
      }

      const sysTok = estimateTokens(sys);
      const chatTok = estimateTokens(recent.map((m) => m.c + (m.fileContent || "")).join("\n"));
      return {
        conv,
        sys,
        apiMsgs,
        pendingImages,
        canSeeRecalls,
        totalTokens: sysTok + chatTok,
        breakdown: { sysTok, chatTok, msgCount: recent.length }
      };
    }

    // 第 5 条：群内拉入的新 NPC 先存入后台 npcVault，不直接塞进玩家通讯录，只有通过好友申请才进通讯录！
    function ensureContactExists(nameStr, personaStr, forceAddContact) {
      const s = String(nameStr || "").trim();
      if (!s || s === getUserDisplayName()) return null;
      let ct = findContactByNameOrRemark(s);
      if (ct) {
        if (personaStr && !ct.persona) ct.persona = personaStr;
        return ct;
      }
      if (!C.npcVault) C.npcVault = {};
      if (!C.npcVault[s]) {
        C.npcVault[s] = { name: s, persona: personaStr || "在群聊中结识的角色", onlineStatus: "在线" };
      } else if (personaStr) {
        C.npcVault[s].persona = personaStr;
      }
      if (forceAddContact) {
        ct = {
          id: uid("ct"),
          name: s,
          remark: "",
          onlineStatus: (C.npcVault[s] && C.npcVault[s].onlineStatus) || "在线",
          avatar: "",
          persona: C.npcVault[s].persona,
          chatBg: "",
          groupId: "",
          blockedByUser: false,
          blockedByAI: false,
          customApi: { enabled: false, url: "", key: "", model: "" }
        };
        C.contacts.push(ct);
        return ct;
      }
      return null;
    }

    const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));

    async function applyAIResponseObject(convId, conv, obj, isSmsMode) {
      if (!obj || typeof obj !== "object") return;
      const userName = getUserDisplayName();
      let realCharId = convId;
      if (isSmsMode) {
        const thr = (C.smsThreads || []).find((t) => t.id === convId);
        if (thr && thr.charId) realCharId = thr.charId;
      }
      const ctObj = C.contacts.find((c) => c.id === realCharId);

      // 自动保存初次识图的文字描述到 C.imageMemories（永久记忆）
      if (obj.image_descriptions && typeof obj.image_descriptions === "object") {
        if (!C.imageMemories || typeof C.imageMemories !== "object") C.imageMemories = {};
        Object.keys(obj.image_descriptions).forEach((hashKey) => {
          const descText = String(obj.image_descriptions[hashKey] || "").trim();
          if (!descText) return;
          // 尝试匹配图片原图与标签
          let foundSrc = "";
          let foundLabel = "图像记忆";
          if (C.userProfile && C.userProfile.avatar && getImgHash(C.userProfile.avatar) === hashKey) {
            foundSrc = C.userProfile.avatar;
            foundLabel = "玩家头像 (" + userName + ")";
          }
          (C.groups || []).forEach((g) => {
            if (g.avatar && getImgHash(g.avatar) === hashKey) {
              foundSrc = g.avatar;
              foundLabel = "群头像 (" + g.name + ")";
            }
          });
          Object.keys(C.messages || {}).forEach((cid) => {
            (C.messages[cid] || []).forEach((m) => {
              if (m.src && getImgHash(m.src) === hashKey) {
                foundSrc = m.src;
                foundLabel = "聊天图片 (" + (m.sender || userName) + ")";
              }
            });
          });
          (C.moments || []).forEach((m) => {
            (m.images || []).forEach((imgUrl, idx) => {
              if (imgUrl && getImgHash(imgUrl) === hashKey) {
                foundSrc = imgUrl;
                foundLabel = m.author + "的朋友圈配图#" + (idx + 1);
              }
            });
          });
          C.imageMemories[hashKey] = {
            id: hashKey,
            label: foundLabel,
            src: foundSrc,
            desc: descText,
            ts: nowFullStr()
          };
        });
      }

      let newlyCreatedGroup = null;
      const groupsToCreate = [];
      if (Array.isArray(obj.create_groups)) {
        obj.create_groups.forEach((cg) => { if (cg && cg.name) groupsToCreate.push(cg); });
      }
      if (obj.create_group) {
        if (Array.isArray(obj.create_group)) {
          obj.create_group.forEach((cg) => { if (cg && cg.name) groupsToCreate.push(cg); });
        } else if (obj.create_group.name) {
          groupsToCreate.push(obj.create_group);
        }
      }
      groupsToCreate.forEach((cgItem) => {
        if (Array.isArray(cgItem.new_characters)) {
          cgItem.new_characters.forEach((nc) => {
            if (nc && nc.name) ensureContactExists(nc.name, nc.persona, false);
          });
        }
        const gid = uid("grp");
        const rawMembersArr = Array.isArray(cgItem.members) ? cgItem.members.map(String) : [];
        const hasUserInMembers = rawMembersArr.some((m) => m.trim() === userName || m.trim() === "我" || m.trim() === "玩家");
        const inc = cgItem.include_user !== undefined ? !!cgItem.include_user : (hasUserInMembers || true);
        const creator = String(cgItem.creator || (!conv.isGroup ? conv.name : (rawMembersArr[0] || "群主"))).trim();
        const rawMems = [creator, ...rawMembersArr];
        const mems = [];
        rawMems.forEach((nm) => {
          const s = String(nm || "").trim();
          if (s && s !== userName && s !== "我" && s !== "玩家" && !mems.includes(s)) {
            ensureContactExists(s, "", false);
            mems.push(s);
          }
        });
        const newGrpObj = {
          id: gid,
          name: String(cgItem.name),
          avatar: "",
          pinned: false,
          lastActive: Date.now(),
          members: mems,
          includeUser: inc,
          owner: creator,
          admins: [],
          muted: [],
          announcement: "",
          todos: [],
          enableLevels: false,
          enableTitles: false,
          levelNames: ["潜水", "冒泡", "吐槽", "活跃", "话唠", "传说"],
          memberTitles: {},
          memberExp: {},
          wearLevel: {},
          wearTitle: {},
          groupExp: 0
        };
        newlyCreatedGroup = newGrpObj;
        C.groups.unshift(newGrpObj);
        pushMsg(gid, { role: "sys", c: creator + " 创建了群聊「" + cgItem.name + "」" + (inc ? "" : "（未拉你进群，当前为暗中旁观模式）") + "（共 " + (mems.length + (inc ? 1 : 0)) + " 人）" });
        const initMsgs = Array.isArray(cgItem.initial_messages) ? cgItem.initial_messages : (Array.isArray(cgItem.messages) ? cgItem.messages : []);
        initMsgs.forEach((im) => {
          if (im && im.c) pushMsg(gid, { role: "assistant", sender: im.sender || creator, t: im.t || "text", c: String(im.c || "") });
        });
        C.unread[gid] = Math.max(1, C.unread[gid] || 0);
        showToast(creator + " 创建了新群聊：" + cgItem.name);
      });

      const createAndPushAIFriendReq = (npcNameStr, personaStr, reasonStr, fromGrpId) => {
        const nm = String(npcNameStr || "").trim();
        if (!nm) return;
        const existFriend = findContactByNameOrRemark(nm);
        if (existFriend && !existFriend.deletedByUser && !existFriend.deletedByAI) return;
        const savedAv = (existFriend && existFriend.avatar) || (C.npcVault && C.npcVault[nm] && C.npcVault[nm].avatar) || "";
        if (!existFriend) ensureContactExists(nm, personaStr || "", false);
        if (C.npcVault && C.npcVault[nm] && savedAv) C.npcVault[nm].avatar = savedAv;
        let reqItem = (C.friendRequests || []).find((r) => r.npcName === nm);
        if (!reqItem) {
          reqItem = { id: uid("freq"), npcName: nm, avatar: savedAv, groupId: fromGrpId || "", direction: "to_user", status: "pending", logs: [], ts: nowFullStr() };
          C.friendRequests.unshift(reqItem);
        } else {
          reqItem.direction = "to_user";
          reqItem.status = "pending";
          reqItem.ts = nowFullStr();
          if (savedAv) reqItem.avatar = savedAv;
        }
        reqItem.logs.push({ sender: nm, text: String(reasonStr || "请求添加你为好友"), ts: nowFullStr() });
        pushTopBanner("friendReq", "新好友申请 · " + nm, String(reasonStr || "请求添加你为好友"), () => {
          UI.view = "me_sub"; UI.meSub = "friend_reqs"; render();
        });
      };

     if (Array.isArray(obj.friend_requests_from_ai)) {
        obj.friend_requests_from_ai.forEach((fr) => {
          if (!fr) return;
          const applicantName = fr.applicant || fr.sender || fr.npc_name;
          if (applicantName) createAndPushAIFriendReq(applicantName, "", fr.reason, convId);
        });
      }

      if (obj.friend_action === "apply" && ctObj) {
        createAndPushAIFriendReq(ctObj.name, ctObj.persona, obj.friend_apply_reason || "请求重新添加你为好友", "");
      }

      if (Array.isArray(obj.group_join_requests)) {
        obj.group_join_requests.forEach((gjr) => {
          if (!gjr || !gjr.group_name) return;
          const gName = String(gjr.group_name).trim();
          const targetGrp = C.groups.find((g) => g.name === gName || g.name.includes(gName));
          if (!targetGrp) return;
          const applicant = String(gjr.applicant || (!conv.isGroup ? conv.name : "")).trim();
          if (!applicant || targetGrp.members.includes(applicant)) return;
          const reason = String(gjr.reason || "请求加入群聊").trim();
          if (!Array.isArray(C.groupRequests)) C.groupRequests = [];
          let exReq = C.groupRequests.find((r) => r.groupId === targetGrp.id && r.applicant === applicant && r.status === "pending");
          if (!exReq) {
            exReq = {
              id: uid("greq"),
              groupId: targetGrp.id,
              groupName: targetGrp.name,
              applicant,
              reason,
              status: "pending",
              ts: nowFullStr()
            };
            C.groupRequests.unshift(exReq);
          } else {
            exReq.reason = reason;
            exReq.ts = nowFullStr();
          }
          if (isUserGroupManager(targetGrp)) {
            pushTopBanner("friendReq", "新入群申请 · " + targetGrp.name, applicant + " 申请入群：" + reason, () => {
              UI.view = "me_sub"; UI.meSub = "group_reqs"; render();
            });
          }
        });
      }

      if (obj.online_status && ctObj) {
        ctObj.onlineStatus = String(obj.online_status).trim();
      }
      if (obj.nickname && ctObj) {
        ctObj.nickname = String(obj.nickname).trim();
      }
      if (Array.isArray(obj.member_online_statuses)) {
        obj.member_online_statuses.forEach((ms) => {
          if (!ms || !ms.name || !ms.status) return;
          const mCt = findContactByNameOrRemark(ms.name);
          if (mCt) mCt.onlineStatus = String(ms.status).trim();
          else if (C.npcVault && C.npcVault[ms.name]) C.npcVault[ms.name].onlineStatus = String(ms.status).trim();
        });
      }

      const targetCtForRel = ctObj || findContactByNameOrRemark(obj.actor || obj.sender || conv.name);
      const targetRelId = targetCtForRel ? targetCtForRel.id : realCharId;
      const targetRelName = targetCtForRel ? displayTitleName(targetCtForRel) : conv.name;

      if (obj.block_action === "block" && targetCtForRel) {
        targetCtForRel.blockedByAI = true;
        pushMsg(targetRelId, { role: "sys", c: targetRelName + " 已将你拉黑" });
        showToast(targetRelName + " 已将你拉黑", true);
      } else if (obj.block_action === "unblock" && targetCtForRel) {
        targetCtForRel.blockedByAI = false;
        pushMsg(targetRelId, { role: "sys", c: targetRelName + " 解除了对你的拉黑" });
        showToast(targetRelName + " 解除了对你的拉黑");
      }

      if ((obj.friend_action === "delete" || obj.friend_action === "del") && targetCtForRel) {
        targetCtForRel.deletedByAI = true;
        pushMsg(targetRelId, { role: "sys", c: targetRelName + " 已将你删除好友" });
        showToast(targetRelName + " 已将你删除好友", true);
      }

      if (Array.isArray(obj.shop_pay_actions)) {
        const list = C.messages[realCharId] || [];
        obj.shop_pay_actions.forEach((spa) => {
          if (!spa) return;
          const m = list.find((x) => (x.id === spa.id || x.status === "pending") && x.t === "shop_pay_req");
          if (!m || m.status !== "pending") return;
          const actorName = spa.actor || conv.name || "对方";
          const ord = (C.shopOrders || []).find((o) => o.reqMsgId === m.id || (o.title === m.shopTitle && o.payType === "friend_pay"));
          if (spa.action === "reject") {
            m.status = "rejected";
            if (ord) ord.payLabel = "找「" + actorName + "」代付(已拒绝)";
            pushMsg(realCharId, { role: "sys", c: actorName + " 拒绝了你的代付请求《" + (m.shopTitle || "商品") + "》" });
          } else {
            m.status = "accepted";
            if (ord) {
              ord.payType = "intimate";
              ord.payerCharId = realCharId;
              ord.payLabel = "由「" + actorName + "」代付买单";
            }
            pushMsg(realCharId, { role: "sys", c: actorName + " 已为你代付购买《" + (m.shopTitle || "商品") + "》 ￥" + m.amount });
          }
        });
      }
      if (Array.isArray(obj.transfer_actions)) {
        const list = C.messages[realCharId] || [];
        obj.transfer_actions.forEach((ta) => {
          if (!ta) return;
          const m = list.find((x) => (x.id === ta.id || x.status === "pending") && x.t === "transfer");
          if (!m || m.status !== "pending") return;
          const actorName = ta.actor || (m.targetReceiver || conv.name || "对方");
          if (m.targetReceiver && ta.actor && m.targetReceiver !== ta.actor) return;
          if (ta.action === "refund" || ta.action === "reject") {
            m.status = "refunded";
            if (m.role === "user") adjustWallet(parseFloat(m.amount) || 0);
            pushMsg(realCharId, { role: "sys", c: actorName + " 退回了转账 ￥" + m.amount });
          } else {
            m.status = "accepted";
            pushMsg(realCharId, { role: "sys", c: actorName + " 已收款 ￥" + m.amount });
          }
        });
      }

      const deliverIntimateInviteToPrivate = (senderNameStr, noteText, alsoNotifyGroup) => {
        const targetCt = findContactByNameOrRemark(senderNameStr || conv.name);
        if (!targetCt) return;
        const newIpId = uid("ip");
        C.userProfile.intimatePay = C.userProfile.intimatePay.filter((x) => x.charId !== targetCt.id);
        C.userProfile.intimatePay.push({ id: newIpId, charId: targetCt.id, charName: displayTitleName(targetCt), type: "ai_pays", status: "pending_user", limit: 5200 });
        pushMsg(targetCt.id, {
          role: "assistant",
          sender: targetCt.name,
          t: "intimate_invite",
          ipId: newIpId,
          status: "pending",
          c: String(noteText || "邀请你绑定我的亲密付额度")
        });
        if (alsoNotifyGroup && conv.isGroup) {
          pushMsg(convId, { role: "sys", c: displayTitleName(targetCt) + " 已向你的私聊发送了一张「亲密付绑定邀请卡」" });
        }
        showToast(displayTitleName(targetCt) + " 向你发来了亲密付邀请卡");
      };

      if (obj.intimate_pay_action) {
        const list = C.messages[realCharId] || [];
        const pendingCard = list.find((x) => x.t === "intimate_invite" && x.role === "user" && x.status === "pending");
        const targetCt = ctObj || findContactByNameOrRemark(conv.name);
        let ip = targetCt ? C.userProfile.intimatePay.find((x) => x.charId === targetCt.id) : null;
        if (obj.intimate_pay_action === "invite") {
          deliverIntimateInviteToPrivate(targetCt ? targetCt.name : conv.name, "邀请你绑定我的亲密付额度", conv.isGroup);
        } else if (obj.intimate_pay_action === "accept" && targetCt) {
          if (pendingCard) pendingCard.status = "accepted";
          if (ip) ip.status = "active";
          else C.userProfile.intimatePay.push({ id: uid("ip"), charId: targetCt.id, charName: displayTitleName(targetCt), type: "user_pays", status: "active", limit: 5200 });
          pushMsg(realCharId, { role: "sys", c: displayTitleName(targetCt) + " 已同意绑定你的「亲密付」" });
        } else if (obj.intimate_pay_action === "reject" && targetCt) {
          if (pendingCard) pendingCard.status = "rejected";
          if (ip) C.userProfile.intimatePay = C.userProfile.intimatePay.filter((x) => x.id !== ip.id);
          pushMsg(realCharId, { role: "sys", c: displayTitleName(targetCt) + " 拒绝了你的「亲密付」邀请" });
        }
      }

      const rawMessages = Array.isArray(obj.messages) ? obj.messages : [];
      const privArr = []
        .concat(Array.isArray(obj.private_messages) ? obj.private_messages : [])
        .concat(Array.isArray(obj.cross_private_messages) ? obj.cross_private_messages : []);
      const grpArr = []
        .concat(Array.isArray(obj.group_messages) ? obj.group_messages : [])
        .concat(Array.isArray(obj.cross_group_messages) ? obj.cross_group_messages : []);
      const smsArr = Array.isArray(obj.sms_messages) ? obj.sms_messages : [];

      rawMessages.forEach((m) => {
        if (!m) return;
        if (m.group_name || m.groupId) {
          grpArr.push(m);
        } else if (isSmsMode && !smsArr.length && !privArr.length && !grpArr.length) {
          const txtVal = m.c || (m.t && !["text", "voice", "image", "video", "sticker", "transfer", "redpacket", "rps", "dice", "intimate_invite", "inspect_user_req"].includes(m.t) ? m.t : "");
          if (txtVal) smsArr.push({ sender: m.sender || conv.name, c: String(txtVal) });
        } else if (conv.isGroup) {
          grpArr.push(Object.assign({ group_name: conv.name }, m));
        } else {
          privArr.push(m);
        }
      });

      const deliverChatMsgItem = async (targetConvId, isGrpTarget, m, idx) => {
        if (!m) return;
        if (!m.c && m.t && !["text", "voice", "image", "video", "sticker", "transfer", "redpacket", "rps", "dice", "intimate_invite", "inspect_user_req"].includes(m.t)) {
          m.c = String(m.t);
          m.t = "text";
        }
        if (idx > 0 && G.gen.stream === false) {
          await sleepMs(Math.min(900, Math.max(300, String(m.c || "").length * 24)));
        }
        const tMeta = getConvMeta(targetConvId);
        if (!tMeta) return;
        if (!isGrpTarget) {
          const tCt = C.contacts.find((c) => c.id === targetConvId);
          if (tCt && (tCt.deletedByUser || tCt.deletedByAI)) return;
        } else if (m.sender && (tMeta.muted || []).includes(m.sender)) {
          const mutedCt = findContactByNameOrRemark(m.sender);
          if (mutedCt && m.c && !mutedCt.deletedByUser && !mutedCt.deletedByAI) {
            pushMsg(mutedCt.id, { role: "assistant", sender: mutedCt.name, t: "text", c: String(m.c) });
            showToast(displayTitleName(mutedCt) + " 发来一条私聊消息");
          }
          return;
        }

        const senderName = m.sender || (!conv.isGroup ? conv.name : tMeta.name);
        const allowedStks = getAllowedStickersForConv(targetConvId);
        const notifyChatPop = (previewStr) => {
          const bTitle = isGrpTarget ? ("群聊 · " + tMeta.name) : displayNameByRaw(senderName);
          const bBody = isGrpTarget ? (displayNameByRaw(senderName) + "：" + previewStr) : previewStr;
          pushTopBanner("chat", bTitle, bBody, () => {
            UI.activeConvId = targetConvId; UI.view = "chat"; render(); scrollChatBottom();
          });
        };

        if (m.t === "rps") {
          const choices = ["石头", "剪刀", "布"];
          const pick = choices[Math.floor(Math.random() * choices.length)];
          pushMsg(targetConvId, { role: "assistant", sender: senderName, t: "rps", c: pick });
          render(); scrollChatBottom();
          notifyChatPop("[猜拳] " + pick);
          return;
        }
        if (m.t === "dice") {
          const pt = Math.floor(1 + Math.random() * 6);
          const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
          pushMsg(targetConvId, { role: "assistant", sender: senderName, t: "dice", c: diceFaces[pt - 1] + " " + pt + "点" });
          render(); scrollChatBottom();
          notifyChatPop("[骰子] " + pt + "点");
          return;
        }
        if (m.t === "sticker") {
          const stk = allowedStks.find((s) => s.name === m.n) || findStickerAnywhereByName(m.n) || allowedStks[0];
          if (stk) {
            pushMsg(targetConvId, { role: "assistant", sender: senderName, t: "sticker", c: "[表情:" + stk.name + "]", src: stk.src });
            render(); scrollChatBottom();
            notifyChatPop("[表情] " + stk.name);
          }
          return;
        }
        if (m.t === "transfer") {
          const amt = (parseFloat(m.amount) || 52).toFixed(2);
          const target = isGrpTarget ? (m.target || m.targetReceiver || userName) : userName;
          pushMsg(targetConvId, { role: "assistant", sender: senderName, t: "transfer", targetReceiver: target, amount: amt, status: "pending", c: String(m.c || ("转账给 " + target)) });
          render(); scrollChatBottom();
          notifyChatPop("[转账 ￥" + amt + "] " + String(m.c || ""));
          return;
        }
        if (m.t === "redpacket") {
          const mode = m.rpMode === "fixed" ? "fixed" : "lucky";
          const cnt = isGrpTarget ? Math.max(1, parseInt(m.count || m.rpCount, 10) || getGroupTotalCount(tMeta) || 2) : 1;
          const rawAmt = parseFloat(m.amount) || 66;
          const totalAmt = mode === "fixed" ? (rawAmt * cnt).toFixed(2) : rawAmt.toFixed(2);
          pushMsg(targetConvId, {
            role: "assistant",
            sender: senderName,
            t: "redpacket",
            rpMode: mode,
            amount: totalAmt,
            perAmount: mode === "fixed" ? rawAmt.toFixed(2) : "",
            rpCount: cnt,
            rpRemaining: parseFloat(totalAmt),
            rpClaims: [],
            status: "pending",
            c: String(m.c || "恭喜发财，大吉大利")
          });
          render(); scrollChatBottom();
          notifyChatPop("[红包] " + String(m.c || "恭喜发财"));
          return;
        }
        if (m.t === "intimate_invite") {
          deliverIntimateInviteToPrivate(senderName, m.c || "邀请你绑定亲密付", isGrpTarget);
          render(); scrollChatBottom();
          notifyChatPop("[亲密付绑定邀请]");
          return;
        }
        if (m.t === "inspect_user_req") {
          pushMsg(targetConvId, { role: "assistant", sender: senderName, t: "inspect_user_req", c: String(m.c || "让我检查一下你的手机") });
          render(); scrollChatBottom();
          notifyChatPop("[请求检查你的手机]");
          return;
        }
        if (!m.c) return;
        const msgType = ["voice", "image", "video"].includes(m.t) ? m.t : "text";
        pushMsg(targetConvId, {
          role: "assistant",
          sender: senderName,
          t: msgType,
          c: String(m.c),
          dur: m.dur || Math.max(2, Math.min(30, Math.ceil(String(m.c).length / 3))),
          quote: m.quote ? { sender: "", c: String(m.quote) } : null,
          recalled: !!m.recalled
        });
        render(); scrollChatBottom();
        const prevText = m.recalled ? "撤回了一条消息" : msgType === "voice" ? "[语音] " + String(m.c) : msgType === "image" ? "[图片]" : msgType === "video" ? "[视频]" : String(m.c);
        notifyChatPop(prevText);
      };

      for (let i = 0; i < privArr.length; i++) {
        const pm = privArr[i];
        if (!pm) continue;
        const targetCt = (pm.sender && findContactByNameOrRemark(pm.sender)) || ctObj;
        if (!targetCt) continue;
        await deliverChatMsgItem(targetCt.id, false, pm, i);
      }

      for (let i = 0; i < grpArr.length; i++) {
        const gm = grpArr[i];
        if (!gm) continue;
        const gName = String(gm.group_name || "").trim();
        let targetGrp = (gm.groupId && C.groups.find((g) => g.id === gm.groupId)) ||
                        (gName && C.groups.find((g) => g.name === gName || g.name.includes(gName))) ||
                        (conv.isGroup ? C.groups.find((g) => g.id === conv.id) : null) ||
                        newlyCreatedGroup ||
                        (ctObj ? C.groups.find((g) => isCharInGroup(ctObj, g)) : null);
        if (!targetGrp && gName) {
          targetGrp = {
            id: uid("grp"),
            name: gName,
            avatar: "",
            pinned: false,
            lastActive: Date.now(),
            members: [gm.sender || conv.name],
            includeUser: true,
            owner: gm.sender || conv.name,
            admins: [],
            muted: [],
            announcement: "",
            todos: [],
            enableLevels: false,
            enableTitles: false,
            levelNames: ["潜水", "冒泡", "吐槽", "活跃", "话唠", "传说"],
            memberTitles: {},
            memberExp: {},
            wearLevel: {},
            wearTitle: {},
            groupExp: 0
          };
          C.groups.unshift(targetGrp);
        }
        if (targetGrp) {
          await deliverChatMsgItem(targetGrp.id, true, gm, i);
        }
      }

      if (Array.isArray(obj.redpacket_claims)) {
        obj.redpacket_claims.forEach((rc) => {
          if (!rc) return;
          const targetMsg = (C.messages[realCharId] || []).find((x) => (x.id === rc.id || x.status === "pending") && x.t === "redpacket");
          if (targetMsg) claimRedPacket(realCharId, targetMsg.id, rc.claimer || conv.name);
        });
      }

      if (conv.isGroup && Array.isArray(obj.uno_actions)) {
        obj.uno_actions.forEach((ua) => {
          if (!ua || !ua.action) return;
          const actor = ua.actor || conv.name;
          const g = C.unoGames[convId];
          if (ua.action === "invite") {
            initUnoInvite(convId, actor, ua.rule_mode || (Math.random() < 0.5 ? "stack" : "standard"));
          } else if (ua.action === "join") {
            if (!g || g.status === "ended") initUnoInvite(convId, actor, ua.rule_mode || "standard");
            const curG = C.unoGames[convId];
            if (curG && curG.status === "inviting" && !curG.players.includes(actor)) {
              curG.players.push(actor);
              pushMsg(convId, { role: "sys", c: actor + " 加入了 UNO 牌局（当前 " + curG.players.length + " 人：" + curG.players.join("、") + "）" });
            }
          } else if (ua.action === "decline") {
            if (g && g.status === "inviting" && !g.declined.includes(actor)) {
              g.declined.push(actor);
              pushMsg(convId, { role: "sys", c: actor + " 婉拒了 UNO 牌局" });
            }
          } else if (ua.action === "start") {
            if (g && g.status === "inviting") startUnoGame(convId);
          } else if (["reject_play", "challenge", "play", "draw", "quit", "stop"].includes(ua.action)) {
            if (g && g.status === "inviting" && g.players.length >= 2) startUnoGame(convId);
            executeUnoMove(convId, actor, ua.action, ua.card, ua.color);
          }
        });
      }

      if (Array.isArray(obj.group_ops) && obj.group_ops.length) {
        obj.group_ops.forEach((gop) => {
          if (!gop || !gop.op) return;
          const grp = (gop.group_name && C.groups.find((g) => g.name === gop.group_name || g.name.includes(gop.group_name))) ||
                      C.groups.find((g) => g.id === convId) ||
                      newlyCreatedGroup ||
                      C.groups[0];
          if (!grp) return;
          const actor = gop.actor || (!conv.isGroup ? conv.name : grp.owner) || "管理员";
          const actorIsOwner = grp.owner === actor || (!conv.isGroup && newlyCreatedGroup && newlyCreatedGroup.id === grp.id);
          const actorIsAdmin = actorIsOwner || (grp.admins || []).includes(actor);
          if (gop.op === "leave_group" || gop.op === "quit_group") {
            const leaver = gop.actor || (!conv.isGroup ? conv.name : gop.target);
            if (leaver && grp.members.includes(leaver)) {
              grp.members = grp.members.filter((m) => m !== leaver);
              grp.admins = (grp.admins || []).filter((a) => a !== leaver);
              if (grp.owner === leaver) {
                grp.owner = grp.admins[0] || grp.members[0] || (grp.includeUser !== false ? userName : "");
              }
              pushMsg(grp.id, { role: "sys", c: leaver + " 退出了群聊" });
            }
          } else if (gop.op === "invite" && gop.target) {
            if (gop.target === userName || gop.target === "我" || gop.target === "玩家") {
              grp.includeUser = true;
              pushMsg(grp.id, { role: "sys", c: actor + " 邀请你加入了群聊" });
            } else {
              ensureContactExists(gop.target, gop.new_char_persona, false);
              if (!grp.members.includes(gop.target)) {
                grp.members.push(gop.target);
                pushMsg(grp.id, { role: "sys", c: actor + " 邀请 " + gop.target + " 加入了群聊" });
              }
            }
          } else if (gop.op === "toggle_wear_level") {
            if (!grp.wearLevel) grp.wearLevel = {};
            grp.wearLevel[actor] = grp.wearLevel[actor] === false ? true : false;
          } else if (gop.op === "toggle_wear_title") {
            if (!grp.wearTitle) grp.wearTitle = {};
            grp.wearTitle[actor] = grp.wearTitle[actor] === false ? true : false;
          } else if (actorIsAdmin) {
            if ((gop.op === "approve_join" || gop.op === "reject_join") && gop.target) {
              const req = (C.groupRequests || []).find((r) => r.groupId === grp.id && r.status === "pending" && (r.id === gop.target || r.applicant === gop.target));
              if (req) {
                req.handledBy = actor;
                req.handledTs = nowFullStr();
                if (gop.op === "approve_join") {
                  req.status = "accepted";
                  if (!grp.members.includes(req.applicant)) grp.members.push(req.applicant);
                  pushMsg(grp.id, { role: "sys", c: actor + " 批准了 " + req.applicant + " 的入群申请" });
                } else {
                  req.status = "rejected";
                  pushMsg(grp.id, { role: "sys", c: actor + " 拒绝了 " + req.applicant + " 的入群申请" });
                }
              }
            } else if (gop.op === "rename" && gop.text) {
              grp.name = String(gop.text).trim();
              pushMsg(grp.id, { role: "sys", c: actor + " 将群名修改为「" + grp.name + "」" });
            } else if (gop.op === "set_ann") {
              grp.announcement = String(gop.text || "").trim();
              pushMsg(grp.id, { role: "sys", c: actor + " 发布了新群公告：" + grp.announcement });
            } else if (gop.op === "clear_ann") {
              grp.announcement = "";
              pushMsg(grp.id, { role: "sys", c: actor + " 清空了群公告" });
            } else if (gop.op === "add_todo" && gop.text) {
              grp.todos.push({ id: uid("td"), text: String(gop.text), done: false });
              pushMsg(grp.id, { role: "sys", c: actor + " 添加了群待办：" + gop.text });
            } else if (gop.op === "del_todo") {
              grp.todos = (grp.todos || []).filter((t) => t.id !== gop.target && t.text !== gop.target);
              pushMsg(grp.id, { role: "sys", c: actor + " 删除了一条群待办" });
            } else if (gop.op === "kick" && gop.target && gop.target !== grp.owner) {
              if (gop.target === userName) {
                grp.includeUser = false;
                pushMsg(grp.id, { role: "sys", c: actor + " 将你移出了群聊（已转为旁观模式）" });
              } else {
                grp.members = (grp.members || []).filter((m) => m !== gop.target);
                pushMsg(grp.id, { role: "sys", c: actor + " 将 " + gop.target + " 移出了群聊" });
              }
            } else if (gop.op === "mute" && gop.target && gop.target !== grp.owner) {
              if (!grp.muted.includes(gop.target)) grp.muted.push(gop.target);
              pushMsg(grp.id, { role: "sys", c: actor + " 将 " + gop.target + " 禁言" });
            } else if (gop.op === "unmute" && gop.target) {
              grp.muted = (grp.muted || []).filter((m) => m !== gop.target);
              pushMsg(grp.id, { role: "sys", c: actor + " 解除了 " + gop.target + " 的禁言" });
            } else if (actorIsOwner && gop.op === "set_admin" && gop.target) {
              if (!grp.admins.includes(gop.target)) grp.admins.push(gop.target);
              pushMsg(grp.id, { role: "sys", c: actor + " 将 " + gop.target + " 设为群管理员" });
            } else if (actorIsOwner && gop.op === "unset_admin" && gop.target) {
              grp.admins = (grp.admins || []).filter((m) => m !== gop.target);
              pushMsg(grp.id, { role: "sys", c: actor + " 取消了 " + gop.target + " 的管理员身份" });
            } else if (actorIsOwner && gop.op === "transfer_owner" && gop.target) {
              grp.owner = gop.target;
              pushMsg(grp.id, { role: "sys", c: actor + " 将群主转让给了 " + gop.target });
            } else if (actorIsOwner && gop.op === "set_title" && gop.target) {
              if (!grp.memberTitles) grp.memberTitles = {};
              const newT = String(gop.text || "").trim();
              grp.memberTitles[gop.target] = newT;
              pushMsg(grp.id, { role: "sys", c: newT ? (actor + " 授予了 " + gop.target + " 专属群头衔「" + newT + "」") : (actor + " 取消了 " + gop.target + " 的专属群头衔") });
            } else if (actorIsOwner && gop.op === "set_level_names" && gop.text) {
              const parts = String(gop.text).split(/[,，、/]/).map((s) => s.trim()).filter(Boolean);
              if (parts.length === 6) {
                grp.levelNames = parts;
                pushMsg(grp.id, { role: "sys", c: actor + " 更新了本群活跃等级名称：" + parts.join(" / ") });
              }
            }
          }
        });
      }

      smsArr.forEach((sm) => {
        if (!sm || !sm.c) return;
        const senderCt = (sm.sender ? findContactByNameOrRemark(sm.sender) : null) || (!sm.virtual_phone ? ctObj : null);
        if (senderCt && !sm.virtual_phone) {
          const mainPh = C.userProfile.mainPhone || "138-0013-8000";
          const existThrs = (C.smsThreads || []).filter((t) => t.charId === senderCt.id);
          const targetThr = existThrs[0] || getOrCreateSmsThread(senderCt.id, "", mainPh);
          pushSms(targetThr.id, { role: "assistant", sender: senderCt.name, phone: senderCt.name, c: String(sm.c) });
          pushTopBanner("sms", "新短信 · " + displayTitleName(senderCt), String(sm.c), () => {
            UI.activeConvId = targetThr.id; UI.view = "sms_chat"; render(); scrollChatBottom();
          });
        } else {
          const vPhone = sm.virtual_phone || (sm.sender && /^[0-9\-+]+$/.test(sm.sender) ? sm.sender : ("170-" + Math.floor(1000 + Math.random() * 9000) + "-" + Math.floor(1000 + Math.random() * 9000)));
          const unkPeer = ensureUnknownSmsPeer(vPhone);
          pushSms(unkPeer.id, { role: "assistant", sender: unkPeer.peerPhone || vPhone, phone: unkPeer.peerPhone || vPhone, c: String(sm.c) });
          pushTopBanner("sms", "陌生短信 · " + (unkPeer.peerPhone || vPhone), String(sm.c), () => {
            UI.activeConvId = unkPeer.id; UI.view = "sms_chat"; render(); scrollChatBottom();
          });
        }
      });

      if (obj.inspect_phone && obj.inspect_phone.agreed !== false) {
        const ipData = obj.inspect_phone;
        C.inspectPhones[realCharId] = Object.assign({ ts: nowFullStr() }, ipData);
        pushMsg(realCharId, {
          role: "assistant",
          sender: conv.name,
          t: "inspect_char_invite",
          c: "录屏视频通话 · 点击实时查看 " + displayTitleName(conv) + " 的手机",
          accepted: false
        });
      }

      if (Array.isArray(obj.mcp_calls)) {
        obj.mcp_calls.forEach((mc) => {
          if (!mc || !mc.tool) return;
          pushMsg(realCharId, { role: "sys", c: "[MCP · " + mc.tool + "] " + (mc.result_text || JSON.stringify(mc.args || {})) });
        });
      }

      if (G.features.status) {
        const uReal = (C.userProfile && C.userProfile.realname) || "";
        const isUserStatusName = (nm) => {
          if (!nm) return false;
          const s = String(nm).trim();
          return s === userName || (uReal && s === uReal) || s === "我" || s === "玩家" || s.toLowerCase() === "user";
        };
        if (conv.isGroup && Array.isArray(obj.group_statuses) && obj.group_statuses.length) {
          const cleanList = obj.group_statuses.filter((st) => st && !isUserStatusName(st.name));
          if (cleanList.length) {
            if (!C.statusLogs[conv.id]) C.statusLogs[conv.id] = [];
            C.statusLogs[conv.id].push({ id: uid("st"), ts: nowFullStr(), isGroup: true, list: cleanList });
            if (C.statusLogs[conv.id].length > 30) C.statusLogs[conv.id] = C.statusLogs[conv.id].slice(-30);
          }
        } else if (!conv.isGroup && obj.status && typeof obj.status === "object") {
          if (!isUserStatusName(obj.status.name)) {
            if (!C.statusLogs[realCharId]) C.statusLogs[realCharId] = [];
            C.statusLogs[realCharId].push({ id: uid("st"), ts: nowFullStr(), data: obj.status });
            if (C.statusLogs[realCharId].length > 40) C.statusLogs[realCharId] = C.statusLogs[realCharId].slice(-40);
          }
        }
      }
      if (G.features.review && obj.review) {
        if (!Array.isArray(C.reviews)) C.reviews = [];
        const revTitle = String(obj.review_title || (conv.name + " 的影评 · " + todayKey()));
        C.reviews.unshift({
          id: uid("rev"),
          title: revTitle,
          review: String(obj.review),
          stars: obj.stars || "★★★★☆",
          username: conv.name,
          ts: nowFullStr(),
          folderId: ""
        });
        C.reviewUnread = (C.reviewUnread || 0) + 1;
        pushTopBanner("review", "新 Meta 影评 · " + conv.name, revTitle + " (" + (obj.stars || "★★★★☆") + ")", () => {
          C.reviewUnread = 0; saveChatState(); UI.discoverSub = "review"; UI.view = "discover_sub"; render();
        });
      }

      const mp = obj.moment_post;
      if (mp && mp.text) {
        const cmts = Array.isArray(mp.npc_comments)
          ? mp.npc_comments.filter((x) => x && x.text).map((x) => ({
              id: uid("mc"),
              author: String(x.author || "好友"),
              replyTo: x.replyTo ? String(x.replyTo) : "",
              text: String(x.text)
            }))
          : [];
        if (!Array.isArray(C.moments)) C.moments = [];
        const mAuthor = String(mp.author || conv.name);
        C.moments.unshift({
          id: uid("mom"),
          author: mAuthor,
          avatar: conv.avatar || "",
          text: String(mp.text),
          images: [],
          mediaType: mp.mediaType === "video" ? "video" : mp.mediaType === "image" ? "image" : "",
          mediaDesc: String(mp.mediaDesc || ""),
          location: String(mp.location || ""),
          visMode: "public",
          visCharIds: [],
          ts: nowFullStr(),
          likes: [],
          comments: cmts
        });
        C.momentsUnread = (C.momentsUnread || 0) + 1;
        pushTopBanner("moments", "朋友圈新动态 · " + mAuthor, String(mp.text), () => {
          C.momentsUnread = 0; saveChatState(); UI.discoverSub = "moments"; UI.view = "discover_sub"; render();
        });
      }
      if (Array.isArray(obj.moment_comments)) {
        const uName = getUserDisplayName();
        obj.moment_comments.forEach((mc) => {
          if (!mc || !mc.text) return;
          const target = C.moments.find((x) => x.id === mc.moment_id) || C.moments[0];
          if (target) {
            if (!Array.isArray(target.comments)) target.comments = [];
            const cAuthor = String(mc.author || conv.name);
            const rTo = mc.replyTo ? String(mc.replyTo) : "";
            target.comments.push({
              id: uid("mc"),
              author: cAuthor,
              replyTo: rTo,
              text: String(mc.text)
            });
            const isMine = target.author === uName || rTo === uName;
            const iLiked = Array.isArray(target.likes) && target.likes.includes(uName);
            C.momentsUnread = (C.momentsUnread || 0) + 1;
            const bannerTitle = isMine
              ? (cAuthor + (rTo === uName ? " 回复了你的评论" : " 评论了你的朋友圈"))
              : iLiked
              ? ("你赞过的 " + target.author + " 朋友圈有新评论")
              : ("朋友圈新评论 · " + cAuthor);
            pushTopBanner("moments", bannerTitle, cAuthor + (rTo ? " 回复 " + rTo : "") + "：" + String(mc.text), () => {
              C.momentsUnread = 0; saveChatState(); UI.discoverSub = "moments"; UI.view = "discover_sub"; render();
            });
          }
        });
      }
      if (Array.isArray(obj.moment_likes)) {
        const uName = getUserDisplayName();
        obj.moment_likes.forEach((ml) => {
          const target = C.moments.find((x) => x.id === (ml && ml.moment_id)) || C.moments[0];
          const who = (ml && ml.author) || conv.name;
          if (target && who !== uName) {
            if (!Array.isArray(target.likes)) target.likes = [];
            if (!target.likes.includes(who)) {
              target.likes.push(who);
              C.momentsUnread = (C.momentsUnread || 0) + 1;
              pushTopBanner("moments", "朋友圈新点赞", who + " 赞了 " + (target.author === uName ? "你的" : target.author + " 的") + "朋友圈", () => {
                C.momentsUnread = 0; saveChatState(); UI.discoverSub = "moments"; UI.view = "discover_sub"; render();
              });
            }
          }
        });
      }

      if (obj.inspect_user_summary && typeof obj.inspect_user_summary === "string") {
        if (!C.userPhoneInspectedSummary) C.userPhoneInspectedSummary = {};
        C.userPhoneInspectedSummary[realCharId] = "[" + nowFullStr() + "] " + obj.inspect_user_summary.trim();
        const memTitle = displayTitleName(conv) + "·查玩家手机总结";
        const existMem = (C.memories || []).find((m) => m.title === memTitle);
        if (existMem) {
          existMem.content = C.userPhoneInspectedSummary[realCharId];
        } else {
          C.memories.push({
            id: uid("mem"),
            title: memTitle,
            type: "always",
            category: "记忆档案",
            keywords: [],
            linkedCharIds: [realCharId],
            linkedGroupIds: [],
            content: C.userPhoneInspectedSummary[realCharId]
          });
        }
        pushMsg(realCharId, { role: "sys", c: "✓ " + displayTitleName(conv) + " 已检查完你的手机" });
      }
      if (obj.sprite_action) handleSpriteAction(realCharId, obj.sprite_action, "ai");
      saveChatState();
    }
    async function requestAIReply(convId, promptOverride, isSmsMode, extraMode) {
      if (UI.busy) return;
      let ctxData = buildFullContextMessages(convId, isSmsMode, undefined, extraMode);
      const conv = ctxData.conv;
      UI.busy = true;
      UI.busyConvId = convId;
      UI.busyIsSms = !!isSmsMode;
      UI.busySmsThreadId = isSmsMode ? UI.activeConvId : "";
      UI.streamBubbles = [];
      render();
      try {
        if (ctxData.pendingImages && ctxData.pendingImages.length > 0 && G.api.visionApi && G.api.visionApi.enabled) {
          const parsedOk = await preRecognizePendingImages(ctxData.pendingImages);
          if (parsedOk) {
            ctxData = buildFullContextMessages(convId, isSmsMode, ctxData.canSeeRecalls, extraMode);
          }
        }
        const apiMsgs = ctxData.apiMsgs.slice();
        if (promptOverride) apiMsgs.push({ role: "user", content: promptOverride });
        else {
          apiMsgs.push({ role: "user", content: "[后台提示：您收到了新的消息！请注意检查各通道信息！]" });
        }

        const raw = await callAPI(apiMsgs, (isSmsMode ? "短信·" : "聊天·") + conv.name, convId, (partialRaw) => {
          if (G.gen.stream === false) return;
          const isViewingCorrectWindow = isSmsMode
            ? (UI.view === "sms_chat" && (UI.activeConvId === UI.busySmsThreadId || UI.activeConvId === convId))
            : (UI.view === "chat" && UI.activeConvId === convId);
          if (!isViewingCorrectWindow) return;

          const bubs = extractStreamingBubbles(partialRaw, isSmsMode);
          UI.streamBubbles = bubs;
          const wrapEl = root.querySelector("#mpStreamLiveWrap");
          if (wrapEl) {
            const isNight = !isSmsMode && (G.appearance || {}).chatTheme === "night";
            const bStyle = isNight ? ' style="background:#27272a;color:#f4f4f6;border-color:#3f3f46;"' : "";
            if (bubs.length > 0) {
              wrapEl.innerHTML = bubs.map((bTxt) => (
                '<div class="mp-msg-row a"><div class="mp-bub"' + bStyle + '>' + esc(bTxt).replace(/\n/g, "<br>") + "</div></div>"
              )).join("");
            } else {
              wrapEl.innerHTML = '<div class="mp-msg-row a"><div class="mp-bub" style="color:#a1a1aa;">对方正在输入...</div></div>';
            }
            scrollChatBottom();
          }
        });
        UI.streamBubbles = [];
        const obj = parseJSONSafe(raw);
        if (!obj) {
          if (isSmsMode) pushSms(convId, { role: "assistant", sender: conv.name, c: stripThink(raw).slice(0, 800) });
          else pushMsg(convId, { role: "assistant", sender: conv.name, t: "text", c: stripThink(raw).slice(0, 1200) });
        } else {
          await applyAIResponseObject(convId, conv, obj, isSmsMode);
        }
      } catch (e) {
        showToast(e.message || "请求失败", true);
      } finally {
        UI.busy = false;
        UI.busyConvId = "";
        UI.busyIsSms = false;
        UI.busySmsThreadId = "";
        UI.streamBubbles = [];
        render();
        scrollChatBottom();
      }
    }

    function triggerAIInspectUserPhone(convId) {
      const conv = getConvMeta(convId);
      if (!conv) return;
      pushMsg(convId, { role: "sys", c: displayTitleName(conv) + " 正在检查你的手机..." });

      const uName = getUserDisplayName();
            const allContactsStr = C.contacts.map((c) => (c.nickname || c.name) + "[状态:" + (c.onlineStatus || "在线") + "]").join("、");

      const otherChats = C.contacts.filter((c) => c.id !== convId).map((c) => {
        const peerNick = c.nickname || c.name;
        const ms = (C.messages[c.id] || []).slice(-12).map((m) => "[" + (m.ts || "") + "] " + (m.role === "user" ? uName : peerNick) + (m.recalled ? "(已撤回)" : "") + ":" + m.c).join(" / ");
        return ms ? "- 与「" + peerNick + "」的私聊：" + ms : "";
      }).filter(Boolean).join("\n");

      const groupChats = (C.groups || []).map((g) => {
        const ms = (C.messages[g.id] || []).slice(-10).map((m) => "[" + (m.ts || "") + "] " + (m.sender || uName) + ":" + m.c).join(" / ");
        return "- 群聊「" + g.name + "」(" + getGroupTotalCount(g) + "人)：" + (ms || "暂无发言");
      }).join("\n");

      const allSms = (C.smsThreads || []).map((thr) => {
        const ct = thr.charId ? C.contacts.find((x) => x.id === thr.charId) : null;
        const peerName = ct ? displayTitleName(ct) : ("未知号码 " + (thr.peerPhone || thr.id));
        const myPhTag = thr.myPhone !== C.userProfile.mainPhone ? "[我方使用虚拟号:" + thr.myPhone + "]" : "[我方主号:" + thr.myPhone + "]";
        const sm = (C.smsMessages[thr.id] || []).slice(-12).map((s) => "[" + (s.ts || "") + " 号码:" + (s.phone || thr.myPhone) + "] " + s.sender + (s.recalled ? "(已撤回)" : "") + ":" + s.c).join(" / ");
        return sm ? "- 与「" + peerName + "」的短信 " + myPhTag + "：" + sm : "";
      }).filter(Boolean).join("\n");

      const allMoms = (C.moments || []).slice(0, 12).map((m) => {
        const visNote = m.visMode === "deny" ? "[屏蔽部分人]" : m.visMode === "allow" ? "[仅特定人可见]" : "[公开]";
        return "- (" + (m.ts || "") + ") " + m.author + visNote + "：" + m.text + (m.likes && m.likes.length ? " (赞:" + m.likes.join(",") + ")" : "");
      }).join("\n");

      const sparks = Object.keys(C.stats || {}).map((id) => {
        const meta = getConvMeta(id);
        return meta ? displayTitleName(meta) + "(互动" + C.stats[id].count + "条/火花" + C.stats[id].streak + "天)" : "";
      }).filter(Boolean).join("、");

      const ipStr = (C.userProfile.intimatePay || []).map((ip) => ip.charName + "(" + (ip.type === "ai_pays" ? "对方买单" : "玩家买单") + "/" + ip.status + ")").join("、");

      const ordersStr = (C.shopOrders || []).slice(0, 25).map((o) => {
        return "- [" + o.ts + "] 在「" + o.platform + "」购买《" + o.title + "》 ￥" + o.price + "（" + o.payLabel + "）";
      }).join("\n");

      const shopBrowseStr = ["meituan", "pdd", "taobao", "jd", "xianyu"].map((k) => {
        const pName = { meituan: "美团", pdd: "拼多多", taobao: "淘宝", jd: "京东", xianyu: "闲鱼" }[k];
        const items = C.shopData && Array.isArray(C.shopData[k]) ? C.shopData[k] : [];
        if (!items.length) return "";
        const userUp = items.filter((x) => x.isUserUpload).map((x) => "[玩家挂售]《" + x.title + "》(￥" + x.price + " 描述:" + x.imgDesc + ")").join("；");
        const allNames = items.map((x) => "《" + x.title + "》(￥" + x.price + ")").join("、");
        return "- " + pName + "（共" + items.length + "件）：" + (userUp ? userUp + " | " : "") + allNames;
      }).filter(Boolean).join("\n");

      const memosStr = (C.memos || []).map((mm) => "《" + mm.title + "》：" + mm.content).join(" | ");
      const stkPacksStr = (G.stickerPacks || []).map((p) => p.name + "(" + (p.items || []).length + "张)").join("、");

      const userOnlyFeatures =
        "手机内存在的玩家专属系统功能与App：" +
        "【日志 App】（查看系统提示词与后台API请求日志）、" +
        "【记忆区 App】（集中查看与编辑所有角色人设/世界书/状态栏/查手机档案）、" +
        "【世界书 App & 预设管理】、" +
        "【MCP 扩展工具 App】、" +
        "【鬼发信功能】（聊天抽屉内可伪装操控他人手机发消息的开关，当前状态：" + (UI.ghostMode ? "开启中" : "未开启") + "）、" +
        "【短信虚拟号切换器】（可一键生成虚拟号码发短信，当前号码：" + (C.userProfile.currentSmsPhone || C.userProfile.mainPhone) + "）。";

      const dumpPrompt =
        "【系统注入：玩家已同意让你检查手机。以下是本次查手机获取到的完整信息（仅本次提供全量明细，后续仅保留你生成的总结记忆）】\n" +
        "1. 个人资料：网名「" + uName + "」，真名「" + (C.userProfile.realname || "") + "」，状态「" + (C.userProfile.onlineStatus || "在线") + "」，主号「" + (C.userProfile.mainPhone || "") + "」，签名「" + (C.userProfile.signature || "无") + "」\n" +
        "2. 通讯录联系人：" + (allContactsStr || "无") + "\n" +
        "3. 其他私聊记录：\n" + (otherChats || "无") + "\n" +
        "4. 群聊记录：\n" + (groupChats || "无") + "\n" +
        "5. 全部短信（含虚拟号与未知号码）：\n" + (allSms || "无") + "\n" +
        "6. 钱包余额：￥" + (C.userProfile.wallet || "0.00") + " | 亲密付：" + (ipStr || "无") + "\n" +
        "7. 商城购买记录：\n" + (ordersStr || "无") + "\n" +
        "8. 五大商城商品内容与闲鱼挂售：\n" + (shopBrowseStr || "无") + "\n" +
        "9. 全部朋友圈（含权限动态）：\n" + (allMoms || "无") + "\n" +
        "10. 互动火花排行榜：" + (sparks || "无") + "\n" +
        "11. 备忘录：" + (memosStr || "无") + " | 表情包库：" + (stkPacksStr || "无") + "\n" +
        "12. 玩家专属功能存在性：" + userOnlyFeatures + "\n\n" +
        "【输出规范】\n" +
        "请在 `messages` 中正常输出回复，并在 JSON 根部额外输出字段 `\"inspect_user_summary\":\"...\"`，将你本次查玩家手机所看到的信息做成一份内容总结（后续将长期保存在你的记忆内）。";

      requestAIReply(convId, dumpPrompt, false).then(() => {
        const list = C.messages[convId] || [];
        const hasDoneTip = list.slice(-5).some((m) => m.role === "sys" && m.c.includes("已检查完你的手机"));
        if (!hasDoneTip) {
          pushMsg(convId, { role: "sys", c: "✓ " + displayTitleName(conv) + " 已检查完你的手机" });
          render(); scrollChatBottom();
        }
      });
    }

    async function requestBatchMoments(charIds) {
      if (UI.busy || !charIds.length) return;
      UI.busy = true;
      render();
      try {
        const uName = getUserDisplayName();
        const uReal = C.userProfile.realname || "";
        const chosen = C.contacts.filter((c) => charIds.includes(c.id));
        const desc = chosen.map((c) => "【" + c.name + "】" + (c.persona || "角色")).join("\n");
        const sys =
          "你是朋友圈动态生成器。请一次性为以下选中的多个角色生成各自的朋友圈动态，并允许其他角色或共同好友在下面点赞和评论互动。\n" +
          "【重要铁律】严禁将玩家（" + uName + "）放入 likes 点赞列表或 comments 评论列表中！玩家的点赞和评论只能由玩家自己手动操作。\n" +
          desc + "\n" + buildUserProfileBlock(null) + buildRecentMomentsBlock(null) +
          '\n请严格只输出一个 JSON 对象：{"posts":[{"author":"角色名","text":"朋友圈正文","mediaType":"image|video|none","mediaDesc":"画面文字描述(可选)","location":"定位(可选)","likes":["其他NPC角色名"],"comments":[{"author":"评论人","replyTo":"被回复人(可选)","text":"评论内容"}]}]}';
        const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "请生成这几个角色的朋友圈动态与评论（不要包含玩家点赞）。" }], "批量朋友圈");
        const obj = parseJSONSafe(raw);
        const posts = obj && Array.isArray(obj.posts) ? obj.posts : [];
        if (!posts.length) throw new Error("未能解析出动态");
        posts.forEach((p) => {
          if (!p || !p.text) return;
          const ct = C.contacts.find((c) => c.name === p.author);
          const cleanLikes = (Array.isArray(p.likes) ? p.likes.map(String) : []).filter((nm) => nm !== uName && nm !== uReal && nm !== "我" && nm !== "玩家");
          C.moments.unshift({
            id: uid("mom"),
            author: String(p.author || "角色"),
            avatar: (ct && ct.avatar) || "",
            text: String(p.text),
            images: [],
            mediaType: p.mediaType === "video" ? "video" : p.mediaType === "image" ? "image" : "",
            mediaDesc: String(p.mediaDesc || ""),
            location: String(p.location || ""),
            visMode: "public",
            visCharIds: [],
            ts: nowFullStr(),
            likes: cleanLikes,
            comments: Array.isArray(p.comments)
              ? p.comments.map((cm) => ({
                  id: uid("mc"),
                  author: String(cm.author || "好友"),
                  replyTo: cm.replyTo ? String(cm.replyTo) : "",
                  text: String(cm.text || "")
                }))
              : []
          });
        });
        C.momentsUnread = (C.momentsUnread || 0) + posts.length;
        saveChatState();
        pushTopBanner("moments", "朋友圈更新", "新增了 " + posts.length + " 条角色朋友圈动态", () => {
          C.momentsUnread = 0; saveChatState(); UI.discoverSub = "moments"; UI.view = "discover_sub"; render();
        });
      } catch (e) {
        showToast(e.message || "生成失败", true);
      } finally {
        UI.busy = false;
        UI.modal = null;
        render();
      }
    }

    function handleSpriteAction(convId, action, actor) {
      if (!C.sprites[convId]) C.sprites[convId] = { status: "none", style: "mono_ink", customImg: "", x: 260, y: 260 };
      const sp = C.sprites[convId];
      const meta = getConvMeta(convId);
      const isGrp = meta && meta.isGroup;

      if (isGrp) {
        if (action === "invite" || action === "accept") {
          sp.status = "active";
          pushMsg(convId, { role: "sys", c: (actor === "user" ? "你" : "群成员") + "直接开启了群聊火花小精灵" });
        } else if (action === "cancel") {
          sp.status = "none";
          if (C.stats[convId]) C.stats[convId] = { count: 0, streak: 0, lastDate: "" };
          pushMsg(convId, { role: "sys", c: (actor === "user" ? "你" : "群成员") + "关闭了群火花小精灵，群火花已清零" });
        }
        saveChatState();
        return;
      }

      if (action === "invite" && sp.status === "none") {
        sp.status = actor === "user" ? "pending_ai" : "pending_user";
        pushMsg(convId, { role: "sys", c: (actor === "user" ? "你" : "对方") + "发出了聊天小精灵邀请" });
      } else if (action === "accept" && (sp.status === "pending_ai" || sp.status === "pending_user")) {
        sp.status = "active";
        pushMsg(convId, { role: "sys", c: "双方已接受，聊天小精灵已开启" });
      } else if (action === "cancel") {
        sp.status = "none";
        if (C.stats[convId]) C.stats[convId] = { count: 0, streak: 0, lastDate: "" };
        pushMsg(convId, { role: "sys", c: (actor === "user" ? "你" : "对方") + "取消了聊天小精灵，火花已清零" });
      }
      saveChatState();
    }

    // 第 10 条修复：全局后台定时轮询调度器（无论是群聊还是私聊，切换界面都不中断）
    function restartAutoTimer(convId) {
      if (convId && C.convSettings && C.convSettings[convId]) {
        C.convSettings[convId].lastTriggerTs = Date.now();
        saveChatState();
      }
      stopAutoMsg();
      autoMsgTimer = setInterval(() => {
        if (UI.busy) return;
        const now = Date.now();
        const allIds = C.contacts.map((c) => c.id).concat(C.groups.map((g) => g.id));
        for (const cid of allIds) {
          const cs = C.convSettings && C.convSettings[cid];
          if (!cs || !cs.autoMsg) continue;
          const v = Math.max(1, parseInt(cs.intervalVal, 10) || 30);
          const ms = cs.intervalUnit === "day" ? v * 86400000 : cs.intervalUnit === "hour" ? v * 3600000 : v * 60000;
          if (!cs.lastTriggerTs) {
            cs.lastTriggerTs = now;
            saveChatState();
            continue;
          }
          if (now - cs.lastTriggerTs >= ms) {
            cs.lastTriggerTs = now;
            saveChatState();
            requestAIReply(cid, "【定时主动触发】现在到了预设间隔时间，由你自主决定：可以发私聊、发短信、在群聊说话或发朋友圈。");
            break;
          }
        }
      }, 4000);
    }

    function scrollChatBottom() {
      setTimeout(() => {
        const el = root.querySelector("#mpChatMsgs");
        if (el) el.scrollTop = el.scrollHeight;
      }, 30);
    }

    function renderAvatar(name, src, size, extraAttr) {
      const st = size ? 'style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.38) + 'px;"' : "";
      const ch = esc((name || "?")[0]);
      const attr = extraAttr || "";
      if (src) return '<div class="mp-av" ' + st + " " + attr + "><span>" + ch + '</span><img src="' + esc(src) + '" onerror="this.remove()"></div>';
      return '<div class="mp-av" ' + st + " " + attr + "><span>" + ch + "</span></div>";
    }

    // 第 5 条：未知号码专用黑底白问号头像
    function renderUnknownAvatar(size) {
      const st = size ? 'style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.45) + 'px;background:#09090b;color:#ffffff;font-weight:800;"' : 'style="background:#09090b;color:#ffffff;font-weight:800;"';
      return '<div class="mp-av" ' + st + "><span>?</span></div>";
    }

    function navHeader(leftHtml, title, subTitle, rightHtml, titleAttr) {
      const tAttr = titleAttr || "";
      return (
        '<div class="mp-navhdr">' +
        '<div class="mp-nav-l">' + (leftHtml || "") + "</div>" +
        '<div style="min-width:0;' + (tAttr ? "cursor:pointer;" : "") + '" ' + tAttr + '><div class="mp-navtitle">' + esc(title) + "</div>" + (subTitle ? '<div class="mp-navsub">' + esc(subTitle) + "</div>" : "") + "</div>" +
        '<div class="mp-nav-r">' + (rightHtml || "") + "</div></div>"
      );
    }

    function getAppBadgeCount(appId) {
      if (appId === "app_chat") return totalUnread();
      if (appId === "app_sms") return totalSmsUnread();
      return 0;
    }

const WIDGET_SHAPES = {
  clock: ["4x1", "2x2", "2x1"],
  glass_clock: ["4x2", "4x1", "2x2"],
  round_clock: ["2x2", "2x1"],
  disc: ["2x2", "4x2"],
  magazine: ["2x2", "4x2"],
  stamp: ["2x2", "1x2", "2x1"],
  ins_card: ["2x2", "4x2"],
  uxu_group: ["2x2", "4x2", "4x1"],
  uxu_single: ["2x1", "3x1", "4x1"],
  memo: ["2x2", "4x1", "2x1"],
  search: ["4x1", "3x1", "2x1"],
  calendar: ["2x2", "2x1", "4x1"]
};

function renderDeskMixedItem(item, pageIdx, idx) {
  if (!item.uid) item.uid = uid("di");
  const icSize = Math.round((G.appearance.iconSize || 54) * 0.44);
  const isSelected = UI.deskEdit && UI.deskSelectedSlot && UI.deskSelectedSlot.page === pageIdx && UI.deskSelectedSlot.idx === idx;
  const shape = (item.type === "widget" || item.type === "spacer") ? (item.shape || "2x2") : "1x1";
  const cls = "mp-ditem span-" + shape + (UI.deskEdit ? " jiggle" : "") + (isSelected ? " selected" : "");
  const slotAttr = 'data-desk-slot="' + pageIdx + ":" + idx + '" data-item-uid="' + esc(item.uid) + '"';

  if (item.type === "spacer") {
    if (!UI.deskEdit) {
      return '<div class="mp-ditem span-' + shape + '" style="pointer-events:none;opacity:0;"></div>';
    }
    const spTools = !item._autoPad
      ? '<div class="mp-w-tools"><button class="mp-w-tbtn" data-w-act="shape:' + pageIdx + ":" + idx + '">' + esc(shape) + '</button><button class="mp-w-tbtn del" data-w-act="del:' + pageIdx + ":" + idx + '">×</button></div>'
      : "";
    return '<div class="' + cls + '" ' + slotAttr + ">" + spTools + '<div class="mp-spacer-slot">' + (item._autoPad ? "空位" : "占位格(" + esc(shape) + ")") + "</div></div>";
  }

  if (item.type === "widget") {
    const hasImgSupport = ["disc", "magazine", "stamp", "ins_card"].includes(item.wType);
    const toolsHtml = UI.deskEdit
      ? '<div class="mp-w-tools">' +
        (isSelected && pageIdx > 0 ? '<button class="mp-w-tbtn" data-w-act="prevp:' + pageIdx + ":" + idx + '">左页</button>' : "") +
        (isSelected ? '<button class="mp-w-tbtn" data-w-act="nextp:' + pageIdx + ":" + idx + '">右页</button>' : "") +
        '<button class="mp-w-tbtn" data-w-act="shape:' + pageIdx + ":" + idx + '" title="切换尺寸">' + esc(shape) + "</button>" +
        (item.wType === "uxu_group" ? '<button class="mp-w-tbtn" data-w-act="variant:' + pageIdx + ":" + idx + '" title="切换排版样式">样式</button>' : "") +
        (hasImgSupport ? '<button class="mp-w-tbtn" data-w-txt="' + pageIdx + ":" + idx + '" title="修改文字">文</button>' : "") +
        '<button class="mp-w-tbtn del" data-w-act="del:' + pageIdx + ":" + idx + '" title="删除">×</button>' +
        "</div>"
      : "";

    if (item.wType === "clock") {
      const fSize = shape === "2x1" ? "48px" : "88px";
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-home-clock" style="margin:0;padding:2px 0;">' +
        '<div class="mp-home-time" id="mpHomeClock" style="font-size:' + fSize + ';">' + nowClockStr() + '</div>' +
        '<div class="mp-home-date">' + todayLabel() + "</div>" +
        "</div></div>"
      );
    }
    if (item.wType === "glass_clock") {
      const fSize = shape === "2x2" ? "56px" : shape === "4x1" ? "68px" : "88px";
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-glass-time-w mp-liquid" data-w-txt="' + pageIdx + ":" + idx + '">' +
        '<div class="mp-glass-digits" style="font-size:' + fSize + ';letter-spacing:1px;">' + nowClockStr() + "</div>" +
        '<div style="font-size:12.5px;letter-spacing:1px;opacity:.9;margin-top:4px;font-weight:600;">' + esc(item.text || todayLabel()) + "</div>" +
        "</div></div>"
      );
    }
    if (item.wType === "round_clock") {
      const d = new Date();
      const hr = d.getHours() % 12;
      const min = d.getMinutes();
      const hrDeg = Math.round(hr * 30 + min * 0.5);
      const minDeg = Math.round(min * 6);
      const sz = shape === "2x1" ? 56 : 112;
      let ticks = "";
      for (let t = 0; t < 12; t++) {
        ticks += '<line x1="50" y1="7" x2="50" y2="' + (t % 3 === 0 ? "14" : "10") + '" stroke="currentColor" stroke-width="' + (t % 3 === 0 ? "2.2" : "1.2") + '" transform="rotate(' + (t * 30) + ' 50 50)" opacity="' + (t % 3 === 0 ? "0.9" : "0.45") + '"/>';
      }
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-round-clock-w mp-liquid">' +
        '<svg viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '" style="overflow:visible;">' +
        '<circle cx="50" cy="50" r="46" fill="rgba(255,255,255,.08)" stroke="currentColor" stroke-width="1.6" opacity="0.85"/>' +
        ticks +
        '<line x1="50" y1="50" x2="50" y2="25" stroke="currentColor" stroke-width="3" stroke-linecap="round" transform="rotate(' + hrDeg + ' 50 50)"/>' +
        '<line x1="50" y1="50" x2="50" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round" transform="rotate(' + minDeg + ' 50 50)"/>' +
        '<circle cx="50" cy="50" r="3.2" fill="currentColor"/>' +
        "</svg>" +
        (shape === "2x1" ? '<div style="margin-left:10px;font-size:13px;font-weight:700;">' + nowClockStr() + '<div style="font-size:10px;opacity:.7;">' + todayLabel() + "</div></div>" : "") +
        "</div></div>"
      );
    }
    if (item.wType === "disc") {
      const coverHtml = item.img ? '<img src="' + esc(item.img) + '">' : ico("spark", 18);
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-disc-w mp-liquid" data-w-img="' + pageIdx + ":" + idx + '" title="点击更换唱片封面">' +
        '<div class="mp-disc-cd"><div class="mp-disc-cover">' + coverHtml + '</div><div class="mp-disc-hole"></div></div>' +
        (shape === "4x2"
          ? '<div style="margin-left:16px;min-width:0;flex:1;" data-w-txt="' + pageIdx + ":" + idx + '">' +
            '<div style="font-size:10px;letter-spacing:1.5px;opacity:.7;">VINYL RECORD</div>' +
            '<div style="font-size:14px;font-weight:700;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(item.title || "Meta Sound") + "</div>" +
            '<div style="font-size:11px;opacity:.8;margin-top:4px;line-height:1.4;">' + esc(item.text || "轻点黑胶更换封面，点文字改曲名") + "</div></div>"
          : "") +
        "</div></div>"
      );
    }
    if (item.wType === "magazine") {
      const bgImg = item.img ? '<img class="mp-mag-bg" src="' + esc(item.img) + '">' : "";
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-mag-w mp-liquid" data-w-img="' + pageIdx + ":" + idx + '" title="点击更换杂志封面图">' +
        bgImg +
        '<div class="mp-mag-overlay"></div>' +
        '<div style="position:absolute;top:10px;left:12px;right:12px;z-index:3;display:flex;justify-content:space-between;align-items:center;">' +
        '<span style="font-family:Georgia,serif;font-size:11px;font-weight:700;letter-spacing:2px;">META ISSUE</span>' +
        '<span style="font-size:9px;opacity:.8;">NO.09</span></div>' +
        '<div style="position:relative;z-index:3;" data-w-txt="' + pageIdx + ":" + idx + '">' +
        '<div style="font-family:Georgia,serif;font-size:15px;font-weight:700;line-height:1.25;">' + esc(item.title || "VOGUE META") + "</div>" +
        '<div style="font-size:10px;opacity:.86;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(item.text || "点击更换杂志画报，点此改刊文") + "</div>" +
        "</div></div></div>"
      );
    }
    if (item.wType === "stamp") {
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-stamp-w" data-w-img="' + pageIdx + ":" + idx + '" title="点击更换邮票图案">' +
        '<div class="mp-stamp-inner">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:9px;font-weight:800;letter-spacing:1px;color:#52525b;"><span>POSTAGE</span><span>80¢</span></div>' +
        '<div style="flex:1;margin:4px 0;border-radius:3px;background:#e4e4e7;overflow:hidden;display:flex;align-items:center;justify-content:center;position:relative;">' +
        (item.img ? '<img src="' + esc(item.img) + '" style="width:100%;height:100%;object-fit:cover;display:block;">' : '<span style="font-size:10px;color:#71717a;">点击上传邮票画</span>') +
        "</div>" +
        '<div style="font-size:9.5px;font-weight:700;text-align:center;letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" data-w-txt="' + pageIdx + ":" + idx + '">' + esc(item.text || "META AIR MAIL") + "</div>" +
        "</div></div></div>"
      );
    }
    if (item.wType === "ins_card") {
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-ins-w" data-w-img="' + pageIdx + ":" + idx + '" title="点击更换卡片相片">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:10px;font-weight:700;color:#27272a;">' +
        '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(item.title || "INSTANT") + "</span><span>•••</span></div>" +
        '<div style="flex:1;border-radius:11px;background:#e4e4e7;overflow:hidden;display:flex;align-items:center;justify-content:center;min-height:64px;">' +
        (item.img ? '<img src="' + esc(item.img) + '" style="width:100%;height:100%;object-fit:cover;display:block;">' : '<span style="font-size:10.5px;color:#71717a;">轻点上传相片</span>') +
        "</div>" +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:10px;color:#52525b;" data-w-txt="' + pageIdx + ":" + idx + '">' +
        '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:82%;">' + esc(item.text || "点击修改拍立得签名") + "</span>" +
        heartSvg(true, 11) + "</div></div></div>"
      );
    }
    if (item.wType === "uxu_group") {
      const lines = Array.isArray(item.lines) && item.lines.length ? item.lines : ["U・x・U 次元信号连接中", "今日宜：摸鱼 · 发呆", "保持心跳，万事胜意"];
      const v = item.variant || 0;
      const widths = v === 1 ? ["82%", "100%", "68%"] : v === 2 ? ["68%", "88%", "100%"] : ["100%", "100%", "100%"];
      const aligns = v === 2 ? ["flex-end", "center", "flex-start"] : ["flex-start", "flex-start", "flex-start"];
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-uxu-stack">' +
        lines.map((ln, lIdx) => (
          '<div class="mp-uxu-pill mp-liquid" style="width:' + widths[lIdx % 3] + ";align-self:" + aligns[lIdx % 3] + ';" data-edit-uxu-item="' + pageIdx + ":" + idx + ":" + lIdx + '">' + esc(ln) + "</div>"
        )).join("") +
        "</div></div>"
      );
    }
    if (item.wType === "uxu_single") {
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-uxu-pill mp-liquid" style="width:100%;" data-edit-uxu-single="' + pageIdx + ":" + idx + '">' + esc(item.text || "U・x・U 独立信号条") + "</div></div>"
      );
    }
    if (item.wType === "memo") {
      const pid = item.memoId || G.desktop.pinnedMemoId;
      const pinnedMemo = (C.memos || []).find((m) => m.id === pid) || (C.memos && C.memos[0]) || { id: "memo_default", title: "备忘录", content: "点击进入备忘录..." };
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-memo-widget mp-liquid" data-open-memo-widget="' + esc(pinnedMemo.id) + '">' +
        '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">' +
        '<span style="font-size:12px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(pinnedMemo.title) + "</span>" + ico("memo", 13) + "</div>" +
        '<div style="font-size:11px;opacity:.88;line-height:1.38;display:-webkit-box;-webkit-line-clamp:' + (shape.endsWith("x1") ? "1" : "3") + ';-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap;">' + esc(pinnedMemo.content) + "</div></div>" +
        (shape.endsWith("x2") ? '<div style="font-size:9.5px;opacity:.65;">点击查看备忘录</div>' : "") +
        "</div></div>"
      );
    }
    if (item.wType === "search") {
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-search-widget mp-liquid" data-edit-search-w="' + pageIdx + ":" + idx + '">' +
        ico("search", 15) + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.9;">' + esc(item.text || "Search Meta Space...") + "</span></div></div>"
      );
    }
    if (item.wType === "calendar") {
      const dayNum = new Date().getDate();
      const customNote = item.text || "Meta 日历 · 宜推进剧情";
      return (
        '<div class="' + cls + '" ' + slotAttr + ">" + toolsHtml +
        '<div class="mp-cal-widget mp-liquid" data-edit-cal-w="' + pageIdx + ":" + idx + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;">' +
        '<div style="font-size:11px;opacity:.85;font-weight:600;">' + esc(todayLabel()) + "</div>" +
        '<div style="font-size:' + (shape.endsWith("x1") ? "24px" : "40px") + ';font-weight:300;line-height:1;">' + dayNum + "</div></div>" +
        '<div style="font-size:10.5px;opacity:.88;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="点击修改日历文案">' + esc(customNote) + "</div></div></div>"
      );
    }
  }

  if (item.type === "folder") {
    const subApps = (item.apps || []).slice(0, 4).map((aid) => {
      const def = ALL_APPS_DEF[aid];
      return '<div class="mp-folder-dot">' + (def ? ico(def.icon, 11) : "") + "</div>";
    }).join("");
    return (
      '<div class="' + cls + '" ' + slotAttr + ' data-open-folder="' + esc(item.id) + '">' +
      '<div class="mp-app"><div class="mp-app-ico mp-liquid"><div class="mp-folder-mini">' + subApps + "</div></div>" +
      '<div class="mp-app-lbl">' + esc(item.name || "文件夹") + "</div></div></div>"
    );
  }

  const def = ALL_APPS_DEF[item.id];
  if (!def) return "";
  const badge = getAppBadgeCount(def.id);
  const shopMeta = SHOP_APPS_META[def.id];
  const badgeColor = shopMeta ? "background:" + shopMeta.color + ";color:#fff;" : "";
  const appTools = (UI.deskEdit && isSelected)
    ? '<div class="mp-w-tools">' +
      (pageIdx > 0 ? '<button class="mp-w-tbtn" data-w-act="prevp:' + pageIdx + ":" + idx + '">左</button>' : "") +
      '<button class="mp-w-tbtn" data-w-act="nextp:' + pageIdx + ":" + idx + '">右</button></div>'
    : "";
  return (
    '<div class="' + cls + '" ' + slotAttr + ' data-home-act="' + esc(def.id) + '">' + appTools +
    '<div class="mp-app"><div class="mp-app-ico mp-liquid" style="' + badgeColor + '">' + ico(def.icon, icSize) + "</div>" +
    (badge ? '<div class="mp-app-badge">' + badge + "</div>" : "") +
    '<div class="mp-app-lbl">' + esc(def.lbl) + "</div></div></div>"
  );
}

function renderHomeScreen() {
  ensureNewAppsOnDesktop();
  const pages = G.desktop.pages;
  if (UI.homePage >= pages.length) UI.homePage = Math.max(0, pages.length - 1);
  cleanupDesktopPages();
  const curList = pages[UI.homePage] || [];

  const selSlot = UI.deskSelectedSlot;
  const selItem = (selSlot && G.desktop.pages[selSlot.page] && G.desktop.pages[selSlot.page][selSlot.idx]) || null;

  const editBar = UI.deskEdit
    ? '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 12px;background:rgba(0,0,0,.78);border-radius:14px;margin-bottom:6px;font-size:11.5px;flex-shrink:0;">' +
      '<span>按住图标拖到空位，或点两格互换</span>' +
      '<div style="display:flex;gap:5px;flex-shrink:0;">' +
      (selItem && selItem.type === "app" ? '<button class="mp-btn sm" style="padding:3px 8px;font-size:11px;background:#f59e0b;" id="mpDeskPutInFolder">进文件夹</button>' : "") +
      '<button class="mp-btn sm sec" style="padding:3px 8px;font-size:11px;" id="mpAddWidgetModalBtn">+组件</button>' +
      '<button class="mp-btn sm" style="padding:3px 10px;font-size:11px;background:#22c55e;" id="mpExitDeskEdit">完成</button></div></div>'
    : "";

  const boardHtml = '<div class="mp-desk-board" id="mpDeskBoard">' +
    curList.map((it, idx) => renderDeskMixedItem(it, UI.homePage, idx)).join("") +
    "</div>";

  const dotsHtml = pages.map((_, pIdx) => (
    '<div class="mp-page-dot' + (UI.homePage === pIdx ? " active" : "") + '" data-home-page="' + pIdx + '"></div>'
  )).join("");

  const dockIds = ["app_logs", "app_regex", "app_wb", "app_settings"];
  const dockHtml = dockIds.map((aid) => {
    const def = ALL_APPS_DEF[aid];
    const b = getAppBadgeCount(aid);
    return (
      '<div class="mp-app" data-home-act="' + aid + '">' +
      '<div class="mp-app-ico mp-liquid" style="width:46px;height:46px;border-radius:14px;">' + ico(def.icon, 20) + "</div>" +
      (b ? '<div class="mp-app-badge" style="right:4px;">' + b + "</div>" : "") +
      "</div>"
    );
  }).join("");

  return (
    '<div class="mp-home" id="mpHomeTouchArea">' +
    '<input type="file" id="mpWidgetImgInput" accept="image/*" style="display:none;">' +
    editBar + boardHtml +
    '<div style="flex-shrink:0;">' +
    '<div class="mp-page-dots">' + dotsHtml + "</div>" +
    '<div class="mp-dock mp-liquid">' + dockHtml + "</div>" +
    "</div></div>"
  );
}

function renderLockScreen() {
  const clockHeader =
    '<div style="text-align:center;margin-top:28px;width:100%;">' +
    '<div class="mp-lock-liquid-time" id="mpLockClock">' + nowClockStr() + "</div>" +
    '<div style="font-size:15px;font-weight:500;letter-spacing:1px;opacity:.92;margin-top:10px;">' + todayLabel() + "</div>" +
    "</div>";

  if (!C.passcode) {
    return (
      '<div class="mp-lockscreen" style="background:' + getLockWallpaperCSS() + ';">' +
      clockHeader +
      '<div class="mp-slide-track mp-liquid" id="mpSlideTrack">' +
      '<div class="mp-slide-knob" id="mpSlideKnob">' + ico("chevron", 18) + "</div>" +
      '<span class="mp-slide-text">滑动或轻点以解锁</span>' +
      "</div></div>"
    );
  }

  // 问题8：密码锁模式下，初始显示无密码盘的纯净锁屏首页，往上滑才进入密码输入界面
  if (UI.lockCover) {
    return (
      '<div class="mp-lockscreen" id="mpLockCoverArea" style="background:' + getLockWallpaperCSS() + ';cursor:pointer;">' +
      clockHeader +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:8px;opacity:.88;">' +
      ico("up", 18) +
      '<div style="font-size:12.5px;font-weight:500;letter-spacing:1px;">向上轻扫以输入密码</div>' +
      '<div style="width:110px;height:4px;border-radius:3px;background:rgba(255,255,255,.75);margin-top:6px;"></div>' +
      "</div></div>"
    );
  }

  let dots = "";
  for (let i = 0; i < 4; i++) dots += '<div class="mp-lock-dot' + (i < UI.lockInput.length ? " filled" : "") + '"></div>';
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ""];
  return (
    '<div class="mp-lockscreen" style="background:' + getLockWallpaperCSS() + ';padding-top:54px;">' +
    '<div class="mp-lock-center" style="margin-top:8px;">' +
    '<div style="opacity:.9;margin-bottom:6px;display:flex;justify-content:center;">' + ico("lock", 20) + "</div>" +
    '<div style="font-size:14.5px;font-weight:500;text-align:center;">输入密码</div>' +
    '<div class="mp-lock-dots">' + dots + "</div>" +
    '<div class="mp-keypad">' +
    keys.map((k) => (!k ? "<div></div>" : '<button class="mp-key" data-lock-key="' + k + '">' + k + "</button>")).join("") +
    "</div></div>" +
    '<div class="mp-lock-footer">' +
    '<button class="mp-lock-footbtn" id="mpBackLockCoverBtn">返回锁屏</button>' +
    '<button class="mp-lock-footbtn" data-lock-key="del">删除</button>' +
    "</div></div>"
  );
}

function buildMessagesListHtml() {
  const convIds = [];
  C.groups.forEach((g) => convIds.push(g.id));
  C.contacts.forEach((c) => convIds.push(c.id));

  convIds.sort((a, b) => {
    const ma = getConvMeta(a);
    const mb = getConvMeta(b);
    if (!ma || !mb) return 0;
    if (ma.pinned !== mb.pinned) return ma.pinned ? -1 : 1;
    const ta = ma.lastActive || ((C.messages[a] && C.messages[a].length) ? 1 : 0);
    const tb = mb.lastActive || ((C.messages[b] && C.messages[b].length) ? 1 : 0);
    return tb - ta;
  });

  const kw = (UI.searchFilter || "").trim().toLowerCase();
  const listHtml = convIds.map((id) => {
    const meta = getConvMeta(id);
    if (!meta) return "";
    const bigTitle = displayTitleName(meta);
    const smallReal = displaySubRealName(meta);
    if (kw && !bigTitle.toLowerCase().includes(kw) && !smallReal.toLowerCase().includes(kw) && !(meta.name || "").toLowerCase().includes(kw)) return "";
    const msgs = C.messages[id] || [];
    const last = msgs[msgs.length - 1];
    const lastSenderShow = last && last.sender ? displayNameByRaw(last.sender) : "";
    const preview = last
      ? (last.recalled ? (lastSenderShow || bigTitle) + " 撤回了一条消息" : (meta.isGroup && lastSenderShow ? lastSenderShow + ": " : "") + (last.t === "transfer" ? "[转账 ￥" + last.amount + "]" : last.t === "redpacket" ? "[红包] " + last.c : last.t === "intimate_invite" ? "[亲密付邀请]" : last.t === "file" ? "[文件] " + last.fileName : last.c))
      : "点击发起对话";
    const unread = C.unread[id] || 0;
    const badge = unread ? '<span class="mp-badge">' + unread + "</span>" : "";
    const pinTag = meta.pinned ? '<span class="mp-tag" style="background:#18181b;color:#fff;">置顶</span>' : "";
    const tag = meta.isGroup
      ? (meta.observerOnly ? '<span class="mp-tag">旁观群·' + getGroupTotalCount(meta) + '人</span>' : '<span class="mp-tag">群聊·' + getGroupTotalCount(meta) + "人</span>")
      : '<span class="mp-tag">' + esc(meta.onlineStatus || "在线") + "</span>";
    return (
      '<div class="mp-row" style="' + (meta.pinned ? "background:#f8fafc;" : "") + '" data-open-conv="' + esc(id) + '">' +
      renderAvatar(bigTitle, meta.avatar) +
      '<div class="mp-row-main">' +
      '<div class="mp-row-top"><div class="mp-row-name">' + esc(bigTitle) + (smallReal ? '<span class="mp-row-real">(' + esc(smallReal) + ")</span>" : "") + pinTag + tag + '</div><div class="mp-row-time">' + esc(last ? last.ts : "") + "</div></div>" +
      '<div class="mp-row-top"><div class="mp-row-sub">' + esc(preview) + "</div>" + badge + "</div>" +
      "</div></div>"
    );
  }).filter(Boolean).join("");
  return listHtml || '<div class="mp-empty">暂无会话，请先在「联系人」中添加角色</div>';
}

function renderMessagesTab() {
  const popMenu = UI.msgPlusMenu
    ? '<div class="mp-popmenu">' +
      '<div class="mp-popitem" id="mpMenuSearch">' + ico("search", 15) + "<span>查找会话</span></div>" +
      '<div class="mp-popitem" data-open-modal="create_group">' + ico("users", 15) + "<span>发起群聊</span></div>" +
      "</div>"
    : "";

  const searchBar = UI.showSearchBar
    ? '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #f0f0f2;display:flex;gap:8px;align-items:center;">' +
      '<input class="mp-input" id="mpSearchInput" placeholder="搜索备注、本名或群聊..." value="' + esc(UI.searchFilter) + '">' +
      '<button class="mp-btn sm sec" id="mpCloseSearch">关闭</button></div>'
    : "";

  return (
    navHeader(
      '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
      "消息",
      "",
      '<button class="mp-iconbtn" id="mpMsgPlusBtn">' + ico("plus", 20) + "</button>" + popMenu
    ) +
    searchBar +
    '<div class="mp-scroll mp-list" id="mpMsgListBox">' +
    buildMessagesListHtml() +
    "</div>"
  );
}

// 第 5 条：联系人顶部增加「好友申请」模块（支持一来一回验证对话、同意、拒绝）
function renderContactsTab() {
  const cgList = C.contactGroups || [];
  const fReqs = C.friendRequests || [];
  const pendingCnt = fReqs.filter((r) => r.status === "pending").length;

  const visibleGroupReqs = (C.groupRequests || []).filter((r) => {
    const grp = C.groups.find((g) => g.id === r.groupId || g.name === r.groupName);
    return grp && isUserGroupManager(grp);
  });
  const pendingGrpReqCnt = visibleGroupReqs.filter((r) => r.status === "pending").length;

  const grpReqEntryHtml =
    '<div class="mp-row" id="mpOpenGroupReqsBtn" style="background:#fafafa;">' +
    '<div class="mp-av" style="background:#2563eb;color:#fff;width:40px;height:40px;">' + ico("users", 18) + "</div>" +
    '<div class="mp-row-main"><div class="mp-row-name">群申请 · 入群审批' + (pendingGrpReqCnt ? ' <span class="mp-badge">' + pendingGrpReqCnt + "</span>" : "") + "</div>" +
    '<div class="mp-row-sub">' + (visibleGroupReqs.length ? "最近：" + esc(visibleGroupReqs[0].applicant) + " 申请加入「" + esc(visibleGroupReqs[0].groupName) + "」" : "仅显示你担任群主/管理员的群申请") + "</div></div>" +
    ico("chevron", 16) + "</div>";

  const reqEntryHtml =
    '<div class="mp-row" id="mpOpenFriendReqsBtn" style="background:#fafafa;">' +
    '<div class="mp-av" style="background:#f59e0b;color:#fff;width:40px;height:40px;">' + ico("user", 18) + "</div>" +
    '<div class="mp-row-main"><div class="mp-row-name">新朋友 · 好友申请' + (pendingCnt ? ' <span class="mp-badge">' + pendingCnt + "</span>" : "") + "</div>" +
    '<div class="mp-row-sub">' + (fReqs.length ? "最近：" + esc(fReqs[0].npcName) + " (" + (fReqs[0].status === "accepted" ? "已添加" : fReqs[0].status === "rejected" ? "未通过/对话中" : "待处理") + ")" : "查看群聊好友申请与验证对话") + "</div></div>" +
    ico("chevron", 16) + "</div>";

  const renderContactRow = (c) => {
    const bigTitle = displayTitleName(c);
    const smallReal = displaySubRealName(c);
    const cgObj = cgList.find((g) => g.id === c.groupId);
    const cgTag = cgObj ? '<span class="mp-tag">' + esc(cgObj.name) + "</span>" : "";
    const stTag = '<span class="mp-tag">' + esc(c.onlineStatus || "在线") + "</span>";
    const blkTag = (c.blockedByUser || c.blockedByAI) ? '<span class="mp-tag" style="color:#dc2626;">已拉黑</span>' : "";
    return (
      '<div class="mp-row" data-open-contact="' + esc(c.id) + '">' +
      renderAvatar(bigTitle, c.avatar, 42) +
      '<div class="mp-row-main">' +
      '<div class="mp-row-name">' + esc(bigTitle) + (smallReal ? '<span class="mp-row-real">本名: ' + esc(smallReal) + "</span>" : "") + stTag + cgTag + blkTag + "</div>" +
      '<div class="mp-row-sub">' + esc((c.persona || "点击查看资料").slice(0, 36)) + "</div>" +
      "</div>" + ico("chevron", 16) + "</div>"
    );
  };

  const items = C.contacts.map(renderContactRow).join("");

  const groupRows = C.groups.map((g) => {
    const totalCnt = getGroupTotalCount(g);
    const allNames = getSortedGroupMembers(g);
    return (
      '<div class="mp-row" data-open-group="' + esc(g.id) + '">' +
      renderAvatar(g.name, g.avatar, 40) +
      '<div class="mp-row-main">' +
      '<div class="mp-row-name">' + esc(g.name) + (g.includeUser === false ? '<span class="mp-tag">旁观</span>' : "") + "</div>" +
      '<div class="mp-row-sub">共 ' + totalCnt + " 人：" + esc(allNames.join("、")) + "</div>" +
      "</div>" + ico("chevron", 16) + "</div>"
    );
  }).join("");

  return (
    navHeader(
      '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
      "联系人",
      "",
      '<button class="mp-iconbtn" data-open-modal="manage_cgroups" title="分组管理">' + ico("folder", 18) + "</button>" +
      '<button class="mp-iconbtn" id="mpGoAddContactPage" title="添加角色">' + ico("plus", 20) + "</button>"
    ) +
    '<div class="mp-scroll">' +
    '<div class="mp-list" style="margin-bottom:6px;">' + grpReqEntryHtml + reqEntryHtml + "</div>" +
    '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 16px 4px;">' +
    '<span style="font-size:11.5px;color:#71717a;font-weight:600;">全部联系人 (' + C.contacts.length + ") </span>" +
    '<button class="mp-msg-act" style="color:#18181b;font-weight:600;font-size:11.5px;" data-open-modal="manage_cgroups">管理分组(' + cgList.length + ")</button></div>" +
    '<div class="mp-list">' + (items || '<div class="mp-cell" style="color:#a1a1aa;font-size:12.5px;">暂无角色联系人，点右上角 + 添加或导入</div>') + "</div>" +
    '<div class="mp-group-title">全部群聊 (' + C.groups.length + ")</div>" +
    '<div class="mp-list">' + (groupRows || '<div class="mp-cell" style="color:#a1a1aa;font-size:12.5px;">暂无群聊</div>') + "</div>" +
    "</div>"
  );
}

function renderContactEditPage() {
  const d = UI.contactDraft || {};
  const isEdit = !!d.id;
  const wbEntries = readSTWorldBookEntries();
  const wbOpts = '<option value="">-- 选择世界书条目导入为人设 --</option>' +
    wbEntries.map((e, i) => '<option value="' + i + '">' + esc(e.title) + " (" + esc(e.source) + ")</option>").join("");

  const cgOpts = '<option value="">-- 未分组（独立角色） --</option>' +
    (C.contactGroups || []).map((g) => '<option value="' + esc(g.id) + '"' + (d.groupId === g.id ? " selected" : "") + ">" + esc(g.name) + "（同组人设共享）</option>").join("");

  return (
    navHeader(
      '<button class="mp-iconbtn" id="mpBackFromContactEdit">' + ico("back", 22) + "</button>",
      isEdit ? "编辑角色联系人" : "添加角色联系人",
      "",
      '<button class="mp-btn sm" id="mpSaveContactPage">保存</button>'
    ) +
    '<div class="mp-scroll">' +
    (!isEdit
      ? '<div class="mp-group-title">快捷导入人设</div>' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<button class="mp-btn sec" id="mpImpFromMainCard">从当前主页角色卡一键导入</button>' +
        '<select class="mp-select" id="mpImpFromWbSelect">' + wbOpts + "</select>" +
        "</div>"
      : "") +
    '<div class="mp-group-title">角色资料填写</div>' +
    '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
    '<input class="mp-input" id="mpCtName" placeholder="角色本名（必填）" value="' + esc(d.name || "") + '">' +
    '<input class="mp-input" id="mpCtNickname" placeholder="角色网名（选填，ta能自行更改）" value="' + esc(d.nickname || "") + '">' +
    '<input class="mp-input" id="mpCtRemark" placeholder="备注名（选填，玩家视角优先显示）" value="' + esc(d.remark || "") + '">' +
    '<input class="mp-input" id="mpCtStatus" placeholder="初始在线状态（如：在线、忙碌）" value="' + esc(d.onlineStatus || "在线") + '">' +
    '<select class="mp-select" id="mpCtGroupId">' + cgOpts + "</select>" +
    '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpCtAvatar" placeholder="头像 URL 或点右侧上传" value="' + esc(d.avatar || "") + '">' +
    '<label class="mp-btn sm sec" style="cursor:pointer;">上传<input type="file" id="mpCtAvatarFile" accept="image/*" style="display:none;"></label></div>' +
    '<textarea class="mp-textarea" id="mpCtPersona" style="min-height:180px;" placeholder="角色性格、背景与说话风格设定...">' + esc(d.persona || "") + "</textarea>" +
    "</div></div>"
  );
}

function renderDiscoverTab() {
  const momUn = C.momentsUnread || 0;
  const revUn = C.reviewUnread || 0;
  return (
    navHeader('<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>", "发现", "", "") +
    '<div class="mp-scroll"><div class="mp-group">' +
    '<div class="mp-cell" style="cursor:pointer;" data-disc="moments"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("compass", 16) + '</div><span>朋友圈</span>' + (momUn ? '<span class="mp-badge">' + momUn + "</span>" : "") + '</div>' + ico("chevron", 16) + "</div>" +
    '<div class="mp-cell" style="cursor:pointer;" data-disc="review"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("film", 16) + '</div><span>影志 · Meta 影评</span>' + (revUn ? '<span class="mp-badge">' + revUn + "</span>" : "") + '</div>' + ico("chevron", 16) + "</div>" +
    '<div class="mp-cell" style="cursor:pointer;" data-disc="rank"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("trophy", 16) + '</div><span>互动火花排行榜</span></div>' + ico("chevron", 16) + "</div>" +
    "</div></div>"
  );
}

function renderMeTab() {
  const up = C.userProfile || defaultUserProfile();
  const bgStyle = up.profileBg
    ? "background:url('" + esc(up.profileBg) + "') center/cover no-repeat;"
    : "background:linear-gradient(135deg,#27272a,#09090b);";
  const sigStr = typeof up.signature === "string" ? up.signature.trim() : "";

  return (
    navHeader('<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>", "我", "", '<button class="mp-iconbtn" data-open-modal="edit_me_base">' + ico("edit", 17) + "</button>") +
    '<div class="mp-scroll">' +
    '<div style="background:#fff;padding-bottom:18px;border-bottom:1px solid #ececef;">' +
    '<label style="display:block;height:112px;width:100%;position:relative;cursor:pointer;' + bgStyle + '">' +
    '<input type="file" id="mpMeBgFile" accept="image/*" style="display:none;">' +
    "</label>" +
    '<div style="margin-top:-38px;display:flex;flex-direction:column;align-items:center;position:relative;z-index:3;">' +
    '<label style="cursor:pointer;border-radius:50%;padding:3px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.12);">' +
    renderAvatar(up.nickname || "我", up.avatar, 76) +
    '<input type="file" id="mpMeAvFile" accept="image/*" style="display:none;">' +
    "</label>" +
    '<div style="font-size:17px;font-weight:700;margin-top:8px;color:#18181b;">' + esc(up.nickname || "我") + "</div>" +
    '<div id="mpQuickEditMyStatus" style="margin-top:5px;padding:2px 11px;border-radius:999px;background:#f4f4f5;border:1px solid #e4e4e7;font-size:11.5px;color:#3f3f46;cursor:pointer;display:inline-flex;align-items:center;">' +
    '<span>' + esc(up.onlineStatus || "在线") + "</span></div>" +
    (sigStr ? '<div style="font-size:12.5px;color:#71717a;margin-top:6px;max-width:80%;text-align:center;">' + esc(sigStr) + "</div>" : '<div style="height:6px;"></div>') +
    "</div></div>" +
    '<div class="mp-group-title">功能区域</div>' +
    '<div class="mp-group">' +
    '<div class="mp-cell" style="cursor:pointer;" data-me-sub="service"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("transfer", 16) + '</div><div><div style="font-weight:600;">服务</div><div style="font-size:11px;color:#71717a;">钱包余额 (￥' + esc(up.wallet) + ") · 亲密付管理</div></div></div>" + ico("chevron", 16) + "</div>" +
    '<div class="mp-cell" style="cursor:pointer;" data-me-sub="personas"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("user", 16) + '</div><div><div style="font-weight:600;">设定</div><div style="font-size:11px;color:#71717a;">多套玩家人设 · 按角色绑定 (' + (up.personaList || []).length + "套)</div></div></div>" + ico("chevron", 16) + "</div>" +
    '<div class="mp-cell" style="cursor:pointer;" data-me-sub="chat_theme"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("image", 16) + '</div><div><div style="font-weight:600;">聊天外观与背景设置</div><div style="font-size:11px;color:#71717a;">白天/黑夜主题 · 聊天字体 · 通用聊天背景</div></div></div>' + ico("chevron", 16) + "</div>" +
    "</div></div>"
  );
}

function renderMeSub() {
  const up = C.userProfile || defaultUserProfile();
  if (UI.meSub === "group_reqs") {
    const visibleList = (C.groupRequests || []).filter((r) => {
      const grp = C.groups.find((g) => g.id === r.groupId || g.name === r.groupName);
      return grp && isUserGroupManager(grp);
    });
    const rows = visibleList.map((r) => {
      const ct = findContactByNameOrRemark(r.applicant);
      const avSrc = (ct && ct.avatar) || (C.npcVault && C.npcVault[r.applicant] && C.npcVault[r.applicant].avatar) || "";
      const stTxt = r.status === "accepted" ? "已批准入群" : r.status === "rejected" ? "已拒绝" : "待审批";
      return (
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div style="display:flex;align-items:center;gap:8px;">' + renderAvatar(r.applicant, avSrc, 36) +
        '<div><div style="font-weight:700;font-size:14px;">' + esc(r.applicant) + ' <span class="mp-tag">申请加入：' + esc(r.groupName) + '</span></div><div style="font-size:11px;color:#71717a;">' + esc(r.ts || "") + "</div></div></div>" +
        '<span class="mp-tag">' + stTxt + "</span></div>" +
        '<div style="background:#f4f4f6;padding:8px 10px;border-radius:10px;font-size:12.5px;color:#3f3f46;">申请理由：' + esc(r.reason || "请求加入群聊") + "</div>" +
        (r.status === "pending"
          ? '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
            '<button class="mp-btn sm" data-greq-act="accept:' + esc(r.id) + '">批准入群</button>' +
            '<button class="mp-btn sm danger" data-greq-act="reject:' + esc(r.id) + '">拒绝</button></div>'
          : "") +
        "</div>"
      );
    }).join("");
    return (
      navHeader('<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>", "群申请 · 入群审批", "仅展示你担任群主/管理员的群聊", "") +
      '<div class="mp-scroll">' + (rows || '<div class="mp-empty">暂无需要你审批的入群申请</div>') + "</div>"
    );
  }

  if (UI.meSub === "friend_reqs") {
    const list = C.friendRequests || [];
    const rows = list.map((r) => {
      const ct = findContactByNameOrRemark(r.npcName);
      const avSrc = (ct && ct.avatar) || r.avatar || (C.npcVault && C.npcVault[r.npcName] && C.npcVault[r.npcName].avatar) || "";
      const isActiveFriend = ct && !ct.deletedByUser && !ct.deletedByAI;
      const stTxt = (isActiveFriend && r.status === "accepted") ? "已添加为好友" : r.status === "rejected" ? "已拒绝（本次作废）" : (r.direction === "to_user" ? "对方请求加你好友" : "等待对方验证");
      const logsHtml = (r.logs || []).map((lg) => (
        '<div style="font-size:12px;color:#3f3f46;padding:3px 0;"><b>' + esc(lg.sender) + "：</b>" + esc(lg.text) + "</div>"
      )).join("");
      const canChatInReq = r.status === "pending" && !isActiveFriend;
      return (
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div style="display:flex;align-items:center;gap:8px;">' + renderAvatar(r.npcName, avSrc, 36) + '<div><div style="font-weight:700;font-size:14px;">' + esc(r.npcName) + '</div><div style="font-size:11px;color:#71717a;">' + esc(r.ts || "") + "</div></div></div>" +
        '<span class="mp-tag">' + stTxt + "</span></div>" +
        '<div style="background:#f4f4f6;padding:8px 10px;border-radius:10px;">' + (logsHtml || '<div style="font-size:12px;color:#a1a1aa;">无验证消息</div>') + "</div>" +
        (canChatInReq
          ? '<div style="display:flex;gap:6px;align-items:center;">' +
            '<input class="mp-input" data-freq-inp="' + esc(r.id) + '" placeholder="在验证栏回复对方..." style="padding:6px 9px;font-size:12px;">' +
            '<button class="mp-btn sm sec" data-freq-act="reply:' + esc(r.id) + '"' + (UI.busy ? " disabled" : "") + '>回复</button>' +
            (r.direction === "to_user"
              ? '<button class="mp-btn sm" data-freq-act="accept:' + esc(r.id) + '">通过</button><button class="mp-btn sm danger" data-freq-act="reject:' + esc(r.id) + '">拒绝</button>'
              : "") +
            "</div>"
          : "") +
        "</div>"
      );
    }).join("");
    return (
      navHeader('<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>", "好友申请", "", "") +
      '<div class="mp-scroll">' + (rows || '<div class="mp-empty">暂无好友申请记录</div>') + "</div>"
    );
  }

  if (UI.meSub === "chat_theme") {
    const ap = G.appearance || defaultGlobal().appearance;
    return (
      navHeader('<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>", "聊天外观与通用背景", "", "") +
      '<div class="mp-scroll">' +
      '<div class="mp-group-title">聊天界面白天 / 黑夜模式</div>' +
      '<div class="mp-card" style="display:flex;gap:8px;">' +
      '<button class="mp-btn sm ' + (ap.chatTheme !== "night" ? "" : "sec") + '" style="flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;" data-chat-theme="day">' + ico("sun", 15) + '<span>白天主题</span></button>' +
      '<button class="mp-btn sm ' + (ap.chatTheme === "night" ? "" : "sec") + '" style="flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;" data-chat-theme="night">' + ico("moon", 15) + '<span>黑夜主题</span></button>' +
      "</div>" +
      '<div class="mp-group-title">聊天专属字体与通用聊天背景图（若单个角色设置了独立背景则优先显示角色背景）</div>' +
      '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
      '<input class="mp-input" id="mpChatFontInp" placeholder="聊天界面专属字体名（如：霞鹜文楷, 楷体，留空跟随全局）" value="' + esc(ap.chatFontFamily || "") + '">' +
      '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpChatBgUrlInp" placeholder="通用聊天背景图 URL 或右侧上传" value="' + esc(ap.chatBgUrl || "") + '">' +
      '<label class="mp-btn sm sec" style="cursor:pointer;">上传<input type="file" id="mpChatBgFileInp" accept="image/*" style="display:none;"></label></div>' +
      '<div style="display:flex;gap:8px;"><button class="mp-btn" id="mpSaveChatThemeBtn" style="flex:1;">保存聊天外观</button><button class="mp-btn sec" id="mpResetChatThemeBtn">恢复默认</button></div>' +
      "</div></div>"
    );
  }

  if (UI.meSub === "service") {
    const ipRows = (up.intimatePay || []).map((ip) => {
      const stTxt = ip.status === "active" ? "已生效" : ip.status === "pending_ai" ? "已发往聊天，等待对方同意" : "待你在聊天中确认";
      return (
        '<div class="mp-cell">' +
        '<div><div style="font-weight:600;font-size:13.5px;">' + esc(ip.charName) + ' <span class="mp-tag">' + (ip.type === "ai_pays" ? "刷TA的卡" : "刷我的卡") + "</span></div>" +
        '<div style="font-size:11.5px;color:#71717a;margin-top:2px;">状态：' + stTxt + "</div></div>" +
        '<div style="display:flex;gap:6px;">' +
        (ip.status === "pending_user" ? '<button class="mp-btn sm" data-ip-act="accept:' + esc(ip.id) + '">同意</button>' : "") +
        '<button class="mp-btn sm sec" data-ip-act="del:' + esc(ip.id) + '">解绑</button></div></div>'
      );
    }).join("");

    return (
      navHeader('<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>", "服务 · 钱包与亲密付", "", "") +
      '<div class="mp-scroll">' +
      '<div class="mp-card" style="background:#18181b;color:#fff;display:flex;justify-content:space-between;align-items:center;">' +
      '<div><div style="font-size:11px;opacity:.75;">我的零钱余额 (元)</div><div style="font-size:26px;font-weight:700;margin-top:4px;">￥' + esc(up.wallet || "0.00") + "</div></div>" +
      '<button class="mp-btn sm" style="background:rgba(255,255,255,.18);" id="mpEditWalletBtn">修改余额</button>' +
      "</div>" +
      '<div class="mp-group-title">已绑定的亲密付（在聊天窗口底部「+ -> 亲密付」中直接向对方发起邀请）</div>' +
      '<div class="mp-group">' + (ipRows || '<div class="mp-cell" style="color:#a1a1aa;font-size:12.5px;">暂无亲密付关系，可在与角色的聊天点「+ -> 亲密付」发送邀请卡</div>') + "</div>" +
      "</div>"
    );
  }

  const pRows = (up.personaList || []).map((p) => {
    const linkedNames = Array.isArray(p.linkedCharIds) && p.linkedCharIds.length
      ? p.linkedCharIds.map((cid) => { const ct = C.contacts.find((x) => x.id === cid); return ct ? displayTitleName(ct) : ""; }).filter(Boolean).join("、")
      : "全角色通用";
    return (
      '<div class="mp-cell">' +
      '<div style="min-width:0;flex:1;">' +
      '<div style="font-weight:700;font-size:13.5px;">' + esc(p.title) + (p.remark ? '<span class="mp-tag">' + esc(p.remark) + "</span>" : "") + '<span class="mp-tag">' + esc(linkedNames) + "</span></div>" +
      '<div style="font-size:12px;color:#71717a;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc((p.content || "未填写内容").slice(0, 50)) + "</div></div>" +
      '<div style="display:flex;gap:2px;">' +
      '<button class="mp-iconbtn" data-link-up="' + esc(p.id) + '" title="绑定角色">' + ico("planet", 17) + "</button>" +
      '<button class="mp-iconbtn" data-edit-up="' + esc(p.id) + '">' + ico("edit", 16) + "</button>" +
      '<button class="mp-iconbtn" data-del-up="' + esc(p.id) + '">' + ico("trash", 16) + "</button></div></div>"
    );
  }).join("");

  return (
    navHeader('<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>", "我的设定库", "", '<button class="mp-iconbtn" data-open-modal="up_form">' + ico("plus", 20) + "</button>") +
    '<div class="mp-scroll"><div class="mp-group">' + (pRows || '<div class="mp-cell" style="color:#a1a1aa;">暂无设定</div>') + "</div></div>"
  );
}

// 第 9 条：一个虚拟号发送后自动开一个独立对话框（哪怕对面是同一个人），且已发送短信固化当时的号码绝不变回；内置全局短信搜索
function buildSmsListHtml() {
  const up = C.userProfile;
  const kw = (UI.smsSearchKw || "").trim().toLowerCase();
  if (kw) {
    const matchedRows = [];
    (C.smsThreads || []).forEach((thr) => {
      const ct = thr.charId ? C.contacts.find((c) => c.id === thr.charId) : null;
      const peerName = ct ? displayTitleName(ct) : (thr.peerPhone || "未知号码");
      const charMatch = peerName.toLowerCase().includes(kw) || (ct && ct.name && ct.name.toLowerCase().includes(kw)) || (thr.myPhone && thr.myPhone.toLowerCase().includes(kw));
      const msgs = C.smsMessages[thr.id] || [];
      msgs.forEach((m) => {
        if (m.recalled) return;
        if (charMatch || (m.c && m.c.toLowerCase().includes(kw))) {
          matchedRows.push(
            '<div class="mp-row" data-open-sms="' + esc(thr.id) + '">' +
            (ct ? renderAvatar(peerName, ct.avatar, 38) : renderUnknownAvatar(38)) +
            '<div class="mp-row-main">' +
            '<div class="mp-row-top"><div class="mp-row-name">' + esc(peerName) + '<span class="mp-tag">我方号:' + esc(thr.myPhone) + '</span></div><div class="mp-row-time">' + esc(m.ts) + "</div></div>" +
            '<div class="mp-row-sub">' + esc(m.role === "user" ? "我" : displayNameByRaw(m.sender || peerName)) + "：" + esc(m.c) + "</div></div></div>"
          );
        }
      });
    });
    return (
      '<div class="mp-group-title">搜索「' + esc(UI.smsSearchKw) + '」相关的全部短信记录 (' + matchedRows.length + "条)</div>" +
      '<div class="mp-list">' + (matchedRows.join("") || '<div class="mp-empty">未找到相关短信记录</div>') + "</div>"
    );
  }

  const thrRows = (C.smsThreads || []).map((thr) => {
    const ct = thr.charId ? C.contacts.find((c) => c.id === thr.charId) : null;
    const list = C.smsMessages[thr.id] || [];
    const last = list[list.length - 1];
    const un = C.smsUnread[thr.id] || 0;
    const title = ct ? displayTitleName(ct) : (thr.peerPhone || "未知号码");
    const isSubNum = thr.myPhone && thr.myPhone !== up.mainPhone;
    const myNumTag = isSubNum ? '<span class="mp-tag" style="background:#fef3c7;color:#b45309;">伪装号:' + esc(thr.myPhone) + "</span>" : "";
    const unkTag = !ct ? '<span class="mp-tag">未知号码</span>' : "";
    const prevTxt = last ? (last.recalled ? "已撤回一条短信" : last.c) : "点击用 [" + thr.myPhone + "] 发送短信";
    return (
      '<div class="mp-row" data-open-sms="' + esc(thr.id) + '">' +
      (ct ? renderAvatar(title, ct.avatar, 42) : renderUnknownAvatar(42)) +
      '<div class="mp-row-main">' +
      '<div class="mp-row-top"><div class="mp-row-name">' + esc(title) + myNumTag + unkTag + '</div><div class="mp-row-time">' + esc(last ? last.ts : "") + "</div></div>" +
      '<div class="mp-row-top"><div class="mp-row-sub">' + esc(prevTxt) + "</div>" + (un ? '<span class="mp-badge">' + un + "</span>" : "") + "</div>" +
      "</div></div>"
    );
  }).join("");
  return '<div class="mp-list">' + (thrRows || '<div class="mp-empty">暂无短信会话</div>') + "</div>";
}

function renderSmsApp() {
  const up = C.userProfile;
  const curPh = up.currentSmsPhone || up.mainPhone || "138-0013-8000";
  const isVirtual = curPh !== up.mainPhone;

  (C.contacts || []).forEach((c) => {
    getOrCreateSmsThread(c.id, "", up.mainPhone || "138-0013-8000");
  });

  return (
    navHeader(
      '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
      "短信",
      "",
      '<button class="mp-iconbtn" id="mpNewUnknownSmsBtn" title="用当前号码开启新对话">' + ico("plus", 20) + "</button>"
    ) +
    '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:6px;align-items:center;">' +
    '<input class="mp-input" id="mpSmsSearchInp" placeholder="搜索角色名、手机号或短信内容..." value="' + esc(UI.smsSearchKw || "") + '" style="padding:6px 10px;">' +
    '<button class="mp-btn sm sec" id="mpClearSmsSearch" style="display:' + (UI.smsSearchKw ? "inline-block" : "none") + ';">清空</button>' +
    "</div>" +
    '<div class="mp-scroll">' +
    '<div class="mp-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
    '<div style="min-width:0;"><div style="font-size:11px;color:#71717a;">当前发信号码 ' + (isVirtual ? '<span style="color:#d97706;font-weight:700;">(虚拟伪装号)</span>' : "(主号)") + '</div><div style="font-size:14.5px;font-weight:700;margin-top:2px;white-space:nowrap;">' + esc(curPh) + "</div></div>" +
    '<div style="display:flex;gap:5px;flex-shrink:0;">' +
    '<button class="mp-btn sm sec" id="mpRandPhoneBtn">换虚拟号</button>' +
    (isVirtual ? '<button class="mp-btn sm sec" id="mpRestoreMainPhone">回主号</button>' : '<button class="mp-btn sm" id="mpSetPhoneBtn">设号</button>') +
    "</div></div>" +
    '<div id="mpSmsListBox">' + buildSmsListHtml() + "</div>" +
    "</div>"
  );
}

function renderSmsChatView() {
  let thr = (C.smsThreads || []).find((t) => t.id === UI.activeConvId);
  if (!thr) {
    const ct = C.contacts.find((c) => c.id === UI.activeConvId);
    if (ct) {
      thr = getOrCreateSmsThread(ct.id, "", C.userProfile.currentSmsPhone || C.userProfile.mainPhone);
      UI.activeConvId = thr.id;
    }
  }
  if (!thr) { UI.view = "app_sms"; return renderSmsApp(); }

  const ct = thr.charId ? C.contacts.find((c) => c.id === thr.charId) : null;
  if (C.smsUnread[thr.id]) {
    C.smsUnread[thr.id] = 0;
    saveChatState();
  }
  const list = C.smsMessages[thr.id] || [];
  const up = C.userProfile;
  const bigTitle = ct ? displayTitleName(ct) : (thr.peerPhone || "未知号码");
  const isSubNum = thr.myPhone && thr.myPhone !== up.mainPhone;
  const subTitle = isSubNum ? ("伪装号会话：" + thr.myPhone) : (ct ? (ct.onlineStatus || "短信通道") : "未知号码");

  const msgsHtml = list.map((m) => {
    if (m.recalled) {
      const who = m.role === "user" ? "你" : bigTitle;
      const opened = !!UI.openRecalls[m.id];
      return (
        '<div class="mp-msg-row sys"><div class="mp-msg-sys" data-peek-recall="' + esc(m.id) + '">' +
        esc(who) + "撤回了一条短信（点击查看）" +
        (opened ? '<div style="margin-top:4px;color:#18181b;background:#fff;padding:4px 8px;border-radius:6px;">原内容：' + esc(m.c) + "</div>" : "") +
        "</div></div>"
      );
    }
    const cls = m.role === "user" ? "u" : "a";
    // 严格读取每条消息发送时固化的 m.phone，绝不随当前号码改变而改变
    const msgPhone = m.phone || thr.myPhone;
    const senderLabel = m.role === "user"
      ? (msgPhone !== up.mainPhone ? "虚拟号 " + msgPhone : getUserDisplayName() + " (" + msgPhone + ")")
      : bigTitle;
    return (
      '<div class="mp-msg-row ' + cls + '">' +
      '<div class="mp-msg-sender">' + esc(senderLabel) + "</div>" +
      '<div class="mp-bub">' + esc(m.c).replace(/\n/g, "<br>") + "</div>" +
      '<div class="mp-msg-meta"><span>' + esc(m.ts) + '</span><button class="mp-msg-act" data-recall-sms="' + esc(m.id) + '">撤回</button><button class="mp-msg-act" data-del-sms="' + esc(m.id) + '">删除</button></div></div>'
    );
  }).join("");

  return (
    navHeader(
      '<button class="mp-iconbtn" data-back-sms="1">' + ico("back", 22) + "</button>",
      bigTitle,
      subTitle,
      '<button class="mp-iconbtn" id="mpDelUnknownSmsBtn" title="删除此短信对话框">' + ico("trash", 16) + "</button>"
    ) +
    '<div style="padding:5px 12px;background:#ececef;font-size:11px;color:#52525b;display:flex;justify-content:space-between;align-items:center;">' +
    '<span>本对话框绑定号码：<b>' + esc(thr.myPhone) + "</b></span>" +
    '<button class="mp-msg-act" id="mpSwitchNewNumChat" style="color:#18181b;font-weight:700;">换新虚拟号重开一窗</button>' +
    "</div>" +
    '<div class="mp-chat-msgs" id="mpChatMsgs">' + (msgsHtml || '<div class="mp-empty">暂无短信，发送后将固定使用 ' + esc(thr.myPhone) + ' 与对方联系</div>') + ((UI.busy && UI.busyIsSms && (UI.busySmsThreadId === thr.id || UI.busyConvId === thr.id)) ? '<div id="mpStreamLiveWrap" style="display:flex;flex-direction:column;gap:8px;width:100%;">' + ((Array.isArray(UI.streamBubbles) && UI.streamBubbles.length) ? UI.streamBubbles.map((bTxt) => '<div class="mp-msg-row a"><div class="mp-bub">' + esc(bTxt).replace(/\n/g, "<br>") + '</div></div>').join("") : '<div class="mp-msg-row a"><div class="mp-bub" style="color:#a1a1aa;">对方正在输入...</div></div>') + '</div>' : "") + "</div>" +
    '<div class="mp-inputbar">' +
    '<textarea class="mp-field" id="mpSmsField" rows="1" placeholder="用 ' + esc(thr.myPhone) + ' 发短信（空发触发回复）"></textarea>' +
    '<button class="mp-sendbtn" id="mpSmsSend">' + ico("send", 14) + "</button></div>"
  );
}

function buildShopDiscoverGridHtml(meta) {
  const pKey = meta.key;
  const allItems = (C.shopData && C.shopData[pKey]) || [];
  const kw = (UI.shopSearchKw || "").trim().toLowerCase();
  const filtered = kw
    ? allItems.filter((it) => (it.title || "").toLowerCase().includes(kw) || (it.imgDesc || "").toLowerCase().includes(kw) || (it.review || "").toLowerCase().includes(kw))
    : allItems;

  if (!filtered.length) {
    return kw
      ? '<div class="mp-empty"><div>在「' + esc(meta.lbl) + '」中未搜到“<b>' + esc(UI.shopSearchKw) + '</b>”</div>' +
        '<button class="mp-btn" style="margin-top:12px;" id="mpShopSearchGenBtn"' + (UI.shopBusy ? " disabled" : "") + ">" +
        (UI.shopBusy ? "正在生成商品..." : "根据「" + esc(UI.shopSearchKw) + "」生成 50 条商品") + "</button></div>"
      : '<div class="mp-empty"><div>暂无商品数据</div><div style="font-size:11.5px;margin-top:4px;">点击右上角「+」即可刷新五大购物软件商品</div></div>';
  }

  return (
    '<div class="mp-shop-waterfall">' +
    filtered.map((it) => {
      const fk = "wf_" + it.id;
      const flipped = !!UI.flippedMedia[fk];
      return (
        '<div class="mp-wf-card" data-open-shop-detail="' + esc(pKey) + ":" + esc(it.id) + '">' +
        '<div class="mp-wf-img" data-wf-flip="' + esc(fk) + '">' +
        (flipped
          ? '<div style="font-size:11px;line-height:1.4;color:#18181b;overflow-y:auto;max-height:100%;text-align:left;">' + esc(it.imgDesc) + "</div>"
          : ico("image", 22) + '<div style="font-size:10.5px;color:#71717a;margin-top:4px;">图片 · 点击翻转看画面</div>') +
        "</div>" +
        '<div class="mp-wf-body">' +
        '<div class="mp-wf-title">' + (it.isUserUpload ? '<span class="mp-tag" style="margin:0 4px 0 0;">我发布的</span>' : "") + esc(it.title) + "</div>" +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;">' +
        '<span class="mp-wf-price">￥' + esc(it.price) + "</span>" +
        '<span style="font-size:10px;color:#a1a1aa;">详情</span></div>' +
        "</div></div>"
      );
    }).join("") +
    "</div>"
  );
}

function renderShopApp() {
  const meta = SHOP_APPS_META[UI.view];
  if (!meta) { UI.view = "home"; return renderHomeScreen(); }
  const pKey = meta.key;
  const allItems = (C.shopData && C.shopData[pKey]) || [];

  // 商品详情子页面
  if (UI.shopDetailItem && UI.shopDetailItem.pKey === pKey) {
    const it = allItems.find((x) => x.id === UI.shopDetailItem.id) || UI.shopDetailItem.item;
    if (it) {
      const fk = "det_" + it.id;
      const flipped = !!UI.flippedMedia[fk];
      return (
        navHeader(
          '<button class="mp-iconbtn" id="mpBackFromShopDetail">' + ico("back", 22) + "</button>",
          "商品详情",
          meta.lbl,
          it.isUserUpload ? '<button class="mp-iconbtn" data-shop-del="' + esc(pKey) + ":" + esc(it.id) + '">' + ico("trash", 16) + "</button>" : ""
        ) +
        '<div class="mp-scroll">' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:12px;">' +
        '<div class="mp-media-card' + (flipped ? " flipped" : "") + '" style="width:100%;min-height:150px;" data-flip-media="' + esc(fk) + '">' +
        (flipped
          ? '<div style="font-size:10px;opacity:.6;">IMAGE DESCRIPTION</div><div style="font-size:13px;line-height:1.6;">' + esc(it.imgDesc) + "</div>"
          : ico("image", 28) + '<div style="font-size:12.5px;font-weight:600;">商品图片 · 点击翻转查看画面描述</div>') +
        "</div>" +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;">' +
        '<div style="font-size:22px;font-weight:800;color:#18181b;">￥' + esc(it.price) + "</div>" +
        '<span class="mp-tag">' + esc(meta.lbl) + "正品保障</span></div>" +
        '<div style="font-size:15px;font-weight:700;line-height:1.45;color:#18181b;">' + esc(it.title) + "</div>" +
        '<div style="border-top:1px solid #f0f0f2;padding-top:10px;">' +
        '<div style="font-size:12px;font-weight:700;color:#18181b;margin-bottom:4px;">商品画面与详情描述</div>' +
        '<div style="font-size:12.5px;color:#52525b;line-height:1.6;">' + esc(it.imgDesc || "暂无详细描述") + "</div></div>" +
        '<div style="border-top:1px solid #f0f0f2;padding-top:10px;">' +
        '<div style="font-size:12px;font-weight:700;color:#18181b;margin-bottom:4px;">买家评价</div>' +
        '<div style="font-size:12.5px;color:#3f3f46;background:#f4f4f6;padding:10px;border-radius:10px;line-height:1.55;">' + esc(it.review || "默认好评") + "</div></div>" +
        "</div></div>" +
        '<div style="padding:10px 14px;background:#fff;border-top:1px solid #ececef;display:flex;gap:10px;flex-shrink:0;">' +
        '<button class="mp-btn sec" style="flex:1;" data-shop-share="' + esc(pKey) + ":" + esc(it.id) + '">分享商品</button>' +
        '<button class="mp-btn" style="flex:1.4;" data-shop-buy="' + esc(pKey) + ":" + esc(it.id) + '">立即购买</button>' +
        "</div>"
      );
    }
  }

  const bottomTabs =
    '<div class="mp-tabbar" style="grid-template-columns:repeat(2,1fr);">' +
    '<button class="mp-tab' + (UI.shopTab !== "me" ? " active" : "") + '" data-shop-tab="discover">' + ico("compass", 19) + "<span>发现</span></button>" +
    '<button class="mp-tab' + (UI.shopTab === "me" ? " active" : "") + '" data-shop-tab="me">' + ico("user", 19) + "<span>我</span></button>" +
    "</div>";

  // 「我」分页：显示零钱余额、本平台订单记录与全部购物订单记录
  if (UI.shopTab === "me") {
    const myOrders = (C.shopOrders || []).filter((o) => !o.platform || o.platform === meta.lbl);
    const allOrders = C.shopOrders || [];
    const showList = myOrders.length ? myOrders : allOrders;
    const ordHtml = showList.length
      ? showList.map((o) => (
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<span style="font-size:11.5px;font-weight:700;color:#52525b;">' + esc(o.platform || meta.lbl) + '</span>' +
          '<span style="font-size:11px;color:#71717a;">' + esc(o.ts || "") + "</span></div>" +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">' +
          '<div style="font-weight:700;font-size:14px;color:#18181b;">' + esc(o.title) + "</div>" +
          '<div style="font-weight:800;font-size:14.5px;color:#18181b;flex-shrink:0;">￥' + esc(o.price) + "</div></div>" +
          (o.desc ? '<div style="font-size:11.5px;color:#71717a;">' + esc(o.desc) + "</div>" : "") +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;border-top:1px solid #f4f4f5;font-size:11.5px;color:#3f3f46;">' +
          '<span>付款方式：' + esc(o.payLabel || "余额支付") + "</span>" +
          '<button class="mp-msg-act" data-del-shop-ord="' + esc(o.id) + '">删除订单</button></div></div>'
        )).join("")
      : '<div class="mp-empty">暂无购买订单记录</div>';

    const myUploads = pKey === "xianyu" ? allItems.filter((x) => x.isUserUpload) : [];
    const upHtml = myUploads.length
      ? '<div class="mp-group-title">我在闲鱼发布的宝贝 (' + myUploads.length + ')</div>' +
        myUploads.map((u) => (
          '<div class="mp-cell" data-open-shop-detail="xianyu:' + esc(u.id) + '" style="cursor:pointer;">' +
          '<div><div style="font-weight:700;">' + esc(u.title) + '</div><div style="font-size:11.5px;color:#71717a;">￥' + esc(u.price) + " · " + esc(u.imgDesc) + "</div></div>" +
          '<button class="mp-iconbtn" data-shop-del="xianyu:' + esc(u.id) + '">' + ico("trash", 15) + "</button></div>"
        )).join("")
      : "";

    return (
      navHeader(
        '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
        meta.lbl + " · 我的",
        "个人订单与资产中心",
        pKey === "xianyu" ? '<button class="mp-btn sm sec" id="mpXianyuUploadBtn" style="padding:4px 8px;font-size:11px;">发布闲置</button>' : ""
      ) +
      '<div class="mp-scroll">' +
      '<div class="mp-card" style="background:#18181b;color:#fff;display:flex;justify-content:space-between;align-items:center;">' +
      '<div><div style="font-size:11px;opacity:.75;">可用零钱余额</div><div style="font-size:22px;font-weight:700;margin-top:2px;">￥' + esc(C.userProfile.wallet || "0.00") + "</div></div>" +
      '<div style="text-align:right;font-size:11.5px;opacity:.85;">累计订单 ' + (C.shopOrders || []).length + " 笔</div></div>" +
      (upHtml ? '<div class="mp-group">' + upHtml + "</div>" : "") +
      '<div class="mp-group-title">我的购买订单记录 (' + showList.length + ")</div>" +
      ordHtml +
      "</div>" +
      bottomTabs
    );
  }

  return (
    navHeader(
      '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
      meta.lbl,
      meta.desc,
      (pKey === "xianyu" ? '<button class="mp-btn sm sec" id="mpXianyuUploadBtn" style="padding:4px 7px;font-size:11px;margin-right:2px;">挂闲置</button>' : "") +
      '<button class="mp-iconbtn" id="mpShopRefreshAllBtn" title="刷新五大商城商品">' + ico("plus", 20) + "</button>"
    ) +
    '<div style="padding:8px 12px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:6px;align-items:center;flex-shrink:0;">' +
    ico("search", 16) +
    '<input class="mp-input" id="mpShopSearchInp" placeholder="搜索' + esc(meta.lbl) + '商品..." value="' + esc(UI.shopSearchKw || "") + '" style="padding:6px 10px;">' +
    '<button class="mp-btn sm sec" id="mpShopSearchClear" style="display:' + (UI.shopSearchKw ? "inline-block" : "none") + ';">清空</button>' +
    "</div>" +
    (UI.shopBusy ? '<div style="padding:8px 12px;background:#f4f4f5;color:#18181b;font-size:12px;text-align:center;flex-shrink:0;">正在生成商品列表，请稍候...</div>' : "") +
    '<div class="mp-scroll" id="mpShopGridContainer">' + buildShopDiscoverGridHtml(meta) + "</div>" +
    bottomTabs
  );
}
    function renderMemoApp() {
      const pinnedId = G.desktop.pinnedMemoId;
      const rows = (C.memos || []).map((m) => {
        const isPin = m.id === pinnedId;
        return (
          '<div class="mp-cell" style="cursor:pointer;" data-open-memo="' + esc(m.id) + '">' +
          '<div style="min-width:0;flex:1;">' +
          '<div style="font-weight:700;font-size:14px;">' + esc(m.title || "无标题") + (isPin ? '<span class="mp-tag">桌面挂件</span>' : "") + "</div>" +
          '<div style="font-size:12px;color:#71717a;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc((m.content || "").slice(0, 48)) + "</div>" +
          '<div style="font-size:10.5px;color:#a1a1aa;margin-top:2px;">' + esc(m.ts || "") + "</div></div>" +
          '<div style="display:flex;gap:4px;align-items:center;">' +
          (!isPin ? '<button class="mp-btn sm sec" data-pin-memo="' + esc(m.id) + '">挂首页</button>' : "") +
          '<button class="mp-iconbtn" data-del-memo="' + esc(m.id) + '">' + ico("trash", 16) + "</button></div></div>"
        );
      }).join("");

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "备忘录",
          "",
          '<button class="mp-iconbtn" id="mpAddMemoBtn">' + ico("plus", 20) + "</button>"
        ) +
        '<div class="mp-scroll"><div class="mp-group">' + (rows || '<div class="mp-empty">暂无备忘录</div>') + "</div></div>"
      );
    }

    function renderMemoEditView() {
      const m = (C.memos || []).find((x) => x.id === UI.activeMemoId) || { id: "", title: "", content: "" };
      return (
        navHeader(
          '<button class="mp-iconbtn" id="mpBackMemoList">' + ico("back", 22) + "</button>",
          "编辑备忘录",
          "",
          '<button class="mp-btn sm" id="mpSaveMemoBtn">保存</button>'
        ) +
        '<div class="mp-scroll">' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
        '<input class="mp-input" id="mpMemoTitleInp" placeholder="备忘录标题" value="' + esc(m.title) + '">' +
        '<textarea class="mp-textarea" id="mpMemoContentInp" style="min-height:320px;line-height:1.6;" placeholder="记录内容...">' + esc(m.content) + "</textarea>" +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:#3f3f46;"><input type="checkbox" id="mpMemoPinChk" ' + (G.desktop.pinnedMemoId === m.id ? "checked" : "") + "> 将此条目挂在桌面第一页小组件</label>" +
        "</div></div>"
      );
    }

    // 第 3 条：独立「表情包」App（管理我的默认表情库 + 新建多套 AI 表情包组 + 绑定角色/联系人分组 + 直接编辑表情描述）
    function renderStickersApp() {
      ensureStickerPacksMigrated();
      const pack = G.stickerPacks.find((p) => p.id === UI.activePackId) || G.stickerPacks[0];
     UI.activePackId = pack.id;

      const packTabs = G.stickerPacks.map((p) => {
        const isAct = p.id === pack.id;
        return (
          '<button class="mp-btn sm ' + (isAct ? "" : "sec") + '" data-sel-spack="' + esc(p.id) + '" style="padding:5px 10px;">' +
          esc(p.name) + " (" + (p.items || []).length + ")" + "</button>"
        );
      }).join("");

      const cNames = (pack.linkedCharIds || []).map((id) => {
        const meta = getConvMeta(id);
        return meta ? (meta.isGroup ? "[群]" + meta.name : displayTitleName(meta)) : "";
      }).filter(Boolean);
      const gNames = (pack.linkedGroupIds || []).map((gid) => {
        const cg = (C.contactGroups || []).find((g) => g.id === gid);
        return cg ? "[组]" + cg.name : "";
      }).filter(Boolean);
      const bindSummary = gNames.concat(cNames).join("、") || "暂未绑定给任何 AI 角色（仅用户自用或待绑定）";

      const selMap = UI.stkSelected || {};
      const selCount = (pack.items || []).filter((s) => selMap[s.id]).length;

      const gridHtml = (pack.items || []).length
        ? (pack.items || []).map((s) => {
            const isSel = !!selMap[s.id];
            return (
              '<div class="mp-stk-item" data-stk-card="' + esc(pack.id) + ':' + esc(s.id) + '">' +
              '<div class="mp-stk-img" style="' + (UI.stickerEdit && isSel ? 'border:2px solid #dc2626;background:#fef2f2;' : '') + '"><img src="' + esc(s.src) + '"></div>' +
              (UI.stickerEdit
                ? '<button class="mp-stk-edit" data-edit-stk-item="' + esc(pack.id) + ':' + esc(s.id) + '" title="改名/换图">✎</button>' +
                  '<button class="mp-stk-del" data-del-stk-item="' + esc(pack.id) + ':' + esc(s.id) + '" title="删除">×</button>' +
                  '<div style="position:absolute;bottom:20px;right:6px;width:16px;height:16px;border-radius:50%;background:' + (isSel ? '#dc2626' : 'rgba(0,0,0,.35)') + ';color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;pointer-events:none;border:1.5px solid #fff;">' + (isSel ? '✓' : '') + '</div>'
                : '') +
              '<div style="font-size:11px;color:#27272a;font-weight:600;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(s.name) + '</div>' +
              '</div>'
            );
          }).join("")
        : '<div class="mp-stk-empty">当前表情包组为空，点击上方添加或批量导入</div>';

      const batchBarHtml = UI.stickerEdit
        ? '<div style="display:flex;justify-content:space-between;align-items:center;background:#18181b;color:#fff;padding:7px 10px;border-radius:10px;margin-top:4px;font-size:11.5px;">' +
          '<span>点图片勾选 (' + selCount + ') · 点✎改名</span>' +
          '<div style="display:flex;gap:5px;">' +
          '<button class="mp-btn sm sec" data-stk-sel-all="' + esc(pack.id) + '" style="padding:3px 8px;font-size:11px;">全选</button>' +
          '<button class="mp-btn sm danger" data-stk-batch-del="' + esc(pack.id) + '" style="padding:3px 8px;font-size:11px;">删选中(' + selCount + ')</button>' +
          '<button class="mp-btn sm" id="mpStkDoneEdit" style="padding:3px 8px;font-size:11px;background:#3f3f46;">完成</button>' +
          '</div></div>'
        : '';

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "表情包管理中心",
          "",
          '<button class="mp-iconbtn" id="mpNewStickerPackBtn" title="新建表情包组">' + ico("plus", 20) + "</button>"
        ) +
        '<div class="mp-scroll">' +
        '<div style="padding:10px 14px 2px;display:flex;gap:6px;overflow-x:auto;white-space:nowrap;">' + packTabs + "</div>" +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div style="font-weight:700;font-size:14.5px;">' + esc(pack.name) + (pack.isUserDefault ? '<span class="mp-tag">我的默认库</span>' : "") + "</div>" +
        '<div style="display:flex;gap:6px;">' +
        '<button class="mp-btn sm sec" data-link-spack="' + esc(pack.id) + '">绑定AI角色/组</button>' +
        (!pack.isUserDefault ? '<button class="mp-btn sm sec" data-rename-spack="' + esc(pack.id) + '">改名</button>' : "") +
        (!pack.isUserDefault ? '<button class="mp-btn sm danger" data-del-spack="' + esc(pack.id) + '">删组</button>' : "") +
        "</div></div>" +
        '<div style="font-size:11.5px;color:#52525b;background:#f4f4f6;padding:6px 10px;border-radius:8px;">AI 可见绑定：' + esc(bindSummary) + "</div>" +
        '<div style="display:flex;gap:8px;margin-top:2px;">' +
        '<button class="mp-btn sm" data-add-to-spack="' + esc(pack.id) + '" style="flex:1;">+ 单个添加</button>' +
        '<button class="mp-btn sm sec" data-batch-to-spack="' + esc(pack.id) + '" style="flex:1;">+ 批量导入URL</button>' +
        "</div>" +
        batchBarHtml +
        '<div class="mp-stk-grid" style="margin-top:10px;">' + gridHtml + "</div>" +
        "</div></div>"
      );
    }

    function buildMemZoneMasterText(cid) {
      const ct = C.contacts.find((c) => c.id === cid) || C.contacts[0];
      const uName = getUserDisplayName();
      const up = C.userProfile || {};
      const lines = [];

      // 1. 当前角色核心档案与备注
      if (ct) {
        const cs = getConvSet(ct.id);
        lines.push("=== 【01·当前角色档案 (" + ct.name + ")】 ===");
        lines.push("本名: " + (ct.name || ""));
        lines.push("网名: " + (ct.nickname || ""));
        lines.push("备注: " + (ct.remark || ""));
        lines.push("状态: " + (ct.onlineStatus || "在线"));
        lines.push("拉黑与好友: 玩家删TA=" + (!!ct.deletedByUser) + " | TA删玩家=" + (!!ct.deletedByAI) + " | 玩家拉黑TA=" + (!!ct.blockedByUser) + " | TA拉黑玩家=" + (!!ct.blockedByAI));
        lines.push("会话备注: " + (cs.note || ""));
        lines.push("人设正文:");
        lines.push(ct.persona || "");
        lines.push("");
      }

      // 2. 玩家个人资料与全部设定
      lines.push("=== 【02·玩家资料与人设】 ===");
      lines.push("网名: " + (up.nickname || ""));
      lines.push("真名: " + (up.realname || ""));
      lines.push("状态: " + (up.onlineStatus || "在线"));
      lines.push("主号: " + (up.mainPhone || ""));
      lines.push("签名: " + (up.signature || ""));
      lines.push("头像描述: " + (up.avatarDesc || ""));
      (up.personaList || []).forEach((p) => {
        lines.push("@@玩家设定[" + p.id + "|" + (p.title || "设定") + "]: " + (p.content || ""));
      });
      lines.push("");

      // 3. 全部世界书与记忆词条
      lines.push("=== 【03·全部世界书与记忆档案】 ===");
      (C.memories || []).forEach((m) => {
        lines.push("@@世界书[" + m.id + "|" + (m.title || "无标题") + "|" + (m.type || "always") + "|" + (m.category || "世界书") + "]");
        lines.push(m.content || "");
      });
      lines.push("");

      // 4. 双向查手机记忆总结
      if (ct) {
        const insp = (C.inspectPhones && C.inspectPhones[ct.id]) || {};
        const uSum = (C.userPhoneInspectedSummary && C.userPhoneInspectedSummary[ct.id]) || "";
        lines.push("=== 【04·查手机双向记忆 (" + ct.name + ")】 ===");
        lines.push("@@TA被翻出的手机概要:");
        lines.push(insp.summary || "");
        lines.push("@@TA查玩家手机后的总结:");
        lines.push(uSum || "");
        lines.push("");
      }

      // 5. 状态栏历史记录（含私聊与群聊）
      if (ct) {
        lines.push("=== 【05·角色状态栏历史 (" + ct.name + ")】 ===");
        (C.statusLogs[ct.id] || []).forEach((st) => {
          const d = st.data || {};
          lines.push("@@状态[" + st.id + "|" + (st.ts || "") + "] 场景:" + (d.env || "") + " | 行动:" + (d.action || "") + " | 心情:" + (d.mood || ""));
        });
        lines.push("");
      }

      // 6. 当前角色私聊全量记录（含隐藏/撤回/报错项）
      if (ct) {
        lines.push("=== 【06·私聊全量记录 (" + ct.name + ")】（直接改字或整行删掉即可） ===");
        (C.messages[ct.id] || []).forEach((m) => {
          const who = m.role === "user" ? uName : m.role === "sys" ? "系统" : (m.sender || ct.name);
          const flags = (m.recalled ? "[撤回]" : "") + (m.t && m.t !== "text" ? "[" + m.t + "]" : "");
          lines.push("@@消息[" + m.id + "|" + (m.ts || "") + "|" + who + "]" + flags + ": " + (m.c != null ? String(m.c).replace(/\n/g, "\\n") : JSON.stringify(m)));
        });
        lines.push("");
      }

      // 7. 全部群聊全量记录
      lines.push("=== 【07·全部群聊记录】 ===");
      (C.groups || []).forEach((g) => {
        lines.push("@@群聊头[" + g.id + "|" + g.name + "] 成员:" + (g.members || []).join("、") + " | 公告:" + (g.announcement || ""));
        (C.messages[g.id] || []).forEach((gm) => {
          const who = gm.role === "user" ? uName : gm.role === "sys" ? "系统" : (gm.sender || "群友");
          const flags = (gm.recalled ? "[撤回]" : "") + (gm.t && gm.t !== "text" ? "[" + gm.t + "]" : "");
          lines.push("@@群消息[" + g.id + "|" + gm.id + "|" + (gm.ts || "") + "|" + who + "]" + flags + ": " + (gm.c != null ? String(gm.c).replace(/\n/g, "\\n") : JSON.stringify(gm)));
        });
      });
      lines.push("");

      // 8. 全部手机短信记录（含所有虚拟号与陌生号）
      lines.push("=== 【08·全部手机短信记录（含虚拟号与陌生号）】 ===");
      (C.smsThreads || []).forEach((thr) => {
        const peerCt = thr.charId ? C.contacts.find((x) => x.id === thr.charId) : null;
        const peerLbl = peerCt ? peerCt.name : (thr.peerPhone || thr.id);
        lines.push("@@短信串[" + thr.id + "|对方:" + peerLbl + "|我方号:" + (thr.myPhone || "") + "]");
        (C.smsMessages[thr.id] || []).forEach((sm) => {
          const who = sm.role === "user" ? uName : (sm.sender || peerLbl);
          lines.push("@@短信[" + thr.id + "|" + sm.id + "|" + (sm.ts || "") + "|" + who + "]" + (sm.recalled ? "[撤回]" : "") + ": " + (sm.c != null ? String(sm.c).replace(/\n/g, "\\n") : JSON.stringify(sm)));
        });
      });
      lines.push("");

      // 9. 朋友圈动态与评论
      lines.push("=== 【09·朋友圈动态与评论】 ===");
      (C.moments || []).forEach((m) => {
        const cmts = (m.comments || []).map((c) => c.author + (c.replyTo ? "回复" + c.replyTo : "") + ":" + c.text).join(" / ");
        lines.push("@@朋友圈[" + m.id + "|" + (m.ts || "") + "|" + m.author + "] " + (m.text || "").replace(/\n/g, "\\n") + (cmts ? " || 评论: " + cmts : ""));
      });
      lines.push("");

      // 10. 好友申请、入群申请与后台NPC库
      lines.push("=== 【10·好友验证、入群申请与后台NPC库】 ===");
      (C.friendRequests || []).forEach((r) => {
        const logs = (r.logs || []).map((l) => l.sender + ":" + l.text).join(" / ");
        lines.push("@@好友申请[" + r.id + "|" + r.npcName + "|状态:" + r.status + "] " + logs);
      });
      (C.groupRequests || []).forEach((gr) => {
        lines.push("@@入群申请[" + gr.id + "|" + gr.applicant + "->" + gr.groupName + "|状态:" + gr.status + "] " + (gr.reason || ""));
      });
      Object.keys(C.npcVault || {}).forEach((k) => {
        const v = C.npcVault[k];
        if (v) lines.push("@@后台NPC[" + k + "]: " + (v.persona || "").replace(/\n/g, "\\n"));
      });
      lines.push("");

      // 11. 亲密付消费账单
      lines.push("=== 【11·商城与亲密付账单】 ===");
      (C.shopOrders || []).forEach((o) => {
        lines.push("@@账单[" + o.id + "|" + (o.ts || "") + "|" + (o.platform || "") + "] " + (o.title || "") + " ￥" + (o.price || "0") + " (" + (o.payLabel || "") + ")");
      });

      return lines.join("\n");
    }

    function applyMemZoneMasterText(cid, rawText) {
      const ct = C.contacts.find((c) => c.id === cid) || C.contacts[0];
      const text = String(rawText || "");
      const secSplit = text.split(/^===\s*【(\d+)[^】]*】\s*===.*$/m);
      const sections = {};
      for (let i = 1; i < secSplit.length; i += 2) {
        sections[secSplit[i]] = (secSplit[i + 1] || "").trim();
      }

      // 01 角色档案（使用 [ \t]* 严防空值吞换行导致把下一行“状态: 在线”当成名字）
      if (ct && sections["01"] !== undefined) {
        const s1 = sections["01"];
        const getLine = (prefix) => {
          const m = s1.match(new RegExp("^" + prefix + ":[ \\t]*(.*)$", "m"));
          return m ? m[1].trim() : null;
        };
        const nm = getLine("本名"); if (nm) ct.name = nm;
        const nk = getLine("网名"); if (nk !== null) ct.nickname = nk === "状态: 在线" ? "" : nk;
        const rm = getLine("备注"); if (rm !== null) ct.remark = rm === "状态: 在线" ? "" : rm;
        const st = getLine("状态"); if (st !== null && st !== "") ct.onlineStatus = st;
        const nt = getLine("会话备注"); if (nt !== null) getConvSet(ct.id).note = nt;
        const pIdx = s1.indexOf("人设正文:");
        if (pIdx !== -1) {
          ct.persona = s1.slice(pIdx + 5).replace(/^\r?\n/, "").trim();
        }
      }

      // 02 玩家资料
      if (sections["02"] !== undefined) {
        const s2 = sections["02"];
        const getLine = (prefix) => {
          const m = s2.match(new RegExp("^" + prefix + ":[ \\t]*(.*)$", "m"));
          return m ? m[1].trim() : null;
        };
        const nk = getLine("网名"); if (nk !== null && nk !== "") C.userProfile.nickname = nk;
        const rl = getLine("真名"); if (rl !== null) C.userProfile.realname = rl;
        const st = getLine("状态"); if (st !== null && st !== "") C.userProfile.onlineStatus = st;
        const ph = getLine("主号"); if (ph !== null && ph !== "") C.userProfile.mainPhone = ph;
        const sg = getLine("签名"); if (sg !== null) C.userProfile.signature = sg;
        const ad = getLine("头像描述"); if (ad !== null) C.userProfile.avatarDesc = ad;
        const keptUpIds = [];
        s2.split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@玩家设定\[([^|]+)\|([^\]]+)\]:[ \t]*(.*)$/);
          if (m) {
            keptUpIds.push(m[1]);
            const pObj = (C.userProfile.personaList || []).find((x) => x.id === m[1]);
            if (pObj) { pObj.title = m[2]; pObj.content = m[3]; }
          }
        });
        if (keptUpIds.length) {
          C.userProfile.personaList = (C.userProfile.personaList || []).filter((x) => keptUpIds.includes(x.id));
        }
      }

      // 03 世界书
      if (sections["03"] !== undefined) {
        const s3 = sections["03"];
        const chunks = s3.split(/^@@世界书\[([^\]]+)\]\r?\n?/m);
        const newMems = [];
        for (let i = 1; i < chunks.length; i += 2) {
          const [id, title, type, cat] = chunks[i].split("|");
          const body = (chunks[i + 1] || "").trim();
          const old = (C.memories || []).find((x) => x.id === id);
          if (old) {
            old.title = title || old.title;
            old.type = type || old.type;
            old.category = cat || old.category;
            old.content = body;
            newMems.push(old);
          } else if (title || body) {
            newMems.push({ id: id || uid("mem"), title: title || "词条", type: type || "always", category: cat || "世界书", keywords: [], linkedCharIds: [], linkedGroupIds: [], content: body });
          }
        }
        C.memories = newMems;
      }

      // 04 查手机双向记忆
      if (ct && sections["04"] !== undefined) {
        const s4 = sections["04"];
        const p2 = s4.split("@@TA查玩家手机后的总结:");
        const part1 = (p2[0] || "").replace("@@TA被翻出的手机概要:", "").trim();
        const part2 = (p2[1] || "").trim();
        if (!C.inspectPhones[ct.id]) C.inspectPhones[ct.id] = { agreed: true, ts: nowFullStr() };
        C.inspectPhones[ct.id].summary = part1;
        if (!C.userPhoneInspectedSummary) C.userPhoneInspectedSummary = {};
        C.userPhoneInspectedSummary[ct.id] = part2;
      }

      // 05 状态栏
      if (ct && sections["05"] !== undefined) {
        const keptSt = [];
        sections["05"].split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@状态\[([^|]+)\|([^\]]*)\][ \t]*场景:(.*?)\|[ \t]*行动:(.*?)\|[ \t]*心情:(.*)$/);
          if (m) {
            const old = (C.statusLogs[ct.id] || []).find((x) => x.id === m[1]);
            if (old) {
              if (!old.data) old.data = {};
              old.data.env = m[3].trim();
              old.data.action = m[4].trim();
              old.data.mood = m[5].trim();
              keptSt.push(old);
            }
          }
        });
        C.statusLogs[ct.id] = keptSt;
      }

      // 06 私聊记录（删掉某行即同步删除该条消息，改字即修改内容）
      if (ct && sections["06"] !== undefined) {
        const keptMsgs = [];
        sections["06"].split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@消息\[([^|]+)\|[^\]]*\][^:]*:[ \t]*(.*)$/);
          if (m) {
            const old = (C.messages[ct.id] || []).find((x) => x.id === m[1]);
            if (old) {
              old.c = m[2].replace(/\\n/g, "\n");
              keptMsgs.push(old);
            }
          }
        });
        C.messages[ct.id] = keptMsgs;
      }

      // 07 全部群聊记录
      if (sections["07"] !== undefined) {
        const grpMap = {};
        (C.groups || []).forEach((g) => { grpMap[g.id] = []; });
        sections["07"].split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@群消息\[([^|]+)\|([^|]+)\|[^\]]*\][^:]*:[ \t]*(.*)$/);
          if (m) {
            const [_, gid, mid, txt] = m;
            const old = (C.messages[gid] || []).find((x) => x.id === mid);
            if (old) {
              old.c = txt.replace(/\\n/g, "\n");
              if (!grpMap[gid]) grpMap[gid] = [];
              grpMap[gid].push(old);
            }
          }
        });
        Object.keys(grpMap).forEach((gid) => { C.messages[gid] = grpMap[gid]; });
      }

      // 08 全部短信记录
      if (sections["08"] !== undefined) {
        const smsMap = {};
        (C.smsThreads || []).forEach((t) => { smsMap[t.id] = []; });
        sections["08"].split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@短信\[([^|]+)\|([^|]+)\|[^\]]*\][^:]*:[ \t]*(.*)$/);
          if (m) {
            const [_, tid, sid, txt] = m;
            const old = (C.smsMessages[tid] || []).find((x) => x.id === sid);
            if (old) {
              old.c = txt.replace(/\\n/g, "\n");
              if (!smsMap[tid]) smsMap[tid] = [];
              smsMap[tid].push(old);
            }
          }
        });
        Object.keys(smsMap).forEach((tid) => { C.smsMessages[tid] = smsMap[tid]; });
      }

      // 09 朋友圈
      if (sections["09"] !== undefined) {
        const keptMoms = [];
        sections["09"].split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@朋友圈\[([^|]+)\|[^\]]*\][ \t]*(.*)$/);
          if (m) {
            const old = (C.moments || []).find((x) => x.id === m[1]);
            if (old) {
              const bodyPart = m[2].split(" || 评论: ")[0];
              old.text = bodyPart.replace(/\\n/g, "\n");
              keptMoms.push(old);
            }
          }
        });
        C.moments = keptMoms;
      }

      // 10 好友申请、入群申请与后台NPC
      if (sections["10"] !== undefined) {
        const keptFreq = [];
        const keptGreq = [];
        sections["10"].split(/\r?\n/).forEach((ln) => {
          const mf = ln.match(/^@@好友申请\[([^|]+)\|/);
          if (mf) {
            const old = (C.friendRequests || []).find((x) => x.id === mf[1]);
            if (old) keptFreq.push(old);
          }
          const mg = ln.match(/^@@入群申请\[([^|]+)\|/);
          if (mg) {
            const old = (C.groupRequests || []).find((x) => x.id === mg[1]);
            if (old) keptGreq.push(old);
          }
          const mn = ln.match(/^@@后台NPC\[([^\]]+)\]:[ \t]*(.*)$/);
          if (mn && C.npcVault && C.npcVault[mn[1]]) {
            C.npcVault[mn[1]].persona = mn[2].replace(/\\n/g, "\n");
          }
        });
        C.friendRequests = keptFreq;
        C.groupRequests = keptGreq;
      }

      // 11 账单
      if (sections["11"] !== undefined) {
        const keptOrds = [];
        sections["11"].split(/\r?\n/).forEach((ln) => {
          const m = ln.match(/^@@账单\[([^|]+)\|/);
          if (m) {
            const old = (C.shopOrders || []).find((x) => x.id === m[1]);
            if (old) keptOrds.push(old);
          }
        });
        C.shopOrders = keptOrds;
      }

      saveChatState();
    }

    // 记忆区文本撤销/重做历史栈
    if (!UI.mzHistory) UI.mzHistory = {};
    function getMzHist(cid) {
      const k = cid || "default";
      if (!UI.mzHistory[k]) UI.mzHistory[k] = { stack: [], idx: -1 };
      return UI.mzHistory[k];
    }

    function renderMemZoneApp() {
      if (!UI.memZoneCharId && C.contacts[0]) UI.memZoneCharId = C.contacts[0].id;
      const charOpts = C.contacts.map((c) => '<option value="' + esc(c.id) + '"' + (UI.memZoneCharId === c.id ? " selected" : "") + ">" + esc(displayTitleName(c)) + "</option>").join("");

      const imgMemMap = C.imageMemories || {};
      const imgMemList = Object.keys(imgMemMap).map((k) => imgMemMap[k]).filter(Boolean);
      const isImgTab = UI.memZoneSub === "img_mem";

      let subBody = "";
      if (isImgTab) {
        subBody = imgMemList.length
          ? imgMemList.map((im) => (
              '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
              '<div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">' +
              (im.src ? '<img src="' + esc(im.src) + '" style="width:44px;height:44px;border-radius:8px;object-fit:cover;border:1px solid #e4e4e7;flex-shrink:0;">' : '<div style="width:44px;height:44px;border-radius:8px;background:#18181b;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + ico("image", 18) + "</div>") +
              '<div style="min-width:0;flex:1;">' +
              '<input class="mp-input" data-mz-img-lbl="' + esc(im.id) + '" value="' + esc(im.label || "图片记忆") + '" style="font-weight:700;padding:4px 8px;font-size:12.5px;">' +
              '<div style="font-size:10.5px;color:#71717a;margin-top:2px;">ID: ' + esc(im.id) + " · " + esc(im.ts || "") + "</div></div></div>" +
              '<button class="mp-btn sm danger" data-mz-img-del="' + esc(im.id) + '">删记忆</button></div>' +
              '<textarea class="mp-textarea" data-mz-img-desc="' + esc(im.id) + '" style="min-height:80px;font-size:12.5px;">' + esc(im.desc || "") + "</textarea>" +
              '<div style="display:flex;justify-content:flex-end;">' +
              '<button class="mp-btn sm" data-mz-img-save="' + esc(im.id) + '">保存图片记忆</button></div></div>'
            )).join("")
          : '<div class="mp-empty">暂无已解析的图片记忆</div>';
      } else {
        const masterText = buildMemZoneMasterText(UI.memZoneCharId);
        const h = getMzHist(UI.memZoneCharId);
        if (h.stack.length === 0) {
          h.stack.push(masterText);
          h.idx = 0;
        }
        subBody =
          '<div style="padding:8px 10px 16px;display:flex;flex-direction:column;height:100%;">' +
          '<textarea id="mpMzMasterTextarea" style="flex:1;width:100%;min-height:540px;padding:10px;border-radius:10px;border:1px solid #d4d4d8;background:#fff;color:#18181b;font-family:monospace;font-size:12px;line-height:1.6;white-space:pre-wrap;outline:none;resize:vertical;">' + esc(masterText) + "</textarea>" +
          "</div>";
      }

      const rightControls = !isImgTab
        ? '<div style="display:flex;gap:4px;align-items:center;">' +
          '<button class="mp-iconbtn" id="mpMzUndoBtn" title="返回上一步(撤销)" style="width:28px;height:28px;background:#f4f4f5;border-radius:7px;">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>' +
          "</button>" +
          '<button class="mp-iconbtn" id="mpMzRedoBtn" title="重做下一步" style="width:28px;height:28px;background:#f4f4f5;border-radius:7px;">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>' +
          "</button>" +
          '<button class="mp-btn sm" id="mpMzSaveMasterBtn" style="padding:5px 9px;">保存</button></div>'
        : "";

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "记忆区",
          "",
          rightControls
        ) +
        '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<select class="mp-select" id="mpMzCharSel" style="flex:1;padding:5px 8px;">' + (charOpts || '<option value="">全局数据</option>') + "</select>" +
        '<div style="display:flex;gap:4px;flex-shrink:0;">' +
        '<button class="mp-btn sm ' + (!isImgTab ? "" : "sec") + '" data-mz-tab="all">全量文本</button>' +
        '<button class="mp-btn sm ' + (isImgTab ? "" : "sec") + '" data-mz-tab="img_mem">图片(' + imgMemList.length + ")</button>" +
        "</div></div>" +
        '<div class="mp-scroll">' + subBody + "</div>"
      );
    }

    function renderMcpApp() {
      const list = (G.mcpTools || []).map((t) => (
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div style="font-weight:700;font-size:14px;">' + esc(t.name) + "</div>" +
        '<div style="display:flex;gap:6px;align-items:center;">' +
        '<label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-mcp-tog="' + esc(t.id) + '" ' + (t.enabled ? "checked" : "") + '><span class="mp-slider"></span></label>' +
        '<button class="mp-iconbtn" data-mcp-edit="' + esc(t.id) + '">' + ico("edit", 15) + "</button>" +
        '<button class="mp-iconbtn" data-mcp-del="' + esc(t.id) + '">' + ico("trash", 15) + "</button></div></div>" +
        '<div style="font-size:12px;color:#52525b;">' + esc(t.desc || "无描述") + "</div>" +
        '<div style="font-size:11px;font-family:monospace;background:#f4f4f6;padding:6px 8px;border-radius:8px;color:#3f3f46;">参数：' + esc(t.schema || "{}") + "<br>指令：" + esc(t.prompt || "") + "</div>" +
        "</div>"
      )).join("");

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "MCP 扩展工具 DIY",
          "自定义 AI 可调用的工具协议",
          '<button class="mp-iconbtn" data-open-modal="mcp_form">' + ico("plus", 20) + "</button>"
        ) +
        '<div class="mp-scroll">' + (list || '<div class="mp-empty">暂无 MCP 工具，点右上角 + DIY 创建</div>') + "</div>"
      );
    }

    if (!UI.logEditHist) UI.logEditHist = {};
    function getLogHist(logId) {
      if (!UI.logEditHist[logId]) UI.logEditHist[logId] = { stack: [], idx: -1 };
      return UI.logEditHist[logId];
    }

    function renderLogsApp() {
      let body = "";
      if (UI.logsTab === "prompt") {
        const allTargets = C.contacts.map((c) => ({ id: c.id, name: displayTitleName(c) })).concat(C.groups.map((g) => ({ id: g.id, name: "[群] " + g.name })));
        if (!UI.logsCharId && allTargets[0]) UI.logsCharId = allTargets[0].id;
        const charOpts = allTargets.map((t) => '<option value="' + esc(t.id) + '"' + (UI.logsCharId === t.id ? " selected" : "") + ">" + esc(t.name) + "</option>").join("");
        const ctxData = buildFullContextMessages(UI.logsCharId, false, true);
        const fullPromptText = ctxData.apiMsgs.map((m) => {
          const cStr = Array.isArray(m.content) ? m.content.map((p) => (p.type === "text" ? p.text : "[多模态真图 Base64 DataURL 已注入 Vision]")).join("\n") : m.content;
          return "=== [" + m.role.toUpperCase() + "] ===\n" + cStr;
        }).join("\n\n");

        body =
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12.5px;font-weight:600;">选择查看对象</span><select class="mp-select" id="mpLogCharSel" style="width:170px;padding:5px 8px;">' + (charOpts || '<option value="">无角色</option>') + "</select></div>" +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#f4f4f6;padding:8px;border-radius:10px;text-align:center;">' +
          '<div><div style="font-size:10px;color:#71717a;">系统/跨通道记忆</div><div style="font-size:14px;font-weight:700;">' + ctxData.breakdown.sysTok + "</div></div>" +
          '<div><div style="font-size:10px;color:#71717a;">当前会话上下文</div><div style="font-size:14px;font-weight:700;">' + ctxData.breakdown.chatTok + "</div></div>" +
          '<div><div style="font-size:10px;color:#71717a;">全量总 Token</div><div style="font-size:14px;font-weight:800;color:#18181b;">' + ctxData.totalTokens + "</div></div>" +
          "</div>" +
          '<textarea class="mp-textarea" style="min-height:360px;font-family:monospace;font-size:11.5px;line-height:1.5;" readonly>' + esc(fullPromptText) + "</textarea>" +
          "</div>";
      } else {
        const logs = C.apiLogs || [];
        const allConvTargets = C.contacts.map((c) => ({ id: c.id, name: "[私聊] " + displayTitleName(c) })).concat(C.groups.map((g) => ({ id: g.id, name: "[群聊] " + g.name })));
        body = logs.length
          ? logs.map((l) => {
              const isEditing = UI.editingLogId === l.id;
              if (isEditing) {
                const h = getLogHist(l.id);
                if (h.stack.length === 0) {
                  h.stack.push(l.rawReply || "");
                  h.idx = 0;
                }
              }
              const targetOpts = allConvTargets.map((t) => '<option value="' + esc(t.id) + '"' + (UI.activeConvId === t.id ? " selected" : "") + '>' + esc(t.name) + "</option>").join("");
              return (
                '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<span style="font-weight:700;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(l.target) + ' <span class="mp-tag" style="color:' + (l.status === "OK" ? "#15803d" : "#dc2626") + ';">' + l.status + " · " + l.ms + "ms</span></span>" +
                '<div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">' +
                '<span style="font-size:11px;color:#71717a;">' + esc(l.ts) + "</span>" +
                '<button class="mp-iconbtn" data-log-edit-tog="' + esc(l.id) + '" title="编辑返回内容并重新解析" style="width:26px;height:26px;background:' + (isEditing ? "#18181b" : "#f4f4f5") + ";color:" + (isEditing ? "#fff" : "#18181b") + ';border-radius:7px;">' + ico("edit", 14) + "</button>" +
                '<button class="mp-iconbtn" data-log-del-one="' + esc(l.id) + '" title="删除此条日志" style="width:26px;height:26px;">' + ico("trash", 14) + "</button>" +
                "</div></div>" +
                '<div style="font-size:11.5px;color:#52525b;">发送 Token：' + l.promptTokens + " | 回复 Token：" + l.replyTokens + " | 合计：" + (l.promptTokens + l.replyTokens) + "</div>" +
                (isEditing
                  ? '<div style="display:flex;flex-direction:column;gap:8px;padding:10px;background:#f4f4f6;border-radius:10px;border:1px solid #d4d4d8;">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                    '<span style="font-size:12px;font-weight:700;color:#18181b;">编辑 AI 返回报文源码</span>' +
                    '<div style="display:flex;gap:4px;">' +
                    '<button class="mp-btn sm sec" data-log-undo="' + esc(l.id) + '" style="padding:3px 8px;font-size:11px;">撤销</button>' +
                    '<button class="mp-btn sm sec" data-log-redo="' + esc(l.id) + '" style="padding:3px 8px;font-size:11px;">重做</button>' +
                    "</div></div>" +
                    '<textarea class="mp-textarea" id="mpLogEditTa_' + esc(l.id) + '" data-log-ta="' + esc(l.id) + '" style="min-height:240px;font-family:monospace;font-size:11.5px;line-height:1.55;background:#fff;">' + esc(l.rawReply || "") + "</textarea>" +
                    '<div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#52525b;">' +
                    '<span style="flex-shrink:0;">重新解析目标窗口：</span>' +
                    '<select class="mp-select" id="mpLogApplyTarget_' + esc(l.id) + '" style="padding:4px 8px;font-size:11.5px;">' + (targetOpts || '<option value="">默认会话</option>') + "</select></div>" +
                    '<div style="display:flex;gap:6px;">' +
                    '<button class="mp-btn sm sec" data-log-save-only="' + esc(l.id) + '" style="flex:1;">仅保存报文</button>' +
                    '<button class="mp-btn sm" data-log-save-apply="' + esc(l.id) + '" style="flex:1.4;">保存并重新解析入库</button>' +
                    "</div></div>"
                  : '<details style="font-size:11.5px;color:#3f3f46;"><summary style="cursor:pointer;font-weight:600;">查看收发原始报文（点右上角铅笔可修改返回内容）</summary>' +
                    '<div style="margin-top:6px;white-space:pre-wrap;background:#f4f4f6;padding:8px;border-radius:8px;max-height:180px;overflow-y:auto;font-family:monospace;user-select:text;-webkit-user-select:text;">【返回内容】\n' + esc(l.rawReply) + "\n\n【发送提示词】\n" + esc(l.systemPrompt) + "</div></details>") +
                "</div>"
              );
            }).join("")
          : '<div class="mp-empty">暂无后台请求日志</div>';
      }

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "提示词与后台日志",
          "",
          UI.logsTab === "logs" && C.apiLogs.length ? '<button class="mp-iconbtn" id="mpClearLogsBtn">' + ico("trash", 16) + "</button>" : ""
        ) +
        '<div class="mp-seg">' +
        '<button class="mp-seg-btn' + (UI.logsTab === "prompt" ? " active" : "") + '" data-logs-tab="prompt">提示词与 Token</button>' +
        '<button class="mp-seg-btn' + (UI.logsTab === "logs" ? " active" : "") + '" data-logs-tab="logs">后台请求日志 (' + (C.apiLogs || []).length + ")</button>" +
        "</div>" +
        '<div class="mp-scroll">' + body + "</div>"
      );
    }

    function renderSettingsApp() {
      return (
        navHeader('<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>", "设置", "", "") +
        '<div class="mp-scroll"><div class="mp-group">' +
        '<div class="mp-cell" style="cursor:pointer;" data-set="api"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("sliders", 16) + '</div><span>API 与调用功能开关</span></div>' + ico("chevron", 16) + "</div>" +
        '<div class="mp-cell" style="cursor:pointer;" data-set="presets"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("book", 16) + '</div><span>预设管理</span></div>' + ico("chevron", 16) + "</div>" +
        '<div class="mp-cell" style="cursor:pointer;" data-set="passcode"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("lock", 16) + '</div><span>锁屏与密码</span></div><span style="font-size:12px;color:#71717a;">' + (C.passcode ? "数字密码" : "滑动解锁") + "</span></div>" +
        '<div class="mp-cell" style="cursor:pointer;" data-set="appearance"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("image", 16) + '</div><span>壁纸、字体、美化 CSS 与布局</span></div>' + ico("chevron", 16) + "</div>" +
        '<div class="mp-cell" style="cursor:pointer;" data-set="backup"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("settings", 16) + '</div><span>备份与数据重置</span></div>' + ico("chevron", 16) + "</div>" +
        "</div></div>"
      );
    }

    function renderWorldBookApp() {
      const list = (C.memories || []).map((m) => {
        const badge = m.type === "priority" ? "必记" : m.type === "keyword" ? "词条" : "常驻";
        const cNames = (m.linkedCharIds || []).map((id) => {
          const meta = getConvMeta(id);
          return meta ? (meta.isGroup ? "[群]" + meta.name : displayTitleName(meta)) : "";
        }).filter(Boolean);
        const gNames = (m.linkedGroupIds || []).map((gid) => {
          const cg = (C.contactGroups || []).find((g) => g.id === gid);
          return cg ? "[组]" + cg.name : "";
        }).filter(Boolean);
        const allLinked = gNames.concat(cNames).join("、") || "全员通用";

        return (
          '<div class="mp-cell"><div style="min-width:0;flex:1;">' +
          '<div style="font-weight:600;font-size:13.5px;">' + esc(m.title) + '<span class="mp-tag">' + badge + '</span><span class="mp-tag">' + esc(allLinked) + "</span></div>" +
          '<div style="font-size:12px;color:#71717a;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc((m.content || "").slice(0, 56)) + "</div></div>" +
          '<div style="display:flex;gap:2px;">' +
          '<button class="mp-iconbtn" data-link-mem="' + esc(m.id) + '" title="绑定分组/角色/群聊">' + ico("planet", 17) + "</button>" +
          '<button class="mp-iconbtn" data-edit-mem="' + esc(m.id) + '">' + ico("edit", 16) + "</button>" +
          '<button class="mp-iconbtn" data-del-mem="' + esc(m.id) + '">' + ico("trash", 16) + "</button></div></div>"
        );
      }).join("");
      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "世界书与记忆",
          "",
          '<button class="mp-iconbtn" data-open-modal="mem_form">' + ico("plus", 20) + "</button>"
        ) +
        '<div class="mp-scroll">' +
        '<div class="mp-card" style="display:flex;gap:8px;"><button class="mp-btn sm" id="mpOpenWbImp" style="flex:1;">从酒馆世界书导入</button><button class="mp-btn sm sec" data-open-modal="mem_form" style="flex:1;">手动新增</button></div>' +
        '<div class="mp-group">' + (list || '<div class="mp-cell" style="color:#a1a1aa;">暂无世界书条目</div>') + "</div></div>"
      );
    }

    function renderRegexApp() {
      ensureRegexSynced();
      const list = G.regexScripts || [];
      const enabledCnt = list.filter((r) => r && r.enabled).length;
      const targetLabels = { all: "全部楼层", ai: "仅AI楼层", user: "仅玩家楼层" };

      const rows = list.map((r) => (
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<div style="min-width:0;flex:1;">' +
        '<div style="font-weight:700;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(r.name || "未命名规则") + "</div>" +
        '<div style="margin-top:3px;display:flex;gap:4px;flex-wrap:wrap;">' +
        '<span class="mp-tag" style="margin:0;">' + (r.source === "st" ? "酒馆同步" : "自定义") + "</span>" +
        '<span class="mp-tag" style="margin:0;">' + esc(targetLabels[r.target] || "全部楼层") + "</span>" +
        "</div></div>" +
        '<div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">' +
        '<label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-regex-tog="' + esc(r.id) + '" ' + (r.enabled ? "checked" : "") + '><span class="mp-slider"></span></label>' +
        '<button class="mp-iconbtn" data-regex-edit="' + esc(r.id) + '">' + ico("edit", 15) + "</button>" +
        '<button class="mp-iconbtn" data-regex-del="' + esc(r.id) + '">' + ico("trash", 15) + "</button>" +
        "</div></div>" +
        '<div style="font-size:11px;font-family:monospace;background:#f4f4f6;padding:6px 8px;border-radius:8px;color:#3f3f46;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">/' + esc(r.findRegex) + "/" + esc(r.flags || "g") + (r.replaceString ? " → " + esc(r.replaceString) : " → [移除]") + "</div>" +
        "</div>"
      )).join("");

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "正则",
          "已启用 " + enabledCnt + " / " + list.length,
          '<button class="mp-iconbtn" id="mpSyncSTRegexBtn" title="同步酒馆正则">' + ico("refresh", 17) + "</button>" +
          '<button class="mp-iconbtn" id="mpAddRegexBtn" title="新建正则">' + ico("plus", 20) + "</button>"
        ) +
        '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:8px;flex-shrink:0;">' +
        '<button class="mp-btn sm sec" id="mpSyncSTRegexBtn2" style="flex:1;">同步酒馆正则</button>' +
        '<label class="mp-btn sm sec" style="flex:1;text-align:center;cursor:pointer;">导入 JSON<input type="file" id="mpImportRegexFile" accept=".json,application/json" style="display:none;"></label>' +
        "</div>" +
        '<div class="mp-scroll">' + (rows || '<div class="mp-empty">暂无正则规则</div>') + "</div>"
      );
    }

    const NOVEL_GENRE_TAGS = ["悬疑推理", "现代都市", "古代权谋", "仙侠修真", "科幻未来", "校园青春", "无限流", "克苏鲁", "轻松搞笑", "言情虐恋", "末世求生", "奇幻冒险"];

    function getActiveNovelPresetText() {
      const arr = (G.novelPresets || []).filter((p) => p && p.enabled && (p.content || "").trim());
      if (!arr.length) return "";
      return "\n【小说创作预设】\n" + arr.map((p) => "● " + p.name + "：\n" + p.content.trim()).join("\n\n") + "\n";
    }

    function parseTxtToChapters(rawText) {
      const txt = String(rawText || "").replace(/\r\n/g, "\n").trim();
      if (!txt) return [{ id: uid("ch"), title: "第1章", content: "", summary: "", comments: [] }];
      const reg = /(?:^|\n)[ \t　]*((?:第[零一二三四五六七八九十百千万0-9]+[章节回卷集篇部]|Chapter\s*\d+|CHAPTER\s*\d+)[^\n]{0,40})/g;
      const matches = [];
      let m;
      while ((m = reg.exec(txt)) !== null) {
        matches.push({ title: m[1].trim(), idx: m.index });
      }
      const chapters = [];
      if (matches.length >= 2) {
        const preface = txt.slice(0, matches[0].idx).trim();
        if (preface.length > 60) {
          chapters.push({ id: uid("ch"), title: "序章", content: preface, summary: "", comments: [] });
        }
        for (let i = 0; i < matches.length; i++) {
          const start = matches[i].idx;
          const end = i + 1 < matches.length ? matches[i + 1].idx : txt.length;
          let body = txt.slice(start, end).trim();
          const firstNl = body.indexOf("\n");
          if (firstNl !== -1) body = body.slice(firstNl + 1).trim();
          chapters.push({ id: uid("ch"), title: matches[i].title, content: body, summary: "", comments: [] });
        }
      } else {
        const chunkLen = 3500;
        for (let i = 0; i < txt.length; i += chunkLen) {
          const idx = Math.floor(i / chunkLen) + 1;
          chapters.push({ id: uid("ch"), title: "第" + idx + "章", content: txt.slice(i, i + chunkLen).trim(), summary: "", comments: [] });
        }
      }
      return chapters;
    }

    async function requestNovelStoreGenerate(tags, note) {
      if (UI.novelBusy) return;
      UI.novelBusy = true;
      UI.novelProgress = "正在构思书单 (0/5)...";
      render();
      try {
        const presetTxt = getActiveNovelPresetText();
        const tagStr = (tags && tags.length) ? tags.join("、") : "不限题材，多元丰富";
        const noteStr = (note || "").trim();

        const planSys =
          "你是专业网文书城策划编辑。\n" + presetTxt +
          "请根据用户指定题材【" + tagStr + "】" + (noteStr ? "与定制要求【" + noteStr + "】" : "") + "，构思 5 本风格各异、设定抓人的长篇小说立项资料。\n" +
          "每本书必须包含：title(书名)、author(作者笔名)、tags(题材标签数组)、intro(简介)、authorNote(作者的话)、bookReviews(5条真实感读者总评价数组)。\n" +
          '严格只输出一个 JSON 对象：{"books":[{"title":"书名","author":"作者","tags":["标签1","标签2"],"intro":"简介","authorNote":"作者的话","bookReviews":[{"author":"读者名","rating":"★★★★★","text":"总评内容"}]}]}';

        const planRaw = await callAPI([{ role: "system", content: planSys }, { role: "user", content: "生成 5 本小说立项书单 JSON。" }], "书城搜书·书单");
        const planObj = parseJSONSafe(planRaw);
        const booksPlan = (planObj && Array.isArray(planObj.books)) ? planObj.books.slice(0, 5) : [];
        if (!booksPlan.length) throw new Error("未能生成书单");

        let added = 0;
        for (let i = 0; i < booksPlan.length; i++) {
          const bp = booksPlan[i];
          UI.novelProgress = "正在创作第 " + (i + 1) + "/5 本《" + (bp.title || "新书") + "》...";
          render();

          const chSys =
            "你是专业长篇小说作家与读者社区模拟器。\n" + presetTxt +
            "【作品信息】\n书名：《" + (bp.title || "未命名") + "》\n作者：" + (bp.author || "佚名") + "\n题材：" + ((bp.tags || []).join("、") || tagStr) +
            "\n简介：" + (bp.intro || "") + (noteStr ? "\n定制要求：" + noteStr : "") + "\n\n" +
            "【创作要求】\n" +
            "1. 请完整撰写本作的第 1 章与第 2 章。\n" +
            "2. **每章正文务必在 2500 字左右**，文笔扎实、细节饱满、情节连贯。\n" +
            "3. 每章必须附带一份详实的 `summary`（剧情概要：准确记录本章出场人物信息、核心事件、重要道具与伏笔线索，字数不定，以防后续写偏）。\n" +
            "4. 每章附带 `comments`（10 条真实多元的本章读者评论）。\n" +
            '严格只输出一个 JSON 对象：{"chapters":[{"title":"第1章 章节名","content":"2500字左右正文","summary":"剧情概要与线索人物记录","comments":[{"author":"读者昵称","text":"章评内容","likes":32}]},{"title":"第2章 章节名","content":"2500字左右正文","summary":"剧情概要与线索人物记录","comments":[...]}]}';

          const chRaw = await callAPI([{ role: "system", content: chSys }, { role: "user", content: "请创作第1章与第2章完整内容 JSON。" }], "书城创作·" + (bp.title || "新书"));
          const chObj = parseJSONSafe(chRaw);
          const chArr = (chObj && Array.isArray(chObj.chapters)) ? chObj.chapters : [];

          const bookReviews = Array.isArray(bp.bookReviews) && bp.bookReviews.length
            ? bp.bookReviews.slice(0, 5).map((rv) => ({
                id: uid("nrv"),
                author: String((rv && rv.author) || "书友"),
                rating: String((rv && rv.rating) || "★★★★★"),
                text: String((rv && rv.text) || ""),
                ts: nowFullStr()
              }))
            : [];

          const chapters = chArr.map((ch, idx) => ({
            id: uid("ch"),
            title: String(ch.title || ("第" + (idx + 1) + "章")),
            content: String(ch.content || ""),
            summary: String(ch.summary || ""),
            comments: Array.isArray(ch.comments)
              ? ch.comments.slice(0, 10).map((cm) => ({
                  id: uid("ncm"),
                  author: String((cm && cm.author) || "读者"),
                  text: String((cm && cm.text) || ""),
                  likes: typeof (cm && cm.likes) === "number" ? cm.likes : Math.floor(1 + Math.random() * 120)
                }))
              : []
          }));

          C.novels.unshift({
            id: uid("nov"),
            title: String(bp.title || ("新书" + (i + 1))),
            author: String(bp.author || "匿名作者"),
            authorNote: String(bp.authorNote || ""),
            intro: String(bp.intro || ""),
            tags: Array.isArray(bp.tags) ? bp.tags.map(String) : (tags || []),
            inShelf: false,
            inStore: true,
            source: "ai",
            chapters: chapters.length ? chapters : [{ id: uid("ch"), title: "第1章", content: "（本章生成异常，可在书架编辑或催更）", summary: "", comments: [] }],
            bookReviews,
            mySummaries: [],
            ts: nowFullStr()
          });
          added++;
          saveChatState();
          render();
        }
        showToast("已将 " + added + " 本新书加入书城");
      } catch (e) {
        showToast("生成失败：" + (e.message || e), true);
      } finally {
        UI.novelBusy = false;
        UI.novelProgress = "";
        render();
      }
    }

    async function requestNovelUrge(novelId, addCount, note) {
      const nov = (C.novels || []).find((n) => n.id === novelId);
      if (!nov || UI.novelBusy) return;
      const cnt = Math.max(1, Math.min(10, parseInt(addCount, 10) || 1));
      UI.novelBusy = true;
      render();
      try {
        const presetTxt = getActiveNovelPresetText();
        const noteStr = (note || "").trim();

        for (let step = 0; step < cnt; step++) {
          const nextNum = (nov.chapters || []).length + 1;
          UI.novelProgress = "正在催更第 " + nextNum + " 章 (" + (step + 1) + "/" + cnt + ")...";
          render();

          const allSummaries = (nov.chapters || []).map((c, idx) => (
            "【" + (c.title || ("第" + (idx + 1) + "章")) + " 概要】" + (c.summary || (c.content || "").slice(0, 180))
          )).join("\n");

          const latestTwo = (nov.chapters || []).slice(-2).map((c) => (
            "=== " + c.title + " ===\n" + (c.content || "")
          )).join("\n\n");

          const isLastStep = step === cnt - 1;
          const sys =
            "你是长篇小说续写作家与读者社区模拟器。\n" + presetTxt +
            "【作品档案】\n书名：《" + nov.title + "》 | 作者：" + nov.author + " | 标签：" + (nov.tags || []).join("、") + "\n简介：" + (nov.intro || "") + "\n\n" +
            "【全书已有章节剧情概要】\n" + (allSummaries || "暂无") + "\n\n" +
            "【最新两章完整正文】\n" + (latestTwo || "暂无") + "\n\n" +
            (noteStr ? "【读者催更与后续走向备注】\n" + noteStr + "\n\n" : "") +
            "【任务要求】\n" +
            "1. 紧承最新章节续写第 " + nextNum + " 章，正文务必在 **2500 字左右**，文风与人物严格连贯。\n" +
            "2. 输出本章 `summary`（详实记录本章新增剧情、线索、人物状态与伏笔）。\n" +
            "3. 输出本章 10 条真实读者评论 `comments`。\n" +
            (isLastStep ? "4. 本次为本轮催更最终章，额外输出 5 条新增的全书读者总评价 `new_book_reviews`。\n" : "") +
            '严格只输出一个 JSON 对象：{"title":"第' + nextNum + '章 章节名","content":"2500字左右正文","summary":"本章剧情概要","comments":[{"author":"读者名","text":"章评","likes":20}]' + (isLastStep ? ',"new_book_reviews":[{"author":"读者名","rating":"★★★★★","text":"总评"}]' : "") + "}";

          const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "请创作第 " + nextNum + " 章 JSON。" }], "小说催更·" + nov.title);
          const obj = parseJSONSafe(raw);
          if (!obj || !obj.content) throw new Error("第 " + nextNum + " 章解析失败");

          nov.chapters.push({
            id: uid("ch"),
            title: String(obj.title || ("第" + nextNum + "章")),
            content: String(obj.content || ""),
            summary: String(obj.summary || ""),
            comments: Array.isArray(obj.comments)
              ? obj.comments.slice(0, 10).map((cm) => ({
                  id: uid("ncm"),
                  author: String((cm && cm.author) || "读者"),
                  text: String((cm && cm.text) || ""),
                  likes: typeof (cm && cm.likes) === "number" ? cm.likes : Math.floor(1 + Math.random() * 100)
                }))
              : []
          });
          if (isLastStep && Array.isArray(obj.new_book_reviews)) {
            if (!Array.isArray(nov.bookReviews)) nov.bookReviews = [];
            obj.new_book_reviews.slice(0, 5).forEach((rv) => {
              if (rv && rv.text) {
                nov.bookReviews.unshift({
                  id: uid("nrv"),
                  author: String(rv.author || "书友"),
                  rating: String(rv.rating || "★★★★★"),
                  text: String(rv.text),
                  ts: nowFullStr()
                });
              }
            });
          }
          UI.activeNovelChIdx = nov.chapters.length - 1;
          saveChatState();
          render();
        }
        showToast("已更新 " + cnt + " 章");
      } catch (e) {
        showToast("催更中断：" + (e.message || e), true);
      } finally {
        UI.novelBusy = false;
        UI.novelProgress = "";
        render();
      }
    }

    async function requestNovelWholeShareCompress(nov, targetConvId, extraMsg) {
      if (!nov || !targetConvId || UI.novelBusy) return;
      UI.novelBusy = true;
      UI.novelProgress = "正在整理整本书摘...";
      render();
      try {
        const allInfo = (nov.chapters || []).map((c, idx) => (
          "【" + (c.title || ("第" + (idx + 1) + "章")) + "】" + (c.summary || (c.content || "").slice(0, 500))
        )).join("\n");
        const sys =
          "你是专业的文学编辑。请将下方整本小说的全部设定、人物关系与完整剧情提炼压缩为一份紧凑详实的「整本剧情压缩书摘」（约 400~700 字，保留核心看点、人物弧光与关键转折），直接输出纯文本。";
        const raw = await callAPI([
          { role: "system", content: sys },
          { role: "user", content: ("书名：《" + nov.title + "》\n作者：" + nov.author + "\n简介：" + (nov.intro || "") + "\n\n" + allInfo).slice(0, 40000) }
        ], "小说整本压缩·" + nov.title);
        const compressed = stripThink(raw).trim();
        pushMsg(targetConvId, {
          role: "user",
          sender: getUserDisplayName(),
          t: "novel_share",
          novelTitle: nov.title,
          novelAuthor: nov.author,
          novelScopeLabel: "整本精选",
          novelContent: compressed,
          c: "[分享小说《" + nov.title + "》整本]"
        });
        if (extraMsg) pushMsg(targetConvId, { role: "user", sender: getUserDisplayName(), t: "text", c: extraMsg });
        UI.modal = null; UI.modalData = null; UI.activeConvId = targetConvId; UI.view = "chat";
        render(); scrollChatBottom();
        showToast("已分享整本小说");
      } catch (e) {
        showToast("压缩分享失败：" + (e.message || e), true);
      } finally {
        UI.novelBusy = false;
        UI.novelProgress = "";
        render();
      }
    }

    async function requestNovelSummaryCompress(novelId, chapterIds) {
      const nov = (C.novels || []).find((n) => n.id === novelId);
      if (!nov || !chapterIds.length || UI.novelBusy) return;
      UI.novelBusy = true;
      UI.novelProgress = "正在压缩所选章节...";
      render();
      try {
        const picked = (nov.chapters || []).filter((c) => chapterIds.includes(c.id));
        const body = picked.map((c) => "=== " + c.title + " ===\n" + (c.content || "")).join("\n\n");
        const sys =
          "你是剧情归档编辑。请将用户选中的前期小说章节压缩为一份结构清晰、保留重要人物关系、伏笔线索与关键事件的剧情概括，直接输出纯文本。";
        const raw = await callAPI([
          { role: "system", content: sys },
          { role: "user", content: ("书名：《" + nov.title + "》\n\n" + body).slice(0, 45000) }
        ], "我的小说总结压缩");
        const sumTxt = stripThink(raw).trim();
        if (!Array.isArray(nov.mySummaries)) nov.mySummaries = [];
        const label = picked.length === 1 ? picked[0].title + " 概括" : (picked[0].title + " ~ " + picked[picked.length - 1].title + " 概括");
        nov.mySummaries.unshift({ id: uid("msum"), title: label, content: sumTxt, ts: nowFullStr() });
        saveChatState();
        UI.modal = null; UI.modalData = null;
        showToast("已存入我的小说总结区");
      } catch (e) {
        showToast("压缩失败：" + (e.message || e), true);
      } finally {
        UI.novelBusy = false;
        UI.novelProgress = "";
        render();
      }
    }

    async function requestNovelAIReviews(novelId, summaryIds, chapterIds) {
      const nov = (C.novels || []).find((n) => n.id === novelId);
      if (!nov || UI.novelBusy) return;
      UI.novelBusy = true;
      UI.novelProgress = "正在收集读者反馈...";
      render();
      try {
        const pickedSums = (nov.mySummaries || []).filter((s) => summaryIds.includes(s.id));
        const pickedChs = (nov.chapters || []).filter((c) => chapterIds.includes(c.id));
        if (!pickedSums.length && !pickedChs.length) throw new Error("请至少勾选一份总结或章节");

        let mat = "书名：《" + nov.title + "》\n作者：" + nov.author + "\n题材：" + (nov.tags || []).join("、") + "\n简介：" + (nov.intro || "") + "\n\n";
        if (pickedSums.length) {
          mat += "【前期剧情压缩概括】\n" + pickedSums.map((s) => "● " + s.title + "：\n" + s.content).join("\n\n") + "\n\n";
        }
        if (pickedChs.length) {
          mat += "【具体章节正文】\n" + pickedChs.map((c) => "=== " + c.title + " ===\n" + (c.content || "")).join("\n\n");
        }
        const sys =
          "你是真实活跃的网文读者评论区模拟器。请仔细阅读下方作者撰写的小说内容，生成：\n" +
          "1. `chapter_comments`：10 条真实鲜活的读者章节评论（有催更、有细节分析、有玩梗吐槽、有情感共鸣）；\n" +
          "2. `book_reviews`：5 条有深度的作品总评价（含评分星级与评语）。\n" +
          '严格只输出一个 JSON 对象：{"chapter_comments":[{"author":"读者昵称","text":"评论内容","likes":18}],"book_reviews":[{"author":"书友昵称","rating":"★★★★★","text":"总评内容"}]}';

        const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: mat.slice(0, 50000) }], "读者评价·" + nov.title);
        const obj = parseJSONSafe(raw);
        if (!obj) throw new Error("评价解析失败");

        const targetCh = pickedChs.length ? pickedChs[pickedChs.length - 1] : (nov.chapters && nov.chapters[nov.chapters.length - 1]);
        if (targetCh && Array.isArray(obj.chapter_comments)) {
          if (!Array.isArray(targetCh.comments)) targetCh.comments = [];
          obj.chapter_comments.forEach((cm) => {
            if (cm && cm.text) {
              targetCh.comments.unshift({
                id: uid("ncm"),
                author: String(cm.author || "读者"),
                text: String(cm.text),
                likes: typeof cm.likes === "number" ? cm.likes : Math.floor(1 + Math.random() * 90)
              });
            }
          });
        }
        if (Array.isArray(obj.book_reviews)) {
          if (!Array.isArray(nov.bookReviews)) nov.bookReviews = [];
          obj.book_reviews.forEach((rv) => {
            if (rv && rv.text) {
              nov.bookReviews.unshift({
                id: uid("nrv"),
                author: String(rv.author || "书友"),
                rating: String(rv.rating || "★★★★★"),
                text: String(rv.text),
                ts: nowFullStr()
              });
            }
          });
        }
        saveChatState();
        UI.modal = null; UI.modalData = null;
        showToast("已生成读者评论与总评价");
      } catch (e) {
        showToast("评价生成失败：" + (e.message || e), true);
      } finally {
        UI.novelBusy = false;
        UI.novelProgress = "";
        render();
      }
    }

    function renderNovelApp() {
      const novels = C.novels || [];
      const busyBar = UI.novelProgress
        ? '<div style="padding:8px 12px;background:#18181b;color:#fff;font-size:12px;text-align:center;flex-shrink:0;">' + esc(UI.novelProgress) + "</div>"
        : "";

      if (UI.novelSubView === "reader") {
        const nov = novels.find((n) => n.id === UI.activeNovelId);
        if (!nov) { UI.novelSubView = ""; return renderNovelApp(); }
        const chs = nov.chapters || [];
        const chIdx = Math.max(0, Math.min(chs.length - 1, UI.activeNovelChIdx || 0));
        UI.activeNovelChIdx = chIdx;
        const ch = chs[chIdx] || { id: "", title: "无章节", content: "", summary: "", comments: [] };

        const chOpts = chs.map((c, idx) => '<option value="' + idx + '"' + (idx === chIdx ? " selected" : "") + ">" + esc(c.title || ("第" + (idx + 1) + "章")) + "</option>").join("");
        const revList = (nov.bookReviews || []).map((r) => (
          '<div style="padding:8px 0;border-bottom:1px solid #f0f0f2;">' +
          '<div style="display:flex;justify-content:space-between;font-size:12px;"><b>' + esc(r.author) + '</b><span>' + esc(r.rating || "★★★★★") + "</span></div>" +
          '<div style="font-size:12.5px;color:#3f3f46;margin-top:3px;line-height:1.5;">' + esc(r.text) + "</div></div>"
        )).join("");

        const cmtList = (ch.comments || []).map((c) => (
          '<div style="padding:8px 0;border-bottom:1px solid #f0f0f2;">' +
          '<div style="display:flex;justify-content:space-between;font-size:12px;"><b>' + esc(c.author) + '</b><span style="color:#71717a;">' + heartSvg(false, 11) + " " + (c.likes || 0) + "</span></div>" +
          '<div style="font-size:12.5px;color:#27272a;margin-top:3px;line-height:1.5;">' + esc(c.text) + "</div></div>"
        )).join("");

        return (
          navHeader(
            '<button class="mp-iconbtn" id="mpNovBackMain">' + ico("back", 22) + "</button>",
            nov.title,
            nov.author + " · 共" + chs.length + "章",
            '<button class="mp-iconbtn" id="mpNovShareBtn" title="分享">' + ico("share", 17) + "</button>" +
            '<button class="mp-iconbtn" id="mpNovGoEditBtn" title="编辑">' + ico("edit", 16) + "</button>"
          ) +
          busyBar +
          '<div style="padding:6px 12px;background:#fff;border-bottom:1px solid #ececef;display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
          '<select class="mp-select" id="mpNovChSelect" style="flex:1;padding:5px 8px;font-size:12px;">' + chOpts + "</select>" +
          '<button class="mp-btn sm ' + (nov.inShelf ? "sec" : "") + '" id="mpNovTogShelf" style="padding:5px 9px;">' + (nov.inShelf ? "已在书架" : "+书架") + "</button>" +
          '<button class="mp-btn sm" id="mpNovUrgeBtn" style="padding:5px 9px;"' + (UI.novelBusy ? " disabled" : "") + ">催更</button>" +
          "</div>" +
          '<div class="mp-scroll" style="background:#fafaf9;">' +
          '<div class="mp-card" style="margin-bottom:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div style="font-size:12px;color:#71717a;">' + ((nov.tags || []).map((t) => '<span class="mp-tag" style="margin:0 4px 0 0;">' + esc(t) + "</span>").join("")) + "</div>" +
          '<button class="mp-msg-act" id="mpNovTogReviews" style="color:#18181b;font-weight:700;font-size:11.5px;">总评价 (' + (nov.bookReviews || []).length + ")</button></div>" +
          (nov.intro ? '<div style="font-size:12px;color:#52525b;margin-top:6px;line-height:1.5;">' + esc(nov.intro) + "</div>" : "") +
          (nov.authorNote ? '<div style="font-size:11.5px;color:#71717a;margin-top:6px;padding:6px 8px;background:#f4f4f6;border-radius:8px;"><b>作者的话：</b>' + esc(nov.authorNote) + "</div>" : "") +
          (UI.novelShowReviews ? '<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #d4d4d8;">' + (revList || '<div style="font-size:12px;color:#a1a1aa;">暂无总评价</div>') + "</div>" : "") +
          "</div>" +
          '<div style="background:#fff;margin:0 12px 12px;padding:18px 16px;border-radius:14px;border:1px solid #ececef;">' +
          '<div style="font-size:17px;font-weight:800;color:#18181b;margin-bottom:12px;">' + esc(ch.title) + "</div>" +
          '<div style="font-size:14.5px;line-height:1.9;color:#27272a;white-space:pre-wrap;user-select:text;-webkit-user-select:text;">' + esc(ch.content || "（本章暂无正文）") + "</div>" +
          '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:18px;padding-top:12px;border-top:1px solid #f0f0f2;">' +
          '<button class="mp-btn sm sec" id="mpNovPrevCh"' + (chIdx <= 0 ? " disabled" : "") + ">上一章</button>" +
          '<button class="mp-btn sm sec" id="mpNovTogSummary">剧情概要</button>' +
          '<button class="mp-btn sm sec" id="mpNovTogComments">章评 (' + (ch.comments || []).length + ")</button>" +
          '<button class="mp-btn sm sec" id="mpNovNextCh"' + (chIdx >= chs.length - 1 ? " disabled" : "") + ">下一章</button>" +
          "</div>" +
          (UI.novelShowSummary
            ? '<div style="margin-top:12px;padding:10px;background:#f4f4f6;border-radius:10px;font-size:12.5px;line-height:1.6;color:#3f3f46;"><b>本章剧情概要：</b><br>' + esc(ch.summary || "暂无剧情概要") + "</div>"
            : "") +
          (UI.novelShowComments
            ? '<div style="margin-top:12px;padding:10px;background:#fafafa;border-radius:10px;border:1px solid #ececef;">' +
              '<div style="font-weight:700;font-size:12.5px;margin-bottom:4px;">本章读者评论 (' + (ch.comments || []).length + ")</div>" +
              (cmtList || '<div style="font-size:12px;color:#a1a1aa;padding:8px 0;">暂无章评</div>') + "</div>"
            : "") +
          "</div></div>"
        );
      }

      if (UI.novelSubView === "edit") {
        const nov = novels.find((n) => n.id === UI.activeNovelId);
        if (!nov) { UI.novelSubView = ""; return renderNovelApp(); }
        if (!Array.isArray(nov.chapters) || !nov.chapters.length) {
          nov.chapters = [{ id: uid("ch"), title: "第1章", content: "", summary: "", comments: [] }];
        }
        const chIdx = Math.max(0, Math.min(nov.chapters.length - 1, UI.activeNovelChIdx || 0));
        UI.activeNovelChIdx = chIdx;
        const ch = nov.chapters[chIdx];
        const chOpts = nov.chapters.map((c, i) => '<option value="' + i + '"' + (i === chIdx ? " selected" : "") + ">" + esc(c.title || ("第" + (i + 1) + "章")) + "</option>").join("");

        return (
          navHeader(
            '<button class="mp-iconbtn" id="mpNovBackReader">' + ico("back", 22) + "</button>",
            "编辑作品",
            nov.title,
            '<button class="mp-btn sm" id="mpNovSaveEditBtn">保存</button>'
          ) +
          '<div class="mp-scroll">' +
          '<div class="mp-group-title">基本信息</div>' +
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<input class="mp-input" id="mpNovEdTitle" placeholder="书名" value="' + esc(nov.title) + '">' +
          '<div style="display:flex;gap:8px;"><input class="mp-input" id="mpNovEdAuthor" placeholder="作者" value="' + esc(nov.author) + '"><input class="mp-input" id="mpNovEdTags" placeholder="题材标签(逗号分隔)" value="' + esc((nov.tags || []).join("，")) + '"></div>' +
          '<input class="mp-input" id="mpNovEdNote" placeholder="作者的话" value="' + esc(nov.authorNote || "") + '">' +
          '<textarea class="mp-textarea" id="mpNovEdIntro" style="min-height:64px;" placeholder="简介...">' + esc(nov.intro || "") + "</textarea>" +
          "</div>" +
          '<div class="mp-group-title">章节编辑</div>' +
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<div style="display:flex;gap:6px;align-items:center;">' +
          '<select class="mp-select" id="mpNovEdChSel" style="flex:1;">' + chOpts + "</select>" +
          '<button class="mp-btn sm sec" id="mpNovAddChBtn">+新章</button>' +
          (nov.chapters.length > 1 ? '<button class="mp-btn sm danger" id="mpNovDelChBtn">删章</button>' : "") +
          "</div>" +
          '<input class="mp-input" id="mpNovEdChTitle" placeholder="章节标题" value="' + esc(ch.title || "") + '">' +
          '<textarea class="mp-textarea" id="mpNovEdChSum" style="min-height:76px;" placeholder="本章剧情概要...">' + esc(ch.summary || "") + "</textarea>" +
          '<textarea class="mp-textarea" id="mpNovEdChBody" style="min-height:240px;line-height:1.7;" placeholder="章节正文...">' + esc(ch.content || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;">' +
          (nov.source === "user" && !nov.inStore ? '<button class="mp-btn sm" id="mpNovPublishStoreBtn" style="flex:1;">发布到书城</button>' : "") +
          '<button class="mp-btn sm danger" id="mpNovDelBookBtn" style="flex:1;">删除本书</button></div>' +
          "</div></div>"
        );
      }

      if (UI.novelSubView === "presets") {
        const list = G.novelPresets || [];
        const rows = list.map((p) => (
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<span style="font-weight:700;font-size:14px;">' + esc(p.name) + "</span>" +
          '<div style="display:flex;align-items:center;gap:4px;">' +
          '<label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-np-tog="' + esc(p.id) + '" ' + (p.enabled ? "checked" : "") + '><span class="mp-slider"></span></label>' +
          '<button class="mp-iconbtn" data-np-edit="' + esc(p.id) + '">' + ico("edit", 15) + "</button>" +
          '<button class="mp-iconbtn" data-np-del="' + esc(p.id) + '">' + ico("trash", 15) + "</button></div></div>" +
          '<div style="font-size:12px;color:#52525b;line-height:1.5;max-height:72px;overflow:hidden;">' + esc(p.content || "") + "</div></div>"
        )).join("");

        return (
          navHeader(
            '<button class="mp-iconbtn" id="mpNovBackMain">' + ico("back", 22) + "</button>",
            "小说预设",
            "",
            '<button class="mp-iconbtn" id="mpAddNovelPresetBtn">' + ico("plus", 20) + "</button>"
          ) +
          '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:8px;">' +
          '<label class="mp-btn sm sec" style="flex:1;text-align:center;cursor:pointer;">导入 JSON 预设<input type="file" id="mpImportNpFile" accept=".json,application/json" style="display:none;"></label>' +
          '<button class="mp-btn sm" id="mpAddNovelPresetBtn2" style="flex:1;">新建预设</button></div>' +
          '<div class="mp-scroll">' + (rows || '<div class="mp-empty">暂无小说预设</div>') + "</div>"
        );
      }

      if (UI.novelSubView === "summaries") {
        const nov = novels.find((n) => n.id === UI.activeNovelId);
        if (!nov) { UI.novelSubView = ""; return renderNovelApp(); }
        const sums = nov.mySummaries || [];
        const rows = sums.map((s) => (
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<span style="font-weight:700;font-size:13.5px;">' + esc(s.title) + '</span>' +
          '<button class="mp-iconbtn" data-del-msum="' + esc(s.id) + '">' + ico("trash", 14) + "</button></div>" +
          '<div style="font-size:11px;color:#71717a;">' + esc(s.ts || "") + "</div>" +
          '<textarea class="mp-textarea" data-msum-txt="' + esc(s.id) + '" style="min-height:95px;font-size:12.5px;">' + esc(s.content || "") + "</textarea>" +
          '<div style="display:flex;justify-content:flex-end;"><button class="mp-btn sm" data-save-msum="' + esc(s.id) + '">保存修改</button></div></div>'
        )).join("");

        return (
          navHeader(
            '<button class="mp-iconbtn" id="mpNovBackMain">' + ico("back", 22) + "</button>",
            "我的小说总结",
            nov.title,
            '<button class="mp-btn sm" id="mpOpenCompressModalBtn">新增压缩</button>'
          ) +
          busyBar +
          '<div class="mp-scroll">' + (rows || '<div class="mp-empty">暂无总结档案</div>') + "</div>"
        );
      }

      const tab = UI.novelTab || "store";
      let body = "";
      let rightBtn = "";
      let navTitle = tab === "shelf" ? "书架" : tab === "me" ? "我" : "书城";

      const renderBookCard = (n, showShelfTools) => (
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;cursor:pointer;" data-open-novel="' + esc(n.id) + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">' +
        '<div style="font-weight:800;font-size:15px;color:#18181b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(n.title) + "</div>" +
        '<span style="font-size:11px;color:#71717a;flex-shrink:0;">' + (n.chapters ? n.chapters.length : 0) + "章</span></div>" +
        '<div style="font-size:12px;color:#52525b;">' + esc(n.author || "佚名") +
        ((n.tags || []).slice(0, 3).map((t) => '<span class="mp-tag">' + esc(t) + "</span>").join("")) + "</div>" +
        (n.intro ? '<div style="font-size:12px;color:#71717a;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">' + esc(n.intro) + "</div>" : "") +
        '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid #f4f4f5;margin-top:2px;">' +
        '<span style="font-size:11px;color:#a1a1aa;">总评 ' + (n.bookReviews ? n.bookReviews.length : 0) + " 条</span>" +
        '<div style="display:flex;gap:6px;">' +
        (showShelfTools
          ? '<button class="mp-btn sm sec" data-nov-edit-card="' + esc(n.id) + '">编辑</button>' +
            '<button class="mp-btn sm sec" data-nov-share-card="' + esc(n.id) + '">分享</button>'
          : '<button class="mp-btn sm ' + (n.inShelf ? "sec" : "") + '" data-nov-shelf-card="' + esc(n.id) + '">' + (n.inShelf ? "已收藏" : "收藏") + "</button>") +
        "</div></div></div>"
      );

      if (tab === "shelf") {
        rightBtn = '<label class="mp-iconbtn" title="导入TXT" style="cursor:pointer;">' + ico("plus", 20) + '<input type="file" id="mpImportTxtFile" accept=".txt,text/plain" style="display:none;"></label>';
        const shelfBooks = novels.filter((n) => n.inShelf);
        body =
          '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:8px;">' +
          '<label class="mp-btn sm sec" style="flex:1;text-align:center;cursor:pointer;">导入本地 TXT 小说<input type="file" id="mpImportTxtFile2" accept=".txt,text/plain" style="display:none;"></label></div>' +
          '<div class="mp-scroll">' + (shelfBooks.length ? shelfBooks.map((n) => renderBookCard(n, true)).join("") : '<div class="mp-empty">书架空空如也</div>') + "</div>";
      } else if (tab === "store") {
        rightBtn = '<button class="mp-iconbtn" id="mpNovSearchModalBtn" title="搜书">' + ico("search", 18) + "</button>";
        const storeBooks = novels.filter((n) => n.inStore !== false);
        body =
          '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;">' +
          '<div id="mpNovSearchBarFake" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;background:#f4f4f6;color:#71717a;font-size:12.5px;cursor:pointer;">' +
          ico("search", 15) + "<span>搜索题材、设定或定制新书...</span></div></div>" +
          busyBar +
          '<div class="mp-scroll">' + (storeBooks.length ? storeBooks.map((n) => renderBookCard(n, false)).join("") : '<div class="mp-empty">书城暂无作品</div>') + "</div>";
      } else {
        rightBtn = '<button class="mp-iconbtn" id="mpCreateMyNovelBtn" title="写新小说">' + ico("plus", 20) + "</button>";
        const myBooks = novels.filter((n) => n.source === "user");
        const myRows = myBooks.map((n) => (
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div style="font-weight:800;font-size:15px;cursor:pointer;" data-open-novel="' + esc(n.id) + '">' + esc(n.title) + (n.inStore ? '<span class="mp-tag">已上架书城</span>' : '<span class="mp-tag">草稿</span>') + "</div>" +
          '<span style="font-size:11.5px;color:#71717a;">' + (n.chapters ? n.chapters.length : 0) + "章</span></div>" +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button class="mp-btn sm sec" data-nov-edit-card="' + esc(n.id) + '">写作/编辑</button>' +
          (!n.inStore ? '<button class="mp-btn sm" data-nov-pub-quick="' + esc(n.id) + '">发布到书城</button>' : "") +
          '<button class="mp-btn sm sec" data-nov-sum-zone="' + esc(n.id) + '">我的小说总结(' + (n.mySummaries ? n.mySummaries.length : 0) + ")</button>" +
          '<button class="mp-btn sm" data-nov-gen-rev="' + esc(n.id) + '"' + (UI.novelBusy ? " disabled" : "") + ">生成读者评价</button>" +
          "</div></div>"
        )).join("");

        body =
          busyBar +
          '<div class="mp-scroll">' +
          '<div class="mp-group" style="margin-top:10px;">' +
          '<div class="mp-cell" style="cursor:pointer;" id="mpCreateMyNovelRow"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("edit", 16) + '</div><span>开始写新小说</span></div>' + ico("chevron", 16) + "</div>" +
          '<div class="mp-cell" style="cursor:pointer;" id="mpOpenNovelPresetsRow"><div class="mp-cell-left"><div class="mp-cell-ico">' + ico("book", 16) + '</div><span>小说生成预设 (' + (G.novelPresets || []).length + ")</span></div>" + ico("chevron", 16) + "</div>" +
          "</div>" +
          '<div class="mp-group-title">我的原创作品 (' + myBooks.length + ")</div>" +
          (myRows || '<div class="mp-empty">暂无原创作品</div>') +
          "</div>";
      }

      const bottomTabs =
        '<div class="mp-tabbar" style="grid-template-columns:repeat(3,1fr);">' +
        '<button class="mp-tab' + (tab === "shelf" ? " active" : "") + '" data-novel-tab="shelf">' + ico("bookmark", 19) + "<span>书架</span></button>" +
        '<button class="mp-tab' + (tab === "store" ? " active" : "") + '" data-novel-tab="store">' + ico("compass", 19) + "<span>书城</span></button>" +
        '<button class="mp-tab' + (tab === "me" ? " active" : "") + '" data-novel-tab="me">' + ico("user", 19) + "<span>我</span></button>" +
        "</div>";

      return navHeader('<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>", navTitle, "", rightBtn) + body + bottomTabs;
    }

    function resolveXAvatar(authorName) {
      if (!authorName) return "";
      if (C.xAvatars && C.xAvatars[authorName]) return C.xAvatars[authorName];
      const ct = findContactByNameOrRemark(authorName);
      if (ct && ct.avatar) return ct.avatar;
      if (authorName === getUserDisplayName() && C.userProfile && C.userProfile.avatar) return C.userProfile.avatar;
      return "";
    }

        async function requestXFeedGenerate() {
      if (UI.busy) return;
      UI.busy = true;
      UI.xGenProgress = "正在构建 X 时间线 (0/100)...";
      render();
      try {
        const cfg = C.xConfig || { wbIds: [], charIds: [], prompt: DEFAULT_X_PROMPT };
        const chosenWbs = (C.memories || []).filter((m) => (cfg.wbIds || []).includes(m.id));
        const chosenChars = (C.contacts || []).filter((c) => (cfg.charIds || []).includes(c.id));
        const wbBlock = chosenWbs.length ? "【选中的世界书背景】\n" + chosenWbs.map((m) => "● " + m.title + "：" + m.content).join("\n") + "\n\n" : "";
        const charBlock = chosenChars.length ? "【参与发帖或评论的通讯录角色】\n" + chosenChars.map((c) => "● " + c.name + "：" + (c.persona || "")).join("\n") + "\n\n" : "";
        const userRule = (cfg.prompt || DEFAULT_X_PROMPT).trim();

        const batches = [
          { label: "第1批 (25篇)", spec: "请生成 25 条帖子：其中至少 4 篇为不少于800字的长帖，6 篇为 200~500 字的中篇，15 篇为短篇。" },
          { label: "第2批 (25篇)", spec: "请生成 25 条帖子（题材与上一批错开）：其中至少 4 篇为不少于800字的长帖，6 篇为 200~500 字的中篇，15 篇为短篇。" },
          { label: "第3批 (25篇)", spec: "请生成 25 条帖子：其中至少 4 篇为不少于800字的长帖，6 篇为 200~500 字的中篇，15 篇为短篇。" },
          { label: "第4批 (25篇)", spec: "请生成 25 条帖子：其中至少 3 篇为不少于800字的长帖，7 篇为 200~500 字的中篇，15 篇为短篇。" }
        ];

        let totalAdded = 0;
        for (let bIdx = 0; bIdx < batches.length; bIdx++) {
          const b = batches[bIdx];
          UI.xGenProgress = "正在生成 " + b.label + " (已生成 " + totalAdded + " 篇)...";
          render();
          const sys =
            "你是 X (Twitter) 平台内容生成引擎。\n" +
            wbBlock + charBlock +
            "【创作规范】\n" + userRule + "\n\n" +
            "【本批次任务】\n" + b.spec + "\n" +
            "每条帖子请设定真实的评论总数 `comment_count`（热帖几百上千条，普通帖几十条），并在 `comments` 数组中固定展示前 10 条精选评论（包含高赞评论与普通回复混排）。\n" +
            '严格只输出一个合法 JSON 对象：{"posts":[{"author":"昵称","handle":"@ID","tag":"分类","lenType":"long|mid|short","text":"正文","likes":1280,"reposts":340,"comment_count":642,"ts":"2小时前","comments":[{"author":"评论人","likes":520,"text":"评论内容"}]}]}';
          const raw = await callAPI([{ role: "system", content: sys }, { role: "user", content: "请立即输出本批次的 JSON 数据。" }], "X平台生成·批次" + (bIdx + 1));
          const obj = parseJSONSafe(raw);
          const arr = (obj && Array.isArray(obj.posts)) ? obj.posts : [];
          arr.forEach((p) => {
            if (!p || !p.text) return;
            const cmts = Array.isArray(p.comments) ? p.comments.map((cm, idx) => ({
              id: uid("xc"),
              author: String(cm.author || "网友"),
              likes: typeof cm.likes === "number" ? cm.likes : (idx < 5 ? Math.floor(200 + Math.random() * 1500) : Math.floor(Math.random() * 80)),
              text: String(cm.text || "")
            })) : [];
            const likeNum = typeof p.likes === "number" ? p.likes : Math.floor(50 + Math.random() * 5000);
            const cmtTotal = typeof p.comment_count === "number" && p.comment_count >= cmts.length
              ? p.comment_count
              : Math.max(cmts.length, Math.floor(likeNum * (0.08 + Math.random() * 0.25)));
            C.xPosts.unshift({
              id: uid("xp"),
              author: String(p.author || "冲浪市民"),
              handle: String(p.handle || ("@" + uid("u").slice(0, 7))),
              tag: String(p.tag || "日常"),
              lenType: p.lenType || (String(p.text).length >= 600 ? "long" : String(p.text).length >= 180 ? "mid" : "short"),
              text: String(p.text),
              likes: likeNum,
              reposts: typeof p.reposts === "number" ? p.reposts : Math.floor(10 + Math.random() * 800),
              commentCount: cmtTotal,
              liked: false,
              ts: String(p.ts || nowClockStr()),
              comments: cmts
            });
            totalAdded++;
          });
          saveChatState();
          render();
        }
        showToast("X 时间线刷新完成，新增 " + totalAdded + " 篇帖子");
      } catch (e) {
        showToast("X 生成中断：" + (e.message || e), true);
      } finally {
        UI.busy = false;
        UI.xGenProgress = "";
        render();
      }
    }

    function renderXApp() {
      const posts = C.xPosts || [];
      const filterType = UI.xFilter || "all";
      const kw = (UI.xSearchKw || "").trim().toLowerCase();

      if (UI.activeXPostId) {
        const p = posts.find((x) => x.id === UI.activeXPostId);
        if (!p) { UI.activeXPostId = null; return renderXApp(); }
        const avSrc = resolveXAvatar(p.author);
        const cmts = p.comments || [];
        const totalCmtCount = Math.max(cmts.length, p.commentCount || cmts.length);

        const cmtsHtml = cmts.map((c) => {
          const cAv = resolveXAvatar(c.author);
          return (
            '<div style="padding:12px 14px;background:#fff;border-bottom:1px solid #f0f0f2;display:flex;gap:10px;align-items:flex-start;">' +
            '<div data-x-avatar-author="' + esc(c.author) + '" style="cursor:pointer;">' + renderAvatar(c.author, cAv, 34) + "</div>" +
            '<div style="flex:1;min-width:0;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span style="font-weight:700;font-size:13px;color:#09090b;">' + esc(c.author) + "</span>" +
            '<div style="display:flex;gap:10px;align-items:center;color:#71717a;font-size:11.5px;">' +
            '<span>' + heartSvg(false, 12) + " " + (c.likes || 0) + "</span>" +
            '<button class="mp-iconbtn" style="width:24px;height:24px;color:#52525b;" data-x-share-cmt="' + esc(p.id) + ":" + esc(c.id) + '">' + ico("repost", 14) + "</button>" +
            "</div></div>" +
            '<div style="font-size:13px;line-height:1.55;color:#18181b;margin-top:4px;white-space:pre-wrap;">' + esc(c.text) + "</div>" +
            "</div></div>"
          );
        }).join("");

        return (
          navHeader(
            '<button class="mp-iconbtn" id="mpXBackList">' + ico("back", 22) + "</button>",
            "帖子",
            p.handle || "",
            '<button class="mp-iconbtn" data-x-share-post="' + esc(p.id) + '">' + ico("share", 18) + "</button>"
          ) +
          '<div class="mp-scroll" style="background:#fff;">' +
          '<div style="padding:14px 16px;border-bottom:1px solid #ececef;">' +
          '<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">' +
          '<div data-x-avatar-author="' + esc(p.author) + '" style="cursor:pointer;">' + renderAvatar(p.author, avSrc, 44) + "</div>" +
          '<div style="flex:1;min-width:0;"><div style="font-weight:800;font-size:15px;color:#09090b;">' + esc(p.author) + ' <span class="mp-tag">' + esc(p.tag || "推文") + "</span></div>" +
          '<div style="font-size:12px;color:#71717a;">' + esc(p.handle || "@user") + " · " + esc(p.ts || "") + "</div></div></div>" +
          '<div style="font-size:14px;line-height:1.75;color:#09090b;white-space:pre-wrap;user-select:text;-webkit-user-select:text;">' + esc(p.text) + "</div>" +
          '<div style="display:flex;justify-content:space-around;align-items:center;margin-top:14px;padding-top:10px;border-top:1px solid #f4f4f5;color:#52525b;font-size:12px;">' +
          '<span style="display:inline-flex;align-items:center;gap:4px;">' + ico("msg", 15) + " " + totalCmtCount + "</span>" +
          '<button class="mp-msg-act" style="display:inline-flex;align-items:center;gap:4px;font-size:12px;" data-x-share-post="' + esc(p.id) + '">' + ico("repost", 15) + " " + (p.reposts || 0) + "</button>" +
          '<button class="mp-msg-act" style="display:inline-flex;align-items:center;gap:4px;font-size:12px;" data-x-like-post="' + esc(p.id) + '">' + heartSvg(!!p.liked, 15) + " " + (p.likes || 0) + "</button>" +
          "</div></div>" +
          cmtsHtml +
          "</div>" +
          '<div class="mp-inputbar">' +
          '<input class="mp-field" id="mpXNewCmtInp" placeholder="发布你的回复...">' +
          '<button class="mp-sendbtn" id="mpXSendCmtBtn">' + ico("send", 14) + "</button></div>"
        );
      }

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>",
          "X",
          "",
          '<button class="mp-iconbtn" id="mpOpenXGenModal">' + ico("spark", 19) + "</button>" +
          '<button class="mp-iconbtn" id="mpUserWriteXPost">' + ico("plus", 20) + "</button>"
        ) +
        '<div style="padding:6px 12px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:6px;align-items:center;">' +
        ico("search", 15) +
        '<input class="mp-input" id="mpXSearchInp" placeholder="搜索推文、标签或作者..." value="' + esc(UI.xSearchKw || "") + '" style="padding:5px 9px;">' +
        "</div>" +
        '<div class="mp-seg" style="margin:6px 12px;">' +
        '<button class="mp-seg-btn' + (filterType === "all" ? " active" : "") + '" data-x-filter="all">全部</button>' +
        '<button class="mp-seg-btn' + (filterType === "long" ? " active" : "") + '" data-x-filter="long">长帖</button>' +
        '<button class="mp-seg-btn' + (filterType === "mid" ? " active" : "") + '" data-x-filter="mid">中篇</button>' +
        '<button class="mp-seg-btn' + (filterType === "short" ? " active" : "") + '" data-x-filter="short">短推</button>' +
        "</div>" +
        (UI.xGenProgress ? '<div style="padding:8px 12px;background:#09090b;color:#fff;font-size:12px;text-align:center;">' + esc(UI.xGenProgress) + "</div>" : "") +
        '<div class="mp-scroll" id="mpXFeedBox">' +
        buildXFeedListHtml() +
        "</div>"
      );
    }

    function buildXFeedListHtml() {
      const posts = C.xPosts || [];
      const filterType = UI.xFilter || "all";
      const kw = (UI.xSearchKw || "").trim().toLowerCase();
      const filtered = posts.filter((p) => {
        if (filterType !== "all" && p.lenType !== filterType) return false;
        if (kw && !(p.text || "").toLowerCase().includes(kw) && !(p.author || "").toLowerCase().includes(kw) && !(p.tag || "").toLowerCase().includes(kw)) return false;
        return true;
      });
      const listHtml = filtered.map((p) => {
        const avSrc = resolveXAvatar(p.author);
        const isLong = (p.text || "").length > 220;
        const previewTxt = isLong ? (p.text || "").slice(0, 220) + "... [全文 " + (p.text || "").length + " 字]" : (p.text || "");
        const lenBadge = p.lenType === "long" ? '<span class="mp-tag" style="background:#09090b;color:#fff;">长文</span>' : p.lenType === "mid" ? '<span class="mp-tag">中篇</span>' : "";
        const topCmt = p.comments && p.comments[0];
        const totalCmtCount = Math.max((p.comments && p.comments.length) || 0, p.commentCount || 0);

        return (
          '<div style="padding:13px 15px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:11px;align-items:flex-start;">' +
          '<div data-x-avatar-author="' + esc(p.author) + '" style="cursor:pointer;">' + renderAvatar(p.author, avSrc, 40) + "</div>" +
          '<div style="flex:1;min-width:0;">' +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;">' +
          '<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><span style="font-weight:800;font-size:14px;color:#09090b;">' + esc(displayNameByRaw(p.author)) + '</span> <span style="font-size:11.5px;color:#71717a;">' + esc(p.handle || "") + " · " + esc(p.ts || "") + "</span></div>" +
          '<div style="flex-shrink:0;">' + lenBadge + '<span class="mp-tag">' + esc(p.tag || "推文") + "</span></div></div>" +
          '<div data-open-x-post="' + esc(p.id) + '" style="font-size:13.5px;line-height:1.6;color:#18181b;margin-top:5px;white-space:pre-wrap;cursor:pointer;">' + esc(previewTxt) + "</div>" +
          (topCmt
            ? '<div data-open-x-post="' + esc(p.id) + '" style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:10px;border:1px solid #f1f5f9;font-size:12px;color:#334155;cursor:pointer;">' +
              '<b>' + esc(displayNameByRaw(topCmt.author)) + '</b>：' + esc((topCmt.text || "").slice(0, 65)) + "</div>"
            : "") +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-right:12px;color:#71717a;font-size:11.5px;">' +
          '<button class="mp-msg-act" data-open-x-post="' + esc(p.id) + '" style="display:inline-flex;align-items:center;gap:4px;">' + ico("msg", 14) + " <span>" + totalCmtCount + "</span></button>" +
          '<button class="mp-msg-act" data-x-share-post="' + esc(p.id) + '" style="display:inline-flex;align-items:center;gap:4px;">' + ico("repost", 14) + " <span>" + (p.reposts || 0) + "</span></button>" +
          '<button class="mp-msg-act" data-x-like-post="' + esc(p.id) + '" style="display:inline-flex;align-items:center;gap:4px;">' + heartSvg(!!p.liked, 14) + " <span>" + (p.likes || 0) + "</span></button>" +
          '<button class="mp-msg-act" data-x-del-post="' + esc(p.id) + '">' + ico("trash", 13) + "</button>" +
          "</div></div></div>"
        );
      }).join("");
      return listHtml || '<div class="mp-empty">暂无推文数据</div>';
    }

    // ================= 书籍式说明书数据与渲染引擎 =================
    // 【作者的话填写位置】：直接在下方反引号 ` ` 之间写你的话，可以直接回车换行，不会破坏代码格式！
    const GUIDE_AUTHOR_NOTE = `【关于脚本】
作者：绥玉
联系：3461187262

本脚本为 2026.4.10 发布的 Meta 重置版。
免费于 DC 角色卡「沧湾的神人们」首发，严禁任何商用。

▸ 实用小 Tip：
1. 收到 char 的查手机邀请时，建议先打字说话，再点击「同意 / 拒绝」，因为点击卡片按钮默认会直接触发一次 API 回复。
2. 「记忆区」可以直接修改大部分底层内容，但手动改字时如果破坏了格式容易出现错行 Bug——哪里出现 Bug 就去记忆区找到对应那一行，删掉多余或错乱的内容，再重新保存就能恢复（右上角也配有撤销/重做按钮）。

▸ 更新日志：
• 首发于 2026.12.10

────────────────────

【关于苯人以及苯人其他作品】

⚠️ 避雷：
苯人是坚定的「我本位」，一切创作皆以自己爽为目的，夹带私货只是我的常规操作。

▸ 作品规范：
• 禁止二改二传，非常欢迎 repo！
• 商业化平台绝对禁止；免费小手机随意使用。

▸ 关于性向与适配优先级：
不限制，但有优先级（或者说卡适配度？），我基本默认是按女 U 写的，所以男 U 玩可能得自己改改：
• 性向优先级：BG > GB = GL > BL
• 形象适配度：女 U = 无性形象/气质偏女 U > 无性别形象/气质偏男 U > 男 U = 双性 U

▸ 关于角色体位：
你的杯你想咋法就咋法。我写 top 但只是个人偏好，不介意你改，也不介意你法。

▸ 关于平台与社区：
• 平台：皆可，但我不保证配套，也懒得专门写适配版。
• 社区：我发得比较乱，有时候我自己也不知道发哪里去了。更新比较稳定的是 lc 和 wbz，其他可能会间隔较久才更新一次。
• 关于 OOC：肯定是存在的，但也没办法。反正大家玩得开心就行，爱咋玩咋玩。

▸ 本人的卡可能包含以下元素：
• 强暴（有你被强暴，也有你强暴人）
• 秀色（“做”人要把握时机与火候）
• 出轨（你出轨 char，因为老 U 才是老大）
• 虐待（以你虐待 char 为主，因为老 U 才是老大，但也有部分分支你被虐待；也存在与 NPC 在设定上被别人虐过，男女皆有，皆被虐）
• 皮套（皮套能保证不插足、不抢戏，只在关键词触发作为丰富世界观不同观念角色的纯血 NPC。但我的观念/想法几乎百分百出现在卡内。我的卡可能给人感觉 char 们都有种内核相似，不用怀疑，因为我就好这口）
• 搞笑（我非常喜欢让 char 尴尬）
• 地狱笑话（我热衷于此）
……
不过上述的大部分我都会发在深渊区啦，发正常区的还是很纯情很纯爱的！(●°u°●)

────────────────────

【注意！广告来咯！广告来咯！！广告来咯！！！】
↓

● 宁作己
标签：洁｜自导自演爱好者｜电波｜回避型｜纯爱
• wbz：https://discord.com/channels/1379304008157499423/1571921266099753030
• dlg：https://discord.com/channels/1470325811080069244/1507993460823691426
• lc：https://discord.com/channels/1291925535324110879/1507992158005628978
• ln：https://discord.com/channels/1380075940285124724/1507995211069132840

● 沈琢
标签：不洁｜泡面摧毁者｜反差｜外猫内狗
• wbz：https://discord.com/channels/1379304008157499423/1512751888116748369
• dlg（朋友替我搬的）：https://discord.com/channels/1470325811080069244/1478263139635298335

● 沧湾的神人们
标签：多人｜神人｜傲娇（？）网络男神｜无爱神经病（含冰恋）｜健全嘉豪（？）｜文艺品鉴家（？）｜东亚原神家庭创伤压抑王（？）｜一个好像正常的人（？）｜
• lc：https://discord.com/channels/1291925535324110879/1580476986684477550

● 旅行
标签：恋爱｜人生是踏马旷野啊！
• wbz：https://discord.com/channels/1379304008157499423/1514550370817282100

● 宠物
标签：洁｜user的狗一条｜深渊｜养成｜主仆｜多元素难以概括｜人体改造｜血腥暴力｜虐待表演｜观赏性爱｜人虫（一半人一半蛾，不是全虫）｜强暴｜多NPC｜多开场白
• wbz：https://discord.com/channels/1379304008157499423/1512499982543094010
• dlg：https://discord.com/channels/1470325811080069244/1499163065650774036
• lc：https://discord.com/channels/1291925535324110879/1499165587321127082
• ln：https://discord.com/channels/1380075940285124724/1499169639215927458

● 岁渗
标签：架空古代｜克系民俗｜权谋｜微恐？但是好像也没那么恐｜多NPC
• 链接：https://discord.com/channels/1291925535324110879/1564279828973355078`;


    const GUIDE_BOOK_DATA = [
      {
        vol: "卷一 · 终端哲学与基础操作",
        desc: "Meta 空间的底层运行逻辑、桌面与快捷交互",
        items: [
          {
            id: "g_1_1",
            title: "1.1 什么是 Meta 空间？",
            sub: "为什么角色不会走出来抓我的手",
            content:
              "【核心定义】\n" +
              "Meta 手机并不是传统意义上“在剧情里掏出一部手机”，而是架设在主线故事之外的「跨界通讯终端（Meta Space）」。\n\n" +
              "【物理隔离铁律】\n" +
              "在系统底层提示词中，强制锁死了「玩家与角色处于绝对隔离的维度，永远无法线下见面、触碰或同处一室，唯一能建立联系的媒介就是手里的这部 Meta 手机」。\n" +
              "因此，酒馆主线楼层中的剧情对手机里的角色而言，是「平行故事投影 / 共同经历的记忆基底」。角色知晓那些设定与关系，但在手机里说话时，绝不会夹杂第三人称的神态动作旁白，而是纯粹以第一人称真人在玩手机的语感与你线上交流。"
          },
          {
            id: "g_1_2",
            title: "1.2 锁屏、灵动岛与底部横条",
            sub: "开关机、密码锁与快速返回桌面",
            content:
              "【前端交互】\n" +
              "1. 顶部灵动岛（黑胶囊）：在任何时候轻点灵动岛，可直接收起并隐藏整部手机；再次点击酒馆的「显隐」按钮即可唤醒手机。\n" +
              "2. 底部 Home 横条：在任何 App 内部轻点底部横条，一键回到手机主屏幕；若当前已在桌面再次点击横条，则会收起手机。\n" +
              "3. 锁屏机制：未设置密码时为「滑动/轻点解锁」；在「设置 -> 锁屏与密码」填入 4 位数字后将变为「上滑呼出毛玻璃密码盘」。\n\n" +
              "【后台储存】\n" +
              "锁屏密码储存在当前聊天记录变量（C.passcode）中，不同角色卡的聊天可设置不同密码；锁屏壁纸与透明度储存在全局配置（G）中。"
          },
          {
            id: "g_1_3",
            title: "1.3 桌面小组件与自由排版",
            sub: "长按晃动、换图、改字、进文件夹",
            content:
              "【如何进入桌面编辑模式】\n" +
              "在桌面任意图标或小组件上「长按约 0.5 秒」（或前往「设置 -> 外观 -> 进入桌面自由挪动」），所有图标开始微幅摇晃，顶部出现编辑控制栏。\n\n" +
              "【编辑模式下的操作】\n" +
              "1. 互换与拖拽：按住图标可直接拖拽到目标位置，拖到屏幕最左/最右边缘停顿可跨页移动；也可以先点选格 A 再点选格 B 直接互换位置。\n" +
              "2. 尺寸与样式切换：组件右上角会浮现「2x2 / 4x1 / 样式 / 文 / ×」按钮，可一键切换组件占地大小、U・x・U 气泡排版或删除组件。\n" +
              "3. 收纳进文件夹：点选任意单个 App 图标后，顶部控制栏会出现橙色「进文件夹」按钮，输入已有文件夹名即可并入，输入新名字则自动创建新文件夹。\n\n" +
              "【日常直接交互】\n" +
              "非编辑状态下，直接轻点「黑胶唱片、杂志画报、复古邮票、INS 拍立得」即可从手机相册上传更换封面图片；轻点组件上的文字区域可直接修改标题与签名。"
          },
          {
            id: "g_1_4",
            title: "1.4 空发触发与连续点击玄机",
            sub: "不打字让对方说话、呼出消息隐藏菜单",
            content:
              "【空发触发回复】\n" +
              "在私聊、群聊或短信输入框中，当输入框为空白时，直接点击右下角的「发送按钮」，即可在不发送新消息的情况下触发 AI 回复（常用于让对方主动开口、继续群聊抢话、或在被删好友后触发对方反应）。\n" +
              "当 AI 正在生成时，右下角发送键会变为黑色方块的「终止键」，随时点击即可强制打断本次生成。\n\n" +
              "【双击引用气泡】\n" +
              "在任意聊天气泡上「双击（手机端连点两下）」，输入框上方会挂起该条消息的引用条，发送后将形成带引用框的回复。\n\n" +
              "【连点 5 下呼出编辑/撤回/清除】\n" +
              "为保持聊天界面清爽，气泡默认不显示操作按钮。在任意一条消息气泡上「3 秒内连续点击 5 下」，该气泡下方就会展开黑色的「编辑 / 撤回 / 清除」胶囊菜单；点击空白处自动收起。"
          }
        ]
      },
      {
        vol: "卷二 · 角色信息视野与防透视边界",
        desc: "彻底解决信息差：AI 到底能看见什么？看不见什么？",
        items: [
          {
            id: "g_2_1",
            title: "2.1 私聊时，对方能接收哪些信息？",
            sub: "跨端感知范围、主线楼层与同分组互通",
            content:
              "当你与角色 A 在私聊窗口触发回复时，系统后台会组装以下信息发送给 AI（可在「日志 App -> 提示词与 Token」中实时检视每一个字）：\n\n" +
              "【角色 A 能看到的全部内容】\n" +
              "1. 角色 A 自身设定：本名、网名、备注、当前在线状态、核心人设文本、以及你在「楼层设置」里单独给 TA 写的会话备注。\n" +
              "2. 同分组角色设定共享：如果角色 A 被归入了某个「联系人分组」，TA 会自动知晓同一分组下其他角色的名字与人设背景（方便同世界观熟人聊八卦），但**绝对看不到**其他角色与你的私聊记录！\n" +
              "3. 你的个人资料：你的网名、真名、在线状态、个性签名、地区、头像文字记忆，以及绑定给 TA（或全局通用）的「玩家人设」。\n" +
              "4. 酒馆主线楼层：读取酒馆主界面最新 N 楼的剧情（默认 12 楼，可在聊天右上角楼层图标中单独调节，设为 0 则完全隔离主线）。\n" +
              "5. 跨通道自身记忆（重点）：\n" +
              "   - 你和角色 A 的私聊上下文（默认最新 100 条）；\n" +
              "   - 角色 A **当前所在的所有群聊**的近期聊天记录與群公告（不在群里的角色看不到）；\n" +
              "   - 你和角色 A 之间的**手机短信记录**（含虚拟号会话）；\n" +
              "   - 你刷角色 A 的「亲密付」产生的商城消费账单；\n" +
              "   - 角色 A 近期对可见朋友圈动态的浏览（含点赞与评论）；\n" +
              "   - 你们之间的好友申请与验证栏历史记录。\n\n" +
              "【角色 A 绝对看不到的盲区】\n" +
              "你和其他角色的私聊、你和其他人的短信、角色 A 未加入的群聊、你用自己零钱买的商城订单、你屏蔽了 TA 的朋友圈、你的备忘录、你的钱包余额。"
          },
          {
            id: "g_2_2",
            title: "2.2 群聊时，群成员的视野与防串线机制",
            sub: "群友能否看到彼此和你的私信？",
            content:
              "群聊采用「全员在线跨通道同步协议」，以保证当你刚在私聊里把某人删好友或吵了一架，紧接着去群里说话时，那个角色在群里能立刻表现出真实反应。\n\n" +
              "【群聊请求注入的信息】\n" +
              "1. 本群基础架构：群名、群主、管理员名单、全员禁言状态、群公告、群待办、群等级与专属群头衔佩戴情况。\n" +
              "2. 在场每位成员的独立状态：系统会列出每位在场成员与你的近期私聊摘要、手机短信摘要、以及是否刚刚被你单删好友或拉黑。\n" +
              "3. 预设视野约束：在群聊专用预设（Metaverse 群聊专用）中，明确约束了「每个群成员仅知晓群公屏内容以及【自己与玩家的私聊/短信】，严禁透视其他群友与玩家的私下互动」。但知情的当事角色完全可以在群里阴阳怪气、晒图爆料，或者一边在群里回话，一边通过后台并发协议同时发私聊或短信质问你。\n" +
              "4. 跨群感知：如果本群成员同时也在另一个群聊里，TA 们会拥有共同所在群的记忆；不在该群的成员则无权读取。"
          },
          {
            id: "g_2_3",
            title: "2.3 UNO 牌局防透视与验牌机制",
            sub: "为什么 AI 绝对不可能知道你的手牌？",
            content:
              "针对桌游公平性，系统在底层代码层面对玩家手牌做了**物理级脱敏隔离**（而非仅仅靠提示词叮嘱 AI 不要看）：\n\n" +
              "【后台实际发送给 AI 的手牌数据】\n" +
              "在 `buildUnoPromptBlock` 函数中，系统遍历所有玩家手牌时：\n" +
              "- 对于 AI 角色：正常注入其具体牌面，例如 `角色A的当前手牌（共5张）：[红5、黄跳过、王牌+4...]`，以便 AI 根据自己的牌面制定策略。\n" +
              "- 对于屏幕前的你（玩家）：代码直接拦截了牌面数组，只向系统写入：`玩家 某某 的当前手牌：共 X 张`。\n" +
              "也就是说，你的具体牌面根本没有进入发送给 API 的报文里，AI 从物理上就不可能知道你手里捏着什么牌！\n\n" +
              "【违规出牌与 AI 验牌打回机制】\n" +
              "为了增加互动趣味，前端允许你“乱出牌（胡出）”。当你打出一张与桌面顶牌颜色/数字不符的牌时，系统会在后台标记一条「AI 验牌警报」：AI 角色可以根据性格选择当场抓包并输出 `reject_play` 把你的牌打回手牌，也可以选择宠溺放水假装没看见！"
          },
          {
            id: "g_2_4",
            title: "2.4 撤回消息的 1/3 概率被看见机制",
            sub: "玩家撤回 vs 角色主动撤回的记忆差异",
            content:
              "【当你撤回一条消息或短信时】\n" +
              "在点击「撤回」的那一瞬间，系统会在后台掷一次随机数（`Math.random() < 1/3`），并将结果固化在该条消息的 `seenByAI` 属性上：\n" +
              "- 约 33.3% 概率（手慢被看见）：发送给 AI 的上下文会显示 `[玩家已撤回] 原文内容`，对方不仅看到了，还知道你心虚撤回了。\n" +
              "- 约 66.7% 概率（手快没看清）：原文被彻底拦截，发送给 AI 的上下文仅显示 `[玩家撤回了1条消息，你没来得及看清具体内容]`，AI 只能根据前后文猜测或追问你撤回了什么。\n\n" +
              "【当 AI 角色自己主动撤回消息时】\n" +
              "前端界面会显示「对方撤回了一条消息（点击查看）」，你可以随时点开偷看 TA 撤回的心里话或口误；而在后台记忆里，AI 清楚记得自己刚才发了什么又撤回了什么。\n\n" +
              "【如何彻底抹除不留痕迹】\n" +
              "如果你打错了字，不想触发任何撤回提示，请连点气泡 5 下选择「清除」（而非撤回），该条记录会从数组里物理删除，AI 完全无感知。"
          },
          {
            id: "g_2_5",
            title: "2.5 朋友圈可见权限与分组屏蔽",
            sub: "发朋友圈选“不给谁看”，对方真的看不到吗？",
            content:
              "【严格的代码级过滤】\n" +
              "你在发布朋友圈时，可以选择「公开」、「部分可见（仅勾选角色可见）」或「不给谁看（勾选角色不可见）」。\n\n" +
              "- 在私聊中：`isMomentVisibleToChar` 函数会先做权限校验。被你屏蔽的角色，其系统提示词里根本不会出现这条朋友圈，TA 百分之百刷不到。\n" +
              "- 在群聊中：如果一条朋友圈仅对群里的角色 A 可见、对角色 B 屏蔽，系统会在该条朋友圈旁标注 `[定向朋友圈权限：本群内仅【角色A】可见并知晓此动态，其他未列出的群成员刷不到此条]`，防止群聊泄密。"
          },
          {
            id: "g_2_6",
            title: "2.6 查手机的双向信息边界",
            sub: "你查 TA 手机 vs TA 查你手机",
            content:
              "【一、你查 AI 角色的手机】\n" +
              "点击聊天底部「+ -> 查手机」后，若对方同意，会一次性生成 TA 手机里的 9 大模块数据（屏幕使用时长、进入各 App 时 TA 的弹幕吐槽、TA 与别人的私密聊天、书架在读小说节选、浏览器搜索记录、游戏战绩、淘宝购物车、视频记录、X 推文与备忘录）。\n" +
              "生成后的数据与一份 `summary（被翻出的秘密概要）` 会保存在 `C.inspectPhones` 中，你可以随时缩小成悬浮窗边看边聊，TA 也会一直记得手机里哪些秘密被你翻出来了。\n\n" +
              "【二、AI 角色查你的手机（一次性全量注入 + 总结留存）】\n" +
              "当角色在聊天中向你发起「检查你手机」的卡片，而你点击了「同意检查」时：\n" +
              "- **仅在同意的那一轮请求中**，系统会将你手机里的全量真实数据（个人资料、通讯录名单、与其他人的私聊记录、群聊记录、全部短信含虚拟号、钱包余额、亲密付、商城订单、闲鱼挂售、全部朋友圈含屏蔽动态、备忘录、甚至你手机里装有“鬼发信/记忆区/日志”等专属功能）打包注入给该角色！\n" +
              "- 角色检查完毕后，会在后台生成一份 `inspect_user_summary（查玩家手机总结）`，并自动存入「世界书与记忆区」。\n" +
              "- **从下一轮开始**，全量明细不再重复发送（避免撑爆 Token），角色将长期依靠那份写进记忆区的总结档案来记住你手机里的秘密（你也可以去「记忆区 App -> 查手机」里随时偷看或篡改 TA 对你手机的记忆总结！）。"
          },
          {
            id: "g_2_7",
            title: "2.7 头像与配图的视觉记忆转化机制",
            sub: "为什么发过一次图后，后续聊天既省流量又能记住画面？",
            content:
              "【初次识图 -> 永久文字记忆】\n" +
              "为了兼顾「真实看图体验」与「节省长聊 Token」，系统设计了独特的图像哈希记忆库（`C.imageMemories`）：\n\n" +
              "1. 当你更换了新头像、群头像、在聊天里发了新相册图片、或在朋友圈发了九宫格配图时，系统会计算图片的唯一特征值（Hash）。\n" +
              "2. 若该图片是**第一次出现**，系统会将原图（Base64）通过多模态通道发送给 AI（若开启了独立识图 API，则先由识图模型解析），要求 AI 将画面细节解析为 30~80 字的画面描述。\n" +
              "3. 解析完成后，这段文字描述会永久保存在 `C.imageMemories` 中。从下一次对话开始，系统不再重复上传庞大的图片文件，而是直接将「已解析的画面文字记忆」注入提示词。\n" +
              "4. 你可以随时打开桌面「记忆区 App -> 图片记忆」，查看 AI 眼中的图片长什么样，也可以手动修改描述或点击「删记忆（下次重识图）」。"
          }
        ]
      },
      {
        vol: "卷三 · 前端显示 vs 后台储存架构",
        desc: "防串档机制、气泡与真实报文的区别、Token 账单",
        items: [
          {
            id: "g_3_1",
            title: "3.1 数据存在哪里？为什么不会串区？",
            sub: "全局配置 G 与聊天独立状态 C 的双轨分离",
            content:
              "本脚本严格采用「双轨分离储存」，确保你在不同角色卡或不同聊天分支之间切换时，剧情与手机记录绝对不会串档：\n\n" +
              "【一、聊天独立状态 C（存在当前酒馆聊天记录内）】\n" +
              "- 储存位置：通过酒馆官方 `insertOrAssignVariables({ type: 'chat' })` 与 `chatMetadata` 绑定在**当前这一个聊天记录文件**里，随聊天记录一起保存和切换。\n" +
              "- 包含内容：所有角色联系人、群聊、聊天消息、手机短信、未知号码、好友申请、入群申请、朋友圈、备忘录、五大商城商品与订单、X 推文、状态栏日志、影评、本卡世界书、查手机档案、图片文字记忆、玩家个人资料与钱包。\n\n" +
              "【二、全局通用配置 G（存在浏览器，并随存档同步）】\n" +
              "- 包含内容：API 接口地址与密钥、预设模块（Metaverse 私聊/群聊预设）、自定义 MCP 工具、桌面图标与小组件布局、壁纸与字体 CSS、表情包库。\n" +
              "- 这样你换新角色卡重开聊天时，不需要重新填 API、不需要重排桌面或重新导表情包，但手机里的通讯录和聊天记录是全新干净的。"
          },
          {
            id: "g_3_2",
            title: "3.2 前端气泡显示 vs 后台实际发送格式",
            sub: "精美卡片在后台其实是一行结构化指令",
            content:
              "为了保证界面美观且不污染酒馆主聊天楼层，所有手机活动均在独立沙盒中渲染，**绝不修改酒馆主线楼层文本**：\n\n" +
              "1. 转账与红包卡片：前端显示为深灰/红金配色卡片；后台记录为 `[转账 ID:xxx ￥88.00 收款人:某某 状态:pending] [转账备注：拿去买糖]`，AI 可直接读取 ID 并输出 `transfer_actions` 进行收款或退回。\n" +
              "2. 语音条：前端显示为带秒数的声波气泡，轻点才展开转文字内容；后台直接保存文字与秒数。\n" +
              "3. 黑白伪图片/伪视频：前端显示为极简翻转卡片，点击翻转才显示画面描述；后台作为 `[附图片/视频: 画面描述]` 传递。\n" +
              "4. 商品分享与代付：前端显示为商城卡片或橙色代付卡；后台包含商品标题、价格、画面描述与代付订单 ID。"
          },
          {
            id: "g_3_3",
            title: "3.3 日志 App、铅笔编辑返回报文与 JSON 代码格式字典",
            sub: "实时检视提示词 + 直接修改 AI 原始返回 JSON 并重新解析入库",
            content:
              "桌面的「日志 App」不仅能看提示词，还内置了源码级报文修改器：\n\n" +
              "【1. 提示词与 Token 分页】\n" +
              "选择任意角色或群聊，实时展示发送给 AI 的完整 System Prompt 与上下文消息，并统计各部分 Token 账单。\n\n" +
              "【2. 后台请求日志 · 铅笔修改与重新解析入库】\n" +
              "在「后台请求日志」分页中，每条日志卡片右上角都有一个**铅笔按钮**：\n" +
              "- 点击铅笔即可展开源码编辑框（配有**撤销 / 重做**按钮）；\n" +
              "- **仅保存报文**：只修改日志里留存的原始返回文本；\n" +
              "- **保存并重新解析入库**：当 AI 漏写括号或用了中文引号导致解析失败、或者你想手动给 AI 补发转账/改台词/触发群操作时，修改框内的 JSON 代码并点击「保存并重新解析入库」，系统会立刻按你修改后的 JSON 执行并写入对应的聊天、短信或状态栏！\n\n" +
              "【3. AI 返回报文 JSON 完整代码格式字典（与当前脚本 100% 对齐）】\n" +
              "`</cot>` 标签闭合之后，必须是一个以 `{` 开头、以 `}` 结尾的标准英文半角 JSON 对象，全部可用字段如下：\n\n" +
              "● 一、三大消息通道（可同时并发输出）\n" +
              "\"private_messages\": [\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"text\", \"c\": \"普通文字\", \"quote\": \"引用原话(可选)\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"text\", \"c\": \"刚发出去又后悔撤回的话\", \"recalled\": true},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"voice\", \"c\": \"语音转文字内容\", \"dur\": 6},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"image\", \"c\": \"伪图片画面描述\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"video\", \"c\": \"伪视频画面描述\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"sticker\", \"n\": \"已绑定表情包里的表情名称\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"rps\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"dice\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"transfer\", \"amount\": \"88.00\", \"c\": \"转账备注\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"redpacket\", \"rpMode\": \"lucky或fixed\", \"amount\": \"66.00\", \"count\": 1, \"c\": \"红包备注\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"intimate_invite\", \"c\": \"邀请你绑定亲密付\"},\n" +
              "  {\"sender\": \"角色本名\", \"t\": \"inspect_user_req\", \"c\": \"请求检查你的手机\"}\n" +
              "],\n" +
              "\"group_messages\": [\n" +
              "  {\"group_name\": \"群聊名称\", \"sender\": \"发言角色名\", \"t\": \"text\", \"c\": \"群内发言\"},\n" +
              "  {\"group_name\": \"群聊名称\", \"sender\": \"转账人\", \"t\": \"transfer\", \"target\": \"唯一收款人\", \"amount\": \"50.00\", \"c\": \"转账备注\"},\n" +
              "  {\"group_name\": \"群聊名称\", \"sender\": \"发包人\", \"t\": \"redpacket\", \"rpMode\": \"lucky\", \"amount\": \"100.00\", \"count\": 3, \"c\": \"拼手气\"}\n" +
              "],\n" +
              "\"sms_messages\": [\n" +
              "  {\"sender\": \"角色本名\", \"virtual_phone\": \"170-xxxx-xxxx(用虚拟号时选填)\", \"c\": \"短信正文\"}\n" +
              "]\n\n" +
              "● 二、资金处理、网名状态与好友关系操作\n" +
              "\"nickname\": \"角色新网名\",\n" +
              "\"online_status\": \"忙碌/听歌中\",\n" +
              "\"member_online_statuses\": [{\"name\": \"群成员名\", \"status\": \"在线状态\"}],\n" +
              "\"transfer_actions\": [{\"id\": \"转账消息ID\", \"actor\": \"收款角色名\", \"action\": \"accept或refund\"}],\n" +
              "\"redpacket_claims\": [{\"id\": \"红包消息ID\", \"claimer\": \"抢包角色名\"}],\n" +
              "\"shop_pay_actions\": [{\"id\": \"代付请求ID\", \"actor\": \"付款角色名\", \"action\": \"pay或reject\"}],\n" +
              "\"intimate_pay_action\": \"invite或accept或reject\",\n" +
              "\"block_action\": \"block或unblock\",\n" +
              "\"friend_action\": \"delete或apply\",\n" +
              "\"friend_apply_reason\": \"被删后重新申请加好友的验证留言\",\n" +
              "\"friend_requests_from_ai\": [{\"applicant\": \"申请人角色名\", \"target\": \"玩家名\", \"reason\": \"验证消息\"}],\n" +
              "\"sprite_action\": \"invite或accept或cancel\"\n\n" +
              "● 三、群聊创建、群管操作与 UNO 桌游\n" +
              "\"create_groups\": [{\n" +
              "  \"name\": \"新群名\", \"creator\": \"建群人\", \"members\": [\"角色A\", \"角色B\"], \"include_user\": true,\n" +
              "  \"new_characters\": [{\"name\": \"陌生NPC名\", \"persona\": \"该NPC人设\"}],\n" +
              "  \"initial_messages\": [{\"sender\": \"角色A\", \"t\": \"text\", \"c\": \"建群第一句话\"}]\n" +
              "}],\n" +
              "\"group_join_requests\": [{\"group_name\": \"群名\", \"applicant\": \"申请人\", \"reason\": \"入群理由\"}],\n" +
              "\"group_ops\": [{\n" +
              "  \"actor\": \"操作人\", \"group_name\": \"群名\",\n" +
              "  \"op\": \"rename|set_ann|clear_ann|add_todo|del_todo|invite|kick|leave_group|approve_join|reject_join|mute|unmute|set_admin|unset_admin|transfer_owner|set_title|set_level_names|toggle_wear_title|toggle_wear_level\",\n" +
              "  \"target\": \"目标成员名或待办/申请ID\", \"text\": \"新群名/公告/待办/头衔/6个等级名(逗号分隔)\"\n" +
              "}],\n" +
              "\"uno_actions\": [{\"actor\": \"角色名\", \"action\": \"invite|join|decline|start|play|draw|reject_play|quit\", \"rule_mode\": \"standard或stack\", \"card\": \"红5/王牌+4\", \"color\": \"红|黄|蓝|绿\"}]\n\n" +
              "● 四、朋友圈、状态栏、影评与视觉/查手机总结\n" +
              "\"moment_post\": {\n" +
              "  \"author\": \"发帖角色\", \"text\": \"朋友圈文案\", \"mediaType\": \"image|video|none\", \"mediaDesc\": \"配图描述\", \"location\": \"定位\",\n" +
              "  \"npc_comments\": [{\"author\": \"评论NPC\", \"replyTo\": \"被回复人(可选)\", \"text\": \"评论内容\"}]\n" +
              "},\n" +
              "\"moment_comments\": [{\"moment_id\": \"动态ID\", \"author\": \"评论人\", \"replyTo\": \"回复对象\", \"text\": \"评论内容\"}],\n" +
              "\"moment_likes\": [{\"moment_id\": \"动态ID\", \"author\": \"点赞人\"}],\n" +
              "\"status\": {\"env\": \"场景\", \"action\": \"行动\", \"mood\": \"心情\", \"searches\": [\"搜索词\"], \"cart\": [\"购物车\"], \"reading\": {\"title\": \"书名\", \"author\": \"作者\", \"review\": \"短评\"}},\n" +
              "\"group_statuses\": [{\"name\": \"群成员名\", \"env\": \"场景\", \"action\": \"行动\", \"mood\": \"心情\"}],\n" +
              "\"review_title\": \"影评标题\", \"review\": \"影评正文\", \"stars\": \"★★★★★\",\n" +
              "\"inspect_user_summary\": \"AI查完玩家手机后留存的长期记忆总结\",\n" +
              "\"image_descriptions\": {\"img_哈希ID\": \"初次识图生成的详细画面文字描述\"}"
          },
          {
            id: "g_3_4",
            title: "3.4 记忆区 App（全量文本总控台与撤销重做）",
            sub: "一处改字或删行，全局同步生效",
            content:
              "桌面的「记忆区 App」将当前存档的全部底层数据汇总成了一份可直接编辑的纯文本大纲：\n\n" +
              "【核心用法】\n" +
              "1. **切换角色**：顶部下拉框可切换任意角色，检视并修改该角色对应的档案、私聊、状态栏与查手机记录（同时包含全局共享的世界书、群聊、短信、朋友圈等）。\n" +
              "2. **删行即删除，改字即修改**：你想删掉某条报错消息、某条朋友圈或某条短信，只需在文本框里把对应的那一整行（以 `@@` 开头的行）删掉，再点右上角「保存」，后台就会物理删除该条数据！\n" +
              "3. **撤销与重做**：右上角配备了「返回上一步（撤销）」与「重做下一步」按钮，改错了随时点一下即可撤回，不用担心手滑误删。\n" +
              "4. **图片记忆分页**：切换到「图片」按钮，可查看并修改所有已解析过的头像、聊天图片、朋友圈配图的文字描述。"
          },
          {
            id: "g_3_5",
            title: "3.5 记忆区全部代码格式字典",
            sub: "发现错误内容时，对照此格式表自行增删修改",
            content:
              "在「记忆区 -> 全量文本」中，所有数据严格按照标识符解析。当你发现某条记录有误需要手动修复时，请对照以下语法格式（注意冒号 `:` 与竖线 `|` 均为英文半角符号）：\n\n" +
              "1. **玩家设定行**：\n" +
              "`@@玩家设定[设定ID|设定标题]: 设定正文内容`\n\n" +
              "2. **世界书与记忆词条（跨行块）**：\n" +
              "`@@世界书[词条ID|词条标题|触发类型(priority/always/keyword)|分类名]`\n" +
              "`下一行直接写世界书正文内容...`\n\n" +
              "3. **查手机双向记忆锚点**：\n" +
              "`@@TA被翻出的手机概要:` （下一行写内容）\n" +
              "`@@TA查玩家手机后的总结:` （下一行写内容）\n\n" +
              "4. **角色状态栏单行格式**：\n" +
              "`@@状态[状态ID|时间戳] 场景:具体场景 | 行动:具体行动 | 心情:具体心情`\n\n" +
              "5. **私聊消息单行格式**：\n" +
              "`@@消息[消息ID|时间戳|发送人]: 消息正文内容`\n" +
              "（注：若消息内含换行，文本中会显示为 `\\n`；带撤回或特殊类型会显示为 `[撤回]`、`[transfer]` 等标签，修改冒号后面的文字即可改内容，整行删掉即可删除该消息）。\n\n" +
              "6. **群聊与群消息格式**：\n" +
              "`@@群聊头[群ID|群名称] 成员:角色A、角色B | 公告:群公告内容`\n" +
              "`@@群消息[群ID|消息ID|时间戳|发送人]: 群消息正文内容`\n\n" +
              "7. **手机短信格式**：\n" +
              "`@@短信串[会话ID|对方:角色名或号码|我方号:138-xxxx-xxxx]`\n" +
              "`@@短信[会话ID|短信ID|时间戳|发送人]: 短信正文内容`\n\n" +
              "8. **朋友圈动态格式**：\n" +
              "`@@朋友圈[动态ID|时间戳|发帖人] 朋友圈正文 || 评论: 评论人:内容 / 评论人2:内容`\n\n" +
              "9. **好友申请、入群申请与后台NPC库**：\n" +
              "`@@好友申请[申请ID|角色名|状态:pending/accepted/rejected] 验证对话记录`\n" +
              "`@@入群申请[申请ID|申请人->群名|状态:pending/accepted/rejected] 申请理由`\n" +
              "`@@后台NPC[NPC名字]: 该NPC的人设背景内容`\n\n" +
              "10. **商城与亲密付账单格式**：\n" +
              "`@@账单[账单ID|时间戳|平台名] 商品名称 ￥价格 (付款方式说明)`"
          },
          {
            id: "g_3_6",
            title: "3.6 记忆区系统分区顺序与防误删修复模板",
            sub: "01~11 完整标准结构，误删分区标题时直接复制修复",
            content:
              "记忆区共由 **01 到 11** 十一个固定分区组成，系统依靠 `=== 【序号·名称】 ===` 作为分界线来定位数据。\n" +
              "**重要提醒**：如果你只想清空某个分区的记录，请只删除分区标题下方的 `@@...` 数据行，**不要删除 `=== 【01...】 ===` 标题行本身**（若连标题行一起删掉，系统会跳过该分区的更新以保护原数据）。\n\n" +
              "如果你不小心误删或改乱了分区结构，可直接复制下方【标准系统结构空模板】粘贴回记忆区修复：\n\n" +
              "=== 【01·当前角色档案 (角色名)】 ===\n" +
              "本名: 角色名\n" +
              "网名: \n" +
              "备注: \n" +
              "状态: 在线\n" +
              "拉黑与好友: 玩家删TA=false | TA删玩家=false | 玩家拉黑TA=false | TA拉黑玩家=false\n" +
              "会话备注: \n" +
              "人设正文:\n" +
              "这里填写角色人设...\n\n" +
              "=== 【02·玩家资料与人设】 ===\n" +
              "网名: 我\n" +
              "真名: 玩家\n" +
              "状态: 在线\n" +
              "主号: 138-0013-8000\n" +
              "签名: \n" +
              "头像描述: \n" +
              "@@玩家设定[up_default|默认设定]: \n\n" +
              "=== 【03·全部世界书与记忆档案】 ===\n\n" +
              "=== 【04·查手机双向记忆 (角色名)】 ===\n" +
              "@@TA被翻出的手机概要:\n\n" +
              "@@TA查玩家手机后的总结:\n\n" +
              "=== 【05·角色状态栏历史 (角色名)】 ===\n\n" +
              "=== 【06·私聊全量记录 (角色名)】（直接改字或整行删掉即可） ===\n\n" +
              "=== 【07·全部群聊记录】 ===\n\n" +
              "=== 【08·全部手机短信记录（含虚拟号与陌生号）】 ===\n\n" +
              "=== 【09·朋友圈动态与评论】 ===\n\n" +
              "=== 【10·好友验证、入群申请与后台NPC库】 ===\n\n" +
              "=== 【11·商城与亲密付账单】 ==="
          }
        ]
      },
      {
        vol: "卷四 · 社交、通讯与暗黑玩法详解",
        desc: "私聊、群生态、好友增删、鬼发信、伪装短信",
        items: [
          {
            id: "g_4_1",
            title: "4.1 角色导入、分组互通与独立 API",
            sub: "怎么把角色拉进手机？怎么给不同角色分配不同模型？",
            content:
              "【三种添加角色方式】\n" +
              "进入「聊天 App -> 联系人 -> 右上角 +」：\n" +
              "1. 从当前主页角色卡一键导入（自动读取酒馆当前角色名、头像与设定）；\n" +
              "2. 从酒馆世界书下拉选择条目导入为人设；\n" +
              "3. 手动填写角色本名、网名、备注与人设。\n\n" +
              "【联系人分组（人设共享）】\n" +
              "点击联系人顶部的「文件夹图标」可新建分组（如“同班同学组”）。同一分组下的角色会自动知晓彼此的存在与基础人设。\n\n" +
              "【单个角色独立 API】\n" +
              "在某个角色的「联系人设置」底部，可开启「启用独立 API」。例如全局主接口用 Gemini，但你想让某一位特定角色使用 Claude 或 DeepSeek 驱动，即可在此单独配置。"
          },
          {
            id: "g_4_2",
            title: "4.2 删好友、拉黑与好友申请验证栏",
            sub: "吵架单删之后怎么拉扯？群里的陌生 NPC 怎么加好友？",
            content:
              "【单删好友与拉黑的区别】\n" +
              "- **拉黑角色**：在联系人设置中开启拉黑后，你发出的消息旁会出现红色感叹号 `!`。若对方拉黑了你，你在此期间发出的带感叹号消息会被后台过滤，对方看不见（你也可以点击「强行解除」霸道解开对方的拉黑）。\n" +
              "- **删除好友**：点击「删除好友」后，聊天记录不会清空，但底部输入框会锁定为“已非好友，不可直接对话”。此时你依然可以点击右下角的**发送按钮**（或等定时触发），让对方发现自己被删了——对方可以根据性格通过手机短信骂你、在共同群聊里质问你、或者向你发起新的「好友申请」！\n\n" +
              "【好友申请验证栏的一来一回对话】\n" +
              "无论是你在群成员菜单里点「+ 申请添加为好友」，还是 AI 主动向你发来好友申请，都会进入「联系人 -> 新朋友·好友申请」。\n" +
              "你们可以不急着点通过，直接在验证栏输入框里输入文字并**连续点两次「回复」**，在验证栏里像真实微信一样来回拉扯对话，直到满意再点通过。"
          },
          {
            id: "g_4_3",
            title: "4.3 群聊生态：等级头衔、管理员、退群与入群审批",
            sub: "高自由度群聊权限与旁观群模式",
            content:
              "【群权限层级】\n" +
              "- 群主：可任命/撤销管理员、转让群主、踢人、禁言/解禁、改群名、发公告、增删待办、修改 LV1~LV6 等级名称、为任意成员授予专属群头衔。\n" +
              "- 管理员：拥有除“任命管理员/转让群主/改头衔”外的管理权（包括审批入群申请、踢普通群员、禁言）。\n" +
              "- 注意：当某位 AI 角色担任群主或管理员时，TA 在聊天中也完全拥有上述权限，心情不好真会踢人或禁言你！被禁言的 AI 无法在群公屏说话，但可能会憋不住跑去私聊找你。\n\n" +
              "【自主退群与入群申请】\n" +
              "AI 角色在群里吵翻后可通过 `leave_group` 主动退群；未进群或已退群的角色也可发起入群申请。若你是该群的群主或管理员，会在「联系人 -> 群申请·入群审批」中收到通知并决定批准或拒绝。\n\n" +
              "【暗中旁观群聊模式】\n" +
              "创建群聊时取消勾选「包含玩家」（或 AI 背着你偷偷建了小群），你就处于「旁观模式」，底部只有「刷新群动态」按钮，可以暗中观察群友们在背后怎么议论你。"
          },
          {
            id: "g_4_4",
            title: "4.4 鬼发信模式（操控他人手机发言）",
            sub: "凭空捏造发言，制造修罗场",
            content:
              "【什么是鬼发信】\n" +
              "在聊天窗口点底部「+ -> 鬼发信」，底部状态栏会变成深紫黑色：\n" +
              "- 在私聊中：你输入的任何话，都会直接变成**对方（AI 角色）发出来的白色气泡**！\n" +
              "- 在群聊中：你可以从下拉框选择任意一位群成员，以 TA 的身份在群里发言！\n\n" +
              "【AI 对鬼发信的真实反应】\n" +
              "凡是通过鬼发信发出的消息，后台会自动打上 `[系统后台提示：此条消息并不是你本人发送，它自己突然就出现了！]` 的标记。当你退出鬼发信并触发 AI 回复时，角色会惊恐或疑惑地发现“自己手机刚才怎么自动发出了一句话”，非常适合用来制造灵异事件、盗号乌龙或大型修罗场！"
          },
          {
            id: "g_4_5",
            title: "4.5 短信系统与虚拟伪装号",
            sub: "换个陌生号码试探 TA，已发短信号码永久固化",
            content:
              "【虚拟伪装号机制】\n" +
              "打开桌面「短信 App」，顶部卡片显示你当前的发信号码（默认为主号 `138-0013-8000`）。点击「换虚拟号」即可随机生成一个 `176-xxxx-xxxx` 的虚拟号码（也可点击「设号」自己编一个号码）。\n\n" +
              "【一机多号独立会话】\n" +
              "当你切换到一个新虚拟号向同一个角色发短信时，系统会**专门为这个虚拟号开辟一个全新的独立短信对话框**（在短信会话内点「换新虚拟号重开一窗」也可秒开新窗）。\n" +
              "- 每条已发送的短信都会永久固化发送那一刻所使用的号码，哪怕你事后切回主号，之前的虚拟号短信也绝不会穿帮变回主号。\n" +
              "- AI 角色在收到陌生虚拟号短信时，除非你在短信里自曝身份（或被 TA 查了手机），否则 TA 只知道这是一个陌生号码发来的短信！"
          },
          {
            id: "g_4_6",
            title: "4.6 转账、拼手气红包与亲密付",
            sub: "怎么刷角色的卡发红包、买东西？",
            content:
              "【钱包与亲密付绑定】\n" +
              "- 在「聊天 App -> 我 -> 服务」中可查看或自由修改你的零钱余额。\n" +
              "- 在私聊底部点「+ -> 亲密付邀请」可向角色发送绑定卡（让 TA 刷你的卡）；角色也可以在聊天中主动发卡给你（让你刷 TA 的卡）。\n\n" +
              "【定向转账与双模式红包】\n" +
              "1. 转账：私聊转账直接发给对方；群聊转账可**指定唯一收款人**（群里其他人点不开，只有被指定的角色或你能收款/退回）。\n" +
              "2. 红包：群聊支持「拼手气红包（随机金额，抢完后自动计算并标记黄色【手气最佳】小标签）」与「普通红包（每人固定金额）」。\n" +
              "3. 付款来源：无论是发转账、发红包还是在五大商城购物，只要你有已生效的「刷 TA 的卡」亲密付，都可以在付款下拉框中直接选择刷角色的亲密付买单！"
          }
        ]
      },
      {
        vol: "卷五 · 娱乐生态与扩展应用",
        desc: "五大购物商城、X 社交平台、状态栏与火花精灵",
        items: [
          {
            id: "g_5_1",
            title: "5.1 五合一电商宇宙与找人代付",
            sub: "美团、淘宝、京东、拼多多、闲鱼（还能挂室友和学校）",
            content:
              "桌面第三页的「购物」文件夹内含五个风格迥异的独立商城：\n" +
              "- **美团**：外卖餐饮、超市百货、鲜花绿植、急用药品；\n" +
              "- **拼多多**：全场九块九包邮、神评抽象搞笑、猎奇沙雕商品；\n" +
              "- **淘宝**：服饰美妆、新奇周边、万能百货；\n" +
              "- **京东**：官方自营、数码家电、品质次日达；\n" +
              "- **闲鱼**：万物皆可挂的抽象黑市！你还可以点击右上角「挂闲置」自己发布奇葩商品。\n\n" +
              "【如何使用与省 Token 机制】\n" +
              "1. 点击任意商城右上角「+」，一次请求即可同时刷新五大商城各约 50 件商品；也可在搜索框输入任意关键词，点击「根据关键词生成 50 条商品」定向进货。\n" +
              "2. **零记忆损耗**：商城生成商品时使用纯净的独立生成通道，不附带聊天记录，极省 Token。\n" +
              "3. **三种买单方式**：点进商品详情可「分享商品卡片」到聊天；点击「立即购买」可选择用零钱余额、刷角色亲密付、或发送橙色「找人代付」卡片到私聊/群聊让角色帮你付款！"
          },
          {
            id: "g_5_2",
            title: "5.2 X (Twitter) 冲浪平台",
            sub: "一次生成 100 条长中短推文与热评，支持转发吐槽",
            content:
              "【分批构建百条时间线】\n" +
              "打开桌面第三页的「X App」，点击右上角星光图标即可打开生成配置：\n" +
              "1. 你可以自由勾选要融入哪些「世界书设定」与哪些「通讯录角色」（被勾选的角色会混在时间线里发推文或在别人的帖子下冲浪评论）；\n" +
              "2. 点击开始后，系统会自动分 4 个批次连续生成共 **100 条推文**（严格按 15% 不少于800字深度长帖、25% 中篇、60% 一句话神吐槽短推配比，每条自带热评与冷评）。\n\n" +
              "【互动与转发】\n" +
              "你可以按「全部 / 长帖 / 中篇 / 短推」筛选，点进帖子写回复、给网友换头像，或者点击帖子/单条评论旁的「转发图标」，将该推文或神评做成黑色 X 分享卡片一键转发给好友或群聊一起吐槽！"
          },
          {
            id: "g_5_3",
            title: "5.3 状态栏、火花小精灵与影志影评",
            sub: "实时追踪角色所处场景、购物车与在读书籍",
            content:
              "【角色/群聊状态栏】\n" +
              "在「设置 -> API 与调用功能」中开启状态栏后，每次聊天回复时，AI 会同步更新角色当前的「所处场景、正在做的行动、内心心情、最近搜索词、购物车物品、正在读的书及短评」。\n" +
              "点击聊天窗口右上角的「星光图标」即可查看历史状态栏时间线（群聊会一次性列出多位在场 NPC 的各自状态，且系统铁律严禁 AI 越俎代庖生成玩家的状态栏）。\n\n" +
              "【火花小精灵与排行榜】\n" +
              "在星光面板切换到「火花小精灵」，开启后聊天窗口会出现一颗可自由拖拽的悬浮精灵球，点击可快速跳转装扮页，支持切换配色或上传自定义透明 PNG 形象。每天与角色互动会自动累积「连续聊天火花天数」，可在「发现 -> 互动火花排行榜」中查看排名。\n\n" +
              "【影志 · Meta 影评】\n" +
              "开启「Meta 影评生成」后，角色会根据本轮交流写出第一人称的幕后影评与打分，自动归档在「发现 -> 影志」中，支持新建文件夹分类收藏。"
          },
          {
            id: "g_5_4",
            title: "5.4 正则 App（同步酒馆正则，精准净化楼层上下文）",
            sub: "过滤番外、思考过程或冗余状态栏，只发有效主线给 AI",
            content:
              "【为什么要同步酒馆正则】\n" +
              "很多酒馆预设会在正文楼层里附带番外、思维链或装饰代码块，并通过酒馆正则决定哪些内容不发送给 AI。现在「正则 App」会自动接管这一步：\n\n" +
              "1. **初始自动同步**：首次运行及切换聊天时，会自动读取当前酒馆全局、角色卡及当前聊天中正在使用的全部正则（仅自动启用作用于提示词的非仅显示正则）。你也可以随时在「正则 App」内点击「同步酒馆正则」重新拉取。\n" +
              "2. **自由增删与导入**：支持导入酒馆导出的 `.json` 正则文件，或点右上角 `+` 手动编写自定义正则，自由开关或指定作用于「全部楼层 / 仅AI楼层 / 仅玩家楼层」。\n" +
              "3. **生效效果**：所有开启的正则都会在读取酒馆主线楼层前实时清洗文本，大幅降低 Token 消耗，可在「日志 -> 提示词与 Token」中验证清洗结果。"
          },
          {
            id: "g_5_5",
            title: "5.5 小说 App（书架、书城、原创与分享）",
            sub: "搜书创作、长篇防跑偏催更、TXT阅读、原创作家后台",
            content:
              "小说 App 位于第二页表情包右侧，分为「书架」「书城」「我」三个板块：\n\n" +
              "【1. 书城搜书（API 创作）】\n" +
              "- 点击书城搜索框，可选择题材标签并填写定制备注。\n" +
              "- 每次搜索会一次性创作 5 本新书，每本包含 2 章（每章约 2500 字）、逐章剧情概要、每章 10 条读者章评、每本 5 条作品总评、作者的话与标签。\n" +
              "- 新生成的书籍会**常驻累加**在书城中，不会覆盖之前的作品；喜欢的书可随时点「收藏」加入书架。\n\n" +
              "【2. 催更与编辑（防跑偏机制）】\n" +
              "- 在阅读页点「催更」，可自定义续写章数（每章约 2500 字）及走向备注。后台仅向 AI 发送「全书历章剧情概要 + 最新 2 章正文」，既防跑偏又省 Token，本轮催更结束时还会新增 5 条总评。\n" +
              "- 在书架或阅读页右上角点「铅笔」可随时修改书名、简介、正文与剧情概要；书架还支持直接导入本地 `.txt` 小说文件并自动分章。\n\n" +
              "【3. 分享小说给角色】\n" +
              "- 任意书籍均可分享给好友或群聊：「当前章节原文 / 选定段落原文」直接原文发送，不消耗 API；「整本小说」会先调用一次 API 提炼压缩成精炼书摘后发给角色。\n\n" +
              "【4. 我的创作中心与小说预设】\n" +
              "- 在「我」中可自己写小说并一键发布同步到书城；点「我的小说总结」可将前期多章内容调用 API 压缩成剧情概括存起来。\n" +
              "- 点击「生成读者评价」时，可自由勾选「总结区概括 + 最新具体章节」交给 AI 生成逼真的读者章评与总评。\n" +
              "- 「小说生成预设」支持手动编写或直接导入 JSON 预设，控制所有书城生成与催更的文风。"
          },
          {
            id: "g_5_6",
            title: "5.6 顶部悬浮新消息弹窗与新底栏布局",
            sub: "AI 发新消息顶部提醒，点击直达会话",
            content:
              "【顶部悬浮弹窗】\n" +
              "当 AI 在任意私聊、群聊、短信、朋友圈或影评中生成新消息时，屏幕正上方会自动滑出一条精致的小型悬浮通知条（无论你当前在哪个 App 甚至把手机收起在酒馆主界面，都能看到），停留约 3.6 秒后自动淡出；轻点弹窗即可直接跳转至对应会话。\n" +
              "（如需关闭某类提醒，可前往「设置 -> API 与调用功能 -> 屏幕顶部消息通知提醒」中按需开关。）\n\n" +
              "【最新桌面与底部固定栏】\n" +
              "首页底部固定的 4 个快捷应用已调整为：日志、正则、世界书、设置。"
          }
        ]
      },
      {
        vol: "卷六 · 高阶配置、美化与故障排查",
        desc: "OpenAI / Vertex AI 鉴权、独立识图、预设与 CSS",
        items: [
          {
            id: "g_6_1",
            title: "6.1 主接口、Google Vertex AI 与独立识图接口",
            sub: "支持服务账号 JSON 直连与双模型分工",
            content:
              "前往「设置 -> API 与调用功能」：\n\n" +
              "【1. 两种鉴权协议】\n" +
              "- **OpenAI 兼容格式**：适用于绝大多数中转站、反代、NewAPI、OneAPI、DeepSeek 官方等，填入 `https://.../v1` 地址与 `sk-...` 密钥即可点「拉取」选择模型。\n" +
              "- **Google Vertex AI**：无需额外部署反代！直接填入区域（如 `us-central1` 或 `global`），点击「导入 .json 文件」上传你的 Google Cloud Service Account 密钥文件，脚本会在本地浏览器通过 WebCrypto 自动完成 RS256 签名与 OAuth 令牌刷新，直连 Vertex 官方接口。\n\n" +
              "【2. 独立识图专用接口（强烈推荐）】\n" +
              "如果你平时聊天喜欢用纯文本能力极强但不支持看图的模型（或主模型看图太贵），可以开启下方的「启用独立识图模型」，单独配置一个便宜快速的视觉模型（如 `gemini-2.0-flash`）。\n" +
              "开启后，每当遇到新图片，系统会先调用独立识图接口把图片转成详细文字描述存入记忆库，再把文字交给主模型回复，实现完美配合！\n\n" +
              "【3. 实测探针按钮】\n" +
              "点击「检测多模态/工具」，系统会向模型发送一张真实的 1x1 红色像素图与工具探针，实测该模型是否真正具备看图能力。"
          },
          {
            id: "g_6_2",
            title: "6.2 预设管理（私聊/群聊分流）与 MCP 工具",
            sub: "四个插入深度与自定义扩展协议",
            content:
              "【预设作用域与四个插入位置】\n" +
              "在「设置 -> 预设管理」中，内置了针对单人优化的 `Metaverse` 预设与针对多人防排队报数优化的 `Metaverse (群聊专用)` 预设。\n" +
              "- 每个预设右侧可选择作用域：`仅私聊使用`、`仅群聊使用` 或 `私聊+群聊通用`。\n" +
              "- 点进预设添加或编辑模块时，可精确指定该模块在系统提示词中的插入锚点：`最顶部（最高优先级）`、`角色人设紧后方`、`世界书与记忆后方`、`尾部提示（如 cot 与 JSON 格式铁律）`。\n\n" +
              "【MCP 扩展工具 DIY】\n" +
              "桌面上的「MCP App」允许你零代码 DIY 专属工具（内置了「命运骰子检定」示例）。只需填写工具名称、触发条件说明、参数 JSON 示例与执行指令，开启开关后，AI 在聊天遇到对应情境时就会自动调用该工具并在公屏输出 `[MCP · 工具名]` 检定结果。"
          },
          {
            id: "g_6_3",
            title: "6.3 字体、壁纸、聊天日夜主题与三种数据重置",
            sub: "打造专属外观与一键重置记忆、重置当前聊天、彻底初始化",
            content:
              "【两处外观设置的区别】\n" +
              "1. **全局桌面外观**（桌面「设置 -> 壁纸、字体、CSS与外观」）：控制整部手机的全局字号、桌面图标大小、锁屏与桌面壁纸（支持高画质原图上传与透明度调节）、全局外部字体 URL 导入、以及最高优先级的自定义美化 CSS。\n" +
              "2. **聊天专属外观**（「聊天 App -> 我 -> 聊天外观与背景设置」）：专门控制聊天软件内部的「白天 / 黑夜模式」、聊天专属字体、以及通用聊天背景图（若在某个角色的联系人设置里上传了「单独聊天背景」，则该角色优先显示独立背景）。\n\n" +
              "【备份与三种重置模式的区别（设置 -> 备份与数据重置）】\n" +
              "1. **一键重置记忆（推荐重开剧情时使用）**：\n" +
              "   - **完整保留**：你辛辛苦苦导入的所有角色联系人及人设、联系人分组、世界书词条、玩家个人资料与人设、以及全局 API/预设/壁纸/表情包。\n" +
              "   - **一键清空**：仅清空所有私聊记录、群聊、手机短信、朋友圈动态、状态栏历史、查手机档案、好友申请与互动火花，并自动解除所有拉黑与删好友状态，让你直接带着原班人马开启全新周目！\n" +
              "2. **重置当前聊天的手机数据**：清空当前聊天里的所有联系人、消息、朋友圈、商城与世界书，但保留全局 API 配置、预设、壁纸与表情包库。\n" +
              "3. **彻底初始化**：高危操作，将连同浏览器本地缓存、API、预设、表情包与当前聊天数据全部清空，恢复刚安装时的出厂状态。"
          }
        ]
      }
    ];

    function buildGuideScrollHtml() {
      const mode = UI.guideMode || "toc";
      const kw = (UI.guideSearchKw || "").trim().toLowerCase();

      if (kw) {
        const hits = [];
        GUIDE_BOOK_DATA.forEach((v) => {
          (v.items || []).forEach((it) => {
            const hay = (v.vol + " " + it.title + " " + it.sub + " " + it.content).toLowerCase();
            if (hay.includes(kw)) {
              const idx = it.content.toLowerCase().indexOf(kw);
              let snip = it.content.replace(/\n+/g, " ");
              if (idx !== -1) {
                const start = Math.max(0, idx - 24);
                snip = (start > 0 ? "..." : "") + it.content.slice(start, idx + 64).replace(/\n+/g, " ") + "...";
              } else {
                snip = snip.slice(0, 72) + "...";
              }
              hits.push({ vol: v.vol, item: it, snip });
            }
          });
        });

        return hits.length
          ? '<div style="padding:8px 16px 2px;font-size:11.5px;color:#78716c;">搜索到 ' + hits.length + " 个相关章节</div>" +
            hits.map((h) => (
              '<div class="mp-card" data-guide-open="' + esc(h.item.id) + '" style="cursor:pointer;margin:8px 14px;display:flex;flex-direction:column;gap:5px;">' +
              '<div style="font-size:10.5px;color:#78716c;font-weight:600;">' + esc(h.vol) + "</div>" +
              '<div style="font-size:14px;font-weight:700;color:#18181b;display:flex;justify-content:space-between;align-items:center;"><span>' + esc(h.item.title) + "</span>" + ico("chevron", 15) + "</div>" +
              '<div style="font-size:11.5px;color:#57534e;">' + esc(h.item.sub) + "</div>" +
              '<div style="font-size:12px;color:#44403c;background:#f5f5f4;padding:6px 9px;border-radius:8px;margin-top:2px;line-height:1.5;">' + esc(h.snip) + "</div>" +
              "</div>"
            )).join("")
          : '<div class="mp-empty">未找到包含「' + esc(UI.guideSearchKw) + '」的章节，请尝试换个词（如：视野、UNO、撤回、短信、亲密付）</div>';
      }

      if (mode === "author") {
        return (
          '<div style="padding:14px;">' +
          '<div style="background:#fff;border-radius:16px;padding:20px 18px;border:1px solid #e7e5e4;box-shadow:0 4px 18px rgba(0,0,0,.04);overflow:hidden;">' +
          '<div style="display:flex;align-items:center;gap:8px;padding-bottom:12px;border-bottom:1px dashed #d6d3d1;margin-bottom:14px;">' +
          '<div style="width:32px;height:32px;border-radius:50%;background:#18181b;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + ico("spark", 16) + "</div>" +
          '<div><div style="font-weight:800;font-size:15px;color:#18181b;">作者的话</div><div style="font-size:11px;color:#78716c;">AUTHOR\'S NOTE</div></div>' +
          "</div>" +
          '<div style="font-size:13.5px;line-height:1.85;color:#292524;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-all;user-select:text;-webkit-user-select:text;">' + esc(GUIDE_AUTHOR_NOTE) + "</div>" +
          '<div style="margin-top:20px;padding-top:12px;border-top:1px solid #f5f5f4;text-align:center;">' +
          '<button class="mp-btn sm sec" id="mpGuideBackTocBtn">返回说明书目录</button>' +
          "</div></div></div>"
        );
      }

      if (mode === "article" && UI.guideItemId) {
        const flatList = [];
        GUIDE_BOOK_DATA.forEach((v) => {
          (v.items || []).forEach((it) => flatList.push({ vol: v.vol, item: it }));
        });
        const curIdx = flatList.findIndex((x) => x.item.id === UI.guideItemId);
        if (curIdx !== -1) {
          const cur = flatList[curIdx];
          const prev = curIdx > 0 ? flatList[curIdx - 1] : null;
          const next = curIdx < flatList.length - 1 ? flatList[curIdx + 1] : null;
          return (
            '<div style="padding:12px 14px 24px;">' +
            '<div style="background:#fff;border-radius:16px;padding:18px 16px;border:1px solid #e7e5e4;box-shadow:0 4px 18px rgba(0,0,0,.04);">' +
            '<div style="font-size:11px;font-weight:700;color:#78716c;letter-spacing:.5px;">' + esc(cur.vol) + "</div>" +
            '<div style="font-size:17px;font-weight:800;color:#18181b;margin-top:4px;line-height:1.35;">' + esc(cur.item.title) + "</div>" +
            '<div style="font-size:12px;color:#57534e;margin-top:4px;padding-bottom:12px;border-bottom:1px solid #f0f0f2;">' + esc(cur.item.sub) + "</div>" +
            '<div style="font-size:13.5px;line-height:1.82;color:#27272a;margin-top:14px;white-space:pre-wrap;user-select:text;-webkit-user-select:text;">' + esc(cur.item.content) + "</div>" +
            "</div>" +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;">' +
            (prev
              ? '<button class="mp-btn sm sec" style="flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;" data-guide-open="' + esc(prev.item.id) + '">← ' + esc(prev.item.title) + "</button>"
              : '<div style="flex:1;"></div>') +
            '<button class="mp-btn sm" id="mpGuideBackTocBtn" style="flex-shrink:0;">目录</button>' +
            (next
              ? '<button class="mp-btn sm sec" style="flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis;" data-guide-open="' + esc(next.item.id) + '">' + esc(next.item.title) + " →</button>"
              : '<div style="flex:1;"></div>') +
            "</div></div>"
          );
        }
      }

      const tocHtml = GUIDE_BOOK_DATA.map((v, vIdx) => {
        const isCoreVol = vIdx === 1;
        const rows = (v.items || []).map((it) => (
          '<div class="mp-cell" data-guide-open="' + esc(it.id) + '" style="cursor:pointer;padding:11px 14px;align-items:center;">' +
          '<div style="min-width:0;flex:1;">' +
          '<div style="font-weight:700;font-size:13.5px;color:#18181b;">' + esc(it.title) + "</div>" +
          '<div style="font-size:11.5px;color:#78716c;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(it.sub) + "</div>" +
          "</div>" +
          ico("chevron", 15) +
          "</div>"
        )).join("");

        return (
          '<div style="margin:12px 14px;background:#fff;border-radius:15px;overflow:hidden;border:' + (isCoreVol ? "1.5px solid #18181b" : "1px solid #e7e5e4") + ';box-shadow:0 2px 10px rgba(0,0,0,.03);">' +
          '<div style="padding:11px 14px;background:' + (isCoreVol ? "#18181b" : "#f5f5f4") + ";color:" + (isCoreVol ? "#fff" : "#18181b") + ';border-bottom:1px solid #e7e5e4;">' +
          '<div style="font-weight:800;font-size:14px;display:flex;justify-content:space-between;align-items:center;">' +
          '<span>' + esc(v.vol) + "</span>" +
          (isCoreVol ? '<span style="font-size:10px;background:#fde047;color:#18181b;padding:1px 6px;border-radius:4px;font-weight:800;">必读专题</span>' : "") +
          "</div>" +
          '<div style="font-size:11px;opacity:.8;margin-top:2px;">' + esc(v.desc) + "</div>" +
          "</div>" +
          rows +
          "</div>"
        );
      }).join("");

      return (
        '<div style="padding-bottom:18px;">' +
        '<div style="margin:12px 14px 4px;padding:14px 16px;border-radius:15px;background:linear-gradient(135deg,#27272a,#09090b);color:#fff;display:flex;justify-content:space-between;align-items:center;">' +
        '<div><div style="font-size:15px;font-weight:800;letter-spacing:.5px;">Meta 终端全息手册</div>' +
        '<div style="font-size:11.5px;opacity:.8;margin-top:3px;">点击下方章节阅读 · 右上角可搜索或看作者的话</div></div>' +
        ico("book", 26) +
        "</div>" +
        tocHtml +
        "</div>"
      );
    }

    function renderGuideApp() {
      const mode = UI.guideMode || "toc";
      const searchBarHtml = UI.guideShowSearch
        ? '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:6px;align-items:center;flex-shrink:0;">' +
          ico("search", 15) +
          '<input class="mp-input" id="mpGuideSearchInp" placeholder="搜索说明书关键词（如：UNO、撤回、查手机、虚拟号）..." value="' + esc(UI.guideSearchKw || "") + '" style="padding:6px 10px;">' +
          '<button class="mp-btn sm sec" id="mpGuideSearchClear" style="display:' + (UI.guideSearchKw ? "inline-block" : "none") + ';">清空</button>' +
          "</div>"
        : "";

      const rightBtns =
        '<button class="mp-iconbtn" id="mpGuideSearchTog" title="搜索说明书" style="color:' + (UI.guideShowSearch ? "#2563eb" : "#18181b") + ';">' + ico("search", 18) + "</button>" +
        '<button class="mp-iconbtn" id="mpGuideAuthorBtn" title="作者说明" style="color:' + (mode === "author" ? "#d97706" : "#18181b") + ';">' + ico("spark", 18) + "</button>";

      const leftBtn = (mode === "toc")
        ? '<button class="mp-iconbtn" data-go-home="1">' + ico("back", 22) + "</button>"
        : '<button class="mp-iconbtn" id="mpGuideBackToc">' + ico("back", 22) + "</button>";

      return (
        navHeader(leftBtn, "说明", mode === "author" ? "作者的话" : "", rightBtns) +
        searchBarHtml +
        '<div class="mp-scroll" id="mpGuideScrollBox" style="background:#fafaf9;">' +
        buildGuideScrollHtml() +
        "</div>"
      );
    }

    function renderChatView() {
      const conv = getConvMeta(UI.activeConvId);
      if (!conv) { UI.view = "app_chat"; return renderMessagesTab(); }
      if (C.unread[conv.id]) {
        C.unread[conv.id] = 0;
        saveChatState();
      }
      const ctObj = C.contacts.find((c) => c.id === conv.id);
      const grpObj = C.groups.find((g) => g.id === conv.id);
      const msgs = C.messages[conv.id] || [];
      const sp = C.sprites[conv.id] || { status: "none", style: "mono_ink", customImg: "", x: 260, y: 260 };
      const bigTitle = displayTitleName(conv);
      const smallReal = displaySubRealName(conv);
      const uName = getUserDisplayName();
      const isUserMutedInGroup = conv.isGroup && (conv.muted || []).includes(uName);
      const isDeletedFriend = !conv.isGroup && ctObj && (ctObj.deletedByUser || ctObj.deletedByAI);

      const ap = G.appearance || {};
      const isNightChat = ap.chatTheme === "night";
      const customBgUrl = (ctObj && ctObj.chatBg) ? ctObj.chatBg : (ap.chatBgUrl || "");
      let chatAreaStyle = isNightChat ? "background:#121216;color:#f4f4f6;" : "background:#f4f4f6;";
      if (customBgUrl) {
        chatAreaStyle = "background:url('" + esc(customBgUrl) + "') center/cover no-repeat;";
      }
      if (ap.chatFontFamily && ap.chatFontFamily.trim()) {
        chatAreaStyle += "font-family:" + esc(ap.chatFontFamily.trim()) + ",sans-serif;";
      }

      let spriteBanner = "";
      if (!conv.isGroup) {
        if (sp.status === "pending_user") {
          spriteBanner =
            '<div style="padding:8px 12px;background:#f4f4f5;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#18181b;flex-shrink:0;">' +
            '<span>对方邀请开启聊天小精灵</span><div style="display:flex;gap:6px;"><button class="mp-btn sm" data-sp-act="accept">接受</button><button class="mp-btn sm sec" data-sp-act="cancel">拒绝</button></div></div>';
        } else if (sp.status === "pending_ai") {
          spriteBanner =
            '<div style="padding:7px 12px;background:#f4f4f5;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#71717a;flex-shrink:0;">' +
            '<span>已发送小精灵邀请</span><button class="mp-btn sm sec" data-sp-act="cancel">撤回</button></div>';
        }
      }

      let annBar = "";
      if (conv.isGroup && conv.announcement) {
        const exp = !!UI.annExpanded[conv.id];
        annBar =
          '<div class="mp-ann-bar" data-tog-ann="' + esc(conv.id) + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:600;"><span>群公告</span><span style="font-size:10.5px;color:#71717a;">' + (exp ? "收起" : "展开") + "</span></div>" +
          '<div style="margin-top:3px;color:#52525b;' + (exp ? "white-space:pre-wrap;" : "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;") + '">' + esc(conv.announcement) + "</div></div>";
      }

      let unoBar = "";
      if (conv.isGroup && C.unoGames && C.unoGames[conv.id]) {
        const ug = C.unoGames[conv.id];
        const modeTag = ug.ruleMode === "stack" ? "民间叠加版" : "官方标准版";
        if (ug.status === "inviting") {
          const joined = ug.players.includes(uName);
          unoBar =
            '<div class="mp-uno-bar">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span><b>UNO [' + modeTag + ']</b> · 已加入(' + ug.players.length + '人)：' + esc(ug.players.join("、")) + "</span>" +
            '<div style="display:flex;gap:4px;">' +
            (!joined ? '<button class="mp-btn sm" style="padding:3px 8px;font-size:11px;background:#22c55e;" id="mpUnoJoinBtn">加入</button>' : "") +
            '<button class="mp-btn sm" style="padding:3px 8px;font-size:11px;background:#eab308;color:#18181b;" id="mpUnoStartBtn">发牌开局</button>' +
            '<button class="mp-btn sm sec" style="padding:3px 7px;font-size:11px;" id="mpUnoQuitBtn">取消</button>' +
            "</div></div></div>";
        } else if (ug.status === "playing") {
          const myHand = ug.hands[uName] || [];
          const curTurn = ug.players[ug.turnIndex] || ug.players[0];
          const isMyTurn = curTurn === uName;
          const stackBadge = (ug.ruleMode === "stack" && ug.drawStack > 0) ? ' · <b style="color:#f87171;">罚牌池+' + ug.drawStack + "</b>" : "";
          const cardBtns = myHand.map((c) => {
            const bg = c.startsWith("红") ? "#dc2626" : c.startsWith("黄") ? "#ca8a04" : c.startsWith("蓝") ? "#2563eb" : c.startsWith("绿") ? "#16a34a" : "#52525b";
            const playable = canPlayUnoCard(c, ug.topCard, ug.ruleMode, ug.drawStack || 0);
            return '<span class="mp-uno-card" data-play-uno="' + esc(c) + '" style="background:' + bg + ";opacity:" + (playable ? "1" : "0.55") + ';">' + esc(c) + "</span>";
          }).join("");
          unoBar =
            '<div class="mp-uno-bar">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
            '<span>[' + modeTag + '] 顶牌：<b style="color:#fde047;">【' + esc(ug.topCard) + '】</b>' + stackBadge + ' · 轮到：<b style="color:#4ade80;">' + esc(curTurn) + (isMyTurn ? "(你)" : "") + '</b></span>' +
            '<div style="display:flex;gap:4px;">' +
            '<button class="mp-btn sm" style="padding:2px 7px;font-size:10.5px;background:#3b82f6;" id="mpUnoDrawBtn">' + (ug.ruleMode === "stack" && ug.drawStack > 0 ? "认罚摸" + ug.drawStack + "张" : "摸牌") + "</button>" +
            '<button class="mp-btn sm danger" style="padding:2px 7px;font-size:10.5px;" id="mpUnoQuitBtn">结束</button>' +
            "</div></div>" +
            (ug.players.includes(uName)
              ? '<div style="font-size:11px;margin-top:2px;">手牌(' + myHand.length + ")：" + (cardBtns || "无") + "</div>"
              : '<div style="font-size:11px;opacity:.8;">余牌：' + ug.players.map((p) => p + "(" + ((ug.hands[p] && ug.hands[p].length) || 0) + "张)").join("、") + "</div>") +
            "</div>";
        }
      }

      const msgsHtml = msgs.map((m) => {
        if (m.role === "sys") {
          return '<div class="mp-msg-row sys"><div class="mp-msg-sys">' + esc(m.c) + "</div></div>";
        }
        if (m.recalled) {
          const who = m.role === "user" ? "你" : displayNameByRaw(m.sender || bigTitle);
          const opened = !!UI.openRecalls[m.id];
          return (
            '<div class="mp-msg-row sys"><div class="mp-msg-sys" data-peek-recall="' + esc(m.id) + '">' +
            esc(who) + "撤回了一条消息（点击查看）" +
            (opened ? '<div style="margin-top:4px;color:#18181b;background:#fff;padding:4px 8px;border-radius:6px;">原内容：' + esc(m.c) + "</div>" : "") +
            "</div></div>"
          );
        }
        const cls = m.role === "user" ? "u" : "a";
        const senderNm = m.role === "user" ? uName : (m.sender || "");
        const senderShow = m.role === "user" ? uName : displayNameByRaw(senderNm);
        const sender = conv.isGroup
          ? '<div class="mp-msg-sender">' + renderGroupUnifiedBadge(grpObj, senderNm) + '<span>' + esc(senderShow) + "</span></div>"
          : "";
        const quoteBlock = m.quote && m.quote.c
          ? '<div class="mp-quote-in">' + esc((m.quote.sender ? displayNameByRaw(m.quote.sender) + "：" : "") + m.quote.c) + "</div>"
          : "";
        let body = "";
        const bubNightStyle = isNightChat && cls === "a" ? ' style="background:#27272a;color:#f4f4f6;border-color:#3f3f46;"' : "";
        if ((m.t === "sticker" || m.t === "photo") && m.src) {
          body = '<img class="mp-msg-img" data-dbl-quote="' + esc(m.id) + '" src="' + esc(m.src) + '" alt="' + esc(m.c) + '">';
        } else if (m.t === "rps" || m.t === "dice") {
          const parts = String(m.c || "").split(" ");
          const bigEmoji = parts[0] || "";
          const lblTxt = parts.slice(1).join(" ") || m.c;
          body =
            '<div class="mp-game-bub" data-dbl-quote="' + esc(m.id) + '">' +
            '<div style="font-size:24px;font-weight:700;line-height:1.1;">' + esc(bigEmoji) + "</div>" +
            '<div style="font-size:11px;font-weight:700;color:#3f3f46;">' + esc(m.t === "rps" ? "猜拳 · " + lblTxt : "骰子 · " + lblTxt) + "</div></div>";
        } else if (m.t === "voice") {
          const dur = m.dur || Math.max(2, Math.min(30, Math.ceil((m.c || "").length / 3)));
          const showTxt = !!UI.openVoices[m.id];
          body =
            '<div><div class="mp-voice-bar" data-tog-voice="' + esc(m.id) + '" data-dbl-quote="' + esc(m.id) + '"' + bubNightStyle + '>' +
            ico("wave", 16) + "<span>" + dur + "s</span></div>" +
            (showTxt ? '<div class="mp-voice-txt">' + esc(m.c) + "</div>" : "") + "</div>";
        } else if (m.t === "image" || m.t === "video") {
          const isVid = m.t === "video";
          const flipped = !!UI.flippedMedia[m.id];
          body =
            '<div class="mp-media-card' + (isVid ? " video" : "") + (flipped ? " flipped" : "") + '" data-flip-media="' + esc(m.id) + '" data-dbl-quote="' + esc(m.id) + '">' +
            (flipped
              ? '<div style="font-size:10px;opacity:.65;">' + (isVid ? "VIDEO DESCRIPTION" : "IMAGE DESCRIPTION") + '</div><div style="font-size:12.5px;line-height:1.5;">' + esc(m.c) + "</div>"
              : ico(isVid ? "video" : "image", 24) + '<div style="font-size:12px;font-weight:600;">' + (isVid ? "视频 · 点击查看描述" : "图片 · 点击翻转查看") + "</div>") +
            "</div>";
        } else if (m.t === "file") {
          body =
            '<div class="mp-file-card" data-open-file="' + esc(m.id) + '" data-dbl-quote="' + esc(m.id) + '">' +
            '<div class="mp-file-ico">' + ico("file", 20) + "</div>" +
            '<div style="min-width:0;flex:1;"><div style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(m.fileName || "未命名文件") + '</div><div style="font-size:11px;color:#71717a;margin-top:2px;">' + esc(m.fileSize || "文件包") + " · 点击查看</div></div></div>";
        } else if (m.t === "transfer") {
          const st = m.status || "pending";
          const targetInfo = m.targetReceiver ? "转给 " + m.targetReceiver : "Meta 转账";
          const stTxt = st === "accepted" ? "已收款" : st === "refunded" ? "已退回" : (m.role === "user" ? "待收款" : "点击收款/退回");
          body =
            '<div class="mp-transfer-card' + (st !== "pending" ? " done" : "") + '" data-click-transfer="' + esc(m.id) + '" data-dbl-quote="' + esc(m.id) + '">' +
            '<div class="mp-transfer-top">' + ico("transfer", 22) + '<div><div style="font-size:15px;font-weight:700;">￥' + esc(m.amount || "0.00") + '</div><div style="font-size:11px;opacity:.92;">' + esc(m.c || "转账") + "</div></div></div>" +
            '<div class="mp-transfer-bot"><span>' + esc(targetInfo) + "</span><span>" + stTxt + "</span></div></div>";
        } else if (m.t === "redpacket") {
          const claims = Array.isArray(m.rpClaims) ? m.rpClaims : [];
          const cnt = Math.max(1, parseInt(m.rpCount, 10) || 1);
          const isDone = claims.length >= cnt || m.status === "accepted";
          const myClaimed = claims.some((x) => x.name === uName);
          const modeLbl = conv.isGroup ? (m.rpMode === "fixed" ? "普通红包" : "拼手气红包") : "专属红包";
          const stLbl = myClaimed ? "已领取 (" + claims.length + "/" + cnt + ")" : isDone ? "已领完 (" + cnt + "/" + cnt + ")" : "点击拆红包 (" + claims.length + "/" + cnt + ")";
          body =
            '<div class="mp-rp-card' + (isDone || myClaimed ? " done" : "") + '" data-click-rp="' + esc(m.id) + '" data-dbl-quote="' + esc(m.id) + '">' +
            '<div class="mp-rp-top"><div class="mp-rp-ico">￥</div><div style="min-width:0;flex:1;"><div style="font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(m.c || "恭喜发财，大吉大利") + '</div><div style="font-size:11px;opacity:.9;margin-top:2px;">' + stLbl + "</div></div></div>" +
            '<div class="mp-rp-bot"><span>' + modeLbl + '</span><span>￥' + esc(m.amount || "0.00") + "</span></div></div>";
        } else if (m.t === "intimate_invite") {
          const st = m.status || "pending";
          body =
            '<div class="mp-inspect-card" style="background:#fff;color:#18181b;border:1.5px solid #18181b;">' +
            '<div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;">' + ico("heart", 16) + "<span>亲密付绑定邀请</span></div>" +
            '<div style="font-size:12px;color:#3f3f46;">' + esc(m.c) + "</div>" +
            (st === "accepted"
              ? '<div style="font-size:11px;color:#15803d;font-weight:600;text-align:center;">双方已绑定亲密付</div>'
              : st === "rejected"
              ? '<div style="font-size:11px;color:#dc2626;text-align:center;">已拒绝</div>'
              : m.role === "user"
              ? '<div style="font-size:11px;color:#71717a;text-align:center;">等待对方回应...</div>'
              : '<div style="display:flex;gap:6px;"><button class="mp-btn sm" style="flex:1;" data-chat-ip-act="accept:' + esc(m.id) + '">同意绑定</button><button class="mp-btn sm sec" style="flex:1;" data-chat-ip-act="reject:' + esc(m.id) + '">拒绝</button></div>') +
            "</div>";
        } else if (m.t === "inspect_char_invite") {
          body =
            '<div class="mp-inspect-card" data-open-char-phone="' + esc(m.id) + '">' +
            '<div style="display:flex;align-items:center;gap:8px;">' + ico("video", 18) + '<span style="font-weight:700;font-size:13px;">录屏视频通话邀请</span></div>' +
            '<div style="font-size:11.5px;opacity:.88;line-height:1.4;">' + esc(m.c) + "</div>" +
            '<div style="font-size:10.5px;padding-top:6px;border-top:1px solid rgba(255,255,255,.15);text-align:center;font-weight:600;">' + (m.accepted ? "点击再次翻看 TA 的手机" : "点击接受并全屏查看") + "</div></div>";
        } else if (m.t === "novel_share") {
          body =
            '<div class="mp-shop-card" data-dbl-quote="' + esc(m.id) + '" style="border-color:#18181b;">' +
            '<div style="padding:6px 11px;background:#18181b;color:#fff;font-size:10.5px;font-weight:700;display:flex;justify-content:space-between;align-items:center;"><span style="display:inline-flex;align-items:center;gap:4px;">' + ico("novel", 12) + "<span>小说 · " + esc(m.novelScopeLabel || "分享") + '</span></span><span>' + esc(m.novelAuthor || "") + "</span></div>" +
            '<div style="padding:10px 11px;">' +
            '<div style="font-weight:800;font-size:13.5px;color:#18181b;margin-bottom:4px;">《' + esc(m.novelTitle || "未命名") + "》</div>" +
            '<div style="font-size:12px;color:#3f3f46;line-height:1.55;max-height:120px;overflow-y:auto;white-space:pre-wrap;">' + esc(m.novelContent || "") + "</div>" +
            "</div></div>";
        } else if (m.t === "x_share") {
          body =
            '<div class="mp-shop-card" data-dbl-quote="' + esc(m.id) + '" style="border-color:#18181b;">' +
            '<div style="padding:6px 11px;background:#09090b;color:#fff;font-size:10.5px;font-weight:700;display:flex;justify-content:space-between;align-items:center;"><span style="display:inline-flex;align-items:center;gap:4px;">' + ico("x_logo", 12) + "<span>X · " + (m.xShareType === "comment" ? "评论分享" : "推文分享") + '</span></span><span>@' + esc(m.xAuthor || "user") + "</span></div>" +
            '<div style="padding:10px 11px;">' +
            '<div style="font-size:12.5px;color:#18181b;line-height:1.5;max-height:110px;overflow-y:auto;white-space:pre-wrap;">' + esc(m.xContent || "") + "</div>" +
            (m.xSubNote ? '<div style="font-size:10.5px;color:#71717a;margin-top:6px;padding-top:5px;border-top:1px solid #f4f4f5;">' + esc(m.xSubNote) + "</div>" : "") +
            "</div></div>";
        } else if (m.t === "shop_share") {
          body =
            '<div class="mp-shop-card" data-dbl-quote="' + esc(m.id) + '">' +
            '<div style="padding:6px 11px;background:#18181b;color:#fff;font-size:10.5px;font-weight:700;display:flex;justify-content:space-between;"><span>' + esc(m.shopPlatform || "购物分享") + '</span><span>商品卡片</span></div>' +
            '<div style="padding:10px 11px;">' +
            '<div style="font-weight:700;font-size:13.5px;color:#18181b;">' + esc(m.shopTitle || "商品") + "</div>" +
            '<div style="color:#dc2626;font-weight:800;font-size:14px;margin-top:3px;">￥' + esc(m.amount || "0.00") + "</div>" +
            '<div style="font-size:11px;color:#71717a;margin-top:4px;line-height:1.4;">' + esc(m.shopDesc || "") + "</div>" +
            "</div></div>";
        } else if (m.t === "shop_pay_req") {
          const st = m.status || "pending";
          const stTxt = st === "accepted" ? "已代付成功" : st === "rejected" ? "已拒绝代付" : "待对方付款";
          body =
            '<div class="mp-shop-card payreq" data-dbl-quote="' + esc(m.id) + '">' +
            '<div style="padding:6px 11px;background:#f97316;color:#fff;font-size:10.5px;font-weight:700;display:flex;justify-content:space-between;"><span>' + esc(m.shopPlatform || "商城") + ' · 找人代付</span><span>' + stTxt + "</span></div>" +
            '<div style="padding:10px 11px;">' +
            '<div style="font-weight:700;font-size:13px;color:#18181b;">请帮我付款：《' + esc(m.shopTitle || "商品") + "》</div>" +
            '<div style="color:#ea580c;font-weight:800;font-size:15px;margin-top:4px;">代付金额：￥' + esc(m.amount || "0.00") + "</div>" +
            '<div style="font-size:11px;color:#71717a;margin-top:3px;">' + esc(m.shopDesc || "") + "</div>" +
            "</div></div>";
        } else if (m.t === "inspect_user_req") {
          body =
            '<div class="mp-inspect-card" style="background:#fff;color:#18181b;border:1.5px solid #18181b;">' +
            '<div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;">' + ico("phone", 17) + "<span>对方请求检查你的手机</span></div>" +
            '<div style="font-size:12px;color:#3f3f46;">' + esc(m.c) + "</div>" +
            (m.accepted
              ? '<div style="font-size:11px;color:#71717a;text-align:center;">已同意检查</div>'
              : '<div style="display:flex;gap:6px;"><button class="mp-btn sm" style="flex:1;" data-user-phone-req="accept:' + esc(m.id) + '">同意检查</button><button class="mp-btn sm sec" style="flex:1;" data-user-phone-req="reject:' + esc(m.id) + '">拒绝</button></div>') +
            "</div>";
        } else {
          body = '<div class="mp-bub" data-dbl-quote="' + esc(m.id) + '"' + bubNightStyle + ">" + quoteBlock + esc(m.c).replace(/\n/g, "<br>") + "</div>";
        }

        const bangHtml = (!conv.isGroup && m.blocked && m.role === "user") ? '<span class="mp-bang" title="拉黑期间消息">!</span>' : "";
        const lineHtml = cls === "u"
          ? '<div class="mp-msg-line" data-msg-hold="' + esc(m.id) + '">' + bangHtml + body + "</div>"
          : '<div class="mp-msg-line" data-msg-hold="' + esc(m.id) + '">' + body + bangHtml + "</div>";

        const showActs = UI.activeActionMsgId === m.id;
        return (
          '<div class="mp-msg-row ' + cls + '">' + sender + lineHtml +
          '<div class="mp-msg-meta"><span>' + esc(m.ts) + "</span>" +
          (showActs
            ? '<span class="mp-msg-act-bar" style="display:inline-flex;gap:8px;background:#18181b;color:#fff;padding:2px 8px;border-radius:999px;">' +
              (m.t === "text" ? '<button class="mp-msg-act" style="color:#fff;" data-edit-msg="' + esc(m.id) + '">编辑</button>' : "") +
              '<button class="mp-msg-act" style="color:#fde047;" data-recall-msg="' + esc(m.id) + '">撤回</button>' +
              '<button class="mp-msg-act" style="color:#fca5a5;" data-del-msg="' + esc(m.id) + '">清除</button></span>'
            : "") +
          "</div></div>"
        );
      }).join("");

      const streamBubs = Array.isArray(UI.streamBubbles) ? UI.streamBubbles : [];
      const bNightStyle = isNightChat ? ' style="background:#27272a;color:#f4f4f6;border-color:#3f3f46;"' : "";
      const typingHtml = (UI.busy && !UI.busyIsSms && UI.busyConvId === conv.id)
        ? '<div id="mpStreamLiveWrap" style="display:flex;flex-direction:column;gap:8px;width:100%;">' +
          (streamBubs.length
            ? streamBubs.map((bTxt) => '<div class="mp-msg-row a"><div class="mp-bub"' + bNightStyle + ">" + esc(bTxt).replace(/\n/g, "<br>") + "</div></div>").join("")
            : '<div class="mp-msg-row a"><div class="mp-bub" style="color:#a1a1aa;">对方正在输入...</div></div>') +
          "</div>"
        : "";

      let spriteHtml = "";
      if (sp.status === "active") {
        const stObj = SPRITE_STYLES.find((s) => s.id === sp.style) || SPRITE_STYLES[0];
        const inner = sp.customImg ? '<img src="' + esc(sp.customImg) + '">' : ico("spark", 22);
        spriteHtml = '<div class="mp-sprite-float" id="mpSpriteFloat" style="z-index:30;left:' + (sp.x || 260) + "px;top:" + (sp.y || 240) + "px;background:" + stObj.bg + ";border:2px solid " + stObj.ring + ';">' + inner + "</div>";
      }

      let drawerHtml = "";
      if (UI.chatDrawer === "sticker") {
        const userPack = getUserStickerPack();
        const stkItems = (userPack && userPack.items) || [];
        const selMap = UI.stkSelected || {};
        const selCount = stkItems.filter((s) => selMap[s.id]).length;
        const grid = stkItems.length
          ? stkItems.map((s) => {
              const isSel = !!selMap[s.id];
              return (
                '<div class="mp-stk-item" data-stk-card="' + esc(userPack.id) + ':' + esc(s.id) + '" data-send-stk="' + esc(s.id) + '">' +
                '<div class="mp-stk-img" style="' + (UI.stickerEdit && isSel ? 'border:2px solid #dc2626;background:#fef2f2;' : '') + '"><img src="' + esc(s.src) + '"></div>' +
                (UI.stickerEdit
                  ? '<button class="mp-stk-edit" data-edit-stk-item="' + esc(userPack.id) + ':' + esc(s.id) + '">✎</button>' +
                    '<button class="mp-stk-del" data-del-stk-item="' + esc(userPack.id) + ':' + esc(s.id) + '">×</button>' +
                    '<div style="position:absolute;bottom:18px;right:6px;width:15px;height:15px;border-radius:50%;background:' + (isSel ? '#dc2626' : 'rgba(0,0,0,.35)') + ';color:#fff;font-size:9px;display:flex;align-items:center;justify-content:center;pointer-events:none;border:1.5px solid #fff;">' + (isSel ? '✓' : '') + '</div>'
                  : '') +
                '<div style="font-size:10px;color:#52525b;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(s.name) + '</div></div>'
              );
            }).join("")
          : '<div class="mp-stk-empty">暂无表情包</div>';

        const topBar = UI.stickerEdit
          ? '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #ececef;">' +
            '<span style="font-size:11.5px;font-weight:700;color:#18181b;">已选 ' + selCount + ' 项</span>' +
            '<div style="display:flex;gap:5px;">' +
            '<button class="mp-btn sm sec" data-stk-sel-all="' + esc(userPack.id) + '" style="padding:4px 8px;">全选</button>' +
            '<button class="mp-btn sm danger" data-stk-batch-del="' + esc(userPack.id) + '" style="padding:4px 8px;">批量删(' + selCount + ')</button>' +
            '<button class="mp-btn sm" id="mpStkDoneEdit" style="padding:4px 8px;">完成</button>' +
            '</div></div>'
          : '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #ececef;">' +
            '<div style="display:flex;gap:6px;">' +
            '<button class="mp-btn sm sec" id="mpSendRandomRps" style="padding:5px 9px;">猜拳</button>' +
            '<button class="mp-btn sm sec" id="mpSendRandomDice" style="padding:5px 9px;">骰子</button>' +
            '</div>' +
            '<div style="display:flex;gap:4px;">' +
            '<button class="mp-btn sm sec" data-batch-to-spack="' + esc(userPack.id) + '" style="padding:4px 8px;">批量</button>' +
            '<button class="mp-btn sm" data-add-to-spack="' + esc(userPack.id) + '" style="padding:4px 8px;">+添加</button>' +
            '</div></div>';

        drawerHtml = '<div class="mp-drawer">' + topBar + '<div class="mp-stk-grid">' + grid + '</div></div>';
      } else if (UI.chatDrawer === "plus") {
        drawerHtml =
          '<div class="mp-drawer"><div class="mp-plus-grid">' +
          '<label class="mp-plus-item"><div class="mp-plus-box">' + ico("image", 20) + '</div><span>相册</span><input type="file" id="mpChatImgUp" accept="image/*" style="display:none;"></label>' +
          '<div class="mp-plus-item" data-open-modal="redpacket_form"><div class="mp-plus-box" style="color:#dc2626;">' + ico("redpacket", 20) + "</div><span>红包</span></div>" +
          '<div class="mp-plus-item" data-open-modal="transfer_form"><div class="mp-plus-box">' + ico("transfer", 20) + "</div><span>转账</span></div>" +
          (!conv.isGroup ? '<div class="mp-plus-item" id="mpSendIntimateCardBtn"><div class="mp-plus-box">' + ico("heart", 20) + "</div><span>亲密付邀请</span></div>" : "") +
          (conv.isGroup ? '<div class="mp-plus-item" id="mpLaunchUnoBtn"><div class="mp-plus-box" style="color:#d97706;">' + ico("cards", 20) + "</div><span>UNO牌局</span></div>" : "") +
          '<div class="mp-plus-item" data-open-modal="img_card"><div class="mp-plus-box">' + ico("video", 20) + "</div><span>图/视卡</span></div>" +
          '<label class="mp-plus-item"><div class="mp-plus-box">' + ico("file", 20) + '</div><span>文件包</span><input type="file" id="mpChatFileUp" accept="*/*" style="display:none;"></label>' +
          (!conv.isGroup ? '<div class="mp-plus-item" id="mpReqInspectCharPhone"><div class="mp-plus-box">' + ico("phone", 20) + "</div><span>查手机</span></div>" : "") +
          '<div class="mp-plus-item" id="mpGhostModeBtn"><div class="mp-plus-box" style="background:' + (UI.ghostMode ? "#18181b" : "#fff") + ";color:" + (UI.ghostMode ? "#fff" : "#18181b") + ';">' + ico("ghost", 20) + "</div><span>鬼发信</span></div>" +
          "</div></div>";
      }

      let ghostBarHtml = "";
      if (UI.ghostMode) {
        if (conv.isGroup) {
          const mems = conv.members || [];
          if (!UI.ghostSender || !mems.includes(UI.ghostSender)) UI.ghostSender = mems[0] || "群成员";
          const opts = mems.map((m) => '<option value="' + esc(m) + '"' + (UI.ghostSender === m ? " selected" : "") + ">操控：" + esc(m) + " 的手机</option>").join("");
          ghostBarHtml =
            '<div class="mp-quote-bar" style="background:#27272a;color:#fff;border-top:1px solid #3f3f46;">' +
            '<div style="display:flex;align-items:center;gap:6px;">' + ico("ghost", 15) + '<span><b>鬼发信中</b></span><select class="mp-select" id="mpGhostMemberSel" style="width:auto;padding:2px 8px;font-size:11.5px;height:24px;">' + opts + "</select></div>" +
            '<button class="mp-msg-act" style="color:#d4d4d8;font-weight:700;" id="mpExitGhostBtn">退出</button></div>';
        } else {
          UI.ghostSender = conv.name;
          ghostBarHtml =
            '<div class="mp-quote-bar" style="background:#27272a;color:#fff;border-top:1px solid #3f3f46;">' +
            '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("ghost", 15) + '<b>鬼发信状态</b> · 正在操控「' + esc(displayTitleName(conv)) + '」的手机</span>' +
            '<button class="mp-msg-act" style="color:#d4d4d8;font-weight:700;" id="mpExitGhostBtn">退出</button></div>';
        }
      }

      const quoteBarHtml = UI.quoteMsg
        ? '<div class="mp-quote-bar"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">引用 ' + esc(UI.quoteMsg.sender || "") + "：" + esc(UI.quoteMsg.c) + '</span><button class="mp-msg-act" id="mpCancelQuote">取消</button></div>'
        : "";

      const isBlockedAny = !conv.isGroup && ctObj && (ctObj.blockedByUser || ctObj.blockedByAI);
      const blockBannerHtml = isBlockedAny
        ? '<div style="padding:6px 12px;background:#fee2e2;color:#b91c1c;font-size:11.5px;font-weight:600;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">' +
          '<span>! ' + (ctObj.blockedByAI ? "对方已将你拉黑" : "你已将该角色拉黑") + "</span>" +
          '<button class="mp-msg-act" style="color:#b91c1c;font-weight:700;text-decoration:underline;" data-open-contact="' + esc(conv.id) + '">管理</button></div>'
        : "";

      const bottomBar = conv.observerOnly
        ? '<div class="mp-obs-bar"><span>' + ico("eye", 14) + ' 旁观群聊模式（无法发言）</span><button class="mp-btn sm" id="mpObsRefresh"' + (UI.busy ? " disabled" : "") + ">刷新群动态</button></div>"
        : isUserMutedInGroup && !UI.ghostMode
        ? '<div class="mp-obs-bar" style="background:#fee2e2;color:#b91c1c;"><span>你在群内已被禁言</span><button class="mp-btn sm danger" id="mpObsRefresh"' + (UI.busy ? " disabled" : "") + ">看群友发言</button></div>"
        : isDeletedFriend && !UI.ghostMode
        ? '<div class="mp-inputbar" style="' + (isNightChat ? "background:#18181b;border-color:#27272a;" : "") + '">' +
          '<input class="mp-field" disabled value="已非好友，不可直接对话（点右侧发送可触发对方反应）" style="background:#e4e4e7;color:#71717a;">' +
          '<button class="mp-btn sm sec" id="mpReApplyFriendInChat">申请加回</button>' +
          '<button class="mp-sendbtn" id="mpChatSend" title="触发对方反应（对方可发好友申请或发短信）">' + ico("send", 14) + "</button></div>"
        : ghostBarHtml + quoteBarHtml + drawerHtml +
          '<div class="mp-inputbar" style="' + (isNightChat ? "background:#18181b;border-color:#27272a;" : "") + '">' +
          (UI.ghostMode ? '<span style="font-size:11px;font-weight:700;color:#fff;background:#18181b;padding:4px 8px;border-radius:8px;flex-shrink:0;display:inline-flex;align-items:center;gap:4px;">' + ico("ghost", 13) + "鬼发信</span>" : '<button class="mp-iconbtn" id="mpVoiceToggle" style="color:' + (UI.voiceMode ? "#dc2626" : "#71717a") + ';">' + ico("mic", 18) + "</button>") +
          '<textarea class="mp-field" id="mpChatField" rows="1" style="' + (isNightChat ? "background:#27272a;color:#fff;border-color:#3f3f46;" : "") + '" placeholder="' + (UI.ghostMode ? ("以 " + (UI.ghostSender || conv.name) + " 的手机发送消息...") : UI.voiceMode ? "输入语音文字..." : isBlockedAny ? "处于拉黑状态（发送消息将显示红叹号 !）" : "发消息（空发触发回复）") + '"></textarea>' +
          '<button class="mp-iconbtn" id="mpStkToggle" style="color:' + (UI.chatDrawer === "sticker" ? "#18181b" : "#71717a") + ';">' + ico("smile", 19) + "</button>" +
          '<button class="mp-iconbtn" id="mpPlusToggle" style="color:' + (UI.chatDrawer === "plus" ? "#18181b" : "#71717a") + ';">' + ico("plus", 20) + "</button>" +
          '<button class="mp-sendbtn" id="mpChatSend" title="' + (UI.busy ? "点击终止生成" : "发送") + '" style="' + (UI.busy ? "background:#000000;" : UI.ghostMode ? "background:#7c3aed;" : "") + '">' + (UI.busy ? '<span style="width:10px;height:10px;background:#fff;border-radius:2px;display:inline-block;"></span>' : ico("send", 14)) + "</button></div>";
      const gLvObj = grpObj ? calcGroupTotalLevel(grpObj) : null;
      const subText = conv.isGroup
        ? "共 " + getGroupTotalCount(conv) + " 人" + (grpObj && grpObj.enableLevels ? " · 群等级 LV" + gLvObj.lv : "")
        : (smallReal ? smallReal + " · " : "") + (isDeletedFriend ? "非好友状态" : conv.blockedByAI ? "对方已拉黑你" : conv.blockedByUser ? "已拉黑对方" : (conv.onlineStatus || "在线"));

      const titleClickAttr = conv.isGroup ? 'data-open-group="' + esc(conv.id) + '"' : 'data-open-contact="' + esc(conv.id) + '"';

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>",
          bigTitle,
          subText,
          '<button class="mp-iconbtn" data-open-star="' + esc(conv.id) + '">' + ico("spark", 18) + "</button>" +
          '<button class="mp-iconbtn" data-open-floor="' + esc(conv.id) + '">' + ico("layers", 18) + "</button>",
          titleClickAttr
        ) +
        blockBannerHtml +
        annBar +
        unoBar +
        spriteBanner +
        '<div class="mp-chat-msgs" id="mpChatMsgs" style="' + chatAreaStyle + '">' + (msgsHtml || '<div class="mp-empty">暂无对话</div>') + typingHtml + "</div>" +
        spriteHtml +
        bottomBar
      );
    }

        function renderInspectAIPhoneView() {
      const st = UI.inspectState;
      const ct = C.contacts.find((c) => c.id === st.charId) || { name: "角色" };
      const data = (C.inspectPhones && C.inspectPhones[st.charId]) || {};
      const app = st.app || "home";

      const topBar = navHeader(
        '<button class="mp-iconbtn" id="mpInspBackBtn">' + ico("back", 22) + "</button>",
        displayTitleName(ct) + " 的手机",
        app === "home" ? "录屏共享中" : app.toUpperCase(),
        '<button class="mp-btn sm sec" id="mpInspMinBtn" style="font-size:11px;padding:4px 8px;">缩小</button>'
      );

      const floatToast = st.floatingToast
        ? '<div style="margin:8px 14px 0;padding:9px 12px;background:#18181b;color:#fff;border-radius:14px;font-size:12px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 6px 16px rgba(0,0,0,.18);">' +
          '<span>' + esc(displayTitleName(ct)) + "：" + esc(st.floatingToast) + '</span><button class="mp-msg-act" style="color:#a1a1aa;" id="mpCloseInspToast">×</button></div>'
        : "";

      let body = "";
      if (app === "home") {
        const apps = [
          { k: "chat", n: "聊天", ic: "msg" },
          { k: "novel", n: "小说", ic: "book" },
          { k: "browser", n: "浏览器", ic: "compass" },
          { k: "games", n: "游戏", ic: "trophy" },
          { k: "taobao", n: "淘宝", ic: "cart" },
          { k: "video", n: "视频", ic: "video" },
          { k: "x_app", n: "X", ic: "spark" },
          { k: "memo", n: "备忘录", ic: "memo" },
          { k: "settings", n: "屏幕时长", ic: "settings" }
        ];
        body =
          '<div class="mp-card" style="background:#18181b;color:#fff;">' +
          '<div style="font-size:11px;opacity:.75;">屏幕使用时间统计</div>' +
          '<div style="font-size:14px;font-weight:700;margin-top:4px;">' + esc(data.screen_time || "今日使用 5小时18分") + "</div></div>" +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px 12px;padding:16px 18px;">' +
          apps.map((a) => (
            '<div class="mp-app" data-insp-app="' + a.k + '">' +
            '<div class="mp-app-ico" style="background:#18181b;color:#fff;width:54px;height:54px;border-radius:16px;">' + ico(a.ic, 23) + "</div>" +
            '<div class="mp-app-lbl" style="color:#18181b;font-weight:600;">' + a.n + "</div></div>"
          )).join("") +
          "</div>";
      } else if (app === "chat") {
        const chats = Array.isArray(data.chats) ? data.chats : [];
        body = '<div class="mp-list">' + (chats.length ? chats.map((ch, idx) => {
          const last = Array.isArray(ch.messages) && ch.messages.length ? ch.messages[ch.messages.length - 1] : null;
          return (
            '<div class="mp-row" data-insp-chat-idx="' + idx + '">' +
            renderAvatar(ch.remark || ch.name || "友", "", 42) +
            '<div class="mp-row-main">' +
            '<div class="mp-row-top"><div class="mp-row-name">' + esc(ch.remark || ch.name) + (ch.remark && ch.name ? '<span class="mp-row-real">(' + esc(ch.name) + ")</span>" : "") + '</div><div class="mp-row-time">' + esc(last ? last.ts : "") + "</div></div>" +
            '<div class="mp-row-sub">' + esc(last ? last.text : "点击查看聊天记录") + " (" + ((ch.messages && ch.messages.length) || 0) + "条)</div></div></div>"
          );
        }).join("") : '<div class="mp-empty">无聊天记录</div>') + "</div>";
      } else if (app === "chat_detail") {
        const ch = (data.chats && data.chats[st.subTarget]) || { name: "联系人", messages: [] };
        body =
          '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;font-weight:700;">与 ' + esc(ch.remark || ch.name) + " 的聊天记录</div>" +
          '<div style="padding:12px;display:flex;flex-direction:column;gap:8px;">' +
          (ch.messages || []).map((m) => {
            const isMe = m.from === "me";
            return (
              '<div class="mp-msg-row ' + (isMe ? "u" : "a") + '">' +
              '<div class="mp-msg-sender">' + esc(isMe ? displayTitleName(ct) : (ch.remark || ch.name)) + (m.ts ? " · " + esc(m.ts) : "") + "</div>" +
              '<div class="mp-bub">' + esc(m.text) + "</div></div>"
            );
          }).join("") + "</div>";
      } else if (app === "novel") {
        const novels = Array.isArray(data.novels) ? data.novels : [];
        body = novels.length ? novels.map((nv) => (
          '<div class="mp-card">' +
          '<div style="font-size:15px;font-weight:700;">《' + esc(nv.title) + "》</div>" +
          '<div style="font-size:12px;color:#71717a;margin:4px 0 8px;">' + esc(nv.chapter || "最近阅读章节") + "</div>" +
          '<div style="font-size:13px;line-height:1.75;color:#27272a;white-space:pre-wrap;background:#f9f9fb;padding:10px;border-radius:10px;">' + esc(nv.excerpt || "") + "</div></div>"
        )).join("") : '<div class="mp-empty">书架空空如也</div>';
      } else if (app === "browser") {
        const list = Array.isArray(data.browser) ? data.browser : [];
        body = '<div class="mp-group">' + (list.length ? list.map((b) => (
          '<div class="mp-cell"><div style="font-size:13.5px;display:flex;align-items:center;gap:6px;">' + ico("search", 14) + '<span>' + esc(b.query) + '</span></div><span style="font-size:11px;color:#71717a;">' + esc(b.ts || "") + "</span></div>"
        )).join("") : '<div class="mp-empty">无搜索历史</div>') + "</div>";
      } else if (app === "games") {
        const list = Array.isArray(data.games) ? data.games : [];
        body = list.length ? list.map((g) => (
          '<div class="mp-card"><div style="font-size:14.5px;font-weight:700;">' + esc(g.name) + '</div><div style="font-size:12.5px;color:#52525b;margin-top:4px;">时长：' + esc(g.duration || "-") + " | 战绩：" + esc(g.rank || "-") + "</div></div>"
        )).join("") : '<div class="mp-empty">未安装游戏</div>';
      } else if (app === "taobao") {
        const list = Array.isArray(data.taobao) ? data.taobao : [];
        body = list.length ? list.map((item) => {
          const fk = "tb_" + item.title;
          const flipped = !!UI.flippedMedia[fk];
          return (
            '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-weight:700;font-size:14px;">' + esc(item.title) + '</span><span class="mp-tag">' + esc(item.status || "购物车") + " · ￥" + esc(item.price || "0") + "</span></div>" +
            (item.img_desc
              ? '<div class="mp-media-card' + (flipped ? " flipped" : "") + '" style="width:100%;min-height:76px;" data-flip-media="' + esc(fk) + '">' +
                (flipped ? '<div style="font-size:12px;">' + esc(item.img_desc) + "</div>" : ico("image", 18) + '<span style="font-size:11.5px;">商品图 · 点击翻转查看描述</span>') + "</div>"
              : "") +
            (item.review ? '<div style="font-size:12px;color:#3f3f46;background:#f4f4f6;padding:6px 9px;border-radius:8px;">评价：' + esc(item.review) + "</div>" : "") +
            "</div>"
          );
        }).join("") : '<div class="mp-empty">淘宝空空如也</div>';
      } else if (app === "video") {
        const list = Array.isArray(data.videos) ? data.videos : [];
        body = list.length ? list.map((v, i) => {
          const fk = "vid_" + i;
          const flipped = !!UI.flippedMedia[fk];
          return (
            '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
            '<div style="font-weight:700;font-size:14px;">' + esc(v.title) + "</div>" +
            '<div style="font-size:11.5px;color:#71717a;">时长 ' + esc(v.duration || "-") + " · " + esc(v.views || "观看1次") + "</div>" +
            '<div class="mp-media-card video' + (flipped ? " flipped" : "") + '" style="width:100%;min-height:80px;" data-flip-media="' + esc(fk) + '">' +
            (flipped ? '<div style="font-size:12px;">' + esc(v.vid_desc || "") + "</div>" : ico("video", 18) + '<span style="font-size:11.5px;">点击查看视频画面描述</span>') + "</div>" +
            (v.comment ? '<div style="font-size:12px;color:#3f3f46;">TA的评价：' + esc(v.comment) + "</div>" : "") +
            "</div>"
          );
        }).join("") : '<div class="mp-empty">无观看记录</div>';
      } else if (app === "x_app") {
        const list = Array.isArray(data.x_posts) ? data.x_posts : [];
        body = list.length ? list.map((x, i) => {
          const fk = "xp_" + i;
          const flipped = !!UI.flippedMedia[fk];
          return (
            '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
            '<div style="font-weight:700;font-size:13.5px;">@' + esc(x.author || "user") + '</div>' +
            '<div style="font-size:13px;line-height:1.5;">' + esc(x.content || "") + '</div>' +
            (x.media_desc
              ? '<div class="mp-media-card' + (x.media_type === "video" ? " video" : "") + (flipped ? " flipped" : "") + '" style="width:100%;min-height:76px;" data-flip-media="' + esc(fk) + '">' +
                (flipped ? '<div style="font-size:12px;">' + esc(x.media_desc) + '</div>' : '<span style="font-size:11.5px;">点击查看配图/视频描述</span>') + '</div>'
              : "") +
            '<div style="font-size:12px;color:#18181b;background:#f4f4f6;padding:6px 9px;border-radius:8px;">TA的锐评：' + esc(x.comment || "") + '</div></div>'
          );
        }).join("") : '<div class="mp-empty">暂无 X 浏览记录</div>';
      } else if (app === "memo") {
        const list = Array.isArray(data.memos) ? data.memos : [];
        body = list.length ? list.map((m) => (
          '<div class="mp-card"><div style="font-weight:700;font-size:14px;">' + esc(m.title) + '</div><div style="font-size:11px;color:#a1a1aa;margin:2px 0 6px;">' + esc(m.ts || "") + '</div><div style="font-size:13px;line-height:1.6;white-space:pre-wrap;">' + esc(m.content) + "</div></div>"
        )).join("") : '<div class="mp-empty">无备忘录</div>';
      } else if (app === "settings") {
        body =
          '<div class="mp-card"><div style="font-weight:700;font-size:14px;">屏幕使用时间</div><div style="font-size:13px;margin-top:6px;line-height:1.6;">' + esc(data.screen_time || "今日 6小时12分") + "</div></div>" +
          '<div class="mp-card"><div style="font-weight:700;font-size:14px;">本次被查出的手机内容概要（已写入角色记忆）</div><div style="font-size:12.5px;color:#52525b;margin-top:6px;line-height:1.6;">' + esc(data.summary || "无") + "</div></div>";
      }

      return topBar + floatToast + '<div class="mp-scroll">' + body + "</div>";
    }

    function renderStarHub() {
      const convId = UI.activeConvId;
      const conv = getConvMeta(convId);
      if (!conv) { UI.view = "app_chat"; return renderMessagesTab(); }
      const bigTitle = displayTitleName(conv);
      let inner = "";
      if (UI.starTab === "status") {
        const logs = (C.statusLogs[convId] || []).slice().reverse();
        inner = logs.length
          ? logs.map((e) => {
              if (e.isGroup && Array.isArray(e.list)) {
                return (
                  '<div class="mp-card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                  '<span style="font-size:11px;color:#71717a;">' + esc(e.ts) + " · 群成员状态 (" + e.list.length + '人)</span>' +
                  '<button class="mp-msg-act" data-del-st="' + esc(e.id) + '">删除</button></div>' +
                  '<div style="max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px;">' +
                  e.list.map((d) => (
                    '<div style="padding:9px;background:#f4f4f6;border-radius:10px;font-size:12.5px;line-height:1.6;">' +
                    '<div style="font-weight:700;font-size:13.5px;margin-bottom:3px;">● ' + esc(d.name || "成员") + "</div>" +
                    "<div><strong>场景：</strong>" + esc(d.env || "-") + "</div>" +
                    "<div><strong>行动：</strong>" + esc(d.action || "-") + "</div>" +
                    "<div><strong>心情：</strong>" + esc(d.mood || "-") + "</div>" +
                    "</div>"
                  )).join("") +
                  "</div></div>"
                );
              }
              const d = e.data || {};
              return (
                '<div class="mp-card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                '<span style="font-size:11px;color:#71717a;">' + esc(e.ts) + '</span>' +
                '<button class="mp-msg-act" data-del-st="' + esc(e.id) + '">删除</button></div>' +
                '<div style="max-height:240px;overflow-y:auto;font-size:13px;line-height:1.7;">' +
                "<div><strong>场景：</strong>" + esc(d.env || "-") + "</div>" +
                "<div><strong>行动：</strong>" + esc(d.action || "-") + "</div>" +
                "<div><strong>心情：</strong>" + esc(d.mood || "-") + "</div>" +
                (Array.isArray(d.searches) && d.searches.length ? "<div><strong>搜索：</strong>" + esc(d.searches.join(" / ")) + "</div>" : "") +
                (Array.isArray(d.cart) && d.cart.length ? "<div><strong>购物车：</strong>" + esc(d.cart.join(" / ")) + "</div>" : "") +
                (d.reading && d.reading.title ? '<div style="margin-top:6px;padding:8px;background:#f4f4f6;border-radius:8px;font-size:12px;"><strong>在读：</strong>' + esc(d.reading.title) + " · " + esc(d.reading.author || "") + "<br>" + esc(d.reading.review || "") + "</div>" : "") +
                "</div></div>"
              );
            }).join("")
          : '<div class="mp-empty">暂无状态记录</div>';
      } else {
        const sp = C.sprites[convId] || { status: "none", style: "mono_ink", customImg: "" };
        const st = C.stats[convId] || { count: 0, streak: 0 };
        const styleBtns = SPRITE_STYLES.map((s) => (
          '<button data-sp-style="' + s.id + '" style="flex:1;padding:10px 6px;border-radius:12px;border:2px solid ' + (sp.style === s.id && !sp.customImg ? "#18181b" : "transparent") + ';background:#f4f4f6;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;">' +
          '<div style="width:28px;height:28px;border-radius:50%;background:' + s.bg + ';"></div><span style="font-size:11px;color:#18181b;">' + s.name + "</span></button>"
        )).join("");
        inner =
          '<div class="mp-card" style="text-align:center;">' +
          '<div style="font-size:15px;font-weight:700;">' + esc(bigTitle) + " 的火花小精灵</div>" +
          '<div style="font-size:12px;color:#71717a;margin-top:4px;">累计互动 ' + st.count + " 条 · 火花 " + st.streak + " 天</div>" +
          (sp.status !== "active"
            ? '<div style="margin-top:14px;"><button class="mp-btn" data-sp-act="invite">' + (conv.isGroup ? "一键开启群火花小精灵" : (sp.status === "none" ? "发送小精灵邀请" : "邀请处理中")) + "</button></div>"
            : '<div style="margin-top:14px;"><div style="display:flex;gap:8px;">' + styleBtns + "</div>" +
              '<div style="margin-top:12px;"><label class="mp-btn sec" style="display:block;text-align:center;cursor:pointer;">上传自定义形象<input type="file" id="mpSpriteUpload" accept="image/*" style="display:none;"></label></div>' +
              '<div style="margin-top:8px;"><button class="mp-btn danger" data-sp-act="cancel">关闭小精灵（火花清零）</button></div></div>') +
          "</div>";
      }
      return (
        navHeader('<button class="mp-iconbtn" data-back-chat="1">' + ico("back", 22) + "</button>", bigTitle, "状态栏与火花精灵", "") +
        '<div class="mp-seg"><button class="mp-seg-btn' + (UI.starTab === "status" ? " active" : "") + '" data-star-tab="status">状态栏</button>' +
        '<button class="mp-seg-btn' + (UI.starTab === "sprite" ? " active" : "") + '" data-star-tab="sprite">火花小精灵</button></div>' +
        '<div class="mp-scroll">' + inner + "</div>"
      );
    }

        function renderFloorPanel() {
      const convId = UI.activeConvId;
      const conv = getConvMeta(convId);
      if (!conv) { UI.view = "app_chat"; return renderMessagesTab(); }
      const cs = getConvSet(convId);
      const stAll = collectSTHistory(99999, convId);
      const stRead = collectSTHistory(cs.stDepth, convId);
      const stRangeStr = stRead.length ? ("第 " + stRead[0].floor + "~" + stRead[stRead.length - 1].floor + " 楼") : "0 楼";
      const chatAll = C.messages[convId] || [];
      const chatReadCount = Math.min(cs.chatDepth, chatAll.length);
      const ctxData = buildFullContextMessages(convId, false, true);
      const ctForRemark = !conv.isGroup ? C.contacts.find((c) => c.id === convId) : null;
      const curRemarkVal = ctForRemark ? (ctForRemark.remark || "") : (cs.note || "");

      return (
        navHeader('<button class="mp-iconbtn" data-back-chat="1">' + ico("back", 22) + "</button>", "楼层与定时设置", displayTitleName(conv), "") +
        '<div class="mp-scroll">' +
        '<div class="mp-group">' +
        '<div class="mp-cell"><span>ST 主线楼层（共 ' + stAll.length + ' 楼）</span><strong>读最新 ' + stRead.length + " 楼</strong></div>" +
        '<div class="mp-cell"><span>本会话条数（共 ' + chatAll.length + ' 条）</span><strong>读最新 ' + chatReadCount + " 条</strong></div>" +
        '<div class="mp-cell"><span>当前全量总 Token</span><strong>' + ctxData.totalTokens.toLocaleString() + "</strong></div>" +
        "</div>" +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
        '<div style="display:flex;gap:8px;align-items:center;font-size:12.5px;"><span>主线可读最近楼数</span><input class="mp-input" id="mpFlStD" type="number" min="0" max="500" value="' + cs.stDepth + '" style="width:68px;"><span>当前会话可读条数</span><input class="mp-input" id="mpFlChD" type="number" min="0" max="500" value="' + cs.chatDepth + '" style="width:68px;"></div>' +
        '<textarea class="mp-textarea" id="mpFlNote" style="min-height:52px;" placeholder="' + (conv.isGroup ? "给本群聊的备注设定..." : "角色备注名（与联系人设置实时同步）...") + '">' + esc(curRemarkVal) + "</textarea>" +
        '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:13px;">定期主动触发</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpFlAuto" ' + (cs.autoMsg ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
        '<div style="display:flex;gap:8px;align-items:center;font-size:12.5px;"><span>每隔</span><input class="mp-input" id="mpFlIntV" type="number" min="1" value="' + cs.intervalVal + '" style="width:68px;"><select class="mp-select" id="mpFlIntU" style="width:84px;"><option value="min"' + (cs.intervalUnit === "min" ? " selected" : "") + '>分钟</option><option value="hour"' + (cs.intervalUnit === "hour" ? " selected" : "") + '>小时</option><option value="day"' + (cs.intervalUnit === "day" ? " selected" : "") + ">天</option></select></div>" +
        '<button class="mp-btn" id="mpFlSave">保存本会话独立设置</button></div>' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="font-size:13px;font-weight:700;">剧情总结</div>' +
        '<textarea class="mp-textarea" id="mpSumPrompt" style="min-height:64px;">' + esc(G.gen.summaryPrompt || DEFAULT_SUMMARY_PROMPT) + "</textarea>" +
        '<textarea class="mp-textarea" id="mpSumOut" style="min-height:100px;" placeholder="总结结果...">' + esc(UI.summaryResult) + "</textarea>" +
        '<div style="display:flex;gap:6px;"><button class="mp-btn sm" id="mpSumGen" style="flex:2;">生成总结</button><button class="mp-btn sm sec" id="mpSumCopy" style="flex:1;">复制</button><button class="mp-btn sm sec" id="mpSumImp" style="flex:1.4;">存进记忆</button></div></div>' +
        '<div style="margin:0 14px 16px;"><button class="mp-btn danger" id="mpClearConv">清空当前聊天记录（同步清零火花）</button></div></div>'
      );
    }

    // 第 3, 12, 13, 14 条：联系人详情（去掉手机号展示；显示在线状态；世界书绑定下方新增「表情包绑定」；新增「单个角色独立 API 设置」）
        function renderContactDetail() {
      const ct = C.contacts.find((c) => c.id === UI.activeContactId);
      if (!ct) { UI.view = "app_chat"; return renderContactsTab(); }
      const bigTitle = displayTitleName(ct);
      const smallReal = displaySubRealName(ct);
      const cgObj = (C.contactGroups || []).find((g) => g.id === ct.groupId);
      const peers = ct.groupId ? (C.contacts || []).filter((c) => c.groupId === ct.groupId && c.id !== ct.id) : [];

      const linkedBooks = (C.memories || []).filter((m) => {
        const hasC = Array.isArray(m.linkedCharIds) && m.linkedCharIds.length > 0;
        const hasG = Array.isArray(m.linkedGroupIds) && m.linkedGroupIds.length > 0;
        if (!hasC && !hasG) return true;
        if (hasC && m.linkedCharIds.includes(ct.id)) return true;
        if (hasG && ct.groupId && m.linkedGroupIds.includes(ct.groupId)) return true;
        return false;
      });
      const booksHtml = linkedBooks.length
        ? linkedBooks.map((m) => (
            '<div class="mp-cell" style="padding:8px 12px;font-size:13px;">' +
            '<span>' + esc(m.title) + '<span class="mp-tag">' + esc(m.category || "世界书") + "</span></span>" +
            '<span style="font-size:11px;color:#71717a;">' + ((m.linkedGroupIds && m.linkedGroupIds.length) ? "分组绑定" : (m.linkedCharIds && m.linkedCharIds.length) ? "角色绑定" : "全员通用") + "</span></div>"
          )).join("")
        : '<div class="mp-cell" style="color:#a1a1aa;font-size:12.5px;">暂未连接任何世界书</div>';

      ensureStickerPacksMigrated();
      const packCheckRows = G.stickerPacks.map((p) => {
        const directChecked = (p.linkedCharIds || []).includes(ct.id);
        const viaGroup = ct.groupId && (p.linkedGroupIds || []).includes(ct.groupId);
        return (
          '<label class="mp-cell" style="padding:9px 12px;font-size:13px;cursor:pointer;">' +
          '<div style="display:flex;align-items:center;gap:8px;"><input type="checkbox" data-ct-bind-spack="' + esc(p.id) + '" ' + (directChecked ? "checked" : "") + ">" +
          '<span>' + esc(p.name) + ' <span class="mp-tag">' + (p.items || []).length + "张</span></span></div>" +
          '<span style="font-size:11px;color:#71717a;">' + (viaGroup ? "分组生效" : directChecked ? "已绑定" : "未绑定") + "</span></label>"
        );
      }).join("");

      const capi = ct.customApi || { enabled: false, url: "", key: "", model: "" };
      const isDeletedFriend = ct.deletedByUser || ct.deletedByAI;
      const friendStatusText = ct.deletedByUser ? "你已删除该好友" : ct.deletedByAI ? "对方已将你删除好友" : "正常好友";

      return (
        navHeader(
          '<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>",
          "联系人设置",
          "",
          '<button class="mp-iconbtn" data-edit-contact="' + esc(ct.id) + '">' + ico("edit", 18) + "</button>"
        ) +
        '<div class="mp-scroll">' +
        '<div class="mp-card" style="text-align:center;">' +
        '<div style="display:flex;justify-content:center;margin-bottom:10px;">' + renderAvatar(bigTitle, ct.avatar, 68) + "</div>" +
        '<div style="font-size:18px;font-weight:700;">' + esc(bigTitle) + "</div>" +
        (smallReal ? '<div style="font-size:12.5px;color:#71717a;margin-top:3px;">' + esc(smallReal) + "</div>" : "") +
        '<div style="font-size:11.5px;color:#52525b;margin-top:4px;">在线状态：<strong>' + esc(ct.onlineStatus || "在线") + "</strong>" + (cgObj ? " · 所属组：" + esc(cgObj.name) : "") + "</div>" +
        (peers.length ? '<div style="font-size:11px;color:#52525b;margin-top:4px;">同组人设互通角色：' + esc(peers.map(displayTitleName).join("、")) + "</div>" : "") +
        '<div style="display:flex;gap:8px;margin-top:14px;">' +
        '<button class="mp-btn" data-open-conv="' + esc(ct.id) + '">' + (isDeletedFriend ? "查看聊天界面" : "发消息") + '</button>' +
        '<button class="mp-btn sec" data-open-sms="' + esc(ct.id) + '">发短信</button></div></div>' +
        '<div class="mp-group-title">好友关系、置顶、黑名单与聊天背景</div>' +
        '<div class="mp-group">' +
        '<div class="mp-cell"><span>好友状态：<strong>' + friendStatusText + '</strong></span>' +
        (isDeletedFriend
          ? '<button class="mp-btn sm" id="mpReApplyFriendBtn">申请加回好友</button>'
          : '<button class="mp-btn sm danger" id="mpDeleteFriendOnlyBtn">删除好友</button>') +
        "</div>" +
        '<div class="mp-cell"><span>置顶该聊天会话</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpTogglePinContact" ' + (ct.pinned ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
        '<div class="mp-cell"><span>拉黑该角色</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpToggleBlockUser" ' + (ct.blockedByUser ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
        '<div class="mp-cell"><span>对方拉黑你：<strong>' + (ct.blockedByAI ? "已被拉黑" : "正常") + '</strong></span>' +
        (ct.blockedByAI ? '<button class="mp-btn sm danger" id="mpForceUnblockAI">强行解除</button>' : "") + "</div>" +
        '<div class="mp-cell" style="flex-direction:column;align-items:stretch;gap:6px;">' +
        '<div style="font-size:12.5px;font-weight:600;">单独聊天背景</div>' +
        '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpCtChatBgInp" placeholder="背景图 URL 或点右侧上传" value="' + esc(ct.chatBg || "") + '">' +
        '<label class="mp-btn sm sec" style="cursor:pointer;">上传<input type="file" id="mpCtChatBgFile" accept="image/*" style="display:none;"></label>' +
        '<button class="mp-btn sm" id="mpCtChatBgSave">保存</button>' +
        (ct.chatBg ? '<button class="mp-btn sm danger" id="mpCtChatBgClear">清除</button>' : "") +
        "</div></div>" +
        "</div>" +
        '<div class="mp-group-title">已连接的世界书 (' + linkedBooks.length + ")</div>" +
        '<div class="mp-group">' + booksHtml + "</div>" +
        '<div class="mp-group-title">已绑定的表情包组</div>' +
        '<div class="mp-group">' + packCheckRows + "</div>" +
        '<div class="mp-group-title">单个角色独立 API</div>' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:13px;font-weight:600;">启用独立 API</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpCtApiEnable" ' + (capi.enabled ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
        '<select class="mp-select" id="mpCtAuthType">' +
        '<option value="openai"' + ((capi.authType || "openai") === "openai" ? " selected" : "") + '>OpenAI 兼容格式</option>' +
        '<option value="vertex"' + (capi.authType === "vertex" ? " selected" : "") + '>Google Vertex AI </option>' +
        '</select>' +
        (capi.authType === "vertex"
          ? '<input class="mp-input" id="mpCtVertexRegion" placeholder="自填区域 (如 us-central1、global)" value="' + esc(capi.vertexRegion || "us-central1") + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;color:#52525b;">服务账号 JSON：</span><label class="mp-btn sm sec" style="cursor:pointer;padding:3px 8px;">导入 .json 文件<input type="file" id="mpCtVertexJsonFile" accept=".json,application/json" style="display:none;"></label></div>' +
            '<textarea class="mp-textarea" id="mpCtVertexJson" style="min-height:80px;font-family:monospace;font-size:11px;" placeholder="粘贴 Google Service Account JSON 内容（留空默认共用主接口 JSON）...">' + esc(capi.vertexJson || "") + '</textarea>'
          : '<input class="mp-input" id="mpCtApiUrl" placeholder="独立 API 地址" value="' + esc(capi.url || "") + '">' +
            '<input class="mp-input" id="mpCtApiKey" type="password" placeholder="独立 API Key" value="' + esc(capi.key || "") + '">') +
        '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpCtApiModel" placeholder="独立模型名称" value="' + esc(capi.model || "") + '"><button class="mp-btn sm sec" id="mpCtFetchModels">拉取</button></div>' +
        '<select class="mp-select" id="mpCtModelSel" style="display:none;"></select>' +
        '<div style="display:flex;gap:8px;"><button class="mp-btn sm" id="mpCtSaveApiBtn" style="flex:1;">保存独立 API</button><button class="mp-btn sm sec" id="mpCtClearApiBtn">取消独立设置</button></div>' +
        "</div>" +
        '<div class="mp-group-title">角色人设</div>' +
        '<div class="mp-card" style="margin-top:4px;"><div style="font-size:13px;line-height:1.65;white-space:pre-wrap;color:#27272a;">' + esc(ct.persona || "（暂无人设描述）") + "</div></div>" +
        '<div style="margin:0 14px 16px;"><button class="mp-btn danger" data-del-contact="' + esc(ct.id) + '">彻底移除该角色及全部记录</button></div>' +
        "</div>"
      );
    }

    function renderGroupDetail() {
      const grp = C.groups.find((g) => g.id === UI.activeGroupId);
      if (!grp) { UI.view = "app_chat"; return renderContactsTab(); }
      const uName = getUserDisplayName();
      if (!grp.owner) grp.owner = uName;
      const isOwner = grp.owner === uName;
      const isAdmin = isOwner || (grp.admins || []).includes(uName);
      const totalCnt = getGroupTotalCount(grp);
      const gLv = calcGroupTotalLevel(grp);

      const allDisplayMembers = getSortedGroupMembers(grp);

      const memberRows = allDisplayMembers.map((nm) => {
        const mIsMuted = (grp.muted || []).includes(nm);
        const ct = findContactByNameOrRemark(nm);
        const isFriend = nm === uName || (ct && !ct.deletedByUser && !ct.deletedByAI);
        const pillHtml = renderGroupUnifiedBadge(grp, nm);
        const canManageTarget = (isOwner && grp.owner !== nm) || (isAdmin && grp.owner !== nm && !(grp.admins || []).includes(nm));
        const hasMenuActs = !isFriend || canManageTarget || ((isOwner || nm === uName) && grp.enableTitles);

        return (
          '<div class="mp-cell" style="padding:10px 14px;">' +
          '<div style="display:flex;align-items:center;min-width:0;flex:1;overflow:hidden;">' +
          pillHtml +
          '<span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(displayNameByRaw(nm)) + (nm === uName ? " (我)" : "") + "</span>" +
          (mIsMuted ? '<span class="mp-tag" style="color:#dc2626;flex-shrink:0;">禁言中</span>' : "") +
          "</div>" +
          (hasMenuActs
            ? '<button class="mp-iconbtn" style="font-size:18px;font-weight:800;width:30px;height:30px;" data-grp-mem-menu="' + esc(nm) + '">⋯</button>'
            : "") +
          "</div>"
        );
      }).join("");

      const todoRows = (grp.todos || []).map((td) => (
        '<div class="mp-cell" style="padding:8px 12px;">' +
        '<label style="display:flex;align-items:center;gap:8px;flex:1;"><input type="checkbox" data-grp-todo-tog="' + esc(td.id) + '" ' + (td.done ? "checked" : "") + '><span style="' + (td.done ? "text-decoration:line-through;color:#a1a1aa;" : "") + '">' + esc(td.text) + "</span></label>" +
        (isAdmin ? '<button class="mp-iconbtn" data-grp-todo-del="' + esc(td.id) + '">' + ico("trash", 14) + "</button>" : "") +
        "</div>"
      )).join("");

      const nonMembers = C.contacts.filter((c) => !isCharInGroup(c, grp));
      const myWearLv = !grp.wearLevel || grp.wearLevel[uName] !== false;
      const myWearTitle = !grp.wearTitle || grp.wearTitle[uName] !== false;

      return (
        navHeader('<button class="mp-iconbtn" data-back-chat="1">' + ico("back", 22) + "</button>", "群聊设置 (共" + totalCnt + "人)", "群主：" + grp.owner + (grp.enableLevels ? " · 群LV" + gLv.lv + "(" + gLv.exp + "活跃)" : ""), "") +
        '<div class="mp-scroll">' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;align-items:center;">' +
        renderAvatar(grp.name, grp.avatar, 64) +
        '<div style="display:flex;gap:6px;width:100%;">' +
        '<input class="mp-input" id="mpGrpAvatarInp" value="' + esc(grp.avatar || "") + '" placeholder="群头像 URL 或点右侧上传">' +
        '<label class="mp-btn sm sec" style="cursor:pointer;">上传<input type="file" id="mpGrpAvatarFile" accept="image/*" style="display:none;"></label>' +
        '<button class="mp-btn sm" id="mpGrpAvatarSave">换头像</button></div>' +
        '<div style="display:flex;gap:8px;width:100%;align-items:center;">' +
        '<input class="mp-input" id="mpGrpRenameInp" value="' + esc(grp.name) + '" placeholder="群聊名称">' +
        '<button class="mp-btn sm" id="mpGrpRenameBtn">改群名</button></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;padding-top:6px;border-top:1px solid #f4f4f5;font-size:13px;"><span>置顶本群聊</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpTogglePinGroup" ' + (grp.pinned ? "checked" : "") + '><span class="mp-slider"></span></label></div></div>' +
        '<div class="mp-group-title">群活跃等级与专属头衔</div>' +
        '<div class="mp-group">' +
        '<div class="mp-cell"><span>开启群等级模式</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpGrpEnableLv" ' + (grp.enableLevels ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
        (grp.enableLevels
          ? '<div class="mp-cell"><span>我佩戴群等级标签</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpGrpWearLv" ' + (myWearLv ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
            '<div class="mp-cell" style="gap:6px;"><input class="mp-input" id="mpGrpLvNamesInp" value="' + esc((grp.levelNames || ["潜水", "冒泡", "吐槽", "活跃", "话唠", "传说"]).join("，")) + '" placeholder="LV1~LV6名称(逗号分隔)">' +
            (isOwner ? '<button class="mp-btn sm" id="mpGrpSaveLvNames">改等级名</button>' : "") + "</div>"
          : "") +
        '<div class="mp-cell"><span>开启群专属头衔模式</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpGrpEnableTitle" ' + (grp.enableTitles ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
        (grp.enableTitles
          ? '<div class="mp-cell"><span>我佩戴群头衔标签</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpGrpWearTitle" ' + (myWearTitle ? "checked" : "") + '><span class="mp-slider"></span></label></div>'
          : "") +
        "</div>" +
        '<div class="mp-group-title">群公告</div>' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<textarea class="mp-textarea" id="mpGrpAnnInp" style="min-height:60px;" ' + (isAdmin ? "" : "readonly") + ' placeholder="暂无群公告...">' + esc(grp.announcement || "") + "</textarea>" +
        (isAdmin ? '<div style="display:flex;gap:8px;"><button class="mp-btn sm" id="mpGrpAnnSave">发布/修改公告</button><button class="mp-btn sm sec" id="mpGrpAnnClear">清空公告</button></div>' : "") +
        "</div>" +
        '<div class="mp-group-title">群待办事项</div>' +
        '<div class="mp-group">' +
        (todoRows || '<div class="mp-cell" style="color:#a1a1aa;font-size:12.5px;">暂无群待办</div>') +
        (isAdmin ? '<div class="mp-cell" style="gap:6px;"><input class="mp-input" id="mpGrpTodoInp" placeholder="添加群待办事项..."><button class="mp-btn sm" id="mpGrpTodoAdd">添加</button></div>' : "") +
        "</div>" +
        '<div class="mp-group-title">群成员</div>' +
        '<div class="mp-group">' +
        memberRows +
        '<div class="mp-cell" style="gap:6px;">' +
        (nonMembers.length ? '<select class="mp-select" id="mpGrpInviteSel" style="flex:1;">' + nonMembers.map((c) => '<option value="' + esc(c.name) + '">' + esc(displayTitleName(c)) + "</option>").join("") + '</select><button class="mp-btn sm" id="mpGrpInviteBtn">拉好友进群</button>' : "") +
        '<button class="mp-btn sm sec" id="mpGrpInviteCustomNpcBtn">+拉自定义新NPC进群</button></div>' +
        "</div>" +
        '<div style="margin:14px 14px 20px;display:flex;flex-direction:column;gap:8px;">' +
        '<button class="mp-btn" data-open-conv="' + esc(grp.id) + '">返回群聊对话</button>' +
        '<button class="mp-btn danger" id="mpLeaveOrDissolveGrp">' + (isOwner ? "退出并解散群聊" : "主动退出群聊") + "</button></div>" +
        "</div>"
      );
    }

    function renderDiscoverSub() {
      const sub = UI.discoverSub;
      let title = "", content = "", rightBtn = "";
      if (sub === "moments") {
        title = "朋友圈";
        rightBtn =
          '<button class="mp-iconbtn" data-open-modal="batch_moments">' + ico("spark", 18) + "</button>" +
          '<button class="mp-iconbtn" id="mpGoPostMomentPage">' + ico("plus", 20) + "</button>";
        const up = C.userProfile;
        const uName = getUserDisplayName();
        const coverStyle = up.momentsBg
          ? "background:url('" + esc(up.momentsBg) + "') center/cover no-repeat;"
          : "background:linear-gradient(135deg,#27272a,#18181b);";

        const headerBanner =
          '<div style="background:#fff;padding-bottom:26px;border-bottom:1px solid #ececef;position:relative;">' +
          '<label style="display:block;height:165px;width:100%;position:relative;cursor:pointer;' + coverStyle + '">' +
          '<input type="file" id="mpMomBgFile" accept="image/*" style="display:none;">' +
          "</label>" +
          '<div style="position:absolute;right:16px;bottom:6px;display:flex;align-items:center;gap:10px;">' +
          '<span style="color:#fff;font-weight:700;font-size:15px;text-shadow:0 1px 6px rgba(0,0,0,.7);margin-bottom:14px;">' + esc(uName) + "</span>" +
          '<div style="padding:2px;background:#fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.15);">' + renderAvatar(uName, up.avatar, 58) + "</div>" +
          "</div></div>";

        const list = (C.moments || []).map((m) => {
          const liked = (m.likes || []).includes(uName);
          const mediaKey = "mom_" + m.id;
          const flipped = !!UI.flippedMedia[mediaKey];
          let mediaHtml = "";
          if (Array.isArray(m.images) && m.images.length) {
            if (m.images.length === 1) {
              mediaHtml = '<img src="' + esc(m.images[0]) + '" style="max-width:75%;max-height:210px;border-radius:10px;margin-top:8px;display:block;object-fit:cover;">';
            } else {
              mediaHtml = '<div class="mp-grid9">' + m.images.slice(0, 9).map((src) => '<img class="mp-grid9-img" src="' + esc(src) + '">').join("") + "</div>";
            }
          } else if (m.mediaSrc) {
            mediaHtml = '<img src="' + esc(m.mediaSrc) + '" style="max-width:75%;max-height:210px;border-radius:10px;margin-top:8px;display:block;object-fit:cover;">';
          }
          if (m.mediaDesc) {
            mediaHtml +=
              '<div class="mp-media-card' + (m.mediaType === "video" ? " video" : "") + (flipped ? " flipped" : "") + '" style="margin-top:8px;width:100%;min-height:84px;" data-flip-media="' + esc(mediaKey) + '">' +
              (flipped
                ? '<div style="font-size:10px;opacity:.65;">' + (m.mediaType === "video" ? "VIDEO" : "IMAGE") + '</div><div style="font-size:12.5px;line-height:1.5;">' + esc(m.mediaDesc) + "</div>"
                : ico(m.mediaType === "video" ? "video" : "image", 22) + '<div style="font-size:12px;font-weight:600;">' + (m.mediaType === "video" ? "视频 · 点击查看描述" : "图片 · 点击翻转查看") + "</div>") +
              "</div>";
          }

          let visTag = "";
          if (m.visMode === "allow" && Array.isArray(m.visCharIds)) {
            const nms = m.visCharIds.map((cid) => { const ct = C.contacts.find((x) => x.id === cid); return ct ? displayTitleName(ct) : ""; }).filter(Boolean).join("、");
            visTag = " · 仅 " + (nms || "指定人") + " 可见";
          } else if (m.visMode === "deny" && Array.isArray(m.visCharIds)) {
            const nms = m.visCharIds.map((cid) => { const ct = C.contacts.find((x) => x.id === cid); return ct ? displayTitleName(ct) : ""; }).filter(Boolean).join("、");
            visTag = " · 屏蔽 " + (nms || "部分人");
          }

          const likesHtml = (m.likes || []).length
            ? '<div style="font-size:12px;color:#18181b;font-weight:600;margin-bottom:4px;display:flex;align-items:center;gap:5px;">' + heartSvg(true, 13) + "<span>" + esc(m.likes.map(displayNameByRaw).join("、")) + "</span></div>"
            : "";
          const cmtsHtml = (m.comments || []).map((c) => (
            '<div class="mp-mom-cmt-line" data-reply-cmt="' + esc(m.id) + ":" + esc(c.author) + ":" + esc(c.id || "") + '">' +
            '<strong style="color:#18181b;">' + esc(displayNameByRaw(c.author)) + "</strong>" +
            (c.replyTo ? ' <span style="color:#71717a;">回复</span> <strong style="color:#18181b;">' + esc(displayNameByRaw(c.replyTo)) + "</strong>" : "") +
            "：" + esc(c.text) + "</div>"
          )).join("");

          return (
            '<div class="mp-mom-card">' +
            '<div style="display:flex;gap:10px;align-items:flex-start;">' +
            renderAvatar(displayNameByRaw(m.author), m.avatar, 40) +
            '<div style="flex:1;min-width:0;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:14.5px;font-weight:700;color:#18181b;">' + esc(displayNameByRaw(m.author)) + '</span><button class="mp-msg-act" data-del-mom="' + esc(m.id) + '">删除</button></div>' +
            '<div style="font-size:13.5px;line-height:1.55;margin-top:4px;white-space:pre-wrap;color:#18181b;">' + esc(m.text) + "</div>" +
            mediaHtml +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11px;color:#71717a;">' +
            '<span>' + esc(m.ts) + (m.location ? " · " + esc(m.location) : "") + esc(visTag) + "</span>" +
            '<div style="display:flex;gap:14px;align-items:center;">' +
            '<button class="mp-msg-act" style="font-size:12px;color:#18181b;display:inline-flex;align-items:center;gap:4px;" data-like-mom="' + esc(m.id) + '">' + heartSvg(liked, 15) + "<span>赞</span></button>" +
            '<button class="mp-msg-act" style="font-size:12px;color:#18181b;" data-cmt-mom="' + esc(m.id) + '">评论</button>' +
            "</div></div>" +
            ((likesHtml || cmtsHtml) ? '<div class="mp-mom-cmt">' + likesHtml + cmtsHtml + "</div>" : "") +
            "</div></div></div>"
          );
        }).join("");
        content = headerBanner + (list || '<div class="mp-empty">暂无朋友圈动态</div>');
      } else if (sub === "review") {
        title = "影志 · 影评";
        rightBtn = '<button class="mp-iconbtn" id="mpNewRevFolderBtn">' + ico("folder", 18) + "</button>";
        const folders = C.reviewFolders || [];
        const curFld = UI.reviewFolderId || "all";
        const kw = (UI.reviewSearchKw || "").trim().toLowerCase();
        const allRevs = C.reviews || [];

        const fldTabs =
          '<button class="mp-btn sm ' + (curFld === "all" ? "" : "sec") + '" data-rev-fld="all">全部(' + allRevs.length + ")</button>" +
          folders.map((f) => {
            const cnt = allRevs.filter((r) => r.folderId === f.id).length;
            return '<button class="mp-btn sm ' + (curFld === f.id ? "" : "sec") + '" data-rev-fld="' + esc(f.id) + '">' + esc(f.name) + "(" + cnt + ")</button>";
          }).join("") +
          (curFld !== "all" ? '<button class="mp-btn sm danger" data-del-rev-fld="' + esc(curFld) + '">删此文件夹</button>' : "");

        const filtered = allRevs.filter((r) => {
          if (curFld !== "all" && r.folderId !== curFld) return false;
          if (kw && !(r.title || "").toLowerCase().includes(kw) && !(r.review || "").toLowerCase().includes(kw) && !(r.username || "").toLowerCase().includes(kw)) return false;
          return true;
        });

        const revCards = filtered.map((r) => {
          const fldOpts = '<option value="">未分类</option>' + folders.map((f) => '<option value="' + esc(f.id) + '"' + (r.folderId === f.id ? " selected" : "") + ">" + esc(f.name) + "</option>").join("");
          return (
            '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span style="font-weight:700;font-size:14px;">' + esc(r.title || (r.username + " 的影评")) + '</span>' +
            '<span style="font-size:14px;color:#18181b;letter-spacing:1px;">' + esc(r.stars || "★★★★☆") + "</span></div>" +
            '<div style="font-size:11.5px;color:#71717a;">' + esc(r.username || "") + " · " + esc(r.ts || "") + "</div>" +
            '<div style="font-size:13.5px;line-height:1.75;white-space:pre-wrap;color:#27272a;margin-top:2px;">' + esc(r.review) + "</div>" +
            '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid #f4f4f5;margin-top:4px;">' +
            '<select class="mp-select" data-move-rev="' + esc(r.id) + '" style="width:auto;padding:3px 8px;font-size:11.5px;">' + fldOpts + "</select>" +
            '<button class="mp-msg-act" data-del-rev="' + esc(r.id) + '">删除</button></div></div>'
          );
        }).join("");

        content =
          '<div style="padding:8px 14px;background:#fff;border-bottom:1px solid #ececef;display:flex;gap:6px;align-items:center;">' +
          ico("search", 15) +
          '<input class="mp-input" id="mpRevSearchInp" placeholder="搜索影评标题、内容或作者..." value="' + esc(UI.reviewSearchKw || "") + '" style="padding:5px 9px;"></div>' +
          '<div style="padding:8px 14px 2px;display:flex;gap:6px;overflow-x:auto;white-space:nowrap;">' + fldTabs + "</div>" +
          '<div id="mpRevListBox">' + (revCards || '<div class="mp-empty">暂无影评记录</div>') + "</div>";
      } else if (sub === "rank") {
        title = "互动火花排行榜";
        const rows = Object.keys(C.stats).map((id) => {
          const meta = getConvMeta(id);
          const hasMsgs = C.messages[id] && C.messages[id].length > 0;
          if (!meta || !hasMsgs) return null;
          const cnt = C.stats[id].count || 0;
          const stk = C.stats[id].streak || 0;
          if (!cnt && !stk) return null;
          return { name: displayTitleName(meta), count: cnt, streak: stk };
        }).filter(Boolean);
        const byCount = rows.slice().sort((a, b) => b.count - a.count);
        const byStreak = rows.slice().sort((a, b) => b.streak - a.streak);
        content =
          '<div class="mp-group-title">聊天条数榜</div><div class="mp-group">' +
          (byCount.length ? byCount.map((r, i) => '<div class="mp-cell"><span>' + (i + 1) + ". " + esc(r.name) + "</span><strong>" + r.count + " 条</strong></div>").join("") : '<div class="mp-cell" style="color:#a1a1aa;">暂无数据</div>') +
          '</div><div class="mp-group-title">连续聊天火花榜</div><div class="mp-group">' +
          (byStreak.length ? byStreak.map((r, i) => '<div class="mp-cell"><span>' + (i + 1) + ". " + esc(r.name) + "</span><strong>" + r.streak + " 天</strong></div>").join("") : '<div class="mp-cell" style="color:#a1a1aa;">暂无数据</div>') +
          "</div>";
      }
      return navHeader('<button class="mp-iconbtn" data-go-back-chatapp="1">' + ico("back", 22) + "</button>", title, "", rightBtn) + '<div class="mp-scroll">' + content + "</div>";
    }

    function renderMomentPostPage() {
      if (!UI.momentDraft) {
        UI.momentDraft = { text: "", images: [], mediaType: "", mediaDesc: "", location: "", visMode: "public", visCharIds: [] };
      }
      const d = UI.momentDraft;
      const imgsHtml = (d.images || []).map((src, idx) => (
        '<div style="position:relative;aspect-ratio:1;border-radius:8px;overflow:hidden;border:1px solid #e4e4e7;">' +
        '<img src="' + esc(src) + '" style="width:100%;height:100%;object-fit:cover;display:block;">' +
        '<button data-del-draft-img="' + idx + '" style="position:absolute;top:3px;right:3px;width:18px;height:18px;border-radius:50%;background:rgba(0,0,0,.7);color:#fff;border:none;font-size:11px;cursor:pointer;">×</button></div>'
      )).join("");

      const addBox = (d.images || []).length < 9
        ? '<label style="aspect-ratio:1;border-radius:8px;border:1.5px dashed #a1a1aa;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;color:#71717a;font-size:11px;gap:4px;">' +
          ico("plus", 22) + "<span>添加图片(" + (d.images || []).length + '/9)</span><input type="file" id="mpMomMultiFiles" accept="image/*" multiple style="display:none;"></label>'
        : "";

      const charCheckRows = C.contacts.map((c) => (
        '<label style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #f4f4f5;font-size:13.5px;">' +
        '<input type="checkbox" class="mp-mom-vis-chk" value="' + esc(c.id) + '" ' + ((d.visCharIds || []).includes(c.id) ? "checked" : "") + ">" +
        '<span>' + esc(displayTitleName(c)) + "</span></label>"
      )).join("");

      return (
        navHeader(
          '<button class="mp-iconbtn" id="mpCancelPostMoment">' + ico("back", 22) + "</button>",
          "发布朋友圈",
          "",
          '<button class="mp-btn sm" id="mpPublishMomentBtn">发表</button>'
        ) +
        '<div class="mp-scroll">' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
        '<textarea class="mp-textarea" id="mpMomText" style="min-height:100px;border:none;background:transparent;padding:2px;" placeholder="这一刻的想法...">' + esc(d.text) + "</textarea>" +
        '<div class="mp-grid9">' + imgsHtml + addBox + "</div>" +
        "</div>" +
        '<div class="mp-group-title">文字版伪图片 / 伪视频（选填）</div>' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<select class="mp-select" id="mpMomMediaType"><option value=""' + (!d.mediaType ? " selected" : "") + '>不附带文字伪图/视频</option><option value="image"' + (d.mediaType === "image" ? " selected" : "") + '>伪图片描述</option><option value="video"' + (d.mediaType === "video" ? " selected" : "") + '>伪视频描述</option></select>' +
        '<input class="mp-input" id="mpMomMediaDesc" placeholder="画面文字描述..." value="' + esc(d.mediaDesc) + '">' +
        '<input class="mp-input" id="mpMomLoc" placeholder="所在位置（选填）" value="' + esc(d.location) + '">' +
        "</div>" +
        '<div class="mp-group-title">谁可以看</div>' +
        '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
        '<select class="mp-select" id="mpMomVisMode">' +
        '<option value="public"' + (d.visMode === "public" ? " selected" : "") + '>公开（所有角色可见）</option>' +
        '<option value="allow"' + (d.visMode === "allow" ? " selected" : "") + '>部分可见（仅勾选的角色可见）</option>' +
        '<option value="deny"' + (d.visMode === "deny" ? " selected" : "") + '>不给谁看（勾选的角色不可见）</option>' +
        "</select>" +
        (d.visMode !== "public"
          ? '<div style="border:1px solid #ececef;border-radius:10px;max-height:180px;overflow-y:auto;">' + (charCheckRows || '<div style="padding:12px;color:#a1a1aa;font-size:12px;">暂无角色联系人</div>') + "</div>"
          : "") +
        "</div></div>"
      );
    }

    function renderToggleRow(label, key, checked) {
      return (
        '<div class="mp-cell"><span>' + esc(label) + '</span>' +
        '<label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-toggle-key="' + esc(key) + '" ' + (checked ? "checked" : "") + '><span class="mp-slider"></span></label></div>'
      );
    }

    function renderSettingsSub() {
      const sub = UI.settingsSub;
      let title = "", content = "", rightBtn = "";
      if (sub === "api") {
        title = "API 与调用功能";
        const mainType = G.api.authType || "openai";
        const vApi = (G.api && G.api.visionApi) || { enabled: false, authType: "openai", url: "", key: "", model: "", vertexRegion: "us-central1", vertexJson: "" };
        const visType = vApi.authType || "openai";

        content =
          '<div class="mp-group-title">全局主聊天接口配置</div><div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<select class="mp-select" id="mpMainAuthType">' +
          '<option value="openai"' + (mainType === "openai" ? " selected" : "") + '>OpenAI 兼容格式 </option>' +
          '<option value="vertex"' + (mainType === "vertex" ? " selected" : "") + '>Google Vertex AI </option>' +
          '</select>' +
          (mainType === "vertex"
            ? '<input class="mp-input" id="mpVertexRegion" placeholder="自填区域 (如 us-central1、global、asia-east1)" value="' + esc(G.api.vertexRegion || "us-central1") + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;color:#52525b;">服务账号 JSON 密钥：</span><label class="mp-btn sm sec" style="cursor:pointer;padding:3px 8px;">导入 .json 文件<input type="file" id="mpVertexJsonFile" accept=".json,application/json" style="display:none;"></label></div>' +
              '<textarea class="mp-textarea" id="mpVertexJson" style="min-height:95px;font-family:monospace;font-size:11px;" placeholder=\'粘贴 Google Service Account JSON 内容 (含 project_id, client_email, private_key)...\'>' + esc(G.api.vertexJson || "") + '</textarea>'
            : '<input class="mp-input" id="mpApiUrl" placeholder="API 地址 (如 https://api.openai.com/v1)" value="' + esc(G.api.url) + '">' +
              '<input class="mp-input" id="mpApiKey" type="password" placeholder="API Key (sk-...)" value="' + esc(G.api.key) + '">') +
          '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpApiModel" placeholder="' + (mainType === "vertex" ? "模型名 (如 google/gemini-2.5-pro)" : "模型名称") + '" value="' + esc(G.api.model) + '"><button class="mp-btn sm sec" id="mpFetchModels">拉取</button></div>' +
          '<select class="mp-select" id="mpModelSel" style="display:none;"></select>' +
          '<div style="display:flex;gap:8px;font-size:12px;color:#666;align-items:center;"><span>温度</span><input class="mp-input" id="mpTemp" type="number" step="0.05" min="0" max="2" value="' + G.gen.temperature + '" style="width:74px;"><span>TopP</span><input class="mp-input" id="mpTopP" type="number" step="0.05" min="0" max="1" value="' + G.gen.topP + '" style="width:74px;"></div>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn" id="mpSaveApi" style="flex:1;">保存主接口</button><button class="mp-btn sec" id="mpTestMainApiBtn" style="flex:1;">检测多模态/工具</button></div></div>' +

          '<div class="mp-group-title">独立识图专用接口</div><div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:13px;font-weight:600;">启用独立识图模型</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" id="mpVisApiEnable" ' + (vApi.enabled ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
          '<select class="mp-select" id="mpVisAuthType">' +
          '<option value="openai"' + (visType === "openai" ? " selected" : "") + '>OpenAI 兼容格式</option>' +
          '<option value="vertex"' + (visType === "vertex" ? " selected" : "") + '>Google Vertex AI</option>' +
          '</select>' +
          (visType === "vertex"
            ? '<input class="mp-input" id="mpVisVertexRegion" placeholder="自填区域 (如 us-central1、global)" value="' + esc(vApi.vertexRegion || "us-central1") + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;color:#52525b;">识图服务账号 JSON：</span><label class="mp-btn sm sec" style="cursor:pointer;padding:3px 8px;">导入 .json 文件<input type="file" id="mpVisVertexJsonFile" accept=".json,application/json" style="display:none;"></label></div>' +
              '<textarea class="mp-textarea" id="mpVisVertexJson" style="min-height:80px;font-family:monospace;font-size:11px;" placeholder="粘贴 Google Service Account JSON 内容...">' + esc(vApi.vertexJson || "") + '</textarea>'
            : '<input class="mp-input" id="mpVisApiUrl" placeholder="识图 API 地址" value="' + esc(vApi.url || "") + '">' +
              '<input class="mp-input" id="mpVisApiKey" type="password" placeholder="识图 API Key" value="' + esc(vApi.key || "") + '">') +
          '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpVisApiModel" placeholder="' + (visType === "vertex" ? "模型名 (如 google/gemini-2.0-flash-001)" : "支持看图的模型名") + '" value="' + esc(vApi.model || "") + '"><button class="mp-btn sm sec" id="mpFetchVisModels">拉取</button></div>' +
          '<select class="mp-select" id="mpVisModelSel" style="display:none;"></select>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn" id="mpSaveVisApi" style="flex:1;">保存识图接口</button><button class="mp-btn sec" id="mpTestVisApiBtn" style="flex:1;">检测识图能力</button></div></div>' +
          '<div class="mp-group-title">单次调用随附功能</div><div class="mp-group">' +
          renderToggleRow("即时串流", "gen_stream", G.gen.stream !== false) +
          renderToggleRow("多模态真图识别", "api_vision", G.api.vision !== false) +
          renderToggleRow("角色/群聊状态栏", "feat_status", G.features.status) +
          renderToggleRow("Meta 影评生成", "feat_review", G.features.review) +
          renderToggleRow("现实时间感知", "feat_timeAware", G.features.timeAware) +
          "</div>" +
          '<div class="mp-group-title">屏幕顶部消息通知提醒</div><div class="mp-group">' +
          renderToggleRow("消息横幅通知总开关", "notify_enabled", G.notify && G.notify.enabled !== false) +
          renderToggleRow("聊天（私聊/群聊）新消息提示", "notify_chat", !G.notify || G.notify.chat !== false) +
          renderToggleRow("短信新消息提示", "notify_sms", !G.notify || G.notify.sms !== false) +
          renderToggleRow("朋友圈更新提示（发帖/评论/赞）", "notify_moments", !G.notify || G.notify.moments !== false) +
          renderToggleRow("好友申请提示", "notify_friendReq", !G.notify || G.notify.friendReq !== false) +
          renderToggleRow("Meta 影评更新提示", "notify_review", !G.notify || G.notify.review !== false) +
          "</div>";
      } else if (sub === "presets") {
        title = "预设管理";
        rightBtn = '<button class="mp-iconbtn" data-open-modal="preset_form">' + ico("plus", 20) + "</button>";
        const posLabels = { top: "最顶部", after_char: "角色人设后", after_mem: "记忆与世界书后", bottom: "尾部提示" };
        content = G.presets.map((p) => {
          const isEn = p.enabled !== false;
          const sc = p.scope || "both";
          const modsHtml = (p.modules || []).map((m, idx) => {
            const pLbl = posLabels[m.pos || (idx === p.modules.length - 1 ? "bottom" : "top")] || "最顶部";
            return (
              '<div class="mp-cell" style="padding:8px 12px;opacity:' + (isEn ? "1" : "0.5") + ';">' +
              '<div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">' +
              '<input type="checkbox" data-pmod-tog="' + esc(p.id) + ":" + esc(m.id) + '" ' + (m.enabled ? "checked" : "") + ">" +
              '<span style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(m.name) + '</span><span class="mp-tag">' + esc(pLbl) + "</span></div>" +
              '<div style="display:flex;align-items:center;gap:2px;">' +
              '<button class="mp-iconbtn" style="width:24px;height:24px;" data-pmod-mv="' + esc(p.id) + ":" + idx + ':-1">' + ico("up", 14) + "</button>" +
              '<button class="mp-iconbtn" style="width:24px;height:24px;" data-pmod-mv="' + esc(p.id) + ":" + idx + ':1">' + ico("down", 14) + "</button>" +
              '<button class="mp-iconbtn" style="width:24px;height:24px;" data-pmod-edit="' + esc(p.id) + ":" + esc(m.id) + '">' + ico("edit", 14) + "</button>" +
              '<button class="mp-iconbtn" style="width:24px;height:24px;" data-pmod-del="' + esc(p.id) + ":" + esc(m.id) + '">' + ico("trash", 14) + "</button></div></div>"
            );
          }).join("");
          return (
            '<div class="mp-card" style="padding:0;overflow:hidden;border:' + (isEn ? "1.5px solid #18181b" : "1px solid #e4e4e7") + ';">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#f9f9fb;border-bottom:1px solid #ececef;">' +
            '<div style="display:flex;align-items:center;gap:8px;min-width:0;"><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-p-tog-enable="' + esc(p.id) + '" ' + (isEn ? "checked" : "") + '><span class="mp-slider"></span></label>' +
            '<span style="font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(p.name) + "</span></div>" +
            '<div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">' +
            '<select class="mp-select" data-p-scope="' + esc(p.id) + '" style="width:auto;padding:3px 6px;font-size:11px;height:26px;">' +
            '<option value="both"' + (sc === "both" ? " selected" : "") + '>私聊+群聊通用</option>' +
            '<option value="private"' + (sc === "private" ? " selected" : "") + '>仅私聊使用</option>' +
            '<option value="group"' + (sc === "group" ? " selected" : "") + '>仅群聊使用</option>' +
            '</select>' +
            '<button class="mp-btn sm sec" data-p-rename="' + esc(p.id) + '">改名</button>' +
            '<button class="mp-btn sm sec" data-p-del="' + esc(p.id) + '">删</button></div></div>' +
            modsHtml +
            '<div style="padding:8px 12px;"><button class="mp-btn sm sec" style="width:100%;" data-pmod-add="' + esc(p.id) + '">+ 添加模块</button></div></div>'
          );
        }).join("");
      } else if (sub === "passcode") {
        title = "锁屏与密码";
        content =
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
          '<input class="mp-input" id="mpPassInput" maxlength="4" inputmode="numeric" placeholder="4位数字密码（留空则为滑动解锁）" value="' + esc(C.passcode) + '">' +
          '<button class="mp-btn" id="mpSavePass">保存设置</button>' +
          '<button class="mp-btn sec" id="mpLockNow">立即回到锁屏</button></div>';
      } else if (sub === "appearance") {
        title = "壁纸、字体、CSS与外观";
        const ap = G.appearance || defaultGlobal().appearance;
        const homeOp = typeof ap.homeBgOpacity === "number" ? ap.homeBgOpacity : 100;
        const lockOp = typeof ap.lockBgOpacity === "number" ? ap.lockBgOpacity : 100;
        const dw = (G.desktop && G.desktop.widgets) || { uxu: true, memo: true, search: true, calendar: true };
        content =
          '<div class="mp-group-title">桌面小组件开关与自由挪动</div>' +
          '<div class="mp-group">' +
          '<div class="mp-cell"><span>第一页 · U・x・U 组合气泡组件</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-desk-w="uxu" ' + (dw.uxu ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
          '<div class="mp-cell"><span>第一页 · 备忘录预览组件</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-desk-w="memo" ' + (dw.memo ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
          '<div class="mp-cell"><span>第二页 · 顶部搜索装饰栏</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-desk-w="search" ' + (dw.search ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
          '<div class="mp-cell"><span>第二页 · 左侧日历方块</span><label class="mp-switch"><input class="mp-sw-inp" type="checkbox" data-desk-w="calendar" ' + (dw.calendar ? "checked" : "") + '><span class="mp-slider"></span></label></div>' +
          "</div>" +
          '<div class="mp-card" style="display:flex;gap:8px;">' +
          '<button class="mp-btn sm" id="mpEnterDeskEditBtn" style="flex:1;">进入桌面自由挪动/删组件</button>' +
          '<button class="mp-btn sm sec" id="mpResetDeskLayoutBtn" style="flex:1;">重置桌面布局</button></div>' +
          '<div class="mp-group-title">自定义字体与强力覆盖美化 CSS</div>' +
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:8px;">' +
          '<input class="mp-input" id="mpCustomFontFamilyInp" placeholder="自定义字体名称" value="' + esc(ap.customFontFamily || "") + '">' +
          '<input class="mp-input" id="mpCustomFontUrlInp" placeholder="外部字体链接 URL" value="' + esc(ap.customFontUrl || "") + '">' +
          '<textarea class="mp-textarea" id="mpCustomCssInp" style="min-height:110px;font-family:monospace;font-size:11.5px;" placeholder="输入自定义 CSS">' + esc(ap.customCSS || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sm" id="mpSaveCustomCssBtn" style="flex:1;">应用字体与 CSS</button><button class="mp-btn sm sec" id="mpClearCustomCssBtn">恢复默认</button></div>' +
          "</div>" +
          '<div class="mp-group-title">背景透明度调节</div>' +
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;font-size:13px;"><span>桌面壁纸不透明度 (' + homeOp + '%)</span><input type="range" id="mpHomeOpRange" min="10" max="100" step="5" value="' + homeOp + '" style="width:140px;"></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;font-size:13px;"><span>锁屏壁纸不透明度 (' + lockOp + '%)</span><input type="range" id="mpLockOpRange" min="10" max="100" step="5" value="' + lockOp + '" style="width:140px;"></div>' +
          "</div>" +
          '<div class="mp-group-title">桌面壁纸</div><div class="mp-card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          WALLPAPERS.map((w) => (
            '<button data-home-wp="' + w.id + '" style="height:50px;border-radius:10px;border:2px solid ' + (G.homeWallpaper === w.id && !G.customHomeWpUrl ? "#18181b" : "transparent") + ";background:" + w.css + ";color:" + (w.darkText ? "#18181b" : "#fff") + ';font-size:11.5px;font-weight:600;cursor:pointer;">' + w.name + "</button>"
          )).join("") +
          '<input class="mp-input" id="mpHomeWpUrl" style="grid-column:1/-1;" placeholder="自定义桌面壁纸 URL" value="' + esc(G.customHomeWpUrl) + '">' +
          '<button class="mp-btn sm" id="mpSaveHomeWp">应用 URL</button><label class="mp-btn sm sec" style="text-align:center;cursor:pointer;">本地上传<input type="file" id="mpHomeWpFile" accept="image/*" style="display:none;"></label></div>' +
          '<div class="mp-group-title">锁屏壁纸</div><div class="mp-card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          WALLPAPERS.map((w) => (
            '<button data-lock-wp="' + w.id + '" style="height:50px;border-radius:10px;border:2px solid ' + (G.lockWallpaper === w.id && !G.customLockWpUrl ? "#18181b" : "transparent") + ";background:" + w.css + ";color:" + (w.darkText ? "#18181b" : "#fff") + ';font-size:11.5px;font-weight:600;cursor:pointer;">' + w.name + "</button>"
          )).join("") +
          '<input class="mp-input" id="mpLockWpUrl" style="grid-column:1/-1;" placeholder="自定义锁屏壁纸 URL" value="' + esc(G.customLockWpUrl) + '">' +
          '<button class="mp-btn sm" id="mpSaveLockWp">应用 URL</button><label class="mp-btn sm sec" style="text-align:center;cursor:pointer;">本地上传<input type="file" id="mpLockWpFile" accept="image/*" style="display:none;"></label></div>' +
          '<div class="mp-group-title">字体颜色、字号与图标大小</div>' +
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="display:flex;gap:6px;">' +
          '<button class="mp-btn sm ' + (ap.textMode === "day" ? "" : "sec") + '" style="flex:1;" data-txt-mode="day">默认日间黑字</button>' +
          '<button class="mp-btn sm ' + (ap.textMode === "night" ? "" : "sec") + '" style="flex:1;" data-txt-mode="night">默认夜间白字</button>' +
          "</div>" +
          '<div style="display:flex;align-items:center;justify-content:space-between;font-size:13px;"><span>自选桌面字体颜色</span><input type="color" id="mpCustomColorPicker" value="' + esc(ap.customTextColor || "#ffffff") + '" style="width:44px;height:28px;border:none;background:none;cursor:pointer;"></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;font-size:13px;"><span>全局字体大小 (' + (ap.fontSize || 14) + 'px)</span><input type="range" id="mpFontSizeRange" min="12" max="17" step="1" value="' + (ap.fontSize || 14) + '" style="width:140px;"></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;font-size:13px;"><span>桌面图标大小 (' + (ap.iconSize || 54) + 'px)</span><input type="range" id="mpIconSizeRange" min="44" max="64" step="2" value="' + (ap.iconSize || 54) + '" style="width:140px;"></div>' +
          '<button class="mp-btn danger" id="mpResetAppearance">恢复全部默认外观</button></div>';
      } else if (sub === "backup") {
        title = "备份与重置";
        content =
          '<div class="mp-card" style="display:flex;flex-direction:column;gap:10px;">' +
          '<button class="mp-btn" id="mpExportBtn">导出完整备份 (JSON)</button>' +
          '<label class="mp-btn sec" style="display:block;text-align:center;cursor:pointer;">导入备份文件<input type="file" id="mpImportFile" accept=".json" style="display:none;"></label>' +
          '<button class="mp-btn sec" id="mpResetMemoryOnlyBtn" style="color:#d97706;font-weight:700;">一键重置记忆</button>' +
          '<button class="mp-btn sec" id="mpResetChatBtn" style="color:#dc2626;font-weight:700;">重置当前聊天的手机数据</button>' +
          '<button class="mp-btn danger" id="mpFullInitBtn">彻底初始化</button></div>';
      }
      return navHeader('<button class="mp-iconbtn" data-back-settings="1">' + ico("back", 22) + "</button>", title, "", rightBtn) + '<div class="mp-scroll">' + content + "</div>";
    }

    function renderModal() {
      if (!UI.modal) return "";
      let inner = "";
      const md = UI.modalData || {};
      if (UI.modal === "edit_me_base") {
        const up = C.userProfile;
        inner =
          '<div style="font-size:16px;font-weight:700;">编辑我的资料与状态</div>' +
          '<div style="display:flex;gap:8px;"><input class="mp-input" id="mpMeNick" placeholder="网名" value="' + esc(up.nickname) + '"><input class="mp-input" id="mpMeReal" placeholder="真名(仅供AI记忆参考)" value="' + esc(up.realname) + '"></div>' +
          '<input class="mp-input" id="mpMeStatusInp" placeholder="自定义在线状态（如：在线、听歌中、勿扰）" value="' + esc(up.onlineStatus || "在线") + '">' +
          '<input class="mp-input" id="mpMeAvDesc" placeholder="我的头像画面描述（无多模态时的备选方案，如：黑发黑眼少女）" value="' + esc(up.avatarDesc || "") + '">' +
          '<input class="mp-input" id="mpMeMainPhone" placeholder="我的默认手机号" value="' + esc(up.mainPhone) + '">' +
          '<input class="mp-input" id="mpMeRegion" placeholder="地区" value="' + esc(up.region) + '">' +
          '<input class="mp-input" id="mpMeSig" placeholder="个性签名（留空则直接空白，不显示默认字）" value="' + esc(up.signature) + '">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveMeBase">保存</button></div>';
      } else if (UI.modal === "manage_cgroups") {
        const cgRows = (C.contactGroups || []).map((g) => {
          const count = (C.contacts || []).filter((c) => c.groupId === g.id).length;
          return (
            '<div class="mp-cell" style="padding:8px 10px;">' +
            '<span><strong>' + esc(g.name) + '</strong> <span class="mp-tag">' + count + "人 · 人设互通</span></span>" +
            '<button class="mp-btn sm danger" data-del-cgroup="' + esc(g.id) + '">删除</button></div>'
          );
        }).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">联系人分组管理</div>' +
          '<div style="font-size:12px;color:#666;">同一分组下的所有角色在聊天时自动共享彼此的人设背景，世界书与表情包组也可直接绑定整个分组。</div>' +
          '<div style="display:flex;gap:8px;"><input class="mp-input" id="mpNewCgName" placeholder="输入新分组名称（如：修仙宗门组）"><button class="mp-btn sm" id="mpAddCgBtn">新建</button></div>' +
          '<div style="background:#fff;border-radius:12px;max-height:200px;overflow-y:auto;">' + (cgRows || '<div style="padding:14px;text-align:center;color:#a1a1aa;font-size:12.5px;">暂无分组</div>') + "</div>" +
          '<button class="mp-btn sec" data-close-modal="1">完成</button>';
      } else if (UI.modal === "up_form") {
        const isEdit = !!md.id;
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (isEdit ? "编辑玩家设定" : "新增玩家设定") + "</div>" +
          '<input class="mp-input" id="mpUpTitle" placeholder="设定标题（如：校园身份）" value="' + esc(md.title || "") + '">' +
          '<input class="mp-input" id="mpUpRemark" placeholder="设定备注" value="' + esc(md.remark || "") + '">' +
          '<textarea class="mp-textarea" id="mpUpContent" style="min-height:110px;" placeholder="详细填写这套玩家人设介绍...">' + esc(md.content || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveUpForm">保存</button></div>';
      } else if (UI.modal === "link_up_chars") {
        const p = (C.userProfile.personaList || []).find((x) => x.id === md.upId);
        const curIds = (p && Array.isArray(p.linkedCharIds)) ? p.linkedCharIds : [];
        const rows = C.contacts.map((c) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #f0f0f2;font-size:14px;">' +
          '<input type="checkbox" class="mp-link-up-chk" value="' + esc(c.id) + '" ' + (curIds.includes(c.id) ? "checked" : "") + ">" +
          '<span>' + esc(displayTitleName(c)) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">绑定角色 · ' + esc(p ? p.title : "") + "</div>" +
          '<div style="font-size:12px;color:#666;">勾选要使用这套玩家设定的角色（全不选则全角色通用）：</div>' +
          '<div style="background:#fff;border-radius:12px;padding:4px 12px;">' + rows + "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveLinkUp">保存绑定</button></div>';
      } else if (UI.modal === "create_group") {
        const chks = C.contacts.map((c) => (
          '<label style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:14px;">' +
          '<input type="checkbox" class="mp-grp-chk" value="' + esc(c.name) + '" checked><span>' + esc(displayTitleName(c)) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">发起群聊</div>' +
          '<input class="mp-input" id="mpGrpName" placeholder="群聊名称（必填）">' +
          '<div style="background:#fff;border-radius:12px;padding:4px 12px;max-height:200px;overflow-y:auto;">' + (chks || '<div style="padding:10px;color:#a1a1aa;">请先添加角色联系人</div>') + "</div>" +
          '<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:#555;"><input type="checkbox" id="mpGrpIncUser" checked> 包含玩家（取消则仅旁观）</label>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveGroup">创建</button></div>';
      } else if (UI.modal === "mem_form") {
        const isEdit = !!md.id;
        const catOpts = MEM_CATS.map((c) => '<option value="' + c + '"' + ((md.category || "世界书") === c ? " selected" : "") + ">" + c + "</option>").join("");
        const typeVal = md.type || "always";
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (isEdit ? "编辑世界书条目" : "新增世界书条目") + "</div>" +
          '<div style="display:flex;gap:8px;"><select class="mp-select" id="mpMemType"><option value="priority"' + (typeVal === "priority" ? " selected" : "") + '>绝对优先</option><option value="always"' + (typeVal === "always" ? " selected" : "") + '>常驻</option><option value="keyword"' + (typeVal === "keyword" ? " selected" : "") + '>关键词触发</option></select>' +
          '<select class="mp-select" id="mpMemCat">' + catOpts + "</select></div>" +
          '<input class="mp-input" id="mpMemKw" placeholder="关键词（逗号分隔）" value="' + esc((md.keywords || []).join("，")) + '">' +
          '<input class="mp-input" id="mpMemTitle" placeholder="条目名称（必填）" value="' + esc(md.title || "") + '">' +
          '<textarea class="mp-textarea" id="mpMemContent" style="min-height:110px;" placeholder="条目内容...">' + esc(md.content || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveMemory">保存</button></div>';
      } else if (UI.modal === "link_mem_chars") {
        const mem = C.memories.find((x) => x.id === md.memId);
        const curIds = (mem && Array.isArray(mem.linkedCharIds)) ? mem.linkedCharIds : [];
        const curGids = (mem && Array.isArray(mem.linkedGroupIds)) ? mem.linkedGroupIds : [];
        const cgRows = (C.contactGroups || []).map((cg) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:13.5px;font-weight:600;">' +
          '<input type="checkbox" class="mp-link-cg-chk" value="' + esc(cg.id) + '" ' + (curGids.includes(cg.id) ? "checked" : "") + ">" +
          '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("folder", 14) + " [联系人分组] " + esc(cg.name) + "</span></label>"
        )).join("");
        const cRows = C.contacts.map((c) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:13.5px;">' +
          '<input type="checkbox" class="mp-link-char-chk" value="' + esc(c.id) + '" ' + (curIds.includes(c.id) ? "checked" : "") + ">" +
          '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("user", 14) + " [角色] " + esc(displayTitleName(c)) + "</span></label>"
        )).join("");
        const gRows = C.groups.map((g) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:13.5px;">' +
          '<input type="checkbox" class="mp-link-char-chk" value="' + esc(g.id) + '" ' + (curIds.includes(g.id) ? "checked" : "") + ">" +
          '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("users", 14) + " [群聊] " + esc(g.name) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">绑定分组 / 角色 / 群聊 · ' + esc(mem ? mem.title : "") + "</div>" +
          '<div style="font-size:12px;color:#666;">勾选要绑定的分组或对象（全不选则代表全员通用）：</div>' +
          '<div style="background:#fff;border-radius:12px;padding:4px 12px;max-height:240px;overflow-y:auto;">' + cgRows + cRows + gRows + "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveLinkChars">保存连接</button></div>';
      } else if (UI.modal === "link_spack_chars") {
        const pack = (G.stickerPacks || []).find((x) => x.id === md.packId);
        const curIds = (pack && Array.isArray(pack.linkedCharIds)) ? pack.linkedCharIds : [];
        const curGids = (pack && Array.isArray(pack.linkedGroupIds)) ? pack.linkedGroupIds : [];
        const cgRows = (C.contactGroups || []).map((cg) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:13.5px;font-weight:600;">' +
          '<input type="checkbox" class="mp-spack-cg-chk" value="' + esc(cg.id) + '" ' + (curGids.includes(cg.id) ? "checked" : "") + ">" +
          '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("folder", 14) + " [联系人分组] " + esc(cg.name) + "</span></label>"
        )).join("");
        const cRows = C.contacts.map((c) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:13.5px;">' +
          '<input type="checkbox" class="mp-spack-char-chk" value="' + esc(c.id) + '" ' + (curIds.includes(c.id) ? "checked" : "") + ">" +
          '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("user", 14) + " [角色] " + esc(displayTitleName(c)) + "</span></label>"
        )).join("");
        const gRows = C.groups.map((g) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:13.5px;">' +
          '<input type="checkbox" class="mp-spack-char-chk" value="' + esc(g.id) + '" ' + (curIds.includes(g.id) ? "checked" : "") + ">" +
          '<span style="display:inline-flex;align-items:center;gap:5px;">' + ico("users", 14) + " [群聊] " + esc(g.name) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">绑定 AI 可见范围 · ' + esc(pack ? pack.name : "") + "</div>" +
          '<div style="font-size:12px;color:#666;">只有被勾选的分组、角色或群聊，AI 才会看见并在回复中使用该表情包组：</div>' +
          '<div style="background:#fff;border-radius:12px;padding:4px 12px;max-height:240px;overflow-y:auto;">' + cgRows + cRows + gRows + "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveLinkSpack">保存绑定</button></div>';
      } else if (UI.modal === "wb_import") {
        const entries = md.entries || [];
        const rows = entries.length
          ? entries.map((e, i) => (
              '<label style="display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:12.5px;">' +
              '<input type="checkbox" class="mp-wb-chk" value="' + i + '" ' + (e.enabled ? "checked" : "") + ' style="margin-top:2px;">' +
              '<div style="min-width:0;flex:1;"><div style="font-weight:600;color:#111;">' + esc(e.title) + '<span class="mp-tag">' + esc(e.source) + "</span></div>" +
              '<div style="color:#71717a;font-size:11px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc((e.content || "").slice(0, 60)) + "</div></div></label>"
            )).join("")
          : '<div style="text-align:center;color:#a1a1aa;padding:24px 0;font-size:13px;">未检测到世界书条目</div>';
        inner =
          '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:16px;font-weight:700;">导入酒馆世界书</span>' +
          '<div style="display:flex;gap:6px;"><button class="mp-btn sm sec" id="mpWbAll">全选</button><button class="mp-btn sm sec" id="mpWbNone">全不选</button></div></div>' +
          '<div style="background:#fff;border-radius:12px;padding:4px 12px;max-height:260px;overflow-y:auto;">' + rows + "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpWbDoImp">导入选中</button></div>';
      } else if (UI.modal === "mcp_form") {
        const isEdit = !!md.id;
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (isEdit ? "编辑 MCP 工具" : "DIY 新建 MCP 工具") + "</div>" +
          '<input class="mp-input" id="mpMcpName" placeholder="工具名称（如：weather_lookup）" value="' + esc(md.name || "") + '">' +
          '<input class="mp-input" id="mpMcpDesc" placeholder="何时调用该工具的说明" value="' + esc(md.desc || "") + '">' +
          '<input class="mp-input" id="mpMcpSchema" placeholder="参数 JSON 示例" value="' + esc(md.schema || "{}") + '">' +
          '<textarea class="mp-textarea" id="mpMcpPrompt" placeholder="触发时要求 AI 执行或输出的规则...">' + esc(md.prompt || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveMcpForm">保存工具</button></div>';
      } else if (UI.modal === "folder_modal") {
        const f = findDeskFolderById(md.folderId);
        if (!f) { UI.modal = null; return ""; }
        const appHtml = (f.apps || []).map((aid) => {
          const def = ALL_APPS_DEF[aid];
          if (!def) return "";
          return (
            '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;">' +
            '<div class="mp-app-ico" style="background:#18181b;color:#fff;width:52px;height:52px;border-radius:15px;cursor:pointer;" data-folder-open-app="' + aid + '">' + ico(def.icon, 22) + "</div>" +
            '<span style="font-size:11.5px;font-weight:600;">' + esc(def.lbl) + "</span>" +
            '<button class="mp-btn sm sec" style="font-size:10px;padding:2px 6px;" data-folder-out-app="' + esc(f.id) + ":" + aid + '">移出</button></div>'
          );
        }).join("");
        inner =
          '<div style="display:flex;gap:8px;align-items:center;">' +
          '<input class="mp-input" id="mpFolderRenameInp" value="' + esc(f.name || "文件夹") + '">' +
          '<button class="mp-btn sm" data-folder-rename="' + esc(f.id) + '">改名</button></div>' +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:12px 4px;">' + appHtml + "</div>" +
          '<button class="mp-btn sec" data-close-modal="1">关闭</button>';
      } else if (UI.modal === "preset_form") {
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (md.id ? "重命名预设" : "新建预设") + "</div>" +
          '<input class="mp-input" id="mpPresetName" placeholder="预设名称" value="' + esc(md.name || "") + '">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSavePreset">保存</button></div>';
      } else if (UI.modal === "pmod_form") {
        const r = md.role || "system";
        const pos = md.pos || "top";
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (md.modId ? "编辑预设模块" : "添加预设模块") + "</div>" +
          '<input class="mp-input" id="mpPModName" placeholder="模块名称" value="' + esc(md.name || "") + '">' +
          '<div style="display:flex;gap:8px;">' +
          '<select class="mp-select" id="mpPModRole" style="flex:1;"><option value="system"' + (r === "system" ? " selected" : "") + '>system</option><option value="user"' + (r === "user" ? " selected" : "") + '>user</option><option value="assistant"' + (r === "assistant" ? " selected" : "") + '>assistant</option></select>' +
          '<select class="mp-select" id="mpPModPos" style="flex:1.5;">' +
          '<option value="top"' + (pos === "top" ? " selected" : "") + '>插入：最顶部</option>' +
          '<option value="after_char"' + (pos === "after_char" ? " selected" : "") + '>插入：角色人设紧后方</option>' +
          '<option value="after_mem"' + (pos === "after_mem" ? " selected" : "") + '>插入：世界书与记忆后方</option>' +
          '<option value="bottom"' + (pos === "bottom" ? " selected" : "") + '>插入：尾部提示</option>' +
          "</select></div>" +
          '<textarea class="mp-textarea" id="mpPModContent" style="min-height:110px;" placeholder="模块内容...">' + esc(md.content || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSavePMod">保存</button></div>';
      } else if (UI.modal === "add_sticker") {
        const isEdit = !!md.stkId;
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (isEdit ? "编辑表情包描述与图片" : "添加表情包") + "</div>" +
          '<input class="mp-input" id="mpStkName" placeholder="表情描述名称（如：开心、无语）" value="' + esc(md.name || "") + '">' +
          '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpStkUrl" placeholder="图片 URL 或右侧上传" value="' + esc(md.src || "") + '">' +
          '<label class="mp-btn sm sec" style="white-space:nowrap;cursor:pointer;">上传<input type="file" id="mpStkFile" accept="image/*" style="display:none;"></label></div>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveStk">保存</button></div>';
      } else if (UI.modal === "batch_add_sticker") {
        inner =
          '<div style="font-size:16px;font-weight:700;">批量一键添加表情包 URL</div>' +
          '<div style="font-size:12px;color:#52525b;">每行一个，格式：<b>【表情包描述】url内容</b></div>' +
          '<textarea class="mp-textarea" id="mpBatchStkInp" style="min-height:180px;font-size:12px;line-height:1.6;" placeholder="【开心】https://example.com/1.png\n【无语】https://example.com/2.gif"></textarea>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveBatchStk">一键导入</button></div>';
      } else if (UI.modal === "img_card") {
        inner =
          '<div style="font-size:16px;font-weight:700;">发送黑白伪图片 / 伪视频</div>' +
          '<select class="mp-select" id="mpMediaType"><option value="image">伪图片（点击翻转看画面）</option><option value="video">伪视频（点击展开看画面）</option></select>' +
          '<textarea class="mp-textarea" id="mpImgCardTxt" placeholder="描述画面或视频内容..."></textarea>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveImgCard">发送</button></div>';
      } else if (UI.modal === "transfer_form") {
        // 第 10 & 11 条：群聊转账可选择转给谁（只有那个人可以领/退）；支持选择自己的零钱余额或已绑定的亲密付支付
        const conv = getConvMeta(UI.activeConvId);
        const isGrp = conv && conv.isGroup;
        const activeIps = (C.userProfile.intimatePay || []).filter((x) => x.status === "active" && x.type === "ai_pays");
        const payOpts = '<option value="self">我的零钱余额 (￥' + esc(C.userProfile.wallet || "0.00") + ")</option>" +
          activeIps.map((ip) => '<option value="ip_' + esc(ip.id) + '">亲密付 · 刷 ' + esc(ip.charName) + " 的卡</option>").join("");
        const receiverOpts = isGrp
          ? (conv.members || []).map((nm) => '<option value="' + esc(nm) + '">转账给群成员：' + esc(nm) + "</option>").join("")
          : "";
        inner =
          '<div style="font-size:16px;font-weight:700;">发起转账</div>' +
          (isGrp ? '<select class="mp-select" id="mpTransReceiver">' + receiverOpts + "</select>" : "") +
          '<select class="mp-select" id="mpTransSource">' + payOpts + "</select>" +
          '<input class="mp-input" id="mpTransAmt" type="number" step="0.01" placeholder="转账金额 (元)">' +
          '<input class="mp-input" id="mpTransNote" placeholder="转账备注（选填）">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSendTransfer">确认转账</button></div>';
      } else if (UI.modal === "redpacket_form") {
        // 第 11 条：发红包支持选择自己的余额或亲密付
        const conv = getConvMeta(UI.activeConvId);
        const isGrp = conv && conv.isGroup;
        const activeIps = (C.userProfile.intimatePay || []).filter((x) => x.status === "active" && x.type === "ai_pays");
        const payOpts = '<option value="self">我的零钱余额 (￥' + esc(C.userProfile.wallet || "0.00") + ")</option>" +
          activeIps.map((ip) => '<option value="ip_' + esc(ip.id) + '">亲密付 · 刷 ' + esc(ip.charName) + " 的卡</option>").join("");
        inner =
          '<div style="font-size:16px;font-weight:700;color:#b91c1c;">发红包</div>' +
          '<select class="mp-select" id="mpRpSource">' + payOpts + "</select>" +
          (isGrp
            ? '<div style="display:flex;gap:8px;"><select class="mp-select" id="mpRpMode" style="flex:1.3;"><option value="lucky">拼手气红包（随机金额）</option><option value="fixed">普通红包（每人固定金额）</option></select>' +
              '<input class="mp-input" id="mpRpCount" type="number" min="1" max="50" value="' + Math.max(1, getGroupTotalCount(conv)) + '" placeholder="红包个数" style="flex:0.7;"></div>'
            : "") +
          '<input class="mp-input" id="mpRpAmt" type="number" step="0.01" placeholder="' + (isGrp ? "总金额（若选普通红包则为单个金额）" : "红包金额 (元)") + '">' +
          '<input class="mp-input" id="mpRpNote" placeholder="恭喜发财，大吉大利">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn danger" id="mpSendRedPacket">塞钱进红包</button></div>';
      } else if (UI.modal === "rp_detail") {
        // 第 8 条：手气最佳使用精巧小巧的 .mp-best-tag，并与时间分列上下两行，绝不挤在一起
        const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === md.msgId);
        const claims = (m && Array.isArray(m.rpClaims)) ? m.rpClaims : [];
        let maxVal = -1, bestName = "";
        if (m && m.rpMode === "lucky" && claims.length >= (m.rpCount || 1) && claims.length > 1) {
          claims.forEach((c) => { const v = parseFloat(c.amount) || 0; if (v > maxVal) { maxVal = v; bestName = c.name; } });
        }
        const rows = claims.map((c) => (
          '<div class="mp-cell" style="padding:8px 12px;align-items:center;">' +
          '<div style="min-width:0;flex:1;">' +
          '<div style="display:flex;align-items:center;gap:6px;"><span style="font-weight:600;font-size:13.5px;">' + esc(c.name) + "</span>" +
          (bestName === c.name ? '<span class="mp-best-tag">手气最佳</span>' : "") +
          "</div>" +
          '<div style="font-size:10px;color:#a1a1aa;margin-top:2px;">' + esc(c.ts || "") + "</div></div>" +
          '<strong style="color:#b91c1c;font-size:14px;">￥' + esc(c.amount) + "</strong></div>"
        )).join("");
        inner =
          '<div style="text-align:center;padding:8px 0;"><div style="font-size:16px;font-weight:700;color:#b91c1c;">' + esc((m && m.sender) || "红包") + " 的红包</div>" +
          '<div style="font-size:12px;color:#71717a;margin-top:2px;">' + esc((m && m.c) || "恭喜发财") + " · 共 ￥" + esc((m && m.amount) || "0.00") + " (" + claims.length + "/" + ((m && m.rpCount) || 1) + "个)</div></div>" +
          '<div style="background:#fff;border-radius:12px;max-height:220px;overflow-y:auto;">' + (rows || '<div style="padding:16px;text-align:center;color:#a1a1aa;font-size:12.5px;">暂无人领取</div>') + "</div>" +
          '<button class="mp-btn sec" data-close-modal="1">关闭</button>';
      } else if (UI.modal === "batch_moments") {
        const chks = C.contacts.map((c) => (
          '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f2;font-size:14px;">' +
          '<input type="checkbox" class="mp-bm-chk" value="' + esc(c.id) + '" checked><span>' + esc(displayTitleName(c)) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">批量生成角色朋友圈</div>' +
          '<div style="background:#fff;border-radius:12px;padding:4px 12px;">' + (chks || '<div style="padding:10px;color:#a1a1aa;">暂无联系人</div>') + "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpDoBatchMom"' + (UI.busy ? " disabled" : "") + ">" + (UI.busy ? "生成中..." : "一键生成") + "</button></div>";
      } else if (UI.modal === "comment_moment") {
        const replyTo = md.replyTo || "";
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (replyTo ? "回复 @" + esc(replyTo) : "评论朋友圈") + "</div>" +
          '<input class="mp-input" id="mpMomCmtInput" placeholder="' + (replyTo ? "回复 " + esc(replyTo) + "..." : "写评论...") + '">' +
          '<div style="display:flex;gap:8px;">' +
          (md.cmtId ? '<button class="mp-btn danger sm" id="mpDelMomCmtBtn">删除该条评论</button>' : "") +
          '<button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveMomCmt">发送</button></div>';
      } else if (UI.modal === "edit_msg") {
        inner =
          '<div style="font-size:16px;font-weight:700;">编辑消息</div>' +
          '<textarea class="mp-textarea" id="mpEditMsgTxt">' + esc(md.text || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveEditMsg">保存</button></div>';
      } else if (UI.modal === "file_preview") {
        inner =
          '<div style="font-size:15px;font-weight:700;">' + esc(md.fileName || "文件预览") + " (" + esc(md.fileSize || "") + ")</div>" +
          '<textarea class="mp-textarea" style="min-height:180px;font-family:monospace;font-size:12px;" readonly>' + esc(md.fileContent || "（二进制文件，点击下方下载）") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">关闭</button>' +
          (md.src ? '<a class="mp-btn" style="text-align:center;text-decoration:none;" href="' + esc(md.src) + '" download="' + esc(md.fileName || "file") + '">下载文件</a>' : "") + "</div>";
      } else if (UI.modal === "xianyu_upload") {
        inner =
          '<div style="font-size:16px;font-weight:700;">在闲鱼挂出我的宝贝</div>' +
          '<input class="mp-input" id="mpXyTitle" placeholder="商品/宝贝名称">' +
          '<input class="mp-input" id="mpXyPrice" type="number" step="0.01" placeholder="标价 (元，如 9.9 或 99999)">' +
          '<textarea class="mp-textarea" id="mpXyDesc" placeholder="伪图片画面描述与宝贝详情..."></textarea>' +
          '<input class="mp-input" id="mpXyReview" placeholder="初始留言/卖家自评（选填）">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveXianyuItem" style="background:#f59e0b;">立即发布上架</button></div>';
      } else if (UI.modal === "add_widget_modal") {
        inner =
          '<div style="font-size:16px;font-weight:700;">添加桌面小组件</div>' +
          '<div style="font-size:11.5px;color:#71717a;">带有图片的小组件（黑胶光碟、杂志、邮票、INS卡片）添加后直接在桌面轻点即可上传换图。</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<button class="mp-btn sec" data-add-new-widget="glass_clock">+ 液态玻璃半透明大时间</button>' +
          '<button class="mp-btn sec" data-add-new-widget="round_clock">+ 圆形机械指针时钟</button>' +
          '<button class="mp-btn sec" data-add-new-widget="disc">+ 伪黑胶光碟旋转组件</button>' +
          '<button class="mp-btn sec" data-add-new-widget="magazine">+ 杂志画报排版组件</button>' +
          '<button class="mp-btn sec" data-add-new-widget="stamp">+ 伪复古齿孔邮票组件</button>' +
          '<button class="mp-btn sec" data-add-new-widget="ins_card">+ INS 拍立得相片卡片</button>' +
          '<button class="mp-btn sec" data-add-new-widget="uxu_group">+ U・x・U 组合气泡</button>' +
          '<button class="mp-btn sec" data-add-new-widget="memo">+ 备忘录组件</button>' +
          '<button class="mp-btn sec" data-add-new-widget="calendar">+ 日历方块组件</button>' +
          '<button class="mp-btn sec" data-add-new-widget="search">+ 搜索装饰栏</button>' +
          '<button class="mp-btn sec" data-add-new-widget="clock">+ 基础数字时钟</button>' +
          '<button class="mp-btn sec" data-add-new-widget="spacer">+ 布局空位占位格</button>' +
          "</div>" +
          '<button class="mp-btn" data-close-modal="1">关闭</button>';
      } else if (UI.modal === "shop_action") {
        const it = md.item || {};
        const mode = md.mode || "buy"; // share | buy
        const selPay = md.payMethod || "wallet";
        const convOpts = C.contacts.map((c) => '<option value="' + esc(c.id) + '">[好友] ' + esc(displayTitleName(c)) + "</option>")
          .concat(C.groups.map((g) => '<option value="' + esc(g.id) + '">[群聊] ' + esc(g.name) + "</option>")).join("");
        const activeIps = (C.userProfile.intimatePay || []).filter((x) => x.status === "active" && x.type === "ai_pays");
        const payOpts =
          '<option value="wallet"' + (selPay === "wallet" ? " selected" : "") + '>我的零钱余额付款 (当前 ￥' + esc(C.userProfile.wallet || "0.00") + ")</option>" +
          activeIps.map((ip) => '<option value="ip_' + esc(ip.id) + '"' + (selPay === "ip_" + ip.id ? " selected" : "") + '>亲密付付款 · 刷 ' + esc(ip.charName) + " 的卡</option>").join("") +
          '<option value="friend_pay"' + (selPay === "friend_pay" ? " selected" : "") + '>找好友/群聊帮我代付</option>';

        const needTarget = mode === "share" || selPay === "friend_pay";

        inner =
          '<div style="font-size:16px;font-weight:700;">' + (mode === "share" ? "分享商品卡片给好友" : "确认订单 · 选择付款方式") + "</div>" +
          '<div style="background:#fff;padding:10px 12px;border-radius:12px;border:1px solid #e4e4e7;">' +
          '<div style="font-weight:700;font-size:14px;">' + esc(it.title) + ' <span style="color:#18181b;font-weight:800;">￥' + esc(it.price) + "</span></div>" +
          '<div style="font-size:11.5px;color:#71717a;margin-top:3px;">' + esc(it.imgDesc) + "</div></div>" +
          (mode === "buy"
            ? '<div style="font-size:12.5px;font-weight:600;">选择付款方式：</div><select class="mp-select" id="mpShopPayMethod">' + payOpts + "</select>"
            : "") +
          (needTarget
            ? '<div style="font-size:12.5px;font-weight:600;">' + (mode === "share" ? "选择要分享给谁：" : "选择请求谁帮你代付：") + "</div>" +
              '<select class="mp-select" id="mpShopTargetConv">' + (convOpts || '<option value="">暂无联系人</option>') + "</select>"
            : "") +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消订单</button><button class="mp-btn" id="mpConfirmShopAct">' + (mode === "share" ? "确认分享" : selPay === "friend_pay" ? "发送代付请求" : "立即付款") + "</button></div>";
      }
            if (UI.modal === "grp_member_menu") {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        const nm = md.memberName || "";
        if (!grp || !nm) { UI.modal = null; return ""; }
        const uName = getUserDisplayName();
        const isOwner = grp.owner === uName;
        const isAdmin = isOwner || (grp.admins || []).includes(uName);
        const mIsOwner = grp.owner === nm;
        const mIsAdmin = (grp.admins || []).includes(nm);
        const mIsMuted = (grp.muted || []).includes(nm);
        const canManageTarget = (isOwner && !mIsOwner) || (isAdmin && !mIsOwner && !mIsAdmin);
        const isFriend = nm === uName || !!findContactByNameOrRemark(nm);

        inner =
          '<div style="font-size:16px;font-weight:700;text-align:center;">成员操作 · ' + esc(nm) + "</div>" +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
          (!isFriend ? '<button class="mp-btn" style="background:#2563eb;" data-grp-add-friend="' + esc(nm) + '">+ 申请添加为好友</button>' : "") +
          ((isOwner || nm === uName) && grp.enableTitles ? '<button class="mp-btn sec" data-grp-set-title="' + esc(nm) + '">设置/取消专属群头衔</button>' : "") +
          (isOwner && !mIsOwner && nm !== uName ? '<button class="mp-btn sec" data-grp-adm="' + esc(nm) + '">' + (mIsAdmin ? "撤销管理员身份" : "设为群管理员") + "</button>" : "") +
          (isOwner && !mIsOwner && nm !== uName ? '<button class="mp-btn sec" data-grp-owner="' + esc(nm) + '">转让群主给 TA</button>' : "") +
          (canManageTarget ? '<button class="mp-btn sec" data-grp-mute="' + esc(nm) + '">' + (mIsMuted ? "解除禁言" : "禁言该成员") + "</button>" : "") +
          (canManageTarget && nm !== uName ? '<button class="mp-btn danger" data-grp-kick="' + esc(nm) + '">踢出本群聊</button>' : "") +
          '<button class="mp-btn sec" data-close-modal="1">取消</button></div>';
      } else if (UI.modal === "x_gen_config") {
        const cfg = C.xConfig || { wbIds: [], charIds: [], prompt: DEFAULT_X_PROMPT };
        const wbRows = (C.memories || []).map((m) => (
          '<label style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #f4f4f5;font-size:12.5px;">' +
          '<input type="checkbox" class="mp-x-wb-chk" value="' + esc(m.id) + '" ' + ((cfg.wbIds || []).includes(m.id) ? "checked" : "") + ">" +
          '<span>' + esc(m.title) + ' <span class="mp-tag">' + esc(m.category || "世界书") + "</span></span></label>"
        )).join("");
        const charRows = (C.contacts || []).map((c) => (
          '<label style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #f4f4f5;font-size:12.5px;">' +
          '<input type="checkbox" class="mp-x-char-chk" value="' + esc(c.id) + '" ' + ((cfg.charIds || []).includes(c.id) ? "checked" : "") + ">" +
          '<span>' + esc(displayTitleName(c)) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:800;display:flex;align-items:center;gap:6px;">' + ico("x_logo", 18) + "<span>生成 100 条 X 帖子配置</span></div>" +
          '<div style="font-size:12px;font-weight:700;color:#3f3f46;">1. 勾选本次使用的世界书（背景/设定）：</div>' +
          '<div style="background:#fff;border-radius:10px;padding:4px 10px;max-height:110px;overflow-y:auto;border:1px solid #e4e4e7;">' + (wbRows || '<div style="padding:8px;color:#a1a1aa;font-size:12px;">暂无世界书词条</div>') + "</div>" +
          '<div style="font-size:12px;font-weight:700;color:#3f3f46;">2. 勾选参与发帖或评论的角色：</div>' +
          '<div style="background:#fff;border-radius:10px;padding:4px 10px;max-height:110px;overflow-y:auto;border:1px solid #e4e4e7;">' + (charRows || '<div style="padding:8px;color:#a1a1aa;font-size:12px;">暂无角色联系人</div>') + "</div>" +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;font-weight:700;color:#3f3f46;">3. 生成提示词（可自定义）：</span><button class="mp-msg-act" id="mpResetXPromptBtn" style="color:#18181b;font-weight:600;">恢复默认提示词</button></div>' +
          '<textarea class="mp-textarea" id="mpXPromptInp" style="min-height:115px;font-size:12px;line-height:1.5;">' + esc(cfg.prompt || DEFAULT_X_PROMPT) + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpStartXGenBtn"' + (UI.busy ? " disabled" : "") + '>立即生成 100 篇帖子</button></div>';
      } else if (UI.modal === "x_share_modal") {
        const convOpts = C.contacts.map((c) => '<option value="' + esc(c.id) + '">[好友] ' + esc(displayTitleName(c)) + "</option>")
          .concat(C.groups.map((g) => '<option value="' + esc(g.id) + '">[群聊] ' + esc(g.name) + "</option>")).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">转发 X ' + (md.shareType === "comment" ? "评论" : "帖子") + " 到聊天</div>" +
          '<div style="background:#fff;padding:10px 12px;border-radius:10px;border:1px solid #e4e4e7;font-size:12.5px;max-height:110px;overflow-y:auto;">' +
          '<b>@' + esc(md.author) + "：</b>" + esc(md.content) + "</div>" +
          '<select class="mp-select" id="mpXShareTargetConv">' + (convOpts || '<option value="">暂无会话</option>') + "</select>" +
          '<input class="mp-input" id="mpXShareExtraMsg" placeholder="顺便附带一句吐槽（选填）...">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpConfirmXShareBtn">确认转发</button></div>';
      } else if (UI.modal === "x_avatar_modal") {
        inner =
          '<div style="font-size:16px;font-weight:700;">更换「' + esc(md.author) + '」的头像</div>' +
          '<div style="display:flex;gap:6px;"><input class="mp-input" id="mpXAvUrlInp" placeholder="输入图片 URL 或点右侧上传" value="' + esc(resolveXAvatar(md.author)) + '">' +
          '<label class="mp-btn sm sec" style="cursor:pointer;">上传<input type="file" id="mpXAvFileInp" accept="image/*" style="display:none;"></label></div>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveXAvBtn">保存头像</button></div>';
      }
      if (UI.modal === "regex_form") {
        const isEdit = !!md.id;
        const tgt = md.target || "all";
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (isEdit ? "编辑正则规则" : "新建正则规则") + "</div>" +
          '<input class="mp-input" id="mpRegName" placeholder="规则名称" value="' + esc(md.name || "") + '">' +
          '<div style="display:flex;gap:8px;">' +
          '<input class="mp-input" id="mpRegFlags" style="width:90px;" placeholder="标志(gmi)" value="' + esc(md.flags || "g") + '">' +
          '<select class="mp-select" id="mpRegTarget" style="flex:1;">' +
          '<option value="all"' + (tgt === "all" ? " selected" : "") + '>作用于：全部楼层</option>' +
          '<option value="ai"' + (tgt === "ai" ? " selected" : "") + '>作用于：仅AI楼层</option>' +
          '<option value="user"' + (tgt === "user" ? " selected" : "") + '>作用于：仅玩家楼层</option></select></div>' +
          '<textarea class="mp-textarea" id="mpRegFind" style="min-height:76px;font-family:monospace;font-size:12px;" placeholder="查找正则表达式（如 <think>[\\s\\S]*?</think>）">' + esc(md.findRegex || "") + "</textarea>" +
          '<textarea class="mp-textarea" id="mpRegRep" style="min-height:56px;font-family:monospace;font-size:12px;" placeholder="替换为（留空即删除匹配内容）">' + esc(md.replaceString || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveRegexBtn">保存</button></div>';
      } else if (UI.modal === "novel_search") {
        const picked = Array.isArray(md.tags) ? md.tags : [];
        const tagBtns = NOVEL_GENRE_TAGS.map((t) => {
          const on = picked.includes(t);
          return '<button class="mp-btn sm ' + (on ? "" : "sec") + '" data-nov-pick-tag="' + esc(t) + '" style="padding:5px 10px;">' + esc(t) + "</button>";
        }).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">书城搜书</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + tagBtns + "</div>" +
          '<input class="mp-input" id="mpNovSearchCustomTag" placeholder="自定义题材标签（逗号分隔，选填）" value="' + esc(md.customTag || "") + '">' +
          '<textarea class="mp-textarea" id="mpNovSearchNote" placeholder="备注想要的故事方向、主角设定或元素（选填）...">' + esc(md.note || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpDoNovelSearchBtn"' + (UI.novelBusy ? " disabled" : "") + ">开始搜索</button></div>";
      } else if (UI.modal === "novel_urge") {
        inner =
          '<div style="font-size:16px;font-weight:700;">催更后续章节</div>' +
          '<div style="display:flex;align-items:center;gap:8px;font-size:13px;"><span>更新章数</span><input class="mp-input" id="mpNovUrgeCount" type="number" min="1" max="10" value="1" style="width:90px;"><span>章</span></div>' +
          '<textarea class="mp-textarea" id="mpNovUrgeNote" placeholder="剧情走向备注或写作要求（留空则自由发展）..."></textarea>' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpDoNovelUrgeBtn"' + (UI.novelBusy ? " disabled" : "") + '>确认催更</button></div>';
      } else if (UI.modal === "novel_share") {
        const nov = (C.novels || []).find((n) => n.id === md.novelId);
        const chs = (nov && nov.chapters) || [];
        const curCh = chs[UI.activeNovelChIdx || 0] || chs[0] || { title: "第1章", content: "" };
        const convOpts = C.contacts.map((c) => '<option value="' + esc(c.id) + '">[好友] ' + esc(displayTitleName(c)) + "</option>")
          .concat(C.groups.map((g) => '<option value="' + esc(g.id) + '">[群聊] ' + esc(g.name) + "</option>")).join("");
        const mode = md.shareMode || "chapter";
        inner =
          '<div style="font-size:16px;font-weight:700;">分享《' + esc(nov ? nov.title : "") + "》</div>" +
          '<select class="mp-select" id="mpNovShareMode">' +
          '<option value="chapter"' + (mode === "chapter" ? " selected" : "") + '>分享当前章节原文</option>' +
          '<option value="paragraph"' + (mode === "paragraph" ? " selected" : "") + '>分享选定段落原文</option>' +
          '<option value="whole"' + (mode === "whole" ? " selected" : "") + '>分享整本小说</option></select>' +
          (mode === "paragraph"
            ? '<textarea class="mp-textarea" id="mpNovSharePara" style="min-height:100px;" placeholder="粘贴或编辑要分享的段落...">' + esc((curCh.content || "").slice(0, 300)) + "</textarea>"
            : "") +
          '<select class="mp-select" id="mpNovShareTarget">' + (convOpts || '<option value="">暂无会话</option>') + "</select>" +
          '<input class="mp-input" id="mpNovShareExtra" placeholder="附言（选填）...">' +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpConfirmNovelShareBtn"' + (UI.novelBusy ? " disabled" : "") + '>发送分享</button></div>';
      } else if (UI.modal === "novel_txt_meta") {
        inner =
          '<div style="font-size:16px;font-weight:700;">导入 TXT 作品信息</div>' +
          '<input class="mp-input" id="mpTxtTitle" placeholder="书名" value="' + esc(md.title || "") + '">' +
          '<input class="mp-input" id="mpTxtAuthor" placeholder="作者" value="' + esc(md.author || "佚名") + '">' +
          '<textarea class="mp-textarea" id="mpTxtIntro" placeholder="简介（选填）...">' + esc(md.intro || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveTxtNovelBtn">存入书架</button></div>';
      } else if (UI.modal === "novel_compress") {
        const nov = (C.novels || []).find((n) => n.id === md.novelId);
        const chRows = ((nov && nov.chapters) || []).map((c) => (
          '<label style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f4f4f5;font-size:13px;">' +
          '<input type="checkbox" class="mp-nov-comp-chk" value="' + esc(c.id) + '" checked><span>' + esc(c.title) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">压缩章节到总结区</div>' +
          '<div style="background:#fff;border-radius:10px;padding:4px 12px;max-height:220px;overflow-y:auto;">' + (chRows || '<div style="padding:10px;color:#a1a1aa;">暂无章节</div>') + "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpDoNovelCompressBtn"' + (UI.novelBusy ? " disabled" : "") + '>生成总结</button></div>';
      } else if (UI.modal === "novel_ai_review") {
        const nov = (C.novels || []).find((n) => n.id === md.novelId);
        const sumRows = ((nov && nov.mySummaries) || []).map((s) => (
          '<label style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f4f4f5;font-size:13px;">' +
          '<input type="checkbox" class="mp-nov-rev-sum-chk" value="' + esc(s.id) + '" checked><span>[总结] ' + esc(s.title) + "</span></label>"
        )).join("");
        const chs = (nov && nov.chapters) || [];
        const chRows = chs.map((c, idx) => (
          '<label style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f4f4f5;font-size:13px;">' +
          '<input type="checkbox" class="mp-nov-rev-ch-chk" value="' + esc(c.id) + '" ' + (idx >= chs.length - 2 ? "checked" : "") + '><span>' + esc(c.title) + "</span></label>"
        )).join("");
        inner =
          '<div style="font-size:16px;font-weight:700;">选择要展示的内容</div>' +
          '<div style="background:#fff;border-radius:10px;padding:4px 12px;max-height:240px;overflow-y:auto;">' +
          sumRows + chRows +
          "</div>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpDoNovelAiRevBtn"' + (UI.novelBusy ? " disabled" : "") + '>生成读者评价</button></div>';
      } else if (UI.modal === "novel_preset_form") {
        const isEdit = !!md.id;
        inner =
          '<div style="font-size:16px;font-weight:700;">' + (isEdit ? "编辑小说预设" : "新建小说预设") + "</div>" +
          '<input class="mp-input" id="mpNpName" placeholder="预设名称" value="' + esc(md.name || "") + '">' +
          '<textarea class="mp-textarea" id="mpNpContent" style="min-height:150px;" placeholder="文风、叙事节奏、创作要求...">' + esc(md.content || "") + "</textarea>" +
          '<div style="display:flex;gap:8px;"><button class="mp-btn sec" data-close-modal="1">取消</button><button class="mp-btn" id="mpSaveNpBtn">保存</button></div>';
      }
      return '<div class="mp-modal-mask" data-close-modal="mask"><div class="mp-modal-sheet">' + inner + "</div></div>";
    }

    function findDeskFolderById(fid) {
      ensureNewAppsOnDesktop();
      for (const pg of G.desktop.pages || []) {
        const found = pg && pg.find((x) => x && x.type === "folder" && x.id === fid);
        if (found) return found;
      }
      return null;
    }

    function renderLockScreenWithOpacity(lockOp) {
      const raw = renderLockScreen();
      return raw.replace(
        'style="background:' + getLockWallpaperCSS() + ';"',
        'style="background:rgba(10,10,14,' + (lockOp * 0.4) + ');"'
      ).replace(
        '<div class="mp-lockscreen"',
        '<div style="position:absolute;inset:0;z-index:29;pointer-events:none;background:' + getLockWallpaperCSS() + ";opacity:" + lockOp + ';"></div><div class="mp-lockscreen" style="background:transparent;"'
      );
    }

    if (!UI.inputDrafts) UI.inputDrafts = {};

    function render() {
      clearAllDragGhosts();
      const prevChatEl = root.querySelector("#mpChatMsgs");
      const savedChatScroll = prevChatEl ? prevChatEl.scrollTop : null;
      const prevScrollEl = root.querySelector(".mp-scroll");
      const savedPageScroll = prevScrollEl ? prevScrollEl.scrollTop : null;

      // 切换或重绘前，先把当前聊天框、短信框未发送的字存进全局草稿箱 UI.inputDrafts
      const curChatField = root.querySelector("#mpChatField");
      if (curChatField && !curChatField.disabled && UI.activeConvId) {
        UI.inputDrafts["chat_" + UI.activeConvId] = curChatField.value;
      }
      const curSmsField = root.querySelector("#mpSmsField");
      if (curSmsField && UI.activeConvId) {
        UI.inputDrafts["sms_" + UI.activeConvId] = curSmsField.value;
      }

      const curViewKey = UI.view + "|" + (UI.activeConvId || "") + "|" + (UI.memZoneCharId || "") + "|" + (UI.memZoneSub || "") + "|" + (UI.activeXPostId || "") + "|" + (UI.activeMemoId || "") + "|" + (UI.discoverSub || "") + "|" + (UI.settingsSub || "") + "|" + (UI.meSub || "") + "|" + (UI.modal || "");
      const sameView = (UI._lastViewKey || "") === curViewKey;
      UI._lastViewKey = curViewKey;

      const activeEl = D.activeElement;
      const savedActiveId = (sameView && activeEl && root.contains(activeEl) && activeEl.id) ? activeEl.id : "";
      const savedSelStart = (savedActiveId && typeof activeEl.selectionStart === "number") ? activeEl.selectionStart : null;
      const savedSelEnd = (savedActiveId && typeof activeEl.selectionEnd === "number") ? activeEl.selectionEnd : null;
      const savedInputValues = {};
      if (sameView) {
        root.querySelectorAll("input, textarea").forEach((el) => {
          if (!el.id) return;
          const tp = (el.type || "").toLowerCase();
          if (tp === "file" || tp === "checkbox" || tp === "radio" || tp === "button" || tp === "submit") return;
          if (typeof el.value === "string") savedInputValues[el.id] = el.value;
        });
      }

      applyAppearanceVars();
      root.classList.toggle("mp-hidden", !UI.visible);
      if (!UI.visible) return;

      ensureNewAppsOnDesktop();

      const isHome = UI.view === "home";
      let bodyHtml = "";
      if (isHome) bodyHtml = renderHomeScreen();
      else if (UI.view === "app_chat") {
        if (UI.tab === "messages") bodyHtml = renderMessagesTab();
        else if (UI.tab === "contacts") bodyHtml = renderContactsTab();
        else if (UI.tab === "discover") bodyHtml = renderDiscoverTab();
        else bodyHtml = renderMeTab();
      } else if (UI.view === "contact_edit_page") bodyHtml = renderContactEditPage();
      else if (UI.view === "moment_post_page") bodyHtml = renderMomentPostPage();
      else if (UI.view === "app_sms") bodyHtml = renderSmsApp();
      else if (UI.view === "sms_chat") bodyHtml = renderSmsChatView();
      else if (UI.view === "app_memo") bodyHtml = renderMemoApp();
      else if (UI.view === "memo_edit") bodyHtml = renderMemoEditView();
      else if (UI.view === "app_stickers") bodyHtml = renderStickersApp();
      else if (UI.view === "app_memzone") bodyHtml = renderMemZoneApp();
      else if (UI.view === "app_wb") bodyHtml = renderWorldBookApp();
      else if (UI.view === "app_logs") bodyHtml = renderLogsApp();
      else if (UI.view === "app_mcp") bodyHtml = renderMcpApp();
      else if (UI.view === "app_settings") bodyHtml = renderSettingsApp();
      else if (UI.view === "app_guide") bodyHtml = renderGuideApp();
      else if (UI.view === "app_x") bodyHtml = renderXApp();
      else if (UI.view === "app_regex") bodyHtml = renderRegexApp();
      else if (UI.view === "app_novel") bodyHtml = renderNovelApp();
      else if (SHOP_APPS_META[UI.view]) bodyHtml = renderShopApp();
      else if (UI.view === "chat") bodyHtml = renderChatView();
      else if (UI.view === "inspect_ai_phone") bodyHtml = renderInspectAIPhoneView();
      else if (UI.view === "contact_detail") bodyHtml = renderContactDetail();
      else if (UI.view === "group_detail") bodyHtml = renderGroupDetail();
      else if (UI.view === "star_hub") bodyHtml = renderStarHub();
      else if (UI.view === "floor_panel") bodyHtml = renderFloorPanel();
      else if (UI.view === "discover_sub") bodyHtml = renderDiscoverSub();
      else if (UI.view === "settings_sub") bodyHtml = renderSettingsSub();
      else if (UI.view === "me_sub") bodyHtml = renderMeSub();

            const chatUnCnt = totalChatUnreadOnly();
      const freqUnCnt = totalPendingFriendReqs();
      const discUnCnt = totalDiscoverUnread();
      const tabbarHtml = UI.view === "app_chat" ? (
        '<div class="mp-tabbar">' +
        '<button class="mp-tab' + (UI.tab === "messages" ? " active" : "") + '" data-tab="messages" style="position:relative;">' + ico("msg", 20) + "<span>消息</span>" + (chatUnCnt ? '<span class="mp-badge" style="position:absolute;top:2px;right:18px;transform:scale(.85);">' + chatUnCnt + "</span>" : "") + "</button>" +
        '<button class="mp-tab' + (UI.tab === "contacts" ? " active" : "") + '" data-tab="contacts" style="position:relative;">' + ico("users", 20) + "<span>联系人</span>" + (freqUnCnt ? '<span class="mp-badge" style="position:absolute;top:2px;right:18px;transform:scale(.85);">' + freqUnCnt + "</span>" : "") + "</button>" +
        '<button class="mp-tab' + (UI.tab === "discover" ? " active" : "") + '" data-tab="discover" style="position:relative;">' + ico("compass", 20) + "<span>发现</span>" + (discUnCnt ? '<span class="mp-badge" style="position:absolute;top:2px;right:18px;transform:scale(.85);">' + discUnCnt + "</span>" : "") + "</button>" +
        '<button class="mp-tab' + (UI.tab === "me" ? " active" : "") + '" data-tab="me">' + ico("user", 20) + "<span>我</span></button>" +
        "</div>"
      ) : "";

      const pipHtml = UI.inspectState.minimized && UI.inspectState.charId && UI.view !== "inspect_ai_phone"
        ? '<div class="mp-inspect-pip" id="mpRestoreInspectPip">' + ico("phone", 14) + "<span>查手机进行中 · 点击展开</span></div>"
        : "";

      const deskMode = isHome || UI.locked;
      const ap = G.appearance || {};
      const homeOp = (typeof ap.homeBgOpacity === "number" ? ap.homeBgOpacity : 100) / 100;
      const lockOp = (typeof ap.lockBgOpacity === "number" ? ap.lockBgOpacity : 100) / 100;

      const homeBgLayer = isHome
        ? '<div style="position:absolute;inset:0;z-index:0;pointer-events:none;background:' + getHomeWallpaperCSS() + ";opacity:" + homeOp + ';"></div>'
        : "";
            const screenStyle = isHome ? ' style="background:rgba(15,15,20,' + (homeOp * 0.35) + ');"' : "";
      const isChatSuite = ["app_chat", "chat", "contact_detail", "group_detail", "contact_edit_page", "moment_post_page", "star_hub", "floor_panel", "discover_sub", "me_sub"].includes(UI.view);
      const chatNightCls = (isChatSuite && ap.chatTheme === "night") ? " mp-chat-night" : "";

      root.innerHTML =
        '<div class="mp-screen' + chatNightCls + '"' + screenStyle + ">" +
        homeBgLayer +
        '<div class="mp-statusbar' + (deskMode ? " desk" : "") + '">' +
        '<span id="mpClock">' + nowClockStr() + "</span>" +
        '<div class="mp-island" id="mpIsland">' + (UI.busy ? "生成中..." : "Meta") + "</div>" +
        '<div class="mp-sb-right">' + ico("signal", 13) + ico("wifi", 13) + renderBatterySvg() + "</div>" +
        "</div>" +
        pipHtml +
        '<div class="mp-body" style="z-index:2;">' + bodyHtml + "</div>" +
        tabbarHtml +
        '<div class="mp-homebar-wrap' + (deskMode ? " desk" : "") + '" id="mpHomebar" style="z-index:2;"><div class="mp-homebar"></div></div>' +
        (UI.locked ? renderLockScreenWithOpacity(lockOp) : "") +
        renderModal() +
        "</div>";

      bindRenderedEvents();

      // 1. 同界面重绘时恢复所有输入框
      Object.keys(savedInputValues).forEach((id) => {
        const el = root.querySelector("#" + id);
        if (el && !el.disabled) el.value = savedInputValues[id];
      });

      // 2. 跨界面返回聊天/短信时，从 UI.inputDrafts 恢复未发送的草稿文字
      const newChatField = root.querySelector("#mpChatField");
      if (newChatField && !newChatField.disabled && UI.activeConvId) {
        const draftTxt = UI.inputDrafts["chat_" + UI.activeConvId];
        if (typeof draftTxt === "string") newChatField.value = draftTxt;
        newChatField.addEventListener("input", () => {
          UI.inputDrafts["chat_" + UI.activeConvId] = newChatField.value;
        });
      }
      const newSmsField = root.querySelector("#mpSmsField");
      if (newSmsField && UI.activeConvId) {
        const draftSms = UI.inputDrafts["sms_" + UI.activeConvId];
        if (typeof draftSms === "string") newSmsField.value = draftSms;
        newSmsField.addEventListener("input", () => {
          UI.inputDrafts["sms_" + UI.activeConvId] = newSmsField.value;
        });
      }

      if (savedActiveId) {
        const focusEl = root.querySelector("#" + savedActiveId);
        if (focusEl) {
          try {
            focusEl.focus();
            if (savedSelStart !== null && typeof focusEl.setSelectionRange === "function") {
              focusEl.setSelectionRange(savedSelStart, savedSelEnd);
            }
          } catch (_) {}
        }
      }

      if (savedChatScroll !== null) {
        const newChatEl = root.querySelector("#mpChatMsgs");
        if (newChatEl) newChatEl.scrollTop = savedChatScroll;
      }
      if (savedPageScroll !== null) {
        const newScrollEl = root.querySelector(".mp-scroll");
        if (newScrollEl) newScrollEl.scrollTop = savedPageScroll;
      }
    }

    let _spDrag = null;
    let _slideDrag = null;
    let _deskIconDrag = null;
    let _phoneDrag = null;
    let _phoneOffset = { x: 0, y: 0 };

    function applyPhoneOffset(x, y) {
      const vw = PW.innerWidth || 375;
      const vh = PW.innerHeight || 760;
      const maxX = Math.max(120, vw * 0.45);
      const maxY = Math.max(180, vh * 0.45);
      _phoneOffset.x = Math.round(Math.max(-maxX, Math.min(maxX, x)));
      _phoneOffset.y = Math.round(Math.max(-maxY, Math.min(maxY, y)));
      root.style.setProperty("--mp-ox", _phoneOffset.x + "px");
      root.style.setProperty("--mp-oy", _phoneOffset.y + "px");
    }

    on(D, "mousemove", (e) => {
      if (_phoneDrag) _phoneDrag.move(e.clientX, e.clientY);
      if (_spDrag) _spDrag.move(e.clientX, e.clientY);
      if (_slideDrag) _slideDrag.move(e.clientX);
      if (_deskIconDrag) _deskIconDrag.move(e.clientX, e.clientY);
    }, true);
    on(D, "mouseup", (e) => {
      if (_phoneDrag) _phoneDrag.end();
      if (_spDrag) _spDrag.end();
      if (_slideDrag) _slideDrag.end();
      if (_deskIconDrag) _deskIconDrag.end(e.clientX, e.clientY);
    }, true);
    on(D, "touchmove", (e) => {
      if (!e.touches || !e.touches[0]) return;
      if (_phoneDrag) _phoneDrag.move(e.touches[0].clientX, e.touches[0].clientY);
      if (_spDrag) _spDrag.move(e.touches[0].clientX, e.touches[0].clientY);
      if (_slideDrag) _slideDrag.move(e.touches[0].clientX);
      if (_deskIconDrag) _deskIconDrag.move(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true, capture: true });
    on(D, "touchend", (e) => {
      if (_phoneDrag) _phoneDrag.end();
      if (_spDrag) _spDrag.end();
      if (_slideDrag) _slideDrag.end();
      if (_deskIconDrag) {
        const t = (e.changedTouches && e.changedTouches[0]) || { clientX: 0, clientY: 0 };
        _deskIconDrag.end(t.clientX, t.clientY);
      }
    }, { passive: true, capture: true });
    on(D, "touchcancel", () => {
      if (_phoneDrag) _phoneDrag.end();
      if (_spDrag) _spDrag.end();
      if (_slideDrag) _slideDrag.end();
    }, { passive: true, capture: true });

        function bindSpriteDrag() {
      const el = root.querySelector("#mpSpriteFloat");
      const box = root.querySelector(".mp-body");
      if (!el || !box) return;
      let moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
      const start = (cx, cy) => {
        const r = el.getBoundingClientRect();
        moved = false;
        sx = cx;
        sy = cy;
        ox = cx - r.left;
        oy = cy - r.top;
        _spDrag = {
          move(mx, my) {
            if (!moved && Math.hypot(mx - sx, my - sy) < 6) return;
            moved = true;
            const br = box.getBoundingClientRect();
            const nx = Math.max(8, Math.min(br.width - 56, mx - br.left - ox));
            const ny = Math.max(52, Math.min(br.height - 104, my - br.top - oy));
            el.style.left = nx + "px"; el.style.top = ny + "px";
            if (C.sprites[UI.activeConvId]) { C.sprites[UI.activeConvId].x = Math.round(nx); C.sprites[UI.activeConvId].y = Math.round(ny); }
          },
          end() {
            _spDrag = null;
            if (moved) { saveChatState(); return; }
            UI.view = "star_hub";
            UI.starTab = "sprite";
            render();
          }
        };
      };
      el.onmousedown = (e) => { e.preventDefault(); start(e.clientX, e.clientY); };
      el.ontouchstart = (e) => { if (e.touches && e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY); };
    }

        function bindSlideUnlock() {
      const track = root.querySelector("#mpSlideTrack");
      const knob = root.querySelector("#mpSlideKnob");
      if (!track || !knob) return;
      let startX = 0, curDx = 0, dragging = false, unlocked = false;
      const maxDx = 190;

      const doUnlock = () => {
        if (unlocked) return;
        unlocked = true;
        dragging = false;
        _slideDrag = null;
        UI.locked = false;
        render();
      };

      const onMove = (mx) => {
        if (!dragging || unlocked) return;
        curDx = Math.max(0, Math.min(maxDx, mx - startX));
        knob.style.transform = "translateX(" + curDx + "px)";
        // 拉到 65% 距离直接秒进桌面，不用等松手
        if (curDx >= maxDx * 0.65) {
          doUnlock();
        }
      };

      const onEnd = () => {
        if (!dragging || unlocked) return;
        dragging = false;
        _slideDrag = null;
        if (curDx >= maxDx * 0.45 || curDx < 6) {
          doUnlock();
        } else {
          knob.style.transition = "transform .2s ease";
          knob.style.transform = "translateX(0px)";
        }
      };

      const start = (cx) => {
        startX = cx;
        curDx = 0;
        dragging = true;
        unlocked = false;
        knob.style.transition = "none";
        _slideDrag = { move: onMove, end: onEnd };
      };

      // 同时绑定在 track 和 knob 上，避免 root 阻止冒泡导致 document 收不到 touchend
      track.onmousedown = (e) => { e.preventDefault(); start(e.clientX); };
      track.ontouchstart = (e) => {
        if (e.touches && e.touches[0]) start(e.touches[0].clientX);
      };
      track.ontouchmove = (e) => {
        if (e.touches && e.touches[0]) onMove(e.touches[0].clientX);
      };
      track.ontouchend = () => onEnd();
      track.ontouchcancel = () => onEnd();
      track.onclick = () => {
        if (!unlocked) doUnlock();
      };
    }

    function readSTWorldBookEntries() {
      const out = [];
      try {
        const ctx = getSTContext();
        if (!ctx) return out;
        const ch = Array.isArray(ctx.characters) ? ctx.characters.find((x) => x.name === ctx.name2) : null;
        const cBook = ch && (ch.data && ch.data.character_book ? ch.data.character_book.entries : ch.character_book && ch.character_book.entries);
        const wi = (ctx.world_info && ctx.world_info.entries) || (ctx.worldInfo && ctx.worldInfo.entries);
        const pushList = (raw, srcName) => {
          if (!raw) return;
          const arr = Array.isArray(raw) ? raw : Object.values(raw);
          arr.forEach((e) => {
            if (!e) return;
            const keys = (Array.isArray(e.key) ? e.key : (e.key ? [e.key] : [])).concat(Array.isArray(e.keys) ? e.keys : []).map((k) => String(k).trim()).filter(Boolean);
            const enabled = e.enabled !== false && e.enabled !== 0 && !e.disable && !e.disabled;
            out.push({
              title: String(e.comment || e.name || keys[0] || "未命名条目").slice(0, 40),
              content: String(e.content || ""),
              keywords: keys,
              type: keys.length ? "keyword" : "always",
              source: srcName,
              enabled
            });
          });
        };
        pushList(cBook, "角色卡世界书");
        pushList(wi, "全局世界书");
      } catch (_) {}
      return out;
    }

    function bindFileToInput(fileInput, onDataUrl) {
      if (!fileInput) return;
      fileInput.onchange = () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        compressImageFile(f, 760, (url) => onDataUrl(url, f));
      };
    }

    function handleDeskSlotTap(pageIdx, slotIdx) {
      const arr = G.desktop.pages[pageIdx] || [];
      if (!UI.deskSelectedSlot) {
        if (!arr[slotIdx]) return;
        UI.deskSelectedSlot = { page: pageIdx, idx: slotIdx };
        render();
        return;
      }
      const sp = UI.deskSelectedSlot.page, si = UI.deskSelectedSlot.idx;
      if (sp === pageIdx && si === slotIdx) {
        UI.deskSelectedSlot = null;
        render();
        return;
      }
      const srcArr = G.desktop.pages[sp];
      const dstArr = G.desktop.pages[pageIdx];
      if (!srcArr || !dstArr || !srcArr[si] || !dstArr[slotIdx]) {
        UI.deskSelectedSlot = null;
        render();
        return;
      }
      const srcItem = srcArr[si];
      const dstItem = dstArr[slotIdx];
      const srcIsBig = (srcItem.type === "widget" || srcItem.type === "spacer") && srcItem.shape && srcItem.shape !== "1x1";
      const dstIsBig = (dstItem.type === "widget" || dstItem.type === "spacer") && dstItem.shape && dstItem.shape !== "1x1";

      if (sp === pageIdx && (srcIsBig || dstIsBig)) {
        const [moved] = srcArr.splice(si, 1);
        srcArr.splice(slotIdx, 0, moved);
      } else {
        srcArr[si] = dstItem;
        dstArr[slotIdx] = srcItem;
      }
      UI.deskSelectedSlot = null;
      saveGlobal();
      render();
    }

    function bindRenderedEvents() {
      const island = root.querySelector("#mpIsland");
      if (island) island.onclick = () => togglePhone(false);

      const hb = root.querySelector("#mpHomebar");
      let hbDragged = false;
      let lastHbTap = 0;

      const startWholePhoneDrag = (cx, cy) => {
        const startOx = _phoneOffset.x;
        const startOy = _phoneOffset.y;
        hbDragged = false;
        _phoneDrag = {
          move(mx, my) {
            if (!hbDragged && Math.hypot(mx - cx, my - cy) < 8) return;
            hbDragged = true;
            applyPhoneOffset(startOx + (mx - cx), startOy + (my - cy));
          },
          end() {
            _phoneDrag = null;
          }
        };
      };

      // 1. 按住手机外围那一圈黑色金属壳可拖动
      root.onmousedown = (e) => {
        if (e.target === root) { e.preventDefault(); startWholePhoneDrag(e.clientX, e.clientY); }
      };
      root.ontouchstart = (e) => {
        if (e.target === root && e.touches && e.touches[0]) {
          startWholePhoneDrag(e.touches[0].clientX, e.touches[0].clientY);
        }
      };

      // 2. 按住底部小白条滑动=挪动手机；轻点=回桌面/收起；双击=归位正中心
      if (hb) {
        hb.style.touchAction = "none";
        hb.onmousedown = (e) => { e.preventDefault(); startWholePhoneDrag(e.clientX, e.clientY); };
        hb.ontouchstart = (e) => {
          if (e.touches && e.touches[0]) startWholePhoneDrag(e.touches[0].clientX, e.touches[0].clientY);
        };
        hb.onclick = () => {
          if (hbDragged) { hbDragged = false; return; }
          const now = Date.now();
          if (now - lastHbTap < 300) {
            applyPhoneOffset(0, 0);
            showToast("手机位置已归位居中");
            lastHbTap = 0;
            return;
          }
          lastHbTap = now;
          if (UI.locked) return;
          if (UI.view !== "home") { UI.view = "home"; UI.chatDrawer = null; UI.msgPlusMenu = false; render(); }
          else togglePhone(false);
        };
      }

      bindSlideUnlock();

      // 说明书 (Guide App) 交互事件
      const guideSearchTog = root.querySelector("#mpGuideSearchTog");
      if (guideSearchTog) guideSearchTog.onclick = () => {
        UI.guideShowSearch = !UI.guideShowSearch;
        if (!UI.guideShowSearch) UI.guideSearchKw = "";
        render();
        if (UI.guideShowSearch) {
          const inp = root.querySelector("#mpGuideSearchInp");
          if (inp) inp.focus();
        }
      };
      const guideAuthorBtn = root.querySelector("#mpGuideAuthorBtn");
      if (guideAuthorBtn) guideAuthorBtn.onclick = () => {
        UI.guideMode = UI.guideMode === "author" ? "toc" : "author";
        render();
      };
      const guideBackToc = root.querySelector("#mpGuideBackToc");
      if (guideBackToc) guideBackToc.onclick = () => {
        UI.guideMode = "toc";
        UI.guideItemId = "";
        render();
      };
      const guideBackTocBtn = root.querySelector("#mpGuideBackTocBtn");
      if (guideBackTocBtn) guideBackTocBtn.onclick = () => {
        UI.guideMode = "toc";
        UI.guideItemId = "";
        render();
      };
      const bindGuideInnerClicks = () => {
        root.querySelectorAll("[data-guide-open]").forEach((el) => {
          el.onclick = () => {
            UI.guideItemId = el.getAttribute("data-guide-open");
            UI.guideMode = "article";
            UI.guideShowSearch = false;
            UI.guideSearchKw = "";
            render();
            const sc = root.querySelector(".mp-scroll");
            if (sc) sc.scrollTop = 0;
          };
        });
        const backBtnInner = root.querySelector("#mpGuideBackTocBtn");
        if (backBtnInner) backBtnInner.onclick = () => {
          UI.guideMode = "toc";
          UI.guideItemId = "";
          render();
        };
      };
      bindGuideInnerClicks();
      const guideSearchInp = root.querySelector("#mpGuideSearchInp");
      if (guideSearchInp) {
        guideSearchInp.oninput = () => {
          UI.guideSearchKw = guideSearchInp.value;
          const clr = root.querySelector("#mpGuideSearchClear");
          if (clr) clr.style.display = UI.guideSearchKw ? "inline-block" : "none";
          const box = root.querySelector("#mpGuideScrollBox");
          if (box) {
            box.innerHTML = buildGuideScrollHtml();
            bindGuideInnerClicks();
          }
        };
      }
      const guideSearchClear = root.querySelector("#mpGuideSearchClear");
      if (guideSearchClear) guideSearchClear.onclick = () => {
        UI.guideSearchKw = "";
        render();
      };

      const emgBtn = root.querySelector("#mpEmergencyBtn");
      if (emgBtn) emgBtn.onclick = () => showToast("Meta 紧急通道 · 信号正常");
      const backCoverBtn = root.querySelector("#mpBackLockCoverBtn");
      if (backCoverBtn) backCoverBtn.onclick = () => { UI.lockCover = true; UI.lockInput = ""; render(); };
      const lockCoverArea = root.querySelector("#mpLockCoverArea");
      if (lockCoverArea) {
        let lsy = 0;
        lockCoverArea.addEventListener("touchstart", (e) => { if (e.touches && e.touches[0]) lsy = e.touches[0].clientY; }, { passive: true });
        lockCoverArea.addEventListener("touchend", (e) => {
          const ey = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientY : lsy;
          if (lsy - ey > 28) { UI.lockCover = false; render(); }
        }, { passive: true });
        lockCoverArea.onclick = () => { UI.lockCover = false; render(); };
      }

      root.querySelectorAll("[data-lock-key]").forEach((btn) => {
        btn.onclick = () => {
          const k = btn.getAttribute("data-lock-key");
          if (k === "del") UI.lockInput = UI.lockInput.slice(0, -1);
          else if (UI.lockInput.length < 4) UI.lockInput += k;
          if (UI.lockInput.length === 4) {
            if (UI.lockInput === C.passcode) { UI.locked = false; UI.lockInput = ""; }
            else { UI.lockInput = ""; showToast("密码错误", true); }
          }
          render();
        };
      });

      root.querySelectorAll("[data-home-page]").forEach((dot) => {
        dot.onclick = () => { UI.homePage = parseInt(dot.getAttribute("data-home-page"), 10) || 0; render(); };
      });

      const homeArea = root.querySelector("#mpHomeTouchArea");
      if (homeArea) {
        let sx = 0, sy = 0, lx = 0;
        const startSwipe = (cx, cy) => { sx = cx; sy = cy; lx = cx; };
        const moveSwipe = (cx) => { lx = cx; };
        const endSwipe = (ex, ey) => {
          if (_deskIconDrag || !sx) return;
          const dx = ex - sx;
          const dy = Math.abs(ey - sy);
          sx = 0;
          if (Math.abs(dx) > 36 && Math.abs(dx) > dy * 1.15) {
            const maxP = G.desktop.pages.length - 1;
            if (dx < 0 && UI.homePage < maxP) { UI.homePage++; render(); }
            else if (dx > 0 && UI.homePage > 0) { UI.homePage--; render(); }
          }
        };
        homeArea.addEventListener("touchstart", (e) => { if (e.touches && e.touches[0]) startSwipe(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
        homeArea.addEventListener("touchmove", (e) => { if (e.touches && e.touches[0]) moveSwipe(e.touches[0].clientX); }, { passive: true });
        homeArea.addEventListener("touchend", (e) => {
          const t = (e.changedTouches && e.changedTouches[0]) || { clientX: lx, clientY: sy };
          endSwipe(t.clientX, t.clientY);
        }, { passive: true });
      }

      root.querySelectorAll("[data-w-act]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const [act, pStr, iStr] = b.getAttribute("data-w-act").split(":");
          const pIdx = parseInt(pStr, 10), sIdx = parseInt(iStr, 10);
          const pg = G.desktop.pages[pIdx];
          const item = pg && pg[sIdx];
          if (!item) return;
          if (act === "shape") {
            const list = item.type === "spacer" ? ["1x1", "2x1", "3x1", "4x1"] : (WIDGET_SHAPES[item.wType] || ["2x2", "4x1", "2x1"]);
            const curI = list.indexOf(item.shape || "2x2");
            item.shape = list[(curI + 1) % list.length];
          } else if (act === "variant") {
            item.variant = ((item.variant || 0) + 1) % 3;
          } else if (act === "prevp" && pIdx > 0) {
            const moved = pg.splice(sIdx, 1)[0];
            G.desktop.pages[pIdx - 1].push(moved);
            UI.homePage = pIdx - 1;
            UI.deskSelectedSlot = null;
            cleanupDesktopPages();
          } else if (act === "nextp") {
            const moved = pg.splice(sIdx, 1)[0];
            if (pIdx + 1 >= G.desktop.pages.length) G.desktop.pages.push([]);
            G.desktop.pages[pIdx + 1].push(moved);
            UI.homePage = pIdx + 1;
            UI.deskSelectedSlot = null;
            cleanupDesktopPages();
          } else if (act === "del") {
            pg.splice(sIdx, 1);
            UI.deskSelectedSlot = null;
            cleanupDesktopPages();
          }
          saveGlobal(); render();
        };
      });

      const addWidgetModalBtn = root.querySelector("#mpAddWidgetModalBtn");
      if (addWidgetModalBtn) addWidgetModalBtn.onclick = () => { UI.modal = "add_widget_modal"; render(); };
      root.querySelectorAll("[data-add-new-widget]").forEach((b) => {
        b.onclick = () => {
          const wt = b.getAttribute("data-add-new-widget");
          const pg = G.desktop.pages[UI.homePage] || G.desktop.pages[0];
          const defMap = {
            glass_clock: { uid: uid("w"), type: "widget", wType: "glass_clock", shape: "4x2", text: todayLabel() },
            round_clock: { uid: uid("w"), type: "widget", wType: "round_clock", shape: "2x2" },
            disc: { uid: uid("w"), type: "widget", wType: "disc", shape: "2x2", img: "", title: "Meta Sound", text: "轻点黑胶换封面" },
            magazine: { uid: uid("w"), type: "widget", wType: "magazine", shape: "2x2", img: "", title: "VOGUE META", text: "点击更换画报封面" },
            stamp: { uid: uid("w"), type: "widget", wType: "stamp", shape: "2x2", img: "", text: "META AIR MAIL" },
            ins_card: { uid: uid("w"), type: "widget", wType: "ins_card", shape: "2x2", img: "", title: "INSTANT", text: "点击更换卡片相片" },
            uxu_group: { uid: uid("w"), type: "widget", wType: "uxu_group", shape: "2x2", variant: 1, lines: ["U・x・U 次元信号连接中", "今日宜：摸鱼 · 发呆", "保持心跳，万事胜意"] },
            memo: { uid: uid("w"), type: "widget", wType: "memo", shape: "2x2", memoId: G.desktop.pinnedMemoId || "memo_default" },
            calendar: { uid: uid("w"), type: "widget", wType: "calendar", shape: "2x1", text: "Meta 日历 · 宜推进剧情" },
            search: { uid: uid("w"), type: "widget", wType: "search", shape: "4x1", text: "Search Meta Space..." },
            clock: { uid: uid("w"), type: "widget", wType: "clock", shape: "4x1" },
            spacer: { uid: uid("sp"), type: "spacer", shape: "2x1" }
          };
          if (defMap[wt]) {
            const padIdx = pg.findIndex((x) => x && x._autoPad);
            if (padIdx !== -1) pg.splice(padIdx, 0, defMap[wt]);
            else pg.push(defMap[wt]);
            normalizePageGrid(UI.homePage);
          }
          saveGlobal(); UI.modal = null; render(); showToast("小组件已添加到当前页");
        };
      });

      const wImgInput = root.querySelector("#mpWidgetImgInput");
      if (wImgInput) {
        wImgInput.onchange = () => {
          const f = wImgInput.files && wImgInput.files[0];
          if (!f || !UI._editingWidgetPos) return;
          const { pIdx, sIdx } = UI._editingWidgetPos;
          compressImageFile(f, 720, (url) => {
            const item = G.desktop.pages[pIdx] && G.desktop.pages[pIdx][sIdx];
            if (item) {
              item.img = url;
              saveGlobal();
              render();
              showToast("小组件图片已更换");
            }
          });
        };
      }
      root.querySelectorAll("[data-w-img]").forEach((el) => {
        el.onclick = (e) => {
          if (UI.deskEdit) return;
          if (e.target.closest("[data-w-txt]") || e.target.closest(".mp-w-tools")) return;
          e.stopPropagation();
          const [pStr, iStr] = el.getAttribute("data-w-img").split(":");
          UI._editingWidgetPos = { pIdx: parseInt(pStr, 10), sIdx: parseInt(iStr, 10) };
          if (wImgInput) wImgInput.click();
        };
      });
      root.querySelectorAll("[data-w-txt]").forEach((el) => {
        el.onclick = (e) => {
          e.stopPropagation();
          const [pStr, iStr] = el.getAttribute("data-w-txt").split(":");
          const item = G.desktop.pages[parseInt(pStr, 10)] && G.desktop.pages[parseInt(pStr, 10)][parseInt(iStr, 10)];
          if (!item) return;
          if (["disc", "magazine", "ins_card"].includes(item.wType)) {
            const nt = PW.prompt("修改小组件主标题：", item.title || "");
            if (nt !== null) item.title = nt;
          }
          const nx = PW.prompt("修改小组件副标题/签名文字：", item.text || "");
          if (nx !== null) item.text = nx;
          saveGlobal();
          render();
        };
      });

      root.querySelectorAll("[data-edit-uxu-item]").forEach((el) => {
        el.onclick = (e) => {
          if (UI.deskEdit) return;
          e.stopPropagation();
          const [pStr, iStr, lStr] = el.getAttribute("data-edit-uxu-item").split(":");
          const item = G.desktop.pages[parseInt(pStr, 10)][parseInt(iStr, 10)];
          if (!item || !Array.isArray(item.lines)) return;
          const nv = PW.prompt("编辑气泡文字：", item.lines[parseInt(lStr, 10)] || "");
          if (nv !== null) { item.lines[parseInt(lStr, 10)] = nv; saveGlobal(); render(); }
        };
      });
      root.querySelectorAll("[data-open-memo-widget]").forEach((el) => {
        el.onclick = () => {
          if (UI.deskEdit) return;
          UI.view = "app_memo"; render();
        };
      });
      root.querySelectorAll("[data-edit-search-w]").forEach((el) => {
        el.onclick = (e) => {
          if (UI.deskEdit) return;
          e.stopPropagation();
          const [pStr, iStr] = el.getAttribute("data-edit-search-w").split(":");
          const item = G.desktop.pages[parseInt(pStr, 10)][parseInt(iStr, 10)];
          if (!item) return;
          const nv = PW.prompt("自定义搜索栏文字：", item.text || "");
          if (nv !== null) { item.text = nv; saveGlobal(); render(); }
        };
      });
      root.querySelectorAll("[data-edit-cal-w]").forEach((el) => {
        el.onclick = (e) => {
          if (UI.deskEdit) return;
          e.stopPropagation();
          const [pStr, iStr] = el.getAttribute("data-edit-cal-w").split(":");
          const item = G.desktop.pages[parseInt(pStr, 10)][parseInt(iStr, 10)];
          if (!item) return;
          const nv = PW.prompt("自定义日历底部文字：", item.text || "Meta 日历 · 宜推进剧情");
          if (nv !== null) { item.text = nv; saveGlobal(); render(); }
        };
      });

      const mvLeftBtn = root.querySelector("#mpDeskMoveLeft");
      if (mvLeftBtn) mvLeftBtn.onclick = (e) => {
        e.stopPropagation();
        const s = UI.deskSelectedSlot;
        if (!s) return;
        const pg = G.desktop.pages[s.page];
        if (pg && s.idx > 0) {
          const tmp = pg[s.idx - 1];
          pg[s.idx - 1] = pg[s.idx];
          pg[s.idx] = tmp;
          s.idx -= 1;
          saveGlobal(); render();
        }
      };
      const mvRightBtn = root.querySelector("#mpDeskMoveRight");
      if (mvRightBtn) mvRightBtn.onclick = (e) => {
        e.stopPropagation();
        const s = UI.deskSelectedSlot;
        if (!s) return;
        const pg = G.desktop.pages[s.page];
        if (pg && s.idx < pg.length - 1) {
          const tmp = pg[s.idx + 1];
          pg[s.idx + 1] = pg[s.idx];
          pg[s.idx] = tmp;
          s.idx += 1;
          saveGlobal(); render();
        }
      };
      const toPrevPageBtn = root.querySelector("#mpDeskToPrevPage");
      if (toPrevPageBtn) toPrevPageBtn.onclick = (e) => {
        e.stopPropagation();
        const s = UI.deskSelectedSlot;
        if (!s || s.page <= 0) return;
        const pg = G.desktop.pages[s.page];
        const moved = pg.splice(s.idx, 1)[0];
        if (moved) {
          G.desktop.pages[s.page - 1].push(moved);
          UI.homePage = s.page - 1;
          UI.deskSelectedSlot = { page: UI.homePage, idx: G.desktop.pages[UI.homePage].length - 1 };
          cleanupDesktopPages();
          saveGlobal(); render();
        }
      };
      const toNextPageBtn = root.querySelector("#mpDeskToNextPage");
      if (toNextPageBtn) toNextPageBtn.onclick = (e) => {
        e.stopPropagation();
        const s = UI.deskSelectedSlot;
        if (!s) return;
        const pg = G.desktop.pages[s.page];
        const moved = pg.splice(s.idx, 1)[0];
        if (moved) {
          if (s.page + 1 >= G.desktop.pages.length) G.desktop.pages.push([]);
          G.desktop.pages[s.page + 1].push(moved);
          UI.homePage = s.page + 1;
          UI.deskSelectedSlot = { page: UI.homePage, idx: G.desktop.pages[UI.homePage].length - 1 };
          cleanupDesktopPages();
          saveGlobal(); render();
        }
      };
      const putInFolderBtn = root.querySelector("#mpDeskPutInFolder");
      if (putInFolderBtn) putInFolderBtn.onclick = (e) => {
        e.stopPropagation();
        const s = UI.deskSelectedSlot;
        if (!s) return;
        const pg = G.desktop.pages[s.page];
        const item = pg && pg[s.idx];
        if (!item || item.type !== "app") return;

        const allFolders = [];
        G.desktop.pages.forEach((p) => p.forEach((it) => { if (it && it.type === "folder") allFolders.push(it); }));
        const folderHint = allFolders.length ? ("已有文件夹：" + allFolders.map((f) => f.name).join("、") + "\n") : "";
        const targetName = PW.prompt(folderHint + "输入要放入的文件夹名称（若输入新名字将自动新建文件夹）：", allFolders[0] ? allFolders[0].name : "收纳夹");
        if (!targetName || !targetName.trim()) return;
        const fname = targetName.trim();
        let existFld = allFolders.find((f) => f.name === fname);
        if (existFld) {
          if (!existFld.apps.includes(item.id)) existFld.apps.push(item.id);
          pg.splice(s.idx, 1);
        } else {
          pg[s.idx] = { uid: uid("fld"), type: "folder", id: uid("fld"), name: fname, apps: [item.id] };
        }
        UI.deskSelectedSlot = null;
        cleanupDesktopPages();
        saveGlobal(); render();
        showToast("已放入文件夹「" + fname + "」");
      };

      const openGrpReqBtn = root.querySelector("#mpOpenGroupReqsBtn");
      if (openGrpReqBtn) openGrpReqBtn.onclick = () => { UI.meSub = "group_reqs"; UI.view = "me_sub"; render(); };
      root.querySelectorAll("[data-greq-act]").forEach((b) => {
        b.onclick = () => {
          const [act, grid] = b.getAttribute("data-greq-act").split(":");
          const r = (C.groupRequests || []).find((x) => x.id === grid);
          if (!r || r.status !== "pending") return;
          const grp = C.groups.find((g) => g.id === r.groupId || g.name === r.groupName);
          const uName = getUserDisplayName();
          r.handledBy = uName;
          r.handledTs = nowFullStr();
          if (act === "accept") {
            r.status = "accepted";
            if (grp) {
              ensureContactExists(r.applicant, "", false);
              if (!grp.members.includes(r.applicant)) grp.members.push(r.applicant);
              pushMsg(grp.id, { role: "sys", c: uName + " 批准了 " + r.applicant + " 的入群申请" });
            }
            saveChatState(); render(); showToast("已批准 " + r.applicant + " 入群");
          } else if (act === "reject") {
            r.status = "rejected";
            if (grp) {
              pushMsg(grp.id, { role: "sys", c: uName + " 拒绝了 " + r.applicant + " 的入群申请" });
            }
            saveChatState(); render(); showToast("已拒绝 " + r.applicant + " 的入群申请");
          }
        };
      });

      const openFreqBtn = root.querySelector("#mpOpenFriendReqsBtn");
      if (openFreqBtn) openFreqBtn.onclick = () => { UI.meSub = "friend_reqs"; UI.view = "me_sub"; render(); };
      root.querySelectorAll("[data-freq-act]").forEach((b) => {
        b.onclick = () => {
          const [act, rid] = b.getAttribute("data-freq-act").split(":");
          const r = (C.friendRequests || []).find((x) => x.id === rid);
          if (!r || r.status !== "pending") return;
          const inp = root.querySelector('[data-freq-inp="' + rid + '"]');
          const txt = inp ? inp.value.trim() : "";
          const uName = getUserDisplayName();
          if (act === "accept") {
            r.status = "accepted";
            r.acceptedTs = nowFullStr();
            if (txt) r.logs.push({ sender: uName, text: txt, ts: nowFullStr() });
            let ct = findContactByNameOrRemark(r.npcName);
            if (!ct) {
              ct = ensureContactExists(r.npcName, "", true);
              if (ct && r.avatar) ct.avatar = r.avatar;
            } else {
              ct.deletedByUser = false;
              ct.deletedByAI = false;
              if (!ct.avatar && r.avatar) ct.avatar = r.avatar;
            }
            if (ct) {
              pushMsg(ct.id, { role: "sys", c: "你已通过 " + r.npcName + " 的好友申请" });
              if (txt) pushMsg(ct.id, { role: "user", sender: uName, t: "text", c: txt });
            }
            saveChatState(); render(); showToast("已添加 " + r.npcName + " 为好友");
          } else if (act === "reject") {
            r.status = "rejected";
            r.rejectedTs = nowFullStr();
            r.logs.push({ sender: uName, text: txt || "拒绝了你的好友申请", ts: nowFullStr() });
            saveChatState(); render(); showToast("已拒绝申请（本次申请已作废）");
          } else if (act === "reply") {
            if (txt) {
              r.logs.push({ sender: uName, text: txt, ts: nowFullStr() });
              inp.value = "";
              saveChatState();
              render();
            }
            const now = Date.now();
            if (!UI._freqReplyTap) UI._freqReplyTap = { id: "", ts: 0 };
            if (UI._freqReplyTap.id === rid && (now - UI._freqReplyTap.ts) < 900) {
              UI._freqReplyTap = { id: "", ts: 0 };
              requestFriendValidationReply(rid, "");
            } else {
              UI._freqReplyTap = { id: rid, ts: now };
              showToast(txt ? "已添加回复，连续点两次「回复」触发对方回应" : "再点一次「回复」触发对方回应");
            }
          }
        };
      });

      root.querySelectorAll("[data-grp-add-friend]").forEach((b) => {
        b.onclick = () => {
          const npcName = b.getAttribute("data-grp-add-friend");
          const reason = PW.prompt("向「" + npcName + "」发送好友申请（可输入验证消息）：", "我是群里的 " + getUserDisplayName());
          if (reason === null) return;
          UI.modal = null;
          requestAddGroupNpcFriend(UI.activeGroupId, npcName, reason.trim());
        };
      });
      const inviteCustomNpcBtn = root.querySelector("#mpGrpInviteCustomNpcBtn");
      if (inviteCustomNpcBtn) inviteCustomNpcBtn.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (!grp) return;
        const nm = PW.prompt("输入要拉进群的自定义新 NPC 名字：", "");
        if (!nm || !nm.trim()) return;
        const cleanNm = nm.trim();
        ensureContactExists(cleanNm, "", false);
        if (!grp.members.includes(cleanNm)) {
          grp.members.push(cleanNm);
          pushMsg(grp.id, { role: "sys", c: getUserDisplayName() + " 邀请了 " + cleanNm + " 加入群聊" });
          saveChatState(); render(); showToast(cleanNm + " 已加入群聊");
        }
      };
      const grpEnLv = root.querySelector("#mpGrpEnableLv");
      if (grpEnLv) grpEnLv.onchange = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) { grp.enableLevels = grpEnLv.checked; saveChatState(); render(); }
      };
      const grpWearLv = root.querySelector("#mpGrpWearLv");
      if (grpWearLv) grpWearLv.onchange = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) {
          if (!grp.wearLevel) grp.wearLevel = {};
          grp.wearLevel[getUserDisplayName()] = grpWearLv.checked;
          saveChatState(); render();
        }
      };
      const grpSaveLvNames = root.querySelector("#mpGrpSaveLvNames");
      if (grpSaveLvNames) grpSaveLvNames.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        const raw = (root.querySelector("#mpGrpLvNamesInp").value || "").trim();
        const parts = raw.split(/[,，、/]/).map((s) => s.trim()).filter(Boolean);
        if (parts.length !== 6) return showToast("请用逗号分隔填写完整的 6 个等级名称", true);
        if (grp) { grp.levelNames = parts; saveChatState(); render(); showToast("群等级名称已更新"); }
      };
      const grpEnTitle = root.querySelector("#mpGrpEnableTitle");
      if (grpEnTitle) grpEnTitle.onchange = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) { grp.enableTitles = grpEnTitle.checked; saveChatState(); render(); }
      };
      const grpWearTitle = root.querySelector("#mpGrpWearTitle");
      if (grpWearTitle) grpWearTitle.onchange = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) {
          if (!grp.wearTitle) grp.wearTitle = {};
          grp.wearTitle[getUserDisplayName()] = grpWearTitle.checked;
          saveChatState(); render();
        }
      };
      root.querySelectorAll("[data-grp-set-title]").forEach((b) => {
        b.onclick = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          const nm = b.getAttribute("data-grp-set-title");
          if (!grp) return;
          if (!grp.memberTitles) grp.memberTitles = {};
          const nv = PW.prompt("设置「" + nm + "」的群专属头衔（留空则清除头衔）：", grp.memberTitles[nm] || "");
          if (nv !== null) {
            const newTitle = nv.trim();
            grp.memberTitles[nm] = newTitle;
            const uName = getUserDisplayName();
            pushMsg(grp.id, {
              role: "sys",
              c: newTitle
                ? (uName + " 授予了 " + nm + " 专属群头衔「" + newTitle + "」")
                : (uName + " 取消了 " + nm + " 的专属群头衔")
            });
            UI.modal = null;
            saveChatState(); render(); showToast("群头衔已保存并在群内提示");
          }
        };
      });

      root.querySelectorAll("[data-p-scope]").forEach((sel) => {
        sel.onchange = () => {
          const p = G.presets.find((x) => x.id === sel.getAttribute("data-p-scope"));
          if (p) {
            p.scope = sel.value;
            saveGlobal();
            render();
            const lbl = sel.value === "private" ? "仅私聊使用" : sel.value === "group" ? "仅群聊使用" : "私聊+群聊通用";
            showToast(p.name + " 已绑定为：" + lbl);
          }
        };
      });

      const chatMsgsArea = root.querySelector("#mpChatMsgs");
      if (chatMsgsArea) {
        chatMsgsArea.addEventListener("click", (e) => {
          if (UI.activeActionMsgId && !e.target.closest(".mp-msg-line") && !e.target.closest(".mp-msg-act-bar")) {
            UI.activeActionMsgId = null;
            render();
          }
        });
      }
            if (!UI._msgTapTracker) UI._msgTapTracker = { id: "", count: 0, lastTs: 0 };
      root.querySelectorAll("[data-msg-hold]").forEach((el) => {
        const mid = el.getAttribute("data-msg-hold");
        el.addEventListener("click", (e) => {
          if (e.target.closest(".mp-msg-act-bar") || e.target.closest("button")) return;
          const now = Date.now();
          const tr = UI._msgTapTracker;
          if (tr.id === mid && (now - tr.lastTs) <= 3000) {
            tr.count += 1;
          } else {
            tr.id = mid;
            tr.count = 1;
          }
          tr.lastTs = now;
          if (tr.count >= 5) {
            tr.count = 0;
            UI.activeActionMsgId = UI.activeActionMsgId === mid ? null : mid;
            render();
          }
        });
      });

      root.querySelectorAll("[data-chat-theme]").forEach((b) => {
        b.onclick = () => {
          G.appearance.chatTheme = b.getAttribute("data-chat-theme");
          saveGlobal(); render();
        };
      });
      bindFileToInput(root.querySelector("#mpChatBgFileInp"), (url) => {
        const inp = root.querySelector("#mpChatBgUrlInp");
        if (inp) inp.value = url;
        showToast("通用聊天背景已载入，请点保存");
      });
      const saveChatThemeBtn = root.querySelector("#mpSaveChatThemeBtn");
      if (saveChatThemeBtn) saveChatThemeBtn.onclick = () => {
        G.appearance.chatFontFamily = (root.querySelector("#mpChatFontInp").value || "").trim();
        G.appearance.chatBgUrl = (root.querySelector("#mpChatBgUrlInp").value || "").trim();
        saveGlobal(); render(); showToast("聊天外观设置已保存");
      };
      const resetChatThemeBtn = root.querySelector("#mpResetChatThemeBtn");
      if (resetChatThemeBtn) resetChatThemeBtn.onclick = () => {
        G.appearance.chatTheme = "day";
        G.appearance.chatFontFamily = "";
        G.appearance.chatBgUrl = "";
        saveGlobal(); render(); showToast("已恢复默认聊天外观");
      };
      bindFileToInput(root.querySelector("#mpCtChatBgFile"), (url) => {
        const inp = root.querySelector("#mpCtChatBgInp");
        if (inp) inp.value = url;
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) { ct.chatBg = url; saveChatState(); render(); showToast("单独聊天背景已生效"); }
      });
      const ctChatBgSave = root.querySelector("#mpCtChatBgSave");
      if (ctChatBgSave) ctChatBgSave.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) {
          ct.chatBg = (root.querySelector("#mpCtChatBgInp").value || "").trim();
          saveChatState(); render(); showToast("单独聊天背景已保存");
        }
      };
      const ctChatBgClear = root.querySelector("#mpCtChatBgClear");
      if (ctChatBgClear) ctChatBgClear.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) { ct.chatBg = ""; saveChatState(); render(); showToast("已清除单独聊天背景"); }
      };

      root.querySelectorAll("[data-p-tog-enable]").forEach((chk) => {
        chk.onchange = () => {
          const p = G.presets.find((x) => x.id === chk.getAttribute("data-p-tog-enable"));
          if (p) {
            p.enabled = chk.checked;
            saveGlobal(); render();
            showToast(p.name + (p.enabled ? " 已启用" : " 已停用"));
          }
        };
      });

      const exitDeskEdit = root.querySelector("#mpExitDeskEdit");
      if (exitDeskEdit) exitDeskEdit.onclick = (e) => {
        e.stopPropagation();
        _deskIconDrag = null;
        clearAllDragGhosts();
        UI.deskEdit = false;
        UI.deskSelectedSlot = null;
        cleanupDesktopPages();
        saveGlobal();
        render();
      };

            root.querySelectorAll("[data-desk-slot]").forEach((el) => {
        let lpTimer = null;
        let lpTriggered = false;
        const [pStr, iStr] = el.getAttribute("data-desk-slot").split(":");
        const curPage = parseInt(pStr, 10), curIdx = parseInt(iStr, 10);
        const clearLp = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };

        const startDragOrLp = (cx, cy, e) => {
          if (e.target.closest(".mp-w-tools")) return;
          lpTriggered = false;
          clearLp();
          if (!UI.deskEdit) {
            lpTimer = setTimeout(() => {
              lpTriggered = true;
              UI.deskEdit = true;
              UI.deskSelectedSlot = { page: curPage, idx: curIdx };
              render();
            }, 450);
            return;
          }
          const itemObj = G.desktop.pages[curPage] && G.desktop.pages[curPage][curIdx];
          if (!itemObj) return;

          let moved = false;
          let ghostEl = null;
          let lastHoverEl = null;
          let lastEdgeSwitch = 0;
          const rect = el.getBoundingClientRect();

          _deskIconDrag = {
            move(mx, my) {
              if (!moved && Math.hypot(mx - cx, my - cy) > 6) {
                moved = true;
                el.classList.add("dragging");
                ghostEl = el.cloneNode(true);
                ghostEl.classList.add("mp-drag-ghost");
                ghostEl.style.cssText =
                  "position:fixed;left:" + rect.left + "px;top:" + rect.top + "px;width:" + rect.width + "px;height:" + rect.height + "px;" +
                  "z-index:2147483646;pointer-events:none;opacity:0.92;transform:scale(1.08);transition:none;animation:none;";
                D.body.appendChild(ghostEl);
              }
              if (!moved) return;

              if (ghostEl) {
                ghostEl.style.left = (mx - rect.width / 2) + "px";
                ghostEl.style.top = (my - rect.height / 2) + "px";
              }

              const hit = D.elementFromPoint(mx, my);
              const slotEl = hit && hit.closest ? hit.closest("[data-desk-slot]") : null;
              if ( lastHoverEl && lastHoverEl !== slotEl ) lastHoverEl.classList.remove("drag-over");
              if ( slotEl && slotEl !== el ) {
                slotEl.classList.add("drag-over");
                lastHoverEl = slotEl;
              }

              const scr = root.querySelector(".mp-screen");
              if (scr && Date.now() - lastEdgeSwitch > 700) {
                const sr = scr.getBoundingClientRect();
                if (mx < sr.left + 24 && UI.homePage > 0) {
                  lastEdgeSwitch = Date.now();
                  if (ghostEl) { ghostEl.remove(); ghostEl = null; }
                  const mv = G.desktop.pages[curPage].splice(curIdx, 1)[0];
                  normalizePageGrid(curPage);
                  UI.homePage--;
                  const dstPg = G.desktop.pages[UI.homePage];
                  const padIdx = dstPg.findIndex((x) => x && x._autoPad);
                  if (padIdx !== -1) dstPg[padIdx] = mv;
                  else dstPg.push(mv);
                  normalizePageGrid(UI.homePage);
                  UI.deskSelectedSlot = { page: UI.homePage, idx: padIdx !== -1 ? padIdx : dstPg.length - 1 };
                  _deskIconDrag = null;
                  saveGlobal();
                  render();
                } else if (mx > sr.right - 24) {
                  lastEdgeSwitch = Date.now();
                  if (ghostEl) { ghostEl.remove(); ghostEl = null; }
                  const mv = G.desktop.pages[curPage].splice(curIdx, 1)[0];
                  normalizePageGrid(curPage);
                  if (UI.homePage + 1 >= G.desktop.pages.length) G.desktop.pages.push([]);
                  UI.homePage++;
                  const dstPg = G.desktop.pages[UI.homePage];
                  const padIdx = dstPg.findIndex((x) => x && x._autoPad);
                  if (padIdx !== -1) dstPg[padIdx] = mv;
                  else dstPg.push(mv);
                  normalizePageGrid(UI.homePage);
                  UI.deskSelectedSlot = { page: UI.homePage, idx: padIdx !== -1 ? padIdx : dstPg.length - 1 };
                  _deskIconDrag = null;
                  saveGlobal();
                  render();
                }
              }
            },
            end(ex, ey) {
              _deskIconDrag = null;
              el.classList.remove("dragging");
              if (lastHoverEl) lastHoverEl.classList.remove("drag-over");
              if (ghostEl) { ghostEl.remove(); ghostEl = null; }
              if (!moved) return;

              const hit = D.elementFromPoint(ex, ey);
              const slotEl = hit && hit.closest ? hit.closest("[data-desk-slot]") : null;
              if (slotEl) {
                const [tpStr, tiStr] = slotEl.getAttribute("data-desk-slot").split(":");
                const tp = parseInt(tpStr, 10), ti = parseInt(tiStr, 10);
                if (tp === curPage && ti !== curIdx) {
                  const pg = G.desktop.pages[curPage];
                  const srcItem = pg[curIdx];
                  const dstItem = pg[ti];
                  const isBig = (it) => it && (it.type === "widget" || it.type === "spacer") && it.shape && it.shape !== "1x1";
                  if (isBig(srcItem) || isBig(dstItem)) {
                    const [mv] = pg.splice(curIdx, 1);
                    pg.splice(ti, 0, mv);
                  } else {
                    pg[curIdx] = dstItem;
                    pg[ti] = srcItem;
                  }
                  UI.deskSelectedSlot = { page: tp, idx: ti };
                  saveGlobal();
                  render();
                }
              }
            }
          };
        };

        el.onmousedown = (e) => startDragOrLp(e.clientX, e.clientY, e);
        el.onmouseup = clearLp;
        el.ontouchstart = (e) => { if (e.touches && e.touches[0]) startDragOrLp(e.touches[0].clientX, e.touches[0].clientY, e); };
        el.ontouchmove = clearLp;
        el.ontouchend = clearLp;

        el.onclick = (e) => {
          clearLp();
          if (lpTriggered) { lpTriggered = false; return; }
          if (e.target.closest(".mp-w-tools")) return;
          if (UI.deskEdit) {
            e.stopPropagation();
            handleDeskSlotTap(curPage, curIdx);
            return;
          }
          const fid = el.getAttribute("data-open-folder");
          if (fid) {
            UI.modal = "folder_modal";
            UI.modalData = { folderId: fid };
            render();
            return;
          }
          const act = el.getAttribute("data-home-act");
          if (act) {
            UI.view = act;
            UI.shopSearchKw = "";
            UI.shopTab = "discover";
            UI.shopDetailItem = null;
            render();
          }
        };
      });

      root.querySelectorAll(".mp-dock [data-home-act]").forEach((el) => {
        el.onclick = () => { UI.view = el.getAttribute("data-home-act"); render(); };
      });
      root.querySelectorAll("[data-folder-open-app]").forEach((el) => {
        el.onclick = (e) => {
          e.stopPropagation();
          const targetApp = el.getAttribute("data-folder-open-app");
          UI.modal = null;
          UI.modalData = null;
          UI.shopSearchKw = "";
          UI.shopTab = "discover";
          UI.shopDetailItem = null;
          UI.view = targetApp;
          render();
        };
      });
      root.querySelectorAll("[data-folder-rename]").forEach((b) => {
        b.onclick = () => {
          const f = findDeskFolderById(b.getAttribute("data-folder-rename"));
          const inp = root.querySelector("#mpFolderRenameInp");
          if (f && inp && inp.value.trim()) { f.name = inp.value.trim(); saveGlobal(); render(); showToast("已改名"); }
        };
      });
      root.querySelectorAll("[data-folder-out-app]").forEach((b) => {
        b.onclick = () => {
          const [fid, aid] = b.getAttribute("data-folder-out-app").split(":");
          const f = findDeskFolderById(fid);
          if (!f) return;
          f.apps = (f.apps || []).filter((x) => x !== aid);
          const targetArr = G.desktop.pages[UI.homePage] || G.desktop.pages[0];
          targetArr.push({ uid: uid("app"), type: "app", id: aid });
          if (f.apps.length === 0) {
            G.desktop.pages.forEach((pg, pi) => {
              G.desktop.pages[pi] = pg.filter((x) => x.id !== fid);
            });
            cleanupDesktopPages();
            UI.modal = null;
          }
          saveGlobal(); render();
        };
      });

      root.querySelectorAll("[data-go-home]").forEach((b) => { b.onclick = () => { UI.view = "home"; UI.msgPlusMenu = false; render(); }; });
      root.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { UI.tab = b.getAttribute("data-tab"); UI.view = "app_chat"; UI.msgPlusMenu = false; render(); }; });
      root.querySelectorAll("[data-go-back-chatapp]").forEach((b) => { b.onclick = () => { UI.view = "app_chat"; UI.chatDrawer = null; render(); }; });
      root.querySelectorAll("[data-back-settings]").forEach((b) => { b.onclick = () => { UI.view = "app_settings"; render(); }; });
      root.querySelectorAll("[data-back-sms]").forEach((b) => { b.onclick = () => { UI.view = "app_sms"; render(); }; });
      root.querySelectorAll("[data-back-chat]").forEach((b) => { b.onclick = () => { UI.view = "chat"; render(); scrollChatBottom(); }; });

      root.querySelectorAll("[data-sel-spack]").forEach((b) => {
        b.onclick = () => { UI.activePackId = b.getAttribute("data-sel-spack"); render(); };
      });
      const newSpackBtn = root.querySelector("#mpNewStickerPackBtn");
      if (newSpackBtn) newSpackBtn.onclick = () => {
        const nm = PW.prompt("输入新表情包组名称：", "");
        if (!nm || !nm.trim()) return;
        const np = { id: uid("sp"), name: nm.trim(), isUserDefault: false, linkedCharIds: [], linkedGroupIds: [], items: [] };
        G.stickerPacks.push(np);
        UI.activePackId = np.id;
        saveGlobal(); render(); showToast("表情包组已创建");
      };
      root.querySelectorAll("[data-rename-spack]").forEach((b) => {
        b.onclick = () => {
          const p = G.stickerPacks.find((x) => x.id === b.getAttribute("data-rename-spack"));
          if (!p) return;
          const nm = PW.prompt("修改表情包组名称：", p.name);
          if (nm && nm.trim()) { p.name = nm.trim(); saveGlobal(); render(); }
        };
      });
      root.querySelectorAll("[data-del-spack]").forEach((b) => {
        b.onclick = () => {
          const pid = b.getAttribute("data-del-spack");
          if (!PW.confirm("确定删除该表情包组？")) return;
          G.stickerPacks = G.stickerPacks.filter((x) => x.id !== pid);
          UI.activePackId = "sp_user";
          saveGlobal(); render();
        };
      });
      root.querySelectorAll("[data-link-spack]").forEach((b) => {
        b.onclick = () => {
          UI.modal = "link_spack_chars";
          UI.modalData = { packId: b.getAttribute("data-link-spack") };
          render();
        };
      });
      const saveLinkSpack = root.querySelector("#mpSaveLinkSpack");
      if (saveLinkSpack) saveLinkSpack.onclick = () => {
        const p = G.stickerPacks.find((x) => x.id === (UI.modalData && UI.modalData.packId));
        if (p) {
          p.linkedCharIds = Array.from(root.querySelectorAll(".mp-spack-char-chk:checked")).map((c) => c.value);
          p.linkedGroupIds = Array.from(root.querySelectorAll(".mp-spack-cg-chk:checked")).map((c) => c.value);
          saveGlobal();
          showToast("表情包组绑定已保存");
        }
        UI.modal = null; UI.modalData = null; render();
      };
      root.querySelectorAll("[data-add-to-spack]").forEach((b) => {
        b.onclick = () => {
          UI.modal = "add_sticker";
          UI.modalData = { packId: b.getAttribute("data-add-to-spack"), stkId: "", name: "", src: "" };
          render();
        };
      });
      root.querySelectorAll("[data-batch-to-spack]").forEach((b) => {
        b.onclick = () => {
          UI.modal = "batch_add_sticker";
          UI.modalData = { packId: b.getAttribute("data-batch-to-spack") };
          render();
        };
      });
      const saveBatchStk = root.querySelector("#mpSaveBatchStk");
      if (saveBatchStk) saveBatchStk.onclick = () => {
        ensureStickerPacksMigrated();
        const packId = (UI.modalData && UI.modalData.packId) || "sp_user";
        const pack = G.stickerPacks.find((p) => p.id === packId) || getUserStickerPack();
        if (!Array.isArray(pack.items)) pack.items = [];
        const raw = (root.querySelector("#mpBatchStkInp").value || "").trim();
        if (!raw) return showToast("请输入表情包内容", true);
        const lines = raw.split(/\r?\n/);
        let added = 0;
        lines.forEach((line) => {
          const s = line.trim();
          if (!s) return;
          let m = s.match(/^[【\[](.+?)[】\]]\s*(https?:\/\/\S+|data:image\/\S+)/i);
          if (!m) m = s.match(/^([^:：\s]+)[:：\s]+(https?:\/\/\S+|data:image\/\S+)/i);
          if (m) {
            const name = m[1].trim();
            const src = m[2].trim();
            if (name && src) {
              pack.items.push({ id: uid("stk"), name, src });
              added++;
            }
          }
        });
        if (!added) return showToast("未识别到有效格式，请按【描述】URL 填写", true);
        saveGlobal();
        UI.modal = null;
        UI.modalData = null;
        render();
        showToast("成功批量导入 " + added + " 个表情包");
      };
      root.querySelectorAll("[data-edit-stk-item]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const [pid, sid] = b.getAttribute("data-edit-stk-item").split(":");
          const p = G.stickerPacks.find((x) => x.id === pid);
          const it = p && (p.items || []).find((x) => x.id === sid);
          if (it) {
            UI.modal = "add_sticker";
            UI.modalData = { packId: pid, stkId: sid, name: it.name, src: it.src };
            render();
          }
        };
      });
      root.querySelectorAll("[data-del-stk-item]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const [pid, sid] = b.getAttribute("data-del-stk-item").split(":");
          const p = G.stickerPacks.find((x) => x.id === pid);
          if (p) {
            p.items = (p.items || []).filter((x) => x.id !== sid);
            saveGlobal(); render();
          }
        };
      });

      const mzCharSel = root.querySelector("#mpMzCharSel");
      if (mzCharSel) mzCharSel.onchange = () => {
        UI.memZoneCharId = mzCharSel.value;
        render();
      };
      root.querySelectorAll("[data-mz-tab]").forEach((b) => {
        b.onclick = () => { UI.memZoneSub = b.getAttribute("data-mz-tab"); render(); };
      });
      const mzTa = root.querySelector("#mpMzMasterTextarea");
      if (mzTa) {
        let mzInputTimer = null;
        mzTa.addEventListener("input", () => {
          if (mzInputTimer) clearTimeout(mzInputTimer);
          mzInputTimer = setTimeout(() => {
            const h = getMzHist(UI.memZoneCharId);
            const curVal = mzTa.value;
            if (h.stack[h.idx] !== curVal) {
              h.stack = h.stack.slice(0, h.idx + 1);
              h.stack.push(curVal);
              if (h.stack.length > 40) h.stack.shift();
              h.idx = h.stack.length - 1;
            }
          }, 300);
        });
      }
      const mzUndoBtn = root.querySelector("#mpMzUndoBtn");
      if (mzUndoBtn) mzUndoBtn.onclick = () => {
        const ta = root.querySelector("#mpMzMasterTextarea");
        if (!ta) return;
        const h = getMzHist(UI.memZoneCharId);
        if (h.stack[h.idx] !== ta.value) {
          h.stack = h.stack.slice(0, h.idx + 1);
          h.stack.push(ta.value);
          h.idx = h.stack.length - 1;
        }
        if (h.idx > 0) {
          h.idx--;
          ta.value = h.stack[h.idx];
          showToast("已返回上一步 (" + (h.idx + 1) + "/" + h.stack.length + ")");
        } else {
          showToast("已经是最早一步了");
        }
      };
      const mzRedoBtn = root.querySelector("#mpMzRedoBtn");
      if (mzRedoBtn) mzRedoBtn.onclick = () => {
        const ta = root.querySelector("#mpMzMasterTextarea");
        if (!ta) return;
        const h = getMzHist(UI.memZoneCharId);
        if (h.idx < h.stack.length - 1) {
          h.idx++;
          ta.value = h.stack[h.idx];
          showToast("已重做下一步 (" + (h.idx + 1) + "/" + h.stack.length + ")");
        } else {
          showToast("已经是最新一步了");
        }
      };
      const mzSaveMasterBtn = root.querySelector("#mpMzSaveMasterBtn");
      if (mzSaveMasterBtn) mzSaveMasterBtn.onclick = () => {
        const ta = root.querySelector("#mpMzMasterTextarea");
        if (!ta) return;
        const h = getMzHist(UI.memZoneCharId);
        if (h.stack[h.idx] !== ta.value) {
          h.stack = h.stack.slice(0, h.idx + 1);
          h.stack.push(ta.value);
          h.idx = h.stack.length - 1;
        }
        applyMemZoneMasterText(UI.memZoneCharId, ta.value);
        render();
        showToast("全量记忆已覆写并同步至后台");
      };
      root.querySelectorAll("[data-mz-img-save]").forEach((b) => {
        b.onclick = () => {
          const id = b.getAttribute("data-mz-img-save");
          if (!C.imageMemories || !C.imageMemories[id]) return;
          const lblInp = root.querySelector('[data-mz-img-lbl="' + id + '"]');
          const descInp = root.querySelector('[data-mz-img-desc="' + id + '"]');
          if (lblInp) C.imageMemories[id].label = lblInp.value.trim() || "图片记忆";
          if (descInp) C.imageMemories[id].desc = descInp.value.trim();
          saveChatState(); render(); showToast("图片文字记忆已更新");
        };
      });
      root.querySelectorAll("[data-mz-img-del]").forEach((b) => {
        b.onclick = () => {
          const id = b.getAttribute("data-mz-img-del");
          if (C.imageMemories && C.imageMemories[id]) {
            delete C.imageMemories[id];
            saveChatState(); render(); showToast("已删除该图片记忆，下次将重新触发视觉识图");
          }
        };
      });
      root.querySelectorAll("[data-mz-st-save]").forEach((b) => {
        b.onclick = () => {
          const [cid, stId] = b.getAttribute("data-mz-st-save").split(":");
          const stObj = (C.statusLogs[cid] || []).find((x) => x.id === stId);
          if (stObj && stObj.data) {
            const eInp = root.querySelector('[data-mz-st-env="' + stId + '"]');
            const aInp = root.querySelector('[data-mz-st-act="' + stId + '"]');
            const mInp = root.querySelector('[data-mz-st-mood="' + stId + '"]');
            if (eInp) stObj.data.env = eInp.value;
            if (aInp) stObj.data.action = aInp.value;
            if (mInp) stObj.data.mood = mInp.value;
            saveChatState(); showToast("状态栏记录已同步修改");
          }
        };
      });
      root.querySelectorAll("[data-del-st-mz]").forEach((b) => {
        b.onclick = () => {
          const [cid, stId] = b.getAttribute("data-del-st-mz").split(":");
          C.statusLogs[cid] = (C.statusLogs[cid] || []).filter((x) => x.id !== stId);
          saveChatState(); render();
        };
      });

      const addMemoBtn = root.querySelector("#mpAddMemoBtn");
      if (addMemoBtn) addMemoBtn.onclick = () => {
        const nm = { id: uid("memo"), title: "新备忘录", content: "", ts: nowFullStr() };
        C.memos.unshift(nm);
        UI.activeMemoId = nm.id;
        UI.view = "memo_edit";
        saveChatState(); render();
      };
      root.querySelectorAll("[data-open-memo]").forEach((el) => {
        el.onclick = () => { UI.activeMemoId = el.getAttribute("data-open-memo"); UI.view = "memo_edit"; render(); };
      });
      root.querySelectorAll("[data-pin-memo]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          G.desktop.pinnedMemoId = b.getAttribute("data-pin-memo");
          saveGlobal(); render(); showToast("已挂到桌面首页");
        };
      });
      root.querySelectorAll("[data-del-memo]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const id = b.getAttribute("data-del-memo");
          C.memos = (C.memos || []).filter((x) => x.id !== id);
          saveChatState(); render();
        };
      });
      const backMemoList = root.querySelector("#mpBackMemoList");
      if (backMemoList) backMemoList.onclick = () => { UI.view = "app_memo"; render(); };
      const saveMemoBtn = root.querySelector("#mpSaveMemoBtn");
      if (saveMemoBtn) saveMemoBtn.onclick = () => {
        const m = (C.memos || []).find((x) => x.id === UI.activeMemoId);
        if (m) {
          m.title = (root.querySelector("#mpMemoTitleInp").value || "").trim() || "无标题";
          m.content = root.querySelector("#mpMemoContentInp").value || "";
          m.ts = nowFullStr();
          if (root.querySelector("#mpMemoPinChk").checked) {
            G.desktop.pinnedMemoId = m.id;
            saveGlobal();
          }
          saveChatState();
        }
        UI.view = "app_memo"; render(); showToast("备忘录已保存");
      };

      root.querySelectorAll("[data-mcp-tog]").forEach((chk) => {
        chk.onchange = () => {
          const t = (G.mcpTools || []).find((x) => x.id === chk.getAttribute("data-mcp-tog"));
          if (t) { t.enabled = chk.checked; saveGlobal(); }
        };
      });
      root.querySelectorAll("[data-mcp-edit]").forEach((b) => {
        b.onclick = () => {
          const t = (G.mcpTools || []).find((x) => x.id === b.getAttribute("data-mcp-edit"));
          if (t) { UI.modal = "mcp_form"; UI.modalData = Object.assign({}, t); render(); }
        };
      });
      root.querySelectorAll("[data-mcp-del]").forEach((b) => {
        b.onclick = () => {
          G.mcpTools = (G.mcpTools || []).filter((x) => x.id !== b.getAttribute("data-mcp-del"));
          saveGlobal(); render();
        };
      });
      const saveMcpForm = root.querySelector("#mpSaveMcpForm");
      if (saveMcpForm) saveMcpForm.onclick = () => {
        const name = (root.querySelector("#mpMcpName").value || "").trim();
        const desc = (root.querySelector("#mpMcpDesc").value || "").trim();
        const schema = (root.querySelector("#mpMcpSchema").value || "").trim() || "{}";
        const prompt = (root.querySelector("#mpMcpPrompt").value || "").trim();
        if (!name) return showToast("请填写工具名", true);
        if (UI.modalData && UI.modalData.id) {
          const t = G.mcpTools.find((x) => x.id === UI.modalData.id);
          if (t) Object.assign(t, { name, desc, schema, prompt });
        } else {
          G.mcpTools.push({ id: uid("mcp"), name, desc, schema, prompt, enabled: true });
        }
        saveGlobal(); UI.modal = null; UI.modalData = null; render();
      };

      const msgPlusBtn = root.querySelector("#mpMsgPlusBtn");
      if (msgPlusBtn) msgPlusBtn.onclick = (e) => { e.stopPropagation(); UI.msgPlusMenu = !UI.msgPlusMenu; render(); };
      const menuSearch = root.querySelector("#mpMenuSearch");
      if (menuSearch) menuSearch.onclick = () => { UI.msgPlusMenu = false; UI.showSearchBar = true; render(); };
      const searchInput = root.querySelector("#mpSearchInput");
      if (searchInput) searchInput.oninput = () => {
        UI.searchFilter = searchInput.value;
        const box = root.querySelector("#mpMsgListBox");
        if (box) {
          box.innerHTML = buildMessagesListHtml();
          box.querySelectorAll("[data-open-conv]").forEach((el) => {
            el.onclick = () => {
              UI.activeConvId = el.getAttribute("data-open-conv");
              C.unread[UI.activeConvId] = 0;
              saveChatState();
              UI.view = "chat"; UI.chatDrawer = null; UI.quoteMsg = null; UI.msgPlusMenu = false;
              restartAutoTimer(UI.activeConvId);
              render(); scrollChatBottom();
            };
          });
        }
      };

      const closeSearch = root.querySelector("#mpCloseSearch");
      if (closeSearch) closeSearch.onclick = () => { UI.showSearchBar = false; UI.searchFilter = ""; render(); };

      root.querySelectorAll("[data-open-conv]").forEach((el) => {
        el.onclick = () => {
          UI.activeConvId = el.getAttribute("data-open-conv");
          C.unread[UI.activeConvId] = 0;
          saveChatState();
          UI.view = "chat"; UI.chatDrawer = null; UI.quoteMsg = null; UI.msgPlusMenu = false;
          restartAutoTimer(UI.activeConvId);
          render(); scrollChatBottom();
        };
      });
      root.querySelectorAll("[data-open-sms]").forEach((el) => {
        el.onclick = () => {
          UI.activeConvId = el.getAttribute("data-open-sms");
          C.smsUnread[UI.activeConvId] = 0;
          saveChatState();
          UI.view = "sms_chat";
          render(); scrollChatBottom();
        };
      });
      root.querySelectorAll("[data-open-contact]").forEach((el) => {
        el.onclick = () => { UI.activeContactId = el.getAttribute("data-open-contact"); UI.view = "contact_detail"; render(); };
      });
      root.querySelectorAll("[data-open-group]").forEach((el) => {
        el.onclick = () => { UI.activeGroupId = el.getAttribute("data-open-group"); UI.view = "group_detail"; render(); };
      });

      const addCgBtn = root.querySelector("#mpAddCgBtn");
      if (addCgBtn) addCgBtn.onclick = () => {
        const nm = (root.querySelector("#mpNewCgName").value || "").trim();
        if (!nm) return showToast("请输入分组名称", true);
        if (!Array.isArray(C.contactGroups)) C.contactGroups = [];
        C.contactGroups.push({ id: uid("cg"), name: nm });
        saveChatState(); render(); showToast("分组已创建");
      };
      root.querySelectorAll("[data-del-cgroup]").forEach((b) => {
        b.onclick = () => {
          const gid = b.getAttribute("data-del-cgroup");
          C.contactGroups = (C.contactGroups || []).filter((g) => g.id !== gid);
          (C.contacts || []).forEach((c) => { if (c.groupId === gid) c.groupId = ""; });
          saveChatState(); render();
        };
      });

      const goAddCt = root.querySelector("#mpGoAddContactPage");
      if (goAddCt) goAddCt.onclick = () => { UI.contactDraft = {}; UI.view = "contact_edit_page"; render(); };
      root.querySelectorAll("[data-edit-contact]").forEach((el) => {
        el.onclick = () => {
          const ct = C.contacts.find((c) => c.id === el.getAttribute("data-edit-contact"));
          if (ct) { UI.contactDraft = Object.assign({}, ct); UI.view = "contact_edit_page"; render(); }
        };
      });
      const backCtEdit = root.querySelector("#mpBackFromContactEdit");
      if (backCtEdit) backCtEdit.onclick = () => {
        UI.view = UI.contactDraft && UI.contactDraft.id ? "contact_detail" : "app_chat";
        render();
      };
      const impMainCard = root.querySelector("#mpImpFromMainCard");
      if (impMainCard) impMainCard.onclick = () => {
        const info = readSTMainCardInfo();
        root.querySelector("#mpCtName").value = info.name || "";
        root.querySelector("#mpCtAvatar").value = info.avatar || "";
        root.querySelector("#mpCtPersona").value = info.persona || "";
        showToast("已填入当前主页角色卡信息");
      };
      const impWbSel = root.querySelector("#mpImpFromWbSelect");
      if (impWbSel) impWbSel.onchange = () => {
        const idx = parseInt(impWbSel.value, 10);
        const list = readSTWorldBookEntries();
        if (!isNaN(idx) && list[idx]) {
          root.querySelector("#mpCtName").value = list[idx].title;
          root.querySelector("#mpCtPersona").value = list[idx].content;
          showToast("已从世界书条目载入");
        }
      };
      // 实时把你在联系人编辑页打的每一个字（备注、网名、本名等）同步进 UI.contactDraft，彻底防止重绘丢失
      const syncCtDraftFromDOM = () => {
        if (!UI.contactDraft) UI.contactDraft = {};
        const nEl = root.querySelector("#mpCtName"); if (nEl) UI.contactDraft.name = nEl.value;
        const nkEl = root.querySelector("#mpCtNickname"); if (nkEl) UI.contactDraft.nickname = nkEl.value;
        const rmEl = root.querySelector("#mpCtRemark"); if (rmEl) UI.contactDraft.remark = rmEl.value;
        const stEl = root.querySelector("#mpCtStatus"); if (stEl) UI.contactDraft.onlineStatus = stEl.value;
        const gEl = root.querySelector("#mpCtGroupId"); if (gEl) UI.contactDraft.groupId = gEl.value;
        const avEl = root.querySelector("#mpCtAvatar"); if (avEl) UI.contactDraft.avatar = avEl.value;
        const pEl = root.querySelector("#mpCtPersona"); if (pEl) UI.contactDraft.persona = pEl.value;
      };
      ["#mpCtName", "#mpCtNickname", "#mpCtRemark", "#mpCtStatus", "#mpCtGroupId", "#mpCtAvatar", "#mpCtPersona"].forEach((sel) => {
        const el = root.querySelector(sel);
        if (el) {
          el.addEventListener("input", syncCtDraftFromDOM);
          el.addEventListener("change", syncCtDraftFromDOM);
        }
      });
      bindFileToInput(root.querySelector("#mpCtAvatarFile"), (url) => {
        syncCtDraftFromDOM();
        const inp = root.querySelector("#mpCtAvatar"); if (inp) inp.value = url;
        UI.contactDraft.avatar = url;
        showToast("头像已载入");
      });
      const saveCtPage = root.querySelector("#mpSaveContactPage");
      if (saveCtPage) saveCtPage.onclick = () => {
        syncCtDraftFromDOM();
        const d = UI.contactDraft || {};
        const name = (d.name || "").trim();
        if (!name) return showToast("请填写角色本名", true);
        const nickname = (d.nickname || "").trim();
        const av = (d.avatar || "").trim();
        const remark = (d.remark || "").trim();
        const onlineStatus = (d.onlineStatus || "").trim() || "在线";
        const groupId = d.groupId || "";
        const persona = (d.persona || "").trim();
        const editId = d.id || UI.activeContactId;
        const existingCt = editId ? C.contacts.find((x) => x.id === editId) : null;
        if (existingCt) {
          existingCt.name = name;
          existingCt.nickname = nickname;
          existingCt.avatar = av;
          existingCt.remark = remark;
          existingCt.onlineStatus = onlineStatus;
          existingCt.groupId = groupId;
          existingCt.persona = persona;
          UI.activeContactId = existingCt.id;
          UI.view = "contact_detail";
        } else {
          const newCt = { id: uid("ct"), name, nickname, avatar: av, remark, onlineStatus, groupId, persona, blockedByUser: false, blockedByAI: false, deletedByUser: false, deletedByAI: false, customApi: { enabled: false, url: "", key: "", model: "" } };
          C.contacts.push(newCt);
          UI.tab = "contacts";
          UI.view = "app_chat";
        }
        UI.contactDraft = null;
        saveChatState(); render(); showToast("角色资料与备注已保存");
      };

      root.querySelectorAll("[data-ct-bind-spack]").forEach((chk) => {
        chk.onchange = () => {
          const pid = chk.getAttribute("data-ct-bind-spack");
          const pack = (G.stickerPacks || []).find((p) => p.id === pid);
          const cid = UI.activeContactId;
          if (!pack || !cid) return;
          if (!Array.isArray(pack.linkedCharIds)) pack.linkedCharIds = [];
          if (chk.checked) {
            if (!pack.linkedCharIds.includes(cid)) pack.linkedCharIds.push(cid);
          } else {
            pack.linkedCharIds = pack.linkedCharIds.filter((x) => x !== cid);
          }
          saveGlobal(); render(); showToast("表情包绑定已更新");
        };
      });

      const readCtApiDraft = (ct) => {
        const old = (ct && ct.customApi) || {};
        const authType = root.querySelector("#mpCtAuthType") ? root.querySelector("#mpCtAuthType").value : (old.authType || "openai");
        return {
          enabled: root.querySelector("#mpCtApiEnable") ? root.querySelector("#mpCtApiEnable").checked : !!old.enabled,
          authType,
          url: root.querySelector("#mpCtApiUrl") ? root.querySelector("#mpCtApiUrl").value.trim() : (old.url || ""),
          key: root.querySelector("#mpCtApiKey") ? root.querySelector("#mpCtApiKey").value.trim() : (old.key || ""),
          vertexRegion: root.querySelector("#mpCtVertexRegion") ? root.querySelector("#mpCtVertexRegion").value.trim() : (old.vertexRegion || "us-central1"),
          vertexJson: root.querySelector("#mpCtVertexJson") ? root.querySelector("#mpCtVertexJson").value.trim() : (old.vertexJson || ""),
          model: root.querySelector("#mpCtApiModel") ? root.querySelector("#mpCtApiModel").value.trim() : (old.model || "")
        };
      };
      const ctApiEn = root.querySelector("#mpCtApiEnable");
      if (ctApiEn) ctApiEn.onchange = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) {
          ct.customApi = readCtApiDraft(ct);
          saveChatState();
        }
      };
      const ctAuthSel = root.querySelector("#mpCtAuthType");
      if (ctAuthSel) ctAuthSel.onchange = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) {
          ct.customApi = Object.assign(readCtApiDraft(ct), { authType: ctAuthSel.value });
          saveChatState(); render();
        }
      };
      const ctJsonFile = root.querySelector("#mpCtVertexJsonFile");
      if (ctJsonFile) ctJsonFile.onchange = () => {
        const f = ctJsonFile.files && ctJsonFile.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const tx = root.querySelector("#mpCtVertexJson");
          if (tx) tx.value = String(r.result || "").trim();
          showToast("已载入角色独立服务账号 JSON");
        };
        r.readAsText(f);
      };
      const ctFetchModels = root.querySelector("#mpCtFetchModels");
      if (ctFetchModels) ctFetchModels.onclick = async () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        const draft = readCtApiDraft(ct);
        if (draft.authType === "vertex") {
          draft.vertexJson = draft.vertexJson || G.api.vertexJson || "";
          draft.vertexRegion = draft.vertexRegion || G.api.vertexRegion || "us-central1";
        }
        try {
          showToast("正在实时拉取模型列表...");
          const list = await fetchModelsForConfig(draft);
          const sel = root.querySelector("#mpCtModelSel");
          sel.innerHTML = list.map((m) => '<option value="' + esc(m) + '">' + esc(m) + "</option>").join("");
          sel.style.display = "block";
          sel.onchange = () => { root.querySelector("#mpCtApiModel").value = sel.value; };
          if (list[0]) root.querySelector("#mpCtApiModel").value = list[0];
          showToast("已实时拉取 " + list.length + " 个模型");
        } catch (e) { showToast("拉取失败：" + (e.message || e), true); }
      };
      const ctSaveApiBtn = root.querySelector("#mpCtSaveApiBtn");
      if (ctSaveApiBtn) ctSaveApiBtn.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (!ct) return;
        ct.customApi = readCtApiDraft(ct);
        saveChatState(); render(); showToast("角色独立 API 已保存");
      };
      const ctClearApiBtn = root.querySelector("#mpCtClearApiBtn");
      if (ctClearApiBtn) ctClearApiBtn.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) {
          ct.customApi = { enabled: false, authType: "openai", url: "", key: "", vertexRegion: "us-central1", vertexJson: "", model: "" };
          saveChatState(); render(); showToast("已取消独立 API");
        }
      };

      bindFileToInput(root.querySelector("#mpGrpAvatarFile"), (url) => {
        const inp = root.querySelector("#mpGrpAvatarInp");
        if (inp) inp.value = url;
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) {
          grp.avatar = url;
          pushMsg(grp.id, { role: "sys", c: getUserDisplayName() + " 更换了群头像" });
          saveChatState(); render(); showToast("群头像已更新");
        }
      });
      const grpAvSave = root.querySelector("#mpGrpAvatarSave");
      if (grpAvSave) grpAvSave.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        const v = (root.querySelector("#mpGrpAvatarInp").value || "").trim();
        if (grp) {
          grp.avatar = v;
          pushMsg(grp.id, { role: "sys", c: getUserDisplayName() + " 更换了群头像" });
          saveChatState(); render(); showToast("群头像已保存");
        }
      };

      root.querySelectorAll("[data-tog-ann]").forEach((el) => {
        el.onclick = () => {
          const gid = el.getAttribute("data-tog-ann");
          UI.annExpanded[gid] = !UI.annExpanded[gid];
          render();
        };
      });
      const grpRenameBtn = root.querySelector("#mpGrpRenameBtn");
      if (grpRenameBtn) grpRenameBtn.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        const v = (root.querySelector("#mpGrpRenameInp").value || "").trim();
        if (grp && v) { grp.name = v; pushMsg(grp.id, { role: "sys", c: "群名已修改为「" + v + "」" }); saveChatState(); render(); showToast("群名已修改"); }
      };
      const grpAnnSave = root.querySelector("#mpGrpAnnSave");
      if (grpAnnSave) grpAnnSave.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) {
          grp.announcement = (root.querySelector("#mpGrpAnnInp").value || "").trim();
          pushMsg(grp.id, { role: "sys", c: "群公告已更新：" + (grp.announcement || "已清空") });
          saveChatState(); render(); showToast("群公告已发布");
        }
      };
      const grpAnnClear = root.querySelector("#mpGrpAnnClear");
      if (grpAnnClear) grpAnnClear.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) { grp.announcement = ""; saveChatState(); render(); showToast("群公告已清空"); }
      };
      const grpTodoAdd = root.querySelector("#mpGrpTodoAdd");
      if (grpTodoAdd) grpTodoAdd.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        const txt = (root.querySelector("#mpGrpTodoInp").value || "").trim();
        if (grp && txt) {
          if (!Array.isArray(grp.todos)) grp.todos = [];
          grp.todos.push({ id: uid("td"), text: txt, done: false });
          saveChatState(); render();
        }
      };
      root.querySelectorAll("[data-grp-todo-tog]").forEach((chk) => {
        chk.onchange = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          const td = grp && (grp.todos || []).find((x) => x.id === chk.getAttribute("data-grp-todo-tog"));
          if (td) { td.done = chk.checked; saveChatState(); render(); }
        };
      });
      root.querySelectorAll("[data-grp-todo-del]").forEach((b) => {
        b.onclick = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          if (grp) { grp.todos = (grp.todos || []).filter((x) => x.id !== b.getAttribute("data-grp-todo-del")); saveChatState(); render(); }
        };
      });
      root.querySelectorAll("[data-grp-mem-menu]").forEach((b) => {
        b.onclick = () => {
          UI.modal = "grp_member_menu";
          UI.modalData = { memberName: b.getAttribute("data-grp-mem-menu") };
          render();
        };
      });
      root.querySelectorAll("[data-grp-adm]").forEach((b) => {
        b.onclick = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          const nm = b.getAttribute("data-grp-adm");
          if (!grp) return;
          if (!Array.isArray(grp.admins)) grp.admins = [];
          if (grp.admins.includes(nm)) grp.admins = grp.admins.filter((x) => x !== nm);
          else grp.admins.push(nm);
          UI.modal = null; saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-grp-owner]").forEach((b) => {
        b.onclick = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          const nm = b.getAttribute("data-grp-owner");
          if (grp && PW.confirm("确定将群主转让给 " + nm + "？")) {
            grp.owner = nm;
            pushMsg(grp.id, { role: "sys", c: "群主已转让给 " + nm });
            UI.modal = null; saveChatState(); render();
          }
        };
      });
      root.querySelectorAll("[data-grp-mute]").forEach((b) => {
        b.onclick = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          const nm = b.getAttribute("data-grp-mute");
          if (!grp) return;
          if (!Array.isArray(grp.muted)) grp.muted = [];
          if (grp.muted.includes(nm)) grp.muted = grp.muted.filter((x) => x !== nm);
          else grp.muted.push(nm);
          UI.modal = null; saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-grp-kick]").forEach((b) => {
        b.onclick = () => {
          const grp = C.groups.find((g) => g.id === UI.activeGroupId);
          const nm = b.getAttribute("data-grp-kick");
          if (grp) {
            grp.members = (grp.members || []).filter((x) => x !== nm);
            pushMsg(grp.id, { role: "sys", c: nm + " 已被移出群聊" });
            UI.modal = null; saveChatState(); render();
          }
        };
      });
      const grpInviteBtn = root.querySelector("#mpGrpInviteBtn");
      if (grpInviteBtn) grpInviteBtn.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        const sel = root.querySelector("#mpGrpInviteSel");
        if (grp && sel && sel.value) {
          grp.members.push(sel.value);
          pushMsg(grp.id, { role: "sys", c: sel.value + " 加入了群聊" });
          saveChatState(); render();
        }
      };
      const leaveOrDis = root.querySelector("#mpLeaveOrDissolveGrp");
      if (leaveOrDis) leaveOrDis.onclick = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (!grp) return;
        const isOwner = grp.owner === getUserDisplayName();
        if (!PW.confirm(isOwner ? "你是群主，退群将直接解散该群聊，确定继续？" : "确定退出该群聊？")) return;
        C.groups = C.groups.filter((g) => g.id !== grp.id);
        delete C.messages[grp.id];
        delete C.stats[grp.id];
        saveChatState(); UI.view = "app_chat"; render();
      };

      const delFriendOnlyBtn = root.querySelector("#mpDeleteFriendOnlyBtn");
      if (delFriendOnlyBtn) delFriendOnlyBtn.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (!ct) return;
        if (!PW.confirm("确定将「" + displayTitleName(ct) + "」删除好友？（聊天记录与联系人保留，删除后不可直接发消息，但可通过空发或定时触发让对方重新申请加你）")) return;
        ct.deletedByUser = true;
        if (ct.avatar) {
          if (!C.npcVault) C.npcVault = {};
          C.npcVault[ct.name] = Object.assign(C.npcVault[ct.name] || { name: ct.name, persona: ct.persona || "" }, { avatar: ct.avatar });
          (C.friendRequests || []).forEach((r) => {
            if (r.npcName === ct.name || r.npcName === ct.remark) r.avatar = ct.avatar;
          });
        }
        pushMsg(ct.id, { role: "sys", c: "你已将 " + displayTitleName(ct) + " 删除好友" });
        saveChatState(); render(); showToast("已删除好友");
      };
      const reApplyFriendBtn = root.querySelector("#mpReApplyFriendBtn");
      if (reApplyFriendBtn) reApplyFriendBtn.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (!ct) return;
        const reason = PW.prompt("向「" + displayTitleName(ct) + "」发送好友申请验证消息：", "请求重新添加你为好友");
        if (reason === null) return;
        requestAddGroupNpcFriend("", ct.name, reason.trim());
      };
      const reApplyInChatBtn = root.querySelector("#mpReApplyFriendInChat");
      if (reApplyInChatBtn) reApplyInChatBtn.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeConvId);
        if (!ct) return;
        const reason = PW.prompt("向「" + displayTitleName(ct) + "」发送好友申请验证消息：", "请求重新添加你为好友");
        if (reason === null) return;
        requestAddGroupNpcFriend("", ct.name, reason.trim());
      };

      const togPinCt = root.querySelector("#mpTogglePinContact");
      if (togPinCt) togPinCt.onchange = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) { ct.pinned = togPinCt.checked; saveChatState(); showToast(ct.pinned ? "已置顶该会话" : "已取消置顶"); render(); }
      };
      const togPinGrp = root.querySelector("#mpTogglePinGroup");
      if (togPinGrp) togPinGrp.onchange = () => {
        const grp = C.groups.find((g) => g.id === UI.activeGroupId);
        if (grp) { grp.pinned = togPinGrp.checked; saveChatState(); showToast(grp.pinned ? "已置顶本群聊" : "已取消置顶"); render(); }
      };
      const togBlkUser = root.querySelector("#mpToggleBlockUser");
      if (togBlkUser) togBlkUser.onchange = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) {
          ct.blockedByUser = togBlkUser.checked;
          saveChatState();
          showToast(ct.blockedByUser ? "已拉黑该角色" : "已解除拉黑");
          render();
        }
      };
      const forceUnblk = root.querySelector("#mpForceUnblockAI");
      if (forceUnblk) forceUnblk.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeContactId);
        if (ct) {
          ct.blockedByAI = false;
          pushMsg(ct.id, { role: "sys", c: "你已强行解除对方的拉黑限制" });
          saveChatState();
          showToast("已强行解除拉黑");
          render();
        }
      };
      root.querySelectorAll("[data-del-contact]").forEach((b) => {
        b.onclick = () => {
          if (!PW.confirm("确定彻底移除该角色人设与全部聊天记录？")) return;
          const cid = b.getAttribute("data-del-contact");
          const ct = C.contacts.find((c) => c.id === cid);
          if (ct && ct.avatar) {
            if (!C.npcVault) C.npcVault = {};
            C.npcVault[ct.name] = Object.assign(C.npcVault[ct.name] || { name: ct.name, persona: ct.persona || "" }, { avatar: ct.avatar });
            (C.friendRequests || []).forEach((r) => {
              if (r.npcName === ct.name || r.npcName === ct.remark) r.avatar = ct.avatar;
            });
          }
          C.contacts = C.contacts.filter((c) => c.id !== cid);
          delete C.messages[cid];
          delete C.stats[cid];
          delete C.unread[cid];
          saveChatState(); UI.view = "app_chat"; render();
        };
      });

      const quickEditSt = root.querySelector("#mpQuickEditMyStatus");
      if (quickEditSt) quickEditSt.onclick = () => {
        const nv = PW.prompt("设置我的在线状态：", C.userProfile.onlineStatus || "在线");
        if (nv !== null && nv.trim()) {
          C.userProfile.onlineStatus = nv.trim();
          saveChatState(); render(); showToast("在线状态已更新：" + C.userProfile.onlineStatus);
        }
      };

      bindFileToInput(root.querySelector("#mpMeAvFile"), (url) => {
        C.userProfile.avatar = url; saveChatState(); render(); showToast("头像已更新");
      });
      bindFileToInput(root.querySelector("#mpMeBgFile"), (url) => {
        C.userProfile.profileBg = url; saveChatState(); render(); showToast("背景已更新");
      });
      root.querySelectorAll("[data-me-sub]").forEach((el) => {
        el.onclick = () => { UI.meSub = el.getAttribute("data-me-sub"); UI.view = "me_sub"; render(); };
      });
      const editWalletBtn = root.querySelector("#mpEditWalletBtn");
      if (editWalletBtn) editWalletBtn.onclick = () => {
        const val = PW.prompt("输入新的零钱余额：", C.userProfile.wallet || "5200.00");
        if (val !== null && !isNaN(parseFloat(val))) {
          C.userProfile.wallet = parseFloat(val).toFixed(2);
          saveChatState(); render();
        }
      };
      root.querySelectorAll("[data-ip-act]").forEach((b) => {
        b.onclick = () => {
          const [act, id] = b.getAttribute("data-ip-act").split(":");
          const ip = (C.userProfile.intimatePay || []).find((x) => x.id === id);
          if (act === "accept" && ip) {
            ip.status = "active";
            pushMsg(ip.charId, { role: "sys", c: "你已同意绑定 " + ip.charName + " 的亲密付" });
          } else {
            C.userProfile.intimatePay = (C.userProfile.intimatePay || []).filter((x) => x.id !== id);
          }
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-link-up]").forEach((b) => {
        b.onclick = () => { UI.modal = "link_up_chars"; UI.modalData = { upId: b.getAttribute("data-link-up") }; render(); };
      });
      root.querySelectorAll("[data-edit-up]").forEach((b) => {
        b.onclick = () => {
          const p = (C.userProfile.personaList || []).find((x) => x.id === b.getAttribute("data-edit-up"));
          if (p) { UI.modal = "up_form"; UI.modalData = Object.assign({}, p); render(); }
        };
      });
      root.querySelectorAll("[data-del-up]").forEach((b) => {
        b.onclick = () => {
          if ((C.userProfile.personaList || []).length <= 1) return showToast("至少保留一套设定", true);
          C.userProfile.personaList = C.userProfile.personaList.filter((x) => x.id !== b.getAttribute("data-del-up"));
          saveChatState(); render();
        };
      });

      const smsSearchInp = root.querySelector("#mpSmsSearchInp");
      if (smsSearchInp) smsSearchInp.oninput = () => {
        UI.smsSearchKw = smsSearchInp.value;
        const clr = root.querySelector("#mpClearSmsSearch");
        if (clr) clr.style.display = UI.smsSearchKw ? "inline-block" : "none";
        const box = root.querySelector("#mpSmsListBox");
        if (box) {
          box.innerHTML = buildSmsListHtml();
          box.querySelectorAll("[data-open-sms]").forEach((el) => {
            el.onclick = () => {
              UI.activeConvId = el.getAttribute("data-open-sms");
              C.smsUnread[UI.activeConvId] = 0;
              saveChatState();
              UI.view = "sms_chat";
              render(); scrollChatBottom();
            };
          });
        }
      };
      const clearSmsSearch = root.querySelector("#mpClearSmsSearch");
      if (clearSmsSearch) clearSmsSearch.onclick = () => { UI.smsSearchKw = ""; render(); };

      const newUnkSmsBtn = root.querySelector("#mpNewUnknownSmsBtn");
      if (newUnkSmsBtn) newUnkSmsBtn.onclick = () => {
        const curMyPh = C.userProfile.currentSmsPhone || C.userProfile.mainPhone;
        const targetInp = PW.prompt("当前发信号码 [" + curMyPh + "]\n输入角色名字或陌生手机号：", C.contacts[0] ? displayTitleName(C.contacts[0]) : "170-8888-9999");
        if (!targetInp || !targetInp.trim()) return;
        const s = targetInp.trim();
        const idx = parseInt(s, 10) - 1;
        const ct = (!isNaN(idx) && C.contacts[idx]) ? C.contacts[idx] : findContactByNameOrRemark(s);
        const thr = ct ? getOrCreateSmsThread(ct.id, "", curMyPh) : getOrCreateSmsThread("", s, curMyPh);
        UI.activeConvId = thr.id;
        UI.view = "sms_chat";
        saveChatState(); render();
      };
      const delUnkSmsBtn = root.querySelector("#mpDelUnknownSmsBtn");
      if (delUnkSmsBtn) delUnkSmsBtn.onclick = () => {
        if (!PW.confirm("确定删除此短信对话框？")) return;
        const tid = UI.activeConvId;
        C.smsThreads = (C.smsThreads || []).filter((t) => t.id !== tid);
        delete C.smsMessages[tid];
        delete C.smsUnread[tid];
        saveChatState(); UI.view = "app_sms"; render();
      };
      const switchNewNumChat = root.querySelector("#mpSwitchNewNumChat");
      if (switchNewNumChat) switchNewNumChat.onclick = () => {
        const curThr = (C.smsThreads || []).find((t) => t.id === UI.activeConvId);
        const newPh = "176-" + Math.floor(1000 + Math.random() * 9000) + "-" + Math.floor(1000 + Math.random() * 9000);
        C.userProfile.currentSmsPhone = newPh;
        const newThr = curThr ? getOrCreateSmsThread(curThr.charId, curThr.peerPhone, newPh) : getOrCreateSmsThread("", "未知号码", newPh);
        UI.activeConvId = newThr.id;
        saveChatState(); render();
        showToast("已用新虚拟号 " + newPh + " 开启全新对话框");
      };

      const randPhoneBtn = root.querySelector("#mpRandPhoneBtn");
      if (randPhoneBtn) randPhoneBtn.onclick = () => {
        const seg2 = String(Math.floor(1000 + Math.random() * 9000));
        const seg3 = String(Math.floor(1000 + Math.random() * 9000));
        C.userProfile.currentSmsPhone = "176-" + seg2 + "-" + seg3;
        saveChatState(); render(); showToast("已切换虚拟号：" + C.userProfile.currentSmsPhone);
      };
      const setPhoneBtn = root.querySelector("#mpSetPhoneBtn");
      if (setPhoneBtn) setPhoneBtn.onclick = () => {
        const v = PW.prompt("输入发信手机号：", C.userProfile.currentSmsPhone);
        if (v && v.trim()) { C.userProfile.currentSmsPhone = v.trim(); saveChatState(); render(); }
      };
      const restoreMainPhone = root.querySelector("#mpRestoreMainPhone");
      if (restoreMainPhone) restoreMainPhone.onclick = () => {
        C.userProfile.currentSmsPhone = C.userProfile.mainPhone;
        saveChatState(); render(); showToast("已恢复主号");
      };
      const smsSend = root.querySelector("#mpSmsSend");
      const smsField = root.querySelector("#mpSmsField");
      if (smsSend && smsField) {
        const doSms = () => {
          if (UI.busy) {
            abortCurrentGeneration();
            UI.busy = false; UI.busyConvId = ""; UI.streamBubbles = [];
            render(); showToast("已终止生成");
            return;
          }
          const val = smsField.value.trim();
          const thr = (C.smsThreads || []).find((t) => t.id === UI.activeConvId);
          const targetConvId = (thr && thr.charId) ? thr.charId : UI.activeConvId;
          if (!val) {
            requestAIReply(targetConvId, "[后台提示：当前活跃通道为手机短信（号码：" + (thr ? thr.myPhone : C.userProfile.currentSmsPhone) + "）]", true);
            return;
          }
          pushSms(UI.activeConvId, {
            role: "user",
            sender: (thr && thr.myPhone !== C.userProfile.mainPhone) ? ("陌生号码 " + thr.myPhone) : (C.userProfile.realname || getUserDisplayName()),
            phone: thr ? thr.myPhone : (C.userProfile.currentSmsPhone || C.userProfile.mainPhone),
            c: val
          });
          smsField.value = "";
          if (UI.inputDrafts) delete UI.inputDrafts["sms_" + UI.activeConvId];
          render(); scrollChatBottom();

        };
        smsSend.onclick = doSms;
        smsField.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSms(); } };
      }
      root.querySelectorAll("[data-recall-sms]").forEach((b) => {
        b.onclick = () => {
          const m = (C.smsMessages[UI.activeConvId] || []).find((x) => x.id === b.getAttribute("data-recall-sms"));
          if (m) { m.recalled = true; m.seenByAI = Math.random() < (1 / 3); saveChatState(); render(); }
        };
      });
      root.querySelectorAll("[data-del-sms]").forEach((b) => {
        b.onclick = () => {
          C.smsMessages[UI.activeConvId] = (C.smsMessages[UI.activeConvId] || []).filter((x) => x.id !== b.getAttribute("data-del-sms"));
          saveChatState(); render();
        };
      });

      root.querySelectorAll("[data-logs-tab]").forEach((b) => {
        b.onclick = () => { UI.logsTab = b.getAttribute("data-logs-tab"); render(); };
      });
      const logCharSel = root.querySelector("#mpLogCharSel");
      if (logCharSel) logCharSel.onchange = () => { UI.logsCharId = logCharSel.value; render(); };
      const clearLogsBtn = root.querySelector("#mpClearLogsBtn");
      if (clearLogsBtn) clearLogsBtn.onclick = () => { C.apiLogs = []; UI.editingLogId = null; saveChatState(); render(); };

      root.querySelectorAll("[data-log-edit-tog]").forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute("data-log-edit-tog");
          UI.editingLogId = UI.editingLogId === lid ? null : lid;
          render();
        };
      });
      root.querySelectorAll("[data-log-del-one]").forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute("data-log-del-one");
          C.apiLogs = (C.apiLogs || []).filter((x) => x.id !== lid);
          if (UI.editingLogId === lid) UI.editingLogId = null;
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-log-ta]").forEach((ta) => {
        const lid = ta.getAttribute("data-log-ta");
        let logTimer = null;
        ta.addEventListener("input", () => {
          if (logTimer) clearTimeout(logTimer);
          logTimer = setTimeout(() => {
            const h = getLogHist(lid);
            if (h.stack[h.idx] !== ta.value) {
              h.stack = h.stack.slice(0, h.idx + 1);
              h.stack.push(ta.value);
              if (h.stack.length > 30) h.stack.shift();
              h.idx = h.stack.length - 1;
            }
          }, 280);
        });
      });
      root.querySelectorAll("[data-log-undo]").forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute("data-log-undo");
          const ta = root.querySelector("#mpLogEditTa_" + lid);
          if (!ta) return;
          const h = getLogHist(lid);
          if (h.stack[h.idx] !== ta.value) {
            h.stack = h.stack.slice(0, h.idx + 1);
            h.stack.push(ta.value);
            h.idx = h.stack.length - 1;
          }
          if (h.idx > 0) {
            h.idx--;
            ta.value = h.stack[h.idx];
            showToast("已撤销 (" + (h.idx + 1) + "/" + h.stack.length + ")");
          } else {
            showToast("已是最初版本");
          }
        };
      });
      root.querySelectorAll("[data-log-redo]").forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute("data-log-redo");
          const ta = root.querySelector("#mpLogEditTa_" + lid);
          if (!ta) return;
          const h = getLogHist(lid);
          if (h.idx < h.stack.length - 1) {
            h.idx++;
            ta.value = h.stack[h.idx];
            showToast("已重做 (" + (h.idx + 1) + "/" + h.stack.length + ")");
          } else {
            showToast("已是最新版本");
          }
        };
      });
      root.querySelectorAll("[data-log-save-only]").forEach((b) => {
        b.onclick = () => {
          const lid = b.getAttribute("data-log-save-only");
          const ta = root.querySelector("#mpLogEditTa_" + lid);
          const logItem = (C.apiLogs || []).find((x) => x.id === lid);
          if (logItem && ta) {
            logItem.rawReply = ta.value;
            logItem.replyTokens = estimateTokens(ta.value);
            UI.editingLogId = null;
            saveChatState(); render();
            showToast("返回报文修改已保存");
          }
        };
      });
      root.querySelectorAll("[data-log-save-apply]").forEach((b) => {
        b.onclick = async () => {
          const lid = b.getAttribute("data-log-save-apply");
          const ta = root.querySelector("#mpLogEditTa_" + lid);
          const sel = root.querySelector("#mpLogApplyTarget_" + lid);
          const logItem = (C.apiLogs || []).find((x) => x.id === lid);
          if (!logItem || !ta) return;
          const newRaw = ta.value;
          logItem.rawReply = newRaw;
          logItem.replyTokens = estimateTokens(newRaw);
          logItem.status = "OK";

          const targetConvId = (sel && sel.value) || UI.activeConvId || (C.contacts[0] && C.contacts[0].id) || "";
          const conv = getConvMeta(targetConvId) || { id: targetConvId, name: "角色", isGroup: false };
          const isSms = String(logItem.target || "").startsWith("短信");

          const obj = parseJSONSafe(newRaw);
          if (!obj) {
            showToast("JSON 格式解析失败，请检查括号与英文双引号是否闭合", true);
            saveChatState();
            return;
          }
          await applyAIResponseObject(targetConvId, conv, obj, isSms);
          UI.editingLogId = null;
          saveChatState();
          render();
          showToast("已按修改后的报文重新解析并写入数据！");
        };
      });

      root.querySelectorAll("[data-open-star]").forEach((b) => {
       b.onclick = () => { UI.activeConvId = b.getAttribute("data-open-star"); UI.view = "star_hub"; render(); };
      });
      root.querySelectorAll("[data-star-tab]").forEach((b) => {
        b.onclick = () => { UI.starTab = b.getAttribute("data-star-tab"); render(); };
      });
      root.querySelectorAll("[data-del-st]").forEach((b) => {
        b.onclick = () => {
          const id = b.getAttribute("data-del-st");
          C.statusLogs[UI.activeConvId] = (C.statusLogs[UI.activeConvId] || []).filter((x) => x.id !== id);
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-open-floor]").forEach((b) => {
        b.onclick = () => { UI.activeConvId = b.getAttribute("data-open-floor"); UI.view = "floor_panel"; render(); };
      });

      root.querySelectorAll("[data-disc]").forEach((el) => {
        el.onclick = () => {
          const dType = el.getAttribute("data-disc");
          UI.discoverSub = dType;
          if (dType === "moments") { C.momentsUnread = 0; saveChatState(); }
          if (dType === "review") { C.reviewUnread = 0; saveChatState(); }
          UI.view = "discover_sub";
          render();
        };
      });
      root.querySelectorAll("[data-set]").forEach((el) => {
        el.onclick = () => { UI.settingsSub = el.getAttribute("data-set"); UI.view = "settings_sub"; render(); };
      });
      root.querySelectorAll("[data-open-modal]").forEach((el) => {
        el.onclick = () => { UI.modal = el.getAttribute("data-open-modal"); UI.modalData = {}; UI.msgPlusMenu = false; render(); };
      });
      root.querySelectorAll("[data-close-modal]").forEach((el) => {
        el.onclick = (e) => {
          if (el.getAttribute("data-close-modal") === "mask" && e.target !== el) return;
          UI.modal = null; UI.modalData = null; render();
        };
      });

      // 影评留存库事件（搜索、新建文件夹、归档与删除）
      const revSearchInp = root.querySelector("#mpRevSearchInp");
      if (revSearchInp) revSearchInp.oninput = () => {
        UI.reviewSearchKw = revSearchInp.value;
        const box = root.querySelector("#mpRevListBox");
        if (!box) return;
        const folders = C.reviewFolders || [];
        const curFld = UI.reviewFolderId || "all";
        const kw = (UI.reviewSearchKw || "").trim().toLowerCase();
        const filtered = (C.reviews || []).filter((r) => {
          if (curFld !== "all" && r.folderId !== curFld) return false;
          if (kw && !(r.title || "").toLowerCase().includes(kw) && !(r.review || "").toLowerCase().includes(kw) && !(r.username || "").toLowerCase().includes(kw)) return false;
          return true;
        });
        box.innerHTML = filtered.length
          ? filtered.map((r) => {
              const fldOpts = '<option value="">未分类</option>' + folders.map((f) => '<option value="' + esc(f.id) + '"' + (r.folderId === f.id ? " selected" : "") + ">" + esc(f.name) + "</option>").join("");
              return (
                '<div class="mp-card" style="display:flex;flex-direction:column;gap:6px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<span style="font-weight:700;font-size:14px;">' + esc(r.title || (r.username + " 的影评")) + '</span>' +
                '<span style="font-size:14px;color:#18181b;letter-spacing:1px;">' + esc(r.stars || "★★★★☆") + "</span></div>" +
                '<div style="font-size:11.5px;color:#71717a;">' + esc(r.username || "") + " · " + esc(r.ts || "") + "</div>" +
                '<div style="font-size:13.5px;line-height:1.75;white-space:pre-wrap;color:#27272a;margin-top:2px;">' + esc(r.review) + "</div>" +
                '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid #f4f4f5;margin-top:4px;">' +
                '<select class="mp-select" data-move-rev="' + esc(r.id) + '" style="width:auto;padding:3px 8px;font-size:11.5px;">' + fldOpts + "</select>" +
                '<button class="mp-msg-act" data-del-rev="' + esc(r.id) + '">删除</button></div></div>'
              );
            }).join("")
          : '<div class="mp-empty">暂无影评记录</div>';
        box.querySelectorAll("[data-move-rev]").forEach((sel) => {
          sel.onchange = () => {
            const r = (C.reviews || []).find((x) => x.id === sel.getAttribute("data-move-rev"));
            if (r) { r.folderId = sel.value; saveChatState(); render(); }
          };
        });
        box.querySelectorAll("[data-del-rev]").forEach((b) => {
          b.onclick = () => {
            C.reviews = (C.reviews || []).filter((x) => x.id !== b.getAttribute("data-del-rev"));
            saveChatState(); render();
          };
        });
      };
      const newRevFldBtn = root.querySelector("#mpNewRevFolderBtn");
      if (newRevFldBtn) newRevFldBtn.onclick = () => {
        const nm = PW.prompt("输入新影评文件夹名称：", "");
        if (!nm || !nm.trim()) return;
        if (!Array.isArray(C.reviewFolders)) C.reviewFolders = [];
        const nf = { id: uid("rf"), name: nm.trim() };
        C.reviewFolders.push(nf);
        UI.reviewFolderId = nf.id;
        saveChatState(); render();
      };
      root.querySelectorAll("[data-rev-fld]").forEach((b) => {
        b.onclick = () => { UI.reviewFolderId = b.getAttribute("data-rev-fld"); render(); };
      });
      root.querySelectorAll("[data-del-rev-fld]").forEach((b) => {
        b.onclick = () => {
          const fid = b.getAttribute("data-del-rev-fld");
          C.reviewFolders = (C.reviewFolders || []).filter((f) => f.id !== fid);
          (C.reviews || []).forEach((r) => { if (r.folderId === fid) r.folderId = ""; });
          UI.reviewFolderId = "all";
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-move-rev]").forEach((sel) => {
        sel.onchange = () => {
          const rid = sel.getAttribute("data-move-rev");
          const r = (C.reviews || []).find((x) => x.id === rid);
          if (r) { r.folderId = sel.value; saveChatState(); render(); }
        };
      });
      root.querySelectorAll("[data-del-rev]").forEach((b) => {
        b.onclick = () => {
          const rid = b.getAttribute("data-del-rev");
          C.reviews = (C.reviews || []).filter((x) => x.id !== rid);
          saveChatState(); render();
        };
      });

      const reqInspBtn = root.querySelector("#mpReqInspectCharPhone");
      if (reqInspBtn) reqInspBtn.onclick = () => {
        UI.chatDrawer = null;
        pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "text", c: "【发起查手机请求】把你的手机共享给我检查一下" });
        requestAIReply(UI.activeConvId, "玩家向你发起了「查手机」请求！你可以根据性格与当前气氛选择拒绝或同意。若同意，必须按系统指令完整输出 inspect_phone 对象。", false, "inspect_char_phone");
      };
      root.querySelectorAll("[data-open-char-phone]").forEach((el) => {
        el.onclick = () => {
          const mid = el.getAttribute("data-open-char-phone");
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === mid);
          if (m && !m.accepted) {
            m.accepted = true;
            pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "text", c: "已接受录屏视频通话邀请" });
            saveChatState();
          }
          UI.inspectState = { charId: UI.activeConvId, msgId: mid, minimized: false, app: "home", subTarget: null, floatingToast: "" };
          UI.view = "inspect_ai_phone";
          render();
        };
      });
      const inspBackBtn = root.querySelector("#mpInspBackBtn");
      if (inspBackBtn) inspBackBtn.onclick = () => {
        if (UI.inspectState.app === "chat_detail") { UI.inspectState.app = "chat"; render(); }
        else if (UI.inspectState.app !== "home") { UI.inspectState.app = "home"; render(); }
        else { UI.inspectState.minimized = false; UI.view = "chat"; render(); scrollChatBottom(); }
      };
      const inspMinBtn = root.querySelector("#mpInspMinBtn");
      if (inspMinBtn) inspMinBtn.onclick = () => {
        UI.inspectState.minimized = true;
        UI.view = "chat";
        render();
      };
      const restorePip = root.querySelector("#mpRestoreInspectPip");
      if (restorePip) restorePip.onclick = () => {
        UI.inspectState.minimized = false;
        UI.view = "inspect_ai_phone";
        render();
      };
      const closeInspToast = root.querySelector("#mpCloseInspToast");
      if (closeInspToast) closeInspToast.onclick = () => { UI.inspectState.floatingToast = ""; render(); };
      root.querySelectorAll("[data-insp-app]").forEach((el) => {
        el.onclick = () => {
          const k = el.getAttribute("data-insp-app");
          UI.inspectState.app = k;
          const ipData = (C.inspectPhones && C.inspectPhones[UI.inspectState.charId]) || {};
          const reacts = ipData.app_reactions || {};
          UI.inspectState.floatingToast = reacts[k] || "";
          render();
        };
      });
      root.querySelectorAll("[data-insp-chat-idx]").forEach((el) => {
        el.onclick = () => {
          UI.inspectState.subTarget = parseInt(el.getAttribute("data-insp-chat-idx"), 10) || 0;
          UI.inspectState.app = "chat_detail";
          render();
        };
      });

      root.querySelectorAll("[data-user-phone-req]").forEach((b) => {
        b.onclick = () => {
          const [act, mid] = b.getAttribute("data-user-phone-req").split(":");
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === mid);
          if (!m) return;
          if (act === "accept") {
            m.accepted = true;
            saveChatState();
            triggerAIInspectUserPhone(UI.activeConvId);
          } else {
            pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "text", c: "拒绝了你的查手机请求" });
            requestAIReply(UI.activeConvId, "玩家拒绝了你检查手机的请求，请做出反应。");
          }
        };
      });

      root.querySelectorAll("[data-click-transfer]").forEach((el) => {
        el.onclick = () => {
          const mid = el.getAttribute("data-click-transfer");
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === mid);
          if (!m) return;
          if ((m.status || "pending") !== "pending") {
            return showToast(m.status === "accepted" ? "该笔转账已收款" : "该笔转账已退还");
          }
          const uName = getUserDisplayName();
          if (m.role === "assistant") {
            if (m.targetReceiver && m.targetReceiver !== uName) {
              return showToast("这是转给 " + m.targetReceiver + " 的专属转账，只有 TA 本人可领/退", true);
            }
            const wantAccept = PW.confirm("收到来自 " + (m.sender || "对方") + " 的转账 ￥" + m.amount + "\n点击「确定」确认收款入账；点击「取消」退还给对方。");
            if (wantAccept) {
              m.status = "accepted";
              adjustWallet(parseFloat(m.amount) || 0);
              pushMsg(UI.activeConvId, { role: "sys", c: "你已收款 ￥" + m.amount + "（已存入零钱余额）" });
            } else {
              m.status = "refunded";
              pushMsg(UI.activeConvId, { role: "sys", c: "你退还了对方的转账 ￥" + m.amount });
            }
            saveChatState(); render();
          } else {
            const targetLbl = m.targetReceiver || "对方";
            if (PW.confirm(targetLbl + " 尚未收款，是否撤回并退回这笔 ￥" + m.amount + " 转账？")) {
              m.status = "refunded";
              adjustWallet(parseFloat(m.amount) || 0);
              pushMsg(UI.activeConvId, { role: "sys", c: "你已撤回转给 " + targetLbl + " 的转账 ￥" + m.amount });
              saveChatState(); render();
            }
          }
        };
      });

      root.querySelectorAll("[data-click-rp]").forEach((el) => {
        el.onclick = () => {
          const mid = el.getAttribute("data-click-rp");
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === mid);
          if (!m) return;
          const uName = getUserDisplayName();
          const already = (m.rpClaims || []).some((x) => x.name === uName);
          if (!already && (m.rpClaims || []).length < (m.rpCount || 1)) {
            const got = claimRedPacket(UI.activeConvId, mid, uName);
            if (got) showToast("抢到红包 ￥" + got);
          }
          UI.modal = "rp_detail";
          UI.modalData = { msgId: mid };
          render();
        };
      });

      const sendIpCardBtn = root.querySelector("#mpSendIntimateCardBtn");
      if (sendIpCardBtn) sendIpCardBtn.onclick = () => {
        const ct = C.contacts.find((c) => c.id === UI.activeConvId);
        if (!ct) return;
        UI.chatDrawer = null;
        const ipId = uid("ip");
        C.userProfile.intimatePay = (C.userProfile.intimatePay || []).filter((x) => x.charId !== ct.id);
        C.userProfile.intimatePay.push({ id: ipId, charId: ct.id, charName: displayTitleName(ct), type: "user_pays", status: "pending_ai", limit: 5200 });
        pushMsg(ct.id, {
          role: "user",
          sender: getUserDisplayName(),
          t: "intimate_invite",
          ipId,
          status: "pending",
          c: "邀请你绑定我的亲密付（绑定后你可刷我的亲密付额度）"
        });
        render(); scrollChatBottom();
      };
      root.querySelectorAll("[data-chat-ip-act]").forEach((b) => {
        b.onclick = () => {
          const [act, mid] = b.getAttribute("data-chat-ip-act").split(":");
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === mid);
          if (!m) return;
          const ip = (C.userProfile.intimatePay || []).find((x) => x.id === m.ipId || x.charId === UI.activeConvId);
          if (act === "accept") {
            m.status = "accepted";
            if (ip) ip.status = "active";
            pushMsg(UI.activeConvId, { role: "sys", c: "你已同意绑定对方的亲密付" });
          } else {
            m.status = "rejected";
            if (ip) C.userProfile.intimatePay = C.userProfile.intimatePay.filter((x) => x.id !== ip.id);
            pushMsg(UI.activeConvId, { role: "sys", c: "你拒绝了对方的亲密付邀请" });
          }
          saveChatState(); render();
        };
      });

      // UNO 发起前选择规则版本 + 选色取消时直接中止不发牌
      const launchUnoBtn = root.querySelector("#mpLaunchUnoBtn");
      if (launchUnoBtn) launchUnoBtn.onclick = () => {
        const modePick = PW.prompt("请选择 UNO 规则版本：\n输入 1 = 官方标准版（+2/+4不可叠加）\n输入 2 = 民间叠加版（+2/+4可叠加罚牌池）", "2");
        if (modePick === null) return;
        const ruleMode = modePick.trim() === "1" ? "standard" : "stack";
        UI.chatDrawer = null;
        initUnoInvite(UI.activeConvId, getUserDisplayName(), ruleMode);
        render(); scrollChatBottom();
        requestAIReply(UI.activeConvId, "玩家在群里发起了 UNO 牌局邀请！请群成员根据各自意愿在 messages 发言并通过 uno_actions 选择 join 或 decline；若人数够2人可加 start 发牌开局。");
      };
      const unoJoinBtn = root.querySelector("#mpUnoJoinBtn");
      if (unoJoinBtn) unoJoinBtn.onclick = () => {
        const g = C.unoGames[UI.activeConvId];
        const uName = getUserDisplayName();
        if (g && g.status === "inviting" && !g.players.includes(uName)) {
          g.players.push(uName);
          pushMsg(UI.activeConvId, { role: "sys", c: uName + " 加入了 UNO 牌局" });
          saveChatState(); render(); scrollChatBottom();
        }
      };
      const unoStartBtn = root.querySelector("#mpUnoStartBtn");
      if (unoStartBtn) unoStartBtn.onclick = () => {
        if (startUnoGame(UI.activeConvId)) {
          render(); scrollChatBottom();
          const g = C.unoGames[UI.activeConvId];
          if (g && g.players[g.turnIndex] !== getUserDisplayName()) {
            requestAIReply(UI.activeConvId, "UNO 已正式发牌开局！请轮到的角色根据自己的手牌与桌面顶牌一边聊天一边通过 uno_actions 出牌或摸牌。");
          }
        } else {
          render(); scrollChatBottom();
        }
      };
      const unoDrawBtn = root.querySelector("#mpUnoDrawBtn");
      if (unoDrawBtn) unoDrawBtn.onclick = () => {
        executeUnoMove(UI.activeConvId, getUserDisplayName(), "draw");
        render(); scrollChatBottom();
        requestAIReply(UI.activeConvId, "玩家在 UNO 中摸牌，现在轮到下一位角色操作，请继续一边聊天一边通过 uno_actions 出牌。");
      };
      const unoQuitBtn = root.querySelector("#mpUnoQuitBtn");
      if (unoQuitBtn) unoQuitBtn.onclick = () => {
        executeUnoMove(UI.activeConvId, getUserDisplayName(), "quit");
        if (C.unoGames[UI.activeConvId]) C.unoGames[UI.activeConvId].status = "ended";
        saveChatState(); render(); scrollChatBottom();
      };
      root.querySelectorAll("[data-play-uno]").forEach((el) => {
        el.onclick = () => {
          const card = el.getAttribute("data-play-uno");
          let col = "";
          if (card.includes("万能") || card.includes("+4")) {
            const rawCol = PW.prompt("打出万能牌！请输入你要指定的颜色（红 / 黄 / 蓝 / 绿），点取消则不打出此牌：", "红");
            if (rawCol === null) return;
            col = UNO_COLORS.includes(rawCol.trim()) ? rawCol.trim() : "红";
          }
          executeUnoMove(UI.activeConvId, getUserDisplayName(), "play", card, col);
          render(); scrollChatBottom();
          const g = C.unoGames[UI.activeConvId];
          if (g && g.status === "playing" && g.players[g.turnIndex] !== getUserDisplayName()) {
            requestAIReply(UI.activeConvId, "玩家打出了 UNO 牌【" + card + "】，现在轮到下家操作，请根据当前桌面顶牌与各自手牌一边聊天一边通过 uno_actions 出牌或摸牌。");
          }
        };
      });

      root.querySelectorAll("[data-tog-voice]").forEach((el) => {
        el.onclick = () => {
          const id = el.getAttribute("data-tog-voice");
          UI.openVoices[id] = !UI.openVoices[id];
          render();
        };
      });
      root.querySelectorAll("[data-flip-media]").forEach((el) => {
        el.onclick = () => {
          const key = el.getAttribute("data-flip-media");
          UI.flippedMedia[key] = !UI.flippedMedia[key];
          render();
        };
      });
      root.querySelectorAll("[data-peek-recall]").forEach((el) => {
        el.onclick = () => {
          const id = el.getAttribute("data-peek-recall");
          UI.openRecalls[id] = !UI.openRecalls[id];
          render();
        };
      });
      root.querySelectorAll("[data-open-file]").forEach((el) => {
        el.onclick = () => {
          const id = el.getAttribute("data-open-file");
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === id);
          if (m) {
            UI.modal = "file_preview";
            UI.modalData = { fileName: m.fileName, fileSize: m.fileSize, fileContent: m.fileContent, src: m.src };
            render();
          }
        };
      });

      let lastMsgTap = { id: "", time: 0 };
      root.querySelectorAll("[data-dbl-quote]").forEach((el) => {
        const triggerQuote = (id) => {
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === id);
          if (m) {
            UI.quoteMsg = { id: m.id, sender: m.sender || (m.role === "user" ? getUserDisplayName() : ""), c: m.t === "file" ? "[文件] " + m.fileName : m.c };
            render();
          }
        };
        el.ondblclick = () => triggerQuote(el.getAttribute("data-dbl-quote"));
        el.ontouchend = () => {
          const id = el.getAttribute("data-dbl-quote");
          const now = Date.now();
          if (lastMsgTap.id === id && now - lastMsgTap.time < 320) {
            triggerQuote(id);
            lastMsgTap = { id: "", time: 0 };
          } else {
            lastMsgTap = { id, time: now };
          }
        };
      });
      const cancelQuote = root.querySelector("#mpCancelQuote");
      if (cancelQuote) cancelQuote.onclick = () => { UI.quoteMsg = null; render(); };

      const bindShopGridInnerEvents = () => {
        root.querySelectorAll("[data-wf-flip]").forEach((el) => {
          el.onclick = (e) => {
            e.stopPropagation();
            const fk = el.getAttribute("data-wf-flip");
            UI.flippedMedia[fk] = !UI.flippedMedia[fk];
            render();
          };
        });
        root.querySelectorAll("[data-open-shop-detail]").forEach((el) => {
          el.onclick = () => {
            const [pk, id] = el.getAttribute("data-open-shop-detail").split(":");
            const it = (C.shopData[pk] || []).find((x) => x.id === id);
            if (it) { UI.shopDetailItem = { pKey: pk, id, item: it }; render(); }
          };
        });
        const genBtn = root.querySelector("#mpShopSearchGenBtn");
        if (genBtn) genBtn.onclick = () => {
          const meta = SHOP_APPS_META[UI.view];
          if (meta && UI.shopSearchKw.trim()) requestShoppingGenerate(meta.key, UI.shopSearchKw.trim());
        };
      };
      bindShopGridInnerEvents();

      root.querySelectorAll("[data-shop-tab]").forEach((b) => {
        b.onclick = () => { UI.shopTab = b.getAttribute("data-shop-tab"); UI.shopDetailItem = null; render(); };
      });
      const backShopDetail = root.querySelector("#mpBackFromShopDetail");
      if (backShopDetail) backShopDetail.onclick = () => { UI.shopDetailItem = null; render(); };

      const shopRefBtn = root.querySelector("#mpShopRefreshAllBtn");
      if (shopRefBtn) shopRefBtn.onclick = () => requestShoppingGenerate(null, "");

      const shopSearchInp = root.querySelector("#mpShopSearchInp");
      if (shopSearchInp) {
        shopSearchInp.oninput = () => {
          UI.shopSearchKw = shopSearchInp.value;
          const clr = root.querySelector("#mpShopSearchClear");
          if (clr) clr.style.display = UI.shopSearchKw ? "inline-block" : "none";
          const gridBox = root.querySelector("#mpShopGridContainer");
          const meta = SHOP_APPS_META[UI.view];
          if (gridBox && meta) {
            gridBox.innerHTML = buildShopDiscoverGridHtml(meta);
            bindShopGridInnerEvents();
          }
        };
      }
      const shopSearchClear = root.querySelector("#mpShopSearchClear");
      if (shopSearchClear) shopSearchClear.onclick = () => { UI.shopSearchKw = ""; render(); };

      const xyUpBtn = root.querySelector("#mpXianyuUploadBtn");
      if (xyUpBtn) xyUpBtn.onclick = () => { UI.modal = "xianyu_upload"; render(); };
      const saveXyItem = root.querySelector("#mpSaveXianyuItem");
      if (saveXyItem) saveXyItem.onclick = () => {
        const title = (root.querySelector("#mpXyTitle").value || "").trim();
        const price = (root.querySelector("#mpXyPrice").value || "").trim() || "9.90";
        const imgDesc = (root.querySelector("#mpXyDesc").value || "").trim() || "卖家自拍闲置图";
        const review = (root.querySelector("#mpXyReview").value || "").trim() || "卖家承诺：拍下秒发，概不退换！";
        if (!title) return showToast("请填写宝贝名称", true);
        if (!C.shopData.xianyu) C.shopData.xianyu = [];
        C.shopData.xianyu.unshift({ id: uid("xy"), platform: "xianyu", title, price, imgDesc, review, isUserUpload: true });
        saveChatState(); UI.modal = null; render(); showToast("宝贝已在闲鱼上架");
      };
      root.querySelectorAll("[data-shop-del]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const [pk, id] = b.getAttribute("data-shop-del").split(":");
          C.shopData[pk] = (C.shopData[pk] || []).filter((x) => x.id !== id);
          if (UI.shopDetailItem && UI.shopDetailItem.id === id) UI.shopDetailItem = null;
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-del-shop-ord]").forEach((b) => {
        b.onclick = () => {
          const oid = b.getAttribute("data-del-shop-ord");
          C.shopOrders = (C.shopOrders || []).filter((o) => o.id !== oid);
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-shop-share]").forEach((b) => {
        b.onclick = () => {
          const [pk, id] = b.getAttribute("data-shop-share").split(":");
          const it = (C.shopData[pk] || []).find((x) => x.id === id);
          if (it) { UI.modal = "shop_action"; UI.modalData = { mode: "share", pKey: pk, item: it }; render(); }
        };
      });
      root.querySelectorAll("[data-shop-buy]").forEach((b) => {
        b.onclick = () => {
          const [pk, id] = b.getAttribute("data-shop-buy").split(":");
          const it = (C.shopData[pk] || []).find((x) => x.id === id);
          if (it) { UI.modal = "shop_action"; UI.modalData = { mode: "buy", pKey: pk, item: it, payMethod: "wallet" }; render(); }
        };
      });

      const shopPaySel = root.querySelector("#mpShopPayMethod");
      if (shopPaySel) {
        shopPaySel.onchange = () => {
          if (UI.modalData) {
            UI.modalData.payMethod = shopPaySel.value;
            render();
          }
        };
      }

      const confirmShopAct = root.querySelector("#mpConfirmShopAct");
      if (confirmShopAct) confirmShopAct.onclick = () => {
        const md = UI.modalData || {};
        const it = md.item || {};
        const targetConvId = root.querySelector("#mpShopTargetConv") ? root.querySelector("#mpShopTargetConv").value : "";
        const pLbl = Object.values(SHOP_APPS_META).find((m) => m.key === md.pKey)?.lbl || "商城";
        const rawPriceStr = String(it.price == null ? "0" : it.price).replace(/[^0-9.]/g, "");
        const priceNum = parseFloat(rawPriceStr) || 0;

        if (md.mode === "share") {
          if (!targetConvId) return showToast("请先添加角色联系人", true);
          pushMsg(targetConvId, {
            role: "user",
            sender: getUserDisplayName(),
            t: "shop_share",
            shopPlatform: pLbl,
            shopTitle: it.title,
            amount: priceNum.toFixed(2),
            shopDesc: it.imgDesc,
            c: "[分享商品] " + it.title + " ￥" + priceNum.toFixed(2)
          });
          UI.modal = null; UI.activeConvId = targetConvId; UI.view = "chat";
          render(); scrollChatBottom();
          showToast("商品卡片已分享到聊天");
          return;
        }

        const payMethod = (root.querySelector("#mpShopPayMethod") && root.querySelector("#mpShopPayMethod").value) || md.payMethod || "wallet";
        if (!Array.isArray(C.shopOrders)) C.shopOrders = [];

        if (payMethod === "wallet") {
          const bal = parseFloat(C.userProfile.wallet) || 0;
          if (bal < priceNum) {
            if (PW.confirm("零钱余额不足（当前余额 ￥" + bal.toFixed(2) + "，商品需 ￥" + priceNum.toFixed(2) + "）。\n\n点击「确定」转为转发给好友请求代付；\n点击「取消」直接取消订单。")) {
              UI.modalData.payMethod = "friend_pay";
              render();
            } else {
              UI.modal = null;
              UI.modalData = null;
              render();
              showToast("订单已取消");
            }
            return;
          }
          adjustWallet(-priceNum);
          C.shopOrders.unshift({
            id: uid("ord"),
            ts: nowFullStr(),
            platform: pLbl,
            title: it.title,
            price: priceNum.toFixed(2),
            desc: it.imgDesc || "",
            payType: "wallet",
            payerCharId: "",
            payLabel: "零钱余额支付 (-￥" + priceNum.toFixed(2) + ")"
          });
          saveChatState();
          UI.modal = null;
          UI.modalData = null;
          render();
          showToast("购买成功，已从零钱扣除 ￥" + priceNum.toFixed(2));
        } else if (payMethod.startsWith("ip_")) {
          const ipId = payMethod.replace("ip_", "");
          const ip = (C.userProfile.intimatePay || []).find((x) => x.id === ipId);
          C.shopOrders.unshift({
            id: uid("ord"),
            ts: nowFullStr(),
            platform: pLbl,
            title: it.title,
            price: priceNum.toFixed(2),
            desc: it.imgDesc || "",
            payType: "intimate",
            payerCharId: (ip && ip.charId) || "",
            payLabel: "刷「" + (ip ? ip.charName : "对方") + "」的亲密付 (-￥" + priceNum.toFixed(2) + ")"
          });
          saveChatState();
          UI.modal = null;
          UI.modalData = null;
          render();
          showToast("已刷 " + (ip ? ip.charName : "对方") + " 的亲密付下单成功");
        } else if (payMethod === "friend_pay") {
          if (!targetConvId) return showToast("请选择要请求代付的好友或群聊", true);
          const reqMsg = pushMsg(targetConvId, {
            role: "user",
            sender: getUserDisplayName(),
            t: "shop_pay_req",
            shopPlatform: pLbl,
            shopTitle: it.title,
            amount: priceNum.toFixed(2),
            shopDesc: it.imgDesc,
            status: "pending",
            c: "[代付请求] 帮我买单《" + it.title + "》 ￥" + priceNum.toFixed(2)
          });
          C.shopOrders.unshift({
            id: uid("ord"),
            reqMsgId: reqMsg.id,
            ts: nowFullStr(),
            platform: pLbl,
            title: it.title,
            price: priceNum.toFixed(2),
            desc: it.imgDesc || "",
            payType: "friend_pay",
            payerCharId: targetConvId,
            payLabel: "找「" + displayTitleName(getConvMeta(targetConvId) || { name: "好友" }) + "」代付(待付款)"
          });
          saveChatState();
          UI.modal = null;
          UI.modalData = null;
          UI.activeConvId = targetConvId;
          UI.view = "chat";
          render();
          scrollChatBottom();
          showToast("代付请求已发送至聊天窗口");
        }
      };

      const ghostBtn = root.querySelector("#mpGhostModeBtn");
      if (ghostBtn) ghostBtn.onclick = () => {
        const conv = getConvMeta(UI.activeConvId);
        UI.ghostMode = !UI.ghostMode;
        if (UI.ghostMode && conv) {
          UI.ghostSender = conv.isGroup ? ((conv.members && conv.members[0]) || "群成员") : conv.name;
          showToast("已开启鬼发信");
        }
        UI.chatDrawer = null;
        render();
      };
      const exitGhostBtn = root.querySelector("#mpExitGhostBtn");
      if (exitGhostBtn) exitGhostBtn.onclick = () => { UI.ghostMode = false; render(); };
      const ghostMemSel = root.querySelector("#mpGhostMemberSel");
      if (ghostMemSel) ghostMemSel.onchange = () => { UI.ghostSender = ghostMemSel.value; render(); };

      const sendBtn = root.querySelector("#mpChatSend");
      const field = root.querySelector("#mpChatField");
      if (sendBtn) {
        const doSend = () => {
          if (UI.busy) {
            abortCurrentGeneration();
            UI.busy = false; UI.busyConvId = ""; UI.streamBubbles = [];
            render(); showToast("已终止生成");
            return;
          }
          const conv = getConvMeta(UI.activeConvId);
          const ctObj = C.contacts.find((c) => c.id === UI.activeConvId);
          const isDelFriend = ctObj && (ctObj.deletedByUser || ctObj.deletedByAI);
          const uName = getUserDisplayName();
          const val = field ? field.value.trim() : "";
          UI.chatDrawer = null;

          if (UI.ghostMode) {
            if (!val) return showToast("请输入要操控对方发送的内容", true);
            const fakeSender = conv.isGroup ? (UI.ghostSender || (conv.members && conv.members[0]) || "群友") : conv.name;
            pushMsg(UI.activeConvId, {
              role: "assistant",
              sender: fakeSender,
              t: UI.voiceMode ? "voice" : "text",
              c: val,
              ghost: true,
              dur: Math.max(2, Math.min(30, Math.ceil(val.length / 3))),
              quote: UI.quoteMsg ? Object.assign({}, UI.quoteMsg) : null
            });
                        UI.quoteMsg = null;
            if (field) field.value = "";
            if (UI.inputDrafts) delete UI.inputDrafts["chat_" + UI.activeConvId];
            render(); scrollChatBottom();
            return;
          }

          if (isDelFriend) {
            requestAIReply(UI.activeConvId, "【系统触发】当前你们已被删除好友（无法在微信私聊直接发消息）。请根据你的性格与近期情况做出反应：可以通过 friend_action:\"apply\" 向玩家发送重新加好友的申请，或者通过 sms_messages 给玩家发手机短信，或者在共同群聊里发言。");
            return;
          }

          if (conv && conv.isGroup && (conv.muted || []).includes(uName)) {
            return showToast("你在当前群聊中已被禁言", true);
          }
          if (!val) { requestAIReply(UI.activeConvId); return; }
          pushMsg(UI.activeConvId, {
            role: "user",
            sender: uName,
            t: UI.voiceMode ? "voice" : "text",
            c: val,
            dur: Math.max(2, Math.min(30, Math.ceil(val.length / 3))),
            quote: UI.quoteMsg ? Object.assign({}, UI.quoteMsg) : null
          });
          UI.quoteMsg = null;
          if (field) field.value = "";
          if (UI.inputDrafts) delete UI.inputDrafts["chat_" + UI.activeConvId];
          render(); scrollChatBottom();
        };
        sendBtn.onclick = doSend;
        if (field) field.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); } };
      }
      const vToggle = root.querySelector("#mpVoiceToggle");
      if (vToggle) vToggle.onclick = () => { UI.voiceMode = !UI.voiceMode; render(); };
      const stkToggle = root.querySelector("#mpStkToggle");
      if (stkToggle) stkToggle.onclick = () => { UI.chatDrawer = UI.chatDrawer === "sticker" ? null : "sticker"; render(); };
      const plusToggle = root.querySelector("#mpPlusToggle");
      if (plusToggle) plusToggle.onclick = () => { UI.chatDrawer = UI.chatDrawer === "plus" ? null : "plus"; render(); };
      const obsRef = root.querySelector("#mpObsRefresh");
      if (obsRef) obsRef.onclick = () => requestAIReply(UI.activeConvId);

      const sendRpsBtn = root.querySelector("#mpSendRandomRps");
      if (sendRpsBtn) sendRpsBtn.onclick = () => {
        const choices = ["石头", "剪刀", "布"];
        const pick = choices[Math.floor(Math.random() * choices.length)];
        UI.chatDrawer = null;
        pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "rps", c: pick });
        render(); scrollChatBottom();
      };
      const sendDiceBtn = root.querySelector("#mpSendRandomDice");
      if (sendDiceBtn) sendDiceBtn.onclick = () => {
        const pt = Math.floor(1 + Math.random() * 6);
        const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
        UI.chatDrawer = null;
        pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "dice", c: faces[pt - 1] + " " + pt + "点" });
        render(); scrollChatBottom();
      };

      const stkDoneBtn = root.querySelector("#mpStkDoneEdit");
      if (stkDoneBtn) stkDoneBtn.onclick = () => {
        UI.stickerEdit = false;
        UI.stkSelected = {};
        render();
      };
      root.querySelectorAll("[data-stk-sel-all]").forEach((b) => {
        b.onclick = () => {
          const pid = b.getAttribute("data-stk-sel-all");
          const p = G.stickerPacks.find((x) => x.id === pid);
          if (!p || !Array.isArray(p.items)) return;
          if (!UI.stkSelected) UI.stkSelected = {};
          const allChecked = p.items.length > 0 && p.items.every((s) => UI.stkSelected[s.id]);
          p.items.forEach((s) => {
            if (allChecked) delete UI.stkSelected[s.id];
            else UI.stkSelected[s.id] = true;
          });
          render();
        };
      });
      root.querySelectorAll("[data-stk-batch-del]").forEach((b) => {
        b.onclick = () => {
          const pid = b.getAttribute("data-stk-batch-del");
          const p = G.stickerPacks.find((x) => x.id === pid);
          const sel = UI.stkSelected || {};
          const cnt = p && Array.isArray(p.items) ? p.items.filter((s) => sel[s.id]).length : 0;
          if (!cnt) return showToast("请先点选要删除的表情包", true);
          if (!PW.confirm("确定批量删除选中的 " + cnt + " 个表情包？")) return;
          p.items = p.items.filter((s) => !sel[s.id]);
          UI.stkSelected = {};
          saveGlobal();
          render();
          showToast("已批量删除 " + cnt + " 个表情包");
        };
      });
      root.querySelectorAll("[data-stk-card]").forEach((el) => {
        let lpTimer = null;
        let longPressed = false;
        const [pid, sid] = el.getAttribute("data-stk-card").split(":");
        const clearLp = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
        const startLp = () => {
          longPressed = false;
          clearLp();
          if (UI.stickerEdit) return;
          lpTimer = setTimeout(() => {
            longPressed = true;
            UI.stickerEdit = true;
            UI.stkSelected = { [sid]: true };
            render();
          }, 480);
        };
        el.onmousedown = startLp;
        el.onmouseup = clearLp;
        el.ontouchstart = startLp;
        el.ontouchmove = clearLp;
        el.ontouchend = clearLp;
        el.onclick = (e) => {
          clearLp();
          if (longPressed) { longPressed = false; return; }
          if (e.target.closest("[data-edit-stk-item]") || e.target.closest("[data-del-stk-item]")) return;
          if (UI.stickerEdit) {
            if (!UI.stkSelected) UI.stkSelected = {};
            if (UI.stkSelected[sid]) delete UI.stkSelected[sid];
            else UI.stkSelected[sid] = true;
            render();
            return;
          }
          const sendId = el.getAttribute("data-send-stk");
          if (sendId) {
            const userPack = getUserStickerPack();
            const s = ((userPack && userPack.items) || []).find((x) => x.id === sendId);
            if (!s) return;
            UI.chatDrawer = null;
            pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "sticker", c: "[表情:" + s.name + "]", src: s.src });
            render(); scrollChatBottom();
          }
        };
      });
      bindFileToInput(root.querySelector("#mpChatImgUp"), (url) => {
        UI.chatDrawer = null;
        pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: "photo", c: "[图片]", src: url });
        render(); scrollChatBottom();
      });

      const fUp = root.querySelector("#mpChatFileUp");
      if (fUp) fUp.onchange = () => {
        const f = fUp.files && fUp.files[0];
        if (!f) return;
        const sizeStr = f.size < 1024 ? f.size + " B" : f.size < 1048576 ? (f.size / 1024).toFixed(1) + " KB" : (f.size / 1048576).toFixed(2) + " MB";
        const isTextLike = /\.(txt|md|json|csv|js|html|css|xml|yaml|yml|log|ini|py)$/i.test(f.name) || (f.type && f.type.startsWith("text/"));
        const rUrl = new FileReader();
        rUrl.onload = () => {
          const dataUrl = rUrl.result;
          if (isTextLike) {
            const rTxt = new FileReader();
            rTxt.onload = () => {
              UI.chatDrawer = null;
              const txtContent = String(rTxt.result || "").slice(0, 12000);
              pushMsg(UI.activeConvId, {
                role: "user",
                sender: getUserDisplayName(),
                t: "file",
                fileName: f.name,
                fileSize: sizeStr,
                fileContent: txtContent,
                src: dataUrl,
                c: "[文件包] " + f.name
              });
              render(); scrollChatBottom();
            };
            rTxt.readAsText(f, "utf-8");
          } else {
            UI.chatDrawer = null;
            pushMsg(UI.activeConvId, {
              role: "user",
              sender: getUserDisplayName(),
              t: "file",
              fileName: f.name,
              fileSize: sizeStr,
              fileContent: "",
              src: dataUrl,
              c: "[文件包] " + f.name + " (" + sizeStr + ")"
            });
            render(); scrollChatBottom();
          }
        };
        rUrl.readAsDataURL(f);
      };

      const pTrig = root.querySelector("#mpPlusTrigger");
      if (pTrig) pTrig.onclick = () => { UI.chatDrawer = null; requestAIReply(UI.activeConvId); };

      root.querySelectorAll("[data-edit-msg]").forEach((b) => {
        b.onclick = () => {
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === b.getAttribute("data-edit-msg"));
          if (m) { UI.modal = "edit_msg"; UI.modalData = { id: m.id, text: m.c }; render(); }
        };
      });
      root.querySelectorAll("[data-recall-msg]").forEach((b) => {
        b.onclick = () => {
          const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === b.getAttribute("data-recall-msg"));
          if (m) { m.recalled = true; m.seenByAI = Math.random() < (1 / 3); saveChatState(); render(); }
        };
      });
      root.querySelectorAll("[data-del-msg]").forEach((b) => {
        b.onclick = () => {
          C.messages[UI.activeConvId] = (C.messages[UI.activeConvId] || []).filter((x) => x.id !== b.getAttribute("data-del-msg"));
          if (!C.messages[UI.activeConvId].length) delete C.stats[UI.activeConvId];
          saveChatState(); render();
        };
      });

      const goPostMom = root.querySelector("#mpGoPostMomentPage");
      if (goPostMom) goPostMom.onclick = () => {
        UI.momentDraft = { text: "", images: [], mediaType: "", mediaDesc: "", location: "", visMode: "public", visCharIds: [] };
        UI.view = "moment_post_page";
        render();
      };
      const cancelPostMom = root.querySelector("#mpCancelPostMoment");
      if (cancelPostMom) cancelPostMom.onclick = () => { UI.view = "discover_sub"; render(); };

      const syncMomDraftFromDOM = () => {
        if (!UI.momentDraft) return;
        const t = root.querySelector("#mpMomText"); if (t) UI.momentDraft.text = t.value;
        const mt = root.querySelector("#mpMomMediaType"); if (mt) UI.momentDraft.mediaType = mt.value;
        const md = root.querySelector("#mpMomMediaDesc"); if (md) UI.momentDraft.mediaDesc = md.value;
        const loc = root.querySelector("#mpMomLoc"); if (loc) UI.momentDraft.location = loc.value;
        const vm = root.querySelector("#mpMomVisMode"); if (vm) UI.momentDraft.visMode = vm.value;
        const chks = root.querySelectorAll(".mp-mom-vis-chk:checked");
        if (chks.length || (UI.momentDraft.visMode !== "public" && root.querySelector(".mp-mom-vis-chk"))) {
          UI.momentDraft.visCharIds = Array.from(chks).map((c) => c.value);
        }
      };

      const momVisModeSel = root.querySelector("#mpMomVisMode");
      if (momVisModeSel) momVisModeSel.onchange = () => { syncMomDraftFromDOM(); render(); };

      const multiFiles = root.querySelector("#mpMomMultiFiles");
      if (multiFiles) multiFiles.onchange = () => {
        syncMomDraftFromDOM();
        const files = Array.from(multiFiles.files || []).slice(0, 9 - (UI.momentDraft.images || []).length);
        if (!files.length) return;
        let done = 0;
        files.forEach((f) => {
          compressImageFile(f, 640, (url) => {
            UI.momentDraft.images.push(url);
            done++;
            if (done === files.length) render();
          });
        });
      };
      root.querySelectorAll("[data-del-draft-img]").forEach((b) => {
        b.onclick = () => {
          syncMomDraftFromDOM();
          const idx = parseInt(b.getAttribute("data-del-draft-img"), 10);
          UI.momentDraft.images.splice(idx, 1);
          render();
        };
      });
      const pubMomBtn = root.querySelector("#mpPublishMomentBtn");
      if (pubMomBtn) pubMomBtn.onclick = () => {
        syncMomDraftFromDOM();
        const d = UI.momentDraft;
        if (!d.text.trim() && !d.images.length && !d.mediaDesc.trim()) return showToast("请填写内容或添加配图", true);
        if (!Array.isArray(C.moments)) C.moments = [];
        C.moments.unshift({
          id: uid("mom"),
          author: getUserDisplayName(),
          avatar: C.userProfile.avatar || "",
          text: d.text.trim(),
          images: d.images.slice(0, 9),
          mediaType: d.mediaType,
          mediaDesc: d.mediaDesc.trim(),
          location: d.location.trim(),
          visMode: d.visMode || "public",
          visCharIds: d.visCharIds || [],
          ts: nowFullStr(),
          likes: [],
          comments: []
        });
        UI.momentDraft = null;
        saveChatState();
        UI.view = "discover_sub";
        render();
        showToast("朋友圈已发表");
      };

      bindFileToInput(root.querySelector("#mpMomBgFile"), (url) => {
        C.userProfile.momentsBg = url; saveChatState(); render(); showToast("朋友圈封面已更新");
      });
      root.querySelectorAll("[data-like-mom]").forEach((b) => {
        b.onclick = () => {
          const m = C.moments.find((x) => x.id === b.getAttribute("data-like-mom"));
          if (!m) return;
          const uName = getUserDisplayName();
          if (!Array.isArray(m.likes)) m.likes = [];
          if (m.likes.includes(uName)) m.likes = m.likes.filter((x) => x !== uName);
          else m.likes.push(uName);
          saveChatState(); render();
        };
      });
      root.querySelectorAll("[data-cmt-mom]").forEach((b) => {
        b.onclick = () => { UI.modal = "comment_moment"; UI.modalData = { momId: b.getAttribute("data-cmt-mom"), replyTo: "" }; render(); };
      });
      root.querySelectorAll("[data-reply-cmt]").forEach((el) => {
        el.onclick = () => {
          const [momId, author, cmtId] = el.getAttribute("data-reply-cmt").split(":");
          UI.modal = "comment_moment";
          UI.modalData = { momId, replyTo: author, cmtId };
          render();
        };
      });
      root.querySelectorAll("[data-del-mom]").forEach((b) => {
        b.onclick = () => { C.moments = C.moments.filter((x) => x.id !== b.getAttribute("data-del-mom")); saveChatState(); render(); };
      });

      root.querySelectorAll("[data-sp-act]").forEach((b) => {
        b.onclick = () => { handleSpriteAction(UI.activeConvId, b.getAttribute("data-sp-act"), "user"); render(); };
      });
      root.querySelectorAll("[data-sp-style]").forEach((b) => {
        b.onclick = () => {
          const sp = C.sprites[UI.activeConvId];
          if (sp) { sp.style = b.getAttribute("data-sp-style"); sp.customImg = ""; saveChatState(); render(); }
        };
      });
      bindFileToInput(root.querySelector("#mpSpriteUpload"), (url) => {
        if (C.sprites[UI.activeConvId]) { C.sprites[UI.activeConvId].customImg = url; saveChatState(); render(); }
      });
      bindSpriteDrag();

      root.querySelectorAll("[data-mz-del-cmsg]").forEach((b) => {
        b.onclick = () => {
          const [cid, mid] = b.getAttribute("data-mz-del-cmsg").split(":");
          C.messages[cid] = (C.messages[cid] || []).filter((x) => x.id !== mid);
          saveChatState(); render();
        };
      });

      const flSave = root.querySelector("#mpFlSave");
      if (flSave) flSave.onclick = () => {
        const stVal = parseInt(root.querySelector("#mpFlStD").value, 10);
        const chVal = parseInt(root.querySelector("#mpFlChD").value, 10);
        const cs = getConvSet(UI.activeConvId);
        cs.stDepth = Math.max(0, Math.min(500, isNaN(stVal) ? 12 : stVal));
        cs.chatDepth = Math.max(0, Math.min(500, isNaN(chVal) ? 100 : chVal));
        G.gen.summaryPrompt = root.querySelector("#mpSumPrompt").value || DEFAULT_SUMMARY_PROMPT;
        saveGlobal();
        const noteVal = root.querySelector("#mpFlNote").value.trim();
        const ctObj = C.contacts.find((c) => c.id === UI.activeConvId);
        if (ctObj) {
          ctObj.remark = noteVal;
          cs.note = "";
        } else {
          cs.note = noteVal;
        }
        cs.autoMsg = root.querySelector("#mpFlAuto").checked;
        cs.intervalVal = Math.max(1, parseInt(root.querySelector("#mpFlIntV").value, 10) || 30);
        cs.intervalUnit = root.querySelector("#mpFlIntU").value;
        saveChatState();
        restartAutoTimer(UI.activeConvId);
        render();
        showToast("设置与备注已同步保存");
      };
      const sumGen = root.querySelector("#mpSumGen");
      if (sumGen) sumGen.onclick = async () => {
        const promptTpl = (root.querySelector("#mpSumPrompt").value || "").trim() || DEFAULT_SUMMARY_PROMPT;
        G.gen.summaryPrompt = promptTpl; saveGlobal();
        sumGen.disabled = true; sumGen.textContent = "生成中...";
        try {
          const stAll = collectSTHistory(999).map((m) => m.name + "：" + m.content).join("\n");
          const chAll = (C.messages[UI.activeConvId] || []).filter((m) => !m.recalled).map((m) => "[" + (m.ts || "") + "] " + (m.sender || m.role) + "：" + m.c).join("\n");
          const raw = await callAPI([
            { role: "system", content: "你是剧情总结助手，输出纯文本总结。\n\n要求：\n" + promptTpl },
            { role: "user", content: ("【主线】\n" + stAll + "\n\n【会话】\n" + chAll).slice(0, 60000) }
          ], "剧情总结", UI.activeConvId);
          UI.summaryResult = stripThink(raw);
          render();
          showToast("总结已生成");
        } catch (e) { showToast("总结失败：" + e.message, true); }
      };
      const sumCopy = root.querySelector("#mpSumCopy");
      if (sumCopy) sumCopy.onclick = async () => {
        const out = root.querySelector("#mpSumOut");
        const txt = out ? out.value : "";
        if (!txt) return showToast("暂无内容", true);
        try { await navigator.clipboard.writeText(txt); showToast("已复制"); }
        catch (_) { out.focus(); out.select(); try { D.execCommand("copy"); showToast("已复制"); } catch (__) { showToast("请长按复制", true); } }
      };
      const sumImp = root.querySelector("#mpSumImp");
      if (sumImp) sumImp.onclick = () => {
        const txt = (root.querySelector("#mpSumOut").value || "").trim();
        if (!txt) return showToast("暂无内容", true);
        C.memories.push({ id: uid("mem"), title: "剧情总结 " + todayKey(), type: "always", category: "记忆档案", keywords: [], linkedCharIds: [UI.activeConvId], linkedGroupIds: [], content: txt });
        saveChatState(); showToast("已存入世界书并绑定当前会话");
      };
      const clearConv = root.querySelector("#mpClearConv");
      if (clearConv) clearConv.onclick = () => {
        if (!PW.confirm("确定清空当前聊天记录？互动火花也将同步清零。")) return;
        C.messages[UI.activeConvId] = [];
        delete C.stats[UI.activeConvId];
        saveChatState(); UI.view = "chat"; render(); showToast("记录与火花已清零");
      };

      const openWbImp = root.querySelector("#mpOpenWbImp");
      if (openWbImp) openWbImp.onclick = () => {
        UI.modal = "wb_import"; UI.modalData = { entries: readSTWorldBookEntries() }; render();
      };
      root.querySelectorAll("[data-link-mem]").forEach((b) => {
        b.onclick = () => { UI.modal = "link_mem_chars"; UI.modalData = { memId: b.getAttribute("data-link-mem") }; render(); };
      });
      root.querySelectorAll("[data-edit-mem]").forEach((b) => {
        b.onclick = () => {
          const m = C.memories.find((x) => x.id === b.getAttribute("data-edit-mem"));
          if (m) { UI.modal = "mem_form"; UI.modalData = Object.assign({}, m); render(); }
        };
      });
      root.querySelectorAll("[data-del-mem]").forEach((b) => {
        b.onclick = () => { C.memories = C.memories.filter((m) => m.id !== b.getAttribute("data-del-mem")); saveChatState(); render(); };
      });

      root.querySelectorAll("[data-p-act]").forEach((b) => {
        b.onclick = () => { G.activePresetId = b.getAttribute("data-p-act"); saveGlobal(); render(); };
      });
      root.querySelectorAll("[data-p-rename]").forEach((b) => {
        b.onclick = () => {
          const p = G.presets.find((x) => x.id === b.getAttribute("data-p-rename"));
          if (p) { UI.modal = "preset_form"; UI.modalData = { id: p.id, name: p.name }; render(); }
        };
      });
      root.querySelectorAll("[data-p-del]").forEach((b) => {
        b.onclick = () => {
          if (G.presets.length <= 1) return showToast("至少保留一个预设", true);
          if (!PW.confirm("确定删除该预设？")) return;
          const id = b.getAttribute("data-p-del");
          G.presets = G.presets.filter((x) => x.id !== id);
          if (G.activePresetId === id) G.activePresetId = G.presets[0].id;
          saveGlobal(); render();
        };
      });
      root.querySelectorAll("[data-pmod-add]").forEach((b) => {
        b.onclick = () => { UI.modal = "pmod_form"; UI.modalData = { presetId: b.getAttribute("data-pmod-add"), pos: "top" }; render(); };
      });
      root.querySelectorAll("[data-pmod-tog]").forEach((chk) => {
        chk.onchange = () => {
          const [pid, mid] = chk.getAttribute("data-pmod-tog").split(":");
          const p = G.presets.find((x) => x.id === pid);
          const m = p && p.modules.find((x) => x.id === mid);
          if (m) { m.enabled = chk.checked; saveGlobal(); }
        };
      });
      root.querySelectorAll("[data-pmod-mv]").forEach((b) => {
        b.onclick = () => {
          const [pid, idxStr, dirStr] = b.getAttribute("data-pmod-mv").split(":");
          const p = G.presets.find((x) => x.id === pid);
          const idx = parseInt(idxStr, 10), dir = parseInt(dirStr, 10);
          if (!p || idx + dir < 0 || idx + dir >= p.modules.length) return;
          const [item] = p.modules.splice(idx, 1);
          p.modules.splice(idx + dir, 0, item);
          saveGlobal(); render();
        };
      });
      root.querySelectorAll("[data-pmod-edit]").forEach((b) => {
        b.onclick = () => {
          const [pid, mid] = b.getAttribute("data-pmod-edit").split(":");
          const p = G.presets.find((x) => x.id === pid);
          const m = p && p.modules.find((x) => x.id === mid);
          if (m) { UI.modal = "pmod_form"; UI.modalData = { presetId: pid, modId: mid, name: m.name, role: m.role, pos: m.pos || "top", content: m.content }; render(); }
        };
      });
      root.querySelectorAll("[data-pmod-del]").forEach((b) => {
        b.onclick = () => {
          const [pid, mid] = b.getAttribute("data-pmod-del").split(":");
          const p = G.presets.find((x) => x.id === pid);
          if (p) { p.modules = p.modules.filter((x) => x.id !== mid); saveGlobal(); render(); }
        };
      });

      const saveMeBase = root.querySelector("#mpSaveMeBase");
      if (saveMeBase) saveMeBase.onclick = () => {
        const oldMain = C.userProfile.mainPhone;
        const newMain = (root.querySelector("#mpMeMainPhone").value || "").trim() || "138-0013-8000";
        Object.assign(C.userProfile, {
          nickname: (root.querySelector("#mpMeNick").value || "").trim(),
          realname: (root.querySelector("#mpMeReal").value || "").trim(),
          onlineStatus: (root.querySelector("#mpMeStatusInp").value || "").trim() || "在线",
          avatarDesc: (root.querySelector("#mpMeAvDesc") ? root.querySelector("#mpMeAvDesc").value : "").trim(),
          mainPhone: newMain,
          region: (root.querySelector("#mpMeRegion").value || "").trim(),
          signature: root.querySelector("#mpMeSig").value || ""
        });
        if (C.userProfile.currentSmsPhone === oldMain) C.userProfile.currentSmsPhone = newMain;
        saveChatState(); UI.modal = null; render(); showToast("资料已保存");
      };
      const saveUpForm = root.querySelector("#mpSaveUpForm");
      if (saveUpForm) saveUpForm.onclick = () => {
        const title = (root.querySelector("#mpUpTitle").value || "").trim();
        const remark = (root.querySelector("#mpUpRemark").value || "").trim();
        const content = (root.querySelector("#mpUpContent").value || "").trim();
        if (!title) return showToast("请填写设定标题", true);
        if (UI.modalData && UI.modalData.id) {
          const p = C.userProfile.personaList.find((x) => x.id === UI.modalData.id);
          if (p) Object.assign(p, { title, remark, content });
        } else {
          C.userProfile.personaList.push({ id: uid("up"), title, remark, content, linkedCharIds: [] });
        }
        saveChatState(); UI.modal = null; UI.modalData = null; render();
      };

      const saveLinkUp = root.querySelector("#mpSaveLinkUp");
      if (saveLinkUp) saveLinkUp.onclick = () => {
        const p = C.userProfile.personaList.find((x) => x.id === (UI.modalData && UI.modalData.upId));
        if (p) {
          p.linkedCharIds = Array.from(root.querySelectorAll(".mp-link-up-chk:checked")).map((c) => c.value);
          saveChatState();
          showToast("设定绑定已更新");
        }
        UI.modal = null; UI.modalData = null; render();
      };

      const saveGrp = root.querySelector("#mpSaveGroup");
      if (saveGrp) saveGrp.onclick = () => {
        const name = (root.querySelector("#mpGrpName").value || "").trim();
        const members = Array.from(root.querySelectorAll(".mp-grp-chk:checked")).map((i) => i.value);
        const inc = root.querySelector("#mpGrpIncUser").checked;
        if (!name || !members.length) return showToast("请填写群名并选择成员", true);
        const gid = uid("grp");
        C.groups.unshift({
          id: gid,
          name,
          avatar: "",
          members,
          includeUser: inc,
          owner: getUserDisplayName(),
          admins: [],
          muted: [],
          announcement: "",
          todos: []
        });
        saveChatState(); UI.modal = null; UI.activeConvId = gid; UI.view = "chat"; render();
      };

      const saveMem = root.querySelector("#mpSaveMemory");
      if (saveMem) saveMem.onclick = () => {
        const title = (root.querySelector("#mpMemTitle").value || "").trim();
        const content = (root.querySelector("#mpMemContent").value || "").trim();
        if (!title || !content) return showToast("请填写完整", true);
        const type = root.querySelector("#mpMemType").value;
        const category = root.querySelector("#mpMemCat").value;
        const keywords = (root.querySelector("#mpMemKw").value || "").split(/[,，、]/).map((s) => s.trim()).filter(Boolean);
        if (UI.modalData && UI.modalData.id) {
          const m = C.memories.find((x) => x.id === UI.modalData.id);
          if (m) Object.assign(m, { title, content, type, category, keywords });
        } else {
          C.memories.push({ id: uid("mem"), title, content, type, category, keywords, linkedCharIds: [], linkedGroupIds: [] });
        }
        saveChatState(); UI.modal = null; UI.modalData = null; render();
      };

      const saveLinkChars = root.querySelector("#mpSaveLinkChars");
      if (saveLinkChars) saveLinkChars.onclick = () => {
        const mem = C.memories.find((x) => x.id === (UI.modalData && UI.modalData.memId));
        if (mem) {
          mem.linkedCharIds = Array.from(root.querySelectorAll(".mp-link-char-chk:checked")).map((c) => c.value);
          mem.linkedGroupIds = Array.from(root.querySelectorAll(".mp-link-cg-chk:checked")).map((c) => c.value);
          saveChatState();
          showToast("世界书绑定已更新");
        }
        UI.modal = null; UI.modalData = null; render();
      };

      const wbAll = root.querySelector("#mpWbAll"), wbNone = root.querySelector("#mpWbNone"), wbDo = root.querySelector("#mpWbDoImp");
      if (wbAll) wbAll.onclick = () => root.querySelectorAll(".mp-wb-chk").forEach((c) => { c.checked = true; });
      if (wbNone) wbNone.onclick = () => root.querySelectorAll(".mp-wb-chk").forEach((c) => { c.checked = false; });
      if (wbDo) wbDo.onclick = () => {
        const list = (UI.modalData && UI.modalData.entries) || [];
        let n = 0;
        root.querySelectorAll(".mp-wb-chk:checked").forEach((c) => {
          const e = list[parseInt(c.value, 10)];
          if (!e) return;
          C.memories.push({ id: uid("mem"), title: e.title, content: e.content, type: e.type, category: "世界书", keywords: e.keywords || [], linkedCharIds: [], linkedGroupIds: [] });
          n++;
        });
        saveChatState(); UI.modal = null; UI.modalData = null; render(); showToast("已导入 " + n + " 条");
      };

      const savePreset = root.querySelector("#mpSavePreset");
      if (savePreset) savePreset.onclick = () => {
        const name = (root.querySelector("#mpPresetName").value || "").trim();
        if (!name) return showToast("请填写名称", true);
        if (UI.modalData && UI.modalData.id) {
          const p = G.presets.find((x) => x.id === UI.modalData.id);
          if (p) p.name = name;
        } else {
          G.presets.push({ id: uid("preset"), name, modules: [] });
        }
        saveGlobal(); UI.modal = null; UI.modalData = null; render();
      };

      const savePMod = root.querySelector("#mpSavePMod");
      if (savePMod) savePMod.onclick = () => {
        const name = (root.querySelector("#mpPModName").value || "").trim();
        const role = root.querySelector("#mpPModRole").value;
        const pos = root.querySelector("#mpPModPos") ? root.querySelector("#mpPModPos").value : "top";
        const content = root.querySelector("#mpPModContent").value;
        if (!name) return showToast("请填写模块名", true);
        const p = G.presets.find((x) => x.id === (UI.modalData && UI.modalData.presetId));
        if (p) {
          if (UI.modalData.modId) {
            const m = p.modules.find((x) => x.id === UI.modalData.modId);
            if (m) Object.assign(m, { name, role, pos, content });
          } else {
            p.modules.push({ id: uid("pm"), name, role, pos, enabled: true, content });
          }
          saveGlobal();
        }
        UI.modal = null; UI.modalData = null; render();
      };

      bindFileToInput(root.querySelector("#mpStkFile"), (url) => {
        const inp = root.querySelector("#mpStkUrl"); if (inp) inp.value = url; showToast("表情图已载入");
      });
      const saveStk = root.querySelector("#mpSaveStk");
      if (saveStk) saveStk.onclick = () => {
        ensureStickerPacksMigrated();
        const packId = (UI.modalData && UI.modalData.packId) || "sp_user";
        const pack = G.stickerPacks.find((p) => p.id === packId) || getUserStickerPack();
        const name = (root.querySelector("#mpStkName").value || "").trim() || ("表情" + ((pack.items || []).length + 1));
        const src = (root.querySelector("#mpStkUrl").value || "").trim();
        if (!src) return showToast("请填写 URL 或上传图片", true);
        if (UI.modalData && UI.modalData.stkId) {
          const it = (pack.items || []).find((x) => x.id === UI.modalData.stkId);
          if (it) { it.name = name; it.src = src; }
        } else {
          if (!Array.isArray(pack.items)) pack.items = [];
          pack.items.unshift({ id: uid("stk"), name, src });
        }
        saveGlobal(); UI.modal = null; UI.modalData = null; render(); showToast("表情包已保存");
      };

      const saveImgCard = root.querySelector("#mpSaveImgCard");
      if (saveImgCard) saveImgCard.onclick = () => {
        const txt = (root.querySelector("#mpImgCardTxt").value || "").trim();
        const mType = root.querySelector("#mpMediaType").value || "image";
        if (!txt) return showToast("请填写画面描述", true);
        UI.modal = null; UI.chatDrawer = null;
        pushMsg(UI.activeConvId, { role: "user", sender: getUserDisplayName(), t: mType, c: txt });
        render(); scrollChatBottom();
      };

      const sendTransfer = root.querySelector("#mpSendTransfer");
      if (sendTransfer) sendTransfer.onclick = () => {
        const amtVal = parseFloat(root.querySelector("#mpTransAmt").value);
        if (!amtVal || amtVal <= 0) return showToast("请输入有效金额", true);
        const recSel = root.querySelector("#mpTransReceiver");
        const targetReceiver = recSel ? recSel.value : "";
        const srcVal = root.querySelector("#mpTransSource").value;
        let note = (root.querySelector("#mpTransNote").value || "").trim() || (targetReceiver ? "转账给 " + targetReceiver : "转账给对方");
        if (srcVal === "self") {
          const curBal = parseFloat(C.userProfile.wallet) || 0;
          if (curBal < amtVal) return showToast("零钱余额不足，无法转账", true);
          adjustWallet(-amtVal);
        } else {
          const ipId = srcVal.replace("ip_", "");
          const ip = (C.userProfile.intimatePay || []).find((x) => x.id === ipId);
          if (ip) note += " (亲密付·扣" + ip.charName + ")";
        }
        UI.modal = null; UI.chatDrawer = null;
        pushMsg(UI.activeConvId, {
          role: "user",
          sender: getUserDisplayName(),
          t: "transfer",
          targetReceiver,
          amount: amtVal.toFixed(2),
          status: "pending",
          c: note
        });
        render(); scrollChatBottom();
      };

      const sendRpBtn = root.querySelector("#mpSendRedPacket");
      if (sendRpBtn) sendRpBtn.onclick = () => {
        const conv = getConvMeta(UI.activeConvId);
        const isGrp = conv && conv.isGroup;
        const mode = isGrp && root.querySelector("#mpRpMode") ? root.querySelector("#mpRpMode").value : "lucky";
        const cnt = isGrp && root.querySelector("#mpRpCount") ? Math.max(1, parseInt(root.querySelector("#mpRpCount").value, 10) || 1) : 1;
        const inputAmt = parseFloat(root.querySelector("#mpRpAmt").value);
        if (!inputAmt || inputAmt <= 0) return showToast("请输入有效红包金额", true);
        const totalCost = mode === "fixed" ? inputAmt * cnt : inputAmt;
        const srcVal = root.querySelector("#mpRpSource").value;
        let note = (root.querySelector("#mpRpNote").value || "").trim() || "恭喜发财，大吉大利";

        if (srcVal === "self") {
          const curBal = parseFloat(C.userProfile.wallet) || 0;
          if (curBal < totalCost) return showToast("零钱余额不足，无法发红包", true);
          adjustWallet(-totalCost);
        } else {
          const ipId = srcVal.replace("ip_", "");
          const ip = (C.userProfile.intimatePay || []).find((x) => x.id === ipId);
          if (ip) note += " (刷" + ip.charName + "亲密付)";
        }
        UI.modal = null; UI.chatDrawer = null;
        pushMsg(UI.activeConvId, {
          role: "user",
          sender: getUserDisplayName(),
          t: "redpacket",
          rpMode: mode,
          amount: totalCost.toFixed(2),
          perAmount: mode === "fixed" ? inputAmt.toFixed(2) : "",
          rpCount: cnt,
          rpRemaining: totalCost,
          rpClaims: [],
          status: "pending",
          c: note
        });
        render(); scrollChatBottom();
      };

      const doBatchMom = root.querySelector("#mpDoBatchMom");
      if (doBatchMom) doBatchMom.onclick = () => {
        const ids = Array.from(root.querySelectorAll(".mp-bm-chk:checked")).map((c) => c.value);
        if (!ids.length) return showToast("请至少勾选一个角色", true);
        requestBatchMoments(ids);
      };

      const saveMomCmt = root.querySelector("#mpSaveMomCmt");
      if (saveMomCmt) saveMomCmt.onclick = () => {
        const txt = (root.querySelector("#mpMomCmtInput").value || "").trim();
        if (!txt) return;
        const m = C.moments.find((x) => x.id === (UI.modalData && UI.modalData.momId));
        if (m) {
          if (!Array.isArray(m.comments)) m.comments = [];
          m.comments.push({
            id: uid("mc"),
            author: getUserDisplayName(),
            replyTo: (UI.modalData && UI.modalData.replyTo) || "",
            text: txt
          });
          saveChatState();
        }
        UI.modal = null; UI.modalData = null; render();
      };
      const delMomCmtBtn = root.querySelector("#mpDelMomCmtBtn");
      if (delMomCmtBtn) delMomCmtBtn.onclick = () => {
        const m = C.moments.find((x) => x.id === (UI.modalData && UI.modalData.momId));
        if (m && UI.modalData.cmtId) {
          m.comments = (m.comments || []).filter((c) => c.id !== UI.modalData.cmtId);
          saveChatState();
        }
        UI.modal = null; UI.modalData = null; render();
      };

      const saveEditMsg = root.querySelector("#mpSaveEditMsg");
      if (saveEditMsg) saveEditMsg.onclick = () => {
        const txt = (root.querySelector("#mpEditMsgTxt").value || "").trim();
        const m = (C.messages[UI.activeConvId] || []).find((x) => x.id === (UI.modalData && UI.modalData.id));
        if (m && txt) { m.c = txt; saveChatState(); }
        UI.modal = null; UI.modalData = null; render();
      };

      const readCurrentMainDraft = () => {
        const authType = root.querySelector("#mpMainAuthType") ? root.querySelector("#mpMainAuthType").value : (G.api.authType || "openai");
        return {
          authType,
          url: root.querySelector("#mpApiUrl") ? root.querySelector("#mpApiUrl").value.trim() : G.api.url,
          key: root.querySelector("#mpApiKey") ? root.querySelector("#mpApiKey").value.trim() : G.api.key,
          vertexRegion: root.querySelector("#mpVertexRegion") ? root.querySelector("#mpVertexRegion").value.trim() : (G.api.vertexRegion || "us-central1"),
          vertexJson: root.querySelector("#mpVertexJson") ? root.querySelector("#mpVertexJson").value.trim() : (G.api.vertexJson || ""),
          model: root.querySelector("#mpApiModel") ? root.querySelector("#mpApiModel").value.trim() : G.api.model
        };
      };

      const readCurrentVisDraft = (useFallback) => {
        const vApi = G.api.visionApi || {};
        const authType = root.querySelector("#mpVisAuthType") ? root.querySelector("#mpVisAuthType").value : (vApi.authType || "openai");
        const rawUrl = root.querySelector("#mpVisApiUrl") ? root.querySelector("#mpVisApiUrl").value.trim() : (vApi.url || "");
        const rawKey = root.querySelector("#mpVisApiKey") ? root.querySelector("#mpVisApiKey").value.trim() : (vApi.key || "");
        const rawReg = root.querySelector("#mpVisVertexRegion") ? root.querySelector("#mpVisVertexRegion").value.trim() : (vApi.vertexRegion || "us-central1");
        const rawJson = root.querySelector("#mpVisVertexJson") ? root.querySelector("#mpVisVertexJson").value.trim() : (vApi.vertexJson || "");
        return {
          enabled: root.querySelector("#mpVisApiEnable") ? root.querySelector("#mpVisApiEnable").checked : !!vApi.enabled,
          authType,
          url: useFallback ? (rawUrl || G.api.url) : rawUrl,
          key: useFallback ? (rawKey || G.api.key) : rawKey,
          vertexRegion: useFallback ? (rawReg || G.api.vertexRegion || "us-central1") : rawReg,
          vertexJson: useFallback ? (rawJson || G.api.vertexJson || "") : rawJson,
          model: root.querySelector("#mpVisApiModel") ? root.querySelector("#mpVisApiModel").value.trim() : (vApi.model || "")
        };
      };

      const mainAuthSel = root.querySelector("#mpMainAuthType");
      if (mainAuthSel) mainAuthSel.onchange = () => {
        Object.assign(G.api, readCurrentMainDraft(), { authType: mainAuthSel.value });
        saveGlobal(); render();
      };

      const visAuthSel = root.querySelector("#mpVisAuthType");
      if (visAuthSel) visAuthSel.onchange = () => {
        G.api.visionApi = Object.assign(G.api.visionApi || {}, readCurrentVisDraft(), { authType: visAuthSel.value });
        saveGlobal(); render();
      };

      const vJsonFile = root.querySelector("#mpVertexJsonFile");
      if (vJsonFile) vJsonFile.onchange = () => {
        const f = vJsonFile.files && vJsonFile.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const tx = root.querySelector("#mpVertexJson");
          if (tx) tx.value = String(r.result || "").trim();
          showToast("已载入 Google 服务账号 JSON，请点击保存或拉取");
        };
        r.readAsText(f);
      };

      const visJsonFile = root.querySelector("#mpVisVertexJsonFile");
      if (visJsonFile) visJsonFile.onchange = () => {
        const f = visJsonFile.files && visJsonFile.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const tx = root.querySelector("#mpVisVertexJson");
          if (tx) tx.value = String(r.result || "").trim();
          showToast("已载入识图服务账号 JSON");
        };
        r.readAsText(f);
      };

      const saveApi = root.querySelector("#mpSaveApi");
      if (saveApi) saveApi.onclick = () => {
        Object.assign(G.api, readCurrentMainDraft());
        G.gen.temperature = parseFloat(root.querySelector("#mpTemp").value) || 0.88;
        G.gen.topP = parseFloat(root.querySelector("#mpTopP").value) || 1;
        saveGlobal(); showToast("主接口配置已保存");
      };

      const fetchM = root.querySelector("#mpFetchModels");
      if (fetchM) fetchM.onclick = async () => {
        try {
          showToast("正在鉴权并拉取模型列表...");
          const draft = readCurrentMainDraft();
          const list = await fetchModelsForConfig(draft);
          const sel = root.querySelector("#mpModelSel");
          sel.innerHTML = list.map((m) => '<option value="' + esc(m) + '">' + esc(m) + "</option>").join("");
          sel.style.display = "block";
          sel.onchange = () => { root.querySelector("#mpApiModel").value = sel.value; };
          if (list[0]) root.querySelector("#mpApiModel").value = list[0];
          showToast("成功拉取 " + list.length + " 个可用模型");
        } catch (e) { showToast("拉取失败：" + (e.message || e), true); }
      };

      const testMainApiBtn = root.querySelector("#mpTestMainApiBtn");
      if (testMainApiBtn) testMainApiBtn.onclick = () => {
        probeModelCapabilities(readCurrentMainDraft(), false);
      };

      const visApiEn = root.querySelector("#mpVisApiEnable");
      if (visApiEn) visApiEn.onchange = () => {
        if (!G.api.visionApi) G.api.visionApi = { enabled: false, authType: "openai", url: "", key: "", model: "", vertexRegion: "us-central1", vertexJson: "" };
        G.api.visionApi.enabled = visApiEn.checked;
        saveGlobal();
      };

      const saveVisApi = root.querySelector("#mpSaveVisApi");
      if (saveVisApi) saveVisApi.onclick = () => {
        G.api.visionApi = readCurrentVisDraft();
        saveGlobal(); showToast("独立识图接口已保存");
      };

      const fetchVisM = root.querySelector("#mpFetchVisModels");
      if (fetchVisM) fetchVisM.onclick = async () => {
        try {
          showToast("正在拉取识图模型列表...");
          const draft = readCurrentVisDraft();
          const list = await fetchModelsForConfig(draft);
          const sel = root.querySelector("#mpVisModelSel");
          sel.innerHTML = list.map((m) => '<option value="' + esc(m) + '">' + esc(m) + "</option>").join("");
          sel.style.display = "block";
          sel.onchange = () => { root.querySelector("#mpVisApiModel").value = sel.value; };
          if (list[0]) root.querySelector("#mpVisApiModel").value = list[0];
          showToast("成功拉取 " + list.length + " 个模型");
        } catch (e) { showToast("拉取失败：" + (e.message || e), true); }
      };

      const testVisApiBtn = root.querySelector("#mpTestVisApiBtn");
      if (testVisApiBtn) testVisApiBtn.onclick = () => {
        probeModelCapabilities(readCurrentVisDraft(), true);
      };
      root.querySelectorAll("[data-toggle-key]").forEach((chk) => {
        chk.onchange = () => {
          const k = chk.getAttribute("data-toggle-key");
          if (k.startsWith("feat_")) G.features[k.slice(5)] = chk.checked;
          else if (k.startsWith("notify_")) {
            if (!G.notify) G.notify = { enabled: true, chat: true, sms: true, moments: true, friendReq: true, review: true };
            G.notify[k.slice(7)] = chk.checked;
          }
          else if (k === "gen_jsonMode") G.gen.jsonMode = chk.checked;
          else if (k === "gen_stream") G.gen.stream = chk.checked;
          else if (k === "api_vision") G.api.vision = chk.checked;
          saveGlobal();
        };
      });
      const savePass = root.querySelector("#mpSavePass");
      if (savePass) savePass.onclick = () => {
        const v = (root.querySelector("#mpPassInput").value || "").replace(/\D/g, "").slice(0, 4);
        if (v && v.length !== 4) return showToast("请输入完整 4 位数字", true);
        C.passcode = v; saveChatState(); showToast(v ? "数字密码已开启" : "已切换为滑动解锁"); render();
      };
      const lockNow = root.querySelector("#mpLockNow");
      if (lockNow) lockNow.onclick = () => { UI.locked = true; UI.lockCover = true; UI.lockInput = ""; render(); };

      root.querySelectorAll("[data-desk-w]").forEach((chk) => {
        chk.onchange = () => {
          const k = chk.getAttribute("data-desk-w");
          if (!G.desktop.widgets) G.desktop.widgets = {};
          G.desktop.widgets[k] = chk.checked;
          saveGlobal();
        };
      });
      const enterDeskEditBtn = root.querySelector("#mpEnterDeskEditBtn");
      if (enterDeskEditBtn) enterDeskEditBtn.onclick = () => { UI.deskEdit = true; UI.view = "home"; render(); };
      const resetDeskLayoutBtn = root.querySelector("#mpResetDeskLayoutBtn");
      if (resetDeskLayoutBtn) resetDeskLayoutBtn.onclick = () => {
        G.desktop = defaultDesktopLayout();
        saveGlobal(); render(); showToast("已重置桌面布局");
      };

      const saveCssBtn = root.querySelector("#mpSaveCustomCssBtn");
      if (saveCssBtn) saveCssBtn.onclick = () => {
        G.appearance.customFontFamily = (root.querySelector("#mpCustomFontFamilyInp").value || "").trim();
        G.appearance.customFontUrl = (root.querySelector("#mpCustomFontUrlInp").value || "").trim();
        G.appearance.customCSS = root.querySelector("#mpCustomCssInp").value || "";
        saveGlobal(); render(); showToast("自定义字体与美化 CSS 已生效");
      };
      const clearCssBtn = root.querySelector("#mpClearCustomCssBtn");
      if (clearCssBtn) clearCssBtn.onclick = () => {
        G.appearance.customFontFamily = "";
        G.appearance.customFontUrl = "";
        G.appearance.customCSS = "";
        saveGlobal(); render(); showToast("已恢复默认字体与样式");
      };

      const homeOpRange = root.querySelector("#mpHomeOpRange");
      if (homeOpRange) homeOpRange.onchange = () => {
        G.appearance.homeBgOpacity = parseInt(homeOpRange.value, 10) || 100;
        saveGlobal(); render();
      };
      const lockOpRange = root.querySelector("#mpLockOpRange");
      if (lockOpRange) lockOpRange.onchange = () => {
        G.appearance.lockBgOpacity = parseInt(lockOpRange.value, 10) || 100;
        saveGlobal(); render();
      };

      root.querySelectorAll("[data-home-wp]").forEach((b) => {
        b.onclick = () => {
          const id = b.getAttribute("data-home-wp");
          G.homeWallpaper = id; G.customHomeWpUrl = "";
          const wpObj = WALLPAPERS.find((w) => w.id === id);
          if (wpObj && wpObj.darkText) G.appearance.textMode = "day";
          saveGlobal(); render();
        };
      });
      const saveHomeWp = root.querySelector("#mpSaveHomeWp");
      if (saveHomeWp) saveHomeWp.onclick = () => { G.customHomeWpUrl = (root.querySelector("#mpHomeWpUrl").value || "").trim(); saveGlobal(); showToast("桌面壁纸已更新"); render(); };
      const homeWpFileEl = root.querySelector("#mpHomeWpFile");
      if (homeWpFileEl) homeWpFileEl.onchange = () => {
        const f = homeWpFileEl.files && homeWpFileEl.files[0];
        if (f) readWallpaperHighRes(f, (url) => { G.customHomeWpUrl = url; saveGlobal(); showToast("高清桌面壁纸已应用"); render(); });
      };

      root.querySelectorAll("[data-lock-wp]").forEach((b) => {
        b.onclick = () => { G.lockWallpaper = b.getAttribute("data-lock-wp"); G.customLockWpUrl = ""; saveGlobal(); render(); };
      });
      const saveLockWp = root.querySelector("#mpSaveLockWp");
      if (saveLockWp) saveLockWp.onclick = () => { G.customLockWpUrl = (root.querySelector("#mpLockWpUrl").value || "").trim(); saveGlobal(); showToast("锁屏壁纸已更新"); render(); };
      const lockWpFileEl = root.querySelector("#mpLockWpFile");
      if (lockWpFileEl) lockWpFileEl.onchange = () => {
        const f = lockWpFileEl.files && lockWpFileEl.files[0];
        if (f) readWallpaperHighRes(f, (url) => { G.customLockWpUrl = url; saveGlobal(); showToast("高清锁屏壁纸已应用"); render(); });
      };

      root.querySelectorAll("[data-txt-mode]").forEach((b) => {
        b.onclick = () => { G.appearance.textMode = b.getAttribute("data-txt-mode"); saveGlobal(); render(); };
      });
      const colorPicker = root.querySelector("#mpCustomColorPicker");
      if (colorPicker) colorPicker.oninput = () => {
        G.appearance.textMode = "custom";
        G.appearance.customTextColor = colorPicker.value;
        saveGlobal(); applyAppearanceVars();
      };
      const fontRange = root.querySelector("#mpFontSizeRange");
      if (fontRange) fontRange.onchange = () => {
        G.appearance.fontSize = parseInt(fontRange.value, 10) || 14;
        saveGlobal(); render();
      };
      const iconRange = root.querySelector("#mpIconSizeRange");
      if (iconRange) iconRange.onchange = () => {
        G.appearance.iconSize = parseInt(iconRange.value, 10) || 54;
        saveGlobal(); render();
      };
      const rstAp = root.querySelector("#mpResetAppearance");
      if (rstAp) rstAp.onclick = () => {
        const defG = defaultGlobal();
        G.appearance = defG.appearance;
        G.homeWallpaper = defG.homeWallpaper;
        G.customHomeWpUrl = "";
        G.lockWallpaper = defG.lockWallpaper;
        G.customLockWpUrl = "";
        saveGlobal();
        applyAppearanceVars();
        render();
        showToast("已清空自定义壁纸并恢复全部默认外观");
      };

      // ================= 正则 App 事件 =================
      const doSyncRegex = () => { syncSTRegexScripts(false); render(); };
      const syncReg1 = root.querySelector("#mpSyncSTRegexBtn");
      const syncReg2 = root.querySelector("#mpSyncSTRegexBtn2");
      if (syncReg1) syncReg1.onclick = doSyncRegex;
      if (syncReg2) syncReg2.onclick = doSyncRegex;

      const addRegBtn = root.querySelector("#mpAddRegexBtn");
      if (addRegBtn) addRegBtn.onclick = () => {
        UI.modal = "regex_form";
        UI.modalData = { id: "", name: "", findRegex: "", flags: "g", replaceString: "", target: "all" };
        render();
      };
      const impRegFile = root.querySelector("#mpImportRegexFile");
      if (impRegFile) impRegFile.onchange = () => {
        const f = impRegFile.files && impRegFile.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const raw = JSON.parse(String(r.result || ""));
            const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.regex) ? raw.regex : [raw]);
            let added = 0;
            arr.forEach((it) => {
              if (!it || !it.findRegex) return;
              const parsed = parseRegexPattern(it.findRegex, it.flags);
              if (!parsed) return;
              G.regexScripts.push({
                id: uid("creg"),
                name: String(it.scriptName || it.name || "导入正则"),
                findRegex: parsed.pattern,
                flags: parsed.flags,
                replaceString: String(it.replaceString == null ? "" : it.replaceString),
                trimStrings: Array.isArray(it.trimStrings) ? it.trimStrings.slice() : [],
                enabled: it.disabled ? false : (it.enabled !== false),
                target: "all",
                source: "custom"
              });
              added++;
            });
            if (!added) return showToast("未识别到有效正则规则", true);
            saveGlobal(); render(); showToast("已导入 " + added + " 条正则规则");
          } catch (_) { showToast("JSON 格式错误", true); }
        };
        r.readAsText(f);
      };
      root.querySelectorAll("[data-regex-tog]").forEach((chk) => {
        chk.onchange = () => {
          const item = (G.regexScripts || []).find((x) => x.id === chk.getAttribute("data-regex-tog"));
          if (item) { item.enabled = chk.checked; saveGlobal(); render(); }
        };
      });
      root.querySelectorAll("[data-regex-edit]").forEach((b) => {
        b.onclick = () => {
          const item = (G.regexScripts || []).find((x) => x.id === b.getAttribute("data-regex-edit"));
          if (item) { UI.modal = "regex_form"; UI.modalData = Object.assign({}, item); render(); }
        };
      });
      root.querySelectorAll("[data-regex-del]").forEach((b) => {
        b.onclick = () => {
          const id = b.getAttribute("data-regex-del");
          G.regexScripts = (G.regexScripts || []).filter((x) => x.id !== id);
          saveGlobal(); render();
        };
      });
      const saveRegexBtn = root.querySelector("#mpSaveRegexBtn");
      if (saveRegexBtn) saveRegexBtn.onclick = () => {
        const name = (root.querySelector("#mpRegName").value || "").trim() || "未命名正则";
        const findRaw = (root.querySelector("#mpRegFind").value || "").trim();
        const flagsRaw = (root.querySelector("#mpRegFlags").value || "").trim() || "g";
        const rep = root.querySelector("#mpRegRep").value || "";
        const target = root.querySelector("#mpRegTarget").value || "all";
        if (!findRaw) return showToast("请填写查找表达式", true);
        const parsed = parseRegexPattern(findRaw, flagsRaw);
        try { new RegExp(parsed.pattern, parsed.flags); } catch (e) { return showToast("正则语法有误：" + e.message, true); }
        if (UI.modalData && UI.modalData.id) {
          const item = (G.regexScripts || []).find((x) => x.id === UI.modalData.id);
          if (item) Object.assign(item, { name, findRegex: parsed.pattern, flags: parsed.flags, replaceString: rep, target });
        } else {
          G.regexScripts.push({ id: uid("creg"), name, findRegex: parsed.pattern, flags: parsed.flags, replaceString: rep, trimStrings: [], enabled: true, target, source: "custom" });
        }
        saveGlobal(); UI.modal = null; UI.modalData = null; render(); showToast("正则规则已保存");
      };

      // ================= 小说 App 事件 =================
      root.querySelectorAll("[data-novel-tab]").forEach((b) => {
        b.onclick = () => { UI.novelTab = b.getAttribute("data-novel-tab"); UI.novelSubView = ""; render(); };
      });
      const novBackMain = root.querySelector("#mpNovBackMain");
      if (novBackMain) novBackMain.onclick = () => { UI.novelSubView = ""; render(); };
      const novBackReader = root.querySelector("#mpNovBackReader");
      if (novBackReader) novBackReader.onclick = () => { UI.novelSubView = "reader"; render(); };

      root.querySelectorAll("[data-open-novel]").forEach((el) => {
        el.onclick = (e) => {
          if (e.target.closest("button")) return;
          UI.activeNovelId = el.getAttribute("data-open-novel");
          UI.activeNovelChIdx = 0;
          UI.novelShowSummary = false;
          UI.novelShowComments = false;
          UI.novelShowReviews = false;
          UI.novelSubView = "reader";
          render();
        };
      });
      root.querySelectorAll("[data-nov-shelf-card]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const n = (C.novels || []).find((x) => x.id === b.getAttribute("data-nov-shelf-card"));
          if (n) { n.inShelf = !n.inShelf; saveChatState(); render(); showToast(n.inShelf ? "已加入书架" : "已移出书架"); }
        };
      });
      root.querySelectorAll("[data-nov-edit-card]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          UI.activeNovelId = b.getAttribute("data-nov-edit-card");
          UI.activeNovelChIdx = 0;
          UI.novelSubView = "edit";
          render();
        };
      });
      root.querySelectorAll("[data-nov-share-card]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          UI.activeNovelId = b.getAttribute("data-nov-share-card");
          UI.modal = "novel_share";
          UI.modalData = { novelId: UI.activeNovelId, shareMode: "chapter" };
          render();
        };
      });
      root.querySelectorAll("[data-nov-pub-quick]").forEach((b) => {
        b.onclick = () => {
          const n = (C.novels || []).find((x) => x.id === b.getAttribute("data-nov-pub-quick"));
          if (n) { n.inStore = true; saveChatState(); render(); showToast("已发布至书城"); }
        };
      });
      root.querySelectorAll("[data-nov-sum-zone]").forEach((b) => {
        b.onclick = () => {
          UI.activeNovelId = b.getAttribute("data-nov-sum-zone");
          UI.novelSubView = "summaries";
          render();
        };
      });
      root.querySelectorAll("[data-nov-gen-rev]").forEach((b) => {
        b.onclick = () => {
          UI.modal = "novel_ai_review";
          UI.modalData = { novelId: b.getAttribute("data-nov-gen-rev") };
          render();
        };
      });

      const openNovSearch = () => { UI.modal = "novel_search"; UI.modalData = { tags: [], customTag: "", note: "" }; render(); };
      const novSearchBtn = root.querySelector("#mpNovSearchModalBtn");
      const novSearchFake = root.querySelector("#mpNovSearchBarFake");
      if (novSearchBtn) novSearchBtn.onclick = openNovSearch;
      if (novSearchFake) novSearchFake.onclick = openNovSearch;

      root.querySelectorAll("[data-nov-pick-tag]").forEach((b) => {
        b.onclick = () => {
          const t = b.getAttribute("data-nov-pick-tag");
          if (!UI.modalData) UI.modalData = { tags: [] };
          if (!Array.isArray(UI.modalData.tags)) UI.modalData.tags = [];
          const ctInp = root.querySelector("#mpNovSearchCustomTag");
          const ntInp = root.querySelector("#mpNovSearchNote");
          if (ctInp) UI.modalData.customTag = ctInp.value;
          if (ntInp) UI.modalData.note = ntInp.value;
          if (UI.modalData.tags.includes(t)) UI.modalData.tags = UI.modalData.tags.filter((x) => x !== t);
          else UI.modalData.tags.push(t);
          render();
        };
      });
      const doNovSearchBtn = root.querySelector("#mpDoNovelSearchBtn");
      if (doNovSearchBtn) doNovSearchBtn.onclick = () => {
        const baseTags = (UI.modalData && Array.isArray(UI.modalData.tags)) ? UI.modalData.tags.slice() : [];
        const extraTags = (root.querySelector("#mpNovSearchCustomTag").value || "").split(/[,，、\s]+/).map((s) => s.trim()).filter(Boolean);
        const note = (root.querySelector("#mpNovSearchNote").value || "").trim();
        UI.modal = null; UI.modalData = null;
        requestNovelStoreGenerate(baseTags.concat(extraTags), note);
      };

      const bindTxtImport = (inp) => {
        if (!inp) return;
        inp.onchange = () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            const rawTxt = String(r.result || "");
            const defTitle = f.name.replace(/\.txt$/i, "");
            UI.modal = "novel_txt_meta";
            UI.modalData = { title: defTitle, author: "佚名", intro: "", rawText: rawTxt };
            render();
          };
          r.readAsText(f, "utf-8");
        };
      };
      bindTxtImport(root.querySelector("#mpImportTxtFile"));
      bindTxtImport(root.querySelector("#mpImportTxtFile2"));

      const saveTxtNovBtn = root.querySelector("#mpSaveTxtNovelBtn");
      if (saveTxtNovBtn) saveTxtNovBtn.onclick = () => {
        const title = (root.querySelector("#mpTxtTitle").value || "").trim() || "本地小说";
        const author = (root.querySelector("#mpTxtAuthor").value || "").trim() || "佚名";
        const intro = (root.querySelector("#mpTxtIntro").value || "").trim();
        const chs = parseTxtToChapters((UI.modalData && UI.modalData.rawText) || "");
        const newBook = {
          id: uid("nov"),
          title, author, authorNote: "", intro, tags: ["本地导入"],
          inShelf: true, inStore: false, source: "txt",
          chapters: chs, bookReviews: [], mySummaries: [], ts: nowFullStr()
        };
        C.novels.unshift(newBook);
        saveChatState();
        UI.modal = null; UI.modalData = null;
        UI.activeNovelId = newBook.id; UI.activeNovelChIdx = 0; UI.novelSubView = "reader";
        render(); showToast("已导入 " + chs.length + " 章到书架");
      };

      const novChSel = root.querySelector("#mpNovChSelect");
      if (novChSel) novChSel.onchange = () => { UI.activeNovelChIdx = parseInt(novChSel.value, 10) || 0; UI.novelShowSummary = false; UI.novelShowComments = false; render(); };
      const novPrevCh = root.querySelector("#mpNovPrevCh");
      if (novPrevCh) novPrevCh.onclick = () => { if (UI.activeNovelChIdx > 0) { UI.activeNovelChIdx--; render(); } };
      const novNextCh = root.querySelector("#mpNovNextCh");
      if (novNextCh) novNextCh.onclick = () => { UI.activeNovelChIdx++; render(); };
      const novTogSum = root.querySelector("#mpNovTogSummary");
      if (novTogSum) novTogSum.onclick = () => { UI.novelShowSummary = !UI.novelShowSummary; render(); };
      const novTogCmt = root.querySelector("#mpNovTogComments");
      if (novTogCmt) novTogCmt.onclick = () => { UI.novelShowComments = !UI.novelShowComments; render(); };
      const novTogRev = root.querySelector("#mpNovTogReviews");
      if (novTogRev) novTogRev.onclick = () => { UI.novelShowReviews = !UI.novelShowReviews; render(); };
      const novTogShelf = root.querySelector("#mpNovTogShelf");
      if (novTogShelf) novTogShelf.onclick = () => {
        const n = (C.novels || []).find((x) => x.id === UI.activeNovelId);
        if (n) { n.inShelf = !n.inShelf; saveChatState(); render(); showToast(n.inShelf ? "已收藏到书架" : "已取消收藏"); }
      };
      const novUrgeBtn = root.querySelector("#mpNovUrgeBtn");
      if (novUrgeBtn) novUrgeBtn.onclick = () => { UI.modal = "novel_urge"; UI.modalData = { novelId: UI.activeNovelId }; render(); };
      const doNovUrgeBtn = root.querySelector("#mpDoNovelUrgeBtn");
      if (doNovUrgeBtn) doNovUrgeBtn.onclick = () => {
        const cnt = parseInt(root.querySelector("#mpNovUrgeCount").value, 10) || 1;
        const note = (root.querySelector("#mpNovUrgeNote").value || "").trim();
        const nid = (UI.modalData && UI.modalData.novelId) || UI.activeNovelId;
        UI.modal = null; UI.modalData = null;
        requestNovelUrge(nid, cnt, note);
      };
      const novShareBtn = root.querySelector("#mpNovShareBtn");
      if (novShareBtn) novShareBtn.onclick = () => { UI.modal = "novel_share"; UI.modalData = { novelId: UI.activeNovelId, shareMode: "chapter" }; render(); };
      const novShareModeSel = root.querySelector("#mpNovShareMode");
      if (novShareModeSel) novShareModeSel.onchange = () => {
        if (UI.modalData) { UI.modalData.shareMode = novShareModeSel.value; render(); }
      };
      const confirmNovShareBtn = root.querySelector("#mpConfirmNovelShareBtn");
      if (confirmNovShareBtn) confirmNovShareBtn.onclick = () => {
        const nid = (UI.modalData && UI.modalData.novelId) || UI.activeNovelId;
        const nov = (C.novels || []).find((x) => x.id === nid);
        const targetId = root.querySelector("#mpNovShareTarget") ? root.querySelector("#mpNovShareTarget").value : "";
        const mode = root.querySelector("#mpNovShareMode") ? root.querySelector("#mpNovShareMode").value : "chapter";
        const extra = (root.querySelector("#mpNovShareExtra").value || "").trim();
        if (!nov || !targetId) return showToast("请先选择接收会话", true);
        if (mode === "whole") {
          requestNovelWholeShareCompress(nov, targetId, extra);
          return;
        }
        const ch = (nov.chapters || [])[UI.activeNovelChIdx || 0] || (nov.chapters && nov.chapters[0]) || { title: "第1章", content: "" };
        const txtBody = mode === "paragraph" ? ((root.querySelector("#mpNovSharePara") && root.querySelector("#mpNovSharePara").value.trim()) || ch.content) : (ch.content || "");
        const scopeLbl = mode === "paragraph" ? "段落节选" : (ch.title || "章节原文");
        pushMsg(targetId, {
          role: "user",
          sender: getUserDisplayName(),
          t: "novel_share",
          novelTitle: nov.title,
          novelAuthor: nov.author,
          novelScopeLabel: scopeLbl,
          novelContent: txtBody,
          c: "[分享小说《" + nov.title + "》" + scopeLbl + "]"
        });
        if (extra) pushMsg(targetId, { role: "user", sender: getUserDisplayName(), t: "text", c: extra });
        UI.modal = null; UI.modalData = null; UI.activeConvId = targetId; UI.view = "chat";
        render(); scrollChatBottom();
        showToast("已分享到聊天");
      };

      const novGoEditBtn = root.querySelector("#mpNovGoEditBtn");
      if (novGoEditBtn) novGoEditBtn.onclick = () => { UI.novelSubView = "edit"; render(); };

      const saveCurrentEditNovelToObj = () => {
        const nov = (C.novels || []).find((x) => x.id === UI.activeNovelId);
        if (!nov) return null;
        const tEl = root.querySelector("#mpNovEdTitle"); if (tEl && tEl.value.trim()) nov.title = tEl.value.trim();
        const aEl = root.querySelector("#mpNovEdAuthor"); if (aEl) nov.author = aEl.value.trim() || "佚名";
        const tgEl = root.querySelector("#mpNovEdTags"); if (tgEl) nov.tags = tgEl.value.split(/[,，、]+/).map((s) => s.trim()).filter(Boolean);
        const ntEl = root.querySelector("#mpNovEdNote"); if (ntEl) nov.authorNote = ntEl.value.trim();
        const inEl = root.querySelector("#mpNovEdIntro"); if (inEl) nov.intro = inEl.value.trim();
        const ch = nov.chapters[UI.activeNovelChIdx || 0];
        if (ch) {
          const ct = root.querySelector("#mpNovEdChTitle"); if (ct) ch.title = ct.value.trim() || ch.title;
          const cs = root.querySelector("#mpNovEdChSum"); if (cs) ch.summary = cs.value;
          const cb = root.querySelector("#mpNovEdChBody"); if (cb) ch.content = cb.value;
        }
        return nov;
      };
      const novEdChSel = root.querySelector("#mpNovEdChSel");
      if (novEdChSel) novEdChSel.onchange = () => {
        saveCurrentEditNovelToObj();
        saveChatState();
        UI.activeNovelChIdx = parseInt(novEdChSel.value, 10) || 0;
        render();
      };
      const novAddChBtn = root.querySelector("#mpNovAddChBtn");
      if (novAddChBtn) novAddChBtn.onclick = () => {
        const nov = saveCurrentEditNovelToObj();
        if (!nov) return;
        nov.chapters.push({ id: uid("ch"), title: "第" + (nov.chapters.length + 1) + "章", content: "", summary: "", comments: [] });
        UI.activeNovelChIdx = nov.chapters.length - 1;
        saveChatState(); render();
      };
      const novDelChBtn = root.querySelector("#mpNovDelChBtn");
      if (novDelChBtn) novDelChBtn.onclick = () => {
        const nov = (C.novels || []).find((x) => x.id === UI.activeNovelId);
        if (!nov || nov.chapters.length <= 1) return;
        if (!PW.confirm("确定删除当前章节？")) return;
        nov.chapters.splice(UI.activeNovelChIdx || 0, 1);
        UI.activeNovelChIdx = Math.max(0, (UI.activeNovelChIdx || 0) - 1);
        saveChatState(); render();
      };
      const novSaveEditBtn = root.querySelector("#mpNovSaveEditBtn");
      if (novSaveEditBtn) novSaveEditBtn.onclick = () => {
        saveCurrentEditNovelToObj();
        saveChatState();
        UI.novelSubView = "reader";
        render(); showToast("修改已保存");
      };
      const novPubStoreBtn = root.querySelector("#mpNovPublishStoreBtn");
      if (novPubStoreBtn) novPubStoreBtn.onclick = () => {
        const nov = saveCurrentEditNovelToObj();
        if (nov) { nov.inStore = true; saveChatState(); render(); showToast("已发布至书城"); }
      };
      const novDelBookBtn = root.querySelector("#mpNovDelBookBtn");
      if (novDelBookBtn) novDelBookBtn.onclick = () => {
        if (!PW.confirm("确定彻底删除这本书？")) return;
        C.novels = (C.novels || []).filter((x) => x.id !== UI.activeNovelId);
        UI.activeNovelId = ""; UI.novelSubView = "";
        saveChatState(); render();
      };

      const createMyNovel = () => {
        const nb = {
          id: uid("nov"),
          title: "未命名新作",
          author: getUserDisplayName(),
          authorNote: "",
          intro: "",
          tags: ["原创"],
          inShelf: true,
          inStore: false,
          source: "user",
          chapters: [{ id: uid("ch"), title: "第1章", content: "", summary: "", comments: [] }],
          bookReviews: [],
          mySummaries: [],
          ts: nowFullStr()
        };
        C.novels.unshift(nb);
        UI.activeNovelId = nb.id;
        UI.activeNovelChIdx = 0;
        UI.novelSubView = "edit";
        saveChatState(); render();
      };
      const crMy1 = root.querySelector("#mpCreateMyNovelBtn");
      const crMy2 = root.querySelector("#mpCreateMyNovelRow");
      if (crMy1) crMy1.onclick = createMyNovel;
      if (crMy2) crMy2.onclick = createMyNovel;

      const openNpRow = root.querySelector("#mpOpenNovelPresetsRow");
      if (openNpRow) openNpRow.onclick = () => { UI.novelSubView = "presets"; render(); };

      const openAddNp = () => { UI.modal = "novel_preset_form"; UI.modalData = { id: "", name: "", content: "" }; render(); };
      const addNp1 = root.querySelector("#mpAddNovelPresetBtn");
      const addNp2 = root.querySelector("#mpAddNovelPresetBtn2");
      if (addNp1) addNp1.onclick = openAddNp;
      if (addNp2) addNp2.onclick = openAddNp;

      const impNpFile = root.querySelector("#mpImportNpFile");
      if (impNpFile) impNpFile.onchange = () => {
        const f = impNpFile.files && impNpFile.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const d = JSON.parse(String(r.result || ""));
            let content = "";
            let name = f.name.replace(/\.json$/i, "");
            if (Array.isArray(d.prompts)) {
              content = d.prompts.filter((p) => p && p.enabled !== false && p.content).map((p) => p.content).join("\n\n");
            } else if (typeof d.content === "string") {
              name = d.name || name;
              content = d.content;
            } else if (Array.isArray(d)) {
              content = d.map((x) => (typeof x === "string" ? x : (x.content || ""))).filter(Boolean).join("\n\n");
            } else {
              content = JSON.stringify(d, null, 2);
            }
            G.novelPresets.push({ id: uid("np"), name, enabled: true, content });
            saveGlobal(); render(); showToast("预设已导入");
          } catch (_) { showToast("JSON 预设解析失败", true); }
        };
        r.readAsText(f);
      };
      root.querySelectorAll("[data-np-tog]").forEach((chk) => {
        chk.onchange = () => {
          const p = (G.novelPresets || []).find((x) => x.id === chk.getAttribute("data-np-tog"));
          if (p) { p.enabled = chk.checked; saveGlobal(); }
        };
      });
      root.querySelectorAll("[data-np-edit]").forEach((b) => {
        b.onclick = () => {
          const p = (G.novelPresets || []).find((x) => x.id === b.getAttribute("data-np-edit"));
          if (p) { UI.modal = "novel_preset_form"; UI.modalData = Object.assign({}, p); render(); }
        };
      });
      root.querySelectorAll("[data-np-del]").forEach((b) => {
        b.onclick = () => {
          G.novelPresets = (G.novelPresets || []).filter((x) => x.id !== b.getAttribute("data-np-del"));
          saveGlobal(); render();
        };
      });
      const saveNpBtn = root.querySelector("#mpSaveNpBtn");
      if (saveNpBtn) saveNpBtn.onclick = () => {
        const name = (root.querySelector("#mpNpName").value || "").trim() || "未命名预设";
        const content = (root.querySelector("#mpNpContent").value || "").trim();
        if (!content) return showToast("请填写预设内容", true);
        if (UI.modalData && UI.modalData.id) {
          const p = (G.novelPresets || []).find((x) => x.id === UI.modalData.id);
          if (p) Object.assign(p, { name, content });
        } else {
          G.novelPresets.push({ id: uid("np"), name, enabled: true, content });
        }
        saveGlobal(); UI.modal = null; UI.modalData = null; render(); showToast("小说预设已保存");
      };

      const openCompBtn = root.querySelector("#mpOpenCompressModalBtn");
      if (openCompBtn) openCompBtn.onclick = () => { UI.modal = "novel_compress"; UI.modalData = { novelId: UI.activeNovelId }; render(); };
      const doCompBtn = root.querySelector("#mpDoNovelCompressBtn");
      if (doCompBtn) doCompBtn.onclick = () => {
        const ids = Array.from(root.querySelectorAll(".mp-nov-comp-chk:checked")).map((c) => c.value);
        if (!ids.length) return showToast("请至少勾选一个章节", true);
        requestNovelSummaryCompress(UI.modalData.novelId, ids);
      };
      root.querySelectorAll("[data-save-msum]").forEach((b) => {
        b.onclick = () => {
          const sid = b.getAttribute("data-save-msum");
          const nov = (C.novels || []).find((x) => x.id === UI.activeNovelId);
          const s = nov && (nov.mySummaries || []).find((x) => x.id === sid);
          const ta = root.querySelector('[data-msum-txt="' + sid + '"]');
          if (s && ta) { s.content = ta.value; saveChatState(); showToast("总结已保存"); }
        };
      });
      root.querySelectorAll("[data-del-msum]").forEach((b) => {
        b.onclick = () => {
          const sid = b.getAttribute("data-del-msum");
          const nov = (C.novels || []).find((x) => x.id === UI.activeNovelId);
          if (nov) { nov.mySummaries = (nov.mySummaries || []).filter((x) => x.id !== sid); saveChatState(); render(); }
        };
      });
      const doAiRevBtn = root.querySelector("#mpDoNovelAiRevBtn");
      if (doAiRevBtn) doAiRevBtn.onclick = () => {
        const sumIds = Array.from(root.querySelectorAll(".mp-nov-rev-sum-chk:checked")).map((c) => c.value);
        const chIds = Array.from(root.querySelectorAll(".mp-nov-rev-ch-chk:checked")).map((c) => c.value);
        if (!sumIds.length && !chIds.length) return showToast("请至少勾选一项内容", true);
        requestNovelAIReviews(UI.modalData.novelId, sumIds, chIds);
      };

      const openXGenModal = root.querySelector("#mpOpenXGenModal");
      if (openXGenModal) openXGenModal.onclick = () => { UI.modal = "x_gen_config"; render(); };
      const resetXPromptBtn = root.querySelector("#mpResetXPromptBtn");
      if (resetXPromptBtn) resetXPromptBtn.onclick = () => {
        const inp = root.querySelector("#mpXPromptInp");
        if (inp) inp.value = DEFAULT_X_PROMPT;
      };
      const startXGenBtn = root.querySelector("#mpStartXGenBtn");
      if (startXGenBtn) startXGenBtn.onclick = () => {
        C.xConfig = {
          wbIds: Array.from(root.querySelectorAll(".mp-x-wb-chk:checked")).map((c) => c.value),
          charIds: Array.from(root.querySelectorAll(".mp-x-char-chk:checked")).map((c) => c.value),
          prompt: (root.querySelector("#mpXPromptInp").value || "").trim() || DEFAULT_X_PROMPT
        };
        saveChatState();
        UI.modal = null;
        requestXFeedGenerate();
      };
      const userWriteX = root.querySelector("#mpUserWriteXPost");
      if (userWriteX) userWriteX.onclick = () => {
        const txt = PW.prompt("发布一条你的 X 推文：", "");
        if (!txt || !txt.trim()) return;
        C.xPosts.unshift({
          id: uid("xp"),
          author: getUserDisplayName(),
          handle: "@" + (C.userProfile.nickname || "me"),
          tag: "日常",
          lenType: txt.length >= 600 ? "long" : txt.length >= 180 ? "mid" : "short",
          text: txt.trim(),
          likes: 1,
          reposts: 0,
          commentCount: 0,
          liked: true,
          ts: "刚刚",
          comments: []
        });
        saveChatState(); render();
      };
      const bindXFeedItemEvents = (scope) => {
        scope.querySelectorAll("[data-open-x-post]").forEach((el) => {
          el.onclick = () => { UI.activeXPostId = el.getAttribute("data-open-x-post"); render(); };
        });
        scope.querySelectorAll("[data-x-like-post]").forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const p = (C.xPosts || []).find((x) => x.id === b.getAttribute("data-x-like-post"));
            if (p) { p.liked = !p.liked; p.likes = Math.max(0, (p.likes || 0) + (p.liked ? 1 : -1)); saveChatState(); render(); }
          };
        });
        scope.querySelectorAll("[data-x-del-post]").forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            C.xPosts = (C.xPosts || []).filter((x) => x.id !== b.getAttribute("data-x-del-post"));
            saveChatState(); render();
          };
        });
        scope.querySelectorAll("[data-x-avatar-author]").forEach((el) => {
          el.onclick = (e) => {
            e.stopPropagation();
            UI.modal = "x_avatar_modal";
            UI.modalData = { author: el.getAttribute("data-x-avatar-author") };
            render();
          };
        });
        scope.querySelectorAll("[data-x-share-post]").forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const p = (C.xPosts || []).find((x) => x.id === b.getAttribute("data-x-share-post"));
            if (p) {
              UI.modal = "x_share_modal";
              UI.modalData = { shareType: "post", author: p.author, content: p.text, subNote: "来自 X · " + (p.tag || "推文") + " (" + (p.likes || 0) + "赞)" };
              render();
            }
          };
        });
      };
      const xSearchInp = root.querySelector("#mpXSearchInp");
      if (xSearchInp) xSearchInp.oninput = () => {
        UI.xSearchKw = xSearchInp.value;
        const box = root.querySelector("#mpXFeedBox");
        if (box) {
          box.innerHTML = buildXFeedListHtml();
          bindXFeedItemEvents(box);
        }
      };
      root.querySelectorAll("[data-x-filter]").forEach((b) => {
        b.onclick = () => { UI.xFilter = b.getAttribute("data-x-filter"); render(); };
      });
      root.querySelectorAll("[data-open-x-post]").forEach((el) => {
        el.onclick = () => { UI.activeXPostId = el.getAttribute("data-open-x-post"); render(); };
      });
      const xBackList = root.querySelector("#mpXBackList");
      if (xBackList) xBackList.onclick = () => { UI.activeXPostId = null; render(); };
      root.querySelectorAll("[data-x-like-post]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const p = (C.xPosts || []).find((x) => x.id === b.getAttribute("data-x-like-post"));
          if (p) { p.liked = !p.liked; p.likes = Math.max(0, (p.likes || 0) + (p.liked ? 1 : -1)); saveChatState(); render(); }
        };
      });
      root.querySelectorAll("[data-x-del-post]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          C.xPosts = (C.xPosts || []).filter((x) => x.id !== b.getAttribute("data-x-del-post"));
          saveChatState(); render();
        };
      });
      const xSendCmtBtn = root.querySelector("#mpXSendCmtBtn");
      if (xSendCmtBtn) xSendCmtBtn.onclick = () => {
        const inp = root.querySelector("#mpXNewCmtInp");
        const val = inp ? inp.value.trim() : "";
        if (!val) return;
        const p = (C.xPosts || []).find((x) => x.id === UI.activeXPostId);
        if (p) {
          if (!Array.isArray(p.comments)) p.comments = [];
          p.comments.unshift({ id: uid("xc"), author: getUserDisplayName(), likes: 1, text: val });
          p.commentCount = Math.max(p.comments.length, (p.commentCount || 0) + 1);
          saveChatState(); render();
        }
      };
      root.querySelectorAll("[data-x-avatar-author]").forEach((el) => {
        el.onclick = (e) => {
          e.stopPropagation();
          const author = el.getAttribute("data-x-avatar-author");
          UI.modal = "x_avatar_modal";
          UI.modalData = { author };
          render();
        };
      });
      bindFileToInput(root.querySelector("#mpXAvFileInp"), (url) => {
        const inp = root.querySelector("#mpXAvUrlInp");
        if (inp) inp.value = url;
      });
      const saveXAvBtn = root.querySelector("#mpSaveXAvBtn");
      if (saveXAvBtn) saveXAvBtn.onclick = () => {
        const author = UI.modalData && UI.modalData.author;
        const url = (root.querySelector("#mpXAvUrlInp").value || "").trim();
        if (author) {
          if (!C.xAvatars) C.xAvatars = {};
          C.xAvatars[author] = url;
          const ct = findContactByNameOrRemark(author);
          if (ct && url) ct.avatar = url;
          saveChatState();
        }
        UI.modal = null; UI.modalData = null; render(); showToast("头像已更新");
      };
      root.querySelectorAll("[data-x-share-post]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const p = (C.xPosts || []).find((x) => x.id === b.getAttribute("data-x-share-post"));
          if (p) {
            UI.modal = "x_share_modal";
            UI.modalData = { shareType: "post", author: p.author, content: p.text, subNote: "来自 X · " + (p.tag || "推文") + " (" + (p.likes || 0) + "赞)" };
            render();
          }
        };
      });
      root.querySelectorAll("[data-x-share-cmt]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const [pid, cid] = b.getAttribute("data-x-share-cmt").split(":");
          const p = (C.xPosts || []).find((x) => x.id === pid);
          const c = p && (p.comments || []).find((x) => x.id === cid);
          if (p && c) {
            UI.modal = "x_share_modal";
            UI.modalData = { shareType: "comment", author: c.author, content: c.text, subNote: "原帖 @" + p.author + "：" + (p.text || "").slice(0, 42) + "..." };
            render();
          }
        };
      });
      const confirmXShareBtn = root.querySelector("#mpConfirmXShareBtn");
      if (confirmXShareBtn) confirmXShareBtn.onclick = () => {
        const targetId = root.querySelector("#mpXShareTargetConv") ? root.querySelector("#mpXShareTargetConv").value : "";
        if (!targetId) return showToast("请先添加角色联系人", true);
        const md = UI.modalData || {};
        const extra = (root.querySelector("#mpXShareExtraMsg").value || "").trim();
        pushMsg(targetId, {
          role: "user",
          sender: getUserDisplayName(),
          t: "x_share",
          xShareType: md.shareType || "post",
          xAuthor: md.author || "user",
          xContent: md.content || "",
          xSubNote: md.subNote || "",
          c: "[转发 X " + (md.shareType === "comment" ? "评论" : "推文") + "] @" + (md.author || "") + "：" + (md.content || "").slice(0, 120)
        });
        if (extra) {
          pushMsg(targetId, { role: "user", sender: getUserDisplayName(), t: "text", c: extra });
        }
        UI.modal = null; UI.modalData = null; UI.activeConvId = targetId; UI.view = "chat";
        render(); scrollChatBottom();
        showToast("已转发到聊天");
      };

      const expBtn = root.querySelector("#mpExportBtn");
      if (expBtn) expBtn.onclick = () => {
        const blob = new Blob([JSON.stringify({ chat: C, global: G }, null, 2)], { type: "application/json" });
        const a = D.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meta_phone_v8_backup_" + Date.now() + ".json"; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
      const impFile = root.querySelector("#mpImportFile");
      if (impFile) impFile.onchange = () => {
        const f = impFile.files && impFile.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const d = JSON.parse(r.result);
            if (d.chat) { C = Object.assign(defaultChatState(), d.chat); saveChatState(); }
            if (d.global) { G = Object.assign(defaultGlobal(), d.global); ensureStickerPacksMigrated(); saveGlobal(); }
            showToast("备份已恢复"); render();
          } catch (_) { showToast("备份文件无效", true); }
        };
        r.readAsText(f);
      };

      // 0. 一键重置记忆（保留联系人人设、分组、世界书与玩家设定，清空所有聊天记录、群聊、短信、朋友圈等互动记忆）
      const rstMemOnlyBtn = root.querySelector("#mpResetMemoryOnlyBtn");
      if (rstMemOnlyBtn) rstMemOnlyBtn.onclick = () => {
        if (!PW.confirm("确定执行「一键重置记忆」？\n\n【保留】：所有联系人及人设、联系人分组、世界书词条、玩家个人资料与设定。\n【清空】：所有私聊记录、全部群聊、手机短信、朋友圈动态、状态栏、查手机记录、好友申请与火花统计。")) return;
        (C.contacts || []).forEach((c) => {
          c.deletedByUser = false;
          c.deletedByAI = false;
          c.blockedByUser = false;
          c.blockedByAI = false;
          c.lastActive = 0;
        });
        C.groups = [];
        C.messages = {};
        C.smsMessages = {};
        C.smsThreads = [];
        C.unknownSmsPeers = [];
        C.unread = {};
        C.smsUnread = {};
        C.momentsUnread = 0;
        C.reviewUnread = 0;
        C.friendRequests = [];
        C.groupRequests = [];
        C.npcVault = {};
        C.statusLogs = {};
        C.moments = [];
        C.reviews = [];
        C.shopOrders = [];
        C.inspectPhones = {};
        C.userPhoneInspectedSummary = {};
        C.unoGames = {};
        C.stats = {};
        C.sprites = {};
        C.apiLogs = [];
        UI.mzHistory = {};
        UI.activeConvId = null;
        UI.activeGroupId = null;
        saveChatState();
        render();
        showToast("已重置全部聊天与群聊记忆（联系人人设与世界书已完整保留）");
      };

      // 1. 重置当前聊天的手机数据（彻底清除 v4/v5/v6 旧酒馆聊天变量，保留全局 API/预设/表情包）
      const rstBtn = root.querySelector("#mpResetChatBtn");
      if (rstBtn) rstBtn.onclick = () => {
        if (!PW.confirm("确定重置当前聊天的手机数据？（将清空当前聊天的所有联系人、消息、朋友圈、商城与影评，保留全局 API、预设与表情包）")) return;
        clearLegacyChatKeys();
        C = defaultChatState();
        saveChatState();
        UI.activeConvId = null;
        UI.activeContactId = null;
        UI.activeGroupId = null;
        UI.view = "home";
        render();
        showToast("当前聊天手机数据已重置");
      };

      // 2. 彻底初始化（连同 localStorage 全局缓存 + 所有版本聊天变量全部清空）
      const fullInitBtn = root.querySelector("#mpFullInitBtn");
      if (fullInitBtn) fullInitBtn.onclick = () => {
        if (!PW.confirm("【高危操作】确定执行彻底初始化？\n这将清空本脚本相关的全部数据（包括当前聊天记录、联系人、所有预设、API配置、壁纸外观、表情包库与本地缓存），恢复到刚安装时的纯净状态！")) return;
        try {
          [GLOBAL_KEY, "st_meta_phone_v5_global", "st_meta_phone_v4_global"].forEach((k) => {
            try { PW.localStorage.removeItem(k); } catch (_) {}
          });
        } catch (_) {}
        clearLegacyChatKeys();
        G = defaultGlobal();
        C = defaultChatState();
        saveGlobal();
        saveChatState();
        UI.activeConvId = null;
        UI.activeContactId = null;
        UI.activeGroupId = null;
        UI.view = "home";
        render();
        showToast("已完成全部彻底初始化");
      };
    }

    ["click", "mousedown", "mouseup", "touchstart", "touchend"].forEach((evType) => {
      root.addEventListener(evType, (e) => {
        e.stopPropagation();
      }, false);
    });

    let _lastToggleTs = 0;
    function togglePhone(force) {
      const now = Date.now();
      if (typeof force !== "boolean" && now - _lastToggleTs < 350) return;
      _lastToggleTs = now;

      UI.visible = typeof force === "boolean" ? force : !UI.visible;
      if (UI.visible) { UI.locked = true; UI.lockCover = true; UI.lockInput = ""; }
      render();
    }

    try {
      if (typeof W.getButtonEvent === "function" && typeof W.eventOn === "function") {
        const evName = W.getButtonEvent("显隐");
        if (evName) {
          const stop = W.eventOn(evName, () => togglePhone());
          if (typeof stop === "function") thDisposers.push(stop);
        }
      }
      if (typeof W.eventOn === "function" && W.tavern_events && W.tavern_events.CHAT_CHANGED) {
        const stopChat = W.eventOn(W.tavern_events.CHAT_CHANGED, () => {
          loadChatState();
          syncSTRegexScripts(true);
          render();
        });
        if (typeof stopChat === "function") thDisposers.push(stopChat);
      }
    } catch (_) {}

    timers.push(setInterval(() => {
      const t = nowClockStr();
      const ck = root.querySelector("#mpClock"); if (ck) ck.textContent = t;
      const hk = root.querySelector("#mpHomeClock"); if (hk) hk.textContent = t;
      const lk = root.querySelector("#mpLockClock"); if (lk) lk.textContent = t;
    }, 30000));

    ensureRegexSynced();
    restartAutoTimer();
    render();
    showToast("Meta 手机已就绪");
  } catch (err) {
    showToast("初始化报错：" + (err && err.message ? err.message : String(err)), true);
  }
})();
