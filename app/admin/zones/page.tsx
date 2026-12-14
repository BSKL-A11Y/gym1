import AdminShell from '../../../components/AdminShell';
import { authenticated } from '../../../lib/admin-auth';
import { redirect } from 'next/navigation';
import { getDb } from '../../../lib/db';
import { addZone, updateZone, deleteZone } from '../actions';
import DeleteForm from '../../../components/DeleteForm';
export const dynamic = 'force-dynamic';
export default async function ZonesPage() {
 if (!await authenticated()) redirect('/admin');
 const zones=await getDb().execute('SELECT id,name,description FROM zones ORDER BY id');
 return <AdminShell><section className="training-content"><h2>添加分区</h2><form action={addZone} className="admin-fields"><label>分区名称<input name="name" required maxLength={100}/></label><label>分区简介<input name="description" /></label><button className="button primary">添加分区</button></form></section><h2>编辑分区</h2><div className="admin-grid">{zones.rows.map(z=><article className="admin-card" key={String(z.id)}><form action={updateZone} className="admin-fields"><input type="hidden" name="id" value={String(z.id)}/><label>分区名称<input name="name" required maxLength={100} defaultValue={String(z.name)}/></label><label>分区简介<textarea name="description" defaultValue={String(z.description ?? '')}/></label><button className="button primary">保存修改</button></form><DeleteForm action={deleteZone} id={String(z.id)} label="删除分区" warning="确定删除分区吗？请先删除分区内的器械。" /></article>)}</div></AdminShell>;
}
