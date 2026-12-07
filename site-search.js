/* ================================================================
   サイト内さがし（トップページ）
   ----------------------------------------------------------------
   ・トップの丸（TREE）をそのまま材料にします。丸を足せば、さがす対象にも自動で入ります
   ・まだ登録・ログインしていない方には、さがす窓を出しません（ログイン後のページを見せないため）
   ・いまの権限で開けない丸は、グレーのボタンで出して、押すと理由をお知らせします
   ・「別名」（言いかえ）は ALIASES に足せば増やせます
   ・窓の置き場所：画面の下の固定バー（?find=top でヘッダーの真下）
   ・結果は、丸いボタンが円状にひろがって並びます（押すとそのページへ）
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
    [/SASAEAI/i, "ささえあい 支え合い 支えあい マッチング マッチングサイト プロフィール 掲載"],
    [/LINK-?BASE/i, "リンクベース リンクベースサイト 事業掲載 事業 ビジネス掲載"],
    [/マネジメントルーム/, "管理 名簿 会員管理"],
    [/オープンチャット|地域コミュニティ|サークル/, "オプチャ チャット 地域"],
    [/紹介/, "紹介URL 紹介用"],
    [/PRチャット/, "ぴーあーる 告知 宣伝"],
    [/やりたいこと/, "やりたい 夢 自己PR"],
    [/動画視聴会/, "どうが 動画"],
    [/新しい仲間/, "新規 入会 最初のメッセージ"]
  ];
  const clean = (t)=>String(t == null ? "" : t).replace(/\s+/g, "");
  /* 書き方のゆれをそろえる辞書（ひらがな・カタカナ・漢字・英語を、ひとつの形に）
     さがす言葉・丸の名前・言いかえの、どれにも同じようにかけるので、どの書き方でも同じものに当たります。
     ※ 長音（ー）やハイフンは先に取りのぞいた形で書きます（例：リンクベース → りんくべす） */
  const CANON = [
    [/(支え|ささえ)(合い|あい|合|あ)/g, "sasaeai"],
    [/りんく/g, "link"],
    [/link(べす|べいす|ばす|ベース)/g, "linkbase"],
    [/(いんふぉめしよん|いんふぉめいしよん|いんふぉ)/g, "information"],
    [/すかいあく/g, "skyarc"],
    [/(1st|ふぁすと)/g, "first"],
    [/(びとれ|びいとれ)/g, "bとれ"],
    [/ぷろふぃる|ぷろふいる|ぷろふいいる/g, "profile"],
    [/まつちんぐ|まっちんぐ/g, "matching"],
    [/まるしぇ/g, "marche"],
    [/かれんだ/g, "calendar"],
    [/ぽたる/g, "portal"],
    [/さぽた/g, "supporter"],
    [/さぽと/g, "support"]
  ];
  const norm = (t)=>{
    let x = String(t == null ? "" : t);
    try{ x = x.normalize("NFKC"); }catch(e){}
    x = x.toLowerCase().replace(/[ァ-ヶ]/g, c=>String.fromCharCode(c.charCodeAt(0) - 0x60));
    x = x.replace(/[\s　ー・\-_\/()（）「」『』!！?？]/g, "");
    CANON.forEach(r=>{ x = x.replace(r[0], r[1]); });
    return x;
  };
  /* さがす言葉の終わりについた、よぶんな言葉（「〜サイト」「〜のページ」「〜について」…）を外した形 */
  const FILLER = /(のぺじ|ぺじ|さいと|がめん|じようほう|について|をみたい|をみせて|をひらいて|をおしえて|おしえて|おしえてください|おねがいします|おねがい|はどこ|どこですか|どこ|ください|です)$/;
  const trimFiller = (t)=>{ let x = t, y; do{ y = x; x = x.replace(FILLER, ""); }while(x !== y && x); return x; };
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
            nName: norm(name), nAlias: norm(alias), nCrumb: norm(crumb),
            aWords: alias.split(/\s+/).map(norm).filter(w=>w.length >= (/^[\x00-\x7f]+$/.test(w) ? 4 : 3)) });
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
      if(x.lockAfter && !flowDone(x.lockAfter)){ e.lockNeed = "step"; return "先の「" + clean(flowPageItem(x.lockAfter).nm.replace(/\n/g, "")) + "」を進めると開きます"; }
      if(!ok(x)){
        const n = String(x.need || ""); e.lockNeed = n;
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
  function search(q, joined){
    if(!ALL) ALL = build();
    const toks = String(q || "").split(/[\s　]+/).map(norm).filter(Boolean);
    if(!toks.length) return [];
    const seen = {}, hits = [];
    ALL.forEach(e=>{
      let score = 0, all = true;
      toks.forEach(t=>{
        const cands = [t]; const tt = trimFiller(t); if(tt && tt !== t) cands.push(tt);
        let sc = 0;
        for(const c of cands){
          if(e.nName.indexOf(c) >= 0) sc = Math.max(sc, 3);
          else if(e.nAlias.indexOf(c) >= 0) sc = Math.max(sc, 2);
          else if(e.nCrumb.indexOf(c) >= 0) sc = Math.max(sc, 1);
        }
        /* 逆向き：さがす言葉の中に、丸の名前や言いかえが入っているとき（例：「リンクベースサイト」の中の「リンクベース」） */
        if(!sc){
          if(e.nName.length >= 3 && t.indexOf(e.nName) >= 0) sc = 3;
          else if(e.aWords.some(w=>t.indexOf(w) >= 0)) sc = 2;
        }
        if(sc) score += sc; else all = false;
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
    /* 空白で分かれて聞きとられたとき（例：「さ さえあい」）は、くっつけて、もう一度さがします */
    if(!hits.length && !joined && toks.length > 1) return search(String(q).replace(/[\s　]+/g, ""), true);
    return hits;
  }

  /* ---------- 開けない丸を押したとき：だれが見られるかと、なり方 ---------- */
  function lockPopup(h){
    const nm = h.e.name, n = h.e.lockNeed || "";
    if(n === "sup"){
      openNote({ title: "🔒 サポーター以上の方が見られます",
        html: '<p>「<b>' + esc(nm) + '</b>」は、サポーター以上の方が見られる場所です。</p>'
          + '<p><b>サポーターになるには</b><br>アップのクリエの方（または初期サポートライン・上のサポーターの方）に、<b>「サポーターやりたいです」</b>と伝えるだけでOKです。確認がすむと、トップに「サポーターの部屋」が開きます。</p>'
          + '<p>くわしくは、下のボタンから見られます。</p>',
        btn: "🐣 サポーターとは・なり方を見る", same: true }, "first-support/to-supporter.html");
    }else if(n === "crie"){
      openNote({ title: "🔒 クリエ（クリエイターズ）以上の方が見られます",
        html: '<p>「<b>' + esc(nm) + '</b>」は、クリエ（クリエイターズ）以上の方が見られる場所です。</p>'
          + '<p><b>クリエイターズになるには</b><br>次の方が、クリエイターズになれます。</p>'
          + '<p>・リンクの<b>直紹介が5人以上</b>いる方<br>・<b>クリエイターズになるための面談</b>をクリアしている方<br>・<b>クリエイターズスクール</b>（AKIさんの学び）を、しっかり受ける覚悟ができている方</p>',
        noGo: true }, "");
    }else if(n === "adv"){
      openNote({ title: "🔒 アドバンス以上の方が見られます",
        html: '<p>「<b>' + esc(nm) + '</b>」は、アドバンス以上の権限がある方が見られる場所です。</p>', noGo: true }, "");
    }else if(n === "cal"){
      openNote({ title: "🔒 権限のある方が見られます",
        html: '<p>「<b>' + esc(nm) + '</b>」は、予定のかぶりチェックなどの権限がある方（アドバンス以上、または部門に入っている方）が見られる場所です。</p>', noGo: true }, "");
    }else{
      openNote({ title: "🔒 まだ開けません",
        html: '<p>「<b>' + esc(nm) + '</b>」は、' + esc(h.why) + '。</p>', noGo: true }, "");
    }
  }

  /* ---------- そこへ行く ---------- */
  function go(h){
    const e = h.e;
    if(h.why){ lockPopup(h); return; }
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
  const mode = /[?&]find=top\b/.test(location.search) ? "top" : "bottom";
  const SVG_SEARCH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
  const SVG_MIC = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>';
  const SVG_OK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const SVG_X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const css = document.createElement("style");
  css.textContent = ''
    + '.sfind{position:relative;margin:12px 0 4px;z-index:900;}'
    + '.sfind .sf-box{display:flex;align-items:center;gap:6px;background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:4px 6px 4px 14px;box-shadow:var(--shadow);}'
    + '.sfind .sf-box:focus-within{border-color:var(--deep);}'
    + '.sfind .sf-ic{display:grid;place-items:center;color:var(--sub);}'
    + '.sfind input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--ink);padding:8px 2px;-webkit-appearance:none;appearance:none;}'
    + '.sfind input::-webkit-search-cancel-button,.sfind input::-webkit-search-decoration{-webkit-appearance:none;display:none;}'
    + '.sfind .sf-b{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:transparent;color:var(--sub);cursor:pointer;display:grid;place-items:center;}'
    + '.sfind .sf-b:hover{background:var(--mist);}'
    + '.sfind .sf-b.on{background:#FF5252;color:#fff;animation:sfPulse 1.1s ease-in-out infinite;}'
    + '.sfind .sf-ok{background:var(--deep);color:#fff;}.sfind .sf-ok:hover{background:var(--deep);}'
    + '.sfind.sf-listen .sf-box{border-color:#FF5252;box-shadow:0 0 0 4px rgba(255,82,82,.18),var(--shadow);}'
    + '@keyframes sfPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,82,82,.45)}50%{box-shadow:0 0 0 8px rgba(255,82,82,0)}}'
    /* 結果：画面いっぱいに、丸が円状にひろがります */
    + '.sf-panel{position:fixed;left:0;right:0;top:0;z-index:880;background:rgba(252,251,255,.93);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:hidden;}'
    + '.sf-panel .sf-cnt{position:absolute;left:0;right:0;top:calc(14px + env(safe-area-inset-top));padding:0 84px 0 20px;text-align:left;font-size:12.5px;color:var(--sub);line-height:1.5;}'
    + '.sf-panel .sf-none{position:absolute;left:24px;right:24px;top:50%;transform:translateY(-50%);text-align:center;font-size:14px;color:var(--sub);line-height:1.8;}'
    + '.sf-bub{position:absolute;width:100px;margin-left:-50px;margin-top:-34px;border:0;background:none;padding:0;font:inherit;color:var(--ink);cursor:pointer;text-align:center;'
    + 'transform:translate(var(--dx),var(--dy)) scale(.15);opacity:0;transition:transform .62s cubic-bezier(.34,1.45,.5,1),opacity .3s ease;transition-delay:var(--d);}'
    + '.sf-bub.in{transform:translate(0,0) scale(1);opacity:1;}'
    + '.sf-bub .ball{display:grid;place-items:center;width:68px;height:68px;margin:0 auto;border-radius:50%;background:#fff;border:3px solid var(--c,#9A93B0);box-shadow:var(--shadow);font-size:29px;line-height:1;position:relative;}'
    + '.sf-bub .nm{display:block;margin-top:5px;font-size:11.5px;font-weight:700;line-height:1.3;word-break:break-all;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 0 6px #fff,0 0 6px #fff;}'
    + '.sf-bub.lock .ball{background:#EEEEF2;border-color:#C9C7D2;filter:grayscale(1);opacity:.75;}'
    + '.sf-bub.lock .nm{color:#8C8998;}'
    + '.sf-bub .lk{position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:12px;box-shadow:0 1px 4px rgba(0,0,0,.2);filter:none;}'
    + '.sf-bub:active .ball{transform:scale(.94);}'
    + 'body.sf-bottom .wrap{padding-bottom:96px;}'
    + 'body.sf-bottom .sfind{position:fixed;left:0;right:0;bottom:0;margin:0 auto;padding:10px 16px calc(10px + env(safe-area-inset-bottom));max-width:520px;background:linear-gradient(to top,var(--paper) 70%,rgba(252,251,255,0));}'
    + '.toast{z-index:1000;}body.sf-bottom .toast{bottom:calc(92px + env(safe-area-inset-bottom));}'
    + '@media (prefers-reduced-motion:reduce){.sf-bub{transition:none;}}';
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "sfind"; box.id = "sfind"; box.hidden = true;
  box.innerHTML = '<div class="sf-box"><span class="sf-ic">' + SVG_SEARCH + '</span>'
    + '<input id="sfIn" type="search" enterkeyhint="search" autocomplete="off" placeholder="さがす（例：マルシェ・カレンダー）" aria-label="このサイトの中をさがす">'
    + '<button type="button" class="sf-b" id="sfX" aria-label="消す" hidden>' + SVG_X + '</button>'
    + '<button type="button" class="sf-b" id="sfMic" aria-label="声でさがす" hidden>' + SVG_MIC + '</button>'
    + '<button type="button" class="sf-b" id="sfNo" aria-label="やめる" hidden>' + SVG_X + '</button>'
    + '<button type="button" class="sf-b sf-ok" id="sfOk" aria-label="これでさがす" hidden>' + SVG_OK + '</button></div>';
  const panel = document.createElement("div");
  panel.className = "sf-panel"; panel.id = "sfPanel"; panel.hidden = true;
  document.body.appendChild(panel);
  const top = document.querySelector(".top");
  if(mode === "bottom"){ document.body.classList.add("sf-bottom"); document.body.appendChild(box); }
  else if(top && top.parentNode) top.parentNode.insertBefore(box, top.nextSibling);
  else return;

  const inp = box.querySelector("#sfIn"), xb = box.querySelector("#sfX"), mic = box.querySelector("#sfMic");
  let hits = [], more = false, lastKey = "", timer = 0;

  /* 丸を置く場所（円状。多いときは外側にもう1周） */
  /* 丸どうしが重ならないように、少しずつずらします */
  function relax(pts, W, H){
    const minX = 106, minY = 124, lx = 54, hx = W - 54, ly = 70, hy = H - 84;
    for(let it=0; it<80; it++){
      let moved = false;
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
        const dx = pts[j][0]-pts[i][0], dy = pts[j][1]-pts[i][1];
        const ox = minX - Math.abs(dx), oy = minY - Math.abs(dy);
        if(ox > 0 && oy > 0){
          moved = true;
          if(ox/minX < oy/minY){ const m = (dx >= 0 ? 1 : -1) * ox/2; pts[i][0] -= m; pts[j][0] += m; }
          else{ const m = (dy >= 0 ? 1 : -1) * oy/2; pts[i][1] -= m; pts[j][1] += m; }
        }
      }
      pts.forEach(q=>{ q[0] = Math.max(lx, Math.min(hx, q[0])); q[1] = Math.max(ly, Math.min(hy, q[1])); });
      if(!moved) break;
    }
    return pts;
  }
  function spots(n, W, H){
    return relax(ringSpots(n, W, H), W, H);
  }
  function ringSpots(n, W, H){
    const cx = W/2, cy = H/2 + 6, out = [];
    const rx1 = Math.min(W/2 - 52, 112), ry1 = Math.min(H/2 - 70, 132);
    if(n === 1) return [[cx, cy]];
    if(n === 2) return [[cx - rx1*.75, cy], [cx + rx1*.75, cy]];
    if(n <= 6){
      for(let i=0;i<n;i++){ const a = -Math.PI/2 + i*2*Math.PI/n; out.push([cx + Math.cos(a)*rx1, cy + Math.sin(a)*ry1]); }
      return out;
    }
    const n1 = Math.round(n*.4), n2 = n - n1;
    const ix = rx1*.7, iy = ry1*.75, ox = Math.min(W/2 - 54, 150), oy = Math.min(H/2 - 62, 215);
    for(let i=0;i<n1;i++){ const a = -Math.PI/4 + i*2*Math.PI/n1; out.push([cx + Math.cos(a)*ix, cy + Math.sin(a)*iy]); }
    for(let i=0;i<n2;i++){ const a = -Math.PI/2 + Math.PI/n2 + i*2*Math.PI/n2; out.push([cx + Math.cos(a)*ox, cy + Math.sin(a)*oy]); }
    return out;
  }
  function layoutPanel(){
    const vv = window.visualViewport;
    const off = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
    if(mode === "bottom") box.style.bottom = off + "px";
    const r = box.getBoundingClientRect();
    panel.style.bottom = Math.max(0, window.innerHeight - r.top) + "px";
    if(vv) panel.style.top = vv.offsetTop + "px";
  }
  function render(force){
    const q = inp.value.trim();
    xb.hidden = !q;
    if(!q){ closePanel(); lastKey = ""; return; }
    const all = search(q); more = all.length > 10; hits = all.slice(0, 10);
    const key = q + "|" + hits.map(h=>h.e.name).join(",");
    if(!force && key === lastKey && !panel.hidden) return;
    lastKey = key;
    layoutPanel();
    panel.hidden = false;
    const W = panel.clientWidth, H = panel.clientHeight;
    if(!hits.length){
      panel.innerHTML = '<div class="sf-none">見つかりませんでした。<br>ほかの言葉（例：「予定」「サポーター」）でも試してみてください。</div>';
      return;
    }
    const pos = spots(hits.length, W, H), ox = W/2, oy = H - 8;
    panel.innerHTML = '<div class="sf-cnt">' + (more ? '上の10件です。言葉を足すと、しぼれます' : hits.length + '件 見つかりました') + '</div>' + hits.map((h,i)=>{
      const col = (typeof C !== "undefined" && C[h.e.it.g]) || "#9A93B0";
      return '<button type="button" class="sf-bub' + (h.why ? " lock" : "") + '" data-i="' + i + '" style="left:' + pos[i][0].toFixed(1) + 'px;top:' + pos[i][1].toFixed(1) + 'px;--c:' + col
        + ';--dx:' + (ox - pos[i][0]).toFixed(1) + 'px;--dy:' + (oy - pos[i][1]).toFixed(1) + 'px;--d:' + (i*55) + 'ms" aria-label="' + esc(h.e.name + (h.why ? "（" + h.why + "）" : "")) + '">'
        + '<span class="ball">' + esc(h.e.it.ic || "•") + (h.why ? '<span class="lk">🔒</span>' : "") + '</span><span class="nm">' + esc(h.e.name) + '</span></button>';
    }).join("");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ panel.querySelectorAll(".sf-bub").forEach(b=>b.classList.add("in")); }));
  }
  function closePanel(){ panel.hidden = true; panel.innerHTML = ""; lastKey = ""; }
  function later(){ clearTimeout(timer); timer = setTimeout(()=>render(false), 230); }
  inp.addEventListener("input", later);
  inp.addEventListener("focus", ()=>{ if(inp.value.trim()) render(true); });
  inp.addEventListener("keydown", ev=>{ if(ev.key === "Enter"){ clearTimeout(timer); render(false); inp.blur(); } if(ev.key === "Escape"){ closePanel(); inp.blur(); } });
  xb.addEventListener("click", ()=>{ inp.value = ""; render(); inp.focus(); });
  panel.addEventListener("click", ev=>{
    const b = ev.target.closest(".sf-bub");
    if(!b){ closePanel(); inp.blur(); return; }   /* 丸のないところを押したら、とじます */
    const h = hits[Number(b.dataset.i)]; if(!h) return;
    if(!h.why){ inp.value = ""; xb.hidden = true; closePanel(); inp.blur(); }
    go(h);
  });
  if(window.visualViewport){ const f = ()=>{ if(!box.hidden){ layoutPanel(); } }; visualViewport.addEventListener("resize", f); visualViewport.addEventListener("scroll", f); }
  window.addEventListener("resize", ()=>{ if(!panel.hidden) render(true); });

  /* 音声入力（対応していない端末では、マイクを出しません）
     話しおわったら、✓（これでさがす）か ✕（やめる）を押します。✓ を押すまでは、さがしません */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const okb = box.querySelector("#sfOk"), nob = box.querySelector("#sfNo");
  if(SR){
    mic.hidden = false;
    let rec = null, before = "", pending = false;
    function voiceUi(on){
      pending = on;
      okb.hidden = nob.hidden = !on;
      mic.hidden = on;
      xb.hidden = on || !inp.value.trim();
      mic.classList.toggle("on", on);
      box.classList.toggle("sf-listen", on);
      inp.placeholder = on ? "お話しください…" : "さがす（例：マルシェ・カレンダー）";
    }
    function stopRec(){ if(rec){ try{ rec.abort(); }catch(e){} rec = null; } }
    mic.addEventListener("click", ()=>{
      try{
        before = inp.value; closePanel();
        rec = new SR(); rec.lang = "ja-JP"; rec.interimResults = true; rec.maxAlternatives = 1;
        rec.onresult = ev=>{ let t = ""; for(let i=0;i<ev.results.length;i++) t += ev.results[i][0].transcript; inp.value = t.replace(/[。、.,]/g, ""); };
        rec.onerror = ev=>{ if(ev && (ev.error === "not-allowed" || ev.error === "service-not-allowed")){ stopRec(); voiceUi(false); inp.value = before; showToast("マイクが使えませんでした（マイクの許可をご確認ください）"); } };
        rec.onend = ()=>{ rec = null; };   /* 話しおわっても、✓ か ✕ を押すまで、そのままにします */
        inp.value = ""; voiceUi(true);
        rec.start();
      }catch(e){ rec = null; voiceUi(false); inp.value = before; showToast("この端末では、声での入力が使えないようです"); }
    });
    okb.addEventListener("click", ()=>{ stopRec(); voiceUi(false); if(inp.value.trim()) render(true); else showToast("声が聞きとれませんでした。もう一度お試しください"); });
    nob.addEventListener("click", ()=>{ stopRec(); voiceUi(false); inp.value = before; xb.hidden = !inp.value.trim(); });
    inp.addEventListener("input", ()=>{ if(pending){ stopRec(); voiceUi(false); } });   /* 手で打ちはじめたら、ふつうの入力にもどります */
    inp.addEventListener("focus", ()=>{ if(pending){ /* 声のあいだは、さがしません */ } });
  }

  /* ログインしている方にだけ出します */
  function sync(){
    const on = !!(typeof me !== "undefined" && me);
    if(box.hidden === on){ box.hidden = !on; if(!on){ closePanel(); inp.value = ""; } }
  }
  sync(); setInterval(sync, 1200);
  /* ほかのページの下の検索バーから来たとき（?sq=ことば）：そのことばで、そのままさがします */
  (function(){
    var m = location.search.match(/[?&]sq=([^&]*)/); if(!m) return;
    var q = ""; try{ q = decodeURIComponent(m[1].replace(/\+/g, " ")); }catch(e){}
    try{ history.replaceState(null, "", location.pathname + location.hash); }catch(e){}
    if(!q.trim()) return;
    let n = 0;
    (function w(){
      if(box.hidden){ if(++n < 20) setTimeout(w, 200); return; }
      inp.value = q; xb.hidden = false; render(true);
    })();
  })();
  window.skyFindSite = { search: search, build: build };   /* 点検用 */
})();
