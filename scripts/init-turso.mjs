import nextEnv from '@next/env';
import { createClient } from '@libsql/client';
nextEnv.loadEnvConfig(process.cwd());
if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) throw new Error('请配置 Turso 环境变量');
const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
try {
  await db.execute("CREATE TABLE IF NOT EXISTS zones (id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT)");
  await db.execute("CREATE TABLE IF NOT EXISTS equipment (id INTEGER PRIMARY KEY, zone_id INTEGER NOT NULL, name TEXT NOT NULL, status TEXT NOT NULL DEFAULT '可用', muscle TEXT, specs TEXT, usage TEXT, cover TEXT, FOREIGN KEY (zone_id) REFERENCES zones(id))");
  console.log('数据库表已准备好。');
} catch (error) {
  console.error('初始化未完成，请检查连接和权限。', error.code || error.name);
  process.exitCode = 1;
} finally { db.close(); }
