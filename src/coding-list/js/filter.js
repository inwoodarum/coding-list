import { store } from './store.js';
import { renderPageNav } from './render.js';

let searchTimer;

const updateFilter = (key, value) => {
    store[key] = value;
    renderPageNav();
};

const bindFilters = () => {
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const categoryFilter = document.getElementById('categoryFilter');

    if (!searchInput || !statusFilter || !categoryFilter) {
        console.error('Filter elements not found');
        return;
    }

    searchInput.addEventListener('input', ({ target }) => {
        clearTimeout(searchTimer);

        searchTimer = setTimeout(() => {
            updateFilter('searchQuery', target.value.trim());
        }, 200);
    });

    statusFilter.addEventListener('change', ({ target }) => {
        updateFilter('statusFilter', target.value);
    });

    categoryFilter.addEventListener('change', ({ target }) => {
        updateFilter('categoryFilter', target.value);
    });
};

export { bindFilters };