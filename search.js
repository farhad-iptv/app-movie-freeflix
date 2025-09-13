document.addEventListener('DOMContentLoaded', () => {
    const apiKey = '0dd1f6130aeb52d239896d571a9aa9aa';
    const baseImageUrl = 'https://image.tmdb.org/t/p/w500';

    const searchInput = document.getElementById('search-input');
    const searchResultsGrid = document.getElementById('search-results-grid');

    const debounce = (func, delay) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    };

    const fetchData = async (url) => {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const createCard = (item) => {
        if (!item.poster_path) return null; // Don't create a card if there's no poster

        const card = document.createElement('div');
        card.className = 'space-y-2';
        const itemType = item.media_type === 'movie' ? 'movie' : 'tv';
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

    const populateGrid = (items) => {
        if (!searchResultsGrid) return;
        searchResultsGrid.innerHTML = '';
        items.forEach(item => {
            const card = createCard(item);
            if (card) {
                searchResultsGrid.appendChild(card);
            }
        });
    };

    const performSearch = async (query) => {
        if (query.trim() === '') {
            searchResultsGrid.innerHTML = '';
            return;
        }
        const searchData = await fetchData(`https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(query)}`);
        if (searchData && searchData.results) {
            populateGrid(searchData.results);
        }
    };

    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            performSearch(e.target.value);
        }, 500));
    }
});