/* ================================================================
   「ホーム画面に追加」の案内ページ（共通の部品）
   ----------------------------------------------------------------
   「活動に役立つツールを2つ、ホーム画面に置きましょう」の1枚の画面です。
   ツールごとにアイコンの設定ファイルが別なので、中では2つのアドレスに分かれています。
   見た目は同じ画面で、ツールをえらぶと、えらんでいた端末のまま切りかわります。
     ・app.html               … Skyarc LINKサポート（アイコンから最初のページ index.html が開きます）
     ・link-portal/index.html … LINKポータル（アイコンから LINKポータル が開きます）

   ページの側で、次のように設定してから、このファイルを読みこみます
     window.SKY_APP = {
       tool:    "support" または "portal",  … いまの画面のツール
       base:    "./" または "../",          … サイトのいちばん上へのもどり方
       name:    "LINKサポート",              … アイコンの名前
       open:    "./index.html",              … アイコンから開くページ（このサイトの中）
       pcUrl:   "./index.html",              … パソコンで「開く」を押したときのページ
       sw:      "./sw.js"                    … ホーム画面に置くための小さな仕組み
     };
     画面は <div id="aiRoot"></div> の中に、この部品が組み立てます。

   端末ごとの動き
     ・Android  … 「ホーム画面に追加する」を押すと、Chromeの「インストールしますか？」が出ます
                   （出ないときは、メニューからの手順をお見せします）
     ・iPhone   … iPhoneには、ボタン1つで追加するしくみがないため、
                   Safariの「共有」→「ホーム画面に追加」の手順を、画面の中でご案内します
                   （iOS 26 は「・・・」→「共有」→「その他」→「ホーム画面に追加」。v1.223）
     ・パソコン … 開くボタンと、スマホで読みとるQRコード
     ・LINEで開いたとき … 自動でふつうのブラウザ（Safari・Chrome）に切りかえます
     ・アイコンから開いたとき … すぐに目的のページへ移ります
================================================================ */
(function () {
  const C = window.SKY_APP || {};
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isLINE = /\bLine\//i.test(ua);
  const isInApp = isLINE || /Instagram|FBAN|FBAV|FB_IAB|Twitter|KAKAOTALK/i.test(ua);
  const isIOSChrome = isIOS && /CriOS/i.test(ua);
  const isIOSSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) && !isInApp;
  /* iOS 26 から、Safariのボタンの場所が変わりました（右下の「・・・」→「共有」）。
     iOS 26 のSafariは、端末の版を「18_6」のままにして、Safariの版（Version/26）だけが変わるので、Safariの版で見分けます */
  const safariVer = parseInt((ua.match(/Version\/(\d+)/) || [])[1] || "0", 10);
  const isIOS26 = isIOS && safariVer >= 26;
  const isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
                    || (window.matchMedia && window.matchMedia("(display-mode: minimal-ui)").matches)
                    || navigator.standalone === true;
  const $ = (id)=>document.getElementById(id);
  const esc = (t)=>String(t == null ? "" : t).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const here = location.href.split("#")[0].replace(/([?&])openExternalBrowser=1&?/, "$1").replace(/[?&]$/, "");

  /* v1.2.133：ホーム画面のアイコン（アプリの形）で開いているとき
       ・アイコンから直接このページが開いたとき（前のページがない）… 前と同じく、すぐ目的のページへ
       ・サイトの中のボタンから来たとき … もどさずに、このページを出して「もう置けています」とお知らせします
         （前は、ここでも目的のページへもどしていたので、はじめの一歩のボタンを押しても、はじめの一歩にもどっていました） */
  let fromSite = false;
  try{ fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin; }catch(e){}
  if(isStandalone && !fromSite){ location.replace(C.open); return; }

  /* LINEの中で開いたときは、ふつうのブラウザで開き直します（LINEのしくみ：openExternalBrowser=1） */
  if(isLINE && !/[?&]openExternalBrowser=1/.test(location.search)){
    location.replace(here + (here.indexOf("?") >= 0 ? "&" : "?") + "openExternalBrowser=1");
  }

  /* ホーム画面に置くための小さな仕組み（ページの控えは取りません） */
  if("serviceWorker" in navigator && C.sw){
    navigator.serviceWorker.register(C.sw).catch(()=>{});
  }

  /* Android（とパソコンのChrome）：「インストールしますか？」を出せる状態を受け取ります */
  let deferred = null, installed = false, waited = false;
  window.addEventListener("beforeinstallprompt", (e)=>{ e.preventDefault(); deferred = e; draw(); });
  window.addEventListener("appinstalled", ()=>{ installed = true; deferred = null; draw(); });
  setTimeout(()=>{ waited = true; draw(); }, 3500);

  /* 2つのツール（どちらの画面からも、もう一方へ移れます） */
  const TOOLS = [
    { key:"support", label:"Skyarc<br>LINKサポート", page:"app.html", icon:"img/app-icon-180.png" },
    { key:"portal",  label:"LINKポータル",                 page:"link-portal/index.html", icon:"img/portal-icon-180.png" }
  ];
  const base = C.base || "./";
  const other = TOOLS.find(t=>t.key !== C.tool) || TOOLS[1];
  const otherName = other.key === "portal" ? "LINKポータル" : "LINKサポート";

  /* はじめにえらぶ端末：もう一方の画面から来たときは、そのときの端末のまま */
  const dParam = (location.search.match(/[?&]d=(android|ios|pc)\b/) || [])[1];
  let tab = dParam || (isIOS ? "ios" : isAndroid ? "android" : "pc");

  function qr(boxId, text){
    const box = $(boxId);
    if(!box) return;
    box.innerHTML = "";
    const go = ()=>{ try{ new QRCode(box, { text: text, width: 112, height: 112, correctLevel: QRCode.CorrectLevel.M }); }catch(e){} };
    if(window.QRCode) return go();
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
    s.onload = go;
    document.head.appendChild(s);
  }

  /* iPhone：ホーム画面に置くページを、アイコンから開くページにしておきます
     （iPhoneは「いま開いているページ」をホーム画面に置くため） */
  let iosPrepared = false;
  function iosPrepare(){
    if(iosPrepared || !isIOS || isInApp) return;   /* LINEなどの中では、まずSafariで開き直していただきます */
    iosPrepared = true;
    try{ history.replaceState(null, "", C.open); }catch(e){}
  }

  async function install(){
    if(!deferred) return;
    const d = deferred;
    deferred = null;
    try{
      d.prompt();
      const r = await d.userChoice;
      if(r && r.outcome === "accepted") installed = true;
    }catch(e){}
    draw();
  }

  function stepList(items){
    return '<ol class="ai-steps">' + items.map((t, i)=>`<li><span class="ai-n">${i + 1}</span><span>${t}</span></li>`).join("") + "</ol>";
  }
  const shareIcon = '<span class="ai-ico" aria-label="共有">'
    + '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v10h12V11h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></span>';
  const plusIcon = '<span class="ai-ico" aria-label="追加"><svg viewBox="0 0 24 24" width="16" height="16"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>';
  /* v1.2.130：iPhone・Androidの画面にも「開く」ボタン。アプリの中（LINEなど）から押しても、ふつうのブラウザで開くようにします
       ・Android … Chromeで開く（intent:// のしくみ）
       ・iPhone  … LINEの中なら openExternalBrowser=1、ほかのアプリやChromeの中なら Safari で開く（x-safari-https://） */
  function openBtn(dev){
    let u = C.pcUrl || C.open || "./index.html";
    try{ u = new URL(u, location.href).href; }catch(e){}
    let href = u, attr = ' target="_blank" rel="noopener"';
    if(dev === "android" && isAndroid && isInApp){
      const m = u.match(/^https?:\/\/(.*)$/);
      if(m) { href = "intent://" + m[1] + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(u) + ";end"; attr = ""; }
    }
    if(dev === "ios" && isIOS && !isIOSSafari){
      if(isLINE) href = u + (u.indexOf("?") >= 0 ? "&" : "?") + "openExternalBrowser=1";
      else href = u.replace(/^https:\/\//, "x-safari-https://").replace(/^http:\/\//, "x-safari-http://");
      attr = "";
    }
    return `<a class="ai-big ai-open" href="${esc(href)}"${attr}>🔗 ${esc(C.name)}をブラウザで開く</a>`
      + `<p class="ai-small">${dev === "ios" ? "Safari" : "Chrome"}などの、ふつうのブラウザで開きます。目の前にいない方には、このボタンを押してもらいます。</p>`;
  }
  const qrBlock = (lead)=>`<div class="ai-qr"><div id="aiQr"></div><p>${lead}</p></div>`;
  /* v1.2.253：自分のスマホのふつうのブラウザ（iPhoneのSafari・AndroidのChromeなど）で開いたときは、
     自分が置くための手順をいちばん上に出し、「ブラウザで開く」ボタンとQRコードは下の「ほかの方に教えるとき」にまとめます。
     LINEなどのアプリの中で開いたときと、ほかの端末のタブを見ているときは、今までどおりボタンとQRが上です */
  const tellBlock = (dev)=> '<p class="ai-lead ai-tell"><b>ほかの方に教えるとき</b></p>' + openBtn(dev) + qrBlock(qrLead);
  /* v1.2.131：どの端末のタブでも「ブラウザで開く」→「QRコード」→「その端末での置き方」の順に出します
     （目の前の人にはQRを読んでもらう／目の前にいない人には開くボタンを押してもらう） */
  const qrLead = "目の前の方には、このQRコードをスマホのカメラで読みとってもらうと、このページが開きます";
  const stepsAndroid = '<p class="ai-lead">Androidでのホーム画面への置き方（Chrome）</p>'
    + stepList(["右上の <b>︙</b>（点が3つ）を押す",
                "「<b>ホーム画面に追加</b>」または「<b>アプリをインストール</b>」を押す",
                "「<b>インストール</b>」（または「追加」）を押す"]);
  const stepsIOS26 = stepList(["画面の右下の「<b>・・・</b>」を押す",
                    `「<b>共有</b>」${shareIcon} を押す`,
                    "「<b>その他</b>」を押す",
                    `「<b>ホーム画面に追加</b>」${plusIcon} を押す<br><span class="ai-small">見つからないときは、上にずらしてください</span>`,
                    "右上の「<b>追加</b>」を押す"]);
  const stepsIOS18 = stepList([`画面の下の ${shareIcon}（共有）を押す<br><span class="ai-small">見当たらないときは「<b>…</b>」→「<b>共有</b>」</span>`,
                    `下にずらして「<b>ホーム画面に追加</b>」${plusIcon} を押す`,
                    "右上の「<b>追加</b>」を押す"]);

  function panelAndroid(){
    const top = openBtn("android") + qrBlock(qrLead);
    if(!isAndroid) return top + stepsAndroid;
    if(isInApp) return top + stepsAndroid;   /* LINEなどの中：先にふつうのブラウザで開き直していただくので、ボタンが上 */
    const tell = tellBlock("android");      /* v1.2.253：自分のスマホなので、手順が上・教えるためのボタンとQRは下 */
    if(installed){
      return `<div class="ai-done">✅ ホーム画面に「${esc(C.name)}」のアイコンができました</div>`
        + '<p class="ai-lead">これからは、ホーム画面のアイコンを押すだけで開けます。</p>' + tell;
    }
    if(deferred){
      return `<button class="ai-big" id="aiInstall">📲 ホーム画面に追加する</button>`
        + '<p class="ai-lead">押すと「インストールしますか？」と出ます。<br>「<b>インストール</b>」を押すと、ホーム画面にアイコンができます。</p>'
        + stepsAndroid + tell;
    }
    return stepsAndroid + '<p class="ai-small">すでに追加ずみのときは、ホーム画面のアイコンから開けます。</p>' + tell;
  }

  /* v1.2.140：Safariのボタンを指す「⬇」は、ホーム画面のアイコンから開いているとき（Safariのボタンがない）は出しません */
  const arrowIf = (h)=> isStandalone ? "" : h;
  function panelIOS(){
    const top = openBtn("ios") + qrBlock(qrLead);
    if(!isIOS){
      /* iPhone以外で見ているとき：iOS 26 と iOS 18まで の両方を出します */
      return top + '<p class="ai-lead">iPhoneでのホーム画面への置き方（Safari）<br><b>iOS 26</b>の場合</p>' + stepsIOS26
        + '<p class="ai-lead"><b>iOS 18まで</b>の場合</p>' + stepsIOS18;
    }
    iosPrepare();
    if(isInApp){
      return top + '<p class="ai-lead">いまはアプリの中のブラウザで開いています。<br><b>Safari</b>で開き直してください。</p>'
        + stepList(["右上（または右下）の <b>…</b> や <b>⋯</b> を押す",
                    "「<b>Safariで開く</b>」（または「ブラウザで開く」）を押す"])
        + '<button class="ai-sub" id="aiCopy">このページのアドレスをコピーする</button>';
    }
    if(isIOSChrome){
      return top + '<p class="ai-lead">iPhoneのChromeでのホーム画面への置き方</p>'
        + stepList([`アドレスの右の ${shareIcon}（共有）を押す`,
                    `下にずらして「<b>ホーム画面に追加</b>」${plusIcon} を押す`,
                    "右上の「<b>追加</b>」を押す"]);
    }
    if(isIOS26){
      /* iOS 26 のSafari：右下の「・・・」→「共有」→「その他」→「ホーム画面に追加」→「追加」 */
      return '<p class="ai-lead">iPhoneは、画面の右下のボタンから追加します。</p>' + stepsIOS26 + tellBlock("ios")   /* v1.2.253：手順が上 */
        + arrowIf('<div class="ai-arrow ai-arrow-r" aria-hidden="true">⬇︎</div>');
    }
    /* iOS 18 までのSafari */
    return '<p class="ai-lead">iPhoneは、画面の下のボタンから追加します。</p>' + stepsIOS18 + tellBlock("ios")   /* v1.2.253：手順が上 */
      + arrowIf('<div class="ai-arrow" aria-hidden="true">⬇︎</div>');
  }

  function panelPC(){
    const ext = /^https?:/i.test(C.pcUrl || "");
    return `<a class="ai-big" href="${esc(C.pcUrl || C.open)}"${ext ? ' target="_blank" rel="noopener"' : ""}>🔗 ${esc(C.name)}を開く</a>`
      + (deferred && !isAndroid && !isIOS ? '<button class="ai-sub" id="aiInstall">💻 パソコンにもアプリとして置く</button>' : "")
      + qrBlock(qrLead);
  }

  function askOpen(a){
    const old = $("aiAsk"); if(old) old.remove();
    const d = document.createElement("div");
    d.className = "ai-ask"; d.id = "aiAsk";
    const tg = a.getAttribute("target") ? ' target="_blank" rel="noopener"' : "";
    /* v1.2.138：文を「〜もどることなどがあります／ホーム画面に置いてあることを確認したうえで」に。v1.2.137：短く。すでに置いてある方は、開くとトップページにもどることがある、とだけお伝えします */
    d.innerHTML = '<div class="ai-ask-box" role="dialog" aria-modal="true">'
      + `<p class="ai-ask-m">すでにホーム画面に置いてある方は、<br>トップページにもどることなどがあります。<br>そのときは、ホーム画面に置いてあることを<br>確認したうえで、<b>「できた」</b>を押してください。</p>`
      + `<a class="ai-ask-back" id="aiAskGo" href="${esc(a.getAttribute("href"))}"${tg}>ブラウザで開く</a>`
      + '<button type="button" class="ai-ask-x" id="aiAskX">とじる</button></div>';
    document.body.appendChild(d);
    const close = ()=>d.remove();
    $("aiAskX").addEventListener("click", close);
    $("aiAskGo").addEventListener("click", ()=>setTimeout(close, 300));
    d.addEventListener("click", (e)=>{ if(e.target === d) close(); });
  }

  function draw(){
    document.querySelectorAll(".ai-tab").forEach(b=>{
      b.classList.toggle("on", b.dataset.t === tab);
      b.setAttribute("aria-selected", b.dataset.t === tab ? "true" : "false");
    });
    const p = $("aiPanel");
    if(!p) return;
    p.innerHTML = tab === "android" ? panelAndroid() : tab === "ios" ? panelIOS() : panelPC();
    document.body.classList.toggle("ai-arrow-on", !!p.querySelector(".ai-arrow"));
    const ib = $("aiInstall"); if(ib) ib.addEventListener("click", install);
    /* v1.2.136：「ブラウザで開く」を押したら、LINKサポートでもLINKポータルでも同じ確認を出します
         （置けているかどうかは見分けません。すでにアイコンがある方は、はじめの一歩へもどって「できた」を押していただきます） */
    const ob = p.querySelector("a.ai-open"); if(ob) ob.addEventListener("click", (e)=>{ e.preventDefault(); askOpen(ob); });
    const cb = $("aiCopy"); if(cb) cb.addEventListener("click", ()=>{
      const u = here.replace(/[?&]openExternalBrowser=1/, "");   /* この案内ページのアドレス */
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(()=>{ cb.textContent = "✅ コピーしました。Safariに貼りつけてください"; })
        .catch(()=>{ cb.textContent = u; });
    });
    if($("aiQr")) qr("aiQr", here.replace(/[?&]openExternalBrowser=1/, ""));
  }

  /* 画面の組み立て */
  function shell(){
    const root = $("aiRoot");
    if(!root) return;
    root.innerHTML = '<h1 class="ai-title">活動に役立つツールを2つ<br>ホーム画面に置きましょう</h1>'
      + '<div class="ai-line" id="aiLineNote" hidden>LINEで開いたときは、ブラウザに切りかえて開きます</div>'
      + '<div class="ai-tools">' + TOOLS.map((t, i)=>{
          const on = t.key === C.tool;
          return `<a class="ai-tool${on ? " on" : ""}" data-k="${t.key}" href="${on ? "#" : base + t.page}"${on ? ' aria-current="page"' : ""}>`
            + `<span class="ai-no">${i + 1}</span><img src="${base + t.icon}" alt=""><span class="ai-tn">${t.label}</span></a>`;
        }).join("") + "</div>"
      + '<p class="ai-q">お使いの端末をえらんでください</p>'
      + '<div class="ai-tabs" role="tablist">'
      + '<button class="ai-tab" data-t="android" role="tab"><span class="ai-e">🤖</span>Android</button>'
      + '<button class="ai-tab" data-t="ios" role="tab"><span class="ai-e">🍎</span>iPhone</button>'
      + '<button class="ai-tab" data-t="pc" role="tab"><span class="ai-e">💻</span>パソコン</button></div>'
      + '<div class="ai-panel" id="aiPanel" role="tabpanel"></div>'
      + `<a class="ai-next" id="aiNext" href="${base + other.page}">${other.key === "portal" ? "次は" : ""}${otherName}も、ホーム画面に置きましょう →</a>`;
    /* もう一方の画面へ移るときは、えらんでいる端末を持っていきます */
    const go = (e)=>{
      const a = e.currentTarget;
      if(a.classList.contains("on")){ e.preventDefault(); return; }
      e.preventDefault();
      location.href = base + other.page + "?d=" + tab;
    };
    root.querySelectorAll(".ai-tool:not(.on)").forEach(a=>a.addEventListener("click", go));
    $("aiNext").addEventListener("click", go);
    root.querySelector(".ai-tool.on").addEventListener("click", e=>e.preventDefault());
  }

  function start(){
    shell();
    /* この端末の印 */
    const mine = isIOS ? "ios" : isAndroid ? "android" : "pc";
    document.querySelectorAll(".ai-tab").forEach(b=>{
      if(b.dataset.t === mine){ const s = document.createElement("span"); s.className = "ai-me"; s.textContent = "この端末"; b.appendChild(s); }
      b.addEventListener("click", ()=>{ tab = b.dataset.t; draw(); });
    });
    if(isLINE) { const n = $("aiLineNote"); if(n) n.hidden = false; }
    draw();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  /* 確かめるとき用 */
  window.skyAppInstall = { state: ()=>({ tab, isIOS, isAndroid, isLINE, isInApp, isIOSSafari, isIOSChrome, deferred: !!deferred, installed, waited }) };
})();
