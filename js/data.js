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

  // Loại thanh toán AI hỗ trợ ở giai đoạn 1 (ePayment hiện có 21 loại).
  const AI_PAYMENT_TYPES = ['Thanh toán', 'Thanh toán trước', 'Tạm ứng'];

  const BUDGET = {
    PMO: 'FCI HN.AI · PMO · 6427-CTP',
    CONV: 'FCI HN.AI · AI Conversation · 6427-CTP',
    MKT: 'FCI HN.AI · Marketing · 6427-CTP',
    LAB: 'FCI HN.AI · AI Lab · 6427-CTP',
    PART: 'FCI HN.AI · Partnership · 6427-CTP',
    ABC: 'FCI HN.AI · AI Business Center · 6427-CTP',
    FA: 'FCI HN.AI · Finance & Accounting · 6427-CTP',
    FHO: 'FCI HN.FHO · Hành chính · 6422-VPP',
  };

  // ---------- Kịch bản 1: Công tác HCM ----------
  const s1 = {
    id: 's1',
    label: 'Công tác HCM',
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
    label: 'Vệ sinh VP · có trả trước',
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

  const SCENARIOS = { s1, s2 };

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
    { id: '2231204', scenario: null, unit: 'FCI.FCI HN.AI', creator: 'ngocdb12@fpt.com', date: '16-12-2026', type: 'TT-CK', purpose: 'TT CP tiếp khách tháng 11/2026', amount: 10763700, step: '3 / 7', tags: [['ok', 'Đạt']] },
    { id: '2231099', scenario: null, unit: 'FCI.FCI HN.FHO', creator: 'huongnt@fpt.com', date: '12-12-2026', type: 'TT-CK', purpose: 'Cước viễn thông, internet văn phòng HN tháng 11/2026', amount: 7920000, step: '3 / 7', tags: [['muted', 'Theo dõi 1']] },
  ];

  // Ticket mà người dùng có quyền xem (dùng khi giải trình "hồ sơ ở ticket khác")
  const VISIBLE_TICKETS = {
    '2229871': { title: 'Thanh toán trước HĐ vệ sinh VP HN 2026 (T01/2026)', pages: 86, query: 'Điều 3 (giá), Điều 6 (thanh toán), PL07 (phạm vi)', read: '4/86 trang' },
  };

  const CHECKLIST = [
    ['Công tác', 'Phụ cấp công tác phí trong nước', 'Quyết định / Tờ trình cử đi công tác', 'Đề nghị', 'B', '—'],
    ['Công tác', 'Phụ cấp công tác phí trong nước', 'Giấy đi đường hoặc bằng chứng lộ trình', 'Đề nghị', 'W', 'Khi QĐ cử đi không kèm lộ trình'],
    ['Công tác', 'Công tác có hóa đơn (KS, vé, taxi)', 'Hóa đơn', 'Hóa đơn', 'B', '—'],
    ['Công tác', 'Công tác có hóa đơn (KS, vé, taxi)', 'Bảng kê / phiếu tính tiền', 'Hóa đơn', 'W', 'Khi hóa đơn nhiều người'],
    ['Công tác', 'Công tác có hóa đơn (KS, vé, taxi)', 'Bảng phân bổ chi phí', 'Hóa đơn', 'B', 'Khi 1 hóa đơn cho nhiều bộ phận'],
    ['Công tác', 'Công tác có hóa đơn (KS, vé, taxi)', 'Tờ trình công tác của từng người', 'Hóa đơn', 'B', '—'],
    ['Công tác', 'Công tác có hóa đơn (KS, vé, taxi)', 'Giấy ủy quyền người ký hợp đồng', 'Đề nghị', 'W', 'Khi người ký là cấp phó'],
    ['Tạm ứng', 'Tạm ứng công tác', 'Tờ trình công tác đã duyệt', 'Đề nghị', 'B', '—'],
    ['Tạm ứng', 'Tạm ứng công tác', 'Dự toán chi phí', 'Đề nghị', 'B', 'Theo định mức cấp nhân sự'],
    ['Tạm ứng', 'Tạm ứng công tác', 'Không còn tạm ứng quá hạn', 'Đề nghị', 'W', 'Tra cứu tạm ứng chưa hoàn của người đề nghị'],
    ['Trả trước', 'Thanh toán trước theo hợp đồng', 'Hợp đồng có điều khoản trả trước', 'Đề nghị', 'B', 'Cho phép dẫn chiếu ticket trước'],
    ['Trả trước', 'Thanh toán trước theo hợp đồng', 'Theo dõi khấu trừ khi thanh toán', 'Đề nghị', 'B', 'Đã ứng 2 tỷ, HĐ 3 tỷ → chỉ chi 1 tỷ'],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Hóa đơn', 'Hóa đơn', 'B', '—'],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Biên bản nghiệm thu tháng', 'Hóa đơn', 'B', '—'],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Đề nghị thanh toán của NCC', 'Hóa đơn', 'B', '—'],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Hợp đồng, phụ lục còn hiệu lực', 'Hóa đơn', 'B', 'Cho phép dẫn chiếu ticket trước'],
    ['Dịch vụ', 'Dịch vụ định kỳ theo hợp đồng', 'Số tiền khớp đơn giá phụ lục', 'Hóa đơn', 'W', 'Lệch thì người đề nghị giải trình'],
  ];

  return { USER, ACC, APPROVAL_UNITS, AI_PAYMENT_TYPES, SCENARIOS, MY_TICKETS, ACC_TICKETS, VISIBLE_TICKETS, CHECKLIST, BUDGET };
})();

window.fmt = (n) => (n == null || n === '' ? '' : Number(n).toLocaleString('vi-VN'));
window.esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
