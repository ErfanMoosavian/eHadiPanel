/* Executive Focus-Label Helper (Zero Ripple / Zero Pointermove Overhead) */
(function () {
  if (window.__ehUiMotionLoaded) return;
  window.__ehUiMotionLoaded = true;
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) {
      var lbl = t.closest && t.closest('label, .eh-lms-fld, .eh-acc-field, .eh-cabs-f, .eitaa-field');
      if (lbl) lbl.classList.add('eh-fld-focused');
    }
  }, { passive: true });
  document.addEventListener('focusout', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) {
      var lbl = t.closest && t.closest('label, .eh-lms-fld, .eh-acc-field, .eh-cabs-f, .eitaa-field');
      if (lbl) lbl.classList.remove('eh-fld-focused');
    }
  }, { passive: true });
  function fixBreadcrumbChevron() {
    var bc = document.getElementById('proBreadcrumb');
    if (!bc) return;
    if (bc.innerHTML.indexOf('\u203a') !== -1 || bc.innerHTML.indexOf('\u276f') !== -1) {
      bc.innerHTML = bc.innerHTML.replace(/\u203a/g, '\u2039').replace(/\u276f/g, '\u2039');
    }
  }
  setTimeout(function () {
    fixBreadcrumbChevron();
    var bc = document.getElementById('proBreadcrumb');
    if (bc && window.MutationObserver) new MutationObserver(fixBreadcrumbChevron).observe(bc, { childList: true, subtree: true, characterData: true });
  }, 250);
})();
