export type NavItem = {
  label: string;
  href: string;
};

/**
 * 初始化阶段只有首页，导航先指向首页锚点；
 * 第二阶段会切换为 /products/、/about/、/contact/ 等真实路由。
 */
export const navItems: NavItem[] = [
  { label: '产品中心', href: '/#products' },
  { label: '解决方案', href: '/#applications' },
  { label: '关于我们', href: '/#about' },
  { label: '联系我们', href: '/#contact' },
];
