/* Dynamic RBAC Matrix & Per-User Overrides Modal (Admin Only) */
(function () {
  if (window.__ehRbacUiLoaded) return;
  window.__ehRbacUiLoaded = true;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(msg, isErr) {
    if (window.showToast) { window.showToast(msg); return; }
    var old = document.getElementById('eh-rbac-toast'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'eh-rbac-toast';
    el.className = 'eh-acc-toast is-show ' + (isErr ? 'is-err' : 'is-ok');
    el.textContent = msg; document.body.appendChild(el);
    setTimeout(function () { if (el.parentElement) el.remove(); }, 2800);
  }
  function apiFetch(url, opts) {
    var o = Object.assign({ credentials: 'same-origin' }, opts || {});
    if (o.body && typeof o.body === 'object') {
      o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers || {});
      o.body = JSON.stringify(o.body);
    }
    return fetch(url, o).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: '\u062e\u0637\u0627 \u062f\u0631 \u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u0631.' }; });
  }

  function openRbacModal() {
    apiFetch('/api/rbac/matrix').then(function (d) {
      if (!d || !d.ok) { toast((d && d.error) || '\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a.', true); return; }
      var old = document.getElementById('ehRbacModal'); if (old) old.remove();
      var bg = document.createElement('div'); bg.id = 'ehRbacModal'; bg.className = 'eh-clist-backdrop eh-lms-backdrop';
      var tab = 'roles', selUid = (d.users.find(function (u) { return u.role !== 'admin'; }) || {}).id || 0;

      function render() {
        var roles = d.roles || [], cat = d.catalog || [], users = d.users || [], wgs = d.workgroups || [];
        var content = '';
        if (tab === 'roles') {
          var ths = roles.map(function (r) { return '<th style="text-align:center; min-width:95px;">' + esc(r.label.split('(')[0].trim()) + '</th>'; }).join('');
          var rows = '';
          cat.forEach(function (g) {
            rows += '<tr class="eh-rbac-grp"><td colspan="' + (roles.length + 1) + '"><strong>' + esc(g.group) + '</strong></td></tr>';
            (g.items || []).forEach(function (it) {
              rows += '<tr><td><div>' + esc(it.label) + '</div><small style="color:var(--s-text-muted);" dir="ltr">' + esc(it.key) + '</small></td>' +
                roles.map(function (r) {
                  var checked = r.locked || (r.perms || []).indexOf(it.key) !== -1;
                  return '<td style="text-align:center;"><input type="checkbox" class="eh-rbac-chk" data-rk="' + esc(r.key) + '" data-pk="' + esc(it.key) + '"' + (checked ? ' checked' : '') + (r.locked ? ' disabled' : '') + ' /></td>';
                }).join('') + '</tr>';
            });
          });
          content = '<div class="eh-rbac-wrap"><table class="glass-table eh-rbac-tbl"><thead><tr><th>\u062f\u0633\u062a\u0631\u0633\u06cc</th>' + ths + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
        } else {
          var nonAdmins = users.filter(function (u) { return u.role !== 'admin'; });
          var curU = nonAdmins.find(function (u) { return Number(u.id) === Number(selUid); }) || nonAdmins[0];
          if (!curU) {
            content = '<div class="eh-ops-empty"><p>\u06a9\u0627\u0631\u0628\u0631 \u063a\u06cc\u0631\u0645\u062f\u06cc\u0631\u06cc \u0628\u0631\u0627\u06cc \u062a\u0646\u0638\u06cc\u0645 \u0627\u0633\u062a\u062b\u0646\u0627 \u0648\u062c\u0648\u062f \u0646\u062f\u0627\u0631\u062f.</p></div>';
          } else {
            selUid = curU.id;
            var uSel = '<select id="rbacUserSel" class="glass-select" style="max-width:280px;">' + nonAdmins.map(function (u) { return '<option value="' + u.id + '"' + (u.id === curU.id ? ' selected' : '') + '>' + esc(u.display_name) + ' (' + esc(u.role_label) + ')</option>'; }).join('') + '</select>';
            var wgBox = wgs.length ? '<div class="eh-rbac-sec"><strong>\u0645\u062d\u062f\u0648\u062f\u0647 \u06a9\u0627\u0631\u06af\u0631\u0648\u0647\u200c\u0647\u0627\u06cc \u0645\u062c\u0627\u0632 (\u062e\u0627\u0644\u06cc = \u06a9\u0644 \u0645\u0624\u0633\u0633\u0647)</strong><div class="eh-rbac-wgs">' +
              wgs.map(function (w) { var on = (curU.workgroups || []).indexOf(w) !== -1; return '<label class="eh-rbac-wg"><input type="checkbox" class="rbac-wg-chk" value="' + esc(w) + '"' + (on ? ' checked' : '') + ' /><span>' + esc(w) + '</span></label>'; }).join('') + '</div></div>' : '';
            var ovRows = '';
            cat.forEach(function (g) {
              (g.items || []).forEach(function (it) {
                var isG = (curU.grant || []).indexOf(it.key) !== -1, isD = (curU.deny || []).indexOf(it.key) !== -1;
                var state = isD ? 'deny' : (isG ? 'grant' : 'inherit');
                ovRows += '<tr><td>' + esc(it.label) + '</td><td><select class="glass-select rbac-ov-sel" data-pk="' + esc(it.key) + '" style="min-height:30px; font-size:11px;">' +
                  '<option value="inherit"' + (state === 'inherit' ? ' selected' : '') + '>\u0627\u0631\u062b\u200c\u0628\u0631\u06cc \u0627\u0632 \u0646\u0642\u0634</option>' +
                  '<option value="grant"' + (state === 'grant' ? ' selected' : '') + '>\u2713 \u0627\u0639\u0637\u0627\u06cc \u0627\u062e\u062a\u0635\u0627\u0635\u06cc</option>' +
                  '<option value="deny"' + (state === 'deny' ? ' selected' : '') + '>\u2715 \u0633\u0644\u0628 \u0627\u062e\u062a\u0635\u0627\u0635\u06cc</option></select></td></tr>';
              });
            });
            content = '<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; flex-wrap:wrap;">' + uSel + '<button type="button" class="primary-btn bi-mini-btn" id="rbacSaveUserBtn">\u0630\u062e\u06cc\u0631\u0647 \u0627\u0633\u062a\u062b\u0646\u0627\u0647\u0627\u06cc \u06a9\u0627\u0631\u0628\u0631</button></div>' + wgBox +
              '<div class="eh-rbac-wrap"><table class="glass-table eh-rbac-tbl"><thead><tr><th>\u062f\u0633\u062a\u0631\u0633\u06cc</th><th style="width:170px;">\u0648\u0636\u0639\u06cc\u062a \u0628\u0631\u0627\u06cc \u0627\u06cc\u0646 \u06a9\u0627\u0631\u0628\u0631</th></tr></thead><tbody>' + ovRows + '</tbody></table></div>';
          }
        }

        bg.innerHTML =
          '<div class="eh-lms-modal" style="max-width:980px;" role="dialog" aria-modal="true">' +
            '<div class="eh-lms-mhead"><div><strong>\u0645\u0627\u062a\u0631\u06cc\u0633 \u062f\u0642\u06cc\u0642 \u0633\u0637\u0648\u062d \u062f\u0633\u062a\u0631\u0633\u06cc (RBAC)</strong><div class="eh-lms-msub">\u062a\u063a\u06cc\u06cc\u0631\u0627\u062a \u0622\u0646\u06cc \u0631\u0648\u06cc \u0633\u0631\u0648\u0631 \u0627\u0639\u0645\u0627\u0644 \u0645\u06cc\u200c\u0634\u0648\u0646\u062f \u0648 \u06a9\u0634 \u0633\u0627\u0645\u0627\u0646\u0647 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0628\u0647\u200c\u0631\u0648\u0632 \u0645\u06cc\u200c\u0634\u0648\u062f.</div></div><button type="button" class="eh-lms-mclose" data-mc>\u2715</button></div>' +
            '<div class="eh-lms-mbody">' +
              '<div class="eh-wfx-nav" style="margin-bottom:12px;">' +
                '<button type="button" class="eh-wfx-tab' + (tab === 'roles' ? ' active' : '') + '" data-rtab="roles">\u0645\u0627\u062a\u0631\u06cc\u0633 \u0646\u0642\u0634\u200c\u0647\u0627</button>' +
                '<button type="button" class="eh-wfx-tab' + (tab === 'users' ? ' active' : '') + '" data-rtab="users">\u0627\u0633\u062a\u062b\u0646\u0627\u0647\u0627\u06cc \u0641\u0631\u062f\u06cc \u0648 \u06a9\u0627\u0631\u06af\u0631\u0648\u0647\u200c\u0647\u0627</button>' +
              '</div>' + content +
            '</div>' +
            '<div class="eh-lms-mfoot"><button type="button" class="eh-lms-btn ghost" data-mc>\u0628\u0633\u062a\u0646</button></div>' +
          '</div>';

        bg.querySelectorAll('[data-mc]').forEach(function (b) { b.onclick = function () { bg.remove(); }; });
        bg.querySelectorAll('[data-rtab]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-rtab'); render(); }; });
        bg.querySelectorAll('.eh-rbac-chk').forEach(function (chk) {
          chk.onchange = function () {
            var rk = chk.getAttribute('data-rk'), perms = [];
            bg.querySelectorAll('.eh-rbac-chk[data-rk="' + rk + '"]:checked').forEach(function (c) { perms.push(c.getAttribute('data-pk')); });
            apiFetch('/api/rbac/role/' + encodeURIComponent(rk), { method: 'POST', body: { perms: perms } }).then(function (r) {
              if (r && r.ok) { var ro = d.roles.find(function (x) { return x.key === rk; }); if (ro) ro.perms = r.perms; toast('\u062f\u0633\u062a\u0631\u0633\u06cc \u0646\u0642\u0634 \u0628\u0647\u200c\u0631\u0648\u0632 \u0634\u062f.'); }
              else toast((r && r.error) || '\u062e\u0637\u0627', true);
            });
          };
        });
        var us = bg.querySelector('#rbacUserSel'); if (us) us.onchange = function (e) { selUid = Number(e.target.value); render(); };
        var su = bg.querySelector('#rbacSaveUserBtn');
        if (su) su.onclick = function () {
          var grant = [], deny = [], wgsOut = [];
          bg.querySelectorAll('.rbac-ov-sel').forEach(function (s) {
            if (s.value === 'grant') grant.push(s.getAttribute('data-pk'));
            else if (s.value === 'deny') deny.push(s.getAttribute('data-pk'));
          });
          bg.querySelectorAll('.rbac-wg-chk:checked').forEach(function (c) { wgsOut.push(c.value); });
          apiFetch('/api/rbac/user/' + selUid, { method: 'POST', body: { grant: grant, deny: deny, workgroups: wgsOut } }).then(function (r) {
            if (r && r.ok) {
              var uo = d.users.find(function (x) { return Number(x.id) === Number(selUid); });
              if (uo) { uo.grant = r.grant; uo.deny = r.deny; uo.workgroups = r.workgroups; }
              toast('\u0627\u0633\u062a\u062b\u0646\u0627\u0647\u0627\u06cc \u06a9\u0627\u0631\u0628\u0631 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.');
            } else toast((r && r.error) || '\u062e\u0637\u0627', true);
          });
        };
      }
      document.body.appendChild(bg);
      render();
    });
  }

  function mountRbacButton() {
    var me = window.__ehWebUser;
    if (!me || me.role !== 'admin') return;
    var sb = document.getElementById('sidebar');
    if (sb && !sb.querySelector('#ehRbacSbBtn')) {
      var techBtn = sb.querySelector('.nav-btn[onclick*="settings"], [data-nav-page="tech"]');
      if (techBtn && techBtn.parentElement) {
        var b = document.createElement('button');
        b.type = 'button'; b.id = 'ehRbacSbBtn'; b.className = 'nav-btn';
        b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>\u0645\u0627\u062a\u0631\u06cc\u0633 \u062f\u0633\u062a\u0631\u0633\u06cc\u200c\u0647\u0627</span>';
        b.onclick = openRbacModal;
        techBtn.insertAdjacentElement('afterend', b);
      }
    }
  }

  window.__ehOpenRbacMatrix = openRbacModal;
  setInterval(mountRbacButton, 1200);
})();
