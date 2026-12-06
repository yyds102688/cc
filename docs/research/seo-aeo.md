# 澜启流体官网 SEO / AEO 调研与落地方案

> **Lead 校正（2026-12-06）**：本文是调研输入，不是最终规格。部分“联系方式/产品参数待提供”的判断基于早期不完整上下文；客户资料与 `src/data/*.ts` 已提供地址、电话、邮箱、营业时间、公众号、销量型号与参数。事实以 `src/data/` 为准。最终 URL 采用短 slug（`/products/lq-s/` 等），不单独建 `/faq/`；最终决策见 `docs/PLAN.md` 与 OpenSpec `design.md`。

> 文档版本：v1.0 ｜ 调研日期：2026-12-06 ｜ 作者：seo-scout（SEO/AEO 调研员）
> 项目：`lanqi-fluid`（Astro 6 + TypeScript 静态官网，当前脚手架：Astro `^6.4.8`、`@astrojs/sitemap ^3.7.7`、Node ≥ 22.12）
> 写作约束：仅使用客户提供的资料；未提供的数字/参数一律标注 **【待客户确认】**，不编造。
> 优先级标注：**【必做】P0** = 上线前必须完成；**【建议】P1** = 首版建议完成；**【可选】P2** = 有余力再做。

---

## 0. 结论速览（TL;DR）

| # | 结论 | 级别 |
|---|------|------|
| 1 | 技术 SEO 的 90% 是「模板统一 + 单一事实源 + 正确的 canonical/sitemap/robots」，Astro 静态站天然占优，重点是别写错、别重复。 | 必做 |
| 2 | JSON-LD 保留 **Organization + WebSite + BreadcrumbList**（站点级，稳），**Product** 用于三个系列详情页（B2B 无交易字段，不追求富结果，只求实体与参数可被机器读取）。 | 必做 / 建议 |
| 3 | **FAQPage 富结果自 2023-08 起对绝大多数站点已不再展示**（Google 仅限权威政府/卫生站点），HowTo 富结果已彻底下线；FAQPage 仍可保留但**不要指望富结果**，优先级降为「建议」。 | 建议 |
| 4 | **llms.txt 值得做但非必做**：2026 年生态明显扩大（Lighthouse 已把 llms.txt 纳入 agentic 检查、AI 厂商自建 llms.txt），但 Google Search 明确不消费它，不应视为排名手段；成本低、建议做 `/llms.txt` + 可选 `/llms-full.txt`。 | 建议 |
| 5 | 对 AI 引用真正有效的仍是：**可索引的干净 HTML + 事实密集、可引用的段落/参数表 + 全站实体一致性**。 | 必做 |
| 6 | **合规风险**：「行业第一」属不可验证的绝对化表述（《广告法》第九条），建议删除；「2012 注册 vs 2013 成立」必须统一口径，否则 AI 与搜索引擎会输出矛盾事实。 | 必做（合规） |
| 7 | 当前 `astro.config.mjs` 的 `trailingSlash: 'never'` 与 `build.format: 'directory'` 组合存在一致性风险，需在实现时二选一（见 §5.3）。 | 必做 |
| 8 | 产品参数（处理量、材质、尺寸、功率等）客户未提供 → **参数表先建结构、值留占位**，严禁编造；否则 AI 会引用错误参数，风险高于没有参数。 | 必做 |

---

## 1. 事实基线与风险清单

### 1.1 可用事实（唯一事实来源，写入 `src/data`）

| 字段 | 客户提供值 | 用于 | 备注 |
|------|-----------|------|------|
| 公司全称 | 澜启流体设备（苏州）有限公司 | Organization.legalName、页脚、关于页 | 确定事实 |
| 英文名 | Lanqi Fluid Equipment (Suzhou) Co., Ltd. | Organization.alternateName | **建议译名，待客户确认**（有正式英文名则以其为准） |
| 成立时间 | 2013 年（发展历程另写 2012 注册） | 关于页、Organization.foundingDate | **冲突，见 §1.2** |
| 所在地 | 苏州吴中 | PostalAddress.addressLocality | 确定事实（详细门牌待提供） |
| 生产基地 | 6000 ㎡ | 关于页、首页数据条 | 确定事实 |
| 研发人员 | 40+ 人 | 关于页 | 确定事实 |
| 员工规模 | 约 120 人 | 关于页、Organization.numberOfEmployees | 确定事实（取 120，文案保留「约」） |
| 业务 | 工业水处理设备研发、制造、运维 | 首页 H1/description、Service 候选 | 确定事实 |
| 产品系列 | LQ-S 全自动软水设备；LQ-RO 反渗透纯水设备；LQ-D 智能加药系统 | 产品中心、Product JSON-LD | 确定事实 |
| 型号 | LQ-S2 / LQ-S5 / LQ-S10；LQ-RO1 / LQ-RO3 / LQ-RO10；LQ-D 未给型号 | 详情页、Product.model | 确定事实 |
| 服务行业 | 电子半导体、食品饮料、制药、电镀、中央空调循环水 | 首页、行业板块 | 确定事实 |
| 客户数量 | 800+ 客户 | 首页、关于页、description | **口径待确认**（累计/年度、统计截止时间） |
| 资质 | 国家高新技术企业（2019）、ISO9001、江苏省专精特新 | 关于页、Organization.award / hasCertification | 确定事实；证书编号/发证机构/有效期**待提供** |
| 专利 | 23 项实用新型 + 4 项发明（合计 27 项） | 关于页、数据条 | 确定事实 |
| 品牌色 | #0B3D91（深蓝）/ #3BA8E0（亮蓝） | theme-color、设计 | 确定事实 |
| 域名 | `www.lanqi-fluid.example` | canonical/sitemap/JSON-LD | **虚构保留域**（`.example`），仅作占位，生产以 `SITE_URL` 注入 |
| 联系方式 | 电话/邮箱/详细地址/微信/营业时间 | 联系页、Organization.contactPoint、页脚 | **全部待提供** |
| 服务承诺 | 「服务承诺」条目 | 服务页/首页信任区 | **内容待提供**（响应时效、质保期等） |
| FAQ | 客户资料称有 FAQ | `/faq/`、FAQPage | **具体问答待提供**，本方案给模板 |

### 1.2 冲突与风险（必须在文案与结构化数据中一次性解决）

| 风险 | 说明 | 处理建议 | 级别 |
|------|------|----------|------|
| **2012 vs 2013** | 资料同时出现「2013 年成立」和「发展历程写 2012 注册」。若两处都上线，AI 会生成两种答案，搜索引擎也会视为不一致。 | 请客户定一个对外口径并全站统一。若两者均为事实，建议统一表述为「**2012 年完成工商注册，2013 年正式成立/投产运营**」，且 `foundingDate` 取**工商注册年份**（可核验、与营业执照一致）；若客户坚持「2013 成立」，则全站（含 JSON-LD、llms.txt、关于页时间轴、百度/企查查资料）一律写 2013，绝不在同一页面同时出现 2012。**确定前先不写死**，数据层用 `foundingDate` 单字段。 | 必做 |
| **「行业第一」** | 不可验证的绝对化用语，违反《广告法》第九条（禁用「国家级/最高级/最佳/第一」等）；同时 AI 会因缺乏出处而降低引用意愿，竞品/客户也可能投诉。 | **删除**或改为可验证表述：「累计服务 800+ 客户」「23 项实用新型专利 + 4 项发明专利」「国家高新技术企业（2019）」「江苏省专精特新」。全站文案审查禁用词：第一、领先、最、唯一、顶级、国家级（无批文时）。 | 必做 |
| **产品参数缺失** | 客户未提供处理量、产水量、脱盐率、材质、功率、尺寸、控制方式等。 | 参数表**只建字段结构**，值标「【待客户确认】」并在页面上以「以选型方案为准」表述；**绝不填推测值**。AI 抓到的错误参数比没有参数更危险。 | 必做 |
| **资质无编号** | ISO9001 无证书编号/发证机构/覆盖范围；高新与专精特新无证书编号/年份细节。 | 补全后展示（如「ISO9001:2015，证书编号 XXX，发证机构 XXX」），可核验信息能显著提升 AI 与搜索引擎的信任度。 | 建议 |
| **800+ 客户口径** | 未说明是累计还是年度、截止时间。 | 文案统一为「累计服务 800+ 客户（截至【待确认】年【待确认】月）」；无口径时用「800+ 客户」并避免「每年」。 | 建议 |
| **品牌混淆** | 「澜启」易与上市公司「澜起科技（Montage Technology）」混淆，AI 实体识别可能合并。 | 全站始终使用全称「澜启流体设备（苏州）有限公司」；标题/摘要带「苏州」「流体」「水处理」限定词；关于页设「实体信息」区块；后续补 `sameAs` 官方账号强化唯一实体。 | 建议 |
| **虚构域名** | `.example` 是 RFC 2606 保留后缀，永远不可解析。 | 所有绝对 URL 由 `SITE_URL` 环境变量注入；本地/预览用 `.example`，上线前必须替换真实域名并回归 canonical/sitemap/OG/JSON-LD。当前 `astro.config.mjs` 已采用该模式，保持。 | 必做 |
| **服务承诺缺失** | 客户称有服务承诺但未给内容。 | 上线前补齐；无内容的「承诺」不要写，避免 AI 引用空泛承诺。 | 必做（内容） |

