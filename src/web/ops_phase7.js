/* Phase 7 v2: Independent Executive Task & Checklist Hub (Linear/Asana-grade Manager View + Dynamic Staff & Batch Checklists) */
(function () {
  if (window.__ehOpsPhase7Loaded) return;
  window.__ehOpsPhase7Loaded = true;

  var T = {
    navTitle: '\u06a9\u0627\u0631\u062a\u0627\u0628\u0644 \u0648 \u0648\u0638\u0627\u06cc\u0641 \u062a\u06cc\u0645',
    pageTitle: '\u06a9\u0627\u0631\u062a\u0627\u0628\u0644 \u0648 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u0648\u0638\u0627\u06cc\u0641 \u062a\u06cc\u0645',
    pageSub: '\u0631\u0635\u062f \u0632\u0646\u062f\u0647 \u067e\u06cc\u0634\u0631\u0641\u062a \u0647\u0645\u06a9\u0627\u0631\u0627\u0646\u060c \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0627\u062c\u0631\u0627\u06cc\u06cc \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc \u0645\u0624\u0633\u0633\u0647',
    vExec: '\u0646\u0645\u0627\u06cc \u06a9\u0644\u0627\u0646 \u0645\u062f\u06cc\u0631\u06cc\u062a',
    vList: '\u0645\u06cc\u0632 \u06a9\u0627\u0631 \u0648 \u0641\u0647\u0631\u0633\u062a \u0648\u0638\u0627\u06cc\u0641',
    vTree: '\u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc',
    btnNewTask: '+ \u0648\u0638\u06cc\u0641\u0647 / \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u062c\u062f\u06cc\u062f',
    btnStaff: '\u0645\u062f\u06cc\u0631\u06cc\u062a \u0647\u0645\u06a9\u0627\u0631\u0627\u0646',
    btnDocx: '\u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u0648\u0631\u062f (.docx)',
    bPending: '\u062f\u0631 \u062f\u0633\u062a \u0627\u0642\u062f\u0627\u0645',
    bOverdue: '\u0639\u0642\u0628\u200c\u0627\u0641\u062a\u0627\u062f\u0647',
    bDone: '\u0627\u0646\u062c\u0627\u0645\u200c\u0634\u062f\u0647',
    allStaff: '\u0647\u0645\u0647 \u0647\u0645\u06a9\u0627\u0631\u0627\u0646',
    allScope: '\u0647\u0645\u0647 \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u062c\u0627\u0631\u06cc',
    standingLbl: '\u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc \u0645\u0624\u0633\u0633\u0647',
    searchPh: '\u062c\u0633\u062a\u200c\u0648\u062c\u0648\u06cc \u0648\u0638\u06cc\u0641\u0647\u060c \u0645\u0633\u0626\u0648\u0644 \u06cc\u0627 \u062f\u0648\u0631\u0647...',
    sessLbl: '\u062c\u0644\u0633\u0647',
    save: '\u0630\u062e\u06cc\u0631\u0647',
    cancel: '\u0627\u0646\u0635\u0631\u0627\u0641',
    savedOk: '\u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u062b\u0628\u062a \u0634\u062f.',
    errConn: '\u062e\u0637\u0627 \u062f\u0631 \u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u0631.',
    noTasks: '\u0648\u0638\u06cc\u0641\u0647\u200c\u0627\u06cc \u0645\u0637\u0627\u0628\u0642 \u0627\u06cc\u0646 \u0641\u06cc\u0644\u062a\u0631 \u0648\u062c\u0648\u062f \u0646\u062f\u0627\u0631\u062f.'
  };

  var st = { view: 'exec', bucket: 'pending', person: '', courseId: '', q: '', treeScope: 0, editTid: null, openSecs: {}, lastData: null };
  var AVATAR_COLORS = ['#0f5c58', '#0369a1', '#6d28d9', '#b45309', '#be123c', '#047857', '#1d4ed8', '#7c2d12', '#334155'];

  function faNum(n) { try { return Number(n || 0).toLocaleString('fa-IR'); } catch (_) { return String(n || 0); } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function initials(name) {
    var clean = String(name || '').replace(/^\u0622\u0642\u0627\u06cc\s+/, '').trim();
    var parts = clean.split(/\s+/).filter(Boolean);
    if (!parts.length) return '\u0647';
    if (parts.length === 1) return parts[0].slice(0, 2);
    return parts[0].charAt(0) + ' ' + parts[1].charAt(0);
  }
  function toast(msg, isErr) {
    if (window.showToast) { window.showToast(msg); return; }
    var old = document.getElementById('eh-wf-toast'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'eh-wf-toast'; el.className = 'eh-acc-toast is-show ' + (isErr ? 'is-err' : 'is-ok'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { if (el.parentElement) el.remove(); }, 2800);
  }
  function apiFetch(url, opts) {
    var o = Object.assign({ credentials: 'same-origin' }, opts || {});
    if (o.body && typeof o.body === 'object' && !(o.body instanceof Blob) && !(o.body instanceof ArrayBuffer)) {
      o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers || {}); o.body = JSON.stringify(o.body);
    }
    return fetch(url, o).then(function (r) {
      if (r.status === 401) { window.location.href = '/login'; return { ok: false }; }
      return r.text().then(function (tx) { try { return JSON.parse(tx); } catch (_) { return { ok: false, error: T.errConn }; } });
    }).catch(function () { return { ok: false, error: T.errConn }; });
  }

  function organizeSidebarIA() {
    var sb = document.getElementById('sidebar');
    if (!sb) return;
    if (!sb.querySelector('[data-nav-page="workflow"]')) {
      var dashBtn = sb.querySelector('.nav-btn[onclick*="dashboard"]');
      if (dashBtn && dashBtn.parentElement) {
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'nav-btn';
        btn.setAttribute('data-nav-page', 'workflow'); btn.setAttribute('data-tooltip', T.navTitle);
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' +
          '</svg><span>' + T.navTitle + '</span><span class="eh-ops-sb-badge" id="ehWfNavBadge" style="display:none">0</span>';
        btn.onclick = function () { openWorkflowPage('exec'); };
        dashBtn.insertAdjacentElement('afterend', btn);
      }
    }
    var opsBtn = sb.querySelector('[data-nav-page="ops"]');
    var flowBtn = sb.querySelector('.nav-btn[onclick*="event_flow"], .nav-btn[onclick*="pipeline"], .nav-btn[onclick*="workflow_courses"]');
    if (!flowBtn) {
      sb.querySelectorAll('.nav-btn').forEach(function (b) {
        if ((b.textContent || '').indexOf('\u0641\u0631\u0627\u06cc\u0646\u062f \u062f\u0648\u0631\u0647') !== -1) flowBtn = b;
      });
    }
    if (opsBtn && flowBtn && flowBtn.parentElement && opsBtn.nextElementSibling !== flowBtn) {
      flowBtn.parentElement.insertBefore(opsBtn, flowBtn);
    }
    var oldTab = document.querySelector('#ehOpsTabs [data-ops-tab="workflow"]');
    if (oldTab) oldTab.remove();
  }

  function ensureWorkflowPage() {
    var main = document.querySelector('main.content') || document.querySelector('main');
    if (!main) return null;
    var pg = document.getElementById('page-workflow');
    if (!pg) {
      pg = document.createElement('section'); pg.id = 'page-workflow'; pg.className = 'page';
      pg.innerHTML =
        '<div class="eh-wfx-shell">' +
          '<div class="eh-wfx-head"><div><h2>' + T.pageTitle + '</h2><p>' + T.pageSub + '</p></div><div class="eh-wfx-hacts" id="ehWfxHeadActs"></div></div>' +
          '<div class="eh-wfx-nav" id="ehWfxNav">' +
            '<button type="button" class="eh-wfx-tab active" data-wfx-v="exec">' + T.vExec + '</button>' +
            '<button type="button" class="eh-wfx-tab" data-wfx-v="list">' + T.vList + '</button>' +
            '<button type="button" class="eh-wfx-tab" data-wfx-v="tree">' + T.vTree + '</button>' +
          '</div>' +
          '<div id="ehWfxBody"></div>' +
        '</div>';
      main.appendChild(pg);
      pg.querySelectorAll('[data-wfx-v]').forEach(function (tb) {
        tb.onclick = function () { st.view = tb.getAttribute('data-wfx-v'); st.editTid = null; syncViewTabs(pg); renderWorkflowPage(); };
      });
    }
    return pg;
  }

  function syncViewTabs(pg) {
    if (!pg) return;
    pg.querySelectorAll('[data-wfx-v]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-wfx-v') === st.view); });
  }

  function openWorkflowPage(viewName, personName) {
    var pg = ensureWorkflowPage();
    if (!pg) return;
    if (viewName) st.view = viewName;
    if (personName !== undefined) st.person = personName;
    document.querySelectorAll('main .page, main section.page').forEach(function (el) { el.classList.remove('active'); });
    pg.classList.add('active');
    document.querySelectorAll('#sidebar .nav-btn').forEach(function (b) { b.classList.remove('active'); });
    var nb = document.querySelector('#sidebar [data-nav-page="workflow"]');
    if (nb) nb.classList.add('active');
    var bc = document.getElementById('proBreadcrumb');
    if (bc) {
      bc.innerHTML = '\u0645\u0624\u0633\u0633\u0647 \u0627\u0645\u0627\u0645 \u0647\u0627\u062f\u06cc <span style="font-size:10.5px; opacity:0.75;">\u0639\u0644\u06cc\u0647\u200c\u0627\u0644\u0633\u0644\u0627\u0645</span> <span class="eh-crumb-sep" style="margin:0 5px; opacity:0.55;">\u2039</span> <strong>' + T.navTitle + '</strong>';
    }
    syncViewTabs(pg);
    renderWorkflowPage();
  }

  function makeModal(id, title, sub, bodyHtml, footHtml) {
    var old = document.getElementById(id); if (old) old.remove();
    var bg = document.createElement('div'); bg.id = id; bg.className = 'eh-clist-backdrop eh-lms-backdrop';
    bg.innerHTML =
      '<div class="eh-lms-modal" role="dialog" aria-modal="true">' +
        '<div class="eh-lms-mhead"><div><strong>' + title + '</strong>' + (sub ? '<div class="eh-lms-msub">' + sub + '</div>' : '') + '</div><button type="button" class="eh-lms-mclose" data-mc>\u2715</button></div>' +
        '<div class="eh-lms-mbody">' + bodyHtml + '</div><div class="eh-lms-mfoot">' + footHtml + '</div></div>';
    document.body.appendChild(bg);
    var close = function () { if (window.ehJalali) window.ehJalali.close(); document.removeEventListener('keydown', onEsc, true); bg.remove(); };
    var onEsc = function (e) { var jp = document.getElementById('ehJalaliPop'); if (e.key === 'Escape' && (!jp || jp.style.display === 'none')) { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    document.addEventListener('keydown', onEsc, true);
    var pDown = false, pUp = false;
    bg.addEventListener('pointerdown', function (e) { pDown = (e.target === bg); pUp = false; });
    bg.addEventListener('pointerup', function (e) { pUp = (e.target === bg); });
    bg.addEventListener('click', function (e) { if (pDown && pUp && e.target === bg) close(); pDown = pUp = false; });
    bg.querySelectorAll('[data-mc]').forEach(function (b) { b.onclick = close; });
    if (window.__ehScanSelects) setTimeout(function () { window.__ehScanSelects(bg); }, 0);
    return { bg: bg, close: close };
  }

  function openNewChecklistModal(prePerson, preCourseId, preSecTitle) {
    var d = st.lastData || {}, staff = d.staff || [], courses = d.courses || [];
    var defCid = (preCourseId !== undefined && preCourseId !== null && preCourseId !== '') ? String(preCourseId) : '0';
    var depts = ['\u0645\u0639\u0627\u0648\u0646\u062a \u0639\u0644\u0645\u06cc-\u067e\u0698\u0648\u0647\u0634\u06cc', '\u0645\u0639\u0627\u0648\u0646\u062a \u0622\u0645\u0648\u0632\u0634\u06cc', '\u0645\u0639\u0627\u0648\u0646\u062a \u0631\u0633\u0627\u0646\u0647', '\u062f\u0628\u06cc\u0631\u062e\u0627\u0646\u0647', '\u0627\u0645\u0648\u0631 \u0627\u062c\u0631\u0627\u06cc\u06cc', '\u0627\u0645\u0648\u0631 \u0645\u0627\u0644\u06cc \u0648 \u0645\u062f\u06cc\u0631\u06cc\u062a'];
    var body =
      '<div class="eh-lms-sec">' +
        '<div class="eh-acc-grid2">' +
          '<label class="eh-lms-fld"><span>\u0645\u0633\u0626\u0648\u0644 \u0627\u062c\u0631\u0627 (\u0647\u0645\u06a9\u0627\u0631)</span><select id="wfM_owner" class="eh-lms-inp glass-select"><option value="">\u062a\u0639\u06cc\u06cc\u0646\u200c\u0646\u0634\u062f\u0647</option>' +
            staff.map(function (s) { return '<option value="' + esc(s.name) + '"' + (prePerson === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label>' +
          '<label class="eh-lms-fld"><span>\u0645\u062d\u0644 \u062b\u0628\u062a (\u062f\u0648\u0631\u0647 \u06cc\u0627 \u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc)</span><select id="wfM_cid" class="eh-lms-inp glass-select"><option value="0"' + (defCid === '0' ? ' selected' : '') + '>' + T.standingLbl + '</option>' +
            courses.map(function (c) { return '<option value="' + c.id + '"' + (defCid === String(c.id) ? ' selected' : '') + '>' + esc(c.title) + '</option>'; }).join('') + '</select></label>' +
          '<label class="eh-lms-fld"><span>\u06a9\u0644\u0627\u0646 \u0627\u0642\u062f\u0627\u0645 (\u062f\u0633\u062a\u0647\u200c\u0628\u0646\u062f\u06cc)</span><input id="wfM_sec" class="eh-lms-inp" value="' + esc(preSecTitle || '') + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u0627\u0645\u0648\u0631 \u0627\u062c\u0631\u0627\u06cc\u06cc\u060c \u062a\u0628\u0644\u06cc\u063a\u0627\u062a\u060c \u067e\u0698\u0648\u0647\u0634..." /></label>' +
          '<label class="eh-lms-fld"><span>\u0645\u0639\u0627\u0648\u0646\u062a / \u0648\u0627\u062d\u062f</span><select id="wfM_dept" class="eh-lms-inp glass-select">' + depts.map(function (dp) { return '<option value="' + esc(dp) + '">' + esc(dp) + '</option>'; }).join('') + '</select></label>' +
        '</div>' +
        '<div class="eh-acc-grid2">' +
          '<label class="eh-lms-fld"><span>\u062a\u0627\u0631\u06cc\u062e \u0645\u0648\u0639\u062f \u0627\u062c\u0631\u0627 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)</span><input id="wfM_due" class="eh-lms-inp eh-jalali-inp" data-jalali="1" dir="ltr" autocomplete="off" placeholder="1405/10/15" /></label>' +
          '<label style="display:flex; align-items:center; gap:8px; padding-top:20px; font-size:12.2px; font-weight:700; cursor:pointer;"><input type="checkbox" id="wfM_sess" style="width:17px; height:17px;" /><span>\u062f\u0627\u0631\u0627\u06cc \u062a\u06cc\u06a9 \u062c\u0644\u0633\u0647\u200c\u0627\u06cc (\u062c\u0644\u0633\u0647 \u06f1\u060c \u062c\u0644\u0633\u0647 \u06f2...)</span></label>' +
        '</div>' +
        '<label class="eh-lms-fld"><span>\u0639\u0646\u0648\u0627\u0646 \u0648\u0638\u06cc\u0641\u0647 \u06cc\u0627 \u0628\u0646\u062f\u0647\u0627\u06cc \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a (\u0647\u0631 \u062e\u0637 \u06cc\u06a9 \u0628\u0646\u062f \u062c\u062f\u0627\u06af\u0627\u0646\u0647 \u062b\u0628\u062a \u0645\u06cc\u200c\u0634\u0648\u062f) *</span><textarea id="wfM_titles" class="eh-lms-inp" rows="5" placeholder="\u0645\u062b\u0644\u0627\u064b:\n\u0647\u0645\u0627\u0647\u0646\u06af\u06cc \u0628\u0627 \u0627\u0633\u062a\u0627\u062f\n\u062a\u0647\u06cc\u0647 \u067e\u0648\u0633\u062a\u0631 \u0648 \u0645\u062a\u0646 \u0641\u0631\u0627\u062e\u0648\u0627\u0646\n\u0627\u0631\u0633\u0627\u0644 \u067e\u06cc\u0627\u0645\u06a9 \u06cc\u0627\u062f\u0622\u0648\u0631\u06cc"></textarea></label>' +
      '</div>';
    var m = makeModal('ehWfNewTaskModal', T.btnNewTask, '\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u06cc\u06a9 \u0648\u0638\u06cc\u0641\u0647 \u06cc\u0627 \u0686\u0646\u062f \u0628\u0646\u062f \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0631\u0627 \u0647\u0645\u200c\u0632\u0645\u0627\u0646 \u0628\u0631\u0627\u06cc \u0647\u0631 \u0647\u0645\u06a9\u0627\u0631 \u062b\u0628\u062a \u06a9\u0646\u06cc\u062f.', body, '<button type="button" class="eh-lms-btn ghost" data-mc>' + T.cancel + '</button><button type="button" class="eh-lms-btn primary" id="wfM_save">' + T.save + '</button>');
    m.bg.querySelector('#wfM_save').onclick = function () {
      var cid = Number(m.bg.querySelector('#wfM_cid').value || 0);
      var payload = { owner_person: m.bg.querySelector('#wfM_owner').value, section_title: m.bg.querySelector('#wfM_sec').value.trim(), department: m.bg.querySelector('#wfM_dept').value, due_date: m.bg.querySelector('#wfM_due').value.trim(), per_session: m.bg.querySelector('#wfM_sess').checked, titles: m.bg.querySelector('#wfM_titles').value };
      apiFetch('/api/ops/wf/course/' + cid + '/tasks', { method: 'POST', body: payload }).then(function (r) {
        if (r && r.ok) { m.close(); toast(faNum(r.added || 1) + ' \u0648\u0638\u06cc\u0641\u0647 \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u062b\u0628\u062a \u0634\u062f.'); renderWorkflowPage(); }
        else toast((r && r.error) || T.errConn, true);
      });
    };
  }

  function openStaffManagerModal() {
    apiFetch('/api/ops/wf/staff').then(function (d) {
      if (!d || !d.ok) return;
      var wUsers = d.web_users || [];
      var uOpts = '<option value="">\u0627\u062a\u0635\u0627\u0644 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0628\u0627 \u0646\u0627\u0645</option>' + wUsers.map(function (u) { return '<option value="' + esc(u.username) + '">' + esc(u.display_name) + ' (' + esc(u.username) + ')</option>'; }).join('');
      var body =
        '<div class="eh-lms-sec"><div style="display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:8px; align-items:end;">' +
          '<label class="eh-lms-fld"><span>\u0646\u0627\u0645 \u0647\u0645\u06a9\u0627\u0631 \u062c\u062f\u06cc\u062f *</span><input id="wfStName" class="eh-lms-inp" placeholder="\u0645\u062b\u0644\u0627\u064b: \u0622\u0642\u0627\u06cc ..." /></label>' +
          '<label class="eh-lms-fld"><span>\u0633\u0645\u062a / \u0645\u0639\u0627\u0648\u0646\u062a (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)</span><input id="wfStDept" class="eh-lms-inp" placeholder="\u0645\u062b\u0644\u0627\u064b: \u0645\u0639\u0627\u0648\u0646\u062a \u067e\u0698\u0648\u0647\u0634" /></label>' +
          '<label class="eh-lms-fld"><span>\u062d\u0633\u0627\u0628 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0645\u062a\u0635\u0644</span><select id="wfStUser" class="eh-lms-inp glass-select">' + uOpts + '</select></label>' +
          '<button type="button" class="eh-lms-btn primary sm" id="wfStAddBtn" style="height:39px;">+ \u0627\u0641\u0632\u0648\u062f\u0646</button></div></div>' +
        '<div id="wfStList" class="eh-wfx-stlist"></div>';
      var m = makeModal('ehWfStaffModal', T.btnStaff, '\u0627\u0641\u0632\u0648\u062f\u0646\u060c \u0648\u06cc\u0631\u0627\u06cc\u0634 \u06cc\u0627 \u062d\u0630\u0641 \u0647\u0645\u06a9\u0627\u0631\u0627\u0646 \u062a\u06cc\u0645 \u0627\u062c\u0631\u0627\u06cc\u06cc \u0645\u0624\u0633\u0633\u0647', body, '<button type="button" class="eh-lms-btn ghost" data-mc>\u0628\u0633\u062a\u0646</button>');

      function paintStaff(arr) {
        var box = m.bg.querySelector('#wfStList');
        box.innerHTML = (arr || []).map(function (s, idx) {
          var col = AVATAR_COLORS[idx % AVATAR_COLORS.length];
          return '<div class="eh-wfx-strow"><div style="display:flex; align-items:center; gap:10px; min-width:0;"><span class="eh-wfx-av sm" style="background:' + col + '">' + esc(initials(s.name)) + '</span>' +
            '<div><strong>' + esc(s.name) + '</strong><div class="eh-ops-muted">' + esc(s.department || '\u0628\u062f\u0648\u0646 \u0648\u0627\u062d\u062f \u062b\u0628\u062a\u200c\u0634\u062f\u0647') + '</div></div></div>' +
            '<div style="display:flex; align-items:center; gap:6px;"><select class="glass-select eh-wfx-link-sel" data-link-sid="' + s.id + '" style="width:155px; min-height:32px; font-size:11px;">' + '<option value="">\u0627\u062a\u0635\u0627\u0644 \u062e\u0648\u062f\u06a9\u0627\u0631</option>' + wUsers.map(function (u) { return '<option value="' + esc(u.username) + '"' + (s.linked_username === u.username ? ' selected' : '') + '>' + esc(u.display_name) + '</option>'; }).join('') + '</select><button type="button" class="eh-cabs-act-btn is-del" data-del-sid="' + s.id + '">\u062d\u0630\u0641</button></div></div>';
        }).join('');
        box.querySelectorAll('[data-link-sid]').forEach(function (sel) { sel.onchange = function () { apiFetch('/api/ops/wf/staff/' + sel.getAttribute('data-link-sid'), { method: 'POST', body: { linked_username: sel.value } }).then(function (r) { if (r && r.ok) { renderWorkflowPage(); toast(T.savedOk); } }); }; });
        box.querySelectorAll('[data-del-sid]').forEach(function (db) {
          db.onclick = function () {
            if (!window.confirm('\u0627\u06cc\u0646 \u0647\u0645\u06a9\u0627\u0631 \u0627\u0632 \u0644\u06cc\u0633\u062a \u062d\u0630\u0641 \u0634\u0648\u062f\u061f')) return;
            apiFetch('/api/ops/wf/staff/' + db.getAttribute('data-del-sid'), { method: 'DELETE' }).then(function (r) { if (r && r.ok) { paintStaff(r.staff); renderWorkflowPage(); toast(T.savedOk); } else toast((r && r.error) || T.errConn, true); });
          };
        });
      }
      paintStaff(d.staff || []);
      m.bg.querySelector('#wfStAddBtn').onclick = function () {
        var nm = m.bg.querySelector('#wfStName').value.trim(), dp = m.bg.querySelector('#wfStDept').value.trim(); if (!nm) return;
        apiFetch('/api/ops/wf/staff', { method: 'POST', body: { name: nm, department: dp, linked_username: (m.bg.querySelector('#wfStUser') || {}).value || '' } }).then(function (r) {
          if (r && r.ok) { m.bg.querySelector('#wfStName').value = ''; m.bg.querySelector('#wfStDept').value = ''; paintStaff(r.staff); renderWorkflowPage(); toast(T.savedOk); }
          else toast((r && r.error) || T.errConn, true);
        });
      };
    });
  }

  function renderCleanTaskRow(t, showCourseMeta, canManage, staffList) {
    var canTog = (t.can_toggle !== false); var isEditing = canTog && Number(st.editTid) === Number(t.id), sDone = Array.isArray(t.sessions_done) ? t.sessions_done : [];
    var maxSess = Math.max(2, sDone.length ? Math.max.apply(null, sDone) : 0), sessHtml = '';
    if (t.per_session) {
      var sb = [];
      for (var k = 1; k <= maxSess; k++) sb.push('<button type="button" class="eh-wfx-sbtn' + (sDone.indexOf(k) !== -1 ? ' is-on' : '') + '" data-wf-tid="' + t.id + '" data-wf-sno="' + k + '"' + (canTog ? '' : ' disabled') + '>' + T.sessLbl + ' ' + faNum(k) + '</button>');
      if (canTog) sb.push('<button type="button" class="eh-wfx-sbtn is-add" data-wf-tid="' + t.id + '" data-wf-sno="' + (maxSess + 1) + '">+</button>');
      sessHtml = '<div class="eh-wfx-sess">' + sb.join('') + '</div>';
    }
    var metaBits = [];
    if (showCourseMeta && t.course_title) metaBits.push(esc(t.course_title));
    if (showCourseMeta && t.section_title) metaBits.push(esc(t.section_title));
    if (t.note && !isEditing) metaBits.push('\u00ab' + esc(t.note) + '\u00bb');

    var editTray = isEditing ? (
      '<div class="eh-wfx-edit-tray">' +
        '<input class="glass-input eh-jalali-inp wf-ed-dt" data-jalali="1" dir="ltr" autocomplete="off" value="' + esc(t.due_date || '') + '" placeholder="\u062a\u0627\u0631\u06cc\u062e \u0627\u062c\u0631\u0627..." />' +
        '<input class="glass-input wf-ed-nt" value="' + esc(t.note || '') + '" placeholder="\u06af\u0632\u0627\u0631\u0634 \u067e\u06cc\u0634\u0631\u0641\u062a / \u06cc\u0627\u062f\u062f\u0627\u0634\u062a..." />' +
        (canManage ? '<select class="glass-select wf-ed-own"><option value="">\u062a\u0639\u06cc\u06cc\u0646\u200c\u0646\u0634\u062f\u0647</option>' + (staffList || []).map(function (s) { return '<option value="' + esc(s.name) + '"' + (t.owner_person === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' : '') +
        '<button type="button" class="primary-btn bi-mini-btn" data-wf-save-ed="' + t.id + '">' + T.save + '</button></div>'
    ) : '';

    return '<div class="eh-wfx-row' + (t.is_done ? ' is-done' : '') + (t.is_overdue ? ' is-ov' : '') + '">' +
      '<div class="eh-wfx-row-main"><label class="eh-wfx-chkbox' + (canTog ? '' : ' is-locked') + '" title="' + (canTog ? '' : ('\u0641\u0642\u0637 \u0645\u0633\u0626\u0648\u0644 \u0627\u0642\u062f\u0627\u0645 (' + esc(t.owner_person || '\u0645\u062f\u06cc\u0631') + ') \u06cc\u0627 \u0645\u062f\u06cc\u0631\u0627\u0646 \u0645\u062c\u0627\u0632 \u0628\u0647 \u062a\u06cc\u06a9 \u0632\u062f\u0646 \u0647\u0633\u062a\u0646\u062f')) + '"><input type="checkbox" data-wf-chk="' + t.id + '"' + (t.is_done ? ' checked' : '') + (canTog ? '' : ' disabled') + ' /></label>' +
        '<div class="eh-wfx-row-txt"><div class="eh-wfx-row-tit">' + esc(t.title) + '</div>' + (metaBits.length ? '<div class="eh-wfx-row-meta">' + metaBits.join(' \u2022 ') + '</div>' : '') + '</div>' +
        sessHtml +
        '<div class="eh-wfx-row-right">' +
          (t.due_date ? '<span class="eh-wfx-due' + (t.is_overdue ? ' is-ov' : '') + '" dir="ltr">' + esc(t.due_date) + '</span>' : '') +
          (t.is_done && t.done_by ? '<span class="eh-wfx-done-tag">\u2713 ' + esc(t.done_by) + '</span>' : '') +
          (t.owner_person ? '<span class="eh-wfx-own-tag">' + esc(t.owner_person) + '</span>' : '') +
          (canTog ? ('<button type="button" class="eh-wfx-ico-btn' + (isEditing ? ' active' : '') + '" data-wf-ed-tog="' + t.id + '" title="\u062a\u0627\u0631\u06cc\u062e \u0648 \u06af\u0632\u0627\u0631\u0634">\u270e</button>') : '<span class="eh-wfx-lock-ico" title="\u0641\u0642\u0637 \u0642\u0627\u0628\u0644 \u0645\u0634\u0627\u0647\u062f\u0647">\u0641\u0642\u0637 \u0645\u0634\u0627\u0647\u062f\u0647</span>') +
          (canManage ? '<button type="button" class="eh-wfx-ico-btn is-del" data-wf-del="' + t.id + '" title="\u062d\u0630\u0641">\u2715</button>' : '') +
        '</div></div>' + editTray + '</div>';
  }

  function renderWorkflowPage() {
    var pg = document.getElementById('page-workflow'); if (!pg) return;
    var vp = document.getElementById('ehWfxBody'), actsEl = document.getElementById('ehWfxHeadActs');
    var qs = [];
    if (st.view === 'list') {
      if (st.person) qs.push('person=' + encodeURIComponent(st.person));
      if (st.courseId !== '') qs.push('course_id=' + encodeURIComponent(st.courseId));
      if (st.q) qs.push('q=' + encodeURIComponent(st.q));
    }

    apiFetch('/api/ops/wf/overview' + (qs.length ? '?' + qs.join('&') : '')).then(function (d) {
      if (!d || !d.ok) { vp.innerHTML = '<div class="glass-card eh-ops-empty">' + esc((d && d.error) || T.errConn) + '</div>'; return; }
      st.lastData = d;
      var k = d.kpis || {}, courses = d.courses || [], staffSum = d.staff_summary || [], staff = d.staff || [], act = d.activity || [], desk = d.desk || { pending: [], overdue: [], done: [] }, canM = !!d.can_manage;
      var navB = document.getElementById('ehWfNavBadge');
      if (navB) { var ovC = Number(k.overdue || 0); navB.textContent = faNum(ovC); navB.style.display = ovC > 0 ? 'inline-flex' : 'none'; }

      if (actsEl) {
        actsEl.innerHTML = canM
          ? '<input type="file" id="wfxDocxFile" accept=".docx" style="display:none" /><button type="button" class="ghost-btn" id="wfxDocxBtn">' + T.btnDocx + '</button><button type="button" class="ghost-btn" id="wfxStaffBtn">' + T.btnStaff + '</button><button type="button" class="primary-btn" id="wfxNewTaskBtn">' + T.btnNewTask + '</button>'
          : '';
        var bN = document.getElementById('wfxNewTaskBtn'); if (bN) bN.onclick = function () { openNewChecklistModal(st.person, st.courseId || 0, ''); };
        var bS = document.getElementById('wfxStaffBtn'); if (bS) bS.onclick = openStaffManagerModal;
        var bD = document.getElementById('wfxDocxBtn'), iD = document.getElementById('wfxDocxFile');
        if (bD && iD) {
          bD.onclick = function () { iD.click(); };
          iD.onchange = function () {
            var f = iD.files && iD.files[0]; if (!f) return; bD.disabled = true;
            fetch('/api/ops/wf/template/import-docx?apply=1', { method: 'POST', credentials: 'same-origin', body: f })
              .then(function (r) { return r.json(); }).then(function (res) { bD.disabled = false; if (res && res.ok) { toast(faNum(res.items_count || 0) + ' \u0628\u0646\u062f \u0627\u0632 \u0641\u0627\u06cc\u0644 \u0648\u0631\u062f \u0627\u0639\u0645\u0627\u0644 \u0634\u062f.'); renderWorkflowPage(); } else toast((res && res.error) || T.errConn, true); })
              .catch(function () { bD.disabled = false; toast(T.errConn, true); });
          };
        }
      }

      if (st.view === 'exec') {
        var totalTasks = (k.total || 0), doneTasks = (k.done || 0), pct = (k.pct || 0);
        var staffCards = staffSum.map(function (s, idx) {
          var col = AVATAR_COLORS[idx % AVATAR_COLORS.length], rem = (s.pending || 0) + (s.overdue || 0), hasTasks = (s.total || 0) > 0;
          return '<div class="glass-card eh-wfx-scard" data-go-person="' + esc(s.name) + '"><div class="eh-wfx-sc-top">' +
            '<span class="eh-wfx-av" style="background:' + col + '">' + esc(initials(s.name)) + '</span>' +
            '<div style="flex:1; min-width:0;"><strong class="eh-wfx-sc-name">' + esc(s.name) + '</strong><div class="eh-wfx-sc-dept">' + esc(s.department || '\u0639\u0636\u0648 \u062a\u06cc\u0645 \u0627\u062c\u0631\u0627\u06cc\u06cc') + '</div></div>' +
            (hasTasks ? '<span class="eh-wfx-sc-pct">' + faNum(s.pct) + '\u066a</span>' : '<span class="eh-wfx-sc-empty">\u0628\u062f\u0648\u0646 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a</span>') + '</div>' +
            (hasTasks
              ? '<div class="eh-wfx-bar"><div style="width:' + s.pct + '%; background:' + col + ';"></div></div><div class="eh-wfx-sc-foot"><span>\u0645\u0627\u0646\u062f\u0647: <b>' + faNum(rem) + '</b></span><span>\u0627\u0646\u062c\u0627\u0645\u200c\u0634\u062f\u0647: <b>' + faNum(s.done) + '</b></span>' + (s.overdue > 0 ? '<span class="is-ov">\u0639\u0642\u0628\u200c\u0627\u0641\u062a\u0627\u062f\u0647: <b>' + faNum(s.overdue) + '</b></span>' : '') + '</div>'
              : '<div class="eh-wfx-sc-foot"><span class="eh-ops-muted">\u0647\u0646\u0648\u0632 \u0648\u0638\u06cc\u0641\u0647\u200c\u0627\u06cc \u062a\u0639\u0631\u06cc\u0641 \u0646\u0634\u062f\u0647</span>' + (canM ? '<button type="button" class="eh-wfx-miniadd" data-add-for="' + esc(s.name) + '">+ \u062a\u0639\u0631\u06cc\u0641 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a</button>' : '') + '</div>') + '</div>';
        }).join('');

        var courseRows = '<div class="eh-wfx-crow" data-go-tree="0"><div><strong>' + T.standingLbl + '</strong><div class="eh-ops-muted">' + faNum((d.standing && d.standing.done) || 0) + ' \u0627\u0632 ' + faNum((d.standing && d.standing.total) || 0) + ' \u0627\u0642\u062f\u0627\u0645</div></div><div class="eh-wfx-cprog"><div class="eh-wfx-bar" style="width:120px;"><div style="width:' + ((d.standing && d.standing.pct) || 0) + '%;"></div></div><b>' + faNum((d.standing && d.standing.pct) || 0) + '\u066a</b></div></div>' +
          courses.map(function (co) {
            var wf = co.workflow || { done: 0, total: 0, pct: 0 };
            return '<div class="eh-wfx-crow" data-go-tree="' + co.id + '"><div><strong>' + esc(co.title) + '</strong><div class="eh-ops-muted">' + (co.workgroup ? esc(co.workgroup) + ' \u2022 ' : '') + faNum(wf.done) + ' \u0627\u0632 ' + faNum(wf.total) + ' \u0627\u0642\u062f\u0627\u0645</div></div><div class="eh-wfx-cprog"><div class="eh-wfx-bar" style="width:120px;"><div style="width:' + wf.pct + '%;"></div></div><b>' + faNum(wf.pct) + '\u066a</b></div></div>';
          }).join('');

        var feedRows = act.length ? act.slice(0, 12).map(function (a) {
          return '<div class="eh-wfx-feed-row"><span class="eh-wfx-dot' + (a.action === 'undone' ? ' is-undo' : '') + '"></span><div style="flex:1; min-width:0;"><b>' + esc(a.actor_name || '\u0647\u0645\u06a9\u0627\u0631') + '</b> ' + (a.action === 'undone' ? '\u062a\u06cc\u06a9 \u0631\u0627 \u0628\u0631\u062f\u0627\u0634\u062a: ' : '\u0627\u0646\u062c\u0627\u0645 \u062f\u0627\u062f: ') + esc(a.task_title) + '<div class="eh-ops-muted">' + esc(a.course_title) + (a.created_at_str ? ' \u2022 ' + esc(a.created_at_str) : '') + '</div></div></div>';
        }).join('') : '<div class="eh-ops-muted" style="padding:18px; text-align:center;">\u0647\u0646\u0648\u0632 \u0641\u0639\u0627\u0644\u06cc\u062a\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.</div>';

        vp.innerHTML =
          '<div class="eh-wfx-kpis">' +
            '<div class="glass-card eh-wfx-kpi"><span>\u067e\u06cc\u0634\u0631\u0641\u062a \u06a9\u0644 \u062a\u06cc\u0645</span><div style="display:flex; align-items:baseline; justify-content:space-between;"><strong>' + faNum(pct) + '\u066a</strong><small class="eh-ops-muted">' + faNum(doneTasks) + ' / ' + faNum(totalTasks) + '</small></div><div class="eh-wfx-bar"><div style="width:' + pct + '%;"></div></div></div>' +
            '<div class="glass-card eh-wfx-kpi"><span>' + T.bPending + '</span><strong style="color:#0284c7;">' + faNum(k.pending || 0) + '</strong><small class="eh-ops-muted">\u062f\u0631 \u062d\u0627\u0644 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u062a\u0648\u0633\u0637 \u0647\u0645\u06a9\u0627\u0631\u0627\u0646</small></div>' +
            '<div class="glass-card eh-wfx-kpi"><span>' + T.bOverdue + '</span><strong style="color:' + ((k.overdue || 0) > 0 ? '#dc2626' : '#059669') + ';">' + faNum(k.overdue || 0) + '</strong><small class="eh-ops-muted">\u06af\u0630\u0634\u062a\u0647 \u0627\u0632 \u0645\u0648\u0639\u062f \u0627\u062c\u0631\u0627</small></div>' +
            '<div class="glass-card eh-wfx-kpi"><span>\u0627\u0639\u0636\u0627\u06cc \u062a\u06cc\u0645 \u0627\u062c\u0631\u0627\u06cc\u06cc</span><strong>' + faNum(staffSum.length) + ' \u0646\u0641\u0631</strong><small class="eh-ops-muted">' + faNum(courses.length) + ' \u062f\u0648\u0631\u0647 + \u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc</small></div></div>' +
          '<div class="eh-wfx-sec-hdr-lbl"><strong>\u0639\u0645\u0644\u06a9\u0631\u062f \u0648 \u0628\u0627\u0631 \u06a9\u0627\u0631\u06cc \u0647\u0645\u06a9\u0627\u0631\u0627\u0646</strong><span class="eh-ops-muted">\u0628\u0631\u0627\u06cc \u0645\u0634\u0627\u0647\u062f\u0647 \u0645\u06cc\u0632 \u06a9\u0627\u0631 \u0647\u0631 \u0647\u0645\u06a9\u0627\u0631 \u0631\u0648\u06cc \u06a9\u0627\u0631\u062a \u0627\u0648 \u06a9\u0644\u06cc\u06a9 \u06a9\u0646\u06cc\u062f</span></div>' +
          '<div class="eh-wfx-sgrid">' + staffCards + '</div>' +
          '<div class="eh-wfx-split"><div class="glass-card eh-wfx-panel"><div class="eh-wfx-phead"><strong>\u067e\u06cc\u0634\u0631\u0641\u062a \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc</strong></div><div class="eh-wfx-clist">' + courseRows + '</div></div>' +
            '<div class="glass-card eh-wfx-panel"><div class="eh-wfx-phead"><strong>\u0646\u0628\u0636 \u0644\u062d\u0638\u0647\u200c\u0627\u06cc \u0627\u062c\u0631\u0627</strong></div><div class="eh-wfx-feedlist">' + feedRows + '</div></div></div>';

        vp.querySelectorAll('[data-add-for]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); openNewChecklistModal(b.getAttribute('data-add-for'), 0, ''); }; });
        vp.querySelectorAll('[data-go-person]').forEach(function (c) { c.onclick = function () { st.person = c.getAttribute('data-go-person'); st.view = 'list'; st.bucket = 'pending'; syncViewTabs(pg); renderWorkflowPage(); }; });
        vp.querySelectorAll('[data-go-tree]').forEach(function (r) { r.onclick = function () { st.treeScope = Number(r.getAttribute('data-go-tree')); st.view = 'tree'; syncViewTabs(pg); renderWorkflowPage(); }; });

      } else if (st.view === 'list') {
        var bItems = desk[st.bucket] || [];
        vp.innerHTML =
          '<div class="glass-card eh-wfx-toolbar">' +
            '<input id="wfxSearch" class="glass-input" type="search" value="' + esc(st.q) + '" placeholder="' + T.searchPh + '" style="flex:1.4; min-width:170px;" />' +
            '<select id="wfxPersonSel" class="glass-select" style="width:175px;"><option value="">' + T.allStaff + '</option>' + staff.map(function (s) { return '<option value="' + esc(s.name) + '"' + (st.person === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' +
            '<select id="wfxScopeSel" class="glass-select" style="width:185px;"><option value="">' + T.allScope + '</option><option value="0"' + (st.courseId === '0' ? ' selected' : '') + '>' + T.standingLbl + '</option>' + courses.map(function (co) { return '<option value="' + co.id + '"' + (String(st.courseId) === String(co.id) ? ' selected' : '') + '>' + esc(co.title) + '</option>'; }).join('') + '</select>' +
            '<div class="eh-wfx-seg">' +
              '<button type="button" class="eh-wfx-segbtn' + (st.bucket === 'pending' ? ' active' : '') + '" data-bkt="pending">' + T.bPending + ' (' + faNum((desk.pending || []).length) + ')</button>' +
              '<button type="button" class="eh-wfx-segbtn is-ov' + (st.bucket === 'overdue' ? ' active' : '') + '" data-bkt="overdue">' + T.bOverdue + ' (' + faNum((desk.overdue || []).length) + ')</button>' +
              '<button type="button" class="eh-wfx-segbtn is-ok' + (st.bucket === 'done' ? ' active' : '') + '" data-bkt="done">' + T.bDone + ' (' + faNum((desk.done || []).length) + ')</button></div></div>' +
          '<div class="glass-card eh-wfx-table">' + (bItems.length ? bItems.slice(0, 150).map(function (t) { return renderCleanTaskRow(t, true, canM, staff); }).join('') : '<div class="eh-ops-empty"><p>' + T.noTasks + '</p>' + (canM ? '<button type="button" class="primary-btn bi-mini-btn" id="wfxEmptyAdd">' + T.btnNewTask + '</button>' : '') + '</div>') + '</div>';

        var ea = vp.querySelector('#wfxEmptyAdd'); if (ea) ea.onclick = function () { openNewChecklistModal(st.person, st.courseId || 0, ''); };
        vp.querySelectorAll('[data-bkt]').forEach(function (b) { b.onclick = function () { st.bucket = b.getAttribute('data-bkt'); st.editTid = null; renderWorkflowPage(); }; });
        vp.querySelector('#wfxPersonSel').onchange = function (e) { st.person = e.target.value || ''; renderWorkflowPage(); };
        vp.querySelector('#wfxScopeSel').onchange = function (e) { st.courseId = e.target.value; renderWorkflowPage(); };
        var sInp = vp.querySelector('#wfxSearch'), sTmr = null;
        sInp.oninput = function (e) { st.q = e.target.value; clearTimeout(sTmr); sTmr = setTimeout(function () { renderWorkflowPage(); var re = document.getElementById('wfxSearch'); if (re) { re.focus(); try { re.setSelectionRange(re.value.length, re.value.length); } catch (_) {} } }, 220); };
        bindRowEvents(vp, canM);
        if (window.__ehScanSelects) setTimeout(function () { window.__ehScanSelects(vp); }, 0);

      } else {
        var activeCo = courses.find(function (c) { return Number(c.id) === Number(st.treeScope); });
        var tree = (Number(st.treeScope) === 0 || !activeCo) ? (d.standing || { sections: [] }) : (activeCo.workflow || { sections: [] });
        var activeCid = (Number(st.treeScope) === 0 || !activeCo) ? 0 : activeCo.id;
        var scopePills = '<button type="button" class="eh-ops-fpill' + (activeCid === 0 ? ' active' : '') + '" data-tscope="0">' + T.standingLbl + ' (' + faNum((d.standing && d.standing.pct) || 0) + '\u066a)</button>' +
          courses.map(function (c) { return '<button type="button" class="eh-ops-fpill' + (activeCid === c.id ? ' active' : '') + '" data-tscope="' + c.id + '">' + esc(c.title) + ' (' + faNum((c.workflow && c.workflow.pct) || 0) + '\u066a)</button>'; }).join('');
        var secsHtml = (tree.sections || []).map(function (sec) {
          var sk = activeCid + '|' + sec.key, isOpen = st.openSecs[sk] !== false;
          return '<div class="glass-card eh-wfx-tree-sec"><div class="eh-wfx-tree-hdr" data-tsec-tog="' + esc(sk) + '">' +
            '<div style="display:flex; align-items:center; gap:8px; min-width:0;"><span>' + (isOpen ? '\u25be' : '\u25c2') + '</span><strong>' + esc(sec.title) + '</strong>' + (sec.department ? '<span class="eh-wf-dept">' + esc(sec.department) + '</span>' : '') + '</div>' +
            '<div style="display:flex; align-items:center; gap:10px;">' + (canM ? '<button type="button" class="eh-wfx-miniadd" data-add-sec="' + esc(sec.title) + '">+ \u0628\u0646\u062f</button>' : '') +
              '<span class="eh-wf-cnt">' + faNum(sec.done) + '/' + faNum(sec.total) + ' (' + faNum(sec.pct) + '\u066a)</span><div class="eh-wfx-bar" style="width:76px;"><div style="width:' + sec.pct + '%;"></div></div></div></div>' +
            (isOpen ? '<div class="eh-wfx-tree-body">' + sec.items.map(function (it) { return renderCleanTaskRow(it, false, canM, staff); }).join('') + '</div>' : '') + '</div>';
        }).join('');
        vp.innerHTML = '<div class="eh-wfx-scopebar">' + scopePills + '</div><div class="eh-wfx-treelist">' + (secsHtml || '<div class="glass-card eh-ops-empty"><p>' + T.noTasks + '</p></div>') + '</div>';
        vp.querySelectorAll('[data-tscope]').forEach(function (b) { b.onclick = function () { st.treeScope = Number(b.getAttribute('data-tscope')); st.editTid = null; renderWorkflowPage(); }; });
        vp.querySelectorAll('[data-tsec-tog]').forEach(function (h) { h.onclick = function () { var k = h.getAttribute('data-tsec-tog'); st.openSecs[k] = (st.openSecs[k] === false); renderWorkflowPage(); }; });
        vp.querySelectorAll('[data-add-sec]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); openNewChecklistModal('', activeCid, b.getAttribute('data-add-sec')); }; });
        bindRowEvents(vp, canM);
      }
    });
  }

  function bindRowEvents(vp, canManage) {
    vp.querySelectorAll('[data-wf-chk]').forEach(function (chk) {
      chk.onchange = function () { apiFetch('/api/ops/wf/tasks/' + chk.getAttribute('data-wf-chk') + '/toggle', { method: 'POST', body: { is_done: chk.checked } }).then(function (r) { if (r && r.ok) renderWorkflowPage(); else toast((r && r.error) || T.errConn, true); }); };
    });
    vp.querySelectorAll('[data-wf-sno]').forEach(function (sb) {
      sb.onclick = function () { apiFetch('/api/ops/wf/tasks/' + sb.getAttribute('data-wf-tid') + '/toggle', { method: 'POST', body: { session_no: Number(sb.getAttribute('data-wf-sno')) } }).then(function (r) { if (r && r.ok) renderWorkflowPage(); else toast((r && r.error) || T.errConn, true); }); };
    });
    vp.querySelectorAll('[data-wf-ed-tog]').forEach(function (eb) {
      eb.onclick = function () { var tid = Number(eb.getAttribute('data-wf-ed-tog')); st.editTid = (Number(st.editTid) === tid) ? null : tid; renderWorkflowPage(); };
    });
    vp.querySelectorAll('[data-wf-save-ed]').forEach(function (sb) {
      sb.onclick = function () {
        var tid = sb.getAttribute('data-wf-save-ed'), tray = sb.closest('.eh-wfx-edit-tray');
        var body = { due_date: (tray.querySelector('.wf-ed-dt') || {}).value || '', note: (tray.querySelector('.wf-ed-nt') || {}).value || '' };
        var ow = tray.querySelector('.wf-ed-own'); if (canManage && ow) body.owner_person = ow.value;
        apiFetch('/api/ops/wf/tasks/' + tid + '/toggle', { method: 'POST', body: body }).then(function (r) { if (r && r.ok) { st.editTid = null; renderWorkflowPage(); toast(T.savedOk); } else toast((r && r.error) || T.errConn, true); });
      };
    });
    vp.querySelectorAll('[data-wf-del]').forEach(function (db) {
      db.onclick = function () {
        if (!window.confirm('\u0627\u06cc\u0646 \u0648\u0638\u06cc\u0641\u0647 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f')) return;
        apiFetch('/api/ops/wf/tasks/' + db.getAttribute('data-wf-del'), { method: 'DELETE' }).then(function (r) { if (r && r.ok) { renderWorkflowPage(); toast(T.savedOk); } });
      };
    });
  }

  window.__ehOpenWorkflowDesk = function (person) { openWorkflowPage(person ? 'list' : 'exec', person || ''); };

  function bootP7() {
    organizeSidebarIA();
    if (window.MutationObserver && document.body) {
      var t = null;
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(organizeSidebarIA, 100); }).observe(document.body, { childList: true, subtree: true });
    }
    setTimeout(organizeSidebarIA, 600);
    setTimeout(organizeSidebarIA, 1800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootP7);
  else bootP7();
})();
