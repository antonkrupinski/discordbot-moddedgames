interface NewsArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

interface NewsResponse {
  status: string;
  totalResults: number;
  articles: NewsArticle[];
}

class NewsPage {
  private apiKey = '3684a3d4d85d487390f3700b762422a5'; 
  private baseUrl = 'https://newsapi.org/v2';
  private isMuted = false;

  constructor() {
    (window as any).sentinelApp = this;
    this.initCustomCursor();
    this.init();
  }

  private initCustomCursor() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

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

    document.addEventListener('mousedown', () => {
      cursor.classList.add('click');
    });

    document.addEventListener('mouseup', () => {
      cursor.classList.remove('click');
    });

    document.addEventListener('mouseenter', (e) => {
      if (e.target && (e.target as HTMLElement).matches('button, a, .news-card, .retry-btn, .nav-link')) {
        cursor.classList.add('hover');
      }
    }, true);

    document.addEventListener('mouseleave', (e) => {
      if (e.target && (e.target as HTMLElement).matches('button, a, .news-card, .retry-btn, .nav-link')) {
        cursor.classList.remove('hover');
      }
    }, true);
  }

  async init() {
    this.setupEventListeners();
    await this.loadNews();
  }

  setupEventListeners() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    const muteBtn = document.getElementById('mute-btn');

    searchBtn?.addEventListener('click', () => this.searchNews());
    searchInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.searchNews();
    });

    muteBtn?.addEventListener('click', () => this.toggleGlobalMute());
  }

  toggleGlobalMute() {
    this.isMuted = !this.isMuted;
    const muteBtn = document.getElementById('mute-btn');

    if (muteBtn) {
      if (this.isMuted) {
        muteBtn.textContent = '🔇';
        muteBtn.classList.add('muted');
        muteBtn.title = 'Unmute Website Audio';
      } else {
        muteBtn.textContent = '🔊';
        muteBtn.classList.remove('muted');
        muteBtn.title = 'Mute Website Audio';
      }
    }

    const audioElements = document.querySelectorAll('audio, video');
    audioElements.forEach(element => {
      (element as HTMLMediaElement).muted = this.isMuted;
    });

    console.log(`Global audio ${this.isMuted ? 'muted' : 'unmuted'}`);
  }

  async loadNews(query?: string) {
    const newsGrid = document.getElementById('news-grid');
    if (!newsGrid) return;

    newsGrid.innerHTML = '<div class="loading">Loading latest news...</div>';

    try {
      const endpoint = query ? 'everything' : 'top-headlines';
      const params = new URLSearchParams({
        apiKey: this.apiKey,
        language: 'en',
        pageSize: '20',
        sortBy: 'publishedAt',
        ...(query ? { q: query } : { country: 'us' })
      });

      const proxies = [
        'https://api.allorigins.win/raw?url=',
        'https://corsproxy.io/?',
        'https://api.codetabs.com/v1/proxy?quest='
      ];

      const targetUrl = `${this.baseUrl}/${endpoint}?${params}`;
      let response: Response | null = null;
      let lastError: Error | null = null;

      for (const proxyUrl of proxies) {
        try {
          const fullUrl = `${proxyUrl}${encodeURIComponent(targetUrl)}`;
          console.log(`Trying to fetch news from: ${proxyUrl}`);

          response = await fetch(fullUrl, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
            }
          });

          if (response.ok) {
            break; 
          } else {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (error) {
          lastError = error as Error;
          console.warn(`Proxy ${proxyUrl} failed:`, error);
          continue; 
        }
      }

      if (!response || !response.ok) {
        throw lastError || new Error('All CORS proxies failed');
      }

      const data: NewsResponse = await response.json();

      if (data.status === 'error') {
        throw new Error(`NewsAPI error: ${(data as any).message}`);
      }

      if (!data.articles || data.articles.length === 0) {
        throw new Error('No articles found');
      }

      this.displayNews(data.articles);
    } catch (error) {
      console.error('Failed to load news:', error);

      if (newsGrid) {
        newsGrid.innerHTML = `
          <div class="news-error">
            <h3>Unable to load latest news</h3>
            <p>There was an error connecting to the news service. Please try again later.</p>
            <p>Error: ${error instanceof Error ? error.message : 'Unknown error'}</p>
            <button id="retry-btn" class="retry-btn">Retry</button>
          </div>
        `;

        const retryBtn = document.getElementById('retry-btn');
        retryBtn?.addEventListener('click', () => this.loadNews(query));
      }
    }
  }



  displayNews(articles: NewsArticle[]) {
    const newsGrid = document.getElementById('news-grid');
    if (!newsGrid) return;

    if (articles.length === 0) {
      newsGrid.innerHTML = '<div class="news-error">No news articles found</div>';
      return;
    }

    newsGrid.innerHTML = '';

    articles.forEach(article => {
      const newsCard = this.createNewsCard(article);
      newsGrid.appendChild(newsCard);
    });
  }

  createNewsCard(article: NewsArticle): HTMLElement {
    const card = document.createElement('div');
    card.className = 'news-card';

    const imageUrl = article.urlToImage || '/sentinel-logo.png';
    const publishedDate = new Date(article.publishedAt);
    const timeAgo = this.getTimeAgo(publishedDate);

    card.innerHTML = `
      <img src="${imageUrl}" alt="${article.title}" class="news-image" loading="lazy"
           onerror="this.src='/sentinel-logo.png'">
      <div class="news-content">
        <div class="news-meta">
          <span class="news-source">${article.source.name}</span>
          <span class="news-date">${timeAgo}</span>
        </div>
        <h3 class="news-title">${article.title}</h3>
        <p class="news-description">${article.description || 'No description available.'}</p>
      </div>
    `;

    card.addEventListener('click', () => {
      if (article.url && article.url !== '#') {
        window.open(article.url, '_blank');
      }
    });

    return card;
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInDays > 0) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else if (diffInHours > 0) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      return diffInMinutes > 0 ? `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago` : 'Just now';
    }
  }

  async searchNews() {
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    const query = searchInput?.value.trim();

    if (!query) {
      await this.loadNews();
      return;
    }

    await this.loadNews(query);
  }
}

new NewsPage();
