/**
 * Serves the markdown behind every project page and every implementation's documentation,
 * with the frontmatter stripped, so LLMs and tools receive clean markdown.
 *
 * A URL mirrors its page's, with the locale leading and none for the default:
 *   /raw/iregex/overview.md
 *   /raw/iregex/java.md
 *   /raw/ja/iregex/java.md
 */

import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { rawPath } from '../../lib/docs';

export const getStaticPaths: GetStaticPaths = async () => {
  const [overviews, docs] = await Promise.all([getCollection('overviews'), getCollection('docs')]);
  return [...overviews, ...docs].map((entry) => ({
    params: { slug: rawPath(entry.id).replace(/^\/raw\//, '') },
    props: { body: `# ${entry.data.title}\n\n${entry.body ?? ''}` },
  }));
};

export const GET: APIRoute = ({ props }) => {
  return new Response(props.body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
