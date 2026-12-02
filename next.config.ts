import type { NextConfig } from 'next';

const config: NextConfig = {
  // the site is one landing page now: links from the earlier shop and admin land on it
  redirects: async () => [
    { source: '/collections/:path*', destination: '/', permanent: true },
    { source: '/gems', destination: '/', permanent: true },
    // old stone pages only: a slug never has a dot, so the photos in /public/gems are not caught
    { source: '/gems/:slug([a-z0-9-]+)', destination: '/', permanent: true },
    { source: '/cart', destination: '/', permanent: true },
    { source: '/admin/:path*', destination: '/', permanent: false },
    { source: '/admin', destination: '/', permanent: false },
  ],
};

export default config;
