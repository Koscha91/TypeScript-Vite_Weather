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
        this.write2Storage();
    }

    remove(location: GeoLocation) {
        if (!this.has(location)) {
            return;
        }

        this.locations = this.locations.filter(
            (item) => item.id !== location.id,
        );
        this.write2Storage();
    }

    clear() {
        this.locations = [];
        localStorage.removeItem(STORAGE_KEY);
    }

    getAll(): readonly GeoLocation[] {
        return this.locations;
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

            this.locations = data as GeoLocation[];
        } catch (error) {
            console.error('Fehler beim Laden der gespeicherten Orte:', error);
            this.locations = [];
        }
    }

    has(location: GeoLocation): boolean {
        return this.locations.some((item) => item.id === location.id);
    }

    private write2Storage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.locations));
    }
}
