/* ================================================================
   BAMレクチャー：古い日付への注意書き（※）と、質問の日付の自動の書きかえ（v1.2.294）
   ----------------------------------------------------------------
   ・元のデータ（data/2026-12/）は変えません。レクチャーの画面に出すときだけ、ここで加工します
     （アーカイブは、2026年12月の記録のままです）
   ・自動で変えるのは、受ける月から計算できる「3日目」と「9日目」のフォームの質問だけです
     基準の月は、その日のフォームを提出した月。まだ提出していなければ、今日の月（日本の時間）です
     質問の数と順番は変えません
   ・「2月13日・14日」「2026年9月セレモニーのスピーチ」のように決まっている日付は変えず、
     古くなるものにだけ ※ を付けます
   ・セレモニーは1月・5月・9月。それぞれ、前の月（12月・4月・8月）までの結果で受賞します
   ・注意書きは {{n|…}} の飾りで入れます。plainText では消えるので、
     ○の記録・質問の切り出し・提出する文章には入りません
   文面や日付の決まりを直すときは、このファイルだけを直してください
================================================================ */
(function (root) {
  function today() { var t = new Date(Date.now() + 9 * 3600 * 1000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 }; }
  /* 「2027/01/03 …」のような提出日時から、年と月を取り出す */
  function ymOf(s) { var r = /^\s*(\d{4})\D+(\d{1,2})/.exec(String(s || "")); return r && +r[2] >= 1 && +r[2] <= 12 ? { y: +r[1], m: +r[2] } : null; }
  function base(fb) { return ymOf(fb) || today(); }
  function same(a, b) { return a.y === b.y && a.m === b.m; }
  function ym(b) { return b.y + "年" + b.m + "月"; }
  function next(b) { return b.m === 12 ? { y: b.y + 1, m: 1 } : { y: b.y, m: b.m + 1 }; }
  function isEnd(b) { return b.m % 4 === 0; }   /* 4月・8月・12月＝次の月にセレモニーがある月 */

  /* 3日目のフォーム */
  function day3(b) {
    var dec = b.m === 12, n = next(b);   /* 12月に受ける方は「今年中」と「今月」が同じになるので、来年の12月までを聞く（2025年12月のBAMと同じ） */
    return [
      ["2026年12月まで、今月11月まで、", (dec ? b.y + 1 : b.y) + "年12月まで、今月" + b.m + "月まで、"],
      ["2026年今年中(来年1月セレモニー受賞)", dec ? "来年" + (b.y + 1) + "年中(" + (b.y + 2) + "年1月セレモニー受賞)" : b.y + "年今年中(来年1月セレモニー受賞)"],
      ["2026年11月", ym(b) + (isEnd(b) ? "(" + (dec ? "来年" : "") + n.m + "月セレモニー受賞)" : "")]
    ];
  }
  /* 9日目のフォーム：今月より後の、セレモニーの前の月を3つ（遠い順）と、今月 */
  function day9(b) {
    var ends = [], c = b;
    while (ends.length < 3) { c = next(c); if (isEnd(c)) ends.unshift(c); }
    var old = ["2027年12月 (2028年1月セレモニー受賞)→", "2027年8月 (2027年9月セレモニー受賞)→", "2027年4月 (2027年5月セレモニー受賞)→"];
    var r = ends.map(function (e, i) { return [old[i], ym(e) + " (" + ym(next(e)) + "セレモニー受賞)→"]; });
    r.push(["今月 (2027年1月セレモニー受賞)→", "今月 (" + (isEnd(b) ? ym(next(b)) + "セレモニー受賞" : ym(b)) + ")→"]);
    return r;
  }
  var FORMS = { 3: day3, 9: day9 };

  var YOTEI = "※2026年12月のときの予定です。最新の日程で考えてください。";
  /* [日, 目印の行（飾りを外した文）, 注意書き]。目印の行のすぐ下に出します */
  var NOTES = [
    [0, "12月1日～8日", "※2026年12月のBAMの日付です。自分が始めた日を、1日目と考えてください。"],
    [2, "2027年2/13-14になります。", YOTEI],
    [3, "12月に10名作ります❗", "※2026年12月に始めた場合の例です。自分が始める月に置きかえて考えてください。"],
    [3, "2029年5月レジェンドリンカー獲得", "※上の年月は、2026年12月に始めた場合の例です。自分が始める月から数えて考えてください。"],
    [6, "https://link-event-x.com/index.php/node/1182", YOTEI],
    [6, "https://link-event-x.com/node/20752", YOTEI],
    [9, "13：30〜19：00", YOTEI],
    [9, "https://docs.google.com/forms/d/e/1FAIpQLSdp7jDrJxE2ElQgdkm3a0EkOnvHmca2Duhvdj8XkMrLMulx5g/viewform?usp=dialog", "※2027年1月24日の会の申し込みです。終わっていたら、最新の申し込みを確かめてください。"],
    [9, "新トライアル始まります⭐︎", "※2026年12月のときの案内です。いまのトライアルは、最新の案内で考えてください。"]
  ];
  var TOP = "※2026年12月のBAMの文です。\n日付は、最新のもので考えてください。";

  function put(lines, i, note) {   /* i行目のすぐ下に注意書き */
    if (i + 1 < lines.length) lines[i + 1] = "{{n|" + note + "}}" + lines[i + 1]; else lines[i] += "{{n|" + note + "}}";
  }

  /* data を作り直して返す。変わった質問があれば form に、注意書きと、最初に変わった質問の文を入れる */
  function apply(data, day, fb, plain) {
    var b = base(fb), now = today(), form = null;
    var ms = (data.messages || []).map(function (m) {
      if (m.type !== "text" || !m.text) return m;
      var ls = m.text.split("\n"), hit = false, rules = null;
      NOTES.forEach(function (n) {
        if (n[0] !== day) return;
        for (var i = 0; i < ls.length; i++) if (plain(ls[i]).trim() === n[1]) { put(ls, i, n[2]); hit = true; return; }
      });
      if (FORMS[day] && /^\s*\d{4}\.\d+\/\d+/.test(plain(m.text))) {
        rules = FORMS[day](b).map(function (r) { for (var i = 0; i < ls.length; i++) if (plain(ls[i]).trim() === r[0]) return { i: i, r: r }; return null; });
        /* 1つでも見つからないとき（元の文が直されたとき）は、食い違わないように1つも変えない */
        if (rules.every(Boolean)) {
          form = { ym: ym(b), key: rules[0].r[1].replace(/→$/, ""),
            note: same(b, now) ? "※下の日付は、今月（" + ym(b) + "）に合わせて、自動で変わっています。" : "※下の日付は、フォームを提出した月（" + ym(b) + "）のものです。" };
          rules.forEach(function (x) { ls[x.i] = ls[x.i].replace(x.r[0], x.r[1]); });
          ls[rules[0].i] = "{{n|" + form.note + "}}" + ls[rules[0].i];
          hit = true;
        }
      }
      if (!hit) return m;
      var c = {}; for (var k in m) c[k] = m[k]; c.text = ls.join("\n"); return c;
    });
    var o = {}; for (var q in data) o[q] = data[q]; o.messages = ms; o.form = form; return o;
  }
  root.BAMD = { apply: apply, top: TOP, day3: day3, day9: day9, notes: NOTES };
})(typeof window !== "undefined" ? window : this);
