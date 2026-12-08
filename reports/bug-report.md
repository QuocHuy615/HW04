# Bug Report — HW04

Ghi kết quả xác minh từ lượt chạy HW04. Mỗi lỗi đã xác minh có ảnh chụp trong GitHub Issue tương ứng.

| Bug ID | FR / Case ID | Tóm tắt | Trình duyệt | Bằng chứng | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| HW04-FR02-01 | `A-FR02-DT-007`, `A-FR02-DT-008` | Ô email dùng `type=text` và gửi email sai định dạng | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-02-invalid-email.png) · [HTML](main-report.md#5-kết-quả-chạy-đa-trình-duyệt) | Chờ tạo issue |
| HW04-FR02-02 | `A-FR02-DT-004`, `A-FR02-BVA-012`, `A-FR02-BVA-013` | Bộ đếm tăng thêm 2 và khóa sau lần sai thứ hai | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-02-early-lockout.png) · [HTML](main-report.md#5-kết-quả-chạy-đa-trình-duyệt) | Chờ tạo issue |
| HW04-FR02-03 | `A-FR02-DIAG-001` | Tài khoản khóa khoảng 180 giây | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-02-lockout-duration.png) · [HTML](main-report.md#5-kết-quả-chạy-đa-trình-duyệt) | Chờ tạo issue |

### HW04-FR02-01 — Trình duyệt không kiểm tra định dạng email

- **Điều kiện và thao tác** Mở `/login`, nhập `abc` vào ô email, điền mật khẩu mẫu và bấm đăng nhập.
- **Kỳ vọng** FR-02 yêu cầu ô email có `type=email`. Kiểm tra HTML5 phải chặn gửi biểu mẫu với dữ liệu này.
- **Quan sát** DOM trả về `type=text`, `typeMismatch=false`, biểu mẫu phát sự kiện submit và gửi một yêu cầu đăng nhập. Hai ca Fail cùng xác nhận một lỗi, tương ứng BUG-006 của HW02.

### HW04-FR02-02 — Tài khoản bị khóa trước ngưỡng ba lần sai

- **Điều kiện và thao tác** Trong EShop thử, dùng tài khoản fixture chưa khóa với bộ đếm bằng 0. Nhập sai mật khẩu qua `/login` và đối chiếu bộ đếm sau hai lần gửi liên tiếp.
- **Kỳ vọng** Theo FR-02, bộ đếm tăng từng đơn vị, giữ tài khoản chưa khóa sau lần sai thứ hai và bắt đầu khóa ở lần thứ ba.
- **Quan sát** Bộ đếm lần lượt là `2` và `4`. Tài khoản đã có thời điểm khóa sau lần sai thứ hai. Hai ca BVA dừng các bước phụ thuộc tại assertion này. Ba ca Fail liên quan cùng lỗi, tương ứng BUG-004 của HW02.

### HW04-FR02-03 — Thời hạn khóa vượt 30 giây

- **Điều kiện và thao tác** DIAG-001 dùng fixture riêng có bộ đếm bằng 2 và chưa khóa, gửi một lần sai mật khẩu qua Web rồi đo thời điểm hết khóa do backend ghi. Gửi lại mật khẩu đúng sau ít nhất 31 giây thực.
- **Kỳ vọng** Theo FR-02, thời hạn khóa là 30 giây và mật khẩu đúng được chấp nhận sau khi hết khóa.
- **Quan sát** Ba trình duyệt ghi nhận thời hạn khoảng 180 giây và lần đăng nhập sau 31 giây vẫn nhận HTTP `403`. Tương ứng BUG-005 của HW02.

## Mẫu chi tiết một lỗi

- **Bug ID / FR / Case ID**
- **Tiêu đề, mức độ nghiêm trọng**
- **Môi trường, trình duyệt, phiên bản và điều kiện trước**
- **Các bước thực hiện và dữ liệu test**
- **Kết quả mong đợi và điều khoản đặc tả**
- **Kết quả thực tế**
- **HTML report, ảnh chụp và URL GitHub Issue**
