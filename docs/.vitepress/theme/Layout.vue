<script setup lang="ts">
import { computed } from 'vue';
import DefaultTheme from 'vitepress/theme';
import SiteWordmark from './components/SiteWordmark.vue';
import { useData, useRoute } from 'vitepress';
import { data as contentData } from '../data/resources.data';
import ResourceHeader from './components/ResourceHeader.vue';
import ResourceAttachments from './components/ResourceAttachments.vue';
import ResourceAfter from './components/ResourceAfter.vue';
import ResourceAside from './components/ResourceAside.vue';
import SiteFooter from './components/SiteFooter.vue';
import ReadingProgress from './components/ReadingProgress.vue';
import ImageLightbox from './components/ImageLightbox.vue';

const route = useRoute();
const { page, site, lang } = useData();

function normalize(value: string) {
  let v = (value || '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  const base = (site.value.base || '/').replace(/\/+$/, '');
  if (base && v.startsWith(base)) v = v.slice(base.length) || '/';
  return v;
}

const current = computed(() => {
  const path = normalize(route.path);
  const relativePath = page.value.relativePath || '';
  for (const resource of contentData.resources) {
    for (const lang of ['zh', 'en']) {
      const tr = resource.translations[lang];
      if (!tr) continue;
      if (normalize(tr.route) === path || tr.rewritePath === relativePath || tr.contentPath === relativePath) {
        return { resource, translation: tr, lang };
      }
    }
  }
  return null;
});

const isResource = computed(() => !!current.value);
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-title-after>
      <SiteWordmark :english="lang.startsWith('en')" />
    </template>
    <template #layout-top>
      <ReadingProgress v-if="isResource" />
    </template>
    <template #doc-top>
      <div v-if="current" class="prh-doc-top">
        <ResourceHeader
          :resource="current.resource"
          :translation="current.translation"
          :lang="current.lang"
        />
      </div>
    </template>
    <template #doc-after>
      <ResourceAfter
        v-if="current"
        :resource="current.resource"
        :lang="current.lang"
      />
    </template>
    <template #aside-outline-after>
      <ResourceAttachments
        v-if="current?.resource.attachments.length"
        :key="current.resource.slug"
        :files="current.resource.attachments"
        :lang="current.lang"
        expanded
      />
      <ResourceAside
        v-if="current"
        :translation="current.translation"
        :lang="current.lang"
      />
    </template>
    <template #layout-bottom>
      <SiteFooter />
      <ImageLightbox />
    </template>
  </DefaultTheme.Layout>
</template>
