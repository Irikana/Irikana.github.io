// Build-time article revision history cache generator.
// Runs in GitHub Actions with fetch-depth: 0 so history diff works even if the repo turns private or moves to a custom domain.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'history-cache');
const TARGET_DIRS = ['library', 'knowledge-hall', 'en/library'];
const MAX_COMMITS = 15;

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && /\.html?$/i.test(ent.name)) {
      out.push(path.relative(ROOT, full).replace(/\\/g, '/'));
    }
  }
  return out;
}

function getCommits(relPath) {
  try {
    const raw = execFileSync(
      'git',
      ['log', '--follow', `--max-count=${MAX_COMMITS}`, '--name-only', '--format=__COMMIT__%n%H%n%cI%n%s', '--', relPath],
      { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 },
    );
    const chunks = raw.split('__COMMIT__\n').filter(Boolean);
    const commits = [];
    for (const chunk of chunks) {
      const lines = chunk.split('\n');
      const sha = (lines[0] || '').trim();
      const date = (lines[1] || '').trim();
      const message = (lines[2] || '').trim();
      const fileLine = lines.slice(3).map((l) => l.trim()).find(Boolean) || relPath;
      if (!sha) continue;
      let html = '';
      try {
        html = execFileSync('git', ['show', `${sha}:${fileLine}`], {
          encoding: 'utf8',
          maxBuffer: 10 * 1024 * 1024,
        });
      } catch {
        // Fallback to current path if git show fails
      }
      commits.push({ sha, date, message, html });
    }
    return commits;
  } catch {
    return [];
  }
}

const files = [];
for (const d of TARGET_DIRS) walkHtml(path.join(ROOT, d), files);

const metaIndex = {};
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const relPath of files) {
  const commits = getCommits(relPath);
  if (!commits.length) continue;
  metaIndex[relPath] = commits[0].date;
  const dest = path.join(OUT_DIR, `${relPath}.json`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, JSON.stringify({ path: relPath, lastModified: commits[0].date, commits }));
}

fs.writeFileSync(path.join(OUT_DIR, 'meta.json'), JSON.stringify(metaIndex));
console.log(`Generated history cache for ${Object.keys(metaIndex).length} files.`);
