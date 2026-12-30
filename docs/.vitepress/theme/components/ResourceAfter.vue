<script setup lang="ts">
import { computed } from 'vue';
import { withBase, useData } from 'vitepress';
import { data as contentData } from '../../data/resources.data';
import { categoryName, formatDate, type Lang } from '../utils';

const props = defineProps<{
  resource: any;
  lang: Lang;
}>();

const { frontmatter } = useData();

const t = computed(() =>
  props.lang === 'zh'
    ? {
        related: '相关资源',
        readMore: '阅读全文',
        minRead: (n: number) => `约 ${n} 分钟`,
      }
    : {
        related: 'Related resources',
        readMore: 'Read more',
        minRead: (n: number) => `${n} min read`,
      }
);

const related = computed(() => {
  // 默认不展示相关资源；仅当 Markdown front matter 显式声明 related: [slug, ...] 时才展示
  const declared = frontmatter.value?.related;
  if (!Array.isArray(declared) || declared.length === 0) return [];
  return declared
    .filter((slug: string) => slug && slug !== props.resource.slug)
    .map((slug: string) => contentData.resources.find((r: any) => r.slug === slug))
    .filter(Boolean)
    .slice(0, 6);
});

function rtr(resource: any) {
  return resource.translations[props.lang] || resource.translations.en;
}

</script>

<template>
  <section v-if="related.length" class="prh-related">
    <h2>{{ t.related }}</h2>
    <div class="prh-related-grid">
      <article v-for="item in related" :key="item.slug" class="prh-card prh-related-card">
        <div class="prh-card-top">
          <span class="prh-badge" :class="`prh-badge-${item.category}`">
            {{ categoryName(item.categoryName, lang) }}
          </span>
        </div>
        <h3>
          <a :href="withBase(rtr(item).route)">{{ rtr(item).title }}</a>
        </h3>
        <p>{{ rtr(item).excerpt }}</p>
        <div class="prh-card-foot">
          <span class="prh-card-meta">
            {{ formatDate(item.date, lang) }} · {{ t.minRead(Number(rtr(item).readingTime) || 1) }}
          </span>
          <a class="prh-card-link" :href="withBase(rtr(item).route)">
            {{ t.readMore }} <span aria-hidden="true">→</span>
          </a>
        </div>
      </article>
    </div>
  </section>
</template>
