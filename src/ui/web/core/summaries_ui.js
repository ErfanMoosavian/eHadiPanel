/* خلاصه جلسات دوره‌ها — صفحه‌ی داخلی پنل (نسخه وب).
   از همان کامپوننت‌های پروژه استفاده می‌کند: glass-card / glass-input / glass-select / glass-table،
   تاریخ‌ساز شمسی (فیلدهایی که id آن‌ها Date دارد) و لیست‌های کشویی مدرن (modern_dropdown). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const api = () => (window.pywebview && window.pywebview.api) || null;
  const fa = (n) => (n === null || n === undefined || n === '') ? '—' : Number(n).toLocaleString('fa-IR');
  const faDigits = (s) => String(s ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toast = (m) => (typeof window.showToast === 'function' ? window.showToast(m) : null);
  const S = { perms: [], canEdit: false, mounted: false, timer: 0, items: {} };

  function fillSelect(sel, pairs, keep) {
    if (!sel) return;
    const cur = keep ? sel.value : '';
    sel.innerHTML = pairs.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
    if (keep && pairs.some(([v]) => v === cur)) sel.value = cur;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async function call(method, ...args) {
    const a = api();
    if (!a || typeof a[method] !== 'function') return { ok: false, error: 'این بخش در این نسخه فعال نیست.' };
    try { return await a[method](...args); } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }

  function rateOptions() { return [['', 'بدون امتیاز'], ['1', '۱ — ضعیف'], ['2', '۲'], ['3', '۳ — متوسط'], ['4', '۴'], ['5', '۵ — عالی']]; }

  async function loadOptions() {
    const d = await call('summary_options');
    if (!d || !d.ok) return;
    const courses = d.courses || [];
    fillSelect($('sumCoursePick'), [['', 'دوره‌ی جدید / انتخاب از فهرست…'], ...courses.map((c) => [c, c])]);
    fillSelect($('sumGroup'), [['', 'تشخیص خودکار از نام دوره'], ...(d.workgroups || []).map((w) => [w, w])]);
    fillSelect($('sumFCourse'), [['', 'همه‌ی دوره‌ها'], ...courses.map((c) => [c, c])], true);
    fillSelect($('sumFTeacher'), [['', 'همه‌ی مدرسان'], ...(d.teachers || []).map((c) => [c, c])], true);
    fillSelect($('sumFGroup'), [['', 'همه‌ی کارگروه‌ها'], ...(d.workgroups || []).map((w) => [w, w])], true);
  }

  function renderTiles(st) {
    const o = st.overall || {};
    const tile = (label, value, pill, cls) => `
      <div class="glass-card spotlight-card stat-card">
        <div class="stat-top"><div class="stat-icon ${cls || ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h12a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2z"/></svg></div><span class="stat-pill">${esc(pill)}</span></div>
        <div class="stat-label">${esc(label)}</div>
        <div class="stat-value">${value}</div>
      </div>`;
    $('sumStatsGrid').innerHTML =
      tile('جلسات ثبت‌شده', fa(st.total), `${fa(o.final)} نهایی`) +
      tile('میانگین حضور', o.avg_attendance == null ? '—' : fa(o.avg_attendance) + '٪', 'همه‌ی دوره‌ها', 'emerald') +
      tile('امتیاز مدرسان', o.avg_teacher_rating == null ? '—' : fa(o.avg_teacher_rating), 'از ۵', 'indigo') +
      tile('پیش‌نویس‌های باز', fa(st.drafts), 'نیازمند نهایی‌سازی');
  }

  async function refreshTiles() {
    const st = await call('summary_stats');
    if (st && st.ok) { S.stats = st; renderTiles(st); }
  }

  async function loadList() {
    const d = await call('list_summaries', $('sumFCourse').value, $('sumFGroup').value, $('sumFTeacher').value, $('sumFQ').value, $('sumFStatus').value);
    const box = $('sumList');
    if (!d || !d.ok) { box.innerHTML = `<div class="empty-state"><p>${esc((d && d.error) || 'دسترسی به این بخش ندارید.')}</p></div>`; return; }
    $('sumCount').textContent = `${fa(d.total)} خلاصه`;
    if (!d.items.length) { box.innerHTML = '<div class="empty-state"><p>هنوز خلاصه‌ای ثبت نشده یا نتیجه‌ای برای این فیلتر نیست.</p></div>'; return; }
    S.items = {};
    const rows = d.items.map((s) => {
      S.items[s.id] = s;
      const att = s.attendance_rate == null ? '—' : `${fa(s.present)} از ${fa(s.registered)} (${fa(s.attendance_rate)}٪)`;
      const pts = (s.key_points || []).length ? `<ul class="sum-points">${s.key_points.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : '';
      const text = s.summary ? `<div class="sum-sub">${esc(s.summary.length > 220 ? s.summary.slice(0, 220) + '…' : s.summary)}</div>` : '';
      const status = s.status === 'final' ? '<span class="stat-pill sum-tag-final">نهایی</span>' : '<span class="stat-pill sum-tag-draft">پیش‌نویس</span>';
      const actions = S.canEdit ? `<div class="sum-actions"><button class="ghost-btn" data-edit="${s.id}">ویرایش</button><button class="ghost-btn" data-del="${s.id}">حذف</button></div>` : '';
      return `<tr>
        <td><strong>${esc(s.course)}</strong><div class="sum-sub">${esc(s.group || '')}</div></td>
        <td>${fa(s.session_no)}<div class="sum-sub">${esc(faDigits(s.session_date))}</div></td>
        <td>${esc(s.teacher || '—')}</td>
        <td>${esc(s.topic || '—')}${text}${pts}</td>
        <td>${att}</td>
        <td>${s.teacher_rating ? fa(s.teacher_rating) : '—'} / ${s.content_rating ? fa(s.content_rating) : '—'}</td>
        <td>${status}<div class="sum-sub">${esc(s.author_name || s.author || '')}</div></td>
        <td>${actions}</td></tr>`;
    }).join('');
    box.innerHTML = `<div class="table-wrap"><table class="glass-table"><thead><tr><th>دوره</th><th>جلسه</th><th>مدرس</th><th>موضوع و خلاصه</th><th>حضور</th><th>امتیاز مدرس / محتوا</th><th>وضعیت</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function trend(curve) {
    const bars = (curve || []).filter((c) => c.attendance != null).map((c) =>
      `<i title="جلسه ${faDigits(c.session_no)}: ${faDigits(c.attendance)}٪" style="height:${Math.max(3, Math.round(c.attendance * 0.26))}px"></i>`).join('');
    return bars ? `<span class="sum-trend">${bars}</span>` : '—';
  }
  const pct = (v) => v == null ? '—' : `${fa(v)}٪`;

  function renderStats(st) {
    const rollTable = (title, key, label, rows) => `
      <div class="sum-section"><h4>${title}</h4><div class="table-wrap"><table class="glass-table">
        <thead><tr><th>${label}</th><th>جلسات</th><th>میانگین حضور</th><th>امتیاز مدرس</th><th>امتیاز محتوا</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td><strong>${esc(r[key])}</strong></td><td>${fa(r.sessions)}</td><td>${pct(r.avg_attendance)}</td><td>${r.avg_teacher_rating == null ? '—' : fa(r.avg_teacher_rating)}</td><td>${r.avg_content_rating == null ? '—' : fa(r.avg_content_rating)}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    const low = (st.low_attendance || []).length
      ? `<div class="sum-section"><h4>دوره‌های با حضور پایین (کمتر از ۶۰٪)</h4><div class="table-wrap"><table class="glass-table"><tbody>${st.low_attendance.map((x) => `<tr><td>${esc(x.course)}</td><td>${pct(x.avg_attendance)}</td></tr>`).join('')}</tbody></table></div></div>` : '';
    const courses = `
      <div class="sum-section"><h4>به تفکیک دوره</h4><div class="table-wrap"><table class="glass-table">
        <thead><tr><th>دوره</th><th>کارگروه</th><th>جلسات</th><th>میانگین حضور</th><th>افت حضور (اول تا آخر)</th><th>روند حضور</th><th>جلسه‌های ثبت‌نشده</th></tr></thead>
        <tbody>${(st.courses || []).map((c) => `<tr><td><strong>${esc(c.course)}</strong></td><td>${esc(c.group || '—')}</td><td>${fa(c.sessions)}</td><td>${pct(c.avg_attendance)}</td><td>${c.drop_from_first == null ? '—' : fa(c.drop_from_first) + ' واحد'}</td><td>${trend(c.curve)}</td><td>${(c.missing_sessions || []).length ? (c.missing_sessions.map(fa).join('، ')) : '—'}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    $('sumStatsBody').innerHTML = (st.total ? low + courses + rollTable('به تفکیک کارگروه', 'group', 'کارگروه', st.groups || []) + ((st.teachers || []).length ? rollTable('به تفکیک مدرس', 'teacher', 'مدرس', st.teachers) : '')
      : '<div class="empty-state"><p>برای نمایش آمار، ابتدا چند خلاصه‌ی جلسه ثبت کنید.</p></div>');
    $('sumStatsHint').textContent = `${fa(st.total)} جلسه`;
  }

  async function toggleStats() {
    const card = $('sumStatsCard');
    const show = card.style.display === 'none';
    card.style.display = show ? '' : 'none';
    if (show) { await refreshTiles(); if (S.stats) renderStats(S.stats); }
  }

  function resetForm() {
    $('sumId').value = '';
    ['sumCourse', 'sumTeacher', 'sumDate', 'sumTopic', 'sumReg', 'sumPres', 'sumText', 'sumPoints', 'sumHomework', 'sumNotes'].forEach((i) => { $(i).value = ''; });
    $('sumNo').value = '1';
    ['sumGroup', 'sumTRate', 'sumCRate', 'sumCoursePick'].forEach((i) => { $(i).value = ''; $(i).dispatchEvent(new Event('change', { bubbles: true })); });
    $('sumStatus').value = 'draft'; $('sumStatus').dispatchEvent(new Event('change', { bubbles: true }));
  }

  function openForm(s) {
    resetForm();
    if (s) {
      $('sumFormTitle').textContent = 'ویرایش خلاصه جلسه';
      $('sumId').value = s.id; $('sumCourse').value = s.course; $('sumTeacher').value = s.teacher || '';
      $('sumNo').value = s.session_no || 1; $('sumDate').value = s.session_date || ''; $('sumTopic').value = s.topic || '';
      $('sumReg').value = s.registered ?? ''; $('sumPres').value = s.present ?? '';
      $('sumText').value = s.summary || ''; $('sumPoints').value = (s.key_points || []).join('\n');
      $('sumHomework').value = s.homework || ''; $('sumNotes').value = s.notes || '';
      const set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('change', { bubbles: true })); };
      set('sumGroup', s.workgroup || ''); set('sumTRate', s.teacher_rating ? String(Math.round(s.teacher_rating)) : '');
      set('sumCRate', s.content_rating ? String(Math.round(s.content_rating)) : ''); set('sumStatus', s.status || 'draft');
    } else {
      $('sumFormTitle').textContent = 'ثبت خلاصه جلسه';
    }
    $('sumFormCard').style.display = '';
    $('sumFormCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function save() {
    const data = {
      id: $('sumId').value || null, course: $('sumCourse').value, workgroup: $('sumGroup').value, teacher: $('sumTeacher').value,
      session_no: $('sumNo').value, session_date: $('sumDate').value, topic: $('sumTopic').value,
      registered: $('sumReg').value, present: $('sumPres').value, teacher_rating: $('sumTRate').value, content_rating: $('sumCRate').value,
      summary: $('sumText').value, key_points: $('sumPoints').value.split('\n').map((x) => x.trim()).filter(Boolean),
      homework: $('sumHomework').value, notes: $('sumNotes').value, status: $('sumStatus').value,
    };
    const r = await call('save_summary', data);
    if (!r || !r.ok) { toast((r && r.error) || 'ذخیره نشد.'); return; }
    toast('خلاصه‌ی جلسه ذخیره شد.');
    $('sumFormCard').style.display = 'none';
    await loadOptions(); await loadList(); await refreshTiles();
    if ($('sumStatsCard').style.display !== 'none' && S.stats) renderStats(S.stats);
  }

  function bind() {
    if (S.mounted) return; S.mounted = true;
    fillSelect($('sumTRate'), rateOptions()); fillSelect($('sumCRate'), rateOptions());
    fillSelect($('sumStatus'), [['draft', 'پیش‌نویس'], ['final', 'نهایی']]);
    fillSelect($('sumFStatus'), [['', 'همه‌ی وضعیت‌ها'], ['final', 'نهایی'], ['draft', 'پیش‌نویس']]);
    $('sumBtnNew').onclick = () => openForm(null);
    $('sumBtnStats').onclick = toggleStats;
    $('sumCancel').onclick = () => { $('sumFormCard').style.display = 'none'; };
    $('sumSave').onclick = save;
    $('sumCoursePick').addEventListener('change', () => { if ($('sumCoursePick').value) $('sumCourse').value = $('sumCoursePick').value; });
    ['sumFCourse', 'sumFTeacher', 'sumFGroup', 'sumFStatus'].forEach((id) => $(id).addEventListener('change', loadList));
    $('sumFQ').addEventListener('input', () => { clearTimeout(S.timer); S.timer = setTimeout(loadList, 250); });
    $('sumList').addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit]'); const dl = e.target.closest('[data-del]');
      if (ed) openForm(S.items[ed.dataset.edit]);
      if (dl && confirm('این خلاصه حذف شود؟')) {
        const r = await call('delete_summary', Number(dl.dataset.del));
        toast(r && r.ok ? 'حذف شد.' : ((r && r.error) || 'حذف نشد.'));
        await loadOptions(); await loadList(); await refreshTiles();
      }
    });
  }

  async function open() {
    bind();
    $('sumBtnNew').style.display = S.canEdit ? '' : 'none';
    await loadOptions(); await loadList(); await refreshTiles();
  }

  async function init() {
    const btn = $('navSummaries');
    if (!btn) return;
    try {
      const me = await (await fetch('/api/me', { credentials: 'same-origin' })).json();
      S.perms = (me && me.permissions) || [];
      const all = S.perms.indexOf('*') >= 0;
      S.canEdit = all || S.perms.indexOf('summaries.edit') >= 0;
      if (!(all || S.perms.indexOf('summaries.view') >= 0)) btn.style.display = 'none';
    } catch (e) { btn.style.display = 'none'; }  // نسخه دسکتاپ: این بخش وجود ندارد
  }

  window.ehSummaries = { open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
