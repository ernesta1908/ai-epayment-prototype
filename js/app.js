// Thanh mô phỏng (chỉ để demo) + trang cấu hình checklist của kế toán.
(() => {
  const D = window.EOS_DATA;
  const SIM = { view: 'user', scenario: 's3', cfgCo: 'FCI' };

  function bar() {
    const views = [['user', 'Người đề nghị'], ['acc', 'Kế toán'], ['config', 'Cấu hình checklist']];
    const chip = (s) => `<button class="chip ${s.id === SIM.scenario ? 'on' : ''}" data-sc="${s.id}">${s.label}</button>`;
    const all = Object.values(D.SCENARIOS);
    const scen = SIM.view === 'user'
      ? `<span class="sim-sep"></span><span class="sim-label">Phase 1 · 4 bộ hồ sơ</span>${all.filter((s) => s.phase === 1).map(chip).join('')}
         <span class="sim-sep"></span><span class="sim-label">Mẫu nâng cao</span>${all.filter((s) => !s.phase && !s.gen).map(chip).join('')}`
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

  // Trang cấu hình: checklist từng pháp nhân, lấy từ folder "FPT - Checklist ho so thanh toan".
  const P1 = { FCI: ['1', '2', '3', '5'] }; // dòng bật ở Phase 1 (bản demo dùng checklist FCI)
  function configPage() {
    const CK = window.EOS_CHECKLISTS;
    const cos = Object.keys(CK).filter((k) => k !== 'DOCS');
    const rows = CK[SIM.cfgCo] || [];
    const code = (c) => ({ B: '<span class="tag bad">B</span>', 1: '<span class="tag bad">ĐK1</span>', 2: '<span class="tag warn">ĐK2</span>', '?': '<span class="tag muted">ĐK ?</span>' }[c] || '');
    const docs = (cs) => [...cs].map((c, i) => (c === '.' ? '' : `<div>${code(c)} ${esc(CK.DOCS[i])}</div>`)).join('');
    const other = (xs) => xs.map((x) => { const m = x.match(/^(B|ĐK1|ĐK2|ĐK)\s*:\s*(.*)$/); return `<div>${m ? code(m[1] === 'B' ? 'B' : m[1] === 'ĐK1' ? '1' : m[1] === 'ĐK2' ? '2' : '?') + ' ' + esc(m[2]) : esc(x)}</div>`; }).join('');
    const p1 = P1[SIM.cfgCo] || [];
    const row = (r) => `<tr class="${p1.includes(r[0]) ? 'p1' : ''}"><td>${r[0]}</td><td><b>${esc(r[2])}</b>${p1.includes(r[0]) ? ' <span class="tag info">Phase 1</span>' : ''}</td><td>${docs(r[3])}${other(r[4])}</td><td class="muted">${r[5].map((x) => `<div>${esc(x)}</div>`).join('')}</td></tr>`;
    const part = (k, title) => { const rs = rows.filter((r) => r[1] === k); return rs.length ? `<tr class="sec"><td colspan="4">${title}</td></tr>${rs.map(row).join('')}` : ''; };
    return `<div class="cfg">
      <header class="cfg-head"><div><b>✦ Cấu hình checklist hồ sơ</b><small>Trang của Trợ lý AI dành cho kế toán đơn vị</small></div>
        <button class="btn" data-view="acc">← Về màn duyệt</button></header>
      <div class="cfg-wrap">
        <div class="cfg-top">
          <label class="field"><span>Pháp nhân</span><select id="cfg-co">${cos.map((c) => `<option ${c === SIM.cfgCo ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
          <div class="cfg-meta">${rows.length} khoản chi · nguồn: ${esc(SIM.cfgCo)} - Checklist ho so thanh toan.xlsx</div>
          <span class="sp"></span>
          <button class="btn pri">Tải lên file checklist (.xlsx)</button>
        </div>
        <div class="cfg-legend">
          <div><span class="tag bad">B</span> Mọi đề nghị của khoản chi đều phải có. Thiếu thì <b>không gửi được</b>.</div>
          <div><span class="tag bad">ĐK1</span> Cần khi điều kiện xảy ra, biết ngay từ đề nghị (số tiền, người nhận, hình thức trả…). Xảy ra thì như B.</div>
          <div><span class="tag warn">ĐK2</span> Phải đọc hồ sơ hoặc cân nhắc mới biết. AI nhắc; người lập xác nhận không có + ghi lý do thì vẫn gửi, kế toán được cho nợ.</div>
          <div class="muted">Hóa đơn điện tử luôn cần đủ XML và PDF. Checklist chỉ kiểm có / không có hồ sơ; định mức, hạn mức vẫn kiểm như hiện nay.</div>
        </div>
        <table class="ep-table cfg-table"><thead><tr><th>STT</th><th>Khoản chi</th><th>Hồ sơ cần có</th><th>Điều kiện ĐK1 / ĐK2</th></tr></thead>
          <tbody>${part('A', 'A. Đề nghị thanh toán')}${part('B', 'B. Đề nghị trả trước cho nhà cung cấp')}</tbody></table>
        ${SIM.cfgCo === 'FCI' ? '<p class="hint">Phase 1 bật 4 dòng có nhãn Phase 1. Các dòng khác bật dần ở các phase sau.</p>' : '<p class="hint">Bản demo người đề nghị đang chạy theo checklist FCI. Pháp nhân này chưa bật.</p>'}
      </div></div>`;
  }

  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'); if (v) go(v.dataset.view);
    const s = e.target.closest('[data-sc]');
    if (s) { SIM.scenario = s.dataset.sc; AI.setScenario(SIM.scenario); EP.newForm(); bar(); }
    if (e.target.closest('[data-reset]')) { AI.reset(); EP.reset(); go(SIM.view); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'cfg-co') { SIM.cfgCo = e.target.value; go('config'); }
  });

  window.SIM = { go, syncScenario(id) { SIM.scenario = id; bar(); } };
  bar(); go('user');
})();