---

## 2. 技术 SEO 清单（Astro 静态站）

### 2.1 必做（P0）

| 项 | 要求 | Astro 实现要点 |
|----|------|----------------|
| 站点基础配置 | `site` 必须是绝对 HTTPS URL 且与 canonical 一致；`output: 'static'` | `astro.config.mjs` 的 `SITE_URL` 注入模式（现状已具备） |
| 唯一 title/description | 每页唯一；title ≤ 约 30 个汉字（含品牌后缀）；description 60–80 汉字 | 由 `Seo.astro` 统一渲染，禁止手写散落 meta |
| 自引用 canonical | 每页 `<link rel="canonical" href="{site}{path}">`，绝对 URL、无参数、与 sitemap 完全一致 | `new URL(Astro.url.pathname, SITE.url)` |
| 每页唯一 H1 | 每页恰好 1 个 `<h1>`，与 title 主题一致但不必逐字相同 | 布局中由页面传入 `h1`，禁止组件内再出 h1 |
| 语义化 HTML | `header/nav/main/article/section/footer`；标题层级不跳级（h1→h2→h3） | 见 §2.4 |
| sitemap | 生成 `sitemap-index.xml` 并提交 Search Console / Bing | `@astrojs/sitemap`（已集成），排除 404 等非索引页 |
| robots.txt | 根路径可访问，声明 sitemap，允许主流搜索引擎与 AI 检索型爬虫 | `src/pages/robots.txt.ts` endpoint（见 §6.5） |
| 404 | `/404` 返回真实 404 状态码，且带 `noindex` | `src/pages/404.astro` + `noindex`（Astro 静态托管行为依赖宿主，部署验证） |
| 移动端 | `<meta name="viewport" content="width=device-width, initial-scale=1">`，响应式，触控目标 ≥ 44–48px | 全局布局 + 移动优先 CSS |
| 可索引内容 | 核心文案必须是 HTML 文本，不依赖 JS 渲染 | Astro 默认零客户端 JS，保持；不要用 SPA 渲染正文 |
| 图片 alt | 所有 `<img>` 有描述性 alt（装饰图用 `alt=""`） | 组件强制 alt 属性，见 §6.7 |
| 语言与编码 | `<html lang="zh-CN">`、`<meta charset="utf-8">` | `BaseLayout.astro` |
| URL 规范 | 全小写、连字符分词、无中文/下划线/参数、层级 ≤ 3 | 见 §5.1 |
| HTTPS + 单一主机名 | 只保留一个主机名（`www` 或裸域，二选一），其余 301 | 部署层配置（deploy-scout 负责） |
| trailing slash 一致 | canonical、内链、sitemap、重定向策略四者一致 | **当前配置待修正，见 §5.3** |

### 2.2 建议（P1）

| 项 | 要求 | 说明 |
|----|------|------|
| `meta robots` | 索引页可显式写 `index,follow,max-image-preview:large,max-snippet:-1`；404 写 `noindex,follow` | 对 AI 摘要/大图预览友好；`max-snippet:-1` 不保证，但无害 |
| OG / Twitter Card | `og:title/description/image/url/type/site_name/locale`、`twitter:card=summary_large_image` | 见 §2.6；OG 图 1200×630，绝对 URL |
| 面包屑（视觉 + 结构化） | 首页以外所有页面显示面包屑，可点击，与 BreadcrumbList 一致 | 组件 + JSON-LD 同源（§6.3） |
| 内链 | 首页→产品中心→3 详情；详情互链「相关产品」；详情→联系；关于→产品；页脚全站导航；正文锚文本用产品名/型号（禁止「点击这里」） | 至少每页 3 个站内上下文链接，1 次点击可达产品详情 |
| Core Web Vitals | LCP ≤ 2.5s（目标 ≤ 2.0s）、INP ≤ 200ms、CLS ≤ 0.1（p75 移动端） | 见 §2.7 |
| 字体加载 | 中文字体大，优先系统字体栈；必须品牌字体时子集化 woff2 + `font-display: swap` + preload 首屏字体 | 避免加载完整 CJK 字库（常见 LCP/CLS 杀手） |
| 日期/更新时间 | 关于页、FAQ 页显示「更新于 YYYY-MM-DD」 | 提升新鲜度信号与 AI 可信度 |
| 锚点导航 | 产品页长内容提供「概述 / 参数 / 选型 / FAQ」锚点 | 帮助 AI 与用户定位，也增加可引用片段 |
| `lastmod` | sitemap 中提供真实 `lastmod` | 可用 `serialize` 按页面数据生成，别用构建时间糊弄 |
| 外链 | 引用标准/认证机构时加 `rel="noopener"`，权威外链可 `noopener` 不加 `nofollow` | 信任信号 |

### 2.3 可选（P2）

- hreflang：若后续做英文站（`/en/`），需成对 hreflang + 独立英文内容；**没有英文内容就不要加**。
- IndexNow（Bing/Yandex 快速收录）、RSS（若开新闻/案例栏目）。
- 站内搜索（`/search/?q=`）——不建议做，静态站做搜索成本高且容易产生可索引的低质 URL；若做，搜索结果页 `noindex`。
- `prefetch` 预取产品页、View Transitions（对 SEO 无直接影响，注意别引入 CLS）。
- `astro-og-canvas` 之类自动生成 OG 图（品牌色 #0B3D91 底 + 标题）。
- PWA / manifest（对 B2B 意义有限）。

### 2.4 语义化 HTML 与可访问性细则

- 结构：`<header>`（Logo + 主导航）→ `<main>`（`<article>` 产品/关于正文）→ `<footer>`（NAP、备案、版权）。
- 产品详情页：`<article aria-labelledby="product-title">`，内部按 `<section aria-labelledby="...">` 分块：「产品概述」「型号与参数」「适用场景」「选型与定制」「常见问题」。
- 参数用 `<table><caption>LQ-S 系列型号与参数（数据来源：澜启流体）</caption>` + `<th scope="col">`；成对的键值信息也可用 `<dl><dt><dd>`。
- 数据条（6000㎡、40+、120、800+）用 `<section aria-label="公司数据">` + `<ul>`，每项数字加 `<strong>`。
- 跳转链接：`<a class="skip-link" href="#main">跳到主要内容</a>`（视觉隐藏、聚焦可见）。
- 按钮 vs 链接：导航/跳转用 `<a href>`，表单提交用 `<button>`；电话链接 `tel:`、邮箱 `mailto:`。
- 所有交互元素可键盘操作且焦点样式可见；`<nav aria-label="主导航">`、`<nav aria-label="面包屑">` 区分。
- 外链图标不用纯图片按钮，避免 alt 缺失。

### 2.5 title / description 模板

```
title：{页面主题}｜{品牌名}
      品牌名统一为「澜启流体」，产品页/关于页可带「｜澜启流体」后缀；
      首页例外：澜启流体｜工业水处理设备研发制造与运维（苏州）
description：{核心实体 + 核心业务/产品 + 1–2 个可验证数字 + 行动号召}
      长度 60–80 汉字；每页唯一；不堆砌关键词；不用「行业第一」等绝对化词。
```

反例（禁用）：`工业水处理设备,软水设备,反渗透设备,加药系统-澜启流体官网`（关键词堆砌，AI 与搜索均降权）。

### 2.6 Open Graph / Twitter

```html
<meta property="og:type" content="website">            <!-- 产品页可用 product -->
<meta property="og:site_name" content="澜启流体">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="{与 title 一致}">
<meta property="og:description" content="{与 description 一致}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="https://{domain}/og/og-default.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="澜启流体工业水处理设备">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{og:image}">
```

- OG 图默认一张品牌图（#0B3D91 底 + 品牌名 + 主标语）；三个产品页建议各一张（设备实拍或示意图，**待客户提供素材**）。
- 无官方 X/Twitter 账号时不要写 `twitter:site`。

### 2.7 Core Web Vitals 方案（静态站重点）

