// --- GLOBAL VARIABLES ---
let currentPage = 1;
const moviesPerPage = 12; // You can change this number

const homePage = document.querySelector('.home-page');
const movieDetailsPage = document.querySelector('.movie-details-page');
const aboutUsPage = document.querySelector('.about-us-page');
const upcomingPage = document.querySelector('.upcoming-page');
const paginationContainer = document.getElementById('pagination-container');

const movieGrid = document.getElementById('movie-grid');
const categoryTitle = document.getElementById('category-title');
const searchInput = document.getElementById('search-input');
const categoryButtons = document.querySelectorAll('.category-btn');
const movieDetailsContent = document.getElementById('movie-details-content');

// --- PAGE CONTROL ---
function showPage(pageToShow) {
    homePage.classList.add('hidden');
    movieDetailsPage.classList.add('hidden');
    aboutUsPage.classList.add('hidden');
    upcomingPage.classList.add('hidden');
    
    if (pageToShow) {
        pageToShow.classList.remove('hidden');
        pageToShow.classList.add('fade-in-content');
    }
}

// --- SEO & METADATA ---
function updateMetaTags(title, description) {
    document.title = title;
    const oldMetaDesc = document.querySelector('meta[name="description"]');
    if (oldMetaDesc) oldMetaDesc.remove();
    const metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = description;
    document.head.appendChild(metaDesc);
}

function updateStructuredData(movie) {
    const oldSchema = document.getElementById('movie-schema');
    if(oldSchema) oldSchema.remove();
    if (!movie) return;

    const schema = {
        "@context": "https://schema.org",
        "@type": "Movie",
        "url": `http://aashishboxoffice.great-site.net/#movie-${movie.id}`,
        "name": movie.title,
        "description": movie.description,
        "director": {"@type": "Person", "name": movie.directors},
        "actor": movie.stars.split(', ').map(star => ({"@type": "Person", "name": star})),
        "image": movie.thumbnail,
        "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": movie.imdbRating,
            "bestRating": "10.0",
            "ratingCount": Math.floor(Math.random() * (5000 - 500 + 1) + 500)
        }
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'movie-schema';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
}

// --- RENDERING FUNCTIONS ---

function renderMovies(category, searchTerm = '', page = 1) {
    showPage(homePage);
    movieGrid.innerHTML = ''; 
    currentPage = page;

    let filteredMovies = moviesData;

    if (category === 'latest') {
        filteredMovies = [...moviesData].sort((a, b) => b.id - a.id);
    } else if (category !== 'all') {
        filteredMovies = moviesData.filter(movie => movie.category === category);
    }

    if (searchTerm) {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        filteredMovies = filteredMovies.filter(movie => {
            const titleMatch = movie.title.toLowerCase().includes(lowerCaseSearchTerm);
            const descriptionMatch = movie.description.toLowerCase().includes(lowerCaseSearchTerm);
            const keywordsMatch = movie.search_keywords ? movie.search_keywords.toLowerCase().includes(lowerCaseSearchTerm) : false;
            return titleMatch || descriptionMatch || keywordsMatch;
        });
    }

    const categoryNames = {
        'Thriller': 'Thriller Movies', 'latest': 'Latest Movies', 'action': 'Action Movies',
        'comedy': 'Comedy Movies', 'Sci-Fi': 'Sci-Fi Movies', 'Horror': 'Horror Movies', 'all': 'All Movies', 'Drama': 'Drama Movies',
    };
    categoryTitle.textContent = searchTerm ? `Search Results: "${searchTerm}"` : categoryNames[category] || 'All Movies';
    
    // --- PAGINATION LOGIC ---
    const startIndex = (currentPage - 1) * moviesPerPage;
    const endIndex = startIndex + moviesPerPage;
    const paginatedMovies = filteredMovies.slice(startIndex, endIndex);

    if (paginatedMovies.length === 0) {
        movieGrid.innerHTML = '<p style="text-align: center; color: #aaa; width: 100%;">No movies found.</p>';
        renderPagination(filteredMovies, category, searchTerm); // Render empty pagination
        return;
    }

    paginatedMovies.forEach((movie, index) => {
        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.dataset.movieId = movie.id;
        card.innerHTML = `
            <img src="${movie.thumbnail}" alt="${movie.title} thumbnail" onerror="this.src='https://placehold.co/400x550/555/eee?text=Image+Not+Found'">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>${movie.description}</p>
            </div>`;
        movieGrid.appendChild(card);
        
        setTimeout(() => {
            card.classList.add('visible');
        }, index * 100); 
    });

    document.querySelectorAll('.movie-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const movieId = e.currentTarget.dataset.movieId;
            const selectedMovie = moviesData.find(m => m.id == movieId);
            if (selectedMovie) showMovieDetails(selectedMovie);
        });
    });

    renderPagination(filteredMovies, category, searchTerm);
}

