const store = require('./store');
const { UserError, cleanTitle, parseId, isRealDate } = require('./check');
const { formatLine } = require('./format');

function findTask(data, id) {
  const task = data.tasks.find(t => t.id === id);
  if (!task) throw new UserError(`Không có việc #${id}.`);
  return task;
}

function addTask(args) {
  const words = [...args];
  let due = null;
  const at = words.indexOf('--due');
  if (at !== -1) {
    due = words[at + 1];
    if (due === undefined) throw new UserError('Thiếu ngày sau --due (dạng YYYY-MM-DD).');
    if (!isRealDate(due)) throw new UserError(`Ngày hạn không hợp lệ: "${due}".`);
    words.splice(at, 2);
  }
  const title = cleanTitle(words.join(' '));
  const data = store.load();
  const task = { id: data.nextId, title, done: false, due };
  data.tasks.push(task);
  data.nextId += 1;
  store.save(data);
  return `Đã thêm #${task.id}: ${task.title}`;
}

function listTasks() {
  const data = store.load();
  if (data.tasks.length === 0) return 'Chưa có việc nào.';
  return [...data.tasks].sort((a, b) => a.id - b.id).map(formatLine).join('\n');
}

function markDone(idText) {
  const data = store.load();
  const task = findTask(data, parseId(idText));
  task.done = true;
  store.save(data);
  return `Đã xong #${task.id}: ${task.title}`;
}

function renameTask(idText, newTitle) {
  const id = parseId(idText);
  const title = cleanTitle(newTitle);
  const data = store.load();
  const task = findTask(data, id);
  task.title = title;
  store.save(data);
  return `Đã đổi tên #${task.id}: ${task.title}`;
}

function removeTask(idText) {
  const id = parseId(idText);
  const data = store.load();
  const index = data.tasks.findIndex(t => t.id === id);
  if (index === -1) throw new UserError(`Không tìm thấy việc #${id}.`);
  const [task] = data.tasks.splice(index, 1);
  store.save(data);
  return `Đã xóa #${task.id}: ${task.title}`;
}

function clearDone() {
  const data = store.load();
  const remaining = data.tasks.filter(t => !t.done);
  const removed = data.tasks.length - remaining.length;
  store.save({ ...data, tasks: remaining });
  return `Đã xóa ${removed} việc đã xong`;
}

module.exports = { addTask, listTasks, markDone, renameTask, removeTask, clearDone };
