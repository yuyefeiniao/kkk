import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const names = ['enemies', 'towers', 'progression', 'levels'];
const entries = await Promise.all(names.map(async (name) => {
  const raw = await readFile(path.join(root, 'data', `${name}.json`), 'utf8');
  return [name, JSON.parse(raw)];
}));
const config = Object.fromEntries(entries);
await mkdir(path.join(root, 'src', 'generated'), { recursive: true });
await writeFile(
  path.join(root, 'src', 'generated', 'config.js'),
  `export const CONFIG = ${JSON.stringify(config, null, 2)};\n`,
  'utf8'
);
console.log('Generated src/generated/config.js');
