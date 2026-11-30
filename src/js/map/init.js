
import { WORLD_BOUNDS } from './spatial/new-world-coordinates.js';

export default function initFauxloreMap() {
    console.log('Инициализация карты...');

    const map = L.map('map', {
        crs: L.CRS.Simple,
        minZoom: -2,
        maxZoom: 1.5,

        // Отключаем встроенный контрол,
        // чтобы не создавать второй экземпляр.
        zoomControl: false,

        maxBounds: WORLD_BOUNDS,
        maxBoundsViscosity: 1.0,
    });

    // Единственный контрол масштабирования.
    L.control.zoom({
        position: 'bottomright'
    }).addTo(map);

    map.fitBounds(WORLD_BOUNDS);

    window.fauxloreMap = map;
    window.mapBounds = WORLD_BOUNDS;

    return map;
}
