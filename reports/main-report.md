# BÁO CÁO KIỂM THỬ TỰ ĐỘNG

## EShop — HW04

**Sinh viên** Lê Quốc Huy · **MSSV** 23120272 · **Lớp** 23-31

## 1. Phạm vi và cơ sở kiểm thử

Kế thừa ba chức năng Web trong `D:\Testing\HW02\MainReport.md`. Dùng đặc tả trong `D:\Testing\eshop-sut\README.md` để đối chiếu từng kết quả mong đợi.

| Pool | FR / chức năng | Phạm vi UI và nội dung cần đối chiếu |
| --- | --- | --- |
| A | FR-02 — Đăng nhập và khóa tài khoản | `/login`. Đăng nhập, phản hồi khi nhập sai, kiểm tra email và quy tắc khóa 3 lần/30 giây. |
| B | FR-08 — Thanh toán | `/cart` → `/checkout`. Điều kiện đăng nhập, danh sách sản phẩm, tổng tiền theo giỏ và trạng thái giỏ sau khi đặt hàng. |
| C | FR-13 — Dashboard Web Admin | `/` → Dashboard. Tổng số đơn và doanh thu tính từ các đơn `delivered`. |

**Xác nhận với nhóm** [Điền cách và ngày xác nhận lựa chọn chức năng.]

## 2. Môi trường và dữ liệu

| Hạng mục | Giá trị |
| --- | --- |
| SUT cục bộ | `D:\Testing\eshop-sut` |
| Commit SUT lúc khảo sát | `85af3ba` |
| URL mặc định | Web `http://localhost:5173`, Web Admin `http://localhost:5174`, Backend `http://localhost:3000` |
| Công cụ cho FR-02 | Windows, Node.js 22.23.2, Playwright 1.65.1 và Playwright HTML Reporter |
| Trình duyệt cho FR-02 | Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2 |
| Phiên bản script FR-02 | `e8540fd` |
| Dữ liệu FR-02 | Mỗi ca có tài khoản fixture riêng khi cần. Bộ đếm ban đầu và thời điểm khóa chuẩn bị sẵn cho ca kiểm tra trạng thái được mô tả trong [JSON](../test-data/fr-02-login.json). |

Mỗi trình duyệt chạy với một bản sao mã SUT và database SQLite mới trong thư mục tạm. Trình duyệt dùng UI tại `http://127.0.0.1:5173/login` và backend tại `http://localhost:3000`. Dữ liệu SQLite của SUT gốc có cùng SHA-256 trước và sau khi chạy. [Cách tái chạy](../tests/README.md).

## 3. Task 1 — Sinh script với AI

Với FR-02, Codex đối chiếu các ca tại §4.4 của HW02, chuyển chúng thành dữ liệu JSON và triển khai theo ba nhóm. Mỗi nhóm được kiểm tra trên Chromium để xác nhận hành vi trước khi commit. Các ca HW02 qua API được chuyển thành thao tác UI với cùng mục tiêu, đồng thời quan sát phản hồi mạng nếu cần đánh giá kết quả. Lịch sử thực thi HW02 dùng để đối chiếu lỗi đã biết. [AI Audit](ai-audit.md).

| FR | Ca nguồn HW02 | Case ID HW04 | Script / dữ liệu | Căn cứ cho kết quả mong đợi |
| --- | --- | --- | --- | --- |
| FR-02 | 16 ca trong §4.4 của HW02 | Giữ nguyên ID ca nguồn | [Script](../tests/fr-02-login.spec.js) · [JSON](../test-data/fr-02-login.json) | EShop FR-02 và yêu cầu A-R1–A-R8 trong HW02 |
| FR-08 | | | | |
| FR-13 | | | | |

**Mẫu assertion đã dùng** `toHaveURL` kiểm tra điều hướng, `toBeVisible` kiểm tra người dùng hoặc lỗi trên giao diện, `toHaveAttribute` kiểm tra kiểu trường email và so sánh giá trị để kiểm tra phản hồi mạng, JWT, bộ đếm và trạng thái khóa.

| Nhóm ca FR-02 | ID trong HW02 và HTML report | Commit |
| --- | --- | --- |
| Biểu mẫu và phiên đăng nhập | `A-FR02-DT-002/007/008/009/010/021` | `4ea631c` |
| Thông tin xác thực và trạng thái tài khoản | `A-FR02-DT-004/005/006/017/018/019/023` | `1d74a23` |
| Ngưỡng và thời hạn khóa | `A-FR02-BVA-012/013`, `A-FR02-DIAG-001` | `f679ad8` |
| Sửa assertion tương thích cache khi tải lại hồ sơ | `A-FR02-DT-021` | `e8540fd` |

Trong `A-FR02-DT-021`, test bắt yêu cầu hồ sơ mà Web tự gửi sau khi tải lại để đối chiếu JWT, sau đó mở Hồ sơ và kiểm tra email trên giao diện. `A-FR02-DT-023` kiểm tra biến thể Web đối với mật khẩu ngắn đã lưu. Các bước sau ngưỡng khóa bất ngờ ở BVA-012/013 dừng tại assertion khóa sớm. DIAG-001 chuẩn bị bộ đếm bằng 2 trên fixture riêng và chờ theo đồng hồ thật để kiểm tra thời hạn độc lập.

