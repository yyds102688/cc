# 交付说明（Delivery Notes）

> 版本：v1.0（已部署）｜日期：2026-12-06｜项目：澜启流体官网

## 1. 当前交付物

- Astro 6 + TypeScript + Vite 工程，`npm run dev` / `build` / `preview` 可用。
- 8 个 HTML 页面：首页、产品列表、LQ-S/LQ-RO/LQ-D 详情、关于、联系、404。
- 设计系统、全局布局、页头页脚、移动端菜单、当前页导航高亮、面包屑、产品参数表。
- 类型化内容层：`src/data/`，公司事实、产品参数、案例、FAQ 的唯一来源。
- SEO：每页唯一 title/description/canonical/OG；Organization/WebSite/WebPage/Product/Breadcrumb/FAQ/ItemList JSON-LD；sitemap（带 lastmod）、robots.txt、llms.txt、404 noindex。
- GEO：五维体检 80/100（B 级），P0/P1/P2=0；报告在 `docs/geo/`。
- `AGENTS.md`、`README.md`、`docs/PLAN.md`、OpenSpec 变更已归档，主规格已合并到 `openspec/specs/`。
- 占位视觉：本地 SVG 产品示意图、文字 Logo、1200×630 OG 图。

已部署：现有 VPS + Caddy，公网地址 **https://velmov.com/**（Let's Encrypt 自动 HTTPS；DNS 在 Cloudflare）。尚未完成：Git 远端推送、CDN。

## 2. 客户资料中的冲突与处理

### 2.1 成立年份：2012 还是 2013

客户资料同时出现：

- 公司简介：“成立于 **2013 年**”
- 发展历程：“**2012** 公司在苏州注册成立”

同一网站出现两种成立年份，会让搜索引擎与 AI 助手输出矛盾事实，也会削弱客户信任。首版处理：

- 全站统一使用 **2012 年注册成立**（时间线更具体、可核验）；
- `company.establishedYear = 2012`，Organization JSON-LD 的 `foundingDate` 使用该字段；
- 未在任何页面同时写 2013；
- 请客户确认最终对外口径。若最终采用“2012 注册、2013 正式运营”，建议全站统一为“2012 年注册成立，2013 年正式运营”，并只保留一个 `foundingDate`。

### 2.2 “行业第一”

客户简介写“澜启流体是行业第一的水处理品牌”。该表述属于不可验证的绝对化用语，存在《广告法》第九条合规风险，也会降低 AI 引用意愿。

首版处理：**不发布**“行业第一”。改用客户资料中可核验的事实：800+ 客户、国家高新技术企业、ISO 9001、江苏省专精特新、23 项实用新型专利 + 4 项发明专利。

如客户坚持使用，需要提供第三方排名/认证/审计证明，并由客户书面确认承担合规责任。

### 2.3 “800+ 客户”口径

客户只写“服务客户超过 800 家 / 突破 800 家”，未说明累计还是年度、统计截止时间。首版使用“800+ 服务客户”，不写“每年”“年度”。建议客户补充统计口径与截止时间。

## 3. 素材缺口

| 素材 | 当前处理 | 客户需提供 |
|---|---|---|
| Logo | 文字「澜启流体 LANQI FLUID」+ 水滴图形占位 | SVG/AI/PNG 源文件、安全间距、反白规范 |
| 产品图 | 本地抽象 SVG 示意图 | 三个系列实拍图/渲染图，含透明底或统一背景 |
| 工厂/团队图 | 无 | 6000㎡ 基地、研发/生产场景照片 |
| 案例图 | 无 | 三个案例的现场照片（需客户授权） |
| 资质证书 | 文字展示 | 高新、ISO 9001、专精特新证书扫描件/编号 |
| 品牌字体 | 系统中文字体栈 | 如有品牌字体，提供 woff2 授权文件 |
| 域名 | `.example` 占位 | 真实域名与 DNS 管理权限 |

替换图片时保持组件接口不变，并同步更新 `alt` 文本；不要使用未授权图库图片。

## 4. 部署与域名

