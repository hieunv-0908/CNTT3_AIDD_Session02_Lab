const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, '..', 'todos.json');

function load() {
  if (!fs.existsSync(DATA_FILE)) return { nextId: 1, tasks: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

module.exports = { DATA_FILE, load, save };
