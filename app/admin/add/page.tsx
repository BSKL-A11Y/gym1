import AdminShell from '../../../components/AdminShell';
import { authenticated } from '../../../lib/admin-auth';
import { redirect } from 'next/navigation';
import { getDb } from '../../../lib/db';
import { addEquipment, deleteEquipment } from '../actions';
import DeleteForm from '../../../components/DeleteForm';
export const dynamic = 'force-dynamic';
export default async function AddPage() {
 if (!await authenticated()) redirect('/admin');
 const db=getDb(); const [zones,items]=await Promise.all([db.execute('SELECT id,name FROM zones ORDER BY id'),db.execute('SELECT id,name FROM equipment ORDER BY id')]);
 return <AdminShell><section className="training-content"><h2>添加器械</h2>{zones.rows.length ? <form action={addEquipment} className="editor-fields"><label>所属分区<select name="zone_id" required defaultValue=""><option value="" disabled>请选择分区</option>{zones.rows.map(z=><option key={String(z.id)} value={String(z.id)}>{String(z.name)}</option>)}</select></label><label>器械名称<input name="name" required /></label><label>状态<select name="status"><option>可用</option><option>维修中</option></select></label><label>训练部位<input name="muscle" /></label><label>封面图片（最大 5MB）<input type="file" name="cover" accept="image/jpeg,image/png,image/webp" /></label><label>演示视频（最大 40MB）<input type="file" name="video" accept="video/mp4,video/webm" /></label><button className="button primary">保存器械</button></form> : <p>请先添加分区。</p>}</section><section className="training-content"><h2>删除器械</h2><div className="admin-grid">{items.rows.map(i=><article className="admin-card" key={String(i.id)}><strong>{String(i.name)}</strong><DeleteForm action={deleteEquipment} id={String(i.id)} label="删除器械" warning="确定删除这台器械吗？" /></article>)}</div></section></AdminShell>;
}
