// Màn ePayment — giữ nguyên giao diện hiện tại; Trợ lý AI nằm ở tab riêng bên phải.
(() => {
  const D = window.EOS_DATA;
  const $ = (s, el = document) => el.querySelector(s);

  const PAY_TABS = ['Thanh toán', 'Thanh toán trước', 'Tạm ứng', 'Thanh toán khác', 'Đề nghị xuất hóa đơn'];

  const H = {
    role: 'user', // user | acc | config
    page: 'home', // home | form | acc-list | acc-detail | config
    homeTab: 'Đề nghị của tôi',
    payType: 'Thanh toán',
    ticketId: null,
    editing: false,
    form: blankForm(),
    gate: { blocked: false, reason: '' },
    myTickets: D.MY_TICKETS.slice(),
    accTicket: null,
  };

  function blankForm() {
    return { sent: '16-12-2026', approvalUnit: '', legal: '', method: '', receiver: '', period: '12-2026', term: '', desc: '', cc: '', items: [], advance: 0, bank: null, version: 0 };
  }

  function ctx() {
    return {
      user: H.role === 'acc' ? D.ACC : D.USER,
      role: H.role,
      page: H.page,
      paymentType: H.payType,
      approvalUnit: H.form.approvalUnit || null,
      ticketId: H.ticketId,
      accTicket: H.accTicket,
      formFilled: H.form.items.length > 0,
    };
  }
  const emitCtx = () => window.AI && AI.onCtx(ctx());
  const formChanged = (p) => window.AI && AI.onFormChanged(p);

  // ---------- Các thao tác Trợ lý AI gọi vào form ----------
  function fillDraft(draft, msg) {
    Object.assign(H.form, draft.header);
    H.form.items = JSON.parse(JSON.stringify(draft.items));
    H.form.advance = draft.advance || 0;
    H.form.bank = draft.header.bank;
    render();
    toast(msg || 'Đã điền form.');
  }
  function updateItem(no, patch) {
    const it = H.form.items.find((i) => i.no === no);
    if (it) Object.assign(it, JSON.parse(JSON.stringify(patch)));
    render();
  }
  function setGate(g) { H.gate = g; renderGate(); }


  // ---------- Điều hướng ----------
  function setRole(role) {
    H.role = role;
    H.page = role === 'user' ? 'home' : role === 'acc' ? 'acc-list' : 'config';
    H.ticketId = null; H.accTicket = null;
    render(); emitCtx();
  }
  function openForm(ticketId) {
    H.page = 'form';
    if (ticketId) { H.ticketId = ticketId; H.editing = true; }
    render(); emitCtx();
  }
  function openAcc(id) { H.page = 'acc-detail'; H.accTicket = id; render(); emitCtx(); }

  // ---------- Render ----------
  function header() {
    const user = H.role === 'acc' ? D.ACC : D.USER;
    const menu = H.role === 'acc'
      ? ['Trang chủ', 'Biểu mẫu ▾', 'Báo cáo ▾', 'Ngân sách ▾', 'Kế toán ▾', 'Kiểm tra ▾', 'Quản trị ▾', 'Trợ giúp']
      : ['Trang chủ', 'Biểu mẫu ▾', 'Kiểm tra ▾', 'Trợ giúp'];
    const active = H.page === 'form' ? 1 : 0;
    return `
      <div class="ep-top">
        <div class="ep-logo"><span class="f">F</span><span class="p">P</span><span class="t">T</span></div>
        <div class="ep-title">Hệ thống Quản lý Thanh Toán</div>
        <div class="ep-user">${user.email}</div>
      </div>
      <nav class="ep-menu">${menu.map((m, i) => `<a class="${i === active ? 'on' : ''}" data-act="${i === 0 ? 'home' : i === 1 && H.role === 'user' ? 'new' : ''}">${m}</a>`).join('')}</nav>`;
  }

  function homeUser() {
    const tabs = ['Đề nghị của tôi', 'Chờ duyệt', 'Theo dõi', 'Đề nghị CC'];
    return `
      <div class="ep-body">
        <div class="ep-subtabs">${tabs.map((t) => `<button class="${t === H.homeTab ? 'on' : ''}">${t}</button>`).join('')}</div>
        <table class="ep-table">
          <thead><tr><th>STT</th><th>Mã</th><th>Đơn vị duyệt</th><th>Người tạo</th><th>Ngày đề nghị</th><th>Loại</th><th>Mục đích</th><th>Thành tiền</th><th>Phê duyệt</th><th>Thao tác</th></tr>
          <tr class="filter"><td></td>${['Mã', 'Đơn vị duyệt', 'Người tạo', 'Ngày đề nghị', 'Loại', 'Mục đích', 'Thành tiền', 'Phê duyệt'].map((p) => `<td><input placeholder="${p}"></td>`).join('')}<td></td></tr></thead>
          <tbody>${H.myTickets.map((t, i) => `
            <tr class="${t.fresh ? 'fresh' : ''}"><td>${i + 1}</td><td>${t.id}</td><td>${t.unit}</td><td>${D.USER.short}</td><td>${t.date}</td><td>${t.type}</td>
            <td><a class="ep-link" data-open-ticket="${t.mine ? t.id : ''}">${esc(t.purpose)}</a>${t.version ? ` <span class="ep-ver">v${t.version}</span>` : ''}</td>
            <td class="num">${fmt(t.amount)}</td><td><span class="ep-step ${t.done ? 'done' : ''}">${t.step}</span></td>
            <td class="acts"><i class="ic g">⧉</i><i class="ic b">⎙</i><i class="ic b">⤓</i></td></tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function field(label, key, opts = {}) {
    const v = H.form[key] || '';
    const req = opts.req ? '<b class="req">*</b>' : '';
    const hl = '';
    if (opts.select) {
      return `<label class="ep-f${hl}"><span>${label}:${req}</span>
        <select data-field="${key}" class="${v ? '' : 'ph'}"><option value="">${opts.ph || 'Chọn...'}</option>
        ${opts.select.map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    }
    if (opts.area) return `<label class="ep-f wide${hl}"><span>${label}:${req}</span><textarea data-field="${key}" placeholder="${opts.ph || ''}">${esc(v)}</textarea></label>`;
    return `<label class="ep-f${hl}"><span>${label}:${req}</span><input data-field="${key}" value="${esc(v)}" placeholder="${opts.ph || ''}" ${opts.ro ? 'readonly class="ro"' : ''}></label>`;
  }

  function itemsTable() {
    const items = H.form.items;
    if (!items.length) {
      return `<table class="ep-table items"><thead><tr><th>STT</th><th>Loại chứng từ *<br>Ngày chứng từ *</th><th>Mã số thuế NCC *<br>Tên nhà cung cấp *</th><th>Tên hàng hóa/Dịch vụ *</th><th>Diễn giải hóa đơn *</th><th>Mẫu số | Ký hiệu<br>Số hóa đơn *</th><th>Loại tiền</th><th>Thành tiền</th><th>Thuế *</th><th>Tổng tiền</th></tr></thead>
      <tbody><tr><td>1</td><td><input placeholder="Chọn loại chứng từ..."><input placeholder="Chọn ngày..."></td><td><input placeholder="Chọn MST nhà cung ứng..."><input placeholder="Nhập tên NCC..."></td><td><input placeholder="Nhập tên hàng hóa"></td><td><input placeholder="Nhập diễn giải"></td><td><input placeholder="Mẫu số"><input placeholder="Nhập số HĐ"></td><td><input value="VND" readonly class="ro"></td><td><input readonly class="ro"></td><td><input placeholder="Chọn thuế..."></td><td><input readonly class="ro"></td></tr></tbody></table>`;
    }
    return `
      <div class="ep-invbars">${items.map((it) => `<div class="ep-invbar">Click để hiện hóa đơn : ${it.no} - ${esc(it.kind)} - ${esc(it.invoice.ncc || 'Chưa nhận diện')} - ${fmt(it.invoice.total)} VND · ${it.alloc.length} dòng phân bổ</div>`).join('')}</div>
      <table class="ep-table items">
        <thead><tr><th>STT</th><th>Loại chứng từ *<br>Ngày chứng từ *</th><th>Mã số thuế NCC *<br>Tên nhà cung cấp *</th><th>Tên hàng hóa/Dịch vụ *</th><th>Diễn giải hóa đơn *</th><th>Mẫu số | Ký hiệu<br>Số hóa đơn *</th><th>Loại tiền</th><th>Thành tiền</th><th>Thuế *</th><th>Tổng tiền</th></tr></thead>
        <tbody>${items.map((it) => `
          <tr class="inv-row ${it.stale ? 'stale' : ''}">
            <td class="stt">${it.no}<div class="ep-clip">📎<b>${it.docs.length}</b></div></td>
            <td><input value="${esc(it.invoice.type)}"><input value="${esc(it.invoice.date)}"></td>
            <td><input value="${esc(it.invoice.mst)}"><input value="${esc(it.invoice.ncc)}" data-item="${it.no}" data-ifield="ncc"></td>
            <td><textarea>${esc(it.invoice.goods)}</textarea></td>
            <td><textarea data-item="${it.no}" data-ifield="note">${esc(it.note || it.kind)}</textarea></td>
            <td><input value="${esc(it.invoice.kh)}"><input value="${esc(it.invoice.so)}"></td>
            <td><input value="VND" class="ro" readonly></td>
            <td class="num"><input class="ro num" readonly value="${fmt(it.invoice.amount)}"></td>
            <td><input value="${it.invoice.vat}%"></td>
            <td><input class="num" data-item="${it.no}" data-ifield="total" value="${fmt(it.invoice.total)}" title="Sửa số tiền: AI sẽ yêu cầu kiểm tra lại khoản này"></td>
          </tr>
          <tr class="alloc-head"><td></td><td colspan="3">Đơn vị - Dự án - Khoản mục ngân sách *</td><td colspan="2">Diễn giải chi tiết *</td><td>Kỳ NS</td><td colspan="3" class="num">Thành tiền</td></tr>
          ${it.alloc.map((a, j) => `
            <tr class="alloc ${a.budget ? '' : 'miss'}"><td class="sub">${it.no}.${j + 1}</td>
              <td colspan="3"><input value="${esc(a.budget || '')}" placeholder="Chọn đơn vị / dự án / ngân sách..."></td>
              <td colspan="2"><input value="${esc(a.who)}"></td>
              <td><input value="${a.period}"></td>
              <td colspan="3"><input class="num" value="${fmt(a.amount)}"></td></tr>`).join('')}
        `).join('')}
        </tbody>
      </table>
      <a class="ep-addrow">+ Thêm hóa đơn mới</a>`;
  }

  function totals() {
    const total = H.form.items.reduce((s, i) => s + (i.invoice.total || 0), 0);
    const adv = H.form.advance || 0;
    const rows = [['Tổng', total], ['Số tiền đã tạm ứng / trả trước', adv], ['Số tiền hoàn ứng', 0], ['Số tiền phải chi thêm', Math.max(total - adv, 0)], ['Số tiền thừa nộp lại', Math.max(adv - total, 0)]];
    return `<div class="ep-totals">${rows.map(([l, v]) => `<div><span>${l} :</span><input class="ro num" readonly value="${fmt(v)}"></div>`).join('')}</div>`;
  }

  function formPage() {
    const units = D.APPROVAL_UNITS.map((u) => u.id);
    const b = H.form.bank;
    return `
      <div class="ep-body">
        <div class="ep-h">➤ ${H.editing ? `SỬA ĐỀ NGHỊ ${H.ticketId}` : 'TẠO ĐỀ NGHỊ'}</div>
        <div class="ep-paytabs">${PAY_TABS.map((t) => `<button data-pay="${t}" class="${t === H.payType ? 'on' : ''}">${t}</button>`).join('')}</div>
        <div class="ep-grid">
          ${field('Ngày gửi', 'sent', { ro: true })}
          <label class="ep-f"><span>Người tạo đề nghị:<b class="req">*</b></span><input readonly class="ro" value="${D.USER.email} - Ngọc DB"></label>
          ${field('Hình thức thanh toán', 'method', { req: true, select: ['Chuyển khoản', 'Tiền mặt'], ph: 'Chọn hình thức thanh toán...' })}
          ${field('Bên nhận', 'receiver', { req: true, select: ['Nhà cung cấp', 'Cá nhân'], ph: 'Chọn bên nhận...' })}
          ${field('Đơn vị phê duyệt', 'approvalUnit', { req: true, select: units, ph: 'Chọn đơn vị phê duyệt...' })}
          ${field('Kỳ ngân sách', 'period', { req: true })}
          ${field('Tư cách pháp nhân', 'legal', { req: true, ph: 'Tự điền theo đơn vị phê duyệt' })}
          ${field('Thời hạn thanh toán', 'term', { req: true, select: ['Theo hợp đồng', 'Ngay', 'Hoàn ứng trong 15 ngày'], ph: 'Chọn thời hạn thanh toán...' })}
          ${field('Diễn giải chi phí', 'desc', { req: true, area: true, ph: 'Nhập diễn giải chi phí...' })}
          ${field('CC Email (email cách nhau bởi dấu ;)', 'cc', { ph: 'Chọn CC Email...' })}
          <div class="ep-f"><span class="red">Hồ sơ online</span><input type="checkbox"></div>
        </div>
        <div class="ep-sectabs"><button class="on">Kê khai chi phí</button><button>Kê khai thuế TNCN</button></div>
        <div class="ep-red">Đọc hóa đơn điện tử tổng hợp ☐</div>
        <div class="ep-tools"><span class="ep-blue">Nhập thông tin cho từng khoản chi phí hoặc</span>
          <button class="ep-btn ghost">Load hóa đơn điện tử tại đây</button><button class="ep-btn ghost">Đính kèm chứng từ cho đề nghị</button><button class="ep-btn ghost">Đính kèm XML</button></div>
        <div class="ep-tools"><button class="ep-btn blue">Xác thực các file Xml</button><button class="ep-btn blue">Tải hợp đồng từ eContract</button><button class="ep-btn green">Kiểm tra vượt budget</button></div>
        ${itemsTable()}
        ${totals()}
        <div class="ep-h2">Thông tin chuyển khoản</div>
        <table class="ep-table"><thead><tr><th>STT</th><th>Tài khoản số</th><th>Người hưởng lợi</th><th>Tại ngân hàng</th><th>Chi nhánh</th><th>Loại tiền</th><th>Số tiền</th></tr></thead>
          <tbody><tr><td>1</td><td><input value="${b ? b.acc : ''}"></td><td><input value="${b ? esc(b.name) : ''}"></td><td><input value="${b ? b.bank : ''}"></td><td><input value="${b ? b.branch : ''}"></td><td><input value="VND"></td>
          <td><input class="num" value="${fmt(Math.max(H.form.items.reduce((s, i) => s + i.invoice.total, 0) - (H.form.advance || 0), 0) || '')}"></td></tr></tbody></table>
        <div class="ep-h2">Ghi chú:</div><textarea class="ep-note" placeholder="Nhập ghi chú..."></textarea>
        <div class="ep-actions">
          <button class="ep-btn green" id="ep-send">Gửi</button><button class="ep-btn blue">Lưu bản nháp</button><button class="ep-btn yellow">Lưu bản mẫu</button><button class="ep-btn red" data-act="home">Hủy</button>
          <span id="ep-gate" class="ep-gate"></span>
        </div>
      </div>`;
  }

  function accList() {
    return `
      <div class="ep-body">
        <div class="ep-subtabs">${['Đề nghị của tôi', 'Chờ duyệt', 'Theo dõi', 'Đề nghị CC'].map((t) => `<button class="${t === 'Chờ duyệt' ? 'on' : ''}">${t}</button>`).join('')}</div>
        <table class="ep-table">
          <thead><tr><th>STT</th><th>Mã</th><th>Đơn vị duyệt</th><th>Người tạo</th><th>Ngày đề nghị</th><th>Loại</th><th>Mục đích</th><th>Thành tiền</th><th>Phê duyệt</th><th>Thao tác</th></tr></thead>
          <tbody>${D.ACC_TICKETS.map((t, i) => `
            <tr class="${H.accTicket === t.id ? 'sel' : ''}"><td>${i + 1}</td><td>${t.id}</td><td>${t.unit}</td><td>${t.creator}</td><td>${t.date}</td><td>${t.type}</td>
            <td><a class="ep-link" data-acc="${t.id}">${esc(t.purpose)}</a></td><td class="num">${fmt(t.amount)}</td><td><span class="ep-step">${t.step}</span></td>
            <td class="acts"><i class="ic g">✓</i><i class="ic r">✕</i><i class="ic b">⎙</i><i class="ic b">⤓</i></td></tr>`).join('')}
          </tbody></table>
      </div>`;
  }

  function accDetail() {
    const t = D.ACC_TICKETS.find((x) => x.id === H.accTicket);
    const sc = t.scenario ? D.SCENARIOS[t.scenario] : null;
    const items = sc ? sc.items.map((it) => (it.afterPick ? { ...it, ...it.afterPick } : it)) : [];
    return `
      <div class="ep-body">
        <a class="ep-back" data-act="acc-list">‹ Chờ duyệt</a>
        <table class="ep-kv">
          <tr><th>Mã đề nghị</th><td>${t.id}</td></tr>
          <tr><th>Đơn vị phê duyệt</th><td>${t.unit}</td></tr>
          <tr><th>Tư cách pháp nhân</th><td><input value="FCI - Cty TNHH FPT Smart Cloud"></td></tr>
          <tr><th>Ngày gửi</th><td>${t.date}</td></tr>
          <tr><th>Người tạo đề nghị</th><td>${t.creator}</td></tr>
          <tr><th>Diễn giải chi phí</th><td><input value="${esc(t.purpose)}"></td></tr>
          <tr><th>Kỳ ngân sách</th><td><input value="${sc ? sc.header.period : '11-2026'}"></td></tr>
        </table>
        <div class="ep-h2">Thành tiền: ${fmt(t.amount)}đ</div>
        <div class="ep-h2">Khoản chi phí</div>
        <table class="ep-table items">
          <thead><tr><th>STT</th><th>Loại chứng từ<br>Ngày chứng từ</th><th>Nhà cung cấp</th><th>Tên hàng hóa/Dịch vụ</th><th>Số hóa đơn</th><th>Dòng phân bổ</th><th>Thuế</th><th>Tổng tiền</th></tr></thead>
          <tbody>${items.map((it) => `
            <tr><td class="stt">${it.no}<div class="ep-clip">📎<b>${it.docs.length}</b></div></td><td><input value="${esc(it.invoice.type)}"><input value="${it.invoice.date}"></td>
            <td><input value="${esc(it.invoice.ncc)}"></td><td><input value="${esc(it.invoice.goods)}"></td><td><input value="${it.invoice.so}"></td>
            <td>${it.alloc.length} dòng</td><td><input value="${it.invoice.vat}%"></td><td><input class="num ro" readonly value="${fmt(it.invoice.total)}"></td></tr>`).join('') || '<tr><td colspan="8" class="muted">—</td></tr>'}
          </tbody></table>
        <table class="ep-kv"><tr><th>Trạng thái ngân sách</th><td><span class="dot g"></span> Trong ngân sách</td></tr><tr><th>Quy trình phê duyệt</th><td>${t.step}</td></tr>
          <tr><th>Bình luận</th><td><textarea placeholder="Nhập nhận xét..."></textarea></td></tr></table>
        <div class="ep-actions"><button class="ep-btn green">Duyệt</button><button class="ep-btn red">Từ chối</button><button class="ep-btn yellow">Reset</button></div>
      </div>`;
  }

  function render() {
    const host = $('#ep-host');
    if (H.page === 'config') { host.innerHTML = ''; host.classList.add('hidden'); return; }
    host.classList.remove('hidden');
    let body = '';
    if (H.page === 'home') body = homeUser();
    if (H.page === 'form') body = formPage();
    if (H.page === 'acc-list') body = accList();
    if (H.page === 'acc-detail') body = accDetail();
    host.innerHTML = header() + body;
    renderGate();
  }

  function renderGate() {
    const btn = $('#ep-send'); const lbl = $('#ep-gate');
    if (!btn) return;
    // Gửi luôn bấm được (trừ lúc AI đang kiểm tra). Bấm Gửi → AI validate → đạt mới tạo ticket.
    btn.disabled = !!H.gate.busy;
    btn.textContent = H.gate.busy ? 'Đang kiểm tra…' : 'Gửi';
    lbl.innerHTML = H.gate.busy ? '⏳ Trợ lý AI đang kiểm tra hồ sơ trước khi gửi…'
      : H.gate.blocked ? `🔒 Chưa tạo ticket: ${esc(H.gate.reason)}` : H.gate.reason ? `✓ ${esc(H.gate.reason)}` : '';
    lbl.className = 'ep-gate ' + (H.gate.busy ? '' : H.gate.blocked ? 'bad' : 'ok');
  }

  // ---------- Sự kiện người dùng trên ePayment ----------
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && $('#ep-host').contains(a)) {
      const act = a.dataset.act;
      if (act === 'home') { H.page = H.role === 'acc' ? 'acc-list' : 'home'; render(); emitCtx(); }
      if (act === 'new') { newForm(); }
      if (act === 'acc-list') { H.page = 'acc-list'; H.accTicket = null; render(); emitCtx(); }
    }
    const pay = e.target.closest('[data-pay]');
    if (pay) { H.payType = pay.dataset.pay; render(); emitCtx(); }
    const ot = e.target.closest('[data-open-ticket]');
    if (ot && ot.dataset.openTicket) openForm(ot.dataset.openTicket);
    const acc = e.target.closest('[data-acc]');
    if (acc) openAcc(acc.dataset.acc);
    if (e.target.id === 'ep-send' && !e.target.disabled) trySubmit();
  });

  document.addEventListener('change', (e) => {
    const f = e.target.dataset.field;
    if (f) {
      H.form[f] = e.target.value;
      if (f === 'approvalUnit') {
        const u = D.APPROVAL_UNITS.find((x) => x.id === e.target.value);
        H.form.legal = u ? u.legal : '';
        render(); emitCtx();
      }
      if (f === 'desc') formChanged({ field: 'desc', item: null });
      return;
    }
    const no = +e.target.dataset.item; const key = e.target.dataset.ifield;
    if (no && key) {
      const it = H.form.items.find((i) => i.no === no);
      if (key === 'total') {
        const old = it.invoice.total;
        const val = Number(String(e.target.value).replace(/[^\d]/g, '')) || 0;
        if (val === old) return;
        it.invoice.total = val;
        formChanged({ field: 'amount', item: no, old, new: val });
      } else if (key === 'ncc') {
        const old = it.invoice.ncc; it.invoice.ncc = e.target.value;
        formChanged({ field: 'vendor', item: no, old, new: e.target.value });
      } else if (key === 'note') {
        it.note = e.target.value;
        formChanged({ field: 'note', item: no });
      }
      render();
    }
  });

  function newForm() {
    H.page = 'form'; H.ticketId = null; H.editing = false; H.form = blankForm(); H.gate = { blocked: false, reason: '' };
    render(); emitCtx();
  }

  // Bấm Gửi: kiểm tra form tối thiểu, rồi để Trợ lý AI validate. AI gọi EP.submit() khi hồ sơ đạt.
  function trySubmit() {
    if (!H.form.approvalUnit) { toast('Chọn Đơn vị phê duyệt trước khi Gửi.'); return; }
    if (!H.form.items.length) { toast('Nhập khoản chi và đính kèm chứng từ trước khi Gửi.'); return; }
    if (window.AI && AI.beforeSubmit) AI.beforeSubmit(); else submit();
  }

  function submit() {
    const total = H.form.items.reduce((s, i) => s + i.invoice.total, 0);
    if (!H.form.approvalUnit) { toast('Chọn Đơn vị phê duyệt trước khi Gửi.'); return; }
    H.form.version += 1;
    if (!H.ticketId) {
      H.ticketId = '2231250';
      H.myTickets.unshift({ id: H.ticketId, unit: H.form.approvalUnit, date: '16-12-2026', type: H.payType === 'Tạm ứng' ? 'TU-CK' : 'TT-CK', purpose: H.form.desc || 'Đề nghị mới', amount: total, step: '1 / 7', fresh: true, mine: true, version: 1 });
    } else {
      const t = H.myTickets.find((x) => x.id === H.ticketId);
      if (t) { t.amount = total; t.version = H.form.version; t.fresh = true; }
    }
    window.AI && AI.onSubmitted({ ticketId: H.ticketId, version: H.form.version });
    toast(`Đã gửi đề nghị ${H.ticketId} · phiên bản v${H.form.version}`);
    H.page = 'home'; H.editing = false;
    render(); emitCtx();
  }

  function toast(text) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3100);
  }

  window.EP = {
    setRole, newForm, render, toast, ctx, fillDraft, updateItem, setGate, openForm, openAcc, submit,
    notifyUser(ticketId) { toast(`ePayment đã gửi thông báo yêu cầu bổ sung cho người đề nghị ticket ${ticketId}.`); },
    reset() { H.form = blankForm(); H.myTickets = D.MY_TICKETS.slice(); H.ticketId = null; H.editing = false; H.gate = { blocked: false, reason: '' }; H.payType = 'Thanh toán'; setRole(H.role); },
    setPayType(t) { H.payType = t; render(); emitCtx(); },
  };
})();