- 客户规划域名 `www.lanqi-fluid.example` 是保留后缀，**不可真实访问**，仅用于占位与本地预览。
- 生产构建必须注入真实地址：`SITE_URL=https://<real-domain> npm run build`，否则 canonical/sitemap/OG 会指向 `.example`。
- 当前采用自管 VPS：Caddy 静态服务 + rsync 上传，脚本在 `deploy/`，手册见 `deploy/README.md`；域名/SSH 配置放 `deploy/deploy.env`（已 gitignore）。
- 首选长期方案（备选）：Cloudflare Pages / Netlify / Vercel 静态托管 + 客户自有域名；需要客户提供账号或仓库权限。
- 当天演示兜底（已验证）：localhost.run SSH 反向隧道，零账号零安装；链接随机、随会话失效，不能作为长期官网。cloudflared 因本机下载受阻本次未打通。
- 若使用中国大陆服务器/域名，需客户完成 ICP 备案；这是当前项目无法代办的事项。

## 5. 功能边界

- 不包含 CMS/后台、在线支付、会员、服务端表单、数据库。
- 联系动作使用电话、邮箱、微信；不放置无法真实提交的表单，也不伪造“提交成功”。
- 不伪造 Product 的 offers / rating / review；B2B 设备没有公开交易数据时，结构化数据只写名称、描述、品牌、制造商、参数。
- FAQPage 保留用于语义与 AI 解析，但不承诺 Google FAQ 富结果（2023 年起仅限权威政府/卫生站点）。

## 6. 待客户确认清单

| # | 事项 | 影响 | 建议 |
|---|---|---|---|
| 1 | 成立年份统一口径（2012 / 2013 / 2012 注册 + 2013 运营） | 全站文案、JSON-LD、llms.txt | 采用 2012 注册，或补“2013 正式运营” |
| 2 | “行业第一”是否保留 | 合规、品牌表述 | 删除或提供证明材料 |
| 3 | 800+ 客户统计口径与截止时间 | 文案严谨性 | 补“截至 YYYY 年 MM 月” |
| 4 | 真实 Logo / 产品图 / 工厂图 / 案例图 | 视觉完成度 | 提供源文件与授权 |
| 5 | 资质证书编号、发证机构、有效期 | 信任与结构化数据 | 提供扫描件/编号 |
| 6 | 正式域名、DNS、ICP 备案 | 上线地址 | 客户提供或确认平台域名 |
| 7 | 部署账号/服务器 SSH | 公网交付 | 提供账号或接受临时隧道 |
| 8 | 页脚演示声明是否保留 | 合规/演示性质 | 真实上线前由客户决定 |
| 9 | 是否需要在线留言表单 | 功能范围 | 需要则确认后端/隐私政策 |

## 7. 验收清单（开发完成）

- [x] `npm run check` 通过（0 errors / 0 warnings / 0 hints）
- [x] `npm run build` 通过，生成 8 个 HTML 页面
- [x] `npm run check:site`：链接/锚点/资源 0 错误，metadata/H1/JSON-LD 0 错误
- [x] 360 / 768 / 1024 / 1440 四档视口无横向滚动
- [x] 无 JS 时正文仍可读（`html.js` 才启用 reveal 动画）
- [x] Lighthouse 首页与产品详情：Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100
- [x] 全部公开路由、404、robots.txt、llms.txt、sitemap 均可访问（本地静态预览）
- [x] 2012/2013 口径统一、无「行业第一」、产品参数与资料一致
- [x] GEO 五维体检 80/100（B 级），P0/P1/P2=0，八项自检通过
- [x] 公网链接可访问：https://velmov.com/；8 条路由、404、sitemap、robots、llms 线上验证通过
- [x] 线上 GEO 复核：79/100（B），P0/P1=0，仅 P2 TTFB 网络层限制
- [ ] Git 远端仓库（当前仅本地提交）
- [ ] 正式域名 / HTTPS / ICP 备案 / CDN（待客户提供）

## 8. 上线前回归命令

```bash
npm run check
npm run build
npm run check:site
npx openspec validate --all --strict
SITE_URL=https://<real-domain> npm run build
npm run preview
```

重点检查：导航无死链、404 noindex、sitemap 域名、canonical、JSON-LD 可解析、移动端无溢出、电话/邮箱链接可用。
