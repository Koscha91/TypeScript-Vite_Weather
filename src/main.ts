import Sortable from 'sortablejs';
import {LocationStorage} from './location-storage';
import './style.scss';
import {
    describeWeather,
    getGeoLocation,
    getWeatherData,
    type GeoLocation,
    type WeatherData,
} from './weather';
import {Collapse} from 'bootstrap';

const formEl = document.getElementById('form-locations') as HTMLFormElement;
const weatherListEl = document.getElementById('weather-list') as HTMLElement;
const weatherCardTmplEl = document.getElementById(
    'template-weather-card',
) as HTMLTemplateElement;
const submitEl = document.getElementById('submit-location') as HTMLInputElement;
const searchErrorEl = document.getElementById(
    'search-error-collapse',
) as HTMLElement;
const openClearModalBtn = document.getElementById(
    'deleteListBtnModal',
) as HTMLButtonElement;
const confirmClearBtn = document.getElementById(
    'deleteListBtn',
) as HTMLButtonElement;
const searchErrorCollapse = new Collapse(searchErrorEl, {toggle: false});

// enable sorting by drag and drop
const sortable = Sortable.create(weatherListEl, {
    animation: 150,
    ghostClass: 'weather-card-ghost',
    filter: '.btn-delete',
    preventOnFilter: false,
    delay: 150,
    delayOnTouchOnly: true,

    onUpdate: function () {
        locationStorage.reorder(sortable.toArray());
    },
});

const locationStorage = new LocationStorage();
loadSavedLocations();

async function loadSavedLocations() {
    const locations = [...locationStorage.getAll()];
    submitEl.disabled = true;

    const results = await Promise.allSettled(
        locations.map((location) => {
            return getWeatherData(location);
        }),
    );

    // In gespeicherter Reihenfolge rendern
    results.forEach((result, index) => {
        const location = locations[index];

        if (result.status === 'fulfilled') {
            renderWeatherCard(location, result.value);
        } else {
            console.error(`${location.name} nicht geladen:`, result.reason);
        }
    });

    submitEl.disabled = false;
    updateOpenClearModalBtn();
}

async function addLocation(location: string): Promise<void> {
    try {
        const geoLocation = await getGeoLocation(location);

        if (locationStorage.has(geoLocation)) {
            throw new Error(`„${geoLocation.name}“ ist bereits in der Liste.`);
        }

        const weatherData = await getWeatherData(geoLocation);
        locationStorage.add(geoLocation);

        renderWeatherCard(geoLocation, weatherData);
        updateOpenClearModalBtn();
        hideSearchError();

        formEl.querySelector<HTMLInputElement>("[name='location']")!.value = '';
    } catch (error) {
        showSearchError(error instanceof Error ? error.message : String(error));
    }
}

function renderWeatherCard(location: GeoLocation, weatherData: WeatherData) {
    const item = document.importNode(weatherCardTmplEl.content, true);
    const cardEl = item.firstElementChild as HTMLElement;

    cardEl.setAttribute('data-id', String(location.id)); // needed for sortable

    item.querySelector<HTMLElement>('.headline')!.textContent = location.name;

    const additionalInfoEl =
        item.querySelector<HTMLElement>('.additional-info')!;

    if (location.admin4 && !location.admin4.includes(location.name)) {
        additionalInfoEl.textContent = location.admin4;
    } else {
        additionalInfoEl.remove();
    }

    const {icon, text} = describeWeather(weatherData.current.weather_code);
    item.querySelector('.weather-icon')!.classList.add(icon);
    item.querySelector('.description')!.textContent = text;
    item.querySelector<HTMLElement>('.value')!.textContent =
        `${Math.round(weatherData.current.temperature_2m)} ${weatherData.current_units.temperature_2m}`;

    item.querySelector('.time')!.textContent =
        'Stand: ' +
        new Date(weatherData.current.time).toLocaleString('de-DE', {
            timeStyle: 'short',
        }) +
        ' Uhr';

    item.querySelector('.btn-delete')!.addEventListener('click', () => {
        locationStorage.remove(location);
        cardEl.remove();
        updateOpenClearModalBtn();
    });

    weatherListEl.append(item);
}

function updateOpenClearModalBtn() {
    openClearModalBtn.disabled = locationStorage.getAll().length === 0;
}

function showSearchError(message: string) {
    searchErrorEl.querySelector('.alert')!.textContent = message;
    searchErrorCollapse.show();
}

function hideSearchError() {
    searchErrorCollapse.hide();
}

confirmClearBtn.addEventListener('click', () => {
    locationStorage.clear();
    weatherListEl.replaceChildren();
    updateOpenClearModalBtn();
});

formEl.addEventListener('submit', async (event) => {
    event.preventDefault();

    submitEl.disabled = true;
    const formData = new FormData(formEl);
    const location = String(formData.get('location')).trim();

    try {
        await addLocation(location);
    } finally {
        submitEl.disabled = false;
    }
});

const modalClearListEl = document.getElementById(
    'modalClearList',
) as HTMLElement;

modalClearListEl.addEventListener('hide.bs.modal', () => {
    if (
        document.activeElement instanceof HTMLElement &&
        modalClearListEl.contains(document.activeElement)
    ) {
        document.activeElement.blur();
    }
});
