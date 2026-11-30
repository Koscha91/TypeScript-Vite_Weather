export type WeatherData = {
    current_units: {
        temperature_2m: string;
    };
    current: {
        temperature_2m: number;
    };
};

export type GeoLocation = {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    admin4?: string; // Gemeinde
};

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

    const result = (await response.json()) as {results?: GeoLocation[]};

    const place = result.results?.[0];

    if (!place) {
        throw new Error(`Ort „${location}“ wurde nicht gefunden`);
    }

    return place;
}

export async function getWeatherData(place: GeoLocation): Promise<WeatherData> {
    const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
    weatherUrl.search = new URLSearchParams({
        latitude: place.latitude.toString(),
        longitude: place.longitude.toString(),
        models: 'dwd_icon_seamless',
        current: 'temperature_2m',
        forecast_days: '1',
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
