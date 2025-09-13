document.addEventListener('DOMContentLoaded', () => {
    const apiKey = '0dd1f6130aeb52d239896d571a9aa9aa';
    const baseImageUrl = 'https://image.tmdb.org/t/p/w500';

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const type = params.get('type');

    const playerContainer = document.getElementById('player-container');
    const serversContainer = document.getElementById('servers-container');
    const seasonsContainer = document.getElementById('seasons-container');
    const episodesContainer = document.getElementById('episodes-container');
    const recommendationsContainer = document.getElementById('recommendations-container');

    const movieServers = [
        { name: 'Server 1', url: 'https://vidsrc.to/embed/movie/' },
        { name: 'Server 2', url: 'https://www.2embed.cc/embed/' },
        { name: 'Server 3', url: 'https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1' },
        { name: 'Server 4', url: 'https://embed.smashystream.com/playere.php?tmdb=' }
    ];

    const seriesServers = [
        { name: 'Server 1', url: 'https://embed.smashystream.com/playere.php?tmdb=${id}&season=${season}&episode=${episode}' },
        { name: 'Server 2', url: 'https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${season}&e=${episode}' },
        { name: 'Server 3', url: 'https://vidsrc.to/embed/tv/${id}/${season}/${episode}' }
    ];

    const fetchData = async (url) => {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const createRecommendationCard = (item) => {
        const card = document.createElement('div');
        card.className = 'w-40 flex-shrink-0';
        const itemType = item.title ? 'movie' : 'tv';
        const itemId = item.id;
        const itemTitle = item.title || item.name;
        const itemPoster = item.poster_path;

        card.innerHTML = `
            <a href="player.html?id=${itemId}&type=${itemType}">
                <div class="aspect-[2/3] w-full overflow-hidden rounded-lg">
                    <img alt="${itemTitle}" class="h-full w-full object-cover" src="${baseImageUrl}${itemPoster}"/>
                </div>
                <div class="mt-2">
                    <p class="font-semibold text-white truncate">${itemTitle}</p>
                </div>
            </a>
        `;
        return card;
    };

    const populateRecommendations = (items) => {
        if (!recommendationsContainer) return;
        recommendationsContainer.innerHTML = '';
        items.forEach(item => {
            const card = createRecommendationCard(item);
            recommendationsContainer.appendChild(card);
        });
    };

    const createServerButton = (server, url) => {
        const button = document.createElement('button');
        button.className = 'flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-md bg-[#2A2A2A] px-4 text-sm font-medium text-gray-300 hover:bg-[#3f3f3f]';
        button.innerHTML = `
            <span class="material-symbols-outlined text-base">dns</span>
            <span>${server.name}</span>
        `;
        button.onclick = () => {
            const player = document.getElementById('video-player');
            if (player) {
                player.src = url;
            }
        };
        return button;
    };

    const populateMoviePlayer = (movie) => {
        if (!playerContainer) return;
        playerContainer.style.backgroundImage = `url(${baseImageUrl}${movie.backdrop_path})`;

        if (serversContainer) {
            serversContainer.innerHTML = '';
            movieServers.forEach(server => {
                const url = server.url.includes('${id}') ? server.url.replace('${id}', movie.id) : `${server.url}${movie.id}`;
                const button = createServerButton(server, url);
                serversContainer.appendChild(button);
            });

            // Auto-play from the first server
            const player = document.getElementById('video-player');
            if (player && movieServers.length > 0) {
                const firstServer = movieServers[0];
                const firstServerUrl = firstServer.url.includes('${id}') ? firstServer.url.replace('${id}', movie.id) : `${firstServer.url}${movie.id}`;
                player.src = firstServerUrl;
            }
        }
    };

    const populateSeriesPlayer = async (series) => {
        if (!playerContainer) return;
        playerContainer.style.backgroundImage = `url(${baseImageUrl}${series.backdrop_path})`;

        if (seasonsContainer) {
            seasonsContainer.innerHTML = '';
            const select = document.createElement('select');
            select.className = 'appearance-none rounded-md bg-[#2A2A2A] pl-4 pr-8 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-500)]';
            series.seasons.forEach(season => {
                const option = document.createElement('option');
                option.value = season.season_number;
                option.textContent = season.name;
                select.appendChild(option);
            });
            select.onchange = () => {
                populateEpisodes(series.id, select.value);
            };
            seasonsContainer.appendChild(select);
            populateEpisodes(series.id, series.seasons[0].season_number);
        }
    };

    const populateEpisodes = async (seriesId, seasonNumber) => {
        if (!episodesContainer) return;
        episodesContainer.innerHTML = '';
        const seasonData = await fetchData(`https://api.themoviedb.org/3/tv/${seriesId}/season/${seasonNumber}?api_key=${apiKey}`);
        if (seasonData && seasonData.episodes) {
            // Auto-play the first episode of the season on initial load
            const player = document.getElementById('video-player');
            if (player && seriesServers.length > 0 && seasonData.episodes.length > 0) {
                const firstEpisode = seasonData.episodes[0];
                const firstServer = seriesServers[0];
                const firstServerUrl = firstServer.url.replace('${id}', seriesId).replace('${season}', seasonNumber).replace('${episode}', firstEpisode.episode_number);
                player.src = firstServerUrl;

                if (serversContainer) {
                    serversContainer.innerHTML = '';
                    seriesServers.forEach(server => {
                        const url = server.url.replace('${id}', seriesId).replace('${season}', seasonNumber).replace('${episode}', firstEpisode.episode_number);
                        const button = createServerButton(server, url);
                        serversContainer.appendChild(button);
                    });
                }
            }

            seasonData.episodes.forEach(episode => {
                const episodeButton = document.createElement('button');
                episodeButton.className = 'w-full text-left p-3 rounded-lg bg-[#2A2A2A] hover:bg-[#3f3f3f]';
                episodeButton.innerHTML = `
                    <div class="flex items-center gap-4">
                        <div class="w-24 h-14 rounded-md bg-cover bg-center" style='background-image: url("${baseImageUrl}${episode.still_path}");'></div>
                        <div class="flex-grow">
                            <p class="text-white font-semibold">${episode.episode_number}. ${episode.name}</p>
                            <p class="text-gray-400 text-sm">${episode.runtime} min</p>
                        </div>
                        <div class="text-white"><span class="material-symbols-outlined">play_circle</span></div>
                    </div>
                `;
                episodeButton.onclick = () => {
                    if (serversContainer) {
                        serversContainer.innerHTML = '';
                        seriesServers.forEach(server => {
                            const url = server.url.replace('${id}', seriesId).replace('${season}', seasonNumber).replace('${episode}', episode.episode_number);
                            const button = createServerButton(server, url);
                            serversContainer.appendChild(button);
                        });

                        // Auto-play from the first server when an episode is clicked
                        const player = document.getElementById('video-player');
                        if (player && seriesServers.length > 0) {
                            const firstServer = seriesServers[0];
                            const firstServerUrl = firstServer.url.replace('${id}', seriesId).replace('${season}', seasonNumber).replace('${episode}', episode.episode_number);
                            player.src = firstServerUrl;
                        }
                    }
                };
                episodesContainer.appendChild(episodeButton);
            });
        }
    };

    const init = async () => {
        if (type === 'movie') {
            const movie = await fetchData(`https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}`);
            populateMoviePlayer(movie);
            const recommendations = await fetchData(`https://api.themoviedb.org/3/movie/${id}/recommendations?api_key=${apiKey}`);
            populateRecommendations(recommendations.results);
        } else if (type === 'tv') {
            const series = await fetchData(`https://api.themoviedb.org/3/tv/${id}?api_key=${apiKey}`);
            populateSeriesPlayer(series);
            const recommendations = await fetchData(`https://api.themoviedb.org/3/tv/${id}/recommendations?api_key=${apiKey}`);
            populateRecommendations(recommendations.results);
        }
    };

    init();
});
