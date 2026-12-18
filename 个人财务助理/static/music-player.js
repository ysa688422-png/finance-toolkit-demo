(() => {
  "use strict";

  const script = document.currentScript;
  const pageKey = script?.dataset.page || "home";
  // 演示版不随附个人曲目。可在本机填写自有曲目配置。
  const TRACKS = {};

  const PARTNER_BY_DAY = ["樱露", "金璃", "紫铃", "樱露", "桃绘", "星澄", "紫铃"];
  const PAGE_ORDER = ["home", "flow", "finance", "assistant", "toolbox", "options", "rewards", "ipo", "stocks"];
  const PLAYLISTS = {};

  const partner = PARTNER_BY_DAY[new Date().getDay()];
  const pageIndex = Math.max(0, PAGE_ORDER.indexOf(pageKey));
  const trackKey = PLAYLISTS[partner]?.[pageIndex];
  const primaryTrack = TRACKS[trackKey];
  if (!primaryTrack) return;
  const fallbackTracks = Object.values(TRACKS)
    .filter((item) => item?.youtube && item.youtube !== primaryTrack.youtube).slice(0, 3);
  const playbackQueue = [primaryTrack, ...fallbackTracks];
  let activeTrackIndex = 0;
  let activeTrack = playbackQueue[activeTrackIndex];

  ["https://www.youtube.com", "https://i.ytimg.com"].forEach((href) => {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  });

  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.4v13.2c0 .8.9 1.3 1.6.9l10.3-6.6c.7-.4.7-1.4 0-1.8L9.6 4.5C8.9 4.1 8 4.6 8 5.4Z"/></svg>';
  const musicIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3v11.2a3.7 3.7 0 1 1-2-3.3V6.6l-8 1.7v8a3.7 3.7 0 1 1-2-3.3V6.7L19 4.1V3Z"/></svg>';

  const player = document.createElement("aside");
  player.className = "demo-music-player";
  player.dataset.state = "idle";
  player.setAttribute("aria-label", `${partner}值班配乐`);
  const streamId = `demo-music-stream-${Date.now()}`;
  player.innerHTML = `
    <div class="demo-music-stream" id="${streamId}"></div>
    <button class="demo-music-play" type="button" title="播放这首歌" aria-label="播放 ${activeTrack.title}">${playIcon}</button>
    <div class="demo-music-copy">
      <div class="demo-music-kicker">${partner}值班 · ${activeTrack.note}</div>
      <div class="demo-music-title">${activeTrack.title}</div>
      <div class="demo-music-artist">${activeTrack.artist}</div>
    </div>
    <button class="demo-music-open" type="button" title="在 YouTube 打开官方音乐" aria-label="在 YouTube 打开官方音乐">${musicIcon}</button>`;
  document.body.appendChild(player);

  const playButton = player.querySelector(".demo-music-play");
  const openButton = player.querySelector(".demo-music-open");
  const kicker = player.querySelector(".demo-music-kicker");
  const title = player.querySelector(".demo-music-title");
  const artist = player.querySelector(".demo-music-artist");
  let isPlaying = false;
  let playerReady = false;
  let pendingPlay = true;
  let autoplayTimer = 0;
  let youtubePlayer = null;

  function updateTrackDisplay(prefix = "") {
    title.textContent = activeTrack.title;
    artist.textContent = activeTrack.artist;
    kicker.textContent = prefix || `${partner}值班 · ${activeTrack.note}`;
    playButton.setAttribute("aria-label", `播放 ${activeTrack.title}`);
  }

  function startPlayback() {
    pendingPlay = true;
    if (!playerReady || !youtubePlayer) return;
    youtubePlayer.setPlaybackQuality("small");
    youtubePlayer.setVolume(65);
    youtubePlayer.unMute();
    youtubePlayer.playVideo();
  }

  function showPlaying() {
    window.clearTimeout(autoplayTimer);
    isPlaying = true;
    pendingPlay = false;
    player.dataset.state = "playing";
    kicker.textContent = `${partner}值班 · ${activeTrack.note}`;
    playButton.title = "暂停音乐";
    playButton.setAttribute("aria-label", `暂停 ${activeTrack.title}`);
  }

  function showPaused() {
    isPlaying = false;
    player.dataset.state = "idle";
    kicker.textContent = `${partner}值班 · 已暂停`;
    playButton.title = "继续播放";
    playButton.setAttribute("aria-label", `继续播放 ${activeTrack.title}`);
  }

  function switchToFallback() {
    activeTrackIndex += 1;
    if (activeTrackIndex >= playbackQueue.length) {
      pendingPlay = false;
      player.dataset.state = "error";
      kicker.textContent = `${partner}值班 · 音乐源暂不可用`;
      return;
    }
    activeTrack = playbackQueue[activeTrackIndex];
    isPlaying = false;
    pendingPlay = true;
    player.dataset.state = "loading";
    updateTrackDisplay(`${partner}值班 · 正在自动切换备用曲目`);
    youtubePlayer?.loadVideoById(activeTrack.youtube);
  }

  function initializeYouTubePlayer() {
    if (youtubePlayer || !window.YT?.Player) return;
    youtubePlayer = new window.YT.Player(streamId, {
      width: "200",
      height: "200",
      videoId: activeTrack.youtube,
      playerVars: {
        autoplay: 1,
        playsinline: 1,
        controls: 0,
        disablekb: 1,
        rel: 0,
        iv_load_policy: 3,
        fs: 0,
        origin: location.origin
      },
      events: {
        onReady(event) {
          playerReady = true;
          event.target.setPlaybackQuality("small");
          if (pendingPlay) startPlayback();
        },
        onStateChange(event) {
          if (event.data === window.YT.PlayerState.PLAYING) showPlaying();
          if (event.data === window.YT.PlayerState.PAUSED) showPaused();
          if (event.data === window.YT.PlayerState.ENDED) startPlayback();
        },
        onError() {
          switchToFallback();
        }
      }
    });
  }

  playButton.addEventListener("click", () => {
    if (isPlaying) {
      youtubePlayer?.pauseVideo();
      showPaused();
    } else {
      player.dataset.state = "loading";
      kicker.textContent = `${partner}值班 · 正在播放`;
      startPlayback();
    }
  });
  openButton.addEventListener("click", () => {
    window.open(`https://www.youtube.com/watch?v=${activeTrack.youtube}`, "_blank", "noopener");
  });

  player.dataset.state = "loading";
  kicker.textContent = `${partner}值班 · 正在自动播放`;

  const previousApiReady = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    if (typeof previousApiReady === "function") previousApiReady();
    initializeYouTubePlayer();
  };
  if (window.YT?.Player) {
    initializeYouTubePlayer();
  } else if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
    const apiScript = document.createElement("script");
    apiScript.src = "https://www.youtube.com/iframe_api";
    apiScript.async = true;
    apiScript.onerror = () => {
      player.dataset.state = "error";
      kicker.textContent = `${partner}值班 · 音乐服务连接失败`;
    };
    document.head.appendChild(apiScript);
  }

  autoplayTimer = window.setTimeout(() => {
    if (!isPlaying) {
      kicker.textContent = `${partner}值班 · 点击一次即可播放`;
      player.dataset.state = "idle";
      playButton.title = "播放音乐";
    }
  }, 8000);
})();
