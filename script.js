// Geocoding API (Nominatim)
const geocodingApiUrl = "https://nominatim.openstreetmap.org/search?format=json&q=";
const geocodingCityPlzApiUrl = "https://nominatim.openstreetmap.org/search?format=json";
// Beispiel:
// https://nominatim.openstreetmap.org/search?format=json&q=Berlin

// Wetter API (Open-Meteo)
const weatherApiUrl = "https://api.open-meteo.com/v1/forecast?current_weather=true&";
// Beispiel (Koordinaten für Berlin):
// https://api.open-meteo.com/v1/forecast?current_weather=true&latitude=52.52&longitude=13.41


// Klasse für Wetterdaten (Temperatur, Ort, Wettercode)
class WeatherData {
    // TODO Klasse für Wetterdaten
    constructor(locationName, temperature, weathercode) {
        this.locationName = locationName; //Ort
        this.temperature = temperature; //Temperatur
        this.weathercode = weathercode; //Zahl fürs Wetter
    }
}

// Klasse für Ortsdaten (Koordinaten, Anzeigename)
class LocationData {
    // TODO Klasse für Ortsdaten
    constructor(latitude, longitude, displayName) {
        this.latitude = latitude; //Breitengrad
        this.longitude = longitude; //Längengrad
        this.displayName = displayName; //Ganzer Name vom Ort
    }

    // getter immer nur wenn man auf private objekte zugreifen will --> wenn ein hastag vor latitude, longitude und displayName steht, man hat dadurch mehr möglichkeiten (getter ist virtuell)
    // get #longitude() {return.this.longitude;}
    // get #latitude() {return.this.latitude;}
    // get #locationName() {return.this.displayName;}

    // setter ist gegenteil: werte verändern, getter ruft werte auf, setter verändert quasi

}

// Zugriff auf die Eingabefelder
const cityInput = document.getElementById("cityInput");
const zipInput = document.getElementById("zipInput");


// Hauptfunktion: Wetter suchen
async function searchWeather() {
    // Eingaben der Nutzer*in holen
    const city = cityInput.value;
    const plz = zipInput.value;
    try {
        // 1. Koordinaten vom Ort abfragen
        const locationData = await getCoordinates(city, plz);
        // 2. Wetterdaten für die Koordinaten abrufen
        const weatherData = await fetchWeatherData(locationData);
        // 3. Daten auf der Webseite anzeigen
        updateWeatherData(weatherData);
    } catch (error) {
        // Falls etwas schiefgeht (Ort nicht gefunden / API-Fehler)
        console.error("Fehler beim Abfragen des Wetters: ", error);
        // TODO Fehler auf Webseite anzeigen
        const container = document.getElementById("weatherResult");
        container.innerHTML = `<p style="color:red;">${error.message}</p>`;
    }
}

// Wetterdaten auf Webseite anzeigen
function updateWeatherData(weatherData) {
    // TODO Wetterdaten auf Webseite anzeigen
    const container = document.getElementById("weatherResult");
    // HTML für die Anzeige zusammenbauen, ohne innerHTML würds nicht funktionieren das alles
    container.innerHTML = `
        <h2>${weatherData.locationName}</h2>
        <p>Temperatur: ${weatherData.temperature} °C</p>
        <p>${getWeatherDescription(weatherData.weathercode)}</p>
        ${getWeatherIcon(weatherData.weathercode)}
    `;
}

// Geokoordinaten von Nominatim holen
async function getCoordinates(city, zip) {
    // TODO Ortsdaten mittels fetch abfragen
    // Basis-URL mit city und postalcode erweitern
    let url = geocodingCityPlzApiUrl + "&";
    if (city) url += `city=${city}&`; // Stadt anhängen (wenn vorhanden)
    if (zip) url += `postalcode=${zip}`; // PLZ anhängen (wenn vorhanden)

    // Anfrage an die API schicken: anruf an url, ergebnis in data darstellen
    const response = await fetch(url); // in wirklichkeit kommt ein promise zurück: async await: fetch(url).then(r => .json()).then(j =>{console.log(j)};) (das ist pfeilfunktion) --> so kann man es auch machen
    const data = await response.json(); // json verarbeitet die daten nicht als textwurst (response.text) sondern geordnetes array
    // return fetch(url).then(response => response.json)

    // Wenn kein Ort gefunden wurde → Fehler werfen
    if (data.length === 0) {
        throw new Error("Ort nicht gefunden!");
    }

    // Erstes Ergebnis verwenden
    const first = data[0];
    // Objekt der Klasse LocationData zurückgeben, die zeile verstehe ich nicht ganz
    return new LocationData(first.lat, first.lon, first.display_name);
}

