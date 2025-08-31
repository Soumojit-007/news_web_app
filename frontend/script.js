// async function fetchNews() {
//   const query = document.getElementById("searchInput").value || "technology";
//   const res = await fetch(`http://localhost:5000/api/news?q=${query}`);
//   const data = await res.json();

//   const newsContainer = document.getElementById("newsContainer");
//   newsContainer.innerHTML = "";

//   if (data.articles) {
//     data.articles.forEach(article => {
//       const card = document.createElement("div");
//       card.className = "news-card";
//       card.innerHTML = `
//         <img src="${article.urlToImage || 'https://via.placeholder.com/400'}" alt="">
//         <h2>${article.title}</h2>
//         <p>${article.description || "No description available."}</p>
//         <a href="${article.url}" target="_blank">Read More</a>
//       `;
//       newsContainer.appendChild(card);
//     });
//   } else {
//     newsContainer.innerHTML = "<p>No news found.</p>";
//   }
// }

// // Load default news on page load
// fetchNews();







// ===== GLOBAL VARIABLES AND CONFIGURATION =====
let currentPage = 1;
let currentCategory = 'general';
let currentQuery = '';
let currentView = 'grid';
let isLoading = false;
let allArticles = [];
let loadStartTime = 0;

// Mock news data for demonstration (since we can't access external APIs)
const mockNewsData = {
    general: [
        {
            title: "Revolutionary AI System Breaks New Ground in Scientific Research",
            description: "Scientists have developed an advanced artificial intelligence system that can accelerate research processes by analyzing vast amounts of data in real-time.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=200&fit=crop",
            source: { name: "Tech Today" },
            publishedAt: "2025-08-31T10:30:00Z"
        },
        {
            title: "Global Climate Summit Reaches Historic Agreement",
            description: "World leaders have signed a groundbreaking climate agreement that promises to revolutionize global environmental policies and sustainable development.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1569163139394-de4e4f43e4e3?w=400&h=200&fit=crop",
            source: { name: "World News" },
            publishedAt: "2025-08-31T09:15:00Z"
        },
        {
            title: "Space Tourism Takes Giant Leap Forward",
            description: "Private space companies announce new affordable space tourism packages that could make orbital flights accessible to more people.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=400&h=200&fit=crop",
            source: { name: "Space Daily" },
            publishedAt: "2025-08-31T08:45:00Z"
        }
    ],
    technology: [
        {
            title: "Quantum Computing Breakthrough Promises Faster Processing",
            description: "Researchers have achieved a new milestone in quantum computing that could revolutionize data processing and encryption technologies.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=200&fit=crop",
            source: { name: "Tech Innovation" },
            publishedAt: "2025-08-31T11:20:00Z"
        },
        {
            title: "Next-Generation Smartphones Feature Advanced AI Integration",
            description: "Major smartphone manufacturers unveil devices with built-in AI assistants that can understand and respond to complex user interactions.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=200&fit=crop",
            source: { name: "Mobile News" },
            publishedAt: "2025-08-31T10:00:00Z"
        }
    ],
    business: [
        {
            title: "Sustainable Energy Sector Sees Record Investment Growth",
            description: "Green energy companies attract unprecedented funding as investors shift focus toward environmentally sustainable business models.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=400&h=200&fit=crop",
            source: { name: "Business Weekly" },
            publishedAt: "2025-08-31T12:00:00Z"
        }
    ],
    sports: [
        {
            title: "Olympic Records Broken in Spectacular Fashion",
            description: "Athletes continue to push the boundaries of human performance with several world records broken in recent competitions.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=200&fit=crop",
            source: { name: "Sports Central" },
            publishedAt: "2025-08-31T14:30:00Z"
        }
    ],
    entertainment: [
        {
            title: "Virtual Reality Concerts Transform Music Industry",
            description: "Major artists are embracing VR technology to create immersive concert experiences that reach global audiences.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop",
            source: { name: "Entertainment Today" },
            publishedAt: "2025-08-31T16:15:00Z"
        }
    ],
    science: [
        {
            title: "Marine Biologists Discover New Deep-Sea Species",
            description: "Researchers have identified several previously unknown species in the deepest parts of the ocean, expanding our understanding of marine life.",
            url: "#",
            urlToImage: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=200&fit=crop",
            source: { name: "Science Explorer" },
            publishedAt: "2025-08-31T13:45:00Z"
        }
    ]
};

