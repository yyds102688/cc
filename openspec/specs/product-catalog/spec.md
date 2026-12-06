# product-catalog Specification

## Purpose

以统一的数据结构呈现三条工业水处理产品线，让采购、工程和 AI 助手都能准确读取系列定位、适用场景、型号与关键参数。

## Requirements

### Requirement: 首页产品概览
首页 SHALL 展示 LQ-S、LQ-RO、LQ-D 三个产品系列，每个系列至少包含系列名、产品名、一句定位、四项关键参数和前往详情/咨询的入口。

#### Scenario: 首页浏览产品
- **WHEN** 访客在首页滚动到产品区域
- **THEN** 看到三张产品卡片，分别对应全自动软水设备、反渗透纯水设备和智能加药系统

### Requirement: 产品列表页
`/products/` SHALL 列出全部三个产品系列，并提供进入各系列详情页的链接。

#### Scenario: 从导航进入产品列表
- **WHEN** 访客点击主导航“产品中心”
- **THEN** 进入产品列表页，可看到三个系列及各自详情页链接

### Requirement: 产品详情页
每个产品详情页 SHALL 包含系列名、产品名、产品描述、核心特点、适用场景、完整型号参数表、相关产品推荐和联系入口。

#### Scenario: 查看 LQ-S 详情
- **WHEN** 访客访问 `/products/lq-s/`
- **THEN** 页面展示 LQ-S2、LQ-S5、LQ-S10 三个型号及其处理水量、进出水硬度、控制方式

#### Scenario: 查看 LQ-RO 详情
- **WHEN** 访客访问 `/products/lq-ro/`
- **THEN** 页面展示 LQ-RO1、LQ-RO3、LQ-RO10 的产水量、脱盐率、回收率和功率

#### Scenario: 查看 LQ-D 详情
- **WHEN** 访客访问 `/products/lq-d/`
- **THEN** 页面展示在线监测参数、自动投加能力、远程查看能力和数据保存周期

### Requirement: 参数事实一致
产品参数 SHALL 与客户资料逐项一致，不得补造型号、数值、认证或客户案例；单位与范围写法 MUST 统一。

#### Scenario: 参数核对
- **WHEN** 审核人员将页面参数与客户资料对照
- **THEN** 型号、数值、单位和适用范围完全一致，没有未提供的参数或推断性指标

### Requirement: 产品页导航
产品详情页 SHALL 显示“首页 / 产品中心 / 当前系列”的面包屑，并链接到同一系列的相关产品。

#### Scenario: 从详情返回列表
- **WHEN** 访客在 LQ-RO 详情页点击面包屑中的“产品中心”
- **THEN** 返回 `/products/` 产品列表页
