#!/usr/bin/env node
/**
 * 扫描 content/ 下的 Markdown 资源，解析 front matter，
 * 生成供页面读取的索引文件 content/manifest.json。
 *
 * 每个资源需要提供中英文两个 Markdown 版本：
 *   <slug>/README.zh.md 与 <slug>/README.en.md，兼容旧版 <slug>.<lang>.md
 *
 * 用法：node scripts/build-manifest.mjs
 */
import '../assets/vendor/marked.min.js';
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const OUTPUT_FILE = path.join(CONTENT_DIR, 'manifest.json');

export const CATEGORIES = [
  { id: 'solution', name: { zh: '解决方案', en: 'Solutions' }, dir: 'solutions' },
  { id: 'demo', name: { zh: 'Demo', en: 'Demos' }, dir: 'demos' },
  { id: 'migration', name: { zh: '迁移指导', en: 'Migration Guides' }, dir: 'migration' },
  { id: 'tool', name: { zh: '工具', en: 'Tools' }, dir: 'tools' },
];

export const LANGUAGES = ['zh', 'en'];
const DEFAULT_LINK_TEXT = {
  zh: '查看官方资源',
  en: 'View official resource',
};
const REQUIRED_FIELDS = ['title', 'date', 'excerpt', 'tags'];

function stripQuotes(value) {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

function parseScalar(value) {
  const v = value.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((item) => stripQuotes(item));
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  return stripQuotes(v);
}

/** 解析 Markdown 顶部的 YAML front matter（仅支持本项目使用的简单格式） */
export function parseFrontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    throw new Error('缺少以 --- 包裹的 front matter');
  }

  const data = {};
  let currentListKey = null;

  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line.trim() || line.trim().startsWith('#')) continue;

    // 多行列表：key:\n  - item
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && currentListKey) {
      if (!Array.isArray(data[currentListKey])) data[currentListKey] = [];
      data[currentListKey].push(stripQuotes(listItem[1]));
      continue;
    }

    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();

    if (value === '') {
      currentListKey = key;
      data[key] = [];
    } else {
      currentListKey = null;
      data[key] = parseScalar(value);
    }
  }

  const body = raw.slice(match[0].length);
  return { data, body };
}

/** 粗略估算阅读时长（分钟） */
export function estimateReadingTime(markdown) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_|~\-]/g, ' ');

  const cjkChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = (text.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.ceil(cjkChars / 350 + latinWords / 200));
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function normalizeDate(value) {
  const date = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`date 字段需为 YYYY-MM-DD 格式，当前为 "${date}"`);
  }
  return date;
}

// Both layouts use the same resource model. Only README.<lang>.md is an article
// inside a project, so Markdown attachments cannot become accidental posts.
async function listArticles(dir, entries, errors) {
  const articles = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const rel = dir + '/' + entry.name;
    if (entry.isDirectory()) {
      const children = await readdir(path.join(ROOT, rel), { withFileTypes: true });
      const docs = children.filter(f => f.isFile() && /^README\.(zh|en)\.md$/.test(f.name));
      if (!docs.length) errors.push(rel + '：请提供 README.zh.md 和 README.en.md');
      for (const doc of docs) {
        articles.push({ slug: entry.name, lang: doc.name.split('.')[1], project: true, relPath: rel + '/' + doc.name });
      }
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const match = /^(.+)\.(zh|en)\.md$/.exec(entry.name);
      if (!match) errors.push(rel + '：文件名需为 <slug>.zh.md 或 <slug>.en.md');
      else articles.push({ slug: match[1], lang: match[2], project: false, relPath: rel });
    }
  }
  return articles;
}

async function collectFiles(dir, prefix = '') {
  const files = [];
  const root = path.join(ROOT, dir);
  const entries = await readdir(root, { withFileTypes: true }).catch(err => {
    if (err.code === 'ENOENT') return [];
    throw err;
  });
  for (const item of entries) {
    if (/^(\.|~\$)/.test(item.name)) continue;
    const name = prefix + item.name;
    const filePath = dir + '/' + item.name;
    if (item.isDirectory()) files.push(...await collectFiles(filePath, name + '/'));
    if (item.isFile()) files.push({ name, path: filePath, size: (await stat(path.join(ROOT, filePath))).size });
  }
  return files.sort((a, b) => a.path.localeCompare(b.path, 'en'));
}

