'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SOURCE_TODO_JS = path.join(__dirname, 'todo.js');

function runCli(todoScriptPath, args, cwd = path.dirname(todoScriptPath)) {
  const result = spawnSync(process.execPath, [todoScriptPath, ...args], {
    cwd,
    encoding: 'utf8',
  });
  return {
    status: result.status,
    stdout: result.stdout.replace(/\r\n/g, '\n'),
    stderr: result.stderr.replace(/\r\n/g, '\n'),
  };
}

const tests = [];
function it(name, fn) {
  tests.push({ name, fn });
}

let tmpDir;
let todoScript;
let dataFile;

function setup() {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-vibe-test-'));
  todoScript = path.join(tmpDir, 'todo.js');
  dataFile = path.join(tmpDir, 'todos.json');
  fs.copyFileSync(SOURCE_TODO_JS, todoScript);
}

function teardown() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

it('list khi chưa có việc nào thì in "Chưa có việc nào." và không tạo file rác', () => {
  const res = runCli(todoScript, ['list']);
  assert.equal(res.status, 0);
  assert.equal(res.stdout, 'Chưa có việc nào.\n');
  assert.equal(res.stderr, '');
  assert.equal(fs.existsSync(dataFile), false);
});

it('add thêm việc với số tăng dần bắt đầu từ 1 và list theo số nhỏ trước', () => {
  const r1 = runCli(todoScript, ['add', 'Đặt phòng họp']);
  assert.equal(r1.status, 0);
  assert.equal(r1.stdout, 'Đã thêm #1: Đặt phòng họp\n');

  const r2 = runCli(todoScript, ['add', 'Gửi lịch demo cho khách']);
  assert.equal(r2.status, 0);
  assert.equal(r2.stdout, 'Đã thêm #2: Gửi lịch demo cho khách\n');

  const listRes = runCli(todoScript, ['list']);
  assert.equal(listRes.status, 0);
  assert.equal(
    listRes.stdout,
    '#1 [ ] Đặt phòng họp\n#2 [ ] Gửi lịch demo cho khách\n'
  );
});

it('done đánh dấu việc đã xong và giữ nguyên số của việc', () => {
  runCli(todoScript, ['add', 'Đặt phòng họp']);
  runCli(todoScript, ['add', 'Gửi lịch demo cho khách']);

  const doneRes = runCli(todoScript, ['done', '2']);
  assert.equal(doneRes.status, 0);
  assert.equal(doneRes.stdout, 'Đã xong #2: Gửi lịch demo cho khách\n');

  const listRes = runCli(todoScript, ['list']);
  assert.equal(listRes.status, 0);
  assert.equal(
    listRes.stdout,
    '#1 [ ] Đặt phòng họp\n#2 [x] Gửi lịch demo cho khách\n'
  );
});

it('không dùng lại số cũ ngay cả khi danh sách chỉ còn số lớn hơn', () => {
  runCli(todoScript, ['add', 'Việc 1']);
  runCli(todoScript, ['add', 'Việc 2']);

  const store = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  store.todos = store.todos.filter((t) => t.id !== 2);
  fs.writeFileSync(dataFile, JSON.stringify(store, null, 2), 'utf8');

  const r3 = runCli(todoScript, ['add', 'Việc 3']);
  assert.equal(r3.status, 0);
  assert.equal(r3.stdout, 'Đã thêm #3: Việc 3\n');
});

it('chạy lệnh từ thư mục khác vẫn đọc và ghi đúng todos.json cùng thư mục với todo.js', () => {
  const otherCwd = os.tmpdir();
  const r1 = runCli(todoScript, ['add', 'Việc từ thư mục khác'], otherCwd);
  assert.equal(r1.status, 0);
  assert.equal(r1.stdout, 'Đã thêm #1: Việc từ thư mục khác\n');
  assert.equal(fs.existsSync(dataFile), true);
  assert.equal(fs.existsSync(path.join(otherCwd, 'todos.json')), false);

  const rList = runCli(todoScript, ['list'], otherCwd);
  assert.equal(rList.status, 0);
  assert.equal(rList.stdout, '#1 [ ] Việc từ thư mục khác\n');
});

it('từ chối tên việc rỗng hoặc chỉ có khoảng trắng, thoát mã 1 và giữ nguyên dữ liệu', () => {
  runCli(todoScript, ['add', 'Việc gốc']);
  const beforeData = fs.readFileSync(dataFile, 'utf8');

  for (const args of [['add'], ['add', ''], ['add', '   ']]) {
    const res = runCli(todoScript, args);
    assert.equal(res.status, 1);
    const outputLines = res.stderr.trim().split('\n');
    assert.equal(outputLines.length, 1);
    assert.ok(outputLines[0].length > 0);
    assert.equal(fs.readFileSync(dataFile, 'utf8'), beforeData);
  }
});

