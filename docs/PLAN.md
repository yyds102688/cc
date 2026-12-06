# 澜启流体官网 · 交付方案

> 版本：v1.1｜日期：2026-12-06｜状态：P1–P5 完成；已部署到现有 VPS（http://78.18.1.243/）

## 0. 一句话方案

用 **Astro 6 + TypeScript + Vite** 构建纯静态多页官网，以 `src/data` 作为唯一事实源，把客户资料拆成可引用的产品参数、公司事实与 FAQ；通过语义化 HTML、逐页元数据、JSON-LD、sitemap、robots 与 llms.txt，让搜索引擎和 AI 助手“读得懂、引得到”；最后部署到静态托管，交付公网链接与 Git 仓库。

## 1. 交付目标与成功标准

### 必须交付

1. 可访问的公网链接。
2. 首页、产品列表页、3 个产品详情页、关于我们、联系我们；结构和路由自定。
3. 内容只使用客户资料；图片使用占位图。
4. Git 仓库 + README（运行、部署、使用的 AI 工具、给客户的说明）。
5. 本仓库中的 `AGENTS.md` 与 OpenSpec 规格。

### 成功标准

- 客户打开链接能看到完整、可信、移动端可用的官网。
- 每页有唯一 URL、title、description、canonical；产品参数可被机器读取。
- 搜索引擎与 AI 助手抓取时，得到一致的公司事实，不出现 2012/2013 矛盾或“行业第一”。
- 构建可复现：`npm install && npm run build` 能产出 `dist/`。
- 交付说明明确标注素材缺口、临时链接限制与待确认事项。

## 2. 已完成（P1–P3 + P5 文档）

| 项 | 证据 |
|---|---|
| Astro 6 + TS + Vite 工程 | `package.json`、`astro.config.mjs`、`tsconfig.json` |
| 依赖安装 | `package-lock.json`，393 packages |
| 类型检查 | `npm run check`：0 errors / 0 warnings / 0 hints |
| 生产构建 | `npm run build`：生成 `dist/` 与 `sitemap-index.xml` |
| 设计系统 | `src/styles/global.css`：品牌色、字体、间距、按钮、卡片、焦点态、reduced-motion |
| 布局与组件 | `BaseLayout`、Header、Footer、Logo、Icon、ProductCard、ProductVisual、SectionHeading |
| 内容层 | `src/data/`：公司、产品、历程、案例、FAQ、导航 |
| 首页 | Hero、数据条、产品概览、能力、行业、案例、公司摘要、FAQ、联系 |
| 响应式 | 1440 / 390 视口截图检查，无横向滚动；移动端菜单可开合 |
| SEO 基础 | title/description/canonical/OG/Twitter、Organization/Website/FAQPage JSON-LD、sitemap |
| 品牌资产 | 本地 SVG favicon、Pillow 生成 1200×630 OG 图与 apple-touch-icon |
| 规范 | `openspec init`、5 个能力规格、proposal/design/tasks 全部通过 strict 校验 |
| 文档 | `AGENTS.md`、`README.md`、`docs/DELIVERY-NOTES.md`、本方案 |
| 页面实现 | 产品列表、LQ-S/LQ-RO/LQ-D 详情、关于、联系、404，共 8 个 HTML 页面 |
| SEO 深化 | 逐页 metadata、Product/FAQ/Breadcrumb/ItemList/WebPage JSON-LD、robots、llms、sitemap lastmod |
| 质量验证 | 8 页链接检查 0 错误；360/768/1024/1440 无横向溢出；无 JS 可读；Lighthouse 全 100 |
| GEO 审计 | 五维 80/100（B 级），P0/P1/P2=0，八项自检全过；报告在 `docs/geo/` |
| Git / OpenSpec | 本地提交；OpenSpec 任务完成并归档（部署任务转入独立变更） |

公网部署按要求暂缓（P4），当前以本地静态预览 `http://127.0.0.1:4322/` 完成验收。

## 3. 技术架构

```text
src/data/*.ts  ──►  页面 / 组件  ──►  Astro 静态构建  ──►  dist/  ──►  静态托管
       │                  │
       └──► lib/seo.ts ───┴──► JSON-LD / canonical / sitemap / robots / llms.txt
```

### 3.1 Astro 静态输出

- `output: 'static'`，构建期生成 HTML/CSS；不引入 React/Vue/Svelte。
- 交互仅保留：移动端菜单、FAQ（原生 `<details>`）、滚动入场、header 滚动状态。
- 好处：首屏快、SEO 友好、AI 抓取稳定、部署成本低、无服务器运维。

