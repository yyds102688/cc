# Design

## Context

- 全新项目，目录 `lanqi-fluid/` 已初始化为 Git 仓库；无历史代码和既有设计规范。
- 客户只提供了一份结构化企业资料，没有 Logo 文件、产品照片、真实域名或服务器凭据；资料明确为虚构企业，域名只能使用 `.example`。
- 交付窗口是当天，内容是稳定的静态信息，不需要登录、支付或服务端表单。
- 运行环境为 macOS + Node 22.21.1；npm 默认缓存目录存在权限问题，命令需显式指定项目外的可写缓存目录。
- 方案需要同时服务三类读者：人类访客、搜索引擎爬虫、AI 助手。

## Goals / Non-Goals

**Goals:**

- 用最少运行时依赖交付一个可静态托管、首屏快、结构清晰的多页官网。
- 页面内容与客户资料逐项对应，参数可核对、可维护，不把文案散落在模板里。
- 让每个页面都有稳定 URL、唯一元数据、可解析的结构化数据，并能在禁用 JavaScript 时完整阅读。
- 在当天完成初始化、实现、构建、部署与 Git 交付，并留下可复现的 README 与 AI 协作说明。

**Non-Goals:**

- 不实现 CMS、后台管理、账号体系、在线支付、服务端表单或数据库。
- 不生成真实产品摄影、3D 渲染、Logo 矢量源文件或品牌 VI 手册。
- 不承诺百度/Google 收录速度或 AI 助手一定引用；只保证可抓取、可理解、事实一致。
- 不处理真实域名备案、CDN、WAF、监控告警等长期运维设施；这些作为交付后的建议项。

## Decisions

### 1. Astro 6 静态输出，不引入 UI 框架

选择 Astro + TypeScript + Vite，`output: 'static'`，页面在构建期生成纯 HTML/CSS。交互只保留移动端菜单、FAQ 原生 `<details>`、滚动入场和头部滚动状态等少量原生脚本。

- 理由：站点以内容为主，静态 HTML 对 SEO、AI 抓取和首屏性能最友好；没有客户端 hydration 负担。
- 备选：Next.js/Nuxt 的 SSR 需要 Node 运行时和部署平台适配；纯 Vite 多页应用需要自己补路由、构建和 SEO 注入，成本更高。
- 影响：所有数据必须在构建期可得；若未来接入 CMS，需要增加构建时拉取或增量构建。

### 2. 内容单一事实源：`src/data/*.ts`

公司、产品、历程、案例、FAQ、导航分别落在类型化的数据模块中；页面只做组合与呈现。产品参数以 `Product` 类型约束，型号表使用列/行结构，SEO 文案也挂在产品对象上。

- 理由：客户资料存在多处数字与表述，集中管理才能在改一次时全站一致；类型检查可提前发现字段缺失。
- 备选：Markdown/MDX 内容集合适合长文，但本项目是短结构化事实，TS 数据更直接；CMS 对当天交付过重。
- 影响：非技术编辑需要改 TS 文件，README 会给出字段说明和替换流程。

### 3. 路由与页面结构

采用静态目录路由：

| 路由 | 作用 |
|---|---|
| `/` | 首页：价值主张、关键数据、产品概览、能力、行业、案例、公司摘要、FAQ、联系 |
| `/products/` | 三个系列的列表与选型入口 |
| `/products/lq-s/` | LQ-S 全自动软水设备详情 |
| `/products/lq-ro/` | LQ-RO 反渗透纯水设备详情 |
| `/products/lq-d/` | LQ-D 智能加药系统详情 |
| `/about/` | 公司简介、历程、资质、案例、服务承诺 |
| `/contact/` | 联系方式、服务承诺、FAQ |
| `/404` | 未知路径回退 |

- 理由：扁平的 `/products/<slug>/` 比 `/products/softener/lq-s/` 更短、更利于分享和引用；三个产品不需要二级分类。
- 备选：单页锚点滚动实现快，但无法为每个产品提供独立可引用 URL，不满足“AI 正确引用”的目标。
- URL 采用短 slug（`lq-s` / `lq-ro` / `lq-d`）而非关键词长 slug，理由：系列名稳定、链接易分享，关键词交给 title/H1/正文；若客户更看重 URL 关键词，可整体迁移为 `lq-s-softener` 等，但需一次改完并做 301。
- 尾斜杠策略统一为 `trailingSlash: 'always'` + `build.format: 'directory'`，使 canonical、内链、sitemap 与静态托管目录结构一致，避免 301 链和重复 URL。
- 影响：导航从初始化阶段的锚点切换为真实路由；需要统一的 `navigation.ts` 和面包屑组件。

### 4. 设计系统：CSS 变量 + Astro scoped styles

全局 `src/styles/global.css` 定义颜色、字体、间距、按钮、卡片、容器、焦点态和 reduced-motion 基线；组件样式写在各自 `.astro` 文件的 `<style>` 中，使用全局 token。品牌主色 `#0B3D91`，辅色 `#3BA8E0`，不引入外部字体和 UI 库。

- 理由：保持零额外运行时依赖；Astro 自动作用域化样式，避免冲突；设计 token 让后续换色/换品牌成本低。
- 备选：Tailwind 能加速开发，但增加构建配置与类名噪音；CSS-in-JS 对静态站无收益。
- 影响：需要维护一套组件 CSS，新增页面时优先复用已有类与组件。

### 5. 占位视觉：本地 SVG，不引用外部图片

产品视觉、品牌图形和 OG 背景均使用本地 SVG/CSS 渐变占位，图片 `alt` 与产品名对应。真实图片到位后按固定路径替换即可。