it('lỗi khi thiếu lệnh, sai lệnh, sai số hoặc không tìm thấy việc: in 1 dòng, thoát 1, giữ nguyên dữ liệu', () => {
  runCli(todoScript, ['add', 'Việc duy nhất']);
  const beforeData = fs.readFileSync(dataFile, 'utf8');

  const badInvocations = [
    [],
    ['unknown'],
    ['list', 'extra'],
    ['done'],
    ['done', '0'],
    ['done', '-1'],
    ['done', '1.5'],
    ['done', 'abc'],
    ['done', '1abc'],
    ['done', '99'],
    ['done', '1', 'extra'],
  ];

  for (const args of badInvocations) {
    const res = runCli(todoScript, args);
    assert.equal(res.status, 1, `Expected exit 1 for args: ${JSON.stringify(args)}`);
    const outputLines = res.stderr.trim().split('\n');
    assert.equal(outputLines.length, 1, `Expected 1 line for args: ${JSON.stringify(args)}`);
    assert.ok(outputLines[0].length > 0);
    assert.equal(fs.readFileSync(dataFile, 'utf8'), beforeData);
  }
});

it('báo lỗi 1 dòng, thoát mã 1 và giữ nguyên file nếu todos.json bị hỏng', () => {
  const corrupted = '{not valid json';
  fs.writeFileSync(dataFile, corrupted, 'utf8');

  const res = runCli(todoScript, ['list']);
  assert.equal(res.status, 1);
  assert.equal(res.stderr.trim().split('\n').length, 1);
  assert.equal(fs.readFileSync(dataFile, 'utf8'), corrupted);
});

it('rename đổi tên việc, giữ nguyên số và trạng thái xong/chưa xong', () => {
  runCli(todoScript, ['add', 'Đặt phòng họp']);
  runCli(todoScript, ['add', 'Gửi lịch demo']);
  runCli(todoScript, ['done', '2']);

  const r1 = runCli(todoScript, ['rename', '1', 'Đặt phòng họp tầng 3']);
  assert.equal(r1.status, 0);
  assert.equal(r1.stdout, 'Đã đổi tên #1: Đặt phòng họp tầng 3\n');

  const r2 = runCli(todoScript, ['rename', '2', 'Gửi lịch demo cho khách VIP']);
  assert.equal(r2.status, 0);
  assert.equal(r2.stdout, 'Đã đổi tên #2: Gửi lịch demo cho khách VIP\n');

  const listRes = runCli(todoScript, ['list']);
  assert.equal(listRes.status, 0);
  assert.equal(
    listRes.stdout,
    '#1 [ ] Đặt phòng họp tầng 3\n#2 [x] Gửi lịch demo cho khách VIP\n'
  );
});

it('rename lỗi khi thiếu tham số, số không hợp lệ, tên mới rỗng hoặc không tìm thấy việc: in 1 dòng, thoát 1, giữ nguyên dữ liệu', () => {
  runCli(todoScript, ['add', 'Việc gốc']);
  const beforeData = fs.readFileSync(dataFile, 'utf8');

  const badInvocations = [
    ['rename'],
    ['rename', '0', 'Tên mới'],
    ['rename', '-1', 'Tên mới'],
    ['rename', 'abc', 'Tên mới'],
    ['rename', '1abc', 'Tên mới'],
    ['rename', '1'],
    ['rename', '1', ''],
    ['rename', '1', '   '],
    ['rename', '99', 'Tên mới'],
  ];

  for (const args of badInvocations) {
    const res = runCli(todoScript, args);
    assert.equal(res.status, 1, `Expected exit 1 for args: ${JSON.stringify(args)}`);
    const outputLines = res.stderr.trim().split('\n');
    assert.equal(outputLines.length, 1, `Expected 1 line for args: ${JSON.stringify(args)}`);
    assert.ok(outputLines[0].length > 0);
    assert.equal(fs.readFileSync(dataFile, 'utf8'), beforeData);
  }
});

it('add hỗ trợ --due YYYY-MM-DD và list in (hạn YYYY-MM-DD) ở cuối dòng', () => {
  const r1 = runCli(todoScript, ['add', 'Đặt phòng họp', '--due', '2026-12-10']);
  assert.equal(r1.status, 0);
  assert.equal(r1.stdout, 'Đã thêm #1: Đặt phòng họp\n');

  const r2 = runCli(todoScript, ['add', 'Việc không có hạn']);
  assert.equal(r2.status, 0);
  assert.equal(r2.stdout, 'Đã thêm #2: Việc không có hạn\n');

  const r3 = runCli(todoScript, ['add', '--due', '2024-02-29', 'Kiểm tra năm nhuận']);
  assert.equal(r3.status, 0);
  assert.equal(r3.stdout, 'Đã thêm #3: Kiểm tra năm nhuận\n');

  runCli(todoScript, ['done', '1']);
  runCli(todoScript, ['rename', '1', 'Đặt phòng họp lớn']);

  const listRes = runCli(todoScript, ['list']);
  assert.equal(listRes.status, 0);
  assert.equal(
    listRes.stdout,
    '#1 [x] Đặt phòng họp lớn (hạn 2026-12-10)\n#2 [ ] Việc không có hạn\n#3 [ ] Kiểm tra năm nhuận (hạn 2024-02-29)\n'
  );
});

