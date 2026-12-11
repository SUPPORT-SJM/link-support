/* ================================================================
   全ページ共通のメニュー
   ----------------------------------------------------------------
   ・右下の丸いボタンから、下がせり上がってきます
   ・その方の段階に合わせて、出す項目を変えます
   ・デザインを新しくするときは、ここだけ直せば全ページに行きわたります
================================================================ */
(function () {
  var here = location.pathname;
  var inIkusei = here.indexOf("/ikusei/") >= 0;
  var inFirst  = here.indexOf("/first-support/") >= 0;
  var inPortal = here.indexOf("/link-portal/") >= 0;   /* v1.2.098 */
  var up = (inIkusei || inFirst || inPortal) ? "../" : "./";

  /* 出す項目（段階が足りない方には出しません） */
  var ITEMS = [
    { ic:"🏠", nm:"トップページに戻る",   url: up+"index.html", need:"", home:true },

    { sec: "アカウント" },
    { ic:"👤", nm:"会員情報の確認・編集", url: up+"ikusei/account.html", need:"" },
    /* v1.2.146：3つ（はじめの一歩・LINKを知ろう・LINKを使おう）が終わった方に開く、あなた専用ページ */
    { ic:"⭐", nm:"あなた専用ページ",
      sub:"よく使う丸だけを並べた、あなたのページ",
      url: up+"index.html#mine", need:"custom" },

    { sec: "新規メンバーサポート" },
    { ic:"💌", nm:"新規の方への最初のメッセージ",
      sub:"新しく入会した方に、このサイトを教える",
      url: up+"ikusei/first-message.html", need:"" },
    /* v1.2.216：「使い方」は、押すと下にふたつ出る入れ子にしました（kids） */
    { ic:"📖", nm:"使い方", need:"",
      kids:[
        { nm:"使い方説明（簡易版）", sub:"このサイトの使い方を、絵で見る", url: up+"howto.html", match:"howto.html" },
        { nm:"初めてサイトを使う方へ", url: up+"blog/start/", match:"/blog/start/" }
      ] },
    { ic:"💡", nm:"Tips一覧",
      sub:"LINKの豆知識を、短い動画で見る",
      url: up+"tips.html", need:"" },

    { sec: "まなぶ" },
    /* 仮組み：ファーストサポートは、トップの丸（はじめの一歩 → LINKを知ろう → LINKを使おう）で進めます。
       「サポーターとは」は「LINKを使おう」の中（もっと使いこなすには）に移しました */
    { ic:"👋", nm:"はじめの一歩",        url: up+"index.html#hajime",  need:"" },
    { ic:"🔎", nm:"LINKを知ろう",        url: up+"index.html#know",    need:"" },
    { ic:"🚀", nm:"LINKを使おう",        url: up+"index.html#use",     need:"" },
    { ic:"🐣", nm:"ぴよぴよ脱出クイズ",    url: up+"ikusei/piyo-quiz.html",     need:"sup" },
    { ic:"🌱", nm:"グルコンリーダー育成",  url: up+"ikusei/gcon-roadmap.html",  need:"crie" },

    { sec: "なかま" },
    { ic:"📅", nm:"Skyarcのサポート会・交流会",
      sub:"サポート会・交流会・動画視聴会のお申し込み",
      url: up+"first-support/events.html", need:"" },
    { ic:"🗓", nm:"LINK公式スケジュールサイト",
      sub:"LINK全体の講座・セミナーはこちら",
      url:"https://link-event-x.com/", ext:true, need:"" },
    { ic:"📝", nm:"新規登録の依頼",
      sub:"新しく入られた方の登録をお願いする",
      url: up+"ikusei/shinki-irai.html", need:"" },

    { sec: "チーム運営" },
    { ic:"🔐", nm:"メンバーマネジメントルーム", url: up+"ikusei/kanri-x7k2m9.html",  need:"sup" },
    { ic:"🗺", nm:"クリエマップ",         url: up+"ikusei/creamap-x7k2m9.html", need:"crie" },

    { sec: "外部リンク" },
    { ic:"🏠", nm:"LINKポータル",
      sub:"LINKのマイページ・各種サービス",
      url:"https://app.link-event-x.com", ext:true, need:"" },
  ];

  function member() {
    try {
      var raw = localStorage.getItem("skyarc_member");
      if (raw && raw !== "null" && raw !== "undefined") return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  function allowed(need, m) {
    if (!need) return true;
    if (!m) return false;
    if (need === "custom") {   /* v1.2.146：トップページで解放されたかどうかを、この端末に控えています */
      try { return localStorage.getItem("sky_custom_on_" + m.id) === "1"; } catch (e) { return false; }
    }
    /* 🌈 になった方で、まだサポーターでない方だけ */
    if (need === "grow3") {
      var g = window.skyGrowth ? window.skyGrowth.mine() : null;
      return g === 3 && m.sup !== true && m.crie !== true && !String(m.role || "");
    }
    if (String(m.role || "")) return true;             // 役職をお持ちの方
    if (need === "sup")  return m.sup === true || m.crie === true;
    if (need === "crie") return m.crie === true;
    return true;
  }

  function build() {
    /* 管理ページとクリエマップでは、上のナビがあるので出しません */
    /* v1.2.098：クリエマップにも出します（すべてのページに） */

    var css = document.createElement("style");
    css.textContent = ''
      + '.skym-btn{position:fixed;right:14px;top:calc(env(safe-area-inset-top) + 12px);'
      + 'width:50px;height:50px;border-radius:16px;background:#6E5FB5;border:none;cursor:pointer;'
      + 'box-shadow:0 5px 18px rgba(110,95,181,.45);z-index:8000;'
      + 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;'
      + 'animation:skymCall 2.6s ease-in-out 1.2s 3;}'
      /* ときどき、そっと動いてお知らせします */
      + '@keyframes skymCall{'
      +   '0%,100%{transform:scale(1) rotate(0);box-shadow:0 5px 18px rgba(110,95,181,.45);}'
      +   '8%{transform:scale(1.14) rotate(-6deg);box-shadow:0 8px 26px rgba(110,95,181,.62);}'
      +   '16%{transform:scale(1.1) rotate(6deg);}'
      +   '24%{transform:scale(1.14) rotate(-4deg);}'
      +   '32%{transform:scale(1) rotate(0);}}'
      + '.skym-btn::after{content:"メニュー";position:absolute;bottom:-15px;left:50%;'
      + 'transform:translateX(-50%);font-size:9px;font-weight:700;color:#6E5FB5;'
      + 'white-space:nowrap;font-family:"Zen Kaku Gothic New","Noto Sans JP",sans-serif;}'
      + '.skym-btn.open::after{opacity:0;}'
      + '.skym-btn.open{animation:none;}'
      + '.skym-btn i{display:block;width:20px;height:2.6px;background:#fff;border-radius:2px;transition:.25s;}'
      + '@media (prefers-reduced-motion:reduce){.skym-btn{animation:none;}}'
      + '.skym-btn.open i:nth-child(1){transform:translateY(7.6px) rotate(45deg);}'
      + '.skym-btn.open i:nth-child(2){opacity:0;}'
      + '.skym-btn.open i:nth-child(3){transform:translateY(-7.6px) rotate(-45deg);}'
      + '.skym-bg{position:fixed;inset:0;background:rgba(42,36,56,.5);backdrop-filter:blur(3px);'
      + 'opacity:0;pointer-events:none;transition:.28s;z-index:8001;}'
      + '.skym-bg.on{opacity:1;pointer-events:auto;}'
      /* パソコンでは、押したボタンの近く（右側）にまとめます */
      + '.skym{position:fixed;left:0;right:0;bottom:0;background:#fff;border-radius:22px 22px 0 0;'
      + 'padding:8px 15px calc(env(safe-area-inset-bottom) + 22px);transform:translateY(100%);'
      + 'transition:.32s cubic-bezier(.4,0,.2,1);z-index:8002;max-height:calc(var(--sky-vh,100vh)*.86);overflow-y:auto;'
      + 'font-family:"Zen Kaku Gothic New","Noto Sans JP",sans-serif;}'
      + '.skym.on{transform:none;}'
      /* 画面が広いときは、右側に寄せて読みやすい幅にします */
      + '@media (min-width:560px){'
      +   '.skym{left:auto;right:0;width:420px;max-width:92vw;'
      +   'border-radius:22px 0 0 0;box-shadow:-8px 0 30px rgba(42,36,56,.18);}'
      + '}'
      + '.skym .grip{width:38px;height:4px;background:#E4E0F0;border-radius:99px;margin:8px auto 13px;}'
      + '.skym .me{display:flex;align-items:center;gap:11px;background:#F0EDF9;border-radius:14px;'
      + 'padding:12px 14px;margin-bottom:6px;}'
      + '.skym .me .av{width:40px;height:40px;border-radius:12px;background:#6E5FB5;color:#fff;'
      + 'display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;}'
      + '.skym .me .nm{font-family:"Zen Maru Gothic",sans-serif;font-weight:700;font-size:14px;color:#2A2438;}'
      + '.skym .me .sb{font-size:11px;color:#7A7390;}'
      + '.skym .sec{font-size:10.5px;font-weight:700;color:#9A93B0;letter-spacing:.06em;margin:14px 0 6px;}'
      + '.skym a.it{display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:12px;'
      + 'font-size:14px;font-weight:500;color:#2A2438;text-decoration:none;}'
      + '.skym button.it{width:100%;border:0;background:none;text-align:left;font-family:inherit;cursor:pointer;'
      + 'display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:12px;font-size:14px;font-weight:500;color:#2A2438;}'
      + '.skym button.it:active{background:#F0EDF9;}'
      + '.skym button.it .ic{font-size:17px;width:23px;text-align:center;flex-shrink:0;}'
      + '.skym button.it .tx{flex:1;line-height:1.5;}'
      + '.skym button.it .tri{font-size:10px;color:#8C84A8;margin:0 -4px 0 -5px;flex-shrink:0;transition:transform .25s ease;}'
      + '.skym button.it.on .tri{transform:rotate(90deg);}'
      + '.skym .kids{max-height:0;opacity:0;overflow:hidden;margin:0 0 2px 24px;'
      + 'transition:max-height .3s ease,opacity .25s ease;}'
      + '.skym .kids.on{max-height:220px;opacity:1;}'
      + '.skym a.it.kid{position:relative;padding:9px 11px 9px 30px;font-size:13.5px;}'
      + '.skym a.it.kid::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:#D6CFEC;}'
      + '.skym a.it.kid::after{content:"";position:absolute;left:0;top:50%;width:18px;height:2px;margin-top:-1px;background:#D6CFEC;}'
      + '.skym a.it.kid:last-child::before{bottom:auto;height:50%;width:18px;background:none;'
      + 'border-left:2px solid #D6CFEC;border-bottom:2px solid #D6CFEC;border-bottom-left-radius:9px;}'
      + '.skym a.it.kid:last-child::after{display:none;}'
      + '.skym a.it:active{background:#F0EDF9;}'
      + '.skym a.it .ic{font-size:17px;width:23px;text-align:center;flex-shrink:0;}'
      + '.skym a.it .tx{flex:1;line-height:1.5;}'
      + '.skym a.it .sb{display:block;font-size:10.5px;color:#9A93B0;font-weight:400;}'
      + '.skym a.it .ar{color:#C8C2DC;font-size:12px;flex-shrink:0;}'
      + '.skym a.it.now{background:#F0EDF9;color:#6E5FB5;font-weight:700;}'
      + '.skym a.it.now .ar{display:none;}'
      + '.skym a.it .bd{background:#3FA98A;color:#fff;font-size:9.5px;font-weight:700;'
      + 'border-radius:99px;padding:1px 8px;flex-shrink:0;}'
      /* どのページからでもトップページへ戻れるボタン
         v1.2.144：メニューの下だと本文の文字に重なるので、メニューのすぐ左（同じ高さ）に置きます */
      + '.skym-home{position:fixed;right:74px;top:calc(env(safe-area-inset-top) + 12px);'
      + 'width:50px;height:50px;border-radius:16px;background:#fff;border:2px solid #6E5FB5;'
      + 'box-shadow:0 4px 14px rgba(110,95,181,.25);z-index:7999;text-decoration:none;'
      + 'display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1;}'
      + '.skym-home::after{content:"ホーム";position:absolute;bottom:-15px;left:50%;'
      + 'transform:translateX(-50%);font-size:9px;font-weight:700;color:#6E5FB5;'
      + 'white-space:nowrap;font-family:"Zen Kaku Gothic New","Noto Sans JP",sans-serif;}'
      /* スマホでは、右上のボタンの下に重なる帯・入力欄を、少し左に寄せます */
      + '@media (max-width:640px){.login-bar{padding-right:64px !important;}'
      +   '.head .tools{padding-right:58px;box-sizing:border-box;}}'
      + '.skym .out{display:block;width:100%;text-align:center;font-size:12.5px;color:#B3352F;'
      + 'padding:13px;margin-top:10px;background:none;border:none;cursor:pointer;'
      + 'font-family:inherit;}';
    document.head.appendChild(css);

    var btn = document.createElement("button");
    btn.className = "skym-btn";
    btn.setAttribute("aria-label", "メニュー");
    btn.innerHTML = "<i></i><i></i><i></i>";

    var bg = document.createElement("div");
    bg.className = "skym-bg";

    var sheet = document.createElement("div");
    sheet.className = "skym";

    document.body.appendChild(btn);
    /* トップページ以外では、メニューの下に「ホーム」を出します
       （上のナビに「ホーム」があるページは、そちらを使います）
       v1.2.143：上の帯の「ホーム」はなくし、ホームはここ（メニューの下）にそろえました */
    var atTop = !inIkusei && !inFirst && /\/((custom-)?index\.html)?$/.test(here);   /* v1.2.177：あなた専用ページ（custom-index.html）は、トップページの中なので、ホームのボタンはトップページの側で出します */
    if (!atTop && !document.querySelector(".sky-home")) {
      var home = document.createElement("a");
      home.className = "skym-home";
      home.href = up + "index.html";
      home.setAttribute("aria-label", "トップページに戻る");
      home.textContent = "🏠";
      /* v1.2.143：保存していない変更を確かめるページ（メンバーマネジメントルームなど）では、その確認を通してから移ります */
      home.addEventListener("click", function (e) {
        if (typeof window.goLeave === "function") { e.preventDefault(); window.goLeave(function () { location.href = home.href; }); }
      });
      document.body.appendChild(home);
    }
    document.body.appendChild(bg);
    document.body.appendChild(sheet);

    function fill() {
      var m = member();
      var rank = !m ? "ログインしていません"
               : (String(m.role || "").split(/[,、\s]+/).filter(function(x){return x;})[0]
                  || (m.crie === true ? "クリエーターズ"
                  : (m.sup === true ? "サポーター" : "メンバー")));

      /* 名前の左は、育ちのマーク（分からないときは、これまでどおり） */
      function avatar(m) {
        if (!m) return "🌱";
        var g = window.skyGrowth ? window.skyGrowth.mine() : null;
        return g == null ? "🐣" : window.skyGrowth.mark(g);
      }
      var html = '<div class="grip"></div>'
        + '<div class="me"><span class="av">' + avatar(m) + '</span><div>'
        + '<div class="nm">' + (m && m.name ? m.name + " さん" : "ようこそ") + '</div>'
        + '<div class="sb">' + (m && m.keiretsu ? m.keiretsu + "　" : "") + rank + '</div>'
        + (m && window.skyGrowth && window.skyGrowth.mine() === 3 ? '<div class="sb">🌈 ファーストサポート修了認定</div>' : "")
        + '</div></div>';

      var buf = "", shown = 0;
      ITEMS.forEach(function (it) {
        if (it.sec) {
          if (buf && shown) html += buf;
          buf = '<div class="sec">' + it.sec + '</div>';
          shown = 0;
          return;
        }
        if (!allowed(it.need, m)) return;
        /* 押すと下に開く入れ子（使い方） */
        if (it.kids) {
          var kidNow = it.kids.some(function (k) { return here.indexOf(k.match) >= 0; });
          buf += '<button type="button" class="it grp-t' + (kidNow ? " on" : "") + '" aria-expanded="' + (kidNow ? "true" : "false") + '">'
               + '<span class="ic">' + it.ic + '</span><span class="tri">▶</span><span class="tx">' + it.nm + '</span></button>'
               + '<div class="kids' + (kidNow ? " on" : "") + '">';
          it.kids.forEach(function (k) {
            var kn = here.indexOf(k.match) >= 0;
            buf += '<a class="it kid' + (kn ? " now" : "") + '" href="' + k.url + '">'
                 + '<span class="tx">' + k.nm + (k.sub ? '<span class="sb">' + k.sub + '</span>' : "") + '</span>'
                 + (kn ? '<span class="bd">いま</span>' : '<span class="ar">›</span>') + '</a>';
          });
          buf += '</div>';
          shown++;
          return;
        }
        /* いま開いているページかどうかを、ファイル名で見比べます */
        var isNow = false;
        if (!it.ext) {
          var mine = here.replace(/\/$/, "/index.html").split("/").pop();
          var his  = it.url.replace(/\/$/, "/index.html").split("/").pop();
          var myDir  = here.indexOf("/ikusei/") >= 0 ? "ikusei"
                     : (here.indexOf("/first-support/") >= 0 ? "first-support" : "");
          var hisDir = it.url.indexOf("ikusei/") >= 0 ? "ikusei"
                     : (it.url.indexOf("first-support/") >= 0 ? "first-support" : "");
          isNow = (mine === his && myDir === hisDir);
        }
        buf += '<a class="it' + (isNow ? " now" : "") + '" href="' + it.url + '"'
             + (it.ext ? ' target="_blank" rel="noopener"' : "") + '>'
             + '<span class="ic">' + it.ic + '</span>'
             + '<span class="tx">' + it.nm
             + (it.sub ? '<span class="sb">' + it.sub + '</span>' : "")
             + '</span>'
             + (isNow ? '<span class="bd">いま</span>' : '<span class="ar">›</span>')
             + '</a>';
        shown++;
      });
      if (buf && shown) html += buf;

      /* 見やすさの設定（文字の大きさ・字体）。ログアウトのひとつ上 */
      if (window.skyView) {
        html += '<div class="sec">設定</div>'
              + '<a class="it" href="#" id="skymView"><span class="ic">👓</span>'
              + '<span class="tx">見やすさとデザイン<span class="sb">文字の大きさ・字体・デザイン（いま：' + window.skyView.label() + '）</span></span>'
              + '<span class="ar">›</span></a>';
      }

      if (m) {
        html += '<button class="out" id="skymOut">ログアウト</button>';
      } else {
        html += '<a class="it" href="' + up + 'index.html#login" style="background:#6E5FB5;color:#fff;'
              + 'justify-content:center;margin-top:12px;font-weight:700;">🌱 ログインする</a>';
      }
      sheet.innerHTML = html;

      /* 「使い方」を押すと、下に「簡易版」と「初めてサイトを使う人」が開きます */
      Array.prototype.forEach.call(sheet.querySelectorAll(".grp-t"), function (t) {
        t.addEventListener("click", function () {
          var kids = t.nextElementSibling;
          var on = t.classList.toggle("on");
          if (kids) kids.classList.toggle("on", on);
          t.setAttribute("aria-expanded", on ? "true" : "false");
        });
      });

      var vw = document.getElementById("skymView");
      if (vw) vw.addEventListener("click", function (e) {
        e.preventDefault();
        toggle();                 /* メニューをとじてから */
        window.skyView.open();    /* 見やすさの設定をひらきます */
      });

      var out = document.getElementById("skymOut");
      if (out) out.addEventListener("click", function () {
        if (!confirm("ログアウトしますか?")) return;
        try {
          var keys = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && (k.indexOf("skyarc_") === 0 || k.indexOf("piyo_") === 0
                   || k.indexOf("gcon_") === 0 || k.indexOf("hajime_") === 0
                   || k.indexOf("link_done_") === 0 || k.indexOf("step1_") === 0)) keys.push(k);
          }
          keys.forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) {}
        location.href = up + "index.html";
      });
    }

    function toggle() {
      var open = sheet.classList.toggle("on");
      bg.classList.toggle("on", open);
      btn.classList.toggle("open", open);
      if (open) fill();
    }
    btn.addEventListener("click", toggle);
    bg.addEventListener("click", toggle);
    /* 仮組み：同じページの中の段へ動く項目（トップの #hajime など）を押したら、メニューを閉じます */
    sheet.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a.it") : null;
      if (a && a.getAttribute("href").indexOf("#") >= 0 && sheet.classList.contains("on")) toggle();
    });
  }

  /* ================================================================
     パスコードが初めのまま（1111）の方へのお知らせ
     ----------------------------------------------------------------
     クリエーターズが代わりに登録した方は、1111 で始まります。
     ほかの方に入られないよう、変更をおすすめします。
     （とじれば、その日は出しません）
  ================================================================ */
  function pinNotice() {
    var m = member();
    if (!m || m.needPin !== true) return;
    if (here.indexOf("account.html") >= 0) return;
    var today = new Date().toDateString();
    try { if (localStorage.getItem("skyarc_pin_notice") === today) return; } catch (e) {}

    var acc = (here.indexOf("/ikusei/") >= 0 ? "./" : (here.indexOf("/first-support/") >= 0 ? "../ikusei/" : "./ikusei/"))
            + "account.html";
    var d = document.createElement("div");
    d.id = "skyPinNotice";
    d.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 14px);"
      + "z-index:7900;max-width:440px;margin:0 auto;background:#fff;border-radius:16px;"
      + "box-shadow:0 8px 28px rgba(42,36,56,.22);padding:15px 16px;border:2px solid #F2B33D;"
      + "font-family:'Zen Kaku Gothic New','Noto Sans JP',sans-serif;";
    d.innerHTML = '<div style="font-size:14px;font-weight:700;color:#8A5A00;margin-bottom:5px;">'
      + '🔑 パスコードを変えておきましょう</div>'
      + '<div style="font-size:12.5px;color:#6A5A3A;line-height:1.85;margin-bottom:11px;">'
      + 'いまは初めのパスコード（1111）のままです。<br>ご自身だけの4桁に変えておくと安心です。</div>'
      + '<div style="display:flex;gap:7px;">'
      + '<a href="' + acc + '" style="flex:1;text-align:center;padding:11px;border-radius:10px;'
      + 'background:#F2B33D;color:#4A3400;font-size:13px;font-weight:700;text-decoration:none;">変更する</a>'
      + '<button id="skyPinLater" style="padding:11px 15px;border-radius:10px;border:1.5px solid #E8DCC4;'
      + 'background:#fff;color:#9A8A6A;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;">あとで</button>'
      + '</div>';
    document.body.appendChild(d);
    document.getElementById("skyPinLater").addEventListener("click", function () {
      try { localStorage.setItem("skyarc_pin_notice", today); } catch (e) {}
      d.remove();
    });
  }

  function start() { build(); pinNotice(); }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

/* ================================================================
   音声入力の部品（voice-part.js）と、縦長ページの下の検索バー（find-bar.js）を、全ページ共通で読み込みます
   ・入力欄に data-voice をつけると、マイクが付きます
   ・縦に長いページでは、下に検索バーが出ます（出したくないページは <body data-nofind>）
================================================================ */
(function () {
  var cs = document.currentScript;
  var base = ((cs && cs.src) || "").replace(/menu\.js(\?.*)?$/, "");
  if (!base) return;
  var v = window.SKY_VERSION ? "?v=" + window.SKY_VERSION : "";
  function add(name, id) {
    if (document.getElementById(id)) return;
    var s = document.createElement("script"); s.id = id; s.src = base + name + v; document.head.appendChild(s);
  }
  add("voice-part.js", "svJs");
  /* トップページには、自前の検索があるので、バーは出しません */
  if (typeof window.skyFindSite === "undefined" && !document.getElementById("sfind")) add("find-bar.js", "sfbJs");
})();