### 3.2 内容单一事实源

- 公司、产品、历程、案例、FAQ、导航全部在 `src/data/`，页面只取数与排版。
- 产品用 TypeScript 类型约束（`Product`、`ProductModelTable`），型号表用列/行结构，避免页面手写参数。
- 改电话、地址、参数只改一个文件；JSON-LD 与可见内容同源。

### 3.3 设计系统

- 主色 `#0B3D91`、辅色 `#3BA8E0`、深色底 `#051632`；系统字体栈，无外部字体。
- 深色 Hero + 白色内容区 + 深色行业/联系区，形成节奏；卡片圆角、细边框、低饱和阴影。
- 产品视觉用本地 SVG 线稿占位，后续可无缝替换真实图片。
- 响应式断点 1080 / 900 / 680 / 430；无 JS 时正文可见。

## 4. 信息架构与路由

| 路由 | 页面 | 核心内容 | 主要 CTA |
|---|---|---|---|
| `/` | 首页 | 价值主张、关键数据、3 个产品、能力、行业、案例、公司摘要、FAQ、联系 | 查看产品 / 获取选型建议 |
| `/products/` | 产品列表 | 三条产品线、定位、适用场景、详情入口 | 进入系列 / 咨询 |
| `/products/lq-s/` | LQ-S 详情 | 双罐软水、型号表（S2/S5/S10）、特点、场景 | 获取选型资料 |
| `/products/lq-ro/` | LQ-RO 详情 | RO 纯水、型号表（RO1/RO3/RO10）、PLC/EDI、场景 | 获取选型资料 |
| `/products/lq-d/` | LQ-D 详情 | 在线监测、自动加药、远程、3 年数据 | 预约演示 / 试用 |
| `/about/` | 关于我们 | 简介、6000㎡/40+/120/800+、7 个历程、资质、案例、承诺 | 查看产品 / 联系 |
| `/contact/` | 联系我们 | 地址、双热线、邮箱、时间、公众号、销售联系人、FAQ | 拨号 / 邮件 |
| `/404` | 错误页 | 提示 + 返回首页/产品 | 返回 |

URL 规则：全小写、连字符、无中文、无 `.html`、无参数；尾斜杠统一 `always`，canonical 与 sitemap 一致。

## 5. 内容建模与事实治理

### 5.1 数据模块

- `company.ts`：全称、简介、地址、电话、邮箱、时间、公众号、资质、承诺、关键数据。
- `products.ts`：3 个系列、9 个型号/能力、参数表、特点、场景、SEO title/description。
- `history.ts`：2012–2025 七个节点。
- `cases.ts`：3 个化名案例。
- `faqs.ts`：4 个问答。
- `navigation.ts`：导航与后续面包屑映射。

### 5.2 必须处理的三处内容风险

| 风险 | 处理 | 状态 |
|---|---|---|
| 2012 注册 vs 2013 成立 | 首版统一 2012，`foundingDate` 单字段；交付说明请客户确认 | ✅ 已处理 |
| “行业第一” | 不发布；改用 800+ 客户、高新、ISO、专精特新、专利 | ✅ 已处理 |
| 800+ 客户口径 | 写“800+ 服务客户”，不写年度；建议客户补截止时间 | 🟡 待确认 |

### 5.3 素材策略

- Logo：文字「澜启流体 LANQI FLUID」+ 水滴图形。
- 产品图：本地 SVG 线稿（软水双罐、RO 膜组、加药系统）。
- OG 图：脚本生成，品牌色 + 核心主张 + 资质。
- 真实素材到位后只替换组件资源与 `alt`，不改页面结构。

## 6. SEO / AI 可发现性方案

### 6.1 技术 SEO

- 每页唯一 title / description / canonical / OG / Twitter；`lang="zh-CN"`。
- 每页一个 h1，标题层级连续；产品参数用 `<table>` + `caption`，关键信息用 `<dl>`。
- 核心内容构建期输出，禁用 JS 仍可阅读。
- `sitemap-index.xml` 排除 404；404 输出 `noindex,follow`。
- `robots.txt` 允许主流搜索引擎与检索型 AI 爬虫，指向 sitemap。
- 生产构建通过 `SITE_URL` 注入真实地址，杜绝 `.example` 进入线上 canonical。

### 6.2 结构化数据

