/**
 * scripts/sync-contract.mjs —— 唯一源 → 交付副本
 *
 * 根的 Contract.md 是 Workshop 维护的唯一源；_composer/Contract.md 是给
 * Coding Agent 的只读交付副本。只允许单向同步，避免两份各改各的。
 */

import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = join(root, '..', '..', 'Contract.md');
const target = join(root, 'Contract.md');

await copyFile(source, target);
console.log('✓ 已同步：../../Contract.md → _composer/Contract.md');
