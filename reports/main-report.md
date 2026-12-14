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
| FR-08 | 14 ca trong §5.4 của HW02 | Giữ nguyên ID ca nguồn | [Script](../tests/fr-08-checkout.spec.js) · [JSON](../test-data/fr-08-checkout.json) | EShop FR-08 và các tiêu chí B-R1–B-R7 áp dụng cho ca đã chọn |
| FR-13 | 18 ca trong §6.4 của HW02 | Giữ nguyên ID ca nguồn | [Script](../tests/fr-13-dashboard.spec.js) · [JSON](../test-data/fr-13-dashboard.json) | FR-13 về doanh thu và số đơn, cùng điều kiện truy cập Web Admin ở FR-12 |

**Mẫu assertion đã dùng** `toHaveURL` kiểm tra điều hướng, `toBeVisible` kiểm tra người dùng hoặc lỗi trên giao diện, `toHaveAttribute` kiểm tra kiểu trường email và so sánh giá trị để kiểm tra phản hồi mạng, JWT, bộ đếm và trạng thái khóa.

| Nhóm ca FR-02 | ID trong HW02 và HTML report | Commit |
| --- | --- | --- |
| Biểu mẫu và phiên đăng nhập | `A-FR02-DT-002/007/008/009/010/021` | `4ea631c` |
| Thông tin xác thực và trạng thái tài khoản | `A-FR02-DT-004/005/006/017/018/019/023` | `1d74a23` |
| Ngưỡng và thời hạn khóa | `A-FR02-BVA-012/013`, `A-FR02-DIAG-001` | `f679ad8` |
| Sửa assertion tương thích cache khi tải lại hồ sơ | `A-FR02-DT-021` | `e8540fd` |

Trong `A-FR02-DT-021`, test bắt yêu cầu hồ sơ mà Web tự gửi sau khi tải lại để đối chiếu JWT, sau đó mở Hồ sơ và kiểm tra email trên giao diện. `A-FR02-DT-023` kiểm tra biến thể Web đối với mật khẩu ngắn đã lưu. Các bước sau ngưỡng khóa bất ngờ ở BVA-012/013 dừng tại assertion khóa sớm. DIAG-001 chuẩn bị bộ đếm bằng 2 trên fixture riêng và chờ theo đồng hồ thật để kiểm tra thời hạn độc lập.

### FR-08 — Chuyển ca HW02 thành thao tác Web

Runner dùng cùng Playwright và các phiên bản trình duyệt như FR-02. Giỏ Web được tạo từ giao diện bằng các sản phẩm trong bộ seed, giữ nguyên trạng thái qua điều hướng SPA. Kỳ vọng về tổng tiền được tính từ giá và số lượng trong JSON, với giá fixture được đối chiếu trước khi chạy. Các assertion kiểm tra URL, thông báo giao diện, số dòng và trạng thái có thể chỉnh của trường; các ca đặt hàng đối chiếu thêm đơn đã lưu hoặc lịch sử theo mã đơn trả về.

- DT-006 kiểm tra khách đi qua nút thanh toán từ giỏ và bị yêu cầu đăng nhập. DT-023 dùng duy nhất phản hồi `500` giả lập trước khi yêu cầu ghi đơn tới backend, rồi kiểm tra số đơn và giỏ.
- DT-001, BVA-002 và BVA-008 đặt đơn qua Web rồi đọc lịch sử bằng JWT của tài khoản thử. DT-022 và DT-024 chuẩn bị giỏ API riêng, đặt đơn qua Web rồi đối chiếu giỏ API. DT-024 kiểm tra cả đơn và giỏ của tài khoản đối chứng.
- DT-005 kiểm tra thuộc tính có thể nhập của trường tổng. Các ca giá chuẩn chỉ gửi đơn với giá trị mặc định của giỏ, nên kết quả lưu đúng không đủ để kết luận backend tự tính lại tổng. Các ca kiểm thử can thiệp giao dịch và ca khám phá thiếu tiêu chí kết luận nằm ngoài bộ FR-08 này.

| Nhóm ca FR-08 | ID trong HW02 và HTML report | Commit |
| --- | --- | --- |
| Tổng kết giỏ và thanh toán hợp lệ | `B-FR08-DT-002/003/004/005`, `B-FR08-BVA-005/011` | `d7f8f67` |
| Điều kiện đăng nhập và xử lý thất bại | `B-FR08-DT-006/023` | `e52949c` |
| Đối chiếu lịch sử đơn sau thao tác Web | `B-FR08-DT-001`, `B-FR08-BVA-002/008` | `7b7473d` |
| Xóa giỏ và cô lập dữ liệu tài khoản | `B-FR08-DT-021/022/024` | `41ce482` |

