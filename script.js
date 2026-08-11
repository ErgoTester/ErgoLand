const apiUrl = '/api/projects';

// Global state variables
let allProjects = [];
let customCategoryOrder = [];
let activeCategory = null;

// Theme Switcher Logic
const themeToggle = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('theme') || 'light';

if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = '🌙';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = '☀️';
    }
});

async function fetchProjects() {
    const loadingEl = document.getElementById('loading');

    try {
        const response = await fetch(apiUrl + '?t=' + Date.now(), {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Failed to fetch data');
        }

        const data = await response.json();

        allProjects = data.projects;
        customCategoryOrder = data.customOrder;

        displayUI();
        loadingEl.style.display = 'none';
    } catch (error) {
        loadingEl.textContent = 'Could not load projects. Please check the API configuration.';
        loadingEl.className = 'error';
    }
}

function displayUI() {
    const filterBar = document.getElementById('filterBar');
    filterBar.style.display = 'flex';

    const availableCategories = [...new Set(allProjects.map(p => p.category || 'Uncategorized'))];

    // Filter categories to ONLY include those present in customCategoryOrder, then sort them based on customOrder
    const categories = availableCategories
        .filter(category => customCategoryOrder.includes(category))
        .sort((a, b) => {
            let indexA = customCategoryOrder.indexOf(a);
            let indexB = customCategoryOrder.indexOf(b);

            return indexA - indexB;
        });

    activeCategory = categories.length > 0 ? categories[0] : null;

    filterBar.innerHTML = '';

    if (categories.length === 0) {
        filterBar.innerHTML = '<div class="loading">No categories configured to display.</div>';
        document.getElementById('grid').innerHTML = '';
        return;
    }

    categories.forEach(category => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.textContent = category;

        if (category === activeCategory) {
            btn.classList.add('active');
        }

        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = category;
            
            // Clear search when switching categories manually
            document.getElementById('searchInput').value = '';
            renderProjects(allProjects, activeCategory);
        });

        filterBar.appendChild(btn);
    });

    if (activeCategory) {
        renderProjects(allProjects, activeCategory);
    }

    // Search input listener
    const searchInput = document.getElementById('searchInput');
    searchInput.oninput = (e) => {
        const query = e.target.value.toLowerCase().trim();
        handleSearch(query);
    };
}

function handleSearch(query) {
    const gridEl = document.getElementById('grid');
    gridEl.innerHTML = '';

    if (!query) {
        // If search is cleared, restore active category view
        renderProjects(allProjects, activeCategory);
        return;
    }

    // Unselect filter buttons when searching globally
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));

    // Filter across ALL projects regardless of category
    const matchedProjects = allProjects.filter(project => {
        const name = (project.name || '').toLowerCase();
        const desc = (project.description || '').toLowerCase();
        return name.includes(query) || desc.includes(query);
    });

    if (matchedProjects.length === 0) {
        gridEl.innerHTML = '<div class="loading">No matching projects found.</div>';
        return;
    }

    matchedProjects.forEach(project => {
        createCard(project, gridEl);
    });
}

function renderProjects(projects, selectedCategory) {
    const gridEl = document.getElementById('grid');
    gridEl.innerHTML = '';

    const filteredProjects = projects.filter(
        p => (p.category || 'Uncategorized') === selectedCategory
    );

    filteredProjects.forEach(project => {
        createCard(project, gridEl);
    });
}

function createCard(project, container) {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = project.websiteLink;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const title = document.createElement('h3');
    title.textContent = (project.name || '').trim();
    card.appendChild(title);

    const descTag = document.createElement('span');
    descTag.className = 'description';
    descTag.textContent = project.description || 'No description available';
    card.appendChild(descTag);

    container.appendChild(card);
}

fetchProjects();
