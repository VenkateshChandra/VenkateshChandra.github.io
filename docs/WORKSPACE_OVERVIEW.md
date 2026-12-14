# Workspace Overview & Developer Runbook

This document serves as the "Know the Workspace" guide for **Trends For Sale (TFS)**. It details the directory taxonomy, tech stack, environment runtime configurations, and standard development conventions.

---

## 1. Directory Structure & Taxonomy

The codebase is structured into self-contained functional modules with centralized common assets:

```text
trendsforsale.com/
├── .htaccess                     # Apache server rewrite rules, security headers & caching
├── index.html                    # Root landing redirector to /home/home_page.html
│
├── common_css/                   # Global style foundation & theme tokens
│   ├── design_system.css         # CSS Custom Properties (colors, spacing, glassmorphism, typography)
│   ├── navbar.css                # Global header, isolated mega-dropdown, and mobile drawer styles
│   └── header_and_nav.css        # Legacy navbar stylesheet (preserved for backwards-compatibility)
│
├── common_js/                    # Global client-side engines & modules
│   ├── tfs_components.js         # Single-source component injector (header, mega-menu, footer, drawer)
│   ├── auth.js                   # Client session verifier, CSRF token fetcher & login/logout state UI
│   ├── navbar.js                 # Standalone navbar controller & theme toggle engine
│   └── libs/                     # Third-party zero-install libraries (e.g. pdf-lib.min.js)
│
├── common_php/                   # Centralized backend & security services
│   ├── db.php                    # PDO/MySQLi connection pool with fallback error logging
│   ├── session.php               # Hardened cookie session manager (PHP 7.2 & 7.3+ compatible)
│   ├── rate_limiter.php          # Session-based sliding window rate limiter against brute-force
│   ├── auth_check.php            # JSON API endpoint returning session status & CSRF token
│   └── logout.php                # Secure session destruction endpoint
│
├── common_data/                  # Storage folder for log files and file-based archives
│   └── contact_inquiries.log     # Fallback append-only log for contact inquiries
│
├── home/                         # Landing & Homepage module
│   ├── home_page.html            # Main site entry page (hero, tool showcase, feature highlights)
│   ├── home_page.css             # Homepage layout & animation styles
│   └── home_page.js              # Interactive animations & dashboard cards
│
├── tools/                        # Central Tools Hub
│   ├── tools_home.html           # Comprehensive catalog of all hardware & software utilities
│   └── tools_dashboard.css       # Category filter cards & status indicators
│
├── serial_term/                  # Web Serial USB-UART Terminal Tool
│   ├── serial_term.html          # Web Serial interface for COM/TTY devices
│   ├── serial_term_script.js     # Web Serial API connection, baud settings, buffer parsing
│   └── serial_term_style.css     # Terminal monitor UI & control bar
│
├── can_analysis/                 # CAN Bus Packet Analyzer
│   ├── can_analyzer.html         # Interactive trace analyzer for Vector VN & SLCAN formats
│   ├── can_analyzer.js           # Frame filtering, bitmask decoding & throughput metrics
│   └── can_analyzer.css          # Oscilloscope-style trace grid & status telemetry
│
├── convertors/                   # Engineering & Radix Calculators
│   ├── convertors_home_page.html # IEEE-754, fuel consumption, radix base, and pressure converters
│   ├── convertors.js             # High-precision client-side mathematical conversion engines
│   └── convertors.css            # Live calculator input blocks & unit selectors
│
├── pdf_tools/                    # Client-Side PDF Document Studio
│   ├── pdf_studio.html           # In-browser PDF operations (Merge, Split, Rotate, Watermark)
│   ├── pdf_studio.js             # Client-side manipulation engine powered by pdf-lib
│   └── pdf_studio.css            # Drag-and-drop page tile layout & visualizer
│
├── image_tools/                  # Image Transcoder & Embedded C-Array Studio
│   ├── image_studio.html         # WebP converter and OLED/TFT microcontroller asset generator
│   ├── image_studio.js           # Canvas pixel extraction, 1-bit monochrome & RGB565 packing
│   └── image_studio.css          # Dual preview canvas & byte-array code copy pane
│
├── blog/                         # Technical Articles & Release Notes
│   ├── blog_home_page.html       # Engineering blog index with tag filtering
│   ├── blog_posts_data.js        # Structured data for blog posts (specs, hardware setups, guides)
│   ├── blog_home_page.js         # Dynamic search, category filtering & card renderer
│   └── blog_home_page.css        # Editorial reading layout & code blocks
│
├── about/                        # Platform Story, Architecture & Team
│   ├── about_page.html           # Mission statement, engineering lead & QA verification credentials
│   └── about_page.css            # Team profile cards & timeline layout
│
├── contact/                      # Contact, Bug Reporting & Protocol Requests
│   ├── contact_home_page.html    # Direct communication portal with inquiry topic router
│   ├── contact_home_page.js      # AJAX controller with spinner state & dynamic alert boxes
│   ├── contact_handler.php       # Rate-limited backend with CSRF checks & database persistence
│   └── contact_home_page.css     # Form design & direct channel cards
│
├── login/ & registration/        # User Account & Authentication
│   ├── login.html / register.html# User authentication forms
│   ├── login.php / register.php  # Secure bcrypt password hashing, prepared SQL queries
│   └── forgot_login.html         # Password recovery workflow
│
├── shop/                         # Hardware Shields & Pre-flashed Kits (Coming Soon)
└── docs/                         # System documentation, PRD, architecture, and test suites
```

