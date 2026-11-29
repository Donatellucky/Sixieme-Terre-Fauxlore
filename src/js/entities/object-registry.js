import { isObjectCategory } from './object-categories.js';

export class ObjectRegistry {
    constructor(objects = []) {
        this.objectsById = new Map();

        for (const object of objects) {
            this.register(object);
        }
    }

    register(object) {
        if (!object?.id) {
            throw new Error(
                'Object registry: объект должен иметь ID'
            );
        }

        if (!isObjectCategory(object.category)) {
            throw new Error(
                `Object registry: неизвестная категория ${object.category}`
            );
        }

        if (this.objectsById.has(object.id)) {
            throw new Error(
                `Object registry: ID ${object.id} уже зарегистрирован`
            );
        }

        this.objectsById.set(object.id, object);

        return object;
    }

    get(id) {
        return this.objectsById.get(id) ?? null;
    }

    getAll() {
        return Array.from(this.objectsById.values());
    }

    getByCategory(category) {
        return this.getAll().filter(
            object => object.category === category
        );
    }

    getByProvince(provinceId) {
        return this.getAll().filter(
            object => object.location?.provinceId === provinceId
        );
    }

    getByCountry(countryId) {
        return this.getAll().filter(
            object => object.ownership?.countryId === countryId
        );
    }

    getMapObjects() {
        return this.getAll().filter(
            object => object.presentation?.showOnMap === true
        );
    }

    findByName(query) {
        const normalizedQuery = query
            .trim()
            .toLocaleLowerCase('ru');

        if (!normalizedQuery) {
            return [];
        }

        return this.getAll().filter(object =>
            object.name
                .toLocaleLowerCase('ru')
                .includes(normalizedQuery)
        );
    }

    getStats() {
        const objects = this.getAll();
        const categories = {};

        for (const object of objects) {
            categories[object.category] =
                (categories[object.category] || 0) + 1;
        }

        return {
            total: objects.length,
            visibleOnMap: this.getMapObjects().length,
            categories,
        };
    }
}

export function createObjectRegistry(objects) {
    return new ObjectRegistry(objects);
}