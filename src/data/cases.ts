export type CaseStudy = {
  industry: string;
  location: string;
  title: string;
  solution: string;
  result: string;
};

export const cases: CaseStudy[] = [
  {
    industry: '电子元件制造',
    location: '昆山',
    title: '超纯水系统稳定运行 4 年',
    solution: '2 套 LQ-RO10 + EDI 系统，为产线提供电阻率 ≥ 15 MΩ·cm 的超纯水。',
    result: '稳定运行 4 年',
  },
  {
    industry: '食品饮料',
    location: '无锡',
    title: '解决生产线结垢问题',
    solution: 'LQ-S10 软水设备 + LQ-RO3 纯水设备组合。',
    result: '设备维护频次下降约 50%',
  },
  {
    industry: '商业综合体',
    location: '苏州',
    title: '中央空调冷却水无人值守',
    solution: '中央空调冷却水系统加装 LQ-D 智能加药系统。',
    result: '年节省药剂费用约 3 万元',
  },
];
