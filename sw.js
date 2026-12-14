/**
 * TRENDS FOR SALE (TFS) - SERVICE WORKER (PWA Offline Engine)
 * Cache Version: tfs-cache-v1.0
 * 
 * Provides:
 * 1. Complete offline availability for hardware tools, studios, and converters.
 * 2. Instant load times via Cache-First & Stale-While-Revalidate strategies.
 * 3. Graceful offline fallback for dynamic PHP endpoints.
 * 4. Automatic cache cleanup on version updates.
 */

const CACHE_NAME = 'tfs-cache-v1.4';

// Essential static resources pre-cached upon Service Worker installation
const PRECACHE_ASSETS = [
  // App Shell & Manifest
  './',
  './index.html',
  './manifest.json',
  './common_artifacts/icons/icon-192.png',
  './common_artifacts/icons/icon-512.png',
  './common_artifacts/icons/tfs_icon.svg',

  // Common Design System & Engines
  './common_css/design_system.css',
  './common_css/navbar.css',
  './common_js/tfs_components.js',
  './common_js/navbar.js',
  './common_js/auth.js',
  './common_js/clarity.js',

  // Landing & Central Hub
  './home/home_page.html',
  './home/home_page.css',
  './home/home_page.js',
  './tools/tools_home.html',
  './tools/tools_dashboard.css',

  // Embedded & Hardware Analyzers
  './serial_term/serial_term.html',
  './serial_term/serial_term_script.js',
  './serial_term/serial_term_style.css',
  './can_analysis/can_analyzer.html',
  './can_analysis/can_analyzer.js',
  './can_analysis/can_analyzer.css',

  // Calculators & Converters
  './convertors/convertors_home_page.html',
  './convertors/convertors.js',
  './convertors/convertors.css',

  // Client-Side Studios
  './pdf_tools/pdf_studio.html',
  './pdf_tools/pdf_studio.js',
  './pdf_tools/pdf_studio.css',
  './image_tools/image_studio.html',
  './image_tools/image_studio.js',
  './image_tools/image_studio.css',

  // Hardware Store
  './shop/shop_home_page.html',
  './shop/shop_home_page.js',
  './shop/shop_home_page.css',

  // Editorial & Content
  './blog/blog_home_page.html',
  './blog/blog_posts_data.js',
  './blog/blog_home_page.js',
  './blog/blog_home_page.css',
  './about/about_page.html',
  './about/about_page.css',
  './contact/contact_home_page.html',
  './contact/contact_home_page.js',
  './contact/contact_home_page.css'
];

// 1. Install Event: Pre-cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Add all core assets; continue even if an optional file fails
      return Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.debug(`[TFS ServiceWorker] Pre-cache skipped: ${url}`, err);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// 2. Activate Event: Clean up outdated caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('tfs-cache-') && name !== CACHE_NAME)
          .map((name) => {
            console.log(`[TFS ServiceWorker] Removing outdated cache: ${name}`);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Fetch Event: Intelligent Caching Strategies
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle GET requests; pass POST/PUT directly to network
  if (req.method !== 'GET') {
    // If offline and attempting dynamic POST (e.g. contact or login), return friendly JSON
    if (url.pathname.includes('contact_handler.php')) {
      event.respondWith(
        fetch(req).catch(() => {
          return new Response(
            JSON.stringify({
              success: false,
              offline: true,
              message: "You are currently offline. Hardware tools and studios work locally, but contact inquiries require an active internet connection."
            }),
            { headers: { 'Content-Type': 'application/json; charset=utf-8' } }
          );
        })
      );
    }
    return;
  }

  // Network-First for dynamic auth check endpoints
  if (url.pathname.includes('/common_php/')) {
    event.respondWith(
      fetch(req).catch(() => {
        return new Response(
          JSON.stringify({ authenticated: false, offline: true }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      })
    );
    return;
  }

  // Stale-While-Revalidate Strategy for all static assets (HTML, CSS, JS, images, fonts)
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(req);

      // Fetch fresh version in background to keep cache up to date
      const fetchPromise = fetch(req).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          cache.put(req, networkResponse.clone());
        }
        return networkResponse;
      }).catch(() => {
        // Network failed (offline)
        return cachedResponse;
      });

      // Return cached asset immediately if available, otherwise wait for network
      return cachedResponse || fetchPromise;
    }).catch(async () => {
      // Offline fallback for navigation requests
      if (req.mode === 'navigate') {
        const cache = await caches.open(CACHE_NAME);
        return cache.match('./home/home_page.html') || cache.match('./tools/tools_home.html');
      }
    })
  );
});