---

## 2. Technology Stack & Runtime Specifications

### Frontend
* **HTML5**: Semantic tags (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`).
* **CSS3**: Native CSS Custom Properties (Theme tokens), CSS Grid, Flexbox, backdrop-filter glassmorphism, responsive media queries.
* **JavaScript**: Modern ES6+ with zero heavy framework overhead (no React/Vue/Angular build step required).
* **Browser Standard APIs**:
  * **Web Serial API**: Native hardware UART communication directly in Chromium browsers (Chrome, Edge, Opera).
  * **Canvas 2D API**: Image transcoding, bitmap scaling, and byte extraction for embedded C-arrays.
  * **FileReader & Blob APIs**: In-memory, client-side PDF and image processing without uploading sensitive files to a server.

### Backend & Server
* **PHP Engine**: Compatible with PHP 7.2 up to PHP 8.3+.
* **Web Server**: Apache 2.4+ with `mod_rewrite`, `mod_headers`, and `mod_mime`.
* **Database**: MySQL 5.7+ or MariaDB 10.4+ with default `utf8mb4` charset and `utf8mb4_unicode_ci` collation.
* **Security Layer**: Timing-safe CSRF verification (`hash_equals`), bcrypt password hashing (`PASSWORD_BCRYPT`), session fixation defense via regeneration, and session sliding-window rate limiting.

---

## 3. Local Development Setup (XAMPP Runbook)

### Step 1: Clone or Place Project in `htdocs`
Place the repository under your XAMPP web root:
```text
C:\xampp\htdocs\Compact_tools\trendsforsale.com\
```

### Step 2: Configure Apache Virtual Directory or Port
* Start **Apache** and **MySQL** from the XAMPP Control Panel.
* Default access URL:
  ```text
  http://localhost:8080/Compact_tools/trendsforsale.com/
  ```
  *(or `http://localhost/Compact_tools/trendsforsale.com/` if running on port 80).*

### Step 3: Database Setup
1. Open **phpMyAdmin** (`http://localhost:8080/phpmyadmin`).
2. Create database:
   ```sql
   CREATE DATABASE IF NOT EXISTS login_credentials 
   CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. The platform automatically initializes required tables upon first operation:
   * `users`: Created by `registration/register.php`
   * `contact_messages`: Created by `contact/contact_handler.php`

---

## 4. Development & Coding Conventions

1. **Relative Path Safety**:
   * All pages are housed in 1-level subdirectories (e.g. `/home/`, `/tools/`, `/contact/`).
   * When referencing common resources, use relative paths with forward slashes (e.g. `../common_css/design_system.css`).
2. **Centralized Navbar Injection**:
   * Do not hardcode `<header>` or `<footer>` tags inside page bodies.
   * Place mounting tags:
     ```html
     <div id="tfs-navbar" data-active="tools"></div>
     ...
     <div id="tfs-footer"></div>
     <script src="../common_js/tfs_components.js"></script>
     ```
   * Set `data-active` to highlight the corresponding nav link (`home`, `about`, `contact`, `blog`, or `tools`).
3. **No External CDN Lock-in**:
   * All tools must remain operational offline in isolated test benches or factory settings. Avoid external CDN scripts that fail without an active internet connection.

