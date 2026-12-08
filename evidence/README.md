# Bằng chứng thực thi HW04

Mỗi ô trong ma trận là thư mục dự kiến chứa một báo cáo Playwright HTML hoàn chỉnh. Giữ các tệp đính kèm cùng thư mục với `index.html`.

| FR | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| FR-02 | `html/fr-02/chromium/` | `html/fr-02/firefox/` | `html/fr-02/webkit/` |
| FR-08 | `html/fr-08/chromium/` | `html/fr-08/firefox/` | `html/fr-08/webkit/` |
| FR-13 | `html/fr-13/chromium/` | `html/fr-13/firefox/` | `html/fr-13/webkit/` |

Runner FR-02 tạo một thư mục con theo thời điểm ISO của mỗi lượt chạy. Báo cáo HTML có `Run by: 23120272`, thời điểm chạy và metadata nhận diện công cụ thực thi. Lưu ảnh lỗi đã xác minh trong `bugs/` và dẫn lại ảnh từ báo cáo Markdown và GitHub Issue. Khi thử lại, giữ đường dẫn đến đúng lượt chạy được trích dẫn trong báo cáo chính.
