// src/js/map/markers/object-marker-renderer.js

import { createMarker } from './marker-factory.js';

import {
    resolveMarkerProfile
} from './marker-profiles.js';

import {
    pixelToLeaflet
} from '../spatial/new-world-coordinates.js';


/**
 * Создаёт систему отображения географических объектов.
 *
 * @param {Object} options
 * @param {L.Map} options.map
 * @param {Object} options.registry
 * @param {Function} options.onObjectClick
 */
export function createObjectMarkerRenderer({
    map,
    registry,
    onObjectClick = null
}) {
    if (!map) {
        throw new Error(
            'ObjectMarkerRenderer: не передана карта Leaflet'
        );
    }

    if (
        !registry ||
        typeof registry.getMapObjects !== 'function'
    ) {
        throw new Error(
            'ObjectMarkerRenderer: некорректный ObjectRegistry'
        );
    }


    const markerGroups = new Map();
    const markersById = new Map();
    const categoryVisibility = new Map();

    let isVisible = true;
    let isDestroyed = false;


    /**
     * Получает или создаёт группу категории.
     */
    function getCategoryGroup(category) {
        if (!markerGroups.has(category)) {
            const group = L.layerGroup();

            markerGroups.set(category, group);

            if (!categoryVisibility.has(category)) {
                categoryVisibility.set(category, true);
            }

            if (
                isVisible &&
                categoryVisibility.get(category)
            ) {
                group.addTo(map);
            }
        }

        return markerGroups.get(category);
    }


    /**
     * Переводит координаты мировой карты в Leaflet.
     */
    function getLeafletPosition(object) {
        const position = object.location?.position;

        if (!position) {
            console.warn(
                `ObjectMarkerRenderer: у объекта ${object.id} отсутствуют координаты`
            );

            return null;
        }

        const x = Number(position.x);
        const y = Number(position.y);

        if (
            !Number.isFinite(x) ||
            !Number.isFinite(y)
        ) {
            console.warn(
                `ObjectMarkerRenderer: некорректные координаты объекта ${object.id}`,
                position
            );

            return null;
        }

        return pixelToLeaflet([x, y]);
    }


    /**
     * Создаёт один маркер.
     */
    function createObjectMarker(object) {
        if (!object?.id || !object.category) {
            console.warn(
                'ObjectMarkerRenderer: объект пропущен — отсутствует ID или категория',
                object
            );

            return null;
        }

        if (object.presentation?.showOnMap !== true) {
            return null;
        }

        const position = getLeafletPosition(object);

        if (!position) {
            return null;
        }

        const profile = resolveMarkerProfile(object);

        if (!profile) {
            console.warn(
                `ObjectMarkerRenderer: отсутствует визуальный профиль для ${object.id}`,
                object
            );

            return null;
        }

        const icon = createMarker(profile);

        if (!icon) {
            return null;
        }

        const marker = L.marker(position, {
            icon,

            title: object.name || object.id,
            alt: object.name || object.id,

            riseOnHover: true,
            keyboard: true
        });

        marker.objectId = object.id;
        marker.objectCategory = object.category;

        marker.on('click', event => {
            if (typeof onObjectClick === 'function') {
                onObjectClick(object, marker, event);
            }
        });

        const group = getCategoryGroup(object.category);

        group.addLayer(marker);

        markersById.set(object.id, {
            marker,
            object,
            profile,
            category: object.category
        });

        return marker;
    }


    /**
     * Удаляет все маркеры, сохраняя группы.
     */
    function clear() {
        for (const group of markerGroups.values()) {
            group.clearLayers();
        }

        markersById.clear();
    }


    /**
     * Создаёт маркеры для всех объектов реестра.
     */
    function refresh() {
        if (isDestroyed) {
            return getStats();
        }

        clear();

        const objects = registry.getMapObjects();

        for (const object of objects) {
            createObjectMarker(object);
        }

        // Восстанавливаем видимость групп.
        for (const [category, group] of markerGroups) {
            const categoryIsVisible =
                categoryVisibility.get(category) !== false;

            if (isVisible && categoryIsVisible) {
                if (!map.hasLayer(group)) {
                    group.addTo(map);
                }
            } else {
                if (map.hasLayer(group)) {
                    map.removeLayer(group);
                }
            }
        }

        return getStats();
    }


    /**
     * Управляет видимостью всей системы.
     */
    function setVisible(visible) {
        if (isDestroyed) return;

        isVisible = Boolean(visible);

        for (const [category, group] of markerGroups) {
            const categoryIsVisible =
                categoryVisibility.get(category) !== false;

            if (isVisible && categoryIsVisible) {
                if (!map.hasLayer(group)) {
                    group.addTo(map);
                }
            } else {
                if (map.hasLayer(group)) {
                    map.removeLayer(group);
                }
            }
        }
    }


    /**
     * Управляет видимостью одной категории.
     */
    function setCategoryVisible(category, visible) {
        if (isDestroyed) return;

        const normalizedVisibility = Boolean(visible);

        categoryVisibility.set(
            category,
            normalizedVisibility
        );

        const group = markerGroups.get(category);

        if (!group) return;

        if (isVisible && normalizedVisibility) {
            if (!map.hasLayer(group)) {
                group.addTo(map);
            }
        } else {
            if (map.hasLayer(group)) {
                map.removeLayer(group);
            }
        }
    }


    /**
     * Получает все категории, имеющие маркеры.
     */
    function getCategories() {
        return [...markerGroups.keys()];
    }


    /**
     * Получает маркер по ID объекта.
     */
    function getMarker(objectId) {
        return markersById.get(objectId)?.marker || null;
    }


    /**
     * Получает объект и его маркер по ID.
     */
    function getMarkerEntry(objectId) {
        return markersById.get(objectId) || null;
    }


    /**
     * Возвращает статистику renderer.
     */
    function getStats() {
        const categories = {};

        for (const entry of markersById.values()) {
            categories[entry.category] =
                (categories[entry.category] || 0) + 1;
        }

        return {
            total: markersById.size,
            categories,
            groups: markerGroups.size,
            visible: isVisible,
            destroyed: isDestroyed
        };
    }


    /**
     * Полностью уничтожает renderer.
     */
    function destroy() {
        if (isDestroyed) return;

        for (const group of markerGroups.values()) {
            if (map.hasLayer(group)) {
                map.removeLayer(group);
            }

            group.clearLayers();
        }

        markerGroups.clear();
        markersById.clear();
        categoryVisibility.clear();

        isDestroyed = true;
    }


    // Первоначальное построение маркеров.
    refresh();


    return {
        refresh,
        clear,

        setVisible,
        setCategoryVisible,

        getCategories,
        getMarker,
        getMarkerEntry,

        getStats,
        destroy
    };
}