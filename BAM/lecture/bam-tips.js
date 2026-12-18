/* ================================================================
   BAMレクチャー専用の豆知識（Tips）
   ----------------------------------------------------------------
   ・サポートサイトの Tips（tips.js）の仕組みに、BAMの使い方の7つを足します
   ・画像は guide/ の見本画像を使います（このファイルと同じ場所の guide フォルダ）
   ・待ち時間のご案内（loading.js）と、BAMのTips集（tips.html）で見られます
================================================================ */
(function () {
  function im(f, cls) { return '<img class="bt-img ' + (cls || "") + '" src="guide/' + f + '?v=42" alt="">'; }
  function big(e) { return '<div class="tp-big tp-pop">' + e + '</div>'; }
  var css = document.createElement("style");
  css.textContent = ".bt-img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;border:1px solid #E4E0F0;background:#fff}"
    + ".bt-img.wide{width:100%;object-fit:cover;object-position:top}";
  document.head.appendChild(css);
  var BT = [
    { id: "bam-1-login", t: "1 ログインして、0日目から始める", scenes: [
      { art: im("s1_index.jpg", "wide"), cap: "ログインすると、左上に、お名前・会員番号・系列が出ます", sec: 5 },
      { art: big("🔓"), cap: "最初に開いているのは、0日目だけ。次の日は、前の日をやり終えると、自動で出てきます", sec: 6 }
    ] },
    { id: "bam-2-tap", t: "2 上から順に、タップして読む", scenes: [
      { art: im("s2_header.jpg", "wide"), cap: "上のヘッダーに、「目次に戻る」と、あなたのお名前が出ています", sec: 5 },
      { art: big("👆"), cap: "画面をタップすると、1つずつ次の内容が出てきます。動画は、見終わってから次へ", sec: 6 }
    ] },
    { id: "bam-3-check", t: "3 読んだら、右下の○を押す", scenes: [
      { art: im("c_img_off.jpg"), cap: "画像の右下に、白い○があります。読んだ・見た印に、押します", sec: 5.5 },
      { art: im("c_img_on.jpg"), cap: "押すと、緑の✓になります", sec: 4.5 },
      { art: im("c_txt_on.jpg"), cap: "文章の一番下の右下にも○があります。最後まで読んだら押しましょう", sec: 6 },
      { art: big("⚠️"), cap: "そのページの○を、すべて押していないと、次の日へ進めません", sec: 5 }
    ] },
    { id: "bam-4-day0", t: "4 0日目：10のルールを確認して了承する", scenes: [
      { art: im("s6_ack_ready.jpg"), cap: "○をすべて押して、チェックを入れると、了承ボタンが濃い紫になります", sec: 6 },
      { art: im("s7_ack_done.jpg"), cap: "了承すると、1日目が開放されます", sec: 4.5 }
    ] },
    { id: "bam-5-form", t: "5 1日目〜9日目：フィードバックを書いて提出", scenes: [
      { art: im("s8_form_locked.jpg"), cap: "○が全部押されていないと、フォームを開くボタンは薄い紫で押せません", sec: 6 },
      { art: im("s9_form_open_btn.jpg"), cap: "○を全部押すと、濃い紫になって押せます", sec: 5 },
      { art: im("s10_form_q.jpg"), cap: "質問ごとに、記入欄があります。感じたことを書きましょう", sec: 5 },
      { art: im("s11_form_submit.jpg", "wide"), cap: "最後に「すべての項目を記入しました」にチェックして、提出するを押します", sec: 6 }
    ] },
    { id: "bam-6-next", t: "6 提出すると、次の日が開く", scenes: [
      { art: im("s12_form_done.jpg"), cap: "提出すると「提出済み」と出て、「次の日へ進む」ボタンが出ます", sec: 5.5 },
      { art: im("s13_index2.jpg", "wide"), cap: "目次に戻ると、開放された日が増えています", sec: 5 }
    ] },
    { id: "bam-7-memo", t: "7 覚えておいてほしいこと", scenes: [
      { art: big("📋"), cap: "「読み終わり」と「提出」の記録は、アップライン（サポート担当）も確認できます", sec: 6 },
      { art: big("📱"), cap: "途中でやめても、続きから再開できます。同じ会員番号とパスコードで、別の端末からも続けられます", sec: 7 },
      { art: big("✍️"), cap: "読むだけで終わらせず、書いて、実践することが、いちばん大切です", sec: 6 }
    ] }
  ];
  function add() {
    var L = window.SKY_TIPS || (window.skyTips && window.skyTips.list);
    if (!L) return;
    BT.forEach(function (t) { t.bam = true; if (!L.some(function (x) { return x.id === t.id; })) L.push(t); });
  }
  add();
  window.BAM_TIPS = BT;
})();
