class NewsRanking {
    constructor() {
        this.newsContainer = document.getElementById('newsContainer');
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.errorMessage = document.getElementById('errorMessage');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.categoryFilter = document.getElementById('categoryFilter');
        
        this.currentNews = [];
        this.currentCategory = 'general';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadNews();
        
        // Disable auto-refresh to prevent constant page updates
        // setInterval(() => {
        //     this.loadNews();
        // }, 30 * 60 * 1000);
    }

    setupEventListeners() {
        this.refreshBtn.addEventListener('click', () => {
            this.loadNews();
        });

        this.categoryFilter.addEventListener('change', (e) => {
            this.currentCategory = e.target.value;
            this.loadNews();
        });
    }

    async loadNews() {
        this.showLoading();
        this.hideError();

        try {
            const news = await this.fetchNews();
            this.currentNews = this.rankNews(news);
            this.displayNews(this.currentNews);
            this.hideLoading();
        } catch (error) {
            console.error('Error loading news:', error);
            this.showError();
            this.hideLoading();
        }
    }

    async fetchNews() {
        try {
            // Try to fetch real news from multiple sources
            const realNews = await this.crawlRealNews();
            return realNews;
        } catch (error) {
            console.log('Failed to fetch real news, falling back to mock data:', error);
            // Fallback to mock data if real news fails
            return new Promise((resolve) => {
                setTimeout(() => {
                    const mockNews = this.generateMockNews();
                    resolve(mockNews);
                }, 1500);
            });
        }
    }

    async crawlRealNews() {
        const newsSources = [
            {
                name: 'BBC News',
                rss: 'http://feeds.bbci.co.uk/news/rss.xml',
                website: 'https://www.bbc.com/news'
            },
            {
                name: 'Reuters',
                rss: 'https://www.reuters.com/arc/outboundfeeds/rss/?outputType=xml',
                website: 'https://www.reuters.com'
            },
            {
                name: 'CNN',
                rss: 'http://rss.cnn.com/rss/edition.rss',
                website: 'https://www.cnn.com'
            }
        ];

        const allNews = [];
        
        for (const source of newsSources) {
            try {
                const sourceNews = await this.fetchFromRSS(source);
                allNews.push(...sourceNews);
            } catch (error) {
                console.log(`Failed to fetch from ${source.name}:`, error);
            }
        }

        // If we got some real news, return it; otherwise fallback
        if (allNews.length > 0) {
            return allNews;
        } else {
            throw new Error('No real news sources available');
        }
    }

    async fetchFromRSS(source) {
        // Since direct RSS fetching has CORS issues, we'll use a public RSS-to-JSON service
        const rssToJsonServices = [
            `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.rss)}`,
            `https://cors-anywhere.herokuapp.com/${source.rss}`
        ];

        for (const serviceUrl of rssToJsonServices) {
            try {
                const response = await fetch(serviceUrl);
                if (!response.ok) continue;
                
                const data = await response.json();
                
                // Handle rss2json format
                if (data.items) {
                    return data.items.slice(0, 5).map(item => ({
                        title: this.cleanText(item.title),
                        description: this.cleanText(item.description || item.content || ''),
                        source: source.name,
                        publishedAt: item.pubDate || new Date().toISOString(),
                        url: item.link || item.guid,
                        urlToImage: this.extractImage(item) || `https://via.placeholder.com/400x200/666666/ffffff?text=${encodeURIComponent(source.name)}`,
                        engagement: Math.floor(Math.random() * 15000) + 1000 // Simulated engagement
                    }));
                }
                
                // Handle direct RSS format (if CORS proxy works)
                // This would need XML parsing which is more complex
                
            } catch (error) {
                console.log(`Service ${serviceUrl} failed:`, error);
                continue;
            }
        }
        
        throw new Error(`All services failed for ${source.name}`);
    }

