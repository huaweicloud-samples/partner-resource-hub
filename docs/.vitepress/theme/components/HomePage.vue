<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData, withBase } from 'vitepress';
import { Activity, ArrowLeftRight, Database, Grid2X2, LayoutGrid, Network, ShieldCheck, Wallet } from '@lucide/vue';
import { data as contentData } from '../../data/resources.data';
import WorldConnections from './WorldConnections.vue';
import {
  RESOURCE_ICONS,
  attachmentType,
  categoryName,
  feedbackUrl,
  formatDate,
  normalizeLang,
} from '../utils';

const { lang: siteLang } = useData();
const lang = computed(() => normalizeLang(siteLang.value));

const texts = computed(() =>
  lang.value === 'zh'
    ? {
        eyebrow: 'Overseas Partner Resource Hub',
        pauseAnimation: '暂停动画',
        playAnimation: '播放动画',
        heroTitle1: '海外伙伴资源中心',
        heroTitle2: '一站式资源，加速全球业务落地',
        heroDesc:
          '汇聚解决方案、Demo、迁移指导与工具。每篇资源以 Markdown 编写，像读博客一样了解方案细节、动手步骤与最佳实践。',
        browse: '浏览资源',
        contribute: '了解如何共建',
        statCategories: '资源分类',
        statCategoriesUnit: '大类',
        statResources: '精选资源',
        statResourcesUnit: '篇',
        statContribute: '共建方式',
        statContributeNum: '开源',
        statContributeUnit: '共建',
        resourcesKicker: 'Latest Articles',
        resourcesTitle: '精选资源',
        resourcesDesc: '按分类筛选，或直接搜索关键词，快速找到你需要的资源文档。',
        searchPlaceholder: '搜索资源…',
        searchAria: '搜索资源',
        filterAria: '资源分类筛选',
        all: '全部',
        domains: '技术领域',
        allTools: '全部工具',
        filterCount: (n: number) => `${n} 篇资源`,
        statusEmpty: '没有匹配的资源',
        statusCount: (n: number) => `共 ${n} 篇资源`,
        range: (start: number, end: number) => ` · 第 ${start}–${end} 篇`,
        pagination: '资源分页',
        previous: '上一页',
        next: '下一页',
        page: (n: number) => `第 ${n} 页`,
        attachments: '附件类型',
        allTags: '查看全部标签',
        close: '关闭',
        statusKeyword: (q: string) => ` · 关键词「${q}」`,
        statusCategory: (c: string) => ` · 分类「${c}」`,
        emptyTitle: '没有找到匹配的资源',
        emptyDesc: '换个关键词试试，或者欢迎向社区贡献新的资源。',
        reset: '清空筛选条件',
        readMore: '阅读全文',
        minRead: (n: number) => `约 ${n} 分钟`,
        contributeKicker: 'Open Source · Co-build',
        contributeTitle: '和伙伴一起，让资源中心持续生长',
        contributeDesc:
          '每篇资源都是一个 Markdown 文件。新增内容只需在对应目录创建文件，提交 PR 后即可自动生成页面。',
        step1Title: 'Fork 仓库',
        step1Desc: '复制本项目到你的 GitHub 账号。',
        step2Title: '新增 Markdown 资源',
        step2Desc: '在 docs/ 对应分类目录下新增项目目录或 Markdown 文件。',
        step3Title: '提交 Pull Request',
        step3Desc: '运行 npm run build 验证并构建，审核通过后自动部署上线。',
        repo: '前往 GitHub 仓库',
        feedback: '反馈与建议',
      }
    : {
        eyebrow: 'Overseas Partner Resource Hub',
        pauseAnimation: 'Pause animation',
        playAnimation: 'Play animation',
        heroTitle1: 'Partner Resource Hub',
        heroTitle2: 'Launch faster in new markets',
        heroDesc:
          'Solutions, demos, migration guides and tools. Every resource is written in Markdown so you can learn the details, steps and best practices like reading a blog.',
        browse: 'Browse resources',
        contribute: 'How to contribute',
        statCategories: 'Categories',
        statCategoriesUnit: 'types',
        statResources: 'Resources',
        statResourcesUnit: 'posts',
        statContribute: 'Built by',
        statContributeNum: 'Open',
        statContributeUnit: 'source',
        resourcesKicker: 'Latest Articles',
        resourcesTitle: 'Featured Resources',
        resourcesDesc: 'Filter by category or search keywords to quickly find the resource you need.',
        searchPlaceholder: 'Search resources…',
        searchAria: 'Search resources',
        filterAria: 'Filter resources by category',
        all: 'All',
        domains: 'Technical domain',
        allTools: 'All tools',
        filterCount: (n: number) => `${n} ${n === 1 ? 'resource' : 'resources'}`,
        statusEmpty: 'No matching resources',
        statusCount: (n: number) => `${n} ${n === 1 ? 'resource' : 'resources'}`,
        range: (start: number, end: number) => ` · Showing ${start}–${end}`,
        pagination: 'Resource pages',
        previous: 'Previous page',
        next: 'Next page',
        page: (n: number) => `Page ${n}`,
        attachments: 'Attachment types',
        allTags: 'View all tags',
        close: 'Close',
        statusKeyword: (q: string) => ` · keyword “${q}”`,
        statusCategory: (c: string) => ` · category “${c}”`,
        emptyTitle: 'No matching resources',
        emptyDesc: 'Try another keyword, or contribute a new resource to the community.',
        reset: 'Clear filters',
        readMore: 'Read more',
        minRead: (n: number) => `${n} min read`,
        contributeKicker: 'Open Source · Co-build',
        contributeTitle: 'Grow the hub together with partners',
        contributeDesc:
          'Every resource is a Markdown file. Add a new one in the right folder and open a pull request — the page is generated automatically.',
        step1Title: 'Fork the repository',
        step1Desc: 'Copy the project to your GitHub account.',
        step2Title: 'Add a Markdown resource',
        step2Desc: 'Create a project folder or Markdown file under the matching folder in docs/.',
        step3Title: 'Open a Pull Request',
        step3Desc: 'Run npm run build to validate and build; the site deploys after review.',
        repo: 'Go to GitHub repository',
        feedback: 'Feedback',
      }
);

