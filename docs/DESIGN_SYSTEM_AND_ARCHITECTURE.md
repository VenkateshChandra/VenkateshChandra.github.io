# System Design & Architecture Document

This document outlines the architectural patterns, design system foundations, data models, and component lifecycles for **Trends For Sale (TFS)**.

---

## 1. High-Level Architecture Overview

TFS utilizes a **decoupled hybrid architecture**:
1. **Client-Side Heavy Engine**: All intensive computation (signal decoding, canvas rendering, byte packing, PDF manipulation) occurs entirely within the client's browser, enabling zero server latency and total data privacy.
2. **Hardened Micro-Backend**: A lightweight PHP/MySQL backend dedicated solely to authentication, rate-limited inquiries, session management, and CSRF token distribution.

```mermaid
graph TD
    Client["Client Web Browser (Desktop / Mobile / Lab Tablet)"]
    
    subgraph Frontend["Client-Side Layer (Vanilla ES6+ & Web APIs)"]
        Components["Component Injector (tfs_components.js)"]
        DesignTokens["Design System (design_system.css / navbar.css)"]
        SerialTool["Web Serial Engine (serial_term_script.js)"]
        CANTool["CAN Analyzer Engine (can_analyzer.js)"]
        PDFTool["Client-Side PDF Studio (pdf_studio.js & pdf-lib)"]
        ImgTool["Embedded C-Array & Canvas Studio (image_studio.js)"]
        ConvTool["Precision Math Engine (convertors.js)"]
        AuthClient["Auth & CSRF Controller (auth.js)"]
    end
    
    subgraph Backend["Server-Side Layer (Apache & PHP 7.2+)"]
        Apache[".htaccess (Routing, Security Headers, Mime)"]
        SessionMgr["session.php (Hardened Cookie & Token Engine)"]
        RateLimiter["rate_limiter.php (Sliding-Window Anti-Brute Force)"]
        ContactHandler["contact_handler.php (Honeypot, Validation, Dispatch)"]
        AuthAPIs["login.php / register.php / auth_check.php"]
    end
    
    subgraph Storage["Persistence & Archive Layer"]
        MySQL[("MySQL / MariaDB (users, contact_messages)")]
        FileLog[("File Backup (common_data/contact_inquiries.log)")]
    end
    
    Client --> Frontend
    Frontend --> Apache
    Apache --> SessionMgr
    SessionMgr --> RateLimiter
    RateLimiter --> ContactHandler
    RateLimiter --> AuthAPIs
    ContactHandler --> MySQL
    ContactHandler --> FileLog
    AuthAPIs --> MySQL
```

---

## 2. Design System & CSS Token Architecture

The UI design is governed by [design_system.css](file:///c:/Software/xampp/htdocs/Compact_tools/trendsforsale.com/common_css/design_system.css), utilizing CSS Custom Properties to provide seamless dark and light modes.

### 2.1 Color Palettes & Tokens

```css
:root {
  /* Brand Accents */
  --accent-cyan: #00e5ff;
  --accent-blue: #0284c7;
  --accent-purple: #a855f7;
  --accent-emerald: #10b981;
  --accent-rose: #f43f5e;
  --accent-amber: #f59e0b;

  /* Typography */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
  --font-heading: 'Outfit', 'Inter', sans-serif;

  /* Elevation & Border Radii */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-pill: 9999px;
  --transition-fast: 0.15s ease;
  --transition-normal: 0.25s ease;
}

/* Dark Theme (Default) */
[data-theme="dark"] {
  --bg-base: #090d16;
  --bg-surface: rgba(15, 23, 42, 0.75);
  --bg-card: rgba(30, 41, 59, 0.6);
  --border-card: rgba(255, 255, 255, 0.08);
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
}

/* Light Theme */
[data-theme="light"] {
  --bg-base: #f8fafc;
  --bg-surface: rgba(255, 255, 255, 0.85);
  --bg-card: #ffffff;
  --border-card: rgba(0, 0, 0, 0.08);
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
}
```

### 2.2 Navigation Isolation Architecture

To prevent accidental dropdown triggers when hovering across navigation links, the mega-dropdown utilizes strict geometric isolation:

```css
/* Restrict dropdown hover zone strictly to Tools */
.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  left: auto;
  width: 330px;
  visibility: hidden;
  pointer-events: none;
  opacity: 0;
}

/* Hover bridge restricted strictly to the 95px width of Tools nav item */
.dropdown-menu::before {
  content: '';
  position: absolute;
  top: -16px;
  right: 0;
  left: auto;
  width: 95px;
  height: 16px;
  background: transparent;
  pointer-events: none;
}

.nav-item.has-dropdown:hover .dropdown-menu {
  visibility: visible;
  pointer-events: auto;
  opacity: 1;
}

.nav-item.has-dropdown:hover .dropdown-menu::before {
  pointer-events: auto;
}
```

---

## 3. Client-Side Processing Pipelines

### 3.1 Web Serial Terminal Pipeline
```mermaid
sequenceDiagram
    participant User
    participant Browser as Web Serial API
    participant MCU as Hardware MCU (UART)
    participant Engine as serial_term_script.js
    participant UI as Terminal Screen

    User->>Engine: Click "Connect" & select Baud Rate
    Engine->>Browser: navigator.serial.requestPort()
    Browser-->>User: Browser Native USB/COM Permission Prompt
    User->>Browser: Select COM Port & Click Allow
    Browser->>MCU: Open Port (baudRate, 8-N-1)
    MCU-->>Browser: Continuous Byte Stream
    Browser->>Engine: ReadableStreamDefaultReader.read()
    Engine->>Engine: Line Discipline / Hex Formatter
    Engine->>UI: Append Line + Auto-scroll (Virtual Buffer)
```

### 3.2 Embedded C-Array Generator Pipeline
```mermaid
flowchart LR
    Upload["Input Image (PNG/JPG)"] --> Canvas["HTML5 Canvas 2D"]
    Canvas --> Resize["Rescale to Selected Target (e.g. 128x64)"]
    Resize --> Mode{"Output Format Mode"}
    
    Mode -->|1-bit Monochrome| Threshold["Otsu / Dynamic Thresholding"]
    Threshold --> BitPack["Pack 8 pixels per byte (SSD1306/SH1106)"]
    BitPack --> CHeader1["Generate C Header & PROGMEM array"]
    
    Mode -->|16-bit TFT| RGB565["Extract R, G, B channels"]
    RGB565 --> Pack565["(R >> 3) << 11 | (G >> 2) << 5 | (B >> 3)"]
    Pack565 --> CHeader2["Generate uint16_t C Header code"]
```

---

## 4. Backend & Security Architecture

### 4.1 Session & CSRF Architecture
1. **Cookie Configuration**:
   * `HttpOnly`: `true` (prohibits cross-site script access to the session cookie).
   * `SameSite`: `Lax` (safeguards against cross-site request forgery during top-level navigations).
   * `Secure`: Enabled dynamically whenever HTTPS is detected.
2. **CSRF Lifecycle**:
   * Token generated via `bin2hex(random_bytes(32))` and stored in `$_SESSION['csrf_token']`.
   * Client fetches token via `common_php/auth_check.php` and injects it into forms and AJAX headers.
   * Server validates using `hash_equals($_SESSION['csrf_token'], $incoming_token)` to prevent timing attacks.

### 4.2 Database Entity Schema

```sql
-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(160) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    topic VARCHAR(60) NOT NULL,
    message TEXT NOT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

