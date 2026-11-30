export type WeatherData = {
    current_units: {
        temperature_2m: string;
    };
    current: {
        time: string;
        temperature_2m: number;
        weather_code: number;
    };
};

export type GeoLocation = {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    admin4?: string; // Gemeinde
};

export function isGeoLocation(value: unknown): value is GeoLocation {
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

export async function getGeoLocation(location: string): Promise<GeoLocation> {
    location = location.trim();

    if (!location) {
        throw new Error(`Bitte Wert für Ort übergeben.`);
    }

    const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
    geoUrl.search = new URLSearchParams({
        name: location,
        count: '1',
        language: 'de',
        format: 'json',
    }).toString();

    const response = await fetch(geoUrl);

    if (!response.ok) {
        throw new Error(`Wetterdienst nicht erreichbar.`);
    }

    const result = (await response.json()) as {results?: unknown[]};
    const place = result.results?.[0];

    if (place === undefined) {
        throw new Error(`Ort „${location}“ wurde nicht gefunden`);
    }

    if (!isGeoLocation(place)) {
        throw new Error('Unerwartete Antwort vom Wetterdienst.');
    }

    return place;
}

export async function getWeatherData(place: GeoLocation): Promise<WeatherData> {
    const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
    weatherUrl.search = new URLSearchParams({
        latitude: place.latitude.toString(),
        longitude: place.longitude.toString(),
        models: 'dwd_icon_seamless',
        current: 'temperature_2m,weather_code',
        forecast_days: '1',
        timezone: 'auto'
    }).toString();

    const response = await fetch(weatherUrl);

    if (!response.ok) {
        throw new Error(`Wetterdienst nicht erreichbar.`);
    }

    const result = (await response.json()) as WeatherData;

    if (result.current?.temperature_2m == null || !result.current_units) {
        throw new Error('Wetterdaten nicht gefunden!');
    }

    return {current: result.current, current_units: result.current_units};
}

// WMO-Wettercodes, siehe https://open-meteo.com/en/docs
export function describeWeather(code: number): {icon: string; text: string} {
    if (code === 0) return {icon: 'bi-sun', text: 'Klar'};
    if (code === 1 || code === 2)
        return {icon: 'bi-cloud-sun', text: 'Teils bewölkt'};
    if (code === 3) return {icon: 'bi-clouds', text: 'Bedeckt'};
    if (code === 45 || code === 48)
        return {icon: 'bi-cloud-fog', text: 'Nebel'};
    if (code >= 51 && code <= 57)
        return {icon: 'bi-cloud-drizzle', text: 'Nieselregen'};
    if (code >= 61 && code <= 67) return {icon: 'bi-cloud-rain', text: 'Regen'};
    if (code >= 71 && code <= 77)
        return {icon: 'bi-cloud-snow', text: 'Schnee'};
    if (code >= 80 && code <= 82)
        return {icon: 'bi-cloud-rain-heavy', text: 'Regenschauer'};
    if (code === 85 || code === 86)
        return {icon: 'bi-cloud-snow', text: 'Schneeschauer'};
    if (code >= 95 && code <= 99)
        return {icon: 'bi-cloud-lightning-rain', text: 'Gewitter'};
    return {icon: 'bi-question-circle', text: 'Unbekannt'};
}
