/* 우럭여사의 행운 로또 — 화면 */
(function () {
  "use strict";
  var L = window.WurokLotto;
  var data = window.WUROK_LOTTO_DATA;
  var store = L.load(data);
  var st = L.stats(store, 100);
  var $ = function (id) { return document.getElementById(id); };

  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
  var latest = store.latest;

  function ymdDate(s) {
    return new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
  }
  function koDate(s, withWeek) {
    var d = ymdDate(s);
    var out = d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    return withWeek ? out + " (" + WEEK[d.getDay()] + ")" : out;
  }
  function manwon(won) {
    if (!won) return "";
    var eok = Math.floor(won / 100000000);
    var man = Math.floor((won % 100000000) / 10000);
    if (man === 10000) { eok += 1; man = 0; }
    return (eok ? eok + "억 " : "") + (man ? man.toLocaleString("ko-KR") + "만" : (eok ? "" : "0")) + "원";
  }
  function ballHTML(n) {
    var c = L.ballColor(n);
    return '<span class="ball ' + c.key + '" aria-label="' + n + '번">' + n + "</span>";
  }
  function ballsHTML(nums) {
    return nums.map(ballHTML).join("");
  }
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------- 최신 회차 ---------- */
  function renderLatest() {
    $("latestRound").textContent = "제" + latest.round + "회";
    $("latestWhen").textContent = koDate(latest.date, true) + " 추첨";
    $("latestBalls").innerHTML =
      '<div class="balls">' + ballsHTML(latest.nums) + "</div>" +
      '<div class="balls bonusline"><span class="bonus-label">보너스</span>' + ballHTML(latest.bonus) + "</div>";

    var meta = [];
    if (data.latest && data.latest.w1) meta.push("1등 <b>" + data.latest.w1.toLocaleString("ko-KR") + "명</b>");
    if (data.latest && data.latest.p1) meta.push("<b>" + manwon(data.latest.p1) + "</b>");
    $("latestMeta").innerHTML = meta.length ? meta.join(" · ") + " <span style=\"font-size:13px;color:var(--muted)\">(세전)</span>" : "";

    var next = L.nextDraw(latest);
    var today = new Date();
    var t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var diff = Math.round((ymdDate(next.date) - t0) / 86400000);
    var dday = diff === 0 ? "오늘" : (diff > 0 ? "D-" + diff : "마감");
    $("latestNext").innerHTML = "<span>다음 추첨 <b>" + dday + "</b></span><span class=\"nowrap\">제" + next.round + "회 " + koDate(next.date, true) + "</span>";
  }

  /* ---------- 번호판 ---------- */
  var state = { games: 1, mode: "random", marks: {} }; // marks[n] = 0/1(고정)/2(제외)
  var MAX_FIX = 5, MAX_EXC = 39;

  function countMarks() {
    var f = 0, e = 0;
    for (var n = 1; n <= 45; n++) {
      if (state.marks[n] === 1) f++;
      else if (state.marks[n] === 2) e++;
    }
    return { fix: f, exc: e };
  }
  function fixedList() {
    var a = [];
    for (var n = 1; n <= 45; n++) if (state.marks[n] === 1) a.push(n);
    return a;
  }
  function excludedList() {
    var a = [];
    for (var n = 1; n <= 45; n++) if (state.marks[n] === 2) a.push(n);
    return a;
  }
  function notice(msg) {
    var el = $("condNotice");
    if (!msg) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.textContent = msg;
  }

  function buildPad() {
    var pad = $("pad");
    var html = "";
    for (var n = 1; n <= 45; n++) {
      html += '<button type="button" data-n="' + n + '" data-state="0" aria-pressed="false" aria-label="' + n + '번">' + n + "</button>";
    }
    pad.innerHTML = html;
    pad.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-n]");
      if (!btn) return;
      hitPad(+btn.dataset.n);
    });
  }

  function hitPad(n) {
    var cur = state.marks[n] || 0;
    var c = countMarks();
    if (cur === 0) {
      if (c.fix >= MAX_FIX) { notice("고정수는 5개까지예요. 하나를 풀고 다시 골라 주세요."); return; }
      state.marks[n] = 1;
    } else if (cur === 1) {
      if (c.exc >= MAX_EXC) { notice("제외수는 39개까지예요."); return; }
      state.marks[n] = 2;
    } else {
      state.marks[n] = 0;
    }
    notice("");
    paintPad();
  }

  function paintPad() {
    var btns = $("pad").children;
    for (var i = 0; i < btns.length; i++) {
      var n = +btns[i].dataset.n;
      var s = state.marks[n] || 0;
      btns[i].dataset.state = s === 1 ? "fix" : s === 2 ? "exc" : "";
      btns[i].setAttribute("aria-pressed", s ? "true" : "false");
      var base = n + "번";
      btns[i].setAttribute("aria-label", s === 1 ? base + " 고정" : s === 2 ? base + " 제외" : base);
    }
    var c = countMarks();
    $("fixCount").textContent = c.fix;
    $("exCount").textContent = c.exc;
  }

  function resetPad() {
    state.marks = {};
    paintPad();
    notice("");
  }

  /* ---------- 생성 ---------- */
  function renderResults(games) {
    var rows = $("rows");
    rows.innerHTML = "";
    games.forEach(function (g, i) {
      var t = L.tally(g.nums, store);
      var txt = L.tallyText(t);
      var bestTxt = "";
      if (t.best) {
        bestTxt = '<span class="best">최고 ' + L.RANK_NAME[t.best.rank] + ' · 제' + t.best.round.toLocaleString("ko-KR") + "회</span>";
      }
      var badge = "";
      if (t.best && t.best.rank <= 3) {
        badge = '<span class="badge">역대 ' + L.RANK_NAME[t.best.rank] + '과 같은 조합!</span>';
      }
      var row = document.createElement("div");
      row.className = "row" + (badge ? " got" : "");
      row.innerHTML =
        '<div class="row-top"><span class="no">' + (i + 1) + "게임</span>" + badge +
        '<button type="button" class="copy" data-copy="' + g.nums.join(", ") + '">복사</button></div>' +
        '<div class="balls">' + ballsHTML(g.nums) + "</div>" +
        '<p class="tally">' + txt + bestTxt + "</p>";
      rows.appendChild(row);
    });

    $("resultMode").textContent = L.MODES[state.mode];
    var now = new Date();
    var hh = now.getHours(), mm = now.getMinutes();
    $("resultTime").textContent = (hh < 12 ? "오전 " : "오후 ") + (hh % 12 === 0 ? 12 : hh % 12) + ":" + (mm < 10 ? "0" + mm : mm);
    $("resultCard").hidden = false;
    $("resultCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function generate() {
    var games;
    try {
      games = L.generate({
        games: state.games,
        mode: state.mode,
        fixed: fixedList(),
        excluded: excludedList(),
        statsData: st,
        rng: Math.random
      });
    } catch (e) {
      notice(e.message || "번호를 만들 수 없어요. 조건을 다시 봐 주세요.");
      return;
    }
    notice("");
    renderResults(games);
  }

  /* ---------- 복사 ---------- */
  function copyText(text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? "복사했어요. 붙여넣기만 하세요!" : "복사가 안 됐어요. 번호를 길게 눌러 복사해 주세요.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast("복사했어요. 붙여넣기만 하세요!");
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ---------- 통계 ---------- */
  function renderStats() {
    $("statsSub").textContent = "최근 100회(제" + st.from + "회~제" + st.to + "회) 기준 · 전체 " + st.total.toLocaleString("ko-KR") + "회 대조";
    $("hotRow").innerHTML = st.hot.slice(0, 8).map(function (o) {
      var c = L.ballColor(o.n);
      return '<span class="stat"><span class="ball ' + c.key + '">' + o.n + '</span><b>' + o.c + '회</b></span>';
    }).join("");
    $("coldRow").innerHTML = st.cold.slice(0, 8).map(function (o) {
      var c = L.ballColor(o.n);
      return '<span class="stat"><span class="ball ' + c.key + '">' + o.n + '</span><b>' + o.miss + '회</b><span class="u">미출현</span></span>';
    }).join("");
    $("statsFoot").textContent = "‘미출현’은 그 번호가 마지막으로 나온 다음 회차부터 제" + st.to + "회까지 몇 회 쉬었는지예요. 당첨번호는 동행복권 공식 회차 조회에서 받았어요.";
  }

  /* ---------- 이벤트 ---------- */
  $("gameSeg").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-games]");
    if (!b) return;
    state.games = +b.dataset.games;
    [].forEach.call(this.children, function (x) {
      x.setAttribute("aria-pressed", x === b ? "true" : "false");
    });
  });

  $("modeList").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-mode]");
    if (!b) return;
    state.mode = b.dataset.mode;
    [].forEach.call(this.querySelectorAll(".mode"), function (x) {
      x.setAttribute("aria-pressed", x === b ? "true" : "false");
    });
  });

  $("resetBtn").addEventListener("click", resetPad);
  $("genBtn").addEventListener("click", generate);
  $("regenBtn").addEventListener("click", generate);

  $("rows").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-copy]");
    if (!b) return;
    copyText(b.dataset.copy);
    b.classList.add("done");
    b.textContent = "복사됨";
    setTimeout(function () { b.classList.remove("done"); b.textContent = "복사"; }, 1800);
  });

  $("copyAllBtn").addEventListener("click", function () {
    var lines = [].map.call($("rows").querySelectorAll(".row"), function (row, i) {
      return (i + 1) + "게임  " + [].map.call(row.querySelectorAll(".ball"), function (b) { return b.textContent.trim(); }).join(", ");
    });
    if (!lines.length) return;
    copyText(lines.join("\n"));
  });

  /* ---------- 시작 ---------- */
  renderLatest();
  buildPad();
  paintPad();
  renderStats();
})();
