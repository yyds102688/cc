# AGENTS.md

本文件面向在此仓库工作的 AI 代理与人类协作者。目标：在不编造事实、不破坏既有验收标准的前提下，把「澜启流体」官网做成可被搜索引擎与 AI 助手正确理解、正确引用的静态站点。

## 1. 项目定位

- 客户：澜启流体设备（苏州）有限公司（简称「澜启流体」），工业水处理设备研发、制造与运维。
- 站点：企业官网，纯静态。至少包含首页、产品列表、3 个产品详情、关于我们、联系我们；另有 404。
- 内容边界：**只使用客户提供的企业资料**。没有提供的数字、型号、认证、案例、联系方式和图片，不得编造。
- 本项目为面试演示项目，企业信息为虚构；线上页脚必须保留演示声明，直到客户提供真实资料并明确要求移除。

## 2. 技术栈

| 项目 | 选择 |
|---|---|
| 框架 | Astro 6（`output: 'static'`） |
| 语言 | TypeScript（`astro/tsconfigs/strict`） |
| 构建 | Vite（由 Astro 集成） |
| 样式 | 原生 CSS + CSS 变量 + Astro scoped styles |
| 站点地图 | `@astrojs/sitemap` |
| 规范 | OpenSpec 2.3（`@fission-ai/openspec`） |
| 运行时 | Node.js 22.23.5（见 `.nvmrc`；最低 22.22.1 以满足 sitemap 依赖） |
| 包管理 | npm（提交 `package-lock.json`） |

不要引入 React/Vue/Svelte、Tailwind、UI 组件库、外部字体或图库图片；当前页面不需要客户端 hydration。

## 3. 常用命令

```bash
npm install                  # 安装依赖
npm run dev                  # 本地开发，默认 http://localhost:4321
npm run check                # TypeScript + Astro 诊断
npm run check:site           # 构建产物链接/锚点/metadata/JSON-LD/sitemap 验收
npm run build                # 产出 dist/ 纯静态文件
npm run preview              # 预览 dist/
npm run spec:list            # 查看 OpenSpec 变更
npm run spec:validate        # 严格校验全部规格
npx openspec list --specs
npx openspec validate --all --strict
```

本机 npm 默认缓存目录可能不可写。若出现 `EACCES` / `_logs` 权限错误，使用显式缓存：

```bash
npm install --cache /Users/caicaihongsheng/Desktop/test/.npm-cache
```

## 4. 目录职责

```text
src/
├── data/           # 唯一事实源：公司、产品、历程、案例、FAQ、导航
├── lib/            # SEO / JSON-LD 构造与绝对 URL
├── layouts/        # BaseLayout：head、结构化数据、页头页脚、reveal 脚本
├── components/     # Header/Footer/Logo/Icon/ProductCard/ProductVisual/...
├── pages/          # 路由页面；产品详情使用 /products/[slug].astro
└── styles/         # 全局设计 token 与基础样式
public/             # favicon、OG 图、apple-touch-icon、静态文件
openspec/           # 主规格与变更提案
docs/               # 方案、调研、交付说明
scripts/            # 可复现的资产生成脚本
```

页面只负责「取数据 + 排版」；公司信息、产品参数、联系方式一旦硬编码进模板，视为缺陷。

## 5. 内容规则（硬约束）

1. **单一事实源**：所有对外事实来自 `src/data/*.ts`。改电话、地址、参数只改数据文件。
2. **成立年份**：客户资料内部冲突（2012 注册 vs 2013 成立）。当前 `company.establishedYear = 2012`，全站只能出现一种口径；客户确认后只改这个字段。见 `docs/DELIVERY-NOTES.md`。
3. **禁用绝对化用语**：不发布「行业第一」「领先」「唯一」「最」等不可验证表述；除非客户提供可核验证明材料并书面确认。
4. **参数零编造**：只写客户资料中出现的型号与数值。没有的字段不要补；宁可留空或说明「以选型方案为准」。
5. **案例化名**：保留「客户名称经客户同意后使用化名」的说明。
6. **联系方式**：地址、双热线、邮箱、工作时间、公众号、销售联系人均来自 `company.ts`；不得写真实域名（客户域名是 `.example`）。
7. **图片**：当前全部为本地 SVG/CSS 占位图；替换真实图片时同步更新 `alt`，禁止引入未授权图库图片。
8. **演示声明**：页脚「本站为面试演示项目，企业信息为虚构」在真实客户上线前不得删除。

## 6. 路由与 URL 约定

```text
/                         首页
/products/                产品列表
/products/lq-s/           LQ-S 全自动软水设备
/products/lq-ro/          LQ-RO 反渗透纯水设备
/products/lq-d/           LQ-D 智能加药系统
/about/                   关于我们
/contact/                 联系我们
/404                      错误页（noindex）
```

- 全小写、连字符、无中文、无 `.html` 后缀、无查询参数。
- 尾斜杠策略：`trailingSlash: 'always'` + `build.format: 'directory'`。canonical、内链、sitemap 必须一致。
- 内链锚文本用产品名/型号，不要写「点击这里」。
- 页头/页脚导航配置在 `src/data/navigation.ts`；新增页面必须同步更新导航、页脚和 sitemap 验收。

