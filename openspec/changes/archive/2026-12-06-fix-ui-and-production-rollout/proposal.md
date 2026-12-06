# Proposal

## Why

首版上线前发现两处真实 UI 缺陷：桌面端主导航「免费选型」按钮文字被链接样式覆盖成深色，移动端当前页下划线位置异常；同时首页把锚点「解决方案」误判为当前页。项目需要按既定方案发布到现有 VPS，并在公网地址上完成 GEO 复测与修复，确保交付的是可访问、可抓取、视觉正确的线上站点。

## What Changes

- 修复导航 CTA 对比度：桌面端与移动端「免费选型」保持白字，避免被 `.site-nav a` 颜色覆盖。
- 修复移动端当前页状态：移除错位的下划线指示，仅保留颜色/字重；首页锚点导航不再误标当前页。
- 修复 VPS 发布脚本：当部署用户无权在 `/var/www` 创建 `lanqi.prev` 时，备份失败只告警，不阻断上传与线上校验。
- 使用现有 VPS + Caddy 发布当前静态构建，校验全部公开路由、404、sitemap、robots、llms。
- 对公网地址执行 `dsh-plugin-geo-audit` 五维体检，导出线上报告，记录并处理 P0/P1/P2。
- 更新 README、交付说明、GEO 记录与 OpenSpec 变更，归档后提交 Git。

## Capabilities

### New Capabilities

- `production-delivery`: 通过现有 VPS 的 Caddy 静态托管发布站点，注入真实公网地址，执行路由/404/SEO 文件验收，并在发布后记录 GEO 审计结果。

### Modified Capabilities

- `site-shell`: 增加主导航 CTA 对比度、移动端当前页状态、首页锚点导航不误标当前页的验收要求。

## Impact

- 代码：`src/components/Header.astro`、`deploy/deploy.sh`、`docs/`。
- 运行环境：现有 VPS（Caddy，IP 模式 HTTP），部署目录 `/var/www/lanqi`。
- 公开地址：`http://78.18.1.243/`（无域名、无 HTTPS；长期形态需域名/CDN）。
- 内容：不新增客户事实；只调整导航视觉与发布流程。
- 风险：VPS 为裸 IP，TTFB 受公网 RTT 影响；无 CDN 时 P50 约 245ms，属网络层限制。