- 全站：`Organization` + `WebSite`（`@id` 图谱互通）。
- 产品详情：`Product`（名称、描述、品牌、制造商、URL、`additionalProperty` 参数），**不伪造 offers/rating/review**。
- 首页/联系：`FAQPage`；产品详情：`BreadcrumbList`。
- 结构化数据与可见内容由同一数据生成。

### 6.3 AI 引用优化

- `/llms.txt`：品牌一句话介绍、关键事实、三个产品页、关于/联系页、资质。
- 每个产品页提供可引用的事实块：系列名、型号、处理量/产水量、脱盐率、适用场景。
- 全站实体一致：始终使用全称「澜启流体设备（苏州）有限公司」，避免与同名科技公司混淆。
- 矛盾信息先统一，再上线；否则 AI 会输出两种答案。
- 说明：llms.txt 非 Google 排名因素，定位是降低 AI 抓取与引用成本；不承诺收录或引用。

## 7. 部署方案

### 7.1 首选：静态托管

- 平台：Cloudflare Pages / Netlify / Vercel 任一（按客户账号可用性）。
- 构建：`SITE_URL=https://<real-domain> npm run build`，上传 `dist/`。
- 优点：HTTPS、CDN、自定义域名、回滚、预览环境。
- 需要：客户账号/仓库权限；正式域名需 DNS，国内服务器需 ICP 备案。

### 7.2 当天兜底：localhost.run SSH 反向隧道（已实测）

- 本机没有 Cloudflare/Netlify/Vercel 账号凭据；`cloudflared` 二进制下载受阻（GitHub 直连超时/约 3KB/s），因此 Quick Tunnel 本次未打通。
- 已用系统自带 `ssh` 实测 **localhost.run**：真实 `dist/` 产物通过公网 URL 返回 200，TLS 校验通过，内容与本地一致；serveo.net 作为第二兜底同样打通。
- 命令：

```bash
# 终端 1：只暴露 dist/
python3 -m http.server 8088 --bind 127.0.0.1 --directory dist

# 终端 2：建立公网隧道，日志中取 https://*.app.lhr.life
ssh -T -n -o StrictHostKeyChecking=accept-new \
  -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
  -o ServerAliveInterval=30 -R 80:localhost:8088 nokey@localhost.run
```

- 关键限制：随机临时域名、SSH 会话断开即失效、本机休眠/断网即挂；只能作为今天演示，不能作为长期官网。
- **当前注意**：调研时 `dist/` 只有首页，`/products/`、`/about/`、`/contact/`、`robots.txt`、`llms.txt` 仍为 404；完整页面构建后需用当天公网地址重建并复验全部路由。正式链接不能指向 `.example`。

### 7.3 当前采用：现有 VPS（Caddy + rsync，IP 模式）

- 已上线：**http://78.18.1.243/**。VPS 上仅运行 Caddy 静态文件服务，不安装 Node、不跑构建。
- 当前是裸 IP 模式：只监听 HTTP 80，无域名、无 TLS、无 CDN；443 未开放。
- 发布：`bash deploy/deploy.sh`，本地构建时注入 `SITE_URL`，rsync 上传到 `/var/www/lanqi`，并校验全部路由、404、sitemap、robots、llms。
- 服务器 `/var/www` 父目录不允许部署用户创建 `lanqi.prev`，脚本已改为告警并跳过备份；回滚依赖 Git + 可重建静态产物。
- 凭据放 `deploy/deploy.env`（已 gitignore），域名/SSH 不入库。
- 后续：客户提供域名后切换 HTTPS + 域名；可选 CDN 改善公网 TTFB。

### 7.4 不采用

- 动态 SSR：本站无登录/表单/实时数据，静态足够，避免服务器运维。
- 云托管平台：没有现成账号凭据；自管 VPS 更可控。

> 部署路径的实测细节见 `docs/research/deployment.md`（由部署调研子任务补充）。

## 8. 实施阶段

