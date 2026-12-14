import type { Metadata } from 'next';
import './globals.css';
import '../styles.css';
import '../editor.css';
import '../platform.css';
import '../home.css';

export const metadata: Metadata = { title: '健身空间', description: '健身空间平台' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