| 指标 | 目标（p75，移动端） | 措施 |
|------|---------------------|------|
| LCP | ≤ 2.5s（争取 ≤ 2.0s） | 首屏 Hero 用压缩 WebP/AVIF、`width/height` 固定、`fetchpriority="high"`，必要时 `<link rel="preload" as="image" imagesrcset=...>`；避免首屏大图用 CSS `background-image`；静态托管 + CDN；TTFB 目标 < 800ms |
| CLS | ≤ 0.1 | 所有图片/视频给尺寸；字体 `font-display: swap` + 合理 fallback（或 system-ui）；不插入动态横幅；广告/统计脚本一律避免 |
| INP | ≤ 200ms | 静态站默认零 JS；导航用 CSS（`<details>` 或 checkbox）实现；若加统计，用轻量方案并延迟加载 |
| 资源 | — | 图片 `loading="lazy" decoding="async"`（首屏除外）；`astro:assets` 自动优化；CSS 内联关键部分；字体子集化 |
| 测量 | — | Lighthouse（移动端）+ Search Console CWV 报告 + `web-vitals` 可选上报；上线后 4 周观察 |

注意：**Astro 6 要求 Node ≥ 22.12**（本项目已声明），构建机需匹配；CSP 在 Astro 6 已稳定，但开启 `csp` 后需回归内联 JSON-LD/内联脚本（见 §6.4）。

---

## 3. JSON-LD 结构化数据设计

### 3.1 总体策略

1. **一个图谱、稳定 @id**：Organization `#organization`、WebSite `#website`、各产品页 `#product`、面包屑 `#breadcrumb`。全站引用同一 `@id`，避免重复实体。
2. **首页**用 `@graph` 一次输出 Organization + WebSite（也可分成两个 `<script>`，效果相同）。
3. **站点级**（所有页）：Organization（或仅在首页 + 关于页，Google 建议 Organization 放首页即可，但全站输出无坏处，注意别重复冲突）。
4. **页面级**：产品详情 → Product + BreadcrumbList；FAQ 页 → FAQPage + BreadcrumbList；关于 → AboutPage（可选）+ Organization；联系 → ContactPage（可选）+ Organization。
5. **原则**：结构化数据只能描述页面上**可见**的事实；没有的内容不标；不为了富结果编造 price/rating。

### 3.2 Organization（全站，必做）

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.lanqi-fluid.example/#organization",
  "name": "澜启流体",
  "legalName": "澜启流体设备（苏州）有限公司",
  "alternateName": ["Lanqi Fluid Equipment (Suzhou) Co., Ltd.", "澜启流体设备"],
  "url": "https://www.lanqi-fluid.example/",
  "logo": {
    "@type": "ImageObject",
    "url": "https://www.lanqi-fluid.example/images/logo-512.png",
    "width": 512,
    "height": 512
  },
  "description": "工业水处理设备研发制造与运维企业，提供 LQ-S 全自动软水设备、LQ-RO 反渗透纯水设备、LQ-D 智能加药系统。",
  "foundingDate": "2013",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "CN",
    "addressRegion": "江苏省",
    "addressLocality": "苏州市",
    "addressDistrict": "吴中区",
    "streetAddress": "【待客户确认：详细门牌】",
    "postalCode": "【待客户确认】"
  },
  "areaServed": { "@type": "Country", "name": "中国" },
  "numberOfEmployees": { "@type": "QuantitativeValue", "value": 120 },
  "knowsAbout": [
    "工业水处理", "软化水处理", "反渗透纯水", "智能加药系统",
    "循环水处理", "电子半导体用水", "食品饮料用水", "制药用水", "电镀废水"
  ],
  "contactPoint": [{
    "@type": "ContactPoint",
    "contactType": "sales",
    "telephone": "【待客户确认】",
    "email": "【待客户确认】",
    "areaServed": "CN",
    "availableLanguage": ["zh-CN"]
  }],
  "award": ["国家高新技术企业（2019）", "江苏省专精特新企业"],
  "hasCertification": [{
    "@type": "Certification",
    "name": "ISO9001 质量管理体系认证",
    "issuedBy": { "@type": "Organization", "name": "【待客户确认：发证机构】" }
  }],
  "sameAs": ["【待客户确认：微信公众号/视频号/行业平台等官方主页】"]
}
```

要点：
- `logo` 用方形 ≥ 112×112（Google 对 Organization logo 的最低要求），建议 512×512 PNG。
- `foundingDate` 与 §1.2 的统一口径一致；年份可写 `"2013"`，有确切月份后改 `"2013-MM-DD"`。
- `numberOfEmployees` 写 120（文案保留「约」），不要写 "100-150" 之类字符串。
- `hasCertification` 是 schema.org 较新属性（非 Google 富结果必需），证书信息补齐后再加；不确定发证机构就先只留 `award`。
- `sameAs` **只放真实存在的官方页面**，没有就留空数组/删除；编造链接会伤害实体可信度。
- 不建议用 `LocalBusiness`：无对外零售/到店场景，`Organization` 更准确；若客户希望强化本地 SEO 且地址公开可到访，再评估 `LocalBusiness`（需补 `openingHours`、`geo` 等，信息不足则不升级）。

### 3.3 WebSite（首页，建议）

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.lanqi-fluid.example/#website",
  "url": "https://www.lanqi-fluid.example/",
  "name": "澜启流体",
  "alternateName": "澜启流体设备（苏州）有限公司官网",
  "inLanguage": "zh-CN",
  "publisher": { "@id": "https://www.lanqi-fluid.example/#organization" }
}
```

- **不要**添加 `potentialAction: SearchAction`：本站没有站内搜索，伪造 SearchAction 属于描述不存在功能，Google 已明确不推荐/会忽略，且可能误导。
- 若未来做站内搜索，再加：
  `"potentialAction":{"@type":"SearchAction","target":"https://…/search/?q={search_term_string}","query-input":"required name=search_term_string"}`。

### 3.4 Product（三个系列详情页，建议；B2B 不追求富结果）

Google 的 Product 富结果/merchant listing 需要 `offers`（价格/库存）或 `review/aggregateRating`，**B2B 设备站没有电商成交数据，不应编造**。因此：

- 用 `Product` 描述「系列 + 型号 + 分类 + 制造商」是合理且安全的；
- **不要**加 `offers`（除非客户公开报价）、**不要**加虚假 `aggregateRating`；
- 参数用 `additionalProperty`（`PropertyValue`）表达，值必须来自客户确认；
- 也可用 `ProductGroup` + `hasVariant` 表达「一个系列多个型号」——结构更精确，同样无富结果，属可选增强。

示例（LQ-S，占位参数）：

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": "https://www.lanqi-fluid.example/products/lq-s-softener/#product",
  "name": "LQ-S 全自动软水设备",
  "url": "https://www.lanqi-fluid.example/products/lq-s-softener/",
  "description": "LQ-S 系列全自动软水设备，提供 LQ-S2、LQ-S5、LQ-S10 三种型号，适用于工业用水软化处理。具体处理量与配置以澜启流体选型方案为准。",
  "category": "工业水处理设备/软化水设备",
  "brand": { "@type": "Brand", "name": "澜启流体" },
  "manufacturer": { "@id": "https://www.lanqi-fluid.example/#organization" },
  "model": ["LQ-S2", "LQ-S5", "LQ-S10"],
  "image": ["https://www.lanqi-fluid.example/images/products/lq-s-softener.webp"],
  "additionalProperty": [
    { "@type": "PropertyValue", "name": "产品系列", "value": "LQ-S" },
    { "@type": "PropertyValue", "name": "型号", "value": "LQ-S2 / LQ-S5 / LQ-S10" },
    { "@type": "PropertyValue", "name": "处理量（t/h）", "value": "【待客户确认】" },
    { "@type": "PropertyValue", "name": "材质", "value": "【待客户确认】" },
    { "@type": "PropertyValue", "name": "控制方式", "value": "全自动" }
  ]
}
```

三个系列的字段映射：

| 系列 | Product.name | model | category | 页面 |
|------|--------------|-------|----------|------|
| LQ-S | LQ-S 全自动软水设备 | LQ-S2 / LQ-S5 / LQ-S10 | 工业水处理设备/软化水设备 | `/products/lq-s-softener/` |
| LQ-RO | LQ-RO 反渗透纯水设备 | LQ-RO1 / LQ-RO3 / LQ-RO10 | 工业水处理设备/反渗透纯水设备 | `/products/lq-ro-reverse-osmosis/` |
| LQ-D | LQ-D 智能加药系统 | 【待客户确认型号】 | 工业水处理设备/加药系统 | `/products/lq-d-dosing/` |

可选 ProductGroup 形态（当客户补齐每个型号参数后再启用）：

```json
{
  "@context": "https://schema.org",
  "@type": "ProductGroup",
  "@id": "https://www.lanqi-fluid.example/products/lq-s-softener/#productgroup",
  "productGroupID": "LQ-S",
  "name": "LQ-S 全自动软水设备系列",
  "brand": { "@type": "Brand", "name": "澜启流体" },
  "hasVariant": [
    { "@type": "Product", "name": "LQ-S2", "model": "LQ-S2", "sku": "LQ-S2" },
    { "@type": "Product", "name": "LQ-S5", "model": "LQ-S5", "sku": "LQ-S5" },
    { "@type": "Product", "name": "LQ-S10", "model": "LQ-S10", "sku": "LQ-S10" }
  ]
}
```

> 注意：`sku` 需要客户确认内部编码规则后才可使用（型号名可作为 sku 的前提是客户认可其为产品编码）。

### 3.5 FAQPage 与 Google FAQ 富结果政策现状（建议，不追富结果）

**政策事实（2023-08-08 Google 官方公告）**：
- FAQ 富结果**仅对权威的政府与卫生类网站展示**，其他站点即使正确标记也不再展示；已有富结果可能消失。
- HowTo 富结果**整体弃用**（桌面/移动/图片均不再展示），HowTo 结构化数据不再产生搜索功能。
- FAQPage 结构化数据本身**仍然受支持、不会导致处罚**，只是不再带来富结果。

**结论**：
- **不建议把 FAQPage 当富结果手段**；优先级从「必做」降为「建议」。
- 仍值得保留的理由：① 帮助搜索引擎/AI 系统理解问答对，便于 AI 摘要与引用；② 规范 FAQ 文案，提升页面「答案密度」；③ 其他引擎/AI 检索系统可能使用（不保证）。
- 做法：FAQ 内容**必须可见**（不能只藏在 JSON-LD 里）；每页最多一个 FAQPage；同一问答不要跨页重复大量复制，避免低质重复；答案 40–60 字、先给结论再给条件。

示例（联系页/产品页 FAQ 片段）：

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://www.lanqi-fluid.example/faq/#faq",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "澜启流体提供哪些工业水处理设备？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "澜启流体提供三大系列设备：LQ-S 全自动软水设备（LQ-S2/S5/S10）、LQ-RO 反渗透纯水设备（LQ-RO1/RO3/RO10）、LQ-D 智能加药系统，并提供研发、制造与运维服务。"
      }
    },
    {
      "@type": "Question",
      "name": "设备适用于哪些行业？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "服务电子半导体、食品饮料、制药、电镀、中央空调循环水等行业，可根据水质与用水要求提供选型方案。"
      }
    }
  ]
}
```

