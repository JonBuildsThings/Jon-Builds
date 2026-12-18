document.addEventListener('DOMContentLoaded', () => {
  // 1. Category filtering
  const filterButtons = document.querySelectorAll('.filter-pill');
  const filterableCards = document.querySelectorAll('[data-category]');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      filterableCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const show = target === 'all' || categories.includes(target);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 2. Graceful fallback for drop-in screenshots not yet captured
  const bindFallback = (img) => {
    const frame = img.closest('[data-screenshot-frame]');
    if (!frame) return;

    const showFallback = () => frame.classList.add('is-fallback');
    const hideFallback = () => frame.classList.remove('is-fallback');

    img.addEventListener('error', showFallback);
    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) hideFallback();
    });

    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  };

  document.querySelectorAll('[data-screenshot-frame] img').forEach(bindFallback);

  // 3. Multi-screen tab switchers inside project cards
  document.querySelectorAll('[data-media-group]').forEach((group) => {
    const mainImg = group.querySelector('[data-main-img]');
    const secondaryImg = group.querySelector('[data-secondary-img]');
    const stage = group.querySelector('.media-stage');
    const frame = group.querySelector('[data-screenshot-frame]');
    const secondaryFrame = group.querySelector('[data-secondary-frame]');
    const caption = group.querySelector('[data-media-caption]');
    const urlLabel = group.querySelector('[data-url-label]');
    const tabs = group.querySelectorAll('.media-tab');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');

        const src = tab.dataset.src;
        const src2 = tab.dataset.src2 || '';
        const cap = tab.dataset.caption || '';
        const cap2 = tab.dataset.caption2 || cap;
        const mode = tab.dataset.mode || 'phone';
        const url = tab.dataset.url || '';

        if (stage) {
          stage.classList.toggle('is-paired', Boolean(src2));
        }
        if (frame) {
          frame.classList.remove('is-fallback');
          frame.classList.toggle('is-landscape', mode === 'landscape');
          if (frame.dataset.switchable === 'true') {
            frame.classList.toggle('device-phone', mode === 'phone' || mode === 'landscape');
            frame.classList.toggle('device-browser', mode === 'browser');
          }
        }
        if (secondaryFrame) {
          secondaryFrame.classList.remove('is-fallback');
        }
        if (mainImg && src) {
          mainImg.src = src;
          mainImg.alt = cap;
        }
        if (secondaryImg) {
          if (src2) {
            secondaryImg.src = src2;
            secondaryImg.alt = cap2;
          } else {
            secondaryImg.removeAttribute('src');
            secondaryImg.alt = '';
          }
        }
        if (caption) caption.textContent = cap;
        if (urlLabel && url) urlLabel.textContent = url;
      });
    });
  });

  // 4. Click-to-zoom Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  let lastZoomTrigger = null;

  const closeLightbox = () => {
    if (document.activeElement && lightbox.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    if (lastZoomTrigger && typeof lastZoomTrigger.focus === 'function') {
      lastZoomTrigger.focus();
    }
    lastZoomTrigger = null;
  };

  document.querySelectorAll('.zoomable').forEach((img) => {
    img.addEventListener('click', () => {
      if (!img.getAttribute('src') || img.naturalWidth === 0) return;
      lastZoomTrigger = document.activeElement;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
      lightboxCaption.textContent = img.alt || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      lightboxClose?.focus();
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('is-open')) {
      closeLightbox();
    }
  });
});
