# Kịch bản quay Agent Skill — Kiểm chứng FR-13 Dashboard

**Thời lượng gợi ý: khoảng 5 phút rưỡi.** Video này tập trung vào cách dùng skill. Quay từ lúc gọi skill trong Codex đến lúc mở đầu ra của một lượt thực thi thật. FR-13 có sẵn 18 ca, nên phần demo minh họa nhánh rà soát và kiểm chứng của workflow.

## Chuẩn bị

- Mở workspace `D:\Testing\HW04` trong Codex. Mở sẵn [SKILL.md](../.agents/skills/eshop-playwright-workflow/SKILL.md), [JSON FR-13](../test-data/fr-13-dashboard.json) và mục FR-13 trong HW02 tại `D:\Testing\HW02\MainReport.md`.
- Kiểm tra EShop và ba trình duyệt Playwright đã sẵn sàng. Giải phóng cổng `3000` và cổng `5174` cho runner nếu có server dùng các cổng đó. [Hướng dẫn chạy FR-13](../tests/README.md#chạy-fr-13).
- Giữ nguyên mã sinh viên và giờ thực thi trên báo cáo. Nếu kết quả mới khác số trong kịch bản, đọc kết quả đang hiển thị và xác minh nguyên nhân trước khi chốt video.

## 1. Giới thiệu skill

**00:00–00:35 · Codex → `SKILL.md`**

Mở workspace HW04. Hiện tên `$eshop-playwright-workflow` và chỉ hai nhánh **Thêm hoặc sửa ca** và **Kiểm chứng bộ ca đã có**.

**Nói**

> Em là Lê Quốc Huy, mã số sinh viên 23120272. Trong video này, em trình bày cách dùng skill EShop Playwright Workflow. Skill hướng dẫn chọn ca từ HW02, giữ dữ liệu riêng và kiểm chứng theo từng trình duyệt. Em dùng nhánh kiểm chứng vì FR-13 Dashboard đã có bộ ca Playwright.

## 2. Chỉ đầu vào rồi gọi skill

**00:35–01:35 · HW02 → JSON → chat Codex**

1. Chỉ mục 6.4 của HW02 và tìm `C-FR13-DT-011` trong JSON. Trỏ vào cùng một ID ở hai tệp.
2. Trong chat Codex mở tại HW04, gõ `$eshop-playwright-workflow` và chọn skill nếu hiện trong menu. Khi cần, nhắc đường dẫn `.agents/skills/eshop-playwright-workflow/SKILL.md` trong yêu cầu để Codex mở đúng tệp. [Cách Codex tải skill](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills).
3. Gửi prompt dưới đây và giữ cảnh Codex đọc đầu vào hoặc bắt đầu chạy.

```text
Dùng $eshop-playwright-workflow để kiểm chứng toàn bộ FR-13 Dashboard của HW04.
Đọc ca nguồn ở D:/Testing/HW02/MainReport.md và dữ liệu test-data/fr-13-dashboard.json. Dùng MSSV 23120272.
Kiểm tra truy vết các ID và dùng bộ Playwright trong tests/fr-13-dashboard.spec.js. Ghi mốc bắt đầu UTC rồi chạy đủ Chromium, Firefox và WebKit ở chế độ --smoke.
Sau khi chạy xong, dùng verify_run.py của skill để đối soát đúng lượt chạy. Xuất một ma trận Markdown mới trong test-results/skill-demo và dẫn tới 3 báo cáo HTML. Đọc ca DT-011 để giải thích một lỗi quan sát được.
```

**Nói**

> Em gửi yêu cầu để Codex áp dụng skill lên toàn bộ FR-13. Em chỉ rõ đặc tả ca nguồn, file dữ liệu và mã sinh viên. Kết quả em cần là một bảng thể hiện cùng các ID đã được thực thi trên ba trình duyệt và có link về từng HTML.

## 3. Theo dõi lượt chạy thật

**01:35–02:55 · Codex và terminal**

1. Giữ đoạn Codex đối chiếu ID và gọi lệnh chạy. Chỉ các đoạn log xuất hiện **Chromium**, **Firefox** và **WebKit**.
2. Nếu runner còn đang chạy, mở lại JSON và chỉ `orderSets.mixed`. Khi đủ ba lượt, quay lại log và chỉ các con số trên màn hình.
3. Chờ Codex gọi `verify_run.py` và in đường dẫn tệp Markdown mới. Nếu chạy lại một phần, dùng một mốc UTC mới trước bộ ba để tránh trộn kết quả.

**Nói**

> Skill ghi một mốc thời gian trước khi chạy. Runner dùng bản sao Web Admin và database thử cho mỗi trình duyệt. Sau đó công cụ đối chiếu dùng mốc này để lấy đúng ba HTML của lượt hiện tại, thay vì chọn báo cáo có sẵn theo tên chức năng.
>
> Công cụ đọc ID trong bảng HW02 và JSON dữ liệu, rồi so với ID thực tế trong kết quả Playwright. Nó cũng kiểm tra tên trình duyệt, mã sinh viên và dấu thời gian trong HTML. Thiếu kết quả của một trình duyệt thì công cụ báo bộ bằng chứng chưa đầy đủ.

## 4. Mở đầu ra và kiểm chứng DT-011

**02:55–04:45 · Ma trận Markdown → báo cáo HTML**

1. Mở tệp Markdown theo đường dẫn Codex vừa in. Chỉ dòng **Traceability** và ba dòng **chromium**, **firefox**, **webkit**. Lượt đã kiểm chứng có 18 ca trên mỗi trình duyệt, 8 Pass và 10 Fail.
2. Trong bảng theo ca, tìm `C-FR13-DT-011`. Mở link **Open** của Chromium. Nếu trình xem Markdown chặn link tệp, mở `index.html` theo đường dẫn được in ra từ runner.
3. Trên HTML, chỉ **Run by: 23120272** và dấu thời gian ISO. Tìm `C-FR13-DT-011` trong **Search tests**, bấm tên ca và cuộn đến khung **Chênh lệch doanh thu do thay đổi đơn**. Chỉ **Expected `600000`** và **Received `1200000`**.
4. Chuyển sang link HTML của Firefox và WebKit, chỉ tên **Project** và tổng số ca. Sau đó quay lại bảng tổng hợp.

**Nói**

> Đây là bảng do công cụ của skill tạo từ lượt vừa chạy. Mỗi dòng cho biết trình duyệt, thời điểm, số ca đạt hoặc không đạt và báo cáo gốc. Bảng bên dưới giữ kết quả của từng ID, nên em mở được ngay bằng chứng tương ứng với DT-011.
>
> Ở ca này, đơn vừa hoàn thành chỉ phải tăng doanh thu thêm 600.000 đồng. Dashboard lại tăng 1.200.000 đồng. Em dùng số từ assertion và dữ liệu đơn đã đối chiếu để xác nhận lỗi. Bảng của skill giúp tìm bằng chứng và so sánh ba trình duyệt, còn việc kết luận lỗi dựa vào chi tiết ca kiểm thử.

## 5. Kết luận

**04:45–05:30 · Ma trận → `SKILL.md`**

Quay lại đoạn workflow trong `SKILL.md`. Chỉ câu lệnh gọi tool và bảng vừa sinh. Kết thúc ghi hình sau khi người xem đã thấy prompt, một lượt chạy đầy đủ và tệp kết quả.

**Nói**

> Em đã dùng skill từ khâu chọn đầu vào, kiểm tra truy vết ca, chạy ba trình duyệt, đến mở ma trận và xem assertion cụ thể. Khi chuyển sang đăng nhập hoặc thanh toán, em có thể đổi FR và tệp dữ liệu trong yêu cầu, rồi giữ quy trình đối chiếu như cũ. Em cảm ơn thầy cô đã theo dõi.

Sau khi tải video Agent Skill lên YouTube, điền URL trong [README phần skill](README.md) và [mục Agent Skill của báo cáo chính](../reports/main-report.md#7-agent-skill).
