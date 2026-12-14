// Data files are loaded directly (relative paths), so the site runs as plain
// static files on any web server, at a domain root or in a subfolder.
const projectsUrl = 'projects.json';
const sortUrl = 'sort.json';
// featured.json: the handful of projects the maintainers highlight. They get their own
// first tab here, and ergoplatform.org lists them on its "Popular services" page.
const featuredUrl = 'featured.json';
const FEATURED = 'Featured';
let featuredProjects = [];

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

    updateThemeIcons();
});

function updateThemeIcons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    document.querySelectorAll('.theme-icon').forEach(icon => {
        const type = icon.dataset.icon;

        icon.src = isDark
            ? `logo/app/${type}white.png`
            : `logo/app/${type}black.png`;
    });
}

async function fetchProjects() {
    const loadingEl = document.getElementById('loading');

    try {
        const fetchJson = async url => {
            const response = await fetch(url + '?t=' + Date.now(), {
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch ${url}`);
            }

            return response.json();
        };

        const [projectsData, sortData, featuredData] = await Promise.all([
            fetchJson(projectsUrl),
            fetchJson(sortUrl),
            fetchJson(featuredUrl).catch(() => [])   // the site works without the file
        ]);

        const projects = Array.isArray(projectsData)
            ? projectsData
            : (projectsData.projects || []);

        // Sort projects alphabetically by name
        projects.sort((a, b) => {
            const nameA = (a.name || '').trim().toLowerCase();
            const nameB = (b.name || '').trim().toLowerCase();
            return nameA.localeCompare(nameB);
        });

        allProjects = projects.filter(project => project.publish !== false);
        customCategoryOrder = Array.isArray(sortData) ? sortData : [];

        // An entry of featured.json is a project name, or { "name", "websiteLink" } when
        // two projects share a name. Kept in the order of that file.
        featuredProjects = (Array.isArray(featuredData) ? featuredData : [])
            .map(entry => {
                const want = typeof entry === 'string' ? { name: entry } : (entry || {});
                const name = String(want.name || '').trim().toLowerCase();
                return allProjects.find(project =>
                    (project.name || '').trim().toLowerCase() === name &&
                    project.category !== 'Archive' &&
                    (!want.websiteLink || project.websiteLink === want.websiteLink));
            })
            .filter((project, index, list) => project && list.indexOf(project) === index);

        displayUI();
        loadingEl.style.display = 'none';
    } catch (error) {
        console.error(error);
        loadingEl.textContent = 'Could not load projects. Please try again later.';
        loadingEl.className = 'error';
    }
}

function displayUI() {
    const filterBar = document.getElementById('filterBar');
    filterBar.style.display = 'flex';

    const availableCategories = [...new Set(allProjects.map(
        project => project.category || 'Uncategorized'
    ))];

    // Only display categories that exist in sort.json
    const categories = availableCategories
        .filter(category => customCategoryOrder.includes(category))
        .sort((a, b) => {
            const indexA = customCategoryOrder.indexOf(a);
            const indexB = customCategoryOrder.indexOf(b);

            return indexA - indexB;
        });

    if (featuredProjects.length > 0) {
        categories.unshift(FEATURED);
    }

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
            document.querySelectorAll('.filter-btn').forEach(button => {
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

    // Search input listener
    const searchInput = document.getElementById('searchInput');

    searchInput.oninput = event => {
        const query = event.target.value.toLowerCase().trim();
        handleSearch(query);
    };

    // The search box sits in the hero, so jump down to the results on Enter
    searchInput.onkeydown = event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            searchInput.blur();
            document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
        }
    };
}

function handleSearch(query) {
    const gridEl = document.getElementById('grid');
    gridEl.innerHTML = '';

    if (!query) {
        // Restore active category
        renderProjects(allProjects, activeCategory);
        return;
    }

    // Remove active category when searching
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.classList.remove('active');
    });

    // Search across ALL projects
    const matchedProjects = allProjects.filter(project => {
        const name = (project.name || '').toLowerCase();
        const description = (project.description || '').toLowerCase();

        return name.includes(query) || description.includes(query);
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

    const filteredProjects = selectedCategory === FEATURED
        ? featuredProjects
        : projects.filter(
            project => (project.category || 'Uncategorized') === selectedCategory
        );

    filteredProjects.forEach(project => {
        createCard(project, gridEl);
    });
}

function createCard(project, container) {
    const card = document.createElement('div');
    card.className = 'card';

    // Header: Logo + Project Name
    const cardHeader = document.createElement('div');
    cardHeader.className = 'card-header';

    // Project Logo
    const logo = document.createElement('img');
    logo.className = 'project-logo';

    if (project.logo) {
        logo.src = project.logo;
        logo.alt = `${project.name || 'Project'} logo`;

        // Fallback if project logo fails to load
        logo.onerror = () => {
            logo.src = 'logo/app/logo.svg';
            logo.alt = 'ErgoLand logo';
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

    if (featuredProjects.includes(project)) {
        card.classList.add('featured');
        const badge = document.createElement('span');
        badge.className = 'featured-badge';
        badge.textContent = '★ Featured';
        projectInfo.appendChild(badge);
    }
    cardHeader.appendChild(logo);
    cardHeader.appendChild(projectInfo);

    // Description
    const description = document.createElement('p');
    description.className = 'description';
    description.textContent = project.description || 'No description available';

    // Action Links
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    // Website — FIRST
    if (project.websiteLink) {
        const websiteLink = document.createElement('a');

        websiteLink.href = project.websiteLink;
        websiteLink.target = '_blank';
        websiteLink.rel = 'noopener noreferrer';
        websiteLink.className = 'icon-link';

        websiteLink.setAttribute(
            'aria-label',
            `Visit ${project.name} website`
        );

        websiteLink.innerHTML = `
            <img
                class="theme-icon"
                data-icon="globe"
                src="logo/app/globeblack.png"
                alt="Website"
            >
        `;

        actions.appendChild(websiteLink);
    }

    // GitHub — SECOND
    if (project.githubLink) {
        const githubLink = document.createElement('a');

        githubLink.href = project.githubLink;
        githubLink.target = '_blank';
        githubLink.rel = 'noopener noreferrer';
        githubLink.className = 'icon-link';

        githubLink.setAttribute(
            'aria-label',
            `View ${project.name} on GitHub`
        );

        githubLink.innerHTML = `
            <img
                class="theme-icon"
                data-icon="github"
                src="logo/app/githubblack.png"
                alt="GitHub"
            >
        `;

        actions.appendChild(githubLink);
    }

    // GitHub Link 2 — THIRD
    if (project.githubLink2) {
        const githubLink2 = document.createElement('a');

        githubLink2.href = project.githubLink2;
        githubLink2.target = '_blank';
        githubLink2.rel = 'noopener noreferrer';
        githubLink2.className = 'icon-link';

        githubLink2.setAttribute(
            'aria-label',
            `View ${project.name} on GitHub (additional repository)`
        );

        githubLink2.innerHTML = `
            <img
                class="theme-icon"
                data-icon="github"
                src="logo/app/githubblack.png"
                alt="GitHub"
            >
        `;

        actions.appendChild(githubLink2);
    }

    // Assemble Card
    card.appendChild(cardHeader);
    card.appendChild(description);

    if (actions.children.length > 0) {
        card.appendChild(actions);
    }

    container.appendChild(card);
    
    updateThemeIcons();
}

// ---------- Add your dApp page ----------

// Show the categories from sort.json, so the guide never goes out of date
async function renderCategoryList() {
    const listEl = document.getElementById('categoryList');

    try {
        const response = await fetch(sortUrl + '?t=' + Date.now(), { cache: 'no-store' });

        if (!response.ok) {
            throw new Error('Failed to fetch categories');
        }

        const categories = await response.json();
        listEl.innerHTML = '';

        categories.forEach(category => {
            const chip = document.createElement('code');
            chip.className = 'category-chip';
            chip.textContent = category;
            listEl.appendChild(chip);
        });
    } catch (error) {
        console.error(error);
    }
}

// "Copy" buttons next to code blocks
function setupCopyButtons() {
    document.querySelectorAll('[data-copy-target]').forEach(button => {
        button.addEventListener('click', async () => {
            const source = document.getElementById(button.dataset.copyTarget);
            const original = button.textContent;

            try {
                await navigator.clipboard.writeText(source.textContent);
                button.textContent = 'Copied!';
            } catch (error) {
                button.textContent = 'Select & copy manually';
            }

            setTimeout(() => {
                button.textContent = original;
            }, 1800);
        });
    });
}

// ---------- Start ----------

if (document.getElementById('grid')) {
    fetchProjects();
}

if (document.getElementById('categoryList')) {
    renderCategoryList();
}

setupCopyButtons();
