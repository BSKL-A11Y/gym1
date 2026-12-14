import Link from 'next/link';
import { authenticated } from '../lib/admin-auth';
import { redirect } from 'next/navigation';
export default async function AdminShell({children}:{children:React.ReactNode}) {
 if (!await authenticated()) redirect('/admin');
 return <main className="training-main"><Link href="/" className="button detail-return">← 返回首页</Link><h1>分区和器械管理</h1><p>修改保存后，刷新前台即可查看。</p><nav className="training-tabs" aria-label="后台导航"><Link className="training-tab" href="/admin/add">增减器械</Link><Link className="training-tab" href="/admin/equipment">管理现有器械</Link><Link className="training-tab" href="/admin/zones">管理分区</Link></nav>{children}</main>;
}
