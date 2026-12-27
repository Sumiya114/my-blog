(function () {
  var UPDATES_LIST = [
    { date: '2026-12-27', text: '全站评论与首页留言板从 Giscus 迁移至 Waline（Cloudflare Workers + D1），支持免登录昵称留言' },
    { date: '2026-12-13', text: '发布图文游记《11月大阪之旅随手记》，整理收录 66 张大阪街头与旅途瞬间' },
    { date: '2026-12-03', text: '发布数码折腾新文《“新”安卓机：红米 K60 16G 1TB 初见》，并完成全文校对与排版优化' },
    { date: '2026-12-02', text: '新增「日记 (DIARY)」分类并定制专属图标与短链，发布首篇亲笔日记《日记2026年12月2日》' },
    { date: '2026-12-01', text: '从零 Vibe Coding 上线本地工作台 Blog Studio（R2 传图 / 图文排版 / 一键发布），并发布实战复盘文章' },
    { date: '2026-12-01', text: '升级 Personal Archive 分类系统与英文短链，首页开放热门分类直达与 Giscus 留言板' },
    { date: '2026-12-01', text: '全屏 Butterfly 改版为淡薄荷绿 (#E4F4E9) 四叶草手账风，新增像素徽章、Win98 记事本与迷你日历' },
    { date: '2026-11-26', text: '发布《Blog创建说明》，接入 Giscus 评论、搜索与友链' },
    { date: '2026-11-25', text: 'SumiyaのBlog 正式上线运行' }
  ];

  var BUBBLE_GREETINGS = [
    '你好！人类',
    '至死忠于内心',
    '缓慢记录生活与折腾',
    '喝杯茶，随便逛逛吧'
  ];

  // 从 Hexo 注入的 source/_data/category_meta.json 读取统一分类元数据；未命中此映射的新分类自动降级渲染
  var CATEGORY_ARCHIVE_META =
    Array.isArray(window.__BTF_CATEGORY_META__) ? window.__BTF_CATEGORY_META__ : [];

  var CATEGORY_ICONS = {
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="13.5" y1="4" x2="10.5" y2="20"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    brain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/><path d="M8 9h2"/><path d="M14 14h2"/></svg>',
    gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>',
    lightbulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    notebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>'
  };

  function getYearProgressText() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 1);
    var end = new Date(now.getFullYear() + 1, 0, 1);
    var pct = (((now - start) / (end - start)) * 100).toFixed(1);
    return now.getFullYear() + ' 年已过去 ' + pct + '% · 保持热爱';
  }

  function buildCalendarHTML() {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var today = now.getDate();
    var firstDay = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var weekdays = ['日', '一', '二', '三', '四', '五', '六'];

    var html = '<table><thead><tr>';
    for (var w = 0; w < weekdays.length; w++) {
      html += '<th>' + weekdays[w] + '</th>';
    }
    html += '</tr></thead><tbody><tr>';

    for (var i = 0; i < firstDay; i++) {
      html += '<td></td>';
    }

    for (var d = 1; d <= daysInMonth; d++) {
      var dow = (firstDay + d - 1) % 7;
      var cls = [];
      if (dow === 0) cls.push('cal-sun');
      if (dow === 6) cls.push('cal-sat');
      if (d === today) cls.push('cal-today');

      html += '<td class="' + cls.join(' ') + '">' + d + '</td>';
      if (dow === 6 && d < daysInMonth) {
        html += '</tr><tr>';
      }
    }

    var endDow = (firstDay + daysInMonth - 1) % 7;
    for (var j = endDow + 1; j < 7; j++) {
      html += '<td></td>';
    }

    html += '</tr></tbody></table>';
    return {
      title: year + '年 ' + (month + 1) + '月',
      table: html
    };
  }

  function extractCategoriesFromDom(listEl, itemSel, linkCls, countCls, nameChildCls) {
    var actualMap = {};
    var extraItems = [];
    if (!listEl) return { actualMap: actualMap, extraItems: extraItems };

    var presetNames = {};
    for (var i = 0; i < CATEGORY_ARCHIVE_META.length; i++) {
      presetNames[CATEGORY_ARCHIVE_META[i].name] = true;
    }

    var itemCls = itemSel.replace(/^li\./, '');
    for (var j = 0; j < listEl.children.length; j++) {
      var li = listEl.children[j];
      if (li.tagName !== 'LI' || (itemCls && !li.classList.contains(itemCls))) continue;
      var link = null;
      var countEl = null;
      for (var k = 0; k < li.children.length; k++) {
        var ch = li.children[k];
        if (ch.classList.contains(linkCls)) link = ch;
        if (ch.classList.contains(countCls)) countEl = ch;
      }
      if (!link) continue;

      var nameEl = nameChildCls ? link.querySelector('.' + nameChildCls) : null;
      var countInLink = !countEl && nameChildCls ? link.querySelector('.' + countCls) : null;
      if (!countEl && countInLink) countEl = countInLink;

      var name = (nameEl ? nameEl.textContent : link.textContent).trim();
      var href = link.getAttribute('href');
      var count = countEl ? parseInt(countEl.textContent.trim(), 10) || 0 : 0;
      actualMap[name] = { name: name, href: href, count: count };
      if (!presetNames[name]) {
        extraItems.push({ name: name, href: href, count: count });
      }
    }

    return { actualMap: actualMap, extraItems: extraItems };
  }

  function injectHomeCategoryDock(recentPosts, postItems) {
    if (document.getElementById('btf-home-categories')) return;

    var asideList = document.getElementById('aside-cat-list');
    var parsed = extractCategoriesFromDom(
      asideList,
      'li.card-category-list-item',
      'card-category-list-link',
      'card-category-list-count',
      'card-category-list-name'
    );

    var combined = CATEGORY_ARCHIVE_META.map(function (meta, idx) {
      var found = parsed.actualMap[meta.name];
      return {
        name: meta.name,
        en: meta.en,
        desc: meta.desc,
        icon: meta.icon,
        href: found ? found.href : '',
        count: found ? found.count : 0,
        order: idx
      };
    });

    for (var i = 0; i < parsed.extraItems.length; i++) {
      var ext = parsed.extraItems[i];
      combined.push({
        name: ext.name,
        en: 'ARCHIVE',
        desc: '其他分类文章归档',
        icon: 'folder',
        href: ext.href,
        count: ext.count,
        order: 100 + i
      });
    }

    // 文章多的分类排在最前面，方便直达
    combined.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.order - b.order;
    });

    var cardsHtml = combined.map(function (item) {
      var iconSvg = CATEGORY_ICONS[item.icon] || CATEGORY_ICONS.folder;
      var hasPosts = item.count > 0 && item.href;
      var tag = hasPosts ? 'a' : 'div';
      var attrs = hasPosts
        ? 'href="' + escapeHtml(item.href) + '" class="btf-home-cat-card is-active" title="' + escapeHtml(item.name + ' · ' + item.desc) + '"'
        : 'class="btf-home-cat-card is-empty" title="' + escapeHtml(item.name + ' · 暂无文章（' + item.desc + '）') + '"';

      return (
        '<' + tag + ' ' + attrs + '>' +
          '<span class="btf-home-cat-icon" aria-hidden="true">' + iconSvg + '</span>' +
          '<span class="btf-home-cat-text">' +
            '<span class="btf-home-cat-name">' + escapeHtml(item.name) + '</span>' +
            '<span class="btf-home-cat-en">' + escapeHtml(item.en) + '</span>' +
          '</span>' +
          '<span class="btf-home-cat-meta">' +
            '<span class="btf-home-cat-count">' + item.count + ' 篇</span>' +
            '<span class="btf-home-cat-arrow" aria-hidden="true">↗</span>' +
          '</span>' +
        '</' + tag + '>'
      );
    }).join('');

    var dock = document.createElement('section');
    dock.id = 'btf-home-categories';
    dock.className = 'btf-home-cat-dock';
    dock.innerHTML =
      '<div class="btf-home-cat-header">' +
        '<div class="btf-home-cat-heading">' +
          '<span class="btf-home-cat-title">Personal Archive · 常用分类</span>' +
          '<span class="btf-home-cat-sub">按文章数量优先展示，点击直达对应专栏</span>' +
        '</div>' +
        '<a href="/categories/" class="btf-home-cat-all">全部分类 ↗</a>' +
      '</div>' +
      '<div class="btf-home-cat-grid">' + cardsHtml + '</div>';

    recentPosts.insertBefore(dock, postItems);
  }

  var WALINE_SERVER_URL = 'https://sumiya-waline.sumiya080517.workers.dev';
  var WALINE_CSS_URL = 'https://cdn.jsdelivr.net/npm/@waline/client@3.16.2/dist/waline.css';
  var WALINE_JS_URL = 'https://cdn.jsdelivr.net/npm/@waline/client@3.16.2/dist/waline.js';

  function mountHomeWaline(initFn, wrap) {
    if (!wrap || typeof initFn !== 'function') return;
    if (window.__btfHomeWaline && typeof window.__btfHomeWaline.destroy === 'function') {
      try {
        window.__btfHomeWaline.destroy();
      } catch (e) {}
      window.__btfHomeWaline = null;
    }
    window.__btfHomeWaline = initFn({
      el: wrap,
      serverURL: WALINE_SERVER_URL,
      path: '/home-guestbook',
      lang: 'zh-CN',
      dark: 'html[data-theme="dark"]',
      pageview: false,
      comment: false,
      placeholder: '无需登录，填个昵称就能留下脚印 ~'
    });
  }

  function injectHomeComments(recentPosts) {
    if (document.getElementById('btf-home-comments')) return;

    var commentBox = document.createElement('section');
    commentBox.id = 'btf-home-comments';
    commentBox.className = 'btf-home-comments';
    commentBox.innerHTML =
      '<div class="btf-home-comments-head">' +
        '<div class="btf-home-comments-title"><i class="fas fa-comments"></i><span>留言板 · Guestbook</span></div>' +
        '<span class="btf-home-comments-sub">无需登录，填个昵称即可留言、换友链或随便聊聊 ~</span>' +
      '</div>' +
      '<div id="home-waline-wrap"></div>';

    recentPosts.appendChild(commentBox);

    var wrap = commentBox.querySelector('#home-waline-wrap');
    if (!wrap) return;

    if (window.walineFn) {
      mountHomeWaline(window.walineFn, wrap);
      return;
    }

    var cssPromise =
      window.btf && typeof window.btf.getCSS === 'function'
        ? window.btf.getCSS(WALINE_CSS_URL)
        : new Promise(function (resolve) {
            if (document.querySelector('link[href="' + WALINE_CSS_URL + '"]')) {
              resolve();
              return;
            }
            var link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = WALINE_CSS_URL;
            link.onload = resolve;
            link.onerror = resolve;
            document.head.appendChild(link);
          });

    cssPromise
      .then(function () {
        return import(WALINE_JS_URL);
      })
      .then(function (mod) {
        var initFn = mod.init || (window.Waline && window.Waline.init);
        if (initFn) {
          window.walineFn = initFn;
          mountHomeWaline(initFn, wrap);
        }
      })
      .catch(function (err) {
        console.warn('[Waline] 首页留言板加载失败:', err);
      });
  }

  function injectHomeDecorations() {
    var pathname = window.location.pathname || '/';
    if (pathname !== '/' && pathname !== '/index.html') return;

    var recentPosts = document.getElementById('recent-posts');
    var postItems = recentPosts && recentPosts.querySelector('.recent-post-items');
    if (!recentPosts || !postItems) return;

    // 1. 首页顶部：简洁公告滚动条 + 原创技术栈徽章条
    if (!document.getElementById('btf-retro-header-strip')) {
      var strip = document.createElement('div');
      strip.id = 'btf-retro-header-strip';
      strip.className = 'btf-retro-strip';
      strip.innerHTML =
        '<div class="btf-marquee-bar">' +
          '<span class="btf-marquee-badge">NOTICE</span>' +
          '<div class="btf-marquee-track">' +
            '<div class="btf-marquee-text">欢迎来到 Sumiya の Blog — 记录技术折腾、建站笔记与日常随想，欢迎在文章末尾或首页留言板交流。</div>' +
          '</div>' +
        '</div>' +
        '<div class="btf-blinkies-row" aria-label="Site Badges">' +
          '<span class="btf-stamp btf-stamp-mint"><b>SUMIYA.BLOG</b><small>PAGES.DEV</small></span>' +
          '<span class="btf-stamp btf-stamp-blue"><b>HEXO 8.1</b><small>STATIC GEN</small></span>' +
          '<span class="btf-stamp btf-stamp-lav"><b>BUTTERFLY</b><small>THEME 5.7</small></span>' +
          '<span class="btf-stamp btf-stamp-teal"><b>CLOUDFLARE</b><small>PAGES + R2</small></span>' +
          '<span class="btf-stamp btf-stamp-peach"><b>OBSIDIAN</b><small>MARKDOWN</small></span>' +
          '<span class="btf-stamp btf-stamp-pink"><b>WALINE</b><small>COMMENTS</small></span>' +
          '<a href="/atom.xml" class="btf-stamp btf-stamp-orange" title="RSS 订阅"><b>RSS FEED</b><small>ATOM.XML</small></a>' +
        '</div>';
      recentPosts.insertBefore(strip, postItems);
    }

    // 2. 首页热门分类直达区（按文章数排序）
    injectHomeCategoryDock(recentPosts, postItems);

    // 3. 首页底部：Win98 updates.txt 记事本 + 实时迷你月历
    if (!document.getElementById('btf-retro-bottom-bento')) {
      var cal = buildCalendarHTML();
      var yearText = getYearProgressText();
      var updatesHtml = UPDATES_LIST.map(function (u) {
        return '<div class="btf-update-line"><b>[' + u.date + ']</b> ' + u.text + '</div>';
      }).join('') + '<div class="btf-update-line btf-blink-cursor">_</div>';

      var bento = document.createElement('div');
      bento.id = 'btf-retro-bottom-bento';
      bento.className = 'btf-bento-grid';
      bento.innerHTML =
        '<section class="btf-win98-window">' +
          '<div class="btf-win98-titlebar">' +
            '<span>📄 updates.txt - 记事本</span>' +
            '<div class="btf-win98-controls"><span>_</span><span>□</span><span>×</span></div>' +
          '</div>' +
          '<div class="btf-win98-menubar">文件(F) &nbsp; 编辑(E) &nbsp; 格式(O) &nbsp; 查看(V) &nbsp; 帮助(H)</div>' +
          '<div class="btf-win98-notepad">' + updatesHtml + '</div>' +
        '</section>' +
        '<section class="btf-cal-card">' +
          '<div class="btf-cal-head"><span>📅 ' + cal.title + '</span><span>✦</span></div>' +
          '<div class="btf-cal-body">' +
            '<div class="btf-mini-cal">' + cal.table + '</div>' +
            '<div class="btf-cal-quote">' + yearText + '</div>' +
          '</div>' +
        '</section>';
      recentPosts.appendChild(bento);
    }

    // 4. 首页最下方：Waline 留言板
    injectHomeComments(recentPosts);
  }

  function injectAsideDecorations() {
    var aside = document.getElementById('aside-content');
    if (!aside) return;

    // 1. 头像上方气泡（原创中文文案，点击可切换短句）
    var cardInfo = aside.querySelector('.card-info');
    var avatarImg = cardInfo && cardInfo.querySelector('.avatar-img');
    if (cardInfo && avatarImg && !document.getElementById('btf-avatar-bubble')) {
      var bubbleIdx = 0;
      var bubble = document.createElement('div');
      bubble.id = 'btf-avatar-bubble';
      bubble.className = 'btf-speech-bubble';
      bubble.title = '点击切换一句';
      bubble.textContent = BUBBLE_GREETINGS[0];
      bubble.addEventListener('click', function () {
        bubbleIdx = (bubbleIdx + 1) % BUBBLE_GREETINGS.length;
        bubble.textContent = BUBBLE_GREETINGS[bubbleIdx];
      });
      cardInfo.insertBefore(bubble, avatarImg);
    }

    // 2. 侧边栏「站点徽章与友链」卡片
    var announcement = aside.querySelector('.card-announcement');
    if (announcement && !document.getElementById('btf-linkme-card')) {
      var linkCard = document.createElement('div');
      linkCard.id = 'btf-linkme-card';
      linkCard.className = 'card-widget btf-linkme-card';
      linkCard.innerHTML =
        '<div class="item-headline"><i class="fas fa-link" style="color:#5ea377;"></i><span>站点徽章 &amp; 友链</span></div>' +
        '<div class="btf-linkme-inner">' +
          '<span class="btf-stamp btf-stamp-mint btf-stamp-lg"><b>SUMIYA.BLOG</b><small>my-blog</small></span>' +
          '<p class="btf-linkme-tip">交换友链可使用下方 HTML 代码：</p>' +
          '<textarea class="btf-linkme-code" readonly onclick="this.select()"><a href="https://sumiya-blog.pages.dev/" target="_blank">SumiyaのBlog</a></textarea>' +
        '</div>';
      announcement.insertAdjacentElement('afterend', linkCard);
    }
  }

  // 轻量点击微光特效（仅点击时触发，不随鼠标移动乱飞）
  function spawnSparkle(x, y) {
    var symbols = ['✦', '★', '·'];
    var colors = ['#5ea377', '#3b82f6', '#14b8a6', '#f59e0b'];

    for (var i = 0; i < 4; i++) {
      var el = document.createElement('span');
      el.className = 'btf-sparkle-particle';
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      el.style.left = (x + (Math.random() - 0.5) * 18) + 'px';
      el.style.top = (y + (Math.random() - 0.5) * 16) + 'px';
      el.style.fontSize = (11 + Math.random() * 5) + 'px';
      el.style.setProperty('--dx', ((Math.random() - 0.5) * 38) + 'px');
      el.style.setProperty('--dy', (-20 - Math.random() * 24) + 'px');
      document.body.appendChild(el);
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 720);
      })(el);
    }
  }

  function initSparkles() {
    if (window.__btfSparklesInited) return;
    window.__btfSparklesInited = true;

    document.addEventListener('click', function (e) {
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      spawnSparkle(e.clientX, e.clientY);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPersonalArchiveCategories() {
    var bodyWrap = document.getElementById('body-wrap');
    if (!bodyWrap || !bodyWrap.classList.contains('type-categories')) return;

    var container = document.querySelector('#page .category-lists');
    if (!container || document.getElementById('pa-archive-root')) return;

    var rawList = container.querySelector('ul.category-list');
    var parsed = extractCategoriesFromDom(
      rawList,
      'li.category-list-item',
      'category-list-link',
      'category-list-count',
      null
    );
    var actualMap = parsed.actualMap;
    var extraItems = parsed.extraItems;
    if (rawList) {
      rawList.style.display = 'none';
    }

    function buildRowHtml(item) {
      var iconSvg = CATEGORY_ICONS[item.icon] || CATEGORY_ICONS.folder;
      var hasPosts = item.count > 0 && item.href;
      var tag = hasPosts ? 'a' : 'div';
      var attrs = hasPosts
        ? 'href="' + escapeHtml(item.href) + '" class="pa-item is-active"'
        : 'class="pa-item is-empty" title="该分类下暂无文章"';
      var countLabel = item.count + ' 篇';

      return (
        '<' + tag + ' ' + attrs + '>' +
          '<div class="pa-icon-box" aria-hidden="true">' + iconSvg + '</div>' +
          '<div class="pa-info">' +
            '<div class="pa-title">' + escapeHtml(item.name) + '</div>' +
            '<div class="pa-en">' + escapeHtml(item.en) + '</div>' +
            '<div class="pa-desc">' + escapeHtml(item.desc) + '</div>' +
          '</div>' +
          '<div class="pa-right">' +
            '<span class="pa-count">' + countLabel + '</span>' +
            '<span class="pa-arrow" aria-hidden="true">↗</span>' +
          '</div>' +
        '</' + tag + '>'
      );
    }

    var presetRows = CATEGORY_ARCHIVE_META.map(function (meta) {
      var found = actualMap[meta.name];
      return buildRowHtml({
        name: meta.name,
        en: meta.en,
        desc: meta.desc,
        icon: meta.icon,
        href: found ? found.href : '',
        count: found ? found.count : 0
      });
    }).join('');

    var extraSectionHtml = '';
    if (extraItems.length > 0) {
      var extraRows = extraItems.map(function (item) {
        return buildRowHtml({
          name: item.name,
          en: 'CUSTOM ARCHIVE',
          desc: '历史或自定义归档分类',
          icon: 'folder',
          href: item.href,
          count: item.count
        });
      }).join('');

      extraSectionHtml =
        '<div class="pa-extra-section">' +
          '<div class="pa-extra-head">' +
            '<span>其他归档</span>' +
            '<span class="pa-extra-en">OTHER ARCHIVES</span>' +
          '</div>' +
          '<div class="pa-card-shell">' +
            '<div class="pa-list">' + extraRows + '</div>' +
          '</div>' +
        '</div>';
    }

    var root = document.createElement('div');
    root.id = 'pa-archive-root';
    root.className = 'pa-archive-root';
    root.innerHTML =
      '<div class="pa-header">' +
        '<h2 class="pa-main-title">Personal Archive</h2>' +
        '<p class="pa-main-subtitle">A little corner of my world.</p>' +
      '</div>' +
      '<div class="pa-card-shell">' +
        '<div class="pa-list">' + presetRows + '</div>' +
        '<div class="pa-footer-note">A collection of thoughts, memories and discoveries.</div>' +
      '</div>' +
      extraSectionHtml;

    container.appendChild(root);
  }

  var WALINE_EMOJI_ALLOWED_HOSTS = {
    'unpkg.com': '/@waline/emojis@',
    'cdn.jsdelivr.net': '/npm/@waline/emojis@',
    'fastly.jsdelivr.net': '/npm/@waline/emojis@',
    'registry.npmmirror.com': '/@waline/emojis@'
  };

  function normalizeTrustedEmojiUrl(rawUrl) {
    if (!rawUrl) return null;
    var candidate = String(rawUrl).trim();
    if (candidate.indexOf('//') === 0) {
      candidate = 'https:' + candidate;
    }
    var parsed;
    try {
      parsed = new URL(candidate);
    } catch (e) {
      return null;
    }
    if (parsed.protocol !== 'https:') return null;
    var expectedPrefix = WALINE_EMOJI_ALLOWED_HOSTS[parsed.hostname];
    if (!expectedPrefix || parsed.pathname.indexOf(expectedPrefix) !== 0) return null;
    if (!/\.(png|gif|webp|jpe?g)$/i.test(parsed.pathname)) return null;

    // 国内访问 jsDelivr 通常比 unpkg 更稳定，保持同一版本号路径映射
    if (parsed.hostname === 'unpkg.com') {
      return 'https://cdn.jsdelivr.net/npm' + parsed.pathname;
    }
    return parsed.href;
  }

  function createSafeWalineEmojiElement(rawTag) {
    if (!rawTag || rawTag.length > 512) return null;
    if (!/^<img\s+[\s\S]*>$/i.test(rawTag)) return null;

    var classMatch = rawTag.match(/\bclass\s*=\s*["“”']([^"“”'<>]+)["“”']/i);
    if (!classMatch || classMatch[1].trim() !== 'wl-emoji') return null;

    var srcMatch = rawTag.match(/\bsrc\s*=\s*["“”']([^"“”'<>\s]+)["“”']/i);
    if (!srcMatch) return null;

    var safeSrc = normalizeTrustedEmojiUrl(srcMatch[1]);
    if (!safeSrc) return null;

    var altMatch = rawTag.match(/\balt\s*=\s*["“”']([^"“”'<>]*)["“”']/i);
    var img = document.createElement('img');
    img.className = 'wl-emoji';
    img.src = safeSrc;
    img.alt = altMatch ? altMatch[1] : '';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    return img;
  }

  function repairWalineEmojiInElement(el) {
    if (!el || !el.textContent || el.textContent.indexOf('<img') === -1 || el.textContent.indexOf('wl-emoji') === -1) {
      return;
    }

    // 处理 1：@waline/worker 的 linkify 将 src URL 包成 <a> 的三节点模式
    // [Text: ...<img class=“wl-emoji” src=“] [A: //unpkg.com/...] [Text: ” alt=“...”>...]
    var i = 0;
    while (i + 2 < el.childNodes.length) {
      var prevNode = el.childNodes[i];
      var linkNode = el.childNodes[i + 1];
      var nextNode = el.childNodes[i + 2];

      if (
        prevNode.nodeType === 3 &&
        linkNode.nodeType === 1 &&
        linkNode.tagName === 'A' &&
        nextNode.nodeType === 3
      ) {
        var prevText = prevNode.nodeValue || '';
        var nextText = nextNode.nodeValue || '';
        var openIdx = prevText.lastIndexOf('<img ');
        var closeIdx = nextText.indexOf('>');

        if (openIdx !== -1 && prevText.indexOf('>', openIdx) === -1 && closeIdx !== -1) {
          var href = linkNode.getAttribute('href') || linkNode.textContent || '';
          var rawTag = prevText.slice(openIdx) + href + nextText.slice(0, closeIdx + 1);
          var emojiImg = createSafeWalineEmojiElement(rawTag);

          if (emojiImg) {
            var before = prevText.slice(0, openIdx);
            var after = nextText.slice(closeIdx + 1);

            if (before) {
              prevNode.nodeValue = before;
              el.insertBefore(emojiImg, linkNode);
              el.removeChild(linkNode);
              if (after) {
                nextNode.nodeValue = after;
              } else {
                el.removeChild(nextNode);
              }
              i += 1;
            } else {
              el.insertBefore(emojiImg, prevNode);
              el.removeChild(prevNode);
              el.removeChild(linkNode);
              if (after) {
                nextNode.nodeValue = after;
              } else {
                el.removeChild(nextNode);
              }
            }
            continue;
          }
        }
      }
      i += 1;
    }

    // 处理 2：纯文本节点内未被 linkify 拆分的转义 <img class="wl-emoji" ...>
    var textRegex = /<img\s+[^>]*>/gi;
    var j = 0;
    while (j < el.childNodes.length) {
      var node = el.childNodes[j];
      if (node.nodeType === 3 && node.nodeValue && node.nodeValue.indexOf('<img') !== -1) {
        var text = node.nodeValue;
        var match;
        var lastIndex = 0;
        var frag = null;
        textRegex.lastIndex = 0;

        while ((match = textRegex.exec(text)) !== null) {
          var imgEl = createSafeWalineEmojiElement(match[0]);
          if (!imgEl) continue;
          if (!frag) frag = document.createDocumentFragment();
          if (match.index > lastIndex) {
            frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
          }
          frag.appendChild(imgEl);
          lastIndex = match.index + match[0].length;
        }

        if (frag) {
          if (lastIndex < text.length) {
            frag.appendChild(document.createTextNode(text.slice(lastIndex)));
          }
          var addedCount = frag.childNodes.length;
          el.replaceChild(frag, node);
          j += addedCount;
          continue;
        }
      }
      j += 1;
    }
  }

  function repairAllWalineEmojis(root) {
    var scope = root || document;
    var targets = scope.querySelectorAll
      ? scope.querySelectorAll('.wl-content p, .wl-content li, .wl-content blockquote')
      : [];
    for (var i = 0; i < targets.length; i++) {
      repairWalineEmojiInElement(targets[i]);
    }
  }

  function initWalineEmojiFixer() {
    repairAllWalineEmojis(document);
    if (window.__btfWalineEmojiObserverInited || typeof MutationObserver !== 'function') return;
    window.__btfWalineEmojiObserverInited = true;

    var timer = null;
    var observer = new MutationObserver(function (mutations) {
      var shouldScan = false;
      for (var i = 0; i < mutations.length; i++) {
        var target = mutations[i].target;
        if (target && target.closest && target.closest('#waline-wrap, #home-waline, .wl-cards, .wl-content')) {
          shouldScan = true;
          break;
        }
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (
            n.nodeType === 1 &&
            ((n.matches && n.matches('.wl-cards, .wl-card, .wl-content, #waline-wrap, #home-waline')) ||
              (n.querySelector && n.querySelector('.wl-content')))
          ) {
            shouldScan = true;
            break;
          }
        }
        if (shouldScan) break;
      }

      if (!shouldScan) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        repairAllWalineEmojis(document);
      }, 60);
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  function initDecorations() {
    injectHomeDecorations();
    injectAsideDecorations();
    renderPersonalArchiveCategories();
    initWalineEmojiFixer();
    initSparkles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDecorations);
  } else {
    initDecorations();
  }
  document.addEventListener('pjax:complete', initDecorations);
})();