### 3.6 BreadcrumbList（首页外所有页面，必做）

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": "https://www.lanqi-fluid.example/products/lq-s-softener/#breadcrumb",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "首页", "item": "https://www.lanqi-fluid.example/" },
    { "@type": "ListItem", "position": 2, "name": "产品中心", "item": "https://www.lanqi-fluid.example/products/" },
    { "@type": "ListItem", "position": 3, "name": "LQ-S 全自动软水设备", "item": "https://www.lanqi-fluid.example/products/lq-s-softener/" }
  ]
}
```

- 最后一项可省略 `item`（当前页），但保留更简单一致；面包屑**必须与页面可见导航一致**。
- 面包屑层级按站点树，不做「首页 > 产品 > 软化水设备 > LQ-S」这种虚构分类层级。

### 3.7 其他 schema 候选

| schema | 是否做 | 理由 |
|--------|--------|------|
| `Service`（研发/制造/运维） | 可选 | 无独立服务页时可放关于页；有服务页更好。信息不足先不做。 |
| `ItemList`（产品列表页） | 可选 | 列出 3 个产品详情链接，帮助机器理解列表结构；不是富结果类型。 |
| `AboutPage` / `ContactPage` | 可选 | 页面类型标记，语义更清晰；对富结果无直接影响。 |
| `LocalBusiness` | 暂不做 | 无零售到店场景，且地址信息未确认。 |
| `Review` / `AggregateRating` | **不做** | 无真实评价数据，编造违规。 |
| `HowTo` | **不做** | Google 已弃用；无收益。 |
| `Organization` 的 `SearchAction` | **不做** | 无站内搜索。 |

### 3.8 JSON-LD 字段映射总表

| 页面 | 输出类型 | 关键字段 | 数据来源文件 |
|------|----------|----------|--------------|
| 全站（首页/关于/联系优先） | Organization | name/legalName/alternateName/url/logo/description/foundingDate/address/areaServed/numberOfEmployees/knowsAbout/contactPoint/award/sameAs | `src/data/site.ts` |
| 首页 | WebSite | url/name/alternateName/inLanguage/publisher(→#organization) | `src/data/site.ts` |
| 首页/产品列表 | ItemList（可选） | itemListElement→3 个产品 URL | `src/data/products.ts` |
| 产品详情 ×3 | Product（或 ProductGroup） | name/url/description/category/brand/manufacturer/model/image/additionalProperty | `src/data/products.ts` |
| 产品详情 ×3、关于、联系、FAQ | BreadcrumbList | itemListElement（position/name/item） | `src/data/nav.ts` 或页面传入 |
| FAQ 页（及产品页 FAQ 区） | FAQPage | mainEntity[Question/name + acceptedAnswer/text] | `src/data/faqs.ts` |
| 关于页 | AboutPage（可选） | name/url/mainEntity(→#organization) | 页面 |
| 联系页 | ContactPage（可选） | name/url/mainEntity(→#organization) | 页面 |

### 3.9 校验方法

1. 构建后本地 `dist/` 打开页面，用 [Schema Markup Validator](https://validator.schema.org/) 校验语法与字段。
2. [Google Rich Results Test](https://search.google.com/test/rich-results) 检查可富结果类型（注意 Product/FAQ 预期无富结果，只检查「有效」）。
3. Search Console「增强功能」报告上线后观察（FAQ/Product 预期为空，属正常）。
4. 注意：`.example` 域名无法被在线工具抓取 → 必须部署到真实域名或本地粘贴 HTML 校验。

---

## 4. AI 助手引用优化（AEO / GEO）

### 4.1 现状判断（2026-12）

- **Google 对 AI 功能（AI Overviews / AI Mode）的官方口径**：不需要专门的 AI 文件或特殊标记；核心仍是可索引、独特、有帮助的内容，结构化数据帮助理解但**不是必需**（Google「针对生成式 AI 功能优化」指南）。因此不要为了「GEO」牺牲常规 SEO。
- **llms.txt** 已从 2024 年的提案发展为事实标准：2026 年 v2.1 提案显示数千站点采用、文档平台自动生成、**Lighthouse 已把它纳入 agentic browsing 审计**、OpenAI/Anthropic/Gemini 官方文档站自身也提供 llms.txt。但 **Google Search 明确不使用它**（John Mueller 多次表态），它主要服务「会主动抓取文本的 AI 代理」。
- 结论：**常规 SEO 是地基，llms.txt 是低成本加分项，不是排名手段**。

### 4.2 llms.txt：格式与是否值得

**结论：值得做（建议级，非必做）。** 页面仅 8 个左右，一次维护成本极低；对 ChatGPT/Perplexity/Claude 等「可抓取纯文本」的代理有潜在收益（尤其当它们直接抓取 `llms.txt` 时）；同时 Lighthouse 的 agentic 检查会加分。但要清楚：**不保证任何引擎消费，不替代 SEO**。

格式（llmstxt.org v2.1，按规范顺序）：
1. 可选 BOM；
2. `#` H1 站点/项目名（唯一必需项）；
3. `>` 引用块摘要（必须能独立说明「这是什么公司、做什么」）；
4. 可选 `Base URL: https://…/`；
5. 顶部区域可有段落、列表、`###` 子标题（H1/H2 保留）；
6. 若干 `##` 分区，每区「可选摘要 + 文件列表」；列表项必须是 `[名称](url)`，可附 `: 说明`。

**建议内容草案**（`public/llms.txt`，注意所有链接在真实域名下可访问）：

```markdown
# 澜启流体（Lanqi Fluid）

> 澜启流体设备（苏州）有限公司是工业水处理设备研发制造与运维企业，位于苏州吴中，拥有 6000㎡ 生产基地、40+ 研发人员、约 120 名员工，产品包括 LQ-S 全自动软水设备、LQ-RO 反渗透纯水设备、LQ-D 智能加药系统，累计服务 800+ 客户，具备国家高新技术企业（2019）、ISO9001、江苏省专精特新资质，拥有 23 项实用新型专利与 4 项发明专利。

Base URL: https://www.lanqi-fluid.example/

### 关键事实（可直接引用）
- 公司全称：澜启流体设备（苏州）有限公司
- 成立时间：2013 年（工商注册口径与详细时间轴见 about 页；对外口径统一后同步本报文件）
- 所在地：江苏省苏州市吴中区
- 业务范围：工业水处理设备研发、制造、运维
- 产品系列：LQ-S 全自动软水设备（LQ-S2/S5/S10）；LQ-RO 反渗透纯水设备（LQ-RO1/RO3/RO10）；LQ-D 智能加药系统
- 服务行业：电子半导体、食品饮料、制药、电镀、中央空调循环水
- 客户规模：800+ 客户
- 资质与专利：国家高新技术企业（2019）、ISO9001、江苏省专精特新；23 项实用新型专利、4 项发明专利

### 引用与更正
- 本站信息以页面正文为准；如引用参数请注明「以澜启流体选型方案为准」。
- 若发现与第三方平台信息不一致，请以本站最新更新日期为准。

## 产品
- [LQ-S 全自动软水设备](/products/lq-s-softener/): LQ-S 系列型号、参数表、适用场景与选型说明
- [LQ-RO 反渗透纯水设备](/products/lq-ro-reverse-osmosis/): LQ-RO 系列型号、参数表与选型说明
- [LQ-D 智能加药系统](/products/lq-d-dosing/): 加药系统功能、配置与选型说明
- [产品中心](/products/): 三大产品系列总览与对比

## 公司与资质
- [关于澜启流体](/about/): 公司概况、发展历程、资质、专利与生产基地
- [常见问题](/faq/): 选型、交付、安装、运维常见问题

## 联系
- [联系我们](/contact/): 地址、电话、邮箱与咨询方式
```

