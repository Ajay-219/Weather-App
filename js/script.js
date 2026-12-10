
// Selecting HTML elements

const form = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const status = document.getElementById('status');
const weather = document.getElementById('weather');


//Handling form submission


form.addEventListener('submit',function(event) {
    event.preventDefault(); 

    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    }
});


//Creating the Weather function

async function getWeather(city) {

    status.textContent = 'Loading weather...';

    weather.hidden = true;

    try {

        //Create the API URL

        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&1language=en&format=json`;  

        //Send API request
        
        const response = await fetch(geoUrl);

        //Check Http response
        
        if (!response.ok) {
            throw new Error("Unable to Search for the city");
        }

        //Convert response into JSON

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("City not found");
        }

        //Extract city information

        const { latitude, longitude, name, country } = data.results[0];

        



        //Create the weather API URL

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;


        //Send the weather API request

        const weatherResponse = await fetch(weatherUrl);


        //Check Http response

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data");
        }

        //Convert response into JSON

        const weatherData = await weatherResponse.json();


        // Extract current and daily weather
        const {current, daily} = weatherData;


        // Get the weather icon and condition based on the weather code and day/night status
        const[icon,condition]= describe(
            current.weather_code,
            current.is_day
        );

        

        document.getElementById("location").textContent=`${name}, ${country}`;

        document.getElementById("icon").textContent=icon;

        document.getElementById("temperature").textContent= `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("condition").textContent =condition;
        
        document.getElementById("feels").textContent =`Feels like ${Math.round(current.apparent_temperature)}°C`;

        document.getElementById("humidity").textContent =`${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =`${current.wind_speed_10m} km/h`;

        document.getElementById("range").textContent =`${Math.round(daily.temperature_2m_min[0])}° / ${Math.round(daily.temperature_2m_max[0])}°`;

        


        // Displaying 5-Days Forecast
        document.getElementById("forecast").innerHTML =
            daily.time.map((date, i) => {

                const day = new Date(date + "T00:00:00")
                    .toLocaleDateString("en-US", {
                        weekday: "short"
                    });

                const [forecastIcon] = describe(
                    daily.weather_code[i]
                );

                const max = Math.round(
                    daily.temperature_2m_max[i]
                );

                const min = Math.round(
                    daily.temperature_2m_min[i]
                );

                return `
                    <div class="day">
                        <p>${day}</p>
                        <div>${forecastIcon}</div>
                        <strong>${max}°</strong>
                        <p>${min}°</p>
                    </div>
                `;

        }).join("");
        


        weather.hidden = false;
        
        status.textContent = "";


    } catch (error) {

        console.log("Weather Error :",error);


        status.textContent =
            error.message === "Failed to fetch"
            ?"Network error. Please check your internet connection."
            :error.message;

        weather.hidden = true;
    }

}


//Weather codes and icons

        function describe(code, isDay = 1) {

            if (code === 0) {
                return [isDay ? "☀️" : "🌙", "Clear sky"];
            }

            if (code === 1) {
                return [isDay ? "🌤️" : "🌙", "Mainly clear"];
            }

                    if (code === 2) {
                return ["⛅", "Partly cloudy"];
            }

            if (code === 3) {
                return ["☁️", "Overcast"];
            }

            if ([45, 48].includes(code)) {
                return ["🌫️", "Fog"];
            }

            if ([51, 53, 55].includes(code)) {
                return ["🌦️", "Drizzle"];
            }

            if ([56, 57].includes(code)) {
                return ["🌧️", "Freezing drizzle"];
            }

            if ([61, 63, 65].includes(code)) {
                return ["🌧️", "Rain"];
            }

            if ([66, 67].includes(code)) {
                return ["🌧️", "Freezing rain"];
            }

            if ([71, 73, 75, 77].includes(code)) {
                return ["❄️", "Snow"];
            }

            if ([80, 81, 82].includes(code)) {
                return ["🌦️", "Rain showers"];
            }

            if ([85, 86].includes(code)) {
                return ["🌨️", "Snow showers"];
            }

            if ([95, 96, 99].includes(code)) {
                return ["⛈️", "Thunderstorm"];
            }

            return ["🌡️", "Unknown weather"];

        }






