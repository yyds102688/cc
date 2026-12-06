# 澜启流体官网

澜启流体设备（苏州）有限公司的工业水处理设备企业官网。Astro 6 + TypeScript + Vite 静态站点，面向搜索引擎与 AI 助手做内容与结构化数据优化。

> 本项目为面试演示项目，企业信息为虚构。
> 在线演示：**https://velmov.com/** ｜ 源码仓库：**https://github.com/yyds102688/cc**

## 当前状态

| 模块 | 状态 |
|---|---|
| Astro 工程 / TypeScript / Vite | ✅ 已初始化 |
| 设计系统、布局、页头页脚、首页 | ✅ 已实现 |
| 产品列表、3 个产品详情、关于、联系、404 | ✅ 已实现（8 个 HTML 页面） |
| SEO 基础设施（canonical / OG / JSON-LD / sitemap） | ✅ 已逐页接入 |
| robots.txt / llms.txt / 404 noindex | ✅ 已实现 |
| GEO 五维体检 | ✅ 本地 80/100（B 级）；线上 79/100（B 级），P0/P1=0 |
| 公网部署链接 | ✅ https://velmov.com/（VPS + Caddy，Let's Encrypt 自动 HTTPS） |
| OpenSpec 规格与变更 | ✅ 已归档，主规格已合并 |
| AGENTS.md / README / 交付说明 | ✅ 已编写 |

## 技术栈

- **Astro 6**：静态输出，构建期生成 HTML，无客户端框架 hydration
- **TypeScript**：严格模式（`astro/tsconfigs/strict`）
- **Vite**：由 Astro 集成，负责构建与开发服务器
- **原生 CSS**：CSS 变量 + Astro scoped styles；不加载外部字体
- **`@astrojs/sitemap`**：生成 sitemap
- **OpenSpec 2.3**：规格驱动变更管理
- **Node.js 22.23.5**（见 `.nvmrc`；最低 22.22.1 以满足 sitemap 依赖）

## 本地运行

```bash
# 1. 安装依赖（Node 22+）
npm install

# 2. 启动开发服务器
npm run dev
# http://localhost:4321

# 3. 类型与 Astro 检查
npm run check

# 4. 生产构建 + 本地预览
npm run build
npm run preview

# 5. 静态产物验收（链接 / 锚点 / metadata / JSON-LD / sitemap）
npm run check:site
```

> 本机若遇到 npm 缓存目录权限错误（`EACCES` / `_logs`），可显式指定可写缓存：
> `npm install --cache /Users/caicaihongsheng/Desktop/test/.npm-cache`

## 构建与部署

站点是纯静态产物，`npm run build` 生成 `dist/`，可部署到 Cloudflare Pages、Netlify、Vercel、VPS 或任意静态托管。

### 当前线上

- 地址：**https://velmov.com/**
- 形态：现有 VPS + Caddy 静态托管，Let's Encrypt 自动 HTTPS，HTTP 自动 301/308 到 HTTPS
- 发布命令：`bash deploy/deploy.sh`
- 回滚：`setup-vps.sh` 会创建 `/var/www/lanqi.prev` 备份目录，每次发布自动同步上一版

### 部署到 VPS（Caddy + rsync，已备好脚本）

VPS 上只需要 Caddy 提供静态文件服务，Node 只用于本机构建。完整手册见 [`deploy/README.md`](deploy/README.md)。

```bash
cp deploy/deploy.env.example deploy/deploy.env   # 填域名 + SSH 信息（该文件不提交）
bash deploy/setup-vps.sh                         # 一次性：装 Caddy、建目录、写配置、自动 HTTPS
bash deploy/deploy.sh                            # 每次发布：构建 → rsync → 线上校验
```

- `deploy/deploy.env` 已被 `.gitignore` 忽略，服务器地址与密钥路径不会入库。
- 脚本会断言 canonical / sitemap 使用真实域名，并逐个路由做线上 200 校验、检查 404 与 HTTP→HTTPS 跳转。
- 上一版保留在服务器 `/var/www/lanqi.prev`，可快速回滚。

