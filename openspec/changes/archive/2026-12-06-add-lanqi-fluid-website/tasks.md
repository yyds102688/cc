# Tasks

## 1. 项目初始化

- [x] 1.1 建立 Astro 6 + TypeScript + Vite 工程，配置 `astro.config.mjs`、`tsconfig.json`、`.gitignore`、`.nvmrc`；验证 `npm run check` 通过
- [x] 1.2 安装 `astro`、`@astrojs/sitemap`、`@astrojs/check`、`typescript`、`@fission-ai/openspec`；验证 `node_modules` 与 `package-lock.json` 生成
- [x] 1.3 执行 `openspec init`，选择 DSH 工具与 zh-CN 语言；验证 `openspec/config.yaml`、`.agents/skills/` 与 `openspec/` 目录存在
- [x] 1.4 编写 `AGENTS.md`，覆盖技术栈、命令、目录职责、内容规则、SEO 清单、部署与 OpenSpec 工作流；验证文件存在且命令可照做
- [x] 1.5 建立 `README.md` 初版，写明本地运行、构建、目录结构与内容维护方式；验证按 README 命令可从零启动

## 2. 内容层与设计基础

- [x] 2.1 将公司、产品、历程、案例、FAQ、导航整理为类型化数据模块；验证 `src/data/*.ts` 通过 TypeScript 检查且字段与客户资料逐项对应
- [x] 2.2 建立全局设计 token（色板、字体、间距、按钮、卡片、焦点态、reduced-motion）；验证 `global.css` 被布局引用、页面无样式缺失
- [x] 2.3 实现 `BaseLayout`、页头、页脚、Logo、SectionHeading、Icon、ProductCard、ProductVisual；验证首页可渲染且移动端菜单可开合
- [x] 2.4 完成首页首版：Hero、关键数据、产品概览、能力、行业、案例、公司摘要、FAQ、联系；验证 `npm run dev` 可访问且无控制台错误

## 3. 页面实现

- [x] 3.1 实现 `/products/` 产品列表页，展示三个系列及详情入口；验证三个链接均可进入对应详情页
- [x] 3.2 实现 `/products/[slug]` 动态详情页，覆盖 LQ-S、LQ-RO、LQ-D 的描述、特点、场景、参数表、相关产品与 CTA；验证三个 URL 均返回正确内容
- [x] 3.3 实现产品详情页面包屑与相关产品导航；验证面包屑链接、返回列表路径和同系列推荐正确
- [x] 3.4 实现 `/about/` 关于我们页，覆盖简介、七个历程节点、五项资质、三个案例、四条服务承诺；验证全部内容可见且无 2013/行业第一
- [x] 3.5 实现 `/contact/` 联系我们页，覆盖地址、双热线、邮箱、工作时间、公众号、销售联系人、服务承诺与 FAQ；验证 `tel:`/`mailto:` 链接正确
- [x] 3.6 实现 `/404` 页面与静态托管回退，输出 `noindex,follow`；验证访问未知路径显示 404、可返回首页/产品列表且不被 sitemap 收录
- [x] 3.7 将导航与页脚从首页锚点切换为真实路由，并补齐当前页高亮；验证所有公开路由无死链

## 4. SEO 与 AI 可发现性

- [x] 4.1 每页接入唯一 title、description、canonical、OG/Twitter 元数据与 `lang="zh-CN"`；验证 HTML head 无重复，生产构建不使用占位 `.example`
- [x] 4.2 在布局注入 Organization/WebSite JSON-LD，在产品页注入 Product/BreadcrumbList，在含 FAQ 页面注入 FAQPage；验证结构化数据测试工具无错误
- [x] 4.3 配置 `@astrojs/sitemap` 并实现 `robots.txt`；验证构建产物包含 sitemap 且排除 404、robots 指向 sitemap
- [x] 4.4 实现 `/llms.txt`，列出公司一句话介绍、关键事实、三个产品页与联系页链接；验证返回纯文本且事实与页面一致
- [x] 4.5 生成 1200×630 OG 图、favicon、apple-touch-icon；验证 OG 图片可访问且尺寸正确

## 5. 质量验证

- [x] 5.1 执行 `npm run check` 与 `npm run build`，修复全部错误；验证命令退出码为 0
- [x] 5.2 运行 `npm run preview`，用链接检查脚本遍历站内链接；验证无 404、无死链、无重定向链
- [x] 5.3 用 Lighthouse 检查首页与一个产品详情页；验证 Performance/SEO/Accessibility/Best Practices 均达到约定阈值（建议 ≥90）
- [x] 5.4 在 360px、768px、1024px、1440px 视口检查布局；验证无横向滚动、导航可用、表格不溢出
- [x] 5.5 键盘与读屏基础检查：skip link、焦点顺序、菜单 aria-expanded、FAQ 可键盘操作；验证无阻断性问题
- [x] 5.6 内容审计：逐项对照客户资料核对数字、型号、认证、电话、地址；验证无编造、无 2012/2013 并存、无“行业第一”
- [x] 5.7 使用 dsh-plugin-geo-audit 完成五维体检并导出报告；验证综合分 80/100（B 级）、P0/P1/P2 均为 0
- [x] 5.8 运行 `node scripts/check-site.mjs` 与四档视口审计；验证 8 个 HTML 页面链接 0 错误、360/768/1024/1440 无横向滚动

## 6. 部署与交付

- [x] 6.3 编写 `docs/DELIVERY-NOTES.md`，记录资料冲突、待替换素材、临时链接有效期、账号/域名依赖与后续建议
- [x] 6.4 完成 README 的部署章节，写明平台选择、环境变量 `SITE_URL`、构建命令、回滚方式；验证步骤可由他人复现
- [x] 6.5 初始化/确认 Git 仓库，提交全部源码与文档（本地提交）；远端推送见 Deferred 区
- [x] 6.6 运行 `npx openspec validate add-lanqi-fluid-website --strict` 与 `npx openspec status --change add-lanqi-fluid-website`；验证变更可归档

## Deferred：公网部署（单独变更）

- 4.6 用 `SITE_URL` 注入真实部署地址重新构建，验证 canonical、og:url、sitemap 均使用真实域名。
- 6.1 根据部署条件选择静态托管或临时演示通道，将 `dist/` 部署到公网并验证 HTTPS。
- 6.2 验证线上全部路由、404、sitemap、robots、llms.txt 与真实域名一致。
- 6.5b 配置 Git 远端并推送；需要客户/面试方提供仓库地址或托管账号。
- 部署完成后重新运行 GEO 审计，并以真实域名导出最终报告。

## Workflow follow-up

- 实现与验收完成后，执行 `openspec archive add-lanqi-fluid-website`，将能力规格合并到 `openspec/specs/`。
- 归档后运行 `openspec validate --all --strict`，确认主规格无错误。