> 注意：`llms.txt` 里的事实必须与页面完全一致，否则会制造新的矛盾；建议 llms.txt 由 `src/data` 生成（§6.6），而不是手工复制。

### 4.3 llms-full.txt（可选）

- 含义：把整站核心内容（或每页的 Markdown 版本）合并成单文件，便于 AI 一次抓取，避免多页抓取成本。
- 本站页面少、事实密集，**值得生成但属可选**：
  - 方案 A（推荐 v1）：`public/llms-full.txt` 手工维护，包含三个产品页参数表 + 关于页事实 + FAQ 全文，控制在 8–15KB；
  - 方案 B：Astro build 时从 `src/data` + 页面 markdown 生成（维护更好，但需要把文案放进 content collection，首版可能过度设计）。
- llms.txt v2 还建议为每页提供 `.md` 版本（同 URL 加 `.md`）和 `<link rel="alternate" type="text/markdown">`、`rel="describedby"` 指向 llms.txt。**可选**，对本站收益有限，先不做。

### 4.4 事实分块与可引用参数表（每个产品页必须）

AI 引用偏好「能独立成段、带数字/型号/条件」的内容。建议每个产品详情页固定结构：

1. **一句话结论（40–60 字）**：页面顶部回答「这是什么设备、给谁用」——这是最可能被整段引用的片段。
2. **型号与参数表**（可引用核心）：`caption` 写明数据来源与更新时间；字段固定，未知值标「待客户确认/以方案为准」：

| 型号 | 处理量/产水量 | 材质 | 控制方式 | 功率 | 外形尺寸 | 进出水口径 | 适用场景 | 备注 |
|------|---------------|------|----------|------|----------|------------|----------|------|
| LQ-S2 | 【待客户确认】 | 【待确认】 | 全自动 | 【待确认】 | 【待确认】 | 【待确认】 | 【待确认】 | — |
| LQ-S5 | 【待客户确认】 | 【待确认】 | 全自动 | 【待确认】 | 【待确认】 | 【待确认】 | 【待确认】 | — |
| LQ-S10 | 【待客户确认】 | 【待确认】 | 全自动 | 【待确认】 | 【待确认】 | 【待确认】 | 【待确认】 | — |

   > 字段可按产品类型调整（RO 增加脱盐率/回收率/产水电导率；加药系统增加加药方式/计量精度/控制接口）。**没有确认的数值不要写**，只保留字段与「以选型方案为准」。
3. **选型说明**：给判断条件（原水水质、水量、用途、安装空间），用「如果…则建议…」句式——AI 最喜欢回答「怎么选」。
4. **适用行业/场景**：仅用客户确认的行业；不把「软化设备」硬绑到客户未确认的具体工艺。
5. **常见问题**：2–4 个问答，答案首句给结论。
6. **数据来源与更新时间**：`更新于 YYYY-MM-DD · 数据来源：澜启流体`。

写作规则：
- 每段只讲一个事实，避免「此外/同时/不仅…而且」把多个事实缠在一起（AI 难以切分）。
- 数字带单位与口径：`6000㎡ 生产基地`、`约 120 名员工`、`23 项实用新型专利`（不要「二十余项」等模糊表述用于可引用事实）。
- 中英文术语首次出现给对照：`反渗透（RO, Reverse Osmosis）`、`软化水（Softened Water）`。
- 不使用「行业第一/领先/最佳」等不可验证词（同时是合规风险）。
- 不用纯图片承载关键信息（参数表必须是 HTML 文本）。

### 4.5 实体一致性（NAP / 品牌中英文 / sameAs）

| 项 | 统一口径 | 出现位置 |
|----|----------|----------|
| 公司名 | 澜启流体设备（苏州）有限公司（首次出现用全称，之后可用「澜启流体」） | 页脚、关于、联系、JSON-LD legalName、llms.txt |
| 英文名 | Lanqi Fluid Equipment (Suzhou) Co., Ltd.（待客户确认） | Organization.alternateName、英文版（若有） |
| 品牌名 | 澜启流体；不写「澜启」「Lanqi」单独出现作为公司名 | 全站 |
| 地址 | 江苏省苏州市吴中区 + 详细门牌（待提供） | 联系页、页脚、Organization、地图/大众点评/企查查等外部资料 |
| 电话 | 统一一个主号码（待提供），格式 `+86-512-XXXX XXXX` | 联系页、页脚、contactPoint |
| 邮箱 | 统一企业邮箱（待提供），不要个人 QQ 邮箱 | 联系页、页脚 |
| sameAs | 公众号/视频号/抖音/行业目录等**真实存在**的官方主页 | Organization.sameAs |
| 外部一致性 | 企查查/天眼查/百度百科/行业平台的公司名、地址、成立时间、电话与官网一致 | 运营动作（非代码） |

落地建议：在关于页加一个「实体信息」区块（公司全称、英文名、成立时间、地址、主营、资质、专利、官网），人类与 AI 都能直接摘取；页脚每页重复 NAP。

### 4.6 避免 AI 误读

| 误读风险 | 具体表现 | 处理 |
|----------|----------|------|
| 2012 vs 2013 | AI 回答「成立于 2012/2013 年」互相矛盾 | 单一事实源 + 全站统一；若必须提两个年份，用一句完整解释「2012 年注册、2013 年成立」，且 JSON-LD/llms.txt 只保留一个 `foundingDate` |
| 「行业第一」 | AI 不引用或引用后被打假；广告法风险 | 删除，改可验证数字 |
| 参数缺失 | AI 猜测处理量/价格并输出 | 页面明确「参数以选型方案为准」，参数表不填推测值；产品页 FAQ 加「如何获取准确参数」 |
| 品牌混淆（澜起科技） | AI 把两家公司合并，输出错误股票代码/业务 | 全称 + 苏州 + 水处理限定；sameAs 指向唯一官网；关于页写清主营 |
| 型号歧义 | LQ-S2/S5/S10 被误当处理量（如 2t/h） | 型号命名规则若确有此含义需客户确认后明确写「型号中的数字不代表处理量」或直接说明规则；未确认前不暗示 |
| 资质夸大 | 把「国家高新」写成「国家级认证」/把 23+4 写成「27 项发明专利」 | 资质原文照抄；专利分列「实用新型 23 项、发明 4 项」 |
| 服务范围夸大 | AI 输出「全国/全球服务」但客户未确认 | 只写客户确认的服务范围；未确认不写 |
| 过期信息 | AI 引用旧缓存 | 页面显示「更新于」；sitemap lastmod 真实；llms.txt 同步更新 |

### 4.7 AI 爬虫 robots 策略（建议）

| User-Agent | 用途 | 建议 | 理由 |
|------------|------|------|------|
| `Googlebot` | Google 搜索/AI Overviews 索引 | 允许 | 必做 |
| `Bingbot` | Bing / Copilot | 允许 | 必做 |
| `Baiduspider` | 百度 | 允许 | 中文市场必做 |
| `OAI-SearchBot` | ChatGPT 搜索索引 | 允许 | 被 ChatGPT 引用关键 |
| `ChatGPT-User` | 用户请求时抓取 | 允许 | 同上 |
| `GPTBot` | OpenAI 模型训练 | 可选允许 | 提升模型内品牌认知；若法务要求可禁 |
| `ClaudeBot` | Anthropic 训练 | 可选允许 | 同上 |
| `Claude-SearchBot` / `Claude-User` | Claude 搜索/用户抓取 | 允许 | 被 Claude 引用关键 |
| `PerplexityBot` | Perplexity 搜索 | 允许 | 被 Perplexity 引用关键 |
| `Google-Extended` | Gemini 训练/ grounding 控制 | 建议允许 | 不含 Google 搜索抓取；按公司政策定 |
| `CCBot` | Common Crawl | 可选 | 训练语料；可允许 |
| `Bytespider` | 字节系 | 可选 | 视市场策略 |

注意：robots.txt 不是安全机制；若担心内容被训练而非被引用，可只禁训练型（GPTBot/ClaudeBot/CCBot）而保留检索型。此决策需客户/法务确认，默认全允许更利于被引用。

### 4.8 AI 引用效果监测（建议）