const resources = computed(() => contentData.resources);
const categories = computed(() => contentData.categories);
const filters = computed(() => [
  { id: 'all', label: texts.value.all, count: resources.value.length },
  ...categories.value.map(category => ({
    id: category.id,
    label: categoryName(category.name, lang.value),
    count: resources.value.filter(resource => resource.category === category.id).length,
  })),
]);

const filter = ref('all');
const domain = ref('');
const toolsOnly = computed(() => filter.value === 'tool');
const query = ref('');
const searchInput = ref<HTMLInputElement | null>(null);
const results = ref<HTMLElement | null>(null);
const pageSize = 9;
const page = ref(1);

function tr(resource: any) {
  return resource.translations[lang.value] || resource.translations.en;
}

function cardLink(resource: any) {
  return withBase(tr(resource).route);
}

function attachmentTypes(files: { name: string }[] = []) {
  return [...new Set(files.map(file => attachmentType(file.name)))];
}

function toolLabel(resource: any) {
  return contentData.domains.find(d => d.id === resource.domain)?.[lang.value];
}

function cardTitle(resource: any) {
  const title = tr(resource).title;
  return toolsOnly.value && resource.format === 'skill'
    ? title.replace(/^Skill\s*[:：]\s*|\s*Skill$/gi, '')
    : title;
}

const tools = computed(() => resources.value.filter(r => r.category === 'tool'));
const domainIcons: Record<string, typeof LayoutGrid> = {
  '': LayoutGrid, data: Database, deployment: ArrowLeftRight, operations: Activity,
  cost: Wallet, network: Network, security: ShieldCheck,
};
const shortDomains: Record<string, string> = {
  data: 'Data & DB', deployment: 'Migration', operations: 'Ops', cost: 'Cost', network: 'Network',
};
const domainOptions = computed(() => [
  { id: '', label: texts.value.allTools, shortLabel: undefined, count: tools.value.length },
  ...contentData.domains.map(d => ({
    id: d.id, label: d[lang.value], shortLabel: lang.value === 'en' ? shortDomains[d.id] : undefined,
    count: tools.value.filter(r => r.domain === d.id).length,
  })).filter(d => d.count),
]);

