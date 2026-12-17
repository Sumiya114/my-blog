/**
 * Load canonical Personal Archive category metadata from `source/_data/category_meta.json`,
 * sync missing `category_map` slugs onto Hexo config, and expose it cleanly to frontend scripts.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function loadCategoryMeta() {
  const metaPath = path.join(hexo.source_dir, '_data', 'category_meta.json');
  try {
    const raw = fs.readFileSync(metaPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function syncCategoryMap() {
  const metaList = loadCategoryMeta();
  if (!metaList.length) return;
  if (!hexo.config.category_map || typeof hexo.config.category_map !== 'object') {
    hexo.config.category_map = {};
  }
  for (const item of metaList) {
    if (item && item.name && item.slug && !hexo.config.category_map[item.name]) {
      hexo.config.category_map[item.name] = item.slug;
    }
  }
}

syncCategoryMap();
hexo.extend.filter.register('before_generate', syncCategoryMap);

hexo.extend.injector.register(
  'head_begin',
  () => {
    const metaList = loadCategoryMeta();
    const safeJson = JSON.stringify(metaList).replace(/</g, '\\u003c');
    return `<script>window.__BTF_CATEGORY_META__=${safeJson};</script>`;
  },
  'default',
);