- 建立「提问矩阵」：品牌词（澜启流体是什么公司）、型号词（LQ-S2 软水设备）、选型词（工业软化水设备怎么选）、资质词（苏州水处理设备厂家 高新技术企业），每月在 ChatGPT / Perplexity / 豆包 / Kimi / 元宝 等各问一遍，记录是否提及、是否链接官网、事实是否准确。
- 日志分析：静态托管访问日志中统计来自 `chatgpt.com`、`perplexity.ai`、`claude.ai` 等的 referrer（AI 引用常不带 referrer，只能看趋势）。
- Search Console：观察品牌词曝光/点击变化；AI 引用本身不可直接归因。
- 建议每月更新一次「AI 引用记录表」，发现错误引用时优先修页面事实，而不是等平台更正。

---

## 5. URL 结构与 metadata 草案

### 5.1 URL 规范与站点树

```
https://www.lanqi-fluid.example/
├── /                         首页
├── /products/                产品中心（列表）
│   ├── /products/lq-s-softener/            LQ-S 全自动软水设备（LQ-S2/S5/S10）
│   ├── /products/lq-ro-reverse-osmosis/    LQ-RO 反渗透纯水设备（LQ-RO1/RO3/RO10）
│   └── /products/lq-d-dosing/              LQ-D 智能加药系统
├── /about/                   关于澜启流体
├── /contact/                 联系澜启流体
├── /faq/                     常见问题（建议）
├── /404                      错误页（noindex）
├── /robots.txt               构建生成（endpoint）
├── /sitemap-index.xml        @astrojs/sitemap 生成
└── /llms.txt                 AI 引用说明（可选/建议）
```

规则：全小写、连字符、无中文、无 `.html` 后缀、无参数、目录层级 ≤ 3；产品 slug 用「系列-品类」英文（`lq-s-softener`、`lq-ro-reverse-osmosis`、`lq-d-dosing`），避免拼音（`ruanshui`）与型号单独做 slug（型号会变，系列较稳定）。若未来新增型号，挂在对应系列页内，不新增 URL。

### 5.2 每页 metadata 草案

> title 约 30 字内（含品牌）；description 60–80 汉字；所有 description 不堆关键词、含可验证事实；【待确认】为上线前必须替换的内容。

| 页面 | URL | title | description | H1 |
|------|-----|-------|-------------|----|
| 首页 | `/` | 澜启流体｜工业水处理设备研发制造与运维（苏州） | 澜启流体设备（苏州）有限公司专注工业水处理设备研发、制造与运维，提供 LQ-S 全自动软水、LQ-RO 反渗透纯水、LQ-D 智能加药三大系列，累计服务 800+ 客户。 | 工业水处理设备研发制造与运维 |
| 产品中心 | `/products/` | 产品中心｜工业水处理设备三大系列｜澜启流体 | 澜启流体三大产品系列：LQ-S 全自动软水设备（LQ-S2/S5/S10）、LQ-RO 反渗透纯水设备（LQ-RO1/RO3/RO10）、LQ-D 智能加药系统，服务电子半导体、食品饮料、制药、电镀、中央空调循环水行业。 | 产品中心 |
| LQ-S 详情 | `/products/lq-s-softener/` | LQ-S 全自动软水设备（LQ-S2/S5/S10）｜澜启流体 | LQ-S 系列全自动软水设备提供 LQ-S2、LQ-S5、LQ-S10 三种型号，用于工业用水软化处理；处理量、材质与配置参数以澜启流体选型方案为准，欢迎咨询选型。 | LQ-S 全自动软水设备 |
| LQ-RO 详情 | `/products/lq-ro-reverse-osmosis/` | LQ-RO 反渗透纯水设备（LQ-RO1/RO3/RO10）｜澜启流体 | LQ-RO 系列反渗透纯水设备提供 LQ-RO1、LQ-RO3、LQ-RO10 三种型号，用于工业纯水制备；产水量、脱盐率与配置以澜启流体选型方案为准。 | LQ-RO 反渗透纯水设备 |
| LQ-D 详情 | `/products/lq-d-dosing/` | LQ-D 智能加药系统｜澜启流体 | LQ-D 智能加药系统用于工业水处理的自动加药与运行控制，型号与配置以澜启流体选型方案为准；可咨询加药方案设计。 | LQ-D 智能加药系统 |
| 关于 | `/about/` | 关于澜启流体｜苏州工业水处理设备制造商 | 澜启流体设备（苏州）有限公司成立于 2013 年，位于苏州吴中，6000㎡ 生产基地、40+ 研发人员、约 120 名员工，累计服务 800+ 客户，获国家高新技术企业（2019）、ISO9001、江苏省专精特新认定。 | 关于澜启流体 |
| 联系 | `/contact/` | 联系澜启流体｜工业水处理设备选型与运维咨询 | 联系澜启流体设备（苏州）有限公司：地址苏州吴中【详细地址待提供】，电话【待提供】，邮箱【待提供】；提供设备选型、方案设计与运维服务咨询。 | 联系我们 |
| FAQ | `/faq/` | 常见问题｜工业水处理设备选型与运维 FAQ｜澜启流体 | 澜启流体常见问题：三大产品系列区别、适用行业、选型流程、交付安装与运维服务、联系方式，帮助您快速了解工业水处理设备方案。 | 常见问题 |
| 404 | `/404` | 页面未找到（404）｜澜启流体 | 您访问的页面不存在，请返回首页或浏览产品中心。 | 页面未找到 |

补充规范：
- **canonical**：每页自引用绝对 URL（与 sitemap 一致）；首页 `https://{domain}/`。
- **robots meta**：索引页可省略或写 `index,follow,max-image-preview:large,max-snippet:-1`；404 写 `noindex,follow`。
- **OG**：所有页 `og:type=website`（产品页可用 `product`，但需保证 og 图真实）；`og:image` 默认品牌图，产品页用对应产品图（待素材）。
- **标题分隔符**统一全角「｜」，不要混用 `|`、`-`、`_`。
- **description 写法**：先核心实体与业务，再 1–2 个数字事实，最后行动号召/限定条件；不使用「第一、最、唯一」。
- **关于页描述**中的年份：若客户最终口径改为 2012，全站此描述同步修改（单一事实源解决）。
- 产品页 description 中的「用于工业用水软化处理/工业纯水制备」属设备品类的通用功能描述，上线前需客户确认表述；具体工艺场景（锅炉补给水、电子超纯水等）未提供前不要写进 title/description。

### 5.3 trailing slash 与 canonical 一致性问题（当前脚手架需修正）

当前 `astro.config.mjs`：

```js
output: 'static',
trailingSlash: 'never',
build: { format: 'directory' },
```

问题：`format: 'directory'` 会产出 `dist/about/index.html`，静态宿主通常把 `/about/` 作为规范地址，而 `trailingSlash: 'never'` 期望 `/about`——两者不一致时会出现 301 链、canonical 与实际 URL 不符、内链与 sitemap 不匹配。

三种自洽方案（任选其一，全站统一）：

| 方案 | 配置 | 适用 |
|------|------|------|
| A（推荐，简单） | `trailingSlash: 'always'` + `build.format: 'directory'` | 默认静态目录托管；canonical 带 `/`，sitemap 一致 |
| B | `trailingSlash: 'never'` + `build.format: 'file'` | 产出 `dist/about.html`，由宿主做无扩展名路由；canonical 不带 `/` |
| C | 保持 `ignore`，但**不要混用**；明确 canonical 与内链规则 | 不推荐，容易双版本 |

本方案文档中所有示例 canonical 均按 **方案 A（带尾斜杠）** 书写；若 Lead 选择方案 B，需把 canonical、内链、sitemap 中的尾斜杠统一去掉。**这是实现前必须先定的一件事。**

---

## 6. Astro 6 实现建议

### 6.1 目录与组件拆分

