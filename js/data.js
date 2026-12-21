// Dữ liệu mô phỏng cho prototype AI ePayment.
// "Khoản" = 1 item chi phí: 1 hóa đơn (kèm chứng từ liên quan) hoặc 1 hợp đồng. Một khoản không chứa 2 hóa đơn.
// Hóa đơn chung nhiều người / nhiều bộ phận vẫn là 1 khoản, nhưng tách nhiều dòng phân bổ ngân sách.

window.EOS_DATA = (() => {
  const USER = { email: 'NgocDB12@FPT.COM', name: 'Ngọc DB', short: 'ngocdb12@fpt.com' };
  const ACC = { email: 'LanPT.KT@FPT.COM', name: 'Lan PT (Kế toán)', short: 'lanpt.kt@fpt.com' };

  const APPROVAL_UNITS = [
    { id: 'FCI.FCI HN.AI', legal: 'FCI - Cty TNHH FPT Smart Cloud', checklist: 'Checklist FCI v3', from: '01-12-2026' },
    { id: 'FCI.FCI HN.FHO', legal: 'FCI - Cty TNHH FPT Smart Cloud', checklist: 'Checklist FCI v3', from: '01-12-2026' },
    { id: 'FIS.FIS HN.ERP', legal: 'FIS - Cty TNHH Hệ thống Thông tin FPT', checklist: 'Chưa cấu hình', from: null },
  ];

  // Phase 1 chỉ bật AI cho loại Thanh toán. Tạm ứng thêm ở Phase 2, trả trước / hoàn ứng ở Phase 3.
  const AI_PAYMENT_TYPES = ['Thanh toán'];

  const BUDGET = {
    PMO: 'FCI HN.AI · PMO · 6427-CTP',
    CONV: 'FCI HN.AI · AI Conversation · 6427-CTP',
    MKT: 'FCI HN.AI · Marketing · 6427-CTP',
    LAB: 'FCI HN.AI · AI Lab · 6427-CTP',
    PART: 'FCI HN.AI · Partnership · 6427-CTP',
    ABC: 'FCI HN.AI · AI Business Center · 6427-CTP',
    FA: 'FCI HN.AI · Finance & Accounting · 6427-CTP',
    FHO: 'FCI HN.FHO · Hành chính · 6422-VPP',
    TK: 'FCI HN.AI · AI Business Center · 6428-TK',
  };

  // ---------- Kịch bản 1: Công tác HCM ----------
  const s1 = {
    id: 's1',
    label: 'Công tác HCM · nhiều người', advanced: true,
    paymentType: 'Thanh toán',
    title: 'Công tác HCM 11–21/11/2026',
    note: 'Tiền phòng KS công tác HCM 11–21/11',
    files: [
      { name: 'Hoaa đơn-26.11.2026-1297.pdf', type: 'Hóa đơn GTGT', item: 1 },
      { name: 'Hoaa đơn-26.11.2026-1297.xml', type: 'Hóa đơn XML', item: 1 },
      { name: 'mail xác nhận.pdf', type: 'Email · có bảng kê 9 dòng', item: 1 },
      { name: 'TT công tác 87028.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'TT công tác 86017.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'TT công tác 86564.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'TT công tác 86011.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'TT công tác 86100.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'TT công tác 86462.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'TT công tác 85670.pdf', type: 'Tờ trình công tác', item: 1 },
      { name: 'HĐ taxi Xanh SM 0004521.pdf', type: 'Hóa đơn GTGT', item: 2 },
      { name: 'Bảng phân bổ taxi.xlsx', type: 'Bảng phân bổ chi phí', item: 2 },
      { name: 'scan_0012.jpg', type: null, item: 3 },
      { name: 'HỢP ĐỒNG_0001.pdf', type: 'Hợp đồng KS', item: 1 },
      { name: 'Phụ lục.pdf', type: 'Phụ lục hợp đồng', item: 1 },
      { name: 'GIẤY ỦY QUYỀN (2025).pdf', type: 'Giấy ủy quyền', item: 0 },
    ],
    questions: [
      { step: 'T3 · Ghép chứng từ', q: '"mail xác nhận.pdf" có bảng kê ở trang 3: 9 dòng, tổng 17.978.000, khớp hóa đơn 1297. Dùng làm Bảng kê kèm hóa đơn?',
        options: [['Đúng, dùng làm bảng kê', 'Lấy tên người lưu trú vì XML không có tên'], ['Không, tôi có bảng kê khác', 'Tải lên sau ở khoản 1']] },
      { step: 'T3 · Định mức', q: '3 phòng đôi có 2 người ở chung, có phòng hai người khác cấp. Tra định mức lưu trú theo ai?',
        options: [['Theo người cấp cao hơn', 'Một định mức cho cả phòng'], ['Chia đôi theo từng người', 'Mỗi người một nửa tiền phòng']] },
      { step: 'T4 · Ngân sách', q: 'Phòng đôi 12–13/11 có Vũ Đức Khôi (AI Lab) và Trần Văn Bình (AI Conversation), 1.080.000đ. Tính vào ngân sách nào?',
        options: [['Chia đôi cho hai bộ phận', 'Mỗi bộ phận 540.000đ'], ['Tính hết cho AI Lab', 'Cả 1.080.000đ']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Nhà cung cấp', term: 'Theo hợp đồng',
      desc: 'Chi phí lưu trú, đi lại CBNV công tác HCM 11–21/11/2026 (HĐ 1297, HĐ 0004521, vé VJ)', period: '11-2026',
      bank: { acc: '**** 5030', name: 'CTY CP DICH VU DU LICH MAU', bank: 'Ngân hàng Mẫu', branch: 'CN Hà Nội' } },
    advance: 0,
    items: [
      {
        no: 1, kind: 'Lưu trú khách sạn', group: 'Công tác có hóa đơn (KS, vé, taxi)',
        invoice: { type: 'Hóa đơn GTGT', so: '1297', kh: '1C26TAA', date: '26-11-2026', mst: '0100 000 111', ncc: 'Cty CP Dịch vụ Du lịch Mẫu', goods: 'Dịch vụ lưu trú', amount: 16646296, vat: 8, total: 17978000 },
        docs: ['Hoaa đơn-26.11.2026-1297.pdf', 'Hoaa đơn-26.11.2026-1297.xml', 'mail xác nhận.pdf', '7 tờ trình công tác', 'HỢP ĐỒNG_0001.pdf', 'Phụ lục.pdf'],
        alloc: [
          { who: 'Nguyễn Văn An · 18–19/11', budget: BUDGET.PMO, period: '11-2026', amount: 1670000 },
          { who: 'Trần Văn Bình · 13–14/11', budget: BUDGET.CONV, period: '11-2026', amount: 1512000 },
          { who: 'Lê Minh Châu · 18–21/11', budget: BUDGET.MKT, period: '11-2026', amount: 6156000 },
          { who: 'Vũ Đức Khôi (phòng đôi) · 12–13/11', budget: BUDGET.LAB, period: '11-2026', amount: 540000 },
          { who: 'Đỗ Thị Lan · 12–13/11', budget: BUDGET.PART, period: '11-2026', amount: 972000 },
          { who: 'Ngô Gia Huy · 17–19/11', budget: BUDGET.ABC, period: '11-2026', amount: 1944000 },
          { who: 'Bùi Thu Hà + Đặng Thu Nga · 11–14/11', budget: BUDGET.FA, period: '11-2026', amount: 3240000 },
          { who: 'Phan Thị Mai · 11–13/11', budget: null, period: '11-2026', amount: 1944000 },
        ],
        checks: [
          { id: 'c1-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'XML có mã CQT, chữ ký số hợp lệ, MST đang hoạt động; tổng 17.978.000 khớp PDF.' },
          { id: 'c1-2', level: 'B', title: 'Bảng kê người lưu trú', status: 'ok', detail: 'Dùng bảng kê trong "mail xác nhận.pdf" (bạn đã xác nhận) — 9 dòng.' },
          { id: 'c1-3', level: 'B', title: 'Tờ trình công tác từng người', status: 'ok', detail: '7 tờ trình, khớp 8/9 dòng bảng kê theo ngày và tên.' },
          { id: 'c1-4', level: 'W', title: 'Phan Thị Mai có trong bảng kê nhưng không có trong 7 tờ trình', status: 'warn',
            detail: '2 đêm 11–13/11 · 1.944.000đ. Chưa rõ bộ phận nên chưa phân bổ được ngân sách.', actions: ['upload', 'explain'] },
          { id: 'c1-5', level: 'W', title: 'Lê Minh Châu ở thêm 1 đêm ngoài tờ trình', status: 'warn',
            detail: 'Tờ trình 86564: 18–20/11, bảng kê: 18–21/11. Đêm 20–21/11 ngoài dự kiến (972.000đ).', actions: ['explain'] },
          { id: 'c1-6', level: 'I', title: 'Định mức phòng đôi tính theo người cấp cao hơn', status: 'info', detail: 'Theo lựa chọn của bạn ở bước T3. Kế toán sẽ thấy ghi chú này.' },
        ],
      },
      {
        no: 2, kind: 'Taxi đi lại', group: 'Công tác có hóa đơn (KS, vé, taxi)',
        invoice: { type: 'Hóa đơn GTGT', so: '0004521', kh: '1C26TXS', date: '21-11-2026', mst: '0109 000 222', ncc: 'Cty CP Dịch vụ Di chuyển Xanh', goods: 'Dịch vụ taxi', amount: 2127273, vat: 10, total: 2340000 },
        docs: ['HĐ taxi Xanh SM 0004521.pdf', 'Bảng phân bổ taxi.xlsx'],
        alloc: [
          { who: 'AI Lab (6 chuyến)', budget: BUDGET.LAB, period: '11-2026', amount: 780000 },
          { who: 'Marketing (9 chuyến)', budget: BUDGET.MKT, period: '11-2026', amount: 1170000 },
          { who: 'PMO (3 chuyến)', budget: BUDGET.PMO, period: '11-2026', amount: 390000 },
        ],
        checks: [
          { id: 'c2-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'Hóa đơn điện tử hợp lệ, 1 hóa đơn cho 3 bộ phận.' },
          { id: 'c2-2', level: 'B', title: 'Bảng phân bổ chi phí', status: 'ok', detail: '18 chuyến, cộng lại 2.340.000 = hóa đơn. Đã tách 3 dòng ngân sách.' },
          { id: 'c2-3', level: 'I', title: 'Chuyến đi khớp ngày công tác', status: 'info', detail: '18/18 chuyến nằm trong 11–21/11.' },
        ],
      },
      {
        no: 3, kind: 'Chưa nhận diện', group: '—', unrecognized: true,
        invoice: { type: '?', so: '', kh: '', date: '', mst: '', ncc: '', goods: '', amount: 2954545, vat: 10, total: 3250000 },
        docs: ['scan_0012.jpg'],
        alloc: [{ who: 'Trần Văn Bình', budget: BUDGET.CONV, period: '11-2026', amount: 3250000 }],
        checks: [
          { id: 'c3-0', level: 'B', title: 'AI không nhận diện được loại chứng từ "scan_0012.jpg"', status: 'missing',
            detail: 'Ảnh scan mờ, không đọc được chữ. Hãy chọn loại hồ sơ để AI áp đúng checklist.', actions: ['pickType'] },
        ],
        // Sau khi người dùng chọn "Vé máy bay":
        afterPick: {
          kind: 'Vé máy bay', group: 'Công tác có hóa đơn (KS, vé, taxi)',
          invoice: { type: 'Vé máy bay', so: 'VJ-8812', kh: '', date: '11-11-2026', mst: '0102 000 333', ncc: 'Cty CP Hàng không Mẫu', goods: 'Vé HAN–SGN–HAN', amount: 2954545, vat: 10, total: 3250000 },
          checks: [
            { id: 'c3-1', level: 'I', title: 'Bạn chỉ định: Vé máy bay / boarding pass', status: 'info', detail: 'AI không đọc được ảnh nên dùng loại do bạn chọn. Kế toán sẽ thấy ghi chú này.' },
            { id: 'c3-2', level: 'B', title: 'Thiếu hóa đơn GTGT vé máy bay', status: 'missing',
              detail: 'Checklist FCI: vé máy bay phải kèm hóa đơn GTGT. Thiếu loại này thì chưa gửi được.', actions: ['upload', 'sample'] },
          ],
        },
      },
    ],
    general: [
      { id: 'g-1', level: 'W', title: 'Giấy ủy quyền đính kèm hết hạn 31/12/2025', status: 'warn',
        detail: 'Phụ lục 01 dẫn giấy ủy quyền năm 2026, chưa có trong hồ sơ. Người ký phụ lục cần giấy ủy quyền còn hiệu lực.', actions: ['upload', 'sample', 'explain'] },
      { id: 'g-2', level: 'W', title: 'NCC đã đổi tên từ "Cty TNHH MTV" sang "Cty CP", MST không đổi', status: 'warn',
        detail: 'Kiểm tra lại tên chủ tài khoản nhận tiền: **** 5030 — CTY CP DICH VU DU LICH MAU.', actions: ['explain'] },
    ],
    validated: [
      'Cùng 1 công vụ: Công tác HCM 11–21/11/2026',
      'Hóa đơn XML: có mã CQT, chữ ký số hợp lệ, đúng MST',
      'Đơn vị / dự án / ngân sách: 11 dòng phân bổ, còn trong ngân sách kỳ 11-2026',
      'Tổng phân bổ = tổng hóa đơn theo từng khoản',
    ],
  };

  // ---------- Kịch bản 2: Vệ sinh VP HN – có khoản trả trước ----------
  const s2 = {
    id: 's2',
    label: 'Vệ sinh VP · có trả trước', advanced: true,
    paymentType: 'Thanh toán',
    title: 'CP vệ sinh VP HN tháng 11/2026',
    note: 'Phí vệ sinh VP HN T11/2026 theo HĐ dịch vụ',
    files: [
      { name: 'hóa đơn-30.11.2026-00003307.pdf', type: 'Hóa đơn GTGT', item: 1 },
      { name: 'hóa đơn-30.11.2026-00003307.xml', type: 'Hóa đơn XML', item: 1 },
      { name: 'BBNT_hóa đơn-30.11.2026-00003307.pdf', type: 'Biên bản nghiệm thu tháng', item: 1 },
      { name: 'DNTT_0001.pdf', type: 'Đề nghị thanh toán của NCC', item: 1 },
      { name: 'DNMS 2026.pdf', type: 'Đề nghị mua sắm đã duyệt', item: 1 },
      { name: 'PL10.pdf', type: 'Phụ lục hợp đồng (đơn giá 2026)', item: 1 },
    ],
    questions: [
      { step: 'T4 · Trả trước', q: 'NCC còn 1 khoản trả trước chưa tất toán: ĐN 2229871 (T01/2026) · 12.000.000đ. Khấu trừ vào đề nghị này?',
        options: [['Khấu trừ 12.000.000đ', 'Chỉ chi thêm phần còn lại'], ['Không khấu trừ lần này', 'Kế toán sẽ thấy cảnh báo']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Nhà cung cấp', term: 'Theo hợp đồng',
      desc: 'Phí dịch vụ vệ sinh VP HN tháng 11/2026 (HĐ 00003307)', period: '11-2026',
      bank: { acc: '**** 7781', name: 'CTY TNHH VE SINH CONG NGHIEP MAU', bank: 'Ngân hàng Mẫu', branch: 'CN Hà Nội' } },
    advance: 12000000,
    advanceRef: 'ĐN 2229871',
    items: [
      {
        no: 1, kind: 'Dịch vụ vệ sinh định kỳ', group: 'Dịch vụ định kỳ theo hợp đồng',
        invoice: { type: 'Hóa đơn GTGT', so: '00003307', kh: '1C26TVS', date: '30-11-2026', mst: '0105 000 444', ncc: 'Cty TNHH Vệ sinh Công nghiệp Mẫu', goods: 'Dịch vụ vệ sinh VP T11', amount: 43157000, vat: 8, total: 46609560 },
        docs: ['hóa đơn 00003307 (PDF + XML)', 'BBNT', 'DNTT_0001.pdf', 'DNMS 2026.pdf', 'PL10.pdf'],
        alloc: [
          { who: 'Tầng 5–6 · FHO', budget: BUDGET.FHO, period: '11-2026', amount: 30296214 },
          { who: 'Tầng 7 · AI', budget: 'FCI HN.AI · Hành chính · 6422-VPP', period: '11-2026', amount: 16313346 },
        ],
        checks: [
          { id: 'p-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'XML hợp lệ, khớp PDF, MST đang hoạt động.' },
          { id: 'p-2', level: 'B', title: 'Biên bản nghiệm thu tháng', status: 'ok', detail: 'Ký đủ 2 bên, kỳ 01–30/11/2026.' },
          { id: 'p-3', level: 'B', title: 'Đề nghị thanh toán của NCC', status: 'ok', detail: 'Số tiền 46.609.560 khớp hóa đơn.' },
          { id: 'p-4', level: 'B', title: 'Hợp đồng, phụ lục còn hiệu lực', status: 'missing',
            detail: 'Chỉ có PL10. Hợp đồng gốc không nằm trong bộ này. Nếu hợp đồng đã nộp ở đề nghị trước, chỉ ra ticket đó — không cần tải lại.', actions: ['otherTicket', 'upload'] },
          { id: 'p-5', level: 'W', title: 'Số tiền lệch +1.240.000 so với đơn giá PL10', status: 'warn',
            detail: 'PL10: 45.369.560/tháng. Hóa đơn: 46.609.560. Có thể do ca ngoài giờ — cần giải trình.', actions: ['explain', 'upload'] },
          { id: 'p-6', level: 'B', title: 'Đề nghị mua sắm đã duyệt', status: 'ok', detail: 'DNMS 2026 còn hạn mức 312.000.000đ.' },
        ],
      },
    ],
    general: [
      { id: 'pg-1', level: 'I', title: 'Khấu trừ khoản trả trước ĐN 2229871 · 12.000.000đ', status: 'info',
        detail: 'NCC còn 0đ trả trước chưa tất toán sau đề nghị này. Số tiền phải chi thêm: 34.609.560đ.' },
    ],
    validated: [
      'Hợp đồng: chỉ truy vấn phần cần thiết, không nạp cả file',
      'Theo dõi trả trước của NCC: 1 khoản chưa tất toán',
      'Ngân sách kỳ 11-2026: còn đủ cho 2 dòng phân bổ',
    ],
  };

  // =====================================================================
  // PHASE 1 · 4 bộ hồ sơ (theo phiếu khảo sát FCI, cột B / ĐK, QĐ 03)
  // Mỗi bộ có: prep = hồ sơ cần chuẩn bị, aiDoes = AI sẽ làm gì; để người dùng hình dung trước khi tải.
  // Số liệu định mức là số mẫu, chờ kế toán FCI xác nhận.
  // =====================================================================
  const ME_BANK = { acc: '**** 1908', name: 'NGOC DB', bank: 'Ngân hàng Mẫu', branch: 'CN Hà Nội' };
  const ME = 'Ngọc DB (cá nhân)';

  // ---------- Bộ 1: Phụ cấp công tác phí trong nước ----------
  const s3 = {
    id: 's3', phase: 1,
    label: 'PC CTP trong nước',
    name: 'Phụ cấp công tác phí trong nước',
    paymentType: 'Thanh toán', secs: 6,
    title: 'Phụ cấp công tác Đà Nẵng 02–05/12/2026',
    prep: [
      ['B', 'Quyết định / Tờ trình cử đi công tác đã duyệt', ''],
      ['ĐK', 'Giấy đi đường hoặc bằng chứng lộ trình (vé tàu, vé xe, boarding pass)', 'Khi tờ trình không ghi kèm lộ trình'],
    ],
    aiDoes: ['Đọc người đi, nơi đến, thời gian trên tờ trình', 'Tính số ngày, tra định mức theo cấp nhân sự (QĐ 05 của FCI)', 'Đối chiếu lộ trình với tờ trình', 'Tìm đề nghị khác trùng ngày'],
    files: [
      { name: 'TT công tác 88123.pdf', type: 'Tờ trình công tác · 2 người', item: 1 },
      { name: 'Giấy đi đường_NgocDB.pdf', type: 'Giấy đi đường', item: 1 },
      { name: 'Vé tàu SE1 HN-DN.jpg', type: 'Vé tàu · chiều đi', item: 1 },
    ],
    questions: [
      { step: 'T3 · Người đi', q: 'Tờ trình 88123 có 2 người: bạn và Hoàng Minh Tuấn. Đề nghị phụ cấp này cho ai?',
        options: [['Chỉ mình tôi', 'Tuấn tự lập đề nghị riêng'], ['Cả 2 người', 'AI tách mỗi người 1 khoản']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Cá nhân', term: 'Ngay',
      desc: 'Phụ cấp công tác phí Đà Nẵng 02–05/12/2026 (TT 88123)', period: '12-2026', bank: ME_BANK },
    advance: 0,
    items: [
      {
        no: 1, kind: 'Phụ cấp lưu trú 4 ngày', group: 'Phụ cấp công tác phí trong nước',
        invoice: { type: 'Phụ cấp CTP trong nước', so: 'TT 88123', kh: '', date: '05-12-2026', mst: '', ncc: ME, goods: 'Phụ cấp 4 ngày × 200.000', amount: 800000, vat: 0, total: 800000 },
        docs: ['TT công tác 88123.pdf', 'Giấy đi đường_NgocDB.pdf', 'Vé tàu SE1 HN-DN.jpg'],
        alloc: [{ who: 'Ngọc DB · 02–05/12', budget: BUDGET.PMO, period: '12-2026', amount: 800000 }],
        checks: [
          { id: 'k3-1', level: 'B', title: 'Tờ trình cử đi công tác', status: 'ok', detail: 'TT 88123 đã duyệt đủ 3 cấp: Đà Nẵng, 02–04/12/2026.' },
          { id: 'k3-2', level: 'B', title: 'Thiếu bằng chứng lộ trình chiều về', status: 'missing',
            detail: 'Tờ trình không kèm lộ trình nên cần giấy đi đường hoặc bằng chứng lộ trình. Giấy đi đường chưa có xác nhận nơi đến, vé tàu chỉ có chiều đi. Tải giấy đi đường đã xác nhận, hoặc vé / boarding pass chiều về.', actions: ['upload', 'sample'] },
          { id: 'k3-3', level: 'W', title: 'Đề nghị 4 ngày, tờ trình duyệt 3 ngày', status: 'warn',
            detail: 'Ngày 05/12 nằm ngoài tờ trình (02–04/12): 1 ngày × 200.000 = 200.000đ. Giải trình hoặc tải tờ trình gia hạn.', actions: ['explain', 'upload'] },
          { id: 'k3-4', level: 'B', title: 'Định mức phụ cấp', status: 'ok', detail: 'Cấp Chuyên viên: 200.000đ/ngày theo QĐ 05-QD/NS/HDCV/FC. 4 ngày = 800.000đ.' },
          { id: 'k3-5', level: 'I', title: 'Không trùng ngày với đề nghị khác', status: 'info', detail: 'Không có đề nghị phụ cấp hay tạm ứng nào khác của bạn cho 02–05/12.' },
        ],
      },
    ],
    general: [],
    validated: ['Người nhận tiền là người đi công tác', 'Tài khoản **** 1908 khớp hồ sơ nhân sự', 'Ngân sách PMO kỳ 12-2026 còn đủ'],
  };

  // ---------- Bộ 2: Phụ cấp công tác phí nước ngoài ----------
  const s4 = {
    id: 's4', phase: 1,
    label: 'PC CTP nước ngoài',
    name: 'Phụ cấp công tác phí nước ngoài',
    paymentType: 'Thanh toán', secs: 7,
    title: 'Phụ cấp công tác Singapore 07–10/12/2026',
    prep: [
      ['B', 'Quyết định cử đi công tác nước ngoài', ''],
      ['B', 'Thẻ lên máy bay (boarding pass) cả chiều đi và chiều về', 'Ảnh chụp từ app hãng bay cũng được'],
    ],
    aiDoes: ['Đọc nước đến, thời gian trên QĐ', 'Đối chiếu ngày bay trên boarding pass với QĐ', 'Tra định mức theo nước đến (QĐ 03 của FCI), quy đổi tỷ giá', 'Nhận ra file không phải boarding pass (email check-in, lịch trình)'],
    files: [
      { name: 'QĐ cử đi công tác 1207-SG.pdf', type: 'QĐ cử đi công tác nước ngoài', item: 1 },
      { name: 'Boarding pass HAN-SIN.pdf', type: 'Thẻ lên máy bay · chiều đi', item: 1 },
      { name: 'checkin_SIN-HAN.png', type: 'Email check-in (không phải thẻ lên máy bay)', item: 1 },
      { name: 'Lịch làm việc AWS Summit.pdf', type: 'Tài liệu tham khảo', item: 1 },
    ],
    questions: [
      { step: 'T3 · Số ngày', q: 'Chuyến bay đi cất cánh 23:55 ngày 06/12, QĐ ghi từ 07/12. Tính phụ cấp từ ngày nào?',
        options: [['Từ 07/12 theo QĐ', '4 ngày'], ['Từ 06/12', '5 ngày, cần giải trình']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Cá nhân', term: 'Ngay',
      desc: 'Phụ cấp công tác phí Singapore 07–10/12/2026 (QĐ 1207/QĐ-FCI)', period: '12-2026', bank: ME_BANK },
    advance: 0,
    items: [
      {
        no: 1, kind: 'Phụ cấp nước ngoài 4 ngày', group: 'Phụ cấp công tác phí nước ngoài',
        invoice: { type: 'Phụ cấp CTP nước ngoài', so: 'QĐ 1207', kh: '', date: '10-12-2026', mst: '', ncc: ME, goods: '4 ngày × 60 USD · tỷ giá 25.400', amount: 6096000, vat: 0, total: 6096000 },
        docs: ['QĐ cử đi công tác 1207-SG.pdf', 'Boarding pass HAN-SIN.pdf', 'checkin_SIN-HAN.png', 'Lịch làm việc AWS Summit.pdf'],
        alloc: [{ who: 'Ngọc DB · Singapore 07–10/12', budget: BUDGET.PMO, period: '12-2026', amount: 6096000 }],
        checks: [
          { id: 'k4-1', level: 'B', title: 'Quyết định cử đi công tác', status: 'ok', detail: 'QĐ 1207/QĐ-FCI do TGĐ ký: Singapore, 07–10/12/2026, 1 người.' },
          { id: 'k4-2', level: 'B', title: 'Thiếu thẻ lên máy bay chiều về', status: 'missing',
            detail: 'Đã có boarding pass chiều đi HAN–SIN. "checkin_SIN-HAN.png" là email check-in, không phải thẻ lên máy bay. Tải boarding pass SIN–HAN (ảnh chụp app hãng bay cũng được).', actions: ['upload', 'sample'] },
          { id: 'k4-3', level: 'B', title: 'Định mức phụ cấp nước ngoài', status: 'ok', detail: 'Singapore: 60 USD/ngày theo QĐ 03-QD/NS/HDCV/FCI. 4 ngày × 60 USD × 25.400 = 6.096.000đ.' },
          { id: 'k4-4', level: 'I', title: 'Tính phụ cấp từ 07/12 theo QĐ', status: 'info', detail: 'Bay đi 23:55 ngày 06/12. Theo lựa chọn của bạn, kế toán sẽ thấy ghi chú này.' },
          { id: 'k4-5', level: 'I', title: '"Lịch làm việc AWS Summit.pdf" không thuộc checklist', status: 'info', detail: 'Vẫn đính kèm để kế toán tham khảo, AI không kiểm tra file này.' },
        ],
      },
    ],
    general: [],
    validated: ['Ngày bay chiều đi khớp QĐ', 'Không có tạm ứng công tác nào chưa hoàn cho chuyến này', 'Ngân sách PMO kỳ 12-2026 còn đủ'],
  };

  // ---------- Bộ 3: Chi phí chuyến công tác có hóa đơn ----------
  const s5 = {
    id: 's5', phase: 1,
    label: 'Công tác có hóa đơn',
    name: 'Chi phí chuyến công tác có hóa đơn (KS, vé, taxi)',
    paymentType: 'Thanh toán', secs: 14,
    title: 'Chi phí công tác HCM 09–10/12/2026',
    prep: [
      ['B', 'Hóa đơn (khách sạn, vé máy bay, taxi / Grab, vé tàu xe…)', ''],
      ['B', 'Quyết định / Tờ trình cử đi công tác của từng người', ''],
      ['ĐK', 'Thẻ lên máy bay', 'Khi có vé máy bay'],
      ['ĐK', 'Bảng kê sử dụng vé máy bay', 'Khi 1 hóa đơn vé cho nhiều người'],
      ['ĐK', 'Hợp đồng với nhà cung cấp', 'Khi mua qua hợp đồng khung'],
      ['ĐK', 'Ủy quyền thanh toán', 'Khi người nhận tiền khác người mua trên hóa đơn'],
    ],
    aiDoes: ['Chia mỗi hóa đơn thành 1 khoản, ghép tờ trình và boarding pass vào đúng khoản', 'Kiểm tra hóa đơn XML: chữ ký số, MST bên mua là FCI', 'Đối chiếu ngày hóa đơn, ngày bay, chuyến taxi với thời gian công tác', 'Tách ngân sách theo bộ phận của từng người'],
    files: [
      { name: 'TT công tác 88310.pdf', type: 'Tờ trình công tác · 2 người', item: 0 },
      { name: 'HĐ KS 0002211.pdf', type: 'Hóa đơn GTGT · khách sạn', item: 1 },
      { name: 'HĐ KS 0002211.xml', type: 'Hóa đơn XML', item: 1 },
      { name: 'HĐ vé máy bay 0815532.pdf', type: 'Hóa đơn GTGT · vé 2 hành khách', item: 2 },
      { name: 'HĐ vé máy bay 0815532.xml', type: 'Hóa đơn XML', item: 2 },
      { name: 'Boarding pass x4.pdf', type: 'Thẻ lên máy bay · 4 thẻ', item: 2 },
      { name: 'HĐ Grab 12-2026.pdf', type: 'Hóa đơn GTGT · 5 chuyến taxi', item: 3 },
    ],
    questions: [
      { step: 'T4 · Ngân sách', q: 'Hóa đơn vé máy bay có 2 hành khách: bạn (PMO) và Hoàng Minh Tuấn (AI Lab). Tách ngân sách thế nào?',
        options: [['Mỗi người 1 dòng theo bộ phận', '3.000.000đ mỗi dòng'], ['Tính hết cho PMO', 'Cả 6.000.000đ']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Cá nhân', term: 'Ngay',
      desc: 'Hoàn chi phí lưu trú, vé máy bay, taxi công tác HCM 09–10/12/2026 (TT 88310)', period: '12-2026', bank: ME_BANK },
    advance: 0,
    items: [
      {
        no: 1, kind: 'Lưu trú khách sạn', group: 'Công tác có hóa đơn (KS, vé, taxi)',
        invoice: { type: 'Hóa đơn GTGT', so: '0002211', kh: '1C26TKS', date: '10-12-2026', mst: '0301 000 555', ncc: 'Cty TNHH Khách sạn Mẫu Sài Gòn', goods: 'Tiền phòng 09–10/12 · 2 phòng', amount: 2000000, vat: 8, total: 2160000 },
        docs: ['HĐ KS 0002211.pdf', 'HĐ KS 0002211.xml', 'TT công tác 88310.pdf'],
        alloc: [
          { who: 'Ngọc DB · 09–10/12', budget: BUDGET.PMO, period: '12-2026', amount: 1080000 },
          { who: 'Hoàng Minh Tuấn · 09–10/12', budget: BUDGET.LAB, period: '12-2026', amount: 1080000 },
        ],
        checks: [
          { id: 'k5-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'XML có mã CQT, chữ ký số hợp lệ, MST bên mua là FCI.' },
          { id: 'k5-2', level: 'B', title: 'Tờ trình công tác từng người', status: 'ok', detail: 'TT 88310 có cả 2 người, khớp tên khách trên hóa đơn.' },
          { id: 'k5-3', level: 'I', title: 'Trong định mức lưu trú', status: 'info', detail: '1.080.000đ/phòng/đêm, dưới định mức 1.200.000đ của cấp Chuyên viên.' },
        ],
      },
      {
        no: 2, kind: 'Vé máy bay', group: 'Công tác có hóa đơn (KS, vé, taxi)',
        invoice: { type: 'Hóa đơn GTGT', so: '0815532', kh: '1C26TVJ', date: '05-12-2026', mst: '0102 000 333', ncc: 'Cty CP Hàng không Mẫu', goods: 'Vé HAN–SGN–HAN · 2 khách', amount: 5454545, vat: 10, total: 6000000 },
        docs: ['HĐ vé máy bay 0815532.pdf', 'HĐ vé máy bay 0815532.xml', 'Boarding pass x4.pdf'],
        alloc: [
          { who: 'Ngọc DB · HAN–SGN–HAN', budget: BUDGET.PMO, period: '12-2026', amount: 3000000 },
          { who: 'Hoàng Minh Tuấn · HAN–SGN–HAN', budget: BUDGET.LAB, period: '12-2026', amount: 3000000 },
        ],
        checks: [
          { id: 'k5-4', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'Hóa đơn điện tử hợp lệ, 1 hóa đơn cho 2 hành khách.' },
          { id: 'k5-5', level: 'B', title: 'Thiếu bảng kê sử dụng vé máy bay', status: 'missing',
            detail: 'Hóa đơn gộp 2 hành khách nên cần bảng kê sử dụng vé: tên, chặng, ngày bay, số tiền từng người. Dùng file mẫu để điền nhanh.', actions: ['upload', 'sample'] },
          { id: 'k5-6', level: 'B', title: 'Thẻ lên máy bay', status: 'ok', detail: '4/4 thẻ, khớp tên và ngày bay 09/12, 10/12.' },
        ],
      },
      {
        no: 3, kind: 'Taxi / Grab', group: 'Công tác có hóa đơn (KS, vé, taxi)',
        invoice: { type: 'Hóa đơn GTGT', so: '0091827', kh: '1C26TGR', date: '12-12-2026', mst: '0312 000 666', ncc: 'Cty TNHH Grab Mẫu', goods: 'Dịch vụ taxi · 5 chuyến', amount: 590909, vat: 10, total: 650000 },
        docs: ['HĐ Grab 12-2026.pdf'],
        alloc: [{ who: 'Ngọc DB · 5 chuyến', budget: BUDGET.PMO, period: '12-2026', amount: 650000 }],
        checks: [
          { id: 'k5-7', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'MST bên mua là FCI, kèm bảng chi tiết 5 chuyến.' },
          { id: 'k5-8', level: 'W', title: '1 chuyến ngày 11/12 ngoài thời gian công tác', status: 'warn',
            detail: 'Chuyến 11/12 lúc 08:10 · 145.000đ. Tờ trình 88310: 09–10/12. Giải trình hoặc bỏ chuyến này khỏi số tiền.', actions: ['explain'] },
        ],
      },
    ],
    general: [],
    validated: ['Cùng 1 công vụ: công tác HCM 09–10/12/2026', 'Người nhận tiền là người trả hộ, có tên trên tờ trình: không cần ủy quyền', 'Tổng phân bổ = tổng hóa đơn theo từng khoản', 'Ngân sách PMO, AI Lab kỳ 12-2026 còn đủ'],
  };

  // ---------- Bộ 4: Tiếp khách ----------
  const s6 = {
    id: 's6', phase: 1,
    label: 'Tiếp khách',
    name: 'Tiếp khách (trong nước và nước ngoài)',
    paymentType: 'Thanh toán', secs: 8,
    title: 'Tiếp khách Ngân hàng Mẫu 28/11/2026',
    prep: [
      ['B', 'Hóa đơn nhà hàng', ''],
      ['ĐK', 'Phiếu tính tiền / Bảng kê món kèm hóa đơn', 'Khi hóa đơn ghi "theo bảng kê đính kèm"'],
      ['B', 'Chứng từ chuyển khoản / bill quẹt thẻ', 'Khi bạn tự trả cho nhà hàng'],
      ['B', 'Cập nhật file theo dõi hạn mức của TTKD', 'AI tự ghi, bạn không cần làm'],
    ],
    aiDoes: ['Kiểm tra hóa đơn XML, MST bên mua là FCI', 'Đối chiếu bill quẹt thẻ / chuyển khoản với số tiền hóa đơn', 'Tra file theo dõi hạn mức tiếp khách của TTKD', 'Ghi nháp dòng chi vào file theo dõi hạn mức'],
    files: [
      { name: 'HĐ nhà hàng 0003478.pdf', type: 'Hóa đơn GTGT · ăn uống', item: 1 },
      { name: 'HĐ nhà hàng 0003478.xml', type: 'Hóa đơn XML', item: 1 },
      { name: 'Bill quẹt thẻ 28.11.jpg', type: 'Bill quẹt thẻ tín dụng', item: 1 },
      { name: 'Email mời khách.pdf', type: 'Email · danh sách 6 khách', item: 1 },
    ],
    questions: [
      { step: 'T3 · Khách hàng', q: 'Email mời có 6 khách từ 2 công ty. Ghi khách hàng nào vào file theo dõi hạn mức?',
        options: [['Ngân hàng Mẫu (4 khách)', 'Khách chính của buổi tiếp'], ['Ghi cả 2 công ty', 'Chia theo số khách']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Cá nhân', term: 'Ngay',
      desc: 'TT CP tiếp khách Ngân hàng Mẫu 28/11/2026 (HĐ 0003478)', period: '11-2026', bank: ME_BANK },
    advance: 0,
    items: [
      {
        no: 1, kind: 'Tiếp khách', group: 'Tiếp khách',
        invoice: { type: 'Hóa đơn GTGT', so: '0003478', kh: '1C26TNH', date: '28-11-2026', mst: '0105 000 777', ncc: 'Cty TNHH Nhà hàng Mẫu', goods: 'Dịch vụ ăn uống theo bảng kê', amount: 9966389, vat: 8, total: 10763700 },
        docs: ['HĐ nhà hàng 0003478.pdf', 'HĐ nhà hàng 0003478.xml', 'Bill quẹt thẻ 28.11.jpg', 'Email mời khách.pdf'],
        alloc: [{ who: 'Tiếp khách Ngân hàng Mẫu · 6 khách', budget: BUDGET.TK, period: '11-2026', amount: 10763700 }],
        checks: [
          { id: 'k6-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'XML hợp lệ, MST bên mua là FCI, ngày 28/11/2026.' },
          { id: 'k6-2', level: 'B', title: 'Thiếu bảng kê món kèm hóa đơn', status: 'missing',
            detail: 'Hóa đơn ghi "Dịch vụ ăn uống theo bảng kê đính kèm" nên phải có bảng kê. Xin nhà hàng hoặc chụp phiếu tính tiền.', actions: ['upload', 'sample'] },
          { id: 'k6-3', level: 'B', title: 'Bill quẹt thẻ', status: 'ok', detail: 'Bạn tự trả cho nhà hàng: thẻ **** 4421 ngày 28/11, 10.763.700đ khớp hóa đơn.' },
          { id: 'k6-4', level: 'W', title: 'Vượt hạn mức tiếp khách của TTKD', status: 'warn',
            detail: 'File theo dõi hạn mức: TTKD AI còn 6.500.000đ trong tháng 11. Khoản này 10.763.700đ, vượt 4.263.700đ. Giải trình hoặc tải phê duyệt vượt hạn mức.', actions: ['explain', 'upload'] },
          { id: 'k6-5', level: 'B', title: 'Ghi vào file theo dõi hạn mức TTKD', status: 'ok', detail: 'AI đã ghi nháp 1 dòng (Ngân hàng Mẫu, 28/11, 10.763.700đ), chốt khi kế toán duyệt.' },
        ],
      },
    ],
    general: [],
    validated: ['Người nhận tiền là chủ thẻ đã thanh toán', 'Hóa đơn chưa dùng ở đề nghị nào khác', 'Ngân sách tiếp khách AI Business Center kỳ 11-2026 còn đủ'],
  };

  const SCENARIOS = { s3, s4, s5, s6, s1, s2 };

  // Danh sách "Đề nghị của tôi" (trang chủ người đề nghị)
  const MY_TICKETS = [
    { id: '2231204', unit: 'FCI.FCI HN.AI', date: '16-12-2026', type: 'TT-CK', purpose: 'TT CP tiếp khách tháng 11/2026', amount: 10763700, step: '2 / 7' },
    { id: '2231187', unit: 'FCI.FCI HN.AI', date: '16-12-2026', type: 'TT-CK', purpose: 'Chi phí lưu trú khách sạn CBNV công tác HCM 11–21/11/2026', amount: 17978000, step: '2 / 7' },
    { id: '2230016', unit: 'FCI.FCI HN.AI', date: '10-12-2026', type: 'TT-CK', purpose: 'Chi phí hội thảo AI Day, thuê hội trường', amount: 36300000, step: '1 / 7' },
    { id: '2229431', unit: 'FCI.FCI HN.AI', date: '03-12-2026', type: 'TT-CK', purpose: 'Mua 10 màn hình Dell 27" cho team AI', amount: 50000000, step: '7 / 7', done: true },
    { id: '2097907', unit: 'FCI.FCI HN.AI', date: '08-03-2024', type: 'TT-TM', purpose: 'Triển khai AntiVirus cho khách hàng trên 40 VMs cho 1 năm', amount: 16381200, step: '1 / 7' },
    { id: '2057517', unit: 'FCI.FCI HN.AI', date: '25-01-2024', type: 'TT-CK', purpose: 'Công tác phí SG ngày 18-20/1', amount: 1200000, step: '7 / 7', done: true },
  ];

  // Danh sách "Chờ duyệt" của kế toán
  const ACC_TICKETS = [
    { id: '2231187', scenario: 's1', unit: 'FCI.FCI HN.AI', creator: 'ngocdb12@fpt.com', date: '16-12-2026', type: 'TT-CK', purpose: 'Chi phí lưu trú, đi lại CBNV công tác HCM 11–21/11/2026', amount: 23568000, step: '3 / 7', tags: [['warn', 'Cần kiểm tra 3'], ['info', 'Đã giải trình 3']] },
    { id: '2231150', scenario: 's2', unit: 'FCI.FCI HN.FHO', creator: 'huongnt@fpt.com', date: '15-12-2026', type: 'TT-CK', purpose: 'Dịch vụ vệ sinh văn phòng HN tháng 11/2026 (HĐ 00003307)', amount: 46609560, step: '3 / 7', tags: [['warn', 'Cần kiểm tra 1'], ['info', 'Khấu trừ trả trước']] },
    { id: '2231204', scenario: 's6', unit: 'FCI.FCI HN.AI', creator: 'ngocdb12@fpt.com', date: '16-12-2026', type: 'TT-CK', purpose: 'TT CP tiếp khách Ngân hàng Mẫu 28/11/2026', amount: 10763700, step: '3 / 7', tags: [['warn', 'Vượt hạn mức'], ['info', 'Đã giải trình 1']] },
    { id: '2231262', scenario: 's3', unit: 'FCI.FCI HN.AI', creator: 'tuanhm@fpt.com', date: '17-12-2026', type: 'TT-CK', purpose: 'Phụ cấp công tác phí Đà Nẵng 02–05/12/2026', amount: 800000, step: '3 / 7', tags: [['info', 'Đã giải trình 1']] },
    { id: '2231270', scenario: 's4', unit: 'FCI.FCI HN.AI', creator: 'ngocdb12@fpt.com', date: '17-12-2026', type: 'TT-CK', purpose: 'Phụ cấp công tác phí Singapore 07–10/12/2026', amount: 6096000, step: '3 / 7', tags: [['ok', 'Đạt']] },
    { id: '2231275', scenario: 's5', unit: 'FCI.FCI HN.AI', creator: 'ngocdb12@fpt.com', date: '17-12-2026', type: 'TT-CK', purpose: 'Chi phí lưu trú, vé máy bay, taxi công tác HCM 09–10/12/2026', amount: 8810000, step: '3 / 7', tags: [['info', 'Đã giải trình 1']] },
    { id: '2231099', scenario: null, unit: 'FCI.FCI HN.FHO', creator: 'huongnt@fpt.com', date: '12-12-2026', type: 'TT-CK', purpose: 'Cước viễn thông, internet văn phòng HN tháng 11/2026', amount: 7920000, step: '3 / 7', tags: [['muted', 'Theo dõi 1']] },
  ];

  // Ticket mà người dùng có quyền xem (dùng khi giải trình "hồ sơ ở ticket khác")
  const VISIBLE_TICKETS = {
    '2229871': { title: 'Thanh toán trước HĐ vệ sinh VP HN 2026 (T01/2026)', pages: 86, query: 'Điều 3 (giá), Điều 6 (thanh toán), PL07 (phạm vi)', read: '4/86 trang' },
  };

  // [Nhóm, Bộ hồ sơ, Hồ sơ, Gắn với, Mức B/W, Điều kiện, Phase]. Phase 1 lấy từ phiếu khảo sát FCI (cột B / ĐK).
  const CHECKLIST = [
    ['Công tác', 'Phụ cấp công tác phí trong nước', 'Quyết định / Tờ trình cử đi công tác', 'Đề nghị', 'B', '—', 1],
    ['Công tác', 'Phụ cấp công tác phí trong nước', 'Giấy đi đường hoặc bằng chứng lộ trình', 'Đề nghị', 'W', 'Một trong: giấy đi đường; hoặc QĐ cử đi kèm bằng chứng lộ trình', 1],
    ['Công tác', 'Phụ cấp công tác phí nước ngoài', 'Quyết định / Tờ trình cử đi công tác', 'Đề nghị', 'B', '—', 1],
    ['Công tác', 'Phụ cấp công tác phí nước ngoài', 'Thẻ lên máy bay (boarding pass)', 'Đề nghị', 'B', 'Cả chiều đi và chiều về', 1],
    ['Công tác', 'Chi phí chuyến công tác có hóa đơn', 'Hóa đơn', 'Hóa đơn', 'B', '—', 1],
    ['Công tác', 'Chi phí chuyến công tác có hóa đơn', 'Quyết định / Tờ trình cử đi công tác', 'Hóa đơn', 'B', 'Của từng người trên hóa đơn', 1],
    ['Công tác', 'Chi phí chuyến công tác có hóa đơn', 'Thẻ lên máy bay', 'Hóa đơn', 'W', 'Khi có vé máy bay', 1],
    ['Công tác', 'Chi phí chuyến công tác có hóa đơn', 'Bảng kê sử dụng vé máy bay', 'Hóa đơn', 'W', 'Khi 1 hóa đơn vé cho nhiều người', 1],
    ['Công tác', 'Chi phí chuyến công tác có hóa đơn', 'Hợp đồng / Phụ lục', 'Hóa đơn', 'W', 'Khi mua qua hợp đồng khung', 1],
    ['Công tác', 'Chi phí chuyến công tác có hóa đơn', 'Ủy quyền thanh toán', 'Đề nghị', 'W', 'Khi người nhận tiền khác người mua', 1],
    ['Tiếp khách', 'Tiếp khách (trong nước và nước ngoài)', 'Hóa đơn', 'Hóa đơn', 'B', '—', 1],
    ['Tiếp khách', 'Tiếp khách (trong nước và nước ngoài)', 'Phiếu tính tiền / Bảng kê kèm hóa đơn', 'Hóa đơn', 'W', 'Khi hóa đơn ghi theo bảng kê đính kèm', 1],
    ['Tiếp khách', 'Tiếp khách (trong nước và nước ngoài)', 'Chứng từ chuyển khoản / bill quẹt thẻ', 'Hóa đơn', 'B', 'Khi CBNV tự trả cho nhà hàng', 1],
    ['Tiếp khách', 'Tiếp khách (trong nước và nước ngoài)', 'Cập nhật file theo dõi hạn mức của TTKD', 'Đề nghị', 'B', 'AI tự ghi nháp, chốt khi kế toán duyệt', 1],
    ['Tạm ứng', 'Tạm ứng công tác', 'Tờ trình công tác đã duyệt', 'Đề nghị', 'B', '—', 2],
    ['Tạm ứng', 'Tạm ứng công tác', 'Dự toán chi phí', 'Đề nghị', 'B', 'Theo định mức cấp nhân sự', 2],
    ['Tạm ứng', 'Tạm ứng công tác', 'Không còn tạm ứng quá hạn', 'Đề nghị', 'W', 'Tra cứu tạm ứng chưa hoàn của người đề nghị', 2],
    ['Trả trước', 'Thanh toán trước theo hợp đồng', 'Hợp đồng có điều khoản trả trước', 'Đề nghị', 'B', 'Cho phép dẫn chiếu ticket trước', 3],
    ['Trả trước', 'Thanh toán trước theo hợp đồng', 'Theo dõi khấu trừ khi thanh toán', 'Đề nghị', 'B', 'Đã ứng 2 tỷ, HĐ 3 tỷ → chỉ chi 1 tỷ', 3],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Hóa đơn', 'Hóa đơn', 'B', '—', 3],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Biên bản nghiệm thu tháng', 'Hóa đơn', 'B', '—', 3],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Đề nghị thanh toán của NCC', 'Hóa đơn', 'B', '—', 3],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Hợp đồng, phụ lục còn hiệu lực', 'Hóa đơn', 'B', 'Cho phép dẫn chiếu ticket trước', 3],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Số tiền khớp đơn giá phụ lục', 'Hóa đơn', 'W', 'Lệch thì người đề nghị giải trình', 3],
  ];

  return { USER, ACC, APPROVAL_UNITS, AI_PAYMENT_TYPES, SCENARIOS, MY_TICKETS, ACC_TICKETS, VISIBLE_TICKETS, CHECKLIST, BUDGET };
})();

window.fmt = (n) => (n == null || n === '' ? '' : Number(n).toLocaleString('vi-VN'));
window.esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
