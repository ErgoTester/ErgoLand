const apiUrl = '/api/projects';

// Global state variables
let allProjects = [];
let customCategoryOrder = [];
let activeCategory = null;


// ========================================
// Theme Switcher
// ========================================

const themeToggle = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('theme') || 'light';

if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme');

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


// ========================================
// Fetch Projects
// ========================================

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
        console.error(error);

        loadingEl.textContent =
            'Could not load projects. Please check the API configuration.';

        loadingEl.className = 'error';
    }
}


// ========================================
// Display Filters + Projects
// ========================================

function displayUI() {
    const filterBar = document.getElementById('filterBar');

    filterBar.style.display = 'flex';

    const availableCategories = [
        ...new Set(
            allProjects.map(
                project => project.category || 'Uncategorized'
            )
        )
    ];

    // Only display categories that exist in sort.json
    const categories = availableCategories
        .filter(category => customCategoryOrder.includes(category))
        .sort((a, b) => {
            const indexA = customCategoryOrder.indexOf(a);
            const indexB = customCategoryOrder.indexOf(b);

            return indexA - indexB;
        });

    activeCategory = categories.length > 0
        ? categories[0]
        : null;

    filterBar.innerHTML = '';

    if (categories.length === 0) {
        filterBar.innerHTML =
            '<div class="loading">No categories configured to display.</div>';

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

            document
                .querySelectorAll('.filter-btn')
                .forEach(button => {
                    button.classList.remove('active');
                });

            btn.classList.add('active');

            activeCategory = category;

            // Clear search when switching categories
            document.getElementById('searchInput').value = '';

            renderProjects(allProjects, activeCategory);
        });

        filterBar.appendChild(btn);
    });

    if (activeCategory) {
        renderProjects(allProjects, activeCategory);
    }


    // ========================================
    // Search
    // ========================================

    const searchInput = document.getElementById('searchInput');

    searchInput.oninput = (event) => {
        const query = event.target.value
            .toLowerCase()
            .trim();

        handleSearch(query);
    };
}


// ========================================
// Search Handler
// ========================================

function handleSearch(query) {
    const gridEl = document.getElementById('grid');

    gridEl.innerHTML = '';

    if (!query) {
        // Restore active category
        renderProjects(allProjects, activeCategory);
        return;
    }

    // Remove active category when searching
    document
        .querySelectorAll('.filter-btn')
        .forEach(button => {
            button.classList.remove('active');
        });

    // Search across ALL projects
    const matchedProjects = allProjects.filter(project => {

        const name = (project.name || '').toLowerCase();
        const description = (project.description || '').toLowerCase();

        return (
            name.includes(query) ||
            description.includes(query)
        );
    });

    if (matchedProjects.length === 0) {
        gridEl.innerHTML =
            '<div class="loading">No matching projects found.</div>';

        return;
    }

    matchedProjects.forEach(project => {
        createCard(project, gridEl);
    });
}


// ========================================
// Render Projects
// ========================================

function renderProjects(projects, selectedCategory) {
    const gridEl = document.getElementById('grid');

    gridEl.innerHTML = '';

    const filteredProjects = projects.filter(
        project =>
            (project.category || 'Uncategorized') === selectedCategory
    );

    filteredProjects.forEach(project => {
        createCard(project, gridEl);
    });
}


// ========================================
// Create Project Card
// ========================================

function createCard(project, container) {

    const card = document.createElement('div');
    card.className = 'card';


    // ========================================
    // Header: Logo + Project Name
    // ========================================

    const cardHeader = document.createElement('div');
    cardHeader.className = 'card-header';


    // Project Logo
    const logo = document.createElement('img');

    logo.className = 'project-logo';

    if (project.logo) {

        logo.src = project.logo;
        logo.alt = `${project.name || 'Project'} logo`;

        // Fallback if project logo fails
        logo.onerror = () => {
            logo.src = 'logo/app/logo.svg';
        };

    } else {

        logo.src = 'logo/app/logo.svg';
        logo.alt = 'ErgoLand logo';
    }


    // Project Info
    const projectInfo = document.createElement('div');
    projectInfo.className = 'project-info';


    // Project Name
    const title = document.createElement('h3');

    title.textContent = (project.name || '').trim();

    projectInfo.appendChild(title);


    // Header
    cardHeader.appendChild(logo);
    cardHeader.appendChild(projectInfo);


    // ========================================
    // Description
    // ========================================

    const description = document.createElement('p');

    description.className = 'description';

    description.textContent =
        project.description || 'No description available';


    // ========================================
    // Action Links
    // ========================================

    const actions = document.createElement('div');

    actions.className = 'card-actions';


    // ========================================
    // Website — FIRST
    // ========================================

    if (project.websiteLink) {

        const websiteLink = document.createElement('a');

        websiteLink.href = project.websiteLink;
        websiteLink.target = '_blank';
        websiteLink.rel = 'noopener noreferrer';

        websiteLink.className = 'icon-link';

        websiteLink.title = 'Visit website';

        websiteLink.setAttribute(
            'aria-label',
            `Visit ${project.name} website`
        );

        websiteLink.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9"></circle>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <path d="M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9"></path>
                <path d="M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9"></path>
            </svg>
        `;

        actions.appendChild(websiteLink);
    }


    // ========================================
    // GitHub — SECOND
    // ========================================

    if (project.githubLink) {

        const githubLink = document.createElement('a');

        githubLink.href = project.githubLink;
        githubLink.target = '_blank';
        githubLink.rel = 'noopener noreferrer';

        githubLink.className = 'icon-link';

        githubLink.title = 'View GitHub';

        githubLink.setAttribute(
            'aria-label',
            `View ${project.name} on GitHub`
        );

        githubLink.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.51 2.87 8.33 6.84 9.68.5.1.68-.22.68-.49
                0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.38-3.37-1.38-.45-1.18-1.11-1.49-1.11-1.49
                -.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85
                .09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75
                -.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.2 9.2 0 0 1 12 7.76c.85 0 1.71.12 2.51.36
                1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75
                0 3.93-2.34 4.8-4.57 5.05.36.32.68.95.68 1.92 0 1.39-.01 2.51-.01 2.85
                0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.22C22 6.58 17.52 2 12 2z"></path>
            </svg>
        `;

        actions.appendChild(githubLink);
    }


    // ========================================
    // Assemble Card
    // ========================================

    card.appendChild(cardHeader);
    card.appendChild(description);

    if (actions.children.length > 0) {
        card.appendChild(actions);
    }

    container.appendChild(card);
}


// ========================================
// Start
// ========================================

fetchProjects();
