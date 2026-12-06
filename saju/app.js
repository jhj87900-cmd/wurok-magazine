/* ============================================================
   우럭여사의 도파민 사주 — 화면 (app.js)
   ============================================================ */
(function () {
  'use strict';

  var E = window.SajuEngine;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ELS = ['목', '화', '토', '금', '수'];
  var EL_COLOR = { 목: '#4F7A58', 화: '#B85F55', 토: '#95723A', 금: '#7A7590', 수: '#4E7292' };
  var EL_SOFT = { 목: '#E9F1E6', 화: '#FBE9E4', 토: '#F7EEDD', 금: '#EFEDF4', 수: '#E7EFF5' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }
  function show(id) {
    $$('.screen').forEach(function (s) { s.classList.remove('on'); });
    var el = document.getElementById(id);
    if (el) el.classList.add('on');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  function goHome() { show('home'); }

  /* ---------- 만세력 라이브러리 폴백 ---------- */
  function ensureLib(cb) {
    if (window.Solar && window.SajuEngine) return cb();
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lunar-javascript@1.7.4/lunar.js';
    s.onload = function () { cb(); };
    s.onerror = function () {
      var body = document.getElementById('result-body');
      if (body) body.innerHTML = '<div class="panel"><h2>계산기를 불러오지 못했어요</h2><p class="sub">인터넷 연결을 확인한 뒤 다시 열어 주세요. (만세력 계산 파일을 불러오는 중 문제가 생겼어요.)</p><button class="cta ghost" onclick="location.reload()">다시 시도</button></div>';
      toast('계산 파일을 불러오지 못했어요');
    };
    document.head.appendChild(s);
  }

  /* ---------- 최근 입력 기억 (이 브라우저에만) ---------- */
  var STORE_KEY = 'wurok_saju_last_v1';
  function saveLast(obj) { try { localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) { } }
  function loadLast() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } }

  /* ---------- 날짜 입력 도우미 ---------- */
  function readDate(form) {
    var y = parseInt(form.elements.year ? form.elements.year.value : form.elements.y1.value, 10);
    var m = parseInt(form.elements.month ? form.elements.month.value : form.elements.m1.value, 10);
    var d = parseInt(form.elements.day ? form.elements.day.value : form.elements.d1.value, 10);
    return { y: y, m: m, d: d };
  }
  function validDate(o) {
    if (!o.y || o.y < 1900 || o.y > 2100) return '태어난 해를 1900~2100년 사이로 넣어 주세요. (예: 1968)';
    if (!o.m || o.m < 1 || o.m > 12) return '태어난 달을 넣어 주세요. (1~12)';
    if (!o.d || o.d < 1 || o.d > 31) return '태어난 날을 넣어 주세요. (1~31)';
    return null;
  }
  function showErr(id, msg) {
    var el = $('#' + id);
    if (!el) return;
    if (msg) { el.textContent = msg; el.classList.add('on'); }
    else { el.textContent = ''; el.classList.remove('on'); }
  }
  function autoAdvance(form, names) {
    names.forEach(function (n, i) {
      var f = form.elements[n];
      if (!f) return;
      f.addEventListener('input', function () {
        var v = f.value.replace(/[^0-9]/g, '');
        f.value = v;
        var lim = f.dataset.max || (n.indexOf('year') >= 0 || n === 'y1' || n === 'y2' ? 4 : 2);
        if (v.length >= (lim === 4 ? 4 : 2) && names[i + 1]) form.elements[names[i + 1]].focus();
      });
    });
  }

  /* ============================================================
     홈 카드 → 폼
     ============================================================ */
  $$('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.go;
      show('screen-' + k);
      if (k === 'saju') prefillSaju();
      if (k === 'daewoon') prefillSimple('#form-daewoon');
      if (k === 'year') prefillSimple('#form-year');
    });
  });
  $$('[data-back]').forEach(function (b) { b.addEventListener('click', goHome); });

  function prefillSaju() {
    var last = loadLast();
    if (!last) return;
    var f = $('#form-saju');
    f.elements.year.value = last.year || '';
    f.elements.month.value = last.month || '';
    f.elements.day.value = last.day || '';
    if (last.calendar === 'lunar') {
      f.querySelector('input[name=calendar][value=lunar]').checked = true;
      $('#leap-wrap').style.display = '';
      if (last.leap) f.elements.leap.checked = true;
    }
    if (!last.timeUnknown && last.hour !== null && last.hour !== '') {
      f.elements.timeUnknown.checked = false;
      $('#time-wrap').style.display = 'flex';
      $('#time-helper').style.display = '';
      f.elements.hour.value = last.hour;
      f.elements.minute.value = last.minute;
    }
    if (last.gender === 'male') f.querySelector('input[name=gender][value=male]').checked = true;
    if (last.married === 'single') f.querySelector('input[name=married][value=single]').checked = true;
    if (last.job) f.elements.job.value = last.job;
  }
  function prefillSimple(sel) {
    var last = loadLast();
    var f = $(sel);
    if (!last || !f) return;
    f.elements.year.value = last.year || '';
    f.elements.month.value = last.month || '';
    f.elements.day.value = last.day || '';
    if (last.gender === 'male' && f.querySelector('input[name=gender][value=male]')) f.querySelector('input[name=gender][value=male]').checked = true;
  }

  /* ---------- 폼 이벤트 ---------- */
  var fs = $('#form-saju');
  fs.querySelectorAll('input[name=calendar]').forEach(function (r) {
    r.addEventListener('change', function () {
      $('#leap-wrap').style.display = r.value === 'lunar' ? '' : 'none';
      if (r.value !== 'lunar') fs.elements.leap.checked = false;
    });
  });
  fs.elements.timeUnknown.addEventListener('change', function () {
    $('#time-wrap').style.display = this.checked ? 'none' : 'flex';
    $('#time-helper').style.display = this.checked ? 'none' : '';
  });
  autoAdvance(fs, ['year', 'month', 'day']);

  fs.addEventListener('submit', function (ev) {
    ev.preventDefault();
    showErr('err-saju', '');
    var dt = readDate(fs);
    var msg = validDate(dt);
    if (msg) return showErr('err-saju', msg);
    var unknown = fs.elements.timeUnknown.checked;
    var input = {
      year: dt.y, month: dt.m, day: dt.d,
      calendar: fs.querySelector('input[name=calendar]:checked').value,
      leap: fs.elements.leap.checked,
      timeUnknown: unknown,
      hour: unknown ? null : parseInt(fs.elements.hour.value || '0', 10),
      minute: unknown ? null : parseInt(fs.elements.minute.value || '0', 10),
      gender: fs.querySelector('input[name=gender]:checked').value,
      married: fs.querySelector('input[name=married]:checked').value,
      job: fs.elements.job.value
    };
    if (!unknown) {
      if (isNaN(input.hour) || input.hour < 0 || input.hour > 23) return showErr('err-saju', '태어난 시를 0~23시 사이로 넣어 주세요. (오후 3시 → 15시)');
      if (isNaN(input.minute) || input.minute < 0 || input.minute > 59) return showErr('err-saju', '태어난 분을 0~59분 사이로 넣어 주세요.');
    }
    saveLast(input);
    try { renderSaju(input); }
    catch (e) { showErr('err-saju', e.message || '생년월일을 다시 확인해 주세요.'); }
  });

  function readCouple(form) {
    var a = { y: parseInt(form.elements.y1.value, 10), m: parseInt(form.elements.m1.value, 10), d: parseInt(form.elements.d1.value, 10) };
    var b = { y: parseInt(form.elements.y2.value, 10), m: parseInt(form.elements.m2.value, 10), d: parseInt(form.elements.d2.value, 10) };
    return { a: a, b: b };
  }
  function coupleChart(o) {
    return E.compute({
      year: o.y, month: o.m, day: o.d, timeUnknown: true, calendar: 'solar',
      gender: 'female', married: 'single', job: '-'
    });
  }

  var fl = $('#form-love');
  autoAdvance(fl, ['y1', 'm1', 'd1', 'y2', 'm2', 'd2']);
  fl.addEventListener('submit', function (ev) {
    ev.preventDefault();
    showErr('err-love', '');
    var c = readCouple(fl);
    var m1 = validDate(c.a) || (c.a.m > 0 && c.a.d > 31 ? '내 생년월일을 확인해 주세요.' : null);
    var m2 = validDate(c.b);
    if (m1) return showErr('err-love', '내 생년월일 — ' + m1);
    if (m2) return showErr('err-love', '상대 생년월일 — ' + m2);
    try {
      renderCouple(coupleChart(c.a), coupleChart(c.b), 'lover');
    } catch (e) { showErr('err-love', e.message || '생년월일을 다시 확인해 주세요.'); }
  });

  var fr = $('#form-rel');
  autoAdvance(fr, ['y1', 'm1', 'd1', 'y2', 'm2', 'd2']);
  fr.addEventListener('submit', function (ev) {
    ev.preventDefault();
    showErr('err-rel', '');
    var c = readCouple(fr);
    var m1 = validDate(c.a), m2 = validDate(c.b);
    if (m1) return showErr('err-rel', '내 생년월일 — ' + m1);
    if (m2) return showErr('err-rel', '상대 생년월일 — ' + m2);
    try {
      renderCouple(coupleChart(c.a), coupleChart(c.b), fr.elements.rel.value);
    } catch (e) { showErr('err-rel', e.message || '생년월일을 다시 확인해 주세요.'); }
  });

  var fy = $('#form-year');
  autoAdvance(fy, ['year', 'month', 'day']);
  var selYear = $('#target-year');
  (function fillYears() {
    var nowY = new Date().getFullYear();
    var list = [];
    for (var y = Math.max(2026, nowY); y <= Math.max(2026, nowY) + 5; y++) list.push(y);
    list.forEach(function (y) {
      var gz = E.yearGanZhi(y);
      var o = document.createElement('option');
      o.value = y;
      o.textContent = y + '년 ' + gz.gan + gz.zhi + '년 (' + E.helpers.zhiInfo(gz.zhi).animal + '의 해)';
      selYear.appendChild(o);
    });
  })();
  fy.addEventListener('submit', function (ev) {
    ev.preventDefault();
    showErr('err-year', '');
    var dt = readDate(fy);
    var msg = validDate(dt);
    if (msg) return showErr('err-year', msg);
    var input = {
      year: dt.y, month: dt.m, day: dt.d, timeUnknown: true, calendar: 'solar',
      gender: fy.querySelector('input[name=gender]:checked').value, married: 'married', job: '-'
    };
    saveLast(input);
    try { renderYear(E.compute(input), parseInt(selYear.value, 10)); }
    catch (e) { showErr('err-year', e.message); }
  });

  var fd = $('#form-daewoon');
  autoAdvance(fd, ['year', 'month', 'day']);
  fd.addEventListener('submit', function (ev) {
    ev.preventDefault();
    showErr('err-daewoon', '');
    var dt = readDate(fd);
    var msg = validDate(dt);
    if (msg) return showErr('err-daewoon', msg);
    var input = {
      year: dt.y, month: dt.m, day: dt.d, timeUnknown: true, calendar: 'solar',
      gender: fd.querySelector('input[name=gender]:checked').value, married: 'married', job: '-'
    };
    saveLast(input);
    try { renderDaewoon(E.compute(input)); }
    catch (e) { showErr('err-daewoon', e.message); }
  });

  /* ============================================================
     결과 렌더링 — 공통 조각
     ============================================================ */
  function pillarGrid(chart) {
    var order = [['year', '년주'], ['month', '월주'], ['day', '일주'], ['time', '시주']];
    return '<div class="pillars">' + order.map(function (o) {
      var k = o[0], lab = o[1], p = chart.pillars[k];
      if (!p) {
        return '<div class="pill"><div class="lab">' + lab + '</div><div class="han" style="color:#C9BAAD">?</div><div class="ko">시간 모름</div></div>';
      }
      var gi = E.helpers.ganInfo(p.gan), zi = E.helpers.zhiInfo(p.zhi);
      var ss = k === 'day' ? '나' : (chart.shiShen[k] || '');
      return '<div class="pill' + (k === 'day' ? ' day' : '') + '">' +
        '<div class="lab">' + lab + '</div>' +
        '<div class="han" style="color:' + EL_COLOR[gi.el] + '">' + p.gan + '</div>' +
        '<div class="han" style="color:' + EL_COLOR[zi.el] + '">' + p.zhi + '</div>' +
        '<div class="ko">' + gi.el + ' · ' + zi.el + '</div>' +
        (ss ? '<span class="ss">' + ss + '</span>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  var PILLAR_HELP = '<p class="helper" style="margin-top:8px">일주는 나, 년주는 초년·조상, 월주는 청년·부모, 시주는 말년·자식의 자리예요.</p>';

  function elementBars(chart) {
    return '<div class="elements"><h3>오행의 균형 — ' + (chart.input.timeUnknown ? '6글자 기준' : '8글자 기준') + '</h3>' +
      ELS.map(function (el) {
        var s = chart.elements[el];
        return '<div class="el"><span class="nm" style="color:' + EL_COLOR[el] + '">' + el + '</span>' +
          '<span class="bar"><i style="width:' + Math.max(s.pct, 2) + '%;background:linear-gradient(90deg,' + EL_COLOR[el] + '99,' + EL_COLOR[el] + ')"></i></span>' +
          '<span class="num">' + s.count + '개 · ' + s.pct + '%</span></div>';
      }).join('') +
      (chart.missing.length ? '<p class="helper" style="margin-top:12px">' + chart.missing.join('·') + ' 기운이 비어 있어요.</p>' : '') +
      '</div>';
  }

  function headBlock(chart) {
    var age = E.ageOf(chart);
    return '<div class="result-head">' +
      '<div class="who">' + esc(chart.solarText) + (chart.input.calendar === 'solar' ? ' · ' + esc(chart.lunarText) : '') + '</div>' +
      '<div class="big">' + esc(chart.profile.emoji + ' ' + chart.profile.title) + '</div>' +
      '<div class="badge">' + chart.ilju + '일주 · ' + chart.shengXiao + '띠 · 만 ' + age + '세</div>' +
      '</div>';
  }

  function tabBar(tabs) {
    return '<div class="tabs" role="tablist">' + tabs.map(function (t, i) {
      return '<button type="button" role="tab" class="' + (i === 0 ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function bindTabs(root) {
    var tabs = $$('.tabs button', root);
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        $$('.tabpane', root).forEach(function (p) { p.classList.remove('on'); });
        var pane = $('.tabpane[data-pane="' + b.dataset.tab + '"]', root);
        if (pane) pane.classList.add('on');
      });
    });
  }

  function shareRow(text, title) {
    return '<div class="soft"><h3>친구에게 공유하기</h3>' +
      '<div class="sharebox" id="share-preview">' + esc(text) + '</div>' +
      '<button class="cta" type="button" data-share>' + (navigator.share ? '공유하기 📤' : '복사해서 보내기 📋') + '</button>' +
      '<button class="cta ghost" type="button" data-copy style="margin-top:10px">문구 복사하기 📋</button>' +
      '</div>';
  }
  function bindShare(root, text) {
    var copyBtn = $('[data-copy]', root);
    var shareBtn = $('[data-share]', root);
    if (copyBtn) copyBtn.addEventListener('click', function () { copy(text); });
    if (shareBtn) shareBtn.addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: '우럭여사의 도파민 사주', text: text }).catch(function () { });
      } else { copy(text); }
    });
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('복사했어요. 붙여넣기만 하세요!'); },
        function () { fallbackCopy(text); });
    } else { fallbackCopy(text); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('복사했어요. 붙여넣기만 하세요!'); }
    catch (e) { toast('복사가 안 돼요. 길게 눌러 복사해 주세요.'); }
    document.body.removeChild(ta);
  }

  function resultLinks(showAgain) {
    return '<div class="soft" style="text-align:center">' +
      '<h3>✨ 내 피부·건강 나이에 딱 맞는 1:1 무료 체크</h3>' +
      '<p>우럭여사가 부담 없이 봐드려요. 궁금한 점은 카톡으로 편하게 물어보세요 😊</p>' +
      '<a class="linkbtn kakao" href="https://open.kakao.com/o/sDP01VYi" target="_blank" rel="noopener" style="margin-top:6px">💬 카톡 1:1 무료 피부·건강 체크</a>' +
      '<a class="linkbtn magazine" href="https://jhj87900-cmd.github.io/wurok-magazine/" target="_blank" rel="noopener" style="margin-top:10px">📖 우럭여사 매거진 보기</a>' +
      '<a class="mk-more" href="https://link.inpock.co.kr/johyunju4143" target="_blank" rel="noopener" style="margin-top:12px">우럭여사 추천템 보기 ↗</a>' +
      (showAgain ? '<button class="cta ghost" type="button" data-again style="margin-top:10px">다른 사주 보기 🔮</button>' : '') +
      '</div>';
  }

  /* ============================================================
     내 사주 결과
     ============================================================ */
  function renderSaju(input) {
    var chart = E.compute(input);
    var a = E.analyze(chart);
    var root = $('#result-body');

    var tabs = [['summary', '요약'], ['personality', '성격'], ['love', '연애'], ['money', '재물'], ['job', '직업'], ['mbti', 'MBTI'], ['share', '공유']];

    var pHtml = headBlock(chart) + pillarGrid(chart) + PILLAR_HELP + elementBars(chart) +
      '<div class="quote"><p class="k">오늘의 한마디</p><p class="v">' + esc(a.summary[0]) + '</p></div>' +
      '<div class="quote" style="background:linear-gradient(135deg,#F3F7F1,#EFF4F7)"><p class="k">일주 한 줄</p><p class="v">' + esc(chart.iljuText) + '</p></div>' +
      tabBar(tabs) +

      '<div class="tabpane on" data-pane="summary">' +
      '<div class="soft"><h3>사주 요약</h3>' + a.summary.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      '<div class="soft"><h3>한눈에 보기</h3>' +
      '<div class="chips"><span class="chip warm">강점 · ' + esc(a.strength) + '</span>' +
      '<span class="chip">주의 · ' + esc(a.caution) + '</span>' +
      '<span class="chip cool">럭키 컬러 · ' + esc(a.luckyColor) + '</span>' +
      '<span class="chip cool">럭키 장소 · ' + esc(a.luckyPlace) + '</span></div>' +
      '<p style="margin-top:12px">' + esc(a.charm) + '</p></div>' +
      '</div>' +

      '<div class="tabpane" data-pane="personality">' +
      '<div class="soft"><h3>타고난 성격</h3>' + a.personality.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      '<div class="quote"><p class="k">당신의 매력</p><p class="v">' + esc(a.charm) + '</p></div>' +
      '<div class="soft"><h3>도파민 포인트</h3><p>' + esc(a.dopamine) + '</p><p class="helper">이런 순간에 가장 기분이 좋아지는 사람이에요.</p></div>' +
      '</div>' +

      '<div class="tabpane" data-pane="love">' +
      '<div class="soft"><h3>연애 스타일</h3><p>' + esc(a.love) + '</p></div>' +
      '<div class="soft"><h3>인연에 대하여</h3><p>' + esc(a.marriageNote) + '</p></div>' +
      '<div class="soft"><h3>마음에 새겨 두세요</h3><p>' + esc(chart.profile.kicker) + '</p></div>' +
      '</div>' +

      '<div class="tabpane" data-pane="money">' +
      '<div class="soft"><h3>재물 그릇</h3><p>' + esc(a.money) + '</p></div>' +
      '<div class="soft"><h3>돈이 들어오는 길</h3>' +
      (a.dominantTheme ? '<p>이 사주에서 가장 강한 기운은 <b>' + esc(a.dominantShi) + '</b> — ' + esc(a.dominantTheme.key) + '.</p><p>' + esc(a.dominantTheme.money) + '</p>' : '') +
      '</div>' +
      '</div>' +

      '<div class="tabpane" data-pane="job">' +
      '<div class="soft"><h3>잘 맞는 일</h3><ul class="list">' +
      a.job.map(function (j) { return '<li>' + esc(j) + '</li>'; }).join('') + '</ul>' +
      '<p style="margin-top:12px">' + esc(a.jobLine) + '</p></div>' +
      '<div class="soft"><h3>일할 때의 나</h3><p>' + esc(a.personality[0]) + '</p></div>' +
      '</div>' +

      '<div class="tabpane" data-pane="mbti">' +
      '<div class="score-card" style="background:linear-gradient(150deg,#FFF3EA,#F1EAF7)">' +
      '<div class="grade" style="font-size:40px;letter-spacing:.06em">' + esc(a.mbti) + '</div>' +
      '<p class="helper">사주로 본 성향과 가장 닮은 MBTI예요</p></div>' +
      '<div class="soft"><h3>왜 ' + esc(a.mbti) + '일까요?</h3><p>' + esc(a.mbtiWhy) + '</p>' +
      '<p>' + esc(chart.profile.strength) + '이 강점이고, ' + esc(chart.profile.caution) + ' — 이 점은 조심할 부분이에요.</p></div>' +
      '</div>' +

      '<div class="tabpane" data-pane="share">' + shareRow(E.shareText(chart, a), '공유') + '</div>' +

      resultLinks(true);

    root.innerHTML = pHtml;
    bindTabs(root);
    bindShare(root, E.shareText(chart, a));
    var again = $('[data-again]', root);
    if (again) again.addEventListener('click', function () { show('screen-saju'); });
    show('result');
  }

  /* ============================================================
     궁합 결과
     ============================================================ */
  function renderCouple(a, b, relType) {
    var r = E.compatibility(a, b, relType);
    var root = $('#result-body');
    var text = [
      '💞 우럭여사의 도파민 사주 — ' + r.relLabel,
      '나: ' + a.ilju + '일주 (' + a.profile.title + ')',
      '상대: ' + b.ilju + '일주 (' + b.profile.title + ')',
      '궁합 점수: ' + r.score + '점 · ' + r.grade,
      r.reasons[0] || '',
      '',
      '나도 보러 가기 → https://jhj87900-cmd.github.io/wurok-magazine/saju/'
    ].filter(Boolean).join('\n');

    root.innerHTML =
      '<div class="result-head"><div class="who">' + esc(r.relLabel) + '</div>' +
      '<div class="big">' + esc(r.gradeEmoji + ' ' + r.grade) + '</div></div>' +
      '<div class="score-card"><div class="ring" style="--p:' + r.score + '%"><div class="in"><b>' + r.score + '</b><small>점</small></div></div>' +
      '<p class="helper">같은 생년월일이라도 시간에 따라 조금 달라질 수 있어요. 재미로 봐 주세요.</p></div>' +

      '<div class="two" style="margin-top:6px">' +
      '<div class="mini"><span class="m-emoji">' + a.profile.emoji + '</span><span><span class="m-t">나</span><br><span class="m-n">' + a.ilju + '일주 · ' + esc(a.profile.title) + '</span></span></div>' +
      '<div class="mini"><span class="m-emoji">' + b.profile.emoji + '</span><span><span class="m-t">상대</span><br><span class="m-n">' + b.ilju + '일주 · ' + esc(b.profile.title) + '</span></span></div>' +
      '</div>' +

      '<div class="soft"><h3>서로의 속마음</h3><p>' + esc(r.hearts.a) + '</p><p>' + esc(r.hearts.b) + '</p></div>' +
      '<div class="soft"><h3>잘 맞는 점</h3><ul class="list good">' + r.reasons.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="soft"><h3>조심할 점</h3><ul class="list warn">' + r.watch.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="quote"><p class="k">우럭여사의 조언</p><p class="v">' + esc(r.relLine) + '</p></div>' +
      shareRow(text) +
      resultLinks(false);

    bindShare(root, text);
    show('result');
  }

  /* ============================================================
     신년운세 결과
     ============================================================ */
  function renderYear(chart, year) {
    var root = $('#result-body');
    var nowY = new Date().getFullYear();
    var years = [];
    for (var y = year - 1; y <= year + 2; y++) { if (y >= nowY) years.push(y); }
    if (!years.length) years = [year];

    function draw(selYear) {
      var f = E.yearFortune(chart, selYear);
      var text = [
        '🎊 우럭여사의 도파민 사주 — ' + selYear + '년 신년운세',
        chart.input.year + '.' + chart.input.month + '.' + chart.input.day + '생 · ' + chart.ilju + '일주',
        selYear + '년 ' + f.ganZhi + '년 · ' + f.grade + ' (' + f.score + '점)',
        f.total,
        '재물: ' + f.money,
        '',
        '나도 보러 가기 → https://jhj87900-cmd.github.io/wurok-magazine/saju/'
      ].join('\n');

      root.innerHTML =
        '<div class="result-head"><div class="who">' + chart.input.year + '.' + chart.input.month + '.' + chart.input.day + '생 · ' + chart.ilju + '일주</div>' +
        '<div class="big">' + selYear + '년, ' + f.grade + '</div>' +
        '<div class="badge">' + f.ganZhi + '년 · ' + f.shengXiao + '의 해 · ' + f.score + '점</div></div>' +
        '<div class="tabs" style="position:static">' + years.map(function (yy) {
          return '<button type="button" data-y="' + yy + '" class="' + (yy === selYear ? 'on' : '') + '">' + yy + '년</button>';
        }).join('') + '</div>' +
        '<div class="quote"><p class="k">올해의 기운</p><p class="v">' + esc(f.total) + '</p></div>' +
        '<div class="soft"><h3>💼 직업운</h3><p>' + esc(f.job) + '</p></div>' +
        '<div class="soft"><h3>💰 재물운</h3><p>' + esc(f.money) + '</p></div>' +
        '<div class="soft"><h3>💗 연애·인간관계</h3><p>' + esc(f.love) + '</p></div>' +
        '<div class="soft"><h3>🌿 건강운</h3><p>' + esc(f.health) + '</p></div>' +
        '<div class="soft"><h3>올해의 작은 부적</h3>' +
        '<div class="chips"><span class="chip cool">행운의 달 · ' + esc(f.luckyMonth) + '</span>' +
        '<span class="chip warm">행운의 색 · ' + esc(f.luckyColor) + '</span>' +
        '<span class="chip">기운 · ' + esc(f.shiShen) + '</span></div></div>' +
        shareRow(text) + resultLinks(true);

      $$('[data-y]', root).forEach(function (btn) {
        btn.addEventListener('click', function () { draw(parseInt(btn.dataset.y, 10)); });
      });
      bindShare(root, text);
      var again = $('[data-again]', root);
      if (again) again.addEventListener('click', function () { show('screen-year'); });
      show('result');
    }
    draw(year);
  }

  /* ============================================================
     대운 결과
     ============================================================ */
  function dwRow(d, now) {
    return '<div class="dw-row' + (now ? ' now' : '') + '">' +
      '<div class="dw-gz">' + d.ganZhi + '</div>' +
      '<div class="dw-body">' +
      '<div class="yr">' + d.startYear + '~' + d.endYear + '년 · 만 ' + d.startAge + '~' + d.endAge + '세' + (now ? ' · 지금' : '') + '</div>' +
      '<div class="nm">' + esc(d.shiShen + ' — ' + d.title) + '</div>' +
      '<p>' + esc(d.line) + '</p>' +
      '</div></div>';
  }

  function renderDaewoon(chart) {
    var d = E.daewoon(chart);
    var root = $('#result-body');
    var cur = d.current;
    var text = [
      '📅 우럭여사의 도파민 사주 — 대운',
      chart.input.year + '.' + chart.input.month + '.' + chart.input.day + '생 · ' + chart.ilju + '일주',
      '지금 대운: ' + cur.ganZhi + ' (' + cur.startYear + '~' + cur.endYear + ') — ' + cur.title,
      cur.line,
      '',
      '나도 보러 가기 → https://jhj87900-cmd.github.io/wurok-magazine/saju/'
    ].join('\n');

    root.innerHTML =
      '<div class="result-head"><div class="who">' + chart.input.year + '.' + chart.input.month + '.' + chart.input.day + '생 · ' + chart.ilju + '일주</div>' +
      '<div class="big">지금은 ' + esc(cur.title) + '</div>' +
      '<div class="badge">' + cur.ganZhi + ' 대운 · ' + cur.startYear + '~' + cur.endYear + '년 (만 ' + cur.startAge + '~' + cur.endAge + '세)</div></div>' +

      '<div class="quote"><p class="k">지금 흐르는 10년</p><p class="v">' + esc(cur.line) + '</p></div>' +
      '<div class="soft"><h3>이 대운에 하면 좋은 일</h3><p>' + esc(cur.theme.money) + '</p><p>' + esc(cur.theme.love) + '</p></div>' +

      (d.past.length ? '<div class="soft"><h3>지나온 대운</h3>' + d.past.map(function (x) { return dwRow(x, false); }).join('') + '</div>' : '') +
      (d.future.length ? '<div class="soft"><h3>앞으로 올 대운</h3>' + d.future.map(function (x) { return dwRow(x, false); }).join('') + '</div>' : '') +

      '<div class="soft"><h3>대운은 이렇게 봐요</h3><p>대운은 10년마다 찾아오는 큰 계절이에요. 그 계절에 어떤 기운이 들어오는지 보면, 언제 힘을 빼고 언제 밀어붙일지 알 수 있어요.</p>' +
      '<p class="helper">대운이 바뀌는 해에는 생활의 큰 결정(이사·사업·이직)을 서두르지 말고, 새 계절의 기운을 먼저 살펴보세요.</p></div>' +
      shareRow(text) + resultLinks(true);

    bindShare(root, text);
    var again = $('[data-again]', root);
    if (again) again.addEventListener('click', function () { show('screen-daewoon'); });
    show('result');
  }

  /* ---------- 초기화 ---------- */
  ensureLib(function () {
    if (!window.SajuEngine) {
      $('#home').classList.remove('on');
      return;
    }
    E = window.SajuEngine;
  });
})();
