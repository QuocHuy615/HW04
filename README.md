# HW04 — Automation Testing cho EShop

**Sinh viên** Lê Quốc Huy (23120272) · **Lớp** 23-31

Bài làm HW04 kiểm thử FR-02, FR-08 và FR-13 trên ba trình duyệt với Playwright và Playwright HTML Reporter. [Cách tái chạy](tests/README.md).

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
| `specs/` | Đề HW04 và mẫu AI Audit trong thư mục làm bài cục bộ |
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
| FR-13 | 18 | 18 | 8 | 10 | 3 | 1 |
| **Tổng (3 chức năng)** | **48** | **48** | **28** | **20** | **9** | **7** |

Bảng đếm theo ID ca. Kết quả theo ID giống nhau trên Chromium, Firefox và WebKit. Tính theo ca × trình duyệt, có 144 lượt thực thi, gồm 84 Passed và 60 Failed. [Ma trận và báo cáo HTML](reports/main-report.md#5-kết-quả-chạy-đa-trình-duyệt).

- **Repo GitHub công khai** [QuocHuy615/HW04](https://github.com/QuocHuy615/HW04)
- **GitHub Issues** [7 lỗi đã xác minh](https://github.com/QuocHuy615/HW04/issues)
- **YouTube demo** [FR-13 — Dashboard](https://youtu.be/Qfi4px0vbLg)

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

- [x] Mỗi FR có ít nhất 12 ca tự động hóa, dùng dữ liệu JSON/CSV riêng và thể hiện ít nhất 3 mẫu assertion.
- [x] Đủ 9 báo cáo HTML cho 3 FR × 3 trình duyệt. Mỗi báo cáo hiển thị `Run by: 23120272` và dấu thời gian ISO của lượt chạy.
- [ ] Xuất `reports/main-report.pdf`, `reports/ai-audit.pdf` và `reports/ai-critique.pdf`, nộp cùng các bản Markdown tương ứng. AI Critique viết thành một đoạn 200–300 từ.
- [x] Repo GitHub công khai có script, dữ liệu, báo cáo HTML và ít nhất 8 commit có sửa tệp script kiểm thử. Đính kèm commit log dạng văn bản.
- [x] Bảy lỗi đã xác minh được ghi vào báo cáo Markdown và GitHub Issues kèm ảnh.
- [ ] Video YouTube Unlisted dài ít nhất 5 phút, tự thuyết minh tiếng Việt, có chạy đa trình duyệt, xem HTML, giải thích ít nhất một sửa đổi script và xác minh tác giả bằng face-cam hoặc `whoami` và `hostname`.
- [ ] Đóng gói `23120272_HW04_AI_Automation_<điểm-3-chữ-số>.zip` và nộp Moodle theo hạn trên đường dẫn nộp bài.
