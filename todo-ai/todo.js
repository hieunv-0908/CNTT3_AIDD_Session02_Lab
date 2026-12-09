const tasks = require('./src/tasks');
const { UserError } = require('./src/check');

const USAGE = 'Cách dùng: node todo.js add "<tên việc>" [--due YYYY-MM-DD] | list | done <số> | rename <số> "<tên mới>" | delete <số> | clear';

const commands = {
  add: args => tasks.addTask(args),
  list: () => tasks.listTasks(),
  done: args => tasks.markDone(args[0]),
  rename: args => tasks.renameTask(args[0], args.slice(1).join(' ')),
  delete: args => tasks.removeTask(args[0]),
  clear: () => tasks.clearDone(),
};

function main(argv) {
  const [command, ...args] = argv;
  const run = commands[command];
  if (!run) throw new UserError(USAGE);
  console.log(run(args));
}

try {
  main(process.argv.slice(2));
} catch (err) {
  if (!(err instanceof UserError)) throw err;
  console.error(err.message);
  process.exitCode = 1;
}
