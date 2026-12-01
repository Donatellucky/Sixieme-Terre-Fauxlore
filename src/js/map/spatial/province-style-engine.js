/**
 * Система визуальных стилей провинций Fauxlore.
 *
 * Отвечает за:
 * - базовое оформление;
 * - динамическую толщину границ;
 * - состояния hover и selection;
 * - тематические стили режимов карты;
 * - получение визуальных данных провинции.
 *
 * Не отвечает за:
 * - загрузку геометрии;
 * - хранение игровых данных;
 * - выбор провинций;
 * - управление Leaflet.
 */

const PALETTE = {
    gold: '#C6A45E',
    text: '#E5D7B6',
    secondary: '#AAA18E',
};

const ZOOM = {
    min: -2,
    max: 3,
    minWeight: 0.55,
    maxWeight: 1.3,
};

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function getOutlineWeight(zoom) {
    const progress = clamp(
        (zoom - ZOOM.min) / (ZOOM.max - ZOOM.min),
        0,
        1
    );

    return (
        ZOOM.minWeight +
        progress * (ZOOM.maxWeight - ZOOM.minWeight)
    );
}

/**
 * Создаёт систему стилей.
 *
 * getProvinceVisualData — функция получения
 * визуальных данных конкретной провинции.
 *
 * В будущем здесь будут подключаться:
 * - цвет государства;
 * - статус территории;
 * - данные тематических режимов;
 * - специальные визуальные состояния.
 */
export function createProvinceStyleEngine({
    getProvinceVisualData = () => null,
} = {}) {
    /**
     * Получает стиль конкретной геометрии.
     */
    function getStyle(
        feature,
        {
            modeId = 'political',
            zoom = 0,
            selected = false,
            hovered = false,
        } = {}
    ) {
        const provinceId =
            feature?.properties?.province_id ?? null;

        const visualData = getProvinceVisualData(
            provinceId,
            feature,
            modeId
        ) ?? {};

        const modeStyle =
            visualData.modes?.[modeId] ?? visualData;

        const hasDynamicFill =
            typeof modeStyle.fillColor === 'string';

        const baseWeight = getOutlineWeight(zoom);

        const baseStyle = {
            color: modeStyle.borderColor ?? '#8F887A',
            weight: modeStyle.weight ?? baseWeight,
            opacity: modeStyle.borderOpacity ?? 0.68,

            fillColor: modeStyle.fillColor ?? PALETTE.gold,

            // Пока игровые цвета государств
            // не подключены, сохраняем читаемость PNG.
            fillOpacity: Number.isFinite(modeStyle.fillOpacity)
                ? modeStyle.fillOpacity
                : hasDynamicFill ? 0.24 : 0.035,

            lineCap: 'round',
            lineJoin: 'round',
        };

        // Выбранная провинция.
        if (selected) {
            return {
                ...baseStyle,
                color: PALETTE.gold,
                weight: Math.max(baseWeight, 2.2),
                opacity: 1,
                fillColor: PALETTE.gold,
                fillOpacity: Math.max(
                    baseStyle.fillOpacity,
                    0.16
                ),
            };
        }

        // Наведение мыши.
        if (hovered) {
            return {
                ...baseStyle,
                color: PALETTE.text,
                weight: Math.max(baseWeight, 1.4),
                opacity: 0.95,
                fillColor: modeStyle.hoverFillColor ?? PALETTE.gold,
                fillOpacity: Math.max(
                    baseStyle.fillOpacity,
                    0.09
                ),
            };
        }

        return baseStyle;
    }

    return {
        getStyle,
    };
}
