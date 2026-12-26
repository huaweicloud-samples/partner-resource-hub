(function () {
  'use strict';

  var PRH = window.PRH;
  var doc = document;
  var t = PRH.t;

  var els = {
    progress: doc.getElementById('reading-progress'),
    loading: doc.getElementById('post-loading'),
    error: doc.getElementById('post-error'),
    errorTitle: doc.getElementById('post-error-title'),
    errorDetail: doc.getElementById('post-error-detail'),
    content: doc.getElementById('post-content'),
    article: doc.getElementById('post-article'),
    body: doc.getElementById('post-body'),
    crumbCategory: doc.getElementById('crumb-category'),
    crumbTitle: doc.getElementById('crumb-title'),
    badge: doc.getElementById('post-category'),
    title: doc.getElementById('post-title'),
    excerpt: doc.getElementById('post-excerpt'),
    date: doc.getElementById('post-date'),
    reading: doc.getElementById('post-reading'),
    tags: doc.getElementById('post-tags'),
    updated: doc.getElementById('post-updated'),
    tocCard: doc.getElementById('toc-card'),
    tocList: doc.getElementById('toc-list'),
    officialLink: doc.getElementById('post-official-link'),
    relatedSection: doc.getElementById('related-section'),
    relatedGrid: doc.getElementById('related-grid'),
  };

  var slug = new URLSearchParams(window.location.search).get('slug');
  var tocLinks = [];
  var headings = [];

  function stripFrontMatter(raw) {
    return raw.replace(/^\uFEFF/, '').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  }

  function showError(title, detail) {
    if (els.loading) els.loading.hidden = true;
    if (els.content) els.content.hidden = true;
    if (els.error) els.error.hidden = false;
    if (els.errorTitle) els.errorTitle.textContent = title;
    if (els.errorDetail) els.errorDetail.textContent = detail || '';
    doc.title = title + ' · ' + t('site.name');
  }

  function setMetaDescription(text) {
    var meta = doc.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', text);
  }

  function fixLinksAndEnhance(resource, manifest) {
    var body = els.body;
    PRH.enhanceProject(body, resource, manifest);

    // 表格横向滚动容器
    Array.prototype.forEach.call(body.querySelectorAll('table'), function (table) {
      if (table.parentElement && table.parentElement.classList.contains('table-wrap')) return;
      var wrap = doc.createElement('div');
      wrap.className = 'table-wrap';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });

    // 标题锚点 + 目录
    var headingsInBody = Array.prototype.slice.call(body.querySelectorAll('h2, h3'));
    headingsInBody.forEach(function (h, index) {
      var id = 'sec-' + (index + 1);
      h.id = id;
      headings.push(h);
      var text = h.textContent.trim();
      var li = doc.createElement('li');
      li.className = 'toc-item toc-level-' + h.tagName.slice(1).toLowerCase();
      var a = doc.createElement('a');
      a.href = '#' + id;
      a.textContent = text;
      li.appendChild(a);
      if (els.tocList) els.tocList.appendChild(li);
      tocLinks.push(a);
    });

    if (els.tocCard && headingsInBody.length === 0) {
      els.tocCard.hidden = true;
    }

    // 代码块复制按钮
    Array.prototype.forEach.call(body.querySelectorAll('pre'), function (pre) {
      var wrap = doc.createElement('div');
      wrap.className = 'code-block';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = t('post.copy');
      btn.setAttribute('aria-label', t('post.copyAria'));
      wrap.appendChild(btn);

      btn.addEventListener('click', function () {
        var code = pre.textContent || '';
        function done() {
          btn.textContent = t('post.copied');
          btn.classList.add('is-copied');
          window.setTimeout(function () {
            btn.textContent = t('post.copy');
            btn.classList.remove('is-copied');
          }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(done).catch(function () {
            fallbackCopy(code);
            done();
          });
        } else {
          fallbackCopy(code);
          done();
        }
      });
    });

    function fallbackCopy(text) {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      try {
        doc.execCommand('copy');
      } catch (e) {}
      doc.body.removeChild(ta);
    }
  }

  function updateProgressAndToc() {
    if (els.article && els.progress) {
      var rect = els.article.getBoundingClientRect();
      var articleTop = rect.top + window.scrollY;
      var start = articleTop - 120;
      var end = articleTop + rect.height - window.innerHeight * 0.55;
      var ratio = end > start ? (window.scrollY - start) / (end - start) : 1;
      ratio = Math.min(1, Math.max(0, ratio));
      els.progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    if (headings.length > 0) {
      var activeId = headings[0].id;
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= 140) activeId = headings[i].id;
        else break;
      }
      tocLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + activeId);
      });
    }
  }

  function bindScrollEffects() {
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateProgressAndToc();
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateProgressAndToc();
  }

  function renderRelated(resource, manifest) {
    var related = manifest.resources.filter(function (r) {
      return r.category === resource.category && r.slug !== resource.slug;
    }).slice(0, 3);

    if (related.length === 0) return;
    if (els.relatedGrid) {
      els.relatedGrid.innerHTML = related
        .map(function (r, i) {
          return PRH.cardHtml(r, { entering: true, delay: i * 70 });
        })
        .join('');
    }
    if (els.relatedSection) els.relatedSection.hidden = false;
  }

  function renderPost(source, rawMarkdown, manifest) {
    var resource = PRH.localizeResource(source);
    if (!window.marked || typeof window.marked.parse !== 'function') {
      showError(t('post.markedFailTitle'), t('post.markedFailDetail'));
      return;
    }

    var markdown = stripFrontMatter(rawMarkdown);
    var html;
    try {
      html = window.marked.parse(markdown, { gfm: true, breaks: false });
    } catch (err) {
      showError(t('post.parseFailTitle'), err && err.message ? err.message : '');
      return;
    }

    doc.title = resource.title + ' · ' + t('site.name');
    setMetaDescription(resource.excerpt);

    var categoryLabel = PRH.localizedField(resource.categoryName) || resource.category;
    if (els.crumbCategory) {
      els.crumbCategory.textContent = categoryLabel;
      els.crumbCategory.setAttribute('href', 'index.html?category=' + encodeURIComponent(resource.category) + '&lang=' + PRH.lang);
    }
    if (els.crumbTitle) els.crumbTitle.textContent = resource.title;
    if (els.badge) {
      els.badge.className = 'badge badge-' + resource.category;
      els.badge.textContent = categoryLabel;
    }
    if (els.title) els.title.textContent = resource.title;
    if (els.excerpt) els.excerpt.textContent = resource.excerpt;
    if (els.date) els.date.textContent = PRH.formatDate(resource.date);
    if (els.reading) els.reading.textContent = t('post.minRead', { n: Number(resource.readingTime) || 1 });
    if (els.updated) els.updated.textContent = PRH.formatDate(resource.date);

    if (els.tags) {
      els.tags.innerHTML = (resource.tags || [])
        .map(function (t) {
          return '<li>' + PRH.escapeHtml(t) + '</li>';
        })
        .join('');
    }

    if (els.officialLink) {
      if (resource.link) {
        els.officialLink.setAttribute('href', resource.link);
        els.officialLink.innerHTML =
          PRH.escapeHtml(resource.linkText || t('common.officialDefault')) +
          ' <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5 5h6v2H7v10h10v-4h2v6H5V5Zm8 0h6v6h-2V8.41l-6.3 6.3-1.4-1.42L15.58 7H13V5Z"/></svg>';
      } else {
        els.officialLink.hidden = true;
      }
    }

    // Resolve relative resources before inserting into the live DOM.
    var template = doc.createElement('template');
    template.innerHTML = html;
    var base = PRH.fileUrl(resource.contentPath);
    template.content.querySelectorAll('img[src]').forEach(function (image) {
      image.loading = 'lazy';
      image.src = new URL(image.getAttribute('src'), base).href;
    });
    els.body.replaceChildren(template.content);
    fixLinksAndEnhance(resource, manifest);
    PRH.syncFeedbackLinks(doc, { resourceTitle: resource.title });

    if (els.loading) els.loading.hidden = true;
    if (els.error) els.error.hidden = true;
    if (els.content) els.content.hidden = false;

    renderRelated(resource, manifest);
    bindScrollEffects();

    // 支持文章内锚点（如从外部带 #sec-2 打开）
    if (window.location.hash) {
      var target = doc.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  function init() {
    if (!slug) {
      showError(t('post.missingSlugTitle'), t('post.missingSlugDetail'));
      return;
    }

    PRH.loadManifest()
      .then(function (manifest) {
        var source = (manifest.resources || []).find(function (r) {
          return r.slug === slug;
        });
        if (!source) {
          showError(t('post.notFoundTitle'), t('post.notFoundDetail'));
          return;
        }
        var resource = PRH.localizeResource(source);
        return fetch(PRH.fileUrl(resource.contentPath), { cache: 'no-store' })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.text();
          })
          .then(function (raw) {
            renderPost(resource, raw, manifest);
          });
      })
      .catch(function (err) {
        var isFile = window.location.protocol === 'file:';
        showError(
          t('post.loadFailTitle'),
          isFile
            ? t('post.loadFailFile')
            : t('post.loadFailServer') + (err && err.message ? t('post.errorDetailWrap', { msg: err.message }) : '')
        );
      });
  }

  init();
})();
