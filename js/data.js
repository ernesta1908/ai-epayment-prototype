// Dữ liệu mô phỏng cho prototype AI ePayment.
// "Khoản" = 1 item chi phí: 1 hóa đơn (kèm chứng từ liên quan) hoặc 1 hợp đồng. Một khoản không chứa 2 hóa đơn.
// Hóa đơn chung nhiều người / nhiều bộ phận vẫn là 1 khoản, nhưng tách nhiều dòng phân bổ ngân sách.

window.EOS_DATA = (() => {
  const USER = { email: 'NgocDB12@FPT.COM', name: 'Ngọc DB', short: 'ngocdb12@fpt.com' };
  const ACC = { email: 'LanPT.KT@FPT.COM', name: 'Lan PT (Kế toán)', short: 'lanpt.kt@fpt.com' };

  const APPROVAL_UNITS = [
    { id: 'FCI.FCI HN.AI', legal: 'FCI - Cty TNHH FPT Smart Cloud', checklist: 'Checklist FCI', from: '01-12-2026', co: 'FCI' },
    { id: 'FCI.FCI HN.FHO', legal: 'FCI - Cty TNHH FPT Smart Cloud', checklist: 'Checklist FCI', from: '01-12-2026', co: 'FCI' },
    { id: 'FIS.FIS HN.ERP', legal: 'FIS - Cty TNHH Hệ thống Thông tin FPT', checklist: 'Checklist FIS', from: '01-12-2026', co: 'FIS' },
    { id: 'FPT.FPT HN.LAB', legal: 'Một đơn vị chưa gửi checklist', checklist: 'Chưa cấu hình', from: null },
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
  // Mỗi bộ có: prep = hồ sơ cần chuẩn bị, aiDoes = AI kiểm tra gì khi bấm Gửi. AI chỉ validate, không lập hồ sơ.
  // questions: không dùng ở chế độ chỉ validate (giữ lại cho giai đoạn hỗ trợ tạo hồ sơ sau này).
  // Checklist chỉ kiểm có / không có hồ sơ và tính hợp lệ. Định mức, hạn mức không kiểm ở đây.
  // =====================================================================
  // Định mức dùng trong demo là SỐ GIẢ ĐỊNH, chưa lấy từ QĐ 03/05 thật của FCI.
  const NORM_NOTE = 'Số định mức trong demo là giả định, chưa lấy từ quy định thật.';
  const ME_BANK = { acc: '**** 1908', name: 'NGOC DB', bank: 'Ngân hàng Mẫu', branch: 'CN Hà Nội' };
  const ME = 'Ngọc DB (cá nhân)';

  // ---------- Bộ 1: Phụ cấp công tác phí trong nước ----------
  const s3 = {
    id: 's3', phase: 1,
    label: 'PC CTP trong nước',
    name: 'Phụ cấp công tác phí trong nước',
    paymentType: 'Thanh toán', secs: 6,
    title: 'Phụ cấp công tác miền Trung 02–05/12/2026',
    row: '1',
    prep: [
      ['B', 'QĐ / Tờ trình cử đi công tác', ''],
      ['ĐK2', 'Giấy đi đường, hoặc QĐ cử đi kèm bằng chứng lộ trình (vé, boarding pass)', 'Cần khi không phải sale đi công tác gặp khách hàng'],
    ],
    aiDoes: ['Nhận diện khoản chi trên đề nghị: dòng 1 "Phụ cấp công tác phí trong nước"', 'Kiểm tra có tờ trình cử đi công tác, đã duyệt đủ', 'Nhắc giấy đi đường / bằng chứng lộ trình nếu thiếu', 'Tính định mức phụ cấp theo cấp bậc, nơi đến, số ngày; hỏi bạn nếu tờ trình không ghi rõ nơi đến'],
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
        invoice: { type: 'Phụ cấp CTP trong nước', so: 'TT 88123', kh: '', date: '05-12-2026', mst: '', ncc: ME, goods: 'Phụ cấp công tác 4 ngày', amount: 800000, vat: 0, total: 800000 },
        docs: ['TT công tác 88123.pdf', 'Giấy đi đường_NgocDB.pdf', 'Vé tàu SE1 HN-DN.jpg'],
        alloc: [{ who: 'Ngọc DB · 02–05/12', budget: BUDGET.PMO, period: '12-2026', amount: 800000 }],
        checks: [
          { id: 'k3-1', level: 'B', title: 'Tờ trình cử đi công tác chưa duyệt xong', status: 'missing',
            detail: 'TT 88123 mới có chữ ký người đi và trưởng bộ phận, chưa có chữ ký Giám đốc. Tải bản đã duyệt đủ.', actions: ['upload'] },
          { id: 'k3-2', level: 'K2', title: 'Chưa có giấy đi đường hoặc bằng chứng lộ trình', status: 'warn',
            detail: 'Giấy đi đường chưa có xác nhận nơi đến, vé tàu chỉ có chiều đi. Nếu bạn là sale đi gặp khách hàng thì không cần: xác nhận không có và ghi lý do.', actions: ['upload', 'waive'] },
          { id: 'k3-3', level: 'I', title: 'Ngày trên đề nghị khớp tờ trình', status: 'info', detail: '02–05/12/2026, 4 ngày.' },
          { id: 'k3-n', level: 'N', kind: 'norm', title: 'Định mức phụ cấp lưu trú',
            norm: { unit: 'ngày', cur: 'VND', basis: 'QĐ 05-QD/NS/HDCV/FC (công tác trong nước)',
              rows: [{ who: 'Ngọc DB', grade: 'Nhân viên', place: null, qty: 4, claimed: 800000,
                ask: 'Tờ trình 88123 ghi nơi đến "Miền Trung". Bạn công tác ở đâu?',
                places: [['Đà Nẵng', 200000, 'TP trực thuộc TW'], ['Quảng Nam / tỉnh khác', 150000, 'Tỉnh, thành khác']], def: 'Đà Nẵng' }] } },
        ],
      },
    ],
    general: [],
    validated: ['Khoản chi khớp dòng 1 của Checklist FCI', 'Người nhận tiền là người đi công tác'],
  };

  // ---------- Bộ 2: Phụ cấp công tác phí nước ngoài ----------
  const s4 = {
    id: 's4', phase: 1,
    label: 'PC CTP nước ngoài',
    name: 'Phụ cấp công tác phí nước ngoài',
    paymentType: 'Thanh toán', secs: 7,
    title: 'Phụ cấp công tác Singapore, Malaysia 07–10/12/2026',
    row: '2',
    prep: [
      ['B', 'QĐ / Tờ trình cử đi công tác nước ngoài', ''],
      ['B', 'Thẻ lên máy bay (boarding pass) cả chiều đi và chiều về', 'Ảnh chụp từ app hãng bay cũng được'],
    ],
    aiDoes: ['Nhận diện khoản chi: dòng 2 "Phụ cấp công tác phí nước ngoài"', 'Kiểm tra có QĐ cử đi công tác, đã ký', 'Kiểm tra đủ boarding pass các chặng, khớp tên; nhận ra file không phải boarding pass', 'Xác định ở nước nào bao nhiêu ngày (từ QĐ và boarding pass), tính định mức theo từng nước'],
    files: [
      { name: 'QĐ cử đi công tác 1207-SG.pdf', type: 'QĐ cử đi công tác nước ngoài', item: 1 },
      { name: 'Boarding pass HAN-SIN.pdf', type: 'Thẻ lên máy bay · 07/12', item: 1 },
      { name: 'Boarding pass SIN-KUL.pdf', type: 'Thẻ lên máy bay · 09/12', item: 1 },
      { name: 'checkin_KUL-HAN.png', type: 'Email check-in (không phải thẻ lên máy bay)', item: 1 },
      { name: 'Lịch làm việc AWS Summit.pdf', type: 'Tài liệu tham khảo', item: 1 },
    ],
    questions: [
      { step: 'T3 · Số ngày', q: 'Chuyến bay đi cất cánh 23:55 ngày 06/12, QĐ ghi từ 07/12. Tính phụ cấp từ ngày nào?',
        options: [['Từ 07/12 theo QĐ', '4 ngày'], ['Từ 06/12', '5 ngày, cần giải trình']] },
    ],
    header: { method: 'Chuyển khoản', receiver: 'Cá nhân', term: 'Ngay',
      desc: 'Phụ cấp công tác phí Singapore, Malaysia 07–10/12/2026 (QĐ 1207/QĐ-FCI)', period: '12-2026', bank: ME_BANK },
    advance: 0,
    items: [
      {
        no: 1, kind: 'Phụ cấp nước ngoài 4 ngày', group: 'Phụ cấp công tác phí nước ngoài',
        invoice: { type: 'Phụ cấp CTP nước ngoài', so: 'QĐ 1207', kh: '', date: '10-12-2026', mst: '', ncc: ME, goods: '4 ngày × 60 USD · tỷ giá 25.400', amount: 6096000, vat: 0, total: 6096000 },
        docs: ['QĐ cử đi công tác 1207-SG.pdf', 'Boarding pass HAN-SIN.pdf', 'Boarding pass SIN-KUL.pdf', 'checkin_KUL-HAN.png', 'Lịch làm việc AWS Summit.pdf'],
        alloc: [{ who: 'Ngọc DB · SIN, KUL 07–10/12', budget: BUDGET.PMO, period: '12-2026', amount: 6096000 }],
        checks: [
          { id: 'k4-1', level: 'B', title: 'Quyết định cử đi công tác', status: 'ok', detail: 'QĐ 1207/QĐ-FCI do TGĐ ký: Singapore và Malaysia, 07–10/12/2026, 1 người.' },
          { id: 'k4-2', level: 'B', title: 'Thiếu thẻ lên máy bay chiều về', status: 'missing',
            detail: 'Đã có boarding pass HAN–SIN (07/12) và SIN–KUL (09/12). "checkin_KUL-HAN.png" là email check-in, không phải thẻ lên máy bay. Tải boarding pass KUL–HAN (ảnh chụp app hãng bay cũng được).', actions: ['upload', 'sample'] },
          { id: 'k4-n', level: 'N', kind: 'norm', title: 'Định mức phụ cấp theo từng nước',
            note: 'Đề nghị tính cả 4 ngày theo mức Singapore. Boarding pass cho thấy 09–10/12 ở Malaysia, mức thấp hơn.',
            norm: { unit: 'ngày', cur: 'USD', fx: 25400, basis: 'QĐ 03-QD/NS/HDCV/FCI (công tác nước ngoài)',
              rows: [
                { who: 'Ngọc DB', grade: 'Nhân viên', place: 'Singapore', qty: 2, rate: 60, claimed: 3048000, src: '07–08/12 · BP HAN–SIN' },
                { who: 'Ngọc DB', grade: 'Nhân viên', place: 'Malaysia', qty: 2, rate: 45, claimed: 3048000, src: '09–10/12 · BP SIN–KUL' },
              ] } },
          { id: 'k4-5', level: 'I', title: '"Lịch làm việc AWS Summit.pdf" không thuộc checklist', status: 'info', detail: 'Vẫn đính kèm để kế toán tham khảo, AI không kiểm tra file này.' },
        ],
      },
    ],
    general: [],
    validated: ['Khoản chi khớp dòng 2 của Checklist FCI', 'Ngày bay chiều đi khớp QĐ'],
  };

  // ---------- Bộ 3: Chi phí chuyến công tác có hóa đơn ----------
  const s5 = {
    id: 's5', phase: 1,
    label: 'Công tác có hóa đơn',
    name: 'Chi phí chuyến công tác có hóa đơn (KS, vé, taxi)',
    paymentType: 'Thanh toán', secs: 14,
    title: 'Chi phí công tác HCM 09–10/12/2026',
    row: '3',
    prep: [
      ['B', 'Hóa đơn (khách sạn, vé máy bay, taxi / Grab…)', 'Hóa đơn điện tử phải có đủ XML và PDF'],
      ['B', 'Bảng kê đặt phòng (mã đặt phòng, tên khách, số đêm, số tiền)', 'Khi 1 hóa đơn khách sạn gồm nhiều phòng / nhiều người'],
      ['B', 'QĐ / Tờ trình cử đi công tác', ''],
      ['ĐK1', 'Ủy quyền thanh toán', 'Cần khi cá nhân tự thanh toán các khoản chi phí'],
      ['ĐK2', 'Hợp đồng / Phụ lục', 'Khi mua qua hợp đồng với nhà cung cấp'],
      ['ĐK2', 'Boarding pass / bằng chứng lộ trình', 'Khi đi máy bay'],
      ['ĐK2', 'Bảng kê sử dụng vé máy bay', 'Khi 1 hóa đơn vé cho nhiều người'],
    ],
    aiDoes: ['Nhận diện khoản chi: dòng 3 "Chi phí chuyến công tác có hóa đơn"', 'Kiểm tra mỗi hóa đơn điện tử có đủ XML + PDF, MST bên mua là FCI', 'Hóa đơn phòng nhiều người: đọc bảng kê, ghép mã đặt phòng với người trong tờ trình; hỏi bạn dòng nào không rõ của ai', 'Tính định mức lưu trú từng người theo cấp bậc, nơi đến, số đêm', 'Áp điều kiện ĐK1 từ thông tin trên đề nghị; nhắc hồ sơ ĐK2 còn thiếu'],
    files: [
      { name: 'TT công tác 88310.pdf', type: 'Tờ trình công tác · 2 người', item: 0 },
      { name: 'HĐ KS 0002211.pdf', type: 'Hóa đơn GTGT · khách sạn', item: 1 },
      { name: 'HĐ KS 0002211.xml', type: 'Hóa đơn XML', item: 1 },
      { name: 'Bảng kê đặt phòng KS 12-2026.xlsx', type: 'Bảng kê · 2 mã đặt phòng', item: 1 },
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
        invoice: { type: 'Hóa đơn GTGT', so: '0002211', kh: '1C26TKS', date: '10-12-2026', mst: '0301 000 555', ncc: 'Cty TNHH Khách sạn Mẫu Sài Gòn', goods: 'Tiền phòng theo bảng kê đặt phòng', amount: 2000000, vat: 8, total: 2160000 },
        docs: ['HĐ KS 0002211.pdf', 'HĐ KS 0002211.xml', 'Bảng kê đặt phòng KS 12-2026.xlsx', 'TT công tác 88310.pdf'],
        alloc: [
          { who: 'Ngọc DB · 09–10/12', budget: BUDGET.PMO, period: '12-2026', amount: 1080000 },
          { who: 'Hoàng Minh Tuấn · 09–10/12', budget: BUDGET.LAB, period: '12-2026', amount: 1080000 },
        ],
        checks: [
          { id: 'k5-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'Đủ XML + PDF, có mã CQT, chữ ký số hợp lệ, MST bên mua là FCI. Hóa đơn gồm 2 đặt phòng.' },
          { id: 'k5-2', level: 'B', title: 'Tờ trình công tác từng người', status: 'ok', detail: 'TT 88310 có 2 người: Ngọc DB (Nhân viên), Hoàng Minh Tuấn (Trưởng nhóm), HCM 09–10/12.' },
          { id: 'k5-r', level: 'B', kind: 'rooms', title: 'Bảng kê đặt phòng',
            note: 'Hóa đơn do admin đặt tập trung, không ghi tên khách. AI đọc bảng kê, ghép từng mã đặt phòng với người trong tờ trình 88310.',
            people: { 'Ngọc DB': 'Nhân viên', 'Hoàng Minh Tuấn': 'Trưởng nhóm' },
            rooms: [
              { code: 'BK-8812', guest: 'DANG BICH NGOC', date: '09–10/12', nights: 1, amount: 1080000, who: 'Ngọc DB' },
              { code: 'BK-8813', guest: 'MR TUAN', date: '09–10/12', nights: 1, amount: 1080000, who: null, def: 'Hoàng Minh Tuấn',
                why: 'Tên trên bảng kê chỉ có "MR TUAN". Đơn vị có 2 người tên Tuấn, AI không chắc là ai.' },
            ] },
          { id: 'k5-n', level: 'N', kind: 'norm', title: 'Định mức lưu trú từng người',
            norm: { unit: 'đêm', cur: 'VND', basis: 'QĐ 05-QD/NS/HDCV/FC (công tác trong nước) · TP.HCM',
              rows: [
                { who: 'Ngọc DB', grade: 'Nhân viên', place: 'TP.HCM', qty: 1, rate: 1000000, claimed: 1080000, src: 'BK-8812' },
                { who: null, grade: null, place: 'TP.HCM', qty: 1, claimed: 1080000, src: 'BK-8813', room: 'BK-8813', rates: { 'Nhân viên': 1000000, 'Trưởng nhóm': 1200000 } },
              ] } },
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
          { id: 'k5-5', level: 'K2', title: 'Chưa có bảng kê sử dụng vé máy bay', status: 'warn',
            detail: 'Hóa đơn gộp 2 hành khách nên thường cần bảng kê sử dụng vé (tên, chặng, ngày bay, số tiền từng người). Tải lên, hoặc xác nhận không có và ghi lý do.', actions: ['upload', 'sample', 'waive'] },
          { id: 'k5-6', level: 'K2', title: 'Boarding pass', status: 'ok', detail: '4/4 thẻ, khớp tên và ngày bay 09/12, 10/12.' },
        ],
      },
      {
        no: 3, kind: 'Taxi / Grab', group: 'Công tác có hóa đơn (KS, vé, taxi)',
        invoice: { type: 'Hóa đơn GTGT', so: '0091827', kh: '1C26TGR', date: '12-12-2026', mst: '0312 000 666', ncc: 'Cty TNHH Grab Mẫu', goods: 'Dịch vụ taxi · 5 chuyến', amount: 590909, vat: 10, total: 650000 },
        docs: ['HĐ Grab 12-2026.pdf'],
        alloc: [{ who: 'Ngọc DB · 5 chuyến', budget: BUDGET.PMO, period: '12-2026', amount: 650000 }],
        checks: [
          { id: 'k5-7', level: 'B', title: 'Hóa đơn điện tử thiếu file XML', status: 'missing',
            detail: 'Mới có "HĐ Grab 12-2026.pdf". Hóa đơn điện tử phải có đủ XML và PDF. Tải file XML từ email Grab gửi.', actions: ['upload'] },
        ],
      },
    ],
    general: [
      { id: 'k5-g1', level: 'K1', title: 'Thiếu ủy quyền thanh toán', status: 'missing',
        detail: 'Checklist FCI: Ủy quyền thanh toán (ĐK1) cần khi cá nhân tự thanh toán chi phí. Đề nghị này trả tiền cho cá nhân (Ngọc DB) nên điều kiện đã xảy ra.', actions: ['upload', 'sample'] },
      { id: 'k5-g2', level: 'I', title: 'Hợp đồng (ĐK2): không cần', status: 'info', detail: 'Các hóa đơn mua lẻ, không qua hợp đồng với nhà cung cấp.' },
    ],
    validated: ['Khoản chi khớp dòng 3 của Checklist FCI', 'Cùng 1 công vụ: công tác HCM 09–10/12/2026', 'Tổng phân bổ = tổng hóa đơn theo từng khoản'],
  };

  // ---------- Bộ 4: Tiếp khách ----------
  const s6 = {
    id: 's6', phase: 1,
    label: 'Tiếp khách',
    name: 'Tiếp khách (trong nước và nước ngoài)',
    paymentType: 'Thanh toán', secs: 8,
    title: 'Tiếp khách Ngân hàng Mẫu 28/11/2026',
    row: '5',
    prep: [
      ['B', 'Hóa đơn nhà hàng', 'Hóa đơn điện tử phải có đủ XML và PDF'],
      ['B', 'Chứng từ chuyển khoản / bill quẹt thẻ', ''],
      ['B', 'Cập nhật thông tin vào file theo dõi hạn mức của TTKD', 'Cần làm ngay khi phát sinh chi phí'],
      ['ĐK2', 'Phiếu tính tiền / Bảng kê kèm hóa đơn', 'Khi hóa đơn ghi "theo bảng kê đính kèm"'],
    ],
    aiDoes: ['Nhận diện khoản chi: dòng 5 "Tiếp khách"', 'Kiểm tra hóa đơn XML + PDF, MST bên mua là FCI', 'File không đọc được hoặc không hiểu: hỏi bạn tải bản rõ hơn hoặc tự khai thông tin', 'Kiểm tra có bill quẹt thẻ / chứng từ chuyển khoản khớp số tiền', 'Tra file theo dõi hạn mức TTKD xem đã ghi khoản chi này chưa (chỉ kiểm có ghi, không kiểm hạn mức)'],
    files: [
      { name: 'HĐ nhà hàng 0003478.pdf', type: 'Hóa đơn GTGT · ăn uống', item: 1 },
      { name: 'HĐ nhà hàng 0003478.xml', type: 'Hóa đơn XML', item: 1 },
      { name: 'Bill quẹt thẻ 28.11.jpg', type: 'Bill quẹt thẻ tín dụng', item: 1 },
      { name: 'Email mời khách.pdf', type: 'Email · danh sách 6 khách', item: 1 },
      { name: 'IMG_2041.jpg', type: null, item: 1 },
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
        docs: ['HĐ nhà hàng 0003478.pdf', 'HĐ nhà hàng 0003478.xml', 'Bill quẹt thẻ 28.11.jpg', 'Email mời khách.pdf', 'IMG_2041.jpg'],
        alloc: [{ who: 'Tiếp khách Ngân hàng Mẫu · 6 khách', budget: BUDGET.TK, period: '11-2026', amount: 10763700 }],
        checks: [
          { id: 'k6-1', level: 'B', title: 'Hóa đơn GTGT', status: 'ok', detail: 'XML hợp lệ, MST bên mua là FCI, ngày 28/11/2026.' },
          { id: 'k6-u', level: 'I', kind: 'unreadable', file: 'IMG_2041.jpg', title: 'AI không đọc được "IMG_2041.jpg"', status: 'ask',
            detail: 'Ảnh chụp bị mờ và nghiêng, không đọc được số tiền, ngày, bên phát hành; không khớp loại hồ sơ nào. File này chưa được tính là "có hồ sơ".',
            resolves: 'k6-2', resolvesType: 'Phiếu tính tiền / Bảng kê kèm hóa đơn',
            sample: { type: 'Phiếu tính tiền / Bảng kê kèm hóa đơn', so: 'PTT 1128-07', date: '28/11/2026', amount: '10.763.700', issuer: 'Nhà hàng Mẫu' } },
          { id: 'k6-2', level: 'K2', title: 'Chưa có bảng kê món kèm hóa đơn', status: 'warn',
            detail: 'Hóa đơn ghi "Dịch vụ ăn uống theo bảng kê đính kèm". Tải phiếu tính tiền, hoặc xác nhận không có và ghi lý do.', actions: ['upload', 'waive'] },
          { id: 'k6-3', level: 'B', title: 'Bill quẹt thẻ', status: 'ok', detail: 'Thẻ **** 4421 ngày 28/11, 10.763.700đ khớp hóa đơn.' },
          { id: 'k6-4', level: 'B', title: 'Chưa cập nhật file theo dõi hạn mức TTKD', status: 'missing',
            detail: 'Chưa thấy dòng chi 28/11 · 10.763.700đ trong file theo dõi hạn mức của TTKD AI. Cập nhật file rồi bấm "Đã cập nhật".', actions: ['done'] },
        ],
      },
    ],
    general: [],
    validated: ['Khoản chi khớp dòng 5 của Checklist FCI', 'Hóa đơn chưa dùng ở đề nghị nào khác'],
  };

  // ---------- Các bộ còn lại của Checklist FCI: sinh tự động từ js/checklists.js ----------
  // Mỗi bộ có 1 khoản chi mẫu: đủ hồ sơ trừ 1 hồ sơ Bắt buộc (để thấy AI chặn), 1 hồ sơ ĐK2 chưa có (để thấy AI nhắc).
  const VENDOR = 'CÔNG TY TNHH DỊCH VỤ MẪU';
  const VENDOR_BANK = { acc: '**** 2611', name: VENDOR, bank: 'Ngân hàng Mẫu', branch: 'CN Hà Nội' };
  const FILE_OF = (d) => d.split(' / ')[0].replace(/^(QĐ|Hóa đơn)$/, '$1') + ' mẫu.pdf';
  function genScenario(r) {
    const DOCS = window.EOS_CHECKLISTS.DOCS;
    const [stt, part, full, codes, others, conds] = r;
    const label = full.split(':')[0].split('(')[0].trim();
    const lv = { B: 'B', 1: 'K1', 2: 'K2' };
    const docs = [...codes].map((c, i) => [c, DOCS[i]]).filter(([c]) => lv[c])
      .concat(others.map((x) => { const m = x.match(/^(B|ĐK1|ĐK2|ĐK)\s*:\s*(.*)$/); return m ? [m[1] === 'B' ? 'B' : m[1] === 'ĐK2' ? '2' : '1', m[2].replace(/\.$/, '')] : null; }).filter(Boolean)).map(([c, d]) => [c, d.charAt(0).toUpperCase() + d.slice(1)]);
    const cond = conds[0] || '';
    const prep = docs.map(([c, d]) => [c === 'B' ? 'B' : c === '1' ? 'ĐK1' : 'ĐK2', d + (/^Hóa đơn$/.test(d) ? ' (XML + PDF)' : ''), c === 'B' ? '' : cond]);
    const bs = docs.filter(([c]) => c === 'B');
    const k1 = docs.filter(([c]) => c === '1');
    const missB = bs.length > 1 ? bs[bs.length - 1][1] : k1.length ? k1[k1.length - 1][1] : null;
    const warn2 = (docs.find(([c]) => c === '2') || [])[1];
    const files = docs.filter(([c, d]) => d !== missB && d !== warn2).map(([, d]) => ({ name: FILE_OF(d), type: d, item: 1 }));
    const hasInv = docs.some(([, d]) => d === 'Hóa đơn');
    if (hasInv) files.push({ name: 'Hóa đơn mẫu.xml', type: 'Hóa đơn XML', item: 1 });
    const id = 'r' + stt;
    const checks = docs.map(([c, d], i) => {
      const base = { id: `${id}-${i}`, level: lv[c], title: d };
      if (d === missB) return { ...base, title: 'Thiếu ' + d.charAt(0).toLowerCase() + d.slice(1), status: 'missing', detail: c === 'B' ? `Hồ sơ Bắt buộc của dòng ${stt} nhưng chưa thấy trong file đính kèm. Tải lên rồi bấm Gửi lại.` : `Hồ sơ ĐK1: điều kiện xảy ra với đề nghị này${cond ? ` (${cond.charAt(0).toLowerCase() + cond.slice(1)})` : ''} nên bắt buộc. Tải lên rồi bấm Gửi lại.`, actions: ['upload', 'sample'] };
      if (d === warn2) return { ...base, title: 'Chưa có ' + d.charAt(0).toLowerCase() + d.slice(1), status: 'warn', detail: (cond ? `Checklist ghi: ${cond}. ` : '') + 'Nếu khoản chi này không cần, bấm "Không có hồ sơ này" và ghi lý do, vẫn gửi được.', actions: ['upload', 'waive'] };
      return { ...base, status: 'ok', detail: d === 'Hóa đơn' ? 'Có đủ XML và PDF, thông tin khớp form.' : c === '1' ? 'Điều kiện xảy ra với đề nghị này, đã có hồ sơ.' : 'Đã có, khớp với đề nghị.' };
    });
    const amount = 5000000;
    return {
      id, phase: 0, gen: true, row: stt, label, name: full, paymentType: 'Thanh toán', secs: 4,
      title: `${label} · mẫu`,
      prep,
      aiDoes: [`Nhận diện khoản chi: dòng ${stt} "${label}"`, 'Kiểm tra đủ hồ sơ Bắt buộc', 'Kiểm tra hồ sơ ĐK1 khi điều kiện xảy ra', 'Nhắc hồ sơ ĐK2, cho xác nhận không có'],
      files,
      header: { method: 'Chuyển khoản', receiver: hasInv ? 'Nhà cung cấp' : 'Cá nhân', term: 'Ngay', desc: `Thanh toán ${label.toLowerCase()} (mẫu)`, period: '12-2026', bank: hasInv ? VENDOR_BANK : ME_BANK },
      advance: 0,
      items: [{
        no: 1, kind: label, group: label,
        invoice: { type: hasInv ? 'Hóa đơn GTGT' : label, so: hasInv ? '0001234' : '', kh: hasInv ? '1C26TMA' : '', date: '15-12-2026', mst: hasInv ? '0100000000' : '', ncc: hasInv ? VENDOR : ME, goods: label, amount, vat: 0, total: amount },
        docs: files.map((f) => f.name),
        alloc: [{ who: label, budget: BUDGET.PMO, period: '12-2026', amount }],
        checks,
      }],
      general: [],
      validated: [`Khoản chi khớp dòng ${stt} của Checklist FCI`],
    };
  }
  const P1_ROW = { 1: 's3', 2: 's4', 3: 's5', 5: 's6' };
  const GEN = {};
  (window.EOS_CHECKLISTS ? window.EOS_CHECKLISTS.FCI : []).forEach((r) => { if (!P1_ROW[r[0]]) { const g = genScenario(r); GEN[g.id] = g; } });
  // Thứ tự bộ hồ sơ theo Checklist FCI (dùng cho dropdown)
  const FCI_SETS = (window.EOS_CHECKLISTS ? window.EOS_CHECKLISTS.FCI : []).map((r) => P1_ROW[r[0]] || 'r' + r[0]);

  const SCENARIOS = { s3, s4, s5, s6, s1, s2, ...GEN };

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


  return { NORM_NOTE, FCI_SETS, USER, ACC, APPROVAL_UNITS, AI_PAYMENT_TYPES, SCENARIOS, MY_TICKETS, ACC_TICKETS, VISIBLE_TICKETS, BUDGET };
})();

window.fmt = (n) => (n == null || n === '' ? '' : Number(n).toLocaleString('vi-VN'));
window.esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