function renderPagination(filteredMovies, category, searchTerm) {
    paginationContainer.innerHTML = '';
    const totalMovies = filteredMovies.length;
    const totalPages = Math.ceil(totalMovies / moviesPerPage);

    if (totalPages <= 1) return; // Don't show pagination if only one page

    // Previous Button
    const prevButton = document.createElement('button');
    prevButton.textContent = '« Prev';
    prevButton.disabled = currentPage === 1;
    prevButton.addEventListener('click', () => {
        renderMovies(category, searchTerm, currentPage - 1);
    });
    paginationContainer.appendChild(prevButton);

    // Page Number Buttons (simplified for now)
    for (let i = 1; i <= totalPages; i++) {
        const pageButton = document.createElement('button');
        pageButton.textContent = i;
        if (i === currentPage) {
            pageButton.classList.add('active');
        }
        pageButton.addEventListener('click', () => {
            renderMovies(category, searchTerm, i);
        });
        paginationContainer.appendChild(pageButton);
    }

    // Next Button
    const nextButton = document.createElement('button');
    nextButton.textContent = 'Next »';
    nextButton.disabled = currentPage === totalPages;
    nextButton.addEventListener('click', () => {
        renderMovies(category, searchTerm, currentPage + 1);
    });
    paginationContainer.appendChild(nextButton);
}

function showMovieDetails(movie) {
    showPage(movieDetailsPage);
    updateMetaTags(`Watch ${movie.title} | AashishBoxOffice`, movie.description);
    updateStructuredData(movie);
    
    movieDetailsContent.innerHTML = `
        <h2 class="category-heading">${movie.title}</h2>
        <img src="${movie.thumbnail}" alt="${movie.title} poster" class="movie-poster">
        <p style="text-align: center; max-width: 600px; margin-top: 20px; padding: 0 15px;">${movie.description}</p>
        <h3 style="margin-top: 30px;">Full Details</h3>
        <ul class="details-list">
            <li><strong>IMDb Rating:</strong> <span>${movie.imdbRating}</span></li>
            <li><strong>Genre:</strong> <span>${movie.genre}</span></li>
            <li><strong>Stars:</strong> <span>${movie.stars}</span></li>
            <li><strong>Directors:</strong> <span>${movie.directors}</span></li>
            <li><strong>Language:</strong> <span>${movie.language}</span></li>
            <li><strong>Quality:</strong> <span>${movie.quality}</span></li>
        </ul>
        <div class="screenshots-section">
            <h3>Screenshots</h3>
            <div class="screenshot-grid">
                ${movie.screenshots.map(src => `<img src="${src}" alt="Movie screenshot" loading="lazy">`).join('')}
            </div>
        </div>
        <div class="download-links-section">
            <h3>Download Links</h3>
            <div class="download-links-grid">
                ${movie.downloadLinks ? Object.keys(movie.downloadLinks).map(quality => `
                    <a href="${movie.downloadLinks[quality]}" class="download-link" download>${quality}</a>
                `).join('') : '<p>No download links available.</p>'}
            </div>
        </div>
        <h3 style="margin-top: 40px;">Trailer</h3>
        <div class="trailer-section">
            <iframe src="https://www.youtube-nocookie.com/embed/${movie.youtubeTrailerId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <div class="reactions-section">
            <h3>Did you like this movie?</h3>
            <div class="reaction-emojis">
                <span>👍</span> <span>❤️</span> <span>😄</span> <span>😮</span> <span>😢</span>
            </div>
        </div>
        <div class="comments-section">
            <h3>Comments</h3>
            <div class="comment-box">
                <textarea id="comment-textarea" placeholder="Write your comment..."></textarea>
                <button id="send-comment-btn">Send</button>
            </div>
            <div id="comments-list" class="comments-list">
            </div>
        </div>`;
        
    document.getElementById('send-comment-btn').addEventListener('click', () => {
        addComment(movie.id);
    });
    loadComments(movie.id);
    window.scrollTo(0, 0);
}

