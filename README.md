# HW04 — Automation Testing cho EShop

**Sinh viên** Lê Quốc Huy (23120272) · **Lớp** 23-31

Khung bài làm dựa trên [đề HW04](specs/2026.HW04.Automation%20Testing_En.pdf). FR-02 và FR-08 đã được chạy trên ba trình duyệt với Playwright và Playwright HTML Reporter. [Cách tái chạy](tests/README.md).

## Phạm vi kiểm thử

Ba chức năng lấy từ bảng phạm vi trong `D:\Testing\HW02\README.md` theo §5 của đề. Cần xác nhận bộ ba với nhóm.

| Pool | Chức năng | Điểm vào EShop | Số ca tự động tối thiểu |
| --- | --- | --- | ---: |
| A | FR-02 — Đăng nhập và khóa tài khoản | Frontend Web `/login`, cổng `5173` | 12 |
| B | FR-08 — Thanh toán | Frontend Web `/cart` → `/checkout`, cổng `5173` | 12 |
| C | FR-13 — Dashboard | Web Admin `/` → Dashboard sau đăng nhập, cổng `5174` | 12 |

SUT cục bộ ở `D:\Testing\eshop-sut`. Backend dùng cổng `3000`. Đặc tả FR nằm trong `README.md` của SUT và hướng dẫn cài đặt nằm trong `setup_guide.md`.

## Cấu trúc bài

| Đường dẫn | Nội dung |
| --- | --- |
| [specs/](specs/) | Đề HW04 |
| [tests/](tests/) | Vị trí script Playwright theo FR và quy ước ánh xạ ca HW02 |
| [test-data/](test-data/) | Ba tệp dữ liệu JSON riêng theo FR |
| [reports/main-report.md](reports/main-report.md) | Báo cáo chính, quá trình làm bài, kết quả chạy và rà soát script AI |
| [reports/ai-audit.md](reports/ai-audit.md) | Phụ lục AI Audit theo mẫu HW06 |
| [reports/ai-critique.md](reports/ai-critique.md) | AI Critique theo mẫu HW06 |
| [reports/bug-report.md](reports/bug-report.md) | Mẫu ghi lỗi đã xác minh và liên kết GitHub Issue |
| [reports/git-commit-log.txt](reports/git-commit-log.txt) | Vị trí cập nhật lịch sử commit thay đổi script kiểm thử |
| [evidence/](evidence/) | Báo cáo HTML theo FR và trình duyệt, cùng ảnh lỗi |
| [agent-skill/](agent-skill/) | Vị trí Agent Skill và video demo dành cho mục 10 điểm |

## Tổng hợp kiểm thử

| Chức năng | Ca đã tự động hóa | Ca đã chạy | Passed | Failed | Lượt chạy trình duyệt | Lỗi đã xác minh |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FR-02 | 16 | 16 | 10 | 6 | 3 | 3 |
| FR-08 | 14 | 14 | 10 | 4 | 3 | 3 |
| FR-13 | — | — | — | — | — | — |
| **Tổng hiện tại (2/3 chức năng)** | **30** | **30** | **20** | **10** | **6** | **6** |

Bảng đếm theo ID ca. Với từng chức năng đã chạy, kết quả theo ID giống nhau trên Chromium, Firefox và WebKit. Tính theo ca × trình duyệt, có 90 lượt thực thi, gồm 60 Passed và 30 Failed. [Ma trận và báo cáo HTML](reports/main-report.md#5-kết-quả-chạy-đa-trình-duyệt).

- **Repo GitHub công khai** [Điền URL khi có repo]
- **YouTube demo (Unlisted)** [Điền URL sau khi quay]

## Bảng tự đánh giá

| No. | Criteria | Grade | Self-Assessed Grade |
| --- | --- | ---: | ---: |
| 1 | Task 1 - Feature A | 25 | |
| 1 | Task 1 - Feature B | 25 | |
| 1 | Task 1 - Feature C | 25 | |
| 2 | Task 2 — Demo video | 15 | |
| 3 | Agent Skills | 10 | |
| | **Total** | **100** | |

## Kiểm tra trước khi nộp

- [ ] Mỗi FR có ít nhất 12 ca tự động hóa, dùng dữ liệu JSON/CSV riêng và thể hiện ít nhất 3 mẫu assertion.
- [ ] Đủ 9 báo cáo HTML cho 3 FR × 3 trình duyệt. Mỗi báo cáo hiển thị `Run by: 23120272` và dấu thời gian ISO của lượt chạy.
- [ ] Xuất `reports/main-report.pdf`, `reports/ai-audit.pdf` và `reports/ai-critique.pdf`, nộp cùng các bản Markdown tương ứng. AI Critique viết thành một đoạn 200–300 từ.
- [ ] Repo GitHub công khai có script, dữ liệu, báo cáo HTML và ít nhất 8 commit có sửa tệp script kiểm thử. Đính kèm commit log dạng văn bản.
- [ ] Mỗi lỗi đã xác minh (nếu có) được ghi vào báo cáo Markdown và GitHub Issue kèm ảnh.
- [ ] Video YouTube Unlisted dài ít nhất 5 phút, tự thuyết minh tiếng Việt, có chạy đa trình duyệt, xem HTML, giải thích ít nhất một sửa đổi script và xác minh tác giả bằng face-cam hoặc `whoami` và `hostname`.
- [ ] Đóng gói `23120272_HW04_AI_Automation_<điểm-3-chữ-số>.zip` và nộp Moodle theo hạn trên đường dẫn nộp bài.