// Search suggestions
const searchSuggestions = [
    'artificial intelligence',
    'climate change',
    'space exploration',
    'quantum computing',
    'renewable energy',
    'virtual reality',
    'blockchain technology',
    'medical breakthroughs',
    'electric vehicles',
    'sustainable development'
];

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Show loading screen
    showLoadingScreen();
    
    // Initialize event listeners
    setupEventListeners();
    
    // Load initial news
    setTimeout(() => {
        fetchNews();
        hideLoadingScreen();
    }, 2000);
    
    // Initialize floating action button
    setupScrollHandlers();
    
    // Initialize search suggestions
    setupSearchSuggestions();
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Search input events
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    searchInput.addEventListener('input', function() {
        showSearchSuggestions(this.value);
    });
    
    // Close suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.search-container')) {
            hideSearchSuggestions();
        }
    });
    
    // Prevent search suggestions from closing when clicking inside
    document.addEventListener('click', function(e) {
        if (e.target.closest('.search-suggestions')) {
            e.stopPropagation();
        }
    });
}

function setupScrollHandlers() {
    let scrollTimeout;
    const fab = document.querySelector('.fab');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Show/hide FAB based on scroll position
        if (scrollTop > 500) {
            fab.classList.add('visible');
        } else {
            fab.classList.remove('visible');
        }
        
        // Clear existing timeout
        clearTimeout(scrollTimeout);
        
        // Set timeout to hide FAB after scroll stops
        scrollTimeout = setTimeout(() => {
            if (scrollTop <= 500) {
                fab.classList.remove('visible');
            }
        }, 1000);
    });
}

function setupSearchSuggestions() {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    // Create suggestions HTML
    const suggestionsHTML = searchSuggestions.map(suggestion => 
        `<div class="suggestion-item" onclick="selectSuggestion('${suggestion}')">${suggestion}</div>`
    ).join('');
    
    suggestionsContainer.innerHTML = suggestionsHTML;
}

// ===== LOADING SCREEN =====
function showLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.classList.remove('hidden');
}

function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.classList.add('hidden');
    
    // Remove from DOM after animation
    setTimeout(() => {
        loadingScreen.style.display = 'none';
    }, 800);
}

// ===== SEARCH FUNCTIONALITY =====
async function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();
    
    if (query.length === 0) {
        showToast('Please enter a search term', 'warning');
        return;
    }
    
    currentQuery = query;
    currentPage = 1;
    
    // Add search animation
    const searchButton = document.getElementById('searchButton');
    searchButton.style.transform = 'scale(0.95)';
    setTimeout(() => {
        searchButton.style.transform = '';
    }, 150);
    
    fetchNews(true);
    hideSearchSuggestions();
    
    // Track search
    showToast(`Searching for: ${query}`, 'info');
}

function showSearchSuggestions(query) {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    if (query.length === 0) {
        hideSearchSuggestions();
        return;
    }
    
    const filteredSuggestions = searchSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filteredSuggestions.length > 0) {
        const suggestionsHTML = filteredSuggestions.slice(0, 5).map(suggestion => 
            `<div class="suggestion-item" onclick="selectSuggestion('${suggestion}')">${suggestion}</div>`
        ).join('');
        
        suggestionsContainer.innerHTML = suggestionsHTML;
        suggestionsContainer.classList.add('show');
    } else {
        hideSearchSuggestions();
    }
}

