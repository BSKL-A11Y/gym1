import { NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const db = getDb();
    const [zones, equipment] = await Promise.all([
      db.execute('SELECT id, name, description FROM zones ORDER BY id'),
      db.execute('SELECT id, zone_id, name, status, muscle, specs, usage, cover, video_url FROM equipment ORDER BY id'),
    ]);
    return NextResponse.json(zones.rows.map(zone => ({
      id: String(zone.id), name: String(zone.name), description: String(zone.description ?? ''),
      equipment: equipment.rows.filter(item => String(item.zone_id) === String(zone.id)).map(item => ({
        id: String(item.id), name: String(item.name), status: String(item.status), muscle: String(item.muscle ?? ''), specs: String(item.specs ?? ''), usage: String(item.usage ?? ''), cover: String(item.cover ?? ''), video: String(item.video_url ?? ''),
      })),
    })), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: '无法读取数据库，请检查数据库连接和表结构。' }, { status: 503 });
  }
}