## 7. 设计系统

- 主色 `#0B3D91`，辅色 `#3BA8E0`，深色底 `#051632`；中性色与间距见 `src/styles/global.css` 的 `:root`。
- 字体使用系统中文字体栈，不加载完整 CJK 字体文件。
- 组件样式写在各自 `.astro` 的 `<style>` 中；跨组件可复用样式放全局 token/utilities。
- 响应式断点：`1080px`、`900px`、`680px`、`430px`。必须在 360 / 768 / 1024 / 1440 宽度验证无横向滚动。
- 动效：reveal、虚线流动、hover 位移；必须尊重 `prefers-reduced-motion`。
- 无 JS 时正文必须可见：reveal 的初始隐藏样式只挂在 `html.js` 下。

## 8. SEO / AI 可发现性清单

每个公开页面必须：

- 通过 `BaseLayout` 传入唯一 `title`、`description`；canonical 自动生成。
- 每页恰好一个 `<h1>`，标题层级连续（h1 → h2 → h3）。
- 产品详情：`Product` + `BreadcrumbList` JSON-LD；含 FAQ 的页面：`FAQPage` JSON-LD；全站：`Organization` + `WebSite`。
- 结构化数据与页面可见内容同源，不得只给爬虫看、不给用户看。
- 404 使用 `noindex,follow`，且不进 sitemap。
- 每次改动后执行 `npm run check:site`；GEO 体检记录见 `docs/GEO-AUDIT.md`，部署后用真实域名重跑。
- 构建产物包含 `sitemap-index.xml`、`robots.txt`；根路径提供 `llms.txt`。
- 生产构建必须注入真实 `SITE_URL`，否则 canonical/sitemap 会落到 `.example`：

```bash
SITE_URL=https://<real-domain> npm run build
```

- OG 图固定 1200×630（`public/og-default.png`），由 `scripts/generate-og.py` 生成；改品牌文案后重跑脚本。

## 9. OpenSpec 工作流

- 已初始化：`openspec/config.yaml`（spec-driven，zh-CN）、`.agents/skills/openspec-*`。
- 已完成变更：`openspec/changes/archive/2026-12-06-add-lanqi-fluid-website/`、`openspec/changes/archive/2026-12-06-fix-ui-and-production-rollout/`；主规格已合并到 `openspec/specs/`。
- 规格能力域：`site-shell`、`product-catalog`、`company-profile`、`contact-inquiry`、`seo-ai-discovery`、`production-delivery`。
- 改行为前先读对应主规格；需求变化走新的 change，不要直接改 `openspec/specs/`。
- 新变更流程：proposal → specs → design → tasks → apply → validate → archive。
- 提交前执行 `npx openspec validate --all --strict`，并确认变更任务状态与代码一致。

## 10. 部署

- 当前线上：`https://velmov.com/`（VPS + Caddy，Let's Encrypt 自动 HTTPS；DNS 托管在 Cloudflare，DNS-only）。
- 站点是纯静态：`npm run build` 生成 `dist/`，可部署到 Cloudflare Pages / Netlify / Vercel / 任意静态托管。
- 自管 VPS 方案：Caddy 静态服务 + rsync 上传，脚本在 `deploy/`，手册见 `deploy/README.md`。`deploy/deploy.env`（域名、SSH、密钥路径）已 gitignore，禁止提交。
- 发布：`bash deploy/deploy.sh`；`setup-vps.sh` 会创建 `/var/www/lanqi.prev` 备份目录，发布时自动同步上一版，回滚见 `deploy/README.md`。
- 部署时设置 `SITE_URL` 为真实公网地址；验证首页、三个产品页、sitemap、robots、llms.txt、404。
- 没有正式账号/域名时，可用 localhost.run SSH 反向隧道作为当天演示链接（已实测 200）；临时链接会失效，不能当作长期官网。详见 `docs/research/deployment.md`。
- 不要在代码或文档中写入真实密钥；部署凭据只放在平台环境变量或本地未提交配置中。

## 11. Git 约定

- 分支：`main` 保持可构建；改动使用 `feat/...`、`fix/...`、`docs/...`。
- 提交信息：`feat: ...`、`fix: ...`、`docs: ...`、`chore: ...`，一次提交只做一类事。
- 不提交 `node_modules/`、`dist/`、`.astro/`、`.env*`、浏览器 profile 和本地截图。
- 提交前必须执行：`npm run check`、`npm run build`、`npx openspec validate --all --strict`。

## 12. 完成定义（Definition of Done）

- [ ] 页面/路由齐全，导航和页脚无死链。
- [ ] 所有事实可在 `src/data` 找到出处；无编造、无 2012/2013 并存、无「行业第一」。
- [ ] `npm run check`、`npm run build` 通过。
- [ ] 360/768/1024/1440 视口无横向滚动；键盘可操作；无 JS 可阅读。
- [ ] 每页 title/description/canonical/OG 唯一；JSON-LD 可解析；sitemap/robots/llms.txt 正确。
- [ ] 公网链接可访问，404 与 sitemap 已验证；README 与交付说明已更新。
- [ ] Git 工作区干净，OpenSpec 变更可归档。
