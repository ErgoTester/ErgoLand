const apiUrl = '/api/projects';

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

        displayUI(data.projects, data.customOrder);
        loadingEl.style.display = 'none';
    } catch (error) {
        loadingEl.textContent = 'Could not load projects. Please check the API configuration.';
        loadingEl.className = 'error';
    }
}

function displayUI(projects, customOrder) {
    const filterBar = document.getElementById('filterBar');
    filterBar.style.display = 'flex';

    const availableCategories = [...new Set(projects.map(p => p.category || 'Uncategorized'))];

    const categories = availableCategories.sort((a, b) => {
        let indexA = customOrder.indexOf(a);
        let indexB = customOrder.indexOf(b);

        if (indexA === -1) indexA = 999;
        if (indexB === -1) indexB = 999;

        if (indexA !== indexB) {
            return indexA - indexB;
        }
        return a.localeCompare(b);
    });

    const activeCategory = categories.length > 0 ? categories[0] : null;

    filterBar.innerHTML = '';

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
            renderProjects(projects, category);
        });

        filterBar.appendChild(btn);
    });

    if (activeCategory) {
        renderProjects(projects, activeCategory);
    }
}

function renderProjects(projects, selectedCategory) {
    const gridEl = document.getElementById('grid');
    gridEl.innerHTML = '';

    const filteredProjects = projects.filter(
        p => (p.category || 'Uncategorized') === selectedCategory
    );

    filteredProjects.forEach(project => {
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

        gridEl.appendChild(card);
    });
}

fetchProjects();
