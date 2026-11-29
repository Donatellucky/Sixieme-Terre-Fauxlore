// src/js/map/markers/marker-profiles.js

const PROFILES = {
    city: {
        key: 'city',
        icon: 'fa-solid fa-house',
        color: '#b87333',
        bgColor: 'rgba(184, 115, 51, 0.3)'
    },

    walledCity: {
        key: 'walled-city',
        icon: 'fa-solid fa-city',
        color: '#8B7D3C',
        bgColor: 'rgba(139, 125, 60, 0.3)'
    },

    capital: {
        key: 'capital',
        icon: 'fa-solid fa-crown',
        color: '#c9a45b',
        bgColor: 'rgba(201, 164, 91, 0.3)'
    },

    fortress: {
        key: 'fortress',
        icon: 'fa-solid fa-shield-halved',
        color: '#8a8a8a',
        bgColor: 'rgba(138, 138, 138, 0.3)'
    },

    port: {
        key: 'port',
        icon: 'fa-solid fa-anchor',
        color: '#4a6fa5',
        bgColor: 'rgba(74, 111, 165, 0.3)'
    },

    tradeCenter: {
        key: 'trade-center',
        icon: 'fa-solid fa-coins',
        color: '#f4d03f',
        bgColor: 'rgba(244, 208, 63, 0.3)'
    },

    anomaly: {
        key: 'anomaly',
        icon: 'fa-solid fa-wand-magic-sparkles',
        color: '#bb8fce',
        bgColor: 'rgba(187, 143, 206, 0.3)'
    },

    rebellion: {
        key: 'rebellion',
        icon: 'fa-solid fa-fire',
        color: '#e63946',
        bgColor: 'rgba(230, 57, 70, 0.3)'
    },

    event: {
        key: 'event',
        icon: 'fa-solid fa-dice-d6',
        color: '#f39c12',
        bgColor: 'rgba(243, 156, 18, 0.3)'
    },

    interest: {
        key: 'interest',
        icon: 'fa-regular fa-star',
        color: '#e9c46a',
        bgColor: 'rgba(233, 196, 106, 0.3)'
    }
};


// Визуальные цвета уровней крепостей.
const FORTRESS_COLORS = [
    '#b0b0b0',
    '#8a8a8a',
    '#6b6b6b',
    '#4a4a4a',
    '#2c2c2c'
];


// Визуальные цвета уровней торговых центров.
const TRADE_COLORS = [
    '#f4d03f',
    '#5dade2',
    '#a569bd'
];


function normalizeLevel(value, maxLevel) {
    const level = Number(value);

    if (!Number.isFinite(level)) {
        return 1;
    }

    return Math.min(maxLevel, Math.max(1, Math.floor(level)));
}


function toRoman(value) {
    const numerals = [
        '',
        'I',
        'II',
        'III',
        'IV',
        'V'
    ];

    return numerals[value] || '';
}


function getLegacyLevel(markerType, prefix, maxLevel) {
    if (typeof markerType !== 'string') {
        return null;
    }

    const match = markerType.match(
        new RegExp(`^${prefix}_(\\d+)$`)
    );

    if (!match) {
        return null;
    }

    return normalizeLevel(match[1], maxLevel);
}


/**
 * Определяет визуальный профиль объекта.
 *
 * Категория объекта и его визуальный профиль
 * остаются независимыми понятиями.
 */
export function resolveMarkerProfile(object) {
    if (!object || typeof object !== 'object') {
        return null;
    }

    const presentation = object.presentation || {};
    const attributes = object.attributes || {};
    const markerType = presentation.markerType;

    // 1. Явно заданный новый визуальный профиль.
    if (presentation.visualProfile) {
        const profile = PROFILES[presentation.visualProfile];

        if (profile) {
            return { ...profile };
        }
    }

    // 2. Города.
    if (object.category === 'CITY') {

        // Столица определяется ролью, а не категорией.
        if (object.roles?.includes('CAPITAL')) {
            return { ...PROFILES.capital };
        }

        // Поддержка старого обозначения.
        if (markerType === 'capital') {
            return { ...PROFILES.capital };
        }

        if (markerType === 'walled_city') {
            return { ...PROFILES.walledCity };
        }

        return { ...PROFILES.city };
    }

    // 3. Крепости.
    if (object.category === 'FORT') {
        const legacyLevel = getLegacyLevel(
            markerType,
            'fortress',
            5
        );

        const level = normalizeLevel(
            attributes.level ?? legacyLevel,
            5
        );

        const color = FORTRESS_COLORS[level - 1];

        return {
            ...PROFILES.fortress,
            color,
            bgColor: color + '55',
            level: toRoman(level)
        };
    }

    // 4. Торговые центры.
    if (object.category === 'TRADE_CENTER') {
        const legacyLevel = getLegacyLevel(
            markerType,
            'trade',
            3
        );

        const level = normalizeLevel(
            attributes.level ?? legacyLevel,
            3
        );

        const color = TRADE_COLORS[level - 1];

        return {
            ...PROFILES.tradeCenter,
            color,
            bgColor: color + '55',
            level: toRoman(level)
        };
    }

    // 5. Остальные категории.
    switch (object.category) {
        case 'PORT':
            return { ...PROFILES.port };

        case 'ANOMALY':
            return { ...PROFILES.anomaly };

        case 'EVENT':
            return { ...PROFILES.event };

        case 'REBELLION':
            return { ...PROFILES.rebellion };

        default:
            break;
    }

    // 6. Временная поддержка старых типов.
    const legacyProfiles = {
        interest: PROFILES.interest,
        anomaly: PROFILES.anomaly,
        rebellion: PROFILES.rebellion,
        event: PROFILES.event,
        port: PROFILES.port,
        town: PROFILES.city,
        walled_city: PROFILES.walledCity,
        capital: PROFILES.capital
    };

    return legacyProfiles[markerType]
        ? { ...legacyProfiles[markerType] }
        : null;
}