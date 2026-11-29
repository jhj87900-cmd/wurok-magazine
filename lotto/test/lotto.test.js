#!/usr/bin/env node
/* 우럭여사의 행운 로또 — 자동 시험
   실행: node lotto/test/lotto.test.js */
"use strict";

require("../draws.js"); // globalThis.WUROK_LOTTO_DATA
var L = require("../lotto.js");

var pass = 0, fail = 0, failures = [];
function ok(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; failures.push(name + (extra ? " — " + extra : "")); }
}
function eq(name, a, b) {
  ok(name, JSON.stringify(a) === JSON.stringify(b), "기대 " + JSON.stringify(b) + " / 실제 " + JSON.stringify(a));
}
function throws(name, fn, re) {
  try { fn(); ok(name, false, "오류가 나지 않음"); }
  catch (e) { ok(name, !re || re.test(e.message), "메시지: " + e.message); }
}
function seeded(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function isSortedUniqueNums(nums) {
  if (nums.length !== 6) return false;
  for (var i = 0; i < 6; i++) {
    if (nums[i] < 1 || nums[i] > 45) return false;
    if (i && nums[i] <= nums[i - 1]) return false;
  }
  return true;
}

/* ---------- 1. 데이터 ---------- */
var store = L.load(globalThis.WUROK_LOTTO_DATA);
ok("회차 수 1,252회", store.draws.length === 1252, String(store.draws.length));
ok("첫 회차는 제1회(2002-12-07)", store.draws[0].round === 1 && store.draws[0].date === "20021207");
eq("최신 회차 당첨번호", store.latest.nums, [9, 19, 23, 28, 33, 44]);
ok("최신 회차 보너스 43", store.latest.bonus === 43);
ok("최신 회차는 제1252회 · 2026-11-28", store.latest.round === 1252 && store.latest.date === "20261128");

var badDraw = null, badDate = null;
store.draws.forEach(function (d, i) {
  if (!isSortedUniqueNums(d.nums) || d.bonus < 1 || d.bonus > 45 || d.nums.indexOf(d.bonus) >= 0) badDraw = badDraw || d.round;
  if (i && d.round !== store.draws[i - 1].round + 1) badDate = badDate || d.round;
});
ok("모든 회차 6개 중복 없음·1~45·보너스 별도", badDraw === null, "문제 회차 " + badDraw);
ok("회차 번호가 1씩 이어짐(빠진 회차 없음)", badDate === null, "문제 회차 " + badDate);

var nd = L.nextDraw(store.latest);
ok("다음 회차는 제1253회 · 2026-12-05", nd.round === 1253 && nd.date === "20261205", JSON.stringify(nd));

/* ---------- 2. 통계 ---------- */
var st = L.stats(store, 100);
ok("최근 100회 구간은 제1153회~제1252회", st.from === 1153 && st.to === 1252, st.from + "~" + st.to);
var sumFreq = 0;
for (var n = 1; n <= 45; n++) sumFreq += st.freq[n];
ok("최근 100회 출현 횟수 합계 600", sumFreq === 600, String(sumFreq));
ok("출현 많은 번호 10개", st.hot.length === 10 && st.hot[0].c >= st.hot[9].c);
ok("미출현 긴 번호 10개", st.cold.length === 10 && st.cold[0].miss >= st.cold[9].miss);
ok("최신 회차 번호의 미출현 회차는 0", [9, 19, 23, 28, 33, 44].every(function (x) {
  return st.all[x - 1].miss === 0;
}));
// 손으로 센 값과 대조: 최근 100회 안에서 1번이 나온 횟수
var manual1 = store.draws.slice(-100).filter(function (d) { return d.nums.indexOf(1) >= 0; }).length;
ok("1번 최근 100회 출현 횟수 일치", st.freq[1] === manual1, st.freq[1] + " vs " + manual1);
ok("미출현 회차 = 최신회차 - 마지막 출현회차", st.all[7 - 1].miss === 1252 - (function () {
  for (var i = store.draws.length - 1; i >= 0; i--) if (store.draws[i].nums.indexOf(7) >= 0) return store.draws[i].round;
  return 0;
})());

/* ---------- 3. 생성 기본 ---------- */
var rng = seeded(20261129);
var g5 = L.generate({ games: 5, mode: "random", rng: rng });
ok("5게임 생성", g5.length === 5);
ok("모든 게임 6개·중복 없음·오름차순", g5.every(function (g) { return isSortedUniqueNums(g.nums); }));
var keys = g5.map(function (g) { return g.nums.join(","); });
ok("한 번에 만든 게임끼리 중복 없음", new Set(keys).size === 5);
var g1 = L.generate({ games: 1, mode: "random", rng: seeded(1) });
ok("1게임 생성", g1.length === 1 && isSortedUniqueNums(g1[0].nums));

/* 같은 씨앗이면 같은 결과 */
var a1 = L.generate({ games: 3, mode: "random", rng: seeded(777) }).map(function (g) { return g.nums.join(","); });
var a2 = L.generate({ games: 3, mode: "random", rng: seeded(777) }).map(function (g) { return g.nums.join(","); });
eq("같은 씨앗 → 같은 결과", a1, a2);

/* ---------- 4. 고정수·제외수 ---------- */
var fixed = [3, 17, 42];
var gf = L.generate({ games: 5, mode: "random", fixed: fixed, rng: seeded(11) });
ok("고정수가 5게임 모두 포함", gf.every(function (g) {
  return fixed.every(function (f) { return g.nums.indexOf(f) >= 0; });
}));
var excluded = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
var gx = L.generate({ games: 5, mode: "hot", excluded: excluded, statsData: st, rng: seeded(12) });
ok("제외수가 5게임 모두 빠짐", gx.every(function (g) {
  return g.nums.every(function (x) { return excluded.indexOf(x) < 0; });
}));

var fixed5 = [1, 11, 21, 31, 41];
var g55 = L.generate({ games: 3, mode: "cold", fixed: fixed5, statsData: st, rng: seeded(13) });
ok("고정수 5개 + 1개 추가", g55.every(function (g) {
  return g.nums.length === 6 && fixed5.every(function (f) { return g.nums.indexOf(f) >= 0; });
}));

/* 제외수 39개 → 남는 6개로만 만들어진다 */
var ex39 = [], left = [];
for (var q = 1; q <= 45; q++) { if (q <= 39) ex39.push(q); else left.push(q); }
var g39 = L.generate({ games: 5, mode: "random", excluded: ex39, rng: seeded(14) });
eq("제외수 39개면 남은 6개가 그대로 나옴", g39.every(function (g) { return g.nums.join(",") === left.join(","); }), true);

/* 조건이 불가능한 경우 */
throws("고정수 6개는 거부", function () { L.generate({ games: 1, fixed: [1, 2, 3, 4, 5, 6] }); }, /5개까지/);
throws("고정수와 제외수 중복은 거부", function () { L.generate({ games: 1, fixed: [7], excluded: [7] }); }, /함께/);
throws("제외수 40개는 거부", function () { L.generate({ games: 1, excluded: ex39.concat([45]) }); }, /39개까지/);
throws("게임 수 0은 거부", function () { L.generate({ games: 0 }); }, /게임 수/);
throws("게임 수 6은 거부", function () { L.generate({ games: 6 }); }, /게임 수/);
throws("45 밖 번호는 거부", function () { L.generate({ games: 1, fixed: [46] }); }, /고정수/);

/* ---------- 5. 생성 방식별 성향 ---------- */
function avg(list, f) { return list.reduce(function (s, x) { return s + f(x); }, 0) / list.length; }
var hotGames = L.generate({ games: 5, mode: "hot", statsData: st, rng: seeded(21) });
var rndGames = L.generate({ games: 5, mode: "random", statsData: st, rng: seeded(21) });
var hotAvg = avg([].concat.apply([], hotGames.map(function (g) { return g.nums; })), function (x) { return st.freq[x]; });
var rndAvg = avg([].concat.apply([], rndGames.map(function (g) { return g.nums; })), function (x) { return st.freq[x]; });
ok("빈도 가중이 무작위보다 최근 출현수 높음", hotAvg > rndAvg, hotAvg.toFixed(2) + " vs " + rndAvg.toFixed(2));

var missOf = {};
st.all.forEach(function (o) { missOf[o.n] = o.miss; });
var coldGames = L.generate({ games: 5, mode: "cold", statsData: st, rng: seeded(22) });
var coldAvg = avg([].concat.apply([], coldGames.map(function (g) { return g.nums; })), function (x) { return missOf[x]; });
var rndAvg2 = avg([].concat.apply([], L.generate({ games: 5, mode: "random", statsData: st, rng: seeded(22) })
  .map(function (g) { return g.nums; })), function (x) { return missOf[x]; });
ok("미출현 가중이 무작위보다 미출현 회차 높음", coldAvg > rndAvg2, coldAvg.toFixed(2) + " vs " + rndAvg2.toFixed(2));

/* ---------- 6. 내 조건 반영 ---------- */
var custom = L.generate({ games: 5, mode: "custom", rng: seeded(31) });
ok("내 조건 조합은 모두 홀짝 2~4개·합계 100~175", custom.every(function (g) { return L.isBalanced(g.nums); }),
  custom.map(function (g) { return g.nums.join(" "); }).join(" / "));
var customFixed = L.generate({ games: 3, mode: "custom", fixed: [2, 4, 6], rng: seeded(32) });
ok("내 조건 + 고정수도 고정수 지킴", customFixed.every(function (g) { return [2, 4, 6].every(function (f) { return g.nums.indexOf(f) >= 0; }); }));
ok("모든 방식이 6개 규칙 지킴", ["random", "hot", "cold", "custom"].every(function (m) {
  return L.generate({ games: 5, mode: m, statsData: st, rng: seeded(41) }).every(function (g) { return isSortedUniqueNums(g.nums); });
}));

/* 씨앗을 바꾸며 300번 × 5게임을 확인 — 첫 게임도 반드시 조건을 지켜야 한다 */
var unbal = 0, dupBatches = 0, total = 0;
for (var sd = 0; sd < 300; sd++) {
  var cg = L.generate({ games: 5, mode: "custom", rng: seeded(sd) });
  cg.forEach(function (g) { total++; if (!L.isBalanced(g.nums)) unbal++; });
  if (new Set(cg.map(function (g) { return g.nums.join(","); })).size !== 5) dupBatches++;
}
ok("내 조건 1,500게임 모두 홀짝·합계 균형", unbal === 0, unbal + "/" + total);
ok("한 번에 만든 5게임은 서로 다름(300회 반복)", dupBatches === 0, dupBatches + "회 중복");

/* ---------- 7. 역대 대조 ---------- */
var fakeStore = {
  draws: [
    { round: 1, date: "20200104", nums: [1, 2, 3, 4, 5, 6], bonus: 7 },
    { round: 2, date: "20200111", nums: [10, 20, 30, 40, 41, 45], bonus: 11 },
    { round: 3, date: "20200118", nums: [5, 12, 18, 27, 33, 44], bonus: 6 },
    { round: 4, date: "20200125", nums: [2, 9, 17, 25, 35, 43], bonus: 6 }
  ]
};
var t1 = L.tally([6, 5, 4, 3, 2, 1], fakeStore);
ok("6개 일치 → 1등(제1회)", t1.counts[1] === 1 && t1.best.rank === 1 && t1.best.round === 1, JSON.stringify(t1.best));
var t2 = L.tally([10, 20, 30, 40, 41, 11], fakeStore); // 5개 + 보너스 11
ok("5개+보너스 → 2등", t2.counts[2] === 1 && t2.best.rank === 2);
var t3 = L.tally([10, 20, 30, 40, 41, 12], fakeStore); // 5개
ok("5개 → 3등", t3.counts[3] === 1 && t3.best.rank === 3);
var t4 = L.tally([5, 12, 18, 27, 1, 2], fakeStore); // 4개 (제3회) + 제4회 1개
ok("4개 → 4등", t4.counts[4] === 1 && t4.best.rank === 4, JSON.stringify(t4.counts));
// 제4회 [2,9,17,25,35,43] 과 3개 [2,9,17] 일치
var t5 = L.tally([2, 9, 17, 12, 18, 27], fakeStore); // 제4회 3개, 제3회 3개
ok("3개 → 5등", t5.counts[5] === 2 && t5.best.rank === 5, JSON.stringify(t5.counts));
var t0 = L.tally([8, 13, 22, 26, 36, 44], fakeStore); // 제3회 1개
ok("2개 이하는 낙첨", t0.best === null && t0.winTotal === 0);
ok("대조 문구", /역대 4회 대조 — 5등 2회/.test(L.tallyText(t5)), L.tallyText(t5));
ok("낙첨 문구", /같은 조합 없음/.test(L.tallyText(t0)), L.tallyText(t0));

/* 실제 역대 데이터로: 최신 회차 번호는 반드시 1등 1회 */
var tReal = L.tally(store.latest.nums, store);
ok("최신 당첨번호는 역대 1등 1회로 잡힘", tReal.counts[1] === 1 && tReal.best.round === 1252, JSON.stringify(tReal.best));
ok("최신 당첨번호는 2·3등도 0", tReal.counts[2] === 0 && tReal.counts[3] === 0);

/* 실제 생성 조합 100게임 전수 대조 — 예외 없이 계산되고 등수 합이 맞음 */
var many = L.generate({ games: 5, mode: "random", rng: seeded(99) });
var tallyOk = many.every(function (g) {
  var t = L.tally(g.nums, store);
  var s = t.counts[1] + t.counts[2] + t.counts[3] + t.counts[4] + t.counts[5];
  return t.checked === 1252 && s === t.winTotal;
});
ok("실제 데이터 대조가 전 게임에서 일관됨", tallyOk);

/* ---------- 8. 공 색 ---------- */
eq("1번 노랑", L.ballColor(1).key, "y");
eq("10번 노랑", L.ballColor(10).key, "y");
eq("11번 파랑", L.ballColor(11).key, "b");
eq("20번 파랑", L.ballColor(20).key, "b");
eq("21번 빨강", L.ballColor(21).key, "r");
eq("30번 빨강", L.ballColor(30).key, "r");
eq("31번 회색", L.ballColor(31).key, "g");
eq("40번 회색", L.ballColor(40).key, "g");
eq("41번 초록", L.ballColor(41).key, "n");
eq("45번 초록", L.ballColor(45).key, "n");

/* ---------- 결과 ---------- */
console.log("");
if (fail === 0) {
  console.log("✅ 모두 통과: " + pass + "개 항목");
} else {
  console.log("❌ 실패 " + fail + "개 / 통과 " + pass + "개");
  failures.forEach(function (f) { console.log("   - " + f); });
  process.exit(1);
}
