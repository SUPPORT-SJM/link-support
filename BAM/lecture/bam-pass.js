/* ================================================================
   BAMレクチャー：入口のパスワード（クリエーターズ以上ではない方・まだ登録していない方）
   ----------------------------------------------------------------
   ・クリエーターズ以上の方は、パスワードなしで入れます
   ・それ以外の方は、アップクリエーターズから聞いたパスワードを入れます（1回通れば、この端末では次から聞きません。印がない端末では、もう一度聞きます）
   ・順番は「ログインか登録 → パスワード」。BAMレクチャーのどのページを直接開いても同じです（v1.2.276）
   ・パスワードそのものは、ここには書いていません。入れた文字から計算した値だけをくらべます
     （大文字・小文字、全角・半角、前後の空白は、どれでも通ります）
   ・使うページ：BAM/lecture/（bam-core.js から）と、first-support/skyarc.html（BAMの丸）
================================================================ */
(function () {
  var KEY = "bam-pass-ok-v1", GUIDE = "bam-guide-read-v1";
  var SALT = "960516c692a5c1f91fb38a9e", TURNS = 200000, ANSWER = "161b61f7f3964c6ae0de1579f3d1fa048587a104495e6fc699e5c2a21d51716e";

  function member() { try { var m = JSON.parse(localStorage.getItem("skyarc_member") || "null"); return m && m.id ? m : null; } catch (e) { return null; } }
  function dbg() { var sd = window.skyDebug; return sd && sd.get ? sd.get() : null; }
  /* 管理者モードで別の立場を試しているとき：いつもパスワードの画面から試せるように、印はこのタブの中だけに残します */
  function trying() { var d = dbg(); return !!(d && d.mode === "custom"); }
  function box() { return trying() ? sessionStorage : localStorage; }
  function read(k) { try { return box().getItem(k) === "1"; } catch (e) { return false; } }
  function mark(k) { try { box().setItem(k, "1"); } catch (e) {} }

  /* クリエーターズ以上か（管理者の方は、ふだんは表示の上で「管理者」が外れているので、本当の役職でも見ます） */
  function crieUp() {
    try {
      var m = member(); if (!m) return false;
      var sd = window.skyDebug, d = dbg();
      if (d && d.mode === "admin") return true;
      if (!d && sd && sd.realAdmin && sd.realAdmin()) return true;
      return m.crie === true || m.crie === "true" || /管理者|アドバンス|系列代表|チーム代表/.test(String(m.role || ""));
    } catch (e) { return false; }
  }
  /* 進捗の記録から、もうBAMを始めている方か */
  function started(days) {
    if (!days || trying()) return false;
    if (days.clear && String(days.clear).trim()) return true;
    for (var i = 0; i <= 9; i++) { if (days[i] && (days[i].ack || days[i].fb)) return true; }
    return false;
  }
  function has() { return read(KEY); }
  function need() { return !crieUp() && !has(); }
  /* 中身を読みこむ前に使うページ（使い方・Tips集・エンディング）：ログインかパスワードがまだなら、目次に移します */
  function guard() {
    var m = member();
    if (!m || !m.pin || need()) { location.replace("index.html"); return false; }
    return true;
  }
  /* はじめに「使い方・進め方」を読んでもらう方か（パスワードで入った方が、まだ0日目を了承していないとき） */
  function needGuide(days) { return !crieUp() && !started(days) && !read(GUIDE); }

  function check(s) {
    s = String(s || "").normalize("NFKC").replace(/\s/g, "").toLowerCase();
    var c = window.crypto && window.crypto.subtle; if (!s) return Promise.resolve(false);
    if (!c) return Promise.reject(new Error("nocrypto"));
    var en = new TextEncoder();
    return c.importKey("raw", en.encode(s), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return c.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: en.encode(SALT), iterations: TURNS }, k, 256);
    }).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("") === ANSWER;
    });
  }

  /* 入力欄と「次へ進む」を出します。合っていたら印を残して done() を呼びます */
  function form(host, done) {
    if (!document.getElementById("bamPassCss")) {
      var st = document.createElement("style"); st.id = "bamPassCss";
      st.textContent = ".bpf{text-align:left;font-family:inherit}"
        + ".bpf label{display:block;font-size:13px;font-weight:700;color:#5B4BA8;margin:0 0 6px}"
        + ".bpf input{display:block;width:100%;padding:13px 14px;font-size:16px;font-family:inherit;border:2px solid #D9D3EC;border-radius:12px;background:#fff;color:#2A2438}"
        + ".bpf input:focus{outline:none;border-color:#5B4BA8}"
        + ".bpf .h{font-size:12.5px;line-height:1.7;color:#7A7390;margin:6px 0 0}"
        + ".bpf .ng{font-size:13.5px;font-weight:700;line-height:1.7;color:#C62828;margin:10px 0 0}"
        + ".bpf .ng:empty{display:none}"
        + ".bpf button.bpgo{display:block;width:100%;margin:14px 0 0;padding:14px;border:0;border-radius:24px;background:#5B4BA8;color:#fff;font-family:inherit;font-weight:700;font-size:16px;cursor:pointer}"
        + ".bpf button.bpgo:disabled{opacity:.6}";
      document.head.appendChild(st);
    }
    host.innerHTML = '<form class="bpf" novalidate><label for="bamPassIn">パスワード</label>'
      + '<input id="bamPassIn" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="パスワードを入力">'
      + '<div class="h">大文字・小文字は、どちらでも大丈夫です。</div><div class="ng" role="alert"></div>'
      + '<button type="submit" class="bpgo">次へ進む</button></form>';
    var f = host.querySelector("form"), i = host.querySelector("input"), ng = host.querySelector(".ng"), b = host.querySelector("button");
    f.addEventListener("submit", function (e) {
      e.preventDefault(); ng.textContent = "";
      if (!i.value.trim()) { ng.textContent = "パスワードを入力してください。"; i.focus(); return; }
      b.disabled = true; b.textContent = "確かめています…";
      check(i.value).then(function (ok) {
        b.disabled = false; b.textContent = "次へ進む";
        if (!ok) { ng.textContent = "パスワードが違います。アップクリエーターズに、もう一度確かめてください。"; return; }
        mark(KEY); i.blur(); done();
      }, function () {
        b.disabled = false; b.textContent = "次へ進む";
        ng.textContent = "このブラウザでは確かめられませんでした。SafariかChromeで開いてください。";
      });
    });
  }
  /* ---------- v1.2.296：「ここから、BAMと同じ内容のものが受けられます → わかりました」の案内 ----------
     ・LINK活用法のBAMの丸で「わかりました」を押した方には、もう出しません。目次のURLを直接開いた方にだけ、1回出します
     ・押した記録は、この端末（会員番号ごと）と、スプレッドシート「BAM進捗」の今ある「途中の進捗」の列（0日目のところ）に残します
     ・どちらかに記録がある方と、もうBAMを始めている方には出しません */
  var OK = "bam-start-ok-v1-";
  function okKey() { var m = member(); return OK + (m ? m.id : "guest"); }
  function okMark() { mark(okKey()); }
  function okHere() {
    if (read(okKey())) return true;
    if (member() && read(OK + "guest")) { okMark(); try { box().removeItem(OK + "guest"); } catch (e) {} return true; }   /* ログインの前に押していた方 */
    return false;
  }
  /* スプレッドシートに、押した記録か、BAMを始めた記録があるか */
  function okSheet(days) {
    if (!days) return false;
    if (days.clear && String(days.clear).trim()) return true;
    for (var i = 0; i <= 9; i++) { var d = days[i]; if (d && (d.ack || d.read || d.fb || d.part)) return true; }
    return false;
  }
  function viewAll() { var d = dbg(); return !!(d && d.mode === "admin"); }   /* 管理者モードの「すべて見る」は、見るだけなので出しません */
  function needOk(days) { return !viewAll() && !okHere() && (trying() || !okSheet(days)); }
  /* スプレッドシートにまだ書いていないか（この端末では押してあるとき） */
  function okUnsent(days) { return !dbg() && okHere() && !okSheet(days); }
  function okText() {
    var d = new Date(), z = function (n) { return ("0" + n).slice(-2); };
    return JSON.stringify({ p: 0, c: [], ok: d.getFullYear() + "/" + z(d.getMonth() + 1) + "/" + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes()) });
  }
  /* 案内のポップアップ（文面は first-support/skyarc.html の #bamGo と同じ。直すときは両方） */
  function okPop(done) {
    var ov = document.createElement("div"); ov.id = "bamOkPop";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "bamOkT");
    ov.style.cssText = "position:fixed;inset:0;z-index:8500;background:rgba(42,36,56,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit";
    var p = '<p style="margin:0 0 10px;font-size:14.5px;line-height:1.9;color:#2A2438;text-wrap:pretty">';
    ov.innerHTML = '<div id="bamOkBox" tabindex="-1" style="outline:none;width:100%;max-width:420px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;border-radius:20px;padding:20px 18px 18px;box-shadow:0 18px 40px rgba(0,0,0,.3)">'
      + '<h2 id="bamOkT" style="margin:0 0 12px;padding-bottom:6px;font-size:18px;font-weight:900;color:#5B4BA8;border-bottom:3px solid #E4DEF6">📕 BAM</h2>'
      + p + '🎉 ここから、2026年12月期のBAMと同じ内容のものが受けられます。✨</p>'
      + p + '⭐ しっかりと、初日の0日目のルールを読んだ上で、それをやりきるという気持ちで受けてください。</p>'
      + p + '🌟 その気持ちが、学びの質を上げ、あなたの夢に近づいていきます。🎊</p>'
      + '<button type="button" id="bamOkBtn" style="display:block;width:100%;margin:16px 0 0;padding:14px;border:0;border-radius:24px;background:#5B4BA8;color:#fff;font-family:inherit;font-weight:700;font-size:16px;cursor:pointer">わかりました</button></div>';
    document.body.appendChild(ov);
    var b = ov.querySelector("#bamOkBtn");
    b.addEventListener("click", function () { okMark(); ov.remove(); done(); });
    try { ov.querySelector("#bamOkBox").focus({ preventScroll: true }); } catch (e) {}
  }
  window.BAMPASS = { crieUp: crieUp, has: has, need: need, needGuide: needGuide, form: form, guard: guard,
                     okMark: okMark, needOk: needOk, okUnsent: okUnsent, okText: okText, okPop: okPop,
                     guideRead: function () { mark(GUIDE); } };
})();
