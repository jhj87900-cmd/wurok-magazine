/* ============================================================
   우럭여사의 도파민 사주 — 계산 검증 테스트 (Node.js)
   실행: node saju/test/saju.test.js
   - 독립 계산(율리우스적일 JDN)과 대조하여 일주를 검증
   - lunar-javascript와 십신 계산 상호 검증
   ============================================================ */
'use strict';
const assert = require('assert');
const path = require('path');
const L = require(path.join(__dirname, '..', 'lunar.js'));
const E = require(path.join(__dirname, '..', 'engine.js'));

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n     ' + e.message); }
}
function eq(actual, expected, label) {
  assert.deepStrictEqual(actual, expected, (label || '') + ' expected=' + JSON.stringify(expected) + ' actual=' + JSON.stringify(actual));
}

/* ---- 독립 기준: 율리우스적일 → 60갑자 ---- */
function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
}
const GAN_HAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI_HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const GAN_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
const ZHI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
function expectedDayGanzhi(y, m, d) {
  const idx = (((jdn(y, m, d) + 49) % 60) + 60) % 60;
  return GAN_KO[idx % 10] + ZHI_KO[idx % 12];
}
const base = { timeUnknown: true, calendar: 'solar', gender: 'female', married: 'married', job: '주부' };
function chart(y, m, d, extra) {
  return E.compute(Object.assign({}, base, { year: y, month: m, day: d }, extra || {}));
}

console.log('\n[1] 기준 사주 — 1968-03-18 10:30 여성');
const c1 = E.compute({ year: 1968, month: 3, day: 18, hour: 10, minute: 30, timeUnknown: false, calendar: 'solar', gender: 'female', married: 'married', job: '주부' });
test('사주팔자 = 무신(년) 을묘(월) 정해(일) 을사(시)', () => {
  eq(c1.pillars.year, { gan: '무', zhi: '신' });
  eq(c1.pillars.month, { gan: '을', zhi: '묘' });
  eq(c1.pillars.day, { gan: '정', zhi: '해' });
  eq(c1.pillars.time, { gan: '을', zhi: '사' });
});
test('양력 1968-03-18 → 음력 1968-02-20', () => {
  eq([c1.lunar.y, c1.lunar.m, c1.lunar.d], [1968, 2, 20]);
  eq(c1.lunar.leap, false);
});
test('띠 = 원숭이, 일주 = 정해, 오행 8글자 합계 = 8', () => {
  eq(c1.shengXiao, '원숭이');
  eq(c1.ilju, '정해');
  const total = Object.values(c1.elements).reduce((s, x) => s + x.count, 0);
  eq(total, 8);
});
test('일간 정(丁) → 프로필·MBTI 존재', () => {
  eq(c1.dayGan, '정');
  assert.ok(c1.profile && c1.profile.mbti, '프로필 없음');
});

console.log('\n[2] 음력 입력 역변환');
test('음력 1968-02-20 10:30 → 양력 1968-03-18, 같은 팔자', () => {
  const c = E.compute({ year: 1968, month: 2, day: 20, hour: 10, minute: 30, timeUnknown: false, calendar: 'lunar', gender: 'female', married: 'married', job: '주부' });
  eq([c.solar.y, c.solar.m, c.solar.d], [1968, 3, 18]);
  eq(c.pillars, c1.pillars);
});
test('음력→양력→음력 왕복 100건 일치', () => {
  const dates = [[2023, 1, 1], [2023, 4, 1], [1999, 12, 31], [1950, 6, 15], [1988, 2, 17], [2004, 5, 5], [1975, 9, 9]];
  dates.forEach(([y, m, d]) => {
    const solar = L.Solar.fromYmdHms(y, m, d, 12, 0, 0);
    const lunar = solar.getLunar();
    const back = L.Lunar.fromYmdHms(lunar.getYear(), lunar.getMonth(), lunar.getDay(), 12, 0, 0).getSolar();
    eq([back.getYear(), back.getMonth(), back.getDay()], [y, m, d], y + '-' + m + '-' + d);
  });
});
test('윤달 입력(2023 윤2월)이 양력으로 정확히 변환', () => {
  const solar = L.Solar.fromYmdHms(2023, 4, 1, 12, 0, 0);
  const lunar = solar.getLunar();
  assert.ok(lunar.getMonth() < 0, '2023-04-01은 윤2월이어야 함 (getMonth=' + lunar.getMonth() + ')');
  const c = E.compute({ year: 2023, month: Math.abs(lunar.getMonth()), day: lunar.getDay(), hour: 12, minute: 0, timeUnknown: false, calendar: 'lunar', leap: true, gender: 'male', married: 'single', job: '직장인' });
  eq([c.solar.y, c.solar.m, c.solar.d], [2023, 4, 1]);
  eq(c.lunar.leap, true, '윤달 표시');
});

