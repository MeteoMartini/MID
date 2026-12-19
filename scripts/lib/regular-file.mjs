// Bind validation and bounded reads to one non-following descriptor. Intended
// for local CI evidence, never a grant of artifact or release authority.
import { constants, openSync, fstatSync, readSync, closeSync } from 'node:fs';
import { open } from 'node:fs/promises';

const flags = constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
function validate(stat, max, expected, singleLink) {
  if (!Number.isSafeInteger(max) || max < 0 || !stat.isFile() || stat.size > max ||
      (singleLink && stat.nlink !== 1) || (expected &&
      ['dev', 'ino', 'size', 'mode', 'mtimeMs', 'ctimeMs'].some(k => stat[k] !== expected[k]))) {
    throw Error('MID_REGULAR_FILE_INVALID_OR_CHANGED');
  }
}
function finish(bytes, before, after, max, singleLink) {
  validate(after, max, before, singleLink);
  if (bytes.length !== before.size) throw Error('MID_REGULAR_FILE_CHANGED');
  return bytes;
}
export function readRegularFileSync(file, { max = 100000000, expected, singleLink = false } = {}) {
  const fd = openSync(file, flags);
  try {
    const before = fstatSync(fd);
    validate(before, max, expected, singleLink);
    const bytes = Buffer.alloc(before.size + 1);
    let length = 0, count;
    while (length < bytes.length && (count = readSync(fd, bytes, length, bytes.length - length, null))) length += count;
    return finish(bytes.subarray(0, length), before, fstatSync(fd), max, singleLink);
  } finally { closeSync(fd); }
}
export async function readRegularFile(file, { max = 100000000, expected, singleLink = false } = {}) {
  const handle = await open(file, flags);
  try {
    const before = await handle.stat();
    validate(before, max, expected, singleLink);
    const bytes = Buffer.alloc(before.size + 1);
    let length = 0;
    while (length < bytes.length) {
      const { bytesRead } = await handle.read(bytes, length, bytes.length - length, null);
      if (!bytesRead) break;
      length += bytesRead;
    }
    return finish(bytes.subarray(0, length), before, await handle.stat(), max, singleLink);
  } finally { await handle.close(); }
}
