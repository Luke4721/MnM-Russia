// Admin storage: the S3 bucket in production, the local .data folder when S3_BUCKET is not set (development only).
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const bucket = () => process.env.S3_BUCKET?.trim();
const region = () => process.env.AWS_REGION?.trim() || 'ap-south-1';
let client: S3Client | undefined;
const s3 = () => (client ||= new S3Client({ region: region() }));
const local = (key: string) => {
  if (process.env.VERCEL) throw new Error('S3_BUCKET is not set');
  return path.join(process.cwd(), '.data', key);
};

export async function put(key: string, body: string | Buffer, type = 'application/json') {
  if (bucket()) { await s3().send(new PutObjectCommand({ Bucket: bucket(), Key: key, Body: body, ContentType: type })); return; }
  await mkdir(path.dirname(local(key)), { recursive: true });
  await writeFile(local(key), body);
}

/** null only when the object does not exist. Other errors throw, so a failed read never turns into an overwrite. */
export async function getJson<T>(key: string): Promise<T | null> {
  try {
    if (!bucket()) return JSON.parse(await readFile(local(key), 'utf8')) as T;
    const r = await s3().send(new GetObjectCommand({ Bucket: bucket(), Key: key }));
    return JSON.parse(await r.Body!.transformToString()) as T;
  } catch (e) {
    const err = e as { name?: string; code?: string };
    if (err.name === 'NoSuchKey' || err.code === 'ENOENT') return null;
    throw e;
  }
}

/** Newest first: keys under the prefix start with a timestamp. */
export async function listKeys(prefix: string, max: number): Promise<string[]> {
  let keys: string[] = [];
  if (!bucket()) keys = (await readdir(local(prefix)).catch(() => [])).map((f) => prefix + f);
  else {
    let token: string | undefined;
    do {
      const r = await s3().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: prefix, ContinuationToken: token }));
      keys.push(...(r.Contents || []).map((o) => o.Key!));
      token = r.NextContinuationToken;
    } while (token);
  }
  return keys.sort().reverse().slice(0, max);
}

export const imageUrl = (id: string) => (bucket() ? `https://${bucket()}.s3.${region()}.amazonaws.com/images/${id}.jpg` : `/p/${id}.jpg`);

// --- sessions: "<expiry>.<hmac>"; changing ADMIN_PASSWORD signs everyone out ---
const password = () => process.env.ADMIN_PASSWORD?.trim() || '';
const sha = (s: string) => createHash('sha256').update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
const sign = (exp: number) => createHmac('sha256', (process.env.AWS_SECRET_ACCESS_KEY || 'local') + password()).update(String(exp)).digest('hex');
export const configured = () => password().length >= 8;
export const checkPassword = (p: unknown) => configured() && typeof p === 'string' && same(p.trim(), password());
export const newSession = () => { const exp = Date.now() + 12 * 3600_000; return `${exp}.${sign(exp)}`; };
export function validSession(cookie: string | null) {
  const token = /(?:^|;\s*)mnm_admin=([^;]+)/.exec(cookie || '')?.[1];
  const [exp, mac] = (token || '').split('.');
  return configured() && !!mac && Number(exp) > Date.now() && same(mac, sign(Number(exp)));
}
