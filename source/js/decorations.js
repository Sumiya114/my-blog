(function () {
  var UPDATES_LIST = [
    { date: '2026-12-01', text: '给全屏 Butterfly 加上了复古手账小装饰、Win98 记事本与像素徽章 ♪' },
    { date: '2026-12-01', text: '全站切换为 PANTONE 9063 U 淡薄荷绿 (#E4F4E9) 清新配色' },
    { date: '2026-11-26', text: '完成 Blog创建说明 全流程指南，接入 Giscus 评论与搜索' },
    { date: '2026-11-25', text: 'SumiyaのBlog 正式诞生！(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧' }
  ];

  var KAOMOJI_QUOTES = [
    '(｡･ω･｡) 今天也要元气满满地写点东西！',
    '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ 欢迎来到我的数字小角落 ~',
    '(つ´∀｀)つ 累了就休息一下喝杯奶茶吧 ♡',
    '(o´▽`o) 每一篇博客都是一张珍贵的小贴纸 ♪'
  ];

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

  function injectHomeDecorations() {
    var recentPosts = document.getElementById('recent-posts');
    var postItems = recentPosts && recentPosts.querySelector('.recent-post-items');
    if (!recentPosts || !postItems) return;

    // 1. 首页顶部：公告滚动条 + 88x31 像素复古徽章条
    if (!document.getElementById('btf-retro-header-strip')) {
      var strip = document.createElement('div');
      strip.id = 'btf-retro-header-strip';
      strip.className = 'btf-retro-strip';
      strip.innerHTML =
        '<div class="btf-marquee-bar">' +
          '<span class="btf-marquee-badge">📢 NOTICE</span>' +
          '<div class="btf-marquee-track">' +
            '<div class="btf-marquee-text">✧･ﾟ: *✧･ﾟ:* 欢迎光临 Sumiya の 博客！这里记录日常碎片、技术笔记与喜欢的二次元角落 ~ 记得在文章底部留言互动哦 (｡･ω･｡)ﾉ♡ *:･ﾟ✧*:･ﾟ✧</div>' +
          '</div>' +
        '</div>' +
        '<div class="btf-blinkies-row" aria-label="Pixel Badges">' +
          '<span class="btf-stamp btf-stamp-pink"><b>★ SUMIYA ★</b><small>.PAGES.DEV</small></span>' +
          '<span class="btf-stamp btf-stamp-mint"><b>HEXO 8.1</b><small>POWERED</small></span>' +
          '<span class="btf-stamp btf-stamp-lav"><b>BUTTERFLY</b><small>V5.7.2 ♡</small></span>' +
          '<span class="btf-stamp btf-stamp-blue"><b>CLOUDFLARE</b><small>PAGES + R2</small></span>' +
          '<span class="btf-stamp btf-stamp-peach"><b>OBSIDIAN</b><small>MARKDOWN</small></span>' +
          '<span class="btf-stamp btf-stamp-lemon"><b>100% HAND</b><small>CRAFTED ★</small></span>' +
          '<a href="/atom.xml" class="btf-stamp btf-stamp-orange" title="RSS 订阅"><b>RSS FEED</b><small>ATOM.XML</small></a>' +
        '</div>';
      recentPosts.insertBefore(strip, postItems);
    }

    // 2. 首页底部：Win98 updates.txt 记事本 + 迷你像素月历双拼贴
    if (!document.getElementById('btf-retro-bottom-bento')) {
      var cal = buildCalendarHTML();
      var quote = KAOMOJI_QUOTES[new Date().getDate() % KAOMOJI_QUOTES.length];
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
          '<div class="btf-cal-head"><span>📅 ' + cal.title + '</span><span>♡</span></div>' +
          '<div class="btf-cal-body">' +
            '<div class="btf-mini-cal">' + cal.table + '</div>' +
            '<div class="btf-cal-quote">' + quote + '</div>' +
          '</div>' +
        '</section>';
      recentPosts.appendChild(bento);
    }
  }

  function injectAsideDecorations() {
    var aside = document.getElementById('aside-content');
    if (!aside) return;

    // 1. 头像上方对话气泡
    var cardInfo = aside.querySelector('.card-info');
    var avatarImg = cardInfo && cardInfo.querySelector('.avatar-img');
    if (cardInfo && avatarImg && !document.getElementById('btf-avatar-bubble')) {
      var bubble = document.createElement('div');
      bubble.id = 'btf-avatar-bubble';
      bubble.className = 'btf-speech-bubble';
      bubble.textContent = 'Hi random person! (｡･ω･｡)';
      cardInfo.insertBefore(bubble, avatarImg);
    }

    // 2. 侧边栏「My Site Button & Link Me」小挂件卡片
    var announcement = aside.querySelector('.card-announcement');
    if (announcement && !document.getElementById('btf-linkme-card')) {
      var linkCard = document.createElement('div');
      linkCard.id = 'btf-linkme-card';
      linkCard.className = 'card-widget btf-linkme-card';
      linkCard.innerHTML =
        '<div class="item-headline"><i class="fas fa-heart" style="color:#ec4899;"></i><span>我的小徽章 &amp; 友链</span></div>' +
        '<div class="btf-linkme-inner">' +
          '<span class="btf-stamp btf-stamp-mint btf-stamp-lg"><b>★ Sumiya ★</b><small>my-blog</small></span>' +
          '<p class="btf-linkme-tip">欢迎交换友链代码（点击全选）：</p>' +
          '<textarea class="btf-linkme-code" readonly onclick="this.select()"><a href="https://sumiya-blog.pages.dev/" target="_blank">SumiyaのBlog</a></textarea>' +
        '</div>';
      announcement.insertAdjacentElement('afterend', linkCard);
    }
  }

  // 轻量可爱的像素小星星点击 & 拖尾特效（纯原生 DOM，零外部脚本依赖）
  function spawnSparkle(x, y, isBurst) {
    var symbols = ['✦', '♡', '★', '♪', '✿'];
    var colors = ['#5ea377', '#ec4899', '#3b82f6', '#f59e0b', '#8b5cf6'];
    var count = isBurst ? 5 : 1;

    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'btf-sparkle-particle';
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      el.style.left = (x + (Math.random() - 0.5) * (isBurst ? 24 : 10)) + 'px';
      el.style.top = (y + (Math.random() - 0.5) * (isBurst ? 20 : 10)) + 'px';
      el.style.fontSize = (isBurst ? (12 + Math.random() * 6) : (10 + Math.random() * 4)) + 'px';
      el.style.setProperty('--dx', ((Math.random() - 0.5) * 44) + 'px');
      el.style.setProperty('--dy', (-24 - Math.random() * 28) + 'px');
      document.body.appendChild(el);
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 780);
      })(el);
    }
  }

  function initSparkles() {
    if (window.__btfSparklesInited) return;
    window.__btfSparklesInited = true;

    document.addEventListener('click', function (e) {
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      spawnSparkle(e.clientX, e.clientY, true);
    });

    var lastTrail = 0;
    document.addEventListener('mousemove', function (e) {
      var now = Date.now();
      if (now - lastTrail < 95) return;
      lastTrail = now;
      spawnSparkle(e.clientX, e.clientY, false);
    }, { passive: true });
  }

  function initDecorations() {
    injectHomeDecorations();
    injectAsideDecorations();
    initSparkles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDecorations);
  } else {
    initDecorations();
  }
  document.addEventListener('pjax:complete', initDecorations);
})();
