# site-shell Specification

## Purpose

定义官网所有页面共享的站点外壳与导航行为，确保访客在桌面端和移动端都能稳定找到产品、公司与联系入口，并满足基础可访问性要求。

## Requirements

### Requirement: 全站统一外壳
每个公开页面 SHALL 包含跳转到主内容的 skip link、品牌页头、主导航、页脚和版权/演示声明。

#### Scenario: 访客打开任意页面
- **WHEN** 访客访问首页、产品列表、产品详情、关于或联系页面
- **THEN** 页面顶部显示品牌页头与主导航，底部显示页脚和联系信息，键盘用户可通过 skip link 直达主内容

### Requirement: 公开路由完整
站点 SHALL 提供 `/`、`/products/`、`/products/lq-s/`、`/products/lq-ro/`、`/products/lq-d/`、`/about/`、`/contact/` 七个公开路由，并为未知路径提供 404 页面。

#### Scenario: 访问产品详情
- **WHEN** 访客访问 `/products/lq-ro/`
- **THEN** 返回 LQ-RO 反渗透纯水设备详情页，状态码为 200

#### Scenario: 访问不存在的路径
- **WHEN** 访客访问未定义的路径
- **THEN** 显示 404 页面，并提供返回首页和产品列表的链接

### Requirement: 响应式导航
导航 SHALL 在桌面端展示完整菜单，在窄屏下折叠为菜单按钮；菜单按钮 MUST 提供 `aria-expanded` 状态，并可通过 Escape 键关闭。

#### Scenario: 移动端打开菜单
- **WHEN** 访客在宽度小于 900px 的视口点击菜单按钮
- **THEN** 导航展开，按钮 `aria-expanded` 变为 `true`，页面不出现横向滚动

#### Scenario: 键盘关闭菜单
- **WHEN** 移动端菜单展开时访客按下 Escape
- **THEN** 菜单关闭，焦点回到菜单按钮

### Requirement: 基础可访问性
站点 SHALL 使用语义化 HTML、可见的键盘焦点样式、与品牌色达到 WCAG 2.1 AA 的文本对比度，并尊重 `prefers-reduced-motion`。

#### Scenario: 减少动效偏好
- **WHEN** 用户系统开启“减少动态效果”
- **THEN** 页面不播放滚动入场、虚线流动等动画，内容仍完整可见

#### Scenario: 键盘浏览
- **WHEN** 访客仅使用 Tab 键浏览页面
- **THEN** 所有链接、按钮和折叠项均可获得焦点，且焦点轮廓清晰可见

### Requirement: 品牌与演示声明
页面 SHALL 使用文字 Logo「澜启流体 LANQI FLUID」、主色 `#0B3D91` 和辅色 `#3BA8E0`，页脚 MUST 说明本站为面试演示项目且企业信息为虚构。

#### Scenario: 查看页脚
- **WHEN** 访客滚动到任意页面页脚
- **THEN** 可看到品牌名、联系方式、导航链接和“面试演示项目、企业信息为虚构”的声明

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
