import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  // 草稿作品沒有公開頁面，不能列進 RSS
  const works = await getCollection('works', ({ data }) => data.status !== 'draft');
  const published = new Set(works.map(work => work.id));
  const chapters = await getCollection('chapters', ({ data }) => published.has(data.work));

  return rss({
    title: '小書樓',
    description: '勒索沃德的創作基地',
    site: context.site,
    items: chapters
      .sort((a, b) => b.data.publishedAt - a.data.publishedAt)
      .slice(0, 20)
      .map(ch => ({
        title: ch.data.title,
        pubDate: ch.data.publishedAt,
        link: new URL(`${import.meta.env.BASE_URL}works/${ch.data.work}/${ch.id}/`, context.site).href,
      })),
    customData: '<language>zh-TW</language>',
  });
}
