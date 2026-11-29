/* 우럭여사의 행운 로또 — 계산 엔진 (화면과 분리해 Node에서도 시험 가능)
   - 번호 생성: 완전 무작위 / 최근 출현 빈도 가중 / 미출현 가중 / 내 조건 반영
   - 고정수·제외수, 게임 수, 역대 1~5등 대조, 최근 100회 통계
   모든 계산은 브라우저 안에서만 이루어지며 어디에도 전송하지 않습니다. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.WurokLotto = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  var MIN_N = 1, MAX_N = 45, NEED = 6;
  var RANK_NAME = { 1: "1등", 2: "2등", 3: "3등", 4: "4등", 5: "5등" };

  function assertInt(v, lo, hi, label) {
    if (typeof v !== "number" || v !== Math.floor(v) || v < lo || v > hi) {
      throw new Error(label + " 값이 올바르지 않습니다: " + v);
    }
  }

  /** draws.js 데이터를 다루기 쉬운 모양으로 바꾼다. */
  function load(data) {
    if (!data || !Array.isArray(data.draws) || !data.draws.length) {
      throw new Error("당첨번호 데이터가 없습니다.");
    }
    var draws = data.draws.map(function (row) {
      // [회차, 추첨일, [6개], 보너스]
      var nums = row[2].slice().sort(function (a, b) { return a - b; });
      return { round: row[0], date: String(row[1]), nums: nums, bonus: row[3] };
    }).sort(function (a, b) { return a.round - b.round; });
    var latest = draws[draws.length - 1];
    return { meta: data, draws: draws, latest: latest };
  }

  function ymdToDate(s) {
    return new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)));
  }
  function dateToYmd(d) {
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return "" + d.getUTCFullYear() + (m < 10 ? "0" : "") + m + (day < 10 ? "0" : "") + day;
  }
  /** 다음 회차(추첨일·회차)를 계산한다. 추첨은 매주 토요일. */
  function nextDraw(latest) {
    var d = ymdToDate(latest.date);
    d.setUTCDate(d.getUTCDate() + 7);
    return { round: latest.round + 1, date: dateToYmd(d) };
  }

  /** 1~45번 각각의 최근 100회 출현 횟수와 미출현 회차를 센다. */
  function stats(store, windowSize) {
    var w = windowSize || 100;
    var draws = store.draws, latestRound = store.latest.round;
    var freq = {}, last = {}, i, n;
    for (n = MIN_N; n <= MAX_N; n++) { freq[n] = 0; last[n] = 0; }
    var from = Math.max(0, draws.length - w);
    for (i = draws.length - 1; i >= 0; i--) {
      var dr = draws[i];
      for (var k = 0; k < dr.nums.length; k++) {
        n = dr.nums[k];
        if (i >= from) freq[n] += 1;
        if (!last[n]) last[n] = dr.round; // 뒤에서부터 훑으므로 첫 값이 가장 최근
      }
    }
    var all = [];
    for (n = MIN_N; n <= MAX_N; n++) {
      all.push({ n: n, c: freq[n], miss: latestRound - (last[n] || 0) });
    }
    var hot = all.slice().sort(function (a, b) {
      return b.c - a.c || a.miss - b.miss || a.n - b.n;
    }).slice(0, 10);
    var cold = all.slice().sort(function (a, b) {
      return b.miss - a.miss || a.n - b.n;
    }).slice(0, 10);
    return {
      windowSize: Math.min(w, draws.length),
      from: draws[from].round,
      to: latestRound,
      total: draws.length,
      hot: hot,
      cold: cold,
      all: all,
      freq: freq
    };
  }

  /** 고정수·제외수 검사 */
  function checkConditions(fixed, excluded) {
    fixed = (fixed || []).slice();
    excluded = (excluded || []).slice();
    var seen = {};
    fixed.forEach(function (v) {
      assertInt(v, MIN_N, MAX_N, "고정수");
      if (seen[v]) throw new Error("고정수에 같은 번호가 두 번 있습니다: " + v);
      seen[v] = 1;
    });
    if (fixed.length > 5) throw new Error("고정수는 5개까지 고를 수 있습니다.");
    var seenX = {};
    excluded.forEach(function (v) {
      assertInt(v, MIN_N, MAX_N, "제외수");
      if (seenX[v]) throw new Error("제외수에 같은 번호가 두 번 있습니다: " + v);
      seenX[v] = 1;
      if (seen[v]) throw new Error(v + "번은 고정수와 제외수에 함께 넣을 수 없습니다.");
    });
    if (excluded.length > 39) throw new Error("제외수는 39개까지 고를 수 있습니다.");
    return { fixed: fixed.sort(function (a, b) { return a - b; }),
             excluded: excluded.sort(function (a, b) { return a - b; }) };
  }

  function pool(fixed, excluded) {
    var out = [], i;
    for (i = MIN_N; i <= MAX_N; i++) {
      if (fixed.indexOf(i) < 0 && excluded.indexOf(i) < 0) out.push(i);
    }
    return out;
  }

  /** 가중치 없이 6개 뽑기 (부분 피셔-예이츠) */
  function pickUniform(list, k, rng) {
    var a = list.slice();
    for (var i = 0; i < k; i++) {
      var j = i + Math.floor(rng() * (a.length - i));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a.slice(0, k);
  }

  /** 가중치 비례 뽑기(중복 없이) — 지수 경쟁 방식 */
  function pickWeighted(list, k, weightOf, rng) {
    var keyed = list.map(function (n) {
      var w = Math.max(weightOf(n), 1e-6);
      var u = Math.max(rng(), 1e-12);
      return { n: n, key: -Math.log(u) / w };
    });
    keyed.sort(function (a, b) { return a.key - b.key; });
    return keyed.slice(0, k).map(function (o) { return o.n; });
  }

  /** 내 조건: 홀짝 균형(2~4개), 합계 100~175, 같은 10단위 구간 3개 이하 */
  function isBalanced(nums) {
    var odd = 0, sum = 0, dec = {}, i;
    for (i = 0; i < nums.length; i++) {
      if (nums[i] % 2 === 1) odd++;
      sum += nums[i];
      var d = Math.floor((nums[i] - 1) / 10);
      dec[d] = (dec[d] || 0) + 1;
    }
    var maxDec = 0;
    for (var kk in dec) if (dec[kk] > maxDec) maxDec = dec[kk];
    return odd >= 2 && odd <= 4 && sum >= 100 && sum <= 175 && maxDec <= 3;
  }

  var MODES = {
    random: "완전 무작위",
    hot: "최근 출현 빈도 가중",
    cold: "미출현 번호 가중",
    custom: "내 조건 반영"
  };

  /**
   * 번호 생성.
   * opts: {games, mode, fixed, excluded, rng}
   * 반환: [{nums:[6개 오름차순], rankInfo...}] — 대조는 tally()로 따로 한다.
   */
  function generate(opts) {
    opts = opts || {};
    var games = opts.games == null ? 1 : opts.games;
    assertInt(games, 1, 5, "게임 수");
    var mode = opts.mode || "random";
    if (!MODES[mode]) throw new Error("생성 방식이 올바르지 않습니다: " + mode);
    var cond = checkConditions(opts.fixed, opts.excluded);
    var rng = opts.rng || Math.random;
    var st = opts.statsData || null;
    var free = pool(cond.fixed, cond.excluded);
    var need = NEED - cond.fixed.length;
    if (free.length < need) {
      throw new Error("고정수와 제외수를 합치면 6개를 만들 수 없습니다.");
    }

    var weightOf;
    if (mode === "hot" && st) {
      weightOf = function (n) { return (st.freq[n] || 0) + 1; };
    } else if (mode === "cold" && st) {
      var missOf = {};
      st.cold.forEach(function (o) { missOf[o.n] = o.miss; });
      st.all.forEach(function (o) { missOf[o.n] = o.miss; });
      weightOf = function (n) { return (missOf[n] || 0) + 1; };
    } else {
      weightOf = function () { return 1; };
    }

    var result = [], seenSets = {}, MAX_TRY = 500;
    for (var g = 0; g < games; g++) {
      var chosen = null, fallback = null, nums = null, picked, key, a;
      for (a = 0; a < MAX_TRY; a++) {
        if (mode === "custom") {
          picked = pickUniform(free, need, rng);
          nums = cond.fixed.concat(picked).sort(function (x, y) { return x - y; });
          if (!isBalanced(nums)) { fallback = nums; continue; }
        } else {
          picked = pickWeighted(free, need, weightOf, rng);
          nums = cond.fixed.concat(picked).sort(function (x, y) { return x - y; });
        }
        key = nums.join(",");
        if (seenSets[key]) { fallback = fallback || nums; continue; }
        seenSets[key] = 1;
        chosen = nums;
        break;
      }
      if (!chosen) {
        // 조건을 끝까지 만족하는 조합을 못 찾았을 때(고정수가 많을 때 등) 마지막 조합을 쓴다.
        chosen = fallback || nums;
        seenSets[chosen.join(",")] = 1;
      }
      result.push({ nums: chosen });
    }
    return result;
  }

  /** 한 조합을 역대 전 회차와 대조해 등수별 횟수와 최고 기록을 낸다. */
  function tally(nums, store) {
    var sorted = nums.slice().sort(function (a, b) { return a - b; });
    var counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    var best = null, winTotal = 0;
    for (var i = 0; i < store.draws.length; i++) {
      var dr = store.draws[i], hit = 0, bonusHit = false;
      for (var k = 0; k < sorted.length; k++) {
        if (dr.nums.indexOf(sorted[k]) >= 0) hit++;
        if (dr.bonus === sorted[k]) bonusHit = true;
      }
      var rank = 0;
      if (hit === 6) rank = 1;
      else if (hit === 5 && bonusHit) rank = 2;
      else if (hit === 5) rank = 3;
      else if (hit === 4) rank = 4;
      else if (hit === 3) rank = 5;
      if (rank) {
        counts[rank] += 1;
        if (rank >= 3) winTotal += 1;
        if (!best || rank < best.rank) {
          best = { rank: rank, round: dr.round, date: dr.date, hit: hit, bonusHit: bonusHit };
        }
      }
    }
    return { counts: counts, best: best, winTotal: winTotal, checked: store.draws.length };
  }

  /** 대조 결과를 50·60대가 읽기 쉬운 한 줄로 */
  function tallyText(t) {
    var parts = [];
    [5, 4, 3, 2, 1].forEach(function (r) {
      if (t.counts[r]) parts.push(RANK_NAME[r] + " " + t.counts[r] + "회");
    });
    if (!parts.length) return "역대 " + t.checked.toLocaleString("ko-KR") + "회와 대조 — 같은 조합 없음";
    return "역대 " + t.checked.toLocaleString("ko-KR") + "회 대조 — " + parts.join(" · ");
  }

  /** 공식 색상 */
  function ballColor(n) {
    if (n <= 10) return { key: "y", name: "노랑" };
    if (n <= 20) return { key: "b", name: "파랑" };
    if (n <= 30) return { key: "r", name: "빨강" };
    if (n <= 40) return { key: "g", name: "회색" };
    return { key: "n", name: "초록" };
  }

  return {
    load: load,
    stats: stats,
    generate: generate,
    tally: tally,
    tallyText: tallyText,
    nextDraw: nextDraw,
    checkConditions: checkConditions,
    isBalanced: isBalanced,
    ballColor: ballColor,
    MODES: MODES,
    RANK_NAME: RANK_NAME
  };
});
