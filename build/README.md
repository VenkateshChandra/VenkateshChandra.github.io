# TFS Production Build & Deployment Pipeline

This folder contains automated packaging utilities for building a clean, lightweight, production-ready distribution of **Trends For Sale (TFS)**.

---

## 🚀 Quick Start: How to Build

### Option A: Using Windows Batch Script (1-Click)
Double-click `build_release.bat` or run it from Command Prompt:
```cmd
cd build
build_release.bat
```

### Option B: Using PowerShell
Open PowerShell in the `build/` directory and run:
```powershell
.\build_release.ps1
```

---

## 📦 What the Build Script Does

1. **Cleans Output**: Deletes any stale builds in `dist/` and previous `.zip` files.
2. **Excludes Internal / Development Files**:
   * ❌ **`docs/`** (Internal PRDs, architecture guides, and test cases)
   * ❌ **`.git/`** and `.gitignore` metadata
   * ❌ **`build/`** scripts
   * ❌ **`scratch/`** and temporary test files
   * ❌ IDE configuration folders (`.vscode/`, `.idea/`)
   * ❌ Local server logs (`*.log`, `cookie.txt`)
3. **Copies Production Assets**:
   * ✅ All tool modules (`serial_term`, `can_analysis`, `convertors`, `pdf_tools`, `image_tools`)
   * ✅ Public pages (`home`, `about`, `contact`, `blog`, `shop`, `tools`)
   * ✅ Account systems (`login`, `registration`)
   * ✅ Central design system and components (`common_css`, `common_js`, `common_php`, `common_artifacts`)
   * ✅ Core PWA and SEO files (`index.html`, `.htaccess`, `manifest.json`, `sw.js`, `robots.txt`, `sitemap.xml`)
4. **Produces Two Output Formats**:
   * **`dist/` Folder**: Clean uncompressed folder structure.
   * **`tfs_production_release.zip`**: Standalone ZIP archive for immediate drag-and-drop web hosting upload.

---

## 🌐 How to Deploy the Build Output

### Deploying to Hostinger / cPanel
1. Open Hostinger **File Manager** (or cPanel).
2. Navigate to `public_html/`.
3. Upload `tfs_production_release.zip`.
4. Right-click the uploaded ZIP file &rarr; click **Extract**.
5. Done! Your entire platform is live.

### Deploying to GitHub Pages
1. Push the contents of the `dist/` directory to the `main` branch (or configure GitHub Pages to serve from `dist/` via GitHub Actions).

