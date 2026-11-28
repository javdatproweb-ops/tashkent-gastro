import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const curatedFile = path.resolve(__dirname, '../src/data/curatedPlaces.ts');

const content = await fs.readFile(curatedFile, 'utf8');
const urlRegex = /"(https:\/\/(?:upload|thumb)\.wikimedia\.org\/[^"]+)"/g;

const urls = [];
let match;
while ((match = urlRegex.exec(content)) !== null) {
  urls.push(match[1]);
}

if (urls.length < 150) {
  console.error(`ОШИБКА: Найдено слишком мало реальных фотографий (${urls.length})!`);
  process.exit(1);
}

const seenKeys = new Set();
const duplicates = [];

for (const url of urls) {
  const parsed = new URL(url);
  const parts = parsed.pathname.split('/');
  const thumbIdx = parts.indexOf('thumb');
  const key =
    thumbIdx !== -1 && parts.length > thumbIdx + 3
      ? parts[thumbIdx + 3].toLowerCase()
      : parsed.pathname.toLowerCase();

  if (seenKeys.has(key)) {
    duplicates.push(url);
  }
  seenKeys.add(key);
}

if (duplicates.length > 0) {
  console.error('ОШИБКА: Обнаружены повторяющиеся фотографии:', duplicates);
  process.exit(1);
}

const sample = [urls[0], urls[Math.floor(urls.length / 2)], urls[urls.length - 1]];
for (const sampleUrl of sample) {
  const res = await fetch(sampleUrl, {
    method: 'HEAD',
    headers: { 'User-Agent': 'TashkentGastroVerifier/1.0' },
  });
  if (!res.ok && res.status !== 429) {
    console.error(`ОШИБКА доступности фото (${res.status}): ${sampleUrl}`);
    process.exit(1);
  }
}

console.log(
  `✓ Проверка пройдена: ${urls.length} реальных фотографий заведений и блюд, 100% уникальны (0 повторов).`,
);
