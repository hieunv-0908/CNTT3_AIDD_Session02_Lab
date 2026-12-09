# Hợp đồng app Todo dòng lệnh

App ghi việc cần làm của nhóm chị Linh, chạy trong terminal. Bộ test của buổi gọi app đúng như tệp này mô tả.

## Môi trường

- Node 22, JavaScript. Chỉ dùng mô-đun có sẵn của Node, không cài gói npm.
- Tệp chạy chính: `todo.js`, nằm ở thư mục gốc của dự án.

## Cách gọi

```text
node todo.js <lệnh> [tham số]
```

| Lệnh | Việc | In ra khi làm được |
|---|---|---|
| `add "<tên việc>"` | Thêm một việc chưa xong | `Đã thêm #<số>: <tên việc>` |
| `list` | In mọi việc, số nhỏ trước | Mỗi việc một dòng, theo mẫu dưới |
| `done <số>` | Đánh dấu việc đã xong | `Đã xong #<số>: <tên việc>` |

## Dòng của một việc khi `list`

```text
#<số> [ ] <tên việc>
#<số> [x] <tên việc>
```

`[ ]` là chưa xong, `[x]` là đã xong. Ví dụ:

```text
#1 [ ] Đặt phòng họp
#2 [x] Gửi lịch demo cho khách
```

Chưa có việc nào thì in `Chưa có việc nào.`

## Số của việc

Việc đầu tiên mang số 1, việc sau mang số lớn hơn. Mỗi việc giữ số của mình: số không đổi và không được dùng lại cho việc khác.

## Tên việc

Tên việc không được rỗng.

## Dữ liệu

Lưu trong tệp `todos.json` nằm cùng thư mục với `todo.js`. Chạy lệnh từ thư mục nào cũng đọc và ghi đúng tệp đó.

## Khi lệnh không làm được

In một dòng nêu lý do, kết thúc với mã thoát 1 và giữ nguyên dữ liệu.
