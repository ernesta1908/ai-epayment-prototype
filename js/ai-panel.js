// Tab "Trợ lý AI" bên phải ePayment.
// Nguyên tắc: không chat tự do, chỉ hồ sơ + nút hành động. Mỗi khoản = 1 hóa đơn (kèm chứng từ) hoặc 1 hợp đồng.
//
// ePayment chỉ cần cung cấp cho tab AI 4 thứ (xem README):
//   1) ngữ cảnh: người dùng, đơn vị phê duyệt, loại thanh toán, mã ticket
//   2) nhận bản nháp do AI điền         3) báo khi form đổi số tiền / NCC
//   4) khóa nút Gửi theo kết quả kiểm tra
(() => {
  const D = window.EOS_DATA;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const now = () => new Date().toTimeString().slice(0, 5);

  const S = {
    ctx: null,
    collapsed: false,
    scenarioId: 's3',
    view: 'check', // check | history
    stage: 'idle', // idle | picking | processing | ready | filled
    progress: 0,
    qi: 0,
    files: [],
    items: [],
    general: [],
    open: 0, // khoản đang mở (index), -1 = vấn đề chung
    showOk: {}, // khoản no -> hiện các mục đạt
    edit: {}, // check id -> 'explain' | 'ticket'
    busy: new Set(),
    history: [],
    version: 0,
    ticketId: null,
    submittedScenario: null,
    todo: [
      { id: '2229431', title: '10 màn hình Dell 27"', text: 'Còn nợ biên bản giao nhận đủ chữ ký 2 bên.', btn: 'Tải lên' },
    ],
    acc: {}, // ticketId -> dữ liệu rà soát
    accDec: {}, // check id -> 'ok' | 'req'
  };

  const sc = () => D.SCENARIOS[S.scenarioId];
  const PROGRESS = ['Đọc chứng từ', 'Chia khoản theo hóa đơn / hợp đồng', 'Ghép chứng từ vào từng khoản', 'Tách phân bổ ngân sách', 'Kiểm tra theo checklist đơn vị'];

  // ================= Trạng thái =================
  const checksOf = (items, general) => [...items.flatMap((it) => it.checks.map((c) => ({ c, it }))), ...general.map((c) => ({ c, it: null }))];
  const missingBudget = (items) => items.reduce((n, i) => n + i.alloc.filter((a) => !a.budget).length, 0);

  function itemStatus(it) {
    if (S.busy.has(it.no)) return 'busy';
    if (it.stale) return 'stale';
    if (it.checks.some((c) => c.level === 'B' && c.status === 'missing')) return 'bad';
    if (it.checks.some((c) => c.status === 'warn') || it.alloc.some((a) => !a.budget)) return 'warn';
    return 'ok';
  }
  const issueCount = (checks) => checks.filter((c) => c.status === 'missing' || c.status === 'warn').length;

  function gate() {
    if (S.stage !== 'filled') return { blocked: false, reason: '' };
    if (S.busy.size) return { blocked: true, reason: 'AI đang kiểm tra lại…' };
    const stale = S.items.filter((i) => i.stale);
    if (stale.length) return { blocked: true, reason: `Khoản ${stale.map((i) => i.no).join(', ')} vừa đổi, cần kiểm tra lại` };
    const hard = checksOf(S.items, S.general).filter(({ c }) => c.level === 'B' && c.status === 'missing');
    if (hard.length) return { blocked: true, reason: `Thiếu ${hard.length} hồ sơ bắt buộc` };
    const warns = checksOf(S.items, S.general).filter(({ c }) => c.status === 'warn').length + missingBudget(S.items);
    return { blocked: false, reason: warns ? `Còn ${warns} cảnh báo chưa giải trình, kế toán sẽ xem` : 'Đủ hồ sơ, các cảnh báo đã giải trình' };
  }
  const syncGate = () => EP.setGate(gate());
  const log = (text, who = D.USER.name, version) => S.history.unshift({ time: now(), who, text, version });

  // ================= Luồng tạo đề nghị =================
  function run() {
    const qs = sc().questions;
    // Hỏi người dùng ở giữa tiến trình khi AI chưa chắc (bước 3–4)
    if (S.qi < qs.length && S.progress === 3) { render(); return; }
    if (S.progress >= PROGRESS.length) { S.stage = 'ready'; render(); return; }
    render();
    setTimeout(() => { S.progress++; run(); }, 600);
  }
  function answer() { S.qi++; if (S.qi >= sc().questions.length) S.progress++; run(); }

  function fill() {
    const s = sc();
    S.items = clone(s.items); S.general = clone(s.general);
    S.stage = 'filled'; S.open = 0; S.view = 'check';
    S.history = []; log(`Lập nháp ${S.items.length} khoản từ ${S.files.length} file`, 'Trợ lý AI');
    EP.fillDraft({ header: s.header, items: S.items.map((it) => ({ no: it.no, kind: it.kind, invoice: it.invoice, alloc: it.alloc, docs: it.docs })), advance: s.advance });
    syncGate(); render();
  }

  // ================= Hành động trên mục kiểm tra =================
  function find(id, src = S) {
    for (const it of src.items) { const c = it.checks.find((x) => x.id === id); if (c) return { c, it }; }
    return { c: src.general.find((x) => x.id === id), it: null };
  }
  // Chỉ kiểm tra lại đúng khoản bị ảnh hưởng
  function recheck(it, done) {
    const key = it ? it.no : 0;
    S.busy.add(key); syncGate(); render();
    setTimeout(() => { S.busy.delete(key); done(); syncGate(); render(); }, 1200);
  }

  const actions = {
    upload(id, sample) {
      const { c, it } = find(id);
      const file = (c.title.replace(/^Thiếu /, '').slice(0, 30)) + (sample ? ' (mẫu)' : '') + '.pdf';
      recheck(it, () => {
        c.status = 'ok'; c.detail = `Đã có "${file}".`;
        if (it) it.docs.push(file);
        log(`Tải lên ${file}${it ? ' · khoản ' + it.no : ''}`);
      });
    },
    explain(id, text) {
      const { c } = find(id);
      if (!text.trim()) return;
      c.explanation = text.trim(); c.status = 'resolved'; delete S.edit[id];
      log(`Giải trình: ${c.title.slice(0, 40)}…`);
      syncGate();
    },
    ticket(id, tid) {
      const { c, it } = find(id);
      const t = D.VISIBLE_TICKETS[tid.trim()];
      if (!t) { c.error = `Không mở được ticket ${tid || '…'}: bạn không có quyền xem hoặc ticket không tồn tại.`; return; }
      recheck(it, () => {
        c.status = 'ok'; delete c.error; delete S.edit[id];
        c.detail = `Dùng hợp đồng ở ticket ${tid}. AI chỉ đọc ${t.query} (${t.read}).`;
        log(`Dẫn chiếu hợp đồng ở ticket ${tid}`);
      });
    },
    pickType(id, type) {
      const { it } = find(id);
      if (!type) return;
      recheck(it, () => {
        if (it.afterPick && type === 'Vé máy bay') Object.assign(it, clone(it.afterPick));
        else { it.kind = type; it.checks = [{ id: id + 'x', level: 'I', status: 'info', title: `Bạn chỉ định loại: ${type}`, detail: 'Kế toán sẽ thấy ghi chú này.' }]; }
        delete it.afterPick;
        EP.updateItem(it.no, { kind: it.kind, invoice: it.invoice });
        log(`Chỉ định loại hồ sơ khoản ${it.no}: ${type}`);
      });
    },
    budget(no, i, val) {
      const it = S.items.find((x) => x.no === no);
      it.alloc[i].budget = val || null;
      EP.updateItem(no, { alloc: it.alloc });
      log(`Chọn mã ngân sách dòng ${no}.${i + 1}`);
      syncGate();
    },
    recheckChanged() {
      S.items.filter((i) => i.stale).forEach((it) => recheck(it, () => {
        const allocSum = it.alloc.reduce((s, a) => s + a.amount, 0);
        it.checks = it.checks.filter((c) => !c.id.startsWith('chg-'));
        if (it.stale.field === 'amount' && it.invoice.total !== allocSum) {
          it.checks.unshift({ id: 'chg-' + it.no, level: 'W', status: 'warn', title: `Số tiền ${fmt(it.invoice.total)} khác hóa đơn ${fmt(allocSum)}`, detail: 'Sửa lại trên form hoặc giải trình.', actions: ['explain'] });
        }
        if (it.stale.field === 'vendor') {
          it.checks.unshift({ id: 'chg-' + it.no, level: 'W', status: 'warn', title: 'Tên NCC trên form khác hóa đơn', detail: 'Kiểm tra lại tài khoản nhận tiền.', actions: ['explain'] });
        }
        delete it.stale;
        log(`Kiểm tra lại khoản ${it.no} (chỉ khoản đã đổi)`, 'Trợ lý AI');
      }));
    },
  };

  // ================= Sự kiện từ ePayment =================
  function onCtx(ctx) {
    S.ctx = ctx;
    if (ctx.role === 'user' && ctx.page === 'form' && S.stage === 'filled') syncGate();
    render();
  }
  function onFormChanged(p) {
    if (S.stage !== 'filled') return;
    if (p.field === 'amount' || p.field === 'vendor') {
      // Thông tin quan trọng (số tiền, NCC, người nhận) → bắt buộc kiểm tra lại khoản đó
      const it = S.items.find((i) => i.no === p.item);
      if (p.field === 'amount') it.invoice.total = p.new;
      it.stale = p; S.open = S.items.indexOf(it); S.view = 'check';
      log(p.field === 'amount' ? `Sửa số tiền khoản ${p.item}: ${fmt(p.old)} → ${fmt(p.new)}` : `Sửa nhà cung cấp khoản ${p.item}`);
    } else {
      log('Sửa diễn giải — không cần kiểm tra lại');
    }
    syncGate(); render();
  }
  function onSubmitted({ ticketId, version }) {
    S.ticketId = ticketId; S.version = version;
    log(`Gửi đề nghị`, D.USER.name, version);
    S.submittedScenario = S.scenarioId; S.acc = {};
    render();
  }

  // ================= Render: thành phần dùng chung =================
  const tag = (kind, text) => `<span class="tag ${kind}">${text}</span>`;
  const LEVEL = { B: tag('bad', 'Bắt buộc'), W: tag('warn', 'Cảnh báo'), I: '' };
  const ICON = { ok: '✓', missing: '!', warn: '!', resolved: '✓', info: 'i' };

  function head(sub) {
    return `<header class="ai-head"><div><b>✦ Trợ lý AI</b><small>${sub}</small></div><button class="icon" data-a="collapse" title="Thu gọn">⟩</button></header>`;
  }
  function tabs(list, cur) {
    return `<nav class="ai-tabs">${list.map(([id, label]) => `<button class="${id === cur ? 'on' : ''}" data-a="view" data-v="${id}">${label}</button>`).join('')}</nav>`;
  }

  function checkRow(c, mode) {
    const open = c.status === 'missing' || c.status === 'warn';
    const acts = open ? c.actions || [] : [];
    const dec = S.accDec[c.id];
    let html = `<div class="chk s-${c.status}">
      <span class="ico">${ICON[c.status]}</span>
      <div class="chk-body">
        <div class="chk-title">${esc(c.title)} ${LEVEL[c.level]} ${c.status === 'resolved' ? tag('info', 'Đã giải trình') : ''} ${dec ? (dec === 'ok' ? tag('ok', 'Kế toán chấp nhận') : tag('bad', 'Yêu cầu bổ sung')) : ''}</div>
        ${c.detail ? `<div class="chk-detail">${esc(c.detail)}</div>` : ''}
        ${c.explanation ? `<div class="quote"><small>${mode === 'acc' ? 'Người đề nghị giải trình' : 'Giải trình của bạn'}</small>${esc(c.explanation)}</div>` : ''}
        ${c.error ? `<div class="error">${esc(c.error)}</div>` : ''}`;
    if (mode === 'user' && acts.length && !S.edit[c.id]) {
      html += `<div class="row-acts">
        ${acts.includes('pickType') ? `<select data-a="pickType" data-id="${c.id}"><option value="">Chọn loại hồ sơ…</option>${['Vé máy bay', 'Hóa đơn GTGT', 'Bảng kê', 'Khác'].map((o) => `<option>${o}</option>`).join('')}</select>` : ''}
        ${acts.includes('upload') ? `<button class="btn sm pri" data-a="upload" data-id="${c.id}">Tải lên</button>` : ''}
        ${acts.includes('sample') ? `<button class="btn sm" data-a="sample" data-id="${c.id}">Dùng file mẫu</button>` : ''}
        ${acts.includes('otherTicket') ? `<button class="btn sm" data-a="edit" data-v="ticket" data-id="${c.id}">Có ở ticket khác</button>` : ''}
        ${acts.includes('explain') ? `<button class="btn sm" data-a="edit" data-v="explain" data-id="${c.id}">Giải trình</button>` : ''}
      </div>`;
    }
    if (S.edit[c.id] === 'explain') {
      html += `<div class="inline-form"><textarea id="f-${c.id}" rows="3" placeholder="Lý do / thông tin cho kế toán…"></textarea>
        <div class="row-acts"><button class="btn sm pri" data-a="saveExplain" data-id="${c.id}">Lưu giải trình</button><button class="btn sm ghost" data-a="cancelEdit" data-id="${c.id}">Hủy</button></div></div>`;
    }
    if (S.edit[c.id] === 'ticket') {
      html += `<div class="inline-form"><div class="row-acts"><input id="f-${c.id}" placeholder="Mã ticket, vd 2229871"><button class="btn sm pri" data-a="saveTicket" data-id="${c.id}">Kiểm tra</button><button class="btn sm ghost" data-a="cancelEdit" data-id="${c.id}">Hủy</button></div>
        <small class="muted">AI chỉ mở được ticket bạn có quyền xem.</small></div>`;
    }
    if (mode === 'acc' && (c.status === 'warn' || c.status === 'resolved' || c.status === 'missing') && !dec) {
      html += `<div class="row-acts"><button class="btn sm" data-a="accDec" data-v="ok" data-id="${c.id}">Chấp nhận</button><button class="btn sm" data-a="accDec" data-v="req" data-id="${c.id}">Yêu cầu bổ sung</button></div>`;
    }
    return html + '</div></div>';
  }

  function allocTable(it, mode) {
    if (it.alloc.length < 2 && it.alloc.every((a) => a.budget)) {
      const a = it.alloc[0];
      return `<div class="kv"><span>Ngân sách</span><b>${esc(a.budget)} · kỳ ${a.period}</b></div>`;
    }
    return `<div class="alloc"><div class="alloc-title">Phân bổ ngân sách · ${it.alloc.length} dòng</div>
      ${it.alloc.map((a, i) => `<div class="alloc-row ${a.budget ? '' : 'miss'}">
        <div><div>${esc(a.who)}</div><small>${a.budget ? esc(a.budget) : mode === 'user'
          ? `<select data-a="budget" data-no="${it.no}" data-i="${i}"><option value="">Chọn mã ngân sách…</option>${Object.values(D.BUDGET).map((o) => `<option>${o}</option>`).join('')}</select>`
          : '<span class="red">Chưa chọn mã ngân sách</span>'} · kỳ ${a.period}</small></div>
        <b>${fmt(a.amount)}</b></div>`).join('')}</div>`;
  }

  function itemCard(it, idx, total, mode, openIdx) {
    const st = itemStatus(it);
    const isOpen = idx === openIdx;
    const n = issueCount(it.checks) + it.alloc.filter((a) => !a.budget).length;
    const okChecks = it.checks.filter((c) => c.status === 'ok' || c.status === 'info');
    const otherChecks = it.checks.filter((c) => !okChecks.includes(c));
    const showOk = S.showOk[it.no];
    return `<section class="acc-item ${isOpen ? 'open' : ''} st-${st}">
      <button class="acc-head" data-a="open" data-v="${idx}">
        <span class="dot"></span>
        <span class="acc-name"><b>Khoản ${it.no} · ${esc(it.kind)}</b><small>${esc(it.invoice.ncc || 'Chưa nhận diện được chứng từ')}</small></span>
        <span class="acc-amt">${fmt(it.invoice.total)}</span>
        ${n ? `<span class="count">${n}</span>` : st === 'ok' ? '<span class="okmark">✓</span>' : ''}
      </button>
      ${isOpen ? `<div class="acc-body">
        ${it.stale ? `<div class="notice purple">Bạn vừa đổi ${it.stale.field === 'amount' ? 'số tiền' : 'nhà cung cấp'} của khoản này. AI cần kiểm tra lại trước khi gửi.<button class="btn sm pri" data-a="recheckChanged">Kiểm tra lại khoản ${it.no}</button></div>` : ''}
        ${S.busy.has(it.no) ? '<div class="notice"><i class="spin"></i>Đang kiểm tra lại khoản này…</div>' : ''}
        <div class="kv"><span>Chứng từ</span><b>${it.invoice.so ? esc(it.invoice.type + ' ' + it.invoice.so) : '—'} · ${it.docs.length} file</b></div>
        ${otherChecks.map((c) => checkRow(c, mode)).join('')}
        ${okChecks.length ? `<button class="link" data-a="toggleOk" data-v="${it.no}">${showOk ? 'Ẩn' : 'Xem'} ${okChecks.length} mục đạt</button>` : ''}
        ${showOk ? okChecks.map((c) => checkRow(c, mode)).join('') : ''}
        ${allocTable(it, mode)}
        ${mode === 'acc' ? `<button class="link" data-a="accUpload" data-v="${it.no}">+ Kế toán tải bổ sung cho khoản này</button>` : ''}
        <button class="btn next" data-a="open" data-v="${idx + 1 < total ? idx + 1 : -1}">${idx + 1 < total ? `Xong, sang khoản ${idx + 2}` : 'Xong, xem vấn đề chung'} →</button>
      </div>` : ''}
    </section>`;
  }

  function generalCard(general, validated, mode, openIdx) {
    const n = issueCount(general);
    const isOpen = openIdx === -1;
    return `<section class="acc-item ${isOpen ? 'open' : ''} st-${n ? 'warn' : 'ok'}">
      <button class="acc-head" data-a="open" data-v="-1"><span class="dot"></span><span class="acc-name"><b>Vấn đề chung</b><small>Áp cho cả bộ hồ sơ</small></span>${n ? `<span class="count">${n}</span>` : '<span class="okmark">✓</span>'}</button>
      ${isOpen ? `<div class="acc-body">${general.map((c) => checkRow(c, mode)).join('')}
        <div class="validated"><b>AI đã xác thực</b>${validated.map((v) => `<div>✓ ${esc(v)}</div>`).join('')}</div></div>` : ''}
    </section>`;
  }

  function historyView(history) {
    if (!history.length) return '<p class="empty">Chưa có thay đổi.</p>';
    return `<ol class="timeline">${history.map((h) => `<li class="${h.version ? 'ver' : ''}"><small>${h.time} · ${esc(h.who)}</small><div>${esc(h.text)} ${h.version ? tag('info', 'Phiên bản ' + h.version) : ''}</div></li>`).join('')}</ol>
      <p class="hint">Mỗi lần gửi lưu một phiên bản. AI nhớ hồ sơ đã kiểm tra, chỉ kiểm tra phần mới thêm hoặc bị đổi.</p>`;
  }

  // ================= Render: người đề nghị =================
  function userHome() {
    return `<div class="ai-body">
      <div class="hero"><b>Tạo đề nghị từ chứng từ</b><p>Chọn bộ hồ sơ, tải chứng từ lên. AI chia theo từng khoản, điền nháp vào form và báo thiếu gì.</p>
        <div class="sets">Đang hỗ trợ: ${Object.values(D.SCENARIOS).filter((x) => x.phase === 1).map((x) => tag('info', esc(x.label))).join(' ')}</div>
        <button class="btn pri block" data-a="newForm">Bắt đầu</button></div>
      ${S.todo.length ? `<h4>Cần bạn xử lý</h4>${S.todo.map((t) => `<div class="todo"><div><b>${t.id} · ${esc(t.title)}</b><small>${esc(t.text)}</small></div><button class="btn sm">${t.btn}</button></div>`).join('')}` : ''}
    </div>`;
  }

  function userForm() {
    const ctx = S.ctx;
    if (!D.AI_PAYMENT_TYPES.includes(ctx.paymentType)) {
      return `<div class="ai-body"><div class="empty-state"><b>Chưa hỗ trợ loại "${esc(ctx.paymentType)}"</b><p>Giai đoạn 1 AI hỗ trợ: ${D.AI_PAYMENT_TYPES.join(', ')}.</p></div></div>`;
    }
    const unit = D.APPROVAL_UNITS.find((u) => u.id === ctx.approvalUnit);
    if (!unit) {
      return `<div class="ai-body"><div class="empty-state"><div class="big">①</div><b>Chọn Đơn vị phê duyệt trên form</b>
        <p>Mỗi đơn vị có quy định hồ sơ riêng. Chọn đơn vị xong, AI mới nạp đúng checklist và mở phần tải chứng từ.</p></div></div>`;
    }
    if (!unit.from) {
      return `<div class="ai-body"><div class="empty-state"><b>${unit.id} chưa cấu hình checklist</b><p>Liên hệ kế toán đơn vị. Bạn vẫn tạo đề nghị trên form như bình thường.</p></div></div>`;
    }
    const unitLine = `<div class="unit">Quy định: <b>${unit.checklist}</b> · ${unit.id}</div>`;

    if (S.stage === 'idle' || S.stage === 'picking') {
      return `<div class="ai-body">${unitLine}
        ${setPicker()}
        ${prepCard(sc())}
        <button class="drop" data-a="pick"><b>Kéo thả hoặc chọn chứng từ</b><small>PDF, XML, ảnh, bản scan · nhiều file một lần</small></button>
        <p class="hint">Chưa đủ hồ sơ vẫn tải lên được. AI sẽ chỉ ra còn thiếu gì.</p>
        ${S.stage === 'picking' ? picker() : ''}</div>`;
    }
    if (S.stage === 'processing') {
      const q = sc().questions[S.qi];
      const asking = q && S.progress === 3;
      const pct = Math.round((S.progress / PROGRESS.length) * 100);
      return `<div class="ai-body">${unitLine}
        <div class="progress"><div class="bar"><i style="width:${pct}%"></i></div><small>${PROGRESS[Math.min(S.progress, PROGRESS.length - 1)]}… · ${S.files.length} file</small></div>
        ${asking ? `<div class="question"><small>AI cần bạn xác nhận · ${S.qi + 1}/${sc().questions.length}</small><p>${esc(q.q)}</p>
          ${q.options.map(([a, b]) => `<button class="choice" data-a="answer"><b>${a}</b><small>${b}</small></button>`).join('')}</div>` : ''}
      </div>`;
    }
    if (S.stage === 'ready') {
      const s = sc();
      return `<div class="ai-body">${unitLine}
        <div class="hero ok"><b>Đã chuẩn bị xong</b><p>${s.items.length} khoản · ${fmt(s.items.reduce((a, i) => a + i.invoice.total, 0))}đ · ${S.files.length} file${s.secs ? ` · xử lý trong ${s.secs} giây` : ''}</p>
          <button class="btn pri block" data-a="fill">Điền vào form</button><small>Bạn xem lại trên form rồi tự bấm Gửi.</small></div></div>`;
    }
    // Đã điền: kết quả kiểm tra theo từng khoản
    const g = gate();
    const body = S.view === 'history' ? historyView(S.history) : `
      <div class="status ${g.blocked ? 'bad' : 'ok'}"><b>${g.blocked ? 'Chưa gửi được' : 'Gửi được'}</b><span>${esc(g.reason)}</span></div>
      ${S.items.map((it, i) => itemCard(it, i, S.items.length, 'user', S.open)).join('')}
      ${generalCard(S.general, sc().validated, 'user', S.open)}`;
    return tabs([['check', 'Kiểm tra'], ['history', `Lịch sử${S.version ? ' · v' + S.version : ''}`]], S.view) + `<div class="ai-body">${body}</div>`;
  }

  // Chọn bộ hồ sơ (khoản chi). Phase 1 có 4 bộ; bộ khác hiện mờ và ghi phase.
  const LATER = [['Quà tặng khách hàng', 2], ['Visa, hộ chiếu', 2], ['Chi cho cá nhân theo bảng kê', 2], ['Mua hàng hóa, tài sản', 3], ['Dịch vụ định kỳ theo hợp đồng', 3]];
  function setPicker() {
    const p1 = Object.values(D.SCENARIOS).filter((x) => x.phase === 1);
    return `<label class="field setpick"><span>Bộ hồ sơ (khoản chi)</span>
      <select data-a="pickSet">${p1.map((x) => `<option value="${x.id}" ${x.id === S.scenarioId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
        ${sc().phase ? '' : `<option value="${S.scenarioId}" selected>${esc(sc().label)} (mẫu nâng cao)</option>`}
        <optgroup label="Các phase sau">${LATER.map(([n, ph]) => `<option disabled>${n} · Phase ${ph}</option>`).join('')}</optgroup></select></label>`;
  }
  function prepCard(s) {
    if (!s.prep) return '';
    const lv = (l) => (l === 'B' ? tag('bad', 'Bắt buộc') : tag('warn', 'Khi có điều kiện'));
    return `<div class="prep"><b>Bạn cần chuẩn bị</b>
      <ul>${s.prep.map(([l, d, c]) => `<li><div>${esc(d)} ${lv(l)}</div>${c ? `<small>${esc(c)}</small>` : ''}</li>`).join('')}</ul>
      <b>AI sẽ làm</b>
      <ol>${s.aiDoes.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="steps">${['Tải chứng từ', 'Trả lời AI', 'Điền form', 'Bổ sung / giải trình', 'Gửi'].map((x, i) => `<span><i>${i + 1}</i>${x}</span>`).join('')}</div>
    </div>`;
  }

  function picker() {
    const s = sc();
    return `<div class="modal"><div class="dialog"><header><b>Chọn chứng từ</b><small>Mô phỏng hộp chọn file · ${esc(s.title)}</small></header>
      <div class="dialog-list">${s.files.map((f) => `<label><input type="checkbox" checked> ${esc(f.name)}</label>`).join('')}</div>
      <footer><span>${s.files.length} file</span><button class="btn sm ghost" data-a="pickCancel">Hủy</button><button class="btn sm pri" data-a="picked">Mở</button></footer></div></div>`;
  }

  // ================= Render: kế toán =================
  const DEFAULT_EXPL = {
    'c1-4': 'Tờ trình của chị Mai đang chờ duyệt, sẽ bổ sung sau. Tính vào AI Conversation.',
    'c1-5': 'Khách hàng dời lịch họp sang 21/11, trưởng bộ phận đã đồng ý qua email.',
    'g-1': 'Đã yêu cầu NCC gửi giấy ủy quyền 2026.',
    'p-5': 'Phát sinh 2 ca vệ sinh ngoài giờ sau sự kiện 20/11, có xác nhận của HCNS.',
    'k3-3': 'Khách hàng dời buổi nghiệm thu sang sáng 05/12, trưởng bộ phận đã đồng ý qua email.',
    'k5-8': 'Chuyến 11/12 là ra sân bay do chuyến bay về đổi giờ, đã có email hãng bay.',
    'k6-4': 'Khách hàng chiến lược, Giám đốc TTKD đã duyệt vượt hạn mức qua email ngày 27/11.',
  };
  function accData(id) {
    if (S.acc[id]) return S.acc[id];
    const t = D.ACC_TICKETS.find((x) => x.id === id);
    if (!t || !t.scenario) return null;
    const s = D.SCENARIOS[t.scenario];
    let items, general;
    if (S.submittedScenario === t.scenario) { items = clone(S.items); general = clone(S.general); }
    else {
      // Bộ hồ sơ mẫu: người dùng đã xử lý xong các mục bắt buộc và giải trình cảnh báo
      items = clone(s.items).map((it) => {
        if (it.afterPick) { Object.assign(it, it.afterPick); delete it.afterPick; }
        it.checks.forEach((c) => { if (c.status === 'missing') { c.status = 'ok'; c.detail = 'Đã bổ sung.'; } });
        it.alloc.forEach((a) => { if (!a.budget) a.budget = D.BUDGET.CONV; });
        return it;
      });
      general = clone(s.general);
      [...items.flatMap((i) => i.checks), ...general].forEach((c) => { if (DEFAULT_EXPL[c.id]) { c.explanation = DEFAULT_EXPL[c.id]; c.status = 'resolved'; } });
    }
    S.acc[id] = { t, s, items, general, open: 0, view: 'check',
      history: [{ time: '09:12', who: t.creator, text: 'Gửi đề nghị', version: 1 }] };
    return S.acc[id];
  }

  function accPanel() {
    const ctx = S.ctx;
    if (ctx.page !== 'acc-detail') {
      return head('Rà soát cho kế toán') + `<div class="ai-body"><p class="hint">AI đã đọc trước ${D.ACC_TICKETS.length} đề nghị chờ duyệt.</p>
        ${D.ACC_TICKETS.map((t) => `<button class="ticket" data-a="openAcc" data-v="${t.id}"><b>${t.id}</b><span>${esc(t.purpose)}</span><div>${t.tags.map(([k, x]) => tag(k, x)).join('')}</div></button>`).join('')}</div>`;
    }
    const d = accData(ctx.accTicket);
    if (!d) return head('Rà soát cho kế toán') + '<div class="ai-body"><div class="hero ok"><b>Đạt toàn bộ checklist</b><p>Không có cảnh báo hay giải trình.</p></div></div>';
    const reqs = Object.entries(S.accDec).filter(([id, v]) => v === 'req' && find(id, d).c).length;
    const body = d.view === 'history' ? historyView(d.history) : `
      <div class="summary"><b>${esc(d.s.title)}</b><small>${esc(d.t.creator)} · ${d.items.length} khoản · ${fmt(d.t.amount)}đ</small></div>
      ${d.items.map((it, i) => itemCard(it, i, d.items.length, 'acc', d.open)).join('')}
      ${generalCard(d.general, d.s.validated, 'acc', d.open)}
      <button class="btn pri block" data-a="sendReq" ${reqs ? '' : 'disabled'}>Gửi yêu cầu bổ sung${reqs ? ` (${reqs} mục)` : ''}</button>`;
    return head('Rà soát cho kế toán') + tabs([['check', 'Rà soát'], ['history', 'Lịch sử']], d.view) + `<div class="ai-body">${body}</div>`;
  }

  // ================= Render =================
  function render() {
    const el = document.getElementById('ai-root');
    if (!el || !S.ctx) return;
    document.body.classList.toggle('ai-collapsed', S.collapsed);
    if (S.ctx.role === 'config') { el.innerHTML = ''; return; }
    if (S.collapsed) { el.innerHTML = '<button class="ai-rail" data-a="collapse">✦ Trợ lý AI</button>'; return; }
    if (S.ctx.role === 'acc') { el.innerHTML = accPanel(); return; }
    el.innerHTML = head('Tab riêng, không đổi màn ePayment') + (S.ctx.page === 'home' ? userHome() : userForm());
  }

  // ================= Sự kiện trong tab AI =================
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#ai-root [data-a]');
    if (!b || b.tagName === 'SELECT') return;
    const { a, v, id } = b.dataset;
    const acc = S.ctx.role === 'acc' ? accData(S.ctx.accTicket) : null;
    const handlers = {
      collapse: () => { S.collapsed = !S.collapsed; },
      newForm: () => EP.newForm(),
      pick: () => { S.stage = 'picking'; },
      pickCancel: () => { S.stage = 'idle'; },
      picked: () => { S.files = clone(sc().files); S.stage = 'processing'; S.progress = 0; S.qi = 0; run(); },
      answer,
      fill,
      view: () => { if (acc) acc.view = v; else S.view = v; },
      open: () => { if (acc) acc.open = acc.open === +v ? null : +v; else S.open = S.open === +v ? null : +v; },
      toggleOk: () => { S.showOk[v] = !S.showOk[v]; },
      upload: () => actions.upload(id, false),
      sample: () => actions.upload(id, true),
      edit: () => { S.edit[id] = v; },
      cancelEdit: () => { delete S.edit[id]; },
      saveExplain: () => actions.explain(id, document.getElementById('f-' + id).value),
      saveTicket: () => actions.ticket(id, document.getElementById('f-' + id).value),
      recheckChanged: () => actions.recheckChanged(),
      openAcc: () => EP.openAcc(v),
      accDec: () => {
        S.accDec[id] = v;
        acc.history.unshift({ time: now(), who: D.ACC.name, text: `${v === 'ok' ? 'Chấp nhận' : 'Yêu cầu bổ sung'}: ${find(id, acc).c.title.slice(0, 40)}…` });
      },
      accUpload: () => {
        // Kế toán tự bổ sung → AI chỉ kiểm tra lại khoản liên quan
        const it = acc.items.find((x) => x.no === +v);
        S.busy.add(it.no); render();
        setTimeout(() => {
          S.busy.delete(it.no);
          const f = `KT bổ sung khoản ${it.no}.pdf`;
          it.docs.push(f);
          it.checks.filter((c) => c.status !== 'ok' && c.status !== 'info').forEach((c) => { c.status = 'ok'; c.detail = `Kế toán đã bổ sung "${f}".`; delete S.accDec[c.id]; });
          acc.history.unshift({ time: now(), who: D.ACC.name, text: `Bổ sung ${f} · AI chỉ kiểm tra lại khoản ${it.no}`, version: acc.history.filter((h) => h.version).length + 1 });
          render();
        }, 1200);
      },
      sendReq: () => {
        const n = Object.entries(S.accDec).filter(([cid, x]) => x === 'req' && find(cid, acc).c).length;
        acc.history.unshift({ time: now(), who: D.ACC.name, text: `Gửi yêu cầu bổ sung ${n} mục` });
        S.todo.unshift({ id: S.ctx.accTicket, title: 'Kế toán yêu cầu bổ sung', text: `${n} mục cần bổ sung, xem trong tab Kiểm tra.`, btn: 'Mở' });
        EP.notifyUser(S.ctx.accTicket);
        S.accDec = {};
      },
    };
    if (handlers[a]) { handlers[a](); render(); }
  });
  document.addEventListener('change', (e) => {
    const s = e.target.closest('#ai-root select[data-a]');
    if (!s) return;
    if (s.dataset.a === 'pickType') actions.pickType(s.dataset.id, s.value);
    if (s.dataset.a === 'budget') actions.budget(+s.dataset.no, +s.dataset.i, s.value);
    if (s.dataset.a === 'pickSet') { window.AI.setScenario(s.value); window.SIM && SIM.syncScenario(s.value); }
    render();
  });

  window.AI = {
    onCtx, onFormChanged, onSubmitted, render,
    setScenario(id) {
      Object.assign(S, { scenarioId: id, stage: 'idle', items: [], general: [], files: [], history: [], view: 'check', open: 0, ticketId: null, version: 0, edit: {}, showOk: {} });
      EP.setGate({ blocked: false, reason: '' });
    },
    reset() { this.setScenario(S.scenarioId); S.acc = {}; S.accDec = {}; S.submittedScenario = null; S.todo = S.todo.slice(-1); },
  };
})();
