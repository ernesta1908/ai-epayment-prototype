// Thanh mô phỏng (chỉ để demo) + trang cấu hình checklist của kế toán.
(() => {
  const D = window.EOS_DATA;
  const SIM = { view: 'user', scenario: 's3', cfgUnit: 'FCI.FCI HN.AI', cfgPhase: 1 };

  function bar() {
    const views = [['user', 'Người đề nghị'], ['acc', 'Kế toán'], ['config', 'Cấu hình checklist']];
    const chip = (s) => `<button class="chip ${s.id === SIM.scenario ? 'on' : ''}" data-sc="${s.id}">${s.label}</button>`;
    const all = Object.values(D.SCENARIOS);
    const scen = SIM.view === 'user'
      ? `<span class="sim-sep"></span><span class="sim-label">Phase 1 · 4 bộ hồ sơ</span>${all.filter((s) => s.phase === 1).map(chip).join('')}
         <span class="sim-sep"></span><span class="sim-label">Mẫu nâng cao</span>${all.filter((s) => !s.phase).map(chip).join('')}`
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
        <div class="cfg-scope">AI áp dụng cho: ${D.AI_PAYMENT_TYPES.map((t) => `<span class="tag info">${t}</span>`).join('')} <span class="muted">· Phase 1 có 4 bộ hồ sơ, mỗi phase 2 tuần thêm 4 bộ</span></div>
        <div class="cfg-phase">${[[1, 'Phase 1 · đang bật'], [2, 'Phase 2'], [3, 'Phase 3']].map(([p, l]) => `<button class="chip ${p === SIM.cfgPhase ? 'on' : ''}" data-cfgp="${p}">${l}</button>`).join('')}</div>
        ${unit.from ? `<table class="ep-table cfg-table"><thead><tr><th>Nhóm</th><th>Bộ hồ sơ</th><th>Hồ sơ</th><th>Mức</th><th>Điều kiện</th></tr></thead>
          <tbody>${D.CHECKLIST.filter((r) => r[6] === SIM.cfgPhase).map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${level(r[4])}</td><td>${r[5]}</td></tr>`).join('')}</tbody></table>
          ${SIM.cfgPhase === 1 ? '<p class="hint">Lấy từ phiếu khảo sát FCI (cột B / ĐK theo QĐ 03). Kế toán FCI đang rà soát, sửa trực tiếp ở đây khi chốt.</p>' : '<p class="hint">Bản nháp, chưa bật cho người dùng.</p>'}
          <p class="hint"><b>Bắt buộc</b>: thiếu thì không gửi được. <b>Cảnh báo</b>: người đề nghị giải trình, kế toán xem rồi quyết.</p>` : ''}
      </div></div>`;
  }

  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'); if (v) go(v.dataset.view);
    const s = e.target.closest('[data-sc]');
    if (s) { SIM.scenario = s.dataset.sc; AI.setScenario(SIM.scenario); EP.newForm(); bar(); }
    const cp = e.target.closest('[data-cfgp]'); if (cp) { SIM.cfgPhase = +cp.dataset.cfgp; go('config'); }
    if (e.target.closest('[data-reset]')) { AI.reset(); EP.reset(); go(SIM.view); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'cfg-unit') { SIM.cfgUnit = e.target.value; go('config'); }
  });

  window.SIM = { go, syncScenario(id) { SIM.scenario = id; bar(); } };
  bar(); go('user');
})();