```
src/
├── data/
│   ├── site.ts          # 品牌、NAP、域名、成立时间、资质、专利、品牌色
│   ├── nav.ts           # 导航与面包屑映射
│   ├── products.ts      # 3 个系列 + 型号 + 参数占位 + slug
│   ├── industries.ts    # 5 个服务行业
│   ├── certifications.ts# 资质与专利
│   ├── faqs.ts          # FAQ 单一事实源（含分类）
│   └── services.ts      # 研发/制造/运维 + 服务承诺（待补）
├── lib/
│   ├── schema.ts        # Organization/WebSite/Product/FAQ/Breadcrumb 构造函数
│   ├── seo.ts           # title/description 拼装、绝对 URL、OG
│   └── jsonld.ts        # 序列化 + 转义（防 </script> 注入）
├── components/
│   ├── seo/Seo.astro        # head 内 meta/canonical/OG/Twitter
│   ├── seo/JsonLd.astro     # 接收 object | object[]，输出 script[type=application/ld+json]
│   ├── layout/Header.astro  # 导航（零 JS，details 实现移动菜单）
│   ├── layout/Footer.astro  # NAP、备案、版权、站内链接
│   ├── layout/Breadcrumbs.astro # 可见面包屑 + 生成 BreadcrumbList JSON-LD
│   ├── product/ProductHero.astro
│   ├── product/SpecTable.astro   # caption + 参数表，值可传「待确认」
│   ├── product/ProductFaq.astro  # FAQ 可见内容 + 注入 FAQPage
│   ├── home/StatBand.astro       # 6000㎡/40+/120/800+ 数据条
│   └── ui/Cta.astro              # 咨询 CTA（tel/mailto）
├── layouts/
│   ├── BaseLayout.astro   # html lang、head、skip link、Header/Footer、Organization+WebSite JSON-LD
│   └── PageLayout.astro   # BaseLayout + 面包屑 + 标题区
├── pages/
│   ├── index.astro
│   ├── products/index.astro
│   ├── products/lq-s-softener.astro
│   ├── products/lq-ro-reverse-osmosis.astro
│   ├── products/lq-d-dosing.astro
│   ├── about.astro
│   ├── contact.astro
│   ├── faq.astro
│   ├── 404.astro
│   ├── robots.txt.ts      # endpoint
│   └── llms.txt.ts        # 可选 endpoint（或 public/llms.txt）
└── content.config.ts      # 若用 content collections（可选）
```

设计原则：
- **页面只负责「取数据 + 排版」**，所有事实来自 `src/data`；改公司信息只改一处。
- 面包屑、FAQ、产品参数在页面上是可见 HTML，JSON-LD 由同一数据生成 —— 避免「结构化数据与页面不一致」。
- 组件 props 用 TypeScript 类型约束，alt、title、description 等传参必填。

### 6.2 `src/data` 单一事实源（示例）

```ts
// src/data/site.ts
export const SITE = {
  name: '澜启流体',
  legalName: '澜启流体设备（苏州）有限公司',
  enName: 'Lanqi Fluid Equipment (Suzhou) Co., Ltd.', // 待客户确认
  url: import.meta.env.SITE_URL ?? 'https://www.lanqi-fluid.example',
  logo: '/images/logo-512.png',
  ogImage: '/og/og-default.png',
  email: '【待客户确认】',
  phone: '【待客户确认】',
  address: {
    country: 'CN',
    region: '江苏省',
    city: '苏州市',
    district: '吴中区',
    street: '【待客户确认】',
    postalCode: '【待客户确认】',
  },
  foundingDate: '2013',        // 与 §1.2 统一口径一致；待客户最终确认
  employees: 120,              // 文案保留「约」
  factoryArea: '6000㎡',
  rndStaff: '40+',
  customers: '800+',           // 口径待确认
  industries: ['电子半导体', '食品饮料', '制药', '电镀', '中央空调循环水'],
  colors: { primary: '#0B3D91', accent: '#3BA8E0' },
} as const;

export const absoluteUrl = (path: string) => new URL(path, SITE.url).href;
```

```ts
// src/data/products.ts
export type Spec = { label: string; value: string; unit?: string; pending?: boolean };

export interface ProductSeries {
  slug: string;                 // lq-s-softener
  series: string;               // LQ-S
  name: string;                 // LQ-S 全自动软水设备
  category: string;
  models: string[];             // LQ-S2 / LQ-S5 / LQ-S10
  summary: string;              // 40–60 字一句话结论
  specs: Spec[];                // 值待确认的用 pending: true
  applications: string[];       // 仅客户确认的行业/场景
  faqIds: string[];             // 关联 faqs.ts
}
```

FAQ 做成 `src/data/faqs.ts`（`id / question / answer / category`），`/faq/`、产品页、llms.txt 复用同一数据，保证「页面可见内容 = FAQPage JSON-LD = llms.txt」。

### 6.3 Seo / JsonLd / Breadcrumbs 组件

```astro
---
// src/components/seo/JsonLd.astro
interface Props { data: Record<string, unknown> | Record<string, unknown>[] }
const { data } = Astro.props;
const safe = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');
---
<script type="application/ld+json" set:html={safe(data)} />
```

```astro
---
// src/components/seo/Seo.astro
import { SITE, absoluteUrl } from '../../data/site';
interface Props {
  title: string;
  description: string;
  path: string;                 // 以 / 开头，如 /products/lq-s-softener/
  image?: string;
  noindex?: boolean;
  ogType?: string;
}
const { title, description, path, image = SITE.ogImage, noindex = false, ogType = 'website' } = Astro.props;
const canonical = absoluteUrl(path);
const fullTitle = title.includes(SITE.name) ? title : `${title}｜${SITE.name}`;
---
<title>{fullTitle}</title>
<meta name="description" content={description} />
<link rel="canonical" href={canonical} />
<meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'} />
<meta property="og:type" content={ogType} />
<meta property="og:site_name" content={SITE.name} />
<meta property="og:locale" content="zh_CN" />
<meta property="og:title" content={fullTitle} />
<meta property="og:description" content={description} />
<meta property="og:url" content={canonical} />
<meta property="og:image" content={absoluteUrl(image)} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
```

```astro
---
// src/components/layout/Breadcrumbs.astro
interface Item { name: string; path: string }
interface Props { items: Item[] }   // items 含首页，最后一项为当前页
const { items } = Astro.props;
import { absoluteUrl } from '../../data/site';
const ld = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path),
  })),
};
---
<nav aria-label="面包屑">
  <ol>{items.map((it, i) => (
    <li>{i === items.length - 1 ? <span aria-current="page">{it.name}</span> : <a href={it.path}>{it.name}</a>}</li>
  ))}</ol>
</nav>
<script type="application/ld+json" set:html={JSON.stringify(ld).replace(/</g, '\\u003c')} />
```

> 在 Astro 中，`<script type="application/ld+json">` 不会被当作模块打包（非 `type="module"` 保持原样输出），可直接内联；用 `set:html` 时务必做 `<` 转义。

### 6.4 `astro.config.mjs` 建议（不新增依赖）

```js
// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const site = process.env.SITE_URL ?? 'https://www.lanqi-fluid.example';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',        // 与 build.format: 'directory' 自洽（见 §5.3；若选方案 B 改为 never+file）
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      // 有真实更新日期后：
      // serialize: (item) => ({ ...item, lastmod: new Date().toISOString() })  // 按页面数据生成更佳
    }),
  ],
});
```

- **不要**为 JSON-LD 引入重型 schema 库；`src/lib/schema.ts` 手写对象即可，类型用 `Record<string, unknown>` 或简单 interface。
- `@astrojs/sitemap` 需要 `site`（已有）；会生成 `sitemap-index.xml` + `sitemap-0.xml`，robots.txt 引用 `sitemap-index.xml`。
- Astro 6 CSP 已稳定：如启用 `csp: true`，需确认内联 JSON-LD、内联样式不被拦截；首版建议不开，避免上线风险（安全头交由部署层 CDN 配置亦可）。
- 若后续用 content collections：Astro 6 使用 `src/content.config.ts` + `glob()` loader（旧 `src/content/config.ts` 已不是推荐路径）；Zod 4 已是 Astro 6 默认。

### 6.5 `src/pages/robots.txt.ts`

```ts
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://www.lanqi-fluid.example');
  const sitemap = new URL('sitemap-index.xml', base).href;
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    '# 检索型 AI / 搜索引擎（建议允许，便于被正确引用）',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    'User-agent: Claude-User',
    'Allow: /',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    '# 训练型爬虫：默认允许；如客户法务要求可改为 Disallow',
    'User-agent: GPTBot',
    'Allow: /',
    'User-agent: ClaudeBot',
    'Allow: /',
    'User-agent: CCBot',
    'Allow: /',
    '',
    `Sitemap: ${sitemap}`,
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
```

- 构建产物为 `dist/robots.txt`，路径必须是根 `/robots.txt`。
- 不要 `Disallow: /404`（404 本身返回 404 状态即可）；不要用 robots.txt 屏蔽任何希望索引的页面。
- 上线后在浏览器直接访问 `/robots.txt` 验证。

### 6.6 `/llms.txt` 两种实现

- **v1（推荐）**：`public/llms.txt` 静态文件，内容按 §4.2 草案，随版本人工维护。
- **v2（可选）**：`src/pages/llms.txt.ts` endpoint，从 `src/data` 生成，保证与页面事实同源：

