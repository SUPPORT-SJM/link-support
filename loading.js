/* ================================================================
   読み込み中のご案内
   ----------------------------------------------------------------
   skyLoading("ログインしています")  … 表示します
   skyLoadingDone()                  … 消します
   skyLoadingError("…")              … うまくいかなかったとき

   ・1秒たっても終わらないときに出ます(すぐ終わる処理では出ません)
   ・8秒、20秒と経つにつれて、ご案内の言葉が変わります
================================================================ */
(function () {
  var box = null, showTimer = null, tick = null, sec = 0, showing = false, keepSub = false;
  /* 待っている間に、豆知識（Tips）の短い動画を流します（tips.js を、このファイルと同じ場所から読みます） */
  var tipsSrc = (document.currentScript && document.currentScript.src || "").replace(/loading\.js(\?.*)?$/, "tips.js");
  var tipsPlayer = null, tipsTimer = null;
  /* delay を入れると、その時間（ミリ秒）あとから、ふわっと出します（ログインのとき用） */
  function startTips(delay) {
    var host = document.getElementById("sklTips"); if (!host) return;
    stopTips();
    if (delay) { tipsTimer = setTimeout(function () { tipsTimer = null; if (showing) beginTips(true); }, delay); return; }
    beginTips(false);
  }
  function beginTips(fade) {
    var host = document.getElementById("sklTips"); if (!host) return;
    host.style.display = "block";
    if (fade) { host.style.opacity = "0"; host.style.transition = "opacity .6s ease"; setTimeout(function () { host.style.opacity = "1"; }, 30); }
    else { host.style.opacity = "1"; host.style.transition = "none"; }
    document.getElementById("sklCard").classList.add("tips");
    var go = function () { if (showing && window.skyTips) tipsPlayer = window.skyTips.mount(host, { random: true, loop: true }); };
    if (window.skyTips) { go(); return; }
    if (!tipsSrc || document.getElementById("sklTipsJs")) return;
    var sc = document.createElement("script"); sc.id = "sklTipsJs"; sc.src = tipsSrc; sc.onload = go; document.head.appendChild(sc);
  }
  function stopTips() {
    clearTimeout(tipsTimer); tipsTimer = null;
    if (tipsPlayer) { tipsPlayer.stop(); tipsPlayer = null; }
    var host = document.getElementById("sklTips"); if (host) { host.style.display = "none"; host.innerHTML = ""; }
    var card = document.getElementById("sklCard"); if (card) card.classList.remove("tips");
  }

  function build() {
    if (box) return;

    var css = document.createElement("style");
    css.textContent = ''
      + '#skyLoad{display:none;position:fixed;inset:0;z-index:100000;'
      + 'background:rgba(42,36,56,.62);backdrop-filter:blur(3px);'
      + 'align-items:center;justify-content:center;padding:22px;}'
      + '#skyLoad.show{display:flex;animation:sklFade .2s ease;}'
      + '@keyframes sklFade{from{opacity:0}to{opacity:1}}'
      + '.skl-card{background:#fff;border-radius:22px;padding:32px 28px;text-align:center;'
      + 'box-shadow:0 14px 44px rgba(0,0,0,.3);max-width:320px;width:100%;'
      + 'animation:sklPop .28s cubic-bezier(.34,1.4,.64,1);}'
      + '@keyframes sklPop{from{transform:scale(.88);opacity:0}to{transform:scale(1);opacity:1}}'
      + '.skl-ring{width:54px;height:54px;margin:0 auto 18px;border-radius:50%;'
      + 'border:5px solid #EDEAF9;border-top-color:#6E5FB5;animation:sklSpin .85s linear infinite;}'
      + '@keyframes sklSpin{to{transform:rotate(360deg)}}'
      + '.skl-msg{font-family:"Zen Maru Gothic","Noto Sans JP",sans-serif;'
      + 'font-size:16px;font-weight:700;color:#3E3A50;line-height:1.7;}'
      + '.skl-dots{display:inline-block;width:1.6em;text-align:left;}'
      + '.skl-sub{font-size:12.5px;color:#8B889E;line-height:1.9;margin-top:11px;}'
      + '.skl-bar{height:4px;background:#EDEAF9;border-radius:99px;margin-top:16px;overflow:hidden;}'
      + '.skl-bar i{display:block;height:100%;width:35%;border-radius:99px;'
      + 'background:linear-gradient(90deg,#9A86E0,#5E8FD8);animation:sklSlide 1.4s ease-in-out infinite;}'
      + '@keyframes sklSlide{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}'
      + '.skl-card.err .skl-ring{animation:none;border-top-color:#E8788A;border-color:#F8DDE2;}'
      + '.skl-card.err .skl-bar{display:none;}'
      + '.skl-btn{margin-top:18px;padding:13px 26px;border-radius:12px;border:none;cursor:pointer;'
      + 'background:#6E5FB5;color:#fff;font-size:14px;font-weight:700;display:none;'
      + 'font-family:inherit;}'
      + '.skl-btn.show{display:inline-block;}'
      + '.skl-card.big .skl-msg{font-size:17px;}'
      + '.skl-card.tips{max-width:360px;padding:22px 18px 18px;}'
      + '#sklTips{display:none;margin-top:16px;}';
    document.head.appendChild(css);

    box = document.createElement("div");
    box.id = "skyLoad";
    box.innerHTML = ''
      + '<div class="skl-card" id="sklCard">'
      +   '<div class="skl-ring"></div>'
      +   '<p class="skl-msg"><span id="sklMsg">読み込んでいます</span>'
      +     '<span class="skl-dots" id="sklDots">…</span></p>'
      +   '<p class="skl-sub" id="sklSub">しばらくお待ちください</p>'
      +   '<div class="skl-bar"><i></i></div>'
      +   '<div id="sklTips"></div>'
      +   '<button class="skl-btn" id="sklBtn">とじる</button>'
      + '</div>';
    document.body.appendChild(box);
    document.getElementById("sklBtn").addEventListener("click", window.skyLoadingDone);
  }

  /* 点々を動かします */
  function startTick() {
    var n = 0;
    sec = 0;
    tick = setInterval(function () {
      n = (n + 1) % 4;
      var d = document.getElementById("sklDots");
      if (d) d.textContent = "…".slice(0, 1).repeat(0) + ["", "・", "・・", "・・・"][n];

      sec++;
      var sub = document.getElementById("sklSub");
      if (!sub) return;
      /* 待つ時間が延びたら、ご案内を変えます */
      if (sec === 6 && !keepSub)  sub.textContent = "もう少しかかっています。そのままお待ちください🙏";
      if (sec === 14) sub.innerHTML = "処理に時間がかかっているか、アクセスが集中しています。<br>画面を閉じずにお待ちください🙏";
      if (sec === 28) sub.innerHTML = "時間がかかっています。<br>電波のよい場所だと、早く終わることがあります。";
    }, 500);
  }

  window.skyLoading = function (message, subMessage) {
    clearTimeout(showTimer);
    clearInterval(tick);
    /* すぐ終わる処理でちらつかないよう、1秒待ってから出します */
    showTimer = setTimeout(function () {
      build();
      showing = true;
      document.getElementById("sklCard").className = "skl-card";
      document.getElementById("sklMsg").textContent = message || "読み込んでいます";
      document.getElementById("sklSub").textContent = subMessage || "しばらくお待ちください";
      document.getElementById("sklDots").textContent = "";
      document.getElementById("sklBtn").className = "skl-btn";
      box.classList.add("show");
      startTick();
      startTips();
    }, 1000);
  };

  /* 1秒待たずに、すぐ出します（Googleアカウントを選んだ直後の確認など） */
  window.skyLoadingNow = function (message, subMessage) {
    window.skyLoading(message, subMessage);
    clearTimeout(showTimer);
    build();
    showing = true;
    document.getElementById("sklCard").className = "skl-card";
    document.getElementById("sklMsg").textContent = message || "読み込んでいます";
    document.getElementById("sklSub").textContent = subMessage || "しばらくお待ちください";
    document.getElementById("sklDots").textContent = "";
    document.getElementById("sklBtn").className = "skl-btn";
    box.classList.add("show");
    clearInterval(tick);
    startTick();
    startTips();
  };

  /* ログインのとき：すぐ「照合しています」を出し、Tips は2.5秒あとから、ふわっと下に出します */
  window.skyLoginWait = function (message, subMessage) {
    clearTimeout(showTimer);
    build();
    showing = true;
    keepSub = true;
    document.getElementById("sklCard").className = "skl-card big";
    document.getElementById("sklMsg").textContent = message || "ログイン情報を照合しています";
    document.getElementById("sklSub").textContent = subMessage || "会員番号とパスコードを、確かめています";
    document.getElementById("sklDots").textContent = "";
    document.getElementById("sklBtn").className = "skl-btn";
    box.classList.add("show");
    clearInterval(tick);
    startTick();
    startTips(2500);
  };

  /* ページを開くまで、ぐるぐるを出したままにします */
  window.skyGoTo = function (url, label) {
    window.skyLoading(label || "ひらいています", "もうすぐです");
    /* すぐ出す（1秒待たずに） */
    clearTimeout(showTimer);
    build();
    showing = true;
    document.getElementById("sklCard").className = "skl-card";
    document.getElementById("sklMsg").textContent = label || "ひらいています";
    document.getElementById("sklSub").textContent = "もうすぐです";
    document.getElementById("sklBtn").className = "skl-btn";
    box.classList.add("show");
    stopTips();
    startTick();
    setTimeout(function () { location.href = url; }, 60);
  };

  /* ================================================================
     同じ処理が重なって動かないようにします
     ----------------------------------------------------------------
     if (skyBusy("save")) return;        … すでに動いていれば、やめます
     …処理…
     skyBusyEnd("save");                 … 終わったら解きます
  ================================================================ */
  var busy = {};
  window.skyBusy = function (key) {
    if (busy[key]) return true;
    busy[key] = true;
    /* 万一そのままになっても、20秒で自動的に解きます */
    setTimeout(function () { busy[key] = false; }, 20000);
    return false;
  };
  window.skyBusyEnd = function (key) { busy[key] = false; };

  window.skyLoadingDone = function () {
    keepSub = false;
    clearTimeout(showTimer);
    clearInterval(tick);
    stopTips();
    if (box && showing) { box.classList.remove("show"); showing = false; }
  };

  /* ================================================================
     整理中のご案内
     ----------------------------------------------------------------
     GASから "maintenance" が返ってきたときに呼びます。
     閉じられない画面をお出しして、しばらくお待ちいただきます。
  ================================================================ */
  window.skyMaintenance = function (message) {
    clearTimeout(showTimer);
    clearInterval(tick);
    build();
    stopTips();
    showing = true;
    var card = document.getElementById("sklCard");
    card.className = "skl-card";
    card.querySelector(".skl-ring").style.cssText =
      "border-color:#FDF3DC;border-top-color:#F2B33D;";
    document.getElementById("sklMsg").textContent = "ただいまデータの整理中です";
    document.getElementById("sklDots").textContent = "";
    document.getElementById("sklSub").innerHTML =
      (message || "少しお時間をいただいております。") +
      "<br>しばらくしてから、もう一度お試しください🙏";
    document.getElementById("sklBtn").className = "skl-btn";
    box.classList.add("show");
  };

  /* 返ってきた内容が整理中なら、ご案内を出します
     （true が返ったら、その先の処理は止めてください） */
  window.skyCheckMaintenance = function (j) {
    if (j && j.error === "maintenance") {
      window.skyMaintenance(j.message);
      return true;
    }
    return false;
  };

  window.skyLoadingError = function (message, subMessage) {
    clearTimeout(showTimer);
    clearInterval(tick);
    build();
    stopTips();
    showing = true;
    document.getElementById("sklCard").className = "skl-card err";
    document.getElementById("sklMsg").textContent = message || "うまくいきませんでした";
    document.getElementById("sklDots").textContent = "";
    document.getElementById("sklSub").textContent =
      subMessage || "少し時間をおいて、もう一度お試しください🙏";
    document.getElementById("sklBtn").className = "skl-btn show";
    box.classList.add("show");
  };
})();
