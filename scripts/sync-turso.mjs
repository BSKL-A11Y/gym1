import nextEnv from '@next/env';
import { createClient } from '@libsql/client';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
nextEnv.loadEnvConfig(process.cwd());
const root = 'D:/gym-sjk';
const statePath = resolve(root, '.turso-sync-state.json');
const hash = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const client = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
let tx;
try {
  let input = ''; for await (const chunk of process.stdin) input += chunk;
  const incoming = JSON.parse(input);
  tx = await client.transaction('write');
  const z = await tx.execute('SELECT id,name,description FROM zones ORDER BY id');
  const e = await tx.execute('SELECT id,zone_id,name,status,muscle,specs,usage,cover FROM equipment ORDER BY id');
  const videos = await tx.execute("SELECT count(*) AS total FROM equipment WHERE video_url IS NOT NULL AND video_url <> ''");
  if (Number(videos.rows[0].total) > 0) throw new Error('云端数据含视频，旧版 Excel 同步已停止，避免删除视频信息。');
  const snapshot = { zones: z.rows.map(row => Array.from(row)), equipment: e.rows.map(row => Array.from(row)) };
  let state; try { state = JSON.parse(await readFile(statePath, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (state ? state.hash !== hash(snapshot) : snapshot.zones.length || snapshot.equipment.length) throw new Error('云端数据已有改动，已停止同步，避免覆盖管理后台的数据。');
  const backupDir = resolve(root, 'Turso数据备份'); await mkdir(backupDir, { recursive: true });
  await writeFile(resolve(backupDir, `backup-${Date.now()}.json`), JSON.stringify(snapshot, null, 2), { flag: 'wx' });
  await tx.execute('DELETE FROM equipment'); await tx.execute('DELETE FROM zones');
  for (const row of incoming.zones) await tx.execute({ sql: 'INSERT INTO zones (id,name,description) VALUES (?,?,?)', args: row });
  for (const row of incoming.equipment) await tx.execute({ sql: 'INSERT INTO equipment (id,zone_id,name,status,muscle,specs,usage,cover) VALUES (?,?,?,?,?,?,?,?)', args: row });
  await tx.commit(); tx = undefined;
  const normalized = { zones: incoming.zones.sort((a,b) => a[0]-b[0]), equipment: incoming.equipment.sort((a,b) => a[0]-b[0]) };
  await writeFile(statePath, JSON.stringify({ hash: hash(normalized) }));
  console.log(`同步成功：${incoming.zones.length} 个分区，${incoming.equipment.length} 台器械。`);
} catch (error) {
  if (tx) await tx.rollback().catch(() => {});
  console.error(error.message?.startsWith('云端数据') ? error.message : '同步失败，请检查数据库连接；未能确认的结果请先检查云端数据。');
  process.exitCode = 1;
} finally { client.close(); }
