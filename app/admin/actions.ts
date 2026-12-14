'use server';
import { createClient } from '@supabase/supabase-js';
import { getDb } from '../../lib/db';
import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { authenticated, passwordValid, setAdminSession } from '../../lib/admin-auth';
import { redirect } from 'next/navigation';

export async function login(form: FormData) {
  if (!passwordValid(String(form.get('password') || ''))) redirect('/admin?error=1');
  await setAdminSession();
  redirect('/admin');
}

function refresh() { revalidatePath('/admin', 'layout'); revalidatePath('/training'); revalidatePath('/equipment'); }
function readId(form: FormData) { const id = Number(form.get('id')); if (!Number.isSafeInteger(id) || id < 1) throw new Error('编号无效'); return id; }
export async function addZone(form: FormData) {
  if (!await authenticated()) throw new Error('请先登录');
  const name = String(form.get('name') || '').trim(); if (!name || name.length > 100) throw new Error('分区名称无效');
  await getDb().execute({sql:'INSERT INTO zones (name, description) VALUES (?, ?)',args:[name,String(form.get('description') || '').trim()]}); refresh();
}
export async function updateZone(form: FormData) {
  if (!await authenticated()) throw new Error('请先登录');
  const id = readId(form); const name = String(form.get('name') || '').trim();
  if (!name || name.length > 100) throw new Error('分区名称无效');
  const result = await getDb().execute({sql:'UPDATE zones SET name=?, description=? WHERE id=?',args:[name,String(form.get('description') || '').trim(),id]});
  if (!result.rowsAffected) throw new Error('分区不存在'); refresh();
}
export async function deleteZone(form: FormData) {
  if (!await authenticated()) throw new Error('请先登录');
  const id = readId(form); const db = getDb();
  const result = await db.execute({sql:'DELETE FROM zones WHERE id = ? AND NOT EXISTS (SELECT 1 FROM equipment WHERE zone_id = ?)',args:[id,id]});
  if (!result.rowsAffected) throw new Error('分区不存在或仍有器械，请先删除器械'); refresh();
}
export async function deleteEquipment(form: FormData) {
  if (!await authenticated()) throw new Error('请先登录');
  await getDb().execute({sql:'DELETE FROM equipment WHERE id = ?',args:[readId(form)]}); refresh();
}

export async function addEquipment(form: FormData) {
  if (!await authenticated()) throw new Error('请先登录');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('未配置 Supabase 服务端密钥');
  const name = String(form.get('name') || '').trim();
  const zone = Number(form.get('zone_id'));
  const status = String(form.get('status') || '可用');
  if (!name || !Number.isSafeInteger(zone) || zone < 1) throw new Error('请填写有效名称和分区编号');
  if (!['可用', '维修中'].includes(status)) throw new Error('器械状态无效');
  const client = createClient(new URL(url).origin, key, { auth: { persistSession: false } });
  const paths: string[] = [];
  async function upload(field: string, prefix: string) {
    const file = form.get(field);
    if (!(file instanceof File) || !file.size) return '';
    const allowed = prefix === 'image' ? ['image/jpeg','image/png','image/webp'] : ['video/mp4','video/webm'];
    if (!allowed.includes(file.type) || file.size > (prefix === 'image' ? 5 : 40) * 1024 * 1024) throw new Error('文件类型或大小不符合要求');
    const extension: Record<string,string> = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
    const path = `${prefix}/${randomUUID()}.${extension[file.type]}`;
    const { error } = await client.storage.from('gym-media').upload(path, new Uint8Array(await file.arrayBuffer()), { contentType: file.type });
    if (error) throw new Error('媒体上传失败');
    paths.push(path); return client.storage.from('gym-media').getPublicUrl(path).data.publicUrl;
  }
  try {
    const db = getDb();
    const existing = await db.execute({sql:'SELECT id FROM zones WHERE id=?',args:[zone]});
    if (!existing.rows.length) throw new Error('分区不存在');
    const editing = form.has('id');
    const id = editing ? readId(form) : null;
    const old = editing ? await db.execute({sql:'SELECT cover,video_url FROM equipment WHERE id=?',args:[id]}) : null;
    if (editing && !old?.rows.length) throw new Error('器械不存在');
    const cover = await upload('cover', 'image'); const video = await upload('video', 'video');
    if (editing) {
      await db.execute({sql:'UPDATE equipment SET zone_id=?,name=?,status=?,muscle=?,cover=?,video_url=? WHERE id=?',args:[zone,name,status,String(form.get('muscle')||''),cover || String(old?.rows[0].cover ?? ''),video || String(old?.rows[0].video_url ?? ''),id]});
    } else await db.execute({sql:'INSERT INTO equipment (zone_id,name,status,muscle,cover,video_url) VALUES (?,?,?,?,?,?)',args:[zone,name,status,String(form.get('muscle')||''),cover,video]});
  } catch (error) { if (paths.length) await client.storage.from('gym-media').remove(paths); throw error; }
  revalidatePath('/'); revalidatePath('/gym'); refresh();
}
