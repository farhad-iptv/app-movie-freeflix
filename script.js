document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.querySelector('header button:not(#close-menu-btn)');
    const closeMenuBtn = document.getElementById('close-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu && closeMenuBtn) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.remove('hidden');
        });

        closeMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    }
    const apiKey = '0dd1f6130aeb52d239896d571a9aa9aa';
    const baseImageUrl = 'https://image.tmdb.org/t/p/w500';

    const trendingContainer = document.getElementById('trending-container');
    const popularContainer = document.getElementById('popular-container');
    const upcomingContainer = document.getElementById('upcoming-container');
    const topRatedContainer = document.getElementById('top-rated-container');
    const trendingSeriesContainer = document.getElementById('trending-series-container');
    const popularSeriesContainer = document.getElementById('popular-series-container');
    const categoriesContainer = document.getElementById('categories-container');
    const heroContainer = document.getElementById('hero-container');

    const fetchData = async (url) => {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchGenres = async () => {
        const movieGenresData = await fetchData(`https://api.themoviedb.org/3/genre/movie/list?api_key=${apiKey}`);
        const tvGenresData = await fetchData(`https://api.themoviedb.org/3/genre/tv/list?api_key=${apiKey}`);
        return { movie: movieGenresData.genres, tv: tvGenresData.genres };
    };

    const populateCategories = (genres) => {
        if (!categoriesContainer) return;
        categoriesContainer.innerHTML = '';
        const allGenres = [...genres.movie, ...genres.tv];
        const uniqueGenres = allGenres.filter((genre, index, self) => self.findIndex(g => g.id === genre.id) === index);

        uniqueGenres.forEach(genre => {
            const genreLink = document.createElement('a');
            genreLink.className = 'rounded-full bg-gray-800 pl-2 pr-12 py-2 text-sm font-medium text-gray-400 max-w-[150px] truncate text-left';
            genreLink.href = `category.html?genreId=${genre.id}&genreName=${genre.name}`;
            genreLink.textContent = genre.name;
            categoriesContainer.appendChild(genreLink);
        });
    };

    
    const createSeriesCard = (series) => {
        const seriesCard = document.createElement('div');
        seriesCard.className = 'w-40 flex-shrink-0';
        seriesCard.innerHTML = `
            <a href="player.html?id=${series.id}&type=tv">
                <div class="aspect-[2/3] w-full overflow-hidden rounded-lg">
                    <img alt="${series.name}" class="h-full w-full object-cover" src="${baseImageUrl}${series.poster_path}"/>
                </div>
                <div class="mt-2">
                    <p class="font-semibold text-white truncate">${series.name}</p>
                    <p class="text-sm text-gray-400">${new Date(series.first_air_date).getFullYear()}</p>
                </div>
            </a>
        `;
        return seriesCard;
    };

    const createMovieCard = (movie) => {
        const movieCard = document.createElement('div');
        movieCard.className = 'w-40 flex-shrink-0';
        movieCard.innerHTML = `
            <a href="player.html?id=${movie.id}&type=movie">
                <div class="aspect-[2/3] w-full overflow-hidden rounded-lg">
                    <img alt="${movie.title}" class="h-full w-full object-cover" src="${baseImageUrl}${movie.poster_path}"/>
                </div>
                <div class="mt-2">
                    <p class="font-semibold text-white truncate">${movie.title}</p>
                    <p class="text-sm text-gray-400">${new Date(movie.release_date).getFullYear()}</p>
                </div>
            </a>
        `;
        return movieCard;
    };

    const populateSeries = (container, series) => {
        if (!container) return;
        container.innerHTML = '';
        series.forEach(show => {
            const seriesCard = createSeriesCard(show);
            container.appendChild(seriesCard);
        });
    };

    const populateMovies = (container, movies) => {
        if (!container) return;
        container.innerHTML = '';
        movies.forEach(movie => {
            const movieCard = createMovieCard(movie);
            container.appendChild(movieCard);
        });
    };
    
    const populateHero = (movies) => {
        if (!heroContainer) return;
        heroContainer.innerHTML = '';

        movies.slice(0, 5).forEach(movie => {
            const slide = document.createElement('div');
            slide.className = 'swiper-slide relative bg-cover bg-center';
            slide.style.backgroundImage = `url(${baseImageUrl}${movie.backdrop_path})`;

            slide.innerHTML = `
                <div class="absolute inset-0 bg-gradient-to-t from-[#0d0d1a] via-[#0d0d1a]/50 to-transparent"></div>
                <div class="absolute bottom-0 left-0 right-0 p-6 text-white md:p-10">
                    <h2 class="text-3xl font-bold">${movie.title}</h2>
                    <p class="mt-2 text-gray-300 max-w-2xl truncate">${movie.overview}</p>
                </div>
            `;
            heroContainer.appendChild(slide);
        });

        new Swiper('.hero-slider', {
            loop: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
            },
            effect: 'fade',
        });
    };

    const init = async () => {
        const trendingMoviesData = await fetchData(`https://api.themoviedb.org/3/trending/movie/week?api_key=${apiKey}`);
        const trendingMovies = trendingMoviesData.results;
        populateMovies(trendingContainer, trendingMovies);
        populateHero(trendingMovies);

        const popularMoviesData = await fetchData(`https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}`);
        const popularMovies = popularMoviesData.results;
        populateMovies(popularContainer, popularMovies);

        const upcomingMoviesData = await fetchData(`https://api.themoviedb.org/3/movie/upcoming?api_key=${apiKey}`);
        const upcomingMovies = upcomingMoviesData.results;
        populateMovies(upcomingContainer, upcomingMovies);

        const topRatedMoviesData = await fetchData(`https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}`);
        const topRatedMovies = topRatedMoviesData.results;
        populateMovies(topRatedContainer, topRatedMovies);

        const trendingSeriesData = await fetchData(`https://api.themoviedb.org/3/trending/tv/week?api_key=${apiKey}`);
        const trendingSeries = trendingSeriesData.results;
        populateSeries(trendingSeriesContainer, trendingSeries);

        const popularSeriesData = await fetchData(`https://api.themoviedb.org/3/tv/popular?api_key=${apiKey}`);
        const popularSeries = popularSeriesData.results;
        populateSeries(popularSeriesContainer, popularSeries);

        const genres = await fetchGenres();
        populateCategories(genres);
    };

    init();
});
