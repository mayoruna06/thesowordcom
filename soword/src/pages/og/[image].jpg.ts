import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { renderOgImage } from '../../og-image.mjs';

export async function getStaticPaths() {
  const works = await getCollection('works', ({ data }) => data.status !== 'draft');
  return [
    { params: { image: 'site' }, props: { title: '小書樓', subtitle: '讓故事在此相逢' } },
    ...works.map(work => ({
      params: { image: `work-${work.id}` },
      props: { title: work.data.title, subtitle: `${work.data.author}・小書樓` },
    })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const image = await renderOgImage(props.title, props.subtitle);
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
