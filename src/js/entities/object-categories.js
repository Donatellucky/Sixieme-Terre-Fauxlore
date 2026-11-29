export const OBJECT_CATEGORIES = Object.freeze({
    CITY: 'CITY',
    FORT: 'FORT',
    PORT: 'PORT',
    TRADE_CENTER: 'TRADE_CENTER',
    EVENT: 'EVENT',
    ANOMALY: 'ANOMALY',
    REBELLION: 'REBELLION',
});

export const OBJECT_CATEGORY_LABELS = Object.freeze({
    CITY: 'Город',
    FORT: 'Крепость',
    PORT: 'Порт',
    TRADE_CENTER: 'Торговый центр',
    EVENT: 'Событие',
    ANOMALY: 'Аномалия',
    REBELLION: 'Восстание',
});

export function isObjectCategory(category) {
    return Object.values(OBJECT_CATEGORIES).includes(category);
}

export function getObjectCategoryLabel(category) {
    return OBJECT_CATEGORY_LABELS[category] ?? 'Неизвестная категория';
}