// Wetterdaten von Open-Meteo holen
async function fetchWeatherData(locationData) {
    // TODO Wetterdaten für den gegebenen Ort mittels fetch abfragen
    // URL mit Latitude und Longitude zusammenbauen, bei ihm lat und lon (muss man richtig verwenden)
    const url = `${weatherApiUrl}latitude=${locationData.latitude}&longitude=${locationData.longitude}`;
    // Anfrage an die API schicken, genauso wie eine funktion drüber
    const response = await fetch(url);
    const data = await response.json();

    // Wetterdaten aus der Antwort holen
    const weather = data.current_weather;
    // Objekt der Klasse WeatherData zurückgeben
    return new WeatherData(locationData.displayName, weather.temperature, weather.weathercode);
}

// Abfrage des Wettericons zu einem Wettercode
function getWeatherIcon(weathercode) {
    let iconName;
    switch (weathercode) {
        case 0:
            iconName = "clear-day.svg";
            break;
        case 1:
        case 2:
        case 3:
            iconName = "partly-cloudy-day.svg";
            break;
        case 45:
        case 48:
            iconName = "fog.svg";
            break;
        case 51:
        case 53:
        case 55:
        case 56:
        case 57:
        case 61:
        case 63:
        case 65:
        case 66:
        case 67:
        case 80:
        case 81:
        case 82:
            iconName = "rain.svg";
            break;
        case 71:
        case 73:
        case 75:
        case 77:
        case 85:
        case 86:
            iconName = "snow.svg";
            break;
        case 95:
        case 96:
        case 99:
            iconName = "thunderstorms.svg";
            break;
        default:
            iconName = "unknown.svg"; // Füge ein Icon für unbekannte Wettercodes hinzu
    }
    return `<img src="icons/${iconName}" alt="Wetter Icon">`;
}

// Abfrage der Wetterbeschreibung zu einem Wettercode
function getWeatherDescription(weathercode) {
    const weatherDescriptions = {
        0: "Klarer Himmel",
        1: "Leicht bewölkt",
        2: "Teilweise bewölkt",
        3: "Bewölkt",
        45: "Nebel",
        48: "Ablagerungsnebel",
        51: "Leichter Nieselregen",
        53: "Mäßiger Nieselregen",
        55: "Starker Nieselregen",
        56: "Leichter gefrierender Nieselregen",
        57: "Starker gefrierender Nieselregen",
        61: "Leichter Regen",
        63: "Mäßiger Regen",
        65: "Starker Regen",
        66: "Leichter gefrierender Regen",
        67: "Starker gefrierender Regen",
        71: "Leichter Schneefall",
        73: "Mäßiger Schneefall",
        75: "Starker Schneefall",
        77: "Schneeregen",
        80: "Leichte Regenschauer",
        81: "Mäßige Regenschauer",
        82: "Starke Regenschauer",
        85: "Leichte Schneeschauer",
        86: "Starke Schneeschauer",
        95: "Gewitter",
        96: "Gewitter mit Hagel",
        99: "Gewitter mit starkem Hagel"
    };
    return weatherDescriptions[weathercode] || "Unbekannt";
}

// json ist ein Dateiformat: mit js gut zusammenarbeiten: lauter key-value pairs, etweder array (eckige klammer) [1,2,3,4], in der praxis objekt mit key-value pairs: {"d": "123", "name": "max"} -> das ist json (aufrufen: json.name ergibt max), textdarstellung von js objekt strigify und parse hin und her verwandeln: javascript object n... --> json bedeutung
// warum #private variablen nicht normale: möglichst alles im objekt verstecken, dann kanns niemand von außen bearbeiten (auch nicht aus versehen), mit getter private variablen LESEN aber nciht verändern
// json gibt uns iwas zurück