## 4. Rà soát script AI và ca chưa tự động hóa

| FR / Case ID | AI viết sai hoặc bỏ sót gì | Nguyên nhân | Sửa đổi do sinh viên thực hiện | Commit / kết quả kiểm chứng lại |
| --- | --- | --- | --- | --- |
| FR-02 / `A-FR02-DT-021` | Script AI ban đầu bắt buộc HTTP `200` cho yêu cầu hồ sơ sau reload; Firefox trả `304` dù trang vẫn hiển thị tài khoản. | Kỳ vọng ban đầu dùng mã HTTP làm đại diện cho trạng thái phiên; yêu cầu kiểm thử thực tế là giữ đúng người dùng và gửi Bearer JWT. RFC 9110 §15.4.5 mô tả `304` cho nội dung đã lưu. | Codex cho phép `200/304`, đọc JSON ở `200`, sau đó đối chiếu Bearer JWT, phiên còn lưu và email trong trang Hồ sơ. Chờ sinh viên kiểm tra lại. | `e8540fd` · [Ảnh lượt đầu trên Firefox](../evidence/review/fr-02/firefox-dt-021-initial.png). |

| FR / Case ID chưa tự động hóa | Trở ngại cụ thể | Căn cứ / phạm vi chưa kiểm chứng |
| --- | --- | --- |
| FR-02 — các ca chỉ có ý nghĩa khi gọi API trực tiếp hoặc điều khiển đồng hồ server sát ±1 ms | Phạm vi HW04 FR-02 ưu tiên thao tác UI và kết quả người dùng quan sát được. | HW02 §4.4. Các ca thiếu field trong JSON và BVA-009/010/011 vẫn nằm trong bộ API của HW02. |

## 5. Kết quả chạy đa trình duyệt

| FR | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| FR-02 | [HTML](../evidence/html/fr-02/chromium/2026-12-08T15-07-58-184Z/index.html) · 10 Pass / 6 Fail | [HTML](../evidence/html/fr-02/firefox/2026-12-08T15-08-57-236Z/index.html) · 10 Pass / 6 Fail | [HTML](../evidence/html/fr-02/webkit/2026-12-08T15-10-08-456Z/index.html) · 10 Pass / 6 Fail |
| FR-08 | Chờ chạy | Chờ chạy | Chờ chạy |
| FR-13 | Chờ chạy | Chờ chạy | Chờ chạy |

### FR-02 — Tổng hợp lượt cuối

| Trình duyệt | Thời điểm ISO trong HTML | Pass | Fail | Skip | Khoảng thời hạn khóa quan sát được từ DIAG-001 |
| --- | --- | ---: | ---: | ---: | --- |
| Chromium | `2026-12-08T15:07:58.184Z` | 10 | 6 | 0 | 179.994–180.199 giây |
| Firefox | `2026-12-08T15:08:57.236Z` | 10 | 6 | 0 | 179.995–180.592 giây |
| WebKit | `2026-12-08T15:10:08.456Z` | 10 | 6 | 0 | 179.998–180.178 giây |
| **Tổng lượt thực thi** | **16 ca × 3 trình duyệt** | **30** | **18** | **0** | |

Sáu ID Fail giống nhau trên cả ba trình duyệt: DT-004/007/008, BVA-012/013 và DIAG-001. Các kết quả này xác nhận lại ba lỗi EShop từ HW02: thiếu kiểm tra email HTML5, tăng sai bộ đếm dẫn đến khóa sớm và thời hạn khóa khoảng 180 giây. DT-021 đạt trên cả ba trình duyệt sau khi sửa assertion và chạy lại tại commit `e8540fd`. [Chi tiết và ảnh lỗi](bug-report.md).

Báo cáo HTML được Playwright CLI tạo từ ba lượt chạy do Codex gọi. Mỗi báo cáo hiển thị `Run by: 23120272` và thời điểm ISO. Các lượt chạy thử phục vụ rà soát được lưu riêng. Kết quả smoke và báo cáo của các bản script trước không được cộng vào bảng này.

## 6. Task 2 — Demo video

- **Chức năng trình diễn** [Điền FR và script.]
- **Sửa đổi script được thuyết minh** [Ghi một sửa đổi thực tế từ mục 4.]
- **YouTube Unlisted** [Điền URL video dài ít nhất 5 phút.]
- **Nội dung quay** Tự thuyết minh tiếng Việt, chạy script end to end trên ba trình duyệt, mở báo cáo HTML và xác minh tác giả bằng face-cam hoặc `whoami` và `hostname`.

## 7. Agent Skill

[Điền vị trí skill và liên kết video demo end to end trên một chức năng nếu triển khai mục này.]

## Phụ lục và liên kết

- **Phụ lục A** [AI Audit Report](ai-audit.md)
- **Phụ lục B** [AI Critique](ai-critique.md)
- [Bug Report](bug-report.md) và [Git commit log](git-commit-log.txt)
- **Repo GitHub công khai** [Điền URL sau khi công bố.]