function showUpcomingPage() {
    showPage(upcomingPage);
    const list = document.getElementById('upcoming-movie-list');
    list.innerHTML = ''; 

    upcomingMoviesData.forEach(movie => {
        const card = document.createElement('div');
        card.classList.add('upcoming-movie-card');
        card.innerHTML = `
            <img src="${movie.thumbnail}" alt="${movie.title}">
            <div class="upcoming-movie-info">
                <h3>${movie.title}</h3>
                <p><strong>Release Date:</strong> ${movie.releaseDate}</p>
                <p><strong>Genre:</strong> ${movie.genre}</p>
                <p><strong>Stars:</strong> ${movie.stars}</p>
                <p>${movie.description}</p>
            </div>
        `;
        list.appendChild(card);
    });

    updateMetaTags('Upcoming Movies | AashishBoxOffice', 'Find out about the most anticipated movies coming soon.');
}

function goBackToHome() {
    showPage(homePage);
    updateMetaTags('AashishBoxOffice | Watch Latest Movies', 'Find and watch the latest trending, action, comedy, and horror movies on AashishBoxOffice.');
    updateStructuredData(null);
    renderMovies('latest');
}

function addComment(movieId) {
    const commentTextarea = document.getElementById('comment-textarea');
    const commentText = commentTextarea.value.trim();
    if (commentText === '') return;

    const comments = JSON.parse(localStorage.getItem(`comments_${movieId}`)) || [];
    const newComment = {
        user: "Guest",
        text: commentText,
        timestamp: new Date().toLocaleString()
    };
    comments.push(newComment);
    localStorage.setItem(`comments_${movieId}`, JSON.stringify(comments));
    commentTextarea.value = '';
    loadComments(movieId);
}

function loadComments(movieId) {
    const commentsList = document.getElementById('comments-list');
    const comments = JSON.parse(localStorage.getItem(`comments_${movieId}`)) || [];
    commentsList.innerHTML = '';

    if (comments.length === 0) {
        commentsList.innerHTML = `<div class="comment"><p style="color: #aaa;">No comments yet. Be the first to comment!</p></div>`;
    } else {
        comments.forEach(comment => {
            const commentEl = document.createElement('div');
            commentEl.classList.add('comment');
            const safeText = document.createTextNode(comment.text).textContent;
            commentEl.innerHTML = `<h4>${comment.user} <span class="comment-timestamp">(${comment.timestamp})</span></h4><p>${safeText}</p>`;
            commentsList.appendChild(commentEl);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateMetaTags('AashishBoxOffice | Watch Latest Movies', 'Find and watch the latest trending, action, comedy, and horror movies on AashishBoxOffice.');
    renderMovies('latest', '', 1);

    categoryButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            renderMovies(e.target.dataset.category, '', 1);
        });
    });

    searchInput.addEventListener('input', (e) => {
        renderMovies('all', e.target.value, 1);
    });
    
    document.querySelector('.nav-home-link').addEventListener('click', (e) => {
        e.preventDefault();
        goBackToHome();
    });

    document.querySelector('.logo').addEventListener('click', (e) => {
        e.preventDefault();
        goBackToHome();
    });

    document.querySelector('.nav-about-link').addEventListener('click', (e) => {
        e.preventDefault();
        showPage(aboutUsPage);
        updateMetaTags('About Us | AashishBoxOffice', 'Learn more about AashishBoxOffice, your ultimate destination for movies.');
    });

    document.querySelector('.nav-trending-link').addEventListener('click', (e) => {
        e.preventDefault();
        renderMovies('trending', '', 1);
        updateMetaTags('Trending Movies | AashishBoxOffice', 'Watch the most popular and trending movies right now.');
    });

    document.querySelector('.nav-upcoming-link').addEventListener('click', (e) => {
        e.preventDefault();
        showUpcomingPage();
    });

    document.querySelector('.back-button').addEventListener('click', (e) => {
        e.preventDefault();
        goBackToHome();
    });

    movieDetailsContent.addEventListener('click', (e) => {
        if (e.target.tagName === 'SPAN' && e.target.closest('.reaction-emojis')) {
            const clickedEmoji = e.target;
            if (clickedEmoji.classList.contains('reaction-bounce')) return;
            clickedEmoji.classList.add('reaction-bounce');
            setTimeout(() => {
                clickedEmoji.classList.remove('reaction-bounce');
            }, 500);
        }
    });
});

