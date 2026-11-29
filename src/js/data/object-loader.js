import { isObjectCategory } from '../entities/object-categories.js';

const OBJECTS_URL = new URL(
    '../../data/objects/objects.json',
    import.meta.url
);

let objectsPromise = null;

function validateObjects(data) {
    if (!data || !Array.isArray(data.objects)) {
        throw new Error(
            'Object loader: некорректная структура objects.json'
        );
    }

    const ids = new Set();

    for (const object of data.objects) {
        if (!object.id || !object.name) {
            throw new Error(
                'Object loader: у объекта отсутствует ID или название'
            );
        }

        if (ids.has(object.id)) {
            throw new Error(
                `Object loader: повторяющийся ID ${object.id}`
            );
        }

        ids.add(object.id);

        if (!isObjectCategory(object.category)) {
            throw new Error(
                `Object loader: неизвестная категория ${object.category} у ${object.id}`
            );
        }

        const position = object.location?.position;

        if (
            !position ||
            !Number.isFinite(position.x) ||
            !Number.isFinite(position.y)
        ) {
            throw new Error(
                `Object loader: некорректные координаты объекта ${object.id}`
            );
        }
    }

    return data.objects;
}

export async function loadObjects({ force = false } = {}) {
    if (force) {
        objectsPromise = null;
    }

    if (!objectsPromise) {
        objectsPromise = fetch(OBJECTS_URL)
            .then(response => {
                if (!response.ok) {
                    throw new Error(
                        `Не удалось загрузить objects.json: HTTP ${response.status}`
                    );
                }

                return response.json();
            })
            .then(validateObjects)
            .catch(error => {
                objectsPromise = null;
                throw error;
            });
    }

    return objectsPromise;
}