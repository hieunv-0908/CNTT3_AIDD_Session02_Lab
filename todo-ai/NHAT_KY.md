# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- Họ tên: Nguyễn Văn Hiếu
- Lớp: CNTT3
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show HEAD~1 -- todo.js`: chỉ đổi chữ trong chuỗi; `node todo.js abc` in câu hướng dẫn có `delete` và `clear` |
| `todo.js` dòng 11–12 (`commands`) | Giữ | Ánh xạ đúng lệnh `delete` tới `tasks.removeTask(args[0])` và `clear` tới `tasks.clearDone()`, giữ nguyên 4 lệnh cũ | `git show HEAD~1 -- todo.js`: chỉ thêm 2 khóa mới trong đối tượng `commands` |
| `src/tasks.js` dòng 71 (`module.exports`) | Giữ | Xuất thêm đúng hai hàm `removeTask` và `clearDone`, giữ nguyên các hàm đã duyệt ở commit trước | `git show HEAD~1 -- src/tasks.js`: `module.exports` xuất đủ 6 hàm theo đúng yêu cầu |
| `src/store.js` dòng 4–5 (`DATA_FILE`) | Sửa | Đổi đường dẫn tuyệt đối sang `'todos.json'` tương đối làm sai vị trí lưu tệp khi gọi từ thư mục khác; khôi phục về `path.join(__dirname, '..', 'todos.json')` | `node ../chay_test.js` trước sửa báo `not ok 8 - 0.8`; khôi phục bằng `git restore --source=HEAD~2 src/store.js` |
| `src/tasks.js` dòng 1 (`require('node:fs')`) | Loại bỏ | Thừa `require('node:fs')` vì `tasks.js` chỉ đọc/ghi dữ liệu thông qua module `./store` | `git show HEAD~1 -- src/tasks.js`: dòng 1 thêm `const fs = require('node:fs');` không dùng tới |
| `src/tasks.js` dòng 55–61 (`removeTask`) | Sửa | Dùng `Number(idText)` và không kiểm tra `index === -1` nên `splice(-1, 1)` xóa nhầm việc cuối khi thiếu số hoặc sai ID; sửa dùng `parseId(idText)` và báo `UserError` khi `index === -1` | `node todo.js delete 9` trước sửa trả mã thoát 0 và in `Đã xóa #3: In tài liệu` (`not ok 21, 22, 23`) |
| `src/tasks.js` dòng 63–69 (`clearDone`) | Sửa | Gọi `fs.writeJsonSync` không tồn tại trong module `fs` chuẩn của Node.js; thay bằng `store.save({ ...data, tasks: remaining })` | `node todo.js clear` trước sửa trả mã thoát 1, báo `TypeError: fs.writeJsonSync is not a function` (`not ok 26, 27, 28`) |
