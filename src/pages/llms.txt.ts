/**
 * /llms.txt — machine-readable site index for LLMs.
 * Spec: https://llmstxt.org
 *
 * English only: one index, naming the raw markdown of each project and of each implementation's
 * documentation, with the package and version an assistant needs to write a dependency line.
 */

import type { APIRoute } from 'astro';
import { DEFAULT_LOCALE } from '../i18n';
import { docFor, overviewFor, rawPath } from '../lib/docs';
import { languageBySlug, publishedProjects, upcomingProjects } from '../lib/site';
import about from '../lib/llms-about.txt?raw';

export const GET: APIRoute = async ({ site }) => {
  const base = site ? site.toString().replace(/\/$/, '') : 'https://ltr8.io';
  const lines = ['# ltr8.io', '', about.trim(), ''];

  for (const project of publishedProjects) {
    const overview = (await overviewFor(project.slug, DEFAULT_LOCALE)).entry;
    const standards = project.standards.map((s) => `[${s.id}](${s.url})`).join(', ');
    lines.push(
      `## ${overview.data.title} (${project.name})`,
      '',
      `${overview.data.summary.trim()} Implements ${standards}.`,
      '',
      `- [Overview](${base}${rawPath(overview.id)}): what every implementation does, and where they differ.`,
      ...(project.hub ? [`- [Project hub](${project.hub}): the project's own repository, for its issues and its conformance suite.`] : []),
    );
    for (const impl of project.implementations) {
      const language = languageBySlug(impl.language);
      const doc = await docFor(project.slug, impl.language, DEFAULT_LOCALE);
      const state =
        impl.status === 'released'
          ? `\`${impl.package}\` ${impl.version} on ${language.registry}`
          : impl.status === 'prerelease'
            ? `\`${impl.package}\` ${impl.version} on ${language.registry}, a prerelease`
            : impl.status === 'planned'
              ? `\`${impl.package}\`, to be written`
              : `\`${impl.package}\`, in development and not yet on ${language.registry}`;
      lines.push(
        doc
          ? `- [${language.name}](${base}${rawPath(doc.entry.id)}): ${state}. Requires ${impl.requires}.`
          : `- ${language.name}: ${state}.`,
      );
    }
    lines.push('');
  }

  if (upcomingProjects.length > 0) {
    lines.push('## Elsewhere', '');
    for (const project of upcomingProjects) {
      lines.push(`- [${project.title}](${project.home}): its implementations will be published here; until then it lives at its own site.`);
    }
    lines.push('');
  }

  lines.push('## Licensing', '', 'The libraries are licensed under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). The documentation on this site is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).', '');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
