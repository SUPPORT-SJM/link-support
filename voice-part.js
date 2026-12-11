/* ================================================================
   音声入力の部品（どの入力欄にも、1行で付きます）
   ----------------------------------------------------------------
   つかいかた
     ① 入力欄に  data-voice  をつける       例）<input id="search" data-voice>
     ② 文字を入れたあとの動きは、いつもの oninput / change がそのまま動きます
     ③ あとから足した入力欄も、自動でひろいます
     ④ JS から付けたいとき： skyVoice.attach(入力欄, { onDone: function(text){ … } })

   動き
     ・入力欄の右はしに、線の絵のマイクが出ます（声が使えない端末では出ません）
     ・押すと、画面の下に「お話しください…」の帯が出ます
     ・話しおわったら ✓ で入れる ／ ✕ でやめる（✓ を押すまで、入力欄は動きません）
================================================================ */
(function () {
  if (window.skyVoice) return;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var SVG_MIC = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>';
  var SVG_OK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var SVG_X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  var items = [];            /* 付けた入力欄 */
  var cur = null;            /* いま聞いているもの：{ inp, before, rec, opts } */
  var bar = null, txt = null, css = null;

  function addCss() {
    if (css) return;
    css = document.createElement("style");
    css.textContent = ''
      + '.sv-mic{position:absolute;z-index:5;width:34px;height:34px;border-radius:50%;border:0;padding:0;background:transparent;color:#8B889E;cursor:pointer;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;}'
      + '.sv-mic:hover{background:rgba(110,95,181,.1);color:#6E5FB5;}'
      + '.sv-mic.on{background:#FF5252;color:#fff;animation:svPulse 1.1s ease-in-out infinite;}'
      + '.sv-bar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:100001;max-width:520px;margin:0 auto;display:none;align-items:center;gap:8px;'
      + 'background:#fff;border:2px solid #FF5252;border-radius:999px;padding:6px 8px 6px 14px;box-shadow:0 8px 28px rgba(60,42,110,.28);font-family:"Zen Maru Gothic","Noto Sans JP",sans-serif;}'
      + '.sv-bar.show{display:flex;animation:svUp .22s ease;}'
      + '.sv-dot{flex:none;width:12px;height:12px;border-radius:50%;background:#FF5252;animation:svPulse 1.1s ease-in-out infinite;}'
      + '.sv-txt{flex:1;min-width:0;font-size:15px;line-height:1.4;color:#3E3A50;max-height:3.2em;overflow:hidden;word-break:break-all;}'
      + '.sv-txt.ph{color:#9A97AB;}'
      + '.sv-b{flex:none;width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;background:#EDEAF9;color:#6E5FB5;}'
      + '.sv-ok{background:#6E5FB5;color:#fff;}'
      + '@keyframes svPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,82,82,.45)}50%{box-shadow:0 0 0 8px rgba(255,82,82,0)}}'
      + '@keyframes svUp{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}'
      + '@media (prefers-reduced-motion:reduce){.sv-mic.on,.sv-dot{animation:none;}.sv-bar.show{animation:none;}}';
    document.head.appendChild(css);
  }

  function ensureBar() {
    if (bar) return;
    addCss();
    bar = document.createElement("div");
    bar.className = "sv-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML = '<span class="sv-dot"></span><span class="sv-txt ph" id="svTxt">お話しください…</span>'
      + '<button type="button" class="sv-b" id="svNo" aria-label="やめる">' + SVG_X + '</button>'
      + '<button type="button" class="sv-b sv-ok" id="svOk" aria-label="これで入れる">' + SVG_OK + '</button>';
    document.body.appendChild(bar);
    txt = bar.querySelector("#svTxt");
    bar.querySelector("#svNo").addEventListener("click", function () { finish(false); });
    bar.querySelector("#svOk").addEventListener("click", function () { finish(true); });
  }

  function say(t, ph) { if (!txt) return; txt.textContent = t; txt.className = "sv-txt" + (ph ? " ph" : ""); }

  function fire(inp) {
    ["input", "change"].forEach(function (n) {
      var ev; try { ev = new Event(n, { bubbles: true }); } catch (e) { ev = document.createEvent("Event"); ev.initEvent(n, true, true); }
      inp.dispatchEvent(ev);
    });
  }

  function stopRec() { if (cur && cur.rec) { try { cur.rec.abort(); } catch (e) {} cur.rec = null; } }

  function close() {
    stopRec();
    if (cur) { var b = cur.btn; if (b) b.classList.remove("on"); }
    cur = null;
    if (bar) bar.classList.remove("show"); document.body.style.paddingBottom = "";
  }

  function finish(ok) {
    if (!cur) return;
    var c = cur, text = (c.inp.value || "").trim();
    if (!ok) { c.inp.value = c.before; close(); return; }
    if (!text) { stopRec(); say("声が聞きとれませんでした。もう一度お試しください", false); setTimeout(function () { if (cur === c) { c.inp.value = c.before; close(); } }, 1700); return; }
    close();
    fire(c.inp);
    try { if (c.opts && c.opts.onDone) c.opts.onDone(text, c.inp); } catch (e) {}
  }

  function listen(it) {
    if (cur) { var same = cur.inp === it.inp; close(); if (same) return; }
    ensureBar();
    var inp = it.inp;
    cur = { inp: inp, before: inp.value, rec: null, opts: it.opts, btn: it.btn };
    try {
      var rec = new SR(); rec.lang = "ja-JP"; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        var t = ""; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
        t = t.replace(/[。、.,]/g, "");
        inp.value = t; say(t || "お話しください…", !t);
      };
      rec.onerror = function (ev) {
        if (ev && (ev.error === "not-allowed" || ev.error === "service-not-allowed")) {
          var b = cur && cur.before; if (cur) { inp.value = b; }
          say("マイクが使えませんでした（マイクの許可をご確認ください）", false);
          setTimeout(close, 2200);
        }
      };
      rec.onend = function () { if (cur) cur.rec = null; };   /* 話しおわっても、✓ か ✕ を押すまで、そのままにします */
      cur.rec = rec;
      inp.value = ""; say("お話しください…", true);
      it.btn.classList.add("on"); bar.classList.add("show"); document.body.style.paddingBottom = "84px";
      rec.start();
    } catch (e) {
      var before = cur && cur.before; if (cur) inp.value = before;
      close();
    }
  }

  function place(it) {
    var inp = it.inp, par = inp.offsetParent;
    if (!inp.isConnected || !par || inp.offsetWidth < 90 || inp.disabled || inp.readOnly) { it.btn.style.display = "none"; return; }
    var cs = getComputedStyle(inp);
    if (cs.visibility === "hidden") { it.btn.style.display = "none"; return; }
    if (it.btn.parentNode !== par) par.appendChild(it.btn);
    it.btn.style.display = "grid";
    it.btn.style.left = (inp.offsetLeft + inp.offsetWidth - 38) + "px";
    it.btn.style.top = (inp.offsetTop + (inp.offsetHeight - 34) / 2) + "px";
  }

  function attach(inp, opts) {
    if (!SR || !inp || inp.__sv) return;
    inp.__sv = 1; addCss();
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "sv-mic"; btn.setAttribute("aria-label", "声で入れる"); btn.innerHTML = SVG_MIC;
    var it = { inp: inp, btn: btn, opts: opts || {} };
    items.push(it);
    var pr = parseFloat(getComputedStyle(inp).paddingRight) || 0;
    if (pr < 44) inp.style.paddingRight = "44px";
    btn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); listen(it); });
    inp.addEventListener("input", function (e) { if (e.isTrusted && cur && cur.inp === inp) close(); });   /* 手で打ちはじめたら、声はやめます */
    if (inp.offsetParent) inp.offsetParent.appendChild(btn); else document.body.appendChild(btn);
    place(it);
    if (window.ResizeObserver) { try { new ResizeObserver(function () { place(it); }).observe(inp); } catch (e) {} }
  }

  function scan() { Array.prototype.forEach.call(document.querySelectorAll("input[data-voice]:not([type=password]):not([type=hidden]),textarea[data-voice]"), function (el) { attach(el); }); }
  function sync() { for (var i = 0; i < items.length; i++) place(items[i]); }

  function start() {
    scan();
    setInterval(function () { scan(); sync(); }, 900);   /* あとから出た入力欄・動いた入力欄にも、ついていきます */
    window.addEventListener("resize", sync);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur) finish(false); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.skyVoice = { attach: attach, supported: !!SR, version: "1.2.201" };
})();
