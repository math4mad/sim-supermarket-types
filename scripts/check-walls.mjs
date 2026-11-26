/**
 * scripts/check-walls.mjs —— 单向墙的机械检查
 *
 * 墙的穿透往往不发生在数据结构上，而发生在某次「顺手 import」。
 * 这个脚本扫描 packages 下各包的 src，按 @sim 包间 import 的白名单判定越界。
 */

import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const packagesDir = join(root, 'packages');

/** 每个包允许依赖的 @sim 包（白名单，越界即失败）。 */
const ALLOWED = {
  contracts: [],
  dataworld: ['contracts'],
  catalog: ['contracts'],
  commerce: ['contracts', 'catalog'],
  world: ['contracts', 'catalog', 'commerce'],
  agents: ['contracts', 'world'],
  view: ['contracts', 'catalog'],
  vision: ['contracts'],
  analytics: ['contracts', 'commerce'],
  schemas: ['contracts', 'dataworld', 'world'],
};

async function listTsFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listTsFiles(full)));
    else if (entry.isFile() && entry.name.endsWith('.ts')) out.push(full);
  }
  return out;
}

const importRe = /from\s+['"]@sim\/([A-Za-z0-9_-]+)['"]/g;
const violations = [];
let fileCount = 0;
let importCount = 0;

const pkgNames = (await readdir(packagesDir, { withFileTypes: true }))
  .filter((e) => e.isDirectory())
  .map((e) => e.name);

for (const pkg of pkgNames) {
  const allowed = ALLOWED[pkg];
  if (!allowed) {
    violations.push(`未登记的包：@sim/${pkg}`);
    continue;
  }
  const srcDir = join(packagesDir, pkg, 'src');
  let files = [];
  try {
    files = await listTsFiles(srcDir);
  } catch {
    continue;
  }
  for (const file of files) {
    fileCount++;
    const text = await readFile(file, 'utf8');
    for (const match of text.matchAll(importRe)) {
      importCount++;
      const target = match[1];
      if (!allowed.includes(target)) {
        violations.push(
          `${relative(root, file)}: @sim/${pkg} 不允许 import @sim/${target}`,
        );
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`✗ 墙检查失败：${violations.length} 处越界`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log(`✓ 墙检查通过：${fileCount} 个文件，${importCount} 条包间 import，0 处越界。`);