```ts
import type { APIRoute } from 'astro';
import { SITE } from '../data/site';
import { PRODUCTS } from '../data/products';

export const GET: APIRoute = () => {
  const lines = [
    `# ${SITE.name}（Lanqi Fluid）`,
    '',
    `> ${SITE.legalName}是工业水处理设备研发制造与运维企业……`,
    '',
    `Base URL: ${SITE.url}/`,
    '',
    '## 产品',
    ...PRODUCTS.map((p) => `- [${p.name}](${p.slug}/): ${p.summary}`),
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
```

若做 llms-full.txt，同理输出「关于 + 三个产品 + FAQ」的纯文本整合版。

### 6.7 图片与 alt 规范（占位图）

- 存放：`src/assets/images/`（需优化）+ `public/`（无需优化的 OG 图、favicon）；产品实拍图待客户提供后替换占位。
- 用 `astro:assets` 的 `<Image>`：自动转 WebP/AVIF、生成 `srcset`、强制 `width/height`（防 CLS）。
- **占位图**：客户未提供实拍前，用品牌色背景 + 产品名的 SVG/PNG 占位（#0B3D91 底、白色文字），尺寸与真实图一致（如 800×600），避免上线后换图导致布局变化。
- alt 模板：`{产品全称} + 型号 + 视角/场景`，≤ 60 字；示例：
  - `LQ-S 全自动软水设备（LQ-S2/S5/S10）外观（占位图，实拍待提供）`
  - `澜启流体 6000㎡ 苏州吴中生产基地外观（占位图）`
  - `LQ-RO 反渗透纯水设备在工业纯水制备场景中的应用（占位图）`
- 装饰性图标 `alt=""`；Logo 用 `<img alt="澜启流体 Logo">` 或首页 `alt="澜启流体"`。
- 图片文件名用英文小写连字符（`lq-s-softener.webp`），与产品 slug 对应，便于理解。
- OG 图：`public/og/og-default.png` 1200×630（品牌色 + 品牌名 + 一句话），产品页各一张（待素材）。

### 6.8 实施顺序（建议）

1. 定口径：2012/2013、800+ 客户、服务承诺、参数表字段、联系方式、trailingSlash 方案（§5.3）。
2. 建 `src/data` + `src/lib/schema.ts`（先数据后页面）。
3. 建 `BaseLayout` + `Seo` + `JsonLd` + `Breadcrumbs` + `Header/Footer`。
4. 6 个内容页 + 404；`robots.txt.ts`；`public/llms.txt`。
5. 跑 `npm run check` / `npm run build`，检查 `dist/`：每页 title/description/canonical 唯一、sitemap 含 7 个 URL、robots.txt 正确、JSON-LD 可解析。
6. 部署到真实域名后：Schema Validator + Rich Results Test + Lighthouse 移动端 + Search Console 提交 sitemap。
7. 上线后 2–4 周复盘：CWV、索引覆盖、品牌词曝光、AI 提问矩阵。

### 6.9 验收清单（交付前自查）

- [ ] 每页 title 唯一、≤ 30 汉字左右，含品牌；description 唯一、60–80 汉字。
- [ ] 每页 canonical 自引用绝对 URL，与 sitemap 完全一致。
- [ ] 每页恰好一个 H1；标题层级无跳级；`lang="zh-CN"`。
- [ ] 所有页面有面包屑（首页除外）且与 JSON-LD 一致。
- [ ] 首页有 Organization + WebSite（@id 互通）；三个产品页有 Product；FAQ 相关页有 FAQPage；首页外有 BreadcrumbList。
- [ ] JSON-LD 描述的内容在页面上可见，无编造字段（offers/rating 未伪造）。
- [ ] `/robots.txt`、`/sitemap-index.xml`、`/llms.txt` 可访问且内容正确。
- [ ] 404 返回 404 状态且 noindex。
- [ ] 所有图片有 alt、有宽高，无 CLS；首屏 LCP 资源已优化。
- [ ] 无「行业第一/最/唯一/国家级」等绝对化用语；2012/2013 口径全站统一。
- [ ] `.example` 域名未被写入任何上线产物（SITE_URL 已注入真实域名）。
- [ ] `npm run check` 与 `npm run build` 通过；构建产物无外部 CDN 阻塞资源。

---

## 7. 参考链接

**Google 官方**
- [Changes to HowTo and FAQ rich results（2023-08-08）](https://developers.google.com/search/blog/2023/08/howto-faq-changes)
- [Structured data general guidelines](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- [FAQPage structured data](https://developers.google.com/search/docs/appearance/structured-data/faqpage)
- [Product structured data](https://developers.google.com/search/docs/appearance/structured-data/product)
- [Breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
- [Optimizing for generative AI features on Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [Schema Markup Validator](https://validator.schema.org/) ｜ [Rich Results Test](https://search.google.com/test/rich-results)

**llms.txt / AEO**
- [llmstxt.org — The /llms.txt file, v2.1（Jeremy Howard）](https://llmstxt.org/)
- [State of llms.txt 2026](https://presenc.ai/research/state-of-llms-txt-2026)
- [llms.txt Explained（2026 指南）](https://codersera.com/blog/llms-txt-complete-guide-2026/)
- [Google: Schema Feeds Indexing Pipelines, Not AI Mode Directly（SEJ）](https://www.searchenginejournal.com/google-shows-how-structured-data-reaches-ai-mode-answers/600308/)

**Astro 官方**
- [Astro 6 Beta 发布说明](https://astro.build/blog/astro-6-beta/)
- [Upgrade to Astro v6](https://v6.docs.astro.build/en/guides/upgrade-to/v6/)
- [@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/)
- [Endpoints（robots.txt / llms.txt endpoint）](https://docs.astro.build/en/guides/endpoints/)
- [Images（astro:assets）](https://docs.astro.build/en/guides/images/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)

**Schema.org**
- [Organization](https://schema.org/Organization) ｜ [WebSite](https://schema.org/WebSite) ｜ [Product](https://schema.org/Product) ｜ [ProductGroup](https://schema.org/ProductGroup) ｜ [FAQPage](https://schema.org/FAQPage) ｜ [BreadcrumbList](https://schema.org/BreadcrumbList)

**合规**
- [中华人民共和国广告法（国家法律法规数据库）](https://flk.npc.gov.cn/)（第九条：禁止使用「国家级」「最高级」「最佳」等绝对化用语；「第一」类表述存在被认定为绝对化用语的风险）

---

## 附录 A：完整 JSON-LD 示例（首页 `@graph`）

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.lanqi-fluid.example/#organization",
      "name": "澜启流体",
      "legalName": "澜启流体设备（苏州）有限公司",
      "alternateName": "Lanqi Fluid Equipment (Suzhou) Co., Ltd.",
      "url": "https://www.lanqi-fluid.example/",
      "logo": { "@type": "ImageObject", "url": "https://www.lanqi-fluid.example/images/logo-512.png", "width": 512, "height": 512 },
      "foundingDate": "2013",
      "description": "工业水处理设备研发制造与运维企业，提供全自动软水设备、反渗透纯水设备与智能加药系统。",
      "address": { "@type": "PostalAddress", "addressCountry": "CN", "addressRegion": "江苏省", "addressLocality": "苏州市", "addressDistrict": "吴中区", "streetAddress": "【待客户确认】", "postalCode": "【待客户确认】" },
      "numberOfEmployees": { "@type": "QuantitativeValue", "value": 120 },
      "knowsAbout": ["工业水处理", "软化水处理", "反渗透纯水", "智能加药系统", "循环水处理"],
      "contactPoint": { "@type": "ContactPoint", "contactType": "sales", "telephone": "【待客户确认】", "email": "【待客户确认】", "areaServed": "CN", "availableLanguage": ["zh-CN"] },
      "sameAs": ["【待客户确认：官方公众号等】"]
    },
    {
      "@type": "WebSite",
      "@id": "https://www.lanqi-fluid.example/#website",
      "url": "https://www.lanqi-fluid.example/",
      "name": "澜启流体",
      "inLanguage": "zh-CN",
      "publisher": { "@id": "https://www.lanqi-fluid.example/#organization" }
    }
  ]
}
```

## 附录 B：上线前必须向客户确认的问题清单

1. **成立时间口径**：对外写 2012 还是 2013？工商注册具体年月日？（决定 `foundingDate` 与全站文案）
2. **公司英文名**：是否有正式英文名？（Organization.alternateName、英文版预留）
3. **联系方式**：主电话、邮箱、详细地址（门牌）、区号、营业时间、微信公众号/视频号等官方账号链接（sameAs）。
4. **产品参数**：LQ-S2/S5/S10、LQ-RO1/RO3/RO10、LQ-D 各自的处理量/产水量、材质、功率、尺寸、控制方式、接口；LQ-D 的型号；各系列适用场景。
5. **服务承诺**：响应时效、质保期、运维服务内容与覆盖区域（用于服务页与 FAQ）。
6. **资质细节**：高新证书编号与年份、ISO9001 证书编号/发证机构/覆盖范围、专精特新认定年份；专利证书号（可选）。
7. **800+ 客户**：统计口径与截止时间。
8. **品牌素材**：Logo 矢量文件、设备实拍图、基地照片、OG 图素材（否则用占位图上线）。
9. **AI 爬虫政策**：是否允许训练型爬虫（GPTBot/ClaudeBot/CCBot）抓取。
10. **「行业第一」表述**：确认删除，或提供可核验依据（通常不建议保留）。
