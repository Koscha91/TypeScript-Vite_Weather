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
const weathersListEl = document.getElementById('weather-list') as HTMLElement;
const weatherCardTmplEl = document.getElementById(
    'template-weather-card',
) as HTMLTemplateElement;
const submitEl = document.getElementById('submit-location') as HTMLInputElement;
const searchErrorEl = document.getElementById(
    'search-error-collapse',
) as HTMLElement;
const deleteListBtnModalOpener = document.getElementById(
    'deleteListBtnModal',
) as HTMLButtonElement;
const deleteListBtn = document.getElementById(
    'deleteListBtn',
) as HTMLButtonElement;
const searchErrorCollapse = new Collapse(searchErrorEl, {toggle: false});

const locationStorage = new LocationStorage();
renderLocalStorage();
updateDeleteListBtn();

function renderLocalStorage() {
    locationStorage.getAll().forEach(async (location) => {
        const weatherData = await getWeatherData(location);
        renderWeatherCard(location, weatherData);
    });
}

async function addWeatherCard(location: string): Promise<void> {
    try {
        const geoLocation = await getGeoLocation(location);

        if (locationStorage.has(geoLocation)) {
            throw new Error(`„${geoLocation.name}“ ist bereits in der Liste.`);
        }

        const weatherData = await getWeatherData(geoLocation);
        locationStorage.add(geoLocation);
        renderWeatherCard(geoLocation, weatherData);
        updateDeleteListBtn();

        hideSearchError();
    } catch (error) {
        showSearchError(error instanceof Error ? error.message : String(error));
    }
}

function renderWeatherCard(location: GeoLocation, weatherData: WeatherData) {
    const item = document.importNode(weatherCardTmplEl.content, true);
    const cardEl = item.firstElementChild as HTMLElement;

    item.querySelector<HTMLElement>('.headline')!.textContent = location.name;

    const additionalInfoEl =
        item.querySelector<HTMLElement>('.additional-info')!;

    if (location.admin4 && !location.name.includes(location.admin4)) {
        additionalInfoEl.textContent = location.admin4;
    }
    else{
        additionalInfoEl.remove();
    }

    const {icon, text} = describeWeather(weatherData.current.weather_code);
    item.querySelector('.weather-icon')!.classList.add(icon);
    item.querySelector('.description')!.textContent = text;
    item.querySelector<HTMLElement>('.value')!.textContent =
        `${Math.round(weatherData.current.temperature_2m)} ${weatherData.current_units.temperature_2m}`;

    item.querySelector('.btn-delete')!.addEventListener('click', () => {
        locationStorage.remove(location);
        cardEl.remove();
        updateDeleteListBtn();
    });

    weathersListEl.append(item);
}

function updateDeleteListBtn() {
    deleteListBtnModalOpener.disabled = locationStorage.getAll().length === 0;
}

function showSearchError(message: string) {
    searchErrorEl.querySelector('.alert')!.textContent = message;
    searchErrorCollapse.show();
}

function hideSearchError() {
    searchErrorCollapse.hide();
}

deleteListBtn.addEventListener('click', () => {
    locationStorage.clear();
    weathersListEl.replaceChildren();
    updateDeleteListBtn();
});

formEl.addEventListener('submit', async (event) => {
    event.preventDefault();

    submitEl.disabled = true;
    const formData = new FormData(formEl);
    const location = String(formData.get('location')).trim();

    try {
        await addWeatherCard(location);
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
