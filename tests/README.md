# Script kiểm thử Web

| Chức năng | Tệp script | Nguồn dữ liệu |
| --- | --- | --- |
| FR-02 — Đăng nhập | [fr-02-login.spec.js](fr-02-login.spec.js) | [fr-02-login.json](../test-data/fr-02-login.json) |
| FR-08 — Thanh toán | [fr-08-checkout.spec.js](fr-08-checkout.spec.js) | [fr-08-checkout.json](../test-data/fr-08-checkout.json) |
| FR-13 — Dashboard | [fr-13-dashboard.spec.js](fr-13-dashboard.spec.js) | [fr-13-dashboard.json](../test-data/fr-13-dashboard.json) |

Đặt một ID ổn định cho mỗi ca và dùng cùng ID trong dữ liệu, tên test, báo cáo và bug report. FR-02 giữ ID ca nguồn HW02 ngay trong tên test. Kỳ vọng của từng ca xuất phát từ đặc tả hoặc quy tắc đã được làm rõ trong HW02.

## Chạy FR-02

Yêu cầu Node.js từ 22.13 và các dependency của `backend` và `frontend-web` đã được cài trong repo EShop. Trên Windows, chạy các lệnh sau từ thư mục gốc HW04 khi cổng `3000` và `5173` đang trống.

```powershell
$env:ESHOP_SUT_DIR = 'D:\Testing\eshop-sut'
npm.cmd ci
npx.cmd playwright install chromium firefox webkit
npm.cmd run test:fr-02
```

Runner sao chép mã SUT vào thư mục tạm cho từng trình duyệt và chạy trên database riêng do backend tạo. Fixture thêm tài khoản thử vào database này trước mỗi ca cần tài khoản. Test thao tác qua UI, quan sát phản hồi mạng và đọc lại trạng thái fixture để kiểm tra bộ đếm. Runner tiếp tục sang trình duyệt kế tiếp khi có assertion Fail và trả mã thoát khác 0 nếu có kết quả Fail.

Báo cáo nằm trong `evidence/html/fr-02/<browser>/<run-id>/index.html`. Có thể chạy kiểm tra riêng với `npm.cmd run test:fr-02 -- chromium --smoke` hoặc lọc một ca với `npm.cmd run test:fr-02 -- firefox --smoke --case A-FR02-DT-021`. Lượt `--smoke` lưu HTML trong `test-results/smoke/`.

## Chạy FR-08

Dùng cùng môi trường và yêu cầu cổng như FR-02. Chạy `npm.cmd run test:fr-08` để tạo ba báo cáo tại `evidence/html/fr-08/<browser>/<run-id>/index.html`. Để thử riêng một ca, dùng `npm.cmd run test:fr-08 -- chromium --smoke --case B-FR08-DT-023`.

Mỗi ca dùng trình duyệt mới và tài khoản fixture riêng nếu cần đăng nhập. Giỏ Web được tạo bằng thao tác thêm sản phẩm và giữ trong cùng phiên khi điều hướng. Hai ca kiểm tra giỏ backend chuẩn bị thêm giỏ API của các tài khoản fixture. DT-023 mô phỏng lỗi `500` trước khi yêu cầu ghi đơn tới backend.

## Chạy FR-13

Cài dependencies cho `backend` và `frontend-admin` trong repo EShop, rồi chạy `npm.cmd run test:fr-13` từ HW04 khi các cổng `3000` và `5174` đang trống. Báo cáo nằm trong `evidence/html/fr-13/<browser>/<run-id>/index.html`. Có thể thử riêng một ca bằng `npm.cmd run test:fr-13 -- chromium --smoke --case C-FR13-DT-001`.

Mỗi ca chuẩn bị tài khoản và đơn riêng trong SQLite của sandbox. Test đăng nhập qua Web Admin và đối chiếu phản hồi tải danh sách với các đơn đã tạo trước khi đọc hai chỉ số. Các ca thay đổi số tiền chỉ cập nhật dữ liệu fixture. Ca chuyển `shipping` → `delivered` dùng nút **Hoàn thành** trên Web Admin. Với nhóm thay đổi dữ liệu, Playwright tắt HTTP cache để đối chiếu JSON của cả hai lượt tải.
