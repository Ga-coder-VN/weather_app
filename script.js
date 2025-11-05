// Lấy các phần tử DOM
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherData = document.getElementById('weather-data');
const loading = document.getElementById('loading');

//API
const API_KEY = 'fc5477a6aa187b1e58e35e095257dc1f'; 

// Hàm lấy dữ liệu thời tiết
async function getWeatherData(city) {
    try {
        // Hiển thị trạng thái đang tải
        loading.style.display = 'block';
        weatherData.innerHTML = '';
        weatherData.appendChild(loading);

        // Gọi API thời tiết hiện tại
        const currentWeatherResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}&lang=vi`
        );

        if (!currentWeatherResponse.ok) {
            throw new Error('Không tìm thấy thành phố');
        }

        const currentWeatherData = await currentWeatherResponse.json();

        // Gọi API dự báo 5 ngày
        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}&lang=vi`
        );

        const forecastData = await forecastResponse.json();

        // Hiển thị dữ liệu
        displayWeatherData(currentWeatherData, forecastData);
    } catch (error) {
        displayError(error.message);
    } finally {
        loading.style.display = 'none';
    }
}

// Hàm hiển thị dữ liệu thời tiết
function displayWeatherData(currentData, forecastData) {
    // Xử lý và hiển thị dữ liệu thời tiết hiện tại
    const currentWeatherHTML = `
        <div class="current-weather">
            <div class="location">
                <i class="fas fa-map-marker-alt"></i> ${currentData.name}, ${currentData.sys.country}
            </div>
            <div class="date">${formatDate(new Date())}</div>
            <div class="temp">${Math.round(currentData.main.temp)}°C</div>
            <div class="weather-icon">
                <img src="https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png" alt="${currentData.weather[0].description}">
            </div>
            <div class="description">${currentData.weather[0].description}</div>
            <div class="details">
                <div class="detail-item">
                    <i class="fas fa-temperature-high"></i>
                    <div>Cảm giác như</div>
                    <div>${Math.round(currentData.main.feels_like)}°C</div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-tint"></i>
                    <div>Độ ẩm</div>
                    <div>${currentData.main.humidity}%</div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-wind"></i>
                    <div>Tốc độ gió</div>
                    <div>${currentData.wind.speed} m/s</div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-compress-arrows-alt"></i>
                    <div>Áp suất</div>
                    <div>${currentData.main.pressure} hPa</div>
                </div>
            </div>
        </div>
    `;

    // Xử lý và hiển thị dữ liệu dự báo 5 ngày
    const forecastHTML = `
        <div class="forecast">
            ${generateForecastHTML(forecastData)}
        </div>
    `;

    // Cập nhật nội dung
    weatherData.innerHTML = currentWeatherHTML + forecastHTML;
}

// Hàm tạo HTML cho dự báo 5 ngày
function generateForecastHTML(forecastData) {
    // Lọc dữ liệu để lấy một điểm mỗi ngày (12:00)
    const dailyForecasts = [];
    const datesAdded = new Set();

    forecastData.list.forEach(item => {
        const date = item.dt_txt.split(' ')[0];
        if (!datesAdded.has(date) && item.dt_txt.includes('12:00:00')) {
            datesAdded.add(date);
            dailyForecasts.push(item);
        }
    });

    // Tạo HTML cho mỗi ngày dự báo
    return dailyForecasts.map(day => {
        const date = new Date(day.dt * 1000);
        const dayName = formatDay(date);
        
        return `
            <div class="forecast-item">
                <div class="forecast-day">${dayName}</div>
                <div class="forecast-icon">
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}">
                </div>
                <div class="forecast-temp">${Math.round(day.main.temp)}°C</div>
                <div class="forecast-desc">${day.weather[0].description}</div>
            </div>
        `;
    }).join('');
}

// Hàm hiển thị lỗi
function displayError(message) {
    weatherData.innerHTML = `
        <div class="error">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${message}. Vui lòng thử lại với tên thành phố khác.</p>
        </div>
    `;
}

// Hàm định dạng ngày
function formatDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('vi-VN', options);
}

// Hàm định dạng tên ngày
function formatDay(date) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Hôm nay';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Ngày mai';
    } else {
        const options = { weekday: 'long' };
        return date.toLocaleDateString('vi-VN', options);
    }
}

// Sự kiện khi nhấn nút tìm kiếm
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

// Sự kiện khi nhấn Enter trong ô tìm kiếm
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

// Tải dữ liệu thời tiết cho Hà Nội khi trang được tải
window.addEventListener('load', () => {
    getWeatherData('Hanoi');
});