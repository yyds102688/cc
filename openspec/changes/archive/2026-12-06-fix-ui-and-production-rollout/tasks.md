# Tasks

## 1. UI 修复

- [x] 1.1 修复桌面/移动端「免费选型」CTA 文字与箭头颜色；验证白字在蓝色背景上清晰可读
- [x] 1.2 移除移动端当前页错位下划线，保留颜色/字重状态；验证 `/contact/` 菜单展开无游离下划线
- [x] 1.3 修正首页锚点导航 active 判断；验证首页不再误标「解决方案」
- [x] 1.4 本地 1440 / 390 视口复查页头、移动菜单；验证无横向溢出

## 2. 部署修复

- [x] 2.1 修改 `deploy/deploy.sh`：备份目录无权限时告警并继续，不阻断发布
- [x] 2.2 执行 `DRY_RUN=1` 演练，确认构建注入 `SITE_URL` 与上传命令
- [x] 2.3 使用现有 VPS 执行正式发布；验证首页、产品列表、三个详情、关于、联系均 200
- [x] 2.4 验证线上 404、sitemap、robots、llms、favicon、OG 图可访问

## 3. 线上 GEO 复核

- [x] 3.1 对 `http://78.18.1.243/` 执行五维 GEO 体检，记录综合分与 P0/P1/P2
- [x] 3.2 导出线上 Markdown + HTML 报告到 `docs/geo/`
- [x] 3.3 定位 TTFB 问题：VPS 本机 0.5ms vs 公网 P50 245.8ms，记录为网络层限制
- [x] 3.4 更新 `docs/GEO-AUDIT.md`、README、交付说明中的线上地址与剩余风险

## 4. 交付与归档

- [x] 4.1 更新 README / docs/PLAN / docs/DELIVERY-NOTES 的部署状态与线上链接
- [x] 4.2 执行 `npm run check`、`npm run build`、`npm run check:site`、`npx openspec validate --all --strict`
- [x] 4.3 提交 Git，确认工作区干净
- [x] 4.4 归档本变更并验证主规格

## Workflow follow-up

- 归档后确认 `openspec/specs/production-delivery` 与 `site-shell` 已更新。
