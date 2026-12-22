#!/usr/bin/env node
/**
 * Copies an implementation's README into the site as its documentation.
 *
 *   node scripts/sync-readme.mjs <project> <language> [ref]
 *   node scripts/sync-readme.mjs iregex java v1.0.0
 *   node scripts/sync-readme.mjs --all
 *
 * The README is read from the library's clone, which is kept by language beside this repository,
 * `../{language}/ltr8-{project}-{language}`, at `ref` (default HEAD), through git, so uncommitted
 * edits there are never published. `LTR8_REPOS` names another directory of clones: one that holds
 * a directory for each language, or one that holds the clones themselves.
 *
 * The text is kept as written, with three changes: the first heading becomes the `title` in
 * the frontmatter, a link to a file of the repository becomes a link to that file on GitHub,
 * and where the registry names no public repository such a link becomes its text alone.
 *
 * A planned implementation is never synced: its repository holds no code, and its README says only
 * that. `--all` passes over it, and naming it is an error.
 *
 * The result is `src/content/projects/{project}/en/{language}.md`. Do not edit that file: fix
 * the README, and run this again.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from '../src/data/registry.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repos = process.env.LTR8_REPOS ? resolve(process.env.LTR8_REPOS) : resolve(root, '..');

const args = process.argv.slice(2);
if (args[0] === '--all') {
  for (const project of PROJECTS.filter((p) => p.stage === 'published')) {
    // A planned port's repository holds only its licence and rules, and its README says so.
    for (const impl of project.implementations.filter((i) => i.status !== 'planned')) {
      try {
        sync(project.slug, impl.language, 'HEAD');
      } catch (error) {
        console.log(`skipped ${project.slug}/${impl.language}: ${firstLine(error.message)}`);
      }
    }
  }
} else if (args.length >= 2) {
  sync(args[0], args[1], args[2] ?? 'HEAD');
} else {
  console.error('usage: sync-readme.mjs <project> <language> [ref] | --all');
  process.exit(2);
}

function sync(projectSlug, language, ref) {
  const project = PROJECTS.find((p) => p.slug === projectSlug);
  const impl = project?.implementations.find((i) => i.language === language);
  if (!project || !impl) throw new Error(`the registry has no ${projectSlug}/${language}`);
  if (impl.status === 'planned') throw new Error(`${projectSlug}/${language} is planned: it has no README to publish`);

  const repository = `${project.name}-${language}`;
  const byLanguage = join(repos, language, repository);
  const dir = existsSync(byLanguage) ? byLanguage : join(repos, repository);
  const git = (...argv) =>
    execFileSync('git', ['-C', dir, ...argv], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

  const readme = git('show', `${ref}:README.md`);
  const described = git('describe', '--tags', '--always', ref).trim();
  // A link into the repository names the tag when the text is a tag's own, and main otherwise.
  const exactTag = tryOr(() => git('describe', '--tags', '--exact-match', ref).trim(), undefined);
  const blob = impl.repository ? `${impl.repository}/blob/${exactTag ?? 'main'}/` : undefined;

  const lines = readme.replace(/\r\n/g, '\n').split('\n');
  const headingAt = lines.findIndex((line) => line.startsWith('# '));
  if (headingAt < 0) throw new Error(`${repository}/README.md has no first-level heading`);
  const title = lines[headingAt].slice(2).trim();
  const body = lines.slice(headingAt + 1).join('\n').replace(/^\n+/, '');

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(firstParagraph(body))}`,
    'source:',
    `  repository: ${repository}`,
    // Quoted: an abbreviated hash may be all digits, which YAML would read as a number.
    `  ref: ${JSON.stringify(described)}`,
    '  path: README.md',
    '---',
    '',
  ].join('\n');

  const out = join(root, 'src/content/projects', project.slug, 'en', `${language}.md`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${frontmatter}\n${rewriteLinks(body, blob)}`);
  console.log(`${project.slug}/${language}: ${repository} at ${described}`);
}

/** The opening paragraph as one line of plain text, for the meta description. */
function firstParagraph(markdown) {
  const paragraph = markdown.split(/\n\s*\n/)[0] ?? '';
  return paragraph
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Rewrites links to files of the repository, leaving fenced code, inline code, in-page anchors
 * and absolute links alone.
 */
function rewriteLinks(markdown, blob) {
  let fenced = false;
  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        fenced = !fenced;
        return line;
      }
      if (fenced) return line;
      // A code span is matched first and kept, so a link written inside one is left as text. A
      // link's own text may hold code spans, as a file's name usually does: [`LICENSE`](LICENSE).
      return line.replace(
        /(`[^`]*`)|\[((?:`[^`]*`|[^\]`])+)\]\((?![a-z][a-z0-9+.-]*:|#|\/)([^)\s]+)\)/gi,
        (match, code, text, target) => (code ? match : blob ? `[${text}](${blob}${target})` : text),
      );
    })
    .join('\n');
}

function tryOr(action, otherwise) {
  try {
    return action();
  } catch {
    return otherwise;
  }
}

function firstLine(text) {
  return String(text).trim().split('\n').pop();
}
