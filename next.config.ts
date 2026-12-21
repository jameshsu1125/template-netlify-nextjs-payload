import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 升級 next 前要先確認 Payload 支援的版本範圍，不讓工具自動提示升級
  experimental: { agentUpgrade: false },
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
