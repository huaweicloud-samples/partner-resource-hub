export type Lang = 'zh' | 'en';

export function attachmentType(name: string) {
  const ext = /\.([a-z0-9]{1,8})$/i.exec(name)?.[1].toUpperCase();
  return ext === 'PPTX' ? 'PPT' : ext || 'FILE';
}

export function normalizeLang(value: string | undefined): Lang {
  return value && value.toLowerCase().startsWith('en') ? 'en' : 'zh';
}

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatDate(iso: string, lang: Lang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return iso || '';
  if (lang === 'zh') {
    return `${m[1]} 年 ${Number(m[2])} 月 ${Number(m[3])} 日`;
  }
  return `${MONTHS_EN[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

export function categoryName(name: { zh?: string; en?: string } | undefined, lang: Lang) {
  if (!name) return '';
  return name[lang] || name.en || name.zh || '';
}

export const FEEDBACK_REPO = 'https://github.com/huaweicloud-samples/partner-resource-hub';

export function feedbackUrl(lang: Lang, resourceTitle?: string) {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const title = resourceTitle
    ? lang === 'zh'
      ? `[资源反馈] ${resourceTitle}`
      : `[Resource feedback] ${resourceTitle}`
    : lang === 'zh'
      ? '网站反馈与建议'
      : 'Website feedback';
  const body = resourceTitle
    ? lang === 'zh'
      ? `### 相关资源\n${resourceTitle}\n\n### 反馈内容\n（请描述该资源存在的问题或改进建议）\n\n### 相关页面\n${url}\n\n---\n由 Partner Resource Hub 页面反馈入口提交`
      : `### Resource\n${resourceTitle}\n\n### Feedback\n(Describe the issue or suggestion for this resource)\n\n### Page\n${url}\n\n---\nSubmitted from Partner Resource Hub`
    : lang === 'zh'
      ? `### 反馈类型\n- [ ] 内容纠错 / 补充\n- [ ] 页面显示或功能问题\n- [ ] 新增资源建议\n- [ ] 其他建议\n\n### 详细描述\n（请描述你遇到的问题或建议）\n\n### 相关页面\n${url}\n\n---\n由 Partner Resource Hub 页面反馈入口提交`
      : `### Feedback type\n- [ ] Content correction / addition\n- [ ] Display or functionality issue\n- [ ] Suggest a new resource\n- [ ] Other\n\n### Details\n(Describe the issue or suggestion)\n\n### Page\n${url}\n\n---\nSubmitted from Partner Resource Hub`;
  return `${FEEDBACK_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

export const RESOURCE_ICONS: Record<string, string> = {
  solution: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2 2 7l10 5 10-5-10-5Zm-9 9.6V17l9 4.5V15.6L3 11.6Zm18 0L12 15.6v5.9l9-4.5v-5.4Z"/></svg>',
  demo: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h4v2H6v-2h4v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm1 2v9h16V6H4Z"/></svg>',
  migration: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 4h7v2H6v5H4V4Zm9 0h7v7h-2V6h-5V4ZM4 13h2v5h5v2H4v-7Zm14 0h2v7h-7v-2h5v-5Zm-6-3-3 3h2v3h2v-3h2l-3-3Z"/></svg>',
  tool: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.9L3 18l3 3 5.8-5.8a4.5 4.5 0 0 0 5.9-5.9l-2.9 2.9-2.1-2.1 3-2.8Z"/></svg>',
};
