# Proposal

## Why

客户「澜启流体」需要一份可在当天交付、可被搜索引擎与 AI 助手正确理解并引用的企业官网。现有资料只有一份 Word 式企业介绍，没有现成站点、图片或域名；时间紧、内容边界明确，因此采用 Astro 静态站，把“内容事实”和“页面呈现”分离，先保证信息准确、结构可抓取，再保证视觉与交互。

## What Changes

- 新建 Astro 6 + TypeScript + Vite 静态官网，输出纯静态 HTML，可直接部署到任意静态托管。
- 建立 7 个页面路由：首页、产品列表页、3 个产品详情页、关于我们、联系我们；另加 404 页。
- 所有对外文案收敛到 `src/data/` 单一事实源，页面不得自行编造参数；图片统一使用本地占位 SVG。
- 建立品牌设计系统（深蓝 `#0B3D91` + 水蓝 `#3BA8E0`），响应式布局，支持键盘操作与减少动效偏好。
- 建立 SEO / AI 可发现性基线：每页 title/description/canonical、Open Graph、JSON-LD（Organization、WebSite、Product、FAQPage、BreadcrumbList）、`sitemap-index.xml`、`robots.txt`、`llms.txt`。
- 增加 `AGENTS.md`、`README.md`、`docs/PLAN.md` 与 OpenSpec 变更记录，明确运行、构建、部署、内容维护与 AI 协作约定。
- 部署到公网静态托管，交付可访问链接；源码推送到 Git 仓库。
- 明确不包含：CMS/后台、在线支付、表单服务端、真实域名与 ICP 备案、真实产品摄影与 Logo 文件。

## Capabilities

### New Capabilities

- `site-shell`: 全站布局、品牌导航、页脚、响应式行为、404 与基础可访问性。
- `product-catalog`: 首页产品概览、产品列表、3 个产品详情页，以及型号参数表与系列间导航。
- `company-profile`: 关于我们、发展历程、资质荣誉、典型案例、服务承诺与团队/基地信息。
- `contact-inquiry`: 联系我们页面、电话/邮箱/地址/工作时间等联系动作，以及常见问题。
- `seo-ai-discovery`: 页面元数据、结构化数据、站点地图、robots、llms.txt 与 AI 可引用的事实组织。

### Modified Capabilities

无（全新项目，无既有 spec）。

## Impact

- 新增代码：`src/pages/`、`src/layouts/`、`src/components/`、`src/data/`、`src/lib/`、`src/styles/`、`public/`。
- 新增依赖：`astro`、`@astrojs/sitemap`、`@astrojs/check`、`typescript`、`@fission-ai/openspec`。
- 构建产物：`dist/` 纯静态文件；部署平台需支持自定义 404 与静态重写。
- 内容风险：客户资料存在“2012 注册 / 2013 成立”冲突，以及“行业第一”不可验证表述；上线前需客户确认，首版按可核验信息处理。
- 域名：客户规划域名为保留后缀 `.example`，不可真实访问；交付链接使用部署平台域名，绑定自有域名需客户提供 DNS 与备案信息。
