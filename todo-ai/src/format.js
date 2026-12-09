function formatLine(task) {
  const box = task.done ? '[x]' : '[ ]';
  const due = task.due ? ` (hạn ${task.due})` : '';
  return `#${task.id} ${box} ${task.title}${due}`;
}

module.exports = { formatLine };