function hideSearchSuggestions() {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    suggestionsContainer.classList.remove('show');
}

function selectSuggestion(suggestion) {
    const searchInput = document.getElementById('searchInput');
    searchInput.value = suggestion;
    hideSearchSuggestions();
    handleSearch();
}

// ===== CATEGORY MANAGEMENT =====
function selectCategory(category, buttonElement) {
    // Update active category
    document.querySelectorAll('.category-pill').forEach(pill => {
        pill.classList.remove('active');
    });
    buttonElement.classList.add('active');
    
    // Update current category
    currentCategory = category;
    currentPage = 1;
    currentQuery = '';
    
    // Clear search input
    document.getElementById('searchInput').value = '';
    
    // Add selection animation
    buttonElement.style.transform = 'scale(1.1)';
    setTimeout(() => {
        buttonElement.style.transform = '';
    }, 200);
    
    // Fetch new data
    fetchNews(true);
    
    // Update stats
    updateStats();
    
    showToast(`Loading ${category} news...`, 'info');
}

// ===== VIEW MANAGEMENT =====
function changeView(view, buttonElement) {
    // Update active view button
    document.querySelectorAll('.view-button').forEach(btn => {
        btn.classList.remove('active');
    });
    buttonElement.classList.add('active');
    
    // Update current view
    currentView = view;
    
    // Update news container class
    const newsContainer = document.getElementById('newsContainer');
    newsContainer.className = `news-container ${view}-view`;
    
    // Re-render articles with new view
    renderArticles(allArticles, false);
    
    // Add animation effect
    newsContainer.style.opacity = '0.5';
    setTimeout(() => {
        newsContainer.style.opacity = '1';
    }, 200);
    
    showToast(`Switched to ${view} view`, 'success');
}

// ===== NEWS FETCHING AND RENDERING =====
// ===== NEWS FETCHING AND RENDERING =====
async function fetchNews(clearExisting = false) {
    if (isLoading) return;

    isLoading = true;
    loadStartTime = performance.now();

    const searchButton = document.getElementById('searchButton');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    searchButton.innerHTML = '<span>LOADING...</span>';
    loadMoreBtn.innerHTML = '<span>LOADING...</span>';

    try {
        const query = currentQuery || currentCategory;
        const res = await fetch(`http://localhost:5000/api/news?q=${encodeURIComponent(query)}&page=${currentPage}`);
        const data = await res.json();

        let articles = data.articles || [];

        if (clearExisting) {
            allArticles = articles;
        } else {
            allArticles.push(...articles);
        }

        renderArticles(articles, !clearExisting);
        updateStats();

        const loadTime = ((performance.now() - loadStartTime) / 1000).toFixed(2);
        document.getElementById('loadTime').textContent = `${loadTime}s`;

        if (articles.length === 0) {
            showToast('No articles found', 'warning');
        } else {
            showToast(`Loaded ${articles.length} articles`, 'success');
        }

    } catch (error) {
        console.error("Error fetching news:", error);
        showErrorModal("Failed to fetch news. Please try again.");
    } finally {
        isLoading = false;
        searchButton.innerHTML = '<span class="button-text">SEARCH</span><div class="button-glow"></div>';
        loadMoreBtn.innerHTML = '<span>LOAD MORE NEWS</span><div class="button-ripple"></div>';
    }
}

function renderArticles(articles, append = false) {
    const newsContainer = document.getElementById('newsContainer');
    
    if (!append) {
        newsContainer.innerHTML = '';
    }
    
    if (articles.length === 0) {
        newsContainer.innerHTML = `
            <div class="no-results">
                <h3>No articles found</h3>
                <p>Try adjusting your search terms or select a different category.</p>
            </div>
        `;
        return;
    }
    
    articles.forEach((article, index) => {
        const articleElement = createArticleElement(article);
        
        // Add staggered animation delay
        articleElement.style.animationDelay = `${index * 0.1}s`;
        
        newsContainer.appendChild(articleElement);
    });
}

