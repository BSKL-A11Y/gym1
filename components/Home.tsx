'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
export default function Home() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const click = () => setOpen(false);
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('click', click); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key); };
  }, [open]);
  return <div className={open ? 'drawer-open' : ''}>
    <button className="drawer-toggle" type="button" aria-label="打开侧边栏" aria-expanded={open} aria-controls="home-drawer" onClick={event => { event.stopPropagation(); setOpen(true); }}>›</button>
    <aside id="home-drawer" className="home-drawer" aria-label="侧边栏" aria-hidden={!open} inert={!open} />
    <main className="home-shell"><div className="home-content"><h1 className="home-title">动享健身空间</h1><div className="home-grid" aria-label="功能分区">
      <Link className="home-tile" href="/training"><span className="tile-icon" aria-hidden="true">练</span><strong>训练区</strong><span>浏览分区与器械</span><span className="tile-arrow" aria-hidden="true">→</span></Link>
      {([['记','今日记录'],['计','训练计划'],['社','健身社区']] as const).map(([icon,name]) => <div className="home-tile pending" key={name}><span className="tile-icon" aria-hidden="true">{icon}</span><strong>{name}</strong><span>即将上线</span></div>)}
    </div></div></main>
  </div>;
}
