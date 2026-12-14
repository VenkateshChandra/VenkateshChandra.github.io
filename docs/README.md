# Trends For Sale (TFS) &mdash; Engineering & Workspace Documentation

Welcome to the comprehensive technical documentation for **Trends For Sale (TFS)**. This repository houses an integrated suite of embedded engineering utilities, hardware protocol analyzers, data calculators, client-side media studios, and an engineering blog.

---

## 📚 Documentation Index

| Document | Purpose | Target Audience |
| :--- | :--- | :--- |
| **[Workspace Overview](WORKSPACE_OVERVIEW.md)** | Directory architecture, tech stack, runtime dependencies, and local development runbook | Developers, DevOps, Contributors |
| **[Requirements Specification (PRD)](REQUIREMENTS.md)** | Functional and non-functional requirements across all modules and future roadmap | Product Owners, Engineers, QA |
| **[System Design & Architecture](DESIGN_SYSTEM_AND_ARCHITECTURE.md)** | Design tokens, component ingestion model, client-side processing pipelines, and security architecture | System Architects, Frontend & Backend Engineers |
| **[Test Strategy & Test Cases](TEST_STRATEGY_AND_TEST_CASES.md)** | Comprehensive test suites, manual verification checklists, edge cases, and cross-browser matrices | QA Engineers, Test Automators, Developers |

---

## 🚀 Quick Workspace Summary

* **Project Name**: Trends For Sale (TFS)
* **Tagline**: *Beyond The Trends, Into Your Hands*
* **Primary Tech Stack**: 
  * **Frontend**: Vanilla ES6+ JavaScript, CSS3 Design Tokens / Glassmorphism, Semantic HTML5
  * **APIs & Web Standards**: Web Serial API, HTML5 Canvas API, PDF-lib, FileReader API
  * **Backend**: PHP 7.2+ (XAMPP / Apache / Production-ready on Linux/Hostinger)
  * **Database**: MySQL 5.7+ / MariaDB 10.4+ (`utf8mb4` charset)
* **Zero Heavy Framework Footprint**: Built with lightweight vanilla standards for speed, offline reliability, and embedded lab compatibility.

---

## 🛠️ Main Feature Pillars

1. **Hardware & Protocol Analyzers**
   * **Web Serial Terminal**: Real-time USB-UART / COM monitor with hex/ASCII views, timestamps, and line discipline.
   * **CAN Bus Analyzer**: Interactive Vector VN-format & SLCAN trace inspector with bitmask filtering and metrics.
   * **I2C & SPI Utilities** *(Roadmap)*: Packet decode and bus timing visualizer.
2. **Calculators & Digital Studios**
   * **Unit & Radix Converters**: Fuel consumption, IEEE-754 Single/Double precision hex decoder, Radix bases (2/8/10/16/32/64), Pressure units.
   * **PDF Document Studio**: In-browser client-side merging, splitting, rotation, and custom watermarking.
   * **Image & Asset Studio**: Lossless WebP converter and OLED/TFT monochrome & RGB565 C-array generator for microcontroller firmware.
3. **Core Platform & Security**
   * **Single-Source Component Architecture**: Centralized header/navbar (`tfs_components.js`) with responsive drawer and hover-isolated mega menu.
   * **Dual Theme Engine**: Dark/Light mode persistence via CSS variables.
   * **Hardened Authentication**: CSRF timing-safe verification, brute-force rate limiter, session hijacking guards, and contact dispatch.

