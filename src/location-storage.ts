import type {GeoLocation} from './weather';

const STORAGE_KEY = 'weather_locations';

export class LocationStorage {
    private locations: GeoLocation[] = [];

    constructor() {
        this.loadFromStorage();
    }

    add(location: GeoLocation): void {
        if (this.has(location)) {
            throw new Error('Ort bereits angezeigt.');
        }

        this.locations.push(location);
        this.saveToStorage();
    }

    clear() {
        this.locations = [];
        localStorage.removeItem(STORAGE_KEY);
    }

    has(location: GeoLocation): boolean {
        return this.locations.some((item) => item.id === location.id);
    }

    getAll(): readonly GeoLocation[] {
        return this.locations;
    }

    remove(location: GeoLocation) {
        if (!this.has(location)) {
            return;
        }

        this.locations = this.locations.filter(
            (item) => item.id !== location.id,
        );
        this.saveToStorage();
    }

    reorder(ids: string[]) {
        const sortedLocations: GeoLocation[] = [];

        for (const id of ids) {
            const location = this.locations.find((item) => {
                return String(item.id) === id;
            });

            if (location) {
                sortedLocations.push(location);
            }
        }

        const rest = this.locations.filter(
            (item) => !sortedLocations.includes(item),
        );
        this.locations = [...sortedLocations, ...rest];

        this.saveToStorage();
    }

    private loadFromStorage() {
        const storedLocations = localStorage.getItem(STORAGE_KEY);

        if (!storedLocations) {
            return;
        }

        try {
            const data: unknown = JSON.parse(storedLocations);

            if (!Array.isArray(data)) {
                throw new Error('Gespeicherte Daten sind kein Array.');
            }

            this.locations = data.filter(this.isGeoLocation); // anstatt this.locations = data as GeoLocation[];
        } catch (error) {
            console.error('Fehler beim Laden der gespeicherten Orte:', error);
            this.locations = [];
        }
    }

    private saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.locations));
    }

    private isGeoLocation(value: unknown): value is GeoLocation {
        if (typeof value !== 'object' || value === null) {
            return false;
        }

        const item = value as Record<string, unknown>;

        return (
            typeof item.id === 'number' &&
            typeof item.name === 'string' &&
            typeof item.latitude === 'number' &&
            typeof item.longitude === 'number' &&
            (item.admin4 === undefined || typeof item.admin4 === 'string')
        );
    }
}
