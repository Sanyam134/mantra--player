const app = document.getElementById('app');

const routes = {
    home: async () => {
        const categories = await fetchApi('/categories');
        renderHome(categories);
    },
    category: async (slug) => {
        const mantras = await fetchApi(`/mantras?category=${slug}`);
        renderMantraList(mantras, slug);
    },
    search: async (query) => {
        const results = await fetchApi(`/search?q=${query}`);
        renderSearchResults(results, query);
    },
    mantra: async (id) => {
        const mantra = await fetchApi(`/mantras/${id}`);
        renderMantraDetail(mantra);
    }
};

async function fetchApi(path) {
    try {
        const res = await fetch(`/api${path}`);
        if (!res.ok) throw new Error('API Error');
        return await res.json();
    } catch (err) {
        console.error(err);
        app.innerHTML = `<div class="error">Failed to load data. Please check your connection.</div>`;
    }
}

function renderHome(categories) {
    app.innerHTML = `
        <h2>Categories</h2>
        <div class="category-grid">
            ${categories.map(cat => `
                <div class="card" onclick="window.location.hash='#/category/${cat.slug}'">
                    <h3>${cat.name_hi || cat.name}</h3>
                    <p>${cat.name}</p>
                    <p class="meta">${cat.description || ''}</p>
                </div>
            `).join('')}
        </div>
    `;
}

function renderMantraList(mantras, categorySlug) {
    app.innerHTML = `
        <div class="breadcrumb"><a href="#/">← Back to Categories</a></div>
        <h2>${categorySlug.replace(/-/g, ' ').toUpperCase()}</h2>
        <div class="mantra-list">
            ${mantras.map(m => renderMantraCard(m)).join('')}
        </div>
    `;
}

function renderSearchResults(results, query) {
    app.innerHTML = `
        <div class="breadcrumb"><a href="#/">← Back</a></div>
        <h2>Search Results for "${query}"</h2>
        <div class="mantra-list">
            ${results.length ? results.map(m => renderMantraCard(m)).join('') : '<p>No results found.</p>'}
        </div>
    `;
}

function renderMantraCard(m) {
    return `
        <div class="mantra-card" id="mantra-${m.id}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <h3>${m.title_hi || m.title}</h3>
                    <div class="shloka-text">${m.highlight || m.shloka}</div>
                </div>
                <button class="btn-play-mantra" onclick="playMantra(${m.id})">▶ Play</button>
            </div>
            <p class="meaning-text">${m.meaning}</p>
            <div class="meta">
                ${m.category_name} | Chapter ${m.chapter}, Verse ${m.verse}
                <button onclick="copyToClipboard('${m.id}')" style="margin-left: 10px; background: none; border: none; color: var(--primary-color); cursor: pointer;">📋 Copy</button>
            </div>
        </div>
    `;
}

window.playMantra = async (id) => {
    const mantra = await fetchApi(`/mantras/${id}`);
    if (window.player) {
        window.player.load(mantra);
    }
};

window.copyToClipboard = (id) => {
    const card = document.getElementById(`mantra-${id}`);
    const text = card.querySelector('.shloka-text').innerText;
    navigator.clipboard.writeText(text).then(() => {
        alert('Shloka copied to clipboard!');
    });
};

async function handleRouting() {
    const hash = window.location.hash || '#/';
    app.innerHTML = `<div class="skeleton-screen"><div class="skeleton-card"></div><div class="skeleton-card"></div></div>`;

    if (hash === '#/') {
        await routes.home();
    } else if (hash.startsWith('#/category/')) {
        const slug = hash.replace('#/category/', '');
        await routes.category(slug);
    } else if (hash.startsWith('#/search')) {
        const params = new URLSearchParams(hash.split('?')[1]);
        const q = params.get('q');
        await routes.search(q);
    } else if (hash.startsWith('#/mantra/')) {
        const id = hash.replace('#/mantra/', '');
        await routes.mantra(id);
    }
}

window.addEventListener('hashchange', handleRouting);
window.addEventListener('load', handleRouting);
