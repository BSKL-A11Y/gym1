import Link from 'next/link';
import { login } from './actions';
import { authenticated } from '../../lib/admin-auth';
export const dynamic = 'force-dynamic';
export default async function Admin() {
 if (!await authenticated()) return <main className="training-main"><Link href="/" className="button detail-return">← 返回首页</Link><h1>后台登录</h1><p>请输入管理密码。</p><form action={login} className="editor-fields"><label>管理密码<input name="password" type="password" required /></label><button className="button primary">登录</button></form></main>;
 return <main className="training-main"><Link href="/" className="button detail-return">← 返回首页</Link><h1>后台管理</h1><nav className="training-tabs"><Link className="training-tab" href="/admin/add">增减器械</Link><Link className="training-tab" href="/admin/equipment">管理现有器械</Link><Link className="training-tab" href="/admin/zones">管理分区</Link></nav></main>;
}
