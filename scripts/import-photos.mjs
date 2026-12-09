// Import photos from a source folder into src/assets/photos.
// Usage: npm run photos -- <source-dir>
// Resizes to a 2560 px long edge, strips metadata (EXIF/GPS), and appends new
// entries to src/data/photos.json. Existing entries (alt text, captions, order) are kept.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const src = process.argv[2];
if (!src) {
  console.error('usage: npm run photos -- <source-dir>');
  process.exit(1);
}
const outDir = 'src/assets/photos';
const listFile = 'src/data/photos.json';
const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : [];
// Source files to never import (duplicates, near-duplicates, rejects).
const ignoreFile = 'src/data/photos-ignore.json';
const ignore = fs.existsSync(ignoreFile) ? JSON.parse(fs.readFileSync(ignoreFile, 'utf8')) : [];
const known = new Set([...list.map((p) => p.source), ...ignore]);

const slug = (s) =>
  s.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// "2018.09.01 Alsek - 20180906-DSC00010.jpg" -> { caption: "Alsek", year: 2018 }
function guess(name, date) {
  const m = name.match(/^(\d{4})\.\d{2}\.\d{2} ([^-]+?)(?: -|\s+DSC|\s+IMG|$)/);
  if (m) return { caption: m[2].trim(), year: Number(m[1]) };
  return { caption: '', year: date ? date.getFullYear() : null };
}

const { createHash } = await import('node:crypto');
const sha = (b) => createHash('sha1').update(b).digest('hex');
const seen = new Set(list.map((p) => sha(fs.readFileSync(path.join(outDir, p.file)))));
for (const f of fs.readdirSync(src).sort()) {
  if (!/\.(jpe?g|png|tiff?|heic|webp)$/i.test(f) || known.has(f)) continue;
  const input = path.join(src, f);
  const buf = await sharp(input).rotate().resize(2560, 2560, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  const hash = sha(buf);
  if (seen.has(hash)) { console.log('skip duplicate', f); continue; }
  seen.add(hash);
  const meta = await sharp(input).metadata();
  let date = null;
  try { date = (await import('exifr')).default.parse(input, ['DateTimeOriginal']).then((e) => e?.DateTimeOriginal ?? null); date = await date; } catch {}
  const file = `${slug(f)}.jpg`;
  fs.writeFileSync(path.join(outDir, file), buf);
  list.push({ file, source: f, alt: '', ...guess(f, date), w: meta.width, h: meta.height });
  console.log('added', file);
}
fs.writeFileSync(listFile, JSON.stringify(list, null, 2) + '\n');
console.log(`${list.length} photos in ${listFile}. Fill in "alt" for new entries.`);