### FR-13 — Tính doanh thu và số đơn trên Web Admin

Runner khởi động backend và Web Admin từ bản sao riêng cho từng trình duyệt. Tài khoản và đơn được tạo trong SQLite của sandbox và dọn theo ID sau mỗi ca. Trước khi đọc Dashboard, test đối chiếu ID, chủ đơn, số tiền và trạng thái của danh sách mà Web Admin nhận được. Tổng tham chiếu cộng mỗi đơn `delivered` một lần, còn số đơn gồm mọi trạng thái.

Các giá trị biên gồm database rỗng, 0/1/2 đơn đã giao trong cùng bộ ba đơn và số tiền 999/1.000/1.001 đồng. Các ca thay đổi đơn kiểm tra số liệu trước và sau khi tải lại. DT-011 dùng nút **Hoàn thành** để chuyển một đơn đang giao sang đã giao. DT-018 và DT-020 kiểm tra cổng truy cập của giao diện Web Admin.

| Nhóm ca FR-13 | ID trong HW02 và HTML report | Commit |
| --- | --- | --- |
| Số đơn và doanh thu theo trạng thái | `C-FR13-DT-001/002/003/004/005/006` | `6b9ad08` |
| Giá trị biên | `C-FR13-BVA-001/004/005/006/007/008/009` | `e5937a0` |
| Cập nhật dữ liệu đơn | `C-FR13-DT-009/010/011` | `596221a` |
| Điều kiện truy cập qua Web Admin | `C-FR13-DT-018/020` | `001b55e` |
| Kiểm chứng danh sách đơn sau reload với HTTP cache tắt | `C-FR13-DT-009/010/011` | `adcbb57` |

## 4. Rà soát script AI và ca chưa tự động hóa

