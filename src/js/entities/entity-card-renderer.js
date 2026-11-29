
// src/js/entities/entity-card-renderer.js

import { openEntityPanel } from '../ui/entity-panel.js';

import {
    createEntityCardTabs,
    getEntityCategoryLabel
} from './entity-card-templates.js';

let activeRegistry = null;
let initialized = false;

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

/**
 * Открывает карточку сущности по постоянному ID.
 */
export function openEntityCard(objectId) {
    if (!activeRegistry) {
        console.warn('EntityCardRenderer: реестр объектов не подключён.');
        return false;
    }

    const object = activeRegistry.get(objectId);

    if (!object) {
        console.warn(
            `EntityCardRenderer: объект ${objectId} не найден.`
        );

        return false;
    }

    const tabs = createEntityCardTabs(object);

    openEntityPanel({
        type: getEntityCategoryLabel(object.category),
        title: escapeHTML(object.name || object.id),
        subtitle: `ID: ${escapeHTML(object.id)}`,
        tabs
    });

    return true;
}

/**
 * Получает ID из события object:selected.
 *
 * Поддерживает оба варианта detail:
 * { object: {...} }
 * или непосредственно объект {...}.
 */
function getObjectIdFromEvent(event) {
    const detail = event.detail;

    if (!detail) return null;

    const object = detail.object || detail;

    return object.id || null;
}

/**
 * Подключает карточки к системе объектов.
 */
export function initEntityCardRenderer(registry) {
    if (!registry || typeof registry.get !== 'function') {
        throw new Error(
            'EntityCardRenderer: передан некорректный ObjectRegistry.'
        );
    }

    activeRegistry = registry;

    if (initialized) {
        return {
            open: openEntityCard
        };
    }

    window.addEventListener('object:selected', event => {
        const objectId = getObjectIdFromEvent(event);

        if (!objectId) {
            console.warn(
                'EntityCardRenderer: событие object:selected не содержит ID.'
            );

            return;
        }

        openEntityCard(objectId);
    });

    initialized = true;

    return {
        open: openEntityCard
    };
}
