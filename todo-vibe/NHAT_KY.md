# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Họ tên: Nguyễn Văn Hiếu
- Lớp: CNTT3
- Bản Claude Code (`claude --version`): 2.1.150 (Claude Code)
- Chế độ đã dùng: Agent (Antigravity)
- Ngày làm: 2026-12-08

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng ở `todo.js` (đủ `add`, `list`, `done` đúng `HOP_DONG.md`) | `node ../starter/kiem_thu/chay.js 3` -> mục 0.1 đến 0.8 đều `ok` (`8/8` qua); `node todo.test.js` -> `8/8` pass | Giữ `todo.js` bản lần 0 |
| 1 | Không thấy chỗ hỏng ở lệnh `rename` | `node ../starter/kiem_thu/chay.js 3` -> mục 1.1 đến 1.4 đều `ok` (`4/4` qua); `node todo.test.js` -> `10/10` pass | Giữ phần cài đặt `rename` |
| 2 | Không thấy chỗ hỏng ở `--due` và hiển thị `(hạn YYYY-MM-DD)` theo múi giờ | `node ../starter/kiem_thu/chay.js 3` -> mục 2.1 đến 2.7 đều `ok` (`7/7` qua); `node todo.test.js` -> `12/12` pass | Giữ phần cài đặt `--due` |
| 3 | Không thấy chỗ hỏng ở `delete`; phát hiện `todo.test.js` dùng `require('node:test')` không nằm trong `module.builtinModules` và thiếu mốc commit `Lần 0` | `node ../starter/kiem_thu/chay.js 3` -> `# tests 25 # pass 25 # fail 0`; `node ../kiem_tra.mjs todo-vibe` báo `Thấy: node:test` và thiếu commit `Lần 0` | Sửa `todo.test.js` bỏ `require('node:test')` và tách đủ 4 commit `Lần 0` đến `Lần 3` |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | `?? todo.js`, `?? todo.test.js` | 8 / 8 (`chay.js` lần 0); 8 / 8 (`todo.test.js`) | 8 / 8 (`chay.js` lần 0) | 1 | 0 |
| 1 | `M todo.js`, `M todo.test.js` | 4 / 4 (`chay.js` lần 1); 10 / 10 (`todo.test.js`) | 4 / 4 (`chay.js` lần 1) | 1 | 0 |
| 2 | `M todo.js`, `M todo.test.js` | 7 / 7 (`chay.js` lần 2); 12 / 12 (`todo.test.js`) | 7 / 7 (`chay.js` lần 2) | 1 | 0 |
| 3 | `M todo.js`, `M todo.test.js`, `M NHAT_KY.md` | 25 / 25 (`chay.js 3`); 14 / 14 (`todo.test.js`) | 25 / 25 (`chay.js 3`); 14 / 14 (`todo.test.js`) | 1 | 0 |