const visible = computed(() => {
  const words = query.value.trim().toLowerCase().split(/\s+/);
  return resources.value.filter((r: any) => {
    if (filter.value !== 'all' && r.category !== filter.value) return false;
    if (domain.value && r.domain !== domain.value) return false;
    if (!words[0]) return true;
    const { zh, en } = r.translations;
    const haystack = [zh.title, en.title, zh.excerpt, en.excerpt,
      r.categoryName.zh, r.categoryName.en, toolLabel(r), ...r.attachments.map((f: any) => f.name),
    ].join(' ').toLowerCase();
    return words.every(word => haystack.includes(word));
  });
});

const pageCount = computed(() => Math.ceil(visible.value.length / pageSize));
const offset = computed(() => (page.value - 1) * pageSize);
const pageItems = computed(() => visible.value.slice(offset.value, offset.value + pageSize));
const cardGrid = ref<HTMLElement | null>(null);
const tagDialog = ref<HTMLDialogElement | null>(null);
const selectedTags = ref<{ title: string; tags: string[] } | null>(null);
const hiddenCounts = ref<number[]>([]);

async function showTags(item: { title: string; tags: string[] }) {
  selectedTags.value = item;
  await nextTick();
  tagDialog.value?.showModal();
}

function alignCards(grid: HTMLElement) {
  if (getComputedStyle(grid).gridTemplateColumns.split(' ').length === 1) {
    hiddenCounts.value = [];
    return;
  }

  // Measure the natural sizes together, including tags hidden at the previous width.
  grid.classList.add('is-measuring');
  const heights = ['.prh-card-top', 'h3', '.prh-card-foot'].map(selector =>
    Math.max(...Array.from(grid.querySelectorAll(selector), el => el.getBoundingClientRect().height))
  );
  hiddenCounts.value = Array.from(grid.querySelectorAll('.prh-tags'), list => {
    const tags = Array.from(list.children);
    const more = tags.pop()!;
    const end = list.getBoundingClientRect().right;
    if (!tags.length || tags[tags.length - 1].getBoundingClientRect().right <= end) return 0;
    const limit = end - more.getBoundingClientRect().width - parseFloat(getComputedStyle(list).columnGap);
    return tags.length - tags.findIndex(tag => tag.getBoundingClientRect().right > limit);
  });
  grid.classList.remove('is-measuring');
  grid.style.setProperty('--card-top-height', heights[0] + 'px');
  grid.style.setProperty('--card-title-height', heights[1] + 'px');
  grid.style.setProperty('--card-foot-height', heights[2] + 'px');
}

watch([cardGrid, pageItems, lang], ([grid], _, onCleanup) => {
  if (!grid) return;
  // Apply height changes outside the observer callback and ignore height-only resizes.
  let frame = 0;
  let width = grid.getBoundingClientRect().width;
  const scheduleLayout = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => alignCards(grid));
  };
  alignCards(grid);
  const observer = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    scheduleLayout();
  });
  observer.observe(grid);
  document.fonts.addEventListener('loadingdone', scheduleLayout);
  onCleanup(() => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.fonts.removeEventListener('loadingdone', scheduleLayout);
  });
}, { flush: 'post' });

const pageNumbers = computed(() => {
  const start = Math.max(1, Math.min(page.value - 2, pageCount.value - 4));
  return Array.from({ length: Math.min(5, pageCount.value) }, (_, i) => start + i);
});

const statusText = computed(() => {
  const t = texts.value;
  const n = visible.value.length;
  const q = query.value.trim();
  if (n === 0) return t.statusEmpty;
  return (
    t.statusCount(n) +
    (pageCount.value > 1 ? t.range(offset.value + 1, offset.value + pageItems.value.length) : '') +
    (q ? t.statusKeyword(q) : '') +
    (filter.value !== 'all'
      ? t.statusCategory(
          categoryName(
            categories.value.find((c: any) => c.id === filter.value)?.name,
            lang.value
          )
        )
      : '')
  );
});

function selectFilter(id: string) {
  filter.value = id;
  domain.value = '';
  restartResults();
}

function restartResults() {
  page.value = 1;
  updateUrl();
}

function selectDomain(id: string) {
  domain.value = id;
  restartResults();
}

