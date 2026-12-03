'use strict';

/**
 * «Сборка» учебного приложения: складывает всё нужное для запуска в dist/.
 * Настоящей компиляции у Node.js нет, поэтому шаг эмулирует артефакт сборки,
 * который затем публикуется в GitHub Actions.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

fs.cpSync(path.join(root, 'src'), path.join(dist, 'src'), { recursive: true });
fs.copyFileSync(path.join(root, 'package.json'), path.join(dist, 'package.json'));

const lockfile = path.join(root, 'package-lock.json');
if (fs.existsSync(lockfile)) {
  fs.copyFileSync(lockfile, path.join(dist, 'package-lock.json'));
}

const files = fs.readdirSync(dist, { recursive: true }).filter((entry) => fs.statSync(path.join(dist, entry)).isFile());
console.log(`Сборка готова: dist/ (${files.length} файлов)`);
for (const file of files.sort()) console.log(`  dist/${file}`);