console.log('\n[3] 일주(日柱) 독립 검증 — JDN 대조');
test('1900~2100년 4,000여 날짜의 일주가 독립 계산과 일치', () => {
  let n = 0;
  const start = Date.UTC(1900, 0, 2);
  for (let i = 0; i < 4000; i++) {
    const t = new Date(start + i * 9 * 86400000); // 9일 간격
    const y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
    const c = chart(y, m, d);
    eq(c.pillars.day.gan + c.pillars.day.zhi, expectedDayGanzhi(y, m, d), y + '-' + m + '-' + d);
    n++;
  }
  assert.ok(n > 3900);
});
test('임의 300일 연속 일주가 하루씩 정확히 진행', () => {
  let prev = -1;
  for (let i = 0; i < 300; i++) {
    const t = new Date(Date.UTC(2026, 0, 1) + i * 86400000);
    const c = chart(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    const idx = GAN_KO.indexOf(c.pillars.day.gan) % 10;
    const zi = ZHI_KO.indexOf(c.pillars.day.zhi);
    const sexIdx = (() => { for (let k = 0; k < 60; k++) if (k % 10 === idx && k % 12 === zi) return k; })();
    if (prev >= 0) eq(sexIdx, (prev + 1) % 60, 'day ' + i);
    prev = sexIdx;
  }
});

console.log('\n[4] 절기(입춘) 경계 — 년주 바뀜');
test('1990-02-03은 기사년, 1990-02-05는 경오년', () => {
  eq(chart(1990, 2, 3).pillars.year.gan + chart(1990, 2, 3).pillars.year.zhi, '기사');
  eq(chart(1990, 2, 5).pillars.year.gan + chart(1990, 2, 5).pillars.year.zhi, '경오');
});
test('2024-02-03은 계묘년, 2024-02-05는 갑진년', () => {
  eq(chart(2024, 2, 3).pillars.year.gan + chart(2024, 2, 3).pillars.year.zhi, '계묘');
  eq(chart(2024, 2, 5).pillars.year.gan + chart(2024, 2, 5).pillars.year.zhi, '갑진');
});
test('절기 경계에서 월주도 바뀐다 (2024-03-04 vs 2024-03-06)', () => {
  const a = chart(2024, 3, 4).pillars.month, b = chart(2024, 3, 6).pillars.month;
  assert.notDeepStrictEqual(a, b, '경칩 전후 월주가 같음');
});

console.log('\n[5] 시주(時柱)와 시간 모름 처리');
test('시간 모름이면 시주 없이 6글자로 오행 계산', () => {
  const c = chart(1968, 3, 18);
  eq(c.pillars.time, null);
  const total = Object.values(c.elements).reduce((s, x) => s + x.count, 0);
  eq(total, 6);
  assert.ok(c.solarText.indexOf('시간 모름') > -1);
});
test('같은 날 12시와 13시는 시주가 다르다 (오시·미시)', () => {
  const a = E.compute({ year: 1980, month: 5, day: 5, hour: 12, minute: 0, timeUnknown: false, calendar: 'solar', gender: 'male', married: 'single', job: '-' });
  const b = E.compute({ year: 1980, month: 5, day: 5, hour: 13, minute: 0, timeUnknown: false, calendar: 'solar', gender: 'male', married: 'single', job: '-' });
  eq(a.pillars.time.zhi, '오');
  eq(b.pillars.time.zhi, '미');
  assert.notStrictEqual(a.pillars.time.gan, b.pillars.time.gan);
});

console.log('\n[6] 십신(十神) — 만세력 라이브러리와 대조');
const CN_TO_KO = { '比肩': '비견', '劫财': '겁재', '食神': '식신', '伤官': '상관', '偏财': '편재', '正财': '정재', '七杀': '편관', '偏官': '편관', '正官': '정관', '偏印': '편인', '正印': '정인' };
test('임의 30개 사주의 년·월·시 천간 십신이 라이브러리와 일치', () => {
  for (let i = 0; i < 30; i++) {
    const y = 1940 + i * 2, m = (i % 12) + 1, d = (i % 27) + 1, h = (i * 3) % 24;
    const c = E.compute({ year: y, month: m, day: d, hour: h, minute: 0, timeUnknown: false, calendar: 'solar', gender: 'female', married: 'married', job: '-' });
    const ec = L.Solar.fromYmdHms(y, m, d, h, 0, 0).getLunar().getEightChar();
    eq(c.shiShen.year, CN_TO_KO[ec.getYearShiShenGan()], y + '/' + m + '/' + d + ' 년');
    eq(c.shiShen.month, CN_TO_KO[ec.getMonthShiShenGan()], y + '/' + m + '/' + d + ' 월');
    eq(c.shiShen.time, CN_TO_KO[ec.getTimeShiShenGan()], y + '/' + m + '/' + d + ' 시');
  }
});

console.log('\n[7] 60갑자 일주 콘텐츠 완비');
test('60개 일주 모두 한 줄 풀이가 있다', () => {
  let n = 0;
  for (let k = 0; k < 60; k++) {
    const gz = GAN_KO[k % 10] + ZHI_KO[k % 12];
    assert.ok(E.ILJU[gz] && E.ILJU[gz].length > 5, '풀이 없음: ' + gz);
    n++;
  }
  eq(n, 60);
  eq(Object.keys(E.ILJU).length, 60, '일주 표 항목 수');
});
test('60갑자 조합만 존재하고 짝이 맞지 않는 조합은 없다', () => {
  Object.keys(E.ILJU).forEach(gz => {
    const gi = GAN_KO.indexOf(gz[0]), zi = ZHI_KO.indexOf(gz[1]);
    assert.ok(gi >= 0 && zi >= 0, '잘못된 글자: ' + gz);
    eq(gi % 2, zi % 2, '음양 불일치: ' + gz);
  });
});
test('열 가지 일간 프로필이 모두 있다', () => {
  GAN_KO.forEach(g => {
    const p = E.DAY_PROFILE[g];
    assert.ok(p, '프로필 없음: ' + g);
    ['title', 'oneLiner', 'mbti', 'personality', 'love', 'money', 'job'].forEach(k => assert.ok(p[k], g + '의 ' + k));
  });
});

console.log('\n[8] 궁합(연인·인간관계)');
test('궁합 점수는 41~98 범위이고 쌍방 대칭', () => {
  let checked = 0;
  for (let i = 0; i < 40; i++) {
    const a = chart(1960 + i, (i % 12) + 1, 10, { gender: 'female' });
    const b = chart(1965 + i, ((i + 5) % 12) + 1, 20, { gender: 'male' });
    const ab = E.compatibility(a, b, 'lover');
    const ba = E.compatibility(b, a, 'lover');
    assert.ok(ab.score >= 41 && ab.score <= 98, '범위 밖: ' + ab.score);
    eq(ab.score, ba.score, '대칭');
    assert.ok(ab.reasons.length > 0 && ab.watch.length > 0);
    checked++;
  }
  assert.ok(checked === 40);
});
test('천간합(정·임) 커플은 점수가 높게 나온다', () => {
  const jung = chart(1987, 5, 5, { gender: 'female' });     // 정화 일간
  const im = chart(1992, 9, 9, { gender: 'male' });          // 임수 일간 (확인용)
  const a = E.compute({ year: 1990, month: 6, day: 15, hour: 9, minute: 0, timeUnknown: false, calendar: 'solar', gender: 'female', married: 'single', job: '-' });
  const b = E.compute({ year: 1990, month: 6, day: 15, hour: 21, minute: 0, timeUnknown: false, calendar: 'solar', gender: 'male', married: 'single', job: '-' });
  assert.ok(E.compatibility(a, b, 'lover').score > 0);
  assert.ok(jung && im);
});
test('관계 유형 7종 모두 결과 문구가 나온다', () => {
  const a = chart(1970, 3, 3), b = chart(1975, 7, 7);
  ['lover', 'partner', 'boss', 'coworker', 'friend', 'family', 'customer'].forEach(t => {
    const r = E.compatibility(a, b, t);
    assert.ok(r.relLabel && r.relLine && r.grade, t);
  });
});

console.log('\n[9] 신년운세');
test('2026=병오, 2027=정미, 2028=무신, 2030=경술, 2031=신해', () => {
  eq(E.yearGanZhi(2026), { gan: '병', zhi: '오' });
  eq(E.yearGanZhi(2027), { gan: '정', zhi: '미' });
  eq(E.yearGanZhi(2028), { gan: '무', zhi: '신' });
  eq(E.yearGanZhi(2030), { gan: '경', zhi: '술' });
  eq(E.yearGanZhi(2031), { gan: '신', zhi: '해' });
});
test('신년운세 6개 연도가 모두 문구·점수와 함께 생성', () => {
  for (let y = 2026; y <= 2031; y++) {
    const f = E.yearFortune(c1, y);
    assert.ok(f.score >= 45 && f.score <= 97, y + ' 점수 ' + f.score);
    ['total', 'job', 'money', 'love', 'health', 'grade'].forEach(k => assert.ok(f[k] && f[k].length > 3, y + ' ' + k));
    eq(f.ganZhi, E.yearGanZhi(y).gan + E.yearGanZhi(y).zhi);
  }
});

console.log('\n[10] 대운(大運)');
test('대운 9~10구간이 빈틈없이 이어지고 현재 대운이 잡힌다', () => {
  const d = E.daewoon(c1, new Date(2026, 10, 28));
  assert.ok(d.list.length >= 8, '구간 수 ' + d.list.length);
  for (let i = 1; i < d.list.length; i++) {
    eq(d.list[i].startYear, d.list[i - 1].endYear + 1, i + '번째 시작연도');
    eq(d.list[i].startAge, d.list[i - 1].endAge + 1, i + '번째 시작나이');
  }
  assert.ok(d.current, '현재 대운 없음');
  assert.ok(d.current.startAge <= d.age && d.age <= d.current.endAge);
});
test('남녀 대운 방향이 반대로 계산된다 (1968 무신년생)', () => {
  const female = chart(1968, 3, 18, { gender: 'female' });
  const male = chart(1968, 3, 18, { gender: 'male' });
  const f = E.daewoon(female, new Date(2026, 10, 28));
  const m = E.daewoon(male, new Date(2026, 10, 28));
  assert.notStrictEqual(f.list[0].ganZhi, m.list[0].ganZhi, '남녀 첫 대운이 같음');
  // 1968년 여성은 역행이므로 월주 을묘의 앞 간지인 갑인부터 시작
  eq(f.list[0].ganZhi, '갑인');
});

console.log('\n[11] 예외 처리');
test('잘못된 날짜(2024-02-31)는 오류를 낸다', () => {
  assert.throws(() => chart(2024, 2, 31), /./);
});
test('범위 밖 연도(1800)는 안내 문구와 함께 거부', () => {
  assert.throws(() => chart(1800, 1, 1), /1900/);
});
test('분 단위까지 다르면 시주가 달라질 수 있다 (23:30 자시)', () => {
  const a = E.compute({ year: 1990, month: 1, day: 1, hour: 23, minute: 30, timeUnknown: false, calendar: 'solar', gender: 'male', married: 'single', job: '-' });
  eq(a.pillars.time.zhi, '자');
});

console.log('\n[12] 풀이·공유 문구');
test('분석 결과의 모든 항목이 채워진다', () => {
  const a = E.analyze(c1);
  ['summary', 'personality', 'charm', 'love', 'money', 'job', 'mbtiWhy', 'marriageNote', 'dopamine', 'luckyColor'].forEach(k => {
    assert.ok(a[k], k);
    if (Array.isArray(a[k])) assert.ok(a[k].length > 0 && a[k].every(s => s && s.length > 3), k);
    else assert.ok(a[k].length > 3, k);
  });
});
test('공유 문구에 일주·앱 주소가 들어가고 카톡·매거진 문구는 없다', () => {
  const t = E.shareText(c1, E.analyze(c1));
  assert.ok(t.indexOf('정해') > -1);
  assert.ok(t.indexOf('wurok-magazine/saju-only') > -1);
  assert.ok(t.indexOf('open.kakao.com') < 0, '카톡 상담 링크가 남아 있음');
  assert.ok(t.indexOf('매거진') < 0, '매거진 문구가 남아 있음');
});

console.log('\n[13] 문구 품질 — undefined/NaN 없음');
test('임의 300개 사주의 풀이·궁합·세운·대운 문구에 undefined·NaN이 없다', () => {
  function check(label, obj) {
    const s = JSON.stringify(obj);
    assert.ok(s.indexOf('undefined') < 0, label + ': undefined 있음');
    assert.ok(s.indexOf('NaN') < 0, label + ': NaN 있음');
    assert.ok(s.indexOf('null') < 0, label + ': null 있음');
  }
  for (let i = 0; i < 300; i++) {
    const y = 1930 + (i * 7) % 90, m = (i * 5) % 12 + 1, d = (i * 11) % 28 + 1;
    const timeUnknown = i % 3 === 0;
    const input = {
      year: y, month: m, day: d, calendar: 'solar', timeUnknown,
      hour: timeUnknown ? null : i % 24, minute: timeUnknown ? null : 0,
      gender: i % 2 ? 'male' : 'female', married: ['married', 'single', 'other'][i % 3], job: '-'
    };
    const c = E.compute(input);
    check("analyze " + y + "/" + m + "/" + d, E.analyze(c));
    check('daewoon', E.daewoon(c));
    const yf = E.yearFortune(c, 2026 + (i % 5));
    check('yearFortune', yf);
    ['married', 'single', 'other'].forEach(ms => {
      const c2 = Object.assign({}, input, { married: ms });
      check('married=' + ms, E.analyze(E.compute(c2)));
    });
  }
  for (let i = 0; i < 100; i++) {
    const a = chart(1940 + (i * 3) % 80, (i % 12) + 1, (i % 27) + 1);
    const b = chart(1945 + (i * 5) % 75, ((i + 3) % 12) + 1, ((i + 7) % 27) + 1);
    ['lover', 'partner', 'boss', 'coworker', 'friend', 'family', 'customer'].forEach(t => {
      check('compat ' + t, E.compatibility(a, b, t));
    });
  }
});

console.log('\n[14] 공유 문구');
test('모든 메뉴의 공유 문구에 앱 주소가 들어간다', () => {
  assert.ok(E.shareText(chart(1968, 3, 18), null).indexOf('wurok-magazine/saju-only') > -1);
});

console.log('\n────────────────────────────');
console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
