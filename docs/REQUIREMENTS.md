# Product Requirements Document (PRD)

This document formalizes the functional, non-functional, and operational requirements for the **Trends For Sale (TFS)** platform.

---

## 1. Product Vision & Target Audience

### 1.1 Vision
**Trends For Sale (TFS)** is an engineering-first platform designed to bridge high-speed web technologies with physical embedded engineering, hardware analysis, and daily developer productivity. It provides lightweight, client-side, zero-install tools alongside in-depth hardware engineering articles.

### 1.2 Target Audience
* **Embedded Software Engineers & Firmware Developers**: Requiring serial debugging, CAN bus log inspection, and microcontroller display font/asset generation without installing heavy desktop utilities.
* **Hardware Test & QA Engineers**: Testing bench hardware (Vector VN16xx, SLCAN dongles, STM32, ESP32, Arduino) and verifying protocol communications.
* **Students & Electronics Hobbyists**: Looking for accessible unit converters, radix calculators, and microcontroller tutorials.
* **General Technical Users**: Seeking clean, privacy-focused PDF utilities and WebP image transcoders that run entirely in the browser without uploading documents to remote servers.

---

## 2. Functional Requirements by Module

### 2.1 Navigation & Global Layout
* **FR-NAV-01 (Single Source of Truth)**: Global navigation bar and footer must be dynamically injected into mount points (`#tfs-navbar` and `#tfs-footer`) across all pages via `tfs_components.js`.
* **FR-NAV-02 (Hover Isolation)**: The `Tools` mega-dropdown must trigger *only* when hovering directly over the Tools nav item. Hovering under Home, About, Contact, or Blog must strictly NOT trigger the dropdown.
* **FR-NAV-03 (Mega Menu Structure)**: The Tools dropdown must present two distinct categorized columns:
  * Hardware & Analyzers: Serial Terminal, CAN Bus Analyzer, I2C & SPI Tools.
  * Calculators & Utilities: Unit & Data Converters, PDF Document Studio, Image & Asset Studio.
* **FR-NAV-04 (Responsive Mobile Drawer)**: On screens `<= 992px`, desktop navigation links collapse into a hamburger menu opening a side slide-over drawer with backdrop blur.
* **FR-NAV-05 (Responsive Brand Abbreviation)**: On screens `<= 640px`, the brand title "Trends For Sale" collapses gracefully to "TFS" to prevent navbar overcrowding.
* **FR-NAV-06 (Theme Toggle)**: The navigation bar must contain a persistent theme switch toggling between Dark Mode and Light Mode, saved to `localStorage`.

### 2.2 Serial Terminal (Web Serial Tool)
* **FR-SER-01 (Connection Management)**: Support Web Serial API pairing with USB-to-UART bridges (FTDI, CP2102, CH340, PL2303, STM32 Virtual COM).
* **FR-SER-02 (Baud Rate Selection)**: Support standard baud rates (9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600) and custom user-entered baud rates.
* **FR-SER-03 (Display Modes)**: Display incoming data in ASCII text mode, Raw Hex mode, or dual-view.
* **FR-SER-04 (Transmission Discipline)**: Allow sending data with customizable line terminators (`None`, `CR`, `LF`, `CRLF`) and Hex payload byte arrays.
* **FR-SER-05 (Logging & Export)**: Provide one-click clearing of the terminal buffer and export of the session capture to a `.txt` file.

### 2.3 CAN Bus Analyzer
* **FR-CAN-01 (Trace Ingestion)**: Support drag-and-drop loading of CAN log files (Vector ASCII trace format `.asc`, `.trc`, and SLCAN log formats).
* **FR-CAN-02 (Frame Decoding)**: Parse Standard (11-bit) and Extended (29-bit) CAN IDs, DLC (0-8 bytes), payload bytes in hex, and microsecond-level timestamps.
* **FR-CAN-03 (ID & Payload Filtering)**: Real-time filtering by CAN ID range, specific hex ID, or payload byte pattern.
* **FR-CAN-04 (Bus Telemetry)**: Calculate and display live bus metrics: Total Frame Count, Frames Per Second (FPS), Error Frames, and Unique IDs.

### 2.4 Calculators & Converters
* **FR-CONV-01 (Radix Conversion)**: Live, multi-way conversion between Base-2 (Binary), Base-8 (Octal), Base-10 (Decimal), Base-16 (Hexadecimal), and Base-32/64.
* **FR-CONV-02 (IEEE-754 Floating-Point Decoder)**: Decode 32-bit (Single Precision) and 64-bit (Double Precision) Hex representations into sign bit, exponent, mantissa, and decimal value.
* **FR-CONV-03 (Fuel Consumption)**: Multi-unit converter between L/100km, US MPG, UK MPG, and km/L.
* **FR-CONV-04 (Pressure Units)**: Convert between Bar, PSI, kPa, MPa, and atm with live bidirectional inputs.

