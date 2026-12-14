# Bug Report — HW04

Ghi kết quả xác minh từ lượt chạy HW04. Mỗi lỗi đã xác minh có ảnh chụp trong GitHub Issue tương ứng.

| Bug ID | FR / Case ID | Tóm tắt | Trình duyệt | Bằng chứng | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| HW04-FR02-01 | `A-FR02-DT-007`, `A-FR02-DT-008` | Ô email dùng `type=text` và gửi email sai định dạng | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-02-invalid-email.png) · [HTML](main-report.md#5-kết-quả-chạy-đa-trình-duyệt) | [#1](https://github.com/QuocHuy615/HW04/issues/1) |
| HW04-FR02-02 | `A-FR02-DT-004`, `A-FR02-BVA-012`, `A-FR02-BVA-013` | Bộ đếm tăng thêm 2 và khóa sau lần sai thứ hai | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-02-early-lockout.png) · [HTML](main-report.md#5-kết-quả-chạy-đa-trình-duyệt) | [#2](https://github.com/QuocHuy615/HW04/issues/2) |
| HW04-FR02-03 | `A-FR02-DIAG-001` | Tài khoản khóa khoảng 180 giây | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-02-lockout-duration.png) · [HTML](main-report.md#5-kết-quả-chạy-đa-trình-duyệt) | [#3](https://github.com/QuocHuy615/HW04/issues/3) |
| HW04-FR08-01 | `B-FR08-DT-005` | Ô tổng tiền vẫn có thể chỉnh trực tiếp | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-08-editable-total.png) · [HTML](main-report.md#fr-08--tổng-hợp-lượt-cuối) | [#4](https://github.com/QuocHuy615/HW04/issues/4) |
| HW04-FR08-02 | `B-FR08-DT-021` | Giỏ Web còn hàng sau thanh toán | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-08-web-cart-retained.png) · [HTML](main-report.md#fr-08--tổng-hợp-lượt-cuối) | [#5](https://github.com/QuocHuy615/HW04/issues/5) |
| HW04-FR08-03 | `B-FR08-DT-022`, `B-FR08-DT-024` | Giỏ API của người mua còn hàng sau thanh toán | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-08-api-cart-retained.png) · [HTML](main-report.md#fr-08--tổng-hợp-lượt-cuối) | [#6](https://github.com/QuocHuy615/HW04/issues/6) |
| HW04-FR13-01 | `C-FR13-DT-001/006/009/010/011`, `C-FR13-BVA-005/006/007/008/009` | Dashboard nhân đôi doanh thu từ các đơn đã giao | Chromium, Firefox, WebKit | [Ảnh](../evidence/bugs/fr-13-doubled-revenue.png) · [HTML](main-report.md#fr-13--tổng-hợp-lượt-cuối) | [#7](https://github.com/QuocHuy615/HW04/issues/7) |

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

### HW04-FR08-01 — Ô tổng tiền vẫn có thể chỉnh trực tiếp

- **Điều kiện và thao tác** Đăng nhập EShop thử, thêm MacBook Pro M3 với số lượng 1 rồi mở trang thanh toán. Đối chiếu trạng thái của trường tổng tiền.
- **Kỳ vọng** Tổng 45.000.000 đồng do giỏ tính tự động, ở chế độ chỉ đọc theo FR-08.
- **Quan sát** Tổng mặc định đúng nhưng assertion `not.toBeEditable()` thất bại. Tương ứng phần giao diện của BUG-007 ở HW02.

### HW04-FR08-02 — Giỏ Web còn hàng sau thanh toán

- **Điều kiện và thao tác** Thanh toán một giỏ có một sản phẩm, xác minh đơn đã lưu đúng tổng và người mua, rồi dùng nút về trang chủ và vào lại giỏ trong cùng phiên.
- **Kỳ vọng** Giỏ Web rỗng sau khi thanh toán thành công.
- **Quan sát** Giao diện giỏ vẫn có một dòng. Tương ứng BUG-009 ở HW02.

### HW04-FR08-03 — Giỏ API của người mua còn hàng sau thanh toán

- **Điều kiện và thao tác** Chuẩn bị giỏ API và Web tương ứng cho tài khoản thử. Đặt một đơn hợp lệ qua Web rồi đọc lại giỏ API của chính người mua. DT-024 đối chiếu thêm tài khoản thử thứ hai.
- **Kỳ vọng** Giỏ API người mua rỗng, đơn mới thuộc người mua, giỏ và đơn tài khoản đối chứng giữ nguyên.
- **Quan sát** Đơn đúng chủ và tài khoản đối chứng giữ nguyên. API vẫn trả một dòng hàng trong giỏ người mua ở cả hai ca. Tương ứng BUG-010 ở HW02.

### HW04-FR13-01 — Dashboard nhân đôi doanh thu từ các đơn đã giao

- **Điều kiện và thao tác** Mở Dashboard bằng tài khoản Admin trong sandbox có sáu đơn. Hai đơn đã giao thuộc hai người mua và có tổng tiền lần lượt 200.000 ₫, 350.000 ₫. Bốn đơn còn lại ở các trạng thái khác.
- **Kỳ vọng** Theo FR-13, doanh thu là 550.000 ₫ và tổng số đơn là 6.
- **Quan sát** Dashboard hiển thị 1.100.000 ₫ và vẫn đếm đúng 6 đơn. Sau khi hoàn thành đơn đang giao trị giá 600.000 ₫ ở DT-011, giao diện tăng 1.200.000 ₫. Các ID trong bảng là các biểu hiện của cùng một lỗi doanh thu, tương ứng BUG-011 ở HW02.

## Mẫu chi tiết một lỗi

- **Bug ID / FR / Case ID**
- **Tiêu đề, mức độ nghiêm trọng**
- **Môi trường, trình duyệt, phiên bản và điều kiện trước**
- **Các bước thực hiện và dữ liệu test**
- **Kết quả mong đợi và điều khoản đặc tả**
- **Kết quả thực tế**
- **HTML report, ảnh chụp và URL GitHub Issue**
