interface Movie {
  id: number;
  title: string;
  poster_path: string;
  backdrop_path: string;
  overview: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface TVShow {
  id: number;
  name: string;
  poster_path: string;
  backdrop_path: string;
  overview: string;
  first_air_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  poster_path: string | null;
  overview: string;
}

interface Episode {
  id: number;
  name: string;
  episode_number: number;
  season_number: number;
  still_path: string | null;
  overview: string;
  air_date: string;
}

type MediaItem = Movie | TVShow;

class Sentinel {
  private apiKey = '1f8d10e1efdba11eeea851a7e6640d96';
  private baseUrl = 'https://api.themoviedb.org/3';
  private imageBaseUrl = 'https://image.tmdb.org/t/p/w500';

  constructor() {
    (window as any).sentinelApp = this;
    this.initCustomCursor();
    this.initScrollEffects();
    this.initWelcomePopup();
    this.init();
  }

  private initCustomCursor() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.display = 'block'; // Show by default
    document.body.appendChild(cursor);

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let isPopupActive = false;

    const checkModalVisibility = () => {
      const detailModal = document.getElementById('detail-modal');
      const playerModal = document.getElementById('player-modal');
      const welcomePopup = document.getElementById('welcome-popup');
      
      const isDetailModalOpen = detailModal && !detailModal.classList.contains('hidden');
      const isPlayerModalOpen = playerModal && !playerModal.classList.contains('hidden');
      const isWelcomePopupOpen = welcomePopup && welcomePopup.classList.contains('active');
      
      const isAnyModalOpen = isDetailModalOpen || isPlayerModalOpen || isWelcomePopupOpen;
      
      // Custom cursor is always visible now
      cursor.style.display = 'block';
      
      // Always hide the default cursor
      document.body.style.cursor = 'none';
    };

    const checkPopupVisibility = () => {
      const popup = document.getElementById('welcome-popup');
      const newIsActive = popup && popup.classList.contains('active');
      
      if (newIsActive !== isPopupActive) {
        isPopupActive = newIsActive;
        checkModalVisibility(); // Update cursor visibility
      }
    };

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const updateCursor = () => {
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;
      
      cursorX += dx * 0.15;
      cursorY += dy * 0.15;
      
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      
      requestAnimationFrame(updateCursor);
    };
    updateCursor();

    // Check modal visibility periodically
    setInterval(() => {
      checkModalVisibility();
    }, 100);

    // Also check when modals might open/close
    const observer = new MutationObserver(() => {
      checkModalVisibility();
    });

    // Observe modal class changes
    const detailModal = document.getElementById('detail-modal');
    const playerModal = document.getElementById('player-modal');
    const welcomePopup = document.getElementById('welcome-popup');

    if (detailModal) observer.observe(detailModal, { attributes: true, attributeFilter: ['class'] });
    if (playerModal) observer.observe(playerModal, { attributes: true, attributeFilter: ['class'] });
    if (welcomePopup) observer.observe(welcomePopup, { attributes: true, attributeFilter: ['class'] });

    document.addEventListener('mousedown', () => {
      if (cursor.style.display !== 'none') {
        cursor.classList.add('click');
      }
    });

    document.addEventListener('mouseup', () => {
      if (cursor.style.display !== 'none') {
        cursor.classList.remove('click');
      }
    });

    document.addEventListener('mouseenter', (e) => {
      if (cursor.style.display !== 'none' && e.target && (e.target as HTMLElement).matches('button, a, .clickable, .welcome-close-btn, .welcome-modal, .update-section, .update-list li, .media-item, .nav-link, #search-btn, #search-input, .channel-item, .result-item, .control-btn, .close-btn, .play-button, .download-button, .custom-select, input, select, textarea')) {
        cursor.classList.add('hover');
      }
    }, true);

