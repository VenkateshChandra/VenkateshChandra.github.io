<?php
/**
 * TRENDS FOR SALE (TFS) - PRODUCTION DATABASE CREDENTIALS TEMPLATE
 * 
 * INSTRUCTIONS FOR HOSTINGER DEPLOYMENT:
 * 1. Duplicate this file and rename it to: db_config.php (inside the common_php/ directory).
 * 2. Fill in the MySQL Database details provided by Hostinger hPanel.
 * 3. Never commit db_config.php to GitHub (it is already included in .gitignore).
 */

// Hostinger MySQL Host (almost always 'localhost' on Hostinger shared/cloud hosting)
define('DB_HOST', 'localhost');

// Hostinger MySQL Username (e.g., u123456789_tfsuser)
define('DB_USER', 'u706187767_tfs_admin');

// Hostinger MySQL Database Password created in hPanel
define('DB_PASS', 'stupidven3@AS');

// Hostinger MySQL Database Name (e.g., u123456789_tfsdb)
define('DB_NAME', 'u706187767_tfs_user_data');

// MySQL Port (Default is 3306)
define('DB_PORT', 3306);
