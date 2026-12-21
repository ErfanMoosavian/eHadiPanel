/* Local web edition: emulates pywebview's window.pywebview.api over HTTP so the
   existing front-end runs unchanged in a browser. */
(function () {
  'use strict';
  var CLIENT_SIDE = {
    set_window: 1, minimize: 1, close: 1, get_window_bounds: 1, set_window_bounds: 1, toggle_maximize: 1,
    is_window_maximized: 1, toggle_maximize_window: 1, begin_window_resize: 1, start_window_resize: 1,
    resize_window_absolute: 1, toggle_fullscreen_window: 1
  };
  var local = {
    get_window_bounds: function () { return { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight }; },
    is_window_maximized: function () { return true; },
    toggle_fullscreen_window: function () {
      if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen();
      return { ok: true };
    }
  };

  // Methods that used a native "open file" dialog: pick files in the browser, upload, then call the RPC.
  var PICK = {
    add_files_dialog: { accept: '.pdf,.docx,.pptx,.xlsx,.xls,.csv,.accdb,.mdb', multiple: true, cancel: { copied: 0 } },
    select_logo_dialog: { accept: '.png,.jpg,.jpeg,.webp', multiple: false, cancel: { ok: false, cancelled: true } },
    select_font_dialog: { accept: '.ttf,.otf,.woff2', multiple: false, cancel: { ok: false, cancelled: true } },
    select_and_preview_porsline: { accept: '.xlsx,.xls,.csv', multiple: false, cancel: { ok: false, cancelled: true } }
  };

  var chip = null;
  function status(text) {
    if (!text) { if (chip) { chip.remove(); chip = null; } return; }
    if (!chip) {
      chip = document.createElement('div');
      chip.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:99999;padding:8px 12px;border-radius:10px;' +
        'font:12px Vazirmatn,Tahoma,sans-serif;color:#fff;background:rgba(59,109,240,.92);direction:rtl';
      document.body.appendChild(chip);
    }
    chip.textContent = text;
  }

  function pickFiles(spec) {
    return new Promise(function (resolve) {
      var input = document.createElement('input');
      input.type = 'file'; input.accept = spec.accept; input.multiple = !!spec.multiple; input.style.display = 'none';
      var done = function (files) { input.remove(); resolve(files); };
      input.onchange = function () { done(Array.prototype.slice.call(input.files || [])); };
      input.oncancel = function () { done([]); };
      document.body.appendChild(input);
      input.click();
    });
  }

  function uploadAll(files) {
    var ids = [], chain = Promise.resolve();
    files.forEach(function (f, i) {
      chain = chain.then(function () {
        status('در حال بارگذاری ' + (i + 1) + ' از ' + files.length + ': ' + f.name);
        return fetch('/api/upload?name=' + encodeURIComponent(f.name), { method: 'POST', credentials: 'same-origin', body: f })
          .then(function (r) {
            if (r.status === 401) { window.location.href = '/login'; return new Promise(function () {}); }
            return r.json();
          })
          .then(function (d) { if (!d.ok) throw new Error(d.error || 'upload failed'); ids.push(d.id); });
      });
    });
    return chain.then(function () { return ids; });
  }

  function triggerDownload(url, name) {
    var a = document.createElement('a');
    a.href = url; a.download = name || ''; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function rpc(method, args, staged) {
    var payload = { args: args };
    if (staged && staged.length) payload.staged = staged;
    return fetch('/rpc/' + encodeURIComponent(method), {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (r.status === 401) { window.location.href = '/login'; return new Promise(function () {}); }
      return r.json().catch(function () { return { ok: false, error: 'HTTP ' + r.status }; });
    }).then(function (data) {
      if (data && data.download_url) triggerDownload(data.download_url, data.path);
      return data;
    });
  }

  function call(method, args) {
    if (CLIENT_SIDE[method]) return Promise.resolve(local[method] ? local[method]() : { ok: true });
    var spec = PICK[method];
    if (!spec) return rpc(method, args);
    return pickFiles(spec).then(function (files) {
      if (!files.length) return spec.cancel;
      return uploadAll(files).then(function (ids) { status(''); return rpc(method, args, ids); })
        .catch(function (e) { status(''); return { ok: false, error: String(e && e.message || e) }; });
    });
  }

  window.pywebview = {
    api: new Proxy({}, {
      get: function (_, prop) {
        if (typeof prop !== 'string' || prop === 'then') return undefined;
        return function () { return call(prop, Array.prototype.slice.call(arguments)); };
      }
    })
  };

  function startEvents() {
    if (!window.EventSource) return;
    var es = new EventSource('/api/events');
    es.onmessage = function (e) {
      try { if (window.__onAiStreamEvent) window.__onAiStreamEvent(JSON.parse(e.data)); } catch (_) {}
    };
  }

  function hasPerm(perms, perm) {
    if (!Array.isArray(perms)) return false;
    return perms.indexOf('*') !== -1 || perms.indexOf(perm) !== -1;
  }

  function applyRoleVisibility(me) {
    var perms = (me && me.permissions) || [];
    if (document.body) {
      document.body.classList.toggle('eh-no-finance', !hasPerm(perms, 'finance.view'));
      document.body.classList.toggle('eh-scoped-speech', !!(me && me.role === 'speech_flag'));
    }
    var rules = [
      { sel: "#sidebar .nav-btn[onclick*=\"'docs'\"]", ok: hasPerm(perms, 'documents.manage') },
      { sel: "#sidebar .nav-btn[onclick*=\"'settings'\"]", ok: hasPerm(perms, '*') || hasPerm(perms, 'logs.view') || hasPerm(perms, 'backup.run') },
      { sel: "#sidebar .eh-diag-sb-btn", ok: hasPerm(perms, 'logs.view') },
      { sel: "#sidebar .eh-mem-sb-btn", ok: hasPerm(perms, 'brain.manage') },
      { sel: "#btnNavTechnician", ok: hasPerm(perms, '*') || hasPerm(perms, 'documents.manage') || hasPerm(perms, 'porsline.import') || hasPerm(perms, 'logs.view') || hasPerm(perms, 'backup.run') }
    ];
    rules.forEach(function (r) {
      document.querySelectorAll(r.sel).forEach(function (el) {
        if (!r.ok) el.classList.add('eh-web-hidden');
        else el.classList.remove('eh-web-hidden');
      });
    });
  }

  var T = {
    userFallback: '\u06a9\u0627\u0631\u0628\u0631',
    taxonomy: '\u0633\u0627\u062e\u062a\u0627\u0631 \u06a9\u0627\u0631\u06af\u0631\u0648\u0647\u200c\u0647\u0627',
    logout: '\u062e\u0631\u0648\u062c',
    profileTip: '\u067e\u0631\u0648\u0641\u0627\u06cc\u0644 \u0648 \u0645\u062f\u06cc\u0631\u06cc\u062a \u06a9\u0627\u0631\u0628\u0631\u0627\u0646',
    modalTitle: '\u062d\u0633\u0627\u0628 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0648 \u0645\u062f\u06cc\u0631\u06cc\u062a \u062f\u0633\u062a\u0631\u0633\u06cc\u200c\u0647\u0627',
    modalSub: '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0645\u0634\u062e\u0635\u0627\u062a\u060c \u062a\u0635\u0648\u06cc\u0631 \u067e\u0631\u0648\u0641\u0627\u06cc\u0644\u060c \u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0648 \u0627\u0639\u0636\u0627\u06cc \u067e\u0646\u0644',
    tabProfile: '\u067e\u0631\u0648\u0641\u0627\u06cc\u0644 \u0645\u0646',
    tabUsers: '\u0645\u062f\u06cc\u0631\u06cc\u062a \u06a9\u0627\u0631\u0628\u0631\u0627\u0646',
    close: '\u0628\u0633\u062a\u0646',
    uploadPhoto: '\u0627\u0646\u062a\u062e\u0627\u0628 \u0639\u06a9\u0633',
    changePhoto: '\u062a\u063a\u06cc\u06cc\u0631 \u0639\u06a9\u0633',
    removePhoto: '\u062d\u0630\u0641 \u0639\u06a9\u0633',
    photoHint: 'PNG\u060c JPG \u06cc\u0627 WebP - \u062d\u062f\u0627\u06a9\u062b\u0631 \u06f2 \u0645\u06af\u0627\u0628\u0627\u06cc\u062a (\u06a9\u0634\u06cc\u062f\u0646 \u0648 \u0631\u0647\u0627 \u06a9\u0631\u062f\u0646 \u0645\u062c\u0627\u0632 \u0627\u0633\u062a)',
    photoPending: '\u0639\u06a9\u0633 \u062c\u062f\u06cc\u062f \u0627\u0646\u062a\u062e\u0627\u0628 \u0634\u062f\u0647 - \u0628\u0631\u0627\u06cc \u0627\u0639\u0645\u0627\u0644\u060c \u0630\u062e\u06cc\u0631\u0647 \u0631\u0627 \u0628\u0632\u0646\u06cc\u062f',
    photoRemovePending: '\u0639\u06a9\u0633 \u067e\u0633 \u0627\u0632 \u0630\u062e\u06cc\u0631\u0647 \u062d\u0630\u0641 \u0645\u06cc\u200c\u0634\u0648\u062f',
    dropHere: '\u0631\u0647\u0627 \u06a9\u0646\u06cc\u062f',
    lblUsername: '\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc (\u0627\u0646\u06af\u0644\u06cc\u0633\u06cc)',
    lblDisplayName: '\u0646\u0627\u0645 \u0648 \u0646\u0627\u0645 \u062e\u0627\u0646\u0648\u0627\u062f\u06af\u06cc',
    lblJobTitle: '\u0633\u0645\u062a \u0633\u0627\u0632\u0645\u0627\u0646\u06cc',
    lblRole: '\u0646\u0642\u0634 \u0648 \u0633\u0637\u062d \u062f\u0633\u062a\u0631\u0633\u06cc',
    lblStatus: '\u0648\u0636\u0639\u06cc\u062a \u062d\u0633\u0627\u0628',
    active: '\u0641\u0639\u0627\u0644',
    inactive: '\u063a\u06cc\u0631\u0641\u0639\u0627\u0644',
    saveProfile: '\u0630\u062e\u06cc\u0631\u0647 \u0627\u0637\u0644\u0627\u0639\u0627\u062a',
    saving: '\u062f\u0631 \u062d\u0627\u0644 \u0630\u062e\u06cc\u0631\u0647...',
    revert: '\u0644\u063a\u0648 \u062a\u063a\u06cc\u06cc\u0631\u0627\u062a',
    unsavedBadge: '\u062a\u063a\u06cc\u06cc\u0631\u0627\u062a \u0630\u062e\u06cc\u0631\u0647\u200c\u0646\u0634\u062f\u0647',
    unsavedTitle: '\u062a\u063a\u06cc\u06cc\u0631\u0627\u062a\u06cc \u0647\u0646\u0648\u0632 \u0630\u062e\u06cc\u0631\u0647 \u0646\u0634\u062f\u0647\u200c\u0627\u0646\u062f',
    unsavedDesc: '\u067e\u06cc\u0634 \u0627\u0632 \u0628\u0633\u062a\u0646 \u06cc\u0627 \u062c\u0627\u0628\u0647\u200c\u062c\u0627\u06cc\u06cc\u060c \u062a\u06a9\u0644\u06cc\u0641 \u062a\u063a\u06cc\u06cc\u0631\u0627\u062a \u0631\u0627 \u0645\u0634\u062e\u0635 \u06a9\u0646\u06cc\u062f:',
    saveAndClose: '\u0630\u062e\u06cc\u0631\u0647 \u0648 \u0627\u062f\u0627\u0645\u0647',
    discardAndClose: '\u0627\u0646\u0635\u0631\u0627\u0641 \u0628\u062f\u0648\u0646 \u0630\u062e\u06cc\u0631\u0647',
    keepEditing: '\u0627\u062f\u0627\u0645\u0647 \u0648\u06cc\u0631\u0627\u06cc\u0634',
    pwSection: '\u062a\u063a\u06cc\u06cc\u0631 \u0631\u0645\u0632 \u0639\u0628\u0648\u0631',
    pwHint: '\u062a\u063a\u06cc\u06cc\u0631 \u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0645\u0633\u062a\u0642\u0644 \u0627\u0632 \u0641\u0631\u0645 \u0645\u0634\u062e\u0635\u0627\u062a \u0627\u0646\u062c\u0627\u0645 \u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u0646\u0634\u0633\u062a\u200c\u0647\u0627\u06cc \u062f\u06cc\u06af\u0631 \u0634\u0645\u0627 \u0631\u0627 \u0645\u06cc\u200c\u0628\u0646\u062f\u062f.',
    lblCurPw: '\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0641\u0639\u0644\u06cc',
    lblNewPw: '\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u062c\u062f\u06cc\u062f',
    pwLenHint: '\u062d\u062f\u0627\u0642\u0644 \u06f8 \u0646\u0648\u06cc\u0633\u0647',
    btnChangePw: '\u062a\u063a\u06cc\u06cc\u0631 \u0631\u0645\u0632 \u0639\u0628\u0648\u0631',
    btnNewUser: '\u0627\u0641\u0632\u0648\u062f\u0646 \u06a9\u0627\u0631\u0628\u0631 \u062c\u062f\u06cc\u062f',
    btnEdit: '\u0648\u06cc\u0631\u0627\u06cc\u0634',
    btnCreateUser: '\u0633\u0627\u062e\u062a \u06a9\u0627\u0631\u0628\u0631',
    btnSaveUser: '\u0630\u062e\u06cc\u0631\u0647 \u062a\u063a\u06cc\u06cc\u0631\u0627\u062a',
    btnCancel: '\u0628\u0633\u062a\u0646 \u0641\u0631\u0645',
    formNewTitle: '\u062a\u0639\u0631\u06cc\u0641 \u06a9\u0627\u0631\u0628\u0631 \u062c\u062f\u06cc\u062f',
    formEditTitle: '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0627\u0637\u0644\u0627\u0639\u0627\u062a \u06a9\u0627\u0631\u0628\u0631',
    lblInitPw: '\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0627\u0648\u0644\u06cc\u0647 (\u062d\u062f\u0627\u0642\u0644 \u06f8 \u0646\u0648\u06cc\u0633\u0647)',
    lblResetPw: '\u062a\u0646\u0638\u06cc\u0645 \u0631\u0645\u0632 \u062c\u062f\u06cc\u062f (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)',
    phName: '\u0645\u062b\u0644\u0627\u064b: \u0622\u0642\u0627\u06cc \u0645\u0647\u062f\u0648\u06cc',
    phJob: '\u0645\u062b\u0644\u0627\u064b: \u0645\u0633\u0626\u0648\u0644 \u062f\u0641\u062a\u0631',
    phUser: '\u0645\u062b\u0644\u0627\u064b: mahdavi',
    phSearch: '\u062c\u0633\u062a\u062c\u0648 \u062f\u0631 \u0646\u0627\u0645\u060c \u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc \u06cc\u0627 \u0633\u0645\u062a...',
    noUsersMatch: '\u06a9\u0627\u0631\u0628\u0631\u06cc \u0628\u0627 \u0627\u06cc\u0646 \u0639\u0628\u0627\u0631\u062a \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.',
    emptyUsers: '\u0647\u0646\u0648\u0632 \u06a9\u0627\u0631\u0628\u0631\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.',
    selfTag: '\u0634\u0645\u0627',
    userCount: '\u06a9\u0627\u0631\u0628\u0631',
    savedOk: '\u062a\u063a\u06cc\u06cc\u0631\u0627\u062a \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.',
    pwOk: '\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u062a\u063a\u06cc\u06cc\u0631 \u06a9\u0631\u062f.',
    userCreated: '\u06a9\u0627\u0631\u0628\u0631 \u062c\u062f\u06cc\u062f \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0633\u0627\u062e\u062a\u0647 \u0634\u062f.',
    userUpdated: '\u0627\u0637\u0644\u0627\u0639\u0627\u062a \u06a9\u0627\u0631\u0628\u0631 \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0628\u0647\u200c\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc \u0634\u062f.',
    profileSavedAvErr: '\u0645\u0634\u062e\u0635\u0627\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f\u060c \u0627\u0645\u0627 \u0630\u062e\u06cc\u0631\u0647 \u0639\u06a9\u0633 \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f: ',
    userCreatedAvErr: '\u06a9\u0627\u0631\u0628\u0631 \u0633\u0627\u062e\u062a\u0647 \u0634\u062f\u060c \u0627\u0645\u0627 \u0622\u067e\u0644\u0648\u062f \u0639\u06a9\u0633 \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f: ',
    errSize: '\u062d\u062c\u0645 \u0639\u06a9\u0633 \u0646\u0628\u0627\u06cc\u062f \u0628\u06cc\u0634\u062a\u0631 \u0627\u0632 \u06f2 \u0645\u06af\u0627\u0628\u0627\u06cc\u062a \u0628\u0627\u0634\u062f.',
    errType: '\u0641\u0642\u0637 \u0641\u0631\u0645\u062a\u200c\u0647\u0627\u06cc PNG\u060c JPG \u06cc\u0627 WebP \u0645\u062c\u0627\u0632 \u0647\u0633\u062a\u0646\u062f.',
    errConn: '\u062e\u0637\u0627 \u062f\u0631 \u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u0631.',
    errPwShort: '\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u062c\u062f\u06cc\u062f \u0628\u0627\u06cc\u062f \u062d\u062f\u0627\u0642\u0644 \u06f8 \u0646\u0648\u06cc\u0633\u0647 \u0628\u0627\u0634\u062f.',
    errPwCur: '\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0641\u0639\u0644\u06cc \u0631\u0627 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f.',
    errNameReq: '\u0646\u0627\u0645 \u0648 \u0646\u0627\u0645 \u062e\u0627\u0646\u0648\u0627\u062f\u06af\u06cc \u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u062e\u0627\u0644\u06cc \u0628\u0627\u0634\u062f.',
    scopedBadge: '\u0645\u062d\u062f\u0648\u062f \u0628\u0647 \u062e\u0637\u0627\u0628\u0647 \u0648 \u067e\u0631\u0686\u0645\u062f\u0627\u0631\u0627\u0646',
    showPw: '\u0646\u0645\u0627\u06cc\u0634 / \u067e\u0646\u0647\u0627\u0646 \u06a9\u0631\u062f\u0646 \u0631\u0645\u0632',
    readOnlyJob: '\u062a\u063a\u06cc\u06cc\u0631 \u0633\u0645\u062a \u0633\u0627\u0632\u0645\u0627\u0646\u06cc \u0641\u0642\u0637 \u062a\u0648\u0633\u0637 \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0627\u0646\u062c\u0627\u0645 \u0645\u06cc\u200c\u0634\u0648\u062f.',
    youSuffix: '(\u062d\u0633\u0627\u0628 \u0634\u0645\u0627)'
  };

  var ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    chevDown: '<path d="m6 9 6 6 6-6"/>',
    layers: '<path d="m12 2 10 5-10 5-10-5 10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>'
  };

  function svgEl(name, size) {
    var sz = size || 16;
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(sz));
    s.setAttribute('height', String(sz));
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.9');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  var _ftipEl = null, _ftipTarget = null;
  function getFloatTip() {
    if (_ftipEl && _ftipEl.parentElement) return _ftipEl;
    _ftipEl = document.createElement('div');
    _ftipEl.id = 'eh-web-float-tip';
    document.body.appendChild(_ftipEl);
    return _ftipEl;
  }
  function hideFloatTip() {
    _ftipTarget = null;
    if (_ftipEl) _ftipEl.classList.remove('is-show');
  }
  function showFloatTip(target) {
    var txt = target && target.getAttribute('data-eh-ftip');
    if (!txt) { hideFloatTip(); return; }
    var tip = getFloatTip();
    _ftipTarget = target;
    tip.textContent = txt;
    tip.classList.add('is-show');
    var r = target.getBoundingClientRect();
    var tr = tip.getBoundingClientRect();
    var top = r.bottom + 8;
    if (top + tr.height > window.innerHeight - 8) top = Math.max(8, r.top - tr.height - 8);
    var left = Math.max(8, Math.min(window.innerWidth - tr.width - 8, r.left + (r.width - tr.width) / 2));
    tip.style.top = Math.round(top) + 'px';
    tip.style.left = Math.round(left) + 'px';
  }
  function ensureTipListeners() {
    if (window.__ehFloatTipBound) return;
    window.__ehFloatTipBound = true;
    document.addEventListener('pointerover', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-eh-ftip]') : null;
      if (t) showFloatTip(t);
    }, true);
    document.addEventListener('pointerout', function (e) {
      if (!_ftipTarget) return;
      var to = e.relatedTarget;
      if (!to || !_ftipTarget.contains(to)) hideFloatTip();
    }, true);
    document.addEventListener('pointerdown', hideFloatTip, true);
    window.addEventListener('scroll', hideFloatTip, true);
    window.addEventListener('resize', hideFloatTip);
  }

  function safeName(u) {
    var raw = ((u && u.display_name) || '').trim();
    if (!raw || /^[?\u061F\uFFFD\s]+$/.test(raw)) return (u && u.username) || T.userFallback;
    return raw;
  }
  function safeTitle(u) {
    var jt = ((u && u.job_title) || '').trim();
    return jt || (u && (u.role_label || u.role)) || '';
  }
  function makeAvatarEl(u, sizeClass, previewUrl) {
    var wrap = document.createElement('span');
    wrap.className = 'eh-ub-avatar ' + (sizeClass || '');
    var src = previewUrl !== undefined ? previewUrl : ((u && u.has_avatar && u.avatar_url) ? u.avatar_url : '');
    if (src) {
      var img = document.createElement('img');
      img.src = src; img.alt = ''; img.decoding = 'async';
      img.onerror = function () { wrap.textContent = (safeName(u) || 'U').charAt(0); };
      wrap.appendChild(img);
    } else {
      wrap.textContent = (safeName(u) || 'U').charAt(0);
    }
    return wrap;
  }
  function mkEl(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }
  function mkBtn(cls, iconName, text, size) {
    var b = mkEl('button', cls); b.type = 'button';
    if (iconName) b.appendChild(svgEl(iconName, size || 14));
    if (text) b.appendChild(mkEl('span', '', text));
    return b;
  }

  var _openCselClose = null;
  var _cselClosedAt = 0;
  function closeAnyCustomSelect() {
    if (_openCselClose) {
      var fn = _openCselClose;
      _openCselClose = null;
      fn();
    }
  }
  function mkCustomSelect(items, initialValue, disabled) {
    var opts = (items || []).slice();
    var curVal = '';
    var isOpen = false;
    var activeIdx = -1;
    var listeners = [];
    var menuEl = null;

    var wrap = mkEl('div', 'eh-csel');
    var trigger = mkEl('button', 'eh-acc-inp eh-csel-btn');
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    var labelEl = mkEl('span', 'eh-csel-lbl');
    var chevEl = mkEl('span', 'eh-csel-chev');
    chevEl.appendChild(svgEl('chevDown', 15));
    trigger.appendChild(labelEl);
    trigger.appendChild(chevEl);
    wrap.appendChild(trigger);

    function findIdx(val) {
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].id === val) return i;
      }
      return opts.length ? 0 : -1;
    }
    function syncLabel() {
      var idx = findIdx(curVal);
      if (idx >= 0) {
        curVal = opts[idx].id;
        labelEl.textContent = opts[idx].label;
      } else {
        labelEl.textContent = '';
      }
      trigger.disabled = !!disabled;
      wrap.classList.toggle('is-disabled', !!disabled);
    }
    function emitChange() {
      listeners.forEach(function (fn) { try { fn(); } catch (_) {} });
    }
    function highlightOpt(idx) {
      activeIdx = idx;
      if (!menuEl) return;
      var nodes = menuEl.querySelectorAll('.eh-csel-opt');
      for (var i = 0; i < nodes.length; i++) {
        var on = (i === idx);
        nodes[i].classList.toggle('is-active', on);
        if (on && nodes[i].scrollIntoView) nodes[i].scrollIntoView({ block: 'nearest' });
      }
    }
    function selectIdx(idx) {
      if (idx < 0 || idx >= opts.length) return;
      var nextVal = opts[idx].id;
      var changed = (nextVal !== curVal);
      curVal = nextVal;
      syncLabel();
      closeMenu();
      trigger.focus();
      if (changed) emitChange();
    }
    function positionMenu() {
      if (!menuEl) return;
      var r = trigger.getBoundingClientRect();
      var spaceBelow = window.innerHeight - r.bottom - 12;
      var spaceAbove = r.top - 12;
      var maxH = 264;
      menuEl.style.width = Math.round(r.width) + 'px';
      menuEl.style.left = Math.round(r.left) + 'px';
      menuEl.style.maxHeight = maxH + 'px';
      var mh = Math.min(maxH, menuEl.scrollHeight || maxH);
      var openUp = (spaceBelow < mh && spaceAbove > spaceBelow);
      if (openUp) {
        menuEl.style.maxHeight = Math.max(120, Math.min(maxH, spaceAbove)) + 'px';
        menuEl.style.top = 'auto';
        menuEl.style.bottom = Math.round(window.innerHeight - r.top + 6) + 'px';
        menuEl.classList.add('is-up');
      } else {
        menuEl.style.maxHeight = Math.max(120, Math.min(maxH, spaceBelow)) + 'px';
        menuEl.style.bottom = 'auto';
        menuEl.style.top = Math.round(r.bottom + 6) + 'px';
        menuEl.classList.remove('is-up');
      }
    }
    function onDocDown(e) {
      if (wrap.contains(e.target)) return;
      if (menuEl && menuEl.contains(e.target)) return;
      _cselClosedAt = Date.now();
      closeMenu();
    }
    function onScrollResize(e) {
      if (menuEl && e && e.target && menuEl.contains(e.target)) return;
      closeMenu();
    }
    function closeMenu() {
      if (!isOpen) return;
      isOpen = false;
      wrap.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', onDocDown, true);
      window.removeEventListener('scroll', onScrollResize, true);
      window.removeEventListener('resize', onScrollResize);
      if (menuEl) {
        var dead = menuEl;
        menuEl = null;
        dead.classList.remove('is-show');
        setTimeout(function () { if (dead.parentElement) dead.remove(); }, 140);
      }
      if (_openCselClose === closeMenu) _openCselClose = null;
    }
    function openMenu() {
      if (disabled || isOpen || !opts.length) return;
      closeAnyCustomSelect();
      isOpen = true;
      wrap.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      _openCselClose = closeMenu;

      menuEl = mkEl('div', 'eh-csel-menu');
      menuEl.setAttribute('role', 'listbox');
      activeIdx = findIdx(curVal);
      opts.forEach(function (o, idx) {
        var row = mkEl('button', 'eh-csel-opt' + (o.id === curVal ? ' is-selected' : '') + (idx === activeIdx ? ' is-active' : ''));
        row.type = 'button';
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', o.id === curVal ? 'true' : 'false');
        row.appendChild(mkEl('span', 'eh-csel-opt-txt', o.label));
        if (o.id === curVal) {
          var ck = mkEl('span', 'eh-csel-ck');
          ck.appendChild(svgEl('check', 14));
          row.appendChild(ck);
        }
        row.addEventListener('pointerenter', function () { highlightOpt(idx); });
        row.addEventListener('click', function (ev) { ev.stopPropagation(); selectIdx(idx); });
        menuEl.appendChild(row);
      });
      document.body.appendChild(menuEl);
      positionMenu();
      requestAnimationFrame(function () { if (menuEl) menuEl.classList.add('is-show'); });
      document.addEventListener('pointerdown', onDocDown, true);
      window.addEventListener('scroll', onScrollResize, true);
      window.addEventListener('resize', onScrollResize);
    }

    trigger.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (isOpen) closeMenu(); else openMenu();
    });
    trigger.addEventListener('keydown', function (ev) {
      if (disabled) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!isOpen) { openMenu(); return; }
        var step = (ev.key === 'ArrowDown') ? 1 : -1;
        highlightOpt((activeIdx + step + opts.length) % opts.length);
      } else if (ev.key === 'Home' && isOpen) {
        ev.preventDefault(); highlightOpt(0);
      } else if (ev.key === 'End' && isOpen) {
        ev.preventDefault(); highlightOpt(opts.length - 1);
      } else if ((ev.key === 'Enter' || ev.key === ' ') && isOpen) {
        ev.preventDefault(); selectIdx(activeIdx >= 0 ? activeIdx : 0);
      } else if (ev.key === 'Escape' && isOpen) {
        ev.preventDefault(); ev.stopPropagation(); closeMenu();
      }
    });

    curVal = (initialValue !== undefined && initialValue !== null) ? initialValue : (opts[0] ? opts[0].id : '');
    syncLabel();

    return {
      el: wrap,
      get value() { return curVal; },
      set value(v) { curVal = v; syncLabel(); },
      addEventListener: function (ev, fn) { if (ev === 'change' && typeof fn === 'function') listeners.push(fn); },
      close: closeMenu
    };
  }

  function mkField(labelText, controlEl) {
    var wrap = mkEl('label', 'eh-acc-field');
    wrap.appendChild(mkEl('span', 'eh-acc-lbl', labelText));
    wrap.appendChild(controlEl);
    return wrap;
  }
  function mkPasswordField(labelText, autocompleteVal, onInputCb) {
    var wrap = mkEl('div', 'eh-acc-inp-wrap');
    var inp = mkEl('input', 'eh-acc-inp has-eye');
    inp.type = 'password'; inp.dir = 'ltr'; inp.autocomplete = autocompleteVal || 'new-password';
    var eye = mkEl('button', 'eh-acc-eye');
    eye.type = 'button'; eye.setAttribute('data-eh-ftip', T.showPw); eye.appendChild(svgEl('eye', 15));
    eye.onclick = function (ev) {
      ev.preventDefault();
      var show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      eye.innerHTML = ''; eye.appendChild(svgEl(show ? 'eyeOff' : 'eye', 15));
    };
    if (onInputCb) inp.addEventListener('input', onInputCb);
    wrap.appendChild(inp); wrap.appendChild(eye);
    return { field: mkField(labelText, wrap), input: inp };
  }
  function safeFetchJson(url, opts) {
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (tx) {
        try {
          var p = JSON.parse(tx);
          if (p && typeof p === 'object') {
            if (!p.error && !r.ok) p.error = T.errConn + ' (HTTP ' + r.status + ')';
            return p;
          }
          return { ok: r.ok, data: p };
        } catch (_) {
          return { ok: false, error: T.errConn + ' (HTTP ' + r.status + ')' };
        }
      });
    });
  }

  var _usersCache = null, _usersInFlight = null;
  function fetchUsersCached(force) {
    if (!force && _usersCache && (Date.now() - _usersCache.ts < 60000)) return Promise.resolve(_usersCache);
    if (_usersInFlight && !force) return _usersInFlight;
    var p = safeFetchJson('/api/admin/users', { credentials: 'same-origin' }).then(function (d) {
      if (_usersInFlight === p) _usersInFlight = null;
      if (d && d.ok) { _usersCache = { ok: true, users: d.users || [], roles: d.roles || [], ts: Date.now() }; return _usersCache; }
      return d || { ok: false, error: T.errConn };
    }).catch(function () {
      if (_usersInFlight === p) _usersInFlight = null;
      return { ok: false, error: T.errConn };
    });
    _usersInFlight = p;
    return p;
  }

  function showStatus(el, msg, isErr) {
    el.textContent = msg || '';
    el.className = 'eh-acc-status ' + (msg ? (isErr ? 'is-err' : 'is-ok') : '');
  }
  var _toastTimer = null;
  function showToast(msg, isErr) {
    var t = document.getElementById('eh-acc-toast'); if (t) t.remove();
    t = mkEl('div', 'eh-acc-toast ' + (isErr ? 'is-err' : 'is-ok')); t.id = 'eh-acc-toast';
    t.appendChild(svgEl(isErr ? 'alert' : 'check', 16)); t.appendChild(mkEl('span', '', msg));
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-show'); });
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () {
      t.classList.remove('is-show');
      setTimeout(function () { if (t.parentElement) t.remove(); }, 220);
    }, isErr ? 4000 : 2600);
  }
  function validateAvatarFile(file) {
    if (!file) return T.errType;
    if (['image/png', 'image/jpeg', 'image/webp'].indexOf(file.type) === -1) return T.errType;
    if (file.size > 2 * 1024 * 1024) return T.errSize;
    return null;
  }
  function uploadAvatarBytes(url, file) {
    return safeFetchJson(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': file.type }, body: file });
  }
  function deleteAvatarBytes(url) {
    return safeFetchJson(url, { method: 'DELETE', credentials: 'same-origin' });
  }
  function buildAvatarPicker(getUser, getPending, setPending, onChange, onError) {
    var row = mkEl('div', 'eh-acc-av-row');
    var picker = mkEl('button', 'eh-acc-av-picker'); picker.type = 'button';
    var holder = mkEl('span');
    var veil = mkEl('span', 'eh-acc-av-veil');
    veil.appendChild(svgEl('camera', 18));
    var veilTxt = mkEl('span', '', T.changePhoto); veil.appendChild(veilTxt);
    picker.appendChild(holder); picker.appendChild(veil);

    var acts = mkEl('div', 'eh-acc-av-acts');
    var btnRow = mkEl('div', 'eh-acc-btn-row');
    var upBtn = mkBtn('eh-acc-btn sm', 'camera', T.uploadPhoto, 13);
    var rmBtn = mkBtn('eh-acc-btn danger sm', 'trash', T.removePhoto, 13);
    var hint = mkEl('div', 'eh-acc-hint', T.photoHint);
    var pendingPill = mkEl('div', 'eh-acc-pending-pill'); pendingPill.style.display = 'none';
    var fileInp = document.createElement('input');
    fileInp.type = 'file'; fileInp.accept = 'image/png,image/jpeg,image/webp'; fileInp.style.display = 'none';

    function renderPreview() {
      var u = getUser(), p = getPending();
      holder.innerHTML = '';
      var previewUrl, hasVisible = false;
      if (p && p.action === 'upload' && p.previewUrl) {
        previewUrl = p.previewUrl; hasVisible = true;
        pendingPill.textContent = T.photoPending; pendingPill.style.display = 'inline-flex';
      } else if (p && p.action === 'delete') {
        previewUrl = ''; hasVisible = false;
        pendingPill.textContent = T.photoRemovePending; pendingPill.style.display = 'inline-flex';
      } else {
        previewUrl = undefined; hasVisible = !!(u && u.has_avatar && u.avatar_url);
        pendingPill.style.display = 'none';
      }
      holder.appendChild(makeAvatarEl(u, 'eh-av-lg', previewUrl));
      rmBtn.style.display = hasVisible ? '' : 'none';
    }
    function acceptFile(f) {
      if (!f) return;
      var err = validateAvatarFile(f); if (err) { onError(err); return; }
      var prev = getPending();
      if (prev && prev.previewUrl) { try { URL.revokeObjectURL(prev.previewUrl); } catch (_) {} }
      setPending({ action: 'upload', file: f, previewUrl: URL.createObjectURL(f) });
      renderPreview(); onChange();
    }
    picker.onclick = function () { fileInp.click(); };
    upBtn.onclick = function () { fileInp.click(); };
    fileInp.onchange = function () { var f = fileInp.files && fileInp.files[0]; fileInp.value = ''; acceptFile(f); };
    rmBtn.onclick = function () {
      var prev = getPending();
      if (prev && prev.previewUrl) { try { URL.revokeObjectURL(prev.previewUrl); } catch (_) {} }
      var u = getUser(); setPending((u && u.has_avatar) ? { action: 'delete' } : null);
      renderPreview(); onChange();
    };
    ['dragenter', 'dragover'].forEach(function (evName) {
      row.addEventListener(evName, function (ev) { ev.preventDefault(); ev.stopPropagation(); row.classList.add('is-dragover'); veilTxt.textContent = T.dropHere; });
    });
    ['dragleave', 'dragend'].forEach(function (evName) {
      row.addEventListener(evName, function (ev) { ev.preventDefault(); if (!row.contains(ev.relatedTarget)) { row.classList.remove('is-dragover'); veilTxt.textContent = T.changePhoto; } });
    });
    row.addEventListener('drop', function (ev) {
      ev.preventDefault(); ev.stopPropagation(); row.classList.remove('is-dragover'); veilTxt.textContent = T.changePhoto;
      acceptFile(ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]);
    });
    btnRow.appendChild(upBtn); btnRow.appendChild(rmBtn);
    acts.appendChild(btnRow); acts.appendChild(hint); acts.appendChild(pendingPill); acts.appendChild(fileInp);
    row.appendChild(picker); row.appendChild(acts);
    renderPreview();
    return { el: row, refresh: renderPreview };
  }

  function mountUserBar(box) {
    var host = document.querySelector('#proTopbar .pro-topbar-left');
    if (host) { if (box.parentElement !== host) host.appendChild(box); return true; }
    if (!box.parentElement && document.body) document.body.appendChild(box);
    return false;
  }
  function renderUserBar(me) {
    ensureTipListeners();
    window.__ehWebUser = me;
    applyRoleVisibility(me);
    var sb = document.getElementById('sidebar');
    if (sb && window.MutationObserver && !sb._ehRbacObs) {
      sb._ehRbacObs = new MutationObserver(function () { applyRoleVisibility(me); });
      sb._ehRbacObs.observe(sb, { childList: true, subtree: true });
    }
    if (me.is_admin || hasPerm(me.permissions, '*')) fetchUsersCached(false);

    var existing = document.getElementById('eh-web-userbar'); if (existing) existing.remove();
    var box = mkEl('div'); box.id = 'eh-web-userbar';

    var profBtn = mkEl('button', 'eh-ub-profile-btn');
    profBtn.type = 'button'; profBtn.setAttribute('data-eh-ftip', T.profileTip);
    profBtn.appendChild(makeAvatarEl(me, 'eh-av-sm'));
    var meta = mkEl('span', 'eh-ub-meta');
    meta.appendChild(mkEl('span', 'eh-ub-name', safeName(me)));
    var ttl = safeTitle(me); if (ttl) meta.appendChild(mkEl('span', 'eh-ub-role', ttl));
    profBtn.appendChild(meta);
    var chev = mkEl('span', 'eh-ub-chev'); chev.appendChild(svgEl('chevDown', 13));
    profBtn.appendChild(chev);
    profBtn.onclick = function () { openAccountModal(me, 'profile'); };
    box.appendChild(profBtn);

    if (hasPerm(me.permissions, 'courses.view')) {
      var lnk = mkEl('a', 'eh-ub-link'); lnk.href = '/taxonomy';
      lnk.appendChild(svgEl('layers', 13)); lnk.appendChild(mkEl('span', '', T.taxonomy));
      box.appendChild(lnk);
    }
    var outBtn = mkBtn('eh-ub-logout', 'logout', T.logout, 13);
    outBtn.onclick = function () {
      fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).then(function () { window.location.href = '/login'; });
    };
    box.appendChild(outBtn);

    if (!mountUserBar(box) && window.MutationObserver && document.body) {
      var obs = new MutationObserver(function () { if (mountUserBar(box)) obs.disconnect(); });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { obs.disconnect(); }, 15000);
    }
  }

  function openAccountModal(me, initialTab) {
    hideFloatTip();
    var old = document.getElementById('eh-web-acc-backdrop'); if (old) old.remove();

    var isAdmin = !!(me.is_admin || hasPerm(me.permissions, '*'));
    var backdrop = mkEl('div'); backdrop.id = 'eh-web-acc-backdrop';
    var card = mkEl('div', 'eh-acc-card'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
    backdrop.appendChild(card);

    var header = mkEl('div', 'eh-acc-header');
    var hRight = mkEl('div', 'eh-acc-head-right');
    var hIcon = mkEl('div', 'eh-acc-head-icon'); hIcon.appendChild(svgEl('shield', 19));
    hRight.appendChild(hIcon);
    var hTxts = mkEl('div');
    hTxts.appendChild(mkEl('div', 'eh-acc-title', T.modalTitle));
    hTxts.appendChild(mkEl('div', 'eh-acc-sub', T.modalSub));
    hRight.appendChild(hTxts); header.appendChild(hRight);

    var hLeft = mkEl('div', 'eh-acc-head-left');
    hLeft.appendChild(mkEl('span', 'eh-acc-kbd', 'ESC'));
    var closeBtn = mkEl('button', 'eh-acc-close');
    closeBtn.type = 'button'; closeBtn.setAttribute('data-eh-ftip', T.close); closeBtn.appendChild(svgEl('close', 16));
    hLeft.appendChild(closeBtn); header.appendChild(hLeft); card.appendChild(header);

    var guard = mkEl('div', 'eh-acc-guard');
    var gMsg = mkEl('div', 'eh-acc-guard-msg'); gMsg.appendChild(svgEl('alert', 16));
    var gTextWrap = mkEl('span');
    gTextWrap.appendChild(mkEl('strong', '', T.unsavedTitle));
    gTextWrap.appendChild(mkEl('span', '', ' ' + T.unsavedDesc));
    gMsg.appendChild(gTextWrap); guard.appendChild(gMsg);
    var gActs = mkEl('div', 'eh-acc-guard-acts');
    var gSaveBtn = mkBtn('eh-acc-btn primary sm', 'save', T.saveAndClose, 13);
    var gDiscBtn = mkBtn('eh-acc-btn danger sm', 'trash', T.discardAndClose, 13);
    var gStayBtn = mkBtn('eh-acc-btn sm', '', T.keepEditing);
    gActs.appendChild(gSaveBtn); gActs.appendChild(gDiscBtn); gActs.appendChild(gStayBtn);
    guard.appendChild(gActs); card.appendChild(guard);

    var shell = mkEl('div', 'eh-acc-shell');
    var nav = mkEl('div', 'eh-acc-nav');
    var navInd = mkEl('div', 'eh-acc-nav-ind'); nav.appendChild(navInd);

    var tProf = mkBtn('eh-acc-tab', 'user', T.tabProfile, 16);
    tProf.appendChild(mkEl('span', 'eh-acc-tab-dot')); nav.appendChild(tProf);
    var tUsers = null;
    if (isAdmin) { tUsers = mkBtn('eh-acc-tab', 'users', T.tabUsers, 16); tUsers.appendChild(mkEl('span', 'eh-acc-tab-dot')); nav.appendChild(tUsers); }

    var mini = mkEl('div', 'eh-acc-nav-mini');
    function refreshMini() {
      mini.innerHTML = ''; mini.appendChild(makeAvatarEl(me, 'eh-av-sm'));
      var mt = mkEl('div', 'eh-acc-nav-mini-txt');
      mt.appendChild(mkEl('div', 'eh-acc-nav-mini-name', safeName(me)));
      mt.appendChild(mkEl('div', 'eh-acc-nav-mini-sub', safeTitle(me)));
      mini.appendChild(mt);
    }
    refreshMini(); nav.appendChild(mini);

    var body = mkEl('div', 'eh-acc-body');
    shell.appendChild(nav); shell.appendChild(body); card.appendChild(shell);

    var activeTabName = '', pendingProceed = null, isClosing = false;
    var panes = {};
    function syncMe(updated) {
      me = updated; refreshMini(); renderUserBar(updated);
      if (panes.users && panes.users.refreshIfClean) panes.users.refreshIfClean();
    }
    function updateDirtyDots() {
      tProf.classList.toggle('is-dirty', !!(panes.profile && panes.profile.isDirty()));
      if (tUsers) tUsers.classList.toggle('is-dirty', !!(panes.users && panes.users.isDirty()));
      var cur = panes[activeTabName];
      if (!cur || !cur.isDirty()) guard.classList.remove('is-open');
    }
    panes.profile = renderProfilePane(body, function () { return me; }, syncMe, updateDirtyDots);
    if (isAdmin) panes.users = renderUsersPane(body, function () { return me; }, syncMe, updateDirtyDots);

    function moveInd(btn, instant) {
      if (!btn) return;
      if (instant) navInd.style.transition = 'none';
      navInd.style.height = btn.offsetHeight + 'px';
      navInd.style.transform = 'translateY(' + btn.offsetTop + 'px)';
      if (instant) { void navInd.offsetHeight; navInd.style.transition = ''; }
    }
    function triggerShake() { card.classList.remove('is-shaking'); void card.offsetWidth; card.classList.add('is-shaking'); }
    function askOrRun(proceedFn) {
      var cur = panes[activeTabName];
      if (cur && cur.isDirty()) { pendingProceed = proceedFn; guard.classList.add('is-open'); triggerShake(); return; }
      proceedFn();
    }
    gStayBtn.onclick = function () { pendingProceed = null; guard.classList.remove('is-open'); };
    gDiscBtn.onclick = function () {
      var fn = pendingProceed; pendingProceed = null; guard.classList.remove('is-open');
      var cur = panes[activeTabName]; if (cur && cur.revert) cur.revert();
      if (fn) fn();
    };
    gSaveBtn.onclick = function () {
      var fn = pendingProceed; var cur = panes[activeTabName];
      if (!cur || !cur.save) { guard.classList.remove('is-open'); if (fn) fn(); return; }
      cur.save(function (ok) { if (ok) { pendingProceed = null; guard.classList.remove('is-open'); if (fn) fn(); } });
    };

    function doClose() {
      if (isClosing) return; isClosing = true; hideFloatTip();
      Object.keys(panes).forEach(function (k) { if (panes[k] && panes[k].dispose) panes[k].dispose(); });
      document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', onResize);
      backdrop.classList.add('is-closing');
      setTimeout(function () { if (backdrop.parentElement) backdrop.remove(); }, 150);
    }
    var pressedOnBackdrop = false, releasedOnBackdrop = false;
    backdrop.addEventListener('pointerdown', function (e) { if (Date.now() - _cselClosedAt < 80) { pressedOnBackdrop = false; releasedOnBackdrop = false; return; } pressedOnBackdrop = (e.target === backdrop); releasedOnBackdrop = false; });
    backdrop.addEventListener('pointerup', function (e) { releasedOnBackdrop = (e.target === backdrop); });
    backdrop.addEventListener('pointercancel', function () { pressedOnBackdrop = false; releasedOnBackdrop = false; });
    backdrop.addEventListener('click', function (e) {
      var shouldClose = pressedOnBackdrop && releasedOnBackdrop && (e.target === backdrop);
      pressedOnBackdrop = false; releasedOnBackdrop = false;
      if (shouldClose) askOrRun(doClose);
    });
    function onKey(e) { if (e.key === 'Escape') { if (_openCselClose) { e.preventDefault(); e.stopPropagation(); closeAnyCustomSelect(); return; } e.preventDefault(); e.stopPropagation(); askOrRun(doClose); } }
    function onResize() { moveInd(activeTabName === 'users' && tUsers ? tUsers : tProf, true); }
    closeBtn.onclick = function () { askOrRun(doClose); };
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);

    function setTab(name, instant) {
      if (activeTabName === name) return;
      var switchFn = function () {
        activeTabName = name;
        tProf.classList.toggle('active', name === 'profile');
        if (tUsers) tUsers.classList.toggle('active', name === 'users');
        panes.profile.el.classList.toggle('is-active', name === 'profile');
        if (panes.users) panes.users.el.classList.toggle('is-active', name === 'users');
        guard.classList.remove('is-open'); body.scrollTop = 0;
        moveInd(name === 'users' && tUsers ? tUsers : tProf, !!instant);
        if (name === 'users' && panes.users && panes.users.onShown) panes.users.onShown();
      };
      if (activeTabName) askOrRun(switchFn); else switchFn();
    }
    tProf.onclick = function () { setTab('profile', false); };
    if (tUsers) tUsers.onclick = function () { setTab('users', false); };

    document.body.appendChild(backdrop);
    setTab(initialTab === 'users' && isAdmin ? 'users' : 'profile', true);
  }

  function renderProfilePane(container, getMe, onUserChanged, onDirtyChange) {
    var me = getMe();
    var isAdmin = !!(me.is_admin || hasPerm(me.permissions, '*'));
    var pendingAvatar = null, isSaving = false;
    var pane = mkEl('div', 'eh-acc-pane');

    var sec1 = mkEl('div', 'eh-acc-sec');
    var s1Head = mkEl('div', 'eh-acc-sec-head');
    var s1Title = mkEl('div', 'eh-acc-sec-title');
    s1Title.appendChild(svgEl('user', 16)); s1Title.appendChild(mkEl('span', '', T.tabProfile));
    s1Head.appendChild(s1Title);
    var dirtyPill = mkEl('span', 'eh-acc-dirty-pill', T.unsavedBadge);
    s1Head.appendChild(dirtyPill); sec1.appendChild(s1Head);

    var status1 = mkEl('div', 'eh-acc-status');
    var avPicker = buildAvatarPicker(
      function () { return me; },
      function () { return pendingAvatar; },
      function (v) { pendingAvatar = v; },
      syncDirty,
      function (err) { showStatus(status1, err, true); showToast(err, true); }
    );
    sec1.appendChild(avPicker.el);

    var grid = mkEl('div', 'eh-acc-grid2');
    var nameInp = mkEl('input', 'eh-acc-inp');
    nameInp.type = 'text'; nameInp.autocomplete = 'off'; nameInp.value = me.display_name || ''; nameInp.placeholder = T.phName;
    grid.appendChild(mkField(T.lblDisplayName, nameInp));
    var jobInp = mkEl('input', 'eh-acc-inp');
    jobInp.type = 'text'; jobInp.autocomplete = 'off'; jobInp.value = me.job_title || ''; jobInp.placeholder = T.phJob; jobInp.disabled = !isAdmin;
    var jobField = mkField(T.lblJobTitle, jobInp);
    if (!isAdmin) jobField.appendChild(mkEl('div', 'eh-acc-hint', T.readOnlyJob));
    grid.appendChild(jobField); sec1.appendChild(grid);

    var roleLine = mkEl('div', 'eh-acc-ro-line');
    roleLine.appendChild(mkEl('span', 'eh-acc-lbl', T.lblRole + ':'));
    roleLine.appendChild(mkEl('span', 'eh-acc-role-pill', me.role_label || me.role));
    if (me.role === 'speech_flag') roleLine.appendChild(mkEl('span', 'eh-acc-scope-pill', T.scopedBadge));
    sec1.appendChild(roleLine);

    var actBar = mkEl('div', 'eh-acc-action-bar'); actBar.appendChild(status1);
    var actBtns = mkEl('div', 'eh-acc-btn-row');
    var revertBtn = mkBtn('eh-acc-btn ghost', 'undo', T.revert, 13);
    var saveBtn = mkBtn('eh-acc-btn primary', 'save', T.saveProfile, 14);
    actBtns.appendChild(revertBtn); actBtns.appendChild(saveBtn);
    actBar.appendChild(actBtns); sec1.appendChild(actBar); pane.appendChild(sec1);

    var sec2 = mkEl('div', 'eh-acc-sec');
    var s2Title = mkEl('div', 'eh-acc-sec-title');
    s2Title.appendChild(svgEl('key', 16)); s2Title.appendChild(mkEl('span', '', T.pwSection));
    sec2.appendChild(s2Title); sec2.appendChild(mkEl('div', 'eh-acc-sec-desc', T.pwHint));
    var status2 = mkEl('div', 'eh-acc-status');
    var pwGrid = mkEl('div', 'eh-acc-grid2');
    var curPwObj = mkPasswordField(T.lblCurPw, 'current-password');
    var newPwWrap = mkEl('div');
    var pwFill = mkEl('div', 'eh-acc-pw-fill');
    var pwMeter = mkEl('div', 'eh-acc-pw-bar'); pwMeter.appendChild(pwFill);
    var newPwObj = mkPasswordField(T.lblNewPw + ' (' + T.pwLenHint + ')', 'new-password', function () {
      var len = newPwObj.input.value.length;
      pwFill.style.width = Math.min(100, Math.round((len / 12) * 100)) + '%';
      pwFill.style.background = len < 8 ? 'var(--eh-err)' : (len < 12 ? 'var(--eh-warn)' : 'var(--eh-ok)');
    });
    newPwWrap.appendChild(newPwObj.field); newPwWrap.appendChild(pwMeter);
    pwGrid.appendChild(curPwObj.field); pwGrid.appendChild(newPwWrap); sec2.appendChild(pwGrid);

    var pwBar = mkEl('div', 'eh-acc-action-bar'); pwBar.appendChild(status2);
    var pwBtn = mkBtn('eh-acc-btn', 'key', T.btnChangePw, 14);
    pwBtn.onclick = function () {
      if (!curPwObj.input.value) { showStatus(status2, T.errPwCur, true); return; }
      if (newPwObj.input.value.length < 8) { showStatus(status2, T.errPwShort, true); return; }
      pwBtn.disabled = true;
      safeFetchJson('/api/me/password', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current_password: curPwObj.input.value, new_password: newPwObj.input.value })
      }).then(function (d) {
        pwBtn.disabled = false;
        if (d && d.ok) { curPwObj.input.value = ''; newPwObj.input.value = ''; pwFill.style.width = '0%'; showStatus(status2, T.pwOk, false); showToast(T.pwOk, false); }
        else { showStatus(status2, (d && d.error) || T.errConn, true); showToast((d && d.error) || T.errConn, true); }
      }).catch(function () { pwBtn.disabled = false; showStatus(status2, T.errConn, true); });
    };
    pwBar.appendChild(pwBtn); sec2.appendChild(pwBar); pane.appendChild(sec2); container.appendChild(pane);

    function textDirty() {
      return (nameInp.value.trim() !== (me.display_name || '').trim()) || (isAdmin && jobInp.value.trim() !== (me.job_title || '').trim());
    }
    function isDirty() { return textDirty() || !!pendingAvatar; }
    function syncDirty() {
      var dirty = isDirty(); dirtyPill.classList.toggle('is-on', dirty);
      saveBtn.disabled = !dirty || isSaving; revertBtn.style.display = dirty ? '' : 'none';
      if (onDirtyChange) onDirtyChange();
    }
    function cleanupPreview() {
      if (pendingAvatar && pendingAvatar.previewUrl) { try { URL.revokeObjectURL(pendingAvatar.previewUrl); } catch (_) {} }
      pendingAvatar = null;
    }
    function revert() {
      cleanupPreview(); nameInp.value = me.display_name || ''; jobInp.value = me.job_title || '';
      avPicker.refresh(); showStatus(status1, '', false); syncDirty();
    }
    function setBusy(busy) {
      isSaving = busy; saveBtn.disabled = busy || !isDirty(); saveBtn.innerHTML = '';
      if (busy) { saveBtn.appendChild(mkEl('span', 'eh-acc-spinner')); saveBtn.appendChild(mkEl('span', '', T.saving)); }
      else { saveBtn.appendChild(svgEl('save', 14)); saveBtn.appendChild(mkEl('span', '', T.saveProfile)); }
    }
    nameInp.addEventListener('input', function () { showStatus(status1, '', false); syncDirty(); });
    jobInp.addEventListener('input', function () { showStatus(status1, '', false); syncDirty(); });
    revertBtn.onclick = revert;

    function doSave(doneCb) {
      if (!isDirty()) { if (doneCb) doneCb(true); return; }
      if (!nameInp.value.trim()) { showStatus(status1, T.errNameReq, true); showToast(T.errNameReq, true); nameInp.focus(); if (doneCb) doneCb(false); return; }
      setBusy(true);
      var avAction = pendingAvatar;
      var stepText = textDirty()
        ? safeFetchJson('/api/me/profile', {
            method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(isAdmin ? { display_name: nameInp.value.trim(), job_title: jobInp.value.trim() } : { display_name: nameInp.value.trim() })
          })
        : Promise.resolve(me);
      stepText.then(function (dText) {
        if (!dText || !dText.ok) {
          setBusy(false); var err1 = (dText && dText.error) || T.errConn;
          showStatus(status1, err1, true); showToast(err1, true); if (doneCb) doneCb(false); return;
        }
        me = dText;
        if (!avAction) {
          setBusy(false); _usersCache = null; nameInp.value = me.display_name || ''; jobInp.value = me.job_title || '';
          onUserChanged(me); syncDirty(); showStatus(status1, T.savedOk, false); showToast(T.savedOk, false); if (doneCb) doneCb(true); return;
        }
        var pAv = avAction.action === 'upload' ? uploadAvatarBytes('/api/me/avatar', avAction.file) : deleteAvatarBytes('/api/me/avatar');
        pAv.then(function (dAv) {
          setBusy(false);
          if (!dAv || !dAv.ok) {
            var err2 = T.profileSavedAvErr + ((dAv && dAv.error) || T.errConn);
            showStatus(status1, err2, true); showToast(err2, true); onUserChanged(me); syncDirty(); if (doneCb) doneCb(false); return;
          }
          cleanupPreview(); me = dAv; _usersCache = null;
          nameInp.value = me.display_name || ''; jobInp.value = me.job_title || '';
          avPicker.refresh(); onUserChanged(me); syncDirty();
          showStatus(status1, T.savedOk, false); showToast(T.savedOk, false); if (doneCb) doneCb(true);
        }).catch(function () { setBusy(false); showStatus(status1, T.errConn, true); if (doneCb) doneCb(false); });
      }).catch(function () { setBusy(false); showStatus(status1, T.errConn, true); if (doneCb) doneCb(false); });
    }
    saveBtn.onclick = function () { doSave(); };
    syncDirty();
    return { el: pane, isDirty: isDirty, save: doSave, revert: revert, dispose: cleanupPreview };
  }

  function renderUsersPane(container, getCurrentMe, onSelfChanged, onDirtyChange) {
    var pane = mkEl('div', 'eh-acc-pane');
    var status = mkEl('div', 'eh-acc-status');

    var topBar = mkEl('div', 'eh-acc-users-top');
    var addBtn = mkBtn('eh-acc-btn primary', 'plus', T.btnNewUser, 14);
    var searchWrap = mkEl('div', 'eh-acc-search-wrap'); searchWrap.appendChild(svgEl('search', 15));
    var searchInp = mkEl('input', 'eh-acc-inp'); searchInp.type = 'search'; searchInp.autocomplete = 'off'; searchInp.placeholder = T.phSearch;
    searchWrap.appendChild(searchInp);
    var countPill = mkEl('span', 'eh-acc-count-pill', '...');
    topBar.appendChild(addBtn); topBar.appendChild(searchWrap); topBar.appendChild(countPill); pane.appendChild(topBar);

    var formBox = mkEl('div', 'eh-acc-sec'); formBox.style.display = 'none'; pane.appendChild(formBox);
    var listBox = mkEl('div', 'eh-acc-users-list'); pane.appendChild(listBox);
    pane.appendChild(status); container.appendChild(pane);

    var rolesCache = (_usersCache && _usersCache.roles) || [];
    var usersCache = (_usersCache && _usersCache.users) || [];
    var hasLoadedOnce = !!_usersCache;
    var editingId = null, activeForm = null;

    function clearForm() {
      if (activeForm && activeForm.dispose) activeForm.dispose();
      activeForm = null; editingId = null; formBox.style.display = 'none'; formBox.innerHTML = '';
      renderList(); if (onDirtyChange) onDirtyChange();
    }
    function openForm(u) {
      var targetId = u ? u.id : 'new';
      if (activeForm && activeForm.isDirty() && editingId !== targetId) { showStatus(status, T.unsavedTitle, true); showToast(T.unsavedTitle, true); return; }
      if (activeForm && activeForm.dispose) activeForm.dispose();
      editingId = targetId; renderList();

      var currentMe = getCurrentMe(), isSelf = !!(u && u.id === currentMe.id);
      var pendingAvatar = null, isSaving = false;

      formBox.innerHTML = ''; formBox.style.display = '';
      var fHead = mkEl('div', 'eh-acc-sec-head');
      var fTitle = mkEl('div', 'eh-acc-sec-title');
      fTitle.appendChild(svgEl(u ? 'edit' : 'plus', 15));
      fTitle.appendChild(mkEl('span', '', (u ? T.formEditTitle : T.formNewTitle) + (isSelf ? ' ' + T.youSuffix : '')));
      fHead.appendChild(fTitle);
      var dirtyPill = mkEl('span', 'eh-acc-dirty-pill', T.unsavedBadge);
      fHead.appendChild(dirtyPill); formBox.appendChild(fHead);

      var fStatus = mkEl('div', 'eh-acc-status');
      var userInp = mkEl('input', 'eh-acc-inp'); userInp.type = 'text'; userInp.dir = 'ltr'; userInp.autocomplete = 'off'; userInp.placeholder = 'mahdavi';
      if (u) { userInp.value = u.username; userInp.disabled = true; }
      var nameInp = mkEl('input', 'eh-acc-inp'); nameInp.type = 'text'; nameInp.autocomplete = 'off'; nameInp.placeholder = T.phName; nameInp.value = u ? (u.display_name || '') : '';
      var jobInp = mkEl('input', 'eh-acc-inp'); jobInp.type = 'text'; jobInp.autocomplete = 'off'; jobInp.placeholder = T.phJob; jobInp.value = u ? (u.job_title || '') : '';
      var roleSel = mkCustomSelect(rolesCache, u ? u.role : (rolesCache[0] && rolesCache[0].id), isSelf);
      var pwObj = mkPasswordField(u ? T.lblResetPw : T.lblInitPw, 'new-password', function () { syncDirty(); });

      var avPicker = buildAvatarPicker(
        function () { return u || { username: (userInp && userInp.value) || 'U', display_name: (nameInp && nameInp.value) || 'U', has_avatar: false }; },
        function () { return pendingAvatar; },
        function (v) { pendingAvatar = v; },
        function () { syncDirty(); },
        function (err) { showStatus(fStatus, err, true); showToast(err, true); }
      );
      formBox.appendChild(avPicker.el);

      var grid = mkEl('div', 'eh-acc-grid2');
      grid.appendChild(mkField(T.lblUsername, userInp)); grid.appendChild(mkField(T.lblDisplayName, nameInp));
      grid.appendChild(mkField(T.lblJobTitle, jobInp)); grid.appendChild(mkField(T.lblRole, roleSel.el));
      formBox.appendChild(grid); formBox.appendChild(pwObj.field);

      var actChk = null;
      if (u) {
        var swLabel = mkEl('label', 'eh-acc-switch-row');
        actChk = document.createElement('input'); actChk.type = 'checkbox'; actChk.checked = !!u.active; actChk.disabled = isSelf;
        swLabel.appendChild(actChk); swLabel.appendChild(mkEl('span', 'eh-acc-switch'));
        var swTxt = mkEl('span', '', T.lblStatus + ': ' + (u.active ? T.active : T.inactive));
        swLabel.appendChild(swTxt);
        actChk.addEventListener('change', function () { swTxt.textContent = T.lblStatus + ': ' + (actChk.checked ? T.active : T.inactive); syncDirty(); });
        formBox.appendChild(swLabel);
      }

      var actBar = mkEl('div', 'eh-acc-action-bar'); actBar.appendChild(fStatus);
      var bRow = mkEl('div', 'eh-acc-btn-row');
      var cancelB = mkBtn('eh-acc-btn ghost', 'close', T.btnCancel, 13);
      var saveB = mkBtn('eh-acc-btn primary', 'save', u ? T.btnSaveUser : T.btnCreateUser, 14);
      bRow.appendChild(cancelB); bRow.appendChild(saveB); actBar.appendChild(bRow); formBox.appendChild(actBar);

      function textChanged() {
        if (!u) return !!(userInp.value.trim() || nameInp.value.trim() || jobInp.value.trim() || pwObj.input.value);
        return (
          nameInp.value.trim() !== (u.display_name || '').trim() ||
          jobInp.value.trim() !== (u.job_title || '').trim() ||
          roleSel.value !== u.role || (actChk && actChk.checked !== !!u.active) || !!pwObj.input.value
        );
      }
      function formDirty() { return textChanged() || !!pendingAvatar; }
      function syncDirty() { var dirty = formDirty(); dirtyPill.classList.toggle('is-on', dirty); if (saveB) saveB.disabled = isSaving || (u ? !dirty : false); if (onDirtyChange) onDirtyChange(); }
      function cleanup() { if (pendingAvatar && pendingAvatar.previewUrl) { try { URL.revokeObjectURL(pendingAvatar.previewUrl); } catch (_) {} } pendingAvatar = null; if (roleSel && roleSel.close) roleSel.close(); }
      function setBusy(busy) {
        isSaving = busy; saveB.disabled = busy || (u ? !formDirty() : false); saveB.innerHTML = '';
        if (busy) { saveB.appendChild(mkEl('span', 'eh-acc-spinner')); saveB.appendChild(mkEl('span', '', T.saving)); }
        else { saveB.appendChild(svgEl('save', 14)); saveB.appendChild(mkEl('span', '', u ? T.btnSaveUser : T.btnCreateUser)); }
      }
      [userInp, nameInp, jobInp].forEach(function (inp) {
        inp.addEventListener('input', function () { showStatus(fStatus, '', false); if (!u && !pendingAvatar) avPicker.refresh(); syncDirty(); });
      });
      roleSel.addEventListener('change', syncDirty);
      cancelB.onclick = clearForm;

      function doSaveForm(doneCb) {
        if (!u && !userInp.value.trim()) { showStatus(fStatus, '\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u062e\u0627\u0644\u06cc \u0628\u0627\u0634\u062f.', true); userInp.focus(); if (doneCb) doneCb(false); return; }
        if (!nameInp.value.trim()) { showStatus(fStatus, T.errNameReq, true); nameInp.focus(); if (doneCb) doneCb(false); return; }
        if ((!u && pwObj.input.value.length < 8) || (u && pwObj.input.value && pwObj.input.value.length < 8)) { showStatus(fStatus, T.errPwShort, true); pwObj.input.focus(); if (doneCb) doneCb(false); return; }
        if (u && !formDirty()) { if (doneCb) doneCb(true); return; }
        setBusy(true);
        var avAction = pendingAvatar;
        var userReq = (!u || textChanged())
          ? safeFetchJson(u ? ('/api/admin/users/' + u.id) : '/api/admin/users', {
              method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify((function () {
                var p = { display_name: nameInp.value.trim(), job_title: jobInp.value.trim(), role: roleSel.value };
                if (!u) p.username = userInp.value.trim();
                if (pwObj.input.value) p.password = pwObj.input.value;
                if (actChk) p.active = actChk.checked;
                return p;
              })())
            })
          : Promise.resolve({ ok: true, user: u });
        userReq.then(function (d) {
          if (!d || !d.ok) { setBusy(false); var err = (d && d.error) || T.errConn; showStatus(fStatus, err, true); showToast(err, true); if (doneCb) doneCb(false); return; }
          var targetUid = (d.user || u).id;
          function finish(msg, isWarn) {
            setBusy(false); cleanup(); _usersCache = null;
            if (targetUid === getCurrentMe().id) {
              safeFetchJson('/api/me', { credentials: 'same-origin' }).then(function (fresh) { if (fresh && fresh.ok) onSelfChanged(fresh); });
            }
            clearForm(); loadUsers(true); showStatus(status, msg, !!isWarn); showToast(msg, !!isWarn);
            if (doneCb) doneCb(!isWarn);
          }
          if (!avAction) { finish(u ? T.userUpdated : T.userCreated, false); return; }
          var avReq = avAction.action === 'upload'
            ? uploadAvatarBytes('/api/admin/users/' + targetUid + '/avatar', avAction.file)
            : deleteAvatarBytes('/api/admin/users/' + targetUid + '/avatar');
          avReq.then(function (dAv) {
            if (!dAv || !dAv.ok) { finish((u ? T.profileSavedAvErr : T.userCreatedAvErr) + ((dAv && dAv.error) || T.errConn), true); return; }
            finish(u ? T.userUpdated : T.userCreated, false);
          }).catch(function () { finish(T.errConn, true); });
        }).catch(function () { setBusy(false); showStatus(fStatus, T.errConn, true); if (doneCb) doneCb(false); });
      }
      saveB.onclick = function () { doSaveForm(); };
      activeForm = { isDirty: formDirty, save: doSaveForm, revert: clearForm, dispose: cleanup };
      syncDirty(); container.scrollTop = 0;
    }

    addBtn.onclick = function () { openForm(null); };
    searchInp.addEventListener('input', renderList);

    function renderSkeleton() {
      listBox.innerHTML = '';
      for (var i = 0; i < 3; i++) listBox.appendChild(mkEl('div', 'eh-acc-skel'));
    }
    function renderList() {
      if (!hasLoadedOnce) { renderSkeleton(); return; }
      listBox.innerHTML = '';
      var q = searchInp.value.trim().toLowerCase(), currentMe = getCurrentMe();
      var filtered = usersCache.filter(function (u) {
        if (!q) return true;
        return [u.display_name, u.username, u.job_title, u.role_label].some(function (s) { return String(s || '').toLowerCase().indexOf(q) !== -1; });
      });
      countPill.textContent = filtered.length + ' ' + T.userCount;
      if (!usersCache.length) { listBox.appendChild(mkEl('div', 'eh-acc-empty', T.emptyUsers)); return; }
      if (!filtered.length) { listBox.appendChild(mkEl('div', 'eh-acc-empty', T.noUsersMatch)); return; }
      filtered.forEach(function (u) {
        var rowCls = 'eh-acc-user-row' + (u.active ? '' : ' is-off') + (editingId === u.id ? ' is-editing' : '');
        var row = mkEl('div', rowCls); row.appendChild(makeAvatarEl(u, 'eh-av-md'));
        var info = mkEl('div', 'eh-acc-user-info');
        var topLine = mkEl('div', 'eh-acc-user-name');
        topLine.appendChild(mkEl('span', '', safeName(u))); topLine.appendChild(mkEl('span', 'eh-acc-uname', '@' + u.username));
        if (u.id === currentMe.id) topLine.appendChild(mkEl('span', 'eh-acc-self-pill', T.selfTag));
        info.appendChild(topLine);
        var subLine = mkEl('div', 'eh-acc-user-sub');
        if (u.job_title) subLine.appendChild(mkEl('span', 'eh-acc-jtitle', u.job_title));
        subLine.appendChild(mkEl('span', 'eh-acc-role-pill', u.role_label || u.role));
        subLine.appendChild(mkEl('span', 'eh-acc-st-pill ' + (u.active ? 'on' : 'off'), u.active ? T.active : T.inactive));
        info.appendChild(subLine); row.appendChild(info);
        var edBtn = mkBtn('eh-acc-btn sm', 'edit', T.btnEdit, 13);
        edBtn.onclick = function () { openForm(u); }; row.appendChild(edBtn);
        listBox.appendChild(row);
      });
    }
    function loadUsers(force) {
      fetchUsersCached(!!force).then(function (d) {
        if (!d || !d.ok) { showStatus(status, (d && d.error) || T.errConn, true); return; }
        rolesCache = d.roles || []; usersCache = d.users || []; hasLoadedOnce = true; renderList();
      });
    }
    renderList(); loadUsers(false);
    return {
      el: pane,
      isDirty: function () { return !!(activeForm && activeForm.isDirty()); },
      save: function (cb) { if (activeForm) activeForm.save(cb); else cb(true); },
      revert: function () { clearForm(); },
      onShown: function () { if (!hasLoadedOnce) loadUsers(false); },
      refreshIfClean: function () { if (!activeForm) loadUsers(true); },
      dispose: function () { if (activeForm && activeForm.dispose) activeForm.dispose(); }
    };
  }

  function userChip() {
    fetch('/api/me', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (me) {
      if (!me || !me.ok) return;
      renderUserBar(me);
    }).catch(function () {});
  }



  function setupTechnicianPanel() {
    var dash = document.getElementById('page-dashboard');
    var main = document.querySelector('main.content');
    if (!dash || !main) return;
    var dashSub = dash.querySelector('.page-header p');
    if (dashSub) dashSub.textContent = '\u0646\u0645\u0627\u06cc \u06a9\u0644\u0627\u0646 \u062f\u0648\u0631\u0647\u200c\u0647\u0627\u060c \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u0627\u0646 \u0648 \u067e\u06cc\u06af\u06cc\u0631\u06cc\u200c\u0647\u0627\u06cc \u0645\u062f\u06cc\u0631\u06cc\u062a\u06cc \u0645\u0624\u0633\u0633\u0647';
    var techSec = document.getElementById('page-technician');
    if (!techSec) {
      techSec = document.createElement('section');
      techSec.id = 'page-technician';
      techSec.className = 'page';
      techSec.innerHTML =
        '<div class="page-header">' +
          '<div><h2>\u067e\u0646\u0644 \u0641\u0646\u06cc \u0648 \u062a\u06a9\u0646\u0633\u06cc\u0646 \u0633\u0627\u06cc\u062a</h2>' +
          '<p>\u0645\u062f\u06cc\u0631\u06cc\u062a \u0627\u0633\u0646\u0627\u062f \u062e\u0627\u0645\u060c \u0648\u0631\u0648\u062f\u06cc \u067e\u0631\u0633\u200c\u0644\u0627\u06cc\u0646\u060c \u06a9\u0627\u0648\u0634\u06af\u0631 \u062c\u062f\u0627\u0648\u0644\u060c \u067e\u0627\u06a9\u200c\u0633\u0627\u0632\u06cc \u062f\u0627\u062f\u0647\u200c\u0647\u0627 \u0648 \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u200c\u06af\u06cc\u0631\u06cc</p></div>' +
          '<div class="action-group">' +
            '<button type="button" class="ghost-btn" id="techBtnBackup">\u0628\u06a9\u0627\u067e \u0641\u0648\u0631\u06cc \u062f\u06cc\u062a\u0627\u0628\u06cc\u0633</button>' +
            '<button type="button" class="primary-btn" id="techBtnDocs">\u0645\u062f\u06cc\u0631\u06cc\u062a \u0648 \u0627\u0641\u0632\u0648\u062f\u0646 \u0627\u0633\u0646\u0627\u062f</button>' +
          '</div></div>' +
        '<div class="eh-tech-tools-grid">' +
          '<button type="button" class="glass-card eh-tech-tool" id="techToolDocs"><strong>\u0627\u0633\u0646\u0627\u062f \u0648 \u0641\u0627\u06cc\u0644\u200c\u0647\u0627</strong><span>\u0622\u067e\u0644\u0648\u062f\u060c \u0627\u0633\u06a9\u0646 \u0648 \u0645\u062f\u06cc\u0631\u06cc\u062a \u0641\u0627\u06cc\u0644\u200c\u0647\u0627\u06cc \u0645\u0646\u0628\u0639</span></button>' +
          '<button type="button" class="glass-card eh-tech-tool" id="techToolPorsline"><strong>\u0648\u0631\u0648\u062f\u06cc \u067e\u0631\u0633\u200c\u0644\u0627\u06cc\u0646</strong><span>\u062b\u0628\u062a \u0641\u0627\u06cc\u0644\u200c\u0647\u0627\u06cc \u062b\u0628\u062a\u200c\u0646\u0627\u0645 \u0648 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628</span></button>' +
          '<button type="button" class="glass-card eh-tech-tool" id="techToolHealth"><strong>\u067e\u0627\u06a9\u200c\u0633\u0627\u0632\u06cc \u0648 \u06cc\u06a9\u062a\u0627\u0633\u0627\u0632\u06cc</strong><span>\u0631\u0641\u0639 \u062a\u06a9\u0631\u0627\u0631\u0647\u0627 \u0648 \u06a9\u0646\u062a\u0631\u0644 \u0633\u0644\u0627\u0645\u062a \u062f\u0627\u062f\u0647</span></button>' +
          '<button type="button" class="glass-card eh-tech-tool" id="techToolUniversal"><strong>\u06a9\u0627\u0648\u0634\u06af\u0631 \u062c\u062f\u0627\u0648\u0644 \u062f\u06cc\u062a\u0627\u0628\u06cc\u0633</strong><span>\u0645\u0634\u0627\u0647\u062f\u0647 \u062c\u062f\u0627\u0648\u0644 \u062e\u0627\u0645 \u062b\u0628\u062a\u200c\u0634\u062f\u0647</span></button>' +
        '</div><div id="ehTechMountSlot"></div>';
      main.appendChild(techSec);
      var goDocs = function () { if (window.switchPageById) window.switchPageById('docs'); };
      techSec.querySelector('#techBtnDocs').onclick = goDocs;
      techSec.querySelector('#techToolDocs').onclick = goDocs;
      techSec.querySelector('#techToolPorsline').onclick = function () { window.eHadiApp && window.eHadiApp.openModal('porsline_hub'); };
      techSec.querySelector('#techToolHealth').onclick = function () { window.eHadiApp && window.eHadiApp.openModal('data_health'); };
      techSec.querySelector('#techToolUniversal').onclick = function () { window.__ehBiTools && window.__ehBiTools.openUniversalModal(); };
      techSec.querySelector('#techBtnBackup').onclick = function () {
        if (window.pywebview && window.pywebview.api && window.pywebview.api.create_backup_now) {
          window.pywebview.api.create_backup_now().then(function (r) {
            if (r && r.ok) showToast('\u0628\u06a9\u0627\u067e \u0627\u0645\u0646 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f.', false);
            else showToast((r && r.error) || T.errConn, true);
          });
        }
      };
    }
    window.__ehOpenTechPanel = function (btnEl) {
      document.querySelectorAll('main.content > .page').forEach(function (p) { p.classList.remove('active'); });
      techSec.classList.add('active');
      document.querySelectorAll('#sidebar .nav-btn').forEach(function (b) { b.classList.remove('active'); });
      if (btnEl) {
        btnEl.classList.add('active');
        if (typeof window.moveIndicator === 'function') window.moveIndicator(btnEl);
      }
      var bc = document.querySelector('#proTopbar .pro-breadcrumb-page, #proBreadcrumbPage');
      if (bc) bc.textContent = '\u067e\u0646\u0644 \u0641\u0646\u06cc \u0648 \u062a\u06a9\u0646\u0633\u06cc\u0646';
    };
    var tries = 0;
    function relocateTechWidgets() {
      var biReady = !!document.getElementById('biHubRoot');
      var radarReady = !!document.getElementById('ehExecRadarBox');
      var heroReady = !!document.getElementById('ehHeroBanner');
      var slot = document.getElementById('ehTechMountSlot');
      if (!slot) return;
      if ((biReady && radarReady && heroReady) || tries >= 25) {
        var sg = dash.querySelector(':scope > .stats-grid');
        var ds = dash.querySelector(':scope > .dash-split');
        if (sg) slot.appendChild(sg);
        if (ds) slot.appendChild(ds);
        if (window.__ehWebUser) applyRoleVisibility(window.__ehWebUser);
        return;
      }
      tries += 1;
      setTimeout(relocateTechWidgets, 120);
    }
    setTimeout(relocateTechWidgets, 220);
  }

  function loadOpsPhase2() {
    if (document.getElementById('eh-ops-phase2-script')) return;
    var s = document.createElement('script');
    s.id = 'eh-ops-phase2-script';
    s.src = '/__web/ops_phase2.js';
    document.body.appendChild(s);
    if (!document.getElementById('eh-ops-phase3-script')) { var s3 = document.createElement('script'); s3.id = 'eh-ops-phase3-script'; s3.src = '/__web/ops_phase3.js'; document.body.appendChild(s3); }
  }

  function cleanDesktopUI() {
    if (!document.body) return;
    document.body.classList.add('eh-web-mode', 'eh-win-maximized');
    document.querySelectorAll('.win-resize-handle, .eh-win-resize-edge').forEach(function (el) { el.remove(); });
    document.querySelectorAll('[onclick]').forEach(function (el) {
      var oc = el.getAttribute('onclick') || '';
      if (/openFolder|open_raw_docs_folder|open_file_path|open_registered_file|listen_voice|process_voice/i.test(oc)) {
        el.classList.add('eh-web-hidden');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', cleanDesktopUI);
  window.addEventListener('load', function () {
    cleanDesktopUI(); startEvents(); userChip(); setupTechnicianPanel(); loadOpsPhase2();
    setTimeout(function () {
      window.dispatchEvent(new Event('pywebviewready'));
      window.dispatchEvent(new Event('resize'));
    }, 0);
  });
})();
