const apiKey = "f701cd615e569498c26dda49713c06a4";

document.getElementById("searchBtn").addEventListener("click", () => {
    const city = document.getElementById("cityInput").value.trim();
    if (city) getWeather(city);
});

async function getWeather(city) {
    showError(""); 
    try {
        // Geo API для координат
        const geoRes = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`);
        const geoData = await geoRes.json();

        if (!geoData[0]) {
            showError("Город не найден. Попробуйте другой.");
            return;
        }

        const { lat, lon, name } = geoData[0];

        // Параллельный запрос текущей погоды и прогноза
        const [weatherRes, forecastRes] = await Promise.all([
            fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=ru&appid=${apiKey}`),
            fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=ru&appid=${apiKey}`)
        ]);

        if (!weatherRes.ok || !forecastRes.ok) {
            showError("Ошибка при получении данных о погоде.");
            return;
        }

        const weatherData = await weatherRes.json();
        const forecastData = await forecastRes.json();

        updateWeather(weatherData, forecastData);

    } catch (err) {
        showError("Ошибка сети или API.");
    }
}

function getWeatherEmojiAndText(main) {
    switch(main) {
        case "Clear": return {emoji: "☀️", text: "Ясно"};
        case "Clouds": return {emoji: "☁️", text: "Облачно"};
        case "Rain": return {emoji: "🌧️", text: "Дождь"};
        case "Snow": return {emoji: "❄️", text: "Снег"};
        case "Thunderstorm": return {emoji: "⚡", text: "Гроза"};
        case "Mist":
        case "Fog": return {emoji: "🌫️", text: "Туман"};
        default: return {emoji: "", text: main};
    }
}

function updateWeather(current, forecast) {
    document.getElementById("errorBox").style.display = "none";
    document.getElementById("weatherBox").style.display = "block";

    document.getElementById("cityName").textContent = current.name;
    document.getElementById("temp").textContent = Math.round(current.main.temp) + "°C";

    // Проверяем, есть ли элемент для смайлика (если нет, выводим только текст)
    const descEl = document.getElementById("desc");
    const weatherInfo = getWeatherEmojiAndText(current.weather[0].main);
    if (descEl) {
        descEl.textContent = `${weatherInfo.text} ${weatherInfo.emoji}`;
    }

    const forecastBox = document.getElementById("forecast");
    forecastBox.innerHTML = "";

    for (let i = 0; i < 3; i++) {
        const item = forecast.list[i * 8];
        if (!item) continue;

        const date = new Date(item.dt * 1000).toLocaleDateString("ru-RU", { weekday: 'long', day: 'numeric', month: 'long' });
        const div = document.createElement("div");
        const forecastInfo = getWeatherEmojiAndText(item.weather[0].main);

        div.innerHTML = `
            <strong>${date}</strong><br>
            Температура: ${Math.round(item.main.temp)}°C<br>
            ${forecastInfo.text} ${forecastInfo.emoji}
        `;
        forecastBox.appendChild(div);
    }
}

function showError(message) {
    const errorBox = document.getElementById("errorBox");
    if (message) {
        errorBox.textContent = message;
        errorBox.style.display = "block";
        document.getElementById("weatherBox").style.display = "none";
    } else {
        errorBox.style.display = "none";
    }
}