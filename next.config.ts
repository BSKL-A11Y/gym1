import type { NextConfig } from 'next';
const config: NextConfig = { experimental: { serverActions: { bodySizeLimit: '45mb' } } };
export default config;