```bash
# 用真实公网地址构建；canonical / OG / sitemap 都会使用该地址
SITE_URL=https://your-domain.example npm run build
```

部署检查清单：

- [ ] 首页、`/products/`、3 个产品详情、`/about/`、`/contact/` 返回 200
- [ ] 未知路径返回 404，且带 `noindex`
- [ ] `/sitemap-index.xml`、`/robots.txt`、`/llms.txt` 可访问
- [ ] canonical、`og:url`、sitemap 中的域名与线上地址一致
- [ ] HTTPS 正常，移动端无横向滚动

没有正式托管账号/域名时，已实测可用 **localhost.run SSH 反向隧道**（系统自带 `ssh`，零账号零安装）生成当天可访问的临时链接：

```bash
# 终端 1：只暴露 dist/，不要暴露项目根目录
python3 -m http.server 8088 --bind 127.0.0.1 --directory dist

# 终端 2：建立隧道，终端会打印 https://*.app.lhr.life
ssh -T -n -o StrictHostKeyChecking=accept-new \
  -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
  -o ServerAliveInterval=30 -R 80:localhost:8088 nokey@localhost.run
```

临时链接随进程/断网/休眠失效，不能作为长期官网；完整路由构建后需用当天公网地址重建（`SITE_URL=... npm run build`）再复验。部署调研与实测记录见 [`docs/research/deployment.md`](docs/research/deployment.md)。

## 目录结构

```text
src/
├── data/           # 公司、产品、历程、案例、FAQ、导航（单一事实源）
├── lib/            # SEO / JSON-LD / 绝对 URL
├── layouts/        # BaseLayout
├── components/     # Header、Footer、Logo、Icon、ProductCard、ProductVisual…
├── pages/          # 路由页面
└── styles/         # 设计 token 与全局样式
public/             # favicon、OG 图、apple-touch-icon
openspec/           # 主规格与变更提案
docs/               # 方案、调研、交付说明
scripts/            # 可复现资产生成（OG 图等）
```

## 内容维护

所有对外事实集中在 `src/data/`：

| 文件 | 内容 |
|---|---|
| `company.ts` | 公司名、简介、地址、电话、邮箱、资质、服务承诺、关键数据 |
| `products.ts` | 3 个产品系列、型号参数表、特点、场景、SEO 文案 |
| `history.ts` | 发展历程 |
| `cases.ts` | 典型案例 |
| `faqs.ts` | 常见问题 |
| `navigation.ts` | 导航项 |

修改内容后执行 `npm run check && npm run build`。**不要直接在页面模板中硬编码公司信息或产品参数。**

### 内容注意

- 客户资料存在「2012 注册 / 2013 成立」冲突，当前统一采用 **2012 年注册成立**，交付前需客户确认。
- 「行业第一」属于不可验证的绝对化表述，未进入对外文案；如客户坚持，需要提供可核验证明。
- 当前产品图为本地 SVG 占位图，真实 Logo / 产品照片到位后按组件接口替换，并同步 `alt`。
- 页脚保留「面试演示项目、企业信息为虚构」声明，真实上线前由客户决定是否移除。

## SEO 与 AI 可发现性

- 每页唯一 title / description / canonical / OG，`lang="zh-CN"`
- 全站 `Organization` + `WebSite` JSON-LD；产品详情 `Product` + `BreadcrumbList`；FAQ 页 `FAQPage`
- sitemap 排除 404；404 `noindex,follow`
- `/llms.txt` 提供可引用的品牌事实与页面索引
- 核心文字全部是构建期 HTML，不依赖 JavaScript
- 结构化数据与页面可见内容同源，不伪造 offers / ratings

详细规范见 [`AGENTS.md`](AGENTS.md)、[`docs/research/seo-aeo.md`](docs/research/seo-aeo.md)。

