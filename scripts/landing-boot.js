// Inlined into index.html by prepare-landing-assets.cjs, before the application.
(() => {
  const media = __LANDING_MEDIA__;
  const hash = location.hash.slice(1).split('?');
  const root = (!hash[0] || hash[0] === 'top') && !new URLSearchParams(hash[1] || '').has('work');
  const overview = root && new URLSearchParams(location.search).get('view') === 'overview';
  const home = root && !overview;
  const fonts = document.getElementById('entry-fonts').content.children;
  document.head.appendChild(fonts[home ? 0 : 1].cloneNode());
  let seen = false;
  const sessionKey = 'portfolio-entrance-v3';
  try { seen = Boolean(sessionStorage.getItem(sessionKey)); } catch { /* Storage is optional. */ }
  const replay = ['127.0.0.1','localhost'].includes(location.hostname) && new URLSearchParams(location.search).get('intro') === 'preview';
  const play = home && (!seen || replay) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__portfolioEntrance = { play, sessionKey };
  if (play) {
    document.documentElement.classList.add('portfolio-entering');
    window.__portfolioEntrance.watchdog = setTimeout(() => document.documentElement.classList.remove('portfolio-entering'), 8000);
  }
  window.__portfolioLandingImages = new Map();
  window.__portfolioPreload = (path, priority, wait) => {
    const src = new URL(path, document.baseURI).href;
    // Share the downloaded bytes with every rendered copy, including when the
    // browser's HTTP cache is disabled. Document-owned blob URLs die on unload.
    if (window.__portfolioLandingImages.has(src)) return;
    const start = () => fetch(src, { priority });
    const ready = (wait ? wait.then(start) : start()).then(response => {
      if (!response.ok) throw new Error('Preview unavailable');
      return response.blob();
    }).then(blob => URL.createObjectURL(blob)).catch(() => null);
    window.__portfolioLandingImages.set(src, ready);
  };
  if (home) {
    const artwork = media.shanhai[innerWidth <= 760 ? 'mobile' : 'desktop'];
    const scenery = media.scene[innerWidth / innerHeight < .95 ? 'mobile' : 'desktop'];
    [artwork, scenery].forEach(item => window.__portfolioPreload(item.src, 'high'));
    return;
  }
  if (!overview || navigator.connection?.saveData) return;
  const { orders, covers } = __OVERVIEW_PREVIEWS__;
  const role = new URLSearchParams(location.search).get('role');
  const ids = Object.hasOwn(orders, role) ? orders[role] : orders.default;
  const variant = matchMedia('(max-width: 760px)').matches ? 1 : 0;
  // A full row of desktop covers can outweigh the application itself. Allow
  // the mobile set up front, but keep large transfers off the script's path.
  const appReady = new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
  let remaining = 64 * 1024;
  for (const id of ids) {
    for (const pair of covers[id]) {
      const [path, bytes] = pair[variant];
      const early = bytes <= remaining;
      if (early) remaining -= bytes;
      window.__portfolioPreload(path, 'low', early ? null : appReady);
    }
  }
})();
