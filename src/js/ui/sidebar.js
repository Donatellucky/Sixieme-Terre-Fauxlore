// Активный renderer новой системы объектов.
let objectMarkerRenderer = null;


// Названия категорий объектов.
const CATEGORY_LABELS = {
    CITY: 'Города',
    SETTLEMENT: 'Поселения',
    FORT: 'Крепости',
    OUTPOST: 'Заставы',
    CAMP: 'Лагеря',
    PORT: 'Порты',
    BRIDGE: 'Мосты',
    ROAD: 'Дороги',
    MINE: 'Шахты',
    PRODUCTION_SITE: 'Производственные объекты',
    MARKET: 'Рынки',
    TRADE_POST: 'Торговые посты',
    TRADE_CENTER: 'Торговые центры',
    RUIN: 'Руины',
    MONUMENT: 'Памятники',
    ANOMALY: 'Аномалии',
    SHRINE: 'Святилища',
    EVENT: 'События',
    REBELLION: 'Восстания'
};


/**
 * Инициализирует фильтры маркеров
 * на основании новой системы объектов.
 */
export function initSidebar(map, renderer = null) {
    objectMarkerRenderer = renderer;

    const container =
        document.getElementById('marker-filters');

    if (!container) return;

    container.innerHTML = '';

    if (!objectMarkerRenderer) return;

    const categories =
        objectMarkerRenderer.getCategories();

    categories.forEach(category => {
        const label = document.createElement('label');

        const checkbox =
            document.createElement('input');

        checkbox.type = 'checkbox';
        checkbox.checked = true;

        checkbox.addEventListener('change', event => {
            objectMarkerRenderer.setCategoryVisible(
                category,
                event.target.checked
            );
        });

        label.appendChild(checkbox);

        label.appendChild(
            document.createTextNode(
                CATEGORY_LABELS[category] || category
            )
        );

        container.appendChild(label);
    });
}


/**
 * Программное управление видимостью категории.
 */
export function setMarkerVisibility(map, category, visible) {
    if (!objectMarkerRenderer) return;

    objectMarkerRenderer.setCategoryVisible(
        category,
        visible
    );
}