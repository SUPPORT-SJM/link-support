/* ================================================================
   サイト内さがし（トップページ）
   ----------------------------------------------------------------
   ・トップの丸（TREE）をそのまま材料にします。丸を足せば、さがす対象にも自動で入ります
   ・まだ登録・ログインしていない方には、さがす窓を出しません（ログイン後のページを見せないため）
   ・いまの権限で開けない丸は、グレーのボタンで出して、押すと理由をお知らせします
   ・「別名」（言いかえ）は ALIASES に足せば増やせます
   ・窓の置き場所：ふだんはヘッダーの真下。?find=bottom で下の固定バー（見くらべ用）
   ・音声入力：マイクのボタン（この端末のブラウザが対応しているときだけ出ます）
================================================================ */
(function(){
  "use strict";

  /* 別名：[丸の名前にあてはまる正規表現, 言いかえの言葉（空白で区切る）] */
  const ALIASES = [
    [/クリエの部屋/, "クリエイター クリエイターズ くりえ クリエ"],
    [/クリエ以上/, "クリエイター クリエイターズ くりえ"],
    [/カレンダー/, "予定 スケジュール かぶり 日程 かれんだー"],
    [/各種スケジュール/, "予定 イベント 日程 カレンダー"],
    [/公式公認/, "イベント 予定 スケジュール"],
    [/マルシェ/, "物販 出店 まるしぇ 市場"],
    [/サポーター/, "支援 さぽーたー"],
    [/ユーザー\s*サポート会/, "サポート会 ゆーざー"],
    [/グルコン/, "グループコンサル ぐるこん"],
    [/LINK\s*information/i, "インフォメーション 公式ライン 公式LINE リッチメニュー"],
    [/アカウント/, "ログイン 会員番号 パスコード 紹介コード プロフィール"],
    [/便利な\s*情報/, "べんり 便利"],
    [/スキルアッププロ/, "PRO プロ スキルアップ"],
    [/SASAEAI/i, "ささえあい 支え合い マッチング プロフィール"],
    [/LINK-?BASE/i, "リンクベース 事業掲載 事業"],
    [/マネジメントルーム/, "管理 名簿 会員管理"],
    [/オープンチャット|地域コミュニティ|サークル/, "オプチャ チャット 地域"],
    [/紹介/, "紹介URL 紹介用"],
    [/やりたいこと/, "やりたい 夢 自己PR"],
    [/動画視聴会/, "どうが 動画"],
    [/新しい仲間/, "新規 入会 最初のメッセージ"]
  ];
  const clean = (t)=>String(t == null ? "" : t).replace(/\s+/g, "");
  const norm = (t)=>{
    let x = String(t == null ? "" : t);
    try{ x = x.normalize("NFKC"); }catch(e){}
    x = x.toLowerCase().replace(/[ァ-ヶ]/g, c=>String.fromCharCode(c.charCodeAt(0) - 0x60));
    return x.replace(/[\s　ー・\-_\/()（）「」『』!！?？]/g, "");
  };
  const esc = (t)=>String(t == null ? "" : t).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* ---------- 材料づくり：TREE を、たどります ---------- */
  function build(){
    const out = [];
    function walk(list, anc, viaPick){
      (list || []).forEach(it=>{
        if(!it || typeof it !== "object" || it.back || it.join) return;
        const name = clean(String(it.nm || "").replace(/\n/g, ""));
        if(name){
          const crumb = anc.map(a=>clean(String(a.nm || "").replace(/\n/g, ""))).filter(Boolean).join(" › ");
          const alias = ALIASES.filter(a=>a[0].test(name)).map(a=>a[1]).join(" ");
          out.push({ it: it, anc: anc.slice(), viaPick: !!viaPick, name: name, crumb: crumb,
            nName: norm(name), nAlias: norm(alias), nCrumb: norm(crumb) });
        }
        if(it.kids) walk(it.kids, anc.concat([it]), viaPick);
        if(it.pickKids) walk(it.pickKids, anc.concat([it]), true);
      });
    }
    walk(window.TREE_FOR_FIND || TREE, [], false);
    return out;
  }

  /* 開けない理由（開けるときは ""） */
  function reasonOf(e){
    const chain = e.anc.concat([e.it]);
    for(const x of chain){
      if(x.need === "hashOnly") continue;
      if(x.lockAfter && !flowDone(x.lockAfter)) return "先の「" + clean(flowPageItem(x.lockAfter).nm.replace(/\n/g, "")) + "」を進めると開きます";
      if(!ok(x)){
        const n = String(x.need || "");
        if(n === "sup") return "サポーターになると使えます";
        if(n === "crie") return "クリエになると使えます";
        if(n === "adv") return "アドバンス以上の方向けです";
        if(n === "cal") return "カレンダーの権限がある方向けです";
        return "先のステップが終わると開きます";
      }
    }
    return "";
  }

  /* ---------- さがす ---------- */
  let ALL = null;
  function search(q){
    if(!ALL) ALL = build();
    const toks = String(q || "").split(/[\s　]+/).map(norm).filter(Boolean);
    if(!toks.length) return [];
    const seen = {}, hits = [];
    ALL.forEach(e=>{
      let score = 0, all = true;
      toks.forEach(t=>{
        if(e.nName.indexOf(t) >= 0) score += 3;
        else if(e.nAlias.indexOf(t) >= 0) score += 2;
        else if(e.nCrumb.indexOf(t) >= 0) score += 1;
        else all = false;
      });
      if(!all) return;
      const why = reasonOf(e);
      const key = e.name + "|" + (e.it.url || e.it.link || e.it.task || "");
      const h = { e: e, score: score, why: why, depth: e.anc.length };
      const old = seen[key];
      if(old){
        /* 同じ行き先が何か所かにあるとき：開けるものを、なければ浅いものを残します */
        const better = (!!old.why && !why) || (!!old.why === !!why && h.depth < old.depth);
        if(better){ hits[hits.indexOf(old)] = h; seen[key] = h; }
        return;
      }
      seen[key] = h; hits.push(h);
    });
    hits.sort((a,b)=> (!!a.why - !!b.why) || (b.score - a.score) || (a.depth - b.depth));
    return hits.slice(0, 14);
  }

  /* ---------- そこへ行く ---------- */
  function go(h){
    const e = h.e;
    if(h.why){ showToast(h.why); return; }
    if(e.viaPick){   /* ホームの丸には出ない（ページの中の丸）ものは、ページを直接ひらく */
      const url = linkOf(e.it);
      if(url){ if(/^https?:\/\//.test(url)) window.open(url, "_blank", "noopener"); else { saveReturn(); location.href = url; } return; }
    }
    document.getElementById("info").hidden = true;
    goTo(()=>{ path.length = 0; e.anc.forEach(a=>path.push(a)); });
    let tries = 0;
    (function wait(){
      const n = nodes.find(x=>x.it === e.it);
      if(n){ setTimeout(()=>tap(n), 350); return; }
      if(++tries < 25) setTimeout(wait, 120);
    })();
  }

  /* ---------- 画面 ---------- */
  const mode = /[?&]find=bottom\b/.test(location.search) ? "bottom" : "top";
  const css = document.createElement("style");
  css.textContent = ''
    + '.sfind{position:relative;margin:12px 0 4px;z-index:60;}'
    + '.sfind .sf-box{display:flex;align-items:center;gap:6px;background:#fff;border:2px solid var(--line);border-radius:999px;padding:4px 6px 4px 14px;box-shadow:var(--shadow);}'
    + '.sfind .sf-box:focus-within{border-color:var(--deep);}'
    + '.sfind .sf-ic{font-size:16px;opacity:.7;}'
    + '.sfind input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--ink);padding:8px 2px;}'
    + '.sfind input::-webkit-search-cancel-button,.sfind input::-webkit-search-decoration{-webkit-appearance:none;display:none;}'
    + '.sfind input{-webkit-appearance:none;appearance:none;}'
    + '.sfind .sf-b{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--mist);color:var(--deep);font-size:17px;cursor:pointer;display:grid;place-items:center;}'
    + '.sfind .sf-b.on{background:#FF5252;color:#fff;animation:sfPulse 1.1s ease-in-out infinite;}'
    + '@keyframes sfPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,82,82,.45)}50%{box-shadow:0 0 0 8px rgba(255,82,82,0)}}'
    + '.sfind .sf-panel{position:absolute;left:0;right:0;top:calc(100% + 8px);background:#fff;border-radius:18px;box-shadow:0 12px 32px rgba(60,42,110,.22);padding:8px;max-height:62vh;overflow:auto;}'
    + '.sfind .sf-r{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;background:var(--mist);border-radius:14px;padding:10px 12px;margin:0 0 6px;font:inherit;color:var(--ink);cursor:pointer;}'
    + '.sfind .sf-r .i{font-size:22px;flex:none;width:30px;text-align:center;}'
    + '.sfind .sf-r .t{flex:1;min-width:0;}'
    + '.sfind .sf-r b{display:block;font-size:14.5px;line-height:1.35;}'
    + '.sfind .sf-r small{display:block;font-size:11.5px;color:var(--sub);line-height:1.4;}'
    + '.sfind .sf-r .go{flex:none;color:var(--deep);font-weight:900;}'
    + '.sfind .sf-r.lock{background:#EEEEF2;color:#9A97A6;}'
    + '.sfind .sf-r.lock .i{filter:grayscale(1);opacity:.6;}'
    + '.sfind .sf-r.lock small{color:#8C8998;}'
    + '.sfind .sf-none{padding:14px 10px;font-size:13.5px;color:var(--sub);text-align:center;}'
    + 'body.sf-bottom .wrap{padding-bottom:96px;}'
    + 'body.sf-bottom .sfind{position:fixed;left:0;right:0;bottom:0;margin:0;padding:10px 16px calc(10px + env(safe-area-inset-bottom));max-width:520px;margin-inline:auto;background:linear-gradient(to top,var(--paper) 70%,rgba(252,251,255,0));z-index:900;}'
    + 'body.sf-bottom .sfind .sf-panel{top:auto;bottom:calc(100% - 4px);}';
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "sfind"; box.id = "sfind"; box.hidden = true;
  box.innerHTML = '<div class="sf-box"><span class="sf-ic" aria-hidden="true">🔍</span>'
    + '<input id="sfIn" type="search" enterkeyhint="search" autocomplete="off" placeholder="さがす（例：マルシェ・カレンダー）" aria-label="このサイトの中をさがす">'
    + '<button type="button" class="sf-b" id="sfX" aria-label="消す" hidden>✕</button>'
    + '<button type="button" class="sf-b" id="sfMic" aria-label="声でさがす" hidden>🎤</button></div>'
    + '<div class="sf-panel" id="sfPanel" hidden></div>';
  const top = document.querySelector(".top");
  if(mode === "bottom"){ document.body.classList.add("sf-bottom"); document.body.appendChild(box); }
  else if(top && top.parentNode) top.parentNode.insertBefore(box, top.nextSibling);
  else return;

  const inp = box.querySelector("#sfIn"), panel = box.querySelector("#sfPanel"), xb = box.querySelector("#sfX"), mic = box.querySelector("#sfMic");
  let hits = [];
  function render(){
    const q = inp.value.trim();
    xb.hidden = !q;
    if(!q){ panel.hidden = true; panel.innerHTML = ""; return; }
    hits = search(q);
    panel.innerHTML = hits.length ? hits.map((h,i)=>
      '<button type="button" class="sf-r' + (h.why ? " lock" : "") + '" data-i="' + i + '">'
      + '<span class="i">' + esc(h.e.it.ic || "•") + '</span>'
      + '<span class="t"><b>' + esc(h.e.name) + '</b><small>' + esc(h.why ? "🔒 " + h.why : (h.e.crumb || "ホーム")) + '</small></span>'
      + '<span class="go">' + (h.why ? "" : "›") + '</span></button>').join("")
      : '<div class="sf-none">見つかりませんでした。<br>ほかの言葉（例：「予定」「サポーター」）でも試してみてください。</div>';
    panel.hidden = false;
  }
  function close(){ panel.hidden = true; }
  inp.addEventListener("input", render);
  inp.addEventListener("focus", ()=>{ if(inp.value.trim()) render(); });
  xb.addEventListener("click", ()=>{ inp.value = ""; render(); inp.focus(); });
  panel.addEventListener("click", ev=>{
    const b = ev.target.closest(".sf-r"); if(!b) return;
    const h = hits[Number(b.dataset.i)]; if(!h) return;
    if(!h.why){ inp.value = ""; render(); inp.blur(); }
    go(h);
  });
  document.addEventListener("click", ev=>{ if(!box.contains(ev.target)) close(); });
  inp.addEventListener("keydown", ev=>{ if(ev.key === "Escape"){ close(); inp.blur(); } });

  /* 音声入力（対応していない端末では、マイクを出しません） */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(SR){
    mic.hidden = false;
    let rec = null;
    mic.addEventListener("click", ()=>{
      if(rec){ try{ rec.stop(); }catch(e){} return; }
      try{
        rec = new SR(); rec.lang = "ja-JP"; rec.interimResults = true; rec.maxAlternatives = 1;
        rec.onresult = ev=>{ let s = ""; for(let i=0;i<ev.results.length;i++) s += ev.results[i][0].transcript; inp.value = s.replace(/[。、.,]/g, ""); render(); };
        rec.onerror = ()=>{ showToast("マイクが使えませんでした（マイクの許可をご確認ください）"); };
        rec.onend = ()=>{ rec = null; mic.classList.remove("on"); };
        rec.start(); mic.classList.add("on");
      }catch(e){ rec = null; showToast("この端末では、声での入力が使えないようです"); }
    });
  }

  /* ログインしている方にだけ出します */
  function sync(){
    const on = !!(typeof me !== "undefined" && me);
    if(box.hidden === on){ box.hidden = !on; if(!on){ close(); inp.value = ""; } }
  }
  sync(); setInterval(sync, 1200);
  window.skyFindSite = { search: search, build: build };   /* 点検用 */
})();
