Faculty of Information Technology (FIT) – Ho Chi Minh City University of Science (HCMUS)

CS423 / CSC13003 – Software Testing (AI-augmented · 2026)

AI POLICY · TEMPLATES — 2026 v1.0

# AI Audit Report — HW04

Adapted from Med Kharbach, PhD (2026) — AI Use Policy Templates for Higher Education. CC BY-NC-SA 4.0. This adaptation is prepared for FIT@HCMUS – CS423 / CSC15003 Software Testing course.

## 1. Student Information

| Field | Value |
| --- | --- |
| Student name (printed): | LÊ QUỐC HUY |
| Student ID: | 23120272 |
| Class / Cohort: | 23-31 |
| Assignment ID: | HW04 |
| Reporting date: | |
| AI tool(s) used: | OpenAI Codex |

## 2. Instructions (read before filling)

- Add one row per AI-generated artifact (test case, script, checklist, OpenAPI spec, JMeter plan, etc.).
- Paste the verbatim prompt — DO NOT paraphrase.
- Paste the verbatim AI output (or include a labelled screenshot in the report).
- Tag the verdict: `VALID` / `INVALID` / `INCOMPLETE`.
- Reasoning must cite a course slide, ISTQB section, or technical RFC.
- Show the corrected artifact with the change highlighted.
- Sample rows are in italic — replace them before submission.

## 3. Audit Table — one row per artifact

Ghi công cụ, ngày giờ (UTC+7), prompt và đầu ra của từng lượt dùng AI cho HW04. Khi đầu ra dài, ghi chú tóm tắt và đính kèm bản đầy đủ hoặc liên kết có thể mở. Sinh viên điền Verdict, lý do và phần chỉnh sửa sau khi rà soát.

