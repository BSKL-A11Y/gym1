'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Zone, Equipment } from '../lib/data';
export default function EquipmentDetail() {
  const params = useSearchParams(); const zone = params.get('zone'); const item = params.get('item');
  const [state, setState] = useState<'loading' | 'found' | 'missing' | 'error'>('loading');
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/zones', { cache: 'no-store', signal: controller.signal }).then(async response => { if (!response.ok) throw new Error('network'); return response.json() as Promise<Zone[]>; })
      .then(zones => { const found = zones.find(entry => entry.id === zone)?.equipment.find(entry => entry.id === item); setEquipment(found ?? null); setState(found ? 'found' : 'missing'); })
      .catch(error => { if (error.name !== 'AbortError') setState('error'); });
    return () => controller.abort();
  }, [zone, item]);
  const back = zone ? `/training?zone=${encodeURIComponent(zone)}#zones` : '/training';
  return <main className="wrap detail-page">{state === 'found' && <div className="detail-display-only"><section className="detail-display"><div className="detail-media large-media">{equipment?.video ? <video controls playsInline src={equipment.video} style={{width:'100%',height:'100%'}} /> : <><div className="media-icon">▶</div><strong>3D / 视频演示区</strong><span>展示内容将在后续配置</span></>}</div></section></div>}{state === 'loading' && <p>加载中…</p>}{state === 'missing' && <div><h1>没有找到该器械</h1><p>请返回器械列表重新选择。</p></div>}{state === 'error' && <p role="alert">无法读取器械数据，请稍后重试。</p>}<div className="detail-return-row"><Link className="button detail-return" href={back}>← 返回训练区</Link></div></main>;
}