function updateUrl() {
  try {
    const url = new URL(window.location.href);
    const params = {
      category: filter.value === 'all' ? '' : filter.value,
      domain: domain.value, q: query.value.trim(),
      page: page.value > 1 ? String(page.value) : '',
    };
    url.searchParams.delete('format');
    url.searchParams.delete('tag');
    for (const [name, value] of Object.entries(params)) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    window.history.replaceState(window.history.state, '', url);
  } catch {}
}

async function goToPage(n: number) {
  if (n === page.value || n < 1 || n > pageCount.value) return;
  page.value = n;
  updateUrl();
  await nextTick();
  results.value?.focus({ preventScroll: true });
  results.value?.scrollIntoView({ block: 'start' });
}

function resetFilters() {
  query.value = '';
  selectFilter(filter.value);
}

function onKeydown(event: KeyboardEvent) {
  if (tagDialog.value?.open) return;
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
  if (target?.isContentEditable) return;
  event.preventDefault();
  searchInput.value?.focus();
}

const feedbackHref = ref('');
const repoHref = 'https://github.com/huaweicloud-samples/partner-resource-hub';
const animationKey = 'prh:hero-animation';
const animationPaused = ref(false);

function toggleAnimation() {
  animationPaused.value = !animationPaused.value;
  try {
    localStorage.setItem(animationKey, animationPaused.value ? 'paused' : 'playing');
  } catch {
    // The control still works for this page when storage is unavailable.
  }
}

