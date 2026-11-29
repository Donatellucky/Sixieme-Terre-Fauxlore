
import { createProvincePackageLoader } from './province-package-loader.js';
import { createProvinceTileRegistry } from './province-tile-registry.js';
import { createProvinceRenderer } from './province-renderer.js';
import { createProvinceController } from './province-controller.js';

/**
 * Создаёт систему провинций Fauxlore.
 *
 * Внешние модули взаимодействуют с системой
 * только через возвращаемый публичный API.
 *
 * Внутри остаются:
 * - PackageLoader — загрузка геометрии;
 * - TileRegistry — пространственные данные;
 * - Renderer — Leaflet и отрисовка;
 * - Controller — выбор и события.
 */
export async function createProvinceSystem({
    map,
    baseUrl = './src/data/provinces/geometry/',
    fetchImpl = fetch,
    style,
    onProvinceOpened = null,
    onProvinceClosed = null,
    onTileError = null,
    paneName = 'newProvincePane',
    paneZIndex = 420,
} = {}) {
    if (!map) {
        throw new Error(
            'ProvinceSystem: необходимо передать экземпляр карты.'
        );
    }

    // Внутренние компоненты системы.

    const loader = createProvincePackageLoader({
        baseUrl,
        fetchImpl,
    });

    const metadata = await loader.loadMetadata();

    const registry = await createProvinceTileRegistry({
        loader,
    });

    let controller = null;

    const renderer = createProvinceRenderer({
        map,
        loader,
        registry,

        ...(style ? { style } : {}),

        paneName,
        paneZIndex,

        onTileError,

        onProvinceClick(event) {
            controller?.handleProvinceClick(event);
        },
    });

    controller = createProvinceController({
        map,
        renderer,
        registry,
        onProvinceOpened,
        onProvinceClosed,
    });

    let destroyed = false;

    /**
     * Создаёт безопасную копию записи провинции.
     * Внешний код не получает ссылки на внутренние массивы.
     */
    function cloneProvince(province) {
        if (!province) {
            return null;
        }

        return {
            ...province,
            bbox: [...province.bbox],
            tileIds: [...province.tileIds],
        };
    }

    /**
     * Проверяет, доступна ли система для операций.
     */
    function isAvailable() {
        return !destroyed;
    }

    // Публичный API.

    return {
        /**
         * Выбрать провинцию.
         *
         * Асинхронная операция: может загружать
         * дополнительные тайлы геометрии.
         */
        selectProvince(provinceId, options = {}) {
            if (!isAvailable()) {
                return Promise.resolve(false);
            }

            return controller.selectProvince(
                provinceId,
                options
            );
        },

        /**
         * Снять текущее выделение.
         */
        clearSelection(options = {}) {
            if (!isAvailable()) {
                return false;
            }

            return controller.clearSelection(options);
        },

        /**
         * Получить одну провинцию по постоянному ID.
         */
        getProvince(provinceId) {
            if (!isAvailable()) {
                return null;
            }

            return cloneProvince(
                registry.getProvince(provinceId)
            );
        },

        /**
         * Получить список всех провинций.
         */
        getAllProvinces() {
            if (!isAvailable()) {
                return [];
            }

            return registry
                .getAllProvinces()
                .map(cloneProvince);
        },

        /**
         * Получить ID провинций, bbox которых
         * пересекают заданную область.
         *
         * bounds:
         * [minX, minY, maxX, maxY]
         *
         * Координаты исходного изображения.
         */
        getProvinceIdsForBounds(bounds) {
            if (!isAvailable()) {
                return [];
            }

            return registry.getProvinceIdsForBounds(bounds);
        },

        /**
         * Получить кандидатов по точке.
         *
         * Это проверка bbox, а не точное попадание
         * внутрь геометрического полигона.
         */
        getProvinceIdsForPoint(x, y) {
            if (!isAvailable()) {
                return [];
            }

            return registry.getProvinceIdsForPoint(x, y);
        },

        /**
         * Показать или скрыть геометрию провинций.
         */
        setVisible(visible) {
            if (!isAvailable()) {
                return false;
            }

            renderer.setVisible(visible);
            return true;
        },

        /**
         * Включить или отключить взаимодействие
         * с полигонами провинций.
         */
        setInteractive(enabled) {
            if (!isAvailable()) {
                return false;
            }

            renderer.setInteractive(enabled);
            return true;
        },

        /**
         * Обновить тайлы видимой области карты.
         */
        refresh() {
            if (!isAvailable()) {
                return Promise.resolve([]);
            }

            return renderer.refreshVisibleTiles();
        },

        /**
         * Получить ID выбранной провинции.
         */
        getSelectedProvinceId() {
            if (!isAvailable()) {
                return null;
            }

            return controller.getSelectedProvinceId();
        },

        /**
         * Диагностическая статистика.
         */
        getStats() {
            return {
                loader: loader.getStats(),
                registry: registry.getStats(),
                renderer: renderer.getStats(),
                selectedProvinceId: isAvailable()
                    ? controller.getSelectedProvinceId()
                    : null,
                destroyed,
            };
        },

        /**
         * Уничтожить систему.
         */
        destroy() {
            if (destroyed) {
                return;
            }

            destroyed = true;

            controller.destroy();
            renderer.destroy();
        },
    };
}
