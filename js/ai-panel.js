// Tab "Trợ lý AI" bên phải ePayment.
// Giai đoạn này AI CHỈ VALIDATE hồ sơ, không lập hồ sơ / không điền form.
// Người dùng tự nhập form và đính kèm chứng từ trên ePayment. Bấm Gửi → AI kiểm tra → đạt mới tạo ticket.
// Nguyên tắc: không chat tự do, chỉ kết quả kiểm tra + nút hành động. Mỗi khoản = 1 hóa đơn (kèm chứng từ) hoặc 1 hợp đồng.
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
    stage: 'idle', // idle (form trống) | draft (đã nhập, chưa kiểm tra) | validating | filled (đã có kết quả kiểm tra)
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
  const PROGRESS = ['Đọc chứng từ đính kèm', 'Nhận diện bộ hồ sơ', 'Đối chiếu chứng từ với form', 'Kiểm tra theo checklist đơn vị'];

  // ================= Trạng thái =================
  const checksOf = (items, general) => [...items.flatMap((it) => it.checks.map((c) => ({ c, it }))), ...general.map((c) => ({ c, it: null }))];
  const missingBudget = (items) => items.reduce((n, i) => n + i.alloc.filter((a) => !a.budget).length, 0);

  function itemStatus(it) {
    if (S.busy.has(it.no)) return 'busy';
    if (it.stale) return 'stale';
    if (it.checks.some((c) => (c.level === 'B' || c.level === 'K1') && c.status === 'missing')) return 'bad';
    if (it.checks.some((c) => c.status === 'warn' || c.status === 'ask') || it.alloc.some((a) => !a.budget)) return 'warn';
    return 'ok';
  }
  const issueCount = (checks) => checks.filter((c) => c.status === 'missing' || c.status === 'warn' || c.status === 'ask').length;

  function gate() {
    if (S.stage !== 'filled') return { blocked: false, reason: '' };
    if (S.busy.size) return { blocked: true, reason: 'AI đang kiểm tra lại…' };
    const stale = S.items.filter((i) => i.stale);
    if (stale.length) return { blocked: true, reason: `Khoản ${stale.map((i) => i.no).join(', ')} vừa đổi, cần kiểm tra lại` };
    const hard = checksOf(S.items, S.general).filter(({ c }) => (c.level === 'B' || c.level === 'K1') && c.status === 'missing');
    const warns = checksOf(S.items, S.general).filter(({ c }) => c.status === 'warn').length + missingBudget(S.items);
    const asks = checksOf(S.items, S.general).filter(({ c }) => c.status === 'ask').length;
    if (hard.length || warns || asks) return { blocked: true, reason: [hard.length && `thiếu ${hard.length} hồ sơ bắt buộc`, asks && `${asks} mục cần bạn bổ sung thông tin`, warns && `${warns} mục cần bổ sung hoặc ghi lý do`].filter(Boolean).join(', ') };
    return { blocked: false, reason: 'Hồ sơ đạt. Bấm Gửi để tạo ticket.' };
  }
  const syncGate = () => EP.setGate({ ...gate(), busy: S.stage === 'validating' || S.busy.size > 0 });
  const log = (text, who = D.USER.name, version) => S.history.unshift({ time: now(), who, text, version });

  // ================= Trường hợp AI cần người lập bổ sung thông tin =================
  const OTHER = 'Người khác (không có trong tờ trình)';
  // Hóa đơn phòng nhiều người: ghép từng mã đặt phòng trên bảng kê với 1 người trong tờ trình
  function refreshRooms(c) {
    const un = c.rooms.filter((r) => !r.who);
    const other = c.rooms.filter((r) => r.who === OTHER);
    const sum = c.rooms.reduce((a, r) => a + r.amount, 0);
    if (un.length) {
      c.status = 'ask'; c.title = `Bảng kê đặt phòng: ${un.length} phòng chưa rõ của ai`;
      c.detail = `${un[0].why} Chọn người ở phòng ${un[0].code} trong bảng dưới.`;
    } else if (other.length) {
      c.status = 'missing'; c.title = `Phòng ${other.map((r) => r.code).join(', ')} của người không có trong tờ trình`;
      c.detail = 'Mỗi dòng bảng kê phải ghép với một người có trong QĐ / tờ trình cử đi công tác. Tải tờ trình của người này, hoặc tách phòng này ra đề nghị khác.';
      c.actions = ['upload'];
    } else {
      c.status = 'ok'; c.title = `Bảng kê đặt phòng: ghép đủ ${c.rooms.length}/${c.rooms.length} phòng`;
      c.detail = `Mỗi phòng khớp 1 người trong tờ trình, ngày ở nằm trong thời gian công tác. Tổng bảng kê ${fmt(sum)}đ khớp hóa đơn.`;
    }
  }
  // Định mức lưu trú / phụ cấp: tính theo từng người (cấp bậc, nơi đến, số ngày / đêm)
  function refreshNorm(c) {
    const n = c.norm; const fx = n.fx || 1;
    n.rows.forEach((r) => { r.entitled = r.rate != null && r.qty != null ? Math.round(r.qty * r.rate * fx) : null; });
    const unknown = n.rows.filter((r) => r.entitled == null);
    const over = n.rows.filter((r) => r.entitled != null && r.claimed > r.entitled);
    if (c.status === 'resolved' && !unknown.length) return;
    if (unknown.length) {
      const r = unknown[0];
      c.status = 'ask'; c.actions = [];
      c.detail = r.ask || `Chưa rõ ai ở phòng ${r.src}, nên chưa tính được định mức theo cấp bậc. Trả lời ở mục Bảng kê đặt phòng.`;
    } else if (over.length) {
      const sum = over.reduce((a, r) => a + r.claimed - r.entitled, 0);
      c.status = 'warn'; c.actions = ['explain'];
      c.detail = `${c.note ? c.note + ' ' : ''}Vượt định mức ${fmt(sum)}đ (${over.map((r) => r.who + (r.place ? ' · ' + r.place : '')).join(', ')}). Sửa số tiền trên form, hoặc giải trình để kế toán quyết định.`;
    } else {
      c.status = 'ok'; c.detail = 'Mọi người đều trong định mức.';
    }
  }
  function refreshAll(items, general) {
    checksOf(items, general).forEach(({ c }) => { if (c.kind === 'rooms') refreshRooms(c); });
    checksOf(items, general).forEach(({ c }) => { if (c.kind === 'norm') refreshNorm(c); });
  }

  // ================= Luồng validate khi bấm Gửi =================
  // Demo: điền form + đính kèm chứng từ như người dùng tự làm trên ePayment (AI không tham gia bước này).
  function demoFill() {
    const s = sc();
    S.files = clone(s.files); S.items = []; S.general = []; S.stage = 'draft'; S.history = [];
    EP.fillDraft({ header: s.header, items: clone(s.items).map((it) => ({ no: it.no, kind: it.kind, invoice: it.afterPick ? { ...it.invoice, type: '' } : it.invoice, alloc: it.alloc, docs: it.docs })), advance: s.advance },
      `Demo: đã nhập form và đính kèm ${s.files.length} chứng từ như người dùng tự làm. Bấm Gửi để AI kiểm tra.`);
    syncGate(); render();
  }

  // ePayment gọi khi người dùng bấm Gửi. Đạt → EP.submit() tạo ticket; chưa đạt → giữ lại, chỉ ra thiếu gì.
  function beforeSubmit() {
    if (S.stage === 'filled') {
      const changed = S.items.filter((i) => i.stale);
      S.busy.add(0); syncGate(); render();
      setTimeout(() => {
        S.busy.delete(0);
        changed.forEach((it) => { recheckItem(it); });
        log(`Bấm Gửi lại · AI kiểm tra lại ${changed.length ? 'khoản ' + changed.map((i) => i.no).join(', ') : 'phần đã bổ sung'}`, 'Trợ lý AI');
        decide();
      }, 900);
      return;
    }
    if (S.stage === 'idle') S.files = clone(sc().files);
    S.stage = 'validating'; S.progress = 0; syncGate(); run();
  }
  function run() {
    render();
    if (S.progress >= PROGRESS.length) {
      const s = sc();
      S.items = clone(s.items); S.general = clone(s.general); refreshAll(S.items, S.general);
      S.stage = 'filled'; S.open = 0; S.view = 'check';
      log(`Bấm Gửi · AI kiểm tra ${S.items.length} khoản, ${S.files.length} file trong ${s.secs || 5} giây`, 'Trợ lý AI');
      decide(); return;
    }
    setTimeout(() => { S.progress++; run(); }, 550);
  }
  function decide() {
    const g = gate();
    syncGate();
    if (!g.blocked) { log('Hồ sơ đạt · cho phép tạo ticket', 'Trợ lý AI'); EP.submit(); return; }
    const first = S.items.findIndex((it) => ['bad', 'warn', 'stale'].includes(itemStatus(it)));
    S.open = first >= 0 ? first : -1;
    EP.toast(`Chưa tạo ticket: ${g.reason}. Xem tab Trợ lý AI.`);
    render();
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
      if (c.kind === 'unreadable') {
        recheck(it, () => {
          c.status = 'ok'; c.title = `Đã đọc được bản rõ hơn của "${c.file}"`; c.detail = `Là ${c.resolvesType.toLowerCase()}: 18 món, tổng ${c.sample.amount}đ khớp hóa đơn.`;
          const t = c.resolves && find(c.resolves).c;
          if (t) { t.status = 'ok'; t.detail = `Có trong bản chụp rõ thay cho ${c.file}.`; }
          log(`Tải bản rõ hơn của ${c.file}`);
        });
        return;
      }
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
    waive(id, text) {
      const { c } = find(id);
      if (!text.trim()) return;
      c.explanation = text.trim(); c.status = 'waived'; delete S.edit[id];
      log(`Xác nhận không có: ${c.title.slice(0, 40)}…`);
      syncGate();
    },
    declare(id, f) {
      const { c, it } = find(id);
      if (!f.type) { c.error = 'Chọn loại hồ sơ trước.'; return; }
      delete c.error; delete S.edit[id];
      recheck(it, () => {
        c.status = 'declared'; c.declared = f;
        c.title = `"${c.file}": bạn tự khai là ${f.type.toLowerCase()}`;
        c.detail = [f.so && `Số ${f.so}`, f.date && `ngày ${f.date}`, f.amount && `${f.amount}đ`, f.issuer].filter(Boolean).join(' · ') || 'Chưa nhập các trường chính.';
        const t = c.resolves && f.type === c.resolvesType && find(c.resolves).c;
        if (t) { t.status = 'declared'; t.detail = `Theo thông tin bạn tự khai từ ${c.file}. Kế toán sẽ kiểm tra lại.`; }
        log(`Tự khai thông tin ${c.file}: ${f.type}`);
      });
    },
    irrelevant(id) {
      const { c } = find(id);
      c.status = 'info'; c.level = 'I'; c.title = `"${c.file}": bạn đánh dấu không liên quan`; c.detail = 'AI bỏ qua file này khi kiểm tra. Kế toán vẫn thấy file.';
      log(`Đánh dấu ${c.file} không liên quan`); syncGate();
    },
    room(id, code, who) {
      const { c, it } = find(id);
      if (!who) return;
      recheck(it, () => {
        c.rooms.find((r) => r.code === code).who = who;
        it.checks.filter((x) => x.kind === 'norm').forEach((n) => n.norm.rows.filter((r) => r.room === code).forEach((r) => {
          r.who = who === OTHER ? 'Người khác' : who; r.grade = c.people[who] || 'Chưa rõ'; r.rate = r.rates[c.people[who] || 'Nhân viên'];
        }));
        refreshRooms(c); it.checks.filter((x) => x.kind === 'norm').forEach(refreshNorm);
        log(`Chỉ định phòng ${code}: ${who}`);
      });
    },
    normPlace(id, i, name) {
      const { c, it } = find(id);
      const r = c.norm.rows[i]; const p = r.places.find((x) => x[0] === name);
      if (!p) return;
      recheck(it, () => { r.place = p[0]; r.rate = p[1]; refreshNorm(c); log(`Chọn nơi công tác: ${p[0]}`); });
    },
    done(id) {
      const { c, it } = find(id);
      recheck(it, () => { c.status = 'ok'; c.title = c.title.replace(/^Chưa cập nhật/, 'Đã cập nhật'); c.detail = 'AI đã thấy dòng chi này trong file theo dõi hạn mức.'; log('Cập nhật file theo dõi hạn mức TTKD'); });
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
      S.items.filter((i) => i.stale).forEach((it) => recheck(it, () => recheckItem(it)));
    },
  };

  function recheckItem(it) {
    const allocSum = it.alloc.reduce((a, x) => a + x.amount, 0);
    it.checks = it.checks.filter((c) => !c.id.startsWith('chg-'));
    if (it.stale && it.stale.field === 'amount' && it.invoice.total !== allocSum) {
      it.checks.unshift({ id: 'chg-' + it.no, level: 'W', status: 'warn', title: `Số tiền ${fmt(it.invoice.total)} khác hóa đơn ${fmt(allocSum)}`, detail: 'Sửa lại trên form hoặc giải trình.', actions: ['explain'] });
    }
    if (it.stale && it.stale.field === 'vendor') {
      it.checks.unshift({ id: 'chg-' + it.no, level: 'W', status: 'warn', title: 'Tên NCC trên form khác hóa đơn', detail: 'Kiểm tra lại tài khoản nhận tiền.', actions: ['explain'] });
    }
    delete it.stale;
    log(`Kiểm tra lại khoản ${it.no} (chỉ khoản đã đổi)`, 'Trợ lý AI');
  }

  // ================= Sự kiện từ ePayment =================
  function onCtx(ctx) {
    S.ctx = ctx;
    // Mở form mới (trống) → về trạng thái chờ
    if (ctx.role === 'user' && ctx.page === 'form' && !ctx.formFilled && S.stage !== 'idle') {
      Object.assign(S, { stage: 'idle', items: [], general: [], files: [], history: [], open: 0, edit: {}, showOk: {} });
    }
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
  // B: thiếu thì không gửi được. ĐK1: điều kiện biết từ đề nghị, xảy ra thì như B. ĐK2: AI nhắc, người lập xác nhận không có + lý do thì vẫn gửi; kế toán xem, được cho nợ.
  const LEVEL = { B: tag('bad', 'Bắt buộc'), K1: tag('bad', 'ĐK1'), K2: tag('warn', 'ĐK2 · nhắc'), W: tag('warn', 'Cảnh báo'), N: tag('muted', 'Định mức'), I: '' };
  const ICON = { ok: '✓', missing: '!', warn: '!', ask: '?', resolved: '✓', waived: '✓', declared: '✓', info: 'i' };

  function roomsTable(c, mode) {
    const opts = [...Object.keys(c.people), OTHER];
    return `<table class="mini"><thead><tr><th>Mã đặt phòng · tên trên bảng kê</th><th class="num">Số tiền</th><th>Người ở</th></tr></thead><tbody>
      ${c.rooms.map((r) => `<tr class="${r.who ? '' : 'q'}"><td>${esc(r.code)}<small>${esc(r.guest)} · ${esc(r.date)} · ${r.nights} đêm</small></td><td class="num">${fmt(r.amount)}</td>
        <td>${r.who ? esc(r.who) : mode === 'user' ? `<select data-a="room" data-id="${c.id}" data-code="${r.code}"><option value="">Của ai?</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : '<span class="red">Chưa rõ</span>'}</td></tr>`).join('')}
      </tbody></table>`;
  }
  function normTable(c, mode) {
    const n = c.norm; const u = n.unit;
    const rate = (r) => (n.cur === 'USD' ? r.rate + ' USD' : fmt(r.rate));
    return `<table class="mini"><thead><tr><th>Người · nơi đến</th><th class="num">Định mức</th><th class="num">Đề nghị</th><th class="num">Vượt</th></tr></thead><tbody>
      ${n.rows.map((r, i) => { const ov = r.entitled != null ? r.claimed - r.entitled : null; return `<tr class="${r.entitled == null ? 'q' : ov > 0 ? 'over' : ''}">
        <td>${r.who ? esc(r.who) : '<i>Chưa rõ người</i>'}<small>${esc(r.grade || 'Cấp bậc ?')} · ${r.place ? esc(r.place) : mode === 'user' && r.places ? '' : 'nơi đến ?'}${r.src ? ' · ' + esc(r.src) : ''}</small>
          ${!r.place && mode === 'user' && r.places ? `<select data-a="normPlace" data-id="${c.id}" data-i="${i}"><option value="">Nơi đến…</option>${r.places.map((p) => `<option value="${esc(p[0])}">${esc(p[0])} · ${fmt(p[1])}đ/${u}</option>`).join('')}</select>` : ''}</td>
        <td class="num">${r.entitled != null ? fmt(r.entitled) : '—'}<small>${r.qty ?? '?'} ${u} × ${r.rate != null ? rate(r) : '?'}</small></td>
        <td class="num">${fmt(r.claimed)}</td>
        <td class="num ${ov > 0 ? 'red' : ''}">${ov == null ? '—' : ov > 0 ? fmt(ov) : '0'}</td></tr>`; }).join('')}
      </tbody></table>
      <small class="muted">${esc(n.basis)}${n.fx ? ` · tỷ giá ${fmt(n.fx)}` : ''}. ${esc(D.NORM_NOTE)}</small>`;
  }
  function declareForm(c) {
    const types = [...window.EOS_CHECKLISTS.DOCS, 'Ủy quyền thanh toán', 'Khác'];
    return `<div class="inline-form" data-declare="${c.id}">
      <select id="dt-${c.id}"><option value="">Loại hồ sơ…</option>${types.map((t) => `<option>${esc(t)}</option>`).join('')}</select>
      <div class="grid2"><input id="ds-${c.id}" placeholder="Số chứng từ"><input id="dd-${c.id}" placeholder="Ngày"><input id="da-${c.id}" placeholder="Số tiền"><input id="di-${c.id}" placeholder="Bên phát hành"></div>
      <div class="row-acts"><button class="btn sm pri" data-a="saveDeclare" data-id="${c.id}">Lưu thông tin</button><button class="btn sm" data-a="fillDeclare" data-id="${c.id}">Điền ví dụ</button><button class="btn sm ghost" data-a="cancelEdit" data-id="${c.id}">Hủy</button></div>
      <small class="muted">Thông tin bạn tự khai được gắn nhãn để kế toán biết.</small></div>`;
  }

  function head(sub) {
    return `<header class="ai-head"><div><b>✦ Trợ lý AI</b><small>${sub}</small></div><button class="icon" data-a="collapse" title="Thu gọn">⟩</button></header>`;
  }
  function tabs(list, cur) {
    return `<nav class="ai-tabs">${list.map(([id, label]) => `<button class="${id === cur ? 'on' : ''}" data-a="view" data-v="${id}">${label}</button>`).join('')}</nav>`;
  }

  function checkRow(c, mode) {
    const open = c.status === 'missing' || c.status === 'warn' || c.status === 'ask';
    const acts = !open ? [] : c.kind === 'unreadable' && c.status === 'ask' ? ['upload', 'declare', 'irrelevant'] : c.actions || [];
    const dec = S.accDec[c.id];
    let html = `<div class="chk s-${c.status}">
      <span class="ico">${ICON[c.status]}</span>
      <div class="chk-body">
        <div class="chk-title">${esc(c.title)} ${LEVEL[c.level]} ${c.status === 'resolved' ? tag('info', 'Đã giải trình') : ''} ${c.status === 'waived' ? tag('info', 'Xác nhận không có') : ''} ${c.status === 'ask' ? tag('ask', 'Cần bổ sung thông tin') : ''} ${c.status === 'declared' ? tag('ask', 'Người lập tự khai') : ''} ${dec ? (dec === 'ok' ? tag('ok', c.status === 'waived' ? 'Kế toán cho nợ' : 'Kế toán chấp nhận') : tag('bad', 'Yêu cầu bổ sung')) : ''}</div>
        ${c.detail ? `<div class="chk-detail">${esc(c.detail)}</div>` : ''}
        ${c.explanation ? `<div class="quote"><small>${c.status === 'waived' ? (mode === 'acc' ? 'Người đề nghị xác nhận không có hồ sơ, lý do' : 'Lý do không có hồ sơ') : mode === 'acc' ? 'Người đề nghị giải trình' : 'Giải trình của bạn'}</small>${esc(c.explanation)}</div>` : ''}
        ${c.error ? `<div class="error">${esc(c.error)}</div>` : ''}
        ${c.kind === 'rooms' ? roomsTable(c, mode) : ''}${c.kind === 'norm' ? normTable(c, mode) : ''}`;
    if (mode === 'user' && acts.length && !S.edit[c.id]) {
      html += `<div class="row-acts">
        ${acts.includes('pickType') ? `<select data-a="pickType" data-id="${c.id}"><option value="">Chọn loại hồ sơ…</option>${['Vé máy bay', 'Hóa đơn GTGT', 'Bảng kê', 'Khác'].map((o) => `<option>${o}</option>`).join('')}</select>` : ''}
        ${acts.includes('upload') ? `<button class="btn sm pri" data-a="upload" data-id="${c.id}">${c.kind === 'unreadable' ? 'Tải bản rõ hơn' : 'Tải lên'}</button>` : ''}
        ${acts.includes('declare') ? `<button class="btn sm" data-a="edit" data-v="declare" data-id="${c.id}">Tự khai thông tin</button>` : ''}
        ${acts.includes('irrelevant') ? `<button class="btn sm ghost" data-a="irrelevant" data-id="${c.id}">Không liên quan</button>` : ''}
        ${acts.includes('sample') ? `<button class="btn sm" data-a="sample" data-id="${c.id}">Dùng file mẫu</button>` : ''}
        ${acts.includes('otherTicket') ? `<button class="btn sm" data-a="edit" data-v="ticket" data-id="${c.id}">Có ở ticket khác</button>` : ''}
        ${acts.includes('explain') ? `<button class="btn sm" data-a="edit" data-v="explain" data-id="${c.id}">Giải trình</button>` : ''}
        ${acts.includes('waive') ? `<button class="btn sm" data-a="edit" data-v="waive" data-id="${c.id}">Không có hồ sơ này</button>` : ''}
        ${acts.includes('done') ? `<button class="btn sm pri" data-a="done" data-id="${c.id}">Đã cập nhật</button>` : ''}
      </div>`;
    }
    if (S.edit[c.id] === 'explain') {
      html += `<div class="inline-form"><textarea id="f-${c.id}" rows="3" placeholder="Lý do / thông tin cho kế toán…"></textarea>
        <div class="row-acts"><button class="btn sm pri" data-a="saveExplain" data-id="${c.id}">Lưu giải trình</button><button class="btn sm ghost" data-a="cancelEdit" data-id="${c.id}">Hủy</button></div></div>`;
    }
    if (S.edit[c.id] === 'declare') html += declareForm(c);
    if (S.edit[c.id] === 'waive') {
      html += `<div class="inline-form"><textarea id="f-${c.id}" rows="2" placeholder="Vì sao không có? VD: sale đi gặp khách hàng, không cần giấy đi đường"></textarea>
        <div class="row-acts"><button class="btn sm pri" data-a="saveWaive" data-id="${c.id}">Xác nhận không có</button><button class="btn sm ghost" data-a="cancelEdit" data-id="${c.id}">Hủy</button></div>
        <small class="muted">Vẫn gửi được. Kế toán sẽ xem lý do và quyết định cho nợ hay yêu cầu bổ sung.</small></div>`;
    }
    if (S.edit[c.id] === 'ticket') {
      html += `<div class="inline-form"><div class="row-acts"><input id="f-${c.id}" placeholder="Mã ticket, vd 2229871"><button class="btn sm pri" data-a="saveTicket" data-id="${c.id}">Kiểm tra</button><button class="btn sm ghost" data-a="cancelEdit" data-id="${c.id}">Hủy</button></div>
        <small class="muted">AI chỉ mở được ticket bạn có quyền xem.</small></div>`;
    }
    if (mode === 'acc' && ['warn', 'resolved', 'missing', 'waived', 'declared'].includes(c.status) && !dec) {
      html += `<div class="row-acts"><button class="btn sm" data-a="accDec" data-v="ok" data-id="${c.id}">${c.status === 'waived' ? 'Cho nợ hồ sơ' : 'Chấp nhận'}</button><button class="btn sm" data-a="accDec" data-v="req" data-id="${c.id}">Yêu cầu bổ sung</button></div>`;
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
      <div class="hero"><b>Kiểm tra hồ sơ trước khi gửi</b><p>Bạn lập đề nghị trên ePayment như bình thường. Khi bấm Gửi, AI kiểm tra chứng từ theo checklist; hồ sơ đạt mới tạo ticket.</p>
        <div class="sets">Đang hỗ trợ: ${D.FCI_SETS.length} bộ hồ sơ theo Checklist FCI</div></div>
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

    if (S.stage === 'idle') {
      return `<div class="ai-body">${unitLine}
        ${setPicker()}
        ${prepCard(sc())}
        <p class="hint">Nhập form và đính kèm chứng từ trên ePayment như bình thường. Khi bạn bấm <b>Gửi</b>, AI kiểm tra hồ sơ; đạt mới tạo ticket.</p>
        <button class="drop demo" data-a="demoFill"><b>Demo · nhập form như người dùng</b><small>Điền sẵn form và đính kèm ${sc().files.length} chứng từ mẫu của bộ này</small></button></div>`;
    }
    if (S.stage === 'draft') {
      return `<div class="ai-body">${unitLine}
        <div class="hero"><b>Chờ bạn bấm Gửi</b><p>AI sẽ kiểm tra ${S.files.length} chứng từ đính kèm theo checklist <b>${esc(sc().name || sc().label)}</b> ngay khi bạn bấm Gửi trên form.</p></div>
        <div class="files"><b>Chứng từ đã đính kèm</b>${S.files.map((f) => `<div>📎 ${esc(f.name)}</div>`).join('')}</div>
        ${prepCard(sc(), true)}</div>`;
    }
    if (S.stage === 'validating') {
      const pct = Math.round((S.progress / PROGRESS.length) * 100);
      return `<div class="ai-body">${unitLine}
        <div class="hero"><b>Đang kiểm tra trước khi gửi</b><p>Ticket chỉ được tạo khi hồ sơ đạt.</p>
        <div class="progress"><div class="bar"><i style="width:${pct}%"></i></div><small>${PROGRESS[Math.min(S.progress, PROGRESS.length - 1)]}… · ${S.files.length} file</small></div></div>
      </div>`;
    }
    // Đã điền: kết quả kiểm tra theo từng khoản
    const g = gate();
    const body = S.view === 'history' ? historyView(S.history) : `
      <div class="status ${g.blocked ? 'bad' : 'ok'}"><b>${g.blocked ? 'Chưa tạo ticket' : 'Hồ sơ đạt'}</b><span>${esc(g.blocked ? 'Còn ' + g.reason + '. Xử lý xong, bấm Gửi lại trên form.' : g.reason)}</span></div>
      ${S.items.map((it, i) => itemCard(it, i, S.items.length, 'user', S.open)).join('')}
      ${generalCard(S.general, sc().validated, 'user', S.open)}`;
    return tabs([['check', 'Kiểm tra'], ['history', `Lịch sử${S.version ? ' · v' + S.version : ''}`]], S.view) + `<div class="ai-body">${body}</div>`;
  }

  // Chọn bộ hồ sơ (khoản chi): đủ các dòng của Checklist FCI. 4 bộ Phase 1 có kịch bản chi tiết; các bộ khác sinh từ checklist.
  function setPicker() {
    const opt = (id) => { const x = D.SCENARIOS[id]; return x ? `<option value="${id}" ${id === S.scenarioId ? 'selected' : ''}>${esc(x.row)}. ${esc(x.label)}${x.phase === 1 ? ' · Phase 1' : ''}</option>` : ''; };
    return `<label class="field setpick"><span>Bộ hồ sơ (khoản chi) · ${D.FCI_SETS.length} bộ theo Checklist FCI</span>
      <select data-a="pickSet">${D.FCI_SETS.map(opt).join('')}
        ${sc().row ? '' : `<option value="${S.scenarioId}" selected>${esc(sc().label)} (mẫu nâng cao)</option>`}</select></label>`;
  }
  function prepCard(s, compact) {
    if (!s.prep) return '';
    const lv = (l) => (l === 'B' ? tag('bad', 'Bắt buộc') : l === 'ĐK1' ? tag('bad', 'ĐK1') : tag('warn', 'ĐK2 · nhắc'));
    return `<div class="prep"><b>${compact ? 'Checklist AI sẽ dùng' : 'Bạn cần chuẩn bị'}</b>${s.row ? `<small class="muted">Checklist FCI · dòng ${s.row}</small>` : ''}
      <ul>${s.prep.map(([l, d, c]) => `<li><div>${esc(d)} ${lv(l)}</div>${c ? `<small>${esc(c)}</small>` : ''}</li>`).join('')}</ul>
      ${compact ? '' : '<small class="muted"><b>Bắt buộc</b>, <b>ĐK1</b> (khi điều kiện xảy ra): thiếu thì không gửi được. <b>ĐK2</b>: AI nhắc, bạn xác nhận không có và ghi lý do thì vẫn gửi được.</small>'}
      ${compact ? '' : `<b>Khi bạn bấm Gửi, AI sẽ</b>
      <ol>${s.aiDoes.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="steps">${['Nhập form, đính kèm chứng từ', 'Bấm Gửi', 'AI kiểm tra', 'Bổ sung / giải trình nếu thiếu', 'Gửi lại → tạo ticket'].map((x, i) => `<span><i>${i + 1}</i>${x}</span>`).join('')}</div>`}
    </div>`;
  }

  // ================= Render: kế toán =================
  const DEFAULT_EXPL = {
    'c1-4': 'Tờ trình của chị Mai đang chờ duyệt, sẽ bổ sung sau. Tính vào AI Conversation.',
    'c1-5': 'Khách hàng dời lịch họp sang 21/11, trưởng bộ phận đã đồng ý qua email.',
    'g-1': 'Đã yêu cầu NCC gửi giấy ủy quyền 2026.',
    'p-5': 'Phát sinh 2 ca vệ sinh ngoài giờ sau sự kiện 20/11, có xác nhận của HCNS.',
    'k3-2': 'Đi gặp khách hàng Đà Nẵng (vai trò sale), không cần giấy đi đường.',
    'k5-5': 'Hãng chỉ xuất 1 hóa đơn cho 2 vé, tên và chặng từng người đã có trên boarding pass.',
    'k6-2': 'Nhà hàng không xuất phiếu tính tiền riêng, chi tiết món đã có trên hóa đơn PDF.',
    'k4-n': 'Lịch họp ở Kuala Lumpur đổi sang đi cùng đoàn Singapore, trưởng bộ phận đồng ý tính mức Singapore cả 4 ngày (email đính kèm).',
    'k5-n': 'Khách sạn do admin đặt theo giá đoàn, chênh 80.000đ vì phụ thu cuối tuần.',
  };
  // Mẫu cho kế toán: người lập đã trả lời các câu hỏi bổ sung thông tin
  function answerDefaults(items, general) {
    checksOf(items, general).forEach(({ c }) => {
      if (c.kind === 'unreadable' && c.status === 'ask') {
        c.status = 'declared'; c.declared = c.sample; c.title = `"${c.file}": người lập tự khai là ${c.sample.type.toLowerCase()}`;
        c.detail = `Số ${c.sample.so} · ngày ${c.sample.date} · ${c.sample.amount}đ · ${c.sample.issuer}`;
      }
      if (c.kind === 'rooms') c.rooms.forEach((r) => { if (!r.who) r.who = r.def; });
      if (c.kind === 'norm') c.norm.rows.forEach((r) => {
        if (!r.place && r.places) { const p = r.places.find((x) => x[0] === r.def); r.place = p[0]; r.rate = p[1]; }
      });
    });
    items.forEach((it) => {
      const rc = it.checks.find((c) => c.kind === 'rooms');
      if (rc) it.checks.filter((c) => c.kind === 'norm').forEach((n) => n.norm.rows.filter((r) => r.room).forEach((r) => { const w = rc.rooms.find((x) => x.code === r.room).who; r.who = w; r.grade = rc.people[w]; r.rate = r.rates[r.grade]; }));
    });
    refreshAll(items, general);
  }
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
      answerDefaults(items, general);
      [...items.flatMap((i) => i.checks), ...general].forEach((c) => { if (DEFAULT_EXPL[c.id]) { c.explanation = DEFAULT_EXPL[c.id]; if (c.status !== 'ok') c.status = c.level === 'K2' ? 'waived' : 'resolved'; } });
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
    el.innerHTML = head('Kiểm tra hồ sơ khi bấm Gửi') + (S.ctx.page === 'home' ? userHome() : userForm());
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
      demoFill,
      view: () => { if (acc) acc.view = v; else S.view = v; },
      open: () => { if (acc) acc.open = acc.open === +v ? null : +v; else S.open = S.open === +v ? null : +v; },
      toggleOk: () => { S.showOk[v] = !S.showOk[v]; },
      upload: () => actions.upload(id, false),
      sample: () => actions.upload(id, true),
      edit: () => { S.edit[id] = v; },
      cancelEdit: () => { delete S.edit[id]; },
      saveExplain: () => actions.explain(id, document.getElementById('f-' + id).value),
      saveWaive: () => actions.waive(id, document.getElementById('f-' + id).value),
      irrelevant: () => actions.irrelevant(id),
      saveDeclare: () => { const g = (k) => document.getElementById(k + '-' + id).value.trim(); actions.declare(id, { type: g('dt'), so: g('ds'), date: g('dd'), amount: g('da'), issuer: g('di') }); },
      fillDeclare: () => { const x = find(id).c.sample; document.getElementById('dt-' + id).value = x.type; document.getElementById('ds-' + id).value = x.so; document.getElementById('dd-' + id).value = x.date; document.getElementById('da-' + id).value = x.amount; document.getElementById('di-' + id).value = x.issuer; return 'keep'; },
      done: () => actions.done(id),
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
    if (handlers[a] && handlers[a]() !== 'keep') render();
  });
  document.addEventListener('change', (e) => {
    const s = e.target.closest('#ai-root select[data-a]');
    if (!s) return;
    if (s.dataset.a === 'pickType') actions.pickType(s.dataset.id, s.value);
    if (s.dataset.a === 'budget') actions.budget(+s.dataset.no, +s.dataset.i, s.value);
    if (s.dataset.a === 'room') actions.room(s.dataset.id, s.dataset.code, s.value);
    if (s.dataset.a === 'normPlace') actions.normPlace(s.dataset.id, +s.dataset.i, s.value);
    if (s.dataset.a === 'pickSet') { window.AI.setScenario(s.value); window.SIM && SIM.syncScenario(s.value); }
    render();
  });

  window.AI = {
    onCtx, onFormChanged, onSubmitted, render, beforeSubmit,
    setScenario(id) {
      Object.assign(S, { scenarioId: id, stage: 'idle', items: [], general: [], files: [], history: [], view: 'check', open: 0, ticketId: null, version: 0, edit: {}, showOk: {} });
      EP.setGate({ blocked: false, reason: '' });
    },
    reset() { this.setScenario(S.scenarioId); S.acc = {}; S.accDec = {}; S.submittedScenario = null; S.todo = S.todo.slice(-1); },
  };
})();