- 理由：客户没有提供图片；外链占位图会带来可用性、版权和隐私风险；SVG 体积小、可无损缩放。
- 备选：Unsplash 等图库图片与“只用客户资料”的约束冲突，也可能让 AI 误判产品外观。
- 影响：首版视觉偏抽象；交付说明中标记“待替换素材清单”。

### 6. SEO/AI 可发现性作为基础设施，而不是页面补丁

- `BaseLayout` 统一生成 title 模板、description、canonical、OG/Twitter、robots、favicon 与全局 JSON-LD。
- `src/lib/seo.ts` 生成 Organization、WebSite、Product、FAQPage、BreadcrumbList 的 JSON-LD，页面按需注入。
- `@astrojs/sitemap` 生成 `sitemap-index.xml`；`src/pages/robots.txt.ts` 生成 robots；`src/pages/llms.txt.ts` 生成 AI 摘要。
- 所有关键事实以 HTML 文本输出，不依赖客户端渲染；每页唯一 h1，标题层级连续。
- 生产构建通过 `SITE_URL` 注入真实部署地址，避免把 `.example` 写进 canonical。

- 理由：AI 助手与搜索引擎的抓取方式不同，但共同依赖稳定 URL、清晰语义和一致事实；把规则收进布局层可以防止新页面漏配。
- 备选：只做 meta 标签、不做结构化数据，短期够用但无法让 AI 准确区分三个产品系列；只做 llms.txt 而不优化 HTML 则本末倒置。
- 影响：每新增页面必须传 `title`/`description` 并提供 JSON-LD；构建时若未设置 `SITE_URL`，需要在部署检查中拦截。

### 7. 部署：静态托管优先，临时隧道兜底

优先使用 Cloudflare Pages / Netlify / Vercel 的静态部署（有账号时），通过 Git 或 CLI 上传 `dist/`；无账号时使用 Cloudflare Quick Tunnel 把本地构建产物映射为临时公网 URL，作为“今天可访问”的兜底，并在交付说明中明确其有效期。

- 理由：静态站不需要服务器；平台自带 HTTPS、CDN 和自定义域名能力；临时隧道不需要账号，适合当天演示。
- 备选：客户提供的 SSH 服务器需要凭据、Nginx 配置和备案；没有凭据时不作为首选。
- 影响：临时链接不是长期官网；正式交付需要客户提供账号/域名或确认平台。

### 8. OpenSpec + AGENTS.md 管理变更

项目初始化即安装 OpenSpec，建立 `openspec/specs` 与变更记录；`AGENTS.md` 记录技术栈、命令、目录约定、内容规则、SEO 清单和部署流程。后续每次功能变更走 proposal → specs → design → tasks → apply → archive。

- 理由：多人/多 AI 协作时，口头约定容易丢失；把验收标准写成可校验的 spec，便于回归。
- 备选：只写 README，信息会随时间膨胀且缺少行为契约。
- 影响：小改动也需要维护 spec；通过模板和任务清单控制成本。

## Risks / Trade-offs

- **资料冲突：2012 注册 vs 2013 成立** → 首版统一用 2012 年注册成立；在 `docs/DELIVERY-NOTES.md` 标记，交付前请客户确认，确认后只改一个数据字段。
- **“行业第一”不可验证** → 首版不发布；如客户坚持，需要提供第三方证明并走广告合规审核。
- **`.example` 域名不可访问** → 所有 canonical/sitemap 由 `SITE_URL` 注入真实部署地址；代码中的 `.example` 只作为未配置时的本地回退。
- **临时隧道链接会失效、中国大陆访问不稳定** → 明确定位为演示链接；正式交付切换静态托管 + 客户域名，并提示备案要求。
- **无表单后端** → 不放置伪表单，只提供电话、邮箱、微信等真实可达路径；后续如需要表单，接入 Formspree/自建 API 并补充隐私说明。
- **Node 版本边界** → Astro 6 要求 Node ≥22.12，`sitemap@10` 要求 ≥22.22.1；当前 22.21.1 可能触发引擎警告。构建前升级到 Node 22.22+ 或 Node 24 LTS，并在 README 写明。
- **内容少、图片缺** → 用抽象 SVG 占位并保持可替换结构；交付说明列出待客户提供的素材，避免把占位图当成最终视觉。
- **FAQ 富结果政策变化** → 保留 FAQPage 结构化数据服务语义与 AI 解析，但不承诺 Google FAQ 富结果展示。

## Migration Plan

1. 初始化：Astro 配置、依赖、设计 token、数据层、布局与首页骨架（已完成）。
2. 实现：产品列表/3 个详情/关于/联系/404，接通导航与面包屑，补齐 JSON-LD、sitemap、robots、llms.txt。
3. 验证：`npm run check`、`npm run build`、本地 `npm run preview`，用链接检查、Lighthouse、结构化数据测试工具验收。
4. 部署：构建时注入 `SITE_URL`，上传 `dist/` 到静态平台；验证公网 URL、404、sitemap、canonical。
5. 交付：README、AGENTS.md、DELIVERY-NOTES、Git 提交与远端仓库；附已知限制与待确认事项。

回滚：静态站无状态，保留上一次构建产物或平台部署记录即可回滚；内容改动通过 Git revert。

## Open Questions

- 客户是否已有 Cloudflare / Netlify / Vercel 账号，还是接受临时隧道链接作为当天演示？
- 客户能否确认“2012 注册 / 2013 成立”的最终口径，以及是否提供“行业第一”的证明材料？
- 正式域名与 ICP 备案由谁负责，何时可以绑定？
- 真实 Logo、产品照片、工厂照片、案例配图何时提供？