| 阶段 | 工作 | 产出 | 状态 |
|---|---|---|---|
| P0 初始化 | 工程、依赖、设计系统、内容层、首页、OpenSpec、AGENTS | 可运行骨架 + 方案 | ✅ 已完成 |
| P1 页面 | 产品列表、3 详情、关于、联系、404；真实路由与当前页高亮 | 8 个 HTML 页面 | ✅ 已完成 |
| P2 SEO | 逐页 metadata、Product/Breadcrumb/FAQ/ItemList JSON-LD、robots、llms、sitemap lastmod | 可抓取、可引用的页面 | ✅ 已完成 |
| P3 验证 | check/build、站内链接、Lighthouse、四档视口、无 JS、内容审计 | 验收记录 | ✅ 已完成 |
| P4 部署 | `SITE_URL` 构建、VPS/Caddy 上传、线上回归 | 公网链接 http://78.18.1.243/ | ✅ 已完成 |
| P5 交付 | README、交付说明、GEO 报告、Git 提交、OpenSpec 归档 | 仓库 + 文档 | ✅ 已完成（远端推送待配置） |

## 9. 验收结果

- [x] 7 个公开路由 + 404 全部可访问，导航/页脚无死链。
- [x] 三个产品详情参数与客户资料逐项一致；无编造型号/数值。
- [x] 全站无 2013/2012 并存、无“行业第一”。
- [x] `npm run check`、`npm run build` 通过。
- [x] 每页唯一 title/description/canonical/OG；JSON-LD 可解析；sitemap/robots/llms 正确。
- [x] 360 / 768 / 1024 / 1440 无横向滚动；键盘可操作；无 JS 可阅读。
- [x] Lighthouse 首页与产品详情：Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100。
- [x] `npm run check:site`：8 个 HTML 页面，0 errors / 0 warnings。
- [x] GEO 五维体检：80/100（B 级），P0/P1/P2 = 0，八项快速自检全部通过。
- [x] 公网链接可访问（HTTP）：8 条路由、404、sitemap、robots、llms 均已线上验证。
- [ ] 域名 + HTTPS + CDN（当前为裸 IP HTTP，长期形态待客户提供域名）。
- [ ] Git 远端仓库可访问（当前仅本地提交）。

## 10. GEO 审计结果

| 维度 | 得分 |
|---|---|
| 抓取与代理接入（25%） | 99 |
| RAG 可切块与提取度（20%） | 81 |
| 内容可引用度（20%） | 69 |
| 实体图谱与 E-E-A-T（20%） | 62 |
| 多 AI 平台适配（15%） | 84 |
| **综合** | **80 / 100（B）** |

- 11/11 爬虫放行；7/7 页面预渲染；7/7 sitemap 带 `lastmod`；真实 404、无 soft-404、无移动吞内页。
- 已修复：实体矛盾、产品级直答/FAQ、内容更新时间、E-E-A-T 信任信号、颜色对比度、Logo 可访问名称。
- 本地基线报告：[`docs/geo/GEO-AUDIT-2026-12-06.md`](geo/GEO-AUDIT-2026-12-06.md) / [HTML](geo/GEO-AUDIT-2026-12-06.html)。
- 线上复核（http://78.18.1.243/）：**79/100（B）**，P0=0、P1=0、P2=1；唯一 P2 为 TTFB P50 245.8ms。
- VPS 本机 TTFB 约 0.5ms，确认瓶颈为公网 RTT；当前裸 IP、无域名/CDN，应用层无法继续压低。线上报告：[`docs/geo/GEO-AUDIT-LIVE-2026-12-06.md`](geo/GEO-AUDIT-LIVE-2026-12-06.md)。
- 后续绑定域名/CDN 后可复测；补充官方 `sameAs`、证书编号与第三方权威引用可继续提升。

## 11. 风险与待确认

1. **部署账号/域名**：无账号时先用临时隧道；正式域名/备案需客户提供。
2. **成立年份**：客户确认前，2012 口径是暂定；改一个字段即可全站同步。
3. **素材缺失**：真实 Logo/照片/证书未提供，首版为占位视觉。
4. **Node 版本**：当前固定 22.23.5；`sitemap@10` 要求 ≥22.22.1。
5. **AI 引用不可承诺**：只保证可抓取、事实一致、结构清晰，不承诺被某平台收录/引用。
6. **合规**：绝对化用语、客户案例授权、图片版权需客户确认。
7. **GEO simulate**：`geo_audit_simulate` 因当前模型未返回正文而未能生成模拟召回结果；审计其余工具已完成。

## 12. 下一步

1. 客户确认 2012/2013 口径、行业第一表述与素材清单。
2. 提供正式域名、DNS 与备案信息，切换 HTTPS + 域名并复测。
3. 配置 Git 远端并推送。
4. 可选：接入 CDN/边缘缓存，将公网 TTFB 从 245.8ms 压到 200ms 以内。

> 完整规格见 `openspec/changes/archive/`；协作约定见 `AGENTS.md`。
