(function () {
  'use strict';

  const WIDGET_VERSION = '1.0.0';
  const DEFAULT_API = window.ATLAS_INSTA_API || '';

  // ─── Styles ──────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('atlas-insta-styles')) return;

    const css = `
      .atlas-insta-feed {
        --atlas-cols: 3;
        --atlas-gap: 4px;
        --atlas-radius: 0px;
        --atlas-bg: transparent;
        --atlas-hover-opacity: 0.92;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        width: 100%;
        box-sizing: border-box;
      }

      .atlas-insta-grid {
        display: grid;
        grid-template-columns: repeat(var(--atlas-cols), 1fr);
        gap: var(--atlas-gap);
        background: var(--atlas-bg);
      }

      .atlas-insta-item {
        position: relative;
        aspect-ratio: 1;
        overflow: hidden;
        border-radius: var(--atlas-radius);
        background: #1a1a1a;
        cursor: pointer;
      }

      .atlas-insta-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: opacity 0.2s ease, transform 0.3s ease;
        display: block;
      }

      .atlas-insta-item:hover img {
        opacity: var(--atlas-hover-opacity);
        transform: scale(1.03);
      }

      .atlas-insta-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: 12px;
        background: linear-gradient(transparent 40%, rgba(0,0,0,0.6));
        opacity: 0;
        transition: opacity 0.25s ease;
        color: #fff;
      }

      .atlas-insta-item:hover .atlas-insta-overlay {
        opacity: 1;
      }

      .atlas-insta-stats {
        display: flex;
        gap: 12px;
        font-size: 13px;
        font-weight: 600;
      }

      .atlas-insta-stats span {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .atlas-insta-caption {
        font-size: 12px;
        line-height: 1.4;
        margin-bottom: 6px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        opacity: 0.9;
      }

      .atlas-insta-type-badge {
        position: absolute;
        top: 8px;
        right: 8px;
        color: white;
        filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5));
      }

      /* Loading skeleton */
      .atlas-insta-skeleton {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: atlas-shimmer 1.5s infinite;
        aspect-ratio: 1;
        border-radius: var(--atlas-radius);
      }

      @keyframes atlas-shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }

      /* Error state */
      .atlas-insta-error {
        text-align: center;
        padding: 40px 20px;
        color: #737373;
        font-size: 14px;
      }

      .atlas-insta-error a {
        color: #e1306c;
        text-decoration: none;
        font-weight: 600;
      }

      /* Lightbox */
      .atlas-insta-lightbox {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.25s ease;
        cursor: pointer;
      }

      .atlas-insta-lightbox.active {
        opacity: 1;
      }

      .atlas-insta-lightbox-content {
        position: relative;
        max-width: 90vw;
        max-height: 90vh;
        cursor: default;
      }

      .atlas-insta-lightbox-content img,
      .atlas-insta-lightbox-content video {
        max-width: 90vw;
        max-height: 80vh;
        object-fit: contain;
        border-radius: 4px;
      }

      .atlas-insta-lightbox-info {
        color: #fff;
        padding: 16px 0;
        max-width: 600px;
      }

      .atlas-insta-lightbox-caption {
        font-size: 14px;
        line-height: 1.6;
        margin-bottom: 12px;
        max-height: 60px;
        overflow-y: auto;
      }

      .atlas-insta-lightbox-actions {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .atlas-insta-lightbox-actions a {
        color: #fff;
        text-decoration: none;
        font-size: 13px;
        font-weight: 600;
        padding: 8px 16px;
        border: 1px solid rgba(255,255,255,0.3);
        border-radius: 6px;
        transition: background 0.2s;
      }

      .atlas-insta-lightbox-actions a:hover {
        background: rgba(255,255,255,0.1);
      }

      .atlas-insta-lightbox-close {
        position: absolute;
        top: -40px;
        right: 0;
        color: #fff;
        font-size: 28px;
        cursor: pointer;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        background: none;
        opacity: 0.8;
        transition: opacity 0.2s;
      }

      .atlas-insta-lightbox-close:hover {
        opacity: 1;
      }

      /* Responsive */
      @media (max-width: 768px) {
        .atlas-insta-feed {
          --atlas-cols: 2;
        }
      }

      @media (max-width: 480px) {
        .atlas-insta-feed {
          --atlas-cols: 1;
        }
      }
    `;

    const style = document.createElement('style');
    style.id = 'atlas-insta-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  // ─── SVG Icons ───────────────────────────────────────────────────────
  const icons = {
    heart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    comment: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    video: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    carousel: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="16" height="16" rx="2"/><path d="M22 8v12a2 2 0 0 1-2 2H8"/></svg>',
  };

  // ─── Widget Class ────────────────────────────────────────────────────
  class AtlasInstaFeed {
    constructor(container) {
      this.container = container;
      this.apiUrl = container.dataset.api || DEFAULT_API;
      this.limit = parseInt(container.dataset.limit) || 12;
      this.cols = container.dataset.cols || null;
      this.gap = container.dataset.gap || null;
      this.radius = container.dataset.radius || null;
      this.showCaption = container.dataset.captions !== 'false';
      this.showStats = container.dataset.stats !== 'false';
      this.lightbox = container.dataset.lightbox !== 'false';
      this.posts = [];

      // Resolve relative image paths against the API URL
      this.resolveUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return this.apiUrl + url;
      };

      this.init();
    }

    async init() {
      this.container.classList.add('atlas-insta-feed');

      // Apply custom properties
      if (this.cols) this.container.style.setProperty('--atlas-cols', this.cols);
      if (this.gap) this.container.style.setProperty('--atlas-gap', this.gap);
      if (this.radius) this.container.style.setProperty('--atlas-radius', this.radius);

      this.showSkeleton();
      await this.fetchFeed();
    }

    showSkeleton() {
      const grid = document.createElement('div');
      grid.className = 'atlas-insta-grid';
      for (let i = 0; i < this.limit; i++) {
        const item = document.createElement('div');
        item.className = 'atlas-insta-skeleton';
        grid.appendChild(item);
      }
      this.container.innerHTML = '';
      this.container.appendChild(grid);
    }

    async fetchFeed() {
      try {
        const res = await fetch(`${this.apiUrl}/api/feed?limit=${this.limit}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        if (data.error) {
          this.showError(data.message || data.error.message || 'Failed to load feed');
          return;
        }

        this.posts = data.posts || [];
        this.render();
      } catch (err) {
        console.error('[Atlas Insta Embed]', err);
        this.showError('Could not connect to feed server');
      }
    }

    render() {
      if (this.posts.length === 0) {
        this.showError('No posts found');
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'atlas-insta-grid';

      this.posts.forEach((post, index) => {
        const item = document.createElement('div');
        item.className = 'atlas-insta-item';

        // Image
        const img = document.createElement('img');
        img.src = this.resolveUrl(post.image);
        img.alt = post.caption ? post.caption.substring(0, 100) : 'Instagram post';
        img.loading = index > 5 ? 'lazy' : 'eager';
        item.appendChild(img);

        // Type badge (video/carousel)
        if (post.type === 'VIDEO') {
          const badge = document.createElement('div');
          badge.className = 'atlas-insta-type-badge';
          badge.innerHTML = icons.video;
          item.appendChild(badge);
        } else if (post.type === 'CAROUSEL_ALBUM') {
          const badge = document.createElement('div');
          badge.className = 'atlas-insta-type-badge';
          badge.innerHTML = icons.carousel;
          item.appendChild(badge);
        }

        // Hover overlay
        const overlay = document.createElement('div');
        overlay.className = 'atlas-insta-overlay';

        if (this.showCaption && post.caption) {
          const caption = document.createElement('div');
          caption.className = 'atlas-insta-caption';
          caption.textContent = post.caption;
          overlay.appendChild(caption);
        }

        if (this.showStats) {
          const stats = document.createElement('div');
          stats.className = 'atlas-insta-stats';
          stats.innerHTML = `
            <span>${icons.heart} ${this.formatNumber(post.likes)}</span>
            <span>${icons.comment} ${this.formatNumber(post.comments)}</span>
          `;
          overlay.appendChild(stats);
        }

        item.appendChild(overlay);

        // Click handler
        item.addEventListener('click', () => {
          if (this.lightbox) {
            this.openLightbox(post);
          } else {
            window.open(post.permalink, '_blank');
          }
        });

        grid.appendChild(item);
      });

      this.container.innerHTML = '';
      this.container.appendChild(grid);
    }

    openLightbox(post) {
      const lb = document.createElement('div');
      lb.className = 'atlas-insta-lightbox';

      const content = document.createElement('div');
      content.className = 'atlas-insta-lightbox-content';

      // Close button
      const closeBtn = document.createElement('button');
      closeBtn.className = 'atlas-insta-lightbox-close';
      closeBtn.innerHTML = '&times;';
      closeBtn.addEventListener('click', () => closeLightbox());
      content.appendChild(closeBtn);

      // Media
      if (post.type === 'VIDEO' && post.video) {
        const video = document.createElement('video');
        video.src = this.resolveUrl(post.video);
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        content.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = this.resolveUrl(post.image);
        img.alt = post.caption || 'Instagram post';
        content.appendChild(img);
      }

      // Info
      const info = document.createElement('div');
      info.className = 'atlas-insta-lightbox-info';

      if (post.caption) {
        const caption = document.createElement('div');
        caption.className = 'atlas-insta-lightbox-caption';
        caption.textContent = post.caption;
        info.appendChild(caption);
      }

      const actions = document.createElement('div');
      actions.className = 'atlas-insta-lightbox-actions';

      const stats = document.createElement('span');
      stats.style.cssText = 'font-size: 13px; opacity: 0.7;';
      stats.innerHTML = `${icons.heart} ${this.formatNumber(post.likes)} &nbsp; ${icons.comment} ${this.formatNumber(post.comments)}`;
      actions.appendChild(stats);

      const link = document.createElement('a');
      link.href = post.permalink;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'View on Instagram';
      actions.appendChild(link);

      info.appendChild(actions);
      content.appendChild(info);
      lb.appendChild(content);

      // Close on background click
      lb.addEventListener('click', (e) => {
        if (e.target === lb) closeLightbox();
      });

      // Close on Escape
      const onEsc = (e) => {
        if (e.key === 'Escape') closeLightbox();
      };
      document.addEventListener('keydown', onEsc);

      function closeLightbox() {
        lb.classList.remove('active');
        document.removeEventListener('keydown', onEsc);
        setTimeout(() => lb.remove(), 250);
      }

      document.body.appendChild(lb);
      requestAnimationFrame(() => lb.classList.add('active'));
    }

    showError(message) {
      this.container.innerHTML = `
        <div class="atlas-insta-error">
          <p>${message}</p>
          <p>Need help? Check the <a href="${this.apiUrl}/auth">authentication setup</a>.</p>
        </div>
      `;
    }

    formatNumber(num) {
      if (!num) return '0';
      if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
      if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
      return num.toString();
    }
  }

  // ─── Auto-initialize ────────────────────────────────────────────────
  function initAllWidgets() {
    const containers = document.querySelectorAll('[data-atlas-insta]');
    containers.forEach(container => {
      if (!container._atlasInsta) {
        container._atlasInsta = new AtlasInstaFeed(container);
      }
    });
  }

  // Inject styles and init
  injectStyles();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllWidgets);
  } else {
    initAllWidgets();
  }

  // Expose globally for manual init
  window.AtlasInstaFeed = AtlasInstaFeed;
  window.AtlasInstaFeed.version = WIDGET_VERSION;
})();
