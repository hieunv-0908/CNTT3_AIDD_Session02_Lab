class UserError extends Error {}

function cleanTitle(text) {
  const title = (text || '').trim();
  if (title === '') throw new UserError('Tên việc không được rỗng.');
  return title;
}

function parseId(text) {
  if (!/^\d+$/.test(text || '')) throw new UserError(`Số việc không hợp lệ: "${text || ''}".`);
  return Number(text);
}

function isRealDate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

module.exports = { UserError, cleanTitle, parseId, isRealDate };
