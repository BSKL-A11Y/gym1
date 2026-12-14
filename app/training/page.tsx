import { Suspense } from 'react';
import Training from '../../components/Training';
export default function Page() { return <Suspense fallback={<p>加载中…</p>}><Training /></Suspense>; }
