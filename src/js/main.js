import initFauxloreMap from "./map/init.js";

import {
    initMapModeControls
} from "./ui/map-mode-control.js";

import {
    initSidebar,
    initFilters
} from "./ui/sidebar.js";

import {
    createProvinceSystem
} from './map/spatial/province-system.js';

import {
    loadProvinces,
    getProvincesList
} from "./data/provinces.js";

import {
    loadObjects
} from "./data/object-loader.js";

import {
    createObjectRegistry
} from "./entities/object-registry.js";

import {
    createObjectMarkerRenderer
} from "./map/markers/object-marker-renderer.js";

import {
    applyProvinceHash,
    initHashListener
} from "./ui/url-hash.js";

import {
    initTradeSystem
} from "./map/map-mode/trade-system/trade-system.js";

import {
    initMeasurementTool
} from "./map/measurement-tool.js";

import {
    initCoordinatesControl
} from "./ui/coordinates-control.js";

import {
    initToolPanels
} from "./ui/tool-panels.js";

import {
    initFullscreenControl
} from "./ui/fullscreen-control.js";

import {
    initEntityCardRenderer
} from './entities/entity-card-renderer.js';


document.addEventListener('DOMContentLoaded', async () => {
    console.log('Sixième Terre запущен');


    // =========================================
    // 1. СОЗДАНИЕ КАРТЫ
    // =========================================

    const map = initFauxloreMap();


    // =========================================
    // 2. СИСТЕМЫ КАРТЫ
    // =========================================

    initMeasurementTool(map);

    const mapModeControls =
        initMapModeControls(map);

    initTradeSystem(map);


    // =========================================
    // 3. НОВАЯ СИСТЕМА ОБЪЕКТОВ
    // =========================================

    let objectMarkerRenderer = null;

    try {
        // 3.1. Загружаем данные объектов.
        const objects = await loadObjects();

        // 3.2. Создаём реестр.
        const objectRegistry =
            createObjectRegistry(objects);

        // 3.3. Создаём renderer маркеров.
        objectMarkerRenderer =
            createObjectMarkerRenderer({
                map,

                registry: objectRegistry,

                // Пока передаём событие выбора объекта.
                // В следующем этапе его будет обрабатывать
                // система карточек сущностей.
                onObjectClick: (object, marker, event) => {
                    window.dispatchEvent(
                        new CustomEvent('object:selected', {
                            detail: {
                                objectId: object.id,
                                object,
                                marker,
                                event
                            }
                        })
                    );
                }
            });

        // Сохраняем доступ для других модулей.
        window.objectRegistry = objectRegistry;

        window.objectMarkerRenderer =
            objectMarkerRenderer;

        console.log(
            'Новая система объектов запущена',
            objectMarkerRenderer.getStats()
        );

    } catch (error) {
        console.error(
            'Не удалось запустить систему объектов:',
            error
        );
    }

        // Подключаем карточки географических объектов.
        const entityCardRenderer = initEntityCardRenderer(objectRegistry);

        // Оставляем доступ к открытию карточки по ID
        // для других модулей и будущей Wiki.
        window.openEntityCard = entityCardRenderer.open;

    // 3.4. Подключаем фильтры новой системы.
    initSidebar(map, objectMarkerRenderer);


    // =========================================
    // 4. ПРОВИНЦИИ
    // =========================================

    // 4.1. Пока сохраняем старую систему
    // игровых свойств и совместимости.

    await loadProvinces(map);


    // 4.2. Запускаем новую систему геометрии.

    try {
        const provinceSystem =
            await createProvinceSystem({
                map,

                baseUrl:
                    './src/data/provinces/geometry/',

                style: () => ({
                    color: '#b9a3d6',
                    weight: 0.8,
                    opacity: 0.8,

                    fillColor: '#8b72a8',
                    fillOpacity: 0.12
                }),

                onTileError: ({ tileId, error }) => {
                    console.error(
                        `Ошибка загрузки тайла ${tileId}:`,
                        error
                    );
                }
            });

        mapModeControls.setProvinceSystem(
            provinceSystem
        );

        window.provinceSystem = provinceSystem;

        window.dispatchEvent(
            new CustomEvent('province-system:ready')
        );

        console.log(
            'Новая система провинций запущена',
            provinceSystem.getStats()
        );

    } catch (error) {
        console.error(
            'Не удалось запустить новую систему провинций:',
            error
        );
    }


    // 4.3. Синхронизация режимов карты.

    mapModeControls.syncModeFeatures();


    // =========================================
    // 5. URL И ФИЛЬТРЫ
    // =========================================

    applyProvinceHash(map);

    initHashListener(map);

    const provinceFeatures =
        getProvincesList();

    if (typeof initFilters === 'function') {
        initFilters(provinceFeatures);
    }


    // =========================================
    // 6. ИНТЕРФЕЙС
    // =========================================

    initCoordinatesControl(map);

    initToolPanels();

    initFullscreenControl();


    console.log(
        'Инициализация Sixième Terre завершена'
    );
});