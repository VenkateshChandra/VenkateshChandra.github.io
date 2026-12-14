/**
 * ===================================================================
 * TRENDS FOR SALE (TFS) - GLOBAL COMPONENTS & NAVBAR CONTROLLER
 * ===================================================================
 * Provides single-source-of-truth injection for:
 *   1. Global Header & Navigation Bar (with Tools dropdown & theme switcher)
 *   2. Mobile Drawer & Backdrop Navigation
 *   3. Global Site Footer
 * 
 * Usage in any HTML page:
 *   <div id="tfs-navbar" data-active="tools"></div>
 *   ... page content ...
 *   <div id="tfs-footer"></div>
 * 
 *   <script src="../common_js/tfs_components.js"></script>
 */

(function () {
  'use strict';

  // Determine root path (e.g., '../' for subfolders, './' for root)
  function getProjectRoot() {
    const mount = document.getElementById('tfs-navbar') || document.querySelector('tfs-navbar');
    if (mount && mount.hasAttribute('data-root')) {
      return mount.getAttribute('data-root');
    }
    const scripts = document.getElementsByTagName('script');
    for (let i = scripts.length - 1; i >= 0; i--) {
      const src = scripts[i].getAttribute('src') || '';
      if (src.includes('tfs_components.js') || src.includes('navbar.js')) {
        const idx = src.indexOf('common_js');
        if (idx !== -1) {
          return src.substring(0, idx) || './';
        }
      }
    }
    return '../';
  }

  // Determine which nav link should have the 'active' highlight class
  function getActiveNav() {
    const mount = document.getElementById('tfs-navbar') || document.querySelector('tfs-navbar');
    if (mount && mount.hasAttribute('data-active')) {
      return mount.getAttribute('data-active').toLowerCase();
    }
    const path = (window.location.pathname || '').toLowerCase();
    if (path.includes('/about/')) return 'about';
    if (path.includes('/contact/')) return 'contact';
    if (path.includes('/blog/')) return 'blog';
    if (path.includes('/shop/')) return 'shop';
    if (path.includes('/tools/') || path.includes('/convertors/') || path.includes('/pdf_tools/') ||
      path.includes('/image_tools/') || path.includes('/serial_term/') || path.includes('/can_analysis/')) {
      return 'tools';
    }
    if (path.includes('/home/') || path.endsWith('/') || path.endsWith('/index.html')) {
      return 'home';
    }
    return '';
  }

  // Render the Master Navigation Bar & Mobile Drawer
  function renderNavbar() {
    const mount = document.getElementById('tfs-navbar') || document.querySelector('tfs-navbar');
    if (!mount) return;

    const root = getProjectRoot();
    const active = getActiveNav();

    const isHome = active === 'home' ? ' active' : '';
    const isAbout = active === 'about' ? ' active' : '';
    const isContact = active === 'contact' ? ' active' : '';
    const isBlog = active === 'blog' ? ' active' : '';
    const isShop = active === 'shop' ? ' active' : '';
    const isTools = active === 'tools' ? ' active' : '';

    const navbarHtml = `
    <header class="site-header">
      <div class="header-container">
        <!-- Site Logo & Brand -->
        <a href="${root}home/home_page.html" class="site-branding" title="Trends For Sale - Beyond The Trends">
          <div class="brand-logo-wrap">
            <svg viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div class="brand-text-wrap">
            <span class="site-title">
              <span class="brand-full">Trends For Sale</span>
              <span class="brand-abbr">TFS</span>
            </span>
            <span class="site-tagline">Beyond The Trends, Into Your Hands</span>
          </div>
        </a>

        <!-- Desktop Navigation Links -->
        <nav class="main-navigation">
          <ul class="nav-links">
            <li class="nav-item">
              <a href="${root}home/home_page.html" class="nav-link${isHome}">Home</a>
            </li>
            <li class="nav-item">
              <a href="${root}about/about_page.html" class="nav-link${isAbout}">About</a>
            </li>
            <li class="nav-item">
              <a href="${root}contact/contact_home_page.html" class="nav-link${isContact}">Contact</a>
            </li>
            <li class="nav-item">
              <a href="${root}blog/blog_home_page.html" class="nav-link${isBlog}">Blog</a>
            </li>
            <li class="nav-item">
              <a href="${root}shop/shop_home_page.html" class="nav-link${isShop}">Shop</a>
            </li>
            <!-- Tools Dropdown (Positioned at rightmost side) -->
            <li class="nav-item has-dropdown">
              <a href="${root}tools/tools_home.html" class="nav-link${isTools}">
                Tools
                <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </a>
              <div class="dropdown-menu">
                <div class="dropdown-grid">
                  <!-- Hardware & Analyzers Column -->
                  <div class="dropdown-col">
                    <span class="dropdown-col-title">Hardware & Analyzers</span>
                    <a href="${root}serial_term/serial_term.html" class="dropdown-card">
                      <div class="dropdown-card-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                          <line x1="8" y1="21" x2="16" y2="21"/>
                          <line x1="12" y1="17" x2="12" y2="21"/>
                        </svg>
                      </div>
                      <div class="dropdown-card-info">
                        <h4>Serial Terminal <span class="badge badge-live">Live</span></h4>
                        <p>Web Serial USB & COM monitor</p>
                      </div>
                    </a>
                    <a href="${root}can_analysis/can_analyzer.html" class="dropdown-card">
                      <div class="dropdown-card-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                        </svg>
                      </div>
                      <div class="dropdown-card-info">
                        <h4>CAN Bus Analyzer <span class="badge badge-live">Live</span></h4>
                        <p>Vector vxlapi & SLCAN diagnostic tool</p>
                      </div>
                    </a>
                    <a href="${root}common_pages/coming_soon.html" class="dropdown-card">
                      <div class="dropdown-card-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="9"/>
                          <path d="M12 7v5l3 3"/>
                        </svg>
                      </div>
                      <div class="dropdown-card-info">
                        <h4>I2C & SPI Tools</h4>
                        <p>Bus packet capture & analyzer</p>
                      </div>
                    </a>
                  </div>

                  <!-- Calculators & Utilities Column -->
                  <div class="dropdown-col">
                    <span class="dropdown-col-title">Calculators & Utilities</span>
                    <a href="${root}convertors/convertors_home_page.html" class="dropdown-card">
                      <div class="dropdown-card-icon" style="background: rgba(168, 85, 247, 0.12); color: var(--accent-purple);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M4 17l6-6-6-6M12 19h8"/>
                        </svg>
                      </div>
                      <div class="dropdown-card-info">
                        <h4>Unit & Data Converters <span class="badge badge-live">Live</span></h4>
                        <p>Fuel, IEEE-754, Radix, Pressure</p>
                      </div>
                    </a>
                    <a href="${root}pdf_tools/pdf_studio.html" class="dropdown-card">
                      <div class="dropdown-card-icon" style="background: rgba(239, 68, 68, 0.12); color: #f87171;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                          <polyline points="14 2 14 8 20 8"/>
                          <line x1="16" y1="13" x2="8" y2="13"/>
                          <line x1="16" y1="17" x2="8" y2="17"/>
                        </svg>
                      </div>
                      <div class="dropdown-card-info">
                        <h4>PDF Document Studio <span class="badge badge-live">Live</span></h4>
                        <p>Merge, split, rotate & watermark</p>
                      </div>
                    </a>
                    <a href="${root}image_tools/image_studio.html" class="dropdown-card">
                      <div class="dropdown-card-icon" style="background: rgba(16, 185, 129, 0.12); color: var(--accent-emerald);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
                        </svg>
                      </div>
                      <div class="dropdown-card-info">
                        <h4>Image & Asset Studio <span class="badge badge-live">Live</span></h4>
                        <p>WebP transcoder & OLED/TFT C-arrays</p>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </nav>

        <!-- Header Actions: Theme Toggle, Network Status, PWA, Login & Hamburger -->
        <div class="header-actions">
          <!-- Network Status Indicator -->
          <div id="tfs-network-pill" class="network-pill online" title="Status: Online (Hardware tools work offline)">
            <span class="network-dot"></span>
            <span class="network-label">Online</span>
          </div>

          <!-- PWA Native Install Button -->
          <button id="pwa-install-btn" class="pwa-install-btn" style="display: none;" title="Install TFS Desktop App" aria-label="Install App">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
            <span>Install App</span>
          </button>

          <button id="theme-toggle-btn" class="theme-toggle-btn" title="Toggle Theme" aria-label="Toggle theme">
            <span id="theme-icon-slot">
              <svg viewBox="0 0 24 24">
                <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/>
              </svg>
            </span>
          </button>

          <div id="navbar-auth-slot" class="navbar-profile-slot">
            <button id="profile-drawer-btn" class="profile-trigger-btn" aria-label="Open User Account Drawer" title="Account & Profile">
              <span class="profile-avatar-thumb" id="navbar-avatar-container">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <span class="profile-status-indicator guest" id="navbar-status-dot"></span>
            </button>
          </div>

          <button id="hamburger-btn" class="hamburger-btn" aria-label="Toggle Navigation">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>

    <!-- User Profile Slider Drawer & Backdrop -->
    <div id="tfs-profile-backdrop" class="profile-slider-backdrop"></div>
    <aside id="tfs-profile-slider" class="profile-slider-drawer" aria-label="User Account Panel">
      <div class="profile-slider-header">
        <div class="profile-slider-topbar">
          <span class="slider-title-label">User Account</span>
          <button id="close-profile-slider-btn" class="profile-slider-close" aria-label="Close Profile Panel">&times;</button>
        </div>
        <div class="profile-slider-hero" id="profile-slider-hero">
          <div class="slider-avatar-wrap">
            <div class="slider-avatar-large" id="slider-avatar-large">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <span class="slider-online-dot guest" id="slider-online-dot"></span>
          </div>
          <div class="slider-user-details">
            <h3 class="slider-display-name" id="slider-display-name">Guest Explorer</h3>
            <p class="slider-email-tag" id="slider-email-tag">Sign in for cloud sync & tools</p>
            <span class="slider-role-badge guest" id="slider-role-badge">Guest Session</span>
          </div>
        </div>
      </div>

      <div class="profile-slider-body" id="profile-slider-body">
        <!-- Rendered dynamically -->
      </div>

      <div class="profile-slider-footer" id="profile-slider-footer">
        <div class="slider-system-tag">Trends For Sale &bull; Hardware Studio</div>
      </div>
    </aside>

    <!-- Mobile Navigation Backdrop & Drawer -->
    <div id="mobile-backdrop" class="mobile-nav-backdrop"></div>
    <div id="mobile-drawer" class="mobile-nav-drawer">
      <div class="mobile-drawer-header">
        <span class="site-title">Trends For Sale</span>
      </div>
      <ul class="mobile-links">
        <li><a href="${root}home/home_page.html" class="mobile-link${isHome}">Home</a></li>
        <li><a href="${root}about/about_page.html" class="mobile-link${isAbout}">About</a></li>
        <li><a href="${root}contact/contact_home_page.html" class="mobile-link${isContact}">Contact</a></li>
        <li><a href="${root}blog/blog_home_page.html" class="mobile-link${isBlog}">Blog</a></li>
        <li><a href="${root}shop/shop_home_page.html" class="mobile-link${isShop}">Shop</a></li>
        <li style="margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border-subtle);">
          <strong style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Engineering Tools</strong>
        </li>
        <li><a href="${root}tools/tools_home.html" class="mobile-link${isTools}">🛠️ All Tools Hub</a></li>
        <li><a href="${root}serial_term/serial_term.html" class="mobile-link">🚀 Serial Terminal</a></li>
        <li><a href="${root}can_analysis/can_analyzer.html" class="mobile-link">⚡ CAN Bus Analyzer</a></li>
        <li><a href="${root}convertors/convertors_home_page.html" class="mobile-link">🔄 Unit & Radix Converters</a></li>
        <li><a href="${root}pdf_tools/pdf_studio.html" class="mobile-link">📄 PDF Document Studio</a></li>
        <li><a href="${root}image_tools/image_studio.html" class="mobile-link">🖼️ Image & Asset Studio</a></li>
        <li style="margin-top: 12px;">
          <a href="${root}login/login.html" class="mobile-link">🔐 Login / Account</a>
        </li>
        <li id="mobile-pwa-install-item" style="display: none; margin-top: 6px;">
          <a href="#" id="mobile-pwa-install-btn" class="mobile-link" style="color: var(--accent-cyan); font-weight: 700;">
            📥 Install TFS Desktop App
          </a>
        </li>
      </ul>
    </div>
    `;

    mount.innerHTML = navbarHtml;
  }

  // Render the Master Site Footer
  function renderFooter() {
    const mount = document.getElementById('tfs-footer') || document.querySelector('tfs-footer');
    if (!mount) return;

    const root = getProjectRoot();

    const footerHtml = `
    <footer class="site-footer">
      <div class="footer-container">
        <div class="footer-top">
          <div class="footer-brand">
            <span class="site-title">Trends For Sale</span>
            <p class="footer-tagline">Beyond The Trends, Into Your Hands &mdash; High-performance embedded utilities & engineering tools.</p>
          </div>
          <div class="footer-col">
            <h4>Hardware Tools</h4>
            <ul>
              <li><a href="${root}serial_term/serial_term.html">Serial Terminal</a></li>
              <li><a href="${root}can_analysis/can_analyzer.html">CAN Bus Analyzer</a></li>
              <li><a href="${root}shop/shop_home_page.html">TFS Hardware Store</a></li>
              <li><a href="${root}common_pages/coming_soon.html">I2C & SPI Tools</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Utilities & Suites</h4>
            <ul>
              <li><a href="${root}convertors/convertors_home_page.html">Unit & Data Converters</a></li>
              <li><a href="${root}pdf_tools/pdf_studio.html">PDF Document Studio</a></li>
              <li><a href="${root}image_tools/image_studio.html">Image & Asset Studio</a></li>
              <li><a href="${root}blog/blog_home_page.html">Engineering Blog</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Account & Support</h4>
            <ul>
              <li><a href="${root}login/login.html">Member Login</a></li>
              <li><a href="${root}registration/register.html">Create Account</a></li>
              <li><a href="${root}contact/contact_home_page.html">Support & Feedback</a></li>
              <li><a href="${root}about/about_page.html">About TFS & Team</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} Trends For Sale (TFS). All rights reserved.</p>
          <div class="footer-badges">
            <span class="badge">Web Serial API</span>
            <span class="badge">100% In-Browser Privacy</span>
            <span class="badge">Hardware Tested</span>
          </div>
        </div>
      </div>
    </footer>
    `;

    mount.innerHTML = footerHtml;
  }

  // Theme Controller
  function initTheme() {
    const savedTheme = localStorage.getItem('tfs_theme') || 'dark';
    applyTheme(savedTheme);

    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      // Clone to remove any pre-existing listeners
      const freshBtn = toggleBtn.cloneNode(true);
      toggleBtn.parentNode.replaceChild(freshBtn, toggleBtn);

      freshBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tfs_theme', theme);

    if (theme === 'dark') {
      document.body.classList.remove('light-mode');
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
      document.body.classList.add('light-mode');
    }

    const iconWrap = document.getElementById('theme-icon-slot');
    if (iconWrap) {
      if (theme === 'dark') {
        iconWrap.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>`;
      } else {
        iconWrap.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/></svg>`;
      }
    }
  }

  // Mobile Navigation Drawer Controller
  function initMobileNav() {
    const hamburger = document.getElementById('hamburger-btn');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-backdrop');

    if (!hamburger || !drawer) return;

    function toggleMenu(open) {
      hamburger.classList.toggle('open', open);
      drawer.classList.toggle('open', open);
      if (backdrop) backdrop.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }

    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = drawer.classList.contains('open');
      toggleMenu(!isOpen);
    });

    if (backdrop) {
      backdrop.addEventListener('click', () => toggleMenu(false));
    }

    // Close when clicking on any mobile link
    const mobileLinks = drawer.querySelectorAll('.mobile-link');
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => toggleMenu(false));
    });
  }

  // Profile Slider Drawer & Account Controller
  function initProfileSlider() {
    const root = getProjectRoot();
    const triggerBtn = document.getElementById('profile-drawer-btn');
    const slider = document.getElementById('tfs-profile-slider');
    const backdrop = document.getElementById('tfs-profile-backdrop');
    const closeBtn = document.getElementById('close-profile-slider-btn');
    const hamburger = document.getElementById('hamburger-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileBackdrop = document.getElementById('mobile-backdrop');

    if (!slider || !triggerBtn) return;

    function toggleSlider(open) {
      if (open && mobileDrawer && mobileDrawer.classList.contains('open')) {
        mobileDrawer.classList.remove('open');
        if (hamburger) hamburger.classList.remove('open');
        if (mobileBackdrop) mobileBackdrop.classList.remove('open');
      }

      slider.classList.toggle('open', open);
      if (backdrop) backdrop.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }

    triggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = slider.classList.contains('open');
      toggleSlider(!isOpen);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => toggleSlider(false));
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => toggleSlider(false));
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && slider.classList.contains('open')) {
        toggleSlider(false);
      }
    });

    // Render session-aware profile slider contents
    function renderProfileSliderContent(sessionData) {
      const avatarContainer = document.getElementById('navbar-avatar-container');
      const statusDot = document.getElementById('navbar-status-dot');
      const sliderAvatar = document.getElementById('slider-avatar-large');
      const sliderDot = document.getElementById('slider-online-dot');
      const displayName = document.getElementById('slider-display-name');
      const emailTag = document.getElementById('slider-email-tag');
      const roleBadge = document.getElementById('slider-role-badge');
      const sliderBody = document.getElementById('profile-slider-body');
      const sliderFooter = document.getElementById('profile-slider-footer');

      const isAuthenticated = sessionData && sessionData.authenticated && sessionData.user;

      if (isAuthenticated) {
        const username = sessionData.user;
        const hasAvatar = !!sessionData.profile_picture;
        const avatarSrc = hasAvatar ? `${root}uploads/avatars/${sessionData.profile_picture}` : '';
        const initial = (username.charAt(0) || 'U').toUpperCase();

        // Navbar Trigger Thumbnail
        if (avatarContainer) {
          if (hasAvatar) {
            avatarContainer.innerHTML = `<img src="${avatarSrc}" alt="${username}" onerror="this.onerror=null;this.parentElement.innerHTML='<span class=\\'profile-avatar-initial-sm\\'>${initial}</span>';">`;
          } else {
            avatarContainer.innerHTML = `<span class="profile-avatar-initial-sm">${initial}</span>`;
          }
        }
        if (statusDot) {
          statusDot.className = 'profile-status-indicator';
        }

        // Slider Hero
        if (sliderAvatar) {
          if (hasAvatar) {
            sliderAvatar.innerHTML = `<img src="${avatarSrc}" alt="${username}" onerror="this.onerror=null;this.parentElement.innerHTML='<span class=\\'slider-avatar-initial-lg\\'>${initial}</span>';">`;
          } else {
            sliderAvatar.innerHTML = `<span class="slider-avatar-initial-lg">${initial}</span>`;
          }
        }
        if (sliderDot) {
          sliderDot.className = 'slider-online-dot';
        }
        if (displayName) {
          displayName.textContent = username;
        }
        if (emailTag) {
          emailTag.textContent = sessionData.email || `@${username}`;
        }
        if (roleBadge) {
          roleBadge.className = 'slider-role-badge';
          roleBadge.innerHTML = `<span>●</span> Verified Engineer`;
        }

        // Slider Body Navigation
        if (sliderBody) {
          sliderBody.innerHTML = `
            <div class="profile-nav-group">
              <span class="profile-group-label">Account & Security</span>
              <a href="${root}user_pages/profile.html" class="profile-nav-item highlight">
                <div class="profile-nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">Edit Profile & Avatar</div>
                  <div class="profile-nav-desc">Update photo, username & passwords</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
            </div>

            <div class="profile-nav-group">
              <span class="profile-group-label">Engineering Hub</span>
              <a href="${root}tools/tools_home.html" class="profile-nav-item">
                <div class="profile-nav-icon">🛠️</div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">All Engineering Tools</div>
                  <div class="profile-nav-desc">Hardware analyzers & utilities</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
              <a href="${root}serial_term/serial_term.html" class="profile-nav-item">
                <div class="profile-nav-icon">🚀</div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">Web Serial Terminal</div>
                  <div class="profile-nav-desc">Baud rates up to 2M & macro logger</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
              <a href="${root}can_analysis/can_analyzer.html" class="profile-nav-item">
                <div class="profile-nav-icon">⚡</div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">CAN Bus Analyzer</div>
                  <div class="profile-nav-desc">DBC decoding & live frame stream</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
              <a href="${root}shop/shop_home_page.html" class="profile-nav-item">
                <div class="profile-nav-icon">🛒</div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">TFS Hardware Store</div>
                  <div class="profile-nav-desc">Custom logic probes & adapters</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
            </div>
          `;
        }

        // Slider Footer with Logout
        if (sliderFooter) {
          sliderFooter.innerHTML = `
            <button id="slider-logout-action-btn" class="slider-logout-btn" title="Sign out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              <span>Sign Out</span>
            </button>
            <div class="slider-system-tag">TFS Studio &bull; Protected Session</div>
          `;

          const logoutBtn = document.getElementById('slider-logout-action-btn');
          if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
              logoutBtn.disabled = true;
              logoutBtn.innerHTML = `<span>Signing out...</span>`;
              try {
                await fetch(`${root}common_php/logout.php`, { credentials: 'same-origin' });
              } catch (e) {
                // Ignore network error
              }
              window.location.reload();
            });
          }
        }
      } else {
        // Guest mode
        if (avatarContainer) {
          avatarContainer.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          `;
        }
        if (statusDot) {
          statusDot.className = 'profile-status-indicator guest';
        }
        if (sliderAvatar) {
          sliderAvatar.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          `;
        }
        if (sliderDot) {
          sliderDot.className = 'slider-online-dot guest';
        }
        if (displayName) {
          displayName.textContent = 'Guest Explorer';
        }
        if (emailTag) {
          emailTag.textContent = 'Sign in for cloud sync & tools';
        }
        if (roleBadge) {
          roleBadge.className = 'slider-role-badge guest';
          roleBadge.innerHTML = `Guest Session`;
        }

        if (sliderBody) {
          sliderBody.innerHTML = `
            <div class="profile-guest-card">
              <p class="profile-guest-notice">Sign in to save your terminal macros, sync CAN configurations, order custom hardware, and manage your engineer profile.</p>
              <a href="${root}login/login.html" class="slider-btn-primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                <span>Sign In to Account</span>
              </a>
              <a href="${root}registration/register.html" class="slider-btn-secondary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                <span>Create New Account</span>
              </a>
              <a href="${root}login/forgot_login.html" class="slider-link-subtle">
                Forgot your password or username?
              </a>
            </div>

            <div class="profile-nav-group" style="margin-top: 14px;">
              <span class="profile-group-label">Quick Links</span>
              <a href="${root}tools/tools_home.html" class="profile-nav-item">
                <div class="profile-nav-icon">🛠️</div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">Hardware Tools Hub</div>
                  <div class="profile-nav-desc">Open in-browser engineering tools</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
              <a href="${root}shop/shop_home_page.html" class="profile-nav-item">
                <div class="profile-nav-icon">🛒</div>
                <div class="profile-nav-text">
                  <div class="profile-nav-title">Custom Hardware Store</div>
                  <div class="profile-nav-desc">Embedded test & automation modules</div>
                </div>
                <span class="profile-nav-arrow">&rsaquo;</span>
              </a>
            </div>
          `;
        }

        if (sliderFooter) {
          sliderFooter.innerHTML = `<div class="slider-system-tag">Trends For Sale &bull; Hardware Studio</div>`;
        }
      }
    }

    // Expose for external callers (e.g. auth.js)
    window.TFS = window.TFS || {};
    window.TFS.renderProfileSlider = renderProfileSliderContent;
    window.TFS.toggleProfileSlider = toggleSlider;

    // Check existing or fetch session
    if (window.TFS_SESSION_DATA) {
      renderProfileSliderContent(window.TFS_SESSION_DATA);
    } else {
      fetch(`${root}common_php/auth_check.php`, { credentials: 'same-origin' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            window.TFS_SESSION_DATA = data;
            renderProfileSliderContent(data);
          } else {
            renderProfileSliderContent(null);
          }
        })
        .catch(() => {
          renderProfileSliderContent(null);
        });
    }
  }

  // PWA Manifest & Service Worker Registration Engine
  function initPWA() {
    const root = getProjectRoot();

    // Dynamically ensure manifest is linked in <head>
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = `${root}manifest.json`;
      document.head.appendChild(link);
    }

    // Mobile & Web App Capabilities
    const metaTags = [
      { name: 'theme-color', content: '#090d16' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { name: 'apple-mobile-web-app-title', content: 'TFS Studio' },
      { name: 'application-name', content: 'TFS Studio' }
    ];

    metaTags.forEach(({ name, content }) => {
      if (!document.querySelector(`meta[name="${name}"]`)) {
        const meta = document.createElement('meta');
        meta.name = name;
        meta.content = content;
        document.head.appendChild(meta);
      }
    });

    // Touch Icon for iOS Homescreen
    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      const appleIcon = document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      appleIcon.href = `${root}common_artifacts/icons/icon-192.png`;
      document.head.appendChild(appleIcon);
    }

    // Register PWA Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(`${root}sw.js`, { scope: `${root}` })
          .then((reg) => {
            console.debug('[TFS PWA] Service Worker registered with scope:', reg.scope);
          })
          .catch((err) => {
            console.debug('[TFS PWA] Service Worker registration note:', err);
          });
      });
    }
  }

  // Network Status Monitor & Native PWA Install Prompt Controller
  function initNetworkAndInstall() {
    const netPill = document.getElementById('tfs-network-pill');
    const netLabel = netPill ? netPill.querySelector('.network-label') : null;

    function updateNetworkStatus() {
      if (!netPill) return;
      const isOnline = navigator.onLine;
      if (isOnline) {
        netPill.className = 'network-pill online';
        netPill.title = 'Status: Online (Hardware tools work offline)';
        if (netLabel) netLabel.textContent = 'Online';
      } else {
        netPill.className = 'network-pill offline';
        netPill.title = 'Status: Offline (Local hardware engines & tools active)';
        if (netLabel) netLabel.textContent = 'Offline';
      }
    }

    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);
    updateNetworkStatus();

    // Native PWA Deferred Install Prompt
    let deferredPrompt = null;
    const installBtn = document.getElementById('pwa-install-btn');
    const mobileInstallItem = document.getElementById('mobile-pwa-install-item');
    const mobileInstallBtn = document.getElementById('mobile-pwa-install-btn');

    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent automatic browser banner
      e.preventDefault();
      deferredPrompt = e;

      // Show install buttons
      if (installBtn) installBtn.style.display = 'inline-flex';
      if (mobileInstallItem) mobileInstallItem.style.display = 'block';
    });

    async function triggerInstall(e) {
      if (e) e.preventDefault();
      if (!deferredPrompt) return;

      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult && choiceResult.outcome === 'accepted') {
        console.log('[TFS PWA] User accepted the installation');
      }
      deferredPrompt = null;
      if (installBtn) installBtn.style.display = 'none';
      if (mobileInstallItem) mobileInstallItem.style.display = 'none';
    }

    if (installBtn) installBtn.addEventListener('click', triggerInstall);
    if (mobileInstallBtn) mobileInstallBtn.addEventListener('click', triggerInstall);

    window.addEventListener('appinstalled', () => {
      console.log('[TFS PWA] Trends For Sale Studio successfully installed!');
      deferredPrompt = null;
      if (installBtn) installBtn.style.display = 'none';
      if (mobileInstallItem) mobileInstallItem.style.display = 'none';
    });
  }

  // Microsoft Clarity Analytics Engine
  function initClarity() {
    if (window.clarity) return;
    const root = getProjectRoot();
    if (!document.querySelector('script[src*="clarity"]')) {
      const script = document.createElement('script');
      script.src = `${root}common_js/clarity.js`;
      script.async = true;
      document.head.appendChild(script);
    }
  }

  // Bootstrapping
  function init() {
    renderNavbar();
    renderFooter();
    initTheme();
    initMobileNav();
    initProfileSlider();
    initPWA();
    initNetworkAndInstall();
    initClarity();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose global API for dynamic programmatic re-render
  window.TFS = window.TFS || {};
  window.TFS.renderNavbar = renderNavbar;
  window.TFS.renderFooter = renderFooter;
  window.TFS.applyTheme = applyTheme;
})();