    document.addEventListener('mouseleave', (e) => {
      if (cursor.style.display !== 'none' && e.target && (e.target as HTMLElement).matches('button, a, .clickable, .welcome-close-btn, .welcome-modal, .update-section, .update-list li, .media-item, .nav-link, #search-btn, #search-input, .channel-item, .result-item, .control-btn, .close-btn, .play-button, .download-button, .custom-select, input, select, textarea')) {
        cursor.classList.remove('hover');
      }
    }, true);
  }

  private initScrollEffects() {
    const header = document.querySelector('.header') as HTMLElement;
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        header.style.transform = 'translateY(-100%)';
      } else {
        header.style.transform = 'translateY(0)';
      }
      
      lastScrollY = currentScrollY;
    });
  }

  private initWelcomePopup() {
    // Check if user has already seen the welcome popup
    const hasSeenWelcome = localStorage.getItem('sentinel-welcome-seen');
    if (hasSeenWelcome) return;

    // Create the welcome popup
    const popup = document.createElement('div');
    popup.id = 'welcome-popup';
    popup.innerHTML = `
      <div class="welcome-overlay">
        <div class="welcome-modal">
          <div class="welcome-header">
            <h1 class="welcome-title">
              <span class="welcome-icon">🚀</span>
              Welcome to Sentinel 2.0
              <span class="welcome-icon">🚀</span>
            </h1>
            <p class="welcome-subtitle">Your Ultimate Entertainment Hub Has Been Upgraded!</p>
          </div>
          
          <div class="welcome-content">
            <div class="update-section">
              <h3 class="update-title">🎨 Revolutionary Design System</h3>
              <ul class="update-list">
                <li>🌟 Ultra-modern dark blue theme with neon accents</li>
                <li>✨ Glassmorphism effects and backdrop blur</li>
                <li>🎯 Custom animated cursor with smooth following</li>
                <li>💫 Floating particle backgrounds</li>
                <li>🔥 3D card transforms and hover effects</li>
              </ul>
            </div>
            
            <div class="update-section">
              <h3 class="update-title">🎭 Advanced Animations</h3>
              <ul class="update-list">
                <li>🌊 Morphing buttons with shape-shifting effects</li>
                <li>💎 Neon glow animations throughout</li>
                <li>🎪 Rotating border effects on cards</li>
                <li>🎨 Dynamic gradient shifts</li>
                <li>⚡ Hardware-accelerated 60fps animations</li>
              </ul>
            </div>
            
            <div class="update-section">
              <h3 class="update-title">🎬 Enhanced Features</h3>
              <ul class="update-list">
                <li>📱 Responsive design for all devices</li>
                <li>🎵 Integrated music streaming</li>
                <li>📺 Live TV with 1000+ channels</li>
                <li>📰 Real-time news feed</li>
                <li>🔍 Advanced search with live results</li>
              </ul>
            </div>
            
            <div class="update-section">
              <h3 class="update-title">⚡ Performance & UX</h3>
              <ul class="update-list">
                <li>🚀 Lightning-fast loading times</li>
                <li>🎯 Intuitive navigation</li>
                <li>♿ Accessibility optimized</li>
                <li>📊 Smart caching system</li>
                <li>🔒 Secure and private</li>
              </ul>
            </div>
          </div>
          
          <div class="welcome-footer">
            <button class="welcome-close-btn" id="welcome-close">
              <span class="close-text">Let's Explore!</span>
              <span class="close-icon">✨</span>
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(popup);

    // Add close functionality
    const closeBtn = popup.querySelector('#welcome-close') as HTMLElement;
    const overlay = popup.querySelector('.welcome-overlay') as HTMLElement;

    const closePopup = () => {
      popup.classList.add('closing');
      setTimeout(() => {
        popup.remove();
        localStorage.setItem('sentinel-welcome-seen', 'true');
      }, 600);
    };

    closeBtn.addEventListener('click', closePopup);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePopup();
    });

    // Trigger entrance animation
    setTimeout(() => {
      popup.classList.add('active');
    }, 100);
  }

  async init() {
    this.setupEventListeners();
    await this.loadHomepageContent();
  }

  setupEventListeners() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input') as HTMLInputElement;

    searchBtn?.addEventListener('click', () => this.performSearch());
    searchInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.performSearch();
    });

    document.getElementById('close-modal')?.addEventListener('click', () => {
      this.closeModal('detail-modal');
    });

    document.getElementById('close-player')?.addEventListener('click', () => {
      this.closeModal('player-modal');
    });

    document.getElementById('detail-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal('detail-modal');
    });

    document.getElementById('player-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal('player-modal');
    });
  }

  async loadHomepageContent() {
    const sections = [
      { id: 'popular-movies-grid', endpoint: 'movie/popular', title: 'Popular Movies' },
      { id: 'top-rated-movies-grid', endpoint: 'movie/top_rated', title: 'Top Rated Movies' },
      { id: 'now-playing-movies-grid', endpoint: 'movie/now_playing', title: 'Now Playing Movies' },
      { id: 'top-tv-shows-grid', endpoint: 'tv/top_rated', title: 'Top TV Shows' },
      { id: 'anime-grid', endpoint: 'discover/tv', title: 'Anime', params: '&with_genres=16&with_original_language=ja' },
      { id: 'drama-grid', endpoint: 'discover/movie', title: 'Drama', params: '&with_genres=18' },
      { id: 'crime-grid', endpoint: 'discover/movie', title: 'Crime', params: '&with_genres=80' },
      { id: 'thriller-grid', endpoint: 'discover/movie', title: 'Thriller', params: '&with_genres=53' }
    ];

    for (const section of sections) {
      await this.loadSection(section);
    }
  }

  async loadSection(section: any) {
    const container = document.getElementById(section.id);
    if (!container) return;

    container.innerHTML = '<div class="loading">Loading...</div>';

    try {
      const data = await this.fetchFromAPI(section.endpoint, section.params || '');
      container.innerHTML = '';

      for (const item of data.results.slice(0, 20)) {
        const mediaElement = this.createMediaElement(item, section.endpoint.includes('tv') ? 'tv' : 'movie');
        container.appendChild(mediaElement);
      }
    } catch (error) {
      container.innerHTML = '<div class="loading">Failed to load content</div>';
    }
  }

  async fetchFromAPI(endpoint: string, params = ''): Promise<any> {
    const url = `${this.baseUrl}/${endpoint}?api_key=${this.apiKey}&include_adult=false${params}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
  }

  createMediaElement(item: MediaItem, type: 'movie' | 'tv'): HTMLElement {
    const mediaDiv = document.createElement('div');
    mediaDiv.className = 'media-item';

    const title = type === 'movie' ? (item as Movie).title : (item as TVShow).name;
    const releaseDate = type === 'movie' ? (item as Movie).release_date : (item as TVShow).first_air_date;
    const year = releaseDate ? new Date(releaseDate).getFullYear() : 'N/A';
    const posterUrl = item.poster_path ? `${this.imageBaseUrl}${item.poster_path}` : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iIzFhMjg0OSIvPgogIDxyZWN0IHg9IjUwIiB5PSIxMDAiIHdpZHRoPSIyMDAiIGhlaWdodD0iMjUwIiBmaWxsPSIjMmM1YWEwIiBvcGFjaXR5PSIwLjUiLz4KICA8Y2lyY2xlIGN4PSIxNTAiIGN5PSIyMDAiIHI9IjMwIiBmaWxsPSIjNGE5MGUyIi8+CiAgPHRleHQgeD0iMTUwIiB5PSIzMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNlOGYyZmYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiI+Tm8gSW1hZ2U8L3RleHQ+CiAgPHRleHQgeD0iMTUwIiB5PSIzNDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNhMGM0ZmYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiI+QXZhaWxhYmxlPC90ZXh0Pgo8L3N2Zz4K';

    mediaDiv.innerHTML = `
      <img src="${posterUrl}" alt="${title}" class="media-poster" loading="lazy">
      <div class="media-rating">${item.vote_average.toFixed(1)}</div>
      <div class="media-info">
        <h3 class="media-title">${title}</h3>
        <p class="media-year">${year}</p>
      </div>
    `;

    mediaDiv.addEventListener('click', () => this.showMediaDetail(item.id, type));
    return mediaDiv;
  }

  async showMediaDetail(id: number, type: 'movie' | 'tv') {
    const modal = document.getElementById('detail-modal');
    const content = document.getElementById('detail-content');

    if (!modal || !content) {
      console.error('Modal elements not found');
      return;
    }

    console.log(`Opening detail modal for ${type} ${id}`);
    modal.classList.remove('hidden');
    content.innerHTML = '<div class="loading">Loading details...</div>';

    try {
      console.log(`Fetching details for ${type}/${id}`);
      const item = await this.fetchFromAPI(`${type}/${id}`);
      const credits = await this.fetchFromAPI(`${type}/${id}/credits`);

      let seasons: Season[] = [];
      if (type === 'tv') {
        seasons = item.seasons || [];
      }

      content.innerHTML = this.createDetailHTML(item, type, credits, seasons);

      const playBtn = content.querySelector('.play-button');
      if (playBtn) {
        console.log('Play button found, adding event listener');
        playBtn.addEventListener('click', () => {
          console.log(`Play button clicked for ${type} ${id}`);
          if (type === 'movie') {
            this.playMedia(id, type);
          } else {
            const seasonSelect = document.getElementById('season-select') as HTMLSelectElement;
            const episodeSelect = document.getElementById('episode-select') as HTMLSelectElement;
            if (seasonSelect && episodeSelect) {
              const selectedSeason = Number.parseInt(seasonSelect.value);
              const selectedEpisode = Number.parseInt(episodeSelect.value);
              this.playMedia(id, type, selectedSeason, selectedEpisode);
            } else {
              this.playMedia(id, type);
            }
          }
        });
      } else {
        console.error('Play button not found in detail HTML');
      }

      if (type === 'tv') {
        const seasonSelect = document.getElementById('season-select');
        if (seasonSelect) {
          seasonSelect.addEventListener('change', async () => {
            const selectedSeason = Number.parseInt((seasonSelect as HTMLSelectElement).value);
            await this.loadEpisodes(id, selectedSeason);
          });

          if (seasons.length > 0) {
            const firstSeasonNumber = seasons[0].season_number;
            await this.loadEpisodes(id, firstSeasonNumber);
          }
        }
      }

    } catch (error) {
      console.error('Failed to load media details:', error);
      content.innerHTML = '<div class="loading">Failed to load details. Please try again.</div>';
    }
  }

  async loadEpisodes(showId: number, seasonNumber: number) {
    try {
      const episodeData = await this.fetchFromAPI(`tv/${showId}/season/${seasonNumber}`);
      const episodes: Episode[] = episodeData.episodes || [];

      const episodeSelect = document.getElementById('episode-select') as HTMLSelectElement;
      if (episodeSelect) {
        episodeSelect.innerHTML = '';

        for (const episode of episodes) {
          const option = document.createElement('option');
          option.value = episode.episode_number.toString();
          option.textContent = `Episode ${episode.episode_number}: ${episode.name}`;
          episodeSelect.appendChild(option);
        }
      }
    } catch (error) {
      console.error('Failed to load episodes:', error);
    }
  }

  createDetailHTML(item: any, type: 'movie' | 'tv', credits: any, seasons: Season[] = []): string {
    const title = type === 'movie' ? item.title : item.name;
    const releaseDate = type === 'movie' ? item.release_date : item.first_air_date;
    const posterUrl = item.poster_path ? `${this.imageBaseUrl}${item.poster_path}` : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iIzFhMjg0OSIvPgogIDxyZWN0IHg9IjUwIiB5PSIxMDAiIHdpZHRoPSIyMDAiIGhlaWdodD0iMjUwIiBmaWxsPSIjMmM1YWEwIiBvcGFjaXR5PSIwLjUiLz4KICA8Y2lyY2xlIGN4PSIxNTAiIGN5PSIyMDAiIHI9IjMwIiBmaWxsPSIjNGE5MGUyIi8+CiAgPHRleHQgeD0iMTUwIiB5PSIzMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNlOGYyZmYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiI+Tm8gSW1hZ2U8L3RleHQ+CiAgPHRleHQgeD0iMTUwIiB5PSIzNDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNhMGM0ZmYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiI+QXZhaWxhYmxlPC90ZXh0Pgo8L3N2Zz4K';
    const backdropUrl = item.backdrop_path ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}` : '';

    const director = credits.crew?.find((person: any) => person.job === 'Director')?.name || 'N/A';
    const cast = credits.cast?.slice(0, 5).map((actor: any) => actor.name).join(', ') || 'N/A';
    const genres = item.genres?.map((genre: any) => genre.name).join(', ') || 'N/A';
    const runtime = type === 'movie' ? `${item.runtime} min` : `${item.number_of_seasons} Season(s)`;

    let seasonEpisodeHtml = '';
    if (type === 'tv' && seasons.length > 0) {
      const seasonOptions = seasons
        .filter(season => season.season_number > 0)
        .map(season => `<option value="${season.season_number}">${season.name}</option>`)
        .join('');

      seasonEpisodeHtml = `
        <div class="season-episode-selector">
          <div class="selector-group">
            <label for="season-select">Season:</label>
            <select id="season-select" class="custom-select">
              ${seasonOptions}
            </select>
          </div>
          <div class="selector-group">
            <label for="episode-select">Episode:</label>
            <select id="episode-select" class="custom-select">
              <option>Loading episodes...</option>
            </select>
          </div>
        </div>
      `;
    }

    return `
      <div class="detail-header" style="background-image: linear-gradient(rgba(15, 24, 41, 0.8), rgba(15, 24, 41, 0.9)), url('${backdropUrl}'); background-size: cover; background-position: center; padding: 2rem; border-radius: 10px; margin: -2rem -2rem 2rem -2rem;">
        <img src="${posterUrl}" alt="${title}" class="detail-poster">
        <div class="detail-info">
          <h1 class="detail-title">${title}</h1>
          <div class="detail-meta">
            <span>⭐ ${item.vote_average.toFixed(1)}/10</span>
            <span>📅 ${new Date(releaseDate).getFullYear()}</span>
            <span>⏱️ ${runtime}</span>
          </div>
          <p class="detail-overview">${item.overview}</p>
          <div style="margin-bottom: 1rem;">
            <strong style="color: #4a90e2;">Genres:</strong> ${genres}<br>
            <strong style="color: #4a90e2;">Director:</strong> ${director}<br>
            <strong style="color: #4a90e2;">Cast:</strong> ${cast}
          </div>
          ${seasonEpisodeHtml}
          <div class="action-buttons">
            <button class="play-button">
              ▶️ Play ${type === 'movie' ? 'Movie' : 'Show'}
            </button>
            ${type === 'movie' ? `<a href="https://dl.vidsrc.vip/movie/${item.id}" target="_blank" class="download-button">⬇️ Download Movie</a>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  async playMedia(id: number, type: 'movie' | 'tv', season = 1, episode = 1) {
    const playerModal = document.getElementById('player-modal');
    const videoPlayer = document.getElementById('video-player');

    if (!playerModal || !videoPlayer) return;

    playerModal.classList.remove('hidden');
    videoPlayer.innerHTML = '<div class="loading">Loading player...</div>';

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      const audio = new Audio();
      audio.volume = 0.01;
      audio.play().then(() => {
        audio.pause();
        console.log('Audio context unlocked');
      }).catch(() => {
        console.log('Audio unlock failed');
      });
    } catch (e) {
      console.log('Audio setup error:', e);
    }

    const sources = this.getStreamingSources(id, type, season, episode);

    let sourceIndex = 0;
    const loadSource = (index: number) => {
      if (index >= sources.length) {
        videoPlayer.innerHTML = `
          <div style="padding: 2rem; text-align: center; color: #e8f2ff;">
            <h3>Unable to load video</h3>
            <p>All streaming sources failed to load. This might be due to:</p>
            <ul style="text-align: left; margin: 1rem 0;">
              <li>Content protection</li>
              <li>Regional restrictions</li>
              <li>Temporary server issues</li>
            </ul>
            <button onclick="location.reload()" style="background: #4a90e2; border: none; padding: 0.5rem 1rem; border-radius: 5px; color: white; cursor: pointer;">
              Refresh Page
            </button>
          </div>
        `;
        return;
      }

      const source = sources[index];
      console.log(`Loading source ${index + 1}/${sources.length}: ${source.name}`);

      videoPlayer.innerHTML = `
        <div style="position: relative; width: 100%; height: 100%;">
          <div style="position: absolute; top: 10px; left: 10px; z-index: 10; background: rgba(0,0,0,0.7); padding: 0.5rem; border-radius: 5px; font-size: 0.9rem;">
            ${type === 'tv' ? `S${season}:E${episode} - ` : ''}Source: ${source.name} (${index + 1}/${sources.length})
            <div style="margin-top: 0.5rem; display: flex; gap: 0.5rem;">
              <button onclick="window.loadPreviousSource()" style="background: #e24a4a; border: none; padding: 0.2rem 0.5rem; border-radius: 3px; color: white; cursor: pointer; font-size: 0.8rem;" ${index === 0 ? 'disabled' : ''}>
                ← Previous
              </button>
              <button onclick="window.refreshSource()" style="background: #4ae290; border: none; padding: 0.2rem 0.5rem; border-radius: 3px; color: white; cursor: pointer; font-size: 0.8rem;">
                ↻ Refresh
              </button>
              <button onclick="window.loadNextSource()" style="background: #4a90e2; border: none; padding: 0.2rem 0.5rem; border-radius: 3px; color: white; cursor: pointer; font-size: 0.8rem;">
                Next →
              </button>
            </div>
          </div>
          <iframe
            src="${source.url}"
            width="100%"
            height="100%"
            frameborder="0"
            allowfullscreen
            allow="autoplay *; encrypted-media *; fullscreen *; picture-in-picture *; microphone *; camera *; speaker-selection *; display-capture *; web-share *; clipboard-read *; clipboard-write *"
            referrerpolicy="no-referrer-when-downgrade"
            loading="eager"
            style="border-radius: 10px; min-height: 90vh;"
            onload="console.log('Iframe loaded successfully');"
            onerror="console.log('Iframe failed to load'); window.loadNextSource()">
          </iframe>
        </div>
      `;
    };

    (window as any).loadNextSource = () => {
      sourceIndex++;
      loadSource(sourceIndex);
    };

    (window as any).loadPreviousSource = () => {
      if (sourceIndex > 0) {
        sourceIndex--;
        loadSource(sourceIndex);
      }
    };

    (window as any).refreshSource = () => {
      loadSource(sourceIndex);
    };

    loadSource(0);
  }

  getStreamingSources(id: number, type: 'movie' | 'tv', season = 1, episode = 1) {
    if (type === 'movie') {
      return [
        { name: 'BEECH (recommended, working)', url: `https://beech.watch/watch/movie/${id}` },
        { name: 'VidZee (recommended, working)', url: `https://player.vidzee.wtf/embed/movie/${id}` },
        { name: 'VidFast (recommended, working)', url: `https://vidfast.pro/movie/${id}` },
        { name: 'MultiEmbed (working, no ads on some servers)', url: `https://multiembed.mov/?tmdb=1&video_id=${id}&autoplay=1` },
        { name: 'AutoEmbed (working, one initial ad)', url: `https://player.autoembed.cc/embed/movie/${id}?server=1&autoplay=1` },
        { name: 'VidEasy (working, ads)', url: `https://player.videasy.net/movie/${id}` },
        { name: 'MoviesAPI (working, ads)', url: `https://moviesapi.club/movie/${id}` },
        { name: 'VidSrcXyz (working, ads)', url: `https://vidsrc.xyz/embed/movie/${id}` },
        { name: 'VidSrc.to (working, ads)', url: `https://vidsrc.to/embed/movie/${id}` },
        { name: 'VidSrc.me (working, ads)', url: `https://vidsrc.me/embed/movie/${id}` },
        { name: 'RiveStream (working, ads)', url: `https://rivestream.org/watch?type=movie&id=${id}` },
        { name: 'VidLink (working, ads)', url: `https://vidlink.pro/movie/${id}?autoplay=true&poster=true&primaryColor=00c1db` },
        { name: 'VidSrcCC (working, ads)', url: `https://vidsrc.cc/v2/embed/movie/${id}` },
        { name: 'VidScRIP (working, ads)', url: `https://vidsrc.rip/embed/movie/${id}` },
        { name: '111 Movies (working, ads)', url: `https://111movies.com/movie/${id}` },
        { name: '2Embed (working, ads)', url: `https://www.2embed.cc/embed/${id}` },
        { name: 'VidSrc.icu (working, ads)', url: `https://vidsrc.icu/embed/movie/${id}` },
        { name: 'P-Stream (may not work)', url: `https://iframe.pstream.org/embed/tmdb-movie-${id}?theme=classic&logo=false&autoplay=1` },
        { name: 'Vidora (may not work)', url: `https://watch.vidora.su/watch/movie/${id}` },
        { name: 'VidSrcSU (may not work)', url: `https://vidsrc.su/embed/movie/${id}` },
        { name: 'EmbedSU (may not work, ads)', url: `https://embed.su/embed/movie/${id}` },
        { name: 'Hexa (may not work, ads)', url: `https://hexa.watch/watch/movie/${id}?autoplay=1` },
        { name: 'VidSrcVIP (may not work, ads)', url: `https://vidsrc.vip/embed/movie/${id}` },
        { name: '123Embed (may not work, ads)', url: `https://123embed.net/embed/movie/${id}` },
      ];
    }

    return [
      { name: 'VidFast (recommended, working)', url: `https://vidfast.pro/tv/${id}/${season}/${episode}` },
      { name: 'BEECH (recommended, working)', url: `https://beech.watch/watch/tv/${id}/` },
      { name: 'VidZee (recommended, working)', url: `https://player.vidzee.wtf/embed/tv/${id}/${season}/${episode}` },
      { name: 'MultiEmbed (working, no ads on some servers)', url: `https://multiembed.mov/?tmdb=1&video_id=${id}&s=${season}&e=${episode}&autoplay=1` },
      { name: 'AutoEmbed (working, one initial ad)', url: `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}?server=1&autoplay=1` },
      { name: 'VidEasy (working, ads)', url: `https://player.videasy.net/tv/${id}/${season}/${episode}` },
      { name: 'MoviesAPI (working, ads)', url: `https://moviesapi.club/tv/${id}-${season}-${episode}` },
      { name: 'VidSrcXyz (working, ads)', url: `https://vidsrc.xyz/embed/tv/${id}/${season}/${episode}` },
      { name: 'RiveStream (working, ads)', url: `https://rivestream.org/watch?type=tv&id=${id}&season=${season}&episode=${episode}` },
      { name: 'VidLink (working, ads)', url: `https://vidlink.pro/tv/${id}/${season}/${episode}?autoplay=true&poster=true&primaryColor=00c1db` },
      { name: 'VidSrcCC (working, ads)', url: `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}` },
      { name: 'VidScRIP (working, ads)', url: `https://vidsrc.rip/embed/tv/${id}/${season}/${episode}` },
      { name: '111 Movies (working, ads)', url: `https://111movies.com/tv/${id}/${season}/${episode}` },
      { name: '2Embed (working, ads)', url: `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${episode}` },
      { name: 'VidSrc.icu (working, ads)', url: `https://vidsrc.icu/embed/tv/${id}/${season}/${episode}` },
      { name: 'P-Stream (may not work)', url: `https://iframe.pstream.org/embed/tmdb-tv-${id}/${season}/${episode}?theme=classic&logo=false&autoplay=1` },
      { name: 'Vidora (may not work)', url: `https://watch.vidora.su/watch/tv/${id}/${season}/${episode}` },
      { name: 'VidSrcSU (may not work)', url: `https://vidsrc.su/embed/tv/${id}/${season}/${episode}` },
      { name: 'EmbedSU (may not work, ads)', url: `https://embed.su/embed/tv/${id}/${season}/${episode}` },
      { name: 'Hexa (may not work, ads)', url: `https://hexa.watch/watch/tv/${id}/${season}/${episode}?autoplay=1` },
      { name: 'VidSrcVIP (may not work, ads)', url: `https://vidsrc.vip/embed/tv/${id}/${season}/${episode}` },
      { name: '123Embed (may not work, ads)', url: `https://123embed.net/embed/tv/${id}/${season}/${episode}` },
    ];
  }

  async performSearch() {
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    const query = searchInput?.value.trim();

    if (!query) return;

    let searchSection = document.getElementById('search-results');
    if (!searchSection) {
      searchSection = document.createElement('section');
      searchSection.id = 'search-results';
      searchSection.className = 'media-section';
      searchSection.innerHTML = `
        <h2 class="section-title">Search Results for "${query}"</h2>
        <div class="media-grid" id="search-results-grid"></div>
      `;
      document.querySelector('.main-content')?.prepend(searchSection);
    } else {
      const titleElement = searchSection.querySelector('.section-title');
      if (titleElement) {
        titleElement.textContent = `Search Results for "${query}"`;
      }
    }

    const resultsGrid = document.getElementById('search-results-grid');
    if (!resultsGrid) return;

    resultsGrid.innerHTML = '<div class="loading">Searching...</div>';

    try {
      const [movieResults, tvResults] = await Promise.all([
        this.fetchFromAPI('search/movie', `&query=${encodeURIComponent(query)}`),
        this.fetchFromAPI('search/tv', `&query=${encodeURIComponent(query)}`)
      ]);

      resultsGrid.innerHTML = '';

      const allResults = [
        ...movieResults.results.slice(0, 10).map((item: any) => ({ ...item, type: 'movie' })),
        ...tvResults.results.slice(0, 10).map((item: any) => ({ ...item, type: 'tv' }))
      ].sort((a, b) => b.vote_average - a.vote_average);

      for (const item of allResults) {
        const mediaElement = this.createMediaElement(item, item.type);
        resultsGrid.appendChild(mediaElement);
      }

      if (allResults.length === 0) {
        resultsGrid.innerHTML = '<div class="loading">No results found</div>';
      }

      searchSection.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
      resultsGrid.innerHTML = '<div class="loading">Search failed</div>';
    }
  }

  closeModal(modalId: string) {
    console.log(`Closing modal: ${modalId}`);
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('hidden');

      if (modalId === 'player-modal') {
        const videoPlayer = document.getElementById('video-player');
        if (videoPlayer) {
          videoPlayer.innerHTML = '';
          console.log('Video player cleared');
        }
      }
    } else {
      console.error(`Modal ${modalId} not found`);
    }
  }
}

new Sentinel();
