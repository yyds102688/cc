import { company } from '@/data/company';
import { faqs as allFaqs, type Faq } from '@/data/faqs';
import type { Product } from '@/data/products';

export const DEFAULT_SITE_URL = 'https://www.lanqi-fluid.example';

export const absoluteUrl = (pathname: string, siteUrl = DEFAULT_SITE_URL): string =>
  new URL(pathname, siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`).toString();

const contactPoints = [
  {
    '@type': 'ContactPoint',
    telephone: company.salesHotline,
    contactType: 'sales',
    areaServed: 'CN',
    availableLanguage: ['zh-CN'],
  },
  {
    '@type': 'ContactPoint',
    telephone: company.serviceHotline,
    contactType: 'customer service',
    areaServed: 'CN',
    availableLanguage: ['zh-CN'],
  },
];

export const organizationSchema = (siteUrl = DEFAULT_SITE_URL) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: company.legalName,
  alternateName: company.shortName,
  url: siteUrl,
  description: company.intro,
  foundingDate: String(company.establishedYear),
  numberOfEmployees: {
    '@type': 'QuantitativeValue',
    value: 120,
  },
  award: ['国家高新技术企业（2019 年）', '江苏省专精特新中小企业'],
  hasCredential: [
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'ISO 9001 质量管理体系认证',
    },
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.streetAddress,
    addressLocality: company.addressLocality,
    addressRegion: company.addressRegion,
    addressCountry: 'CN',
  },
  email: company.email,
  telephone: company.salesHotline,
  contactPoint: contactPoints,
  knowsAbout: [
    '工业水处理设备',
    '全自动软水设备',
    '反渗透纯水设备',
    '循环水智能加药系统',
    '超纯水系统',
  ],
});

export const webPageSchema = (
  path: string,
  name: string,
  description: string,
  siteUrl = DEFAULT_SITE_URL,
) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${absoluteUrl(path, siteUrl)}#webpage`,
  url: absoluteUrl(path, siteUrl),
  name,
  description,
  dateModified: company.contentUpdatedAt,
  inLanguage: 'zh-CN',
  isPartOf: { '@id': `${siteUrl}/#website` },
  about: { '@id': `${siteUrl}/#organization` },
});

export const itemListSchema = (
  items: Array<{ name: string; path: string }>,
  name: string,
  siteUrl = DEFAULT_SITE_URL,
) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    url: absoluteUrl(item.path, siteUrl),
  })),
});

export const websiteSchema = (siteUrl = DEFAULT_SITE_URL) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  url: siteUrl,
  name: `${company.shortName}官网`,
  description: company.intro,
  inLanguage: 'zh-CN',
  publisher: { '@id': `${siteUrl}/#organization` },
});

export const breadcrumbSchema = (
  items: Array<{ name: string; path: string }>,
  siteUrl = DEFAULT_SITE_URL,
) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path, siteUrl),
  })),
});

export const productSchema = (product: Product, siteUrl = DEFAULT_SITE_URL) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `${product.series} ${product.name}`,
  description: product.seoDescription,
  category: product.category,
  brand: {
    '@type': 'Brand',
    name: company.shortName,
  },
  manufacturer: { '@id': `${siteUrl}/#organization` },
  url: absoluteUrl(`/products/${product.slug}/`, siteUrl),
  additionalProperty: product.specs.map((spec) => ({
    '@type': 'PropertyValue',
    name: spec.label,
    value: spec.value,
  })),
});

export const faqSchema = (faqs: Faq[] = allFaqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
});