    extractImage(item) {
        // Try to extract image from various RSS fields
        if (item.enclosure && item.enclosure.link) {
            return item.enclosure.link;
        }
        if (item.thumbnail) {
            return item.thumbnail;
        }
        if (item.description) {
            const imgMatch = item.description.match(/<img[^>]+src="([^">]+)"/);
            if (imgMatch) {
                return imgMatch[1];
            }
        }
        return null;
    }

    cleanText(text) {
        // Remove HTML tags and decode entities
        const div = document.createElement('div');
        div.innerHTML = text;
        return div.textContent || div.innerText || '';
    }

    generateMockNews() {
        const categories = {
            general: [
                {
                    title: "Global Climate Summit Reaches Historic Agreement",
                    description: "World leaders unite on ambitious climate targets for 2030, marking a turning point in international environmental policy.",
                    source: "International Herald",
                    publishedAt: "2025-08-02T10:30:00Z",
                    url: "https://www.google.com/search?q=" + encodeURIComponent("Global Climate Summit Reaches Historic Agreement") + "&tbm=nws",
                    urlToImage: "https://via.placeholder.com/400x200/4CAF50/ffffff?text=Climate+Summit",
                    engagement: 15420
                },
                {
                    title: "Breakthrough in Quantum Computing Achieved",
                    description: "Scientists demonstrate quantum advantage in practical applications, promising revolutionary changes in technology.",
                    source: "Tech Today",
                    publishedAt: "2025-08-02T08:15:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/2196F3/ffffff?text=Quantum+Computing",
                    engagement: 12350
                },
                {
                    title: "New Archaeological Discovery Rewrites History",
                    description: "Ancient civilization uncovered in South America challenges previous understanding of early human migration.",
                    source: "History Channel",
                    publishedAt: "2025-08-02T06:45:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/FF9800/ffffff?text=Archaeological+Discovery",
                    engagement: 9800
                },
                {
                    title: "Revolutionary Gene Therapy Shows Promise",
                    description: "Clinical trials demonstrate significant success in treating previously incurable genetic disorders.",
                    source: "Medical News",
                    publishedAt: "2025-08-02T05:20:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/E91E63/ffffff?text=Gene+Therapy",
                    engagement: 11200
                },
                {
                    title: "Space Mission Discovers Signs of Life",
                    description: "Mars rover finds compelling evidence of microbial life, marking humanity's first confirmation of extraterrestrial biology.",
                    source: "Space Agency",
                    publishedAt: "2025-08-01T22:30:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/9C27B0/ffffff?text=Mars+Discovery",
                    engagement: 18750
                },
                {
                    title: "Economic Recovery Surpasses Expectations",
                    description: "Global markets show unprecedented growth as new financial policies drive economic expansion worldwide.",
                    source: "Economic Times",
                    publishedAt: "2025-08-01T20:15:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/607D8B/ffffff?text=Economic+Growth",
                    engagement: 8900
                }
            ],
            technology: [
                {
                    title: "AI Breakthrough Solves Protein Folding",
                    description: "Machine learning algorithm achieves unprecedented accuracy in predicting protein structures.",
                    source: "AI Research",
                    publishedAt: "2025-08-02T09:00:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/00BCD4/ffffff?text=AI+Protein",
                    engagement: 14200
                },
                {
                    title: "Next-Gen Smartphones Feature Holographic Displays",
                    description: "Major tech companies unveil revolutionary holographic technology for mobile devices.",
                    source: "Tech Insider",
                    publishedAt: "2025-08-02T07:30:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/3F51B5/ffffff?text=Holographic+Phone",
                    engagement: 10500
                }
            ],
            business: [
                {
                    title: "Green Energy Investment Reaches Record High",
                    description: "Renewable energy sector attracts unprecedented global investment as fossil fuel markets decline.",
                    source: "Business Weekly",
                    publishedAt: "2025-08-02T08:45:00Z",
                    url: "#",
                    urlToImage: "https://via.placeholder.com/400x200/4CAF50/ffffff?text=Green+Investment",
                    engagement: 9600
                }
            ]
        };

        const selectedNews = categories[this.currentCategory] || categories.general;
        
        // Add some randomization to make it feel more dynamic and update URLs
        return selectedNews.map(article => ({
            ...article,
            engagement: article.engagement + Math.floor(Math.random() * 1000),
            url: article.url === "#" ? this.generateNewsSearchUrl(article.title) : article.url
        }));
    }

    generateNewsSearchUrl(title) {
        // Randomly choose between different news sources for variety
        const searchOptions = [
            `https://www.google.com/search?q=${encodeURIComponent(title)}&tbm=nws`,
            `https://www.cnn.com/search?q=${encodeURIComponent(title)}`,
            `https://www.bbc.com/search?q=${encodeURIComponent(title)}`,
            `https://www.reuters.com/site-search/?query=${encodeURIComponent(title)}`
        ];
        
        return searchOptions[Math.floor(Math.random() * searchOptions.length)];
    }

    rankNews(news) {
        // Rank news based on engagement metrics, recency, and relevance
        return news.sort((a, b) => {
            const aScore = this.calculateNewsScore(a);
            const bScore = this.calculateNewsScore(b);
            return bScore - aScore;
        }).slice(0, 10); // Show top 10 news
    }

    calculateNewsScore(article) {
        const engagementWeight = 0.6;
        const recencyWeight = 0.4;
        
        // Normalize engagement (assuming max engagement is around 20000)
        const engagementScore = Math.min(article.engagement / 20000, 1);
        
        // Calculate recency score (newer articles get higher scores)
        const now = new Date();
        const publishedDate = new Date(article.publishedAt);
        const hoursOld = (now - publishedDate) / (1000 * 60 * 60);
        const recencyScore = Math.max(0, 1 - (hoursOld / 72)); // Decay over 72 hours
        
        return (engagementScore * engagementWeight) + (recencyScore * recencyWeight);
    }

    displayNews(news) {
        this.newsContainer.innerHTML = '';
        
        news.forEach((article, index) => {
            const articleElement = this.createNewsElement(article, index + 1);
            this.newsContainer.appendChild(articleElement);
        });

        // Add animation
        this.animateNewsItems();
    }

    createNewsElement(article, rank) {
        const articleDiv = document.createElement('div');
        articleDiv.className = 'news-article';
        articleDiv.style.opacity = '0';
        articleDiv.style.transform = 'translateY(20px)';

        const timeAgo = this.getTimeAgo(article.publishedAt);

        articleDiv.innerHTML = `
            <div class="rank">${rank}</div>
            <img src="${article.urlToImage}" alt="${article.title}" class="news-image" onerror="this.src='https://via.placeholder.com/400x200/666666/ffffff?text=News+Image'">
            <h2 class="news-title">${article.title}</h2>
            <p class="news-description">${article.description}</p>
            <div class="news-meta">
                <span class="news-source">${article.source}</span>
                <span class="news-date">${timeAgo}</span>
            </div>
            <div class="news-engagement">
                📊 ${this.formatEngagement(article.engagement)} interactions
            </div>
            <a href="${article.url}" class="read-more" target="_blank">Read Full Article</a>
        `;

        return articleDiv;
    }

    animateNewsItems() {
        const articles = this.newsContainer.querySelectorAll('.news-article');
        articles.forEach((article, index) => {
            setTimeout(() => {
                article.style.transition = 'all 0.6s ease';
                article.style.opacity = '1';
                article.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    formatEngagement(engagement) {
        if (engagement >= 1000) {
            return `${(engagement / 1000).toFixed(1)}K`;
        }
        return engagement.toString();
    }

    getTimeAgo(publishedAt) {
        const now = new Date();
        const published = new Date(publishedAt);
        const diffInMinutes = Math.floor((now - published) / (1000 * 60));

        if (diffInMinutes < 60) {
            return `${diffInMinutes} minutes ago`;
        } else if (diffInMinutes < 1440) {
            const hours = Math.floor(diffInMinutes / 60);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            const days = Math.floor(diffInMinutes / 1440);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        }
    }

    showLoading() {
        this.loadingIndicator.style.display = 'flex';
        this.newsContainer.style.display = 'none';
        this.refreshBtn.disabled = true;
        this.refreshBtn.innerHTML = '⏳ Loading...';
    }

    hideLoading() {
        this.loadingIndicator.style.display = 'none';
        this.newsContainer.style.display = 'grid';
        this.refreshBtn.disabled = false;
        this.refreshBtn.innerHTML = '🔄 Refresh News';
    }

    showError() {
        this.errorMessage.style.display = 'block';
        this.newsContainer.style.display = 'none';
    }

    hideError() {
        this.errorMessage.style.display = 'none';
    }
}

// Initialize the news ranking app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new NewsRanking();
});

// Add some interactive features
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('news-article')) {
        e.target.style.transform = 'scale(0.98)';
        setTimeout(() => {
            e.target.style.transform = 'scale(1)';
        }, 150);
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'r' && e.ctrlKey) {
        e.preventDefault();
        document.getElementById('refreshBtn').click();
    }
});