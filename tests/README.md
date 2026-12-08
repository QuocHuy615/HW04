# Script kiểm thử Web

| Chức năng | Tệp script | Nguồn dữ liệu |
| --- | --- | --- |
| FR-02 — Đăng nhập | [fr-02-login.spec.js](fr-02-login.spec.js) | [fr-02-login.json](../test-data/fr-02-login.json) |
| FR-08 — Thanh toán | `fr-08-checkout.spec.js` (dự kiến) | [fr-08-checkout.json](../test-data/fr-08-checkout.json) |
| FR-13 — Dashboard | `fr-13-dashboard.spec.js` (dự kiến) | [fr-13-dashboard.json](../test-data/fr-13-dashboard.json) |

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
