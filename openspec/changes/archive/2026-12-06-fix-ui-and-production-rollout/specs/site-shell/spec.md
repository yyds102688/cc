# Spec Delta

## ADDED Requirements

### Requirement: 导航 CTA 与当前页状态
主导航 CTA SHALL 在桌面端与移动端保持与主色背景足够的白字对比度；当前页 SHALL 只通过颜色/字重或位置正确的指示表达，首页锚点导航不得被误判为当前页。

#### Scenario: 桌面端主导航 CTA
- **WHEN** 访客在桌面端查看页头
- **THEN** 「免费选型」按钮文字和箭头为白色，与蓝色背景对比清晰

#### Scenario: 移动端当前页
- **WHEN** 移动端展开菜单并处于 `/contact/`
- **THEN** 「联系我们」以颜色/字重标识当前页，不出现脱离菜单项的下划线

#### Scenario: 首页锚点导航
- **WHEN** 访客停留在首页
- **THEN** 「解决方案」等指向首页锚点的导航项不显示当前页状态
