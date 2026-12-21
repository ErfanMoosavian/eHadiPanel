/* Phase 2: Native Courses (4-Stage), Mobile-First Attendance, Unified Follow-Ups & Per-Session Absence Logs in 360 Drawer */
(function () {
  if (window.__ehOpsPhase2Loaded) return;
  window.__ehOpsPhase2Loaded = true;

  var T = {
    navTitle: '\u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628',
    pageTitle: '\u0645\u062f\u06cc\u0631\u06cc\u062a \u062f\u0648\u0631\u0647\u200c\u0647\u0627\u060c \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628 \u0648 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u063a\u0627\u06cc\u0628\u06cc\u0646',
    pageSub: '\u062a\u0639\u0631\u06cc\u0641 \u062f\u0648\u0631\u0647\u200c\u0647\u0627\u060c \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0622\u0645\u0627\u062f\u0647\u200c\u0633\u0627\u0632\u06cc\u060c \u062b\u0628\u062a \u0622\u0646\u0644\u0627\u06cc\u0646 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628 (\u0645\u0648\u0628\u0627\u06cc\u0644) \u0648 \u0635\u0641 \u062e\u0648\u062f\u06a9\u0627\u0631 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u063a\u0627\u06cc\u0628\u06cc\u0646',
    tabCourses: '\u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a',
    tabAttendance: '\u062d\u0636\u0648\u0631 \u0648 \u063a\u06cc\u0627\u0628 \u062c\u0644\u0633\u0627\u062a',
    tabFollowups: '\u067e\u06cc\u06af\u06cc\u0631\u06cc \u063a\u0627\u06cc\u0628\u06cc\u0646',
    stAll: '\u0647\u0645\u0647 \u062f\u0648\u0631\u0647\u200c\u0647\u0627',
    stPlanned: '\u062f\u0631 \u062f\u0633\u062a\u0648\u0631',
    stReady: '\u0622\u0645\u0627\u062f\u0647 \u0628\u0631\u06af\u0632\u0627\u0631\u06cc',
    stActive: '\u062f\u0631 \u062d\u0627\u0644 \u062c\u0631\u06cc\u0627\u0646',
    stHeld: '\u0628\u0631\u06af\u0632\u0627\u0631\u0634\u062f\u0647',
    newCourse: '+ \u062a\u0639\u0631\u06cc\u0641 \u062f\u0648\u0631\u0647 \u062c\u062f\u06cc\u062f',
    editTemplate: '\u0642\u0627\u0644\u0628 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a',
    archiveBtn: '\u0622\u0631\u0634\u06cc\u0648 \u062f\u0648\u0631\u0647\u200c\u0647\u0627\u06cc \u0642\u0628\u0644\u06cc',
    backCourses: '\u0628\u0627\u0632\u06af\u0634\u062a \u0628\u0647 \u0641\u0647\u0631\u0633\u062a \u062f\u0648\u0631\u0647\u200c\u0647\u0627',
    noCourses: '\u0647\u0646\u0648\u0632 \u062f\u0648\u0631\u0647\u200c\u0627\u06cc \u062f\u0631 \u0627\u06cc\u0646 \u0648\u0636\u0639\u06cc\u062a \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a. \u0628\u0631\u0627\u06cc \u0634\u0631\u0648\u0639\u060c \u062f\u0648\u0631\u0647 \u062c\u062f\u06cc\u062f \u062a\u0639\u0631\u06cc\u0641 \u06a9\u0646\u06cc\u062f.',
    lblTitle: '\u0639\u0646\u0648\u0627\u0646 \u062f\u0648\u0631\u0647',
    lblWg: '\u06a9\u0627\u0631\u06af\u0631\u0648\u0647',
    lblTeacher: '\u0627\u0633\u062a\u0627\u062f \u062f\u0648\u0631\u0647',
    lblStatus: '\u0648\u0636\u0639\u06cc\u062a \u0627\u062c\u0631\u0627\u06cc\u06cc',
    lblStart: '\u062a\u0627\u0631\u06cc\u062e \u0634\u0631\u0648\u0639 (\u0634\u0645\u0633\u06cc)',
    lblEnd: '\u062a\u0627\u0631\u06cc\u062e \u067e\u0627\u06cc\u0627\u0646 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)',
    lblLoc: '\u0645\u06a9\u0627\u0646 \u0628\u0631\u06af\u0632\u0627\u0631\u06cc',
    lblCap: '\u0638\u0631\u0641\u06cc\u062a',
    lblNotes: '\u062a\u0648\u0636\u06cc\u062d\u0627\u062a',
    save: '\u0630\u062e\u06cc\u0631\u0647',
    cancel: '\u0627\u0646\u0635\u0631\u0627\u0641',
    del: '\u062d\u0630\u0641',
    secChecklist: '\u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0622\u0645\u0627\u062f\u0647\u200c\u0633\u0627\u0632\u06cc \u062f\u0648\u0631\u0647',
    secRoster: '\u0641\u0647\u0631\u0633\u062a \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u0627\u0646 \u062f\u0648\u0631\u0647',
    secSessions: '\u062c\u0644\u0633\u0627\u062a \u0648 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628',
    addChkPh: '\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0646\u062f \u062c\u062f\u06cc\u062f \u0628\u0647 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a...',
    ownerPh: '\u0645\u0633\u0626\u0648\u0644 / \u0645\u0639\u0627\u0648\u0646\u062a (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)',
    addStudentSearch: '\u062c\u0633\u062a\u200c\u0648\u062c\u0648 \u062f\u0631 \u0628\u0627\u0646\u06a9 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u0627\u0646 (\u0646\u0627\u0645\u060c \u0645\u0648\u0628\u0627\u06cc\u0644 \u06cc\u0627 \u06a9\u062f \u0645\u0644\u06cc)...',
    phStudName: '\u0646\u0627\u0645 \u0648 \u0646\u0627\u0645 \u062e\u0627\u0646\u0648\u0627\u062f\u06af\u06cc',
    phStudPhone: '\u0634\u0645\u0627\u0631\u0647 \u0645\u0648\u0628\u0627\u06cc\u0644',
    phStudNid: '\u06a9\u062f \u0645\u0644\u06cc (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)',
    btnAdd: '\u0627\u0641\u0632\u0648\u062f\u0646',
    btnNewSession: '+ \u062b\u0628\u062a \u062c\u0644\u0633\u0647 \u062c\u062f\u06cc\u062f',
    btnOpenAtt: '\u062b\u0628\u062a \u062d\u0636\u0648\u0631 \u0648 \u063a\u06cc\u0627\u0628',
    btnExportCsv: '\u062e\u0631\u0648\u062c\u06cc \u0627\u06a9\u0633\u0644 (CSV)',
    btnMarkAllPresent: '\u0647\u0645\u0647 \u062d\u0627\u0636\u0631',
    attPresent: '\u062d\u0627\u0636\u0631',
    attAbsent: '\u063a\u0627\u06cc\u0628',
    attLate: '\u062a\u0623\u062e\u06cc\u0631',
    attExcused: '\u0645\u0648\u062c\u0647',
    fupPending: '\u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631 \u062a\u0645\u0627\u0633',
    fupContacted: '\u062a\u0645\u0627\u0633 \u06af\u0631\u0641\u062a\u0647 \u0634\u062f',
    fupExcused: '\u063a\u06cc\u0628\u062a \u0645\u0648\u062c\u0647',
    fupUnreachable: '\u067e\u0627\u0633\u062e \u0646\u062f\u0627\u062f',
    fupAll: '\u0647\u0645\u0647',
    phReason: '\u0639\u0644\u062a \u063a\u06cc\u0628\u062a \u062f\u0631 \u0627\u06cc\u0646 \u062c\u0644\u0633\u0647...',
    phFupNote: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u067e\u06cc\u06af\u06cc\u0631\u06cc (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)...',
    btnSaveFup: '\u062b\u0628\u062a \u067e\u06cc\u06af\u06cc\u0631\u06cc',
    noFollowups: '\u063a\u0627\u06cc\u0628\u06cc \u062f\u0631 \u0627\u06cc\u0646 \u0635\u0641 \u0648\u062c\u0648\u062f \u0646\u062f\u0627\u0631\u062f.',
    pickCourseFirst: '\u06cc\u06a9 \u062f\u0648\u0631\u0647 \u0648 \u062c\u0644\u0633\u0647 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f \u06cc\u0627 \u062c\u0644\u0633\u0647 \u062c\u062f\u06cc\u062f \u0628\u0633\u0627\u0632\u06cc\u062f.',
    noRosterYet: '\u0647\u0646\u0648\u0632 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u06cc \u0628\u0647 \u0627\u06cc\u0646 \u062f\u0648\u0631\u0647 \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.',
    autoQueuedHint: '\u062f\u0631 \u0635\u0641 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u063a\u0627\u06cc\u0628\u06cc\u0646 \u062b\u0628\u062a \u0634\u062f',
    reasonPrefix: '\u0639\u0644\u062a \u063a\u06cc\u0628\u062a: ',
    savedOk: '\u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.',
    errConn: '\u062e\u0637\u0627 \u062f\u0631 \u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u0631.',
    confirmDelCourse: '\u0627\u06cc\u0646 \u062f\u0648\u0631\u0647 \u0648 \u062a\u0645\u0627\u0645 \u062c\u0644\u0633\u0627\u062a \u0648 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628\u200c\u0647\u0627\u06cc \u0622\u0646 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f',
    drawerOpsTitle: '\u062f\u0648\u0631\u0647\u200c\u0647\u0627\u06cc \u062c\u062f\u06cc\u062f \u0648 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628 \u0622\u0646\u0644\u0627\u06cc\u0646',
    tplModalTitle: '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0642\u0627\u0644\u0628 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u062f\u0648\u0631\u0647',
    tplModalSub: '\u0627\u06cc\u0646 \u0628\u0646\u062f\u0647\u0627 \u0647\u0646\u06af\u0627\u0645 \u062a\u0639\u0631\u06cc\u0641 \u0647\u0631 \u062f\u0648\u0631\u0647 \u062c\u062f\u06cc\u062f \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u0633\u0627\u062e\u062a\u0647 \u0645\u06cc\u200c\u0634\u0648\u0646\u062f.'
  };

  var ABS_CATS = ['\u0628\u06cc\u0645\u0627\u0631\u06cc', '\u0633\u0641\u0631', '\u062a\u062f\u0627\u062e\u0644 \u06a9\u0644\u0627\u0633', '\u0645\u0634\u06a9\u0644 \u062e\u0627\u0646\u0648\u0627\u062f\u06af\u06cc', '\u0645\u0634\u063a\u0644\u0647 \u06a9\u0627\u0631\u06cc', '\u0628\u062f\u0648\u0646 \u0627\u0637\u0644\u0627\u0639', '\u0633\u0627\u06cc\u0631'];
  var ABS_TYPES = [['absent', '\u063a\u06cc\u0628\u062a \u063a\u06cc\u0631\u0645\u0648\u062c\u0647', 'is-abs'], ['excused', '\u063a\u06cc\u0628\u062a \u0645\u0648\u062c\u0647', 'is-exc'], ['late', '\u062a\u0623\u062e\u06cc\u0631', 'is-late']];
  var STATUS_META = { planned: { label: T.stPlanned, cls: 'st-planned' }, ready: { label: T.stReady, cls: 'st-ready' }, active: { label: T.stActive, cls: 'st-active' }, held: { label: T.stHeld, cls: 'st-held' } };
  var FUP_META = { pending: { label: T.fupPending, cls: 'fup-pending' }, contacted: { label: T.fupContacted, cls: 'fup-contacted' }, excused: { label: T.fupExcused, cls: 'fup-excused' }, unreachable: { label: T.fupUnreachable, cls: 'fup-unreachable' } };

  var state = {
    tab: 'courses', statusFilter: '', courses: [],
    selectedCourseId: null, selectedCourse: null,
    attCourseId: null, attSessionId: null, attSheet: null, attSearch: '',
    fupStatus: 'pending', fupCourseId: '', followups: [],
    summary: { counts: { planned: 0, ready: 0, active: 0, held: 0 }, pending_followups: 0, workgroups: [], can_manage_courses: false, can_mark_attendance: false, can_followup: false }
  };
  var _drHistCache = {};

  function faNum(n) { try { return Number(n || 0).toLocaleString('fa-IR'); } catch (_) { return String(n || 0); } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function normCourseKey(s) { return String(s || '').replace(/\u064a/g, '\u06cc').replace(/\u0643/g, '\u06a9').replace(/[\s\u200c]+/g, ' ').trim().toLowerCase(); }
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
    var old = document.getElementById('eh-ops-toast'); if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'eh-ops-toast'; el.className = 'eh-acc-toast is-show ' + (isErr ? 'is-err' : 'is-ok'); el.textContent = msg;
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

  function refreshSummary() {
    return apiFetch('/api/ops/summary').then(function (d) {
      if (!d || !d.ok) return;
      state.summary = d;
      var c = d.counts || {};
      var setTxt = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = faNum(val); };
      setTxt('ehStagePlanned', c.planned || 0);
      setTxt('ehStageReady', c.ready || 0);
      setTxt('ehStageActive', c.active || 0);
      var histHeld = (window.__ehBiTools && typeof window.__ehBiTools.getCoursesCount === 'function') ? window.__ehBiTools.getCoursesCount() : 0;
      setTxt('ehStageHeld', (c.held || 0) + histHeld);
      var pf = Number(d.pending_followups || 0);
      ['ehOpsNavBadge', 'ehOpsFupTabBadge'].forEach(function (bid) {
        var b = document.getElementById(bid);
        if (b) { b.textContent = faNum(pf); b.style.display = pf > 0 ? 'inline-flex' : 'none'; }
      });
    });
  }

  function wireDashboardStageTiles() {
    [['btnStagePlanned', 'planned'], ['btnStageReady', 'ready'], ['btnStageActive', 'active'], ['btnStageHeld', 'held']].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (!el || el._ehOpsWired) return;
      var clone = el.cloneNode(true);
      clone._ehOpsWired = true;
      el.parentNode.replaceChild(clone, el);
      clone.addEventListener('click', function () {
        if (pair[1] === 'held' && (state.summary.counts.held || 0) === 0 && window.__ehBiTools) {
          window.__ehBiTools.openCoursesModal(''); return;
        }
        openOpsPage('courses', pair[1]);
      });
    });
  }

  function mountNavAndPage() {
    var main = document.querySelector('main.content');
    if (main && !document.getElementById('page-ops')) {
      var sec = document.createElement('section');
      sec.id = 'page-ops'; sec.className = 'page';
      sec.innerHTML =
        '<div class="page-header eh-ops-header">' +
          '<div><h2>' + T.pageTitle + '</h2><p>' + T.pageSub + '</p></div>' +
          '<div class="action-group eh-ops-head-acts">' +
            '<button type="button" class="ghost-btn" id="opsBtnArchive">' + T.archiveBtn + '</button>' +
            '<button type="button" class="ghost-btn" id="opsBtnTemplate" style="display:none">' + T.editTemplate + '</button>' +
            '<button type="button" class="primary-btn" id="opsBtnNewCourse" style="display:none">' + T.newCourse + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="eh-ops-tabs" id="ehOpsTabs">' +
          '<button type="button" class="eh-ops-tab active" data-ops-tab="courses">' + T.tabCourses + '</button>' +
          '<button type="button" class="eh-ops-tab" data-ops-tab="attendance">' + T.tabAttendance + '</button>' +
          '<button type="button" class="eh-ops-tab" data-ops-tab="followups">' + T.tabFollowups + ' <span class="eh-ops-pill-cnt" id="ehOpsFupTabBadge" style="display:none">0</span></button>' +
        '</div>' +
        '<div id="ehOpsViewport"></div>';
      main.appendChild(sec);
      sec.querySelector('#opsBtnArchive').onclick = function () { window.__ehBiTools && window.__ehBiTools.openCoursesModal(''); };
      sec.querySelector('#opsBtnNewCourse').onclick = function () { openCourseFormModal(null); };
      sec.querySelector('#opsBtnTemplate').onclick = function () { openTemplateModal(); };
      sec.querySelectorAll('[data-ops-tab]').forEach(function (b) {
        b.onclick = function () { state.tab = b.getAttribute('data-ops-tab'); state.selectedCourseId = null; state.selectedCourse = null; renderOpsViewport(); };
      });
    }

    var navList = document.querySelector('#sidebar .nav-list');
    if (navList) {
      if (!document.getElementById('btnNavOps')) {
        var btn = document.createElement('button');
        btn.type = 'button'; btn.id = 'btnNavOps'; btn.className = 'nav-btn';
        btn.setAttribute('data-nav-page', 'ops'); btn.setAttribute('data-tooltip', T.navTitle);
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>' +
          '</svg><span>' + T.navTitle + '</span><span class="eh-ops-sb-badge" id="ehOpsNavBadge" style="display:none">0</span>';
        btn.addEventListener('click', function () { openOpsPage('courses', ''); });
        var dashBtn = navList.querySelector(".nav-btn[onclick*='dashboard']");
        if (dashBtn && dashBtn.nextSibling) navList.insertBefore(btn, dashBtn.nextSibling);
        else navList.appendChild(btn);
      }
      if (window.MutationObserver && !navList._ehOpsNavObs) {
        navList._ehOpsNavObs = true;
        new MutationObserver(function () { if (!document.getElementById('btnNavOps')) mountNavAndPage(); }).observe(navList, { childList: true });
      }
    }
  }

  function openOpsPage(tabName, statusFilter) {
    mountNavAndPage();
    var sec = document.getElementById('page-ops');
    if (!sec) return;
    if (tabName) state.tab = tabName;
    if (statusFilter !== undefined) state.statusFilter = statusFilter;
    state.selectedCourseId = null; state.selectedCourse = null;

    document.querySelectorAll('main.content > .page').forEach(function (p) { p.classList.remove('active'); });
    sec.classList.add('active');
    document.querySelectorAll('#sidebar .nav-btn').forEach(function (b) { b.classList.remove('active'); });
    var nb = document.getElementById('btnNavOps');
    if (nb) { nb.classList.add('active'); if (typeof window.moveIndicator === 'function') window.moveIndicator(nb); }
    var bc = document.querySelector('#proBreadcrumb, #proTopbar .pro-breadcrumb-page, #proBreadcrumbPage, #proCrumbPage, .pro-crumb-page, .pro-crumb-cur');
    if (bc) {
      if (bc.id === 'proBreadcrumb') {
        bc.innerHTML = '\u0645\u0624\u0633\u0633\u0647 \u0627\u0645\u0627\u0645 \u0647\u0627\u062f\u06cc <span style="font-size:10.5px; opacity:0.75;">\u0639\u0644\u06cc\u0647\u200c\u0627\u0644\u0633\u0644\u0627\u0645</span> <span class="eh-crumb-sep" style="margin:0 5px; opacity:0.55;">\u2039</span> <strong>' + T.navTitle + '</strong>';
      } else {
        bc.textContent = T.navTitle;
      }
    } else {
      document.querySelectorAll('#proTopbar span, .pro-topbar span, .pro-breadcrumb span, .pro-crumb span').forEach(function (sp) {
        var tx = (sp.textContent || '').trim();
        if (tx === '\u062f\u0627\u0634\u0628\u0648\u0631\u062f' || tx === '\u0622\u0645\u0627\u0631 \u0648 \u0646\u0645\u0648\u062f\u0627\u0631\u0647\u0627' || tx === '\u067e\u0646\u0644 \u0641\u0646\u06cc \u0648 \u062a\u06a9\u0646\u0633\u06cc\u0646') {
          sp.textContent = T.navTitle;
        }
      });
    }

    refreshSummary().then(function () {
      var canM = !!state.summary.can_manage_courses;
      var bn = document.getElementById('opsBtnNewCourse'); if (bn) bn.style.display = canM ? '' : 'none';
      var bt = document.getElementById('opsBtnTemplate'); if (bt) bt.style.display = canM ? '' : 'none';
      renderOpsViewport();
    });
  }

  function syncTabButtons() {
    document.querySelectorAll('#ehOpsTabs [data-ops-tab]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-ops-tab') === state.tab); });
  }

  function renderOpsViewport() {
    syncTabButtons();
    var vp = document.getElementById('ehOpsViewport');
    if (!vp) return;
    if (state.tab === 'courses') {
      if (state.selectedCourseId) loadAndRenderCourseDetail(vp, state.selectedCourseId);
      else loadAndRenderCoursesList(vp);
    } else if (state.tab === 'attendance') {
      loadAndRenderAttendanceTab(vp);
    } else {
      loadAndRenderFollowupsTab(vp);
    }
  }

  function loadAndRenderCoursesList(vp) {
    var qs = state.statusFilter ? ('?status=' + encodeURIComponent(state.statusFilter)) : '';
    apiFetch('/api/ops/courses' + qs).then(function (d) {
      if (!d || !d.ok) { vp.innerHTML = '<div class="glass-card eh-ops-empty">' + esc((d && d.error) || T.errConn) + '</div>'; return; }
      state.courses = d.courses || [];
      var counts = state.summary.counts || {};
      var totalAll = (counts.planned || 0) + (counts.ready || 0) + (counts.active || 0) + (counts.held || 0);
      var pills = [['', T.stAll, totalAll], ['planned', T.stPlanned, counts.planned || 0], ['ready', T.stReady, counts.ready || 0], ['active', T.stActive, counts.active || 0], ['held', T.stHeld, counts.held || 0]];
      var html = '<div class="eh-ops-filter-bar">' + pills.map(function (p) {
        return '<button type="button" class="eh-ops-fpill' + (state.statusFilter === p[0] ? ' active' : '') + '" data-st-flt="' + p[0] + '"><span>' + p[1] + '</span><b>' + faNum(p[2]) + '</b></button>';
      }).join('') + '</div>';

      if (!state.courses.length) {
        html += '<div class="glass-card eh-ops-empty"><p>' + T.noCourses + '</p>' +
          (state.summary.can_manage_courses ? '<button type="button" class="primary-btn" id="opsEmptyNewBtn">' + T.newCourse + '</button>' : '') + '</div>';
      } else {
        html += '<div class="eh-ops-course-grid">' + state.courses.map(function (co) {
          var sm = STATUS_META[co.status] || STATUS_META.planned;
          var pct = co.chk_total ? Math.round((co.chk_done / co.chk_total) * 100) : 0;
          return '<div class="glass-card eh-ops-course-card" data-open-cid="' + co.id + '">' +
            '<div class="eh-ops-cc-top"><span class="eh-ops-st-badge ' + sm.cls + '">' + sm.label + '</span>' + (co.workgroup ? '<span class="stat-pill">' + esc(co.workgroup) + '</span>' : '') + '</div>' +
            '<h3 class="eh-ops-cc-title">' + esc(co.title) + '</h3>' +
            '<div class="eh-ops-cc-meta">' + (co.teacher ? '<span>\u0627\u0633\u062a\u0627\u062f: <b>' + esc(co.teacher) + '</b></span>' : '') + (co.start_date ? '<span>\u0634\u0631\u0648\u0639: <b>' + esc(co.start_date) + '</b></span>' : '') + '</div>' +
            '<div class="eh-ops-cc-prog"><div class="eh-ops-cc-prog-row"><span>\u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0622\u0645\u0627\u062f\u0647\u200c\u0633\u0627\u0632\u06cc</span><b>' + faNum(co.chk_done) + ' / ' + faNum(co.chk_total) + ' (' + faNum(pct) + '\u066a)</b></div>' +
            '<div class="eh-ops-prog-track"><div class="eh-ops-prog-fill" style="width:' + pct + '%"></div></div></div>' +
            '<div class="eh-ops-cc-foot"><span>' + faNum(co.roster_count) + ' \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647</span><span>' + faNum(co.sessions_count) + ' \u062c\u0644\u0633\u0647</span>' +
            (co.pending_absences ? '<span class="eh-ops-warn-txt">' + faNum(co.pending_absences) + ' \u063a\u0627\u06cc\u0628 \u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631 \u062a\u0645\u0627\u0633</span>' : '') + '</div></div>';
        }).join('') + '</div>';
      }
      vp.innerHTML = html;
      vp.querySelectorAll('[data-st-flt]').forEach(function (b) { b.onclick = function () { state.statusFilter = b.getAttribute('data-st-flt') || ''; loadAndRenderCoursesList(vp); }; });
      var enb = vp.querySelector('#opsEmptyNewBtn'); if (enb) enb.onclick = function () { openCourseFormModal(null); };
      vp.querySelectorAll('[data-open-cid]').forEach(function (card) { card.onclick = function () { state.selectedCourseId = Number(card.getAttribute('data-open-cid')); loadAndRenderCourseDetail(vp, state.selectedCourseId); }; });
    });
  }

  function loadAndRenderCourseDetail(vp, cid) {
    apiFetch('/api/ops/courses/' + cid).then(function (d) {
      if (!d || !d.ok || !d.course) { state.selectedCourseId = null; loadAndRenderCoursesList(vp); return; }
      var co = d.course; state.selectedCourse = co;
      var canM = !!state.summary.can_manage_courses, canA = !!state.summary.can_mark_attendance;
      var chkList = co.checklist || [], chkDone = chkList.filter(function (x) { return x.done; }).length;
      var roster = co.roster || [], sessions = co.sessions || [];
      var stBar = ['planned', 'ready', 'active', 'held'].map(function (st) {
        return '<button type="button" class="eh-ops-st-step' + (co.status === st ? ' active' : '') + '" data-set-st="' + st + '"' + (canM ? '' : ' disabled') + '>' + STATUS_META[st].label + '</button>';
      }).join('');

      vp.innerHTML =
        '<div class="glass-card eh-ops-det-head">' +
          '<div class="eh-ops-det-top"><button type="button" class="ghost-btn" id="opsBackBtn">\u2192 ' + T.backCourses + '</button>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
              '<a class="excel-btn" href="/api/ops/courses/' + co.id + '/attendance.csv" target="_blank">' + T.btnExportCsv + '</a>' +
              (canM ? '<button type="button" class="ghost-btn" id="opsEditCourseBtn">\u0648\u06cc\u0631\u0627\u06cc\u0634</button>' : '') +
              (canM ? '<button type="button" class="eh-acc-btn danger sm" id="opsDelCourseBtn">' + T.del + '</button>' : '') +
            '</div></div>' +
          '<div class="eh-ops-det-title-row"><h3>' + esc(co.title) + '</h3>' +
            (co.workgroup ? '<span class="stat-pill">' + esc(co.workgroup) + '</span>' : '') +
            (co.teacher ? '<span class="stat-pill">\u0627\u0633\u062a\u0627\u062f: ' + esc(co.teacher) + '</span>' : '') +
            (co.start_date ? '<span class="stat-pill">\u0634\u0631\u0648\u0639: ' + esc(co.start_date) + '</span>' : '') +
          '</div><div class="eh-ops-st-bar">' + stBar + '</div></div>' +

        '<div class="eh-ops-det-grid">' +
          '<div class="glass-card eh-ops-box">' +
            '<div class="eh-ops-box-hdr"><strong>' + T.secChecklist + '</strong><span class="stat-pill">' + faNum(chkDone) + ' / ' + faNum(chkList.length) + '</span></div>' +
            '<div class="eh-ops-chk-list">' + (chkList.length ? chkList.map(function (it) {
              return '<div class="eh-ops-chk-row' + (it.done ? ' is-done' : '') + '"><label class="eh-ops-chk-main"><input type="checkbox" data-chk-id="' + it.id + '"' + (it.done ? ' checked' : '') + (canA ? '' : ' disabled') + ' /><span>' + esc(it.title) + '</span></label>' +
                '<div class="eh-ops-chk-meta">' + (it.owner_role ? '<span class="stat-pill">' + esc(it.owner_role) + '</span>' : '') + (canA ? '<button type="button" class="eh-ops-x-btn" data-del-chk="' + it.id + '">\u2715</button>' : '') + '</div></div>';
            }).join('') : '<div class="eh-ops-muted">\u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u062e\u0627\u0644\u06cc \u0627\u0633\u062a.</div>') + '</div>' +
            (canA ? '<div class="eh-ops-inline-add"><input id="opsNewChkTitle" class="glass-input" placeholder="' + T.addChkPh + '" style="flex:2;" /><input id="opsNewChkOwner" class="glass-input" placeholder="' + T.ownerPh + '" style="flex:1;" /><button type="button" class="primary-btn" id="opsAddChkBtn">' + T.btnAdd + '</button></div>' : '') +
          '</div>' +

          '<div class="glass-card eh-ops-box">' +
            '<div class="eh-ops-box-hdr"><strong>' + T.secSessions + '</strong>' + (canA ? '<button type="button" class="primary-btn bi-mini-btn" id="opsDetNewSessBtn">' + T.btnNewSession + '</button>' : '') + '</div>' +
            '<div class="eh-ops-sess-list">' + (sessions.length ? sessions.map(function (s) {
              return '<div class="eh-ops-sess-row"><div><strong>' + esc(s.title) + '</strong><div class="eh-ops-muted">' + esc(s.session_date) + ' \u2022 ' + faNum(s.present_count) + ' \u062d\u0627\u0636\u0631 \u2022 ' + faNum(s.absent_count) + ' \u063a\u0627\u06cc\u0628</div></div>' +
                '<button type="button" class="primary-btn bi-mini-btn" data-jump-sess="' + s.id + '">' + T.btnOpenAtt + '</button></div>';
            }).join('') : '<div class="eh-ops-muted">\u0647\u0646\u0648\u0632 \u062c\u0644\u0633\u0647\u200c\u0627\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.</div>') + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="glass-card eh-ops-box" style="margin-top:14px;">' +
          '<div class="eh-ops-box-hdr"><strong>' + T.secRoster + '</strong><span class="stat-pill">' + faNum(roster.length) + ' \u0646\u0641\u0631</span></div>' +
          (canA ? '<div class="eh-ops-roster-tools"><div class="eh-ops-lookup-box"><input id="opsStudLookupInp" class="glass-input" type="search" placeholder="' + T.addStudentSearch + '" autocomplete="off" /><div id="opsStudLookupRes" class="eh-ops-lookup-res"></div></div>' +
            '<div class="eh-ops-manual-add"><input id="opsManName" class="glass-input" placeholder="' + T.phStudName + '" /><input id="opsManPhone" class="glass-input" dir="ltr" placeholder="' + T.phStudPhone + '" /><input id="opsManNid" class="glass-input" dir="ltr" placeholder="' + T.phStudNid + '" /><button type="button" class="primary-btn" id="opsManAddBtn">' + T.btnAdd + '</button></div></div>' : '') +
          '<div class="eh-ops-roster-list">' + (roster.length ? roster.map(function (m, idx) {
            return '<div class="eh-ops-roster-row"><span class="eh-ops-ridx">' + faNum(idx + 1) + '</span><div style="flex:1; min-width:0;"><strong>' + esc(m.name) + '</strong><div class="eh-ops-muted">' + (m.phone ? '<span dir="ltr">' + esc(m.phone) + '</span>' : '\u2014') + ' \u2022 ' + faNum(m.present_count) + ' \u062d\u0636\u0648\u0631 / ' + faNum(m.absent_count) + ' \u063a\u06cc\u0628\u062a</div></div>' +
              (canA ? '<button type="button" class="eh-ops-x-btn" data-del-roster="' + m.id + '">\u2715</button>' : '') + '</div>';
          }).join('') : '<div class="eh-ops-muted">' + T.noRosterYet + '</div>') + '</div></div>';

      vp.querySelector('#opsBackBtn').onclick = function () { state.selectedCourseId = null; loadAndRenderCoursesList(vp); };
      var eb = vp.querySelector('#opsEditCourseBtn'); if (eb) eb.onclick = function () { openCourseFormModal(co); };
      var db = vp.querySelector('#opsDelCourseBtn'); if (db) db.onclick = function () {
        if (!window.confirm(T.confirmDelCourse)) return;
        apiFetch('/api/ops/courses/' + co.id, { method: 'DELETE' }).then(function (r) { if (r && r.ok) { state.selectedCourseId = null; refreshSummary(); loadAndRenderCoursesList(vp); toast(T.savedOk); } else toast((r && r.error) || T.errConn, true); });
      };
      vp.querySelectorAll('[data-set-st]').forEach(function (b) { b.onclick = function () { apiFetch('/api/ops/courses/' + co.id, { method: 'POST', body: { status: b.getAttribute('data-set-st') } }).then(function (r) { if (r && r.ok) { refreshSummary(); loadAndRenderCourseDetail(vp, co.id); toast(T.savedOk); } else toast((r && r.error) || T.errConn, true); }); }; });
      vp.querySelectorAll('[data-chk-id]').forEach(function (chk) { chk.onchange = function () { apiFetch('/api/ops/checklist/' + chk.getAttribute('data-chk-id'), { method: 'POST', body: { done: chk.checked } }).then(function (r) { if (r && r.ok) loadAndRenderCourseDetail(vp, co.id); }); }; });
      vp.querySelectorAll('[data-del-chk]').forEach(function (b) { b.onclick = function () { apiFetch('/api/ops/checklist/' + b.getAttribute('data-del-chk'), { method: 'DELETE' }).then(function () { loadAndRenderCourseDetail(vp, co.id); }); }; });
      var addChk = vp.querySelector('#opsAddChkBtn'); if (addChk) addChk.onclick = function () {
        var tInp = vp.querySelector('#opsNewChkTitle'), oInp = vp.querySelector('#opsNewChkOwner');
        if (!tInp.value.trim()) return;
        apiFetch('/api/ops/courses/' + co.id + '/checklist', { method: 'POST', body: { title: tInp.value.trim(), owner_role: oInp.value.trim() } }).then(function (r) { if (r && r.ok) loadAndRenderCourseDetail(vp, co.id); });
      };
      var nsBtn = vp.querySelector('#opsDetNewSessBtn'); if (nsBtn) nsBtn.onclick = function () { openNewSessionModal(co.id); };
      vp.querySelectorAll('[data-jump-sess]').forEach(function (b) { b.onclick = function () { state.attCourseId = co.id; state.attSessionId = Number(b.getAttribute('data-jump-sess')); state.tab = 'attendance'; renderOpsViewport(); }; });
      vp.querySelectorAll('[data-del-roster]').forEach(function (b) { b.onclick = function () { apiFetch('/api/ops/roster/' + b.getAttribute('data-del-roster'), { method: 'DELETE' }).then(function () { loadAndRenderCourseDetail(vp, co.id); }); }; });
      var manBtn = vp.querySelector('#opsManAddBtn'); if (manBtn) manBtn.onclick = function () {
        var nm = vp.querySelector('#opsManName').value.trim(); if (!nm) return;
        apiFetch('/api/ops/courses/' + co.id + '/roster', { method: 'POST', body: { members: [{ name: nm, phone: vp.querySelector('#opsManPhone').value.trim(), nid: vp.querySelector('#opsManNid').value.trim() }] } }).then(function (r) { if (r && r.ok) { loadAndRenderCourseDetail(vp, co.id); toast(T.savedOk); } });
      };
      var lkpInp = vp.querySelector('#opsStudLookupInp'), lkpRes = vp.querySelector('#opsStudLookupRes');
      if (lkpInp && lkpRes) {
        var lkpTmr = null;
        lkpInp.oninput = function () {
          clearTimeout(lkpTmr);
          var q = lkpInp.value.trim(); if (q.length < 2) { lkpRes.innerHTML = ''; return; }
          lkpTmr = setTimeout(function () {
            apiFetch('/api/ops/students-lookup?q=' + encodeURIComponent(q)).then(function (res) {
              var sts = (res && res.students) || [];
              if (!sts.length) { lkpRes.innerHTML = '<div class="eh-ops-muted" style="padding:8px;">\u0645\u0648\u0631\u062f\u06cc \u06cc\u0627\u0641\u062a \u0646\u0634\u062f.</div>'; return; }
              lkpRes.innerHTML = sts.slice(0, 8).map(function (st, i) {
                var warn = st.vetting_status === 'blacklist' ? '<span class="eh-ops-vet-blk">\u0644\u06cc\u0633\u062a \u0633\u06cc\u0627\u0647</span>' : (st.vetting_status === 'graylist' ? '<span class="eh-ops-vet-gray">\u062e\u0627\u06a9\u0633\u062a\u0631\u06cc</span>' : '');
                return '<div class="eh-ops-lkp-item"><div><strong>' + esc(st.name) + '</strong> ' + warn + '<div class="eh-ops-muted"><span dir="ltr">' + esc(st.phone || '\u2014') + '</span> \u2022 ' + faNum(st.courses_count) + ' \u062f\u0648\u0631\u0647</div></div><button type="button" class="primary-btn bi-mini-btn" data-pick-st="' + i + '">+ \u0627\u0641\u0632\u0648\u062f\u0646</button></div>';
              }).join('');
              lkpRes.querySelectorAll('[data-pick-st]').forEach(function (pb) {
                pb.onclick = function () {
                  var st = sts[Number(pb.getAttribute('data-pick-st'))];
                  apiFetch('/api/ops/courses/' + co.id + '/roster', { method: 'POST', body: { members: [st] } }).then(function (r) { if (r && r.ok) { lkpInp.value = ''; lkpRes.innerHTML = ''; loadAndRenderCourseDetail(vp, co.id); toast(T.savedOk); } });
                };
              });
            });
          }, 180);
        };
      }
    });
  }

  function loadAndRenderAttendanceTab(vp) {
    apiFetch('/api/ops/courses').then(function (d) {
      var courses = (d && d.ok && d.courses) || []; state.courses = courses;
      if (!courses.length) { vp.innerHTML = '<div class="glass-card eh-ops-empty"><p>' + T.noCourses + '</p></div>'; return; }
      if (!state.attCourseId || !courses.some(function (c) { return c.id === state.attCourseId; })) {
        state.attCourseId = (courses.find(function (c) { return c.status === 'active'; }) || courses[0]).id; state.attSessionId = null;
      }
      apiFetch('/api/ops/courses/' + state.attCourseId).then(function (cd) {
        var co = cd && cd.course, sessions = (co && co.sessions) || [];
        if (!state.attSessionId || !sessions.some(function (s) { return s.id === state.attSessionId; })) state.attSessionId = sessions.length ? sessions[0].id : null;
        var renderShell = function (sheet) {
          state.attSheet = sheet;
          var rows = (sheet && sheet.rows) || [], cnt = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0 };
          rows.forEach(function (r) { if (cnt[r.status] !== undefined) cnt[r.status]++; else cnt.unmarked++; });
          var q = state.attSearch.trim().toLowerCase();
          var vis = rows.filter(function (r) { return !q || (String(r.name || '') + ' ' + String(r.phone || '')).toLowerCase().indexOf(q) !== -1; });
          var canA = !!state.summary.can_mark_attendance;

          vp.innerHTML =
            '<div class="glass-card eh-ops-att-bar">' +
              '<select id="opsAttCourseSel" class="glass-select">' + courses.map(function (c) { return '<option value="' + c.id + '"' + (c.id === state.attCourseId ? ' selected' : '') + '>' + esc(c.title) + '</option>'; }).join('') + '</select>' +
              '<select id="opsAttSessSel" class="glass-select">' + (sessions.length ? sessions.map(function (s) { return '<option value="' + s.id + '"' + (s.id === state.attSessionId ? ' selected' : '') + '>' + esc(s.title) + ' (' + esc(s.session_date) + ')</option>'; }).join('') : '<option value="">\u0628\u062f\u0648\u0646 \u062c\u0644\u0633\u0647</option>') + '</select>' +
              (canA ? '<button type="button" class="primary-btn" id="opsAttNewSessBtn">' + T.btnNewSession + '</button>' : '') +
              '<a class="excel-btn" href="/api/ops/courses/' + state.attCourseId + '/attendance.csv" target="_blank">' + T.btnExportCsv + '</a>' +
            '</div>' +
            (sheet ? (
              '<div class="glass-card eh-ops-att-summary"><div class="eh-ops-att-kpis">' +
                '<span class="eh-att-k is-p">' + T.attPresent + ': <b>' + faNum(cnt.present) + '</b></span>' +
                '<span class="eh-att-k is-a">' + T.attAbsent + ': <b>' + faNum(cnt.absent) + '</b></span>' +
                '<span class="eh-att-k is-l">' + T.attLate + ': <b>' + faNum(cnt.late) + '</b></span>' +
                '<span class="eh-att-k is-e">' + T.attExcused + ': <b>' + faNum(cnt.excused) + '</b></span></div>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
                  '<input id="opsAttSearchInp" class="glass-input" type="search" placeholder="\u062c\u0633\u062a\u200c\u0648\u062c\u0648\u06cc \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647..." value="' + esc(state.attSearch) + '" style="min-width:170px;" />' +
                  (canA && rows.length ? '<button type="button" class="ghost-btn" id="opsMarkAllBtn">' + T.btnMarkAllPresent + '</button>' : '') +
                '</div></div>' +
              '<div class="eh-ops-att-list">' + (vis.length ? vis.map(function (r, idx) {
                var mkB = function (code, lbl, cls) { return '<button type="button" class="eh-att-pill ' + cls + (r.status === code ? ' active' : '') + '" data-rid="' + r.roster_id + '" data-st="' + code + '"' + (canA ? '' : ' disabled') + '>' + lbl + '</button>'; };
                var extra = [r.reason_category, r.absence_reason].filter(Boolean).join(' - ');
                var noteLine = extra ? '<div class="eh-ops-att-reason">' + T.reasonPrefix + esc(extra) + '</div>' : (r.status === 'absent' ? '<div class="eh-ops-att-queued">' + T.autoQueuedHint + '</div>' : '');
                return '<div class="glass-card eh-ops-att-row"><div class="eh-ops-att-info"><span class="eh-ops-ridx">' + faNum(idx + 1) + '</span><div><strong>' + esc(r.name) + '</strong>' + (r.phone ? '<div class="eh-ops-muted" dir="ltr">' + esc(r.phone) + '</div>' : '') + noteLine + '</div></div>' +
                  '<div class="eh-ops-att-pills">' + mkB('present', '\u2713 ' + T.attPresent, 'p') + mkB('absent', '\u2715 ' + T.attAbsent, 'a') + mkB('late', T.attLate, 'l') + mkB('excused', T.attExcused, 'e') + '</div></div>';
              }).join('') : '<div class="glass-card eh-ops-empty"><p>' + T.noRosterYet + '</p></div>') + '</div>'
            ) : '<div class="glass-card eh-ops-empty"><p>' + T.pickCourseFirst + '</p></div>');

          vp.querySelector('#opsAttCourseSel').onchange = function (e) { state.attCourseId = Number(e.target.value); state.attSessionId = null; loadAndRenderAttendanceTab(vp); };
          var ss = vp.querySelector('#opsAttSessSel'); if (ss) ss.onchange = function (e) { state.attSessionId = Number(e.target.value) || null; loadAndRenderAttendanceTab(vp); };
          var ns = vp.querySelector('#opsAttNewSessBtn'); if (ns) ns.onclick = function () { openNewSessionModal(state.attCourseId); };
          var sr = vp.querySelector('#opsAttSearchInp'); if (sr) sr.oninput = function (e) {
            state.attSearch = e.target.value; renderShell(sheet);
            var re = vp.querySelector('#opsAttSearchInp'); if (re) { re.focus(); try { re.setSelectionRange(re.value.length, re.value.length); } catch (_) {} }
          };
          var ma = vp.querySelector('#opsMarkAllBtn'); if (ma && sheet) ma.onclick = function () {
            apiFetch('/api/ops/sessions/' + sheet.id + '/attendance', { method: 'POST', body: { marks: rows.map(function (r) { return { roster_id: r.roster_id, status: 'present' }; }) } }).then(function (res) { if (res && res.ok) { _drHistCache = {}; refreshSummary(); renderShell(res.session); toast(T.savedOk); } });
          };
          vp.querySelectorAll('.eh-att-pill[data-rid]').forEach(function (b) {
            b.onclick = function () {
              apiFetch('/api/ops/sessions/' + sheet.id + '/attendance', { method: 'POST', body: { marks: [{ roster_id: Number(b.getAttribute('data-rid')), status: b.getAttribute('data-st') }] } }).then(function (res) {
                if (res && res.ok) { _drHistCache = {}; refreshSummary(); renderShell(res.session); } else toast((res && res.error) || T.errConn, true);
              });
            };
          });
        };
        if (state.attSessionId) apiFetch('/api/ops/sessions/' + state.attSessionId + '/attendance').then(function (sd) { renderShell(sd && sd.ok ? sd.session : null); });
        else renderShell(null);
      });
    });
  }

  function loadAndRenderFollowupsTab(vp) {
    var qs = [];
    if (state.fupStatus) qs.push('status=' + encodeURIComponent(state.fupStatus));
    if (state.fupCourseId) qs.push('course_id=' + encodeURIComponent(state.fupCourseId));
    Promise.all([apiFetch('/api/ops/followups' + (qs.length ? '?' + qs.join('&') : '')), apiFetch('/api/ops/courses')]).then(function (arr) {
      var items = (arr[0] && arr[0].ok && arr[0].followups) || [], courses = (arr[1] && arr[1].ok && arr[1].courses) || [];
      state.followups = items;
      var canF = !!state.summary.can_followup;
      var pills = [['pending', T.fupPending], ['unreachable', T.fupUnreachable], ['contacted', T.fupContacted], ['excused', T.fupExcused], ['', T.fupAll]];
      vp.innerHTML =
        '<div class="eh-ops-fup-bar"><div class="eh-ops-filter-bar">' + pills.map(function (p) {
          return '<button type="button" class="eh-ops-fpill' + (state.fupStatus === p[0] ? ' active' : '') + '" data-fup-st="' + p[0] + '">' + p[1] + '</button>';
        }).join('') + '</div><select id="opsFupCourseSel" class="glass-select" style="min-width:200px;"><option value="">\u0647\u0645\u0647 \u062f\u0648\u0631\u0647\u200c\u0647\u0627</option>' +
        courses.map(function (c) { return '<option value="' + c.id + '"' + (String(c.id) === String(state.fupCourseId) ? ' selected' : '') + '>' + esc(c.title) + '</option>'; }).join('') + '</select></div>' +
        '<div class="eh-ops-fup-list">' + (items.length ? items.map(function (f) {
          var fm = FUP_META[f.followup_status] || FUP_META.pending;
          return '<div class="glass-card eh-ops-fup-card" data-fid="' + f.id + '" data-src="' + esc(f.source_kind || 'session') + '">' +
            '<div class="eh-ops-fup-top"><div><strong>' + esc(f.student_name) + '</strong> <span class="eh-ops-st-badge ' + fm.cls + '">' + fm.label + '</span>' +
              '<div class="eh-ops-muted">' + esc(f.course_title) + (f.session_title ? ' \u2022 ' + esc(f.session_title) : '') + (f.session_date ? ' (' + esc(f.session_date) + ')' : '') + '</div></div>' +
            (f.student_phone ? '<a class="eh-tel-pill" href="tel:' + esc(f.student_phone) + '" dir="ltr">\u260e ' + esc(f.student_phone) + '</a>' : '<span class="eh-ops-muted">\u0628\u062f\u0648\u0646 \u0634\u0645\u0627\u0631\u0647</span>') + '</div>' +
            '<div class="eh-ops-fup-form">' +
              '<select class="glass-select fup-cat"' + (canF ? '' : ' disabled') + '><option value="">\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc \u0639\u0644\u062a...</option>' +
                ABS_CATS.map(function (ct) { return '<option value="' + esc(ct) + '"' + (f.reason_category === ct ? ' selected' : '') + '>' + esc(ct) + '</option>'; }).join('') + '</select>' +
              '<input class="glass-input fup-rsn" placeholder="' + T.phReason + '" value="' + esc(f.absence_reason || '') + '"' + (canF ? '' : ' disabled') + ' />' +
              '<input class="glass-input fup-note" placeholder="' + T.phFupNote + '" value="' + esc(f.followup_note || '') + '"' + (canF ? '' : ' disabled') + ' />' +
              '<div class="eh-ops-fup-acts"><select class="glass-select fup-st"' + (canF ? '' : ' disabled') + '>' +
                ['contacted', 'excused', 'unreachable', 'pending'].map(function (k) { return '<option value="' + k + '"' + (f.followup_status === k ? ' selected' : '') + '>' + FUP_META[k].label + '</option>'; }).join('') +
              '</select>' + (canF ? '<button type="button" class="primary-btn fup-save">' + T.btnSaveFup + '</button>' : '') + '</div></div></div>';
        }).join('') : '<div class="glass-card eh-ops-empty"><p>' + T.noFollowups + '</p></div>') + '</div>';

      vp.querySelectorAll('[data-fup-st]').forEach(function (b) { b.onclick = function () { state.fupStatus = b.getAttribute('data-fup-st') || ''; loadAndRenderFollowupsTab(vp); }; });
      vp.querySelector('#opsFupCourseSel').onchange = function (e) { state.fupCourseId = e.target.value || ''; loadAndRenderFollowupsTab(vp); };
      vp.querySelectorAll('.eh-ops-fup-card').forEach(function (card) {
        var btn = card.querySelector('.fup-save'); if (!btn) return;
        btn.onclick = function () {
          var fid = Number(card.getAttribute('data-fid')), srcKind = card.getAttribute('data-src') || 'session';
          var cat = card.querySelector('.fup-cat') ? card.querySelector('.fup-cat').value : '';
          var rsn = card.querySelector('.fup-rsn').value.trim(), nte = card.querySelector('.fup-note').value.trim(), stVal = card.querySelector('.fup-st').value;
          if (stVal === 'pending' && (rsn || cat)) stVal = 'contacted';
          apiFetch('/api/ops/followups/' + fid, { method: 'POST', body: { followup_status: stVal, reason_category: cat, absence_reason: rsn, followup_note: nte, source_kind: srcKind } }).then(function (r) {
            if (r && r.ok) { _drHistCache = {}; refreshSummary(); loadAndRenderFollowupsTab(vp); toast(T.savedOk); } else toast((r && r.error) || T.errConn, true);
          });
        };
      });
    });
  }

  function makeBackdropModal(id, title, sub, bodyHtml, footerHtml) {
    var old = document.getElementById(id); if (old) old.remove();
    var bg = document.createElement('div'); bg.id = id; bg.className = 'eh-clist-backdrop';
    bg.innerHTML =
      '<div class="eh-clist-card eh-ops-modal-sm" role="dialog" aria-modal="true">' +
        '<div class="eh-clist-head"><div><strong>' + title + '</strong>' + (sub ? '<div class="eh-clist-sub">' + sub + '</div>' : '') + '</div><button type="button" class="eh-acc-close" data-mclose>\u2715</button></div>' +
        '<div class="eh-clist-body" style="padding:16px 18px;">' + bodyHtml + '</div>' +
        '<div class="eh-ops-mfoot">' + footerHtml + '</div></div>';
    document.body.appendChild(bg);
    var close = function () { document.removeEventListener('keydown', onEsc, true); bg.remove(); };
    var onEsc = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onEsc, true);
    var pDown = false, pUp = false;
    bg.addEventListener('pointerdown', function (e) { pDown = (e.target === bg); pUp = false; });
    bg.addEventListener('pointerup', function (e) { pUp = (e.target === bg); });
    bg.addEventListener('click', function (e) { if (pDown && pUp && e.target === bg) close(); pDown = pUp = false; });
    bg.querySelectorAll('[data-mclose]').forEach(function (b) { b.onclick = close; });
    if (window.__ehScanSelects) setTimeout(function () { window.__ehScanSelects(bg); }, 0);
    return { bg: bg, close: close };
  }

  function openCourseFormModal(course) {
    var wgs = state.summary.workgroups || [];
    var c = course || { title: '', workgroup: wgs[0] || '', teacher: '', status: state.statusFilter || 'planned', start_date: todayJalali(), end_date: '', location: '', capacity: 0, notes: '' };
    var body =
      '<div class="eh-acc-grid2">' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblTitle + ' *</span><input id="ocTitle" class="eh-acc-inp" value="' + esc(c.title) + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u062f\u0648\u0631\u0647 \u0627\u0644\u062d\u0627\u062f" /></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblWg + '</span><select id="ocWg" class="eh-acc-inp glass-select"><option value="">\u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0627\u0631\u06af\u0631\u0648\u0647...</option>' +
          wgs.map(function (w) { return '<option value="' + esc(w) + '"' + (w === c.workgroup ? ' selected' : '') + '>' + esc(w) + '</option>'; }).join('') + '</select></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblTeacher + '</span><input id="ocTeacher" class="eh-acc-inp" value="' + esc(c.teacher) + '" /></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblStatus + '</span><select id="ocStatus" class="eh-acc-inp glass-select">' +
          ['planned', 'ready', 'active', 'held'].map(function (st) { return '<option value="' + st + '"' + (st === c.status ? ' selected' : '') + '>' + STATUS_META[st].label + '</option>'; }).join('') + '</select></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblStart + '</span><input id="ocStart" class="eh-acc-inp eh-jalali-inp" data-jalali="1" dir="ltr" autocomplete="off" value="' + esc(c.start_date) + '" /></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblEnd + '</span><input id="ocEnd" class="eh-acc-inp eh-jalali-inp" data-jalali="1" dir="ltr" autocomplete="off" value="' + esc(c.end_date) + '" /></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblLoc + '</span><input id="ocLoc" class="eh-acc-inp" value="' + esc(c.location) + '" /></label>' +
        '<label class="eh-acc-field"><span class="eh-acc-lbl">' + T.lblCap + '</span><input id="ocCap" class="eh-acc-inp" type="number" min="0" value="' + esc(c.capacity || 0) + '" /></label>' +
      '</div><label class="eh-acc-field" style="margin-top:10px;"><span class="eh-acc-lbl">' + T.lblNotes + '</span><textarea id="ocNotes" class="eh-acc-inp" rows="2">' + esc(c.notes) + '</textarea></label>';
    var m = makeBackdropModal('ehOpsCourseModal', course ? '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u062f\u0648\u0631\u0647' : T.newCourse, '', body, '<button type="button" class="ghost-btn" data-mclose>' + T.cancel + '</button><button type="button" class="primary-btn" id="ocSaveBtn">' + T.save + '</button>');
    m.bg.querySelector('#ocSaveBtn').onclick = function () {
      var payload = {
        title: m.bg.querySelector('#ocTitle').value.trim(), workgroup: m.bg.querySelector('#ocWg').value,
        teacher: m.bg.querySelector('#ocTeacher').value.trim(), status: m.bg.querySelector('#ocStatus').value,
        start_date: m.bg.querySelector('#ocStart').value.trim(), end_date: m.bg.querySelector('#ocEnd').value.trim(),
        location: m.bg.querySelector('#ocLoc').value.trim(), capacity: Number(m.bg.querySelector('#ocCap').value || 0),
        notes: m.bg.querySelector('#ocNotes').value.trim()
      };
      apiFetch(course ? ('/api/ops/courses/' + course.id) : '/api/ops/courses', { method: 'POST', body: payload }).then(function (r) {
        if (r && r.ok) { m.close(); refreshSummary(); if (r.course) state.selectedCourseId = r.course.id; renderOpsViewport(); toast(T.savedOk); }
        else toast((r && r.error) || T.errConn, true);
      });
    };
  }

  function openNewSessionModal(courseId) {
    var body = '<div class="eh-acc-grid2"><label class="eh-acc-field"><span class="eh-acc-lbl">\u062a\u0627\u0631\u06cc\u062e \u062c\u0644\u0633\u0647 (\u0634\u0645\u0633\u06cc) *</span><input id="osDate" class="eh-acc-inp eh-jalali-inp" data-jalali="1" dir="ltr" autocomplete="off" value="' + esc(todayJalali()) + '" /></label>' +
      '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0639\u0646\u0648\u0627\u0646 \u062c\u0644\u0633\u0647 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)</span><input id="osTitle" class="eh-acc-inp" placeholder="\u0645\u062b\u0644\u0627\u064b: \u062c\u0644\u0633\u0647 \u0627\u0648\u0644" /></label></div>';
    var m = makeBackdropModal('ehOpsSessModal', T.btnNewSession, '', body, '<button type="button" class="ghost-btn" data-mclose>' + T.cancel + '</button><button type="button" class="primary-btn" id="osSaveBtn">' + T.save + '</button>');
    m.bg.querySelector('#osSaveBtn').onclick = function () {
      apiFetch('/api/ops/courses/' + courseId + '/sessions', { method: 'POST', body: { session_date: m.bg.querySelector('#osDate').value.trim(), title: m.bg.querySelector('#osTitle').value.trim() } }).then(function (r) {
        if (r && r.ok && r.session) { m.close(); refreshSummary(); state.attCourseId = courseId; state.attSessionId = r.session.id; state.tab = 'attendance'; renderOpsViewport(); toast(T.savedOk); }
        else toast((r && r.error) || T.errConn, true);
      });
    };
  }

  function openTemplateModal() {
    apiFetch('/api/ops/template/checklist').then(function (d) {
      var items = (d && d.ok && d.items) || [];
      var rowsHtml = items.map(function (it) {
        return '<div class="eh-ops-tpl-row"><input class="eh-acc-inp tpl-ttl" value="' + esc(it.title) + '" style="flex:2;" /><input class="eh-acc-inp tpl-own" value="' + esc(it.owner_role || '') + '" style="flex:1;" /><button type="button" class="eh-ops-x-btn" data-rm-tpl>\u2715</button></div>';
      }).join('');
      var m = makeBackdropModal('ehOpsTplModal', T.tplModalTitle, T.tplModalSub, '<div id="ehTplList">' + rowsHtml + '</div><button type="button" class="ghost-btn" id="ehTplAddRow" style="margin-top:8px;">+ \u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0646\u062f \u062c\u062f\u06cc\u062f</button>', '<button type="button" class="ghost-btn" data-mclose>' + T.cancel + '</button><button type="button" class="primary-btn" id="ehTplSave">' + T.save + '</button>');
      var bindRm = function () { m.bg.querySelectorAll('[data-rm-tpl]').forEach(function (b) { b.onclick = function () { b.parentElement.remove(); }; }); };
      bindRm();
      m.bg.querySelector('#ehTplAddRow').onclick = function () {
        var r = document.createElement('div'); r.className = 'eh-ops-tpl-row';
        r.innerHTML = '<input class="eh-acc-inp tpl-ttl" placeholder="\u0639\u0646\u0648\u0627\u0646 \u0628\u0646\u062f..." style="flex:2;" /><input class="eh-acc-inp tpl-own" placeholder="\u0645\u0633\u0626\u0648\u0644 / \u0645\u0639\u0627\u0648\u0646\u062a" style="flex:1;" /><button type="button" class="eh-ops-x-btn" data-rm-tpl>\u2715</button>';
        m.bg.querySelector('#ehTplList').appendChild(r); bindRm();
      };
      m.bg.querySelector('#ehTplSave').onclick = function () {
        var out = [];
        m.bg.querySelectorAll('.eh-ops-tpl-row').forEach(function (row) {
          var t = row.querySelector('.tpl-ttl').value.trim(), o = row.querySelector('.tpl-own').value.trim();
          if (t) out.push({ title: t, owner_role: o });
        });
        apiFetch('/api/ops/template/checklist', { method: 'POST', body: { items: out } }).then(function (r) { if (r && r.ok) { m.close(); toast(T.savedOk); } else toast((r && r.error) || T.errConn, true); });
      };
    });
  }

  function enhanceStudentDrawerCourses(drBody, studentName, studentPhone, forceRefresh) {
    var cacheKey = studentName + '|' + studentPhone;
    var p = (!forceRefresh && _drHistCache[cacheKey])
      ? Promise.resolve(_drHistCache[cacheKey])
      : apiFetch('/api/ops/student-history?name=' + encodeURIComponent(studentName) + '&phone=' + encodeURIComponent(studentPhone)).then(function (res) {
          if (res && res.ok) _drHistCache[cacheKey] = res;
          return res;
        });

    p.then(function (d) {
      if (!d || !d.ok) return;
      var absList = d.absences || [], liveList = d.live_sessions || [];
      var canEdit = !!state.summary.can_followup;
      var byCourse = {}, matchedLive = {};
      absList.forEach(function (rec) { var ck = normCourseKey(rec.course_title); if (!byCourse[ck]) byCourse[ck] = []; byCourse[ck].push(rec); });
      liveList.forEach(function (r) {
        if (r.att_status === 'absent' || r.att_status === 'excused' || r.att_status === 'late' || r.absence_reason) {
          var ck = normCourseKey(r.course_title); if (!matchedLive[ck]) matchedLive[ck] = []; matchedLive[ck].push(r);
        }
      });

      var typeLbl = { absent: '\u063a\u06cc\u0628\u062a \u063a\u06cc\u0631\u0645\u0648\u062c\u0647', excused: '\u063a\u06cc\u0628\u062a \u0645\u0648\u062c\u0647', late: '\u062a\u0623\u062e\u06cc\u0631' };
      var typeCls = { absent: 'is-abs', excused: 'is-exc', late: 'is-late' };
      var cards = drBody.querySelectorAll('.eh-tl-course');
      cards.forEach(function (card) {
        var nameEl = card.querySelector('.eh-tl-course-name'); if (!nameEl) return;
        var courseTitle = nameEl.textContent.trim();
        var wgEl = card.querySelector('.eh-tl-wg-lbl'); var workgroup = wgEl ? wgEl.textContent.trim() : '';
        var ck = normCourseKey(courseTitle);

        var oldWrap = card.querySelector('.eh-cabs-wrap'); if (oldWrap) oldWrap.remove();
        var wrap = document.createElement('div'); wrap.className = 'eh-cabs-wrap';

        var courseAbs = (byCourse[ck] || []).slice(), courseLive = (matchedLive[ck] || []).slice();
        var rowsHtml = '';
        courseAbs.forEach(function (rec) {
          var fm = FUP_META[rec.followup_status] || FUP_META.pending;
          rowsHtml +=
            '<div class="eh-cabs-item" data-aid="' + rec.id + '">' +
              '<div class="eh-cabs-item-top"><div class="eh-cabs-badges">' +
                '<span class="eh-cabs-type ' + (typeCls[rec.absence_type] || 'is-abs') + '">' + esc(typeLbl[rec.absence_type] || typeLbl.absent) + '</span>' +
                (rec.session_label ? '<span class="eh-cabs-chip">' + esc(rec.session_label) + '</span>' : '') +
                (rec.absence_date ? '<span class="eh-cabs-date" dir="ltr">' + esc(rec.absence_date) + '</span>' : '') +
                (rec.reason_category ? '<span class="eh-cabs-cat">' + esc(rec.reason_category) + '</span>' : '') +
                '<span class="eh-ops-st-badge ' + fm.cls + '">' + fm.label + '</span>' +
              '</div>' +
              (canEdit ? '<div class="eh-cabs-acts"><button type="button" class="eh-cabs-act-btn" data-edit-abs="' + rec.id + '">\u0648\u06cc\u0631\u0627\u06cc\u0634</button><button type="button" class="eh-cabs-act-btn is-del" data-del-abs="' + rec.id + '">\u2715</button></div>' : '') + '</div>' +
              (rec.reason_detail ? '<div class="eh-cabs-detail">' + esc(rec.reason_detail) + '</div>' : '') +
              (rec.followup_note ? '<div class="eh-cabs-note">\u067e\u06cc\u06af\u06cc\u0631\u06cc: ' + esc(rec.followup_note) + '</div>' : '') +
            '</div>';
        });
        courseLive.forEach(function (lr) {
          var fm2 = FUP_META[lr.followup_status] || FUP_META.pending;
          rowsHtml +=
            '<div class="eh-cabs-item is-live"><div class="eh-cabs-item-top"><div class="eh-cabs-badges">' +
              '<span class="eh-cabs-type ' + (typeCls[lr.att_status] || 'is-abs') + '">' + esc(typeLbl[lr.att_status] || typeLbl.absent) + '</span>' +
              (lr.session_title ? '<span class="eh-cabs-chip">' + esc(lr.session_title) + '</span>' : '') +
              (lr.session_date ? '<span class="eh-cabs-date" dir="ltr">' + esc(lr.session_date) + '</span>' : '') +
              (lr.reason_category ? '<span class="eh-cabs-cat">' + esc(lr.reason_category) + '</span>' : '') +
              (lr.followup_status ? '<span class="eh-ops-st-badge ' + fm2.cls + '">' + fm2.label + '</span>' : '') +
            '</div></div>' +
            (lr.absence_reason ? '<div class="eh-cabs-detail">' + esc(lr.absence_reason) + '</div>' : '') +
            (lr.followup_note ? '<div class="eh-cabs-note">\u067e\u06cc\u06af\u06cc\u0631\u06cc: ' + esc(lr.followup_note) + '</div>' : '') + '</div>';
        });

        wrap.innerHTML =
          (rowsHtml ? '<div class="eh-cabs-list">' + rowsHtml + '</div>' : '') +
          (canEdit ? '<div class="eh-cabs-foot"><button type="button" class="eh-cabs-add-btn">+ \u062b\u0628\u062a \u063a\u06cc\u0628\u062a / \u062f\u0644\u06cc\u0644 \u0648 \u062a\u0627\u0631\u06cc\u062e \u062c\u0644\u0633\u0647</button></div><div class="eh-cabs-form-slot"></div>' : '');
        card.appendChild(wrap);

        function openInlineForm(existing) {
          var slot = wrap.querySelector('.eh-cabs-form-slot'); if (!slot) return;
          var cur = existing || { session_label: '', absence_date: todayJalali(), absence_type: 'absent', reason_category: '', reason_detail: '', followup_status: 'pending', followup_note: '' };
          var selType = cur.absence_type || 'absent', selCat = cur.reason_category || '';
          slot.innerHTML =
            '<div class="eh-cabs-form">' +
              '<div class="eh-cabs-fgrid">' +
                '<label class="eh-cabs-f"><span>\u0634\u0645\u0627\u0631\u0647 / \u0639\u0646\u0648\u0627\u0646 \u062c\u0644\u0633\u0647</span><input class="glass-input cabs-sess" placeholder="\u0645\u062b\u0644\u0627\u064b: \u062c\u0644\u0633\u0647 \u06f4" value="' + esc(cur.session_label || '') + '" /></label>' +
                '<label class="eh-cabs-f"><span>\u062a\u0627\u0631\u06cc\u062e \u063a\u06cc\u0628\u062a (\u0634\u0645\u0633\u06cc)</span><input class="glass-input cabs-date eh-jalali-inp" data-jalali="1" dir="ltr" autocomplete="off" placeholder="1405/10/01" value="' + esc(cur.absence_date || '') + '" /></label>' +
              '</div>' +
              '<div class="eh-cabs-seg-row">' + ABS_TYPES.map(function (tp) {
                return '<button type="button" class="eh-cabs-tbtn ' + tp[2] + (selType === tp[0] ? ' active' : '') + '" data-atype="' + tp[0] + '">' + tp[1] + '</button>';
              }).join('') + '</div>' +
              '<div class="eh-cabs-cats">' + ABS_CATS.map(function (ct) {
                return '<button type="button" class="eh-cabs-catbtn' + (selCat === ct ? ' active' : '') + '" data-acat="' + esc(ct) + '">' + esc(ct) + '</button>';
              }).join('') + '</div>' +
              '<input class="glass-input cabs-detail" placeholder="\u062a\u0648\u0636\u06cc\u062d \u062f\u0642\u06cc\u0642 \u0639\u0644\u062a \u063a\u06cc\u0628\u062a..." value="' + esc(cur.reason_detail || '') + '" />' +
              '<div class="eh-cabs-fgrid">' +
                '<label class="eh-cabs-f"><span>\u0648\u0636\u0639\u06cc\u062a \u067e\u06cc\u06af\u06cc\u0631\u06cc</span><select class="glass-select cabs-fst">' +
                  ['pending', 'contacted', 'excused', 'unreachable'].map(function (k) { return '<option value="' + k + '"' + (cur.followup_status === k ? ' selected' : '') + '>' + FUP_META[k].label + '</option>'; }).join('') +
                '</select></label>' +
                '<label class="eh-cabs-f"><span>\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u067e\u06cc\u06af\u06cc\u0631\u06cc</span><input class="glass-input cabs-fnote" placeholder="\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc..." value="' + esc(cur.followup_note || '') + '" /></label>' +
              '</div>' +
              '<div class="eh-cabs-factions"><button type="button" class="ghost-btn cabs-cancel">' + T.cancel + '</button><button type="button" class="primary-btn cabs-save">' + T.save + '</button></div></div>';

          slot.querySelectorAll('[data-atype]').forEach(function (b) {
            b.onclick = function () {
              selType = b.getAttribute('data-atype');
              slot.querySelectorAll('[data-atype]').forEach(function (x) { x.classList.toggle('active', x === b); });
              if (selType === 'excused') slot.querySelector('.cabs-fst').value = 'excused';
            };
          });
          slot.querySelectorAll('[data-acat]').forEach(function (b) {
            b.onclick = function () {
              var v = b.getAttribute('data-acat'); selCat = (selCat === v) ? '' : v;
              slot.querySelectorAll('[data-acat]').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-acat') === selCat); });
            };
          });
          slot.querySelector('.cabs-cancel').onclick = function () { slot.innerHTML = ''; };
          slot.querySelector('.cabs-save').onclick = function () {
            var payload = {
              student_name: studentName, student_phone: studentPhone, course_title: courseTitle, workgroup: workgroup,
              session_label: slot.querySelector('.cabs-sess').value.trim(), absence_date: slot.querySelector('.cabs-date').value.trim(),
              absence_type: selType, reason_category: selCat, reason_detail: slot.querySelector('.cabs-detail').value.trim(),
              followup_status: slot.querySelector('.cabs-fst').value, followup_note: slot.querySelector('.cabs-fnote').value.trim()
            };
            apiFetch(existing ? ('/api/ops/absences/' + existing.id) : '/api/ops/absences', { method: 'POST', body: payload }).then(function (res) {
              if (res && res.ok) { delete _drHistCache[cacheKey]; refreshSummary(); enhanceStudentDrawerCourses(drBody, studentName, studentPhone, true); toast(T.savedOk); }
              else toast((res && res.error) || T.errConn, true);
            });
          };
        }
        var addBtn = wrap.querySelector('.eh-cabs-add-btn'); if (addBtn) addBtn.onclick = function () { openInlineForm(null); };
        wrap.querySelectorAll('[data-edit-abs]').forEach(function (eb) { eb.onclick = function () { var id = Number(eb.getAttribute('data-edit-abs')); var rec = courseAbs.find(function (x) { return x.id === id; }); if (rec) openInlineForm(rec); }; });
        wrap.querySelectorAll('[data-del-abs]').forEach(function (db) { db.onclick = function () { apiFetch('/api/ops/absences/' + db.getAttribute('data-del-abs'), { method: 'DELETE' }).then(function (r) { if (r && r.ok) { delete _drHistCache[cacheKey]; refreshSummary(); enhanceStudentDrawerCourses(drBody, studentName, studentPhone, true); toast(T.savedOk); } }); }; });
      });

      var oldExtra = drBody.querySelector('#ehOpsDrawerHistory'); if (oldExtra) oldExtra.remove();
      var domKeys = {};
      cards.forEach(function (c) { var n = c.querySelector('.eh-tl-course-name'); if (n) domKeys[normCourseKey(n.textContent)] = true; });
      var extraLive = liveList.filter(function (r) { return !domKeys[normCourseKey(r.course_title)]; });
      if (extraLive.length) {
        var box = document.createElement('div'); box.id = 'ehOpsDrawerHistory'; box.className = 'eh-dr-sec glass-card'; box.style.marginTop = '12px';
        var stLbl = { present: T.attPresent, absent: T.attAbsent, late: T.attLate, excused: T.attExcused };
        box.innerHTML = '<div class="eh-sec-hdr"><strong>' + T.drawerOpsTitle + '</strong></div><div class="eh-ops-dr-list">' + extraLive.map(function (r) {
          return '<div class="eh-ops-dr-row"><div><strong>' + esc(r.course_title) + '</strong>' + (r.session_title ? ' <span class="eh-ops-muted">\u2022 ' + esc(r.session_title) + ' (' + esc(r.session_date) + ')</span>' : '') + (r.absence_reason ? '<div class="eh-ops-att-reason">' + T.reasonPrefix + esc(r.absence_reason) + '</div>' : '') + '</div>' + (r.att_status ? '<span class="stat-pill">' + esc(stLbl[r.att_status] || r.att_status) + '</span>' : '') + '</div>';
        }).join('') + '</div>';
        drBody.appendChild(box);
      }
    });
  }

  function observeStudentDrawer() {
    if (!window.MutationObserver || !document.body) return;
    var scanTmr = null;
    function scanDrawer() {
      var drBody = document.getElementById('ehDrawerBody'), drTitle = document.getElementById('ehDrawerTitle');
      if (!drBody || !drTitle) return;
      var cards = drBody.querySelectorAll('.eh-tl-course');
      if (!cards.length) return;
      var needs = false;
      for (var i = 0; i < cards.length; i++) { if (!cards[i].querySelector('.eh-cabs-wrap')) { needs = true; break; } }
      if (!needs) return;
      var nameEl = drTitle.querySelector('strong'), phoneEl = drTitle.querySelector('[dir="ltr"]');
      var nm = nameEl ? nameEl.textContent.trim() : '', ph = phoneEl ? phoneEl.textContent.trim() : '';
      if (!nm) return;
      enhanceStudentDrawerCourses(drBody, nm, ph, false);
    }
    new MutationObserver(function () { clearTimeout(scanTmr); scanTmr = setTimeout(scanDrawer, 65); }).observe(document.body, { childList: true, subtree: true });
  }

  window.__ehOpenOpsPage = openOpsPage;
  function bootOps() {
    mountNavAndPage(); wireDashboardStageTiles(); refreshSummary(); observeStudentDrawer();
    setTimeout(function () { mountNavAndPage(); wireDashboardStageTiles(); refreshSummary(); }, 900);
    setTimeout(function () { mountNavAndPage(); wireDashboardStageTiles(); refreshSummary(); }, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootOps);
  else bootOps();
})();
