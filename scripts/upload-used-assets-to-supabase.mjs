// Usage: npm run upload:used-assets [-- --dry-run]
// Uploads imported image/video assets, leaving logos, buttons, and icons local.
// The service role key is secret: run this locally only, never in frontend code.
import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

const {
  SUPABASE_URL: configuredUrl,
  VITE_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_BUCKET = 'Images',
} = process.env;
const supabaseUrl = (configuredUrl ?? VITE_SUPABASE_URL)?.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
const dryRun = process.argv.includes('--dry-run');

if (!supabaseUrl || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing Supabase URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.');
  process.exit(1);
}

const assetsRoot = path.resolve('src/assets');
const sourceRoot = path.resolve('src');
const contentTypes = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const excludedAssets = (relativePath) => {
  const normalized = relativePath.replace(/\\/g, '/');
  const filename = path.posix.basename(normalized);
  return (
    /(^|\/)Video Posters\//i.test(normalized) ||
    /logo/i.test(filename) ||
    /^Trianglwood\d*\.png$/i.test(filename) ||
    /^Footer\/(?:Home button\.png|(?:1[3-9]|2[0-2])\.webp)$/i.test(normalized) ||
    /^Request A Quote\/(?:23|24)\.webp$/i.test(normalized)
  );
};

const destinationFor = (relativePath) => {
  const normalized = relativePath.replace(/\\/g, '/');
  const filename = path.posix.basename(normalized);
  if (/^(?:0[1-9] HERO|Timber Structures Hero|Walkways Hero)\.webp$/i.test(normalized)) {
    return `Timber Solutions/Hero Images/${filename}`;
  }
  if (/^Videos Inspiration\//i.test(normalized)) {
    return `Inspiration/Videos/${filename}`;
  }
  if (/^Videos\//i.test(normalized) || /^website-video-optimized\.mp4$/i.test(normalized)) {
    return `Home/Videos/${filename}`;
  }
  if (/^Home Images\//i.test(normalized)) return `Home/Images/${filename}`;
  if (/^Inspiration Images\//i.test(normalized)) return `Inspiration/Images/${filename}`;
  if (/^Request A Quote\//i.test(normalized)) return `Request A Quote/${filename}`;
  if (/^Footer\//i.test(normalized)) return `Site/Footer/${filename}`;
  throw new Error(`No Supabase category folder is configured for ${normalized}.`);
};

const sourceFiles = [];
const walk = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (/\.(?:tsx?|jsx?|css)$/i.test(entry.name)) sourceFiles.push(fullPath);
  }
};
walk(sourceRoot);

const importedAssets = new Set();
const assetReference = /from\s*['"]([^'"]*assets\/[^'"]+)['"]|url\(\s*['"]?([^)'"]+)['"]?\s*\)/g;
for (const sourceFile of sourceFiles) {
  const source = fs.readFileSync(sourceFile, 'utf8');
  for (const match of source.matchAll(assetReference)) {
    const reference = match[1] ?? match[2];
    if (!reference || !/\.(?:webp|png|jpe?g|mp4|webm)$/i.test(reference)) continue;
    if (!reference.includes('assets/')) continue;
    importedAssets.add(reference.slice(reference.indexOf('assets/') + 'assets/'.length));
  }
}

const skippedAssets = [...importedAssets].filter(excludedAssets).sort();
const uploadFiles = [...importedAssets]
  .filter((relativePath) => !excludedAssets(relativePath))
  .map((relativePath) => {
    const filePath = path.resolve(assetsRoot, relativePath);
    if (!filePath.startsWith(`${assetsRoot}${path.sep}`) || !fs.existsSync(filePath)) {
      throw new Error(`Imported asset is missing or outside src/assets: ${relativePath}`);
    }
    const contentType = contentTypes[path.extname(filePath).toLowerCase()];
    if (!contentType) throw new Error(`Unsupported asset type: ${relativePath}`);
    return { filePath, relativePath, objectKey: destinationFor(relativePath), contentType };
  })
  .sort((a, b) => a.objectKey.localeCompare(b.objectKey));

if (!uploadFiles.length) {
  console.error('No used, uploadable assets were found.');
  process.exit(1);
}

const totalBytes = uploadFiles.reduce((sum, file) => sum + fs.statSync(file.filePath).size, 0);
console.log(`${dryRun ? 'Dry run' : 'Uploading'} ${uploadFiles.length} used assets (${(totalBytes / 1024 / 1024).toFixed(1)} MB) to ${SUPABASE_BUCKET}/.`);
console.log(`Skipping ${skippedAssets.length} logos, buttons, and icons.`);
for (const relativePath of skippedAssets) console.log(`Skipped ${relativePath}`);
for (const file of uploadFiles) console.log(`${file.relativePath} -> ${file.objectKey}`);
if (dryRun) process.exit(0);

const supabase = createClient(supabaseUrl, SUPABASE_SERVICE_ROLE_KEY);
const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
if (bucketError) {
  console.error(`Could not verify Supabase Storage access: ${bucketError.message}`);
  process.exit(1);
}
if (!(buckets ?? []).some(({ name }) => name === SUPABASE_BUCKET)) {
  console.error(`Supabase bucket "${SUPABASE_BUCKET}" does not exist.`);
  process.exit(1);
}

let failed = 0;
const queue = [...uploadFiles];
const bucket = supabase.storage.from(SUPABASE_BUCKET);
const worker = async () => {
  while (queue.length) {
    const file = queue.shift();
    const { error } = await bucket.upload(file.objectKey, fs.readFileSync(file.filePath), {
      upsert: true,
      contentType: file.contentType,
      cacheControl: '31536000',
    });
    if (error) {
      failed += 1;
      console.error(`FAILED ${file.objectKey}: ${error.message}`);
    } else {
      console.log(`Uploaded ${file.objectKey}`);
    }
  }
};

await Promise.all(Array.from({ length: 3 }, worker));
console.log(`Finished: ${uploadFiles.length - failed} uploaded, ${failed} failed.`);
process.exit(failed ? 1 : 0);