### 2.5 PDF Document Studio
* **FR-PDF-01 (100% Client-Side Privacy)**: All PDF operations must execute locally in the client browser using `pdf-lib`. No PDF file may be uploaded to any server.
* **FR-PDF-02 (Merge)**: Combine multiple uploaded PDF files into a single unified document with custom document ordering.
* **FR-PDF-03 (Split & Extract)**: Extract individual pages or custom page ranges (e.g., `1,3,5-8`) into a new PDF.
* **FR-PDF-04 (Rotate)**: Rotate selected or all pages by 90, 180, or 270 degrees clockwise.
* **FR-PDF-05 (Watermark)**: Stamp custom semi-transparent text watermarks with user-selected font size, opacity, and rotation angle across all pages.

### 2.6 Image & Embedded Asset Studio
* **FR-IMG-01 (WebP Transcoding)**: Convert uploaded PNG, JPEG, and BMP images into WebP format with real-time compression quality adjustment.
* **FR-IMG-02 (OLED 1-bit Monochrome C-Array)**: Threshold and convert images into 1-bit per pixel byte arrays formatted as C header code (`const unsigned char bitmap[] PROGMEM = { ... }`) for SSD1306/SH1106 displays.
* **FR-IMG-03 (TFT RGB565 C-Array)**: Convert images into 16-bit RGB565 high-color byte arrays for ILI9341, ST7789, and ST7735 color LCDs.
* **FR-IMG-04 (Code Export)**: One-click "Copy C-Array" to clipboard with image dimension constants `#define IMAGE_WIDTH` and `#define IMAGE_HEIGHT`.

### 2.7 Blog & Editorial Articles
* **FR-BLOG-01 (Article Catalog)**: Render cards with titles, publication dates, reading time estimates, category badges, and author info.
* **FR-BLOG-02 (Category Filtering)**: Filter articles by topics: `Hardware`, `Analyzers`, `Converters`, `Embedded`, and `Tutorials`.
* **FR-BLOG-03 (Dynamic Search)**: Instant client-side search across article titles, excerpts, and tags.

### 2.8 Contact & Feedback System
* **FR-CONT-01 (Inquiry Routing)**: Form topics for `Hardware Protocol / Vector CAN Support`, `New Unit Converter Request`, `Bug Report / Hardware Compatibility`, and `Engineering Collaboration`.
* **FR-CONT-02 (Asynchronous Submission)**: Submit inquiries via AJAX with immediate button spinner state and dismissible feedback alerts.
* **FR-CONT-03 (Database & File Logging)**: Store submissions in MySQL `contact_messages` table, with redundant append-only fallback to `common_data/contact_inquiries.log`.

---

## 3. Non-Functional Requirements (NFR)

### 3.1 Security & Protection
* **NFR-SEC-01 (CSRF Defense)**: Every POST submission must validate a cryptographically secure, timing-safe session CSRF token.
* **NFR-SEC-02 (Rate Limiting)**: Form and authentication endpoints must enforce sliding-window rate limits (max 5 submissions per 300 seconds) returning HTTP `429 Too Many Requests`.
* **NFR-SEC-03 (Honeypot Anti-Spam)**: Forms must include invisible honeypot trap fields to silently discard automated bot spam without CAPTCHAs.
* **NFR-SEC-04 (Input Sanitization & Prepared Statements)**: All SQL queries must use parameterized prepared statements (`bind_param`) to prevent SQL injection.
* **NFR-SEC-05 (HTTP Hardening)**: Apache `.htaccess` must send modern security headers (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).

### 3.2 Performance & Responsiveness
* **NFR-PERF-01 (Zero Heavy Frameworks)**: Fast First Contentful Paint (FCP < 0.8s) by avoiding heavy frontend runtimes.
* **NFR-PERF-02 (Client-Side Heavy Lifting)**: PDF and image processing must run on the client using Web Workers or asynchronous microtasks to maintain 60 FPS UI responsiveness.
* **NFR-PERF-03 (Mobile Responsiveness)**: Clean layout rendering on all viewport widths from 320px (iPhone SE) to 2560px+ (4K Desktop monitors).

---

## 4. Future Product Roadmap

| Milestone | Feature Description | Target Scope |
| :--- | :--- | :--- |
| **v2.2** | **I2C & SPI Packet Decoder**: Waveform decoder & protocol parser for logic analyzer CSV exports | Tools Hub |
| **v2.3** | **Global Command Palette (Ctrl+K / Cmd+K)**: Instant keyboard-driven search across all tools, converters, and articles | Navigation |
| **v2.4** | **Offline PWA Support**: Service worker caching and web app manifest for complete offline lab operation | Core Platform |
| **v2.5** | **Hardware Store (Shop)**: Pre-flashed CAN bus & Serial analyzer dongles and custom breakout boards | E-commerce |

