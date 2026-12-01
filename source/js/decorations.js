(function () {
  var UPDATES_LIST = [
    { date: '2026-12-01', text: '优化全屏 Butterfly 界面，定制淡薄荷绿配色与复古小挂件' },
    { date: '2026-12-01', text: '主题主色调调整为 PANTONE 9063 U 淡薄荷绿 (#E4F4E9)' },
    { date: '2026-11-26', text: '发布《Blog创建说明》，接入 Giscus 评论、搜索与友链' },
    { date: '2026-11-25', text: 'SumiyaのBlog 正式上线运行' }
  ];

  var BUBBLE_GREETINGS = [
    '你好，欢迎路过这里',
    '至死忠于内心',
    '缓慢记录生活与折腾',
    '喝杯茶，随便逛逛吧'
  ];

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

  function injectHomeDecorations() {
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
            '<div class="btf-marquee-text">欢迎来到 Sumiya の Blog — 记录技术折腾、建站笔记与日常随想，欢迎在文章末尾留言交流。</div>' +
          '</div>' +
        '</div>' +
        '<div class="btf-blinkies-row" aria-label="Site Badges">' +
          '<span class="btf-stamp btf-stamp-mint"><b>SUMIYA.BLOG</b><small>PAGES.DEV</small></span>' +
          '<span class="btf-stamp btf-stamp-blue"><b>HEXO 8.1</b><small>STATIC GEN</small></span>' +
          '<span class="btf-stamp btf-stamp-lav"><b>BUTTERFLY</b><small>THEME 5.7</small></span>' +
          '<span class="btf-stamp btf-stamp-teal"><b>CLOUDFLARE</b><small>PAGES + R2</small></span>' +
          '<span class="btf-stamp btf-stamp-peach"><b>OBSIDIAN</b><small>MARKDOWN</small></span>' +
          '<span class="btf-stamp btf-stamp-pink"><b>GISCUS</b><small>COMMENTS</small></span>' +
          '<a href="/atom.xml" class="btf-stamp btf-stamp-orange" title="RSS 订阅"><b>RSS FEED</b><small>ATOM.XML</small></a>' +
        '</div>';
      recentPosts.insertBefore(strip, postItems);
    }

    // 2. 首页底部：Win98 updates.txt 记事本 + 实时迷你月历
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
