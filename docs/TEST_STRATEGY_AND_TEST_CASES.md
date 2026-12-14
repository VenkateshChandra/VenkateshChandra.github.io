# Test Strategy & Quality Assurance Test Suites

This document establishes the official QA test strategy, test matrices, manual test checklists, and automated test specifications for the **Trends For Sale (TFS)** platform.

---

## 1. Test Strategy & Scope

### 1.1 Testing Principles
1. **Client-Side Privacy & Isolation**: Verify that zero file payload data (PDF documents, image binaries, serial streams) leaves the local browser session.
2. **Defensive Security & Rate Limiting**: Ensure all state-changing endpoints resist CSRF, SQL injection, automated bot floods, and replay attacks.
3. **Cross-Browser & Hardware Compatibility**: Verify Web Serial and Canvas APIs across modern browsers and screen sizes.

### 1.2 Test Environment & Browser Matrix

| Browser / Environment | Version / Platform | Expected Support Level |
| :--- | :--- | :--- |
| **Google Chrome / Chromium** | v90+ (Windows, macOS, Linux) | Full Support (Web Serial + All Studios) |
| **Microsoft Edge** | v90+ (Windows, macOS) | Full Support (Web Serial + All Studios) |
| **Mozilla Firefox** | v88+ (All Platforms) | Standard Tools & Studios (Web Serial unavailable) |
| **Apple Safari** | v14+ (macOS, iOS) | Standard Tools & Studios (Web Serial unavailable) |
| **Mobile Chrome / Mobile Safari** | iOS 15+, Android 10+ | Responsive UI, Calculators & Blog |

---

## 2. Master Test Suites & Test Cases

### 2.1 Suite: Global Navigation & Common Components (TC-NAV)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NAV-01** | Dropdown Hover Isolation | Move cursor horizontally under Home, About, Contact, Blog, and Shop links. | The Tools mega-dropdown must NOT appear or trigger when moving under other nav links. | **Critical** |
| **TC-NAV-02** | Tools Dropdown Smooth Activation | Hover directly over the `Tools` nav item. | Dropdown smoothly slides in. Moving mouse down onto cards stays open via hover bridge. | **High** |
| **TC-NAV-03** | Active Nav Indicator | Navigate to `/about/about_page.html`, `/contact/contact_home_page.html`, `/blog/blog_home_page.html`, `/tools/tools_home.html`. | The corresponding nav link has the cyan `.active` accent underline/color. | **Medium** |
| **TC-NAV-04** | Responsive Brand Abbreviation | Resize browser window to `<= 640px` (or open mobile view). | "Trends For Sale" collapses to "TFS". Tagline hides cleanly. Header does not wrap. | **High** |
| **TC-NAV-05** | Mobile Drawer & Backdrop | On screen `<= 992px`, click the hamburger icon. | Drawer slides in from the right; backdrop blurs background. Clicking backdrop closes drawer. | **High** |
| **TC-NAV-06** | Theme Toggle Persistence | Click the theme toggle button (moon/sun). Refresh page. | Theme flips between Dark and Light mode. Preference is retained in `localStorage` across page reloads. | **Medium** |

---

### 2.2 Suite: Web Serial Terminal Tool (TC-SER)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-SER-01** | Browser Feature Detection | Open `/serial_term/serial_term.html` in Firefox or Safari. | Non-Chromium alert banner indicates Web Serial is exclusive to Chromium browsers. | **Medium** |
| **TC-SER-02** | Port Selection & Connect | Connect USB-UART dongle (FTDI/CH340). Click "Connect". Select COM port. | Port opens cleanly; connection status switches to "Connected (Baud: 115200)". | **Critical** |
| **TC-SER-03** | Data Ingestion & Auto-Scroll | Transmit serial bytes from external MCU. | Received data streams into terminal window. Auto-scroll holds viewport at bottom. | **High** |
| **TC-SER-04** | Hex / ASCII Mode Switch | Toggle display format between ASCII and HEX. | Bytes display formatted as clean space-separated hex pairs (e.g., `0x41 0x54 0x0D`). | **Medium** |
| **TC-SER-05** | Export Log | Click "Export Log" button. | A `.txt` file containing the complete terminal history is downloaded locally. | **Medium** |

---

### 2.3 Suite: CAN Bus Analyzer Tool (TC-CAN)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-CAN-01** | Log File Upload & Parse | Drag and drop a Vector `.asc` or SLCAN log file into drop zone. | Frames parse into Timestamp, ID, Type (STD/EXT), DLC, and Data Bytes columns. | **Critical** |
| **TC-CAN-02** | CAN ID Filtering | Enter ID `0x7DF` in the search filter box. | Trace instantly updates to show only OBD-II broadcast queries matching `0x7DF`. | **High** |
| **TC-CAN-03** | Telemetry Metrics | Observe top stats bar during playback or log analysis. | Total Frame Count, FPS, Unique IDs, and Error Frame counts calculate accurately. | **Medium** |

