/* Phase 3: Student 360 Advanced Profile - Exams, Qualitative Eval, Scientific Outputs + Payments, Template Editor & AI Profile Synthesis */
(function () {
  if (window.__ehOpsPhase3Loaded) return;
  window.__ehOpsPhase3Loaded = true;

  var T = {
    aiTitle: '\u062c\u0645\u0639\u200c\u0628\u0646\u062f\u06cc \u0647\u0648\u0634\u0645\u0646\u062f \u067e\u0631\u0648\u0646\u062f\u0647 \u0637\u0644\u0628\u0647',
    aiSub: '\u062a\u062c\u0645\u06cc\u0639 \u0633\u0648\u0627\u0628\u0642 \u062d\u0636\u0648\u0631\u060c \u063a\u06cc\u0628\u062a\u200c\u0647\u0627\u060c \u0622\u0632\u0645\u0648\u0646\u200c\u0647\u0627\u060c \u0646\u0638\u0631 \u0627\u0631\u0632\u06cc\u0627\u0628\u200c\u0647\u0627 \u0648 \u062e\u0631\u0648\u062c\u06cc\u200c\u0647\u0627\u06cc \u0639\u0644\u0645\u06cc',
    aiGenBtn: '\u062a\u0648\u0644\u06cc\u062f \u062c\u0645\u0639\u200c\u0628\u0646\u062f\u06cc \u0647\u0648\u0634\u0645\u0646\u062f',
    aiRefreshBtn: '\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc \u062a\u062d\u0644\u06cc\u0644',
    aiWorking: '\u062f\u0631 \u062d\u0627\u0644 \u062a\u062d\u0644\u06cc\u0644 \u067e\u0631\u0648\u0646\u062f\u0647...',
    aiEmpty: '\u0628\u0631\u0627\u06cc \u062f\u0631\u06cc\u0627\u0641\u062a \u062e\u0644\u0627\u0635\u0647 \u062a\u062d\u0644\u06cc\u0644\u06cc \u062c\u0627\u0645\u0639 \u0627\u0632 \u0648\u0636\u0639\u06cc\u062a \u0639\u0644\u0645\u06cc \u0648 \u0638\u0631\u0641\u06cc\u062a \u0627\u06cc\u0646 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u060c \u062f\u06a9\u0645\u0647 \u0628\u0627\u0644\u0627 \u0631\u0627 \u0628\u0632\u0646\u06cc\u062f.',
    btnTpl: '\u0642\u0627\u0644\u0628 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u062e\u0631\u0648\u062c\u06cc\u200c\u0647\u0627',
    btnEval: '\u0622\u0632\u0645\u0648\u0646 \u0648 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc',
    btnAddOutput: '+ \u0627\u0641\u0632\u0648\u062f\u0646 \u062e\u0631\u0648\u062c\u06cc',
    preExam: '\u067e\u06cc\u0634\u200c\u0622\u0632\u0645\u0648\u0646',
    postExam: '\u067e\u0633\u200c\u0622\u0632\u0645\u0648\u0646',
    exNone: '\u062b\u0628\u062a\u200c\u0646\u0634\u062f\u0647',
    exAtt: '\u0634\u0631\u06a9\u062a \u06a9\u0631\u062f\u0647',
    exAbs: '\u063a\u0627\u06cc\u0628',
    lblScore: '\u0646\u0645\u0631\u0647 / \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc',
    lblEvalNote: '\u0646\u0638\u0631 \u06a9\u06cc\u0641\u06cc \u0627\u0631\u0632\u06cc\u0627\u0628 \u062f\u0631 \u0627\u06cc\u0646 \u062f\u0648\u0631\u0647',
    lblEvaluator: '\u0646\u0627\u0645 \u0627\u0631\u0632\u06cc\u0627\u0628',
    lblFormat: '\u0642\u0627\u0644\u0628 \u062e\u0631\u0648\u062c\u06cc',
    lblOutTitle: '\u0639\u0646\u0648\u0627\u0646 \u062e\u0631\u0648\u062c\u06cc',
    lblOutStatus: '\u0648\u0636\u0639\u06cc\u062a \u067e\u0630\u06cc\u0631\u0634',
    lblDue1: '\u062a\u062d\u0648\u06cc\u0644 \u0645\u0631\u062d\u0644\u0647 \u06f1',
    lblDue2: '\u062a\u062d\u0648\u06cc\u0644 \u0645\u0631\u062d\u0644\u0647 \u06f2',
    lblDueF: '\u062a\u062d\u0648\u06cc\u0644 \u0646\u0647\u0627\u06cc\u06cc',
    lblFinalScore: '\u0646\u0645\u0631\u0647 \u0646\u0647\u0627\u06cc\u06cc \u062e\u0631\u0648\u062c\u06cc',
    lblCritSec: '\u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u0633\u0627\u062e\u062a\u0627\u0631\u06cc \u062e\u0631\u0648\u062c\u06cc',
    lblPaySec: '\u062d\u0645\u0627\u06cc\u062a \u0645\u0627\u0644\u06cc \u067e\u0631\u062f\u0627\u062e\u062a\u200c\u0634\u062f\u0647',
    btnAddPay: '+ \u062b\u0628\u062a \u067e\u0631\u062f\u0627\u062e\u062a',
    phAmount: '\u0645\u0628\u0644\u063a (\u0639\u062f\u062f)',
    phPayDate: '\u062a\u0627\u0631\u06cc\u062e \u067e\u0631\u062f\u0627\u062e\u062a',
    phPayNote: '\u0634\u0631\u062d (\u0645\u062b\u0644\u0627\u064b: \u0646\u0648\u0628\u062a \u0627\u0648\u0644)',
    save: '\u0630\u062e\u06cc\u0631\u0647',
    cancel: '\u0627\u0646\u0635\u0631\u0627\u0641',
    edit: '\u0648\u06cc\u0631\u0627\u06cc\u0634',
    savedOk: '\u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.',
    errConn: '\u062e\u0637\u0627 \u062f\u0631 \u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u0631.',
    stDraft: '\u062f\u0631 \u062d\u0627\u0644 \u0646\u06af\u0627\u0631\u0634',
    stSubmitted: '\u062a\u062d\u0648\u06cc\u0644 \u0634\u062f\u0647',
    stRevision: '\u0646\u06cc\u0627\u0632\u0645\u0646\u062f \u0627\u0635\u0644\u0627\u062d',
    stApproved: '\u062a\u0623\u06cc\u06cc\u062f \u0648 \u067e\u0630\u06cc\u0631\u0634\u200c\u0634\u062f\u0647',
    stRejected: '\u0631\u062f \u0634\u062f\u0647',
    tplTitle: '\u0642\u0627\u0644\u0628 \u062e\u0631\u0648\u062c\u06cc\u200c\u0647\u0627\u06cc \u0639\u0644\u0645\u06cc \u0648 \u0645\u0639\u06cc\u0627\u0631\u0647\u0627\u06cc \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc',
    tplSub: '\u0642\u0627\u0644\u0628\u200c\u0647\u0627 \u0648 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u0631\u0627 \u0647\u0631 \u0632\u0645\u0627\u0646 \u0628\u062f\u0648\u0646 \u062a\u063a\u06cc\u06cc\u0631 \u06a9\u062f \u062c\u0627\u06cc\u06af\u0632\u06cc\u0646 \u06a9\u0646\u06cc\u062f.'
  };

  var OUT_ST = {
    draft: { lbl: T.stDraft, cls: 'os-draft' },
    submitted: { lbl: T.stSubmitted, cls: 'os-sub' },
    revision: { lbl: T.stRevision, cls: 'os-rev' },
    approved: { lbl: T.stApproved, cls: 'os-ok' },
    rejected: { lbl: T.stRejected, cls: 'os-rej' }
  };

  var _p3Cache = {};
  function faNum(n) { try { return Number(n || 0).toLocaleString('fa-IR'); } catch (_) { return String(n || 0); } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function normKey(s) { return String(s || '').replace(/\u064a/g, '\u06cc').replace(/\u0643/g, '\u06a9').replace(/[\s\u200c]+/g, ' ').trim().toLowerCase(); }
  function todayJalali() {
    try {
      var parts = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var y = '', m = '', d = '';
      parts.forEach(function (p) { if (p.type === 'year') y = p.value; if (p.type === 'month') m = p.value; if (p.type === 'day') d = p.value; });
      if (y && m && d) return y + '/' + m + '/' + d;
    } catch (_) {}
    var dt = new Date();
    return dt.getFullYear() + '/' + String(dt.getMonth() + 1).padStart(2, '0') + '/' + String(dt.getDate()).padStart(2, '0');
  }
  function toast(msg, isErr) {
    if (window.showToast) { window.showToast(msg); return; }
    var old = document.getElementById('eh-p3-toast'); if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'eh-p3-toast'; el.className = 'eh-acc-toast is-show ' + (isErr ? 'is-err' : 'is-ok'); el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentElement) el.remove(); }, 2800);
  }
  function apiFetch(url, opts) {
    var o = Object.assign({ credentials: 'same-origin' }, opts || {});
    if (o.body && typeof o.body === 'object' && !(o.body instanceof FormData)) {
      o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers || {});
      o.body = JSON.stringify(o.body);
    }
    return fetch(url, o).then(function (r) {
      if (r.status === 401) { window.location.href = '/login'; return { ok: false }; }
      return r.text().then(function (tx) {
        try { return JSON.parse(tx); } catch (_) { return { ok: false, error: T.errConn + ' (HTTP ' + r.status + ')' }; }
      });
    }).catch(function () { return { ok: false, error: T.errConn }; });
  }

  function extractDrawerContext(drTitle, drBody) {
    var cards = drBody.querySelectorAll('.eh-tl-course');
    var courses = [], groupsMap = {};
    cards.forEach(function (c) {
      var cn = c.querySelector('.eh-tl-course-name');
      var wg = c.querySelector('.eh-tl-wg-lbl');
      if (cn && cn.textContent.trim()) courses.push(cn.textContent.trim());
      if (wg && wg.textContent.trim()) groupsMap[wg.textContent.trim()] = true;
    });
    var loyEl = drTitle.querySelector('.eh-loy-badge');
    var activeVet = drBody.querySelector('#drVetSeg .eh-vet-opt.active');
    return {
      courses_count: courses.length,
      courses: courses.slice(0, 20),
      groups: Object.keys(groupsMap),
      loyalty: loyEl ? loyEl.textContent.trim() : '',
      vetting_status: activeVet ? activeVet.getAttribute('data-vet-val') : 'normal'
    };
  }

  function openOutputTemplateModal(onSaved) {
    apiFetch('/api/ops/p3/template/outputs').then(function (d) {
      if (!d || !d.ok) return;
      var tpl = d.template || { formats: [], criteria: [], default_unit: '\u062a\u0648\u0645\u0627\u0646' };
      var old = document.getElementById('ehP3TplModal'); if (old) old.remove();
      var bg = document.createElement('div'); bg.id = 'ehP3TplModal'; bg.className = 'eh-clist-backdrop';
      bg.innerHTML =
        '<div class="eh-clist-card eh-ops-modal-sm" role="dialog" aria-modal="true">' +
          '<div class="eh-clist-head"><div><strong>' + T.tplTitle + '</strong><div class="eh-clist-sub">' + T.tplSub + '</div></div><button type="button" class="eh-acc-close" data-mc>\u2715</button></div>' +
          '<div class="eh-clist-body" style="padding:16px 18px; display:flex; flex-direction:column; gap:12px;">' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0642\u0627\u0644\u0628\u200c\u0647\u0627\u06cc \u062e\u0631\u0648\u062c\u06cc (\u0647\u0631 \u062e\u0637 \u06cc\u06a9 \u0642\u0627\u0644\u0628)</span><textarea id="p3TplFmts" class="eh-acc-inp" rows="4">' + esc((tpl.formats || []).join('\n')) + '</textarea></label>' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0645\u0639\u06cc\u0627\u0631\u0647\u0627\u06cc \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u0633\u0627\u062e\u062a\u0627\u0631\u06cc (\u0647\u0631 \u062e\u0637 \u06cc\u06a9 \u0645\u0639\u06cc\u0627\u0631)</span><textarea id="p3TplCrits" class="eh-acc-inp" rows="5">' + esc((tpl.criteria || []).map(function (c) { return c.label || ''; }).join('\n')) + '</textarea></label>' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0648\u0627\u062d\u062f \u067e\u0648\u0644 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636 \u062d\u0645\u0627\u06cc\u062a \u0645\u0627\u0644\u06cc</span><input id="p3TplUnit" class="eh-acc-inp" value="' + esc(tpl.default_unit || '\u062a\u0648\u0645\u0627\u0646') + '" /></label>' +
          '</div>' +
          '<div class="eh-ops-mfoot"><button type="button" class="ghost-btn" data-mc>' + T.cancel + '</button><button type="button" class="primary-btn" id="p3TplSave">' + T.save + '</button></div>' +
        '</div>';
      document.body.appendChild(bg);
      var close = function () { document.removeEventListener('keydown', onEsc, true); bg.remove(); };
      var onEsc = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
      document.addEventListener('keydown', onEsc, true);
      var pDown = false, pUp = false;
      bg.addEventListener('pointerdown', function (e) { pDown = (e.target === bg); pUp = false; });
      bg.addEventListener('pointerup', function (e) { pUp = (e.target === bg); });
      bg.addEventListener('click', function (e) { if (pDown && pUp && e.target === bg) close(); pDown = pUp = false; });
      bg.querySelectorAll('[data-mc]').forEach(function (b) { b.onclick = close; });
      bg.querySelector('#p3TplSave').onclick = function () {
        var fmts = bg.querySelector('#p3TplFmts').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
        var crits = bg.querySelector('#p3TplCrits').value.split('\n').map(function (x, i) { return x.trim() ? { id: 'c_' + (i + 1), label: x.trim() } : null; }).filter(Boolean);
        var unit = bg.querySelector('#p3TplUnit').value.trim();
        apiFetch('/api/ops/p3/template/outputs', { method: 'POST', body: { formats: fmts, criteria: crits, default_unit: unit } }).then(function (r) {
          if (r && r.ok) { _p3Cache = {}; close(); toast(T.savedOk); if (onSaved) onSaved(); }
          else toast((r && r.error) || T.errConn, true);
        });
      };
    });
  }

  function renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, forceRefresh) {
    var cacheKey = studentName + '|' + studentPhone;
    var p = (!forceRefresh && _p3Cache[cacheKey])
      ? Promise.resolve(_p3Cache[cacheKey])
      : apiFetch('/api/ops/p3/student?name=' + encodeURIComponent(studentName) + '&phone=' + encodeURIComponent(studentPhone)).then(function (res) {
          if (res && res.ok) _p3Cache[cacheKey] = res;
          return res;
        });

    p.then(function (d) {
      if (!d || !d.ok) return;
      var tpl = d.template || { formats: [], criteria: [], default_unit: '\u062a\u0648\u0645\u0627\u0646' };
      var canEdit = !!d.can_edit, canFin = !!d.can_view_finance, canPay = !!d.can_manage_payments, canTpl = !!d.can_manage_template;
      var evalsByCourse = {}, outsByCourse = {};
      (d.evals || []).forEach(function (e) { evalsByCourse[normKey(e.course_title)] = e; });
      (d.outputs || []).forEach(function (o) {
        var ck = normKey(o.course_title);
        if (!outsByCourse[ck]) outsByCourse[ck] = [];
        outsByCourse[ck].push(o);
      });

      var oldAi = drBody.querySelector('#ehP3AiCard');
      if (oldAi) oldAi.remove();
      var aiCard = document.createElement('div');
      aiCard.id = 'ehP3AiCard';
      aiCard.className = 'eh-dr-sec glass-card eh-p3-ai-card';
      var aiObj = d.ai_summary;
      var aiBodyHtml = aiObj && aiObj.summary_text
        ? '<div class="eh-p3-ai-text">' + esc(aiObj.summary_text).replace(/\n/g, '<br/>') + '</div>'
        : '<div class="eh-p3-ai-empty">' + T.aiEmpty + '</div>';
      aiCard.innerHTML =
        '<div class="eh-p3-ai-head">' +
          '<div><strong>\u2726 ' + T.aiTitle + '</strong><div class="eh-ops-muted">' + T.aiSub + '</div></div>' +
          '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
            (canTpl ? '<button type="button" class="ghost-btn bi-mini-btn" id="ehP3TplBtn">' + T.btnTpl + '</button>' : '') +
            '<button type="button" class="primary-btn bi-mini-btn" id="ehP3AiGenBtn">' + (aiObj ? T.aiRefreshBtn : T.aiGenBtn) + '</button>' +
          '</div>' +
        '</div>' + aiBodyHtml;

      var kpiGrid = drBody.querySelector('.eh-dr-kpi-grid');
      if (kpiGrid && kpiGrid.nextSibling) drBody.insertBefore(aiCard, kpiGrid.nextSibling);
      else drBody.insertBefore(aiCard, drBody.firstChild);

      var tplBtn = aiCard.querySelector('#ehP3TplBtn');
      if (tplBtn) tplBtn.onclick = function () { openOutputTemplateModal(function () { renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); }); };
      var genBtn = aiCard.querySelector('#ehP3AiGenBtn');
      if (genBtn) genBtn.onclick = function () {
        genBtn.disabled = true; genBtn.textContent = T.aiWorking;
        apiFetch('/api/ops/p3/ai-summary', {
          method: 'POST',
          body: { student_name: studentName, student_phone: studentPhone, context: extractDrawerContext(drTitle, drBody) }
        }).then(function (res) {
          if (res && res.ok) { delete _p3Cache[cacheKey]; renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); toast(T.savedOk); }
          else { genBtn.disabled = false; genBtn.textContent = T.aiGenBtn; toast((res && res.error) || T.errConn, true); }
        });
      };

      var exStatusFa = { none: T.exNone, attended: T.exAtt, absent: T.exAbs };
      drBody.querySelectorAll('.eh-tl-course').forEach(function (card) {
        var nameEl = card.querySelector('.eh-tl-course-name'); if (!nameEl) return;
        var courseTitle = nameEl.textContent.trim();
        var wgEl = card.querySelector('.eh-tl-wg-lbl'); var workgroup = wgEl ? wgEl.textContent.trim() : '';
        var ck = normKey(courseTitle);
        var ev = evalsByCourse[ck] || null;
        var outs = outsByCourse[ck] || [];

        var oldP3 = card.querySelector('.eh-p3-course-box'); if (oldP3) oldP3.remove();
        var box = document.createElement('div'); box.className = 'eh-p3-course-box';

        var evalBadges = '';
        if (ev) {
          var preTxt = ev.pre_exam_score ? (T.preExam + ': ' + esc(ev.pre_exam_score)) : (ev.pre_exam_status !== 'none' ? (T.preExam + ': ' + exStatusFa[ev.pre_exam_status]) : '');
          var postTxt = ev.post_exam_score ? (T.postExam + ': ' + esc(ev.post_exam_score)) : (ev.post_exam_status !== 'none' ? (T.postExam + ': ' + exStatusFa[ev.post_exam_status]) : '');
          if (preTxt || postTxt || ev.evaluator_note) {
            evalBadges = '<div class="eh-p3-eval-strip">' +
              (preTxt ? '<span class="eh-p3-chip is-pre">' + preTxt + '</span>' : '') +
              (postTxt ? '<span class="eh-p3-chip is-post">' + postTxt + '</span>' : '') +
              (ev.evaluator_note ? '<div class="eh-p3-eval-note"><b>\u0646\u0638\u0631 \u0627\u0631\u0632\u06cc\u0627\u0628' + (ev.evaluator_name ? ' (' + esc(ev.evaluator_name) + ')' : '') + ':</b> ' + esc(ev.evaluator_note) + '</div>' : '') +
            '</div>';
          }
        }

        var outsHtml = outs.length ? ('<div class="eh-p3-out-list">' + outs.map(function (o) {
          var om = OUT_ST[o.status] || OUT_ST.draft;
          var dates = [o.due_stage1 ? ('\u0645\u06f1: ' + o.due_stage1) : '', o.due_stage2 ? ('\u0645\u06f2: ' + o.due_stage2) : '', o.due_final ? ('\u0646\u0647\u0627\u06cc\u06cc: ' + o.due_final) : ''].filter(Boolean).join(' \u2022 ');
          var crits = Array.isArray(o.criteria) ? o.criteria : [];
          var passedCnt = crits.filter(function (x) { return x && x.passed; }).length;
          var pays = Array.isArray(o.payments) ? o.payments : [];
          var payHtml = '';
          if (canFin) {
            payHtml = '<div class="eh-p3-pay-box">' +
              '<div class="eh-p3-pay-hdr"><span>' + T.lblPaySec + ': <b>' + faNum(o.total_paid || 0) + ' ' + esc(tpl.default_unit || '\u062a\u0648\u0645\u0627\u0646') + '</b></span>' +
                (canPay ? '<button type="button" class="eh-cabs-act-btn" data-add-pay="' + o.id + '">' + T.btnAddPay + '</button>' : '') + '</div>' +
              (pays.length ? '<div class="eh-p3-pay-list">' + pays.map(function (py) {
                return '<div class="eh-p3-pay-row"><span>\u0646\u0648\u0628\u062a ' + faNum(py.installment_no) + ': <b>' + faNum(py.amount) + ' ' + esc(py.unit || '') + '</b>' + (py.paid_date ? ' (<span dir="ltr">' + esc(py.paid_date) + '</span>)' : '') + (py.note ? ' \u2022 ' + esc(py.note) : '') + '</span>' +
                  (canPay ? '<button type="button" class="eh-cabs-act-btn is-del" data-del-pay="' + py.id + '">\u2715</button>' : '') + '</div>';
              }).join('') : '') +
              '<div class="eh-p3-pay-form-slot" data-pay-slot="' + o.id + '"></div></div>';
          }
          return '<div class="eh-p3-out-item" data-oid="' + o.id + '">' +
            '<div class="eh-p3-out-top">' +
              '<div class="eh-cabs-badges">' +
                (o.output_format ? '<span class="eh-p3-fmt">' + esc(o.output_format) + '</span>' : '') +
                '<strong>' + esc(o.title) + '</strong>' +
                '<span class="eh-p3-ost ' + om.cls + '">' + om.lbl + '</span>' +
                (o.final_score ? '<span class="eh-p3-chip is-post">\u0646\u0645\u0631\u0647: ' + esc(o.final_score) + '</span>' : '') +
              '</div>' +
              (canEdit ? '<div class="eh-cabs-acts"><button type="button" class="eh-cabs-act-btn" data-edit-out="' + o.id + '">' + T.edit + '</button><button type="button" class="eh-cabs-act-btn is-del" data-del-out="' + o.id + '">\u2715</button></div>' : '') +
            '</div>' +
            (dates || crits.length ? '<div class="eh-ops-muted">' + (dates ? esc(dates) : '') + (dates && crits.length ? ' \u2022 ' : '') + (crits.length ? ('\u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u0633\u0627\u062e\u062a\u0627\u0631\u06cc: ' + faNum(passedCnt) + '/' + faNum(crits.length)) : '') + '</div>' : '') +
            (o.evaluator_note ? '<div class="eh-cabs-note">' + esc(o.evaluator_note) + '</div>' : '') +
            payHtml +
          '</div>';
        }).join('') + '</div>') : '';

        var barHtml = canEdit
          ? '<div class="eh-p3-bar"><button type="button" class="eh-p3-mini-btn" data-open-eval>' + T.btnEval + '</button><button type="button" class="eh-p3-mini-btn is-out" data-open-out>' + T.btnAddOutput + '</button></div><div class="eh-p3-form-slot"></div>'
          : '';

        box.innerHTML = evalBadges + outsHtml + barHtml;
        var cabsWrap = card.querySelector('.eh-cabs-wrap');
        if (cabsWrap) card.insertBefore(box, cabsWrap);
        else card.appendChild(box);

        var slot = box.querySelector('.eh-p3-form-slot');
        function openEvalForm() {
          if (!slot) return;
          var cur = ev || { pre_exam_status: 'none', pre_exam_score: '', post_exam_status: 'none', post_exam_score: '', evaluator_note: '', evaluator_name: '' };
          slot.innerHTML =
            '<div class="eh-cabs-form">' +
              '<div class="eh-cabs-fgrid">' +
                '<label class="eh-cabs-f"><span>\u0648\u0636\u0639\u06cc\u062a ' + T.preExam + '</span><select class="glass-select p3-pre-st">' + ['none', 'attended', 'absent'].map(function (k) { return '<option value="' + k + '"' + (cur.pre_exam_status === k ? ' selected' : '') + '>' + exStatusFa[k] + '</option>'; }).join('') + '</select></label>' +
                '<label class="eh-cabs-f"><span>' + T.lblScore + ' ' + T.preExam + '</span><input class="glass-input p3-pre-sc" value="' + esc(cur.pre_exam_score || '') + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u06f1\u06f6 \u0627\u0632 \u06f2\u06f0" /></label>' +
                '<label class="eh-cabs-f"><span>\u0648\u0636\u0639\u06cc\u062a ' + T.postExam + '</span><select class="glass-select p3-post-st">' + ['none', 'attended', 'absent'].map(function (k) { return '<option value="' + k + '"' + (cur.post_exam_status === k ? ' selected' : '') + '>' + exStatusFa[k] + '</option>'; }).join('') + '</select></label>' +
                '<label class="eh-cabs-f"><span>' + T.lblScore + ' ' + T.postExam + '</span><input class="glass-input p3-post-sc" value="' + esc(cur.post_exam_score || '') + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u06f1\u06f9 \u0627\u0632 \u06f2\u06f0" /></label>' +
              '</div>' +
              '<label class="eh-cabs-f"><span>' + T.lblEvaluator + '</span><input class="glass-input p3-ev-name" value="' + esc(cur.evaluator_name || '') + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u0622\u0642\u0627\u06cc \u06a9\u0645\u0646\u062f\u06cc" /></label>' +
              '<label class="eh-cabs-f"><span>' + T.lblEvalNote + '</span><textarea class="glass-input p3-ev-note" rows="2">' + esc(cur.evaluator_note || '') + '</textarea></label>' +
              '<div class="eh-cabs-factions"><button type="button" class="ghost-btn p3-cancel">' + T.cancel + '</button><button type="button" class="primary-btn p3-save">' + T.save + '</button></div></div>';
          slot.querySelector('.p3-cancel').onclick = function () { slot.innerHTML = ''; };
          slot.querySelector('.p3-save').onclick = function () {
            apiFetch('/api/ops/p3/evals', {
              method: 'POST',
              body: {
                student_name: studentName, student_phone: studentPhone, course_title: courseTitle, workgroup: workgroup,
                pre_exam_status: slot.querySelector('.p3-pre-st').value, pre_exam_score: slot.querySelector('.p3-pre-sc').value.trim(),
                post_exam_status: slot.querySelector('.p3-post-st').value, post_exam_score: slot.querySelector('.p3-post-sc').value.trim(),
                evaluator_name: slot.querySelector('.p3-ev-name').value.trim(), evaluator_note: slot.querySelector('.p3-ev-note').value.trim()
              }
            }).then(function (res) {
              if (res && res.ok) { delete _p3Cache[cacheKey]; renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); toast(T.savedOk); }
              else toast((res && res.error) || T.errConn, true);
            });
          };
        }

        function openOutputForm(existing) {
          if (!slot) return;
          var fmts = tpl.formats || [];
          var cur = existing || { output_format: fmts[0] || '', title: '', status: 'draft', due_stage1: '', due_stage2: '', due_final: '', final_score: '', evaluator_note: '', criteria: [] };
          var prevPass = {};
          (cur.criteria || []).forEach(function (c) { if (c && c.id) prevPass[c.id] = !!c.passed; });
          var critRows = (tpl.criteria || []).map(function (c) {
            return '<label class="eh-p3-crit-row"><input type="checkbox" class="p3-crit-chk" data-cid="' + esc(c.id) + '" data-clbl="' + esc(c.label) + '"' + (prevPass[c.id] ? ' checked' : '') + ' /><span>' + esc(c.label) + '</span></label>';
          }).join('');
          slot.innerHTML =
            '<div class="eh-cabs-form">' +
              '<div class="eh-cabs-fgrid">' +
                '<label class="eh-cabs-f"><span>' + T.lblFormat + '</span><select class="glass-select p3-ofmt">' + fmts.map(function (f) { return '<option value="' + esc(f) + '"' + (cur.output_format === f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select></label>' +
                '<label class="eh-cabs-f"><span>' + T.lblOutStatus + '</span><select class="glass-select p3-ost">' + ['draft', 'submitted', 'revision', 'approved', 'rejected'].map(function (k) { return '<option value="' + k + '"' + (cur.status === k ? ' selected' : '') + '>' + OUT_ST[k].lbl + '</option>'; }).join('') + '</select></label>' +
              '</div>' +
              '<label class="eh-cabs-f"><span>' + T.lblOutTitle + ' *</span><input class="glass-input p3-otitle" value="' + esc(cur.title || '') + '" placeholder="\u0639\u0646\u0648\u0627\u0646 \u0645\u0642\u0627\u0644\u0647\u060c \u0641\u06cc\u0634 \u0645\u0646\u0628\u0631 \u06cc\u0627 \u06cc\u0627\u062f\u062f\u0627\u0634\u062a..." /></label>' +
              '<div class="eh-p3-due-grid">' +
                '<label class="eh-cabs-f"><span>' + T.lblDue1 + '</span><input class="glass-input p3-d1" dir="ltr" placeholder="1405/10/10" value="' + esc(cur.due_stage1 || '') + '" /></label>' +
                '<label class="eh-cabs-f"><span>' + T.lblDue2 + '</span><input class="glass-input p3-d2" dir="ltr" placeholder="1405/10/25" value="' + esc(cur.due_stage2 || '') + '" /></label>' +
                '<label class="eh-cabs-f"><span>' + T.lblDueF + '</span><input class="glass-input p3-df" dir="ltr" placeholder="1405/11/10" value="' + esc(cur.due_final || '') + '" /></label>' +
              '</div>' +
              (critRows ? '<div class="eh-p3-crit-box"><div class="eh-ops-muted" style="margin-bottom:4px;">' + T.lblCritSec + '</div>' + critRows + '</div>' : '') +
              '<div class="eh-cabs-fgrid">' +
                '<label class="eh-cabs-f"><span>' + T.lblFinalScore + '</span><input class="glass-input p3-osc" value="' + esc(cur.final_score || '') + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u06f1\u06f8.5" /></label>' +
                '<label class="eh-cabs-f"><span>\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0627\u0631\u0632\u06cc\u0627\u0628 \u062e\u0631\u0648\u062c\u06cc</span><input class="glass-input p3-onote" value="' + esc(cur.evaluator_note || '') + '" /></label>' +
              '</div>' +
              '<div class="eh-cabs-factions"><button type="button" class="ghost-btn p3-cancel">' + T.cancel + '</button><button type="button" class="primary-btn p3-save">' + T.save + '</button></div></div>';
          slot.querySelector('.p3-cancel').onclick = function () { slot.innerHTML = ''; };
          slot.querySelector('.p3-save').onclick = function () {
            var critsOut = [];
            slot.querySelectorAll('.p3-crit-chk').forEach(function (ch) { critsOut.push({ id: ch.getAttribute('data-cid'), label: ch.getAttribute('data-clbl'), passed: ch.checked }); });
            var payload = {
              student_name: studentName, student_phone: studentPhone, course_title: courseTitle, workgroup: workgroup,
              output_format: slot.querySelector('.p3-ofmt').value, status: slot.querySelector('.p3-ost').value,
              title: slot.querySelector('.p3-otitle').value.trim(),
              due_stage1: slot.querySelector('.p3-d1').value.trim(), due_stage2: slot.querySelector('.p3-d2').value.trim(), due_final: slot.querySelector('.p3-df').value.trim(),
              criteria: critsOut, final_score: slot.querySelector('.p3-osc').value.trim(), evaluator_note: slot.querySelector('.p3-onote').value.trim()
            };
            apiFetch(existing ? ('/api/ops/p3/outputs/' + existing.id) : '/api/ops/p3/outputs', { method: 'POST', body: payload }).then(function (res) {
              if (res && res.ok) { delete _p3Cache[cacheKey]; renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); toast(T.savedOk); }
              else toast((res && res.error) || T.errConn, true);
            });
          };
        }

        var bEv = box.querySelector('[data-open-eval]'); if (bEv) bEv.onclick = openEvalForm;
        var bOut = box.querySelector('[data-open-out]'); if (bOut) bOut.onclick = function () { openOutputForm(null); };
        box.querySelectorAll('[data-edit-out]').forEach(function (eb) { eb.onclick = function () { var id = Number(eb.getAttribute('data-edit-out')); var rec = outs.find(function (x) { return x.id === id; }); if (rec) openOutputForm(rec); }; });
        box.querySelectorAll('[data-del-out]').forEach(function (db) { db.onclick = function () { apiFetch('/api/ops/p3/outputs/' + db.getAttribute('data-del-out'), { method: 'DELETE' }).then(function (r) { if (r && r.ok) { delete _p3Cache[cacheKey]; renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); toast(T.savedOk); } }); }; });
        box.querySelectorAll('[data-add-pay]').forEach(function (pb) {
          pb.onclick = function () {
            var oid = pb.getAttribute('data-add-pay');
            var pSlot = box.querySelector('[data-pay-slot="' + oid + '"]'); if (!pSlot) return;
            pSlot.innerHTML = '<div class="eh-p3-pay-add"><input class="glass-input pp-amt" type="number" min="1" dir="ltr" placeholder="' + T.phAmount + '" /><input class="glass-input pp-dt" dir="ltr" value="' + esc(todayJalali()) + '" placeholder="' + T.phPayDate + '" /><input class="glass-input pp-nt" placeholder="' + T.phPayNote + '" /><button type="button" class="primary-btn bi-mini-btn pp-go">' + T.save + '</button></div>';
            pSlot.querySelector('.pp-go').onclick = function () {
              apiFetch('/api/ops/p3/outputs/' + oid + '/payments', { method: 'POST', body: { amount: Number(pSlot.querySelector('.pp-amt').value || 0), paid_date: pSlot.querySelector('.pp-dt').value.trim(), note: pSlot.querySelector('.pp-nt').value.trim() } }).then(function (r) {
                if (r && r.ok) { delete _p3Cache[cacheKey]; renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); toast(T.savedOk); }
                else toast((r && r.error) || T.errConn, true);
              });
            };
          };
        });
        box.querySelectorAll('[data-del-pay]').forEach(function (dp) { dp.onclick = function () { apiFetch('/api/ops/p3/payments/' + dp.getAttribute('data-del-pay'), { method: 'DELETE' }).then(function (r) { if (r && r.ok) { delete _p3Cache[cacheKey]; renderDrawerPhase3(drTitle, drBody, studentName, studentPhone, true); toast(T.savedOk); } }); }; });
      });
    });
  }

  function observeDrawerP3() {
    if (!window.MutationObserver || !document.body) return;
    var tmr = null;
    function scan() {
      var drBody = document.getElementById('ehDrawerBody'), drTitle = document.getElementById('ehDrawerTitle');
      if (!drBody || !drTitle) return;
      if (!drBody.querySelector('#drVetSeg') && !drBody.querySelector('.eh-tl-course')) return;
      var cards = drBody.querySelectorAll('.eh-tl-course');
      var needsAi = !drBody.querySelector('#ehP3AiCard');
      var needsCards = false;
      for (var i = 0; i < cards.length; i++) { if (!cards[i].querySelector('.eh-p3-course-box')) { needsCards = true; break; } }
      if (!needsAi && !needsCards) return;
      var nameEl = drTitle.querySelector('strong'), phoneEl = drTitle.querySelector('[dir="ltr"]');
      var nm = nameEl ? nameEl.textContent.trim() : '', ph = phoneEl ? phoneEl.textContent.trim() : '';
      if (!nm) return;
      renderDrawerPhase3(drTitle, drBody, nm, ph, false);
    }
    new MutationObserver(function () { clearTimeout(tmr); tmr = setTimeout(scan, 80); }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observeDrawerP3);
  else observeDrawerP3();
})();
