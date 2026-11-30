// src/js/pages/home.js

document.addEventListener('DOMContentLoaded', () => {
    initHomeNavigation();
    initHomeSearch();
    initChronicleFilters();
    initHomeReveal();
    initHeroParallax();
    initFutureRoutes();
    initFooterYear();
});


// =========================================================
// MOBILE NAVIGATION
// =========================================================

function initHomeNavigation() {
    const toggle = document.querySelector('.home-nav__toggle');
    const menu = document.querySelector('.home-nav__menu');

    if (!toggle || !menu) return;

    function closeMenu() {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Открыть меню');
        menu.classList.remove('is-open');
    }

    toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';

        toggle.setAttribute('aria-expanded', String(!isOpen));
        toggle.setAttribute(
            'aria-label',
            isOpen ? 'Открыть меню' : 'Закрыть меню'
        );

        menu.classList.toggle('is-open', !isOpen);
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeMenu();
        }
    });

    document.addEventListener('click', event => {
        if (!menu.contains(event.target) && !toggle.contains(event.target)) {
            closeMenu();
        }
    });
}


// =========================================================
// GLOBAL SEARCH
// =========================================================

function initHomeSearch() {
    const input = document.querySelector('#home-search-input');
    const results = document.querySelector('#home-search-results');

    if (!input || !results) return;

    const searchableElements = [
        ...document.querySelectorAll('[data-search-title]')
    ];

    function closeResults() {
        results.classList.remove('is-visible');
        results.replaceChildren();
    }

    function createResult(element) {
        const link = document.createElement('a');

        link.className = 'home-search__result';
        link.href = element.getAttribute('href') || '#';

        const title = document.createElement('span');
        title.textContent = element.dataset.searchTitle;

        const arrow = document.createElement('small');
        arrow.textContent = 'Открыть ↗';

        link.append(title, arrow);

        if (element.hasAttribute('data-future-route')) {
            link.setAttribute('data-future-route', '');
        }

        return link;
    }

    function renderResults(query) {
        results.replaceChildren();

        const normalizedQuery = query.trim().toLocaleLowerCase('ru');

        if (!normalizedQuery) {
            closeResults();
            return;
        }

        const matches = searchableElements
            .filter(element => {
                const title = element.dataset.searchTitle || '';

                return title
                    .toLocaleLowerCase('ru')
                    .includes(normalizedQuery);
            })
            .slice(0, 7);

        if (matches.length === 0) {
            const empty = document.createElement('div');

            empty.className = 'home-search__empty';
            empty.textContent = 'Ничего не найдено. Попробуйте изменить запрос.';

            results.append(empty);
        } else {
            matches.forEach(element => {
                results.append(createResult(element));
            });
        }

        results.classList.add('is-visible');
    }

    input.addEventListener('input', () => {
        renderResults(input.value);
    });

    input.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeResults();
            input.blur();
        }
    });

    document.addEventListener('click', event => {
        if (!results.contains(event.target) && event.target !== input) {
            closeResults();
        }
    });
}


// =========================================================
// CHRONICLE FILTERS
// =========================================================

function initChronicleFilters() {
    const filters = document.querySelectorAll('[data-chronicle-filter]');
    const entries = document.querySelectorAll('[data-chronicle-category]');

    if (!filters.length || !entries.length) return;

    filters.forEach(button => {
        button.addEventListener('click', () => {
            const selectedCategory = button.dataset.chronicleFilter;

            filters.forEach(filter => {
                filter.classList.toggle('is-active', filter === button);
            });

            entries.forEach(entry => {
                const category = entry.dataset.chronicleCategory;

                const isVisible =
                    selectedCategory === 'all' ||
                    category === selectedCategory;

                entry.hidden = !isVisible;
            });
        });
    });
}


// =========================================================
// SCROLL REVEAL
// =========================================================

function initHomeReveal() {
    const elements = document.querySelectorAll(`
        .home-section__heading,
        .explore-card,
        .world-stat,
        .home-world__map,
        .chronicle-entry,
        .featured-story,
        .project-update,
        .about-card
    `);

    if (!elements.length) return;

    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        return;
    }

    elements.forEach(element => {
        element.setAttribute('data-reveal', '');
    });

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add('is-revealed');
                currentObserver.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: '0px 0px -35px 0px'
        }
    );

    elements.forEach(element => observer.observe(element));
}


// =========================================================
// HERO PARALLAX
// =========================================================

function initHeroParallax() {
    const hero = document.querySelector('.home-hero');
    const artwork = document.querySelector('.home-hero__art');

    if (!hero || !artwork) return;

    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    const isTouchDevice = window.matchMedia('(hover: none)').matches;

    if (prefersReducedMotion || isTouchDevice) return;

    let animationFrame = null;

    function updateParallax() {
        if (animationFrame !== null) return;

        animationFrame = window.requestAnimationFrame(() => {
            const heroBottom = hero.getBoundingClientRect().bottom;

            if (heroBottom > 0) {
                const offset = Math.min(window.scrollY * 0.16, 95);

                artwork.style.transform = `translate3d(0, ${offset}px, 0)`;
            }

            animationFrame = null;
        });
    }

    window.addEventListener('scroll', updateParallax, {
        passive: true
    });
}


// =========================================================
// FUTURE ROUTES
// =========================================================

function initFutureRoutes() {
    const toast = document.querySelector('#home-toast');

    if (!toast) return;

    let toastTimeout = null;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('is-visible');

        window.clearTimeout(toastTimeout);

        toastTimeout = window.setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 3200);
    }

    document.addEventListener('click', event => {
        const link = event.target.closest('[data-future-route]');

        if (!link) return;

        event.preventDefault();

        const title =
            link.dataset.searchTitle ||
            link.textContent.trim() ||
            'Этот раздел';

        showToast(`${title}: раздел находится в разработке.`);
    });
}


// =========================================================
// FOOTER YEAR
// =========================================================

function initFooterYear() {
    const yearElement = document.querySelector('#home-current-year');

    if (!yearElement) return;

    yearElement.textContent = new Date().getFullYear();
}