function createArticleElement(article) {
    const articleDiv = document.createElement('div');
    articleDiv.className = 'news-card';
    
    const publishedDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
    
    const publishedTime = new Date(article.publishedAt).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    articleDiv.innerHTML = `
        <img src="${article.urlToImage || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=200&fit=crop'}" 
             alt="${article.title}" 
             class="news-image"
             onerror="this.src='https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=200&fit=crop'">
        
        <div class="news-content">
            <h3 class="news-title">${article.title}</h3>
            <p class="news-description">${article.description || 'No description available.'}</p>
            
            <div class="news-meta">
                <span class="news-source">${article.source.name}</span>
                <span class="news-date">${publishedDate} • ${publishedTime}</span>
            </div>
            
            <button class="read-more-btn" onclick="openArticle('${article.url}')">
                READ MORE
            </button>
        </div>
    `;
    
    // Add click handler for the entire card
    articleDiv.addEventListener('click', function(e) {
        // Don't trigger if clicking the button
        if (!e.target.classList.contains('read-more-btn')) {
            openArticle(article.url);
        }
    });
    
    return articleDiv;
}

function openArticle(url) {
    if (url === '#') {
        showToast('This is a demo article', 'info');
        return;
    }
    window.open(url, '_blank');
}

// ===== LOAD MORE FUNCTIONALITY =====
function loadMoreNews() {
    if (isLoading) return;
    
    currentPage++;
    fetchNews(false);
    
    // Smooth scroll animation
    setTimeout(() => {
        const newsContainer = document.getElementById('newsContainer');
        const lastCard = newsContainer.lastElementChild;
        if (lastCard) {
            lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 1000);
}

// ===== UTILITY FUNCTIONS =====
function updateStats() {
    document.getElementById('totalArticles').textContent = allArticles.length;
    document.getElementById('currentCategory').textContent = currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1);
    
    // Add count animation
    const totalElement = document.getElementById('totalArticles');
    totalElement.classList.add('pulse');
    setTimeout(() => {
        totalElement.classList.remove('pulse');
    }, 1000);
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
        });
        
        // Add fab animation
        const fab = document.querySelector('.fab');
        fab.style.transform = '';
}

function showToast(message, type = "info") {
    let toast = document.createElement("div");
    toast.innerText = message;
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "5px";
    toast.style.color = "#fff";
    toast.style.zIndex = "1000";

    // Different colors based on type
    if (type === "success") toast.style.backgroundColor = "#2ecc71"; // green
    else if (type === "warning") toast.style.backgroundColor = "#f39c12"; // orange
    else if (type === "error") toast.style.backgroundColor = "#e74c3c"; // red
    else toast.style.backgroundColor = "#3498db"; // blue (info)

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function showErrorModal(message) {
  // Prevent duplicate modals
  if (document.getElementById("dynamicErrorModal")) return;

  let modal = document.createElement("div");
  modal.id = "dynamicErrorModal"; // unique id
  modal.style.position = "fixed";
  modal.style.top = "0";
  modal.style.left = "0";
  modal.style.width = "100%";
  modal.style.height = "100%";
  modal.style.background = "rgba(0,0,0,0.7)";
  modal.style.display = "flex";
  modal.style.alignItems = "center";
  modal.style.justifyContent = "center";
  modal.style.zIndex = "2000";

  modal.innerHTML = `
    <div style="background:#fff; padding:20px; border-radius:8px; max-width:400px; text-align:center;">
      <h3 style="margin-bottom:10px;">Error</h3>
      <p>${message}</p>
      <button onclick="document.getElementById('dynamicErrorModal').remove()" 
              style="margin-top:15px; padding:8px 16px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">
        Close
      </button>
    </div>
  `;

  document.body.appendChild(modal);
}

function closeModal() {
    const modal = document.getElementById("dynamicErrorModal");
    if (modal) modal.remove();
}
