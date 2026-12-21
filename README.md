# AI ePayment · Prototype

Mở `index.html` (hoặc chạy `python3 -m http.server` trong thư mục này rồi vào http://localhost:8000).
Thanh đen trên cùng chỉ để demo: đổi vai (Người đề nghị / Kế toán / Cấu hình) và bộ hồ sơ mẫu.

## Phase 1 · 4 bộ hồ sơ

Mỗi bộ có một kịch bản đi hết luồng: chọn bộ hồ sơ → xem *Bạn cần chuẩn bị* / *AI sẽ làm* → tải chứng từ → trả lời 1 câu hỏi của AI → điền form → bị chặn Gửi vì thiếu 1 hồ sơ bắt buộc → bổ sung / giải trình → Gửi. Kế toán có sẵn 1 ticket cho mỗi bộ.

| Bộ hồ sơ | Tình huống mẫu | AI bắt được |
|---|---|---|
| Phụ cấp CTP trong nước | Đà Nẵng 02–05/12, 1 người | Thiếu bằng chứng lộ trình chiều về; đề nghị 4 ngày nhưng tờ trình duyệt 3 |
| Phụ cấp CTP nước ngoài | Singapore 07–10/12 | File check-in không phải boarding pass → thiếu thẻ lên máy bay chiều về; quy đổi định mức USD |
| Chi phí chuyến công tác có hóa đơn | HCM 09–10/12, 2 người, KS + vé + Grab | Hóa đơn vé 2 khách → bắt buộc bảng kê sử dụng vé; 1 chuyến Grab ngoài ngày công tác; tách ngân sách theo bộ phận |
| Tiếp khách | Nhà hàng 10.763.700đ, tự quẹt thẻ | Hóa đơn "theo bảng kê" → thiếu bảng kê món; vượt hạn mức TTKD; tự ghi file theo dõi hạn mức |

Checklist Phase 1 (trang Cấu hình) lấy từ phiếu khảo sát FCI, cột B / ĐK. Số định mức trong kịch bản là số mẫu.
Hai kịch bản cũ (Công tác HCM nhiều người, Vệ sinh VP có trả trước) để ở nhóm *Mẫu nâng cao*.

## Phạm vi màn hình

| Màn | Nội dung |
|---|---|
| Người đề nghị · tab AI | Chọn đơn vị phê duyệt → tải chứng từ → AI hỏi xác nhận chỗ chưa chắc → điền nháp form → kiểm tra **theo từng khoản** (checklist, thiếu gì, phân bổ ngân sách) + mục **Vấn đề chung** → giải trình / tải bổ sung / chỉ định loại hồ sơ / dẫn chiếu ticket khác → Lịch sử phiên bản |
| Kế toán · tab AI | Danh sách đề nghị AI đã đọc trước → rà soát theo từng khoản kèm giải trình → Chấp nhận / Yêu cầu bổ sung → kế toán tự tải bổ sung (chỉ kiểm tra lại khoản đó) |
| Cấu hình checklist | Checklist theo đơn vị, mỗi dòng là **Bắt buộc** (chặn Gửi) hoặc **Cảnh báo** (cho giải trình), có phiên bản |

Phase 1 chỉ bật AI cho loại Thanh toán. Tạm ứng thêm ở Phase 2, trả trước / hoàn ứng ở Phase 3.

## Giữ cho khả thi kỹ thuật

EOS và ePayment là hai hệ thống riêng. Tab AI tự chứa toàn bộ giao diện của nó; giao diện ePayment không đổi.
ePayment chỉ cần làm 4 điểm nối (gói trong SDK hoặc khung nhúng đều được):

1. **Ngữ cảnh** — báo cho tab AI: người dùng, đơn vị phê duyệt, loại thanh toán, mã ticket.
2. **Nhận bản nháp** — AI trả về header + danh sách khoản + dòng phân bổ; ePayment đổ vào form.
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
js/data.js         dữ liệu mẫu: 4 bộ Phase 1 + 2 mẫu nâng cao, checklist theo phase, danh sách ticket
js/epayment.js     màn ePayment (mô phỏng)
js/ai-panel.js     tab Trợ lý AI
js/app.js          thanh demo + trang cấu hình checklist
```
