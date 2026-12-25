#!/usr/bin/env node
/**
 * 扫描 content/ 下的 Markdown 资源，解析 front matter，
 * 生成供页面读取的索引文件 content/manifest.json。
 *
 * 每个资源需要提供中英文两个 Markdown 版本：
 *   <slug>.zh.md 与 <slug>.en.md
 *
 * 用法：node scripts/build-manifest.mjs
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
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

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
      const filePath = path.join(dirPath, entry.name);
      const relPath = `content/${category.dir}/${entry.name}`;

      const nameMatch = /^(.+)\.(zh|en)\.md$/.exec(entry.name);
      if (!nameMatch) {
        errors.push(`${relPath}：文件名需为 <slug>.zh.md 或 <slug>.en.md（中英文两个版本）`);
        continue;
      }

      const slug = nameMatch[1];
      const lang = nameMatch[2];

      try {
        const raw = await readFile(filePath, 'utf8');
        const { data, body } = parseFrontMatter(raw);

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
            translations: {},
          };
          bySlug.set(slug, record);
        } else if (record.category !== category.id) {
          throw new Error(`slug "${slug}" 与 content/${record.category} 下的同名资源冲突`);
        } else if (record.date !== normalizeDate(data.date)) {
          throw new Error(`中英文版本的 date 不一致（${record.date} / ${data.date}）`);
        } else {
          record.category = category.id;
          record.categoryName = category.name;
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
        errors.push(`${record.slug}：缺少 ${lang} 语言版本（需提供 ${record.slug}.zh.md 与 ${record.slug}.en.md）`);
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
  await writeFile(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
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
