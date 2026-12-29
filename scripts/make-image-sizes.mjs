// Makes small WebP copies of the site's pictures, so a phone does not download a desktop-sized file.
// Run `npm run images` after adding or replacing a picture in one of these folders.
import sharp from 'sharp';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.join(import.meta.dirname, '../public');
const folders = ['images/academy', 'images/academy/courses', 'images/blog', 'images/case-studies', 'images/journal', 'images/projects/selected', 'images/projects/work', 'images/real', 'images/services/premium'];
const single = ['logo.png', 'clutch.png', 'alif.jpg', 'mahfuz.jpg', 'sanju.jpg', 'aurangzebsunny.webp', 'muhammad-sami.webp', 'muhammad-sami-portrait.webp'];
const steps = [160, 400, 600, 800];

const files = [...single];
for (const folder of folders) {
  for (const name of await readdir(path.join(root, folder))) if (/\.(webp|png|jpe?g)$/i.test(name)) files.push(`${folder}/${name}`);
}

const sizes = {};
async function make(file) {
  const source = path.join(root, file);
  const { width } = await sharp(source).metadata();
  const original = (await stat(source)).size;
  const base = path.join('images/sizes', file.replace(/^images\//, '').replace(/\.\w+$/, ''));
  await mkdir(path.dirname(path.join(root, base)), { recursive: true });
  // JPG and PNG originals also get a full-size WebP copy.
  const wanted = [...steps.filter(step => step < width), ...(file.endsWith('.webp') ? [] : [width])];
  const made = [];
  for (const step of wanted) {
    const data = await sharp(source).resize({ width: step }).webp({ quality: 80, effort: 6 }).toBuffer();
    if (data.length >= original) continue;
    await writeFile(path.join(root, `${base}-${step}.webp`), data);
    made.push(step);
  }
  if (made.length) sizes[`/${file}`] = [width, ...made];
}
for (let i = 0; i < files.length; i += 6) await Promise.all(files.slice(i, i + 6).map(make));
const sorted = Object.keys(sizes).sort().map(key => `  ${JSON.stringify(key)}: ${JSON.stringify(sizes[key])}`);
await writeFile(path.join(root, '../src/data/image-sizes.json'), `{\n${sorted.join(',\n')}\n}\n`);
console.log(`${sorted.length} pictures done`);