---

### 2.4 Suite: Calculators & Converters (TC-CONV)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-CONV-01** | Radix Decimal to Hex/Binary | Enter `255` in Decimal input. | Hex updates to `FF`, Binary to `11111111`, Octal to `377`. | **High** |
| **TC-CONV-02** | IEEE-754 Single Float Decode | Enter `0x42F6E666` in 32-bit Hex float field. | Decodes to Sign: `+`, Exponent: `133 (biased)`, Decimal: `~123.45`. | **High** |
| **TC-CONV-03** | Fuel Economy Bidirectional | Enter `8.0` in L/100km. | US MPG updates to `29.40`, UK MPG to `35.31`, km/L to `12.50`. | **Medium** |
| **TC-CONV-04** | Pressure Conversion | Enter `1.0` in Bar input. | PSI updates to `14.5038`, kPa to `100.0`, atm to `0.9869`. | **Medium** |

---

### 2.5 Suite: PDF Document Studio (TC-PDF)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-PDF-01** | Client-Side Privacy Check | Open Network Tab in DevTools. Select two PDFs and click "Merge PDFs". | Zero network requests sent. Merging completes in-memory; combined file downloads. | **Critical** |
| **TC-PDF-02** | PDF Page Split & Extract | Upload 5-page PDF. Enter page range `1,3-4`. Click "Extract". | Resulting PDF contains exactly 3 pages matching the requested order. | **High** |
| **TC-PDF-03** | PDF Page Rotation | Select Page 1. Click "Rotate 90°". Click "Apply & Download". | The exported PDF renders Page 1 rotated clockwise by 90°. | **Medium** |
| **TC-PDF-04** | PDF Text Watermarking | Enter watermark text "CONFIDENTIAL - TFS", opacity `0.3`. Click "Watermark". | Downloaded PDF displays semi-transparent diagonal text across each page. | **High** |

---

### 2.6 Suite: Image & Embedded Asset Studio (TC-IMG)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-IMG-01** | WebP Transcoding | Upload a 2MB PNG image. Adjust quality slider to `85%`. Click "Convert". | WebP is generated client-side with significant file size reduction. | **High** |
| **TC-IMG-02** | 1-bit Monochrome C-Array | Upload 128x64 logo. Select "OLED SSD1306 (1-bit)". | Generates formatted C header code with `PROGMEM` byte array matching 1024 bytes. | **Critical** |
| **TC-IMG-03** | TFT 16-bit RGB565 Array | Select "TFT LCD (RGB565 16-bit)". Click "Generate". | Generates `uint16_t` array with correct 5-6-5 packed color values. | **High** |
| **TC-IMG-04** | Clipboard Copy | Click "Copy Code" button. | C-array code is copied to system clipboard with a "Copied!" button tooltip. | **Low** |

---

### 2.7 Suite: Authentication, Security & Contact Form (TC-SEC)

| Test Case ID | Title | Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-SEC-01** | Contact Form Valid Submission | Fill out Name, Email, Topic, and Message (>10 chars). Click "Send Message". | Spinner displays; success banner appears; record saved in DB and `contact_inquiries.log`. | **High** |
| **TC-SEC-02** | Rate Limiting Enforcement | Rapidly submit contact form 6 times within 1 minute. | 6th attempt returns HTTP 429: "Too many failed attempts. Please wait X seconds". | **Critical** |
| **TC-SEC-03** | CSRF Token Guard | Send POST request to `contact_handler.php` with missing or altered `csrf_token`. | Returns HTTP 403 Forbidden: "Security token invalid or expired". | **Critical** |
| **TC-SEC-04** | Honeypot Bot Trap | Send POST request with hidden `honeypot` field populated with text. | Request returns success to bot but discards message without saving to DB or log. | **High** |
| **TC-SEC-05** | SQL Injection Resistance | Enter payload `' OR 1=1 --` in login or contact name inputs. | Input is safely escaped via prepared statements (`bind_param`); query does not break. | **Critical** |

---

## 3. Regression & Release Verification Checklist

Before deploying any update to production (e.g. Hostinger or GitHub Pages):
* [ ] Verify all HTML pages include the centralized navbar and footer tags.
* [ ] Confirm cache-busting query strings on `navbar.css?v=2.1` and `design_system.css`.
* [ ] Verify hover bridge on `Tools` dropdown does not intercept clicks across other nav items.
* [ ] Test dark and light theme toggle across all pages.
* [ ] Verify in DevTools Network tab that PDF and Image studios make 0 outbound HTTP uploads.
* [ ] Test contact form submission on local XAMPP and verify entry in `common_data/contact_inquiries.log`.

