import { episodeMarkdownLoaders } from '../data/generated/episode-markdown';

function stripFrontmatter(raw: string): string {
  const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return match ? raw.slice(match[0].length) : raw;
}

/**
 * repoPath is repo-relative, e.g. "episodes/episode-01/synopsis.md" (as authored in
 * content/episodes.json). Only files that manifest references are bundled; anything else is null.
 */
export async function loadMarkdownFile(repoPath: string): Promise<string | null> {
  const loader = episodeMarkdownLoaders[repoPath];
  if (!loader) return null;
  return stripFrontmatter(await loader());
}
