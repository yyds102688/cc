# seo-ai-discovery Specification

## Purpose

让搜索引擎和 AI 助手能够抓取、理解并准确引用公司事实与产品参数，同时避免抓取到重复、虚构或互相矛盾的页面信息。

## Requirements

### Requirement: 页面元数据
每个公开页面 SHALL 提供唯一的 title、meta description、canonical、Open Graph 标题/描述/图片和 `lang="zh-CN"`。

#### Scenario: 检查页面头部
- **WHEN** 审核人员查看任一公开页面的 HTML head
- **THEN** 可见唯一的 title、description、canonical 与 og:title/og:description/og:image

### Requirement: 结构化数据
站点 SHALL 输出 Organization 与 WebSite JSON-LD；产品详情页 SHALL 输出 Product 与 BreadcrumbList；含 FAQ 的页面 SHALL 输出 FAQPage。

#### Scenario: 校验产品结构化数据
- **WHEN** 使用结构化数据测试工具解析 LQ-S 详情页
- **THEN** 可读到 Product 名称、品牌、制造商、页面 URL 和四项参数，且无报错

#### Scenario: 校验公司实体
- **WHEN** 解析任意页面的 Organization JSON-LD
- **THEN** 名称、地址、电话、邮箱与页面展示的公司信息一致

### Requirement: 站点地图与 robots
构建产物 SHALL 包含 `sitemap-index.xml`，其中列出全部公开路由且排除 404；`robots.txt` SHALL 允许抓取并指向站点地图。

#### Scenario: 检查构建产物
- **WHEN** 执行生产构建后查看 `dist/`
- **THEN** 存在 `sitemap-index.xml`、`sitemap-0.xml` 和 `robots.txt`，sitemap 不包含 404 页面

### Requirement: AI 可读摘要
站点 SHALL 在根路径提供 `llms.txt`，用可引用的短段落列出品牌一句话介绍、关键事实、三个产品页链接和联系页面链接。

#### Scenario: 获取 llms.txt
- **WHEN** AI 助手请求 `/llms.txt`
- **THEN** 返回纯文本，包含公司名、定位、产品链接、资质和联系方式，且事实与页面一致

### Requirement: 语义化与可抓取内容
页面 SHALL 使用真实 HTML 输出正文和参数，每页只有一个 h1，标题层级连续，图片提供描述性 alt，不依赖客户端 JavaScript 才能看到核心内容。

#### Scenario: 禁用 JavaScript
- **WHEN** 在禁用 JavaScript 的浏览器中打开产品详情页
- **THEN** 产品描述、参数表和联系方式仍然可读

### Requirement: 部署地址正确
生产构建 MUST 使用真实部署地址生成 canonical、Open Graph 与 sitemap，不得把保留域名 `.example` 写入线上可索引页面。

#### Scenario: 检查线上 canonical
- **WHEN** 抓取已部署页面
- **THEN** canonical 与 og:url 指向实际可访问的部署域名，而不是 `www.lanqi-fluid.example`

### Requirement: 404 错误页索引控制
未知路径的 404 页面 MUST 输出 `noindex,follow`，且不得出现在 sitemap 中。

#### Scenario: 抓取 404
- **WHEN** 爬虫请求不存在的路径
- **THEN** 返回的 404 页面包含 `noindex,follow`，且 `sitemap-index.xml` 不列出该 URL