| (1) Prompt + Tool | (2) AI Output | (3) Verdict | (4) Reasoning (ISTQB) | (5) Student Fix |
| --- | --- | --- | --- | --- |
| **Tool: OpenAI Codex**<br>**Time: 21:41 08/12/2026**<br><br>**Prompt:**<br>**"bạn hãy đọc đề và yêu cầu trong specs, web kiểm thử ở D:\Testing\eshop-sut. bạn hãy tạo cấu trúc bài làm cho tôi. các file AI audit , AI critique hãy lấy templete từ HW06. nhớ giữ đúng templete mẫu"** | HW04-00 · Đối chiếu đề và dựng cấu trúc bài làm theo FR-02, FR-08, FR-13. [Cấu trúc bài làm](../README.md) · [Báo cáo chính](main-report.md) · [AI Critique](ai-critique.md). | | | Đã tạo cấu trúc thư mục HW04 và chuẩn bị mẫu AI Audit, AI Critique theo HW06. |
| **Tool: OpenAI Codex**<br>**Time: 21:53 08/12/2026**<br><br>**Prompt:**<br>"Triển khai chức năng FR-02 Đăng nhập và khóa tài khoản cho HW04 trên EShop tại `D:\Testing\eshop-sut`. Chọn ít nhất 12 ca trong HW02, giữ ID nguồn và chuyển thành script Playwright data-driven đọc tệp dữ liệu riêng. Chạy toàn bộ trên Chromium, Firefox và WebKit, tạo HTML report theo đề, commit từng phần đã kiểm chứng và ghi kết quả vào AI Audit theo `AGENT.md`." | HW04-FR02-01 · Script Playwright data-driven cho 16 ca UI. Bản đầu của DT-021 kiểm tra cứng HTTP `200` sau khi tải lại. [Script đầy đủ](../tests/fr-02-login.spec.js) · [Ảnh lượt Firefox ban đầu](../evidence/review/fr-02/firefox-dt-021-initial.png). | INCOMPLETE | Bản đầu nhầm `304 Not Modified` của yêu cầu có điều kiện trên Firefox thành lỗi. RFC 9110 §15.4.5 cho phép trình duyệt tiếp tục dùng nội dung đã lưu. Điều kiện nghiệp vụ là phiên còn hiệu lực, Bearer JWT được gửi và hồ sơ hiện đúng tài khoản. [RFC 9110 §15.4.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.5). | Đã sửa DT-021 để chấp nhận `200/304`, đọc JSON khi có nội dung, kiểm tra Bearer JWT và đối chiếu email trên trang hồ sơ. Đã chạy xác nhận riêng trên Firefox. [Script đã sửa](../tests/fr-02-login.spec.js) · Commit `e8540fd`. |
| **Tool: OpenAI Codex**<br>**Time: 21:53 08/12/2026**<br><br>**Prompt:**<br>"Chuẩn bị dữ liệu JSON độc lập cho ít nhất 12 ca FR-02 lấy từ HW02. Giữ ID nguồn và đưa đầu vào, dữ liệu tài khoản, trạng thái khóa và các điểm biên cần kiểm tra vào bộ dữ liệu mà Playwright đọc." | HW04-FR02-02 · Tệp JSON với 16 ID HW02, dữ liệu biểu mẫu, dữ liệu xác thực và điều kiện biên khóa tài khoản. [JSON đầy đủ](../test-data/fr-02-login.json). | VALID | Đối chiếu được 16 ID với HW02 §4.4. Đầu vào hợp lệ, sai định dạng và thiếu bắt buộc thể hiện các phân vùng tương đương. Các ca BVA-012/013 kiểm tra hai phía của ngưỡng khóa. [ISTQB CTFL v4.0.1 §4.2.1–4.2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39). | Đã đối chiếu 16 ID với HW02 và ghi các ca chuyển sang thao tác Web trong [báo cáo chính](main-report.md). |
| **Tool: OpenAI Codex**<br>**Time: 21:53 08/12/2026**<br><br>**Prompt:**<br>"Cấu hình và chạy bộ Playwright FR-02 trên Chromium, Firefox và WebKit với EShop cục bộ. Tạo HTML riêng có MSSV và dấu thời gian của từng lượt chạy, rồi lưu kết quả để đối chiếu." | HW04-FR02-03 · Runner khởi động bản sao EShop với database riêng và gọi Playwright CLI theo từng trình duyệt. [Runner](../scripts/run-fr-02.js) · [Cấu hình](../playwright.config.js). | VALID | Mỗi dự án chạy 16 ca. Báo cáo HTML được Playwright tạo từ lượt chạy thật và dùng cùng ID ca như dữ liệu nguồn. Việc giữ quan hệ giữa ca, kết quả và lỗi phù hợp với yêu cầu truy vết. [ISTQB CTFL v4.0.1 §1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18). | Đã kiểm tra tiêu đề HTML, dấu thời gian từng lượt chạy và đối chiếu SHA-256 của database SUT gốc. |
| **Tool: OpenAI Codex**<br>**Time: 21:53 08/12/2026**<br><br>**Prompt:**<br>"Tổng hợp kết quả thật của FR-02 trên ba trình duyệt, đối chiếu các ca có assertion Fail, cập nhật phần FR-02 của báo cáo và lưu lịch sử commit thay đổi script." | HW04-FR02-04 · Đối soát 16 ca trên mỗi trình duyệt từ HTML/JSON. Cả ba lượt đều có 10 Pass và 6 Fail. Ghi ba lỗi SUT đã xác minh. [Báo cáo chính](main-report.md) · [Bug Report](bug-report.md) · [Git log](git-commit-log.txt). | VALID | Phân biệt lỗi test DT-021 với ba lỗi SUT. Các lỗi SUT được gom theo hiện tượng chung, có kỳ vọng, kết quả thực tế và bằng chứng theo từng ca. [ISTQB CTFL v4.0.1 §5.5](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã ghi ba lỗi FR-02 đã xác minh và gắn ảnh, báo cáo HTML trong [Bug Report](bug-report.md). |
| **Tool: OpenAI Codex**<br>**Time: 22:15 08/12/2026**<br><br>**Prompt:**<br>"Triển khai tự động hóa FR-08 Thanh toán cho HW04 trên EShop cục bộ. Chuyển ít nhất 12 ca HW02 thành test Playwright data-driven, giữ ID nguồn, kiểm tra trạng thái giỏ và đơn theo đặc tả, rồi commit từng nhóm đã kiểm tra." | HW04-FR08-01 · Script cho 14 ca Web checkout, chia bốn nhóm. Đơn thành công được đối chiếu theo mã đơn, chủ đơn và tổng lưu. Ca lỗi 500 được đánh dấu là mô phỏng có kiểm soát. [Script đầy đủ](../tests/fr-08-checkout.spec.js). | VALID | Kỳ vọng được ánh xạ từ ca HW02 và yêu cầu FR-08. Các ca có/không đăng nhập và giỏ hợp lệ thể hiện các phân vùng kiểm thử. Sau khi đặt đơn, script kiểm tra dữ liệu lưu hoặc lịch sử cùng giỏ thay vì chỉ đọc thông báo. [ISTQB CTFL v4.0.1 §4.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39). | Đã bổ sung kiểm tra giỏ trước checkout và dùng cùng phiên khi mở lại giỏ trong DT-021. Commit `d7f8f67`, `e52949c`, `7b7473d`, `41ce482`. |
| **Tool: OpenAI Codex**<br>**Time: 22:15 08/12/2026**<br><br>**Prompt:**<br>"Giữ dữ liệu của các ca FR-08 trong JSON riêng, gồm ID từ HW02, giá và số lượng mặt hàng, giỏ của tài khoản thử và dữ liệu lỗi mô phỏng." | HW04-FR08-02 · Tệp JSON chứa 14 ID nguồn, danh mục và ba tổ hợp giỏ. [JSON đầy đủ](../test-data/fr-08-checkout.json). | VALID | 14 ID có mặt trong HW02 §5.4. Script đối chiếu danh mục fixture và tính kỳ vọng từ giá nhân số lượng, duy trì truy vết từ ca đến kết quả. [ISTQB CTFL v4.0.1 §1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã đối chiếu 14 ID duy nhất trong JSON với các ca nguồn ở HW02. |
| **Tool: OpenAI Codex**<br>**Time: 22:15 08/12/2026**<br><br>**Prompt:**<br>"Dùng lại cách chạy cô lập của FR-02 để thực thi FR-08 trên Chromium, Firefox và WebKit, tạo HTML theo MSSV và thời gian thực thi, rồi kiểm tra lệnh FR-02 vẫn hoạt động." | HW04-FR08-03 · Runner dùng chung chạy từng trình duyệt trên database thử riêng và lưu báo cáo theo FR. [Runner](../scripts/run-feature.js) · [Cấu hình](../playwright.config.js). | VALID | Báo cáo theo trình duyệt giữ ID nguồn để đối chiếu kết quả, và metadata nhận diện từng lượt chạy. Smoke A-FR02-DT-002 đã xác nhận lại lệnh FR-02 sau khi dùng runner chung. [ISTQB CTFL v4.0.1 §1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã bổ sung lệnh `test:fr-08`, giữ lệnh `test:fr-02` và chạy smoke test xác nhận FR-02. Commit `d7f8f67`. |
| **Tool: OpenAI Codex**<br>**Time: 22:15 08/12/2026**<br><br>**Prompt:**<br>"Tổng hợp các lượt FR-08, đối chiếu ca không đạt với lỗi HW02, đính kèm ảnh lỗi, trích lịch sử commit và ghi AI Audit theo AGENT.md." | HW04-FR08-04 · Đối soát ca thực thi và ghi ba lỗi FR-08 trong báo cáo. 10 Pass và 4 Fail trên mỗi trình duyệt. [Báo cáo chính](main-report.md) · [Bug Report](bug-report.md) · [Git log](git-commit-log.txt). | VALID | DT-022 và DT-024 ghi cùng một lỗi giỏ API, trong khi DT-021 kiểm tra giỏ Web trong cùng phiên. Hồ sơ lỗi giữ kết quả mong đợi, kết quả thực tế, ID và ảnh. [ISTQB CTFL v4.0.1 §5.5](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã ghi ba lỗi FR-08 đã xác minh và gắn ảnh, báo cáo HTML trong [Bug Report](bug-report.md). |
| **Tool: OpenAI Codex**<br>**Time: 08:53 14/12/2026**<br><br>**Prompt:**<br>"Triển khai FR-13 Dashboard Web Admin cho EShop cục bộ. Chuyển tối thiểu 12 ca trong HW02 thành Playwright data-driven theo các nhóm chỉ số, giá trị biên, thay đổi đơn và điều kiện truy cập. Giữ ID nguồn và commit theo từng nhóm đã chạy thử." | HW04-FR13-01 · Bộ Playwright gồm 18 ca. DT-011 ở bản đầu đọc nhầm phản hồi khi reload; lượt Firefox kế tiếp gặp HTTP 304 khi kiểm tra JSON. [Script đầy đủ](../tests/fr-13-dashboard.spec.js) · [Ảnh lỗi đồng bộ](../evidence/review/fr-13/chromium-dt-011-initial.png) · [Ảnh Firefox nhận 304](../evidence/review/fr-13/firefox-dt-011-cache.png). | INCOMPLETE | Bản đầu bắt đúng đường dẫn API nhưng chưa kiểm soát thời điểm cập nhật giao diện. Vì vậy lượt reload có thể hủy phản hồi từ lần tải trước. Kiểm thử xác nhận lại cần lặp đúng điều kiện và đối chiếu cả số liệu sau hành động. [ISTQB CTFL v4.0.1 §2.2.3](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã chờ dòng đơn hiện Đã giao trước khi tải lại Dashboard và tắt HTTP cache ở nhóm ca thay đổi dữ liệu. Đã chạy lại DT-011 trên Firefox để đối chiếu số liệu trước và sau thay đổi. Commit `596221a`, `adcbb57`. |
| **Tool: OpenAI Codex**<br>**Time: 08:53 14/12/2026**<br><br>**Prompt:**<br>"Tách dữ liệu FR-13 vào JSON và giữ ít nhất 12 mã nguồn trong HW02. Chuẩn bị đơn của nhiều người, đủ tình trạng giao hàng, các điểm biên và dữ liệu thay đổi có thể kiểm chứng." | HW04-FR13-02 · JSON chứa 18 ID nguồn, tài khoản fixture, tổ hợp đơn, điểm biên về số đơn đã giao và số tiền. [JSON đầy đủ](../test-data/fr-13-dashboard.json). | VALID | Dữ liệu bám theo HW02 §6.4 và dùng các trạng thái đơn làm phân vùng. Các ca 0/1/2 đơn đã giao và 999/1.000/1.001 đồng kiểm tra những điểm hai bên mốc đã chọn. [ISTQB CTFL v4.0.1 §4.2.1–4.2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39). | Đã đối chiếu 18 ID với HW02 và chuẩn bị đơn hàng riêng trong SQLite của sandbox cho từng ca. |
| **Tool: OpenAI Codex**<br>**Time: 08:53 14/12/2026**<br><br>**Prompt:**<br>"Mở rộng runner của FR-02 và FR-08 để chạy FR-13 qua Web Admin cổng 5174 trên Chromium, Firefox và WebKit. Lưu HTML riêng có MSSV và thời điểm lượt chạy." | HW04-FR13-03 · Runner chọn Web Admin cho FR-13, dùng backend và SQLite riêng trong từng lần chạy. [Runner](../scripts/run-feature.js) · [Cấu hình](../playwright.config.js). | VALID | Ba dự án trình duyệt tạo báo cáo riêng và giữ ID nguồn. Runner lưu metadata để truy vết lượt thực thi, tài liệu và kết quả. [ISTQB CTFL v4.0.1 §1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã thêm lựa chọn Web Admin cho FR-13 và chạy smoke test xác nhận cả FR-02 và FR-08. Commit `6b9ad08`. |
| **Tool: OpenAI Codex**<br>**Time: 08:53 14/12/2026**<br><br>**Prompt:**<br>"Đối soát kết quả thật từ ba trình duyệt, tách lỗi script khỏi lỗi Dashboard, đính kèm ảnh, cập nhật commit log và ghi đủ năm cột AI Audit theo AGENT.md." | HW04-FR13-04 · Đối soát theo trình duyệt và ID ca. Mỗi trình duyệt chạy 18 ca, có 8 Pass và 10 Fail cùng xác nhận một lỗi doanh thu Dashboard. [Báo cáo chính](main-report.md) · [Báo cáo lỗi](bug-report.md) · [Git log](git-commit-log.txt). | VALID | Các bất đồng về doanh thu được gom theo cùng một hiện tượng. Hồ sơ lỗi lưu kỳ vọng đã tính độc lập, kết quả quan sát và ID ca; ảnh lượt thử đầu giúp truy vết lỗi riêng của script DT-011. [ISTQB CTFL v4.0.1 §5.5](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). | Đã ghi lỗi doanh thu bị nhân đôi và gắn ảnh Dashboard, báo cáo HTML trong [Bug Report](bug-report.md). |

## 4. Summary of AI Accuracy

Tổng hợp 12 artifact FR-02, FR-08 và FR-13 đã đánh giá. Dòng HW04-00 của lượt dựng khung đang chờ đánh giá và nằm ngoài mẫu số này.

| Metric | Count | Percentage |
| --- | ---: | ---: |
| Total AI-generated artifacts audited | 12 | 100% |
| VALID (correct for the recorded task scope) | 10 | 83.33% |
| INVALID (wrong, rejected) | 0 | 0% |
| INCOMPLETE (acceptable after edits) | 2 | 16.67% |

## 5. Conclusion — When should AI be used (or not)?

Ở FR-02, Codex chuyển nhanh các ca HW02 thành dữ liệu JSON và giữ được ID xuyên suốt từ script đến báo cáo. Lượt chạy Firefox tìm thấy một giả định của bản script đầu tiên về mã HTTP khi tải lại hồ sơ. Việc kiểm tra Bearer JWT, trạng thái phiên và email hiển thị cho phép bám đúng yêu cầu người dùng, kể cả khi trình duyệt nhận HTTP 304. Với các chức năng tiếp theo, nên giữ từng kỳ vọng gắn với đặc tả, chạy thử trên các trình duyệt sớm và xem bằng chứng của từng ca Fail trước khi xác nhận lỗi EShop.

Ở FR-13, việc kiểm tra lần tải danh sách và phép tính doanh thu riêng giúp tìm ra sai số trên Dashboard dù dữ liệu API khớp fixture. Ca hoàn thành đơn cũng cho thấy script cần chờ trạng thái mà người dùng nhìn thấy trước khi tải lại trang.

## 6. Mandatory Disclosure (paste verbatim)

I use AI tools for the following tasks.

OpenAI Codex assisted with reading the assignment, mapping the three HW02 features to EShop, and preparing the HW04 submission structure. For FR-02, Codex drafted the data-driven script and fixtures, corrected a browser-cache assertion, invoked the Playwright CLI, and summarized the observed test results. The HTML reports were produced by Playwright from the recorded executions. Student review and the final disclosure are pending.

For FR-08, Codex mapped HW02 cases to Web checkout, generated Playwright tests and JSON fixtures, invoked the Playwright CLI, and documented the observed results. Playwright generated the HTML reports from the recorded browser executions. Student review remains pending.

For FR-13, Codex selected Dashboard cases, implemented the Playwright scripts and fixtures, corrected a synchronization issue, and ran the tests through the Playwright CLI. The HTML reports came from the browser executions. Student review remains pending.

## Signature

| Field | Value |
| --- | --- |
| Student name (printed): | LÊ QUỐC HUY |
| Student ID: | 23120272 |
| Class / Cohort: | 23-31 |
| Course: | CS423 / CSC13003 – Software Testing |
| Instructor: | Hồ Tuấn Thanh |
| Date: | |
| Signature: | |

## References

- Kharbach, M. (2026). AI Use Policy Templates for Higher Education. CC BY-NC-SA 4.0.
- ISTQB Foundation Level Syllabus (latest version).
- Hardman, P. (2025). A Post-AI Learning Taxonomy.
- Fuster Rabella, M. (2025). OECD Education Working Paper No. 338.
- Perkins, M., Roe, J., & Furze, L. (2025). AI Assessment Scale.
- Anthropic (2025). Building reliable AI test agents — engineering blog.
- DeepEval & Promptfoo documentation — testing frameworks for LLM systems.
