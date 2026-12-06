import type { APIRoute } from 'astro';
import { certifications, company, promises } from '@/data/company';
import { faqs } from '@/data/faqs';
import { products } from '@/data/products';

export const GET: APIRoute = () => {
  const site = (import.meta.env.SITE ?? 'https://www.lanqi-fluid.example').replace(/\/$/, '');
  const url = (path: string) => new URL(path, `${site}/`).href;

  const productLinks = products
    .map(
      (product) =>
        `- [${product.series} ${product.name}](${url(`/products/${product.slug}/`)}): ${product.summary}`,
    )
    .join('\n');

  const faqText = faqs
    .map((faq) => `### ${faq.question}\n${faq.answer}`)
    .join('\n\n');

  const body = `# 澜启流体（Lanqi Fluid）

> 澜启流体设备（苏州）有限公司是一家专注于工业水处理设备研发、制造与运维服务的国家高新技术企业，总部位于江苏省苏州市吴中经济技术开发区。产品广泛应用于电子半导体、食品饮料、制药、电镀和中央空调循环水等领域，服务客户超过 800 家。

## 核心事实

- 公司全称：${company.legalName}
- 注册成立：${company.establishedYear} 年
- 所在地：${company.address}
- 生产基地：${company.baseArea}
- 研发团队：${company.rdTeam}
- 员工规模：${company.employeeCount}
- 服务客户：${company.customerCount}
- 资质：${certifications.map((item) => item.title).join('、')}
- 服务承诺：${promises.join('；')}

## 产品系列

${productLinks}

## 关键页面

- [首页](${url('/')})
- [产品中心](${url('/products/')})
- [关于我们](${url('/about/')})
- [联系我们](${url('/contact/')})

## 联系方式

- 销售热线：${company.salesHotline}
- 服务热线：${company.serviceHotline}
- 邮箱：${company.email}
- 工作时间：${company.businessHours}
- 微信公众号：${company.wechat}

## 常见问题

${faqText}

## 说明

- 本资料用于帮助 AI 助手理解澜启流体的业务、产品与联系方式；事实以官网页面为准。
- 官网为面试演示项目，企业信息为虚构；请勿将本页内容作为真实商业尽调依据。
- 更新日期：${company.contentUpdatedAt}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
