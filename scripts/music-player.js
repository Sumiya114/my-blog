/**
 * Load playlist metadata from `source/_data/music.json` and expose it to the frontend player.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function loadMusicList() {
  const dataPath = path.join(hexo.source_dir, '_data', 'music.json');
  try {
    const raw = fs.readFileSync(dataPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

hexo.extend.injector.register(
  'head_begin',
  () => {
    const list = loadMusicList();
    const safeJson = JSON.stringify(list).replace(/</g, '\\u003c');
    return `<script>window.__BTF_MUSIC_LIST__=${safeJson};</script>`;
  },
  'default',
);
