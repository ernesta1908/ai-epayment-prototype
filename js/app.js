// Thanh mô phỏng (chỉ để demo) + trang cấu hình checklist của kế toán.
(() => {
  const D = window.EOS_DATA;
  const SIM = { view: 'user', scenario: 's1', cfgUnit: 'FCI.FCI HN.AI' };

  function bar() {
    const views = [['user', 'Người đề nghị'], ['acc', 'Kế toán'], ['config', 'Cấu hình checklist']];
    const scen = SIM.view === 'user'
      ? `<span class="sim-sep"></span><span class="sim-label">Bộ hồ sơ mẫu</span>${Object.values(D.SCENARIOS).map((s) => `<button class="chip ${s.id === SIM.scenario ? 'on' : ''}" data-sc="${s.id}">${s.label}</button>`).join('')}`
      : '';
    document.getElementById('sim').innerHTML = `<b>PROTOTYPE</b>${views.map(([id, l]) => `<button class="chip ${id === SIM.view ? 'on' : ''}" data-view="${id}">${l}</button>`).join('')}${scen}
      <span class="sp"></span><button class="chip" data-reset>Làm lại</button>`;
  }

  function go(view) {
    SIM.view = view;
    const full = document.getElementById('page-full');
    document.body.classList.toggle('full', view === 'config');
    if (view === 'config') { EP.setRole('config'); full.innerHTML = configPage(); }
    else { full.innerHTML = ''; EP.setRole(view); }
    bar();
  }

  function configPage() {
    const unit = D.APPROVAL_UNITS.find((u) => u.id === SIM.cfgUnit);
    const level = (l) => (l === 'B' ? '<span class="tag bad">Bắt buộc</span>' : '<span class="tag warn">Cảnh báo</span>');
    return `<div class="cfg">
      <header class="cfg-head"><div><b>✦ Cấu hình checklist hồ sơ</b><small>Trang của Trợ lý AI dành cho kế toán đơn vị</small></div>
        <button class="btn" data-view="acc">← Về màn duyệt</button></header>
      <div class="cfg-wrap">
        <div class="cfg-top">
          <label class="field"><span>Đơn vị</span><select id="cfg-unit">${D.APPROVAL_UNITS.map((u) => `<option ${u.id === SIM.cfgUnit ? 'selected' : ''}>${u.id}</option>`).join('')}</select></label>
          <div class="cfg-meta">${unit.from ? `Phiên bản <b>v3</b> · hiệu lực từ ${unit.from}` : '<span class="red">Chưa cấu hình — người dùng đơn vị này chưa dùng được AI</span>'}</div>
          <span class="sp"></span>
          <button class="btn pri">Tải lên file checklist (.xlsx)</button>
        </div>
        <div class="cfg-scope">AI áp dụng cho: ${D.AI_PAYMENT_TYPES.map((t) => `<span class="tag info">${t}</span>`).join('')} <span class="muted">· 18 loại thanh toán khác làm ở giai đoạn sau</span></div>
        ${unit.from ? `<table class="ep-table cfg-table"><thead><tr><th>Nhóm</th><th>Khoản chi</th><th>Hồ sơ</th><th>Mức</th><th>Điều kiện</th></tr></thead>
          <tbody>${D.CHECKLIST.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${level(r[4])}</td><td>${r[5]}</td></tr>`).join('')}</tbody></table>
          <p class="hint"><b>Bắt buộc</b>: thiếu thì không gửi được. <b>Cảnh báo</b>: người đề nghị giải trình, kế toán xem rồi quyết.</p>` : ''}
      </div></div>`;
  }

  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'); if (v) go(v.dataset.view);
    const s = e.target.closest('[data-sc]');
    if (s) { SIM.scenario = s.dataset.sc; AI.setScenario(SIM.scenario); EP.newForm(); bar(); }
    if (e.target.closest('[data-reset]')) { AI.reset(); EP.reset(); go(SIM.view); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'cfg-unit') { SIM.cfgUnit = e.target.value; go('config'); }
  });

  window.SIM = { go };
  bar(); go('user');
})();
