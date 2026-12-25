(function () {
  'use strict';

  var PRH = window.PRH;
  var doc = document;
  var t = PRH.t;

  var grid = doc.getElementById('card-grid');
  var filterBar = doc.getElementById('filter-bar');
  var searchInput = doc.getElementById('search-input');
  var statusEl = doc.getElementById('result-status');
  var emptyEl = doc.getElementById('empty-state');
  var loadErrorEl = doc.getElementById('load-error');
  var loadErrorDetail = doc.getElementById('load-error-detail');
  var resetBtn = doc.getElementById('reset-filters');
  var statTotal = doc.getElementById('stat-total');
  var statCategories = doc.getElementById('stat-categories');

  var state = {
    filter: 'all',
    query: '',
    resources: [],
    categories: [],
  };
  var firstRender = true;

  function categoryName(id) {
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === id) {
        return PRH.localizedField(state.categories[i].name) || id;
      }
    }
    return id;
  }

  function matchesQuery(resource, q) {
    if (!q) return true;
    var r = PRH.localizeResource(resource);
    var haystack = [r.title, r.excerpt, PRH.localizedField(r.categoryName) || categoryName(r.category)]
      .concat(r.tags || [])
      .join(' ')
      .toLowerCase();
    return haystack.indexOf(q) !== -1;
  }

  function syncUrl() {
    try {
      var url = new URL(window.location.href);
      if (state.filter === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', state.filter);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function renderFilterBar() {
    if (!filterBar) return;
    var total = state.resources.length;
    var buttons = [{ id: 'all', name: t('index.filterAll'), count: total }].concat(
      state.categories.map(function (c) {
        return {
          id: c.id,
          name: PRH.localizedField(c.name) || c.id,
          count: state.resources.filter(function (r) {
            return r.category === c.id;
          }).length,
        };
      })
    );

    filterBar.innerHTML = buttons
      .map(function (b) {
        var active = b.id === state.filter;
        return (
          '<button class="filter-btn' + (active ? ' is-active' : '') + '" type="button" data-filter="' +
          PRH.escapeHtml(b.id) + '" aria-pressed="' + String(active) + '">' +
          PRH.escapeHtml(b.name) + ' <span class="count">' + b.count + '</span></button>'
        );
      })
      .join('');
    filterBar.setAttribute('aria-busy', 'false');
  }

  function updateFilterButtons() {
    if (!filterBar) return;
    Array.prototype.forEach.call(filterBar.querySelectorAll('.filter-btn'), function (btn) {
      var active = btn.getAttribute('data-filter') === state.filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function applyFilters() {
    var q = state.query.trim().toLowerCase();
    var visible = state.resources.filter(function (r) {
      var okCategory = state.filter === 'all' || r.category === state.filter;
      return okCategory && matchesQuery(r, q);
    });

    if (grid) {
      var entering = firstRender;
      grid.innerHTML = visible
        .map(function (r, i) {
          return PRH.cardHtml(r, { entering: entering, delay: i * 55 });
        })
        .join('');
    }

    if (statusEl) {
      var query = state.query.trim();
      statusEl.textContent =
        visible.length === 0
          ? t('index.statusEmpty')
          : t('index.statusCount', { n: visible.length }) +
            (query ? t('index.statusKeyword', { q: query }) : '') +
            (state.filter !== 'all' ? t('index.statusCategory', { c: categoryName(state.filter) }) : '');
    }
    if (emptyEl) emptyEl.hidden = visible.length !== 0;
    if (grid) grid.setAttribute('aria-busy', 'false');
    firstRender = false;
  }

  function animateNumber(el, target) {
    if (!el) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !window.requestAnimationFrame) {
      el.textContent = String(target);
      return;
    }
    var start = null;
    var duration = 800;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function bindEvents() {
    if (filterBar) {
      filterBar.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-btn');
        if (!btn) return;
        state.filter = btn.getAttribute('data-filter') || 'all';
        updateFilterButtons();
        syncUrl();
        applyFilters();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.filter = 'all';
        state.query = '';
        if (searchInput) searchInput.value = '';
        updateFilterButtons();
        syncUrl();
        applyFilters();
        if (searchInput) searchInput.focus();
      });
    }

    doc.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var active = doc.activeElement;
      var tag = (active && active.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (active && active.isContentEditable)) return;
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    });
  }

  function showLoadError(detail) {
    if (grid) {
      grid.innerHTML = '';
      grid.hidden = true;
    }
    if (filterBar) filterBar.hidden = true;
    if (statusEl) statusEl.textContent = t('index.loadErrorStatus');
    if (emptyEl) emptyEl.hidden = true;
    if (loadErrorEl) loadErrorEl.hidden = false;

    var isFileProtocol = window.location.protocol === 'file:';
    if (loadErrorDetail) {
      loadErrorDetail.textContent = isFileProtocol
        ? t('index.errorFile')
        : detail || t('index.errorManifest');
    }
  }

  function init() {
    bindEvents();
    PRH.initReveal();

    if (window.location.protocol === 'file:') {
      showLoadError();
      return;
    }

    PRH.loadManifest()
      .then(function (manifest) {
        state.categories = manifest.categories || [];
        state.resources = manifest.resources || [];

        // 支持通过 index.html?category=demo 直接进入某个分类
        try {
          var param = new URLSearchParams(window.location.search).get('category');
          if (param && state.categories.some(function (c) { return c.id === param; })) {
            state.filter = param;
          }
        } catch (e) {}

        animateNumber(statTotal, state.resources.length);
        if (statCategories) statCategories.textContent = String(state.categories.length);

        renderFilterBar();
        applyFilters();
        PRH.initReveal();
      })
      .catch(function (err) {
        showLoadError(err && err.message ? t('index.errorPrefix') + err.message : '');
      });
  }

  init();
})();
