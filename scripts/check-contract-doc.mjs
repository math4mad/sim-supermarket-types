/**
 * scripts/check-contract-doc.mjs —— 契约副本一致性
 *
 * Coding Agent 只读 _composer/Contract.md，但它的源在根的 Contract.md。
 * 两份必须逐字节一致，否则实现方会照着过期条款施工。
 */

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = join(root, '..', '..', 'Contract.md');
const target = join(root, 'Contract.md');

let a;
let b;
try {
  [a, b] = await Promise.all([readFile(source), readFile(target)]);
} catch (error) {
  console.error(`✗ 读取 Contract.md 失败：${error.message}`);
  process.exit(1);
}

if (!a.equals(b)) {
  console.error('✗ _composer/Contract.md 与根 Contract.md 不一致');
  console.error('  请执行：npm run sync:contract');
  process.exit(1);
}

console.log('✓ 契约副本一致（根 Contract.md ↔ _composer/Contract.md）。');
