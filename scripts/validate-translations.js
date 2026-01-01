/**
 * Translation Validation Script
 *
 * Validates translation files for:
 * - Missing keys between languages
 * - Duplicate keys within same language
 * - Hardcoded fallback strings in TypeScript code
 *
 * Usage: node scripts/validate-translations.js
 */

const fs = require('fs');
const path = require('path');

// Configuration
const TRANSLATIONS_DIR = path.join(__dirname, '../src/assets/locales');
const LANGUAGES = ['fr', 'ar'];
const SOURCE_DIR = path.join(__dirname, '../src');

// ANSI color codes for output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

/**
 * Recursively get all keys from a nested object
 */
function getAllKeys(obj, prefix = '') {
  let keys = [];

  for (const key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      // Nested object - recurse with updated prefix
      const newPrefix = prefix ? `${prefix}.${key}` : key;
      keys = keys.concat(getAllKeys(obj[key], newPrefix));
    } else {
      // Leaf node - this is a translation key
      const fullKey = prefix ? `${prefix}.${key}` : key;
      keys.push(fullKey);
    }
  }

  return keys;
}

/**
 * Load translation file and extract all keys
 */
function loadTranslationKeys(language) {
  const filePath = path.join(TRANSLATIONS_DIR, language, 'common.json');

  if (!fs.existsSync(filePath)) {
    console.error(`${colors.red}Error: Translation file not found: ${filePath}${colors.reset}`);
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const translations = JSON.parse(content);

  return getAllKeys(translations);
}

/**
 * Find all TypeScript files in the source directory
 */
function findTypeScriptFiles(dir) {
  const files = [];

  function traverse(currentPath) {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        // Skip node_modules and other directories
        if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'Pods') {
          traverse(fullPath);
        }
      } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
        files.push(fullPath);
      }
    }
  }

  traverse(dir);
  return files;
}

/**
 * Check for hardcoded fallback strings in TypeScript code
 * Pattern: t('key', 'fallback string')
 */
function findHardcodedFallbacks(files) {
  const fallbacks = [];
  const fallbackPattern = /t\(\s*['"](?:[^'\\]|\\.)+['"]\s*,\s*['"](?:[^'\\]|\\.)+['"]\s*\)/g;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      const matches = line.matchAll(fallbackPattern);
      for (const match of matches) {
        fallbacks.push({
          file: path.relative(SOURCE_DIR, file),
          line: index + 1,
          code: match[0].trim()
        });
      }
    });
  }

  return fallbacks;
}

/**
 * Main validation function
 */
function validateTranslations() {
  console.log('Translation Validation Report');
  console.log('===========================\n');

  let hasErrors = false;
  let totalKeys = 0;

  // Step 1: Load keys from all languages
  console.log('Step 1: Loading translation keys...\n');
  const keysByLanguage = {};
  LANGUAGES.forEach(lang => {
    keysByLanguage[lang] = loadTranslationKeys(lang);
    console.log(`  ${lang.toUpperCase()} keys: ${keysByLanguage[lang].length}`);
    totalKeys = Math.max(totalKeys, keysByLanguage[lang].length);
  });

  // Step 2: Check for missing keys
  console.log('\nStep 2: Checking for missing keys...\n');
  const allKeys = new Set();
  LANGUAGES.forEach(lang => {
    keysByLanguage[lang].forEach(key => allKeys.add(key));
  });

  const missingKeysByLanguage = {};
  LANGUAGES.forEach(lang => {
    const langKeys = new Set(keysByLanguage[lang]);
    const missing = [];

    allKeys.forEach(key => {
      if (!langKeys.has(key)) {
        missing.push(key);
      }
    });

    if (missing.length > 0) {
      hasErrors = true;
      missingKeysByLanguage[lang] = missing;
      console.error(`${colors.red}  ${lang.toUpperCase()}: ${missing.length} missing keys${colors.reset}`);
      missing.slice(0, 5).forEach(key => console.error(`    - ${key}`));
      if (missing.length > 5) {
        console.error(`    ... and ${missing.length - 5} more`);
      }
    } else {
      console.log(`${colors.green}  ${lang.toUpperCase()}: All keys present ✅${colors.reset}`);
    }
  });

  // Step 3: Check for duplicate keys
  console.log('\nStep 3: Checking for duplicate keys...\n');
  const duplicatesByLanguage = {};

  LANGUAGES.forEach(lang => {
    const keys = keysByLanguage[lang];
    const seen = new Set();
    const duplicates = [];

    keys.forEach(key => {
      if (seen.has(key)) {
        duplicates.push(key);
      }
      seen.add(key);
    });

    if (duplicates.length > 0) {
      hasErrors = true;
      duplicatesByLanguage[lang] = duplicates;
      console.error(`${colors.red}  ${lang.toUpperCase()}: ${duplicates.length} duplicate keys${colors.reset}`);
      duplicates.slice(0, 3).forEach(key => console.error(`    - ${key}`));
    } else {
      console.log(`${colors.green}  ${lang.toUpperCase()}: No duplicates ✅${colors.reset}`);
    }
  });

  // Step 4: Check for hardcoded fallback strings
  console.log('\nStep 4: Checking for hardcoded fallback strings...\n');
  console.log('  Scanning TypeScript files...');
  const tsFiles = findTypeScriptFiles(SOURCE_DIR);
  console.log(`  Found ${tsFiles.length} TypeScript/TSX files\n`);

  const fallbacks = findHardcodedFallbacks(tsFiles);

  if (fallbacks.length > 0) {
    hasErrors = true;
    console.error(`${colors.red}  Found ${fallbacks.length} hardcoded fallback strings:${colors.reset}`);
    fallbacks.slice(0, 10).forEach(fb => {
      console.error(`${colors.yellow}    ${fb.file}:${fb.line}${colors.reset}`);
      console.error(`      ${fb.code}`);
    });
    if (fallbacks.length > 10) {
      console.error(`    ... and ${fallbacks.length - 10} more`);
    }
    console.log('\n  ' + '-'.repeat(70));
    console.log(`  ${colors.yellow}PROHIBITED PATTERN:${colors.reset}`);
    console.log(`  t('key', 'fallback string')`);
    console.log('');
    console.log(`  ${colors.yellow}CORRECT USAGE:${colors.reset}`);
    console.log(`  t('key')  // No fallback string`);
    console.log('  ' + '-'.repeat(70));
  } else {
    console.log(`${colors.green}  No hardcoded fallback strings found ✅${colors.reset}`);
  }

  // Final report
  console.log('\n===========================');
  console.log(`Total keys checked: ${totalKeys}`);

  if (hasErrors) {
    console.log(`\n${colors.red}Status: FAILED${colors.reset}`);
    console.log('\nPlease fix the issues above before committing.');
    console.log('\nCommon fixes:');
    console.log('  1. Add missing keys to translation files');
    console.log('  2. Remove duplicate keys');
    console.log('  3. Remove hardcoded fallback strings (2nd parameter in t() calls)');
    console.log('\nSee: DOCS/translation-style-guide.md for best practices');
    process.exit(1);
  } else {
    console.log(`\n${colors.green}Status: PASSED${colors.reset}`);
    console.log('\n✅ All translations are valid!');
  }
}

// Run validation
validateTranslations();
