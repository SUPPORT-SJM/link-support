/* ================================================================
   下の常設検索バー（縦長ページ用・声つき）
   ----------------------------------------------------------------
   ・ログインしている方の、縦にスクロールするページの下に出ます（短いページ・トップページには出しません）
   ・ことばを入れて Enter（声は ✓）を押すと、トップページの検索（丸がひろがる画面）にとびます
   ・出したくないページは、<body data-nofind> をつけます
   ・menu.js から自動で読み込まれます（ページごとの追加は要りません）
================================================================ */
(function () {
  if (window.skyFindBar) return;
  var me = null;
  function loadMe() { try { var r = localStorage.getItem("skyarc_member"); me = (r && r !== "null" && r !== "undefined") ? JSON.parse(r) : null; if (me && !me.id) me = null; } catch (e) { me = null; } }

  var self = document.currentScript && document.currentScript.src || "";
  var base = self.replace(/find-bar\.js(\?.*)?$/, "");
  var ver = (window.SKY_VERSION || "");
  /* トップページ（自前の検索がある）には出しません */
  if (/\/(index\.html)?$/.test(location.pathname) && location.pathname.replace(/[^/]*$/, "") === base.replace(/^https?:\/\/[^/]+/, "")) return;

  var SVG_SEARCH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
  var box = null, inp = null, shown = false;

  function go(q) {
    q = (q || "").trim(); if (!q) return;
    location.href = base + "index.html?sq=" + encodeURIComponent(q);
  }

  function build() {
    if (box) return;
    var css = document.createElement("style");
    css.textContent = ''
      + '.sfb{position:fixed;left:0;right:0;bottom:0;z-index:900;margin:0 auto;max-width:520px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));'
      + 'background:linear-gradient(to top,rgba(252,251,255,.98) 70%,rgba(252,251,255,0));display:none;}'
      + '.sfb.show{display:block;}'
      + '.sfb-box{display:flex;align-items:center;gap:6px;background:#fff;border:1.5px solid #D8D4EA;border-radius:999px;padding:4px 6px 4px 14px;box-shadow:0 4px 16px rgba(60,42,110,.16);}'
      + '.sfb-box:focus-within{border-color:#6E5FB5;}'
      + '.sfb-ic{display:grid;place-items:center;color:#8B889E;flex:none;}'
      + '.sfb input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:#3E3A50;padding:8px 40px 8px 2px;-webkit-appearance:none;appearance:none;}'
      + '.sfb input::-webkit-search-cancel-button,.sfb input::-webkit-search-decoration{-webkit-appearance:none;display:none;}'
      + '.sfb-in{position:relative;flex:1;min-width:0;display:flex;}'
      + 'body.sfb-pad{padding-bottom:84px !important;}';
    document.head.appendChild(css);
    box = document.createElement("div");
    box.className = "sfb";
    box.innerHTML = '<div class="sfb-box"><span class="sfb-ic">' + SVG_SEARCH + '</span><div class="sfb-in">'
      + '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="さがす（例：マルシェ・カレンダー）" aria-label="このサイトの中をさがす"></div></div>';
    document.body.appendChild(box);
    inp = box.querySelector("input");
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { go(inp.value); } });
  }

  function loadVoice(cb) {
    if (window.skyVoice) { cb(); return; }
    if (document.getElementById("svJs")) { var t = setInterval(function () { if (window.skyVoice) { clearInterval(t); cb(); } }, 100); return; }
    var s = document.createElement("script"); s.id = "svJs"; s.src = base + "voice-part.js" + (ver ? "?v=" + ver : ""); s.onload = cb; document.head.appendChild(s);
  }

  /* 縦にスクロールするページか？ */
  function tall() {
    var de = document.documentElement, bd = document.body;
    var oy = getComputedStyle(bd).overflowY, oy2 = getComputedStyle(de).overflowY;
    if (oy === "hidden" || oy2 === "hidden") return false;
    var sh = Math.max(de.scrollHeight, bd.scrollHeight);
    return sh > window.innerHeight + 60 - (shown ? 84 : 0);
  }

  function sync() {
    loadMe();
    if (document.body.hasAttribute("data-nofind")) return;
    var want = !!me && tall();
    if (want === shown) return;
    if (want) {
      build();
      loadVoice(function () { if (window.skyVoice && inp && !inp.__sv) window.skyVoice.attach(inp, { onDone: go }); });
    }
    if (box) box.classList.toggle("show", want);
    document.body.classList.toggle("sfb-pad", want);
    shown = want;
  }

  function start() { sync(); setInterval(sync, 1500); window.addEventListener("resize", sync); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.skyFindBar = { go: go };
})();
