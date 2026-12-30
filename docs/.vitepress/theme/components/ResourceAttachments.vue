<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { ChevronDown, Download, FileArchive, FileText, Paperclip, Presentation } from '@lucide/vue';
import { attachmentType, type Lang } from '../utils';

const props = defineProps<{
  files: { name: string; size: number; url: string }[];
  lang: Lang;
  expanded?: boolean;
}>();

const items = computed(() => props.files.map(file => {
  const type = attachmentType(file.name);
  const icon = type === 'PPT' ? Presentation : type === 'ZIP' ? FileArchive : FileText;
  return { ...file, type, icon };
}));
const types = computed(() => [...new Set(items.value.map(item => item.type))].join(' · '));

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<template>
  <details class="prh-attachments" :open="expanded">
    <summary>
      <Paperclip :size="16" aria-hidden="true" />
      {{ lang === 'zh' ? '项目附件' : 'Attachments' }}
      <span class="count">{{ files.length }}</span>
      <span class="types">{{ types }}</span>
      <ChevronDown class="chevron" :size="16" aria-hidden="true" />
    </summary>
    <ul class="files">
      <li v-for="file in items" :key="file.url">
        <a
          :href="withBase(file.url)"
          :download="file.name"
          :title="`${lang === 'zh' ? '下载' : 'Download'} ${file.name}`"
        >
          <span class="file-icon prh-file-icon" :data-type="file.type">
            <component :is="file.icon" :size="18" aria-hidden="true" />
          </span>
          <span class="filename">
            <span class="visually-hidden">{{ lang === 'zh' ? '下载' : 'Download' }}</span>
            {{ file.name }}
            <small>{{ file.type }} · {{ formatSize(file.size) }}</small>
          </span>
          <Download class="download" :size="17" aria-hidden="true" />
        </a>
      </li>
    </ul>
  </details>
</template>

<style scoped>
.prh-attachments {
  margin-top: 16px;
  border-top: 1px solid var(--prh-border);
  flex: none;
  color: var(--prh-ink);
}

summary, a {
  display: flex;
  align-items: center;
  cursor: pointer;
  min-height: 44px;
  gap: 8px;
  font-size: 14px;
  line-height: 20px;
  font-weight: 700;
  list-style: none;
}

summary::-webkit-details-marker { display: none; }
summary { white-space: nowrap; }
summary > svg { flex: none; }

.count {
  background: var(--vp-c-default-soft);
  border-radius: 6px;
  font-size: 12px;
  padding: 0 6px;
}

.types {
  font-size: 12px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.types, .count, .chevron, .download, small {
  color: var(--prh-ink-soft);
}

.chevron { margin-left: auto; }
[open] .chevron { transform: rotate(180deg); }
[open] .types { display: none; }

.files {
  margin: 0;
  list-style: none;
  padding: 0;
  max-height: clamp(120px, 25dvh, 240px);
  overflow-y: auto;
  scrollbar-width: thin;
}

a {
  padding: 9px 10px;
  gap: 10px;
  border-radius: 6px;
  font-weight: 600;
}

.file-icon {
  width: 32px;
  height: 36px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 6px;
  color: var(--prh-ink-soft);
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.filename { position: relative; flex: 1; min-width: 0; overflow-wrap: anywhere; }
.download { flex: none; }
small { display: block; font-weight: 400; font-size: 12px; }

summary:is(:hover, :focus-visible),
a:is(:hover, :focus-visible) :is(.download, .filename) {
  color: var(--prh-brand);
}

a:is(:hover, :focus-visible) { background: var(--prh-bg-elevated); }
:is(summary, a):focus-visible { outline: 2px solid var(--prh-brand); outline-offset: -2px; }

.prh-post-header .prh-attachments {
  background: var(--prh-bg);
  border: 1px solid var(--prh-border);
  border-radius: 8px;
  padding-inline: 12px;
}

.prh-post-header .files {
  border-top: 1px solid var(--prh-border);
  max-height: 40dvh;
}
</style>