| FR / Case ID | AI viết sai hoặc bỏ sót gì | Nguyên nhân | Sửa đổi do sinh viên thực hiện | Commit / kết quả kiểm chứng lại |
| --- | --- | --- | --- | --- |
| FR-02 / `A-FR02-DT-021` | Script AI ban đầu bắt buộc HTTP `200` cho yêu cầu hồ sơ sau reload; Firefox trả `304` dù trang vẫn hiển thị tài khoản. | Kỳ vọng ban đầu dùng mã HTTP làm đại diện cho trạng thái phiên; yêu cầu kiểm thử thực tế là giữ đúng người dùng và gửi Bearer JWT. RFC 9110 §15.4.5 mô tả `304` cho nội dung đã lưu. | Codex cho phép `200/304`, đọc JSON ở `200`, sau đó đối chiếu Bearer JWT, phiên còn lưu và email trong trang Hồ sơ. Chờ sinh viên kiểm tra lại. | `e8540fd` · [Ảnh lượt đầu trên Firefox](../evidence/review/fr-02/firefox-dt-021-initial.png). |
| FR-08 (chuẩn bị giỏ Web) | Ca checkout cần chứng minh đã có đúng hàng trước khi quan sát tổng tiền và trạng thái giỏ. | HW02 ghi nhận giao diện chi tiết sản phẩm có thể cần thêm một lần bấm. Giỏ Web mất trạng thái khi tải lại toàn trang. | Codex dùng điều hướng trong cùng phiên và đối chiếu các dòng giỏ trước khi xác nhận đặt hàng. Chờ sinh viên rà soát. | `d7f8f67`, `41ce482` |
| FR-13 / `C-FR13-DT-011` | Lượt thử Chromium ban đầu mất nội dung phản hồi khi reload. Sau khi sửa đồng bộ, lượt Firefox trả HTTP `304` nên không có JSON mới để đối chiếu. | Nút **Hoàn thành** và reload đều tải cùng đường dẫn. Firefox có thể xác nhận lại dữ liệu mà lượt tải trước đã đưa vào HTTP cache. | Codex chờ dòng đơn hiện **Đã giao**, rồi dùng định tuyến Playwright cho các ca thay đổi để lấy phản hồi đầy đủ từ backend. Chờ sinh viên rà soát. [Tài liệu Playwright](https://playwright.dev/docs/api/class-page#page-route). | `596221a`, `adcbb57` · [Ảnh Chromium ban đầu](../evidence/review/fr-13/chromium-dt-011-initial.png) · [Ảnh Firefox trả 304](../evidence/review/fr-13/firefox-dt-011-cache.png) |

| FR / Case ID chưa tự động hóa | Trở ngại cụ thể | Căn cứ / phạm vi chưa kiểm chứng |
| --- | --- | --- |
| FR-02 — các ca chỉ có ý nghĩa khi gọi API trực tiếp hoặc điều khiển đồng hồ server sát ±1 ms | Phạm vi HW04 FR-02 ưu tiên thao tác UI và kết quả người dùng quan sát được. | HW02 §4.4. Các ca thiếu field trong JSON và BVA-009/010/011 vẫn nằm trong bộ API của HW02. |
| FR-08 — kiểm tra backend tự tính lại khi nhận dữ liệu can thiệp và các ca EXP | Bộ FR-08 chọn giao dịch Web với dữ liệu danh mục hợp lệ, tình huống từ chối khách và lỗi có kiểm soát. Các ca EXP của HW02 chưa có tiêu chí Pass/Fail rõ. | HW02 §5.4. Không suy ra hành vi khi nhận tổng sai chỉ từ các đơn có tổng mặc định đúng. |
| FR-13 — các ca truy cập API trực tiếp và các ca EXP của HW02 | Bộ FR-13 tập trung vào chỉ số Dashboard, cập nhật đơn hợp lệ và điều kiện truy cập qua Web Admin. | DT-018 và DT-020 kiểm tra giao diện. Kết quả của hai ca này chỉ xác nhận hành vi truy cập qua Web. |

## 5. Kết quả chạy đa trình duyệt

| FR | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| FR-02 | [HTML](../evidence/html/fr-02/chromium/2026-12-08T15-07-58-184Z/index.html) · 10 Pass / 6 Fail | [HTML](../evidence/html/fr-02/firefox/2026-12-08T15-08-57-236Z/index.html) · 10 Pass / 6 Fail | [HTML](../evidence/html/fr-02/webkit/2026-12-08T15-10-08-456Z/index.html) · 10 Pass / 6 Fail |
| FR-08 | [HTML](../evidence/html/fr-08/chromium/2026-12-08T15-21-17-631Z/index.html) · 10 Pass / 4 Fail | [HTML](../evidence/html/fr-08/firefox/2026-12-08T15-21-41-247Z/index.html) · 10 Pass / 4 Fail | [HTML](../evidence/html/fr-08/webkit/2026-12-08T15-22-46-133Z/index.html) · 10 Pass / 4 Fail |
| FR-13 | [HTML](../evidence/html/fr-13/chromium/2026-12-14T02-04-43-669Z/index.html) · 8 Pass / 10 Fail | [HTML](../evidence/html/fr-13/firefox/2026-12-14T02-05-03-237Z/index.html) · 8 Pass / 10 Fail | [HTML](../evidence/html/fr-13/webkit/2026-12-14T02-05-56-626Z/index.html) · 8 Pass / 10 Fail |

### FR-02 — Tổng hợp lượt cuối

| Trình duyệt | Thời điểm ISO trong HTML | Pass | Fail | Skip | Khoảng thời hạn khóa quan sát được từ DIAG-001 |
| --- | --- | ---: | ---: | ---: | --- |
| Chromium | `2026-12-08T15:07:58.184Z` | 10 | 6 | 0 | 179.994–180.199 giây |
| Firefox | `2026-12-08T15:08:57.236Z` | 10 | 6 | 0 | 179.995–180.592 giây |
| WebKit | `2026-12-08T15:10:08.456Z` | 10 | 6 | 0 | 179.998–180.178 giây |
| **Tổng lượt thực thi** | **16 ca × 3 trình duyệt** | **30** | **18** | **0** | |

Sáu ID Fail giống nhau trên cả ba trình duyệt: DT-004/007/008, BVA-012/013 và DIAG-001. Các kết quả này xác nhận lại ba lỗi EShop từ HW02: thiếu kiểm tra email HTML5, tăng sai bộ đếm dẫn đến khóa sớm và thời hạn khóa khoảng 180 giây. DT-021 đạt trên cả ba trình duyệt sau khi sửa assertion và chạy lại tại commit `e8540fd`. [Chi tiết và ảnh lỗi](bug-report.md).

Báo cáo HTML được Playwright CLI tạo từ ba lượt chạy do Codex gọi. Mỗi báo cáo hiển thị `Run by: 23120272` và thời điểm ISO. Các lượt chạy thử phục vụ rà soát được lưu riêng. Kết quả smoke và báo cáo của các bản script trước không được cộng vào bảng này.

### FR-08 — Tổng hợp lượt cuối

| Trình duyệt | Thời điểm ISO trong HTML | Pass | Fail | Skip |
| --- | --- | ---: | ---: | ---: |
| Chromium | `2026-12-08T15:21:17.631Z` | 10 | 4 | 0 |
| Firefox | `2026-12-08T15:21:41.247Z` | 10 | 4 | 0 |
| WebKit | `2026-12-08T15:22:46.133Z` | 10 | 4 | 0 |
| **Tổng lượt thực thi** | **14 ca × 3 trình duyệt** | **30** | **12** | **0** |

Cả ba trình duyệt ghi nhận cùng bốn ca Fail (`B-FR08-DT-005/021/022/024`). Ba lỗi tương ứng là ô tổng tiền vẫn có thể nhập, giỏ Web không rỗng sau khi đặt đơn và giỏ API người mua vẫn còn một dòng. Trong DT-024, đơn mới thuộc đúng người mua và dữ liệu của tài khoản đối chứng giữ nguyên. [Chi tiết và ảnh lỗi](bug-report.md).

Lượt cuối dùng bộ script tại `41ce482`. Đã mở ba báo cáo Playwright để xác nhận dòng `Run by: 23120272` và thời điểm ISO. SHA-256 của database SUT gốc sau lượt chạy trùng với trước lượt chạy.

### FR-13 — Tổng hợp lượt cuối

| Trình duyệt | Thời điểm ISO trong HTML | Pass | Fail | Skip |
| --- | --- | ---: | ---: | ---: |
| Chromium | `2026-12-14T02:04:43.669Z` | 8 | 10 | 0 |
| Firefox | `2026-12-14T02:05:03.237Z` | 8 | 10 | 0 |
| WebKit | `2026-12-14T02:05:56.626Z` | 8 | 10 | 0 |
| **Tổng lượt thực thi** | **18 ca × 3 trình duyệt** | **24** | **30** | **0** |

Mười ca Fail trên mỗi trình duyệt cùng xác nhận lỗi nhân đôi doanh thu đã ghi ở HW02. Với sáu đơn hỗn hợp, tổng số đơn là 6 và doanh thu hiển thị 1.100.000 ₫ so với kỳ vọng 550.000 ₫. Sau khi hoàn thành đơn trị giá 600.000 ₫ trong DT-011, Dashboard tăng 1.200.000 ₫, lên 2.300.000 ₫ so với kỳ vọng 1.150.000 ₫. [Báo cáo lỗi và ảnh](bug-report.md).

Lượt cuối dùng script tại `adcbb57`. Playwright tạo HTML trực tiếp từ thực thi, có `Run by: 23120272` và dấu thời gian ISO. Hai lệnh FR-02 và FR-08 vẫn chạy được ca smoke sau thay đổi runner. Cơ sở dữ liệu SUT gốc có cùng SHA-256 trước và sau khi chạy.

## 6. Task 2 — Demo video

- **Chức năng trình diễn** FR-13 — Dashboard trên Web Admin. [Script Playwright](../tests/fr-13-dashboard.spec.js).
- **Sửa đổi script được thuyết minh** [Ghi một sửa đổi thực tế từ mục 4.]
- **YouTube demo** [FR-13 — Dashboard](https://youtu.be/Qfi4px0vbLg)
- **Nội dung quay** Tự thuyết minh tiếng Việt, chạy script end to end trên ba trình duyệt, mở báo cáo HTML và xác minh tác giả bằng face-cam hoặc `whoami` và `hostname`.

## 7. Agent Skill

- **Skill** `$eshop-playwright-workflow` hướng dẫn thiết kế, bảo trì và kiểm chứng suite Playwright data-driven. [Định nghĩa skill](../.agents/skills/eshop-playwright-workflow/SKILL.md).
- **Chức năng demo** FR-13 — Dashboard. Skill đối chiếu 18 ID từ HW02 với JSON test và bằng chứng Playwright, rồi tạo ma trận theo trình duyệt kèm đường dẫn HTML. [Hướng dẫn và kịch bản quay](../agent-skill/README.md).
- **Video Agent Skill** [Kiểm chứng FR-13 Dashboard](https://youtu.be/eKWTHavunL0)

## Phụ lục và liên kết

- **Phụ lục A** [AI Audit Report](ai-audit.md)
- **Phụ lục B** [AI Critique](ai-critique.md)
- [Bug Report](bug-report.md) và [Git commit log](git-commit-log.txt)
- **Repo GitHub công khai** [QuocHuy615/HW04](https://github.com/QuocHuy615/HW04)
