@echo off
setlocal EnableDelayedExpansion

:: ===================================================================
:: TRENDS FOR SALE (TFS) - PRODUCTION RELEASE BUILD SCRIPT
:: ===================================================================
:: Packages clean, production-ready files for hosting platforms
:: (Hostinger, GitHub Pages, cPanel, Apache/Nginx).
:: Excludes internal documentation (docs/), git metadata, and build tools.
:: ===================================================================

title TFS Production Build Packager

echo.
echo ===================================================================
echo   TRENDS FOR SALE (TFS) - PRODUCTION BUILD PIPELINE
echo ===================================================================
echo.

:: 1. Define Paths relative to this script
set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "PROJECT_ROOT=%%~fI"
set "DIST_DIR=%PROJECT_ROOT%\dist"
set "ZIP_FILE=%PROJECT_ROOT%\tfs_production_release.zip"

echo [1/4] Project Root : %PROJECT_ROOT%
echo       Target Dist  : %DIST_DIR%
echo.

:: 2. Clean previous build artifacts
echo [2/4] Cleaning previous distribution directory...
if exist "%DIST_DIR%" (
    rmdir /S /Q "%DIST_DIR%" >nul 2>&1
)
if exist "%ZIP_FILE%" (
    del /F /Q "%ZIP_FILE%" >nul 2>&1
)
mkdir "%DIST_DIR%"
echo       Dist directory prepared.
echo.

:: 3. Robocopy Production Files
echo [3/4] Copying production assets and server files...

robocopy "%PROJECT_ROOT%" "%DIST_DIR%" /E /XD "%PROJECT_ROOT%\docs" "%PROJECT_ROOT%\build" "%PROJECT_ROOT%\dist" "%PROJECT_ROOT%\.git" "%PROJECT_ROOT%\.vscode" "%PROJECT_ROOT%\.idea" "%PROJECT_ROOT%\.gemini" "%PROJECT_ROOT%\scratch" /XF "*.git*" "*.tmp" "cookie.txt" "*.log" "db_config.php" /R:1 /W:1 /NP /NDL

if errorlevel 8 (
    echo.
    echo [ERROR] Robocopy encountered an error.
    exit /b 1
)

:: Recreate empty common_data and uploads/avatars directories with .gitkeep if missing
if not exist "%DIST_DIR%\common_data" (
    mkdir "%DIST_DIR%\common_data"
)
type nul > "%DIST_DIR%\common_data\.gitkeep"

if not exist "%DIST_DIR%\uploads\avatars" (
    mkdir "%DIST_DIR%\uploads\avatars"
)
type nul > "%DIST_DIR%\uploads\avatars\.gitkeep"

echo       Production assets copied successfully.
echo.

:: 4. Create Deployable Zip Archive for Hostinger / Web Upload
echo [4/4] Creating standalone ZIP archive: tfs_production_release.zip...

powershell -NoProfile -ExecutionPolicy Bypass -Command "Compress-Archive -Path '%DIST_DIR%\*' -DestinationPath '%ZIP_FILE%' -Force"

if exist "%ZIP_FILE%" (
    echo       Archive created successfully.
) else (
    echo       [NOTE] ZIP generation skipped or not available.
)

echo.
echo ===================================================================
echo   BUILD COMPLETED SUCCESSFULLY!
echo ===================================================================
echo   Production Folder : %DIST_DIR%
echo   Ready-to-Deploy ZIP: %ZIP_FILE%
echo.
echo   * The 'docs/' folder and development artifacts were excluded.
echo   * Ready for direct upload to Hostinger public_html or GitHub Pages.
echo ===================================================================
echo.

endlocal
