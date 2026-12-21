/* fuwaki's blog — 全文搜索 */
(function () {
  'use strict';

  document.addEventListener('astro:page-load', init);

  function init() {
    var input = document.querySelector('#search-input');
    if (!input || input.dataset.bound) return;
    input.dataset.bound = '1';

    var status = document.getElementById('search-status');
    var results = document.getElementById('search-results');
    var index = null;
    var debounce;
    var params = new URLSearchParams(location.search);
    var initQ = params.get('q') || '';
    if (initQ) input.value = initQ;

    function loadIndex() {
      if (index) return Promise.resolve(index);
      return fetch('/search-index.json')
        .then(function (r) { return r.json(); })
        .then(function (d) { index = d; return d; });
    }

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, function (c) {
        if (c === '&') return '&amp;';
        if (c === '<') return '&lt;';
        if (c === '>') return '&gt;';
        if (c === '"') return '&quot;';
        return '&#39;';
      });
    }

    function highlight(text, query) {
      var escaped = escapeHtml(text);
      var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < terms.length; i++) {
        var safe = terms[i].replace(/[\\\[\]{}()*+?.^$|#/]/g, '\\' + '$' + '&');
        var re = new RegExp(safe, 'gi');
        escaped = escaped.replace(re, function (m) {
          return '<mark>' + m + '</mark>';
        });
      }
      return escaped;
    }

    function score(post, query) {
      var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      var total = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i];
        var s = 0;
        if (post.title.toLowerCase().indexOf(t) >= 0) s += 4;
        if (post.tags.join(' ').toLowerCase().indexOf(t) >= 0) s += 3;
        if (post.description.toLowerCase().indexOf(t) >= 0) s += 2;
        if (post.body.toLowerCase().indexOf(t) >= 0) s += 1;
        if (s === 0) return -1;
        total += s;
      }
      return total;
    }

    function render(query) {
      if (!index || !query.trim()) {
        status.textContent = index
          ? '\u8f93\u5165\u5173\u952e\u8bcd\u5f00\u59cb\u641c\u7d22\u3002'
          : '\u6b63\u5728\u52a0\u8f7d\u7d22\u5f15\u2026';
        results.innerHTML = '';
        return;
      }
      var q = query.trim();
      var ranked = index
        .map(function (p) { return { post: p, s: score(p, q) }; })
        .filter(function (r) { return r.s > 0; })
        .sort(function (a, b) { return b.s - a.s; });

      var escapedQ = escapeHtml(q);
      status.textContent = ranked.length
        ? '\u627e\u5230 ' + ranked.length + ' \u7bc7\u4e0e\u300c' + escapedQ + '\u300d\u76f8\u5173\u7684\u6587\u7ae0'
        : '\u6ca1\u6709\u627e\u5230\u4e0e\u300c' + escapedQ + '\u300d\u76f8\u5173\u7684\u6587\u7ae0';

      results.innerHTML = ranked
        .map(function (r) {
          var p = r.post;
          var tagHtml = p.tags
            .map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; })
            .join(' ');
          return (
            '<li><a href="/blog/' + p.id + '/">' +
            '<span class="r-meta"><span>' + p.pubDate + '</span>' + tagHtml + '</span>' +
            '<span class="r-title">' + highlight(p.title, q) + '</span>' +
            '<span class="r-desc">' + highlight(p.description, q) + '</span>' +
            '</a></li>'
          );
        })
        .join('');
    }

    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        var q = input.value;
        history.replaceState(
          null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname
        );
        render(q);
      }, 120);
    });

    if (!window.__searchKeyBound) {
      window.__searchKeyBound = true;
      document.addEventListener('keydown', function (e) {
        var el = document.querySelector('#search-input');
        if (e.key === '/' && el && document.activeElement !== el) {
          var tag = document.activeElement && document.activeElement.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA') return;
          e.preventDefault();
          el.focus();
        }
      });
    }

    loadIndex().then(function () {
      if (initQ) render(initQ);
    });
  }
})();
