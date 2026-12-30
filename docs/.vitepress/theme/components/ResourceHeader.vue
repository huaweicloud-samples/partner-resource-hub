<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import ResourceAttachments from './ResourceAttachments.vue';
import { RESOURCE_ICONS, categoryName, formatDate, type Lang } from '../utils';

const props = defineProps<{
  resource: any;
  translation: any;
  lang: Lang;
}>();

const t = computed(() => ({
  home: props.lang === 'zh' ? '首页' : 'Home',
  resources: props.lang === 'zh' ? '资源中心' : 'Resources',
  minRead: (n: number) => (props.lang === 'zh' ? `约 ${n} 分钟` : `${n} min read`),
}));

const homeLink = computed(() => withBase(props.lang === 'en' ? '/en/' : '/'));
const categoryLink = computed(
  () => `${homeLink.value}?category=${encodeURIComponent(props.resource.category)}#resources`
);
const categoryLabel = computed(() => categoryName(props.resource.categoryName, props.lang));
</script>

<template>
  <header class="prh-post-header">
    <div class="prh-post-art" aria-hidden="true">
      <svg viewBox="0 0 320 214" fill="none" stroke-linejoin="round">
        <defs>
          <pattern id="prh-grid" width="64" height="32" patternUnits="userSpaceOnUse">
            <path d="M0 16 32 0 64 16 32 32Z" stroke="currentColor" opacity=".13" />
          </pattern>
          <linearGradient id="prh-edge">
            <stop stop-color="#ff7053" />
            <stop offset="1" stop-color="#8764e9" />
          </linearGradient>
          <linearGradient id="prh-layer" x2=".85" y2="1">
            <stop stop-color="#ff8962" stop-opacity=".06" />
            <stop offset="1" stop-color="#9373ed" stop-opacity=".23" />
          </linearGradient>
        </defs>
        <path fill="url(#prh-grid)" d="M0 0h320v214H0z" />
        <g stroke="url(#prh-edge)">
          <path d="M8 116 64 88l96 48 80-40 48 24 32-16M32 176l48-24 64 32 160-80M80 48l48-24 112 56 64-32" opacity=".55" />
          <g v-for="y in [134, 108, 82]" :key="y" :transform="`translate(160 ${y})`">
            <path d="M-79 0v6q0 3 5 6l65 32q9 5 18 0l65-32q5-3 5-6V0" fill="url(#prh-layer)" />
            <path d="M-74-5-9-37Q0-42 9-37L74-5Q84 0 74 5L9 37Q0 42-9 37L-74 5Q-84 0-74-5Z" fill="var(--prh-bg)" />
            <path d="M-74-5-9-37Q0-42 9-37L74-5Q84 0 74 5L9 37Q0 42-9 37L-74 5Q-84 0-74-5Z" fill="url(#prh-layer)" />
          </g>
        </g>
        <g fill="#f87858"><circle cx="64" cy="88" r="3"/><circle cx="80" cy="152" r="3"/></g>
        <g fill="#9070e9"><circle cx="256" cy="72" r="3"/><circle cx="288" cy="120" r="3"/></g>
      </svg>
      <span v-html="RESOURCE_ICONS[resource.category]" />
    </div>
    <nav class="prh-breadcrumb" :aria-label="lang === 'zh' ? '面包屑导航' : 'Breadcrumb'">
      <a :href="homeLink">{{ t.home }}</a>
      <span aria-hidden="true">›</span>
      <a :href="homeLink + '#resources'">{{ t.resources }}</a>
      <span aria-hidden="true">›</span>
      <a :href="categoryLink" class="prh-badge" :class="`prh-badge-${resource.category}`">{{ categoryLabel }}</a>
    </nav>

    <h1>{{ translation.title }}</h1>
    <p class="prh-post-excerpt">{{ translation.excerpt }}</p>

    <div class="prh-post-meta">
      <span>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 7v10H5V9h14Z" />
        </svg>
        {{ formatDate(resource.date, lang) }}
      </span>
      <span>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.6-4.2 2.5-.8-1.3L11 12V6h2v6.6Z" />
        </svg>
        {{ t.minRead(Number(translation.readingTime) || 1) }}
      </span>
      <ul v-if="translation.tags?.length" class="prh-tags prh-post-tags">
        <li v-for="tag in translation.tags" :key="tag">{{ tag }}</li>
      </ul>
    </div>

    <ResourceAttachments
      v-if="resource.attachments.length"
      :key="resource.slug"
      :files="resource.attachments"
      :lang="lang"
    />
    <div v-if="translation.link" class="prh-official-link">
      <a
        class="prh-btn prh-btn-primary"
        :href="translation.link"
        target="_blank"
        rel="noopener"
      >
        {{ translation.linkText }}
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M5 5h6v2H7v10h10v-4h2v6H5V5Zm8 0h6v6h-2V8.41l-6.3 6.3-1.4-1.42L15.58 7H13V5Z" />
        </svg>
      </a>
    </div>
  </header>
</template>
