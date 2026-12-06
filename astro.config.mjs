// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * 部署时通过 SITE_URL 注入真实公网地址，例如：
 *   SITE_URL=https://lanqi-fluid.pages.dev npm run build
 * 未注入时回退到客户规划中的域名（.example 为保留后缀，不可真实访问）。
 */
const site = process.env.SITE_URL ?? 'https://www.lanqi-fluid.example';

export default defineConfig({
  site,
  output: 'static',
  // 与 build.format: 'directory' 自洽：规范 URL 统一带尾斜杠，
  // 避免静态托管上的 301 链与 canonical 不一致。
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      // 为每个可索引页面写入构建日期，便于搜索引擎与 AI 判断内容新鲜度。
      serialize: (item) => ({ ...item, lastmod: new Date().toISOString() }),
    }),
  ],
});
