(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var body = document.body;
    var toggle = document.querySelector('.nav-toggle');
    var backdrop = document.querySelector('.nav-backdrop');
    var nav = document.querySelector('.main-nav');

    function trackCall(link) {
      if (typeof window.gtag !== 'function') return;
      window.gtag('event', 'click_to_call', {
        event_category: 'engagement',
        event_label: link.getAttribute('href') || 'tel',
        link_text: (link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80),
        transport_type: 'beacon'
      });
    }

    document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
      link.addEventListener('click', function () {
        trackCall(link);
      });
    });

    if (!toggle || !nav) return;

    function closeMenu() {
      body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }

    function openMenu() {
      body.classList.add('nav-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
    }

    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function () {
      body.classList.contains('nav-open') ? closeMenu() : openMenu();
    });

    if (backdrop) backdrop.addEventListener('click', closeMenu);
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && body.classList.contains('nav-open')) {
        closeMenu();
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1130) closeMenu();
    });
  });
})();

(function () {
  // The hosted quote form switches from a single-column layout (iframe <= 760px
  // wide) to a two-column layout (iframe >= 761px wide), so its natural height
  // changes with width. Size the iframe to the form height to avoid large gaps
  // or clipped fields. Values measured from https://autoglassquote.netlify.app/.
  var HEIGHTS = [
    [220, 2040], [230, 1990], [240, 1956], [250, 1925], [270, 1890],
    [280, 1872], [290, 1839], [300, 1806], [330, 1786], [345, 1762],
    [400, 1721], [420, 1705], [440, 1686], [480, 1652], [520, 1634],
    [580, 1617], [600, 1602], [620, 1584], [760, 1567], [761, 1013],
    [Infinity, 995]
  ];
  function quoteFrameHeight(width) {
    for (var i = 0; i < HEIGHTS.length; i++) {
      if (width <= HEIGHTS[i][0]) return HEIGHTS[i][1];
    }
    return 980;
  }
  function initQuoteFrames() {
    var frames = document.querySelectorAll('.quote-iframe-wrap iframe');
    if (!frames.length) return;
    function size(frame) {
      var width = frame.getBoundingClientRect().width;
      if (!width) return;
      var next = quoteFrameHeight(width) + 'px';
      if (frame.style.height !== next) frame.style.height = next;
    }
    function sizeAll() { frames.forEach(size); }
    sizeAll();
    window.addEventListener('load', sizeAll);
    window.addEventListener('resize', sizeAll);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(sizeAll);
      frames.forEach(function (frame) { ro.observe(frame.parentNode); });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuoteFrames);
  } else {
    initQuoteFrames();
  }
})();


(function () {
  // file-directory: canonical directory links ("./", "../", "vehicles/") work on the
  // web server; when a page is opened directly from disk (file://), route them to
  // the folder's index.html so local preview navigation keeps working.
  if (window.location.protocol !== 'file:') return;
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || link.target === '_blank') return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (e) { return; }
    if (url.protocol !== 'file:' || !url.pathname.endsWith('/')) return;
    event.preventDefault();
    window.location.href = url.pathname + 'index.html' + url.search + url.hash;
  }, true);
})();
