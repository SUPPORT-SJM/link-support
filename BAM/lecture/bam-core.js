/* ================================================================
   BAMレクチャー：ログインと進捗（スプレッドシートの「BAM進捗」タブ）の共通部品
   ----------------------------------------------------------------
   ・ログインしていない場合は、ログインの画面を出します（他のページと同じ部品を使います）
   ・進捗は GAS の bamGet（読み込み）／bamSave（保存）で、会員ごとに保存します
   ・前の日が済んでいない日は、保存も表示もできません
================================================================ */
(function () {
  var KEY = "skyarc_member";
  function me() {
    try { var m = JSON.parse(localStorage.getItem(KEY) || "null"); return m && m.id && m.pin ? m : null; } catch (e) { return null; }
  }
  function call(params, post) {
    var m = me(), u = window.SKY_GAS_URL;
    var body = Object.assign({ id: m.id, pin: m.pin }, params);
    var p = post ? fetch(u, { method: "POST", body: new URLSearchParams(body) })
                 : fetch(u + "?" + new URLSearchParams(body).toString());
    return p.then(function (r) { return r.json(); });
  }
  /* day日目を開けるか（0日目はいつでも／1日目は0日目の了承後／2日目以降は前の日のフィードバック提出後） */
  function unlocked(S, d) {
    if (d === 0) return true;
    if (d === 1) return !!(S.days[0] && S.days[0].ack);
    return !!(S.days[d - 1] && S.days[d - 1].fb);
  }
  function addCss() {
    if (document.getElementById("bamCoreCss")) return;
    var s = document.createElement("style"); s.id = "bamCoreCss";
    s.textContent = ".lc{background:#fff;border:1px solid #E4E0F0;border-radius:16px;padding:20px 18px;margin:14px auto;max-width:520px;text-align:center;color:#2A2438;box-shadow:0 4px 14px rgba(60,42,110,.08);font-family:inherit}"
      + ".lc p{margin:0 0 12px;font-size:14px;line-height:1.8}"
      + ".lc button{font-family:inherit;font-size:15px;font-weight:700;color:#fff;background:#6E5FB5;border:0;border-radius:22px;padding:12px 22px;cursor:pointer}"
      + ".lc button.sub{background:#E4DEF6;color:#5a4fa0}";
    document.head.appendChild(s);
  }
  function card(host, html) { addCss(); host.innerHTML = '<div class="lc">' + html + "</div>"; }
  function showLogin(host, msg) {
    card(host, "<p>" + (msg || "BAMを見るには、ログインが必要です。") + '</p><button type="button" id="bamLoginBtn">ログインする</button>');
    var go = function () { if (typeof window.skyLoginRequired === "function") window.skyLoginRequired(function () { location.reload(); }); };
    document.getElementById("bamLoginBtn").onclick = go;
    setTimeout(go, 250);   /* 開いたらすぐ、ログインの画面を出します */
  }
  function showErr(host, j) {
    var t = (j && j.error === "unknown_action") ? "まだしくみが用意できていません（GASの更新待ちです）。" : "読み込めませんでした。電波のよい場所で、もう一度お試しください。";
    card(host, "<p>" + t + '</p><button type="button" class="sub" id="bamRetry">もう一度読み込む</button>');
    document.getElementById("bamRetry").onclick = function () { location.reload(); };
  }
  function boot(host, cb) {
    if (!me()) { showLogin(host); return; }
    card(host, "<p>読み込んでいます…</p>");
    call({ action: "bamGet" }).then(function (j) {
      if (j && j.ok && j.days) { host.innerHTML = ""; cb({ days: j.days }); return; }
      if (j && (j.error === "pin" || j.error === "nomember" || j.error === "missing")) { showLogin(host, "ログインの情報が古くなっています。もう一度ログインしてください。"); return; }
      showErr(host, j);
    }).catch(function (e) { console.error("BAMERR", e && e.stack || e); showErr(host); });
  }
  function save(day, kind, text) { return call({ action: "bamSave", day: day, kind: kind, text: text || "" }, true); }
  window.BAMX = { me: me, call: call, unlocked: unlocked, boot: boot, save: save };
})();
