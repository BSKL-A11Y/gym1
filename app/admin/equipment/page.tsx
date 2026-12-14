import AdminShell from '../../../components/AdminShell';
import { authenticated } from '../../../lib/admin-auth';
import { redirect } from 'next/navigation';
import { getDb } from '../../../lib/db';
import { addEquipment } from '../actions';
export const dynamic = 'force-dynamic';
export default async function EquipmentPage() {
 if (!await authenticated()) redirect('/admin');
 const db=getDb(); const [zones,items]=await Promise.all([db.execute('SELECT id,name FROM zones ORDER BY id'),db.execute('SELECT id,zone_id,name,status,muscle,cover,video_url FROM equipment ORDER BY id')]);
 return <AdminShell><h2>管理现有器械</h2>{!items.rows.length && <p>暂无器械。</p>}<div className="admin-grid">{items.rows.map(i=><article className="admin-card" key={String(i.id)}><h3>{String(i.name)}</h3><form action={addEquipment} className="admin-fields"><input type="hidden" name="id" value={String(i.id)} /><label>所属分区<select name="zone_id" defaultValue={String(i.zone_id)} required>{zones.rows.map(z=><option key={String(z.id)} value={String(z.id)}>{String(z.name)}</option>)}</select></label><label>器械名称<input name="name" defaultValue={String(i.name)} required /></label><label>状态<select name="status" defaultValue={String(i.status)}><option>可用</option><option>维修中</option></select></label><label>训练部位<input name="muscle" defaultValue={String(i.muscle ?? '')} /></label><label>更换封面（留空保留）<input type="file" name="cover" accept="image/jpeg,image/png,image/webp" /></label><label>更换视频（留空保留）<input type="file" name="video" accept="video/mp4,video/webm" /></label><button className="button primary">保存修改</button></form></article>)}</div></AdminShell>;
}
