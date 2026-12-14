---
name: eshop-playwright-workflow
description: Build, maintain, and verify HW04 EShop Playwright suites from HW02 case IDs and external JSON fixtures, with Chromium, Firefox, WebKit, and traceable execution evidence. Use for local EShop Web or Web Admin automation and regression, including FR-02, FR-08, and FR-13.
---

# EShop Playwright Workflow

## Chọn việc cần làm

- **Thêm hoặc sửa ca**: đọc yêu cầu FR của EShop, bảng ca nguồn của HW02, tệp JSON và script hiện có. Giữ ID nguồn trong dữ liệu, tên test và báo cáo. Nếu đã có bộ ca, chỉnh đúng hành vi được yêu cầu và dùng lại runner.
- **Kiểm chứng bộ ca đã có**: đối chiếu FR, ID nguồn và dữ liệu rồi thực thi bộ hiện tại. Sinh một ma trận trình duyệt bằng công cụ trong skill để chứng minh toàn bộ ca của chức năng đã chạy.

## Từ yêu cầu đến script

1. Ghi rõ hành vi, dữ liệu đầu vào và kết quả mong đợi. Dùng đặc tả và ca nguồn để tính kỳ vọng độc lập với kết quả đang hiển thị. HW04 cần ít nhất 12 ca data-driven cho một chức năng hoàn chỉnh.
2. Đặt dữ liệu trong `test-data/`, triển khai Playwright trong `tests/` và kiểm tra ít nhất ba dạng assertion có ý nghĩa, ví dụ đối chiếu dữ liệu, kiểm tra trạng thái UI và so sánh giá trị nghiệp vụ. Giữ mỗi ca độc lập và chờ trạng thái giao diện hoặc phản hồi cần kiểm tra.
3. Chọn đúng ứng dụng. FR-02 và FR-08 dùng `frontend-web`, FR-13 dùng `frontend-admin`. Dùng tài khoản fixture và SQLite của sandbox qua `scripts/run-feature.js`. Backend EShop có thể tạo lại database khi khởi động. Khi cổng của runner đang bị chiếm, xác định tiến trình và giải quyết xung đột trước khi chạy. Đọc `tests/README.md` để biết cổng và lệnh theo FR.

## Chạy và đối chiếu bằng chứng

1. Ghi mốc UTC ngay trước khi chạy bằng `$since = [DateTime]::UtcNow.ToString('o')` trong PowerShell và in giá trị ấy ra terminal. Nếu xác minh ở phiên shell khác, truyền chuỗi ISO đã ghi thay cho biến `$since`. Chạy `npm.cmd run test:fr-13 -- --smoke` cho lượt kiểm chứng FR-13, hoặc đổi lệnh theo FR được chọn. Chế độ `--smoke` giữ riêng HTML của lượt thử trong `test-results/smoke/`. Khi không lọc ca hay trình duyệt, runner vẫn chạy đầy đủ trên Chromium, Firefox và WebKit. Dùng chế độ báo cáo chính thức khi người dùng yêu cầu cập nhật `evidence/html/`.
2. Dùng `scripts/verify_run.py` (tính từ thư mục skill) với FR, JSON, báo cáo nguồn HW02, mã sinh viên và `$since`. Công cụ đối chiếu các ID với JSON thực thi và kiểm tra HTML của đúng lượt, bao gồm tên dự án, `Run by` và dấu thời gian ISO. Dùng một lần chạy mới cho mỗi lần đối soát hoặc chọn mốc chỉ bao trùm đúng một lượt. Ví dụ chạy từ thư mục gốc HW04:

   ```powershell
   python .agents/skills/eshop-playwright-workflow/scripts/verify_run.py --feature fr-13 --cases test-data/fr-13-dashboard.json --hw02 D:/Testing/HW02/MainReport.md --student-id 23120272 --since $since --smoke
   ```

   Thêm `--output <path.md>` để lưu ma trận và đường dẫn HTML vào tệp mới. Nếu thiếu một trình duyệt, sai ID hoặc gặp ca chưa hoàn tất, xác định lượt bị thiếu trước khi báo hoàn thành.
3. Đọc từng nhóm Fail trong HTML. Exit code khác 0 có thể do hành vi SUT sai kỳ vọng. Kiểm tra lỗi môi trường hoặc lỗi script trước, giữ bằng chứng lượt thử, rồi xác nhận lỗi SUT theo kết quả đã quan sát. Với FR-13, đối chiếu danh sách đơn đã tải với fixture trước khi so sánh tổng số đơn và tổng `total_amount` của các đơn `delivered`.

Kết quả bàn giao gồm các tệp đã kiểm tra hoặc sửa, độ phủ theo ID, ma trận Pass/Fail và link HTML. Chỉ cập nhật AI Audit khi người dùng yêu cầu, theo `AGENT.md` nếu có trong workspace.
