import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeSanitize from 'rehype-sanitize';

// 網站地圖的更新日期：章節取自己的日期，作品取自己與所有章節中最新的日期
const contentDir = new URL('./src/content/', import.meta.url);
function contentDates(path) {
  const head = readFileSync(new URL(path, contentDir), 'utf8').split(/^---\s*$/m)[1] ?? '';
  const field = name => head.match(new RegExp(`^${name}:\\s*["']?([^"'\\r\\n]+)`, 'm'))?.[1].trim();
  const date = [field('publishedAt'), field('updatedAt')]
    .map(value => (value ?? '').slice(0, 10))
    .filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value))
    .sort().at(-1);
  return { date, work: field('work') };
}
const lastmod = new Map();
const touch = (path, date) => {
  if (date && date > (lastmod.get(path) ?? '')) lastmod.set(path, date);
};
for (const entry of readdirSync(new URL('works/', contentDir), { withFileTypes: true })) {
  if (entry.isDirectory()) touch(`works/${entry.name}/`, contentDates(`works/${entry.name}/index.md`).date);
}
for (const file of readdirSync(new URL('chapters/', contentDir)).filter(name => name.endsWith('.md'))) {
  const { date, work } = contentDates(`chapters/${file}`);
  touch(`works/${work}/${file.slice(0, -3)}/`, date);
  touch(`works/${work}/`, date);
}
for (const file of readdirSync(new URL('announcements/', contentDir)).filter(name => name.endsWith('.md'))) {
  touch(`announcements/${file.slice(0, -3)}/`, contentDates(`announcements/${file}`).date);
}

export default defineConfig({
  base: '/soword/',
  outDir: '../dist/soword',
  output: 'static',
  site: 'https://thesoword.com',

  integrations: [sitemap({
    // 會員、書架與搜尋頁沒有可供搜尋引擎收錄的內容
    filter: page => !/\/soword\/(account|library|search)\/$/.test(page),
    serialize(item) {
      const date = lastmod.get(new URL(item.url).pathname.replace(/^\/soword\//, ''));
      return date ? { ...item, lastmod: date } : item;
    },
  })],

  build: {
    format: 'directory',
  },

  markdown: {
    // 作者可從後台編輯作品介紹；只允許安全的 Markdown/HTML 節點。
    processor: unified({ rehypePlugins: [rehypeSanitize] }),
    shikiConfig: {
      theme: 'github-light',
    },
  },
});
