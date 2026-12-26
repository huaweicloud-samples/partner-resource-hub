(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  var ICONS = {
    solution:
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2 2 7l10 5 10-5-10-5Zm-9 9.6V17l9 4.5V15.6L3 11.6Zm18 0L12 15.6v5.9l9-4.5v-5.4Z"/></svg>',
    demo:
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h4v2H6v-2h4v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm1 2v9h16V6H4Z"/></svg>',
    migration:
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 4h7v2H6v5H4V4Zm9 0h7v7h-2V6h-5V4ZM4 13h2v5h5v2H4v-7Zm14 0h2v7h-7v-2h5v-5Zm-6-3-3 3h2v3h2v-3h2l-3-3Z"/></svg>',
    tool:
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.9L3 18l3 3 5.8-5.8a4.5 4.5 0 0 0 5.9-5.9l-2.9 2.9-2.1-2.1 3-2.8Z"/></svg>',
  };

  var MESSAGES = {
    zh: {
      'site.name': 'Partner Resource Hub',
      'site.subtitle': '海外伙伴资源中心',
      'site.homeAria': '海外伙伴资源中心 首页',
      'skip': '跳到主要内容',
      'nav.mainAria': '主导航',
      'nav.home': '首页',
      'nav.resources': '资源中心',
      'nav.contribute': '参与共建',
      'nav.github': 'GitHub',
      'theme.toggle': '切换深色/浅色模式',
      'menu.open': '打开导航菜单',
      'menu.close': '关闭导航菜单',
      'lang.switchToEn': 'EN',
      'lang.switchToZh': '中文',
      'lang.switchToEnAria': '切换到英文',
      'lang.switchToZhAria': '切换到中文',
      'footer.tagline': '海外伙伴资源中心 · 汇聚解决方案、Demo、迁移指导与工具。',
      'footer.note': '由社区伙伴共同维护',
      'footer.feedback': '反馈与建议',
      'feedback.defaultTitle': '网站反馈与建议',
      'feedback.defaultBody':
        '### 反馈类型\n- [ ] 内容纠错 / 补充\n- [ ] 页面显示或功能问题\n- [ ] 新增资源建议\n- [ ] 其他建议\n\n### 详细描述\n（请描述你遇到的问题或建议）\n\n### 相关页面\n{url}\n\n---\n由 Partner Resource Hub 页面反馈入口提交',
      'feedback.resourceTitle': '[资源反馈] {title}',
      'feedback.resourceBody':
        '### 相关资源\n{title}\n\n### 反馈内容\n（请描述该资源存在的问题或改进建议）\n\n### 相关页面\n{url}\n\n---\n由 Partner Resource Hub 页面反馈入口提交',
      'common.minRead': '约 {n} 分钟',
      'common.readMore': '阅读全文',
      'common.officialDefault': '查看官方资源',

      'index.title': '海外伙伴资源中心 · Partner Resource Hub',
      'index.metaDescription':
        '海外伙伴资源中心：汇集解决方案、Demo、迁移指导与工具的 Markdown 资源博客，助力伙伴高效拓展全球业务。',
      'index.eyebrow': 'Overseas Partner Resource Hub',
      'index.heroTitle1': '海外伙伴资源中心',
      'index.heroTitle2': '一站式资源，加速全球业务落地',
      'index.heroDesc':
        '汇聚解决方案、Demo、迁移指导与工具。每篇资源以 Markdown 编写，像读博客一样了解方案细节、动手步骤与最佳实践。',
      'index.browse': '浏览资源',
      'index.howToContribute': '了解如何共建',
      'index.statCategories': '资源分类',
      'index.statCategoriesUnit': '大类',
      'index.statResources': '精选资源',
      'index.statResourcesUnit': '篇',
      'index.statContribute': '共建方式',
      'index.statContributeNum': '开源',
      'index.statContributeUnit': '共建',
      'index.resourcesKicker': 'Latest Articles',
      'index.resourcesTitle': '精选资源',
      'index.resourcesDesc': '按分类筛选，或直接搜索关键词，快速找到你需要的资源文档。',
      'index.searchPlaceholder': '搜索资源、标签…',
      'index.searchAria': '搜索资源',
      'index.filterAria': '资源分类筛选',
      'index.statusLoading': '正在加载资源…',
      'index.emptyTitle': '没有找到匹配的资源',
      'index.emptyDesc': '换个关键词试试，或者欢迎向社区贡献新的资源。',
      'index.resetFilters': '清空筛选条件',
      'index.loadErrorTitle': '资源加载失败',
      'index.loadErrorDesc': '请确认 content/manifest.json 存在，并在本地通过服务器访问页面。',
      'index.loadErrorTipHtml':
        '在项目根目录运行 <code>npm run dev</code> 后访问 <code>http://localhost:8000</code>',
      'index.contributeKicker': 'Open Source · Co-build',
      'index.contributeTitle': '和伙伴一起，让资源中心持续生长',
      'index.contributeDesc':
        '每篇资源都是一个 Markdown 文件。新增内容只需在对应目录创建文件，提交 PR 后即可自动生成页面。',
      'index.contributeCta': '前往 GitHub 仓库',
      'index.contributeFeedback': '反馈与建议',
      'index.step1Title': 'Fork 仓库',
      'index.step1Desc': '复制本项目到你的 GitHub 账号。',
      'index.step2Title': '新增 Markdown 资源',
      'index.step2DescHtml':
        '在 <code>content/</code> 对应分类目录下创建或更新 <code>.md</code> 文件。',
      'index.step3Title': '提交 Pull Request',
      'index.step3DescHtml':
        '运行 <code>npm run build</code> 更新索引，审核通过后自动部署上线。',
      'index.filterAll': '全部',
      'index.statusEmpty': '没有匹配的资源',
      'index.statusCount': '共 {n} 篇资源',
      'index.statusKeyword': ' · 关键词「{q}」',
      'index.statusCategory': ' · 分类「{c}」',
      'index.loadErrorStatus': '资源加载失败',
      'index.errorFile':
        '当前是直接通过文件方式打开的页面，浏览器无法读取 Markdown 资源。请在项目根目录运行 npm run dev，然后访问 http://localhost:8000。',
      'index.errorManifest': '请确认 content/manifest.json 存在（可运行 npm run build 重新生成）。',
      'index.errorPrefix': '错误信息：',

      'post.metaDescription': '海外伙伴资源中心资源详情页。',
      'post.pageTitle': '资源详情 · 海外伙伴资源中心',
      'post.breadcrumbAria': '面包屑导航',
      'post.breadcrumbHome': '首页',
      'post.breadcrumbResources': '资源',
      'post.tocAria': '文章目录',
      'post.files': '项目附件',
      'post.preview': '预览幻灯片',
      'post.download': '下载',
      'post.loadingSlides': '正在读取演示文稿…',
      'post.failedSlides': '无法预览，请下载原件查看。',
      'post.prev': '上一页',
      'post.next': '下一页',
      'post.expand': '放大查看',
      'post.full': '全屏',
      'post.close': '关闭',
      'post.tocTitle': '目录',
      'post.linksTitle': '资源链接',
      'post.officialLink': '查看官方资源',
      'post.contribute': '参与共建',
      'post.feedback': '反馈此资源',
      'post.backArrow': '← 返回资源列表',
      'post.back': '返回资源列表',
      'post.updated': '最后更新于',
      'post.minRead': '约 {n} 分钟读完',
      'post.relatedKicker': 'Related',
      'post.relatedTitle': '相关资源',
      'post.copy': '复制',
      'post.copied': '已复制',
      'post.copyAria': '复制代码',
      'post.missingSlugTitle': '缺少资源参数',
      'post.missingSlugDetail': '请从资源列表进入文章页面。',
      'post.notFoundTitle': '未找到该资源',
      'post.notFoundDetail': '这篇文章可能已被移动或删除，请返回资源列表查看其他内容。',
      'post.initialNotFoundTitle': '未找到资源',
      'post.markedFailTitle': 'Markdown 渲染组件加载失败',
      'post.markedFailDetail': '请检查 assets/vendor/marked.min.js 是否存在。',
      'post.parseFailTitle': '内容解析失败',
      'post.loadFailTitle': '内容加载失败',
      'post.loadFailFile':
        '请通过本地服务器访问：在项目根目录运行 npm run dev，然后打开 http://localhost:8000。',
      'post.loadFailServer': '请确认 content/manifest.json 与 Markdown 文件存在。',
      'post.errorDetailWrap': '（{msg}）',
    },
    en: {
      'site.name': 'Partner Resource Hub',
      'site.subtitle': 'Overseas Partner Resource Hub',
      'site.homeAria': 'Partner Resource Hub home',
      'skip': 'Skip to main content',
      'nav.mainAria': 'Main navigation',
      'nav.home': 'Home',
      'nav.resources': 'Resources',
      'nav.contribute': 'Contribute',
      'nav.github': 'GitHub',
      'theme.toggle': 'Toggle dark/light mode',
      'menu.open': 'Open navigation menu',
      'menu.close': 'Close navigation menu',
      'lang.switchToEn': 'EN',
      'lang.switchToZh': '中文',
      'lang.switchToEnAria': 'Switch to English',
      'lang.switchToZhAria': '切换到中文',
      'footer.tagline': 'Overseas Partner Resource Hub · Solutions, demos, migration guides, and tools.',
      'footer.note': 'Maintained by community partners',
      'footer.feedback': 'Feedback & suggestions',
      'feedback.defaultTitle': 'Website feedback & suggestions',
      'feedback.defaultBody':
        '### Feedback type\n- [ ] Content correction / addition\n- [ ] Display or feature issue\n- [ ] New resource suggestion\n- [ ] Other suggestion\n\n### Details\n(Describe the issue or suggestion)\n\n### Related page\n{url}\n\n---\nSubmitted from the Partner Resource Hub feedback entry',
      'feedback.resourceTitle': '[Resource feedback] {title}',
      'feedback.resourceBody':
        '### Related resource\n{title}\n\n### Feedback\n(Describe the issue or improvement suggestion for this resource)\n\n### Related page\n{url}\n\n---\nSubmitted from the Partner Resource Hub feedback entry',
      'common.minRead': '{n} min read',
      'common.readMore': 'Read more',
      'common.officialDefault': 'View official resource',

      'index.title': 'Partner Resource Hub · Solutions, Demos & Migration Guides',
      'index.metaDescription':
        'Overseas Partner Resource Hub: a Markdown-powered resource blog with solutions, demos, migration guides, and tools to help partners grow globally.',
      'index.eyebrow': 'Overseas Partner Resource Hub',
      'index.heroTitle1': 'Partner Resource Hub',
      'index.heroTitle2': 'One-stop resources to accelerate global growth',
      'index.heroDesc':
        'Solutions, demos, migration guides, and tools, all written in Markdown. Read detailed architectures, hands-on steps, and best practices like a blog.',
      'index.browse': 'Browse resources',
      'index.howToContribute': 'How to contribute',
      'index.statCategories': 'Categories',
      'index.statCategoriesUnit': 'types',
      'index.statResources': 'Featured resources',
      'index.statResourcesUnit': 'articles',
      'index.statContribute': 'Contribution',
      'index.statContributeNum': 'Open source',
      'index.statContributeUnit': 'co-build',
      'index.resourcesKicker': 'Latest Articles',
      'index.resourcesTitle': 'Featured Resources',
      'index.resourcesDesc': 'Filter by category or search keywords to quickly find the resource you need.',
      'index.searchPlaceholder': 'Search resources, tags…',
      'index.searchAria': 'Search resources',
      'index.filterAria': 'Filter resources by category',
      'index.statusLoading': 'Loading resources…',
      'index.emptyTitle': 'No matching resources found',
      'index.emptyDesc': 'Try another keyword, or contribute a new resource to the community.',
      'index.resetFilters': 'Clear filters',
      'index.loadErrorTitle': 'Failed to load resources',
      'index.loadErrorDesc':
        'Make sure content/manifest.json exists and open the site through a local server.',
      'index.loadErrorTipHtml':
        'Run <code>npm run dev</code> in the project root, then visit <code>http://localhost:8000</code>',
      'index.contributeKicker': 'Open Source · Co-build',
      'index.contributeTitle': 'Grow the resource hub together with partners',
      'index.contributeDesc':
        'Every resource is a single Markdown file. Add content by creating a file in the right folder and submitting a pull request; the page is generated automatically.',
      'index.contributeCta': 'Go to the GitHub repository',
      'index.contributeFeedback': 'Feedback & suggestions',
      'index.step1Title': 'Fork the repository',
      'index.step1Desc': 'Copy this project to your GitHub account.',
      'index.step2Title': 'Add a Markdown resource',
      'index.step2DescHtml':
        'Create or update a <code>.md</code> file under the matching category folder in <code>content/</code>.',
      'index.step3Title': 'Submit a Pull Request',
      'index.step3DescHtml':
        'Run <code>npm run build</code> to update the index. Changes deploy automatically after review.',
      'index.filterAll': 'All',
      'index.statusEmpty': 'No matching resources',
      'index.statusCount': '{n} resources',
      'index.statusKeyword': ' · keyword “{q}”',
      'index.statusCategory': ' · category “{c}”',
      'index.loadErrorStatus': 'Failed to load resources',
      'index.errorFile':
        'This page was opened directly from a file, so the browser cannot read Markdown resources. Run npm run dev in the project root, then visit http://localhost:8000.',
      'index.errorManifest':
        'Make sure content/manifest.json exists (run npm run build to regenerate it).',
      'index.errorPrefix': 'Error: ',

      'post.metaDescription': 'Resource details from Partner Resource Hub.',
      'post.pageTitle': 'Resource · Partner Resource Hub',
      'post.breadcrumbAria': 'Breadcrumb',
      'post.breadcrumbHome': 'Home',
      'post.breadcrumbResources': 'Resources',
      'post.tocAria': 'Table of contents',
      'post.files': 'Project files',
      'post.preview': 'Preview slides',
      'post.download': 'Download',
      'post.loadingSlides': 'Loading slides…',
      'post.failedSlides': 'Preview unavailable. Download the original to view it.',
      'post.prev': 'Previous',
      'post.next': 'Next',
      'post.expand': 'Enlarge image',
      'post.full': 'Full screen',
      'post.close': 'Close',
      'post.tocTitle': 'Contents',
      'post.linksTitle': 'Resource links',
      'post.officialLink': 'View official resource',
      'post.contribute': 'Contribute',
      'post.feedback': 'Feedback on this resource',
      'post.backArrow': '← Back to resources',
      'post.back': 'Back to resources',
      'post.updated': 'Last updated',
      'post.minRead': '{n} min read',
      'post.relatedKicker': 'Related',
      'post.relatedTitle': 'Related Resources',
      'post.copy': 'Copy',
      'post.copied': 'Copied',
      'post.copyAria': 'Copy code',
      'post.missingSlugTitle': 'Missing resource parameter',
      'post.missingSlugDetail': 'Please open an article from the resource list.',
      'post.notFoundTitle': 'Resource not found',
      'post.notFoundDetail':
        'This article may have been moved or deleted. Return to the resource list to explore other content.',
      'post.initialNotFoundTitle': 'Resource not found',
      'post.markedFailTitle': 'Failed to load the Markdown renderer',
      'post.markedFailDetail': 'Check that assets/vendor/marked.min.js exists.',
      'post.parseFailTitle': 'Failed to parse content',
      'post.loadFailTitle': 'Failed to load content',
      'post.loadFailFile':
        'Please use a local server: run npm run dev in the project root, then open http://localhost:8000.',
      'post.loadFailServer': 'Make sure content/manifest.json and the Markdown files exist.',
      'post.errorDetailWrap': ' ({msg})',
    },
  };

  function getQueryLang() {
    try {
      var raw = new URLSearchParams(window.location.search).get('lang');
      if (!raw) return null;
      var value = raw.toLowerCase();
      if (value.indexOf('zh') === 0) return 'zh';
      if (value.indexOf('en') === 0) return 'en';
    } catch (e) {}
    return null;
  }

  function getSavedLang() {
    try {
      var saved = localStorage.getItem('prh-lang');
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) {}
    return null;
  }

  function detectLang() {
    var fromQuery = getQueryLang();
    if (fromQuery) return fromQuery;

    var saved = getSavedLang();
    if (saved) return saved;

    var languages = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ''];
    for (var i = 0; i < languages.length; i++) {
      var tag = String(languages[i] || '').toLowerCase();
      if (/^zh(?:[-_]|$)/.test(tag)) return 'zh';
      if (/^en(?:[-_]|$)/.test(tag)) return 'en';
    }
    return 'en';
  }

  var lang = detectLang();

  function translate(key, vars) {
    var dict = MESSAGES[lang] || MESSAGES.en;
    var value = dict[key];
    if (value === undefined) value = MESSAGES.en[key];
    if (value === undefined) value = key;
    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] !== undefined ? String(vars[name]) : match;
      });
    }
    return value;
  }

  var REPO_URL = 'https://github.com/huaweicloud-samples/partner-resource-hub';

  function currentPageUrl() {
    try {
      var url = new URL(window.location.href);
      url.hash = '';
      return url.toString();
    } catch (e) {
      return window.location.href;
    }
  }

  function buildFeedbackUrl(options) {
    options = options || {};
    var title = options.title || translate('feedback.defaultTitle');
    var body = options.body || translate('feedback.defaultBody', { url: options.url || currentPageUrl() });
    return REPO_URL + '/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
  }

  function syncFeedbackLinks(scope, context) {
    var container = scope || doc;
    var resourceTitle = context && context.resourceTitle;
    var pageUrl = (context && context.url) || currentPageUrl();
    Array.prototype.forEach.call(container.querySelectorAll('[data-feedback]'), function (el) {
      var href;
      if (el.getAttribute('data-feedback') === 'resource' && resourceTitle) {
        href = buildFeedbackUrl({
          title: translate('feedback.resourceTitle', { title: resourceTitle }),
          body: translate('feedback.resourceBody', { title: resourceTitle, url: pageUrl }),
        });
      } else {
        href = buildFeedbackUrl({
          title: translate('feedback.defaultTitle'),
          body: translate('feedback.defaultBody', { url: pageUrl }),
        });
      }
      el.setAttribute('href', href);
    });
  }

  function applyI18n(scope) {
    var container = scope || doc;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    root.setAttribute('data-lang', lang);

    Array.prototype.forEach.call(container.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = translate(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(container.querySelectorAll('[data-i18n-html]'), function (el) {
      el.innerHTML = translate(el.getAttribute('data-i18n-html'));
    });
    Array.prototype.forEach.call(container.querySelectorAll('[data-i18n-attr]'), function (el) {
      var spec = el.getAttribute('data-i18n-attr') || '';
      spec.split(';').forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx === -1) return;
        var attr = pair.slice(0, idx).trim();
        var key = pair.slice(idx + 1).trim();
        if (attr && key) el.setAttribute(attr, translate(key));
      });
    });

    var label = doc.getElementById('lang-toggle-label');
    if (label) label.textContent = translate(lang === 'zh' ? 'lang.switchToEn' : 'lang.switchToZh');
    var langToggle = doc.getElementById('lang-toggle');
    if (langToggle) {
      var aria = translate(lang === 'zh' ? 'lang.switchToEnAria' : 'lang.switchToZhAria');
      langToggle.setAttribute('aria-label', aria);
      langToggle.setAttribute('title', aria);
    }

    syncFeedbackLinks(container);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatDate(iso, targetLang) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return iso || '';
    var useLang = targetLang || lang;
    if (useLang === 'zh') {
      return m[1] + ' 年 ' + Number(m[2]) + ' 月 ' + Number(m[3]) + ' 日';
    }
    return MONTHS_EN[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
  }

  function localizedField(value, targetLang) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      var useLang = targetLang || lang;
      return value[useLang] || value.en || value.zh || '';
    }
    return value == null ? '' : value;
  }

  function localizeResource(resource) {
    var source = resource || {};
    var translations = source.translations || {};
    var tr = translations[lang] || translations.en || translations.zh || {};
    var out = {};
    for (var key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key) && key !== 'translations') {
        out[key] = source[key];
      }
    }
    for (var field in tr) {
      if (Object.prototype.hasOwnProperty.call(tr, field)) {
        out[field] = tr[field];
      }
    }
    return out;
  }

  function categoryDisplayName(resource) {
    var r = localizeResource(resource);
    return localizedField(r.categoryName, lang) || r.category || '';
  }

  function cardIcon(category) {
    return ICONS[category] || ICONS.tool;
  }

  function loadManifest() {
    return fetch('content/manifest.json', { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function cardHtml(source, opts) {
    opts = opts || {};
    var r = localizeResource(source);
    var tags = (r.tags || [])
      .map(function (t) {
        return '<li>' + escapeHtml(t) + '</li>';
      })
      .join('');
    var delay = opts.entering ? ' style="animation-delay:' + ((opts.delay || 0) % 9) * 55 + 'ms"' : '';
    var link = 'post.html?slug=' + encodeURIComponent(r.slug) + '&amp;lang=' + lang;
    var formats = Array.from(new Set((r.attachments || []).map(function (file) {
      return file.name.split('.').pop().toUpperCase();
    }))).slice(0, 4);
    var categoryName = localizedField(r.categoryName, lang) || r.category;
    return (
      '<article class="card post-card' + (opts.entering ? ' is-entering' : '') + '" data-category="' + escapeHtml(r.category) + '"' + delay + '>' +
      '<div class="card-top">' +
      '<span class="card-icon icon-' + escapeHtml(r.category) + '" aria-hidden="true">' + cardIcon(r.category) + '</span>' +
      '<span class="badge badge-' + escapeHtml(r.category) + '">' + escapeHtml(categoryName) + '</span>' +
      '</div>' +
      '<h3><a class="card-title-link" href="' + link + '">' + escapeHtml(r.title) + '</a></h3>' +
      '<p>' + escapeHtml(r.excerpt) + '</p>' +
      '<ul class="tags">' + tags + '</ul>' +
      (formats.length ? '<div class="file-formats">' + translate('post.files') + ' · ' + escapeHtml(formats.join(' / ')) + '</div>' : '') +
      '<div class="card-foot">' +
      '<span class="card-meta">' + escapeHtml(formatDate(r.date, lang)) + ' · ' + escapeHtml(translate('common.minRead', { n: Number(r.readingTime) || 1 })) + '</span>' +
      '<a class="card-link" href="' + link + '">' + escapeHtml(translate('common.readMore')) + ' <span aria-hidden="true">→</span></a>' +
      '</div>' +
      '</article>'
    );
  }

  /* ---------- 应用静态文案与语言设置 ---------- */
  applyI18n(doc);
  doc.querySelectorAll('a[href^="index.html"]').forEach(function (el) {
    var url = new URL(el.href);
    url.searchParams.set('lang', lang);
    el.href = url.href;
  });

  /* ---------- 年份 ---------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 头部滚动阴影 ---------- */
  var header = doc.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 4);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 主题切换 ---------- */
  var themeToggle = doc.getElementById('theme-toggle');
  function currentTheme() {
    var attr = root.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('prh-theme', next);
      } catch (e) {}
    });
  }

  /* ---------- 语言切换 ---------- */
  var langToggle = doc.getElementById('lang-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', function () {
      var next = lang === 'zh' ? 'en' : 'zh';
      try {
        localStorage.setItem('prh-lang', next);
      } catch (e) {}
      try {
        var url = new URL(window.location.href);
        url.searchParams.delete('lang');
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      } catch (e) {}
      window.location.reload();
    });
  }

  /* ---------- 移动端导航 ---------- */
  var menuToggle = doc.getElementById('menu-toggle');
  var siteNav = doc.getElementById('site-nav');
  function closeMenu() {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', translate('menu.open'));
  }
  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', translate(open ? 'menu.close' : 'menu.open'));
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- 滚动入场动画 ---------- */
  function initReveal(scope) {
    var nodes = Array.prototype.slice.call((scope || doc).querySelectorAll('.reveal:not(.is-visible)'));
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    nodes.forEach(function (el) {
      io.observe(el);
    });
  }

  window.PRH = {
    lang: lang,
    ICONS: ICONS,
    t: translate,
    applyI18n: applyI18n,
    MESSAGES: MESSAGES,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    localizedField: localizedField,
    localizeResource: localizeResource,
    categoryDisplayName: categoryDisplayName,
    cardIcon: cardIcon,
    buildFeedbackUrl: buildFeedbackUrl,
    syncFeedbackLinks: syncFeedbackLinks,
    loadManifest: loadManifest,
    cardHtml: cardHtml,
    initReveal: initReveal,
  };
})();
