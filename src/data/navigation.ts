export type NavItem = {
  label: string;
  href: string;
};

export const navItems: NavItem[] = [
  { label: '产品中心', href: '/products/' },
  { label: '解决方案', href: '/#applications' },
  { label: '关于我们', href: '/about/' },
  { label: '联系我们', href: '/contact/' },
];
