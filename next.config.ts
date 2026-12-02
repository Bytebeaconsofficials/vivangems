import type { NextConfig } from 'next';

const config: NextConfig = {
  // PGlite (local fallback database) ships WebAssembly + data files; load it from node_modules instead of bundling it
  serverExternalPackages: ['@electric-sql/pglite'],
  experimental: {
    // admin product photo uploads (validated to 4MB in the action) plus multipart overhead
    serverActions: { bodySizeLimit: '5mb' },
  },
};

export default config;
