// Runs before `next build`: copies what the admin saved (S3) into src/data and public/p.
// Without S3_BUCKET it reads the local .data folder, or leaves the committed empty files alone.
// A real S3 error fails the build on purpose: Vercel then keeps the previous site instead of publishing without the edits.
import fs from 'node:fs';
import path from 'node:path';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const bucket = process.env.S3_BUCKET?.trim();
const s3 = bucket && new S3Client({ region: process.env.AWS_REGION?.trim() || 'ap-south-1' });

async function read(key) {
  if (!s3) { try { return fs.readFileSync(path.join('.data', key)); } catch { return null; } }
  try {
    const r = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    return Buffer.from(await r.Body.transformToByteArray());
  } catch (e) {
    if (e.name === 'NoSuchKey') return null;
    throw e;
  }
}

if (s3) {
  // Proves on every build that the keys can write and that images are publicly readable.
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: 'images/_check.txt', Body: 'ok', ContentType: 'text/plain' }));
  const url = `https://${bucket}.s3.${process.env.AWS_REGION?.trim() || 'ap-south-1'}.amazonaws.com/images/_check.txt`;
  console.log(`[sync] S3 write OK; public image access ${(await fetch(url)).ok ? 'OK' : 'FAILED (check the bucket policy)'}`);
}

const images = new Set();
for (const name of ['settings', 'overrides', 'articles']) {
  const buf = await read(`database/${name}.json`);
  if (!buf) continue;
  const data = JSON.parse(buf.toString('utf8'));
  fs.writeFileSync(`src/data/${name}.json`, JSON.stringify(data));
  for (const x of Object.values(data)) if (x?.cover?.id) images.add(x.cover.id);
  console.log(`[sync] ${name}: ${Object.keys(data).length} saved entries`);
}
for (const id of images) {
  const file = `public/p/${id}.jpg`;
  if (!/^u[0-9a-f]{12}$/.test(id) || fs.existsSync(file)) continue;
  const buf = await read(`images/${id}.jpg`);
  if (buf) fs.writeFileSync(file, buf);
}
