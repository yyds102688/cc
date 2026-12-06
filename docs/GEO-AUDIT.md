# GEO 五维体检记录

> 工具：`dsh-plugin-geo-audit`（`geo_audit_site` / `geo_audit_page` / `geo_audit_fixpack` / `geo_audit_export`）
> 测试地址：`http://127.0.0.1:4322/`（本地静态构建预览；正式公网部署后需用真实域名复测）
> 审计 ID：`geo-mxba5b30-2o9f`｜日期：2026-12-06

## 结论

| 指标 | 结果 |
|---|---|
| 综合评分 | **80 / 100（B 级）** |
| P0 致命 | 0 |
| P1 重要 | 0 |
| P2 优化 | 0 |
| 八项快速自检 | 8/8 通过 |
| 采信度 | high（保序内页 3/3，重试 0） |

## 五大维度

| 维度 | 权重 | 得分 | 实测摘要 |
|---|---:|---:|---|
| 抓取与代理接入 | 25% | **99** | TTFB P50 1.2ms；11/11 爬虫放行；7/7 预渲染 |
| RAG 可切块与提取度 | 20% | **81** | `<main>` 覆盖 4/4；理想切块 49%；HTML 表格 1 个 |
| 内容可引用度 | 20% | **69** | 量化数据 11.9/千字；吹嘘词 0；直答/FAQ 50% |
| 实体图谱与 E-E-A-T | 20% | **62** | Schema 覆盖 100%；信任信号 Org/联系方式/资质 |
| 多 AI 平台适配 | 15% | **84** | 豆包 88 · DeepSeek 81 · 元宝 78 · Kimi 86 · 文心 90 · 海外 83 |

## 关键通过项

- 11 家国内外搜索/AI 爬虫全部 200，无 WAF 拦截
- 首页 PC 可见正文 3385 字，HTML 直出，无 CSR 空壳
- 7/7 sitemap URL 独立预渲染，7/7 带 `lastmod`
- 真实 404（非 soft-404），无移动端吞内页
- 每页唯一 H1，标题层级无跳级；图片缺 alt 率 0%
- Schema 覆盖 100%，JSON-LD 可解析

## 本轮已落地修复

1. **sitemap 缺少 lastmod** → `astro.config.mjs` 的 sitemap `serialize` 写入构建日期。
2. **实体数据矛盾**（about 页把时间线“2025 服务客户”误读为另一个客户数）→ 时间线文案改为“客户数量突破 800 家”，审计确认 0 处实体冲突。
3. **产品页可引用度不足** → 每个产品增加“选型结论”直答与 3 条产品级 FAQ，并输出 FAQPage。
4. **内容时效性** → 全站页脚展示“内容更新：2026-12-06”，WebPage JSON-LD 增加 `dateModified`。
5. **E-E-A-T 信任信号** → Organization 增加 `numberOfEmployees`、`award`、`hasCredential`。
6. **可访问性** → 修复 section kicker 颜色对比度、Logo 可访问名称；Lighthouse Accessibility 达到 100。

## 仍未处理（需部署/客户素材）

- 用真实公网域名设置 `SITE_URL` 后重建，线上复测 canonical / sitemap / OG。
- 补充官方公众号、视频号、行业平台等 `sameAs` 链接。
- 补充资质证书编号、发证机构、有效期与第三方权威引用。
- 可选：增加 `llms-full.txt`（当前 llms.txt 已符合规范，得分 85/100）。
- `geo_audit_simulate` 因当前模型未返回正文而未能生成模拟召回结果；其余工具已完成。

## 报告文件

- [GEO-AUDIT-2026-12-06.md](geo/GEO-AUDIT-2026-12-06.md)
- [GEO-AUDIT-2026-12-06.html](geo/GEO-AUDIT-2026-12-06.html)（带五维雷达图的可视化报告）

> 说明：报告中的 `127.0.0.1` 是本地验收地址，不代表最终公网域名；测试结论只覆盖本地静态构建产物。
