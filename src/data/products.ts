export type ProductVisual = 'softener' | 'ro' | 'dosing';

export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductFaq = {
  question: string;
  answer: string;
};

export type ProductModelTable = {
  caption: string;
  columns: string[];
  rows: string[][];
};

export type Product = {
  slug: string;
  series: string;
  name: string;
  category: string;
  tagline: string;
  answer: string;
  faqs: ProductFaq[];
  summary: string;
  description: string;
  highlights: string[];
  applications: string[];
  specs: ProductSpec[];
  models: ProductModelTable;
  visual: ProductVisual;
  accent: string;
  seoTitle: string;
  seoDescription: string;
};

export const products: Product[] = [
  {
    slug: 'lq-s',
    series: 'LQ-S',
    name: '全自动软水设备',
    category: '软化水处理',
    tagline: '双罐交替，24 小时连续出软水',
    answer:
      '适合需要降低硬度、防止锅炉/换热器/冷却塔结垢的场景；处理水量 2–10 m³/h，出水硬度 ≤ 0.03 mmol/L。',
    faqs: [
      {
        question: 'LQ-S 适合处理什么样的水？',
        answer:
          '适用于工业锅炉补给水、中央空调循环水与洗涤用水，主要去除水中的钙、镁离子，防止锅炉、换热器、冷却塔结垢。',
      },
      {
        question: 'LQ-S 的出水硬度能到多少？',
        answer:
          'LQ-S2、LQ-S5、LQ-S10 三个型号的出水硬度均 ≤ 0.03 mmol/L；处理水量分别为 2、5、10 m³/h。',
      },
      {
        question: 'LQ-S 需要人工值守吗？',
        answer: '不需要。双罐交替运行，再生过程全自动，可实现 24 小时连续出软水。',
      },
    ],
    summary:
      '去除水中的钙、镁离子，防止锅炉、换热器、冷却塔结垢。再生过程全自动，无需人工值守。',
    description:
      'LQ-S 系列采用双罐交替运行结构，一罐运行、一罐再生，实现 24 小时连续供应软化水。适用于工业锅炉补给水、中央空调循环水与洗涤用水等场景，可根据用水规律选择时间型或流量型控制。',
    highlights: [
      '双罐交替运行，24 小时连续出软水',
      '再生过程全自动，无需人工值守',
      '时间型 / 流量型控制可选',
      '出水硬度 ≤ 0.03 mmol/L',
    ],
    applications: ['工业锅炉补给水', '中央空调循环水', '洗涤用水'],
    specs: [
      { label: '处理水量', value: '2–10 m³/h' },
      { label: '进水硬度', value: '≤ 8 mmol/L' },
      { label: '出水硬度', value: '≤ 0.03 mmol/L' },
      { label: '控制方式', value: '时间型 / 流量型' },
    ],
    models: {
      caption: 'LQ-S 系列型号与参数',
      columns: ['型号', '处理水量', '进水硬度', '出水硬度', '控制方式'],
      rows: [
        ['LQ-S2', '2 m³/h', '≤ 8 mmol/L', '≤ 0.03 mmol/L', '时间型 / 流量型'],
        ['LQ-S5', '5 m³/h', '≤ 8 mmol/L', '≤ 0.03 mmol/L', '时间型 / 流量型'],
        ['LQ-S10', '10 m³/h', '≤ 8 mmol/L', '≤ 0.03 mmol/L', '流量型'],
      ],
    },
    visual: 'softener',
    accent: '#3BA8E0',
    seoTitle: 'LQ-S 全自动软水设备｜双罐交替 24 小时连续出软水',
    seoDescription:
      'LQ-S 系列全自动软水设备，去除钙镁离子，防止锅炉、换热器、冷却塔结垢。双罐交替运行，处理水量 2–10 m³/h，出水硬度 ≤ 0.03 mmol/L。',
  },
  {
    slug: 'lq-ro',
    series: 'LQ-RO',
    name: '反渗透纯水设备',
    category: '纯水 / 超纯水',
    tagline: '去除 97% 以上溶解性盐类',
    answer:
      '适合需要去除溶解性盐类、制备纯水或超纯水的场景；产水量 1–10 t/h，脱盐率 ≥ 97%，可选 EDI 模块。',
    faqs: [
      {
        question: 'LQ-RO 的脱盐率是多少？',
        answer:
          'LQ-RO1、LQ-RO3 的脱盐率 ≥ 97%，LQ-RO10 的脱盐率 ≥ 98%；产水量覆盖 1–10 t/h。',
      },
      {
        question: 'LQ-RO 可以产出超纯水吗？',
        answer: '可以选配 EDI 模块产出超纯水，适用于电子元件清洗、制药配液等场景。',
      },
      {
        question: 'LQ-RO 如何保证出水水质稳定？',
        answer: '采用 PLC 全自动控制与在线电导率监测，水质不达标时自动报警。',
      },
    ],
    summary:
      '采用反渗透膜技术，去除水中 97% 以上的溶解性盐类、胶体、微生物和有机物，PLC 全自动控制。',
    description:
      'LQ-RO 系列以反渗透膜为核心，配合预处理、在线电导率监测与 PLC 控制系统，为生产用水提供稳定纯水。可选配 EDI 模块产出超纯水，满足电子元件清洗、制药配液、食品饮料生产与实验室用水要求。',
    highlights: [
      'PLC 全自动控制，触摸屏操作',
      '在线电导率监测，水质不达标自动报警',
      '脱盐率 ≥ 97%，最高 ≥ 98%',
      '可选配 EDI 模块产出超纯水',
    ],
    applications: ['电子元件清洗', '制药配液', '食品饮料生产用水', '实验室用水'],
    specs: [
      { label: '产水量', value: '1–10 t/h' },
      { label: '脱盐率', value: '≥ 97%' },
      { label: '回收率', value: '60–75%' },
      { label: '控制方式', value: 'PLC + 触摸屏' },
    ],
    models: {
      caption: 'LQ-RO 系列型号与参数',
      columns: ['型号', '产水量', '脱盐率', '回收率', '功率'],
      rows: [
        ['LQ-RO1', '1 t/h', '≥ 97%', '60–75%', '2.2 kW'],
        ['LQ-RO3', '3 t/h', '≥ 97%', '60–75%', '4 kW'],
        ['LQ-RO10', '10 t/h', '≥ 98%', '70–75%', '11 kW'],
      ],
    },
    visual: 'ro',
    accent: '#0B3D91',
    seoTitle: 'LQ-RO 反渗透纯水设备｜脱盐率 ≥ 97%，可选 EDI 超纯水',
    seoDescription:
      'LQ-RO 系列反渗透纯水设备，采用反渗透膜技术去除 97% 以上溶解性盐类，PLC 全自动控制，产水量 1–10 t/h，可选配 EDI 模块。',
  },
  {
    slug: 'lq-d',
    series: 'LQ-D',
    name: '智能加药系统',
    category: '循环水处理',
    tagline: '按水质自动加药，远程看得见',
    answer:
      '适合需要循环水自动加药与远程监控的场景；可节省药剂约 20%，运行数据保存 3 年。',
    faqs: [
      {
        question: 'LQ-D 能节省多少药剂？',
        answer: '系统按水质数据自动调节投加量，比人工加药节省药剂约 20%。',
      },
      {
        question: 'LQ-D 支持哪些远程方式？',
        answer: '支持手机 App 和网页远程查看、报警推送；数据保存 3 年，可导出报表。',
      },
      {
        question: 'LQ-D 监测哪些水质参数？',
        answer: '在线监测 pH、电导率、ORP，并据此自动投加阻垢剂、缓蚀剂和杀菌剂。',
      },
    ],
    summary:
      '根据循环水水质自动投加阻垢剂、缓蚀剂和杀菌剂，替代人工加药，支持手机 App 与网页远程查看。',
    description:
      'LQ-D 智能加药系统在线监测 pH、电导率与 ORP，依据水质数据自动调节加药量，减少人工操作与药剂浪费。运行数据保存 3 年并可导出报表，适用于中央空调冷却水与工业循环冷却水系统。',
    highlights: [
      '在线监测 pH、电导率、ORP',
      '按水质数据自动调节投加量，节省药剂约 20%',
      '支持手机 App 和网页远程查看、报警推送',
      '数据保存 3 年，可导出报表',
    ],
    applications: ['中央空调冷却水', '工业循环冷却水系统'],
    specs: [
      { label: '监测参数', value: 'pH / 电导率 / ORP' },
      { label: '药剂节省', value: '约 20%' },
      { label: '数据保留', value: '3 年' },
      { label: '远程能力', value: 'App + 网页' },
    ],
    models: {
      caption: 'LQ-D 智能加药系统能力参数',
      columns: ['项目', '参数'],
      rows: [
        ['在线监测', 'pH、电导率、ORP'],
        ['自动投加', '按水质数据自动调节投加量'],
        ['远程功能', '手机 App、网页查看与报警推送'],
        ['数据能力', '保存 3 年，可导出报表'],
      ],
    },
    visual: 'dosing',
    accent: '#1C8F7A',
    seoTitle: 'LQ-D 智能加药系统｜循环水自动加药与远程监控',
    seoDescription:
      'LQ-D 智能加药系统在线监测 pH、电导率、ORP，按水质自动投加阻垢剂、缓蚀剂和杀菌剂，节省药剂约 20%，支持 App 与网页远程监控。',
  },
];

export const getProductBySlug = (slug: string): Product | undefined =>
  products.find((product) => product.slug === slug);
