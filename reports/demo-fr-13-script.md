# Kịch bản quay FR-13 — Dashboard EShop

**Lê Quốc Huy · MSSV 23120272**

**Mốc mục tiêu: 6 phút 20 giây.** Mốc có thể dịch theo tốc độ chạy. Nói thành câu ngắn trong lúc chỉ vào màn hình, rồi kiểm tra video dài ít nhất 5 phút và có lời thuyết minh tiếng Việt. Nếu đang mở trang chi tiết DT-011, xem [Cảnh 6](#6-đọc-ba-khung-errors-của-dt-011).

## Chuẩn bị

1. Mở PowerShell tại `D:\Testing\HW04`. Runner tự khởi động backend và Web Admin. Nếu có terminal EShop đang giữ cổng `3000` hoặc `5174`, dừng server trong terminal đó trước khi quay. [Hướng dẫn chạy](../tests/README.md#chạy-fr-13).
2. Mở sẵn [JSON](../test-data/fr-13-dashboard.json), [script Playwright](../tests/fr-13-dashboard.spec.js) và hai ảnh [lỗi đọc phản hồi Chromium](../evidence/review/fr-13/chromium-dt-011-initial.png), [Firefox trả 304](../evidence/review/fr-13/firefox-dt-011-cache.png).
3. Tự rà soát DT-011 trước. Khi thuyết minh, nêu đúng việc bạn đã trực tiếp làm và kết quả bạn kiểm tra được.

## 1. Giới thiệu và xác minh tác giả

**00:00–00:40 · PowerShell**

1. Bắt đầu quay, chạy từng lệnh sau. Giữ kết quả `whoami` và `hostname` vài giây trên màn hình.

```powershell
Set-Location -LiteralPath 'D:\Testing\HW04'
whoami
hostname
```

**Lệnh dùng để làm gì**

- `Set-Location -LiteralPath 'D:\Testing\HW04'` chuyển PowerShell vào đúng thư mục bài làm để chạy lệnh theo đường dẫn của repo.
- `whoami` hiện tên tài khoản Windows đang dùng.
- `hostname` hiện tên máy đang quay. Hai dòng kết quả dùng để xác minh tác giả trong video.

**Nói**

> Em là Lê Quốc Huy, mã số sinh viên 23120272. Em demo FR-13 Dashboard của Web Admin EShop. Dashboard đếm đơn ở mọi trạng thái và chỉ cộng doanh thu của đơn đã giao. Em sẽ chạy thử trên Chromium, Firefox và WebKit, rồi mở báo cáo của mỗi trình duyệt.

**Chuyển cảnh** Sang trình soạn thảo khi đã quay rõ kết quả hai lệnh.

## 2. Chỉ dữ liệu kiểm thử

**00:40–01:20 · File JSON**

1. Mở `fr-13-dashboard.json`, tìm `"mixed"`. Chỉ hai đơn `delivered` có số tiền `200000` và `350000`.
2. Tìm `C-FR13-DT-011`. Chỉ đơn `shipping`, thao tác `Hoàn thành` và `delta: 600000`.

**Nói**

> Bộ JSON giữ nguyên ID của 18 ca từ HW02. Trong bộ hỗn hợp có sáu đơn, hai đơn đã giao cộng lại thành 550.000 đồng. DT-011 hoàn thành thêm đơn 600.000 đồng. Sau thao tác, vẫn có sáu đơn và doanh thu phải tăng đúng 600.000 đồng, lên 1.150.000 đồng.

**Chuyển cảnh** Quay về PowerShell ngay sau khi chỉ đủ mã ca và số tiền.

## 3. Bắt đầu chạy ba trình duyệt

**01:20–01:55 · PowerShell**

1. Chạy cả hai dòng dưới đây trong cùng cửa sổ. Giữ cửa sổ này mở để lát nữa dùng lại biến `$demoStarted`.

```powershell
$demoStarted = Get-Date
npm.cmd run test:fr-13 -- --smoke
```

**Lệnh dùng để làm gì**

- `$demoStarted = Get-Date` lưu thời điểm bắt đầu để lát nữa chỉ lấy báo cáo của lượt vừa quay.
- `npm.cmd run test:fr-13 -- --smoke` chạy đủ 18 ca FR-13 lần lượt trên Chromium, Firefox và WebKit. Dấu `--` chuyển cờ `--smoke` cho runner. Cờ này đưa HTML vào thư mục chạy thử.

2. Quay phần terminal hiện tên trình duyệt và dòng `Running 18 tests`. Khi test đang chạy, chuyển sang Cảnh 4. Sau đó quay lại terminal khi lệnh chạy xong.

**Nói**

> Runner lần lượt chạy Chromium, Firefox và WebKit. Cờ smoke lưu báo cáo của lượt quay trong thư mục chạy thử. Lệnh này vẫn chạy đủ 18 ca trên mỗi trình duyệt. Dữ liệu test được tạo trong bản sao riêng của EShop.

## 4. Giải thích hai bản sửa DT-011

**01:55–03:20 · Ảnh cũ và file test**

| Làm theo thứ tự | Chỉ trên màn hình | Câu nói gợi ý |
| --- | --- | --- |
| 1. Mở [ảnh Chromium ban đầu](../evidence/review/fr-13/chromium-dt-011-initial.png). | Dòng lỗi đọc nội dung phản hồi trong **Errors**. | “Lượt đầu bấm Hoàn thành rồi tải lại quá sớm. Script có thể bắt nhầm lượt tải danh sách cũ và mất phần JSON khi trình duyệt chuyển trang.” |
| 2. Mở [file test, dòng 117](../tests/fr-13-dashboard.spec.js#L117). Trong editor có thể tìm `change.statusLabel`. | Dòng `await expect(...).toBeVisible()` trong `completeOrder`. | “Bản sửa chờ chính dòng đơn vừa cập nhật hiện **Đã giao**. Khi danh sách ở trang Đơn hàng đã cập nhật xong, script mới tải lại Dashboard.” |
| 3. Mở [ảnh Firefox trả 304](../evidence/review/fr-13/firefox-dt-011-cache.png). | Cặp `Expected: 200` và `Received: 304`. | “Firefox có thể dùng lại dữ liệu đã lưu. Phản hồi 304 không có phần JSON mới để script đối chiếu từng đơn.” |
| 4. Quay lại [file test, dòng 126](../tests/fr-13-dashboard.spec.js#L126). Tìm `page.route(`. | `page.route(..., route => route.continue())`. | “Trong nhóm ca thay đổi đơn, bật định tuyến Playwright để tắt HTTP cache. Lệnh continue vẫn chuyển yêu cầu đến backend thật. Nhờ đó script nhận JSON đầy đủ trước và sau thay đổi.” |

**Chuyển cảnh** Nói một câu chốt rồi trở về PowerShell. “Bản sửa giúp đo đúng kết quả. Dashboard vẫn phải đạt kỳ vọng tăng 600.000 đồng.” Nếu terminal còn đang chạy, giữ cảnh terminal đến khi hiện tổng kết WebKit.

## 5. Mở ba báo cáo của lượt vừa quay

**03:20–04:15 · PowerShell → trình duyệt**

1. Khi lệnh đã kết thúc, dùng **cùng cửa sổ PowerShell** để tìm và mở các báo cáo sinh ra sau thời điểm bắt đầu. Nếu ba tab kết quả đã mở, chuyển thẳng sang bước 2.

```powershell
$demoReports = Get-ChildItem -LiteralPath .\test-results\smoke\fr-13 -Filter index.html -Recurse -File |
    Where-Object { $_.LastWriteTime -ge $demoStarted } |
    Sort-Object { $_.Directory.Parent.Name }

$demoReports | Select-Object @{Name='Trình duyệt'; Expression={$_.Directory.Parent.Name}}, FullName

foreach ($report in $demoReports) {
    Invoke-Item -LiteralPath $report.FullName
}
```

**Lệnh dùng để làm gì**

- `Get-ChildItem ... -Filter index.html -Recurse -File` tìm các tệp `index.html` trong mọi thư mục con của nơi lưu báo cáo FR-13.
- `Where-Object` chỉ giữ tệp có thời điểm cập nhật từ `$demoStarted` trở đi. `Sort-Object` sắp theo tên trình duyệt. Kết quả được lưu vào `$demoReports`.
- `Select-Object ... , FullName` in tên trình duyệt và đường dẫn đầy đủ của từng báo cáo để kiểm tra trước khi mở.
- `foreach` duyệt từng báo cáo trong `$demoReports`. `Invoke-Item -LiteralPath $report.FullName` mở tệp đó bằng ứng dụng mặc định của Windows cho HTML.

2. Chọn tab có **Project: chromium** ở đầu báo cáo. Chỉ **Run by: 23120272**, thời điểm ISO và các số **All**, **Passed**, **Failed**. Lượt đã kiểm chứng có **18 ca, 8 đạt, 10 không đạt**. Đọc số của lượt đang quay.
3. Giữ hai tab **Firefox** và **WebKit** để trình chiếu ở Cảnh 7. Nếu chưa thấy cả ba dự án, kiểm tra terminal đã chạy xong và mỗi dự án đã in đường dẫn báo cáo.

**Nói**

> Đây là HTML của Chromium do Playwright tạo trong lượt vừa chạy. Trên tiêu đề có mã sinh viên và thời điểm thực thi. Em sẽ mở DT-011 để đọc cụ thể ca không đạt.

## 6. Đọc ba khung Errors của DT-011

**04:15–05:35 · Báo cáo Chromium**

1. Ở góc trên bên trái, nhập `C-FR13-DT-011` vào **Search tests**. Bấm tên ca **Hoàn thành đơn đang giao cập nhật doanh thu**.
2. Trong trang chi tiết, mở **Errors** nếu đang thu gọn. Khung đầu là **Trước thay đổi**. Chỉ vào hai dòng **Expected** và **Received**.
3. Đưa con trỏ ra lề bên phải của khung xám và **cuộn dọc trang xuống**. Dừng ở khung **Sau thay đổi** rồi cuộn tiếp đến **Chênh lệch doanh thu do thay đổi đơn**. Giữ mỗi cặp số trên màn hình đủ lâu để người xem đọc.

| Khi khung này hiện | Chỉ vào | Nói |
| --- | --- | --- |
| **Trước thay đổi** | Expected `550000`, Received `1100000` | “Trước khi hoàn thành đơn, kỳ vọng 550.000 đồng. Dashboard hiện 1.100.000 đồng.” |
| **Sau thay đổi** | Expected `1150000`, Received `2300000` | “Sau khi hoàn thành đơn, kỳ vọng 1.150.000 đồng. Dashboard hiện 2.300.000 đồng.” |
| **Chênh lệch doanh thu do thay đổi đơn** | Expected `600000`, Received `1200000` | “Đơn vừa hoàn thành phải cộng 600.000 đồng. Dashboard đã cộng 1.200.000 đồng, gấp đôi số đúng.” |

**Chuyển cảnh** Sau khi chỉ khung thứ ba, chuyển sang tab báo cáo Firefox.

## 7. Xác nhận hai trình duyệt còn lại và kết thúc

**05:35–06:20 · Firefox → WebKit → GitHub Issue**

1. Ở tab có **Project: firefox**, chỉ project, **Run by**, thời điểm và tổng số ca. Làm lại ở tab **Project: webkit**. Có thể giữ cả hai ở trang tổng quan.
2. Mở [GitHub Issue #7](https://github.com/QuocHuy615/HW04/issues/7). Chỉ ảnh Dashboard với **6 đơn** và **1.100.000 ₫ doanh thu**. Kết thúc ghi hình sau câu chốt.

**Nói**

> Đây là báo cáo Firefox, tiếp theo là WebKit. Cả hai cũng chạy đủ 18 ca. Trong lượt này, mỗi trình duyệt có 8 đạt và 10 không đạt. Các ca không đạt cùng xác nhận lỗi nhân đôi doanh thu từ đơn đã giao. Issue số 7 lưu lại ảnh và kết quả đối chiếu. Em cảm ơn thầy cô đã theo dõi.

## Kiểm tra bản quay

- Có thuyết minh thật bằng tiếng Việt, thấy kết quả `whoami` và `hostname` hoặc face-cam, thấy lượt chạy thật và ba báo cáo HTML. Giữ cảnh chỉ hai đoạn sửa DT-011 và ba cặp số trong **Errors**.
- Xem thời lượng thực tế trước khi đăng. Nếu chưa đủ 5 phút, nói kỹ hơn ở Cảnh 2, 4 hoặc 6 về dữ liệu sáu đơn, cách chờ trạng thái và cách tính chênh lệch.
- Đăng YouTube ở chế độ **Unlisted**. Điền URL vào [README](../README.md) và [báo cáo chính](main-report.md#6-task-2--demo-video).
