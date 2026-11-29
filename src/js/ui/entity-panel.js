
// src/js/ui/entity-panel.js

let panel = null;
let initialized = false;

function initEntityPanel() {
    if (initialized) return;

    panel = document.getElementById('info-panel');

    if (!panel) {
        console.warn('Entity panel: #info-panel не найден.');
        return;
    }

    panel.addEventListener('click', event => {
        const closeButton = event.target.closest('[data-entity-close]');

        if (closeButton) {
            closeEntityPanel();
            return;
        }

        const tabButton = event.target.closest('[data-entity-tab]');

        if (tabButton) {
            activateEntityTab(tabButton.dataset.entityTab);
        }
    });

    initialized = true;
}

/**
 * Переключает активную вкладку.
 */
function activateEntityTab(tabId) {
    if (!panel || !tabId) return;

    panel.querySelectorAll('[data-entity-tab]').forEach(button => {
        const isActive = button.dataset.entityTab === tabId;

        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-selected', String(isActive));
    });

    panel.querySelectorAll('[data-entity-tab-content]').forEach(content => {
        const isActive = content.dataset.entityTabContent === tabId;

        content.classList.toggle('is-active', isActive);
        content.hidden = !isActive;
    });
}

/**
 * Открывает единую панель сущности.
 *
 * Старые вызовы с type/title/subtitle/content
 * продолжают работать без изменений.
 *
 * @param {Object} options
 * @param {string} options.type
 * @param {string} options.title
 * @param {string} options.subtitle
 * @param {string} options.content
 * @param {Array|null} options.tabs
 */
export function openEntityPanel({
    type = 'Объект',
    title = 'Без названия',
    subtitle = '',
    content = '',
    tabs = null
}) {
    initEntityPanel();

    if (!panel) return;

    let bodyContent = content;

    if (Array.isArray(tabs) && tabs.length > 0) {
        const validTabs = tabs.filter(tab =>
            tab &&
            typeof tab.id === 'string' &&
            typeof tab.label === 'string'
        );

        if (validTabs.length > 0) {
            const activeTab = validTabs[0].id;

            const navigation = validTabs.map(tab => `
                <button
                    type="button"
                    class="entity-tab ${tab.id === activeTab ? 'is-active' : ''}"
                    data-entity-tab="${tab.id}"
                    role="tab"
                    aria-selected="${tab.id === activeTab}"
                >
                    ${tab.label}
                </button>
            `).join('');

            const tabContents = validTabs.map(tab => `
                <div
                    class="entity-tab-content ${tab.id === activeTab ? 'is-active' : ''}"
                    data-entity-tab-content="${tab.id}"
                    role="tabpanel"
                    ${tab.id !== activeTab ? 'hidden' : ''}
                >
                    ${tab.content || ''}
                </div>
            `).join('');

            bodyContent = `
                <div class="entity-tabs" role="tablist">
                    ${navigation}
                </div>

                <div class="entity-tabs-body">
                    ${tabContents}
                </div>
            `;
        }
    }

    panel.innerHTML = `
        <div class="entity-panel-header">
            <div class="entity-panel-heading">
                <span class="entity-panel-type">${type}</span>

                <h3 class="entity-panel-title">
                    ${title}
                </h3>

                ${subtitle ? `
                    <span class="entity-panel-subtitle">
                        ${subtitle}
                    </span>
                ` : ''}
            </div>

            <button
                type="button"
                class="entity-panel-close"
                data-entity-close
                title="Закрыть"
                aria-label="Закрыть панель"
            >
                <span class="material-icons">close</span>
            </button>
        </div>

        <div class="entity-panel-content">
            ${bodyContent}
        </div>
    `;

    panel.style.display = 'block';
}

/**
 * Закрывает панель.
 */
export function closeEntityPanel() {
    if (!panel) {
        panel = document.getElementById('info-panel');
    }

    if (!panel) return;

    panel.style.display = 'none';
    panel.innerHTML = '';

    window.dispatchEvent(
        new CustomEvent('entity-panel:closed')
    );
}

/**
 * Проверяет, открыта ли панель.
 */
export function isEntityPanelOpen() {
    if (!panel) {
        panel = document.getElementById('info-panel');
    }

    if (!panel) return false;

    return panel.style.display !== 'none';
}
