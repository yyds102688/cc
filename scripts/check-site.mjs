#!/usr/bin/env node
/**
 * 静态产物验收脚本：
 * - 检查站内链接/锚点/静态资源是否存在
 * - 检查每页 title/description/canonical/H1 与 JSON-LD
 * - 检查 sitemap 不包含 404、robots/llms 存在
 * - 检查对外文案中的禁用/冲突表述
 *
 * 运行：npm run build && node scripts/check-site.mjs
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const files = walk(DIST);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const rel = (file) => relative(DIST, file);
const errors = [];
const warnings = [];

const fileForUrl = (pathname) => {
  const clean = decodeURIComponent(pathname.split('#')[0].split('?')[0]);
  if (clean === '/' || clean === '') return join(DIST, 'index.html');
  if (clean === '/404' || clean === '/404/') return join(DIST, '404.html');
  if (clean.endsWith('/')) return join(DIST, clean, 'index.html');
  return join(DIST, clean);
};

const idCache = new Map();
const idsFor = (file) => {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
  }
  return idCache.get(file);
};

// 1) Link / asset checks
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const attrs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  for (const attr of attrs) {
    if (
      attr.startsWith('mailto:') ||
      attr.startsWith('tel:') ||
      attr.startsWith('http://') ||
      attr.startsWith('https://') ||
      attr.startsWith('//') ||
      attr.startsWith('data:') ||
      attr.startsWith('javascript:')
    ) {
      continue;
    }

    const [pathPart, hash] = attr.split('#');
    const target = pathPart.startsWith('/') ? fileForUrl(pathPart) : join(file, '..', pathPart);
    if (!target.startsWith(DIST)) {
      errors.push(`${rel(file)}: 链接越界 ${attr}`);
      continue;
    }
    try {
      statSync(target);
    } catch {
      errors.push(`${rel(file)}: 目标不存在 ${attr}`);
      continue;
    }
    if (hash && target.endsWith('.html') && !idsFor(target).has(hash)) {
      errors.push(`${rel(file)}: 锚点不存在 ${attr}`);
    }
  }
}

// 2) Per-page metadata / H1 / JSON-LD
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const page = rel(file);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) errors.push(`${page}: 缺少 title`);
  if (!description) errors.push(`${page}: 缺少 description`);
  if (!canonical) errors.push(`${page}: 缺少 canonical`);
  if (h1Count !== 1) errors.push(`${page}: H1 数量为 ${h1Count}（应为 1）`);

  const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [index, block] of jsonLdBlocks.entries()) {
    try {
      JSON.parse(block[1]);
    } catch {
      errors.push(`${page}: 第 ${index + 1} 段 JSON-LD 无法解析`);
    }
  }
  if (jsonLdBlocks.length === 0) errors.push(`${page}: 缺少 JSON-LD`);
}

// 3) sitemap / robots / llms
const sitemap = files.find((file) => file.endsWith('sitemap-0.xml'));
const sitemapIndex = files.find((file) => file.endsWith('sitemap-index.xml'));
if (!sitemap || !sitemapIndex) errors.push('缺少 sitemap 文件');
if (sitemap) {
  const xml = readFileSync(sitemap, 'utf8');
  if (xml.includes('/404')) errors.push('sitemap 包含 404');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (locs.length < 7) warnings.push(`sitemap 仅 ${locs.length} 个 URL`);
}
for (const file of ['robots.txt', 'llms.txt']) {
  if (!files.some((item) => item.endsWith(file))) errors.push(`缺少 ${file}`);
}

// 4) Content audit
const forbidden = ['行业第一', '第一品牌', '唯一', '最佳'];
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const word of forbidden) {
    if (html.includes(word)) warnings.push(`${rel(file)}: 含敏感表述「${word}」`);
  }
}
if (htmlFiles.some((file) => readFileSync(file, 'utf8').includes('2013 年成立'))) {
  errors.push('页面出现「2013 年成立」，与 2012 口径冲突');
}

console.log(`HTML pages: ${htmlFiles.length}`);
console.log(`Errors: ${errors.length}`);
console.log(`Warnings: ${warnings.length}`);
for (const item of errors) console.log(`  ✗ ${item}`);
for (const item of warnings) console.log(`  ! ${item}`);

if (errors.length > 0) process.exit(1);
