# Design

## Context

首版功能与 GEO 基线已完成，并通过本地静态预览验收。用户提供了两张线上 UI 截图：桌面导航 CTA 文字偏暗、移动菜单当前页下划线错位；随后要求使用现有 VPS 发布，并对公网地址复测 GEO。

## Goals / Non-Goals

**Goals:**

- 修复导航 CTA 与移动端当前页状态，不改变信息架构。
- 让 VPS 发布在备份目录无权限时仍能完成，并做完整线上校验。
- 对公网地址生成可交付的 GEO 报告，明确剩余问题。

**Non-Goals:**

- 不接入新域名、证书或 CDN；本次使用现有 VPS 的 IP + HTTP。
- 不改变内容口径或新增客户事实。
- 不承诺把 TTFB 压到 200ms 以内；无边缘节点时受公网 RTT 限制。

## Decisions

### 1. 导航 CTA 用更高优先级选择器修复

`.site-nav a` 的颜色规则优先级高于 `.button--primary`，导致桌面端 CTA 文字变成深色。增加 `.site-nav .site-nav__cta { color:#fff; }` 与 hover 规则，仅作用于 CTA，避免影响其他导航链接。

### 2. 移动端隐藏当前页下划线，保留颜色/字重

当前页 `::after` 在 block 链接中会按整行居中，视觉上脱离菜单项。移动端隐藏该伪元素，仅使用颜色与字重表达当前页；桌面端保留短下划线。

### 3. 首页锚点不作为当前页

`isActive` 对 `/#...` 直接返回 false，避免首页把「解决方案」误标为当前页；真实路由 `/products/`、`/about/`、`/contact/` 继续使用前缀匹配。

### 4. 备份失败不阻断发布

VPS 的 `/var/www` 父目录不允许部署用户创建 `lanqi.prev`。把备份命令放进 `if` 条件，失败时告警并继续 rsync；发布后仍做全路由校验。备份缺失时回滚依赖平台/上一份 dist，需在交付说明中注明。

### 5. 公网地址与 GEO

使用 `http://78.18.1.243/`（Caddy 静态托管，IP 模式）。发布后运行 `geo_audit_site`，报告写入 `docs/geo/`。TTFB 由 VPS 本机 0.5ms + 公网 RTT 构成，应用层无可优化空间；剩余 P2 记录为基础设施限制。

## Risks / Trade-offs

- **无 HTTPS**：裸 IP 模式没有证书；长期需域名 + Let's Encrypt/Cloudflare。
- **无 CDN**：公网 TTFB P50 约 245ms；只能通过域名/CDN 或迁近区域改善。
- **无上一版备份**：父目录权限导致无法创建 `lanqi.prev`；当前依赖静态产物的可重建性 + Git 回滚。
- **IP 变化**：VPS IP 若变更，canonical/sitemap 需重建；部署脚本已强制注入 SITE_URL。

## Migration Plan

1. 修复 Header 样式与 active 逻辑。
2. 修复 deploy.sh 备份容错。
3. 执行 VPS 发布并验证全部路由。
4. 运行线上 GEO 审计，导出报告。
5. 更新 README/交付说明，提交 Git，归档 OpenSpec 变更。

## Open Questions

- 客户何时提供正式域名与 DNS/备案，以启用 HTTPS 与 CDN。
