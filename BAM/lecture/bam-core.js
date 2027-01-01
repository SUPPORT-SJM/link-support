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
  /* v1.2.269：管理者モードで「管理者としてすべて見る」にしているか（本当に管理者の方だけ）
     このときは全日程を開き、見るだけにします（了承・フィードバック・読み終わり・途中の進捗は、スプレッドシートに書きません） */
  function admin() {
    try {
      var sd = window.skyDebug, d = sd && sd.get && sd.get();
      return !!(d && d.mode === "admin" && sd.realAdmin && sd.realAdmin());
    } catch (e) { return false; }
  }
  /* day日目を開けるか（0日目はいつでも／1日目は0日目の了承後／2日目以降は前の日のフィードバック提出後）
     管理者モードの「すべて見る」のときは、どの日も開きます */
  function unlocked(S, d) {
    if (d === 0) return true;
    if (admin()) return true;
    if (d === 1) return !!(S.days[0] && S.days[0].ack);
    return !!(S.days[d - 1] && S.days[d - 1].fb);
  }
  function addCss() {
    if (document.getElementById("bamCoreCss")) return;
    var s = document.createElement("style"); s.id = "bamCoreCss";
    s.textContent = ".lc{background:#fff;border:1px solid #E4E0F0;border-radius:16px;padding:20px 18px;margin:14px auto;max-width:520px;text-align:center;color:#2A2438;box-shadow:0 4px 14px rgba(60,42,110,.08);font-family:inherit}"
      + ".lc p{margin:0 0 12px;font-size:14px;line-height:1.8}"
      + ".lc button{font-family:inherit;font-size:15px;font-weight:700;color:#fff;background:#6E5FB5;border:0;border-radius:22px;padding:12px 22px;cursor:pointer}"
      + ".lc button.sub{background:#5B4BA8;color:#fff}"
      + ".lc .need{text-align:left;background:#F6F4FC;border-radius:12px;padding:10px 14px;margin:0 0 14px;font-size:13px;line-height:1.8}"
      + ".lc .need b{color:#6E5FB5}"
      + ".lc .spin{width:38px;height:38px;margin:4px auto 12px;border:4px solid #E4DEF6;border-top-color:#6E5FB5;border-radius:50%;animation:bamspin .9s linear infinite}"
      + "@keyframes bamspin{to{transform:rotate(360deg)}}"
      + ".lc .tip{font-size:12.5px;color:#7A7390;min-height:2.8em;transition:opacity .3s}"
      + "#bamWho{display:inline-block;background:#fff;border:1px solid #E4E0F0;border-radius:14px;padding:7px 14px;margin:0 0 10px;font-size:12.5px;line-height:1.6;color:#2A2438;font-weight:700;box-shadow:0 2px 8px rgba(60,42,110,.06)}"
      + "#bamWho small{display:block;font-weight:500;color:#7A7390;font-size:11.5px}";
    document.head.appendChild(s);
  }
  function card(host, html) { addCss(); host.innerHTML = '<div class="lc">' + html + "</div>"; }
  function showLogin(host, msg) {
    card(host, "<p><b>" + (msg || "BAMを見るには、ログインが必要です。") + '</b></p>'
      + '<div class="need">初めての方は「はじめての方」、登録ずみの方は「登録ずみの方」を選んでください。<br>登録に必要なのは、<b>お名前・系列・Googleアカウントかメールアドレス・パスコード（ご自分で決める数字4桁）</b>と、分かれば<b>会員番号</b>です。<br>ログインすると、BAMの進捗が、あなた自身の記録として残っていきます。</div>'
      + '<button type="button" id="bamLoginBtn">ログイン・登録する</button>');
    var go = function () { if (typeof window.skyLoginRequired === "function") window.skyLoginRequired(function () { location.reload(); }); };
    document.getElementById("bamLoginBtn").onclick = go;
    setTimeout(go, 250);   /* 開いたらすぐ、ログインの画面を出します */
  }
  /* v1.2.273：クリエーターズ以上ではない方・まだ登録していない方の、入口のパスワードの画面
     not＝まだログインしていない（合ったあと、登録・ログインの画面へ。登録ずみの方は、先にログインもできます） */
  function showPass(host, not, done) {
    document.body.classList.add("bamgate");
    card(host, '<p style="font-size:17px;font-weight:700;margin-bottom:6px">📕 BAMをはじめる</p>'
      + '<p>パスワードを入力してください。<br><b>パスワードは、<br>アップクリエーターズに聞いてください。</b></p>'
      + '<div id="bamPassHost"></div>'
      + (not ? '<div style="margin-top:22px;padding-top:16px;border-top:2px dashed #E4E0F0"><p style="margin-bottom:10px"><b>サポートサイトに登録ずみの方</b><br>先にログインしてください。</p><button type="button" class="sub" id="bamPassLogin">ログインする</button></div>' : ""));
    window.BAMPASS.form(document.getElementById("bamPassHost"), done);
    var lb = document.getElementById("bamPassLogin");
    if (lb) lb.onclick = function () {
      if (typeof window.skyLoginRequired !== "function") return;
      window.skyLoginRequired(function () { location.reload(); });
      var t = document.querySelector('#slSeg button[data-m="login"]'); if (t) t.click();   /* 「登録ずみの方」を開いておきます */
    };
  }
  function showErr(host, j) {
    var t = (j && j.error === "unknown_action") ? "まだしくみが用意できていません（GASの更新待ちです）。" : "読み込めませんでした。電波のよい場所で、もう一度お試しください。";
    card(host, "<p>" + t + '</p><button type="button" class="sub" id="bamRetry">もう一度読み込む</button>');
    document.getElementById("bamRetry").onclick = function () { location.reload(); };
  }
  var TIPS = [
    "各ログの右の○（リアクションボタン）は、すべて押すと次に進めます。",
    "1日分を読み終えたら、フィードバックフォームを提出します。提出すると次の日が開きます。",
    "フィードバックは、書いている途中でも、この端末に下書きが残ります。",
    "BAMの進捗は、あなた自身の記録として残ります。上のクリエイターズにも共有されます。",
    "動画は、見終わってから○を押しましょう。",
    "別の端末で続きを見るときは、同じ会員番号とパスコードでログインしてください。"
  ];
  var tipTimer = null;
  function loading(host) {
    card(host, '<div class="spin"></div><p>進捗を読み込んでいます…</p><div class="tip" id="bamTip"></div>');
    var i = Math.floor(Math.random() * TIPS.length), el = document.getElementById("bamTip");
    var put = function () { if (!el || !el.isConnected) { clearInterval(tipTimer); return; } el.style.opacity = 0; setTimeout(function () { el.textContent = "💡 " + TIPS[i % TIPS.length]; el.style.opacity = 1; i++; }, 200); };
    put(); clearInterval(tipTimer); tipTimer = setInterval(put, 3200);
  }
  /* 左上に「会員番号・お名前・系列」を出す */
  function who(host) {
    var m = me(); if (!host) return;
    if (!m) { host.innerHTML = ""; return; }
    var nm = m.name || m.realName || "";
    var b = document.createElement("div"); b.id = "bamWho"; addCss();
    var l1 = document.createElement("span"); l1.textContent = (nm ? nm + " さん" : "ログイン中");
    var l2 = document.createElement("small"); l2.textContent = "会員番号 " + m.id + (m.keiretsu ? "　系列：" + m.keiretsu : "");
    b.appendChild(l1); b.appendChild(l2); host.innerHTML = ""; host.appendChild(b);
  }
  /* 進捗は、このサイトを開いたとき（このタブで最初の1回）だけスプレッドシートから読みます。
     そのあとは、読み込んだデータを使い回し、保存したときだけ新しくします */
  function ckey() { var m = me(); return "bam-state-" + (m ? m.id : "x"); }
  function cacheGet() { try { var v = JSON.parse(sessionStorage.getItem(ckey()) || "null"); return v && v.days ? v.days : null; } catch (e) { return null; } }
  function cachePut(days) { try { sessionStorage.setItem(ckey(), JSON.stringify({ days: days, t: Date.now() })); } catch (e) {} }
  function wait(msg, sub) { if (typeof window.skyLoading === "function") window.skyLoading(msg, sub); }
  function waitDone() { if (typeof window.skyLoadingDone === "function") window.skyLoadingDone(); }
  /* here=true は目次のページ。パスワードの画面は目次だけで出し、ほかのページからは目次に移します */
  function boot(host, cb, here) {
    var P = window.BAMPASS;
    if (!me()) {
      if (P && !P.has()) {
        if (!here) { location.replace("index.html"); return; }
        showPass(host, true, function () { showLogin(host, "パスワードを確認しました。つぎは、サポートサイトへの登録です。"); });
        return;
      }
      showLogin(host); return;
    }
    var open = function (days) {
      if (P && P.need(days)) {
        if (!here) { location.replace("index.html"); return; }
        showPass(host, false, function () { open(days); });
        return;
      }
      document.body.classList.remove("bamgate");
      host.innerHTML = ""; cb({ days: days });
    };
    var c = cacheGet();
    if (c) { open(c); return; }
    if (typeof window.skyLoading === "function") { host.innerHTML = ""; wait("進捗を読み込んでいます", "あなたの記録を、スプレッドシートから読んでいます"); }
    else loading(host);
    call({ action: "bamGet" }).then(function (j) {
      waitDone();
      if (j && j.ok && j.days) { cachePut(j.days); open(j.days); return; }
      if (j && (j.error === "pin" || j.error === "nomember" || j.error === "missing")) { showLogin(host, "ログインの情報が古くなっています。もう一度ログインしてください。"); return; }
      showErr(host, j);
    }).catch(function (e) { waitDone(); console.error("BAMERR", e && e.stack || e); showErr(host); });
  }
  /* quiet=true のときは、待ち時間のご案内（Tips）を出しません（○を押した記録を、裏で保存するとき） */
  function save(day, kind, text, quiet) {
    if (!quiet) wait(kind === "fb" ? "提出しています" : "保存しています", "スプレッドシートに書き込んでいます");
    return call({ action: "bamSave", day: day, kind: kind, text: text || "" }, true).then(function (j) {
      if (!quiet) waitDone();
      if (j && j.ok && j.days) cachePut(j.days);
      return j;
    }, function (e) { if (!quiet) waitDone(); throw e; });
  }
  /* v1.2.263：BAMをクリアしたか（進捗の表の「BAMクリアの印」に何か書いてある、または1〜9日目のフィードバックが全部提出ずみ） */
  function cleared(S) {
    var d = S && S.days; if (!d) return false;
    if (d.clear && String(d.clear).trim()) return true;
    for (var i = 1; i <= 9; i++) { if (!(d[i] && d[i].fb)) return false; }
    return true;
  }
  window.BAMX = { who: who, me: me, call: call, unlocked: unlocked, admin: admin, boot: boot, save: save, cleared: cleared };
})();
