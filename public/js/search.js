function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

const searchInput = document.getElementById('global-search');

const handleSearch = debounce(async (e) => {
    const query = e.target.value.trim();
    if (query.length < 2) {
        if (query.length === 0 && window.location.hash.startsWith('#/search')) {
            window.location.hash = '#/';
        }
        return;
    }
    
    window.location.hash = `#/search?q=${encodeURIComponent(query)}`;
}, 300);

searchInput.addEventListener('input', handleSearch);
searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        searchInput.value = '';
        window.location.hash = '#/';
    }
});

// Focus search on '/'
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
    }
});
