import { randomBytes } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { q } from './db.ts';

export const MEDIA_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const MAX_UPLOAD = 4 * 1024 * 1024;

/** Store an uploaded photo; returns its public path. The caller has already checked type and size. */
export async function saveUpload(file: File): Promise<string> {
  const id = randomBytes(12).toString('hex');
  const data = Buffer.from(await file.arrayBuffer()).toString('base64');
  await q('insert into media (id, type, data) values ($1, $2, $3)', [id, file.type, data]);
  return `/media/${id}`;
}

export async function getMedia(id: string) {
  if (!/^[a-f0-9]{24}$/.test(id)) return undefined;
  const [m] = await q<{ type: string; data: string }>('select type, data from media where id = $1', [id]);
  return m && { type: m.type, body: Buffer.from(m.data, 'base64') };
}

/** Every photo the admin can pick: the shipped ones in /public/assets, then uploads, newest first. */
export async function listImages(): Promise<string[]> {
  const shipped = (await readdir(path.join(process.cwd(), 'public', 'assets')).catch(() => [] as string[]))
    .filter(f => /\.(webp|jpe?g|png)$/i.test(f)).sort().map(f => `/assets/${f}`);
  const uploads = (await q<{ id: string }>('select id from media order by created_at desc')).map(m => `/media/${m.id}`);
  return [...uploads, ...shipped];
}
