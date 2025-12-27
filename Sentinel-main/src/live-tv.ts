interface Channel {
  id: string;
  name: string;
  alt_names: string[];
  network: string | null;
  owners: string[];
  country: string;
  subdivision: string | null;
  city: string | null;
  categories: string[];
  is_nsfw: boolean;
  launched: string | null;
  closed: string | null;
  replaced_by: string | null;
  website: string | null;
}

interface Stream {
  channel: string | null;
  feed: string | null;
  title: string;
  url: string;
  referrer: string | null;
  user_agent: string | null;
  quality: string | null;
}

interface Country {
  name: string;
  code: string;
  languages: string[];
  flag: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
}

interface Language {
  name: string;
  code: string;
}

interface Logo {
  channel: string;
  feed: string | null;
  tags: string[];
  width: number;
  height: number;
  format: string | null;
  url: string;
}

class LiveTV {
  private channels: Channel[] = [];
  private streams: Stream[] = [];
  private countries: Country[] = [];
  private categories: Category[] = [];
  private languages: Language[] = [];
  private logos: Logo[] = [];
  private filteredChannels: Channel[] = [];
  private currentChannel: Channel | null = null;
  private currentHls: any = null;
  private baseApiUrl = 'https://iptv-org.github.io/api';

  constructor() {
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
      if (e.target && (e.target as HTMLElement).matches('button, a, .channel-item, .custom-select, .nav-link')) {
        cursor.classList.add('hover');
      }
    }, true);

    document.addEventListener('mouseleave', (e) => {
      if (e.target && (e.target as HTMLElement).matches('button, a, .channel-item, .custom-select, .nav-link')) {
        cursor.classList.remove('hover');
      }
    }, true);
  }

  async init() {
    this.setupEventListeners();
    await this.loadData();
    this.setupFilters();
    this.displayChannels();
  }

  setupEventListeners() {
    const countrySelect = document.getElementById('country-select') as HTMLSelectElement;
    countrySelect?.addEventListener('change', () => this.applyFilters());

    const categorySelect = document.getElementById('category-select') as HTMLSelectElement;
    categorySelect?.addEventListener('change', () => this.applyFilters());

    const languageSelect = document.getElementById('language-select') as HTMLSelectElement;
    languageSelect?.addEventListener('change', () => this.applyFilters());

    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input') as HTMLInputElement;

    searchBtn?.addEventListener('click', () => this.performSearch());
    searchInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.performSearch();
    });

    searchInput?.addEventListener('input', () => {
      if (searchInput.value === '') {
        this.applyFilters();
      }
    });
  }

  async loadData() {
    const channelsGrid = document.getElementById('channels-grid');
    if (channelsGrid) {
      channelsGrid.innerHTML = '<div class="loading">Loading channels and data...</div>';
    }

    try {
      const [channelsData, streamsData, countriesData, categoriesData, languagesData, logosData] = await Promise.all([
        this.fetchAPI('channels.json'),
        this.fetchAPI('streams.json'),
        this.fetchAPI('countries.json'),
        this.fetchAPI('categories.json'),
        this.fetchAPI('languages.json'),
        this.fetchAPI('logos.json')
      ]);

      this.channels = channelsData;
      this.streams = streamsData;
      this.countries = countriesData;
      this.categories = categoriesData;
      this.languages = languagesData;
      this.logos = logosData;

      this.channels = this.channels.filter(channel =>
        !channel.is_nsfw && !channel.closed
      );

      const channelsWithStreams = new Set(this.streams.map(stream => stream.channel));
      this.channels = this.channels.filter(channel => channelsWithStreams.has(channel.id));

      this.filteredChannels = [...this.channels];

      console.log(`Loaded ${this.channels.length} channels with streams`);
    } catch (error) {
      console.error('Failed to load IPTV data:', error);
      if (channelsGrid) {
        channelsGrid.innerHTML = '<div class="loading">Failed to load channels. Please refresh the page.</div>';
      }
    }
  }

  async fetchAPI(endpoint: string): Promise<any> {
    const response = await fetch(`${this.baseApiUrl}/${endpoint}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${endpoint}: ${response.status}`);
    }
    return await response.json();
  }

  setupFilters() {
    this.setupCountryFilter();
    this.setupCategoryFilter();
    this.setupLanguageFilter();
  }

  setupCountryFilter() {
    const countrySelect = document.getElementById('country-select') as HTMLSelectElement;
    if (!countrySelect) return;

    const channelCountries = new Set(this.channels.map(channel => channel.country));
    const availableCountries = this.countries.filter(country =>
      channelCountries.has(country.code)
    ).sort((a, b) => a.name.localeCompare(b.name));

    countrySelect.innerHTML = '<option value="">All countries</option>';
    for (const country of availableCountries) {
      const option = document.createElement('option');
      option.value = country.code;
      option.textContent = `${country.flag} ${country.name}`;
      countrySelect.appendChild(option);
    }
  }

  setupCategoryFilter() {
    const categorySelect = document.getElementById('category-select') as HTMLSelectElement;
    if (!categorySelect) return;

    const channelCategories = new Set();
    this.channels.forEach(channel => {
      channel.categories.forEach(cat => channelCategories.add(cat));
    });

    const availableCategories = this.categories.filter(category =>
      channelCategories.has(category.id)
    ).sort((a, b) => a.name.localeCompare(b.name));

    categorySelect.innerHTML = '<option value="">All categories</option>';
    for (const category of availableCategories) {
      const option = document.createElement('option');
      option.value = category.id;
      option.textContent = category.name;
      categorySelect.appendChild(option);
    }
  }

  setupLanguageFilter() {
    const languageSelect = document.getElementById('language-select') as HTMLSelectElement;
    if (!languageSelect) return;

    const channelCountries = new Set(this.channels.map(channel => channel.country));
    const availableLanguages = new Set<string>();

    this.countries.forEach(country => {
      if (channelCountries.has(country.code)) {
        country.languages.forEach(lang => availableLanguages.add(lang));
      }
    });

    const languageOptions = this.languages.filter(language =>
      availableLanguages.has(language.code)
    ).sort((a, b) => a.name.localeCompare(b.name));

    languageSelect.innerHTML = '<option value="">All languages</option>';
    for (const language of languageOptions) {
      const option = document.createElement('option');
      option.value = language.code;
      option.textContent = language.name;
      languageSelect.appendChild(option);
    }
  }

  applyFilters() {
    const countrySelect = document.getElementById('country-select') as HTMLSelectElement;
    const categorySelect = document.getElementById('category-select') as HTMLSelectElement;
    const languageSelect = document.getElementById('language-select') as HTMLSelectElement;

    const selectedCountry = countrySelect?.value || '';
    const selectedCategory = categorySelect?.value || '';
    const selectedLanguage = languageSelect?.value || '';

    this.filteredChannels = this.channels.filter(channel => {
      if (selectedCountry && channel.country !== selectedCountry) {
        return false;
      }

      if (selectedCategory && !channel.categories.includes(selectedCategory)) {
        return false;
      }

      if (selectedLanguage) {
        const country = this.countries.find(c => c.code === channel.country);
        if (!country || !country.languages.includes(selectedLanguage)) {
          return false;
        }
      }

      return true;
    });

    this.displayChannels();
  }

  performSearch() {
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    const query = searchInput?.value.trim().toLowerCase();

    if (!query) {
      this.applyFilters();
      return;
    }

    this.filteredChannels = this.channels.filter(channel => {
      return (
        channel.name.toLowerCase().includes(query) ||
        channel.alt_names.some(name => name.toLowerCase().includes(query)) ||
        (channel.network && channel.network.toLowerCase().includes(query)) ||
        channel.categories.some(cat => cat.toLowerCase().includes(query))
      );
    });

    this.displayChannels();
  }

  displayChannels() {
    const channelsGrid = document.getElementById('channels-grid');
    if (!channelsGrid) return;

    if (this.filteredChannels.length === 0) {
      channelsGrid.innerHTML = '<div class="no-channels">No channels found matching your criteria.</div>';
      return;
    }

    channelsGrid.innerHTML = '';

    const sortedChannels = this.filteredChannels.sort((a, b) => a.name.localeCompare(b.name));

    for (const channel of sortedChannels.slice(0, 100)) { 
      const channelElement = this.createChannelElement(channel);
      channelsGrid.appendChild(channelElement);
    }
  }

  createChannelElement(channel: Channel): HTMLElement {
    const channelDiv = document.createElement('div');
    channelDiv.className = 'channel-item';
    if (this.currentChannel?.id === channel.id) {
      channelDiv.classList.add('active');
    }

    const logo = this.logos.find(l => l.channel === channel.id);
    const logoUrl = logo?.url || this.generateFallbackLogo(channel.name);

    const country = this.countries.find(c => c.code === channel.country);
    const countryName = country ? `${country.flag} ${country.name}` : channel.country;

    const categoryNames = channel.categories.map(catId => {
      const category = this.categories.find(c => c.id === catId);
      return category ? category.name : catId;
    }).join(', ');

    channelDiv.innerHTML = `
      <img src="${logoUrl}" alt="${channel.name}" class="channel-logo"
           onerror="this.src='${this.generateFallbackLogo(channel.name)}'">
      <div class="channel-info">
        <h3 class="channel-name">${channel.name}</h3>
        <div class="channel-details">
          <span class="channel-country">${countryName}</span>
          ${categoryNames ? `<span class="channel-category">${categoryNames}</span>` : ''}
        </div>
      </div>
    `;

    channelDiv.addEventListener('click', () => this.selectChannel(channel));
    return channelDiv;
  }

  generateFallbackLogo(channelName: string): string {
    const initials = channelName.split(' ').map(word => word[0]).join('').substring(0, 2).toUpperCase();
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="48" height="48" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" fill="#4a90e2" rx="6"/>
        <text x="24" y="30" text-anchor="middle" fill="white" font-family="Arial" font-size="16" font-weight="bold">${initials}</text>
      </svg>
    `)}`;
  }

  selectChannel(channel: Channel) {
    const activeChannel = document.querySelector('.channel-item.active');
    activeChannel?.classList.remove('active');

    const channelElements = document.querySelectorAll('.channel-item');
    channelElements.forEach(el => {
      const channelName = el.querySelector('.channel-name')?.textContent;
      if (channelName === channel.name) {
        el.classList.add('active');
      }
    });

    this.currentChannel = channel;
    this.updatePlayerInfo(channel);
    this.loadChannelStream(channel);
  }

  updatePlayerInfo(channel: Channel) {
    const channelNameEl = document.getElementById('current-channel-name');
    const channelInfoEl = document.getElementById('current-channel-info');

    if (channelNameEl) {
      channelNameEl.textContent = channel.name;
    }

    if (channelInfoEl) {
      const country = this.countries.find(c => c.code === channel.country);
      const countryName = country ? `${country.flag} ${country.name}` : channel.country;

      const categoryNames = channel.categories.map(catId => {
        const category = this.categories.find(c => c.id === catId);
        return category ? category.name : catId;
      }).join(', ');

      channelInfoEl.textContent = `${countryName} • ${categoryNames || 'General'}`;
    }
  }

  loadChannelStream(channel: Channel) {
    const videoElement = document.getElementById('video-element') as HTMLVideoElement;
    const placeholder = document.getElementById('player-placeholder');

    if (!videoElement || !placeholder) return;

    const channelStreams = this.streams.filter(stream => stream.channel === channel.id);

    console.log(`Found ${channelStreams.length} streams for channel ${channel.name}:`, channelStreams.map(s => s.url));

    if (channelStreams.length === 0) {
      this.showPlaceholder('No stream available', 'This channel doesn\'t have any available streams');
      return;
    }

    this.showPlaceholder('Loading stream...', `Trying ${channelStreams.length} available stream(s)`);

    // Try to load the first working stream
    this.tryLoadStream(channelStreams, 0);
  }

  tryLoadStream(streams: Stream[], index: number) {
    if (index >= streams.length) {
      console.error('All streams failed to load');
      this.showPlaceholder('Stream unavailable', `Unable to load any of the ${streams.length} available streams`);
      return;
    }

    const stream = streams[index];
    console.log(`Trying stream ${index + 1}/${streams.length}: ${stream.url}`);

    this.showPlaceholder(`Loading stream ${index + 1}/${streams.length}`, `Trying: ${stream.title || 'Untitled stream'}`);

    this.loadStream(stream, () => {
      console.log(`Stream ${index + 1} failed, trying next`);
      setTimeout(() => this.tryLoadStream(streams, index + 1), 1000);
    });
  }

  showPlaceholder(title: string, message: string) {
    const videoElement = document.getElementById('video-element');
    const placeholder = document.getElementById('player-placeholder');

    if (videoElement && placeholder) {
      videoElement.classList.remove('active');
      placeholder.classList.remove('hidden');

      const content = placeholder.querySelector('.placeholder-content');
      if (content) {
        content.innerHTML = `
          <h3>${title}</h3>
          <p>${message}</p>
        `;
      }
    }
  }

  hideVideoPlayer() {
    const videoElement = document.getElementById('video-element') as HTMLVideoElement;
    if (videoElement) {
      videoElement.classList.remove('active');
      if (videoElement.src) {
        videoElement.pause();
        videoElement.src = '';
        videoElement.load();
      }
    }

    if (this.currentHls) {
      this.currentHls.destroy();
      this.currentHls = null;
    }
  }

  showVideoPlayer() {
    const videoElement = document.getElementById('video-element');
    const placeholder = document.getElementById('player-placeholder');

    if (videoElement && placeholder) {
      videoElement.classList.add('active');
      placeholder.classList.add('hidden');
    }
  }

  loadStream(stream: Stream, onError: () => void) {
    const videoElement = document.getElementById('video-element') as HTMLVideoElement;
    if (!videoElement) {
      onError();
      return;
    }

    this.hideVideoPlayer();

    if ((window as any).Hls && (window as any).Hls.isSupported() && stream.url.includes('.m3u8')) {
      this.loadHLSStream(stream, onError);
    } else if (videoElement.canPlayType('application/vnd.apple.mpegurl') && stream.url.includes('.m3u8')) {
      this.loadNativeHLSStream(stream, onError);
    } else {
      this.loadDirectStream(stream, onError);
    }
  }

  loadHLSStream(stream: Stream, onError: () => void) {
    const videoElement = document.getElementById('video-element') as HTMLVideoElement;
    if (!videoElement) {
      onError();
      return;
    }

    try {
      this.currentHls = new (window as any).Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
        maxBufferLength: 30,
        maxMaxBufferLength: 600,
        maxBufferSize: 60 * 1000 * 1000,
        maxBufferHole: 0.5,
      });

      this.currentHls.loadSource(stream.url);
      this.currentHls.attachMedia(videoElement);

      this.currentHls.on((window as any).Hls.Events.MANIFEST_PARSED, () => {
        console.log('HLS manifest parsed successfully');
        videoElement.muted = true; 
        videoElement.play().then(() => {
          this.showVideoPlayer();
          console.log('HLS stream started playing');
        }).catch((e) => {
          console.error('Failed to start HLS playback:', e);
          onError();
        });
      });

      this.currentHls.on((window as any).Hls.Events.ERROR, (event: any, data: any) => {
        console.error('HLS error:', event, data);
        if (data.fatal) {
          this.currentHls.destroy();
          this.currentHls = null;
          onError();
        }
      });

      setTimeout(() => {
        if (!videoElement.classList.contains('active')) {
          console.log('HLS stream timeout');
          if (this.currentHls) {
            this.currentHls.destroy();
            this.currentHls = null;
          }
          onError();
        }
      }, 15000);

    } catch (error) {
      console.error('Failed to initialize HLS:', error);
      onError();
    }
  }

  loadNativeHLSStream(stream: Stream, onError: () => void) {
    const videoElement = document.getElementById('video-element') as HTMLVideoElement;
    if (!videoElement) {
      onError();
      return;
    }

    videoElement.src = stream.url;
    videoElement.muted = true;

    const onCanPlay = () => {
      console.log('Native HLS stream can play');
      videoElement.play().then(() => {
        this.showVideoPlayer();
        console.log('Native HLS stream started playing');
      }).catch((e) => {
        console.error('Failed to start native HLS playback:', e);
        onError();
      });
      cleanup();
    };

    const onError_handler = (e: any) => {
      console.error('Native HLS error:', e);
      onError();
      cleanup();
    };

    const cleanup = () => {
      videoElement.removeEventListener('canplay', onCanPlay);
      videoElement.removeEventListener('error', onError_handler);
    };

    videoElement.addEventListener('canplay', onCanPlay);
    videoElement.addEventListener('error', onError_handler);

    // Timeout fallback
    setTimeout(() => {
      if (!videoElement.classList.contains('active')) {
        console.log('Native HLS stream timeout');
        cleanup();
        onError();
      }
    }, 15000);
  }

  loadDirectStream(stream: Stream, onError: () => void) {
    const videoElement = document.getElementById('video-element') as HTMLVideoElement;
    if (!videoElement) {
      onError();
      return;
    }

    if (!stream.url.match(/\.(mp4|webm|ogg|avi|mov)(\?.*)?$/i)) {
      console.log('Unsupported stream format for direct playback:', stream.url);
      onError();
      return;
    }

    videoElement.src = stream.url;
    videoElement.muted = true;

    const onCanPlay = () => {
      console.log('Direct stream can play');
      videoElement.play().then(() => {
        this.showVideoPlayer();
        console.log('Direct stream started playing');
      }).catch((e) => {
        console.error('Failed to start direct playback:', e);
        onError();
      });
      cleanup();
    };

    const onError_handler = (e: any) => {
      console.error('Direct stream error:', e);
      onError();
      cleanup();
    };

    const cleanup = () => {
      videoElement.removeEventListener('canplay', onCanPlay);
      videoElement.removeEventListener('error', onError_handler);
    };

    videoElement.addEventListener('canplay', onCanPlay);
    videoElement.addEventListener('error', onError_handler);

    setTimeout(() => {
      if (!videoElement.classList.contains('active')) {
        console.log('Direct stream timeout');
        cleanup();
        onError();
      }
    }, 10000);
  }
}

new LiveTV();
