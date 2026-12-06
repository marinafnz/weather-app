const input = document.querySelector(".search-bar input");
const searchBtn = document.querySelector(".search-bar button");
const weatherIcon = document.querySelector(".weather-icon");
const weather = document.querySelector(".weather");
const errorMessage = document.querySelector(".error");
const quote = document.querySelector(".rocio-quote");

const checkWeather = async (city) => {
    const cleanCity = city.trim();
    if (!cleanCity) return;

    try{
    const apiKey = "841eab1abaeb5131eaf21b63debc5bfc";
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${cleanCity}&appid=${apiKey}&units=metric&lang=es`

    const response = await fetch(apiUrl);
    if(!response.ok) {
        throw new Error("Ciudad no encontrada.")
    }
    const data = await response.json();

    console.log(data);

    displayResults(data)
    }catch(error){
        console.error(error.message);
        weather.style.display = "none"
        errorMessage.style.display = "block"
        quote.style.display = "none"
    }

}


const displayResults = (data) => {
    const iconCode = data.weather[0].icon;
    
    document.querySelector(".temp").textContent = `${Math.round(data.main.temp)}°C`
    document.querySelector(".city").textContent = data.name
    document.querySelector(".humidity").textContent = `${data.main.humidity}%`
    document.querySelector(".wind").textContent = `${Math.round(data.wind.speed * 3.6)}km/h`

    
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    weather.style.display = "block";
    errorMessage.style.display = "none";

    rocioTalk(data)
}

searchBtn.addEventListener("click", () => {
    checkWeather(input.value)
})

window.onload = () => {
    checkWeather("Barcelona");
}

const rocioTalk = async (data) => {
    const rocioKey = "AQ.Ab8RN6JKBGVMnBkZGrgzvBpcbd_wgg0Kb4itKB_ATwuGybBxDA"
    const rocioUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"
    if (!quote || !data) return

    const city = data.name
    const temp = `${Math.round(data.main.temp)}°C`;
    const desc = data.weather[0].description
    const prompt = `Eres Rocío, una roomie carismática argentina, de mendoza. Ocurrente y con mucho estilo picante de 30 años. En "${city} hay ${temp} y el clima está como "${desc}" . Escribe un comentario corto (máximo 2 frase) en castellano argentino, gracioso y natural, para que se lo mande a sus amigos. Puedes usar cambios de humor segun el clima. Puedes usar palabras como: manso, piola, tortitas, las pibas. No permitidos insultos.`
    quote.textContent = "Rocío está mirando por la ventana..."
    try {
        const response = await fetch(rocioUrl, {
            method: "POST",
            headers: {
                "Content-Type" : "application/json",
                "x-goog-api-key" : rocioKey,
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [{text : prompt}]
                    }
                ]
            })
        })
if (!response.ok) {
    const errData = await response.json();
    console.error("Detalle del 404:", errData);
    throw new Error("No se pudo generar el comentario de Rocío.");
}
        const result = await response.json()
        const reply = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        quote.textContent = reply || `En ${city} hacen ${temp} (${desc})... me voy preparando!!`
    } catch(error){
        console.error(error.message);
        quote.textContent = `En ${city} hacen ${temp} . Hoy Rocío se quedo sin palabras`
    }
}