async function checkReferences(body, relPath) {
  const refs = new Set();
  const md = globalThis.marked;
  md.walkTokens(md.lexer(body), token => {
    if (!['link', 'image'].includes(token.type)) return;
    const href = token.href;
    if (!href || /^(?:[a-z][\w+.-]*:|[/?#])/i.test(href)) return;
    const ref = decodeURIComponent(href.split(/[?#]/)[0]);
    if (token.type === 'image' || /^(?:\.\/)*(?:files|images)\//.test(ref)) refs.add(ref);
  });
  for (const ref of refs) {
    const target = path.posix.join(path.posix.dirname(relPath), ref);
    if (!target.startsWith('content/') || !(await stat(path.join(ROOT, target)).catch(() => null))?.isFile()) {
      throw new Error('本地图片或附件不存在：' + ref);
    }
  }
}

async function collectResources() {
  const bySlug = new Map();
  const errors = [];

  for (const category of CATEGORIES) {
    const dirPath = path.join(CONTENT_DIR, category.dir);
    let entries;
    try {
      entries = await readdir(dirPath, { withFileTypes: true });
    } catch {
      errors.push(`目录不存在：content/${category.dir}`);
      continue;
    }

    const articles = await listArticles('content/' + category.dir, entries, errors);
    for (const {slug, lang, project, relPath} of articles) {
      const filePath = path.join(ROOT, relPath);

      try {
        const raw = await readFile(filePath, 'utf8');
        const { data, body } = parseFrontMatter(raw.replace(/^\uFEFF/, ''));
        if (project) await checkReferences(body, relPath);

        for (const field of REQUIRED_FIELDS) {
          if (data[field] === undefined || data[field] === '') {
            throw new Error(`缺少必填字段 ${field}`);
          }
        }

        const tags = normalizeTags(data.tags);
        if (tags.length === 0) throw new Error('tags 不能为空');

        const translation = {
          title: String(data.title).trim(),
          excerpt: String(data.excerpt).trim(),
          tags,
          link: data.link ? String(data.link).trim() : '',
          linkText: data.linkText
            ? String(data.linkText).trim()
            : DEFAULT_LINK_TEXT[lang],
          readingTime: estimateReadingTime(body),
          contentPath: relPath,
        };

        let record = bySlug.get(slug);
        if (!record) {
          record = {
            slug,
            category: category.id,
            categoryName: category.name,
            date: normalizeDate(data.date),
            project,
            attachments: project ? await collectFiles(path.posix.dirname(relPath) + '/files') : [],
            translations: {},
          };
          bySlug.set(slug, record);
        } else if (record.category !== category.id || record.project !== project) {
          throw new Error(`slug "${slug}" 与已有资源冲突，目录和旧版文件不能共用同一标识`);
        } else if (record.date !== normalizeDate(data.date)) {
          throw new Error(`中英文版本的 date 不一致（${record.date} / ${data.date}）`);
        }

        if (record.translations[lang]) {
          throw new Error(`重复的 ${lang} 版本：${slug}.${lang}.md`);
        }
        record.translations[lang] = translation;
      } catch (err) {
        errors.push(`${relPath}：${err.message}`);
      }
    }
  }

  for (const record of bySlug.values()) {
    for (const lang of LANGUAGES) {
      if (!record.translations[lang]) {
        const stem = record.project ? 'README' : record.slug;
        errors.push(`${record.slug}：缺少 ${lang} 语言版本（需提供 ${stem}.${lang}.md）`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`发现 ${errors.length} 个内容文件问题：\n  - ${errors.join('\n  - ')}`);
  }

  const resources = Array.from(bySlug.values()).map((record) => {
    const base = record.translations.zh;
    return {
      slug: record.slug,
      category: record.category,
      categoryName: record.categoryName,
      date: record.date,
      title: base.title,
      excerpt: base.excerpt,
      tags: base.tags,
      link: base.link,
      linkText: base.linkText,
      readingTime: base.readingTime,
      contentPath: base.contentPath,
      lang: 'zh',
      ...(record.project ? { attachments: record.attachments } : {}),
      translations: {
        zh: record.translations.zh,
        en: record.translations.en,
      },
    };
  });

  resources.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.title.localeCompare(b.title, 'zh-CN');
  });

  return resources;
}

export async function buildManifest({ silent = false } = {}) {
  const resources = await collectResources();
  const manifest = {
    generatedAt: new Date().toISOString(),
    languages: LANGUAGES,
    categories: CATEGORIES.map(({ id, name, dir }) => ({ id, name, dir })),
    resources,
  };
  // Reopening the preview should not dirty a tracked, unchanged index.
  const previous = await readFile(OUTPUT_FILE, 'utf8').then(JSON.parse).catch(() => null);
  if (previous && JSON.stringify({ ...previous, generatedAt: manifest.generatedAt }) === JSON.stringify(manifest)) {
    manifest.generatedAt = previous.generatedAt;
  } else {
    await writeFile(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }
  if (!silent) {
    console.log(`✓ 已生成 content/manifest.json，共 ${resources.length} 项资源（中英文各 ${resources.length} 篇）`);
    for (const c of manifest.categories) {
      const count = resources.filter((r) => r.category === c.id).length;
      console.log(`  - ${c.name.zh} / ${c.name.en}：${count} 篇`);
    }
  }
  return manifest;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  buildManifest().catch((err) => {
    console.error(`✗ 生成索引失败：${err.message}`);
    process.exit(1);
  });
}
