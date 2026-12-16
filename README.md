# AI ePayment · Prototype

Mở `index.html` (hoặc chạy `python3 -m http.server` trong thư mục này rồi vào http://localhost:8000).
Thanh đen trên cùng chỉ để demo: đổi vai (Người đề nghị / Kế toán / Cấu hình) và bộ hồ sơ mẫu.

## Phạm vi màn hình

| Màn | Nội dung |
|---|---|
| Người đề nghị · tab AI | Chọn đơn vị phê duyệt → tải chứng từ → AI hỏi xác nhận chỗ chưa chắc → điền nháp form → kiểm tra **theo từng khoản** (checklist, thiếu gì, phân bổ ngân sách) + mục **Vấn đề chung** → giải trình / tải bổ sung / chỉ định loại hồ sơ / dẫn chiếu ticket khác → Lịch sử phiên bản |
| Kế toán · tab AI | Danh sách đề nghị AI đã đọc trước → rà soát theo từng khoản kèm giải trình → Chấp nhận / Yêu cầu bổ sung → kế toán tự tải bổ sung (chỉ kiểm tra lại khoản đó) |
| Cấu hình checklist | Checklist theo đơn vị, mỗi dòng là **Bắt buộc** (chặn Gửi) hoặc **Cảnh báo** (cho giải trình), có phiên bản |

Giai đoạn 1 chỉ bật AI cho: Thanh toán, Thanh toán trước, Tạm ứng.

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
js/data.js         dữ liệu mẫu: 2 bộ hồ sơ, checklist, danh sách ticket
js/epayment.js     màn ePayment (mô phỏng)
js/ai-panel.js     tab Trợ lý AI
js/app.js          thanh demo + trang cấu hình checklist
```
