import type { NextConfig } from 'next';

/**
 * GitHub Pages 项目站点默认部署在 https://<user>.github.io/Blog/
 * 如果以后绑定自定义域名，可在构建时设置 NEXT_PUBLIC_BASE_PATH="" 即可去掉子路径。
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Blog';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
