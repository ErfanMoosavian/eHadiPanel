/* Phase 4: Native Registration & Survey Forms Builder, Public Link Manager, Survey Stats & 1-Click Roster Sync */
(function () {
  if (window.__ehOpsFormsLoaded) return;
  window.__ehOpsFormsLoaded = true;

  var T = {
    tabLabel: '\u0641\u0631\u0645\u200c\u0633\u0627\u0632 \u0648 \u062b\u0628\u062a\u200c\u0646\u0627\u0645',
    btnNew: '+ \u0633\u0627\u062e\u062a \u0641\u0631\u0645 \u062c\u062f\u06cc\u062f',
    fltAll: '\u0647\u0645\u0647 \u0641\u0631\u0645\u200c\u0647\u0627',
    fltReg: '\u062b\u0628\u062a\u200c\u0646\u0627\u0645 \u062f\u0648\u0631\u0647',
    fltSur: '\u0646\u0638\u0631\u0633\u0646\u062c\u06cc',
    fltGen: '\u0641\u0631\u0645 \u0622\u0632\u0627\u062f',
    stActive: '\u0641\u0639\u0627\u0644 (\u062f\u0631 \u062d\u0627\u0644 \u067e\u0630\u06cc\u0631\u0634)',
    stClosed: '\u0628\u0633\u062a\u0647\u200c\u0634\u062f\u0647',
    copyLink: '\u06a9\u067e\u06cc \u0644\u06cc\u0646\u06a9 \u0639\u0645\u0648\u0645\u06cc',
    copied: '\u0644\u06cc\u0646\u06a9 \u0639\u0645\u0648\u0645\u06cc \u0641\u0631\u0645 \u06a9\u067e\u06cc \u0634\u062f.',
    preview: '\u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634 \u0641\u0631\u0645',
    backList: '\u0628\u0627\u0632\u06af\u0634\u062a \u0628\u0647 \u0641\u0647\u0631\u0633\u062a \u0641\u0631\u0645\u200c\u0647\u0627',
    exportCsv: '\u062e\u0631\u0648\u062c\u06cc \u0627\u06a9\u0633\u0644 (CSV)',
    syncRoster: '\u0627\u0646\u062a\u0642\u0627\u0644 \u062a\u0623\u06cc\u06cc\u062f\u0634\u062f\u0647\u200c\u0647\u0627 \u0628\u0647 \u06a9\u0644\u0627\u0633',
    editFields: '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0633\u0624\u0627\u0644\u0627\u062a \u0648 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a',
    toggleClose: '\u0628\u0633\u062a\u0646 \u0641\u0631\u0645',
    toggleOpen: '\u0628\u0627\u0632 \u06a9\u0631\u062f\u0646 \u0641\u0631\u0645',
    del: '\u062d\u0630\u0641',
    save: '\u0630\u062e\u06cc\u0631\u0647',
    cancel: '\u0627\u0646\u0635\u0631\u0627\u0641',
    savedOk: '\u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.',
    errConn: '\u062e\u0637\u0627 \u062f\u0631 \u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u0631.',
    noForms: '\u0647\u0646\u0648\u0632 \u0641\u0631\u0645\u06cc \u0633\u0627\u062e\u062a\u0647 \u0646\u0634\u062f\u0647 \u0627\u0633\u062a. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0641\u0631\u0645 \u062b\u0628\u062a\u200c\u0646\u0627\u0645 \u06cc\u0627 \u0646\u0638\u0631\u0633\u0646\u062c\u06cc \u0628\u0648\u0645\u06cc \u0628\u0633\u0627\u0632\u06cc\u062f \u0648 \u0644\u06cc\u0646\u06a9 \u0639\u0645\u0648\u0645\u06cc \u0622\u0646 \u0631\u0627 \u062f\u0631 \u0627\u06cc\u062a\u0627 \u0645\u0646\u062a\u0634\u0631 \u06a9\u0646\u06cc\u062f.',
    noSubs: '\u0647\u0646\u0648\u0632 \u067e\u0627\u0633\u062e\u06cc \u0628\u0631\u0627\u06cc \u0627\u06cc\u0646 \u0641\u0631\u0645 \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.',
    confirmDel: '\u0627\u06cc\u0646 \u0641\u0631\u0645 \u0648 \u062a\u0645\u0627\u0645 \u067e\u0627\u0633\u062e\u200c\u0647\u0627\u06cc \u062b\u0628\u062a\u200c\u0634\u062f\u0647 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f',
    revPending: '\u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631 \u0628\u0631\u0631\u0633\u06cc',
    revApproved: '\u062a\u0623\u06cc\u06cc\u062f\u0634\u062f\u0647',
    revWaitlist: '\u0644\u06cc\u0633\u062a \u0627\u0646\u062a\u0638\u0627\u0631',
    revRejected: '\u0631\u062f\u0634\u062f\u0647',
    syncedLbl: '\u062f\u0631 \u0641\u0647\u0631\u0633\u062a \u06a9\u0644\u0627\u0633 \u062b\u0628\u062a \u0634\u062f'
  };

  var TYPE_META = { registration: { lbl: T.fltReg, cls: 'ft-reg' }, survey: { lbl: T.fltSur, cls: 'ft-sur' }, general: { lbl: T.fltGen, cls: 'ft-gen' } };
  var REV_META = { pending: { lbl: T.revPending, cls: 'fup-pending' }, approved: { lbl: T.revApproved, cls: 'fup-excused' }, waitlist: { lbl: T.revWaitlist, cls: 'fup-unreachable' }, rejected: { lbl: T.revRejected, cls: 'os-rej' } };
  var FTYPES = [['text', '\u0645\u062a\u0646 \u06a9\u0648\u062a\u0627\u0647'], ['textarea', '\u0645\u062a\u0646 \u0628\u0644\u0646\u062f'], ['select', '\u0645\u0646\u0648\u06cc \u0627\u0646\u062a\u062e\u0627\u0628\u06cc'], ['radio', '\u0686\u0646\u062f\u06af\u0632\u06cc\u0646\u0647\u200c\u0627\u06cc'], ['rating', '\u0627\u0645\u062a\u06cc\u0627\u0632 \u06f1 \u062a\u0627 \u06f5'], ['number', '\u0639\u062f\u062f']];
  var fState = { typeFilter: '', selectedId: null, templates: {}, canManage: false, courses: [], workgroups: [] };

  function faNum(n) { try { return Number(n || 0).toLocaleString('fa-IR'); } catch (_) { return String(n || 0); } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(msg, isErr) {
    if (window.showToast) { window.showToast(msg); return; }
    var old = document.getElementById('eh-frm-toast'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'eh-frm-toast'; el.className = 'eh-acc-toast is-show ' + (isErr ? 'is-err' : 'is-ok'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { if (el.parentElement) el.remove(); }, 2800);
  }
  function apiFetch(url, opts) {
    var o = Object.assign({ credentials: 'same-origin' }, opts || {});
    if (o.body && typeof o.body === 'object' && !(o.body instanceof FormData)) {
      o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers || {}); o.body = JSON.stringify(o.body);
    }
    return fetch(url, o).then(function (r) {
      if (r.status === 401) { window.location.href = '/login'; return { ok: false }; }
      return r.text().then(function (tx) { try { return JSON.parse(tx); } catch (_) { return { ok: false, error: T.errConn + ' (HTTP ' + r.status + ')' }; } });
    }).catch(function () { return { ok: false, error: T.errConn }; });
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast(T.copied); }).catch(function () { window.prompt(T.copyLink, txt); });
    else window.prompt(T.copyLink, txt);
  }
  function pubUrl(slug) { return window.location.origin + '/f/' + encodeURIComponent(slug); }

  function mountFormsTab() {
    var tabs = document.getElementById('ehOpsTabs');
    if (!tabs || tabs.querySelector('[data-ops-tab="forms"]')) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'eh-ops-tab'; btn.setAttribute('data-ops-tab', 'forms'); btn.textContent = T.tabLabel;
    tabs.appendChild(btn);
    btn.onclick = function () {
      tabs.querySelectorAll('.eh-ops-tab').forEach(function (b) { b.classList.toggle('active', b === btn); });
      fState.selectedId = null;
      var vp = document.getElementById('ehOpsViewport');
      if (vp) renderFormsTab(vp);
    };
  }

  function loadMeta() {
    return Promise.all([apiFetch('/api/ops/courses'), apiFetch('/api/ops/summary')]).then(function (arr) {
      fState.courses = (arr[0] && arr[0].ok && arr[0].courses) || [];
      fState.workgroups = (arr[1] && arr[1].ok && arr[1].workgroups) || [];
    });
  }

  function renderFormsTab(vp) {
    if (fState.selectedId) { renderFormDetail(vp, fState.selectedId); return; }
    var qs = fState.typeFilter ? ('?form_type=' + encodeURIComponent(fState.typeFilter)) : '';
    apiFetch('/api/ops/forms' + qs).then(function (d) {
      if (!d || !d.ok) { vp.innerHTML = '<div class="glass-card eh-ops-empty">' + esc((d && d.error) || T.errConn) + '</div>'; return; }
      fState.canManage = !!d.can_manage; fState.templates = d.templates || {};
      var forms = d.forms || [], pills = [['', T.fltAll], ['registration', T.fltReg], ['survey', T.fltSur], ['general', T.fltGen]];
      var html = '<div class="eh-ops-fup-bar"><div class="eh-ops-filter-bar">' + pills.map(function (p) {
        return '<button type="button" class="eh-ops-fpill' + (fState.typeFilter === p[0] ? ' active' : '') + '" data-ft-flt="' + p[0] + '">' + p[1] + '</button>';
      }).join('') + '</div>' + (fState.canManage ? '<button type="button" class="primary-btn" id="frmNewBtn">' + T.btnNew + '</button>' : '') + '</div>';

      if (!forms.length) {
        html += '<div class="glass-card eh-ops-empty"><p>' + T.noForms + '</p>' + (fState.canManage ? '<button type="button" class="primary-btn" id="frmEmptyNewBtn">' + T.btnNew + '</button>' : '') + '</div>';
      } else {
        html += '<div class="eh-ops-course-grid">' + forms.map(function (f) {
          var tm = TYPE_META[f.form_type] || TYPE_META.general;
          return '<div class="glass-card eh-ops-course-card eh-frm-card" data-open-fid="' + f.id + '">' +
            '<div class="eh-ops-cc-top"><span class="eh-ops-st-badge ' + (f.is_active ? 'st-active' : 'st-held') + '">' + (f.is_active ? T.stActive : T.stClosed) + '</span><span class="eh-frm-tbadge ' + tm.cls + '">' + tm.lbl + '</span></div>' +
            '<h3 class="eh-ops-cc-title">' + esc(f.title) + '</h3>' +
            '<div class="eh-ops-cc-meta">' + (f.course_title ? '<span>\u062f\u0648\u0631\u0647: <b>' + esc(f.course_title) + '</b></span>' : '') + (f.workgroup ? '<span>' + esc(f.workgroup) + '</span>' : '') + '</div>' +
            '<div class="eh-ops-cc-foot"><span>' + faNum(f.total_submissions) + ' \u067e\u0627\u0633\u062e</span>' + (f.form_type === 'registration' && f.pending_submissions ? '<span class="eh-ops-warn-txt">' + faNum(f.pending_submissions) + ' \u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631 \u062a\u0623\u06cc\u06cc\u062f</span>' : '') + '</div>' +
            '<div class="eh-frm-card-acts"><button type="button" class="ghost-btn bi-mini-btn" data-copy-slug="' + esc(f.slug) + '">' + T.copyLink + '</button><a class="ghost-btn bi-mini-btn" href="/f/' + esc(f.slug) + '" target="_blank" data-no-open>' + T.preview + '</a></div></div>';
        }).join('') + '</div>';
      }
      vp.innerHTML = html;
      vp.querySelectorAll('[data-ft-flt]').forEach(function (b) { b.onclick = function () { fState.typeFilter = b.getAttribute('data-ft-flt') || ''; renderFormsTab(vp); }; });
      var nb = vp.querySelector('#frmNewBtn'), enb = vp.querySelector('#frmEmptyNewBtn');
      if (nb) nb.onclick = function () { loadMeta().then(function () { openFormModal(null, vp); }); };
      if (enb) enb.onclick = function () { loadMeta().then(function () { openFormModal(null, vp); }); };
      vp.querySelectorAll('[data-copy-slug]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); copyText(pubUrl(b.getAttribute('data-copy-slug'))); }; });
      vp.querySelectorAll('[data-no-open]').forEach(function (a) { a.onclick = function (e) { e.stopPropagation(); }; });
      vp.querySelectorAll('[data-open-fid]').forEach(function (card) { card.onclick = function () { fState.selectedId = Number(card.getAttribute('data-open-fid')); renderFormDetail(vp, fState.selectedId); }; });
    });
  }

  function renderFormDetail(vp, fid) {
    apiFetch('/api/ops/forms/' + fid).then(function (d) {
      if (!d || !d.ok || !d.form) { fState.selectedId = null; renderFormsTab(vp); return; }
      var f = d.form, canM = !!d.can_manage, subs = f.submissions || [], stats = f.stats || { counts: {}, fields: [] };
      var tm = TYPE_META[f.form_type] || TYPE_META.general, link = pubUrl(f.slug);
      var statsHtml = '';
      if (stats.fields && stats.fields.length) {
        statsHtml = '<div class="glass-card eh-ops-box" style="margin-bottom:14px;"><div class="eh-ops-box-hdr"><strong>\u062e\u0644\u0627\u0635\u0647 \u0622\u0645\u0627\u0631\u06cc \u067e\u0627\u0633\u062e\u200c\u0647\u0627</strong><span class="stat-pill">' + faNum(subs.length) + ' \u067e\u0627\u0633\u062e</span></div><div class="eh-frm-stats-grid">' +
          stats.fields.map(function (sf) {
            if (sf.type === 'rating') {
              var pct = Math.round(((sf.avg || 0) / 5) * 100);
              return '<div class="eh-frm-stat-card"><div class="eh-frm-st-lbl">' + esc(sf.label) + '</div><div class="eh-frm-st-big">\u2605 ' + faNum(sf.avg || 0) + ' <small>\u0627\u0632 \u06f5 (' + faNum(sf.count) + ' \u0631\u0623\u06cc)</small></div><div class="eh-ops-prog-track"><div class="eh-ops-prog-fill" style="width:' + pct + '%"></div></div></div>';
            }
            var opts = sf.options || {}, tot = Math.max(1, sf.count || 0);
            return '<div class="eh-frm-stat-card"><div class="eh-frm-st-lbl">' + esc(sf.label) + '</div>' +
              Object.keys(opts).map(function (k) {
                var p = Math.round((opts[k] / tot) * 100);
                return '<div class="eh-frm-opt-bar"><span>' + esc(k) + '</span><b>' + faNum(opts[k]) + ' (' + faNum(p) + '\u066a)</b></div><div class="eh-ops-prog-track"><div class="eh-ops-prog-fill" style="width:' + p + '%"></div></div>';
              }).join('') + '</div>';
          }).join('') + '</div></div>';
      }

      var subsHtml = subs.length ? subs.map(function (s) {
        var rm = REV_META[s.review_status] || REV_META.pending, ans = s.answers || {};
        var ansPairs = (f.fields || []).map(function (fld) { var v = ans[fld.id]; return v ? '<div class="eh-frm-ans"><span>' + esc(fld.label) + ':</span> <b>' + esc(v) + '</b></div>' : ''; }).filter(Boolean).join('');
        var revBtns = (canM && f.form_type === 'registration') ? (
          '<div class="eh-frm-rev-acts"><button type="button" class="eh-att-pill p' + (s.review_status === 'approved' ? ' active' : '') + '" data-rev-sid="' + s.id + '" data-rev-st="approved">\u2713 ' + T.revApproved + '</button>' +
          '<button type="button" class="eh-att-pill l' + (s.review_status === 'waitlist' ? ' active' : '') + '" data-rev-sid="' + s.id + '" data-rev-st="waitlist">' + T.revWaitlist + '</button>' +
          '<button type="button" class="eh-att-pill a' + (s.review_status === 'rejected' ? ' active' : '') + '" data-rev-sid="' + s.id + '" data-rev-st="rejected">\u2715 ' + T.revRejected + '</button></div>'
        ) : '';
        return '<div class="glass-card eh-ops-fup-card"><div class="eh-ops-fup-top"><div><strong>' + esc(s.respondent_name || '\u067e\u0627\u0633\u062e\u200c\u062f\u0647\u0646\u062f\u0647 \u0646\u0627\u0634\u0646\u0627\u0633') + '</strong> <span class="eh-ops-st-badge ' + rm.cls + '">' + rm.lbl + '</span> ' + (s.roster_synced ? '<span class="stat-pill">' + T.syncedLbl + '</span>' : '') + '<div class="eh-ops-muted" dir="ltr">EH-' + String(f.id).padStart(2, '0') + String(s.id).padStart(4, '0') + (s.respondent_nid ? ' | ' + esc(s.respondent_nid) : '') + '</div></div>' + (s.respondent_phone ? '<a class="eh-tel-pill" href="tel:' + esc(s.respondent_phone) + '" dir="ltr">\u260e ' + esc(s.respondent_phone) + '</a>' : '') + '</div>' + (ansPairs ? '<div class="eh-frm-ans-grid">' + ansPairs + '</div>' : '') + revBtns + '</div>';
      }).join('') : '<div class="glass-card eh-ops-empty"><p>' + T.noSubs + '</p></div>';

      vp.innerHTML =
        '<div class="glass-card eh-ops-det-head">' +
          '<div class="eh-ops-det-top"><button type="button" class="ghost-btn" id="frmBackBtn">\u2192 ' + T.backList + '</button>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
              '<a class="excel-btn" href="/api/ops/forms/' + f.id + '/export.csv" target="_blank">' + T.exportCsv + '</a>' +
              (canM && f.course_id && f.form_type === 'registration' ? '<button type="button" class="primary-btn" id="frmSyncRosterBtn">' + T.syncRoster + '</button>' : '') +
              (canM ? '<button type="button" class="ghost-btn" id="frmEditBtn">' + T.editFields + '</button>' : '') +
              (canM ? '<button type="button" class="ghost-btn" id="frmToggleBtn">' + (f.is_active ? T.toggleClose : T.toggleOpen) + '</button>' : '') +
              (canM ? '<button type="button" class="eh-acc-btn danger sm" id="frmDelBtn">' + T.del + '</button>' : '') +
            '</div></div>' +
          '<div class="eh-ops-det-title-row"><h3>' + esc(f.title) + '</h3><span class="eh-frm-tbadge ' + tm.cls + '">' + tm.lbl + '</span><span class="eh-ops-st-badge ' + (f.is_active ? 'st-active' : 'st-held') + '">' + (f.is_active ? T.stActive : T.stClosed) + '</span>' + (f.course_title ? '<span class="stat-pill">\u062f\u0648\u0631\u0647: ' + esc(f.course_title) + '</span>' : '') + '</div>' +
          '<div class="eh-frm-link-bar"><input class="glass-input" readonly dir="ltr" value="' + esc(link) + '" style="flex:1;" /><button type="button" class="primary-btn bi-mini-btn" id="frmCopyDetBtn">' + T.copyLink + '</button><a class="ghost-btn bi-mini-btn" href="/f/' + esc(f.slug) + '" target="_blank">' + T.preview + '</a></div></div>' +
        statsHtml + '<div class="eh-ops-fup-list">' + subsHtml + '</div>';

      vp.querySelector('#frmBackBtn').onclick = function () { fState.selectedId = null; renderFormsTab(vp); };
      vp.querySelector('#frmCopyDetBtn').onclick = function () { copyText(link); };
      var tb = vp.querySelector('#frmToggleBtn'); if (tb) tb.onclick = function () { apiFetch('/api/ops/forms/' + f.id, { method: 'POST', body: { is_active: !f.is_active } }).then(function (r) { if (r && r.ok) { renderFormDetail(vp, f.id); toast(T.savedOk); } }); };
      var eb = vp.querySelector('#frmEditBtn'); if (eb) eb.onclick = function () { loadMeta().then(function () { openFormModal(f, vp); }); };
      var db = vp.querySelector('#frmDelBtn'); if (db) db.onclick = function () { if (!window.confirm(T.confirmDel)) return; apiFetch('/api/ops/forms/' + f.id, { method: 'DELETE' }).then(function (r) { if (r && r.ok) { fState.selectedId = null; renderFormsTab(vp); toast(T.savedOk); } }); };
      var sb = vp.querySelector('#frmSyncRosterBtn'); if (sb) sb.onclick = function () { apiFetch('/api/ops/forms/' + f.id + '/sync-roster', { method: 'POST' }).then(function (r) { if (r && r.ok) { renderFormDetail(vp, f.id); toast(faNum(r.added || 0) + ' \u0646\u0641\u0631 \u0628\u0647 \u0641\u0647\u0631\u0633\u062a \u06a9\u0644\u0627\u0633 \u0627\u0636\u0627\u0641\u0647 \u0634\u062f.'); } else toast((r && r.error) || T.errConn, true); }); };
      vp.querySelectorAll('[data-rev-sid]').forEach(function (rb) {
        rb.onclick = function () {
          apiFetch('/api/ops/forms/' + f.id + '/submissions/' + rb.getAttribute('data-rev-sid'), { method: 'POST', body: { review_status: rb.getAttribute('data-rev-st') } }).then(function (r) {
            if (r && r.ok) { renderFormDetail(vp, f.id); toast(r.synced_to_roster ? '\u062a\u0623\u06cc\u06cc\u062f \u0648 \u0628\u0647 \u0641\u0647\u0631\u0633\u062a \u06a9\u0644\u0627\u0633 \u0627\u0636\u0627\u0641\u0647 \u0634\u062f.' : T.savedOk); }
            else toast((r && r.error) || T.errConn, true);
          });
        };
      });
    });
  }

  function openFormModal(existing, vp) {
    var cur = existing || { form_type: 'registration', title: '', description: (fState.templates.registration && fState.templates.registration.description) || '', course_id: '', workgroup: fState.workgroups[0] || '', max_responses: 0, require_phone: true, auto_add_roster: true, fields: ((fState.templates.registration && fState.templates.registration.fields) || []).slice() };
    var old = document.getElementById('ehFrmModal'); if (old) old.remove();
    var bg = document.createElement('div'); bg.id = 'ehFrmModal'; bg.className = 'eh-clist-backdrop';
    var fieldRowHtml = function (fld) {
      return '<div class="eh-frm-fbuilder-row"><input class="eh-acc-inp fb-lbl" value="' + esc(fld.label || '') + '" placeholder="\u0639\u0646\u0648\u0627\u0646 \u0633\u0624\u0627\u0644..." style="flex:2;" />' +
        '<select class="eh-acc-inp glass-select fb-type" style="width:125px;">' + FTYPES.map(function (t) { return '<option value="' + t[0] + '"' + (fld.type === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>' +
        '<input class="eh-acc-inp fb-opts" value="' + esc((fld.options || []).join('\u060c ')) + '" placeholder="\u06af\u0632\u06cc\u0646\u0647\u200c\u0647\u0627 (\u0628\u0627 \u0648\u06cc\u0631\u06af\u0648\u0644)" style="flex:1.4;" />' +
        '<label class="eh-frm-req-chk"><input type="checkbox" class="fb-req"' + (fld.required ? ' checked' : '') + ' /><span>\u0627\u0644\u0632\u0627\u0645\u06cc</span></label>' +
        '<button type="button" class="eh-ops-x-btn" data-rm-fb>\u2715</button></div>';
    };
    bg.innerHTML =
      '<div class="eh-clist-card" role="dialog" aria-modal="true">' +
        '<div class="eh-clist-head"><div><strong>' + (existing ? T.editFields : T.btnNew) + '</strong></div><button type="button" class="eh-acc-close" data-mc>\u2715</button></div>' +
        '<div class="eh-clist-body" style="padding:16px 18px; display:flex; flex-direction:column; gap:12px;">' +
          '<div class="eh-acc-grid2">' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0646\u0648\u0639 \u0641\u0631\u0645</span><select id="fmType" class="eh-acc-inp glass-select"' + (existing ? ' disabled' : '') + '>' + [['registration', T.fltReg], ['survey', T.fltSur], ['general', T.fltGen]].map(function (t) { return '<option value="' + t[0] + '"' + (cur.form_type === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label>' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0639\u0646\u0648\u0627\u0646 \u0641\u0631\u0645 *</span><input id="fmTitle" class="eh-acc-inp" value="' + esc(cur.title) + '" placeholder="\u0645\u062b\u0644\u0627\u064b: \u062b\u0628\u062a\u200c\u0646\u0627\u0645 \u062f\u0648\u0631\u0647 \u0627\u0644\u062d\u0627\u062f" /></label>' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u0627\u062a\u0635\u0627\u0644 \u0628\u0647 \u062f\u0648\u0631\u0647 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)</span><select id="fmCourse" class="eh-acc-inp glass-select"><option value="">\u0628\u062f\u0648\u0646 \u0627\u062a\u0635\u0627\u0644 \u0628\u0647 \u062f\u0648\u0631\u0647</option>' + fState.courses.map(function (c) { return '<option value="' + c.id + '"' + (String(c.id) === String(cur.course_id || '') ? ' selected' : '') + '>' + esc(c.title) + '</option>'; }).join('') + '</select></label>' +
            '<label class="eh-acc-field"><span class="eh-acc-lbl">\u06a9\u0627\u0631\u06af\u0631\u0648\u0647</span><select id="fmWg" class="eh-acc-inp glass-select"><option value="">\u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0627\u0631\u06af\u0631\u0648\u0647...</option>' + fState.workgroups.map(function (w) { return '<option value="' + esc(w) + '"' + (w === cur.workgroup ? ' selected' : '') + '>' + esc(w) + '</option>'; }).join('') + '</select></label>' +
          '</div>' +
          '<label class="eh-acc-field"><span class="eh-acc-lbl">\u062a\u0648\u0636\u06cc\u062d\u0627\u062a \u0628\u0627\u0644\u0627\u06cc \u0641\u0631\u0645</span><textarea id="fmDesc" class="eh-acc-inp" rows="2">' + esc(cur.description || '') + '</textarea></label>' +
          '<div class="eh-frm-checks"><label><input type="checkbox" id="fmReqPh"' + (cur.require_phone ? ' checked' : '') + ' /> \u0627\u0644\u0632\u0627\u0645\u06cc \u0628\u0648\u062f\u0646 \u0634\u0645\u0627\u0631\u0647 \u0645\u0648\u0628\u0627\u06cc\u0644</label><label><input type="checkbox" id="fmAutoR"' + (cur.auto_add_roster ? ' checked' : '') + ' /> \u0627\u0641\u0632\u0648\u062f\u0646 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0628\u0647 \u06a9\u0644\u0627\u0633 \u067e\u0633 \u0627\u0632 \u062a\u0623\u06cc\u06cc\u062f</label><label>\u0633\u0642\u0641 \u067e\u0630\u06cc\u0631\u0634 (\u06f0=\u0646\u0627\u0645\u062d\u062f\u0648\u062f): <input id="fmMax" class="eh-acc-inp" type="number" min="0" value="' + esc(cur.max_responses || 0) + '" style="width:76px; display:inline-block;" /></label></div>' +
          '<div><div class="eh-ops-box-hdr" style="margin-bottom:6px;"><strong>\u0633\u0624\u0627\u0644\u0627\u062a \u0627\u062e\u062a\u0635\u0627\u0635\u06cc \u0641\u0631\u0645</strong><button type="button" class="ghost-btn bi-mini-btn" id="fmAddFldBtn">+ \u0627\u0641\u0632\u0648\u062f\u0646 \u0633\u0624\u0627\u0644</button></div><div id="fmFieldsList">' + (cur.fields || []).map(fieldRowHtml).join('') + '</div></div>' +
        '</div>' +
        '<div class="eh-ops-mfoot"><button type="button" class="ghost-btn" data-mc>' + T.cancel + '</button><button type="button" class="primary-btn" id="fmSaveBtn">' + T.save + '</button></div></div>';
    document.body.appendChild(bg); if (window.__ehScanSelects) setTimeout(function () { window.__ehScanSelects(bg); }, 0);
    var close = function () { document.removeEventListener('keydown', onEsc, true); bg.remove(); };
    var onEsc = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onEsc, true);
    var pDown = false, pUp = false;
    bg.addEventListener('pointerdown', function (e) { pDown = (e.target === bg); pUp = false; });
    bg.addEventListener('pointerup', function (e) { pUp = (e.target === bg); });
    bg.addEventListener('click', function (e) { if (pDown && pUp && e.target === bg) close(); pDown = pUp = false; });
    bg.querySelectorAll('[data-mc]').forEach(function (b) { b.onclick = close; });
    var bindRm = function () { bg.querySelectorAll('[data-rm-fb]').forEach(function (b) { b.onclick = function () { b.parentElement.remove(); }; }); };
    bindRm();
    var flist = bg.querySelector('#fmFieldsList');
    bg.querySelector('#fmAddFldBtn').onclick = function () { var tmp = document.createElement('div'); tmp.innerHTML = fieldRowHtml({ label: '', type: 'text', options: [], required: false }); flist.appendChild(tmp.firstChild); bindRm(); };
    if (!existing) {
      bg.querySelector('#fmType').onchange = function (e) {
        var tpl = fState.templates[e.target.value]; if (!tpl) return;
        bg.querySelector('#fmDesc').value = tpl.description || '';
        flist.innerHTML = (tpl.fields || []).map(fieldRowHtml).join('');
        bg.querySelector('#fmReqPh').checked = (e.target.value === 'registration'); bindRm();
      };
    }
    bg.querySelector('#fmSaveBtn').onclick = function () {
      var fieldsOut = [];
      flist.querySelectorAll('.eh-frm-fbuilder-row').forEach(function (row, idx) {
        var l = row.querySelector('.fb-lbl').value.trim(); if (!l) return;
        var o = row.querySelector('.fb-opts').value.split(/[,\u060c\n]+/).map(function (x) { return x.trim(); }).filter(Boolean);
        fieldsOut.push({ id: 'f_' + (idx + 1), label: l, type: row.querySelector('.fb-type').value, options: o, required: row.querySelector('.fb-req').checked });
      });
      var payload = { form_type: bg.querySelector('#fmType').value, title: bg.querySelector('#fmTitle').value.trim(), description: bg.querySelector('#fmDesc').value.trim(), course_id: bg.querySelector('#fmCourse').value || null, workgroup: bg.querySelector('#fmWg').value, require_phone: bg.querySelector('#fmReqPh').checked, auto_add_roster: bg.querySelector('#fmAutoR').checked, max_responses: Number(bg.querySelector('#fmMax').value || 0), fields: fieldsOut };
      apiFetch(existing ? ('/api/ops/forms/' + existing.id) : '/api/ops/forms', { method: 'POST', body: payload }).then(function (r) {
        if (r && r.ok) { close(); if (r.form) fState.selectedId = r.form.id; renderFormsTab(vp); toast(T.savedOk); }
        else toast((r && r.error) || T.errConn, true);
      });
    };
  }

  function bootForms() {
    mountFormsTab();
    if (window.MutationObserver && document.body) {
      new MutationObserver(function () { if (document.getElementById('ehOpsTabs') && !document.querySelector('#ehOpsTabs [data-ops-tab="forms"]')) mountFormsTab(); }).observe(document.body, { childList: true, subtree: true });
    }
    setTimeout(mountFormsTab, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootForms);
  else bootForms();
})();
