# Kịch bản demo FR-13 — Dashboard EShop

**Sinh viên** Lê Quốc Huy · 23120272

**Thời lượng dự kiến** 7 phút 30 giây. Các mốc là thời gian trình bày và có thể dịch theo tốc độ chạy. Khi dựng, giữ ít nhất 5 phút thuyết minh tiếng Việt và các cảnh thực thi thật.

## Chuẩn bị trước khi quay

- Mở PowerShell tại `D:\Testing\HW04`, mở sẵn [file test](../tests/fr-13-dashboard.spec.js) và [dữ liệu JSON](../test-data/fr-13-dashboard.json) trong trình soạn thảo. Kiểm tra cổng `3000` và `5174` đang trống. [Hướng dẫn môi trường FR-13](../tests/README.md#chạy-fr-13).
- Mở sẵn hai ảnh rà soát DT-011 để chuyển qua khi cần. [Phản hồi bị mất trên Chromium](../evidence/review/fr-13/chromium-dt-011-initial.png) · [HTTP 304 trên Firefox](../evidence/review/fr-13/firefox-dt-011-cache.png).
- Tự rà soát DT-011 trước khi quay. Ghi lại thao tác kiểm chứng và chỉnh sửa bạn trực tiếp thực hiện để trình bày phần đóng góp đúng với thực tế. Hai bản sửa đã có trong Git là `596221a` và `adcbb57`.
- Lời thoại về số Pass và Fail bên dưới dùng kết quả đã xác minh làm mốc. Đọc số đang hiển thị trong lần quay. Nếu có thêm lỗi môi trường hoặc script, kiểm tra nguyên nhân trước khi dùng đoạn quay đó.

## 00:00–00:50 — Giới thiệu và xác minh tác giả

**Màn hình** Mở terminal ở thư mục HW04. Chạy hai lệnh, giữ kết quả trên màn hình đủ lâu để người xem đọc. Có thể bật face-cam trong cảnh này.

```powershell
Set-Location -LiteralPath 'D:\Testing\HW04'
whoami
hostname
```

**Lời thoại**

> Em chào thầy cô. Em là Lê Quốc Huy, mã số sinh viên 23120272. Trong video này, em trình bày phần kiểm thử tự động FR-13, là Dashboard trên trang quản trị của EShop. Trên màn hình là thư mục bài làm và kết quả hai lệnh xác minh người dùng, tên máy thực hiện demo. Em sẽ mở dữ liệu kiểm thử, chạy bộ Playwright trên ba trình duyệt và đọc báo cáo HTML của từng lượt.
>
> Dashboard có hai chỉ số cần kiểm tra. Tổng số đơn phải đếm tất cả các đơn trong hệ thống, kể cả đơn đã hủy. Tổng doanh thu chỉ cộng các đơn có trạng thái đã giao, mỗi đơn được tính một lần. Em sẽ dùng ca DT-011 để minh họa cách kiểm tra hai chỉ số trước và sau khi một đơn đang giao được chuyển thành đã giao.

## 00:50–01:45 — Bộ dữ liệu và cách đối chiếu kết quả

**Màn hình** Mở `test-data/fr-13-dashboard.json`. Trỏ vào `orderSets.mixed`, `changeCases` và mã `C-FR13-DT-011`. Chuyển sang `checkDashboard` trong file `.spec.js` ở cuối đoạn.

**Lời thoại**

> Đây là tệp dữ liệu JSON. Bộ FR-13 chuyển 18 ca từ HW02 sang Playwright và giữ nguyên mã ca để tiện đối chiếu. Sáu ca kiểm tra các trạng thái đơn hàng, bảy ca kiểm tra giá trị biên, ba ca kiểm tra Dashboard khi dữ liệu đơn thay đổi và hai ca kiểm tra điều kiện truy cập Web Admin. Khi xem báo cáo, em có thể tìm cùng một mã ở cả tệp dữ liệu, tên test và báo cáo lỗi.
>
> Bộ dữ liệu hỗn hợp có sáu đơn của hai người mua. Hai đơn đã giao có số tiền là hai trăm nghìn và ba trăm năm mươi nghìn đồng. Các đơn còn lại ở trạng thái chờ xác nhận, đã xác nhận, đang giao hoặc đã hủy. Từ dữ liệu này em xác định trước Dashboard phải hiện sáu đơn và năm trăm năm mươi nghìn đồng doanh thu. Hàm `checkDashboard` đối chiếu mã đơn, người mua, số tiền và trạng thái trong phản hồi của backend. Sau đó nó mới đọc số đơn và doanh thu hiển thị trên giao diện để so với kỳ vọng.

## 01:45–02:35 — Khởi chạy Chromium, Firefox và WebKit

**Màn hình** Trở lại terminal. Chạy cả khối lệnh dưới đây ngay đầu cảnh. Khi terminal in tên trình duyệt và thư mục kết quả, để màn hình hiện đủ dòng. Nếu bộ test còn chạy sau đoạn thoại này, tiếp tục giải thích DT-011 ở cảnh kế tiếp trong khi giữ terminal đang chạy.

```powershell
$demoStarted = Get-Date
npm.cmd run test:fr-13 -- --smoke
```

**Lời thoại**

> Em chạy một lệnh cho cả ba trình duyệt. Em không truyền tên trình duyệt riêng, nên runner sẽ lần lượt chạy Chromium, Firefox rồi WebKit. Trong repo này, cờ `--smoke` dùng để lưu kết quả ở thư mục chạy thử. Do lệnh không chọn riêng mã ca nào, mỗi trình duyệt vẫn thực hiện đủ mười tám ca FR-13.
>
> Mỗi lượt khởi động một bản sao của Web Admin và backend, với cơ sở dữ liệu thử riêng. Một ca có thể tạo dữ liệu đơn và cập nhật trạng thái mà không ảnh hưởng tới dữ liệu của các ca khác. Terminal sẽ in tên trình duyệt, thời điểm và thư mục báo cáo của từng lần chạy. Nếu một assertion thất bại, runner vẫn chạy các trình duyệt còn lại. Em sẽ chờ đủ ba báo cáo trước khi tổng hợp để phân biệt ca kiểm thử phát hiện lỗi với tình huống trình duyệt chưa được thực thi.

## 02:35–03:55 — DT-011 và bản sửa đồng bộ

**Màn hình** Mở lại dòng `C-FR13-DT-011` trong JSON. Hiện ảnh Chromium của lượt thử đầu, rồi mở `completeOrder` và chỉ vào assertion chờ ô trạng thái `Đã giao`. Có thể xem diff bằng `git show 596221a -- tests/fr-13-dashboard.spec.js`.

**Lời thoại**

> Trong DT-011, bộ dữ liệu ban đầu có sáu đơn. Đơn đang giao có giá trị sáu trăm nghìn đồng. Script đăng nhập Web Admin, đọc số liệu ban đầu, vào trang Đơn hàng, tìm đúng dòng theo mã đơn rồi bấm Hoàn thành. Theo yêu cầu, số đơn vẫn là sáu vì thao tác chỉ đổi trạng thái một đơn. Doanh thu phải tăng từ năm trăm năm mươi nghìn lên một triệu một trăm năm mươi nghìn đồng. Mức tăng mong đợi là sáu trăm nghìn đồng.
>
> Đây là ảnh khi chạy thử bản đầu trên Chromium. Sau khi bấm Hoàn thành, trang Đơn hàng tự tải lại danh sách. Gần như cùng lúc, script tải lại Dashboard. Cả hai lần đều đọc cùng một đường dẫn API. Vì thế, đoạn đợi phản hồi có thể bắt được phản hồi của trang Đơn hàng ngay trước khi điều hướng. Khi script đọc phần nội dung JSON, trình duyệt đã rời trang đó và Playwright báo không lấy được nội dung phản hồi.
>
> Bản sửa đầu tiên kiểm tra yêu cầu cập nhật đúng mã đơn, rồi chờ chính dòng đơn đó hiện chữ Đã giao. Dòng này chỉ hiện trạng thái mới sau khi danh sách đã cập nhật trên giao diện. Sau mốc đó script mới đăng ký chờ phản hồi cho lần tải lại Dashboard. Cách chờ theo trạng thái giao diện giúp biết bước cập nhật thực sự hoàn tất, kể cả khi tốc độ thực thi giữa các trình duyệt khác nhau.

## 03:55–05:00 — DT-011 và phản hồi 304 trên Firefox

**Màn hình** Hiện ảnh Firefox có `Expected: 200` và `Received: 304`. Quay lại file test và chỉ dòng `page.route(..., route => route.continue())` trong nhóm ca cập nhật. Có thể xem diff bằng `git show adcbb57 -- tests/fr-13-dashboard.spec.js`.

**Lời thoại**

> Sau khi sửa thứ tự chờ, lượt thử Firefox vẫn có thêm một tình huống. Trên ảnh, script mong đợi HTTP hai trăm nhưng nhận ba lẻ bốn. Firefox đã nhận danh sách đơn ở lượt cập nhật trước đó. Khi tải lại Dashboard, nó xác nhận rằng dữ liệu đang lưu vẫn dùng được. Phản hồi ba lẻ bốn không có phần JSON mới, trong khi ca này cần đọc từng mã đơn, trạng thái và số tiền để đối chiếu với dữ liệu thử.
>
> Ở bản cập nhật tiếp theo, nhóm ca thay đổi đơn đăng ký `page.route` cho đường dẫn tải danh sách. Khi bật định tuyến, Playwright tắt HTTP cache của trang. Hàm `continue` chuyển tiếp yêu cầu đến backend EShop đang chạy. Phản hồi mà script kiểm tra vẫn là dữ liệu thật từ backend. Nhờ vậy, khi đọc Dashboard trước và sau thao tác, script có nội dung đầy đủ để đối chiếu từng đơn ở cả hai thời điểm.
>
> Hai thay đổi này xử lý hai việc khác nhau. Việc chờ dòng đơn hiện Đã giao giúp script bắt đúng lần tải. Việc tắt HTTP cache giúp lần tải dùng để kiểm chứng có JSON đầy đủ. Các assertion về doanh thu vẫn dùng phép tính theo FR-13, nên nếu giao diện nhân đôi số tiền, ca kiểm thử vẫn báo không đạt.

## 05:00–06:15 — Mở ba báo cáo HTML của lượt vừa chạy

**Màn hình** Đợi terminal hoàn tất cả Chromium, Firefox và WebKit. Hiện dòng tổng kết từng trình duyệt. Chạy khối lệnh sau trong **cùng cửa sổ PowerShell**, dùng biến `$demoStarted` đã đặt lúc bắt đầu. Mở lần lượt ba tab báo cáo và trỏ vào tiêu đề, `Run by: 23120272`, thời điểm ISO và số lượng ca.

```powershell
$demoReports = Get-ChildItem -LiteralPath .\test-results\smoke\fr-13 -Filter index.html -Recurse -File |
    Where-Object { $_.LastWriteTime -ge $demoStarted } |
    Sort-Object { $_.Directory.Parent.Name }

$demoReports | Select-Object @{Name='Trình duyệt'; Expression={$_.Directory.Parent.Name}}, FullName

foreach ($report in $demoReports) {
    Invoke-Item -LiteralPath $report.FullName
}
```

**Lời thoại**

> Em đã thấy ba lượt thực thi kết thúc trong terminal. Bây giờ em mở ba báo cáo HTML được tạo trong lần quay này. Đây là báo cáo Chromium. Trên đầu báo cáo có mã sinh viên 23120272 sau dòng Run by và dấu thời gian theo định dạng ISO của lượt chạy. Báo cáo hiển thị tổng cộng mười tám ca. Em chuyển sang báo cáo Firefox rồi WebKit. Cả hai cũng có tiêu đề của FR-13 và thời điểm thực thi riêng.
>
> Với kết quả đang hiển thị, mỗi trình duyệt có tám ca đạt và mười ca không đạt. Như vậy có năm mươi tư lượt thực thi nếu đếm mỗi ca một lần cho mỗi trình duyệt. Trong đó có hai mươi tư lượt đạt và ba mươi lượt không đạt. Em có thể bấm vào nhóm ca không đạt để xem mã ca, phép so sánh và bằng chứng. Việc cùng một mã ca xuất hiện trên ba báo cáo cho phép em kiểm tra lỗi có xảy ra nhất quán trên ba trình duyệt hay không.
>
> Ở terminal, runner có thể trả mã thoát một vì còn assertion không đạt. Em đối chiếu thông tin đó với tổng số ca trong cả ba báo cáo. Trong kết quả này, cả ba trình duyệt đều đã thực hiện đủ bộ ca trước khi runner kết thúc.

## 06:15–07:30 — Đọc DT-011 và kết luận

**Màn hình** Trong báo cáo Firefox hoặc Chromium, tìm `C-FR13-DT-011`. Lần lượt trỏ vào các assertion trước thay đổi, sau thay đổi và chênh lệch. Sau đó mở [GitHub Issue #7](https://github.com/QuocHuy615/HW04/issues/7) hoặc [báo cáo lỗi](bug-report.md#hw04-fr13-01--dashboard-nhân-đôi-doanh-thu-từ-các-đơn-đã-giao) để chỉ ảnh Dashboard và kết quả quan sát.

**Lời thoại**

> Em mở DT-011 để xem lỗi còn lại sau khi script đã đọc được dữ liệu ở cả hai thời điểm. Trước khi hoàn thành đơn, doanh thu kỳ vọng là năm trăm năm mươi nghìn đồng. Dashboard hiển thị một triệu một trăm nghìn đồng. Sau khi đơn trị giá sáu trăm nghìn đồng chuyển sang Đã giao, doanh thu kỳ vọng là một triệu một trăm năm mươi nghìn đồng. Số thực tế là hai triệu ba trăm nghìn đồng. Vì thế phần chênh lệch hiển thị là một triệu hai trăm nghìn đồng, gấp đôi mức sáu trăm nghìn đồng cần cộng. Tổng số đơn vẫn là sáu.
>
> Khi so sánh các báo cáo, em thấy mười ca không đạt là các trường hợp khác nhau của cùng một lỗi Dashboard nhân đôi doanh thu từ đơn đã giao. Em mở issue số bảy để xem ảnh chụp và phần mô tả kết quả mong đợi, kết quả quan sát. Ảnh của bộ sáu đơn cho thấy số đơn là sáu và doanh thu hiển thị là một triệu một trăm nghìn đồng.
>
> Qua demo này, em đã trình bày cách dùng dữ liệu chung để chạy cùng một bộ ca trên Chromium, Firefox và WebKit, cũng như cách chờ đúng trạng thái và lấy đủ dữ liệu trong DT-011. Báo cáo HTML cho em biết bước nào đã hoàn thành và giá trị nào sai so với đặc tả. Em cảm ơn thầy cô đã theo dõi.

## Trước khi đăng video

- Kiểm tra video có lời thuyết minh thật của bạn, cảnh xác minh tác giả, cảnh chạy cả ba trình duyệt, ba báo cáo HTML và giải thích DT-011.
- Đăng YouTube ở chế độ **Unlisted**. Điền link vào phần Demo video của [README](../README.md) và [báo cáo chính](main-report.md#6-task-2--demo-video).
