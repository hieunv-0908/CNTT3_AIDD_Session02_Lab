'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

class AppError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AppError';
  }
}

function loadStore() {
  let raw;
  try {
    raw = fs.readFileSync(DATA_FILE, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return { nextId: 1, todos: [] };
    }
    throw new AppError(`Không thể đọc tệp dữ liệu: ${err.message}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError('Tệp dữ liệu todos.json không hợp lệ.');
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.todos) ||
    !Number.isInteger(parsed.nextId) ||
    parsed.nextId < 1
  ) {
    throw new AppError('Cấu trúc dữ liệu todos.json không hợp lệ.');
  }

  return parsed;
}

function saveStore(store) {
  const content = JSON.stringify(store, null, 2) + '\n';
  fs.writeFileSync(DATA_FILE, content, 'utf8');
}

function handleAdd(args) {
  const title = args.slice(1).join(' ').trim();
  if (!title) {
    throw new AppError('Tên việc không được rỗng.');
  }

  const store = loadStore();
  const maxExistingId = store.todos.reduce(
    (maxId, item) => (Number.isInteger(item.id) && item.id > maxId ? item.id : maxId),
    0
  );
  const id = Math.max(store.nextId, maxExistingId + 1);

  store.todos.push({
    id,
    title,
    done: false,
  });
  store.nextId = id + 1;

  saveStore(store);
  console.log(`Đã thêm #${id}: ${title}`);
}

function handleList(args) {
  if (args.length > 1) {
    throw new AppError('Lệnh list không nhận thêm tham số.');
  }

  const store = loadStore();
  if (store.todos.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }

  const sorted = [...store.todos].sort((a, b) => a.id - b.id);
  for (const item of sorted) {
    const mark = item.done ? '[x]' : '[ ]';
    console.log(`#${item.id} ${mark} ${item.title}`);
  }
}

function handleDone(args) {
  if (args.length < 2) {
    throw new AppError('Thiếu số của việc cần đánh dấu xong.');
  }
  if (args.length > 2) {
    throw new AppError('Lệnh done chỉ nhận một số của việc.');
  }

  const idToken = args[1];
  if (!/^[1-9]\d*$/.test(idToken)) {
    throw new AppError(`Số việc không hợp lệ: ${idToken}`);
  }

  const id = Number(idToken);
  if (!Number.isSafeInteger(id)) {
    throw new AppError(`Số việc quá lớn: ${idToken}`);
  }

  const store = loadStore();
  const target = store.todos.find((item) => item.id === id);
  if (!target) {
    throw new AppError(`Không tìm thấy việc #${id}.`);
  }

  if (!target.done) {
    target.done = true;
    saveStore(store);
  }
  console.log(`Đã xong #${target.id}: ${target.title}`);
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    throw new AppError('Thiếu lệnh. Dùng: add "<tên việc>", list, hoặc done <số>.');
  }

  switch (command) {
    case 'add':
      handleAdd(args);
      break;
    case 'list':
      handleList(args);
      break;
    case 'done':
      handleDone(args);
      break;
    default:
      throw new AppError(`Lệnh không hợp lệ: ${command}`);
  }
}

try {
  main();
} catch (err) {
  const message = err instanceof AppError ? err.message : `Lỗi hệ thống: ${err.message}`;
  const singleLine = String(message).replace(/[\r\n]+/g, ' ').trim();
  console.error(singleLine);
  process.exit(1);
}

