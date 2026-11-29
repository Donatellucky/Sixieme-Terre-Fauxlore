import { getProvincesList } from '../data/provinces.js';

// Активный renderer новой системы объектов.
let objectMarkerRenderer = null;


// Названия категорий для фильтров.
const CATEGORY_LABELS = {
    CITY: 'Города',
    FORT: 'Крепости',
    PORT: 'Порты',
    TRADE_CENTER: 'Торговые центры',
    EVENT: 'События',
    ANOMALY: 'Аномалии',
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

// Глобальное хранилище активных фильтров
let activeFilters = { country: new Set(), zone: new Set(), relig: new Set(), resource: new Set() };

// Сбор уникальных значений из загруженных провинций
function collectFilterValues(provinces) {
    const values = { country: new Set(), zone: new Set(), relig: new Set(), resource: new Set() };
    provinces.forEach(f => {
        if (f.properties.country) values.country.add(f.properties.country);
        if (f.properties.zone) values.zone.add(f.properties.zone);
        if (f.properties.relig) values.relig.add(f.properties.relig);
        if (f.properties.resource) values.resource.add(f.properties.resource);
    });
    return values;
}

// Применение фильтров к слою провинций
function applyFilters() {
    if (!window.provinceLayer) return;
    window.provinceLayer.eachLayer(layer => {
        const props = layer.feature.properties;
        let visible = true;
        if (activeFilters.country.size && !activeFilters.country.has(props.country)) visible = false;
        if (activeFilters.zone.size && !activeFilters.zone.has(props.zone)) visible = false;
        if (activeFilters.relig.size && !activeFilters.relig.has(props.relig)) visible = false;
        if (activeFilters.resource.size && !activeFilters.resource.has(props.resource)) visible = false;
        if (visible) {
            if (!window.provinceLayer.hasLayer(layer)) window.provinceLayer.addLayer(layer);
        } else {
            if (window.provinceLayer.hasLayer(layer)) window.provinceLayer.removeLayer(layer);
        }
    });
}

// Создание секции чекбоксов
function createFilterSection(container, title, filterKey, values) {
    const section = document.createElement('div');
    section.className = 'filter-section';
    section.innerHTML = `<h4>${title}</h4>`;
    const sorted = Array.from(values).sort();
    sorted.forEach(val => {
        const label = document.createElement('label');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = val;
        cb.checked = true;
        cb.addEventListener('change', () => {
            if (cb.checked) activeFilters[filterKey].add(val);
            else activeFilters[filterKey].delete(val);
            applyFilters();
        });
        label.appendChild(cb);
        label.appendChild(document.createTextNode(val));
        section.appendChild(label);
    });
    container.appendChild(section);
}

// Инициализация фильтров (вызывается после загрузки провинций)
export function initFilters(provinces) {
    const container = document.getElementById('filters-container');
    if (!container) return;
    container.innerHTML = '';
    const values = collectFilterValues(provinces);
    if (values.country.size) createFilterSection(container, 'Страны', 'country', values.country);
    if (values.zone.size) createFilterSection(container, 'Торговые зоны', 'zone', values.zone);
    if (values.relig.size) createFilterSection(container, 'Религии', 'relig', values.relig);
    if (values.resource.size) createFilterSection(container, 'Ресурсы', 'resource', values.resource);
}


export function updateProvincesList(map, target = 'sidebar') {
    let container;
    if (target === 'bottom') {
        container = document.getElementById('province-list-panel-bottom');
    } else {
        container = document.getElementById('province-list-panel');
    }
    if (!container) {
        console.warn('Контейнер для списка провинций не найден. target:', target);
        return;
    }

    const provinces = getProvincesList();
    if (!provinces.length) {
        container.innerHTML = `<div class="placeholder">Список провинций пуст</div>`;
        return;
    }

    const listHtml = `
        <h3>Список провинций</h3>
        <div class="province-list">
            ${provinces.map(prov => `
                <div class="province-item" data-id="${prov.properties.id}">
                    <strong>${prov.properties.name || prov.properties.id}</strong>
                </div>
            `).join('')}
        </div>
    `;
    container.innerHTML = listHtml;

    // Обработчик клика по провинции в списке
    document.querySelectorAll('.province-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            if (window.provinceLayer) {
                window.provinceLayer.eachLayer(layer => {
                    if (layer.feature.properties.id === id) {
                        map.fitBounds(layer.getBounds());
                        layer.openPopup();
                        document.getElementById('map').scrollIntoView({ behavior: 'smooth' });
                    }
                });
            }
        });
    });
}