## GEO 审计（dsh-plugin-geo-audit）

### 线上复核（当前交付地址）

- 地址：`https://velmov.com/`（VPS + Caddy，Let's Encrypt 自动 HTTPS）
- 综合 **79/100（B 级）**；P0=0、P1=0、P2=1
- 抓取接入 96、RAG 切块 81、内容可引用度 69、实体图谱 62、多 AI 平台适配 84
- 八项快速自检：7 项通过、1 项告警（TTFB P50 245.8ms）
- 剩余 P2：TTFB 受公网 RTT 影响；VPS 本机 TTFB 约 0.5ms，应用层无法继续压低。域名已绑定 `https://velmov.com/`，如需继续优化可接入 CDN。
- 报告：[Markdown](docs/geo/GEO-AUDIT-LIVE-2026-12-06.md) · [HTML](docs/geo/GEO-AUDIT-LIVE-2026-12-06.html)

### 本地基线

- 地址：`http://127.0.0.1:4322/`，综合 **80/100（B 级）**，P0/P1/P2=0。
- 报告：[Markdown](docs/geo/GEO-AUDIT-2026-12-06.md) · [HTML](docs/geo/GEO-AUDIT-2026-12-06.html)

已落地：sitemap lastmod、消除实体矛盾、产品级直答与 FAQ、内容更新日期、Organization 信任信号、颜色对比度与导航状态修复。

## OpenSpec

```bash
npx openspec list --specs
npx openspec validate --all --strict
```

变更已归档到 `openspec/changes/archive/`（首版站点、UI/部署修复两个变更），能力规格已合并到 `openspec/specs/`。后续新需求走新的 change。

## 使用的 AI 工具与协作方式

- **DeepSeek Harness / DeepSeek Flash**：作为主开发代理，完成项目初始化、设计系统、内容建模、页面实现与文档。
- **OpenSpec**：把需求拆成可校验的能力规格与任务清单，减少多轮改动中的遗漏。
- **Agent Teams（子代理）**：并行完成 SEO/AEO 调研与公网部署路径验证，产出 `docs/research/` 下的调研文档。
- **Chrome Headless + CDP**：本地截图与响应式/横向溢出检查。
- **Python + Pillow**：生成 1200×630 OG 图与 apple-touch-icon（`scripts/generate-og.py`）。

AI 生成的内容均以客户资料为准；发现资料冲突时不自行编造，而是在交付说明中标注待确认项。

## 文档索引

- [`AGENTS.md`](AGENTS.md)：AI/人类协作约定、技术约定、完成定义
- [`docs/PLAN.md`](docs/PLAN.md)：完整交付方案与实施阶段
- [`docs/DELIVERY-NOTES.md`](docs/DELIVERY-NOTES.md)：资料冲突、素材缺口、部署与待确认事项
- [`docs/research/seo-aeo.md`](docs/research/seo-aeo.md)：SEO / AEO 调研
- [`docs/research/deployment.md`](docs/research/deployment.md)：部署路径验证
- [`docs/GEO-AUDIT.md`](docs/GEO-AUDIT.md)：GEO 体检结论与整改记录
- [`docs/geo/GEO-AUDIT-LIVE-2026-12-06.md`](docs/geo/GEO-AUDIT-LIVE-2026-12-06.md)：线上 GEO 报告
- [`docs/geo/GEO-AUDIT-LIVE-2026-12-06.html`](docs/geo/GEO-AUDIT-LIVE-2026-12-06.html)：线上 GEO 可视化报告
- [`docs/geo/GEO-AUDIT-2026-12-06.md`](docs/geo/GEO-AUDIT-2026-12-06.md)：本地基线 GEO 报告
- [`openspec/specs/`](openspec/specs/)：已归档的能力规格
- [`openspec/changes/archive/2026-12-06-add-lanqi-fluid-website/`](openspec/changes/archive/2026-12-06-add-lanqi-fluid-website/)：本次变更的提案、设计与任务
