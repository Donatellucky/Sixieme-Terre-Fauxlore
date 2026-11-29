
// src/js/entities/entity-card-templates.js

const CATEGORY_LABELS = {
    CITY: 'Город',
    FORT: 'Крепость',
    PORT: 'Порт',
    TRADE_CENTER: 'Торговый центр',
    EVENT: 'Событие',
    ANOMALY: 'Аномалия',
    REBELLION: 'Восстание'
};

const ROLE_LABELS = {
    CAPITAL: 'Столица',
    TRADE_CENTER: 'Торговый центр'
};

const TAB_CONFIG = {
    CITY: [
        ['overview', 'Обзор'],
        ['composition', 'Состав'],
        ['trade', 'Торговля'],
        ['buildings', 'Застройка'],
        ['history', 'История']
    ],

    FORT: [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['components', 'Компоненты'],
        ['relations', 'Связи'],
        ['history', 'История']
    ],

    PORT: [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['components', 'Компоненты'],
        ['relations', 'Связи'],
        ['history', 'История']
    ],

    TRADE_CENTER: [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['trade', 'Торговля'],
        ['relations', 'Связи'],
        ['history', 'История']
    ],

    EVENT: [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['relations', 'Связи'],
        ['history', 'История']
    ],

    ANOMALY: [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['components', 'Компоненты'],
        ['relations', 'Связи'],
        ['history', 'История']
    ],

    REBELLION: [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['relations', 'Связи'],
        ['history', 'История']
    ]
};

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

function formatValue(value) {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    if (typeof value === 'boolean') {
        return value ? 'Да' : 'Нет';
    }

    if (Array.isArray(value)) {
        return value.length
            ? value.map(formatValue).join(', ')
            : '—';
    }

    if (typeof value === 'object') {
        return JSON.stringify(value);
    }

    return String(value);
}

function renderRows(data) {
    if (!data || typeof data !== 'object') {
        return '';
    }

    return Object.entries(data).map(([key, value]) => `
        <div class="entity-data-row">
            <span class="entity-data-label">
                ${escapeHTML(key)}
            </span>

            <span class="entity-data-value">
                ${escapeHTML(formatValue(value))}
            </span>
        </div>
    `).join('');
}

function renderSection(title, content) {
    if (!content) return '';

    return `
        <section class="entity-section">
            <h4 class="entity-section-title">
                ${escapeHTML(title)}
            </h4>

            <div class="entity-data-list">
                ${content}
            </div>
        </section>
    `;
}

function renderEmpty(message = 'Данные пока не внесены.') {
    return `
        <p class="entity-empty">
            ${escapeHTML(message)}
        </p>
    `;
}

function renderOverview(object) {
    const rows = {
        'Категория': CATEGORY_LABELS[object.category] || object.category,
        'Состояние': object.status || 'Не указано',
        'Провинция': object.location?.provinceId || 'Не указана',
        'Государство': object.ownership?.countryId || 'Не указано'
    };

    if (object.roles?.length) {
        rows['Роли'] = object.roles
            .map(role => ROLE_LABELS[role] || role)
            .join(', ');
    }

    return `
        ${object.description ? `
            <section class="entity-section">
                <h4 class="entity-section-title">Описание</h4>
                <p class="entity-description">
                    ${escapeHTML(object.description)}
                </p>
            </section>
        ` : ''}

        ${renderSection('Основные сведения', renderRows(rows))}
    `;
}

function renderAttributes(object) {
    const attributes = object.attributes || {};
    const rows = renderRows(attributes);

    return rows
        ? renderSection('Характеристики', rows)
        : renderEmpty('Характеристики объекта ещё не заполнены.');
}

function renderComponents(object) {
    const components = object.components;

    if (!Array.isArray(components) || components.length === 0) {
        return renderEmpty('Компоненты объекта ещё не указаны.');
    }

    const content = components.map(component => `
        <div class="entity-data-row">
            <span class="entity-data-value">
                ${escapeHTML(formatValue(component))}
            </span>
        </div>
    `).join('');

    return renderSection('Состав объекта', content);
}

function renderRelations(object) {
    const relations = object.relations;

    if (!Array.isArray(relations) || relations.length === 0) {
        return renderEmpty('Связи с другими сущностями пока не указаны.');
    }

    const content = relations.map(relation => `
        <div class="entity-data-row">
            <span class="entity-data-value">
                ${escapeHTML(formatValue(relation))}
            </span>
        </div>
    `).join('');

    return renderSection('Связанные сущности', content);
}

function renderHistory(object) {
    const history = object.history;

    if (!Array.isArray(history) || history.length === 0) {
        return renderEmpty('Исторические записи пока отсутствуют.');
    }

    const content = history.map(entry => `
        <div class="entity-data-row">
            <span class="entity-data-value">
                ${escapeHTML(formatValue(entry))}
            </span>
        </div>
    `).join('');

    return renderSection('История объекта', content);
}

function renderTrade(object) {
    const trade = object.attributes?.trade;

    if (!trade) {
        return renderEmpty('Торговые сведения пока не внесены.');
    }

    return renderSection('Торговые сведения', renderRows(trade));
}

function renderCityComposition(object) {
    const composition = object.attributes?.composition;

    if (!composition) {
        return renderEmpty('Данные о составе города пока не внесены.');
    }

    return renderSection('Состав города', renderRows(composition));
}

function renderCityBuildings(object) {
    const buildings = object.attributes?.buildings;

    if (!buildings) {
        return renderEmpty('Данные о застройке пока не внесены.');
    }

    if (Array.isArray(buildings)) {
        return renderComponents({ components: buildings });
    }

    return renderSection('Застройка', renderRows(buildings));
}

const RENDERERS = {
    overview: renderOverview,
    composition: renderCityComposition,
    trade: renderTrade,
    buildings: renderCityBuildings,
    characteristics: renderAttributes,
    components: renderComponents,
    relations: renderRelations,
    history: renderHistory
};

/**
 * Создаёт вкладки карточки для конкретного объекта.
 */
export function createEntityCardTabs(object) {
    const config = TAB_CONFIG[object.category] || [
        ['overview', 'Обзор'],
        ['characteristics', 'Характеристики'],
        ['relations', 'Связи'],
        ['history', 'История']
    ];

    return config.map(([id, label]) => {
        const renderer = RENDERERS[id];

        return {
            id,
            label,
            content: renderer
                ? renderer(object)
                : renderEmpty()
        };
    });
}

export function getEntityCategoryLabel(category) {
    return CATEGORY_LABELS[category] || 'Объект';
}
