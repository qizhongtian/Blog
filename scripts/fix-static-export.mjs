/**
 * Next.js 16 在 Windows 上执行 `output: 'export'` 时，RSC payload 的路径分隔符
 * 会被错误地保留成反斜杠，导致产物里出现嵌套目录：
 *   out/posts/__next.posts/__PAGE__.txt
 * 而客户端路由预取的是扁平文件名：
 *   out/posts/__next.posts.__PAGE__.txt
 * 在 Linux / macOS（包括 GitHub Actions 的 ubuntu runner）上不会出现这个问题。
 *
 * 这个 postbuild 脚本把嵌套的 __next.* 目录扁平化，保证 Windows 本地构建的产物
 * 也能直接部署到任意静态托管；在 Linux 上运行时它是幂等的空操作。
 */
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'out');

if (!fs.existsSync(outDir)) {
  console.log('[fix-static-export] out/ not found, skipped');
  process.exit(0);
}

let moved = 0;

function collectFiles(dir, parts, acc) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, [...parts, entry.name], acc);
    } else {
      acc.push({ from: full, parts: [...parts, entry.name] });
    }
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);

    if (entry.name.startsWith('__next.')) {
      const files = [];
      collectFiles(full, [], files);
      for (const file of files) {
        const target = path.join(dir, [entry.name, ...file.parts].join('.'));
        if (path.resolve(file.from) !== path.resolve(target)) {
          if (fs.existsSync(target)) fs.rmSync(target, { force: true });
          fs.renameSync(file.from, target);
          moved += 1;
        }
      }
      fs.rmSync(full, { recursive: true, force: true });
    } else {
      walk(full);
    }
  }
}

walk(outDir);
console.log(`[fix-static-export] flattened ${moved} RSC payload file(s)`);
