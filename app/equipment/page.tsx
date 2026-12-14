import { Suspense } from 'react';
import EquipmentDetail from '../../components/EquipmentDetail';
export default function Page() { return <Suspense fallback={<p>加载中…</p>}><EquipmentDetail /></Suspense>; }