it('add --due lỗi khi thiếu ngày, sai định dạng, ngày không tồn tại, trùng --due hoặc rỗng tên: in 1 dòng, thoát 1, giữ nguyên dữ liệu', () => {
  runCli(todoScript, ['add', 'Việc gốc']);
  const beforeData = fs.readFileSync(dataFile, 'utf8');

  const badInvocations = [
    ['add', 'Việc A', '--due'],
    ['add', 'Việc A', '--due', ''],
    ['add', 'Việc A', '--due', '10-12-2026'],
    ['add', 'Việc A', '--due', '2026/12/10'],
    ['add', 'Việc A', '--due', '2026-13-01'],
    ['add', 'Việc A', '--due', '2026-02-29'],
    ['add', 'Việc A', '--due', '2026-04-31'],
    ['add', '--due', '2026-12-10'],
    ['add', '   ', '--due', '2026-12-10'],
    ['add', 'Việc A', '--due', '2026-12-10', '--due', '2026-12-11'],
  ];

  for (const args of badInvocations) {
    const res = runCli(todoScript, args);
    assert.equal(res.status, 1, `Expected exit 1 for args: ${JSON.stringify(args)}`);
    const outputLines = res.stderr.trim().split('\n');
    assert.equal(outputLines.length, 1, `Expected 1 line for args: ${JSON.stringify(args)}`);
    assert.ok(outputLines[0].length > 0);
    assert.equal(fs.readFileSync(dataFile, 'utf8'), beforeData);
  }
});

it('delete xóa việc, giữ nguyên số của việc còn lại và không dùng lại số đã xóa', () => {
  runCli(todoScript, ['add', 'Việc 1']);
  runCli(todoScript, ['add', 'Việc 2']);

  const del1 = runCli(todoScript, ['delete', '1']);
  assert.equal(del1.status, 0);
  assert.equal(del1.stdout, 'Đã xóa #1: Việc 1\n');

  const del2 = runCli(todoScript, ['delete', '2']);
  assert.equal(del2.status, 0);
  assert.equal(del2.stdout, 'Đã xóa #2: Việc 2\n');

  const emptyList = runCli(todoScript, ['list']);
  assert.equal(emptyList.status, 0);
  assert.equal(emptyList.stdout, 'Chưa có việc nào.\n');

  const add3 = runCli(todoScript, ['add', 'Việc 3']);
  assert.equal(add3.status, 0);
  assert.equal(add3.stdout, 'Đã thêm #3: Việc 3\n');

  const listRes = runCli(todoScript, ['list']);
  assert.equal(listRes.status, 0);
  assert.equal(listRes.stdout, '#3 [ ] Việc 3\n');
});

it('delete lỗi khi thiếu số, sai số, thừa tham số hoặc không tìm thấy việc: in 1 dòng, thoát 1, giữ nguyên dữ liệu', () => {
  runCli(todoScript, ['add', 'Việc gốc']);
  const beforeData = fs.readFileSync(dataFile, 'utf8');

  const badInvocations = [
    ['delete'],
    ['delete', '0'],
    ['delete', '-1'],
    ['delete', '1.5'],
    ['delete', 'abc'],
    ['delete', '1abc'],
    ['delete', '99'],
    ['delete', '1', 'extra'],
  ];

  for (const args of badInvocations) {
    const res = runCli(todoScript, args);
    assert.equal(res.status, 1, `Expected exit 1 for args: ${JSON.stringify(args)}`);
    const outputLines = res.stderr.trim().split('\n');
    assert.equal(outputLines.length, 1, `Expected 1 line for args: ${JSON.stringify(args)}`);
    assert.ok(outputLines[0].length > 0);
    assert.equal(fs.readFileSync(dataFile, 'utf8'), beforeData);
  }
});

let passed = 0;
let failed = 0;
for (let i = 0; i < tests.length; i += 1) {
  const { name, fn } = tests[i];
  setup();
  try {
    fn();
    passed += 1;
    console.log(`ok ${i + 1} - ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`not ok ${i + 1} - ${name}`);
    console.error(err);
  } finally {
    teardown();
  }
}

console.log(`# tests ${tests.length}`);
console.log(`# pass ${passed}`);
console.log(`# fail ${failed}`);
process.exit(failed === 0 ? 0 : 1);
