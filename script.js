
const loading = document.getElementById('loading');
const weatherCard = document.getElementById('weatherCard');
const forecastBox = document.getElementById('forecast');

function getWeatherInfo(code) {
  if (code === 0) return { icon: '☀️', text: 'Clear Sky' };
  if (code === 1 || code === 2) return { icon: '🌤️', text: 'Partly Cloudy' };
  if (code === 3) return { icon: '☁️', text: 'Cloudy' };
  if (code === 45 || code === 48) return { icon: '🌫️', text: 'Foggy' };
  if (code >= 51 && code <= 57) return { icon: '🌦️', text: 'Drizzle' };
  if (code >= 61 && code <= 67) return { icon: '🌧️', text: 'Rainy' };
  if (code >= 71 && code <= 77) return { icon: '❄️', text: 'Snowy' };
  if (code >= 80 && code <= 82) return { icon: '🌧️', text: 'Rain Showers' };
  if (code >= 95) return { icon: '⛈️', text: 'Thunderstorm' };
  return { icon: '🌡️', text: 'Unknown' };
}

function getDayName(dateString) {
  const date = new Date(dateString);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[date.getDay()];
}

async function getWeather(lat, lon, cityName, country) {

  loading.classList.remove('hidden');
  weatherCard.classList.add('hidden');
  forecastBox.classList.add('hidden');

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
              `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl` +
              `&daily=temperature_2m_max,temperature_2m_min,weather_code` +
              `&timezone=auto`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    document.getElementById('cityName').textContent = cityName;
    document.getElementById('countryName').textContent = country;

    const current = data.current;
    const weatherInfo = getWeatherInfo(current.weather_code);

    document.getElementById('weatherIcon').textContent = weatherInfo.icon;
    document.getElementById('temperature').textContent = Math.round(current.temperature_2m) + '°C';
    document.getElementById('description').textContent = weatherInfo.text;
    document.getElementById('feelsLike').textContent = 'Feels like ' + Math.round(current.apparent_temperature) + '°C';
    document.getElementById('humidity').textContent = current.relative_humidity_2m + '%';
    document.getElementById('windSpeed').textContent = Math.round(current.wind_speed_10m) + ' km/h';
    document.getElementById('pressure').textContent = Math.round(current.pressure_msl) + ' hPa';

    const forecastList = document.getElementById('forecastList');
    forecastList.innerHTML = ''; 

    for (let i = 0; i < 5; i++) {
      const day = data.daily.time[i];
      const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
      const minTemp = Math.round(data.daily.temperature_2m_min[i]);
      const dayWeather = getWeatherInfo(data.daily.weather_code[i]);

      const dayCard = document.createElement('div');
      dayCard.className = 'forecast-day';
      dayCard.innerHTML = `
        <p>${i === 0 ? 'Today' : getDayName(day)}</p>
        <span class="forecast-icon">${dayWeather.icon}</span>
        <p class="forecast-temp">${maxTemp}° / ${minTemp}°</p>
      `;
      forecastList.appendChild(dayCard);
    }

    loading.classList.add('hidden');
    weatherCard.classList.remove('hidden');
    forecastBox.classList.remove('hidden');

  } catch (error) {
    loading.textContent = 'Could not load weather. Please check your internet connection.';
    console.log('Error fetching weather:', error);
  }
}

async function searchCity() {
  const cityInput = document.getElementById('cityInput');
  const cityName = cityInput.value.trim();

  if (cityName === '') {
    alert('Please enter a city name');
    return;
  }

  loading.classList.remove('hidden');
  weatherCard.classList.add('hidden');

  try {

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();


    if (!geoData.results || geoData.results.length === 0) {
      loading.textContent = 'City not found. Please try another name.';
      return;
    }

    const place = geoData.results[0];

    getWeather(place.latitude, place.longitude, place.name, place.country);

    cityInput.value = '';

  } catch (error) {
    loading.textContent = 'Something went wrong. Please try again.';
    console.log('Error searching city:', error);
  }
}

document.getElementById('cityInput').addEventListener('keyup', function (event) {
  if (event.key === 'Enter') {
    searchCity();
  }
});

getWeather(31.5497, 74.3436, 'Lahore', 'Pakistan');
