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
  var SALT = "2214ff74432703a16f374331", TURNS = 200000, ANSWER = "b99f01670aaa0ef0131de768e73ce4f9d78f9be15dce83d145964cd65357bdb6";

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
  window.BAMPASS = { crieUp: crieUp, has: has, need: need, needGuide: needGuide, form: form, guard: guard,
                     guideRead: function () { mark(GUIDE); } };
})();
