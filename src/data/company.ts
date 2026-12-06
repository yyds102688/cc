/**
 * 公司级事实的唯一来源。
 *
 * 注意：客户资料存在两处需要确认的表述，代码中先按“可核验优先”处理：
 * 1. 公司简介写“成立于 2013 年”，发展历程写“2012 年在苏州注册成立”。
 *    本文件以时间线中的 2012 年为准，交付前需客户书面确认。
 * 2. 简介中的“行业第一”属于不可验证的绝对化表述，未进入对外文案。
 * 详见 docs/DELIVERY-NOTES.md。
 */
export const company = {
  legalName: '澜启流体设备（苏州）有限公司',
  shortName: '澜启流体',
  brandEn: 'LANQI FLUID',
  slogan: '让每一滴工业用水都被认真对待',
  intro:
    '澜启流体设备（苏州）有限公司是一家专注于工业水处理设备研发、制造与运维服务的国家高新技术企业。产品广泛应用于电子半导体、食品饮料、制药、电镀和中央空调循环水等领域。',
  city: '苏州',
  address: '江苏省苏州市吴中区示例路 88 号',
  addressArea: '江苏省苏州市吴中经济技术开发区',
  addressRegion: '江苏省',
  addressLocality: '苏州市',
  streetAddress: '吴中区示例路 88 号',
  salesHotline: '0512-6000 1234',
  serviceHotline: '400-000-0000',
  salesContact: '王经理',
  salesContactPhone: '0512-6000 1243',
  email: 'sales@lanqi-fluid.example',
  businessHours: '周一至周五 8:30–17:30',
  wechat: '澜启流体',
  establishedYear: 2012,
  registeredYear: 2012,
  baseArea: '6000 平方米',
  rdTeam: '40 余人',
  employeeCount: '约 120 人',
  customerCount: '800 余家',
  serviceAreas: '设备销售覆盖全国，上门服务目前以江浙沪为主',
  domain: 'www.lanqi-fluid.example',
  contentUpdatedAt: '2026-12-06',
} as const;

export const stats = [
  { value: '800+', label: '服务客户', note: '电子、食品、制药、电镀等行业' },
  { value: '6000㎡', label: '生产基地', note: '2021 年吴中新基地投产' },
  { value: '40+', label: '研发团队', note: '持续迭代水处理工艺与控制系统' },
  { value: '120', label: '员工规模', note: '研发、制造、工程与运维一体化' },
] as const;

export const applications = [
  '电子半导体',
  '食品饮料',
  '制药',
  '电镀',
  '中央空调循环水',
  '工业锅炉补给水',
] as const;

export const capabilities = [
  {
    icon: 'flask',
    title: '水质检测与方案设计',
    description:
      '先检测、再选型。根据进水水质与用水标准，给出设备组合、工艺路线与运行成本测算。',
    tag: '免费上门检测（江浙沪）',
  },
  {
    icon: 'factory',
    title: '自有制造与质量控制',
    description:
      '6000 平方米生产基地，从罐体、管路到 PLC 控制柜自主集成，出厂前完成整机调试。',
    tag: 'ISO 9001 认证',
  },
  {
    icon: 'wrench',
    title: '安装调试与长期运维',
    description:
      '覆盖安装、调试、巡检、耗材更换与年度运维合同，江浙沪 24 小时响应。',
    tag: '48 小时到场',
  },
] as const;

export const certifications = [
  { year: '2019', title: '国家高新技术企业' },
  { title: 'ISO 9001 质量管理体系认证' },
  { title: '江苏省专精特新中小企业' },
  { title: '实用新型专利 23 项' },
  { title: '发明专利 4 项' },
] as const;

export const promises = [
  '免费上门水质检测与方案设计（江浙沪地区）',
  '设备质保 1 年，核心部件（反渗透膜除外）质保 2 年',
  '江浙沪地区 24 小时内响应，48 小时内到场',
  '可签订年度运维合同，含定期巡检、耗材更换',
] as const;

export const contact = {
  address: company.address,
  salesHotline: company.salesHotline,
  serviceHotline: company.serviceHotline,
  email: company.email,
  businessHours: company.businessHours,
  salesContact: company.salesContact,
  salesContactPhone: company.salesContactPhone,
  wechat: company.wechat,
} as const;
