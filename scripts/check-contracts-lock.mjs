/**
 * scripts/check-contracts-lock.mjs —— 契约锁
 *
 * 目的：类型设计与实现解耦后，实现方仍可能为了「让代码跑通」而改契约。
 * 这个脚本对 packages/contracts/src 下每个文件取 sha256，与 contracts.lock.json 比对。
 *
 *   npm run check:contracts   校验（默认）
 *   npm run lock:contracts    在 workshop 中显式更新锁
 */

import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const contractsDir = join(root, 'packages', 'contracts', 'src');
const lockPath = join(root, 'contracts.lock.json');
const shouldWrite = process.argv.includes('--write');

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.isFile() && entry.name.endsWith('.ts')) out.push(full);
  }
  return out;
}

const files = (await walk(contractsDir)).sort();
const manifest = {};
for (const file of files) {
  const buf = await readFile(file);
  manifest[relative(root, file)] = createHash('sha256').update(buf).digest('hex');
}

if (shouldWrite) {
  await writeFile(lockPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`✓ 契约锁已更新：${files.length} 个文件 → contracts.lock.json`);
  process.exit(0);
}

let lock;
try {
  lock = JSON.parse(await readFile(lockPath, 'utf8'));
} catch {
  console.error('✗ 找不到 contracts.lock.json，请先执行：npm run lock:contracts');
  process.exit(1);
}

const changed = [];
const added = [];
const removed = [];
for (const [file, hash] of Object.entries(manifest)) {
  if (!(file in lock)) added.push(file);
  else if (lock[file] !== hash) changed.push(file);
}
for (const file of Object.keys(lock)) {
  if (!(file in manifest)) removed.push(file);
}

if (changed.length + added.length + removed.length === 0) {
  console.log(`✓ 契约锁通过：${files.length} 个契约文件未被修改。`);
  process.exit(0);
}

console.error('✗ 检测到 packages/contracts 被改动（契约应为只读）');
for (const f of changed) console.error(`  - 已修改：${f}`);
for (const f of added) console.error(`  - 新增：${f}`);
for (const f of removed) console.error(`  - 删除：${f}`);
console.error('');
console.error('如果你是实现方：请撤销改动，并在 reports/ 下写类型缺陷报告。');
console.error('如果你在 workshop 中：确认改动后用 npm run lock:contracts 显式更新锁。');
process.exit(1);
