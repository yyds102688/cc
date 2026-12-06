# production-delivery Specification

## Purpose

定义站点发布到生产环境时必须满足的可访问性、完整路由、错误页与 GEO 复测要求，确保“本地构建成功”转化为“公网可验证交付”。

## Requirements

### Requirement: 公网构建地址注入
发布构建 MUST 使用真实公网地址作为 `SITE_URL`，并验证 canonical、og:url 与 sitemap 均使用该地址。

#### Scenario: VPS 发布构建
- **WHEN** 执行发布脚本
- **THEN** 构建日志显示注入的 `SITE_URL`，且 `dist/index.html` 与 `dist/sitemap-0.xml` 包含该地址

### Requirement: 发布后完整路由校验
发布完成后 SHALL 校验全部公开页面、404、sitemap、robots、llms 与静态资源；任一必需资源失败时发布 MUST 报错。

#### Scenario: 校验公开路由
- **WHEN** 发布脚本完成上传
- **THEN** 首页、产品列表、三个产品详情、关于、联系均返回 200，未知路径返回 404

### Requirement: 备份失败不阻断发布
当部署用户无权创建上一版备份目录时，发布脚本 SHALL 告警并继续上传，不得因备份失败中断发布。

#### Scenario: 父目录无写权限
- **WHEN** `/var/www` 不允许部署用户创建 `lanqi.prev`
- **THEN** 脚本输出备份失败告警，仍完成 rsync 与线上校验

### Requirement: 发布后 GEO 复核
每次生产发布后 SHALL 对公网地址执行 GEO 五维体检，记录综合分、P0/P1/P2 与剩余基础设施限制，并导出报告。

#### Scenario: 公网 GEO 体检
- **WHEN** 线上站点可访问
- **THEN** 生成线上 GEO 报告，至少包含抓取接入、RAG、可引用度、实体、平台适配五项得分与问题清单
