const PREFIX = 'province=';

function getProvinceSystem() {
    const system = window.provinceSystem;

    if (
        typeof system?.getProvince !== 'function' ||
        typeof system?.selectProvince !== 'function' ||
        typeof system?.clearSelection !== 'function'
    ) {
        console.warn(
            '[URL Hash] Новая система провинций ещё не готова.'
        );

        return null;
    }

    return system;
}


// ===== ЧТЕНИЕ HASH =====

export function readProvinceIdFromHash() {
    const hash = window.location.hash;

    if (!hash) return null;

    const clean = hash.startsWith('#')
        ? hash.slice(1)
        : hash;

    if (!clean.startsWith(PREFIX)) return null;

    const value = clean.slice(PREFIX.length);

    if (!value) return null;

    try {
        return decodeURIComponent(value);
    } catch {
        return null;
    }
}


// ===== ЗАПИСЬ HASH =====

export function setProvinceHash(id) {
    if (id == null) return;

    const next = `#${PREFIX}${encodeURIComponent(id)}`;

    if (window.location.hash === next) return;

    window.history.pushState(null, '', next);
}


// ===== ОЧИСТКА HASH =====

export function clearProvinceHash() {
    if (!window.location.hash) return;

    window.history.pushState(
        null,
        '',
        window.location.pathname + window.location.search
    );
}


// ===== ПРИМЕНЕНИЕ HASH =====

export async function applyProvinceHash() {
    const system = getProvinceSystem();

    if (!system) return;

    const id = readProvinceIdFromHash();

    if (!id) {
        system.clearSelection({
            source: 'url-hash'
        });

        return;
    }

    const province = system.getProvince(id);

    if (!province) {
        console.warn(
            `[URL Hash] Провинция ${id} не найдена.`
        );

        system.clearSelection({
            source: 'url-hash'
        });

        window.history.replaceState(
            null,
            '',
            window.location.pathname + window.location.search
        );

        return;
    }

    try {
        const selected = await system.selectProvince(id, {
            focus: true,
            source: 'url-hash'
        });

        if (!selected) {
            console.warn(
                `[URL Hash] Не удалось выбрать провинцию ${id}.`
            );
        }

    } catch (error) {
        console.error(
            `[URL Hash] Ошибка выбора провинции ${id}:`,
            error
        );
    }
}


// ===== СИНХРОНИЗАЦИЯ С ИСТОРИЕЙ =====

export function initHashListener() {
    window.addEventListener('popstate', () => {
        applyProvinceHash();
    });

    window.addEventListener('province:opened', event => {
        if (event.detail?.source === 'url-hash') return;

        const id =
            event.detail?.provinceId ??
            event.detail?.id;

        if (id != null) {
            setProvinceHash(id);
        }
    });

    window.addEventListener('province:closed', event => {
        if (event.detail?.source === 'url-hash') return;

        clearProvinceHash();
    });
}