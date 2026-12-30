(() => {
  if (window.__SUMIYA_MUSIC_INITIALIZED__) return;
  window.__SUMIYA_MUSIC_INITIALIZED__ = true;

  const STORAGE_KEY = 'sumiya_music_prefs_v2';
  const MODES = [
    { key: 'list', icon: 'fas fa-repeat', label: '列表循环' },
    { key: 'single', icon: 'fas fa-rotate-right', label: '单曲循环' },
    { key: 'random', icon: 'fas fa-shuffle', label: '随机播放' },
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        volume: typeof parsed.volume === 'number' ? Math.min(1, Math.max(0, parsed.volume)) : 0.7,
        mode: MODES.some((m) => m.key === parsed.mode) ? parsed.mode : 'list',
        open: Boolean(parsed.open),
        index: Number.isInteger(parsed.index) && parsed.index >= 0 ? parsed.index : 0,
      };
    } catch {
      return { volume: 0.7, mode: 'list', open: false, index: 0 };
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function init() {
    const playlist = Array.isArray(window.__BTF_MUSIC_LIST__) ? window.__BTF_MUSIC_LIST__ : [];
    if (!playlist.length) return;
    if (document.getElementById('sumiya-music-widget')) return;

    const prefs = loadPrefs();
    let currentIndex = prefs.index < playlist.length ? prefs.index : 0;
    let lastVolume = prefs.volume > 0 ? prefs.volume : 0.7;

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = prefs.volume;

    // 圆形悬浮组件 + 可展开音乐条容器
    const widget = document.createElement('div');
    widget.id = 'sumiya-music-widget';
    widget.setAttribute('role', 'region');
    widget.setAttribute('aria-label', '轻音乐播放器');
    widget.innerHTML =
      '<button id="sumiya-music-orb" type="button" aria-expanded="false" aria-controls="sumiya-music-bar" title="展开 / 收起音乐条">' +
        '<i class="fas fa-compact-disc" aria-hidden="true"></i>' +
      '</button>' +
      '<div id="sumiya-music-bar" aria-hidden="true">' +
        '<div class="smb-inner">' +
          '<div class="smb-controls">' +
            '<button type="button" class="smb-btn smb-btn-prev" title="上一首" aria-label="上一首"><i class="fas fa-backward-step"></i></button>' +
            '<button type="button" class="smb-btn smb-btn-play" title="播放 / 暂停" aria-label="播放或暂停"><i class="fas fa-play"></i></button>' +
            '<button type="button" class="smb-btn smb-btn-next" title="下一首" aria-label="下一首"><i class="fas fa-forward-step"></i></button>' +
          '</div>' +
          '<div class="smb-track-text">' +
            '<span class="smb-title"></span><span class="smb-sep"> - </span><span class="smb-artist"></span>' +
          '</div>' +
          '<div class="smb-progress-wrap">' +
            '<div class="smb-seek" title="点击调整进度">' +
              '<div class="smb-seek-track"><div class="smb-seek-fill"></div></div>' +
            '</div>' +
            '<span class="smb-time">00:00 / 00:00</span>' +
          '</div>' +
          '<div class="smb-extras">' +
            '<button type="button" class="smb-btn smb-btn-mode" title="列表循环" aria-label="切换播放模式"><i class="fas fa-repeat"></i></button>' +
            '<div class="smb-volume-wrap">' +
              '<button type="button" class="smb-btn smb-btn-mute" title="静音 / 取消静音" aria-label="静音"><i class="fas fa-volume-high"></i></button>' +
              '<input type="range" class="smb-volume-slider" min="0" max="1" step="0.02" aria-label="音量">' +
            '</div>' +
            '<button type="button" class="smb-btn smb-btn-list" title="播放列表" aria-label="播放列表"><i class="fas fa-list-ul"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="smb-edge-progress" title="点击跳转进度">' +
          '<div class="smb-edge-progress-bg"><div class="smb-edge-progress-fill"></div></div>' +
        '</div>' +
      '</div>';

    // 歌单弹出面板
    const panel = document.createElement('div');
    panel.id = 'sumiya-music-playlist';
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML =
      '<div class="smb-pl-header">' +
        '<span><i class="fas fa-music" style="color:#5ea377;margin-right:6px;"></i>Light Music 歌单</span>' +
        `<span class="smb-pl-count">${playlist.length} 首</span>` +
      '</div>' +
      '<ul class="smb-pl-list"></ul>';

    document.body.appendChild(widget);
    document.body.appendChild(panel);

    const els = {
      orb: widget.querySelector('#sumiya-music-orb'),
      bar: widget.querySelector('#sumiya-music-bar'),
      edgeProgress: widget.querySelector('.smb-edge-progress'),
      edgeFill: widget.querySelector('.smb-edge-progress-fill'),
      prevBtn: widget.querySelector('.smb-btn-prev'),
      playBtn: widget.querySelector('.smb-btn-play'),
      playIcon: widget.querySelector('.smb-btn-play i'),
      nextBtn: widget.querySelector('.smb-btn-next'),
      title: widget.querySelector('.smb-title'),
      artist: widget.querySelector('.smb-artist'),
      trackText: widget.querySelector('.smb-track-text'),
      seek: widget.querySelector('.smb-seek'),
      seekFill: widget.querySelector('.smb-seek-fill'),
      time: widget.querySelector('.smb-time'),
      modeBtn: widget.querySelector('.smb-btn-mode'),
      modeIcon: widget.querySelector('.smb-btn-mode i'),
      muteBtn: widget.querySelector('.smb-btn-mute'),
      muteIcon: widget.querySelector('.smb-btn-mute i'),
      volumeSlider: widget.querySelector('.smb-volume-slider'),
      listBtn: widget.querySelector('.smb-btn-list'),
      plList: panel.querySelector('.smb-pl-list'),
    };

    els.volumeSlider.value = String(audio.volume);

    function renderPlaylist() {
      els.plList.innerHTML = playlist
        .map((track, idx) => {
          const isCurrent = idx === currentIndex;
          const marker = isCurrent ? '<i class="fas fa-volume-high"></i>' : String(idx + 1);
          return (
            `<li class="smb-pl-item${isCurrent ? ' is-current' : ''}" data-index="${idx}">` +
              `<span class="smb-pl-index">${marker}</span>` +
              `<span class="smb-pl-name">${escapeHtml(track.title)} <span class="smb-pl-artist">- ${escapeHtml(track.artist)}</span></span>` +
            '</li>'
          );
        })
        .join('');
    }

    function updatePlayState(playing) {
      widget.classList.toggle('is-playing', playing);
      els.playIcon.className = playing ? 'fas fa-pause' : 'fas fa-play';
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
      }
    }

    function updateVolumeUI() {
      const vol = audio.muted ? 0 : audio.volume;
      els.volumeSlider.value = String(vol);
      if (vol === 0) {
        els.muteIcon.className = 'fas fa-volume-xmark';
      } else if (vol < 0.5) {
        els.muteIcon.className = 'fas fa-volume-low';
      } else {
        els.muteIcon.className = 'fas fa-volume-high';
      }
    }

    function updateModeUI() {
      const modeObj = MODES.find((m) => m.key === prefs.mode) || MODES[0];
      els.modeIcon.className = modeObj.icon;
      els.modeBtn.title = `播放模式：${modeObj.label}`;
      els.modeBtn.setAttribute('aria-label', modeObj.label);
    }

    function setPlaylistOpen(open) {
      panel.classList.toggle('is-open', open);
      panel.setAttribute('aria-hidden', String(!open));
      els.listBtn.classList.toggle('is-active', open);
    }

    function setBarOpen(open) {
      prefs.open = open;
      widget.classList.toggle('is-open', open);
      els.orb.setAttribute('aria-expanded', String(open));
      els.bar.setAttribute('aria-hidden', String(!open));
      if (!open) setPlaylistOpen(false);
      savePrefs(prefs);
    }

    function updateMediaSession(track) {
      if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title || '',
        artist: track.artist || '',
        album: 'SumiyaのBlog · Light Music',
      });
    }

    function loadTrack(index, autoplay) {
      currentIndex = (index + playlist.length) % playlist.length;
      prefs.index = currentIndex;
      savePrefs(prefs);

      const track = playlist[currentIndex];
      audio.src = track.url;
      els.title.textContent = track.title || '';
      els.artist.textContent = track.artist || '';
      const displayLabel = `${track.title || ''} - ${track.artist || ''}`;
      els.trackText.title = displayLabel;
      els.orb.title = `${displayLabel}（点击展开 / 收起音乐条）`;
      els.edgeFill.style.width = '0%';
      els.seekFill.style.width = '0%';
      els.time.textContent = '00:00 / 00:00';

      renderPlaylist();
      updateMediaSession(track);

      if (autoplay) {
        audio.play().catch(() => updatePlayState(false));
      } else {
        updatePlayState(false);
      }
    }

    function pickNextIndex(step) {
      if (prefs.mode === 'random' && playlist.length > 1) {
        let next = currentIndex;
        while (next === currentIndex) {
          next = Math.floor(Math.random() * playlist.length);
        }
        return next;
      }
      return (currentIndex + step + playlist.length) % playlist.length;
    }

    function seekFromEvent(e, container) {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const rect = container.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    }

    // 圆形按钮：点一下展开，再点一下关闭（不中断播放）
    els.orb.addEventListener('click', () => {
      setBarOpen(!widget.classList.contains('is-open'));
    });

    els.playBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    els.prevBtn.addEventListener('click', () => loadTrack(pickNextIndex(-1), true));
    els.nextBtn.addEventListener('click', () => loadTrack(pickNextIndex(1), true));

    els.edgeProgress.addEventListener('click', (e) => seekFromEvent(e, els.edgeProgress));
    els.seek.addEventListener('click', (e) => seekFromEvent(e, els.seek));

    els.modeBtn.addEventListener('click', () => {
      const idx = MODES.findIndex((m) => m.key === prefs.mode);
      prefs.mode = MODES[(idx + 1) % MODES.length].key;
      updateModeUI();
      savePrefs(prefs);
    });

    els.muteBtn.addEventListener('click', () => {
      if (audio.muted || audio.volume === 0) {
        audio.muted = false;
        audio.volume = lastVolume > 0 ? lastVolume : 0.7;
      } else {
        lastVolume = audio.volume;
        audio.muted = true;
      }
      prefs.volume = audio.volume;
      updateVolumeUI();
      savePrefs(prefs);
    });

    els.volumeSlider.addEventListener('input', () => {
      const val = Number(els.volumeSlider.value);
      audio.volume = val;
      audio.muted = val === 0;
      if (val > 0) lastVolume = val;
      prefs.volume = val;
      updateVolumeUI();
      savePrefs(prefs);
    });

    els.listBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setPlaylistOpen(!panel.classList.contains('is-open'));
    });

    els.plList.addEventListener('click', (e) => {
      const item = e.target.closest('.smb-pl-item');
      if (!item) return;
      const idx = Number(item.dataset.index);
      if (!Number.isInteger(idx)) return;
      if (idx === currentIndex && !audio.paused) {
        audio.pause();
      } else {
        loadTrack(idx, true);
      }
    });

    document.addEventListener('click', (e) => {
      if (!panel.classList.contains('is-open')) return;
      if (!panel.contains(e.target) && !els.listBtn.contains(e.target)) {
        setPlaylistOpen(false);
      }
    });

    audio.addEventListener('play', () => updatePlayState(true));
    audio.addEventListener('pause', () => updatePlayState(false));
    audio.addEventListener('timeupdate', () => {
      const cur = audio.currentTime || 0;
      const dur = audio.duration || 0;
      const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
      els.edgeFill.style.width = `${pct}%`;
      els.seekFill.style.width = `${pct}%`;
      els.time.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    });
    audio.addEventListener('loadedmetadata', () => {
      els.time.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    });
    audio.addEventListener('ended', () => {
      if (prefs.mode === 'single') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        loadTrack(pickNextIndex(1), true);
      }
    });

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('play', () => audio.play().catch(() => {}));
        navigator.mediaSession.setActionHandler('pause', () => audio.pause());
        navigator.mediaSession.setActionHandler('previoustrack', () => loadTrack(pickNextIndex(-1), true));
        navigator.mediaSession.setActionHandler('nexttrack', () => loadTrack(pickNextIndex(1), true));
      } catch {}
    }

    updateModeUI();
    updateVolumeUI();
    loadTrack(currentIndex, false);
    setBarOpen(prefs.open);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