onMounted(() => {
  try {
    animationPaused.value = localStorage.getItem(animationKey) === 'paused';
  } catch {
    // Keep the default when storage is unavailable.
  }
  feedbackHref.value = feedbackUrl(lang.value);
  try {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    if (category && categories.value.some((c: any) => c.id === category)) {
      filter.value = category;
    }
    if (toolsOnly.value) {
      domain.value = domainOptions.value.find(d => d.id === params.get('domain'))?.id || '';
    }
    query.value = params.get('q') || '';
    const requestedPage = Number(params.get('page'));
    if (Number.isInteger(requestedPage) && requestedPage > 1) {
      page.value = Math.min(requestedPage, Math.max(1, pageCount.value));
    }
    if (params.size) updateUrl();
  } catch {}
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div class="prh-home">
    <section class="prh-hero" :class="{ 'is-paused': animationPaused }">
      <div class="prh-hero-bg" aria-hidden="true">
        <span class="prh-orb prh-orb-a"></span>
        <span class="prh-orb prh-orb-b"></span>
        <span class="prh-grid-lines"></span>
        <WorldConnections :paused="animationPaused" />
      </div>
      <button
        type="button"
        class="prh-motion-toggle"
        :aria-label="animationPaused ? texts.playAnimation : texts.pauseAnimation"
        @click="toggleAnimation"
      >
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path v-if="animationPaused" d="M4 2 14 8 4 14Z" />
          <g v-else>
            <rect x="3" y="2" width="3.5" height="12" rx="1" />
            <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
          </g>
        </svg>
      </button>
      <div class="prh-container prh-hero-inner">
        <p class="prh-eyebrow">
          <span class="prh-pulse-dot" aria-hidden="true"></span>
          {{ texts.eyebrow }}
        </p>
        <h1>
          {{ texts.heroTitle1 }}<br />
          <span class="prh-gradient-text">{{ texts.heroTitle2 }}</span>
        </h1>
        <p class="prh-hero-desc">{{ texts.heroDesc }}</p>
        <div class="prh-hero-cta">
          <a class="prh-btn prh-btn-primary" href="#resources">
            {{ texts.browse }}
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="m13.2 5.8 6.2 6.2-6.2 6.2-1.4-1.4 3.8-3.8H4.6v-2h11l-3.8-3.8 1.4-1.4Z" />
            </svg>
          </a>
          <a class="prh-btn prh-btn-ghost" href="#contribute">{{ texts.contribute }}</a>
        </div>
        <dl class="prh-hero-stats">
          <div>
            <dt>{{ texts.statCategories }}</dt>
            <dd>
              <span class="prh-stat-num">{{ categories.length }}</span>
              <span class="prh-stat-unit">{{ texts.statCategoriesUnit }}</span>
            </dd>
          </div>
          <div>
            <dt>{{ texts.statResources }}</dt>
            <dd>
              <span class="prh-stat-num">{{ resources.length }}</span>
              <span class="prh-stat-unit">{{ texts.statResourcesUnit }}</span>
            </dd>
          </div>
          <div>
            <dt>{{ texts.statContribute }}</dt>
            <dd>
              <span class="prh-stat-num prh-stat-num-text">{{ texts.statContributeNum }}</span>
              <span class="prh-stat-unit">{{ texts.statContributeUnit }}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <section id="resources" class="prh-section prh-resources">
      <div class="prh-container">
        <div class="prh-section-head">
          <div>
            <p class="prh-section-kicker">{{ texts.resourcesKicker }}</p>
            <h2 class="prh-section-title">{{ texts.resourcesTitle }}</h2>
            <p class="prh-section-desc">{{ texts.resourcesDesc }}</p>
          </div>
          <div class="prh-search-box">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M10.5 3a7.5 7.5 0 1 0 4.55 13.46l4.25 4.24 1.41-1.41-4.24-4.25A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z" />
            </svg>
            <input
              ref="searchInput"
              v-model="query"
              @input="restartResults"
              type="search"
              :placeholder="texts.searchPlaceholder"
              :aria-label="texts.searchAria"
              autocomplete="off"
            />
            <kbd aria-hidden="true">/</kbd>
          </div>
        </div>

        <div class="prh-filter-bar" role="group" :aria-label="texts.filterAria">
          <button
            v-for="category in filters"
            :key="category.id"
            class="prh-filter-btn"
            :class="{ 'is-active': filter === category.id }"
            type="button"
            :aria-label="`${category.label} ${texts.filterCount(category.count)}`"
            :aria-pressed="filter === category.id"
            @click="selectFilter(category.id)"
          >
            <span class="prh-filter-icon" aria-hidden="true">
              <span v-if="category.id === 'all'" class="vpi-layout-list"></span>
              <span v-else v-html="RESOURCE_ICONS[category.id]"></span>
            </span>
            <span class="prh-filter-label">
              <template v-if="lang === 'en' && category.id === 'migration'">
                <span class="prh-full-category">{{ category.label }}</span>
                <span class="prh-short-category">Migration</span>
              </template>
              <template v-else>{{ category.label }}</template>
              <span class="prh-count">{{ category.count }}</span>
            </span>
          </button>
        </div>

        <div v-if="toolsOnly" class="prh-domains" role="group" :aria-label="texts.domains">
          <button v-for="d in domainOptions" :key="d.id" type="button"
            :aria-pressed="domain === d.id" :aria-label="d.label + ' ' + texts.filterCount(d.count)"
            @click="selectDomain(d.id)">
            <component :is="domainIcons[d.id] ?? Grid2X2" :size="16" aria-hidden="true" />
            <span class="prh-domain-label">
              <span :class="{ 'prh-full-domain': d.shortLabel }">{{ d.label }}</span>
              <span v-if="d.shortLabel" class="prh-short-domain">{{ d.shortLabel }}</span>
              <span class="prh-domain-count">{{ d.count }}</span>
            </span>
          </button>
        </div>

        <p ref="results" class="prh-result-status" tabindex="-1" aria-live="polite">{{ statusText }}</p>

        <div v-if="visible.length" ref="cardGrid" class="prh-card-grid">
          <article
            v-for="(resource, index) in pageItems"
            :key="resource.slug"
            class="prh-card"
            :data-category="resource.category"
          >
            <div class="prh-card-top">
              <div class="prh-card-domain">
                <span class="prh-card-icon" :class="`prh-icon-${resource.category}`" aria-hidden="true" v-html="RESOURCE_ICONS[resource.category] || RESOURCE_ICONS.tool"></span>
                <span v-if="toolsOnly">{{ toolLabel(resource) }}</span>
              </div>
              <div class="prh-card-badges">
                <template v-if="resource.attachments?.length">
                  <span class="visually-hidden">{{ texts.attachments }}</span>
                  <span v-for="type in attachmentTypes(resource.attachments)" :key="type"
                    class="prh-file-type" :data-type="type">{{ type }}</span>
                </template>
                <span class="prh-badge" :class="`prh-badge-${resource.category}`">
                  {{ toolsOnly ? contentData.formats.find(f => f.id === resource.format)?.[lang] : categoryName(resource.categoryName, lang) }}
                </span>
              </div>
            </div>
            <h3>
              <a :href="cardLink(resource)">{{ cardTitle(resource) }}</a>
            </h3>
            <p>{{ tr(resource).excerpt }}</p>
            <ul class="prh-tags">
              <li v-for="(tag, i) in tr(resource).tags" :key="tag"
                :hidden="i >= tr(resource).tags.length - (hiddenCounts[index] || 0)">{{ tag }}</li>
              <li class="prh-more-tags" :hidden="!hiddenCounts[index]">
                <button type="button" aria-haspopup="dialog" :title="texts.allTags"
                  :aria-label="`${texts.allTags} · ${tr(resource).title}`" @click="showTags(tr(resource))">
                  +{{ hiddenCounts[index] }}
                </button>
              </li>
            </ul>
            <div class="prh-card-foot">
              <span class="prh-card-meta">
                <time :datetime="resource.date">
                  <span class="prh-long-date">{{ formatDate(resource.date, lang) }}</span>
                  <span class="prh-short-date">{{ resource.date }}</span>
                </time> · {{ texts.minRead(Number(tr(resource).readingTime) || 1) }}
              </span>
              <a class="prh-card-link" :href="cardLink(resource)">
                {{ texts.readMore }} <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        </div>

        <div v-else class="prh-empty-state">
          <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
            <path fill="currentColor" d="M10.5 3a7.5 7.5 0 1 0 4.55 13.46l4.25 4.24 1.41-1.41-4.24-4.25A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z" />
          </svg>
          <h3>{{ texts.emptyTitle }}</h3>
          <p>{{ texts.emptyDesc }}</p>
          <button class="prh-btn prh-btn-primary" type="button" @click="resetFilters">
            {{ texts.reset }}
          </button>
        </div>

        <dialog ref="tagDialog" class="prh-tag-dialog" aria-labelledby="prh-tag-title">
          <h2 id="prh-tag-title">{{ selectedTags?.title }}</h2>
          <ul class="prh-tags">
            <li v-for="tag in selectedTags?.tags" :key="tag">{{ tag }}</li>
          </ul>
          <form method="dialog"><button type="submit">{{ texts.close }}</button></form>
        </dialog>

        <nav v-if="pageCount > 1" class="prh-pagination" :aria-label="texts.pagination">
          <button type="button" :disabled="page === 1" :aria-label="texts.previous"
            :title="texts.previous" @click="goToPage(page - 1)">
            <span class="vpi-chevron-left" aria-hidden="true"></span>
          </button>
          <button v-for="n in pageNumbers" :key="n" type="button"
            :aria-label="texts.page(n)" :aria-current="n === page ? 'page' : undefined"
            @click="goToPage(n)">{{ n }}</button>
          <button type="button" :disabled="page === pageCount" :aria-label="texts.next"
            :title="texts.next" @click="goToPage(page + 1)">
            <span class="vpi-chevron-right" aria-hidden="true"></span>
          </button>
        </nav>
      </div>
    </section>

    <section id="contribute" class="prh-section prh-contribute">
      <div class="prh-container">
        <div class="prh-contribute-panel">
          <p class="prh-section-kicker prh-kicker-light">{{ texts.contributeKicker }}</p>
          <h2>{{ texts.contributeTitle }}</h2>
          <p class="prh-contribute-desc">{{ texts.contributeDesc }}</p>
          <ol class="prh-steps">
            <li>
              <span>1</span>
              <div>
                <strong>{{ texts.step1Title }}</strong>
                <p>{{ texts.step1Desc }}</p>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <strong>{{ texts.step2Title }}</strong>
                <p>{{ texts.step2Desc }}</p>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <strong>{{ texts.step3Title }}</strong>
                <p>{{ texts.step3Desc }}</p>
              </div>
            </li>
          </ol>
          <div class="prh-contribute-cta">
            <a class="prh-btn prh-btn-light" :href="repoHref" target="_blank" rel="noopener">
              {{ texts.repo }}
            </a>
            <a class="prh-btn prh-btn-outline-light" :href="feedbackHref" target="_blank" rel="noopener">
              {{ texts.feedback }}
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
