document.addEventListener('DOMContentLoaded', () => {
    const apiKey = '0dd1f6130aeb52d239896d571a9aa9aa';
    const baseImageUrl = 'https://image.tmdb.org/t/p/w500';

    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const genreId = params.get('genreId');
    const genreName = params.get('genreName');
    const page = parseInt(params.get('page') || '1', 10);

    const categoryTitle = document.getElementById('category-title');
    const moviesGrid = document.getElementById('movies-grid');
    const seriesGrid = document.getElementById('series-grid');
    const paginationContainer = document.getElementById('pagination-container');

    const navMovieLink = document.querySelector('a[href="category.html?type=movie"]');
    const navSeriesLink = document.querySelector('a[href="category.html?type=tv"]');

    const fetchData = async (url) => {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const createCard = (item) => {
        const card = document.createElement('div');
        card.className = 'space-y-2';
        const itemType = item.title ? 'movie' : 'tv';
        const itemId = item.id;
        const itemTitle = item.title || item.name;
        const itemPoster = item.poster_path;

        card.innerHTML = `
            <a href="player.html?id=${itemId}&type=${itemType}">
                <div class="w-full aspect-[2/3] bg-cover bg-center rounded-lg" style="background-image: url('${baseImageUrl}${itemPoster}');"></div>
                <div>
                    <p class="font-semibold truncate">${itemTitle}</p>
                </div>
            </a>
        `;
        return card;
    };

    const populateGrid = (container, data) => {
        const items = data.results;
        if (!container) return;
        container.innerHTML = '';
        items.forEach(item => {
            const card = createCard(item);
            container.appendChild(card);
        });

        if (paginationContainer) {
            renderPagination(data.page, data.total_pages);
        }
    };

    const renderPagination = (currentPage, totalPages) => {
        if (!paginationContainer) return;
        paginationContainer.innerHTML = '';

        const createPageLink = (pageNumber, text, isDisabled = false) => {
            const link = document.createElement('a');
            const currentParams = new URLSearchParams(window.location.search);
            currentParams.set('page', pageNumber);
            link.href = `?${currentParams.toString()}`;
            link.textContent = text;
            link.className = `px-3 md:px-4 py-2 rounded-md text-white ${isDisabled ? 'bg-gray-700 cursor-not-allowed' : 'bg-gray-800 hover:bg-gray-700'}`;
            if (isDisabled) {
                link.onclick = (e) => e.preventDefault();
            }
            return link;
        };

        if (currentPage > 1) {
            paginationContainer.appendChild(createPageLink(currentPage - 1, 'Previous'));
        }

                const maxPagesToShow = window.innerWidth < 768 ? 3 : 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            const link = createPageLink(i, i);
            if (i === currentPage) {
                link.classList.add('bg-primary-600');
                link.classList.remove('bg-gray-800');
            }
            paginationContainer.appendChild(link);
        }

        if (currentPage < totalPages) {
            paginationContainer.appendChild(createPageLink(currentPage + 1, 'Next'));
        }
    };

    const init = async () => {
        if (genreId) {
            if (categoryTitle) categoryTitle.textContent = genreName;
            const moviesByGenre = await fetchData(`https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_genres=${genreId}&page=${page}`);
            populateGrid(moviesGrid, moviesByGenre);

            const seriesByGenre = await fetchData(`https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&with_genres=${genreId}&page=${page}`);
            populateGrid(seriesGrid, seriesByGenre);

        } else if (type === 'movie') {
            if (categoryTitle) categoryTitle.textContent = 'Movies';
            const movies = await fetchData(`https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&page=${page}`);
            populateGrid(moviesGrid, movies);
            if(seriesGrid) seriesGrid.parentElement.style.display = 'none';

        } else if (type === 'trending_movie') {
            if (categoryTitle) categoryTitle.textContent = 'Trending Movies';
            const movies = await fetchData(`https://api.themoviedb.org/3/trending/movie/week?api_key=${apiKey}&page=${page}`);
            populateGrid(moviesGrid, movies);
            if(seriesGrid) seriesGrid.parentElement.style.display = 'none';
        } else if (type === 'popular_movie') {
            if (categoryTitle) categoryTitle.textContent = 'Popular Movies';
            const movies = await fetchData(`https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&page=${page}`);
            populateGrid(moviesGrid, movies);
            if(seriesGrid) seriesGrid.parentElement.style.display = 'none';
        } else if (type === 'upcoming_movie') {
            if (categoryTitle) categoryTitle.textContent = 'Upcoming Movies';
            const movies = await fetchData(`https://api.themoviedb.org/3/movie/upcoming?api_key=${apiKey}&page=${page}`);
            populateGrid(moviesGrid, movies);
            if(seriesGrid) seriesGrid.parentElement.style.display = 'none';
        } else if (type === 'top_rated_movie') {
            if (categoryTitle) categoryTitle.textContent = 'Top Rated Movies';
            const movies = await fetchData(`https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}&page=${page}`);
            populateGrid(moviesGrid, movies);
            if(seriesGrid) seriesGrid.parentElement.style.display = 'none';
        } else if (type === 'trending_tv') {
            if (categoryTitle) categoryTitle.textContent = 'Trending Series';
            const series = await fetchData(`https://api.themoviedb.org/3/trending/tv/week?api_key=${apiKey}&page=${page}`);
            populateGrid(seriesGrid, series);
            if(moviesGrid) moviesGrid.parentElement.style.display = 'none';
        } else if (type === 'popular_tv') {
            if (categoryTitle) categoryTitle.textContent = 'Popular Series';
            const series = await fetchData(`https://api.themoviedb.org/3/tv/popular?api_key=${apiKey}&page=${page}`);
            populateGrid(seriesGrid, series);
            if(moviesGrid) moviesGrid.parentElement.style.display = 'none';
        } else if (type === 'tv') {
            if (categoryTitle) categoryTitle.textContent = 'Series';
            const series = await fetchData(`https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&page=${page}`);
            populateGrid(seriesGrid, series);
            if(moviesGrid) moviesGrid.parentElement.style.display = 'none';
            
            if (navMovieLink) {
                navMovieLink.classList.remove('text-primary-400');
                navMovieLink.classList.add('text-gray-500');
            }
            if (navSeriesLink) {
                navSeriesLink.classList.remove('text-gray-500');
                navSeriesLink.classList.add('text-primary-400');
            }
        }
    };

    init();
});
