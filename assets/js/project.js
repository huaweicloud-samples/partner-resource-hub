(function () {
  'use strict';
  const {t, lang} = window.PRH;
  const fileUrl = path => new URL(path.split('/').map(encodeURIComponent).join('/'), document.baseURI);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  function button(label, action) {
    const control = el('button', t('post.' + label), 'file-control');
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  }

  function imageViewer(image) {
    if (image.closest('a')) return;
    const link = el('a', '', 'article-image');
    link.href = image.src;
    link.title = t('post.expand');
    image.replaceWith(link);
    link.append(image);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const dialog = el('dialog', '', 'image-viewer');
      dialog.setAttribute('aria-label', image.alt || t('post.expand'));
      const full = image.cloneNode();
      full.loading = 'eager';
      full.onclick = () => full.classList.toggle('original');
      const download = el('a', t('post.download'));
      download.href = image.src;
      download.download = '';
      const toolbar = el('div', '', 'viewer-tools');
      toolbar.append(download, button('close', () => dialog.close()));
      const frame = el('div', '', 'image-frame');
      frame.append(full);
      dialog.append(toolbar, frame);
      dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
      dialog.onclose = () => dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    });
  }

  function presentation(file, original) {
    const container = el('div', '', 'slides');
    const header = el('div', '', 'viewer-tools');
    const stage = el('div', '', 'slide-stage');
    const status = el('span');
    status.setAttribute('role', 'status');
    const bar = el('div', '', 'slide-controls');
    const download = el('a', t('post.download') + ' PPTX');
    download.href = original.href;
    download.download = '';
    header.append(el('strong', original.textContent || file.name), download);
    let viewer, index = 0;
    function failed() {
      if (viewer) viewer.destroy();
      stage.replaceChildren();
      status.textContent = t('post.failedSlides');
      bar.replaceChildren(status);
    }
    async function show(next) {
      prev.disabled = forward.disabled = true;
      try {
        await viewer.renderSlide(next);
        index = next;
        status.textContent = (index + 1) + ' / ' + viewer.slideCount;
        prev.disabled = index === 0;
        forward.disabled = index === viewer.slideCount - 1;
      } catch { failed(); }
    }
    const prev = button('prev', () => show(index - 1));
    const forward = button('next', () => show(index + 1));
    const full = button('full', () => document.fullscreenElement
      ? document.exitFullscreen() : container.requestFullscreen());
    const start = button('preview', async () => {
      status.textContent = t('post.loadingSlides');
      bar.replaceChildren(status);
      try {
        const {PptxViewer, RECOMMENDED_ZIP_LIMITS} = await import('../vendor/pptx/aiden0z-pptx-renderer.browser.es.js');
        const response = await fetch(download.href);
        if (!response.ok) throw new Error(response.status);
        viewer = await PptxViewer.open(await response.arrayBuffer(), stage, {
          renderMode: 'slide', externalMedia: 'block', zipLimits: RECOMMENDED_ZIP_LIMITS
        });
        if (!viewer.slideCount) throw new Error('Empty presentation');
        bar.replaceChildren(prev, status, forward);
        if (document.fullscreenEnabled) bar.append(full);
        status.textContent = '1 / ' + viewer.slideCount;
        prev.disabled = true;
        forward.disabled = viewer.slideCount === 1;
        if (!forward.disabled) forward.focus({preventScroll: true});
      } catch { failed(); }
    });
    container.onkeydown = event => {
      if (!viewer) return;
      if (event.key === 'ArrowLeft') prev.click();
      if (event.key === 'ArrowRight') forward.click();
    };
    bar.append(start);
    container.append(header, stage, bar);
    return container;
  }

  function enhanceProject(body, resource, manifest) {
    const base = fileUrl(resource.contentPath);
    const files = new Map((resource.attachments || []).map(f => [fileUrl(f.path).pathname, f]));
    const docs = new Map();
    for (const record of manifest.resources) {
      for (const translation of Object.values(record.translations)) {
        docs.set(fileUrl(translation.contentPath).pathname, record.slug);
      }
    }
    const previews = new Map();
    function embed(file, link, location) {
      const slides = presentation(file, link);
      previews.set(file, slides);
      if (location) location.replaceWith(slides);
      else body.append(slides);
    }
    for (const link of body.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) continue;
      if (/^(?:https?:|\/\/)/i.test(href)) {
        link.target = '_blank';
        link.rel = 'noopener';
        continue;
      }
      if (/^[a-z][\w+.-]*:/i.test(href)) continue;
      const url = new URL(href, base);
      const file = files.get(url.pathname);
      const slug = docs.get(url.pathname) || docs.get(url.pathname.replace(/\.md$/i, '.' + lang + '.md'));
      if (slug) {
        link.href = 'post.html?slug=' + encodeURIComponent(slug) + '&lang=' + lang + url.hash;
      } else {
        link.href = url.href;
        if (!file) continue;
        const parent = link.parentElement;
        if (/\.pptx$/i.test(file.name) && !previews.has(file) && parent.matches('p') &&
            parent.childElementCount === 1 && parent.textContent.trim() === link.textContent.trim()) {
          embed(file, link, parent);
        } else if (!/\.pdf$/i.test(file.name)) link.download = '';
      }
    }
    body.querySelectorAll('img').forEach(imageViewer);
    const list = document.getElementById('file-list');
    for (const file of files.values()) {
      const row = el('div', '', 'file-row');
      const link = el('a', file.name);
      link.href = fileUrl(file.path).href;
      link.download = '';
      link.title = t('post.download') + ' ' + file.name;
      const kb = file.size / 1024;
      row.append(link, el('small', kb < 1024 ? Math.ceil(kb) + ' KB' : (kb / 1024).toFixed(1) + ' MB'));
      if (/\.pptx$/i.test(file.name)) {
        if (!previews.has(file)) embed(file, link);
        row.append(button('preview', () => {
          const target = previews.get(file);
          target.scrollIntoView({block:'center'});
          target.querySelector('button:only-child')?.click();
        }));
      }
      list.append(row);
    }
    document.getElementById('project-files').hidden = !files.size;
  }
  Object.assign(window.PRH, {fileUrl, enhanceProject});
})();
