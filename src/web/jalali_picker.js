/* Global Native Jalali (Shamsi) Date Picker v2 - Built-in Day / Month / Year Grid Views (Zero Native Selects) */
(function () {
  if (window.__ehJalaliPickerLoaded) return;
  window.__ehJalaliPickerLoaded = true;

  var MONTHS = [
    '\u0641\u0631\u0648\u0631\u062f\u06cc\u0646',
    '\u0627\u0631\u062f\u06cc\u0628\u0647\u0634\u062a',
    '\u062e\u0631\u062f\u0627\u062f',
    '\u062a\u06cc\u0631',
    '\u0645\u0631\u062f\u0627\u062f',
    '\u0634\u0647\u0631\u06cc\u0648\u0631',
    '\u0645\u0647\u0631',
    '\u0622\u0628\u0627\u0646',
    '\u0622\u0630\u0631',
    '\u062f\u06cc',
    '\u0628\u0647\u0645\u0646',
    '\u0627\u0633\u0641\u0646\u062f'
  ];
  var WDAYS = ['\u0634', '\u06cc', '\u062f', '\u0633', '\u0686', '\u067e', '\u062c'];
  var FA_DIG = '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9';

  function tdiv(a, b) { return ~~(a / b); }
  function tmod(a, b) { return a - tdiv(a, b) * b; }
  function toFa(v) { return String(v).replace(/[0-9]/g, function (d) { return FA_DIG[Number(d)]; }); }
  function toEn(s) {
    return String(s || '')
      .replace(/[\u06f0-\u06f9]/g, function (c) { return String(c.charCodeAt(0) - 0x06f0); })
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function jalCal(jy) {
    var breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
    var gy = jy + 621, leapJ = -14, jp = breaks[0], jump = 0;
    for (var i = 1; i < breaks.length; i++) {
      var jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + tdiv(jump, 33) * 8 + tdiv(tmod(jump, 33), 4);
      jp = jm;
    }
    var n = jy - jp;
    leapJ = leapJ + tdiv(n, 33) * 8 + tdiv(tmod(n, 33) + 3, 4);
    if (tmod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    var leapG = tdiv(gy, 4) - tdiv((tdiv(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + tdiv(jump + 4, 33) * 33;
    var leap = tmod(tmod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap: leap, gy: gy, march: march };
  }
  function g2d(gy, gm, gd) {
    var d = tdiv((gy + tdiv(gm - 8, 6) + 100100) * 1461, 4) + tdiv(153 * tmod(gm + 9, 12) + 2, 5) + gd - 34840408;
    return d - tdiv(tdiv(gy + 100100 + tdiv(gm - 8, 6), 100) * 3, 4) + 752;
  }
  function d2g(jdn) {
    var j = 4 * jdn + 139361631;
    j = j + tdiv(tdiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = tdiv(tmod(j, 1461), 4) * 5 + 308;
    var gd = tdiv(tmod(i, 153), 5) + 1;
    var gm = tmod(tdiv(i, 153), 12) + 1;
    var gy = tdiv(j, 1461) - 100100 + tdiv(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }
  function j2d(jy, jm, jd) {
    var r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - tdiv(jm, 7) * (jm - 7) + jd - 1;
  }
  function d2j(jdn) {
    var g = d2g(jdn), jy = g.gy - 621, r = jalCal(jy);
    var k = jdn - g2d(g.gy, 3, r.march);
    if (k >= 0) {
      if (k <= 185) return { jy: jy, jm: 1 + tdiv(k, 31), jd: tmod(k, 31) + 1 };
      k -= 186;
    } else {
      jy -= 1; k += 179;
      if (r.leap === 1) k += 1;
    }
    return { jy: jy, jm: 7 + tdiv(k, 30), jd: tmod(k, 30) + 1 };
  }
  function monthLen(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return jalCal(jy).leap === 0 ? 30 : 29;
  }
  function todayJ() {
    var d = new Date();
    return d2j(g2d(d.getFullYear(), d.getMonth() + 1, d.getDate()));
  }
  function parseJ(val) {
    var m = toEn(val).match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (!m) return null;
    var jy = Number(m[1]), jm = Number(m[2]), jd = Number(m[3]);
    if (jy < 1300 || jy > 1500 || jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;
    return { jy: jy, jm: jm, jd: jd };
  }
  function fmtJ(j) { return j.jy + '/' + pad2(j.jm) + '/' + pad2(j.jd); }

  var pop = null, activeInput = null, viewY = 1405, viewM = 1, viewMode = 'days', yearBase = 1400;

  function closePop() {
    if (pop) { pop.classList.remove('is-open'); pop.style.display = 'none'; }
    activeInput = null;
    viewMode = 'days';
  }

  function ensurePop() {
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'ehJalaliPop'; pop.className = 'eh-jp-pop'; pop.style.display = 'none';
    pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
    document.body.appendChild(pop);
    document.addEventListener('mousedown', function (e) {
      if (!activeInput || !pop || pop.style.display === 'none') return;
      if (pop.contains(e.target) || e.target === activeInput || (e.target.closest && e.target.closest('.eh-jp-trig'))) return;
      closePop();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pop && pop.style.display !== 'none') { e.preventDefault(); e.stopImmediatePropagation(); closePop(); }
    }, true);
    window.addEventListener('resize', function () { if (activeInput) positionPop(); });
    return pop;
  }

  function positionPop() {
    if (!pop || !activeInput) return;
    var r = activeInput.getBoundingClientRect(), pw = 296, ph = 326;
    var vw = window.innerWidth, vh = window.innerHeight;
    var top = r.bottom + 6;
    if (top + ph > vh - 12 && r.top - ph - 6 > 12) top = r.top - ph - 6;
    if (top < 10) top = 10;
    var left = r.right - pw;
    if (left < 10) left = 10;
    if (left + pw > vw - 10) left = vw - pw - 10;
    pop.style.top = Math.round(top) + 'px';
    pop.style.left = Math.round(left) + 'px';
  }

  function commitDate(jObj) {
    if (!activeInput) return;
    activeInput.value = jObj ? fmtJ(jObj) : '';
    activeInput.dispatchEvent(new Event('input', { bubbles: true }));
    activeInput.dispatchEvent(new Event('change', { bubbles: true }));
    closePop();
  }

  function renderPop() {
    var p = ensurePop(), td = todayJ(), sel = activeInput ? parseJ(activeInput.value) : null;
    var bodyHtml = '';

    if (viewMode === 'months') {
      bodyHtml = '<div class="eh-jp-mgrid">' + MONTHS.map(function (mn, i) {
        var cls = 'eh-jp-mcell' + (viewM === i + 1 ? ' is-sel' : '') + (td.jy === viewY && td.jm === i + 1 ? ' is-today' : '');
        return '<button type="button" class="' + cls + '" data-pick-m="' + (i + 1) + '">' + mn + '</button>';
      }).join('') + '</div>';
    } else if (viewMode === 'years') {
      var yCells = [];
      for (var yy = yearBase; yy < yearBase + 12; yy++) {
        var yCls = 'eh-jp-mcell' + (viewY === yy ? ' is-sel' : '') + (td.jy === yy ? ' is-today' : '');
        yCells.push('<button type="button" class="' + yCls + '" data-pick-y="' + yy + '">' + toFa(yy) + '</button>');
      }
      bodyHtml = '<div class="eh-jp-mgrid">' + yCells.join('') + '</div>';
    } else {
      var mLen = monthLen(viewY, viewM), firstWd = (j2d(viewY, viewM, 1) + 2) % 7;
      var cells = '';
      for (var b = 0; b < firstWd; b++) cells += '<span class="eh-jp-empty"></span>';
      for (var d = 1; d <= mLen; d++) {
        var wd = (firstWd + d - 1) % 7, cls = 'eh-jp-day';
        if (wd === 6) cls += ' is-fri';
        if (td.jy === viewY && td.jm === viewM && td.jd === d) cls += ' is-today';
        if (sel && sel.jy === viewY && sel.jm === viewM && sel.jd === d) cls += ' is-sel';
        cells += '<button type="button" class="' + cls + '" data-jd="' + d + '">' + toFa(d) + '</button>';
      }
      bodyHtml =
        '<div class="eh-jp-wdays">' + WDAYS.map(function (w, i) { return '<span' + (i === 6 ? ' class="is-fri"' : '') + '>' + w + '</span>'; }).join('') + '</div>' +
        '<div class="eh-jp-grid">' + cells + '</div>';
    }

    var centerBtns = viewMode === 'years'
      ? '<button type="button" class="eh-jp-pill active" id="ehJpYBtn">' + toFa(yearBase) + ' \u2013 ' + toFa(yearBase + 11) + '</button>'
      : '<button type="button" class="eh-jp-pill' + (viewMode === 'months' ? ' active' : '') + '" id="ehJpMBtn">' + MONTHS[viewM - 1] + ' <small>\u25be</small></button>' +
        '<button type="button" class="eh-jp-pill" id="ehJpYBtn">' + toFa(viewY) + ' <small>\u25be</small></button>';

    p.innerHTML =
      '<div class="eh-jp-head">' +
        '<button type="button" class="eh-jp-nav" data-jp-nav="-1" title="\u0642\u0628\u0644"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>' +
        '<div class="eh-jp-sels">' + centerBtns + '</div>' +
        '<button type="button" class="eh-jp-nav" data-jp-nav="1" title="\u0628\u0639\u062f"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>' +
      '</div>' +
      bodyHtml +
      '<div class="eh-jp-foot">' +
        '<button type="button" class="eh-jp-fbtn is-today" id="ehJpToday">\u0627\u0645\u0631\u0648\u0632 (' + toFa(fmtJ(td)) + ')</button>' +
        '<button type="button" class="eh-jp-fbtn is-clr" id="ehJpClr">\u067e\u0627\u06a9 \u06a9\u0631\u062f\u0646</button>' +
      '</div>';

    p.querySelectorAll('[data-jp-nav]').forEach(function (btn) {
      btn.onclick = function () {
        var delta = Number(btn.getAttribute('data-jp-nav'));
        if (viewMode === 'years') yearBase += delta * 12;
        else if (viewMode === 'months') viewY += delta;
        else { viewM += delta; if (viewM < 1) { viewM = 12; viewY -= 1; } else if (viewM > 12) { viewM = 1; viewY += 1; } }
        renderPop();
      };
    });
    var mb = p.querySelector('#ehJpMBtn');
    if (mb) mb.onclick = function () { viewMode = (viewMode === 'months') ? 'days' : 'months'; renderPop(); };
    var yb = p.querySelector('#ehJpYBtn');
    if (yb) yb.onclick = function () { if (viewMode === 'years') viewMode = 'days'; else { yearBase = viewY - 5; viewMode = 'years'; } renderPop(); };
    p.querySelectorAll('[data-pick-m]').forEach(function (b) { b.onclick = function () { viewM = Number(b.getAttribute('data-pick-m')); viewMode = 'days'; renderPop(); }; });
    p.querySelectorAll('[data-pick-y]').forEach(function (b) { b.onclick = function () { viewY = Number(b.getAttribute('data-pick-y')); viewMode = 'months'; renderPop(); }; });
    p.querySelectorAll('[data-jd]').forEach(function (db) { db.onclick = function () { commitDate({ jy: viewY, jm: viewM, jd: Number(db.getAttribute('data-jd')) }); }; });
    p.querySelector('#ehJpToday').onclick = function () { commitDate(todayJ()); };
    p.querySelector('#ehJpClr').onclick = function () { commitDate(null); };
  }

  function openFor(inp) {
    if (!inp || inp.disabled || inp.readOnly) return;
    activeInput = inp;
    var cur = parseJ(inp.value) || todayJ();
    viewY = cur.jy; viewM = cur.jm; viewMode = 'days';
    var p = ensurePop();
    renderPop();
    p.style.display = 'block';
    positionPop();
    requestAnimationFrame(function () { p.classList.add('is-open'); });
  }

  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && t.tagName === 'INPUT' && (t.hasAttribute('data-jalali') || t.classList.contains('eh-jalali-inp'))) openFor(t);
  });
  document.addEventListener('click', function (e) {
    var trig = e.target && e.target.closest ? e.target.closest('.eh-jp-trig') : null;
    if (trig) {
      var inp = trig.parentElement && trig.parentElement.querySelector('input[data-jalali], input.eh-jalali-inp');
      if (inp) { inp.focus(); openFor(inp); }
      return;
    }
    var t = e.target;
    if (t && t.tagName === 'INPUT' && (t.hasAttribute('data-jalali') || t.classList.contains('eh-jalali-inp'))) openFor(t);
  });

  window.ehJalali = { todayStr: function () { return fmtJ(todayJ()); }, toFa: toFa, toEn: toEn, openFor: openFor, close: closePop };
})();
