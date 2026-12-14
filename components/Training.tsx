'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Zone } from '../lib/data';

export default function Training() {
  const params = useSearchParams();
  const [zones, setZones] = useState<Zone[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/zones', { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('无法读取训练数据，请稍后重试。');
      return response.json() as Promise<Zone[]>;
    }).then(data => { setZones(data); const requested = params.get('zone'); setSelected(data.find(zone => zone.id === requested)?.id ?? data[0]?.id ?? null); })
      .catch(err => { if (err.name !== 'AbortError') setError('无法读取训练数据，请稍后重试。'); });
    return () => controller.abort();
  }, [params]);
  const zone = zones?.find(entry => entry.id === selected);
  return <><header className="training-header"><div className="training-header-inner"><Link href="/" className="back-link">← 返回首页</Link><strong>训练区</strong></div></header><main className="training-main" id="zones"><h1>选择训练分区</h1><p className="training-description">选择分区，浏览器械。</p>
    {error ? <p role="alert">{error}</p> : !zones ? <p>加载中…</p> : zones.length === 0 ? <p>暂无训练分区。</p> : <><nav className="training-tabs" aria-label="训练分区">{zones.map(entry => <button key={entry.id} type="button" className="training-tab" aria-current={selected === entry.id ? 'true' : 'false'} onClick={() => setSelected(entry.id)}>{entry.name}</button>)}</nav>
      {zone && <section className="training-content"><div className="equipment-heading"><div><h2>{zone.name}</h2><p>{zone.description || '暂无分区简介'}</p></div></div><div className="equipment-grid">{zone.equipment.map(entry => <article className="equipment-card" key={entry.id}><Link className="equipment-open" href={`/equipment?zone=${encodeURIComponent(zone.id)}&item=${encodeURIComponent(entry.id ?? '')}`}><div className="equipment-visual">{entry.cover ? <img src={entry.cover} alt="" /> : <span className="cover-placeholder">器械封面待添加</span>}</div><div className="equipment-info"><span className={`status ${entry.status === '可用' ? 'available' : 'repair'}`}>{entry.status}</span><h4>{entry.name}</h4><p>{entry.muscle || '暂无训练部位'}</p><span className="card-link">查看详情 →</span></div></Link></article>)}{zone.equipment.length === 0 && <p>该分区暂无器械。</p>}</div></section>}</>}
  </main></>;
}
