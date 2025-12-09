  // API Configuration
    const API_KEY = '18e77e1e51cf41ed91c0804642d4bd5c';
    const API_BASE_URL = 'https://api.themoviedb.org/3';
    const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
    const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';
    
    // DOM Elements
    const trendingContainer = document.getElementById('trendingMovies');
    const popularContainer = document.getElementById('popularMovies');
    const topRatedContainer = document.getElementById('topRatedMovies');
    const actionMoviesContainer = document.getElementById('actionMovies');
    const popularTVShowsContainer = document.getElementById('popularTVShows');
    const trendingWebSeriesContainer = document.getElementById('trendingWebSeries');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const movieModal = document.getElementById('movieModal');
    const closeModal = document.getElementById('closeModal');
    const modalHeader = document.getElementById('modalHeader');
    const modalTitle = document.getElementById('modalTitle');
    const modalYear = document.getElementById('modalYear');
    const modalRating = document.getElementById('modalRating');
    const modalDescription = document.getElementById('modalDescription');
    const trailerSection = document.getElementById('trailerSection');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const heroCarousel = document.getElementById('heroCarousel');
    const carouselIndicators = document.getElementById('carouselIndicators');
    const playMovieBtn = document.getElementById('playMovieBtn');
    
    // Trailer Modal Elements
    const trailerModal = document.getElementById('trailerModal');
    const closeTrailerModal = document.getElementById('closeTrailerModal');
    const trailerOnlyFrame = document.getElementById('trailerOnlyFrame');
    
    // Auth Elements
    const authModal = document.getElementById('authModal');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showLogin = document.getElementById('showLogin');
    const showRegister = document.getElementById('showRegister');
    const authMessage = document.getElementById('authMessage');
    const userIcon = document.getElementById('userIcon');
    const userDropdown = document.getElementById('userDropdown');
    const logoutLink = document.getElementById('logoutLink');
    const myListLink = document.getElementById('myListLink');
    const addToListBtn = document.getElementById('addToListBtn');
    
    // User state
    let currentUser = null;
    let myList = [];
    let currentGenre = 'all';
    let currentSection = 'home';
    
    // Check if user is logged in
    function checkAuth() {
        const user = localStorage.getItem('cineverse_user');
        if (user) {
            currentUser = JSON.parse(user);
            myList = JSON.parse(localStorage.getItem('cineverse_mylist') || '[]');
            updateUIForLoggedInUser();
        }
    }
    
    // Update UI for logged in user
    function updateUIForLoggedInUser() {
        myListLink.style.display = 'block';
        userIcon.addEventListener('click', toggleUserDropdown);
    }
    
    // Toggle user dropdown
    function toggleUserDropdown(e) {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        userDropdown.classList.remove('show');
    });
    
    // Show auth modal
    function showAuthModal() {
        authModal.style.display = 'flex';
    }
    
    // Hide auth modal
    function hideAuthModal() {
        authModal.style.display = 'none';
        authMessage.style.display = 'none';
        authMessage.className = 'auth-message';
    }
    
    // Show auth message
    function showAuthMessage(message, type) {
        authMessage.textContent = message;
        authMessage.className = `auth-message ${type}`;
        authMessage.style.display = 'block';
    }
    
    // Switch to login tab
    function showLoginTab() {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    }
    
    // Switch to register tab
    function showRegisterTab() {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.style.display = 'block';
        loginForm.style.display = 'none';
    }
    
    // Handle login
    function handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('cineverse_users') || '[]');
        
        // Find user
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = user;
            localStorage.setItem('cineverse_user', JSON.stringify(user));
            myList = JSON.parse(localStorage.getItem('cineverse_mylist') || '[]');
            updateUIForLoggedInUser();
            hideAuthModal();
            showToast(`Welcome back, ${user.name}!`);
            loginForm.reset();
        } else {
            showAuthMessage('Invalid email or password', 'error');
        }
    }
    
    // Handle registration
    function handleRegister(e) {
        e.preventDefault();
        
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validate passwords match
        if (password !== confirmPassword) {
            showAuthMessage('Passwords do not match', 'error');
            return;
        }
        
        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('cineverse_users') || '[]');
        
        // Check if user already exists
        if (users.find(u => u.email === email)) {
            showAuthMessage('User with this email already exists', 'error');
            return;
        }
        
        // Create new user
        const newUser = {
            id: Date.now(),
            name,
            email,
            password
        };
        
        // Save user
        users.push(newUser);
        localStorage.setItem('cineverse_users', JSON.stringify(users));
        
        // Log in user
        currentUser = newUser;
        localStorage.setItem('cineverse_user', JSON.stringify(newUser));
        myList = [];
        localStorage.setItem('cineverse_mylist', JSON.stringify(myList));
        updateUIForLoggedInUser();
        hideAuthModal();
        showToast(`Account created successfully! Welcome, ${name}!`);
        registerForm.reset();
    }
    
    // Handle logout
    function handleLogout() {
        currentUser = null;
        myList = [];
        localStorage.removeItem('cineverse_user');
        myListLink.style.display = 'none';
        userDropdown.classList.remove('show');
        showToast('You have been logged out');
    }
    
    // Add to list
    function addToList(movieId) {
        if (!currentUser) {
            showAuthModal();
            return;
        }
        
        // Check if movie is already in list
        if (myList.includes(movieId)) {
            showToast('Movie is already in your list');
            return;
        }
        
        // Add to list
        myList.push(movieId);
        localStorage.setItem('cineverse_mylist', JSON.stringify(myList));
        showToast('Added to your list!');
    }
    
    // Header scroll effect
    window.addEventListener('scroll', () => {
        const header = document.getElementById('header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // Show toast notification
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    
    // Fetch movies from API
    async function fetchMovies(endpoint) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}?api_key=${API_KEY}`);
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error('Error fetching movies:', error);
            return [];
        }
    }
    
    // Fetch TV shows from API
    async function fetchTVShows(endpoint) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}?api_key=${API_KEY}`);
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error('Error fetching TV shows:', error);
            return [];
        }
    }
    
    // Fetch movie videos
    async function fetchMovieVideos(movieId) {
        try {
            const response = await fetch(`${API_BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`);
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error('Error fetching movie videos:', error);
            return [];
        }
    }
    
    // Fetch TV show videos
    async function fetchTVShowVideos(showId) {
        try {
            const response = await fetch(`${API_BASE_URL}/tv/${showId}/videos?api_key=${API_KEY}`);
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error('Error fetching TV show videos:', error);
            return [];
        }
    }
    
    // Create movie card HTML
    function createMovieCard(movie) {
        const { id, title, poster_path, vote_average, release_date } = movie;
        const year = release_date ? release_date.split('-')[0] : 'N/A';
        const posterUrl = poster_path ? `${IMAGE_BASE_URL}${poster_path}` : 'https://via.placeholder.com/250x370';
        
        return `
            <div class="movie-card" data-id="${id}" data-type="movie">
                <img src="${posterUrl}" alt="${title}" class="movie-poster">
                <div class="play-overlay">
                    <div class="play-button">
                        <i class="fas fa-play"></i>
                    </div>
                </div>
                <div class="info-button">
                    <i class="fas fa-info-circle"></i>
                </div>
                <div class="movie-info">
                    <h3 class="movie-title">${title}</h3>
                    <div class="movie-meta">
                        <span>${year}</span>
                        <div class="movie-rating">
                            <i class="fas fa-star"></i>
                            <span>${vote_average.toFixed(1)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Create TV show card HTML
    function createTVShowCard(show) {
        const { id, name, poster_path, vote_average, first_air_date } = show;
        const year = first_air_date ? first_air_date.split('-')[0] : 'N/A';
        const posterUrl = poster_path ? `${IMAGE_BASE_URL}${poster_path}` : 'https://via.placeholder.com/250x370';
        
        return `
            <div class="movie-card" data-id="${id}" data-type="tv">
                <img src="${posterUrl}" alt="${name}" class="movie-poster">
                <div class="play-overlay">
                    <div class="play-button">
                        <i class="fas fa-play"></i>
                    </div>
                </div>
                <div class="info-button">
                    <i class="fas fa-info-circle"></i>
                </div>
                <div class="movie-info">
                    <h3 class="movie-title">${name}</h3>
                    <div class="movie-meta">
                        <span>${year}</span>
                        <div class="movie-rating">
                            <i class="fas fa-star"></i>
                            <span>${vote_average.toFixed(1)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
   
    function createCarouselSlide(movie, index) {
        const { title, backdrop_path, overview, id } = movie;
        const backdropUrl = backdrop_path ? `${BACKDROP_BASE_URL}${backdrop_path}` : 'https://via.placeholder.com/1920x1080';
        
        return `
            <div class="carousel-slide ${index === 0 ? 'active' : ''}" style="background-image: url('${backdropUrl}')" data-movie-id="${id}" data-type="movie">
                <div class="carousel-content">
                    <h1 class="carousel-title">${title}</h1>
                    <p class="carousel-description">${overview.substring(0, 150)}${overview.length > 150 ? '...' : ''}</p>
                    <div class="carousel-buttons">
                        <a href="#" class="btn btn-primary play-btn"><i class="fas fa-play"></i> Play</a>
                        <a href="#" class="btn btn-secondary info-btn"><i class="fas fa-info-circle"></i> More Info</a>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Create carousel indicator HTML
    function createCarouselIndicator(index, isActive) {
        return `<div class="indicator ${isActive ? 'active' : ''}" data-slide="${index}"></div>`;
    }
    
    // Initialize hero carousel
    async function initCarousel() {
        const popularMovies = await fetchMovies('/movie/popular');
        const featuredMovies = popularMovies.slice(0, 5);
        
        // Create carousel slides
        let slidesHTML = '';
        let indicatorsHTML = '';
        
        featuredMovies.forEach((movie, index) => {
            slidesHTML += createCarouselSlide(movie, index);
            indicatorsHTML += createCarouselIndicator(index, index === 0);
        });
        
        heroCarousel.insertAdjacentHTML('afterbegin', slidesHTML);
        carouselIndicators.innerHTML = indicatorsHTML;
        
        // Add click event to indicators
        document.querySelectorAll('.indicator').forEach(indicator => {
            indicator.addEventListener('click', () => {
                const slideIndex = parseInt(indicator.getAttribute('data-slide'));
                showSlide(slideIndex);
            });
        });
        
        // Add click events to carousel buttons
        document.querySelectorAll('.play-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const slide = btn.closest('.carousel-slide');
                const movieId = slide.getAttribute('data-movie-id');
                showTrailerOnly(movieId, 'movie');
            });
        });
        
        document.querySelectorAll('.info-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const slide = btn.closest('.carousel-slide');
                const movieId = slide.getAttribute('data-movie-id');
                const type = slide.getAttribute('data-type');
                showMovieDetails(movieId, type);
            });
        });
        
        // Auto-advance carousel
        let currentSlide = 0;
        setInterval(() => {
            currentSlide = (currentSlide + 1) % featuredMovies.length;
            showSlide(currentSlide);
        }, 5000);
    }
    
    // Show specific slide
    function showSlide(index) {
        const slides = document.querySelectorAll('.carousel-slide');
        const indicators = document.querySelectorAll('.indicator');
        
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });
        
        indicators.forEach((indicator, i) => {
            indicator.classList.toggle('active', i === index);
        });
    }
    
    // Load movies into containers
    async function loadMovies() {
        // Trending Movies
        const trendingMovies = await fetchMovies('/trending/movie/week');
        trendingContainer.innerHTML = trendingMovies.slice(0, 10).map(createMovieCard).join('');
        
        // Popular Movies
        const popularMovies = await fetchMovies('/movie/popular');
        popularContainer.innerHTML = popularMovies.slice(0, 10).map(createMovieCard).join('');
        
        // Top Rated Movies
        const topRatedMovies = await fetchMovies('/movie/top_rated');
        topRatedContainer.innerHTML = topRatedMovies.slice(0, 10).map(createMovieCard).join('');
        
        // Action Movies - Fixed section
        try {
            const actionResponse = await fetch(`${API_BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=28&sort_by=popularity.desc`);
            const actionData = await actionResponse.json();
            const actionMovies = actionData.results || [];
            actionMoviesContainer.innerHTML = actionMovies.slice(0, 10).map(createMovieCard).join('');
        } catch (error) {
            console.error('Error loading action movies:', error);
            actionMoviesContainer.innerHTML = '<p class="error-message">Unable to load action movies. Please try again later.</p>';
        }
    }
    
    // Load TV shows
    async function loadTVShows() {
        // Popular TV Shows
        const popularTVShows = await fetchTVShows('/tv/popular');
        popularTVShowsContainer.innerHTML = popularTVShows.slice(0, 10).map(createTVShowCard).join('');
        
        // Trending Web Series
        const trendingWebSeries = await fetchTVShows('/trending/tv/week');
        trendingWebSeriesContainer.innerHTML = trendingWebSeries.slice(0, 10).map(createTVShowCard).join('');
    }
    
    // Create a new section for a specific genre
    function createGenreSection(genreId, genreName) {
        // Check if section already exists
        const existingSection = document.getElementById(`genre-section-${genreId}`);
        if (existingSection) {
            existingSection.scrollIntoView({ behavior: 'smooth' });
            return;
        }

        // Create new section
        const section = document.createElement('section');
        section.className = 'section';
        section.id = `genre-section-${genreId}`;
        
        // Create section header
        const sectionHeader = document.createElement('div');
        sectionHeader.className = 'section-header';
        sectionHeader.innerHTML = `
            <h2 class="section-title">${genreName} Movies</h2>
            <a href="#" class="section-link">See All <i class="fas fa-chevron-right"></i></a>
        `;
        
        // Create movie container
        const movieContainer = document.createElement('div');
        movieContainer.className = 'movie-container';
        movieContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        // Append elements
        section.appendChild(sectionHeader);
        section.appendChild(movieContainer);
        
        // Insert before footer
        const footer = document.querySelector('footer');
        document.body.insertBefore(section, footer);
        
        // Fetch movies for this genre
        fetchMoviesForGenre(genreId, movieContainer);
        
        // Scroll to new section
        section.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Fetch movies for a specific genre
    async function fetchMoviesForGenre(genreId, container) {
        try {
            const response = await fetch(`${API_BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`);
            const data = await response.json();
            const movies = data.results || [];
            
            // Populate the container with movie cards
            container.innerHTML = movies.slice(0, 10).map(createMovieCard).join('');
            
            // Initialize event delegation for the new movie cards
            initMovieCardEventDelegation();
        } catch (error) {
            console.error('Error loading movies by genre:', error);
            container.innerHTML = '<p class="error-message">Unable to load movies. Please try again later.</p>';
        }
    }
    
    // Category filter - FIXED
    document.querySelectorAll('.category').forEach(category => {
        category.addEventListener('click', () => {
            // Remove active class from all categories
            document.querySelectorAll('.category').forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked category
            category.classList.add('active');
            
            // Get genre ID and name
            const genreId = category.getAttribute('data-genre');
            const genreName = category.textContent;
            
            // If 'all' is selected, reset to original view
            if (genreId === 'all') {
                // Remove all genre sections
                document.querySelectorAll('[id^="genre-section-"]').forEach(section => section.remove());
                
                // Show original sections
                document.getElementById('trendingSection').style.display = 'block';
                document.getElementById('moviesSection').style.display = 'block';
                document.getElementById('topRatedSection').style.display = 'block';
                document.getElementById('actionSection').style.display = 'block';
                document.getElementById('tvshowsSection').style.display = 'none';
                document.getElementById('webseriesSection').style.display = 'none';
                
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            
            // Hide original sections
            document.getElementById('trendingSection').style.display = 'none';
            document.getElementById('moviesSection').style.display = 'none';
            document.getElementById('topRatedSection').style.display = 'none';
            document.getElementById('actionSection').style.display = 'none';
            document.getElementById('tvshowsSection').style.display = 'none';
            document.getElementById('webseriesSection').style.display = 'none';
            
            // Create new section for this genre
            createGenreSection(genreId, genreName);
        });
    });
    
    // Show movie details in modal
    async function showMovieDetails(movieId, type = 'movie') {
        try {
            let response, movie;
            
            if (type === 'movie') {
                response = await fetch(`${API_BASE_URL}/movie/${movieId}?api_key=${API_KEY}`);
                movie = await response.json();
                modalTitle.textContent = movie.title;
                modalYear.textContent = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
            } else {
                response = await fetch(`${API_BASE_URL}/tv/${movieId}?api_key=${API_KEY}`);
                movie = await response.json();
                modalTitle.textContent = movie.name;
                modalYear.textContent = movie.first_air_date ? movie.first_air_date.split('-')[0] : 'N/A';
            }
            
            modalRating.textContent = movie.vote_average.toFixed(1);
            modalDescription.textContent = movie.overview;
            
            const backdropUrl = movie.backdrop_path 
                ? `${BACKDROP_BASE_URL}${movie.backdrop_path}` 
                : 'https://via.placeholder.com/800x400';
            modalHeader.style.backgroundImage = `url(${backdropUrl})`;
            
            // Fetch and display trailer
            let videos;
            if (type === 'movie') {
                videos = await fetchMovieVideos(movieId);
            } else {
                videos = await fetchTVShowVideos(movieId);
            }
            
            const trailer = videos.find(video => video.type === 'Trailer' && video.site === 'YouTube');
            
            if (trailer) {
                // Reset trailer section with proper iframe
                trailerSection.innerHTML = `
                    <h3 class="trailer-title">Trailer</h3>
                    <div class="trailer-container">
                        <iframe 
                            id="trailerFrame" 
                            src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&enablejsapi=1&controls=1&rel=0&modestbranding=1" 
                            frameborder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                        </iframe>
                    </div>
                `;
                trailerSection.style.display = 'flex';
            } else {
                // Show "No trailer available" message
                trailerSection.innerHTML = `
                    <h3 class="trailer-title">Trailer</h3>
                    <div class="no-trailer">
                        <i class="fas fa-film" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                        <p>No trailer available</p>
                    </div>
                `;
            }
            
            // Update add to list button
            addToListBtn.setAttribute('data-movie-id', movieId);
            if (myList.includes(movieId)) {
                addToListBtn.innerHTML = '<i class="fas fa-check"></i> In List';
            } else {
                addToListBtn.innerHTML = '<i class="fas fa-plus"></i> Add to List';
            }
            
            // Update play button
            playMovieBtn.setAttribute('data-movie-id', movieId);
            playMovieBtn.setAttribute('data-type', type);
            
            movieModal.style.display = 'flex';
        } catch (error) {
            console.error('Error fetching movie details:', error);
        }
    }
    
    // Show only the trailer in a modal
    async function showTrailerOnly(movieId, type = 'movie') {
        try {
            let videos;
            if (type === 'movie') {
                videos = await fetchMovieVideos(movieId);
            } else {
                videos = await fetchTVShowVideos(movieId);
            }
            
            const trailer = videos.find(video => video.type === 'Trailer' && video.site === 'YouTube');
            
            if (trailer) {
                // Set the trailer source
                trailerOnlyFrame.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=0&enablejsapi=1&controls=1&rel=0&modestbranding=1`;
                trailerModal.style.display = 'flex';
            } else {
                showToast('No trailer available for this movie');
            }
        } catch (error) {
            console.error('Error fetching movie trailer:', error);
            showToast('Error loading trailer');
        }
    }
    
    // Close movie modal
    closeModal.addEventListener('click', () => {
        movieModal.style.display = 'none';
        // Stop the trailer when closing modal
        const trailerFrame = document.getElementById('trailerFrame');
        if (trailerFrame) {
            trailerFrame.contentWindow.postMessage('{"event":"command","func":"stopVideo","args":""}', '*');
        }
    });
    
    // Close trailer modal
    closeTrailerModal.addEventListener('click', () => {
        trailerModal.style.display = 'none';
        // Stop the trailer when closing modal
        trailerOnlyFrame.src = '';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === movieModal) {
            movieModal.style.display = 'none';
            // Stop the trailer when closing modal
            const trailerFrame = document.getElementById('trailerFrame');
            if (trailerFrame) {
                trailerFrame.contentWindow.postMessage('{"event":"command","func":"stopVideo","args":""}', '*');
            }
        }
        
        if (e.target === trailerModal) {
            trailerModal.style.display = 'none';
            // Stop the trailer when closing modal
            trailerOnlyFrame.src = '';
        }
    });
    
    // Play movie functionality
    playMovieBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const movieId = playMovieBtn.getAttribute('data-movie-id');
        const type = playMovieBtn.getAttribute('data-type');
        
        if (!currentUser) {
            showAuthModal();
            return;
        }
        
        // In a real app, this would start playing the movie
        showToast(`Playing ${type === 'movie' ? 'movie' : 'TV show'}...`);
        movieModal.style.display = 'none';
        
        // Stop the trailer when closing modal
        const trailerFrame = document.getElementById('trailerFrame');
        if (trailerFrame) {
            trailerFrame.contentWindow.postMessage('{"event":"command","func":"stopVideo","args":""}', '*');
        }
    });
    
    // Search functionality
    searchBtn.addEventListener('click', () => {
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            searchContent(searchTerm);
        }
    });
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const searchTerm = searchInput.value.trim();
            if (searchTerm) {
                searchContent(searchTerm);
            }
        }
    });
    
    async function searchContent(query) {
        try {
            // Search for movies
            const movieResponse = await fetch(`${API_BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
            const movieData = await movieResponse.json();
            
            // Search for TV shows
            const tvResponse = await fetch(`${API_BASE_URL}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
            const tvData = await tvResponse.json();
            
            // Combine results
            const movieResults = movieData.results.slice(0, 5).map(movie => ({...movie, type: 'movie'}));
            const tvResults = tvData.results.slice(0, 5).map(show => ({...show, type: 'tv'}));
            
            const allResults = [...movieResults, ...tvResults];
            
            // Display search results in the trending section
            let resultsHTML = '';
            allResults.forEach(item => {
                if (item.type === 'movie') {
                    resultsHTML += createMovieCard(item);
                } else {
                    resultsHTML += createTVShowCard(item);
                }
            });
            
            trendingContainer.innerHTML = resultsHTML;
            
            // Scroll to trending section
            document.querySelector('.section').scrollIntoView({ behavior: 'smooth' });
            
            // Show notification
            showToast(`Search results for "${query}"`);
        } catch (error) {
            console.error('Error searching content:', error);
        }
    }
    
    // Event Listeners for Auth
    userIcon.addEventListener('click', () => {
        if (currentUser) {
            toggleUserDropdown(event);
        } else {
            showAuthModal();
        }
    });
    
    loginTab.addEventListener('click', showLoginTab);
    registerTab.addEventListener('click', showRegisterTab);
    showLogin.addEventListener('click', showLoginTab);
    showRegister.addEventListener('click', showRegisterTab);
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    logoutLink.addEventListener('click', handleLogout);
    
    // Close auth modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            hideAuthModal();
        }
    });
    
    // Add to list functionality
    addToListBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const movieId = addToListBtn.getAttribute('data-movie-id');
        addToList(movieId);
        
        // Update button text
        if (myList.includes(movieId)) {
            addToListBtn.innerHTML = '<i class="fas fa-check"></i> In List';
        }
    });
    
    // Initialize event delegation for movie cards
    function initMovieCardEventDelegation() {
        const movieContainers = [
            document.getElementById('trendingMovies'),
            document.getElementById('popularMovies'),
            document.getElementById('topRatedMovies'),
            document.getElementById('actionMovies'),
            document.getElementById('popularTVShows'),
            document.getElementById('trendingWebSeries')
        ];
        
        movieContainers.forEach(container => {
            if (container) {
                container.addEventListener('click', (e) => {
                    // Find the closest movie card element
                    const movieCard = e.target.closest('.movie-card');
                    if (movieCard) {
                        const movieId = movieCard.getAttribute('data-id');
                        const type = movieCard.getAttribute('data-type');
                        
                        // Check if play button or info button was clicked
                        if (e.target.closest('.play-button')) {
                            showTrailerOnly(movieId, type);
                        } else if (e.target.closest('.info-button')) {
                            showMovieDetails(movieId, type);
                        } else {
                            // Default action: show trailer
                            showTrailerOnly(movieId, type);
                        }
                    }
                });
            }
        });
    }
    
    // Navigation functionality
    document.addEventListener('DOMContentLoaded', function() {
        // Get all navigation links
        const navLinks = document.querySelectorAll('nav ul li a');
        
        // Add click event listeners to each navigation link
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Get the section to show
                const section = this.getAttribute('data-section');
                
                // Hide all sections first
                document.getElementById('trendingSection').style.display = 'block';
                document.getElementById('moviesSection').style.display = 'block';
                document.getElementById('topRatedSection').style.display = 'block';
                document.getElementById('actionSection').style.display = 'block';
                document.getElementById('tvshowsSection').style.display = 'none';
                document.getElementById('webseriesSection').style.display = 'none';
                
                // Handle different navigation options
                switch(section) {
                    case 'home':
                        // Scroll to top and show all content
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        
                        // Reset to showing all movies
                        document.querySelector('.category[data-genre="all"]').click();
                        showToast('Home');
                        break;
                        
                    case 'movies':
                        // Scroll to the Popular Movies section
                        const popularSection = document.getElementById('moviesSection');
                        if (popularSection) {
                            popularSection.scrollIntoView({ behavior: 'smooth' });
                        }
                        showToast('Movies');
                        break;
                        
                    case 'tvshows':
                        // Show TV Shows section
                        document.getElementById('trendingSection').style.display = 'none';
                        document.getElementById('moviesSection').style.display = 'none';
                        document.getElementById('topRatedSection').style.display = 'none';
                        document.getElementById('actionSection').style.display = 'none';
                        document.getElementById('tvshowsSection').style.display = 'block';
                        document.getElementById('webseriesSection').style.display = 'block';
                        
                        // Load TV shows if not already loaded
                        if (popularTVShowsContainer.innerHTML.includes('loading')) {
                            loadTVShows();
                        }
                        
                        // Scroll to TV shows section
                        const tvShowsSection = document.getElementById('tvshowsSection');
                        if (tvShowsSection) {
                            tvShowsSection.scrollIntoView({ behavior: 'smooth' });
                        }
                        showToast('TV Shows');
                        break;
                        
                    case 'webseries':
                        // Show Web Series section
                        document.getElementById('trendingSection').style.display = 'none';
                        document.getElementById('moviesSection').style.display = 'none';
                        document.getElementById('topRatedSection').style.display = 'none';
                        document.getElementById('actionSection').style.display = 'none';
                        document.getElementById('tvshowsSection').style.display = 'block';
                        document.getElementById('webseriesSection').style.display = 'block';
                        
                        // Load TV shows if not already loaded
                        if (trendingWebSeriesContainer.innerHTML.includes('loading')) {
                            loadTVShows();
                        }
                        
                        // Scroll to web series section
                        const webSeriesSection = document.getElementById('webseriesSection');
                        if (webSeriesSection) {
                            webSeriesSection.scrollIntoView({ behavior: 'smooth' });
                        }
                        showToast('Web Series');
                        break;
                        
                    case 'documentaries':
                        // Filter to show documentaries
                        document.querySelector('.category[data-genre="99"]').click();
                        showToast('Documentaries');
                        break;
                        
                    case 'myList':
                        if (!currentUser) {
                            showAuthModal();
                            showToast('Please login to view your list');
                            return;
                        }
                        
                        // Show user's list
                        showMyList();
                        break;
                }
                
                // Update current section
                currentSection = section;
            });
        });
        
        // Function to show user's list
        async function showMyList() {
            if (myList.length === 0) {
                showToast('Your list is empty');
                return;
            }
            
            try {
                // Show loading spinner
                trendingContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
                
                // Fetch movie details for each movie in the list
                const moviePromises = myList.map(id => 
                    fetch(`${API_BASE_URL}/movie/${id}?api_key=${API_KEY}`).then(res => res.json())
                );
                
                const movies = await Promise.all(moviePromises);
                
                // Display the movies
                trendingContainer.innerHTML = movies.map(createMovieCard).join('');
                
                // Scroll to the trending section
                document.querySelector('.section').scrollIntoView({ behavior: 'smooth' });
                
                showToast('Your List');
            } catch (error) {
                console.error('Error loading your list:', error);
                showToast('Error loading your list');
            }
        }
    });
    
    // Initialize the page
    checkAuth();
    initCarousel();
    loadMovies();
    initMovieCardEventDelegation();