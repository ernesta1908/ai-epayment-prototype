# AI ePayment · Prototype

Mở `index.html` (hoặc chạy `python3 -m http.server` trong thư mục này rồi vào http://localhost:8000).
Thanh đen trên cùng chỉ để demo: đổi vai (Người đề nghị / Kế toán / Cấu hình) và bộ hồ sơ mẫu.

## Phase 1 · 4 bộ hồ sơ

**Giai đoạn này AI chỉ validate, không lập hồ sơ.** Người dùng tự nhập form và đính kèm chứng từ trên ePayment. Khi bấm **Gửi**, AI kiểm tra hồ sơ theo checklist; chỉ khi đạt (đủ hồ sơ bắt buộc, cảnh báo đã giải trình) ePayment mới tạo ticket. Chưa đạt thì giữ nguyên form, tab AI chỉ ra thiếu gì; bổ sung / giải trình xong bấm Gửi lại, AI chỉ kiểm tra lại phần đã đổi.

Trong demo: chọn bộ hồ sơ → bấm *Demo · nhập form như người dùng* (thay cho việc tự gõ) → bấm Gửi → xem kết quả → bổ sung / giải trình → Gửi lại → ticket được tạo. Kế toán có sẵn 1 ticket cho mỗi bộ.

Mỗi hồ sơ trong checklist có 1 mức:

| Mức | Nghĩa | Khi thiếu |
|---|---|---|
| **B** | Mọi đề nghị của khoản chi đều phải có | Không gửi được |
| **ĐK1** | Cần khi điều kiện xảy ra, biết ngay từ đề nghị (số tiền, người nhận, hình thức trả...) | Điều kiện xảy ra thì như B |
| **ĐK2** | Phải đọc hồ sơ hoặc cân nhắc mới biết | AI nhắc; người lập bấm *Không có hồ sơ này* + ghi lý do thì vẫn gửi được, kế toán cho nợ hoặc yêu cầu bổ sung |

Hóa đơn điện tử cần đủ XML và PDF. Checklist chỉ kiểm có / không có hồ sơ, không kiểm định mức, hạn mức.

| Bộ hồ sơ (dòng Checklist FCI) | Tình huống mẫu | AI bắt được |
|---|---|---|
| Phụ cấp CTP trong nước (1) | Đà Nẵng 02–05/12 | B: tờ trình cử đi chưa duyệt xong · ĐK2: chưa có giấy đi đường / bằng chứng lộ trình |
| Phụ cấp CTP nước ngoài (2) | Singapore 07–10/12 | B: file check-in không phải boarding pass → thiếu thẻ lên máy bay chiều về |
| Chi phí chuyến công tác có hóa đơn (3) | HCM 09–10/12, KS + vé + Grab | B: hóa đơn Grab thiếu XML · ĐK1: tự thanh toán → cần ủy quyền thanh toán · ĐK2: vé 2 khách → bảng kê sử dụng vé |
| Tiếp khách (5) | Nhà hàng, tự quẹt thẻ | B: chưa cập nhật file theo dõi hạn mức TTKD · ĐK2: hóa đơn "theo bảng kê" → thiếu bảng kê món |

### Khi AI cần bạn bổ sung thông tin

Ngoài Đạt / Chặn / Cần giải trình còn có kết quả **Cần bổ sung thông tin**: AI không tự đoán mà hỏi ngay trên tab AI; chưa trả lời thì chưa tạo ticket.

| Tình huống | Có trong bộ | Người lập làm gì |
|---|---|---|
| Chứng từ không đọc được / không hiểu (ảnh mờ, thiếu trang, không khớp loại nào) | Tiếp khách | Tải bản rõ hơn, hoặc tự khai loại hồ sơ + số, ngày, số tiền, bên phát hành (gắn nhãn "Người lập tự khai" cho kế toán), hoặc đánh dấu không liên quan |
| Hóa đơn khách sạn admin đặt nhiều phòng | Công tác có hóa đơn | AI đọc bảng kê, ghép mã đặt phòng với người trong tờ trình; dòng không chắc thì hỏi "phòng này của ai?". Người ngoài tờ trình thì chặn |
| Định mức lưu trú / phụ cấp theo từng người | PC CTP trong nước, nước ngoài, Công tác có hóa đơn | AI tính theo cấp bậc, nơi đến (quốc tế theo từng nước, xác định từ QĐ + boarding pass), số ngày / đêm. Không rõ nơi đến thì hỏi; vượt thì giải trình, kế toán quyết định |

Số định mức trong demo là **giả định**, chưa lấy từ QĐ 03 / 05 thật của FCI.

Checklist lấy từ folder *FPT - Checklist ho so thanh toan* (10 pháp nhân, `js/checklists.js`); demo chạy theo checklist FCI. Trang Cấu hình xem được checklist từng pháp nhân.
Hai kịch bản cũ (Công tác HCM nhiều người, Vệ sinh VP có trả trước) để ở nhóm *Mẫu nâng cao*.

## Phạm vi màn hình

| Màn | Nội dung |
|---|---|
| Người đề nghị · tab AI | Chọn đơn vị phê duyệt → xem checklist bộ hồ sơ → tự nhập form, đính kèm chứng từ → bấm Gửi → AI kiểm tra **theo từng khoản** (checklist, thiếu gì, phân bổ ngân sách) + mục **Vấn đề chung** → giải trình / tải bổ sung / chỉ định loại hồ sơ / dẫn chiếu ticket khác → Lịch sử phiên bản |
| Kế toán · tab AI | Danh sách đề nghị AI đã đọc trước → rà soát theo từng khoản kèm giải trình → Chấp nhận / Yêu cầu bổ sung → kế toán tự tải bổ sung (chỉ kiểm tra lại khoản đó) |
| Cấu hình checklist | Checklist theo pháp nhân: khoản chi → hồ sơ cần có với mức B / ĐK1 / ĐK2 và điều kiện |

Phase 1 chỉ bật AI cho loại Thanh toán. Tạm ứng thêm ở Phase 2, trả trước / hoàn ứng ở Phase 3.

## Giữ cho khả thi kỹ thuật

EOS và ePayment là hai hệ thống riêng. Tab AI tự chứa toàn bộ giao diện của nó; giao diện ePayment không đổi.
ePayment chỉ cần làm 4 điểm nối (gói trong SDK hoặc khung nhúng đều được):

1. **Ngữ cảnh** — báo cho tab AI: người dùng, đơn vị phê duyệt, loại thanh toán, mã ticket.
2. **Gửi dữ liệu form khi bấm Gửi** — header, danh sách khoản, file đính kèm; AI trả kết quả đạt / chưa đạt.
3. **Báo khi form đổi** — chỉ cần các trường quan trọng: số tiền, nhà cung cấp, người nhận / tài khoản. Đổi diễn giải không cần báo.
4. **Khóa nút Gửi** — theo trạng thái AI trả về. Nếu không khóa được nút trên giao diện, chặn ở máy chủ khi bấm Gửi (gọi API kết quả kiểm tra của EOS).

Những thứ prototype **cố tình không làm** để đỡ khối lượng: chat tự do, trình xem chứng từ riêng, tô sáng ô trên form, nhật ký chi tiết từng trường.

Nguyên tắc phía EOS:
- Mỗi lần Gửi lưu 1 phiên bản; chỉ kiểm tra lại khoản bị đổi, hồ sơ đã đạt không kiểm tra lại.
- Hợp đồng lớn: chỉ truy vấn phần cần (điều khoản giá, thanh toán), không nạp cả file.
- Dẫn chiếu ticket khác: chỉ khi người dùng có quyền xem ticket đó (người tạo, người duyệt, người được CC).
- Trả trước / tạm ứng: theo dõi số chưa tất toán của NCC, tự khấu trừ khi thanh toán.

## Cấu trúc code

```
index.html
css/styles.css     giao diện ePayment (giữ nguyên) + tab AI
js/checklists.js   checklist 10 pháp nhân (sinh từ các file .xlsx)
js/data.js         dữ liệu mẫu: 4 bộ Phase 1 + 2 mẫu nâng cao, danh sách ticket
js/epayment.js     màn ePayment (mô phỏng)
js/ai-panel.js     tab Trợ lý AI
js/app.js          thanh demo + trang cấu hình checklist
```
